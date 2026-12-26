import React, { useState } from 'react';
import { CheckCircle2, SlidersHorizontal, Usb, Waves } from 'lucide-react';
import { CONTROLLER_SPECS, type ControllerSpec } from '../data/siteData';

export const ControllerSwitcher: React.FC = () => {
  const [selectedId, setSelectedId] = useState<ControllerSpec['id']>('ddj-flx4');
  const active = CONTROLLER_SPECS.find((c) => c.id === selectedId) ?? CONTROLLER_SPECS[0];
  const isAmber = active.accent === 'amber';

  return (
    <section id="controllers" className="scroll-mt-20 border-b border-slate-800/60 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-cyan-deck">
              Universal Multi-Controller Engine
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
              Built for the controller already on your desk.
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
              Compatible with Pioneer DJ DDJ-FLX4, DDJ-REV1, DDJ-FLX6, and Numark controllers—plus
              a Universal MIDI Learn fallback for any class-compliant USB MIDI deck.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 font-mono text-xs font-medium text-emerald-300">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            + Universal MIDI Learn Included
          </div>
        </div>

        {/* Controller Tabs */}
        <div
          role="tablist"
          aria-label="Compatible DJ Controllers"
          className="mt-8 flex flex-wrap gap-2"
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
                className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                  selected
                    ? spec.accent === 'amber'
                      ? 'border-amber-deck/60 bg-amber-deck/15 text-amber-deck'
                      : 'border-cyan-deck/60 bg-cyan-deck/15 text-cyan-deck'
                    : 'border-slate-800 bg-[#0D1219] text-slate-300 hover:border-slate-700 hover:text-slate-100'
                }`}
              >
                {spec.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Active Controller Details */}
        <div className="studio-panel mt-6 grid gap-8 rounded-2xl p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-200">
                <Usb className="h-3 w-3 text-emerald-400" />
                {active.usbStatus}
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                {active.supportedModels.join(' · ')}
              </span>
            </div>

            <h3 className="mt-4 font-display text-2xl font-bold text-slate-50">
              {active.fullName}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-slate-300">{active.setupNote}</p>

            <dl className="mt-6 space-y-3 border-t border-slate-800/80 pt-5 text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="font-mono text-xs uppercase tracking-wider text-slate-400">
                  MIDI Mapping
                </dt>
                <dd className="text-right font-medium text-slate-100">{active.mappedControls}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="font-mono text-xs uppercase tracking-wider text-slate-400">
                  Hardware Output
                </dt>
                <dd className="text-right font-medium text-slate-100">{active.hardwareFeedback}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="font-mono text-xs uppercase tracking-wider text-slate-400">
                  Performance Pads
                </dt>
                <dd className="text-right font-medium text-slate-100">{active.padLayout}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="font-mono text-xs uppercase tracking-wider text-slate-400">
                  FX Controls
                </dt>
                <dd className="text-right font-medium text-slate-100">{active.fxHardware}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="font-mono text-xs uppercase tracking-wider text-slate-400">
                  EQ & Filter
                </dt>
                <dd className="text-right font-medium text-slate-100">{active.eqSpec}</dd>
              </div>
            </dl>
          </div>

          {/* Stylized hardware zone preview */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-7">
            <div className="rounded-xl border border-slate-800/90 bg-[#080B10] p-5">
              <div className="mb-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-slate-400">
                <span>Profile Layout Blueprint</span>
                <span className={isAmber ? 'text-amber-deck' : 'text-cyan-deck'}>
                  {active.tempoStyle}
                </span>
              </div>

              <div className="grid grid-cols-11 items-center gap-3">
                {/* Deck 1 */}
                <div className="col-span-4 flex flex-col items-center gap-3 rounded-xl border border-slate-800 bg-[#0D131C] p-3">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-full border-2 sm:h-20 sm:w-20 md:h-24 md:w-24 ${
                      isAmber ? 'border-amber-deck/80' : 'border-cyan-deck/80'
                    }`}
                  >
                    <div className="h-5 w-5 rounded-full border border-slate-700 bg-slate-900 sm:h-6 sm:w-6" />
                  </div>
                  <div
                    className={`grid w-full gap-1.5 ${
                      active.padCount === 4 ? 'grid-cols-2' : 'grid-cols-4'
                    }`}
                  >
                    {Array.from({ length: active.padCount }, (_, i) => (
                      <div
                        key={i}
                        className={`h-4 rounded-sm border ${
                          isAmber
                            ? 'border-amber-deck/45 bg-amber-deck/20'
                            : 'border-cyan-deck/45 bg-cyan-deck/20'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Mixer */}
                <div className="col-span-3 flex flex-col items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#0D131C] px-2 py-3">
                  <div className="grid grid-cols-2 gap-2">
                    {[0, 1].map((col) => (
                      <div key={col} className="flex flex-col items-center gap-1.5">
                        <span className="h-3.5 w-3.5 rounded-full border border-slate-500 bg-slate-800" />
                        {active.hasMidEq && (
                          <span className="h-3.5 w-3.5 rounded-full border border-slate-500 bg-slate-800" />
                        )}
                        <span className="h-3.5 w-3.5 rounded-full border border-slate-500 bg-slate-800" />
                        <span
                          className={`h-3.5 w-3.5 rounded-full border ${
                            col === 0 ? 'border-cyan-deck bg-cyan-deck/20' : 'border-amber-deck bg-amber-deck/20'
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                  <div
                    className={`mt-1 w-full rounded border px-1 py-1 text-center font-mono text-[9px] font-semibold ${
                      active.hasPaddleFx
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                        : active.id === 'numark-party-mix'
                          ? 'border-amber-deck/50 bg-amber-deck/15 text-amber-deck'
                          : 'border-slate-700 bg-slate-900 text-slate-300'
                    }`}
                  >
                    {active.hasPaddleFx
                      ? 'FX PADDLES'
                      : active.id === 'numark-party-mix'
                        ? 'PAD FX'
                        : 'BEAT FX'}
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800">
                    <div className="mx-auto h-full w-4 rounded-full bg-slate-200" />
                  </div>
                </div>

                {/* Deck 2 */}
                <div className="col-span-4 flex flex-col items-center gap-3 rounded-xl border border-slate-800 bg-[#0D131C] p-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-amber-deck/80 sm:h-20 sm:w-20 md:h-24 md:w-24">
                    <div className="h-5 w-5 rounded-full border border-slate-700 bg-slate-900 sm:h-6 sm:w-6" />
                  </div>
                  <div
                    className={`grid w-full gap-1.5 ${
                      active.padCount === 4 ? 'grid-cols-2' : 'grid-cols-4'
                    }`}
                  >
                    {Array.from({ length: active.padCount }, (_, i) => (
                      <div
                        key={i}
                        className="h-4 rounded-sm border border-amber-deck/45 bg-amber-deck/20"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#0B1017] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-deck/10 text-cyan-deck">
                  <Waves className="h-4 w-4" />
                </span>
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Dynamic Lesson Hint Preview
                  </div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-slate-100">
                    “{active.hintPreview}”
                  </div>
                </div>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 font-mono text-[11px] text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified mapping
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
