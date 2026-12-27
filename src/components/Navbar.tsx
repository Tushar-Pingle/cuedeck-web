import React, { useState } from 'react';
import { Download, Menu, X } from 'lucide-react';

interface NavbarProps {
  route: string;
  onNavigate: (path: string, hash?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ route, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'How It Works', hash: '#showcase' },
    { label: 'Controllers', hash: '#controllers' },
    { label: 'Live Demo', hash: '#demo' },
    { label: 'Pricing', hash: '#pricing' },
  ];

  const handleLink = (hash: string) => {
    setMobileOpen(false);
    onNavigate('/', hash);
  };

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="floating-nav-pill mx-auto flex h-14 max-w-5xl items-center justify-between rounded-full px-3 pl-4 sm:px-3.5 sm:pl-5">
        <button
          id="nav-logo-btn"
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onNavigate('/');
          }}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          {/* Minimal machined vinyl-platter emblem */}
          <span className="relative flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#11151D] transition duration-200 group-hover:border-cyan-deck/60">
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
          <span className="font-display text-[17px] font-bold tracking-[-0.03em] text-[#F5F7FA]">
            CueDeck
          </span>
        </button>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <button
              key={link.hash}
              type="button"
              onClick={() => handleLink(link.hash)}
              className="text-[13.5px] font-medium text-zinc-400 transition-colors duration-150 hover:text-white"
            >
              {link.label}
            </button>
          ))}
          <button
            id="nav-download-link"
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigate('/download');
            }}
            className={`inline-flex items-center gap-1.5 text-[13.5px] font-medium transition-colors duration-150 ${
              route === '/download' ? 'text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </button>
        </nav>

        <div className="hidden items-center md:flex">
          <button
            id="nav-cta-btn"
            type="button"
            onClick={() => handleLink('#pricing')}
            className="cta-primary whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold tracking-tight"
          >
            Get CueDeck · $49
          </button>
        </div>

        <button
          id="nav-mobile-toggle"
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-zinc-200 transition hover:border-white/25 md:hidden"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="floating-nav-pill mx-auto mt-2 max-w-5xl rounded-2xl p-3 md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <button
                key={link.hash}
                type="button"
                onClick={() => handleLink(link.hash)}
                className="rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-zinc-200 transition hover:bg-white/[0.06]"
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigate('/download');
              }}
              className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-zinc-200 transition hover:bg-white/[0.06]"
            >
              <Download className="h-4 w-4 text-cyan-deck" />
              Download Portal
            </button>
            <button
              type="button"
              onClick={() => handleLink('#pricing')}
              className="cta-primary mt-2 rounded-full px-4 py-2.5 text-center text-sm"
            >
              Get CueDeck · $49 One-Time
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
