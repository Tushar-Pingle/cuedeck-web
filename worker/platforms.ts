export type PlatformId =
  | 'win-setup'
  | 'win-portable'
  | 'mac-arm64'
  | 'mac-x64'
  | 'linux-appimage';

export const MAX_SIGNED_URL_TTL_SECONDS = 300;
export const DEFAULT_RELEASE_VERSION = '3.1.1';

export interface PlatformAsset {
  platform: PlatformId;
  label: string;
  osName: string;
  arch: string;
  filename: string;
  objectKey: string;
  sizeLabel: string;
  contentType: string;
  notes: string;
}

interface PlatformTemplate {
  platform: PlatformId;
  label: string;
  osName: string;
  arch: string;
  filename: (version: string) => string;
  sizeLabel: string;
  contentType: string;
  notes: string;
}

const PLATFORM_TEMPLATES: readonly PlatformTemplate[] = [
  {
    platform: 'mac-arm64',
    label: 'macOS (Apple Silicon)',
    osName: 'macOS',
    arch: 'arm64 (M1–M4)',
    filename: (v) => `CueDeck-${v}-arm64.dmg`,
    sizeLabel: '~132 MB',
    contentType: 'application/x-apple-diskimage',
    notes: 'Recommended for M1, M2, M3, and M4 Macs.',
  },
  {
    platform: 'mac-x64',
    label: 'macOS (Intel)',
    osName: 'macOS',
    arch: 'x64',
    filename: (v) => `CueDeck-${v}-x64.dmg`,
    sizeLabel: '~138 MB',
    contentType: 'application/x-apple-diskimage',
    notes: 'For Intel-based MacBook Pro / MacBook Air models.',
  },
  {
    platform: 'win-setup',
    label: 'Windows Installer (NSIS)',
    osName: 'Windows',
    arch: 'x64',
    filename: (v) => `CueDeck.Setup.${v}.exe`,
    sizeLabel: '~124 MB',
    contentType: 'application/vnd.microsoft.portable-executable',
    notes: 'Standard Windows 10/11 installer with Start Menu shortcut.',
  },
  {
    platform: 'win-portable',
    label: 'Windows Portable',
    osName: 'Windows',
    arch: 'x64',
    filename: (v) => `CueDeck.${v}.exe`,
    sizeLabel: '~122 MB',
    contentType: 'application/vnd.microsoft.portable-executable',
    notes: 'Run directly without installation — ideal for USB drives.',
  },
  {
    platform: 'linux-appimage',
    label: 'Linux AppImage',
    osName: 'Linux',
    arch: 'x86_64',
    filename: (v) => `CueDeck-${v}.AppImage`,
    sizeLabel: '~128 MB',
    contentType: 'application/octet-stream',
    notes: 'Universal AppImage. Run chmod +x before launching.',
  },
] as const;

const TEMPLATE_BY_ID = new Map<PlatformId, PlatformTemplate>(
  PLATFORM_TEMPLATES.map((t) => [t.platform, t]),
);

export function isValidPlatform(value: unknown): value is PlatformId {
  return typeof value === 'string' && TEMPLATE_BY_ID.has(value as PlatformId);
}

export function normalizeVersion(rawVersion?: string): string {
  const cleaned = (rawVersion ?? '').trim().replace(/^v/i, '');
  if (/^\d+\.\d+\.\d+(-[a-zA-Z0-9.-]+)?$/.test(cleaned)) {
    return cleaned;
  }
  return DEFAULT_RELEASE_VERSION;
}

export function resolvePlatformAsset(
  platform: PlatformId,
  rawVersion?: string,
): PlatformAsset {
  const template = TEMPLATE_BY_ID.get(platform);
  if (!template) {
    throw new Error(`Unsupported platform: ${String(platform)}`);
  }
  const version = normalizeVersion(rawVersion);
  const filename = template.filename(version);
  return {
    platform: template.platform,
    label: template.label,
    osName: template.osName,
    arch: template.arch,
    filename,
    objectKey: `releases/v${version}/${filename}`,
    sizeLabel: template.sizeLabel,
    contentType: template.contentType,
    notes: template.notes,
  };
}

export function listPlatformAssets(rawVersion?: string): PlatformAsset[] {
  return PLATFORM_TEMPLATES.map((t) => resolvePlatformAsset(t.platform, rawVersion));
}
