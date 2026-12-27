import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { DEFAULT_RELEASE_VERSION, HERO_APP_VIEWS, type HeroAppView } from '../data/siteData';

interface HeroSectionProps {
  onExploreFeatures: () => void;
  onJumpToPricing: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreFeatures,
  onJumpToPricing,
}) => {
  const heroRef = useRef<HTMLElement>(null);
  const [activeViewId, setActiveViewId] = useState<HeroAppView['id']>('highway');

  const activeView = HERO_APP_VIEWS.find((v) => v.id === activeViewId) ?? HERO_APP_VIEWS[0];

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 18,
        opacity: 0,
        duration: 0.56,
        ease: 'power3.out',
        stagger: 0.09,
        clearProps: 'transform,opacity',
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="hero-atmosphere relative overflow-hidden pt-10 pb-16 sm:pt-14 lg:pt-16 lg:pb-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Monumental Centered Editorial Headline */}
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="hero-stagger font-display text-[2.3rem] font-extrabold leading-[0.99] tracking-[-0.04em] text-[#F5F7FA] sm:text-[4rem] lg:text-[4.85rem]">
            Learn real DJing
            <br />
            on your real decks.
          </h1>

          <p className="hero-stagger mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-[#98A4B3] sm:mt-5 sm:text-lg">
            Plug in over USB MIDI and train beatmatching, EQ swaps, and offline 4-stem mixing with
            beat-locked falling cues. Compatible with Pioneer DJ DDJ-FLX4, DDJ-REV1, DDJ-FLX6, and
            Numark controllers.
          </p>

          <div className="hero-stagger mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-7">
            <button
              id="hero-buy-btn"
              type="button"
              onClick={onJumpToPricing}
              className="cta-primary inline-flex items-center gap-2.5 whitespace-nowrap rounded-full px-7 py-3.5 text-sm sm:text-[15px]"
            >
              <span>Founding 100 · $49</span>
              <span className="font-mono text-xs text-zinc-500 line-through">$99</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              id="hero-explore-btn"
              type="button"
              onClick={onExploreFeatures}
              className="cta-secondary inline-flex items-center gap-2 whitespace-nowrap rounded-full px-6 py-3.5 text-sm sm:text-[15px]"
            >
              <span>See Inside CueDeck</span>
              <ArrowDown className="h-4 w-4 text-[#98A4B3]" />
            </button>
          </div>

          <p className="hero-stagger mt-4 text-xs text-[#647082] sm:text-[13px]">
            macOS, Windows &amp; Linux · One-time license, no subscription · 14-day offline gig mode
          </p>
        </div>

        {/* Real CueDeck Desktop App Showcase inside Matte Hardware Frame */}
        <div className="hero-stagger relative mx-auto mt-8 max-w-[980px] sm:mt-10">
          {/* Interactive View Switcher (symmetric 2x2 on mobile, single pill on sm+) */}
          <div className="mb-3.5 flex justify-center">
            <div
              role="tablist"
              aria-label="CueDeck Desktop application screens"
              className="grid w-full max-w-sm grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-[#0B0D10]/90 p-1 backdrop-blur-md sm:inline-flex sm:w-auto sm:max-w-none sm:rounded-full"
            >
              {HERO_APP_VIEWS.map((view) => {
                const selected = view.id === activeView.id;
                return (
                  <button
                    key={view.id}
                    id={`hero-view-${view.id}`}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    onClick={() => setActiveViewId(view.id)}
                    className={`whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-medium transition-all duration-150 sm:rounded-full sm:px-4 ${
                      selected
                        ? 'bg-[#F5F7FA] text-[#050608] shadow-sm'
                        : 'text-[#98A4B3] hover:text-white'
                    }`}
                  >
                    {view.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Studio Laptop / Desktop App Window Bezel */}
          <div className="app-device-frame overflow-hidden rounded-2xl p-1.5 sm:rounded-[1.35rem] sm:p-2">
            {/* Minimal Dark Studio Window Chrome */}
            <div className="flex items-center justify-between rounded-t-xl bg-[#0B0D10] px-3.5 py-2 sm:px-4">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              </div>
              <span className="truncate font-mono text-[11px] text-[#98A4B3]">
                {activeView.windowTitle}
              </span>
              <span className="hidden font-mono text-[10px] tracking-wider text-[#647082] sm:inline">
                v{DEFAULT_RELEASE_VERSION}
              </span>
            </div>

            {/* Real Retina Screenshot Viewport (exact 1280x712 aspect ratio) */}
            <div className="relative aspect-[1280/712] w-full overflow-hidden rounded-b-xl bg-[#07090C]">
              {HERO_APP_VIEWS.map((view) => {
                const isVisible = view.id === activeView.id;
                return (
                  <img
                    key={view.id}
                    src={view.image}
                    alt={view.alt}
                    width={1280}
                    height={712}
                    aria-hidden={!isVisible}
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                      isVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Active Screen Caption & Real Telemetry Bar */}
          <div className="mt-4 flex flex-col items-center justify-between gap-2 px-1 text-center sm:flex-row sm:text-left">
            <p className="text-sm text-[#98A4B3]">{activeView.caption}</p>
            <span className="shrink-0 font-mono text-[11px] tracking-wider text-[#647082]">
              {activeView.telemetry}
            </span>
          </div>
        </div>

        {/* Clean Unboxed Architectural Spec Strip */}
        <div className="mx-auto mt-14 max-w-5xl border-t border-white/[0.08] pt-8 sm:mt-16">
          <div className="grid grid-cols-2 gap-y-6 sm:grid-cols-4 sm:gap-x-8">
            {[
              { value: '100', label: 'Built-In Tracks', sub: '10 genres · studio 4-stems' },
              { value: '17', label: 'Guided Lessons', sub: 'Incl. 2 live stem lessons' },
              { value: '6', label: 'MIDI Profiles', sub: '+ Universal MIDI Learn' },
              { value: '4-Stem', label: 'Offline Engine', sub: 'Vocals · Melody · Bass · Drums' },
            ].map((item) => (
              <div key={item.label} className="text-left">
                <div className="font-display text-2xl font-bold tabular-nums tracking-tight text-[#F5F7FA] sm:text-3xl">
                  {item.value}
                </div>
                <div className="mt-1 text-sm font-medium text-zinc-200">{item.label}</div>
                <div className="mt-0.5 text-xs text-[#647082]">{item.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
