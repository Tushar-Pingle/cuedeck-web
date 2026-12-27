import {
  DEFAULT_RELEASE_VERSION,
  isValidPlatform,
  listPlatformAssets,
  MAX_SIGNED_URL_TTL_SECONDS,
  normalizeVersion,
  resolvePlatformAsset,
} from './platforms';
import { validatePolarLicenseKey } from './polar';
import {
  createFallbackWorkerDownloadToken,
  presignR2GetUrl,
  verifyFallbackWorkerDownloadToken,
} from './r2Signer';

export interface Env {
  ASSETS?: Fetcher;
  INSTALLERS_BUCKET?: R2Bucket;
  CUEDECK_RELEASE_VERSION?: string;
  POLAR_API_BASE?: string;
  POLAR_ORGANIZATION_ID?: string;
  POLAR_ACCESS_TOKEN?: string;
  POLAR_BENEFIT_ID?: string;
  R2_BUCKET_NAME?: string;
  R2_ACCOUNT_ID?: string;
  R2_ACCESS_KEY_ID?: string;
  R2_SECRET_ACCESS_KEY?: string;
  DOWNLOAD_SIGNING_SECRET?: string;
}

export interface WorkerDeps {
  fetchImpl?: typeof fetch;
  nowMs?: () => number;
}

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...SECURITY_HEADERS,
    },
  });
}

async function readJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function createWorkerHandler(deps: WorkerDeps = {}) {
  const fetchImpl = deps.fetchImpl ?? ((...args: Parameters<typeof fetch>) => globalThis.fetch(...args));
  const nowMs = deps.nowMs ?? (() => Date.now());

  return {
    async fetch(request: Request, env: Env): Promise<Response> {
      const url = new URL(request.url);
      const version = normalizeVersion(env.CUEDECK_RELEASE_VERSION || DEFAULT_RELEASE_VERSION);

      if (url.pathname === '/api/health' && request.method === 'GET') {
        return jsonResponse({
          ok: true,
          service: 'cuedeck-web',
          version,
        });
      }

      if (url.pathname === '/api/license/status') {
        if (request.method !== 'POST') {
          return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
        }
        const body = await readJsonBody(request);
        if (!body) {
          return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
        }
        const licenseKey = typeof body.licenseKey === 'string' ? body.licenseKey : '';
        const validation = await validatePolarLicenseKey(
          licenseKey,
          {
            apiBase: env.POLAR_API_BASE,
            organizationId: env.POLAR_ORGANIZATION_ID,
            accessToken: env.POLAR_ACCESS_TOKEN,
            benefitId: env.POLAR_BENEFIT_ID,
            nowMs: nowMs(),
          },
          fetchImpl,
        );

        if (!validation.valid) {
          return jsonResponse(
            {
              ok: false,
              valid: false,
              code: validation.code,
              error: validation.message,
            },
            validation.statusCode,
          );
        }

        return jsonResponse({
          ok: true,
          valid: true,
          displayKey: validation.displayKey,
          status: validation.status,
          activationsUsed: validation.activationsUsed,
          activationsReported: validation.activationsReported,
          activationLimit: validation.activationLimit,
          expiresAt: validation.expiresAt,
          version,
          platforms: listPlatformAssets(version).map((p) => ({
            platform: p.platform,
            label: p.label,
            osName: p.osName,
            arch: p.arch,
            filename: p.filename,
            sizeLabel: p.sizeLabel,
            notes: p.notes,
          })),
        });
      }

      if (url.pathname === '/api/download') {
        if (request.method !== 'POST') {
          return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
        }
        const body = await readJsonBody(request);
        if (!body) {
          return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
        }

        const licenseKey = typeof body.licenseKey === 'string' ? body.licenseKey.trim() : '';
        const platform = body.platform;

        if (!licenseKey) {
          return jsonResponse(
            { ok: false, code: 'empty_key', error: 'License key is required.' },
            400,
          );
        }

        if (!isValidPlatform(platform)) {
          return jsonResponse(
            {
              ok: false,
              code: 'invalid_platform',
              error:
                'Invalid platform. Expected one of: win-setup, win-portable, mac-arm64, mac-x64, linux-appimage.',
            },
            400,
          );
        }

        const validation = await validatePolarLicenseKey(
          licenseKey,
          {
            apiBase: env.POLAR_API_BASE,
            organizationId: env.POLAR_ORGANIZATION_ID,
            accessToken: env.POLAR_ACCESS_TOKEN,
            benefitId: env.POLAR_BENEFIT_ID,
            nowMs: nowMs(),
          },
          fetchImpl,
        );

        if (!validation.valid) {
          return jsonResponse(
            {
              ok: false,
              code: validation.code,
              error: validation.message,
            },
            validation.statusCode,
          );
        }

        const asset = resolvePlatformAsset(platform, version);
        const currentMs = nowMs();
        const expiresInSeconds = MAX_SIGNED_URL_TTL_SECONDS;
        const expiresAt = new Date(currentMs + expiresInSeconds * 1000).toISOString();

        const hasR2S3Creds = Boolean(
          env.R2_ACCOUNT_ID?.trim() &&
            env.R2_ACCESS_KEY_ID?.trim() &&
            env.R2_SECRET_ACCESS_KEY?.trim(),
        );

        let downloadUrl: string;
        if (hasR2S3Creds) {
          downloadUrl = await presignR2GetUrl({
            accountId: env.R2_ACCOUNT_ID!,
            bucketName: env.R2_BUCKET_NAME || 'cuedeck-installers',
            accessKeyId: env.R2_ACCESS_KEY_ID!,
            secretAccessKey: env.R2_SECRET_ACCESS_KEY!,
            objectKey: asset.objectKey,
            downloadFilename: asset.filename,
            expiresInSeconds,
            now: new Date(currentMs),
          });
        } else if (env.DOWNLOAD_SIGNING_SECRET?.trim()) {
          const { token } = await createFallbackWorkerDownloadToken(
            {
              objectKey: asset.objectKey,
              filename: asset.filename,
              platform: asset.platform,
              contentType: asset.contentType,
            },
            env.DOWNLOAD_SIGNING_SECRET,
            expiresInSeconds,
            currentMs,
          );
          downloadUrl = `${url.origin}/api/download/file?token=${encodeURIComponent(token)}`;
        } else {
          return jsonResponse(
            {
              ok: false,
              code: 'storage_not_configured',
              error: 'Installer storage signing is not configured on this server.',
            },
            500,
          );
        }

        return jsonResponse({
          ok: true,
          platform: asset.platform,
          filename: asset.filename,
          version,
          downloadUrl,
          expiresInSeconds,
          expiresAt,
          displayKey: validation.displayKey,
        });
      }

      if (url.pathname === '/api/download/file' && request.method === 'GET') {
        const token = url.searchParams.get('token') || '';
        const secret = env.DOWNLOAD_SIGNING_SECRET || '';
        if (!secret) {
          return jsonResponse(
            { ok: false, error: 'Download proxy signing secret is not configured.' },
            500,
          );
        }

        const verified = await verifyFallbackWorkerDownloadToken(token, secret, nowMs());
        if (!verified) {
          return jsonResponse(
            { ok: false, code: 'link_expired', error: 'Download link is invalid or has expired (5-minute limit).' },
            403,
          );
        }

        if (!env.INSTALLERS_BUCKET) {
          return jsonResponse(
            { ok: false, error: 'Installer storage bucket is not bound.' },
            500,
          );
        }

        const object = await env.INSTALLERS_BUCKET.get(verified.objectKey);
        if (!object) {
          return jsonResponse(
            { ok: false, error: `Installer object not found: ${verified.filename}` },
            404,
          );
        }

        const safeFilename = verified.filename.replace(/["\\]/g, '_');
        return new Response(object.body, {
          status: 200,
          headers: {
            'Content-Type': verified.contentType,
            'Content-Disposition': `attachment; filename="${safeFilename}"`,
            'Cache-Control': 'no-store',
            ...SECURITY_HEADERS,
          },
        });
      }

      if (url.pathname.startsWith('/api/')) {
        return jsonResponse({ ok: false, error: 'API route not found.' }, 404);
      }

      if (env.ASSETS) {
        return env.ASSETS.fetch(request);
      }

      return new Response('Not Found', { status: 404, headers: SECURITY_HEADERS });
    },
  };
}

export default createWorkerHandler();
