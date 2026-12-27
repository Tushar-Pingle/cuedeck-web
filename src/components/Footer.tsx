import React from 'react';

interface FooterProps {
  onNavigate: (path: string, hash?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const portalUrl =
    (import.meta.env.VITE_POLAR_PORTAL_URL as string | undefined)?.trim() ||
    'https://polar.sh/purchases';

  return (
    <footer className="bg-[#050608] py-14 text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-white/[0.08] pb-10 md:flex-row md:items-center">
          <div>
            <button
              id="footer-logo-btn"
              type="button"
              onClick={() => onNavigate('/')}
              className="group flex items-center gap-2.5 text-[#F5F7FA] transition hover:opacity-85 focus:outline-none"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#101319]">
                <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                  <circle cx="12" cy="12" r="8.5" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.6" />
                  <path
                    d="M12 3.5 A8.5 8.5 0 0 1 20.5 12"
                    fill="none"
                    stroke="#22D3EE"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="12" cy="12" r="2.3" fill="#F5F7FA" />
                </svg>
              </span>
              <span className="font-display text-base font-bold tracking-[-0.03em]">CueDeck</span>
            </button>
            <p className="mt-2.5 max-w-md text-xs leading-relaxed text-zinc-500">
              Interactive falling-cue AI DJ trainer for macOS, Windows, and Linux. Engineered in
              Canada.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-400">
            <button
              type="button"
              onClick={() => onNavigate('/', '#showcase')}
              className="transition hover:text-white"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/', '#controllers')}
              className="transition hover:text-white"
            >
              Controllers
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/', '#demo')}
              className="transition hover:text-white"
            >
              Live Demo
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/', '#pricing')}
              className="transition hover:text-white"
            >
              Pricing
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/download')}
              className="transition hover:text-white"
            >
              Download
            </button>
            <a
              href={portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-white"
            >
              Manage License &amp; Devices
            </a>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 text-[11px] leading-relaxed text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            CueDeck is an independent training application and is not affiliated with or endorsed by
            AlphaTheta / Pioneer DJ, Serato, or inMusic / Numark. All product names and trademarks
            belong to their respective owners.
          </p>
          <p className="shrink-0 font-mono text-zinc-500">© {new Date().getFullYear()} CueDeck</p>
        </div>
      </div>
    </footer>
  );
};
