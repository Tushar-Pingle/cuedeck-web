import React, { useRef } from 'react';
import { ArrowRight, Play, ShieldCheck } from 'lucide-react';
import { ControllerScene } from './three/ControllerScene';

interface HeroSectionProps {
  onJumpToDemo: () => void;
  onJumpToPricing: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onJumpToDemo, onJumpToPricing }) => {
  const heroProgressRef = useRef(0.1);

  return (
    <section className="relative overflow-hidden border-b border-slate-800/60 pt-10 pb-14 lg:pt-14 lg:pb-20">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        <div className="lg:col-span-6">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-cyan-deck">
            CueDeck Desktop v3.1 · macOS · Windows · Linux
          </p>

          <h1 className="mt-4 font-display text-4xl font-bold leading-[1.06] tracking-tight text-slate-50 sm:text-5xl lg:text-[3.5rem]">
            Master your DJ controller with real-time falling cues.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Plug in over USB MIDI and practice beatmatching, EQ swaps, FX drops, and offline
            4-stem mixing directly on your hardware. Compatible with Pioneer DJ DDJ-FLX4, DDJ-REV1,
            DDJ-FLX6, and Numark controllers.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              id="hero-buy-btn"
              type="button"
              onClick={onJumpToPricing}
              className="hardware-btn-primary inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm sm:text-base"
            >
              <span>Founding 100 — $49</span>
              <span className="font-mono text-xs text-slate-900/65 line-through">$99</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              id="hero-demo-btn"
              type="button"
              onClick={onJumpToDemo}
              className="hardware-btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-medium sm:text-base"
            >
              <Play className="h-4 w-4 text-amber-deck" />
              Try 30s Live Demo
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              One-time license · No subscription
            </span>
            <span className="font-mono text-slate-400">2 device activations</span>
            <span className="font-mono text-slate-400">14-day offline gig mode</span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="studio-panel relative aspect-[16/10] w-full overflow-hidden rounded-2xl p-1 sm:aspect-[16/10.5]">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_24%_32%,rgba(34,211,238,0.12),transparent_48%),radial-gradient(circle_at_78%_68%,rgba(245,158,11,0.1),transparent_48%)]" />
            <ControllerScene scrollProgressRef={heroProgressRef} compact />
            <div className="glass-hud pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-lg px-3 py-2 font-mono text-[10px] tracking-wider text-slate-300 sm:text-[11px]">
              <span className="text-cyan-deck">DECK A · 124.0 BPM · 8A</span>
              <span className="hidden text-slate-400 sm:inline">USB MIDI · 48kHz ENGINE</span>
              <span className="text-amber-deck">DECK B · 124.0 BPM · 9A</span>
            </div>
          </div>
        </div>
      </div>

      {/* Compact studio telemetry strip */}
      <div className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 divide-y divide-slate-800/80 rounded-2xl border border-slate-800/80 bg-[#0B0F15]/80 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {[
            { value: '100', label: 'Built-In Tracks', sub: '10 genres · studio 4-stems' },
            { value: '17', label: 'Guided Lessons', sub: 'Incl. 2 live stem lessons' },
            { value: '6', label: 'MIDI Profiles', sub: '+ Universal MIDI Learn' },
            { value: '4-Stem', label: 'Offline Engine', sub: 'Vocals · Melody · Bass · Drums' },
          ].map((item) => (
            <div key={item.label} className="px-5 py-4">
              <div className="font-mono text-2xl font-bold tabular-nums text-slate-50">
                {item.value}
              </div>
              <div className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-slate-200">
                {item.label}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">{item.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
