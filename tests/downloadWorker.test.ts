import { describe, expect, it, vi } from 'vitest';
import { createWorkerHandler, type Env } from '../worker/index';
import type { PlatformId } from '../worker/platforms';

const FIXED_NOW_MS = Date.parse('2026-12-26T20:00:00.000Z');

function createBaseEnv(overrides: Partial<Env> = {}): Env {
  return {
    CUEDECK_RELEASE_VERSION: '3.2.0',
    POLAR_API_BASE: 'https://api.polar.sh',
    POLAR_ORGANIZATION_ID: 'org_cuedeck_123',
    POLAR_ACCESS_TOKEN: 'secret_polar_token_never_leak',
    R2_BUCKET_NAME: 'cuedeck-installers',
    R2_ACCOUNT_ID: 'acc_test_1234',
    R2_ACCESS_KEY_ID: 'r2_key_id_test',
    R2_SECRET_ACCESS_KEY: 'r2_secret_never_leak',
    ...overrides,
  };
}

function makePost(path: string, body: unknown): Request {
  return new Request(`https://cuedeck.app${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('Cloudflare Worker /api/download & /api/license/status', () => {
  it('mints <= 300s presigned R2 URLs for all 5 supported platforms on valid Polar key', async () => {
    const mockFetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          status: 'granted',
          display_key: 'CUED-****-9999',
          activations_count: 1,
          limit_activations: 2,
          expires_at: null,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const worker = createWorkerHandler({ fetchImpl: mockFetch, nowMs: () => FIXED_NOW_MS });
    const env = createBaseEnv();

    const platforms: Array<[PlatformId, string]> = [
      ['win-setup', 'CueDeck.Setup.3.2.0.exe'],
      ['win-portable', 'CueDeck.3.2.0.exe'],
      ['mac-arm64', 'CueDeck-3.2.0-arm64.dmg'],
      ['mac-x64', 'CueDeck-3.2.0-x64.dmg'],
      ['linux-appimage', 'CueDeck-3.2.0.AppImage'],
    ];

    for (const [platform, expectedFilename] of platforms) {
      const res = await worker.fetch(
        makePost('/api/download', { licenseKey: 'CUED-VALID-KEY-9999', platform }),
        env,
      );
      expect(res.status).toBe(200);
      expect(res.headers.get('Cache-Control')).toBe('no-store');
      const rawText = await res.text();
      expect(rawText).not.toContain('secret_polar_token_never_leak');
      expect(rawText).not.toContain('r2_secret_never_leak');

      const data = JSON.parse(rawText);
      expect(data.ok).toBe(true);
      expect(data.filename).toBe(expectedFilename);
      expect(data.expiresInSeconds).toBeLessThanOrEqual(300);

      const signedUrl = new URL(data.downloadUrl);
      expect(Number(signedUrl.searchParams.get('X-Amz-Expires'))).toBeLessThanOrEqual(300);
      expect(signedUrl.pathname).toContain(expectedFilename);
    }

    // Verify Polar authenticated endpoint and bearer token were sent server-side
    const [calledUrl, calledInit] = mockFetch.mock.calls[0] as [string, RequestInit];
    expect(calledUrl).toBe('https://api.polar.sh/v1/license-keys/validate');
    expect((calledInit.headers as Record<string, string>).Authorization).toBe(
      'Bearer secret_polar_token_never_leak',
    );
  });

  it('rejects missing key or unsupported platform with HTTP 400', async () => {
    const mockFetch = vi.fn();
    const worker = createWorkerHandler({ fetchImpl: mockFetch, nowMs: () => FIXED_NOW_MS });
    const env = createBaseEnv();

    const noKey = await worker.fetch(makePost('/api/download', { platform: 'mac-arm64' }), env);
    expect(noKey.status).toBe(400);

    const badPlatform = await worker.fetch(
      makePost('/api/download', { licenseKey: 'CUED-1234', platform: 'solar-os' }),
      env,
    );
    expect(badPlatform.status).toBe(400);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('returns 401/403 for invalid, revoked, or expired Polar keys', async () => {
    const env = createBaseEnv();

    const invalidWorker = createWorkerHandler({
      nowMs: () => FIXED_NOW_MS,
      fetchImpl: async () => new Response(JSON.stringify({ detail: 'License key not found' }), { status: 404 }),
    });
    const invalidRes = await invalidWorker.fetch(
      makePost('/api/download', { licenseKey: 'BAD-KEY', platform: 'win-setup' }),
      env,
    );
    expect(invalidRes.status).toBe(401);

    const revokedWorker = createWorkerHandler({
      nowMs: () => FIXED_NOW_MS,
      fetchImpl: async () => new Response(JSON.stringify({ status: 'revoked' }), { status: 200 }),
    });
    const revokedRes = await revokedWorker.fetch(
      makePost('/api/download', { licenseKey: 'REVOKED-KEY', platform: 'win-setup' }),
      env,
    );
    expect(revokedRes.status).toBe(403);

    const expiredWorker = createWorkerHandler({
      nowMs: () => FIXED_NOW_MS,
      fetchImpl: async () =>
        new Response(
          JSON.stringify({ status: 'granted', expires_at: '2026-01-01T00:00:00.000Z' }),
          { status: 200 },
        ),
    });
    const expiredRes = await expiredWorker.fetch(
      makePost('/api/download', { licenseKey: 'EXPIRED-KEY', platform: 'win-setup' }),
      env,
    );
    expect(expiredRes.status).toBe(403);
  });

  it('returns 502 when Polar upstream fails', async () => {
    const worker = createWorkerHandler({
      nowMs: () => FIXED_NOW_MS,
      fetchImpl: async () => new Response('Server error', { status: 500 }),
    });
    const res = await worker.fetch(
      makePost('/api/download', { licenseKey: 'KEY-1', platform: 'linux-appimage' }),
      createBaseEnv(),
    );
    expect(res.status).toBe(502);
  });

  it('supports HMAC fallback download URLs backed by INSTALLERS_BUCKET binding', async () => {
    const worker = createWorkerHandler({
      nowMs: () => FIXED_NOW_MS,
      fetchImpl: async () =>
        new Response(JSON.stringify({ status: 'granted', display_key: 'CUED-****-OKAY' }), {
          status: 200,
        }),
    });

    const fakeBucket = {
      get: vi.fn(async (key: string) => {
        if (key === 'releases/v3.2.0/CueDeck-3.2.0.AppImage') {
          return { body: 'fake-appimage-bytes' };
        }
        return null;
      }),
    } as unknown as R2Bucket;

    const env = createBaseEnv({
      R2_ACCOUNT_ID: '',
      R2_ACCESS_KEY_ID: '',
      R2_SECRET_ACCESS_KEY: '',
      DOWNLOAD_SIGNING_SECRET: 'fallback-signing-secret-with-good-entropy',
      INSTALLERS_BUCKET: fakeBucket,
    });

    const mintRes = await worker.fetch(
      makePost('/api/download', { licenseKey: 'CUED-OK', platform: 'linux-appimage' }),
      env,
    );
    expect(mintRes.status).toBe(200);
    const mintData = await mintRes.json() as { downloadUrl: string; expiresInSeconds: number };
    expect(mintData.expiresInSeconds).toBe(300);

    const fileRes = await worker.fetch(new Request(mintData.downloadUrl), env);
    expect(fileRes.status).toBe(200);
    expect(fileRes.headers.get('Content-Disposition')).toBe(
      'attachment; filename="CueDeck-3.2.0.AppImage"',
    );
    expect(await fileRes.text()).toBe('fake-appimage-bytes');

    // Expired link fails after 5 minutes
    const expiredWorker = createWorkerHandler({
      nowMs: () => FIXED_NOW_MS + 301_000,
    });
    const expiredFileRes = await expiredWorker.fetch(new Request(mintData.downloadUrl), env);
    expect(expiredFileRes.status).toBe(403);
  });

  it('returns verified metadata and platforms list from /api/license/status', async () => {
    const worker = createWorkerHandler({
      nowMs: () => FIXED_NOW_MS,
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            status: 'granted',
            display_key: 'CUED-****-1234',
            activations_count: 1,
            limit_activations: 2,
          }),
          { status: 200 },
        ),
    });

    const res = await worker.fetch(
      makePost('/api/license/status', { licenseKey: 'CUED-TEST-1234' }),
      createBaseEnv(),
    );
    expect(res.status).toBe(200);
    const data = await res.json() as {
      valid: boolean;
      platforms: unknown[];
      displayKey: string;
      activationsReported: boolean;
    };
    expect(data.valid).toBe(true);
    expect(data.displayKey).toBe('CUED-****-1234');
    expect(data.activationsReported).toBe(true);
    expect(data.platforms).toHaveLength(5);
  });

  it('sets activationsReported=false when Polar validate omits activations_count and rejects wrong benefit_id', async () => {
    const worker = createWorkerHandler({
      nowMs: () => FIXED_NOW_MS,
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            status: 'granted',
            display_key: 'CUEDECK-****-8888',
            benefit_id: 'benefit_cuedeck_desktop',
            limit_activations: 2,
            usage: 0,
          }),
          { status: 200 },
        ),
    });

    const okRes = await worker.fetch(
      makePost('/api/license/status', { licenseKey: 'CUEDECK-TEST-8888' }),
      createBaseEnv({ POLAR_BENEFIT_ID: 'benefit_cuedeck_desktop' }),
    );
    expect(okRes.status).toBe(200);
    const okData = (await okRes.json()) as {
      valid: boolean;
      activationsReported: boolean;
      activationLimit: number;
    };
    expect(okData.valid).toBe(true);
    expect(okData.activationsReported).toBe(false);
    expect(okData.activationLimit).toBe(2);

    const mismatchRes = await worker.fetch(
      makePost('/api/license/status', { licenseKey: 'CUEDECK-TEST-8888' }),
      createBaseEnv({ POLAR_BENEFIT_ID: 'benefit_different_product' }),
    );
    expect(mismatchRes.status).toBe(403);
  });
});
