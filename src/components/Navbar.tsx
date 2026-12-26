import React, { useState } from 'react';
import { Disc3, Download, Menu, X } from 'lucide-react';

interface NavbarProps {
  route: string;
  onNavigate: (path: string, hash?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ route, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: '3D Showcase', hash: '#showcase' },
    { label: 'Controllers', hash: '#controllers' },
    { label: '30s Demo', hash: '#demo' },
    { label: 'Pricing', hash: '#pricing' },
  ];

  const handleLink = (hash: string) => {
    setMobileOpen(false);
    onNavigate('/', hash);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/75 bg-[#07090D]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          id="nav-logo-btn"
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onNavigate('/');
          }}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-deck/40 bg-cyan-deck/10 text-cyan-deck transition group-hover:bg-cyan-deck/20">
            <Disc3 className="h-4 w-4" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-slate-50">
            Cue<span className="text-cyan-deck">Deck</span>
          </span>
        </button>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <button
              key={link.hash}
              type="button"
              onClick={() => handleLink(link.hash)}
              className="text-sm font-medium text-slate-300 transition hover:text-cyan-deck"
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
            className={`inline-flex items-center gap-1.5 text-sm font-medium transition ${
              route === '/download' ? 'text-cyan-deck' : 'text-slate-300 hover:text-slate-50'
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            Download Portal
          </button>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            id="nav-cta-btn"
            type="button"
            onClick={() => handleLink('#pricing')}
            className="hardware-btn-primary rounded-lg px-4 py-2 text-xs font-semibold tracking-wide"
          >
            Founding Access — $49
          </button>
        </div>

        <button
          id="nav-mobile-toggle"
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/70 text-slate-200 md:hidden"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-800/80 bg-[#0A0E14] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <button
                key={link.hash}
                type="button"
                onClick={() => handleLink(link.hash)}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-200 transition hover:bg-slate-800/60"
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
              className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-200 transition hover:bg-slate-800/60"
            >
              <Download className="h-4 w-4 text-cyan-deck" />
              Download Portal
            </button>
            <button
              type="button"
              onClick={() => handleLink('#pricing')}
              className="hardware-btn-primary mt-2 rounded-lg px-4 py-2.5 text-center text-sm"
            >
              Founding 100 — $49 One-Time
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
