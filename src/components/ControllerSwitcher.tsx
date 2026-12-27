import React, { useState } from 'react';
import { CheckCircle2, SlidersHorizontal, Usb, Waves } from 'lucide-react';
import { CONTROLLER_SPECS, type ControllerSpec } from '../data/siteData';

export const ControllerSwitcher: React.FC = () => {
  const [selectedId, setSelectedId] = useState<ControllerSpec['id']>('ddj-flx4');
  const active = CONTROLLER_SPECS.find((c) => c.id === selectedId) ?? CONTROLLER_SPECS[0];
  const isAmber = active.accent === 'amber';

  return (
    <section
      id="controllers"
      className="scroll-mt-20 border-b border-white/[0.06] bg-[#050608] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-tight text-cyan-deck">
              Universal Multi-Controller Engine
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold leading-[1.06] tracking-[-0.035em] text-[#F5F7FA] sm:text-4xl lg:text-5xl">
              Built for the deck already on your desk.
            </h2>
            <p className="mt-3 max-w-2xl text-base text-[#98A4B3]">
              Compatible with Pioneer DJ DDJ-FLX4, DDJ-REV1, DDJ-FLX6, and Numark controllers, plus
              a Universal MIDI Learn engine for any class-compliant USB deck.
            </p>
          </div>

          <div className="inline-flex w-fit shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-emerald-400/25 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-300">
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
            + Universal MIDI Learn Included
          </div>
        </div>

        {/* Controller Switcher Pills */}
        <div
          role="tablist"
          aria-label="Compatible DJ Controllers"
          className="mt-9 flex flex-wrap gap-2"
        >
          {CONTROLLER_SPECS.map((spec) => {
            const selected = spec.id === active.id;
            return (
              <button
                key={spec.id}
                id={`controller-tab-${spec.id}`}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setSelectedId(spec.id)}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-150 ${
                  selected
                    ? 'bg-[#F5F7FA] text-[#050608] shadow-sm'
                    : 'border border-white/10 bg-[#0E1117] text-[#98A4B3] hover:border-white/25 hover:text-white'
                }`}
              >
                {spec.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Flagship Studio Hardware Showcase Card */}
        <div
          className="studio-surface-elevated relative mt-6 overflow-hidden rounded-3xl p-5 sm:p-8 lg:p-10"
          style={{
            backgroundImage: isAmber
              ? 'radial-gradient(ellipse 58% 72% at 28% 45%, rgba(245, 158, 11, 0.11), transparent 72%)'
              : 'radial-gradient(ellipse 58% 72% at 28% 45%, rgba(34, 211, 238, 0.11), transparent 72%)',
          }}
        >
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left: Studio Top-Down Hardware Render + Live Translated Lesson Cue */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0E14]">
                <div className="relative aspect-[16/9] w-full">
                  {CONTROLLER_SPECS.map((spec) => {
                    const isVisible = spec.id === active.id;
                    return (
                      <img
                        key={spec.id}
                        src={spec.image}
                        alt={spec.imageAlt}
                        width={1344}
                        height={756}
                        aria-hidden={!isVisible}
                        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                          isVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
                        }`}
                      />
                    );
                  })}
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#050608]/85 via-[#050608]/35 to-transparent px-4 pb-3 pt-8 font-mono text-[10px] uppercase tracking-wider text-[#98A4B3]">
                  <span>{active.tempoStyle}</span>
                  <span className={isAmber ? 'text-amber-deck' : 'text-cyan-deck'}>
                    {active.padLayout}
                  </span>
                </div>
              </div>

              {/* Dynamic CueDeck Lesson Hint Preview */}
              <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#0A0D12]/90 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isAmber ? 'bg-amber-deck/15 text-amber-deck' : 'bg-cyan-deck/15 text-cyan-deck'
                    }`}
                  >
                    <Waves className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#647082]">
                      Dynamic CueDeck Lesson Hint
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-semibold text-[#F5F7FA]">
                      “{active.hintPreview}”
                    </div>
                  </div>
                </div>
                <span className="inline-flex w-fit shrink-0 items-center gap-1.5 font-mono text-[11px] text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified mapping
                </span>
              </div>
            </div>

            {/* Right: Verified Profile Specs */}
            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/45 px-3 py-1 font-mono text-[11px] text-zinc-200">
                  <Usb className="h-3 w-3 text-emerald-400" />
                  {active.usbStatus}
                </span>
                <span className="font-mono text-[11px] text-[#647082]">
                  {active.supportedModels.join(' · ')}
                </span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#F5F7FA] sm:text-3xl">
                {active.fullName}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[#98A4B3] sm:text-[15px]">
                {active.setupNote}
              </p>

              <dl className="mt-7 grid grid-cols-1 gap-4 rounded-2xl bg-[#0B0D10]/70 p-5 sm:grid-cols-2">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-[#647082]">
                    MIDI Mapping
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#F5F7FA]">{active.mappedControls}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-[#647082]">
                    Hardware Output
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#F5F7FA]">
                    {active.hardwareFeedback}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-[#647082]">
                    FX Controls
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#F5F7FA]">{active.fxHardware}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-[#647082]">
                    EQ &amp; Filter
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#F5F7FA]">{active.eqSpec}</dd>
                </div>
              </dl>

              <p className="mt-4 text-[11px] leading-relaxed text-[#647082]">
                Studio layout illustrations depict supported control geometry for compatibility
                reference. CueDeck is independent software not affiliated with hardware
                manufacturers.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
