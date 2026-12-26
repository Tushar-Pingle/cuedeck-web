import { MAX_SIGNED_URL_TTL_SECONDS, type PlatformId } from './platforms';

const encoder = new TextEncoder();

export interface R2PresignConfig {
  accountId: string;
  bucketName: string;
  accessKeyId: string;
  secretAccessKey: string;
  objectKey: string;
  downloadFilename: string;
  expiresInSeconds?: number;
  now?: Date;
}

function encodeRfc3986(value: string): string {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

function encodeObjectKeyPath(objectKey: string): string {
  return objectKey
    .replace(/^\/+/, '')
    .split('/')
    .map((segment) => encodeRfc3986(segment))
    .join('/');
}

function toAmzDate(date: Date): { amzDate: string; dateStamp: string } {
  const iso = date.toISOString(); // YYYY-MM-DDTHH:mm:ss.sssZ
  const dateStamp = iso.slice(0, 10).replace(/-/g, '');
  const timeStamp = iso.slice(11, 19).replace(/:/g, '');
  return {
    amzDate: `${dateStamp}T${timeStamp}Z`,
    dateStamp,
  };
}

function toHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let out = '';
  for (let i = 0; i < bytes.length; i += 1) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

async function sha256Hex(message: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(message));
  return toHex(digest);
}

async function hmacSha256Raw(
  keyBytes: Uint8Array,
  message: string,
): Promise<Uint8Array> {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(message));
  return new Uint8Array(sig);
}

async function deriveSigningKey(
  secretAccessKey: string,
  dateStamp: string,
  region: string,
  service: string,
): Promise<Uint8Array> {
  const kDate = await hmacSha256Raw(encoder.encode(`AWS4${secretAccessKey}`), dateStamp);
  const kRegion = await hmacSha256Raw(kDate, region);
  const kService = await hmacSha256Raw(kRegion, service);
  return hmacSha256Raw(kService, 'aws4_request');
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function timingSafeStringEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function assertValidTtl(ttl: number): number {
  if (!Number.isInteger(ttl) || ttl < 1 || ttl > MAX_SIGNED_URL_TTL_SECONDS) {
    throw new RangeError(
      `Signed download URL TTL must be an integer between 1 and ${MAX_SIGNED_URL_TTL_SECONDS} seconds (got ${ttl}).`,
    );
  }
  return ttl;
}

/**
 * Generates an AWS Signature Version 4 presigned GET URL for a private Cloudflare R2 object.
 * Hard-capped at 300 seconds (5 minutes) per ADR-004 and QUALITY_STANDARDS.md.
 */
export async function presignR2GetUrl(config: R2PresignConfig): Promise<string> {
  const ttl = assertValidTtl(config.expiresInSeconds ?? MAX_SIGNED_URL_TTL_SECONDS);
  const now = config.now ?? new Date();
  const region = 'auto';
  const service = 's3';
  const { amzDate, dateStamp } = toAmzDate(now);

  const accountId = config.accountId.trim();
  const bucketName = config.bucketName.trim();
  if (!accountId || !bucketName || !config.accessKeyId.trim() || !config.secretAccessKey.trim()) {
    throw new Error('Missing Cloudflare R2 S3 signing credentials.');
  }

  const host = `${accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${encodeRfc3986(bucketName)}/${encodeObjectKeyPath(config.objectKey)}`;
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const credential = `${config.accessKeyId.trim()}/${credentialScope}`;
  const safeFilename = config.downloadFilename.replace(/["\\]/g, '_');

  const queryParams: Array<[string, string]> = [
    ['X-Amz-Algorithm', 'AWS4-HMAC-SHA256'],
    ['X-Amz-Credential', credential],
    ['X-Amz-Date', amzDate],
    ['X-Amz-Expires', String(ttl)],
    ['X-Amz-SignedHeaders', 'host'],
    ['response-content-disposition', `attachment; filename="${safeFilename}"`],
  ];

  const encodedSorted = queryParams
    .map(([k, v]) => [encodeRfc3986(k), encodeRfc3986(v)] as const)
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));

  const canonicalQueryString = encodedSorted.map(([k, v]) => `${k}=${v}`).join('&');
  const canonicalHeaders = `host:${host}\n`;
  const canonicalRequest = [
    'GET',
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    'host',
    'UNSIGNED-PAYLOAD',
  ].join('\n');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    await sha256Hex(canonicalRequest),
  ].join('\n');

  const signingKey = await deriveSigningKey(
    config.secretAccessKey.trim(),
    dateStamp,
    region,
    service,
  );
  const signatureBytes = await hmacSha256Raw(signingKey, stringToSign);
  const signatureHex = toHex(signatureBytes.buffer as ArrayBuffer);

  return `https://${host}${canonicalUri}?${canonicalQueryString}&X-Amz-Signature=${signatureHex}`;
}

export interface FallbackDownloadTokenPayload {
  objectKey: string;
  filename: string;
  platform: PlatformId;
  contentType: string;
  exp: number; // unix epoch seconds
}

export async function createFallbackWorkerDownloadToken(
  payload: Omit<FallbackDownloadTokenPayload, 'exp'>,
  secret: string,
  expiresInSeconds = MAX_SIGNED_URL_TTL_SECONDS,
  nowMs = Date.now(),
): Promise<{ token: string; exp: number }> {
  const ttl = assertValidTtl(expiresInSeconds);
  if (!secret || secret.trim().length < 16) {
    throw new Error('DOWNLOAD_SIGNING_SECRET must be at least 16 characters.');
  }
  const exp = Math.floor(nowMs / 1000) + ttl;
  const fullPayload: FallbackDownloadTokenPayload = { ...payload, exp };
  const payloadB64 = toBase64Url(encoder.encode(JSON.stringify(fullPayload)));
  const sigBytes = await hmacSha256Raw(encoder.encode(secret.trim()), payloadB64);
  return {
    token: `${payloadB64}.${toBase64Url(sigBytes)}`,
    exp,
  };
}

export async function verifyFallbackWorkerDownloadToken(
  token: string,
  secret: string,
  nowMs = Date.now(),
): Promise<FallbackDownloadTokenPayload | null> {
  if (!token || !secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSigBytes = await hmacSha256Raw(encoder.encode(secret.trim()), payloadB64);
  const expectedSigB64 = toBase64Url(expectedSigBytes);
  if (!timingSafeStringEqual(sigB64, expectedSigB64)) {
    return null;
  }

  let parsed: Partial<FallbackDownloadTokenPayload>;
  try {
    const json = new TextDecoder().decode(fromBase64Url(payloadB64));
    parsed = JSON.parse(json) as Partial<FallbackDownloadTokenPayload>;
  } catch {
    return null;
  }

  if (
    typeof parsed.objectKey !== 'string' ||
    typeof parsed.filename !== 'string' ||
    typeof parsed.platform !== 'string' ||
    typeof parsed.contentType !== 'string' ||
    typeof parsed.exp !== 'number'
  ) {
    return null;
  }

  const nowSec = Math.floor(nowMs / 1000);
  if (parsed.exp < nowSec || parsed.exp - nowSec > MAX_SIGNED_URL_TTL_SECONDS + 5) {
    return null;
  }

  return parsed as FallbackDownloadTokenPayload;
}
