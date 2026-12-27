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
      className="relative scroll-mt-20 border-b border-white/[0.06] bg-[#050608] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold tracking-tight text-amber-deck">
            Interactive 3D breakdown
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold leading-[1.05] tracking-[-0.035em] text-[#F5F7FA] sm:text-4xl lg:text-5xl">
            From USB plug-in to live 4-stem isolation.
          </h2>
        </div>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left on desktop: Open editorial chapter rail (no boxed SaaS cards) */}
          <div className="order-last flex flex-col lg:order-first lg:col-span-5">
            {SHOWCASE_CHAPTERS.map((chapter, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={chapter.id}
                  id={`showcase-chapter-${chapter.index}`}
                  type="button"
                  onClick={() => handleSelectChapter(idx)}
                  className={`group relative border-l-2 py-7 pl-6 text-left transition-all duration-300 lg:min-h-[250px] lg:py-8 lg:pl-7 ${
                    isActive
                      ? 'border-cyan-deck opacity-100'
                      : 'border-white/10 opacity-45 hover:border-white/25 hover:opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span
                      className={`text-xs font-semibold uppercase tracking-[0.14em] ${
                        isActive ? 'text-cyan-deck' : 'text-zinc-400'
                      }`}
                    >
                      {chapter.eyebrow}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-600">{chapter.index}</span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-bold leading-[1.14] text-[#F5F7FA] sm:text-[1.65rem]">
                    {chapter.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-[15px]">
                    {chapter.description}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
                    {chapter.metrics.map((m) => (
                      <div key={m.label}>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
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

          {/* Right on desktop / top on mobile: Sticky Studio 3D Theater */}
          <div className="order-first lg:sticky lg:top-24 lg:order-last lg:col-span-7">
            <div className="studio-surface relative overflow-hidden rounded-3xl p-2">
              <div className="relative h-[350px] w-full overflow-hidden rounded-[1.25rem] bg-[#07090D] sm:h-[480px] lg:h-[580px]">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_28%_65%,rgba(34,211,238,0.11),transparent_55%),radial-gradient(ellipse_at_72%_65%,rgba(245,158,11,0.09),transparent_55%)]" />

                <ControllerScene
                  scrollProgressRef={scrollProgressRef}
                  activeChapter={activeIndex}
                  forceSchematic={forceSchematic}
                />

                {/* Top minimal theater bar */}
                <div className="pointer-events-none absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-[#07090D]/80 px-3.5 py-1.5 backdrop-blur-md">
                    <span className="font-mono text-[11px] font-semibold text-cyan-deck">
                      {activeChapter.index}
                    </span>
                    <span className="truncate text-xs font-medium text-zinc-100">
                      {activeChapter.eyebrow}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <div className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-[#07090D]/75 px-3 py-2 backdrop-blur-md sm:flex">
                      {SHOWCASE_CHAPTERS.map((c, i) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleSelectChapter(i)}
                          aria-label={`Jump to ${c.eyebrow}`}
                          className={`pointer-events-auto h-1.5 rounded-full transition-all duration-200 ${
                            i === activeIndex
                              ? 'w-6 bg-white'
                              : 'w-1.5 bg-zinc-600 hover:bg-zinc-400'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      id="showcase-view-toggle"
                      type="button"
                      onClick={() => setForceSchematic((v) => !v)}
                      className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0A0D13]/90 px-3.5 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-md transition hover:border-white/30 hover:text-white"
                    >
                      {forceSchematic ? (
                        <>
                          <Box className="h-3.5 w-3.5 text-cyan-deck" />
                          3D View
                        </>
                      ) : (
                        <>
                          <Layers className="h-3.5 w-3.5 text-amber-deck" />
                          2D Diagram
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Exploded 4-Stem Legend */}
                {activeIndex >= 2 && (
                  <div className="pointer-events-none absolute bottom-4 left-4 right-4 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-[#07090D]/88 px-3.5 py-2.5 backdrop-blur-md sm:grid-cols-4">
                    {STEM_LAYERS.map((stem) => (
                      <div key={stem.id} className="flex items-center gap-2">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: stem.color }}
                        />
                        <div className="min-w-0">
                          <div className="font-mono text-[10px] font-semibold tracking-wider text-zinc-100">
                            {stem.label}
                          </div>
                          <div className="truncate font-mono text-[9px] text-zinc-500">
                            {stem.range}
                          </div>
                        </div>
                      </div>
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
