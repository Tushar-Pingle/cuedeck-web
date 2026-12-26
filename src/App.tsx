import React, { useCallback, useEffect, useState } from 'react';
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

export const App: React.FC = () => {
  const [route, setRoute] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/',
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string, hash?: string) => {
    const target = normalizePath(path);
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', `${target}${hash ?? ''}`);
      setRoute(target);
    }

    if (hash) {
      window.requestAnimationFrame(() => {
        const el = document.querySelector(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#07090D] text-[#EDF2F9]">
      <Navbar route={route} onNavigate={navigate} />

      <main>
        {route === '/download' ? (
          <DownloadPortal onBackHome={() => navigate('/')} />
        ) : (
          <>
            <HeroSection
              onJumpToDemo={() => navigate('/', '#demo')}
              onJumpToPricing={() => navigate('/', '#pricing')}
            />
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
