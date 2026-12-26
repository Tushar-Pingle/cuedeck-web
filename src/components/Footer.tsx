import React from 'react';
import { Disc3 } from 'lucide-react';

interface FooterProps {
  onNavigate: (path: string, hash?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const portalUrl =
    (import.meta.env.VITE_POLAR_PORTAL_URL as string | undefined)?.trim() ||
    'https://polar.sh/purchases';

  return (
    <footer className="bg-[#05070A] py-12 text-slate-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-slate-800/80 pb-8 md:flex-row md:items-center">
          <div>
            <button
              id="footer-logo-btn"
              type="button"
              onClick={() => onNavigate('/')}
              className="flex items-center gap-2 text-slate-100 transition hover:opacity-85 focus:outline-none"
            >
              <Disc3 className="h-4 w-4 text-cyan-deck" />
              <span className="font-display text-base font-bold">
                Cue<span className="text-cyan-deck">Deck</span>
              </span>
            </button>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-400">
              Interactive falling-cue AI DJ trainer for macOS, Windows, and Linux. Built in Canada.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-300">
            <button type="button" onClick={() => onNavigate('/', '#showcase')} className="hover:text-cyan-deck">
              Features
            </button>
            <button type="button" onClick={() => onNavigate('/', '#controllers')} className="hover:text-cyan-deck">
              Controllers
            </button>
            <button type="button" onClick={() => onNavigate('/', '#demo')} className="hover:text-cyan-deck">
              Live Demo
            </button>
            <button type="button" onClick={() => onNavigate('/', '#pricing')} className="hover:text-cyan-deck">
              Pricing
            </button>
            <button type="button" onClick={() => onNavigate('/download')} className="hover:text-cyan-deck">
              Download
            </button>
            <a href={portalUrl} target="_blank" rel="noopener noreferrer" className="hover:text-cyan-deck">
              Manage License & Devices
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 text-[11px] leading-relaxed text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            CueDeck is an independent training application and is not affiliated with or endorsed by
            AlphaTheta / Pioneer DJ, Serato, or inMusic / Numark. All product names and trademarks
            belong to their respective owners.
          </p>
          <p className="shrink-0 font-mono">© {new Date().getFullYear()} CueDeck</p>
        </div>
      </div>
    </footer>
  );
};
