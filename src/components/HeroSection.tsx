import React, { useRef, useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { ControllerScene } from './three/ControllerScene';
import type { HeroPreviewMode } from './three/DJControllerModel';

interface HeroSectionProps {
  onJumpToDemo: () => void;
  onJumpToPricing: () => void;
}

const PREVIEW_MODES: Array<{ id: HeroPreviewMode; label: string }> = [
  { id: 'hardware', label: 'Hardware' },
  { id: 'highway', label: 'Cue Highway' },
  { id: 'stems', label: '4-Stem Split' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({ onJumpToDemo, onJumpToPricing }) => {
  const heroProgressRef = useRef(0.1);
  const [previewMode, setPreviewMode] = useState<HeroPreviewMode>('hardware');

  return (
    <section className="hero-atmosphere relative overflow-hidden pt-10 pb-14 sm:pt-14 lg:pt-16 lg:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Monumental Centered Editorial Headline */}
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-display text-[2.65rem] font-extrabold leading-[0.97] tracking-[-0.04em] text-[#F5F7FA] sm:text-[4.1rem] lg:text-[5.25rem]">
            Learn real DJing
            <br />
            on your real decks.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:mt-6 sm:text-lg">
            Plug in over USB MIDI and train beatmatching, EQ swaps, and live 4-stem mixing with
            beat-locked falling cues. Compatible with Pioneer DJ DDJ-FLX4, DDJ-REV1, DDJ-FLX6, and
            Numark controllers.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:mt-8">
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
              id="hero-demo-btn"
              type="button"
              onClick={onJumpToDemo}
              className="cta-secondary inline-flex items-center gap-2 whitespace-nowrap rounded-full px-6 py-3.5 text-sm sm:text-[15px]"
            >
              <Play className="h-3.5 w-3.5 fill-current text-cyan-deck" />
              <span>Play 30s Live Demo</span>
            </button>
          </div>

          <p className="mt-4 text-xs text-zinc-500 sm:text-[13px]">
            macOS, Windows &amp; Linux · One-time license, no subscription · 14-day offline gig mode
          </p>
        </div>

        {/* Full-Bleed Unboxed Studio 3D Hardware Stage */}
        <div className="relative mx-auto mt-6 max-w-6xl sm:mt-8">
          <div className="relative h-[260px] w-full sm:h-[380px] lg:h-[460px]">
            {/* Ambient stage floor glow beneath hardware */}
            <div className="pointer-events-none absolute inset-x-10 bottom-4 h-24 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.16),rgba(245,158,11,0.1)_55%,transparent_75%)] blur-2xl" />

            <ControllerScene
              scrollProgressRef={heroProgressRef}
              compact
              previewMode={previewMode}
            />

            {/* Quiet studio deck telemetry anchors (desktop only) */}
            <div className="pointer-events-none absolute bottom-12 left-2 hidden items-center gap-2 font-mono text-[11px] tracking-wider text-zinc-500 md:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-deck" />
              <span className="text-zinc-300">DECK A</span>
              <span>124.0 BPM · 8A</span>
            </div>
            <div className="pointer-events-none absolute bottom-12 right-2 hidden items-center gap-2 font-mono text-[11px] tracking-wider text-zinc-500 md:flex">
              <span>124.0 BPM · 9A</span>
              <span className="text-zinc-300">DECK B</span>
              <span className="h-1.5 w-1.5 rounded-full bg-amber-deck" />
            </div>

            {/* Interactive Stage Mode Selector */}
            <div className="absolute bottom-1 left-1/2 z-10 -translate-x-1/2">
              <div
                role="tablist"
                aria-label="Hero 3D hardware view mode"
                className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#0A0D12]/90 p-1 backdrop-blur-md"
              >
                {PREVIEW_MODES.map((mode) => {
                  const active = previewMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      id={`hero-mode-${mode.id}`}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setPreviewMode(mode.id)}
                      className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-150 ${
                        active
                          ? 'bg-white text-[#050608] shadow-sm'
                          : 'text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Architectural Hardware Capability Strip (no boxed SaaS cards) */}
        <div className="mx-auto mt-10 max-w-5xl border-t border-white/[0.08] pt-8 sm:mt-12">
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
                <div className="mt-0.5 text-xs text-zinc-500">{item.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
