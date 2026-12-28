import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  KeyRound,
  Loader2,
  Lock,
  Monitor,
  ShieldCheck,
} from 'lucide-react';
import {
  DEFAULT_RELEASE_VERSION,
  DOWNLOAD_PLATFORMS,
  POLAR_PORTAL_URL,
  type DownloadPlatformInfo,
} from '../data/siteData';

type PlatformId = DownloadPlatformInfo['platform'];

interface VerifiedLicense {
  displayKey: string;
  activationsUsed: number;
  activationsReported: boolean;
  activationLimit: number;
  version: string;
  platforms: DownloadPlatformInfo[];
}

interface ActiveLinkState {
  platform: PlatformId;
  filename: string;
  downloadUrl: string;
  expiresAtMs: number;
}

interface DownloadPortalProps {
  onBackHome: () => void;
  onOpenPricing: () => void;
}

function detectDesktopRecommendation(): { recommended: PlatformId | null; isMobile: boolean } {
  if (typeof navigator === 'undefined') {
    return { recommended: 'mac-arm64', isMobile: false };
  }
  const ua = navigator.userAgent.toLowerCase();
  const isMobile = /android|iphone|ipad|ipod|mobile/.test(ua);
  if (isMobile) return { recommended: null, isMobile: true };
  if (ua.includes('win')) return { recommended: 'win-setup', isMobile: false };
  if (ua.includes('linux')) return { recommended: 'linux-appimage', isMobile: false };
  if (ua.includes('mac')) return { recommended: 'mac-arm64', isMobile: false };
  return { recommended: 'mac-arm64', isMobile: false };
}

function formatCountdown(remainingSec: number): string {
  const clamped = Math.max(0, Math.floor(remainingSec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const DownloadPortal: React.FC<DownloadPortalProps> = ({ onBackHome, onOpenPricing }) => {
  const [licenseKey, setLicenseKey] = useState('');
  const [checking, setChecking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verified, setVerified] = useState<VerifiedLicense | null>(null);
  const [mintingPlatform, setMintingPlatform] = useState<PlatformId | null>(null);
  const [activeLink, setActiveLink] = useState<ActiveLinkState | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const { recommended, isMobile } = useMemo(() => detectDesktopRecommendation(), []);

  useEffect(() => {
    if (!activeLink) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeLink]);

  const remainingSec = activeLink
    ? Math.max(0, Math.ceil((activeLink.expiresAtMs - nowMs) / 1000))
    : 0;

  const handleVerifyKey = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = licenseKey.trim();
    if (!trimmed) {
      setErrorMsg('Please enter your license key from your Polar receipt.');
      return;
    }

    setChecking(true);
    setErrorMsg(null);
    setActiveLink(null);

    try {
      const res = await fetch('/api/license/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseKey: trimmed }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        valid?: boolean;
        error?: string;
        displayKey?: string;
        activationsUsed?: number;
        activationsReported?: boolean;
        activationLimit?: number;
        version?: string;
        platforms?: DownloadPlatformInfo[];
      };

      if (!res.ok || !data.valid) {
        setVerified(null);
        setErrorMsg(
          data.error ||
            'Could not verify this license key. Double-check the key from your Polar receipt.',
        );
        return;
      }

      setVerified({
        displayKey: data.displayKey || 'CUEDECK-****-VERIFIED',
        activationsUsed: data.activationsUsed ?? 0,
        activationsReported: Boolean(data.activationsReported),
        activationLimit: data.activationLimit ?? 2,
        version: data.version || DEFAULT_RELEASE_VERSION,
        platforms:
          Array.isArray(data.platforms) && data.platforms.length > 0
            ? data.platforms
            : DOWNLOAD_PLATFORMS,
      });
    } catch {
      setVerified(null);
      setErrorMsg('Unable to reach the download verification service. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  const handleMintDownload = async (platform: PlatformId) => {
    setMintingPlatform(platform);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseKey: licenseKey.trim(), platform }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        downloadUrl?: string;
        filename?: string;
        expiresInSeconds?: number;
        expiresAt?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.downloadUrl) {
        setErrorMsg(data.error || 'Could not generate your download link. Please try again.');
        return;
      }

      const parsedExp = data.expiresAt ? Date.parse(data.expiresAt) : NaN;
      const ttlMs = (data.expiresInSeconds ?? 300) * 1000;
      setNowMs(Date.now());
      setActiveLink({
        platform,
        filename: data.filename || platform,
        downloadUrl: data.downloadUrl,
        expiresAtMs: Number.isFinite(parsedExp) ? parsedExp : Date.now() + ttlMs,
      });
    } catch {
      setErrorMsg('Network error while preparing your installer download. Please try again.');
    } finally {
      setMintingPlatform(null);
    }
  };

  return (
    <section className="mx-auto min-h-[78vh] max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <button
        id="portal-back-btn"
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to CueDeck
      </button>

      <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-cyan-deck">
            Release v{verified?.version ?? DEFAULT_RELEASE_VERSION} · Verified Customer Vault
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.035em] text-[#F5F7FA] sm:text-4xl lg:text-5xl">
            Download CueDeck Desktop
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm text-zinc-400 sm:text-base">
            Enter the license key from your Polar receipt to unlock native macOS, Windows, and Linux
            installers. Links expire automatically after 5 minutes for security.
          </p>
        </div>

        <a
          href={POLAR_PORTAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="cta-secondary inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs"
        >
          Manage Devices
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {isMobile && (
        <div className="mt-6 rounded-2xl border border-amber-deck/35 bg-amber-deck/10 px-4 py-3 text-xs leading-relaxed text-amber-100">
          CueDeck is a desktop app for macOS, Windows, and Linux. Open this page on your laptop or
          studio computer to install.
        </div>
      )}

      {/* License Verification & Unlocked Downloads Vault */}
      <div className="studio-surface-elevated mt-8 rounded-3xl p-6 sm:p-8">
        {!verified ? (
          <form onSubmit={handleVerifyKey} className="space-y-4">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-300">
              <Lock className="h-3.5 w-3.5 text-amber-deck" />
              Enter Your License Key to Unlock Installers
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <label htmlFor="portal-license-input" className="sr-only">
                CueDeck License Key
              </label>
              <div className="relative flex-1">
                <KeyRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="portal-license-input"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={licenseKey}
                  onChange={(e) => setLicenseKey(e.target.value)}
                  placeholder="CUEDECK-XXXX-XXXX-XXXX"
                  className="w-full rounded-full border border-white/15 bg-[#06080C] py-3.5 pl-11 pr-5 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-white/40 focus:outline-none"
                />
              </div>
              <button
                id="portal-verify-btn"
                type="submit"
                disabled={checking}
                className="cta-primary inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-7 py-3.5 text-sm disabled:opacity-60"
              >
                {checking ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verifying…
                  </>
                ) : (
                  'Unlock Downloads'
                )}
              </button>
            </div>

            {errorMsg && (
              <div
                id="portal-error-banner"
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex flex-col gap-3 pt-1 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Your key is validated directly via Polar.sh and never stored in browser storage.
              </p>
              <button
                id="portal-buy-link"
                type="button"
                onClick={onOpenPricing}
                className="w-fit font-medium text-zinc-200 transition hover:text-white hover:underline"
              >
                Need a license? Get Founding 100 ($49) →
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    License Verified · v{verified.version}
                  </div>
                  <div id="portal-verified-key" className="font-mono text-sm text-zinc-100">
                    {verified.displayKey}{' '}
                    <span className="text-zinc-500">
                      {verified.activationsReported
                        ? `(${verified.activationsUsed}/${verified.activationLimit} devices used)`
                        : `(Up to ${verified.activationLimit} devices)`}
                    </span>
                  </div>
                </div>
              </div>

              <button
                id="portal-switch-key-btn"
                type="button"
                onClick={() => {
                  setVerified(null);
                  setActiveLink(null);
                  setErrorMsg(null);
                }}
                className="cta-secondary rounded-full px-4 py-1.5 text-xs"
              >
                Change Key
              </button>
            </div>

            {errorMsg && (
              <div
                id="portal-error-banner"
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Active 5-minute download link banner */}
            {activeLink && (
              <div
                id="portal-signed-link-banner"
                className="flex flex-col gap-3 rounded-2xl border border-cyan-deck/40 bg-cyan-deck/10 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold text-cyan-deck">
                    <Clock className="h-3.5 w-3.5" />
                    {remainingSec > 0
                      ? `Download link active for ${formatCountdown(remainingSec)} (expires after 5 minutes for security)`
                      : 'Download link expired. Click below to generate a fresh link.'}
                  </div>
                  <div className="mt-1 font-mono text-xs text-zinc-200">{activeLink.filename}</div>
                </div>

                {remainingSec > 0 ? (
                  <a
                    id="portal-direct-download-link"
                    href={activeLink.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-primary inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-full px-5 py-2 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Start Download
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleMintDownload(activeLink.platform)}
                    className="cta-secondary inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs"
                  >
                    Refresh Link
                  </button>
                )}
              </div>
            )}

            <div
              id="portal-windows-warning-note"
              className="rounded-2xl border border-amber-deck/35 bg-amber-deck/10 px-4 py-3.5 text-sm leading-relaxed text-zinc-300"
            >
              <h2 className="font-semibold text-amber-100">On Windows, expect a security warning</h2>
              <p className="mt-1">
                CueDeck is new and its Windows installer isn&apos;t code-signed yet, so Chrome or
                Windows may say it isn&apos;t commonly downloaded or is unrecognized. If you
                downloaded it from this page:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>
                  <strong className="text-zinc-100">Chrome:</strong> open the downloads list, select
                  the file, then choose &ldquo;Download suspicious file&rdquo;.
                </li>
                <li>
                  <strong className="text-zinc-100">Windows:</strong> choose &ldquo;More info&rdquo;,
                  then &ldquo;Run anyway&rdquo;.
                </li>
              </ul>
              <p className="mt-2">
                If a warning names a virus or malware, don&apos;t open the file. Email{' '}
                <a href="mailto:support@cuedeckdj.com" className="text-zinc-100 underline">
                  support@cuedeckdj.com
                </a>
                .
              </p>
            </div>

            {/* Unlocked Platform Installers */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {verified.platforms.map((item) => {
                const isRec = item.platform === recommended;
                const isMinting = mintingPlatform === item.platform;
                return (
                  <div
                    key={item.platform}
                    className={`flex flex-col justify-between rounded-2xl border p-5 ${
                      isRec
                        ? 'border-cyan-deck/45 bg-[#0D1620]'
                        : 'border-white/[0.08] bg-[#090B10]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                          <Monitor className="h-3.5 w-3.5" />
                          {item.osName}
                        </span>
                        {isRec && (
                          <span className="rounded-full bg-cyan-deck/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-deck">
                            Recommended
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2.5 font-display text-base font-semibold text-[#F5F7FA]">
                        {item.label}
                      </h3>
                      <div className="mt-1 font-mono text-[11px] text-zinc-500">
                        {item.arch} · {item.sizeLabel}
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">{item.notes}</p>
                    </div>

                    <button
                      id={`download-btn-${item.platform}`}
                      type="button"
                      disabled={Boolean(mintingPlatform)}
                      onClick={() => handleMintDownload(item.platform)}
                      className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition disabled:opacity-55 ${
                        isRec ? 'cta-primary' : 'cta-secondary'
                      }`}
                    >
                      {isMinting ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Preparing…
                        </>
                      ) : (
                        <>
                          <Download className="h-3.5 w-3.5" />
                          Get Download Link
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Preview of Included Builds while Locked (eliminates barren empty space) */}
      {!verified && (
        <div className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-zinc-200">
              Included in CueDeck Desktop v{DEFAULT_RELEASE_VERSION}
            </h2>
            <span className="font-mono text-xs text-zinc-500">
              5 native binaries · Private R2 delivery
            </span>
          </div>

          <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {DOWNLOAD_PLATFORMS.map((item) => {
              const isRec = item.platform === recommended;
              return (
                <div
                  key={item.platform}
                  className="studio-surface flex flex-col justify-between rounded-2xl p-4 opacity-85"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                        <Monitor className="h-3.5 w-3.5 text-zinc-500" />
                        {item.osName}
                      </span>
                      {isRec ? (
                        <span className="rounded-full border border-cyan-deck/30 bg-cyan-deck/10 px-2 py-0.5 font-mono text-[10px] text-cyan-deck">
                          Your OS
                        </span>
                      ) : (
                        <Lock className="h-3 w-3 text-zinc-600" />
                      )}
                    </div>
                    <div className="mt-2 font-display text-sm font-semibold text-zinc-100">
                      {item.label}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-zinc-500">
                      {item.arch} · {item.sizeLabel}
                    </div>
                  </div>
                  <div className="mt-3 truncate font-mono text-[10px] text-zinc-600">
                    {item.filename}
                  </div>
                </div>
              );
            })}
            <div className="studio-surface flex flex-col justify-between rounded-2xl border-cyan-deck/20 p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-cyan-deck">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    License Terms
                  </span>
                </div>
                <div className="mt-2 font-display text-sm font-semibold text-zinc-100">
                  2 Devices · 14-Day Offline
                </div>
                <div className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                  Every binary includes all 6 MIDI profiles, 100 tracks, and offline 4-stems.
                </div>
              </div>
              <div className="mt-3 font-mono text-[10px] text-zinc-500">
                Free v3.x updates included
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
