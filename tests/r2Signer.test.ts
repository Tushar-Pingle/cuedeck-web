import { describe, expect, it } from 'vitest';
import {
  assertValidTtl,
  createFallbackWorkerDownloadToken,
  presignR2GetUrl,
  verifyFallbackWorkerDownloadToken,
} from '../worker/r2Signer';

describe('Cloudflare R2 AWS SigV4 Presigner', () => {
  const baseConfig = {
    accountId: '0123456789abcdef0123456789abcdef',
    bucketName: 'cuedeck-installers',
    accessKeyId: 'test-access-key-id',
    secretAccessKey: 'test-secret-access-key-value',
    objectKey: 'releases/v3.1.1/CueDeck-3.1.1-arm64.dmg',
    downloadFilename: 'CueDeck-3.1.1-arm64.dmg',
    now: new Date('2026-12-26T20:00:00.000Z'),
  };

  it('produces a deterministic SigV4 GET URL capped at 300 seconds', async () => {
    const urlA = await presignR2GetUrl({ ...baseConfig, expiresInSeconds: 300 });
    const urlB = await presignR2GetUrl({ ...baseConfig, expiresInSeconds: 300 });
    expect(urlA).toBe(urlB);

    const parsed = new URL(urlA);
    expect(parsed.origin).toBe(`https://${baseConfig.accountId}.r2.cloudflarestorage.com`);
    expect(parsed.pathname).toBe('/cuedeck-installers/releases/v3.1.1/CueDeck-3.1.1-arm64.dmg');
    expect(parsed.searchParams.get('X-Amz-Algorithm')).toBe('AWS4-HMAC-SHA256');
    expect(parsed.searchParams.get('X-Amz-Expires')).toBe('300');
    expect(parsed.searchParams.get('X-Amz-Date')).toBe('20261226T200000Z');
    expect(parsed.searchParams.get('X-Amz-SignedHeaders')).toBe('host');
    expect(parsed.searchParams.get('X-Amz-Credential')).toBe(
      'test-access-key-id/20261226/auto/s3/aws4_request',
    );
    expect(parsed.searchParams.get('response-content-disposition')).toBe(
      'attachment; filename="CueDeck-3.1.1-arm64.dmg"',
    );
    expect(parsed.searchParams.get('X-Amz-Signature')).toMatch(/^[0-9a-f]{64}$/);
    expect(urlA).not.toContain(baseConfig.secretAccessKey);
  });

  it('rejects TTL values greater than 300 seconds or less than 1 second', async () => {
    expect(() => assertValidTtl(301)).toThrow(RangeError);
    expect(() => assertValidTtl(0)).toThrow(RangeError);
    expect(() => assertValidTtl(-10)).toThrow(RangeError);
    await expect(presignR2GetUrl({ ...baseConfig, expiresInSeconds: 600 })).rejects.toThrow(
      RangeError,
    );
  });

  it('signs and verifies fallback Worker download tokens and rejects expired or tampered tokens', async () => {
    const secret = 'super-long-local-signing-secret-1234';
    const nowMs = Date.parse('2026-12-26T20:00:00.000Z');
    const { token } = await createFallbackWorkerDownloadToken(
      {
        objectKey: 'releases/v3.1.1/CueDeck.Setup.3.1.1.exe',
        filename: 'CueDeck.Setup.3.1.1.exe',
        platform: 'win-setup',
        contentType: 'application/vnd.microsoft.portable-executable',
      },
      secret,
      300,
      nowMs,
    );

    // Valid within 5-minute window
    const valid = await verifyFallbackWorkerDownloadToken(token, secret, nowMs + 120_000);
    expect(valid?.filename).toBe('CueDeck.Setup.3.1.1.exe');

    // Rejected after expiry
    const expired = await verifyFallbackWorkerDownloadToken(token, secret, nowMs + 301_000);
    expect(expired).toBeNull();

    // Rejected if tampered
    const tampered = `${token.slice(0, -1)}${token.endsWith('a') ? 'b' : 'a'}`;
    expect(await verifyFallbackWorkerDownloadToken(tampered, secret, nowMs)).toBeNull();
  });
});
