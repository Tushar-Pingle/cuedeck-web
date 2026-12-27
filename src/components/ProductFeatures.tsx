import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STEM_LAYERS } from '../data/siteData';

gsap.registerPlugin(ScrollTrigger);

export const ProductFeatures: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.feature-beat').forEach((beat) => {
        gsap.from(beat, {
          y: 22,
          opacity: 0,
          duration: 0.58,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: beat,
            start: 'top 82%',
            once: true,
          },
        });
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="features"
      ref={sectionRef}
      className="scroll-mt-20 border-y border-white/[0.06] bg-[#0B0D10] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl space-y-24 px-4 sm:px-6 lg:space-y-32 lg:px-8">
        {/* Feature Spread 1: Live Cue Highway & Hardware Scoring */}
        <div className="feature-beat grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="studio-surface overflow-hidden rounded-2xl p-1.5">
              <img
                src="/images/app/cuedeck-highway.webp"
                alt="CueDeck live Cue Highway guiding a Bass-Swap transition with glowing hardware deck highlights and dual RGB waveforms"
                width={1280}
                height={712}
                loading="lazy"
                className="block aspect-[1280/712] w-full rounded-xl object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm font-semibold tracking-tight text-cyan-deck">
              Beat-locked Cue Highway
            </p>
            <h2 className="mt-2.5 font-display text-3xl font-bold leading-[1.06] tracking-[-0.035em] text-[#F5F7FA] sm:text-4xl">
              Real booth muscle memory, not passive tutorials.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#98A4B3]">
              Stop scrubbing YouTube videos to guess when to swap the bassline. Color-coded cues
              travel across a beat-locked strike line while CueDeck illuminates the exact button,
              fader, or jog control on your physical controller.
            </p>

            <div className="mt-7 space-y-5 border-t border-white/[0.08] pt-6">
              <div>
                <h3 className="font-display text-base font-semibold text-[#F5F7FA]">
                  17 structured lessons + live timing feedback
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#98A4B3]">
                  Start with beatmatching and EQ bass swaps, then move into multi-genre BPM bridges,
                  Jersey Club cuts, House blends, and live 4-stem mashups.
                </p>
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-[#F5F7FA]">
                  Prompts translated to your controller
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#98A4B3]">
                  Cues adapt automatically whether you are flipping dual battle paddles on a REV1 or
                  triggering BEAT FX on an FLX4.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Spread 2: Real CueDeck Offline 4-Stem Engine */}
        <div className="feature-beat grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="order-last lg:order-first lg:col-span-5">
            <p className="text-sm font-semibold tracking-tight text-amber-deck">
              3-tier offline stem separation
            </p>
            <h2 className="mt-2.5 font-display text-3xl font-bold leading-[1.06] tracking-[-0.035em] text-[#F5F7FA] sm:text-4xl">
              Split Vocals, Melody, Bass, and Drums live. Zero cloud.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#98A4B3]">
              Kill the drums during a build or leave a vocal acapella floating over your incoming
              drop straight from your performance pads. All 100 built-in tracks include studio
              4-stem audio, your own MP3 and WAV uploads split instantly offline, and local neural
              separation is ready whenever you want studio-grade stems on personal tracks.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-6">
              {STEM_LAYERS.map((stem) => (
                <div
                  key={stem.id}
                  className="flex items-center gap-3 rounded-xl bg-[#12161D] px-3.5 py-2.5 ring-1 ring-white/[0.06]"
                >
                  <span
                    className="h-7 w-1 shrink-0 rounded-full"
                    style={{ backgroundColor: stem.color }}
                  />
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-semibold tracking-wider text-[#F5F7FA]">
                      {stem.label}
                    </div>
                    <div className="truncate font-mono text-[11px] text-[#647082]">
                      {stem.range}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="order-first lg:order-last lg:col-span-7">
            <div className="studio-surface overflow-hidden rounded-2xl p-1.5">
              <img
                src="/images/app/cuedeck-stems.webp"
                alt="CueDeck Stems Pad Mode isolating Vocals, Melody, and Bass while muting Drums with dimmed multi-band stem waveforms"
                width={1280}
                height={712}
                loading="lazy"
                className="block aspect-[1280/712] w-full rounded-xl object-cover"
              />
            </div>
          </div>
        </div>

        {/* Feature Spread 3: Crate Library + Camelot Auto-Set & BYOK AI Coach */}
        <div className="feature-beat">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold tracking-tight text-emerald-400">
              Your crate + harmonic intelligence
            </p>
            <h2 className="mt-2.5 font-display text-3xl font-bold leading-[1.06] tracking-[-0.035em] text-[#F5F7FA] sm:text-4xl">
              Unlimited local music, Camelot sets, and an AI coach with zero monthly bill.
            </h2>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {/* Real Library Screenshot */}
            <div className="flex flex-col">
              <div className="studio-surface overflow-hidden rounded-2xl p-1.5">
                <img
                  src="/images/app/cuedeck-library.webp"
                  alt="CueDeck Music Library with 100 multi-genre tracks, Camelot keys, BPMs, and Serato crate import"
                  width={1280}
                  height={712}
                  loading="lazy"
                  className="block aspect-[1280/712] w-full rounded-xl object-cover"
                />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold text-[#F5F7FA]">
                100 built-in tracks + Serato crates &amp; .m3u import
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#98A4B3]">
                Drop in any local music folder or pull straight from your existing Serato crates.
                CueDeck analyzes BPM, Camelot harmonic key, and energy offline in seconds.
              </p>
            </div>

            {/* Real AI Coach & Harmonic Auto-Set Screenshot */}
            <div className="flex flex-col">
              <div className="studio-surface overflow-hidden rounded-2xl p-1.5">
                <img
                  src="/images/app/cuedeck-coach.webp"
                  alt="CueDeck AI DJ Coach generating a 4-track harmonic set blueprint with Camelot track order and 12 cue instructions"
                  width={1280}
                  height={712}
                  loading="lazy"
                  className="block aspect-[1280/712] w-full rounded-xl object-cover"
                />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold text-[#F5F7FA]">
                Harmonic Auto-Set Builder &amp; optional BYOK AI Coach
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#98A4B3]">
                Build clash-free Camelot progressions with custom cue choreography locally. Add your
                own Anthropic Claude API key anytime for live mix critiques without recurring fees.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
