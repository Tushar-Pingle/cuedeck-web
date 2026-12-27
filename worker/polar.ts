const DEFAULT_POLAR_API_BASE = 'https://api.polar.sh';
const POLAR_API_VERSION = '2026-10';
const DEFAULT_ACTIVATION_LIMIT = 2;

export interface PolarValidationConfig {
  apiBase?: string;
  organizationId?: string;
  accessToken?: string;
  benefitId?: string;
  nowMs?: number;
}

export type PolarValidationResult =
  | {
      valid: true;
      displayKey: string;
      status: string;
      activationsUsed: number;
      activationsReported: boolean;
      activationLimit: number;
      expiresAt: string | null;
      benefitId: string | null;
    }
  | {
      valid: false;
      code:
        | 'empty_key'
        | 'misconfigured'
        | 'invalid_key'
        | 'revoked'
        | 'expired'
        | 'benefit_mismatch'
        | 'upstream_error';
      statusCode: 400 | 401 | 403 | 500 | 502;
      message: string;
    };

function maskLicenseKey(rawKey: string, apiDisplayKey?: unknown): string {
  if (typeof apiDisplayKey === 'string' && apiDisplayKey.trim()) {
    return apiDisplayKey.trim();
  }
  const trimmed = rawKey.trim();
  if (trimmed.length <= 8) return '****-****';
  return `${trimmed.slice(0, 4)}-****-${trimmed.slice(-4)}`;
}

function extractDetail(data: unknown): string {
  if (!data || typeof data !== 'object') return '';
  const record = data as Record<string, unknown>;
  if (typeof record.detail === 'string') return record.detail;
  if (Array.isArray(record.detail) && record.detail.length > 0) {
    const first = record.detail[0];
    if (first && typeof first === 'object' && 'msg' in first) {
      return String((first as { msg: unknown }).msg);
    }
  }
  if (typeof record.error === 'string') return record.error;
  if (typeof record.message === 'string') return record.message;
  return '';
}

function parseActivationsInfo(data: Record<string, unknown>): {
  used: number;
  reported: boolean;
} {
  if (typeof data.activations_count === 'number' && Number.isFinite(data.activations_count)) {
    return { used: Math.max(0, data.activations_count), reported: true };
  }
  if (Array.isArray(data.activations)) {
    return { used: data.activations.length, reported: true };
  }
  return { used: 0, reported: false };
}

export async function validatePolarLicenseKey(
  rawKey: string,
  config: PolarValidationConfig,
  fetchImpl: typeof fetch = globalThis.fetch,
): Promise<PolarValidationResult> {
  const key = typeof rawKey === 'string' ? rawKey.trim() : '';
  if (!key) {
    return {
      valid: false,
      code: 'empty_key',
      statusCode: 400,
      message: 'Please enter your CueDeck license key.',
    };
  }

  const base = (config.apiBase || DEFAULT_POLAR_API_BASE).trim().replace(/\/+$/, '');
  const organizationId = (config.organizationId || '').trim();
  const accessToken = (config.accessToken || '').trim();
  const expectedBenefitId = (config.benefitId || '').trim();
  const nowMs = config.nowMs ?? Date.now();

  if (!organizationId) {
    return {
      valid: false,
      code: 'misconfigured',
      statusCode: 500,
      message: 'Download portal is missing POLAR_ORGANIZATION_ID configuration.',
    };
  }

  const useAuthenticatedEndpoint = Boolean(accessToken);
  const endpoint = useAuthenticatedEndpoint
    ? `${base}/v1/license-keys/validate`
    : `${base}/v1/customer-portal/license-keys/validate`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'Polar-Version': POLAR_API_VERSION,
  };
  if (useAuthenticatedEndpoint) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let response: Response;
  try {
    response = await fetchImpl(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        key,
        organization_id: organizationId,
      }),
    });
  } catch {
    return {
      valid: false,
      code: 'upstream_error',
      statusCode: 502,
      message: 'Unable to reach Polar license verification service. Please retry shortly.',
    };
  }

  let json: Record<string, unknown> = {};
  try {
    const text = await response.text();
    if (text) {
      json = JSON.parse(text) as Record<string, unknown>;
    }
  } catch {
    // Keep empty object if upstream returned non-JSON body
  }

  if (!response.ok) {
    const detail = extractDetail(json);
    const lower = detail.toLowerCase();

    if (response.status >= 500) {
      return {
        valid: false,
        code: 'upstream_error',
        statusCode: 502,
        message: 'License server temporarily unavailable. Please try again in a moment.',
      };
    }

    if (lower.includes('revok') || lower.includes('disabl')) {
      return {
        valid: false,
        code: 'revoked',
        statusCode: 403,
        message: 'This license key has been revoked or disabled.',
      };
    }

    if (lower.includes('expir')) {
      return {
        valid: false,
        code: 'expired',
        statusCode: 403,
        message: 'This license key has expired.',
      };
    }

    if (response.status === 404 || response.status === 401 || response.status === 403 || response.status === 422) {
      return {
        valid: false,
        code: 'invalid_key',
        statusCode: 401,
        message: detail || 'License key not recognized. Double-check the key from your Polar receipt.',
      };
    }

    return {
      valid: false,
      code: 'upstream_error',
      statusCode: 502,
      message: 'Unexpected response from license verification server.',
    };
  }

  const nestedKey =
    json.license_key && typeof json.license_key === 'object'
      ? (json.license_key as Record<string, unknown>)
      : json;

  const statusRaw = typeof nestedKey.status === 'string' ? nestedKey.status.toLowerCase() : '';
  if (statusRaw === 'revoked' || statusRaw === 'disabled') {
    return {
      valid: false,
      code: 'revoked',
      statusCode: 403,
      message: 'This license key has been revoked or disabled.',
    };
  }

  if (statusRaw && statusRaw !== 'granted' && statusRaw !== 'active') {
    return {
      valid: false,
      code: 'invalid_key',
      statusCode: 403,
      message: 'This license key is not active.',
    };
  }

  const expiresAt = typeof nestedKey.expires_at === 'string' ? nestedKey.expires_at : null;
  if (expiresAt && Number.isFinite(Date.parse(expiresAt)) && nowMs > Date.parse(expiresAt)) {
    return {
      valid: false,
      code: 'expired',
      statusCode: 403,
      message: 'This license key has expired.',
    };
  }

  const benefitId = typeof nestedKey.benefit_id === 'string' ? nestedKey.benefit_id : null;
  if (expectedBenefitId && benefitId !== expectedBenefitId) {
    return {
      valid: false,
      code: 'benefit_mismatch',
      statusCode: 403,
      message: 'This license key is not valid for CueDeck Desktop.',
    };
  }

  const activationLimit =
    typeof nestedKey.limit_activations === 'number' &&
    Number.isFinite(nestedKey.limit_activations) &&
    nestedKey.limit_activations > 0
      ? nestedKey.limit_activations
      : DEFAULT_ACTIVATION_LIMIT;

  const activationsInfo = parseActivationsInfo(nestedKey);

  return {
    valid: true,
    displayKey: maskLicenseKey(key, nestedKey.display_key),
    status: statusRaw || 'granted',
    activationsUsed: activationsInfo.used,
    activationsReported: activationsInfo.reported,
    activationLimit,
    expiresAt,
    benefitId,
  };
}
