import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Box, Layers } from 'lucide-react';
import { SHOWCASE_CHAPTERS, STEM_LAYERS } from '../data/siteData';
import { ControllerScene } from './three/ControllerScene';

gsap.registerPlugin(ScrollTrigger);

export const ScrollShowcase: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef<number>(0);
  const manualLockUntilRef = useRef<number>(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [forceSchematic, setForceSchematic] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.4,
        onUpdate: (self) => {
          if (Date.now() < manualLockUntilRef.current) return;
          scrollProgressRef.current = self.progress;
          const idx = Math.min(
            SHOWCASE_CHAPTERS.length - 1,
            Math.floor(self.progress * SHOWCASE_CHAPTERS.length),
          );
          setActiveIndex((prev) => (prev === idx ? prev : idx));
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  const handleSelectChapter = (idx: number) => {
    manualLockUntilRef.current = Date.now() + 900;
    setActiveIndex(idx);
    const [start, end] = SHOWCASE_CHAPTERS[idx].progressRange;
    scrollProgressRef.current = (start + end) / 2;
  };

  const activeChapter = SHOWCASE_CHAPTERS[activeIndex];

  return (
    <section
      id="showcase"
      ref={sectionRef}
      className="relative scroll-mt-20 border-b border-slate-800/60 py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-amber-deck">
            How CueDeck Works
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            From USB plug-in to 4-stem separation.
          </h2>
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
          {/* Left on desktop / below viewport on mobile: Scrolling narrative chapters */}
          <div className="order-last flex flex-col gap-5 lg:order-first lg:col-span-5 lg:gap-6">
            {SHOWCASE_CHAPTERS.map((chapter, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={chapter.id}
                  id={`showcase-chapter-${chapter.index}`}
                  type="button"
                  onClick={() => handleSelectChapter(idx)}
                  className={`w-full rounded-2xl border p-6 text-left transition-all duration-300 lg:min-h-[240px] ${
                    isActive
                      ? 'border-cyan-deck/55 bg-[#111722] shadow-[0_18px_48px_-24px_rgba(34,211,238,0.4)]'
                      : 'border-slate-800/80 bg-[#0B0F15]/75 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold tracking-widest text-cyan-deck">
                      {chapter.index} / {chapter.eyebrow}
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full transition ${
                        isActive ? 'bg-cyan-deck' : 'bg-slate-700'
                      }`}
                    />
                  </div>

                  <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-slate-50 sm:text-2xl">
                    {chapter.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {chapter.description}
                  </p>

                  <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-800/80 pt-4">
                    {chapter.metrics.map((m) => (
                      <div key={m.label}>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                          {m.label}
                        </div>
                        <div
                          className={`mt-0.5 font-mono text-xs font-semibold ${
                            m.accent === 'amber'
                              ? 'text-amber-deck'
                              : m.accent === 'green'
                                ? 'text-emerald-400'
                                : 'text-cyan-deck'
                          }`}
                        >
                          {m.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right on desktop / top on mobile: Sticky 3D Viewport */}
          <div className="order-first lg:sticky lg:top-24 lg:order-last lg:col-span-7">
            <div className="studio-panel relative overflow-hidden rounded-2xl p-2">
              <div className="relative h-[340px] w-full overflow-hidden rounded-xl bg-[#070A0F] sm:h-[460px] lg:h-[520px]">
                <ControllerScene
                  scrollProgressRef={scrollProgressRef}
                  activeChapter={activeIndex}
                  forceSchematic={forceSchematic}
                />

                {/* Top telemetry overlay with 2D/3D toggle */}
                <div className="glass-hud pointer-events-none absolute left-3 right-3 top-3 flex items-center justify-between gap-2 rounded-lg px-3 py-1.5 font-mono text-[11px]">
                  <span className="truncate font-semibold text-slate-100">
                    <span className="sm:hidden">
                      {activeChapter.index} · {activeChapter.eyebrow.split(' · ')[0].split(' + ')[0]}
                    </span>
                    <span className="hidden sm:inline">
                      {activeChapter.index} · {activeChapter.eyebrow}
                    </span>
                  </span>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <div className="hidden items-center gap-1.5 sm:flex">
                      {SHOWCASE_CHAPTERS.map((c, i) => (
                        <span
                          key={c.id}
                          className={`h-1.5 rounded-full transition-all ${
                            i === activeIndex ? 'w-5 bg-cyan-deck' : 'w-1.5 bg-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      id="showcase-view-toggle"
                      type="button"
                      onClick={() => setForceSchematic((v) => !v)}
                      className="pointer-events-auto inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-[#0B1017]/90 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-200 transition hover:border-cyan-deck/60 hover:text-cyan-deck"
                    >
                      {forceSchematic ? (
                        <>
                          <Box className="h-3 w-3 text-cyan-deck" />
                          3D View
                        </>
                      ) : (
                        <>
                          <Layers className="h-3 w-3 text-amber-deck" />
                          2D Diagram
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Stem Legend shown when exploded stems layer is active */}
                {activeIndex >= 2 && (
                  <div className="glass-hud pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2">
                    {STEM_LAYERS.map((stem) => (
                      <span
                        key={stem.id}
                        className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-slate-100"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: stem.color }}
                        />
                        {stem.label}
                        <span className="hidden text-slate-400 sm:inline">{stem.range}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
