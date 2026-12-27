import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BoothEditorial } from './components/BoothEditorial';
import { ControllerSwitcher } from './components/ControllerSwitcher';
import { CueHighwayDemo } from './components/CueHighwayDemo';
import { DownloadPortal } from './components/DownloadPortal';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PricingSection } from './components/PricingSection';
import { ScrollShowcase } from './components/ScrollShowcase';

function normalizePath(pathname: string): string {
  return pathname.startsWith('/download') ? '/download' : '/';
}

function scrollToHash(hash: string, instant = false): void {
  const el = document.querySelector(hash);
  if (el) {
    if (instant) {
      const top = el.getBoundingClientRect().top + window.scrollY - 64;
      window.scrollTo({ top: Math.max(0, top), behavior: 'instant' as ScrollBehavior });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/',
  );
  const pendingHashRef = useRef<string | null>(
    typeof window !== 'undefined' && window.location.hash ? window.location.hash : null,
  );

  useEffect(() => {
    const onPopState = () => {
      const nextRoute = normalizePath(window.location.pathname);
      pendingHashRef.current = window.location.hash || null;
      setRoute(nextRoute);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.title =
      route === '/download'
        ? 'Download CueDeck Desktop · CueDeck'
        : 'CueDeck · Interactive Falling-Cue AI DJ Trainer';

    if (route === '/' && pendingHashRef.current) {
      const hash = pendingHashRef.current;
      pendingHashRef.current = null;
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          scrollToHash(hash, true);
        });
      });
    }
  }, [route]);

  const navigate = useCallback(
    (path: string, hash?: string) => {
      const target = normalizePath(path);
      const nextUrl = `${target}${hash ?? ''}`;
      if (window.location.pathname + window.location.hash !== nextUrl) {
        window.history.pushState({}, '', nextUrl);
      }

      if (target !== route) {
        pendingHashRef.current = hash ?? null;
        setRoute(target);
        if (!hash) {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
        return;
      }

      if (hash) {
        scrollToHash(hash, false);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [route],
  );

  return (
    <div className="studio-grain min-h-screen bg-[#050608] text-[#F5F7FA]">
      <Navbar route={route} onNavigate={navigate} />

      <main>
        {route === '/download' ? (
          <DownloadPortal
            onBackHome={() => navigate('/')}
            onOpenPricing={() => navigate('/', '#pricing')}
          />
        ) : (
          <>
            <HeroSection
              onJumpToDemo={() => navigate('/', '#demo')}
              onJumpToPricing={() => navigate('/', '#pricing')}
            />
            <BoothEditorial />
            <ScrollShowcase />
            <ControllerSwitcher />
            <CueHighwayDemo onJumpToPricing={() => navigate('/', '#pricing')} />
            <PricingSection onOpenDownload={() => navigate('/download')} />
          </>
        )}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
};

export default App;
