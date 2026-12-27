import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STEM_LAYERS } from '../data/siteData';

gsap.registerPlugin(ScrollTrigger);

export const BoothEditorial: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.editorial-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: {
          trigger: el,
          start: 'top 78%',
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative border-y border-white/[0.06] bg-[#080A0E] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl space-y-20 px-4 sm:px-6 lg:space-y-28 lg:px-8">
        {/* Story Beat 1: Hands-on hardware realism */}
        <div className="editorial-reveal grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0C0F15] shadow-[0_36px_90px_-42px_rgba(0,0,0,0.98)]">
              <img
                src="/images/studio-booth-hands.webp"
                alt="DJ hands mixing on an anodized dual-deck controller with cyan and amber jog rings"
                width={1344}
                height={756}
                loading="lazy"
                className="block aspect-[16/9] w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050608]/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between font-mono text-[11px] tracking-wider text-zinc-300">
                <span className="rounded-full border border-white/15 bg-black/70 px-3 py-1 backdrop-blur-md">
                  DIRECT USB MIDI · 14-BIT PITCH
                </span>
                <span className="hidden rounded-full border border-white/10 bg-black/65 px-3 py-1 text-zinc-400 backdrop-blur-md sm:inline">
                  82 HARDWARE LEDs
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm font-semibold tracking-tight text-cyan-deck">
              Real tactile muscle memory
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-[1.06] tracking-[-0.035em] text-[#F5F7FA] sm:text-4xl lg:text-[2.6rem]">
              Stop pausing YouTube tutorials to guess the drop.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400">
              Watching someone else mix does not wire your hands for a live 16-bar phrase switch.
              CueDeck links directly to your jog wheels, EQ pots, faders, and FX paddles so every
              beatmatch and bass swap is timed and scored live.
            </p>

            <div className="mt-8 space-y-5 border-t border-white/[0.08] pt-6">
              <div>
                <h3 className="font-display text-base font-semibold text-zinc-100">
                  Bi-directional hardware LED feedback
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                  Your controller pads, transport rings, and channel VU meters illuminate in real
                  time alongside every lesson prompt.
                </p>
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-zinc-100">
                  Prompts translated to your exact deck
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                  Plug in a REV1 and cues call out your battle paddles. Switch to an FLX4 and the
                  same lesson guides you to BEAT FX automatically.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Story Beat 2: Studio 4-Stem Workstation */}
        <div className="editorial-reveal grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="order-last lg:order-first lg:col-span-5">
            <p className="text-sm font-semibold tracking-tight text-amber-deck">
              Offline 3-tier stem engine
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-[1.06] tracking-[-0.035em] text-[#F5F7FA] sm:text-4xl lg:text-[2.6rem]">
              Tear tracks into four live stems on your laptop.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400">
              Strip out the drums on an incoming build or float a studio acapella over a heavy bass
              drop without cloud uploads or monthly stem credits. Works on all 100 built-in tracks
              and your own MP3 or WAV crate.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-6">
              {STEM_LAYERS.map((stem) => (
                <div
                  key={stem.id}
                  className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-3.5 py-2.5"
                >
                  <span
                    className="h-7 w-1 rounded-full"
                    style={{ backgroundColor: stem.color }}
                  />
                  <div>
                    <div className="font-mono text-xs font-semibold tracking-wider text-zinc-100">
                      {stem.label}
                    </div>
                    <div className="font-mono text-[11px] text-zinc-500">{stem.range}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="order-first lg:order-last lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0C0F15] shadow-[0_36px_90px_-42px_rgba(0,0,0,0.98)]">
              <img
                src="/images/studio-stems-workstation.webp"
                alt="Dark DJ studio desk with laptop displaying color-coded 4-stem waveforms behind an unbranded USB controller"
                width={1344}
                height={756}
                loading="lazy"
                className="block aspect-[16/9] w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050608]/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between font-mono text-[11px] tracking-wider text-zinc-300">
                <span className="rounded-full border border-white/15 bg-black/70 px-3 py-1 backdrop-blur-md">
                  48kHz PURE PCM · ZERO CLOUD
                </span>
                <span className="hidden rounded-full border border-white/10 bg-black/65 px-3 py-1 text-zinc-400 backdrop-blur-md sm:inline">
                  MP3 · WAV · SERATO CRATES
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
