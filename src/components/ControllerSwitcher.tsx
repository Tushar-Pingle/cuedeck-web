import React, { useState } from 'react';
import { CheckCircle2, SlidersHorizontal, Usb, Waves } from 'lucide-react';
import {
  CONTROLLER_SPECS,
  type ControllerSpec,
  type ControllerZoneHint,
} from '../data/siteData';

type ZoneId = ControllerZoneHint['zone'];

interface HardwareBlueprintProps {
  spec: ControllerSpec;
  activeZone: ZoneId;
  onSelectZone: (zone: ZoneId) => void;
}

const HardwareBlueprintSvg: React.FC<HardwareBlueprintProps> = ({
  spec,
  activeZone,
  onSelectZone,
}) => {
  const accentHex = spec.accent === 'amber' ? '#F59E0B' : '#22D3EE';
  const deckBHex = '#F59E0B';
  const isBattleTop = spec.pitchLayout === 'battle-top';
  const isLongThrow = spec.pitchLayout === 'long-throw';
  const isCompact = spec.pitchLayout === 'compact';
  const jogR = spec.id === 'ddj-flx6' ? 68 : isCompact ? 54 : 62;

  const zoneOpacity = (z: ZoneId) => (activeZone === z ? 1 : 0.48);

  return (
    <svg
      viewBox="0 0 700 300"
      className="h-auto w-full select-none drop-shadow-[0_24px_45px_rgba(0,0,0,0.85)]"
      role="img"
      aria-label={`${spec.fullName} interactive hardware control map`}
    >
      <defs>
        <linearGradient id={`chassis-${spec.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#222834" />
          <stop offset="48%" stopColor="#141821" />
          <stop offset="100%" stopColor="#0C0F16" />
        </linearGradient>
        <radialGradient id={`jog-${spec.id}`} cx="50%" cy="38%" r="58%">
          <stop offset="0%" stopColor="#3B4659" />
          <stop offset="58%" stopColor="#1B212C" />
          <stop offset="100%" stopColor="#0E1219" />
        </radialGradient>
      </defs>

      {/* Main anodized chassis silhouette */}
      <rect
        x={isCompact ? 50 : 14}
        y="16"
        width={isCompact ? 600 : 672}
        height="268"
        rx="18"
        fill={`url(#chassis-${spec.id})`}
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="1.4"
      />
      <rect
        x={isCompact ? 60 : 24}
        y="26"
        width={isCompact ? 580 : 652}
        height="248"
        rx="12"
        fill="#0A0D13"
        stroke="rgba(255,255,255,0.06)"
      />

      {/* Battle-style Horizontal TOP Pitch Faders (DDJ-REV1) */}
      {isBattleTop && (
        <g opacity="0.9">
          <rect x="66" y="38" width="128" height="6" rx="3" fill="#050608" stroke="rgba(255,255,255,0.08)" />
          <rect x="122" y="33" width="14" height="16" rx="2.5" fill="#E2E8F0" />
          <text x="130" y="61" textAnchor="middle" fill="#64748B" fontSize="8" fontFamily="IBM Plex Mono">
            BATTLE TEMPO
          </text>
          <rect x="506" y="38" width="128" height="6" rx="3" fill="#050608" stroke="rgba(255,255,255,0.08)" />
          <rect x="564" y="33" width="14" height="16" rx="2.5" fill="#E2E8F0" />
          <text x="570" y="61" textAnchor="middle" fill="#64748B" fontSize="8" fontFamily="IBM Plex Mono">
            BATTLE TEMPO
          </text>
        </g>
      )}

      {/* Club Vertical / 100mm Long-Throw / Compact Pitch Faders */}
      {!isBattleTop && (
        <g opacity="0.9">
          {/* Left deck vertical pitch */}
          <rect
            x={isCompact ? 76 : 42}
            y={isLongThrow ? 56 : 74}
            width="6"
            height={isLongThrow ? 132 : isCompact ? 82 : 106}
            rx="3"
            fill="#050608"
            stroke="rgba(255,255,255,0.08)"
          />
          <rect
            x={isCompact ? 69 : 35}
            y={isLongThrow ? 114 : 116}
            width="20"
            height="10"
            rx="2.5"
            fill="#E2E8F0"
          />
          {/* Right deck vertical pitch */}
          <rect
            x={isCompact ? 618 : 652}
            y={isLongThrow ? 56 : 74}
            width="6"
            height={isLongThrow ? 132 : isCompact ? 82 : 106}
            rx="3"
            fill="#050608"
            stroke="rgba(255,255,255,0.08)"
          />
          <rect
            x={isCompact ? 611 : 645}
            y={isLongThrow ? 132 : 130}
            width="20"
            height="10"
            rx="2.5"
            fill="#E2E8F0"
          />
        </g>
      )}

      {/* MERGE FX signature oversized encoders (DDJ-FLX6) */}
      {spec.hasMergeFx && (
        <g
          onClick={() => onSelectZone('fx')}
          className="cursor-pointer"
          opacity={zoneOpacity('fx')}
        >
          <circle cx="242" cy="54" r="14" fill="#18202E" stroke={accentHex} strokeWidth="2.2" />
          <circle cx="242" cy="54" r="6" fill={accentHex} opacity="0.7" />
          <circle cx="458" cy="54" r="14" fill="#18202E" stroke={deckBHex} strokeWidth="2.2" />
          <circle cx="458" cy="54" r="6" fill={deckBHex} opacity="0.7" />
        </g>
      )}

      {/* === JOG WHEELS ZONE (Clickable) === */}
      <g
        onClick={() => onSelectZone('jog')}
        className="cursor-pointer transition-opacity duration-200"
        opacity={zoneOpacity('jog')}
      >
        {/* Deck 1 Platter */}
        <circle
          cx="166"
          cy={isBattleTop ? 136 : 124}
          r={jogR}
          fill={`url(#jog-${spec.id})`}
          stroke={accentHex}
          strokeWidth={activeZone === 'jog' ? 3.5 : 2.2}
        />
        <circle
          cx="166"
          cy={isBattleTop ? 136 : 124}
          r={jogR - 15}
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="1"
        />
        <circle
          cx="166"
          cy={isBattleTop ? 136 : 124}
          r={jogR - 30}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />
        <line
          x1="166"
          y1={isBattleTop ? 136 : 124}
          x2="166"
          y2={(isBattleTop ? 136 : 124) - (jogR - 14)}
          stroke={accentHex}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="166" cy={isBattleTop ? 136 : 124} r="13" fill="#0B0E14" stroke={accentHex} strokeWidth="1.8" />

        {/* Deck 2 Platter */}
        <circle
          cx="534"
          cy={isBattleTop ? 136 : 124}
          r={jogR}
          fill={`url(#jog-${spec.id})`}
          stroke={deckBHex}
          strokeWidth={activeZone === 'jog' ? 3.5 : 2.2}
        />
        <circle
          cx="534"
          cy={isBattleTop ? 136 : 124}
          r={jogR - 15}
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="1"
        />
        <circle
          cx="534"
          cy={isBattleTop ? 136 : 124}
          r={jogR - 30}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />
        <line
          x1="534"
          y1={isBattleTop ? 136 : 124}
          x2="572"
          y2={(isBattleTop ? 136 : 124) - 24}
          stroke={deckBHex}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="534" cy={isBattleTop ? 136 : 124} r="13" fill="#0B0E14" stroke={deckBHex} strokeWidth="1.8" />
      </g>

      {/* Play / Cue Transport Rings */}
      <g opacity="0.88">
        <circle cx={isCompact ? 80 : 48} cy="222" r="9.5" fill="#131720" stroke="#F59E0B" strokeWidth="1.5" />
        <circle cx={isCompact ? 80 : 48} cy="250" r="9.5" fill="#131720" stroke="#10B981" strokeWidth="1.6" />
        <circle cx={isCompact ? 620 : 652} cy="222" r="9.5" fill="#131720" stroke="#F59E0B" strokeWidth="1.5" />
        <circle cx={isCompact ? 620 : 652} cy="250" r="9.5" fill="#131720" stroke="#10B981" strokeWidth="1.6" />
      </g>

      {/* === PERFORMANCE PADS ZONE (Clickable, morphs 4-pad vs 8-pad) === */}
      <g
        onClick={() => onSelectZone('pads')}
        className="cursor-pointer transition-opacity duration-200"
        opacity={zoneOpacity('pads')}
      >
        {spec.padCount === 4 ? (
          <>
            {[0, 1].map((col) => (
              <React.Fragment key={`p4-${col}`}>
                <rect
                  x={112 + col * 58}
                  y="206"
                  width="50"
                  height="22"
                  rx="4"
                  fill={col === 0 ? accentHex : `${accentHex}30`}
                  stroke={accentHex}
                  strokeWidth="1.2"
                />
                <rect
                  x={112 + col * 58}
                  y="234"
                  width="50"
                  height="22"
                  rx="4"
                  fill={`${accentHex}24`}
                  stroke={accentHex}
                  strokeWidth="1.2"
                />
                <rect
                  x={480 + col * 58}
                  y="206"
                  width="50"
                  height="22"
                  rx="4"
                  fill={col === 1 ? deckBHex : `${deckBHex}30`}
                  stroke={deckBHex}
                  strokeWidth="1.2"
                />
                <rect
                  x={480 + col * 58}
                  y="234"
                  width="50"
                  height="22"
                  rx="4"
                  fill={`${deckBHex}24`}
                  stroke={deckBHex}
                  strokeWidth="1.2"
                />
              </React.Fragment>
            ))}
          </>
        ) : (
          <>
            {[0, 1, 2, 3].map((col) => (
              <React.Fragment key={`p8-${col}`}>
                <rect
                  x={80 + col * 43}
                  y="214"
                  width="36"
                  height="18"
                  rx="3.5"
                  fill={col === 1 ? accentHex : `${accentHex}28`}
                  stroke={accentHex}
                  strokeWidth="1.1"
                />
                <rect
                  x={80 + col * 43}
                  y="238"
                  width="36"
                  height="18"
                  rx="3.5"
                  fill={col === 2 ? '#38BDF8' : 'rgba(56,189,248,0.18)'}
                  stroke="#38BDF8"
                  strokeWidth="1.1"
                />
                <rect
                  x={452 + col * 43}
                  y="214"
                  width="36"
                  height="18"
                  rx="3.5"
                  fill={col === 0 ? deckBHex : `${deckBHex}28`}
                  stroke={deckBHex}
                  strokeWidth="1.1"
                />
                <rect
                  x={452 + col * 43}
                  y="238"
                  width="36"
                  height="18"
                  rx="3.5"
                  fill={col === 3 ? '#F43F5E' : 'rgba(244,63,94,0.18)'}
                  stroke="#F43F5E"
                  strokeWidth="1.1"
                />
              </React.Fragment>
            ))}
          </>
        )}
      </g>

      {/* === CENTER MIXER BED === */}
      <rect
        x="276"
        y="38"
        width="148"
        height="226"
        rx="10"
        fill="#10141C"
        stroke="rgba(255,255,255,0.09)"
      />

      {/* === EQ & FILTER ZONE (Morphs 2-band vs 3-band EQ) === */}
      <g
        onClick={() => onSelectZone('eq')}
        className="cursor-pointer transition-opacity duration-200"
        opacity={zoneOpacity('eq')}
      >
        {(spec.hasMidEq ? [64, 88, 112, 136] : [74, 102, 130]).map((cy, idx, arr) => {
          const isFilter = idx === arr.length - 1;
          return (
            <React.Fragment key={`eqk-${cy}`}>
              <circle
                cx="309"
                cy={cy}
                r="8.5"
                fill="#1D2432"
                stroke={isFilter ? accentHex : activeZone === 'eq' ? '#E2E8F0' : '#71717A'}
                strokeWidth={activeZone === 'eq' ? 1.9 : 1.3}
              />
              <circle
                cx="391"
                cy={cy}
                r="8.5"
                fill="#1D2432"
                stroke={isFilter ? deckBHex : activeZone === 'eq' ? '#E2E8F0' : '#71717A'}
                strokeWidth={activeZone === 'eq' ? 1.9 : 1.3}
              />
            </React.Fragment>
          );
        })}

        {/* Twin VU Ladders */}
        {[0, 1, 2, 3, 4, 5].map((row) => {
          const led = row === 0 ? '#F43F5E' : row === 1 ? '#F59E0B' : '#10B981';
          return (
            <React.Fragment key={`vum-${row}`}>
              <rect x="339" y={62 + row * 12} width="7" height="6.5" rx="1.2" fill={led} opacity={row >= 1 ? 0.9 : 0.3} />
              <rect x="354" y={62 + row * 12} width="7" height="6.5" rx="1.2" fill={led} opacity={row >= 2 ? 0.9 : 0.25} />
            </React.Fragment>
          );
        })}
      </g>

      {/* === FX HARDWARE ZONE (Morphs Dual Battle FX Paddles vs BEAT FX / PAD FX strip) === */}
      <g
        onClick={() => onSelectZone('fx')}
        className="cursor-pointer transition-opacity duration-200"
        opacity={zoneOpacity('fx')}
      >
        {spec.hasPaddleFx ? (
          <>
            <rect
              x="294"
              y="148"
              width="36"
              height="16"
              rx="4"
              fill={activeZone === 'fx' ? '#10B98133' : '#1B2230'}
              stroke="#10B981"
              strokeWidth={activeZone === 'fx' ? 1.8 : 1.2}
            />
            <rect
              x="370"
              y="148"
              width="36"
              height="16"
              rx="4"
              fill={activeZone === 'fx' ? '#10B98133' : '#1B2230'}
              stroke="#10B981"
              strokeWidth={activeZone === 'fx' ? 1.8 : 1.2}
            />
            <text
              x="350"
              y="175"
              textAnchor="middle"
              fill="#34D399"
              fontSize="7.5"
              fontWeight="600"
              fontFamily="IBM Plex Mono"
            >
              FX PADDLES
            </text>
          </>
        ) : (
          <>
            <rect
              x="292"
              y="152"
              width="116"
              height="18"
              rx="4"
              fill={activeZone === 'fx' ? `${accentHex}24` : '#141924'}
              stroke={activeZone === 'fx' ? accentHex : 'rgba(255,255,255,0.2)'}
              strokeWidth={activeZone === 'fx' ? 1.6 : 1.1}
            />
            <text
              x="350"
              y="164"
              textAnchor="middle"
              fill={activeZone === 'fx' ? accentHex : '#CBD5E1'}
              fontSize="8.5"
              fontWeight="600"
              fontFamily="IBM Plex Mono"
            >
              {spec.id === 'numark-party-mix'
                ? 'PAD FX'
                : spec.hasMergeFx
                  ? 'MERGE FX / BEAT FX'
                  : 'BEAT FX'}
            </text>
          </>
        )}
      </g>

      {/* Channel Volume Faders & Crossfader */}
      <g opacity="0.92">
        <rect x="307" y="182" width="4" height="42" rx="2" fill="#050608" />
        <rect x="299" y="193" width="20" height="8" rx="2" fill={accentHex} />
        <rect x="389" y="182" width="4" height="42" rx="2" fill="#050608" />
        <rect x="381" y="205" width="20" height="8" rx="2" fill={deckBHex} />
        <rect x="304" y="242" width="92" height="4" rx="2" fill="#050608" />
        <rect x="342" y="233" width="16" height="22" rx="2.5" fill="#F5F7FA" />
      </g>
    </svg>
  );
};

export const ControllerSwitcher: React.FC = () => {
  const [selectedId, setSelectedId] = useState<ControllerSpec['id']>('ddj-flx4');
  const [activeZone, setActiveZone] = useState<ZoneId>('fx');

  const active = CONTROLLER_SPECS.find((c) => c.id === selectedId) ?? CONTROLLER_SPECS[0];
  const isAmber = active.accent === 'amber';
  const currentZoneHint =
    active.zoneHints.find((z) => z.zone === activeZone) ?? active.zoneHints[2];

  const handleSelectController = (id: ControllerSpec['id']) => {
    setSelectedId(id);
    setActiveZone('fx');
  };

  return (
    <section
      id="controllers"
      className="scroll-mt-20 border-b border-white/[0.06] bg-[#080A0E] py-20 lg:py-28"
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
            <p className="mt-3 max-w-2xl text-base text-zinc-400">
              Compatible with Pioneer DJ DDJ-FLX4, DDJ-REV1, DDJ-FLX6, and Numark controllers, plus
              a Universal MIDI Learn engine for any class-compliant USB deck.
            </p>
          </div>

          <div className="inline-flex w-fit shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-emerald-400/25 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-300">
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
            + Universal MIDI Learn Included
          </div>
        </div>

        {/* Controller Switcher Tabs */}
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
                onClick={() => handleSelectController(spec.id)}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-150 ${
                  selected
                    ? 'bg-white text-[#050608] shadow-sm'
                    : 'border border-white/10 bg-[#0E1117] text-zinc-400 hover:border-white/25 hover:text-white'
                }`}
              >
                {spec.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Flagship Gear Showcase Card (TribeXR-inspired atmospheric lighting) */}
        <div
          className="studio-surface-elevated relative mt-6 overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10"
          style={{
            backgroundImage: isAmber
              ? 'radial-gradient(ellipse 60% 70% at 75% 30%, rgba(245, 158, 11, 0.12), transparent 72%)'
              : 'radial-gradient(ellipse 60% 70% at 75% 30%, rgba(34, 211, 238, 0.12), transparent 72%)',
          }}
        >
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Specs Column */}
            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/45 px-3 py-1 font-mono text-[11px] text-zinc-200">
                  <Usb className="h-3 w-3 text-emerald-400" />
                  {active.usbStatus}
                </span>
                <span className="font-mono text-[11px] text-zinc-500">
                  {active.supportedModels.join(' · ')}
                </span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#F5F7FA] sm:text-3xl">
                {active.fullName}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-[15px]">
                {active.setupNote}
              </p>

              {/* Clean architectural spec grid (no heavy row hairlines) */}
              <dl className="mt-7 grid grid-cols-2 gap-x-5 gap-y-4 rounded-2xl bg-black/30 p-4 sm:p-5">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    MIDI Mapping
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-zinc-100">{active.mappedControls}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    Hardware Output
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-zinc-100">
                    {active.hardwareFeedback}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    FX Controls
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-zinc-100">{active.fxHardware}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    Pads &amp; EQ
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-zinc-100">
                    {active.padLayout} · {active.eqSpec}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right Interactive Morphing Hardware Visualizer */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              <div className="rounded-2xl border border-white/[0.08] bg-[#07090D]/90 p-4 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                    Interactive Hardware Map
                  </span>
                  <span
                    className={`font-mono text-[11px] font-medium ${
                      isAmber ? 'text-amber-deck' : 'text-cyan-deck'
                    }`}
                  >
                    {active.tempoStyle}
                  </span>
                </div>

                <HardwareBlueprintSvg
                  spec={active}
                  activeZone={activeZone}
                  onSelectZone={setActiveZone}
                />

                {/* Zone Selector Pills */}
                <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
                  {active.zoneHints.map((zh) => {
                    const isSelected = zh.zone === activeZone;
                    return (
                      <button
                        key={zh.zone}
                        type="button"
                        onClick={() => setActiveZone(zh.zone)}
                        className={`rounded-full px-3 py-1 font-mono text-[11px] transition ${
                          isSelected
                            ? isAmber
                              ? 'bg-amber-deck/20 text-amber-deck ring-1 ring-amber-deck/50'
                              : 'bg-cyan-deck/20 text-cyan-deck ring-1 ring-cyan-deck/50'
                            : 'bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08] hover:text-zinc-200'
                        }`}
                      >
                        {zh.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Lesson Prompt Preview */}
              <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-black/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isAmber ? 'bg-amber-deck/15 text-amber-deck' : 'bg-cyan-deck/15 text-cyan-deck'
                    }`}
                  >
                    <Waves className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                      Live Lesson Cue · {currentZoneHint.label}
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-semibold text-zinc-100">
                      “{currentZoneHint.hint}”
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
      </div>
    </section>
  );
};
