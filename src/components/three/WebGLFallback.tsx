import React from 'react';
import { STEM_LAYERS } from '../../data/siteData';

interface WebGLFallbackProps {
  activeChapter?: number;
  compact?: boolean;
  reason?: string;
}

export const WebGLFallback: React.FC<WebGLFallbackProps> = ({
  activeChapter = 0,
  compact = false,
  reason,
}) => {
  const showHighway = activeChapter === 1;
  const showStems = activeChapter >= 2;

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#090B0F] px-4 sm:px-6 ${
        compact ? 'py-5' : 'pb-16 pt-16'
      }`}
      role="img"
      aria-label="CueDeck precision 2-deck DJ controller blueprint"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_28%_45%,rgba(34,211,238,0.11),transparent_58%),radial-gradient(ellipse_at_72%_45%,rgba(245,158,11,0.1),transparent_58%)]" />

      {reason && !compact && (
        <span className="relative z-10 mb-3 self-end rounded-full border border-white/10 bg-black/60 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
          {reason}
        </span>
      )}

      {showStems && (
        <div className="relative z-10 mb-4 flex w-full max-w-[500px] flex-col gap-1.5">
          {STEM_LAYERS.map((stem) => (
            <div
              key={stem.id}
              className="flex items-center justify-between rounded-lg border px-3 py-1.5 font-mono text-[11px] backdrop-blur-sm"
              style={{
                borderColor: `${stem.color}48`,
                backgroundColor: `${stem.color}12`,
              }}
            >
              <span style={{ color: stem.color }} className="w-16 font-semibold tracking-wider">
                {stem.label}
              </span>
              <div className="mx-3 flex h-3.5 flex-1 items-center gap-[2.5px]">
                {Array.from({ length: 28 }, (_, i) => {
                  const env = Math.sin((i / 27) * Math.PI);
                  const h = 18 + env * Math.abs(Math.sin(i * 0.65 + stem.elevation * 2.2)) * 82;
                  return (
                    <span
                      key={i}
                      className="flex-1 rounded-full"
                      style={{ height: `${h}%`, backgroundColor: stem.color, opacity: 0.85 }}
                    />
                  );
                })}
              </div>
              <span className="hidden text-[10px] text-zinc-400 sm:inline">{stem.range}</span>
            </div>
          ))}
        </div>
      )}

      <svg
        viewBox="0 0 720 310"
        className={`relative z-10 w-full max-w-[640px] transition-transform duration-500 ${
          compact ? '' : 'drop-shadow-[0_28px_50px_rgba(0,0,0,0.9)]'
        }`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bpChassis" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#232936" />
            <stop offset="50%" stopColor="#161A23" />
            <stop offset="100%" stopColor="#0E1118" />
          </linearGradient>
          <radialGradient id="bpPlatter" cx="50%" cy="42%" r="55%">
            <stop offset="0%" stopColor="#3B4659" />
            <stop offset="55%" stopColor="#1D2430" />
            <stop offset="100%" stopColor="#0D1017" />
          </radialGradient>
        </defs>

        {/* Outer Chassis */}
        <rect
          x="16"
          y="22"
          width="688"
          height="266"
          rx="20"
          fill="url(#bpChassis)"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1.5"
        />
        <rect x="28" y="34" width="664" height="242" rx="14" fill="#0B0E14" stroke="rgba(255,255,255,0.07)" />

        {/* Cue Highway projection overlay */}
        {showHighway && (
          <g>
            <polygon
              points="250,4 470,4 428,176 292,176"
              fill="rgba(34,211,238,0.12)"
              stroke="rgba(34,211,238,0.5)"
              strokeWidth="1.2"
            />
            <rect x="292" y="164" width="136" height="5" rx="2.5" fill="#22D3EE" />
            <rect x="304" y="42" width="26" height="11" rx="3" fill="#22D3EE" />
            <rect x="347" y="78" width="26" height="11" rx="3" fill="#10B981" />
            <rect x="390" y="116" width="26" height="11" rx="3" fill="#F59E0B" />
          </g>
        )}

        {/* Left Pitch Fader */}
        <rect x="46" y="72" width="6" height="110" rx="3" fill="#050608" />
        {[0, 1, 2, 3, 4, 5, 6].map((t) => (
          <rect key={`lpt-${t}`} x="56" y={78 + t * 16} width={t === 3 ? 9 : 5} height="1.5" fill="rgba(255,255,255,0.28)" />
        ))}
        <rect x="39" y="114" width="20" height="10" rx="2.5" fill="#CBD5E1" />

        {/* Left Brushed Platter */}
        <circle cx="164" cy="126" r="70" fill="url(#bpPlatter)" stroke="#22D3EE" strokeWidth="3.2" />
        <circle cx="164" cy="126" r="54" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <circle cx="164" cy="126" r="38" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <line x1="164" y1="126" x2="164" y2="74" stroke="#22D3EE" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="164" cy="126" r="14" fill="#0B0E14" stroke="#22D3EE" strokeWidth="2" />

        {/* Left Transport Buttons */}
        <circle cx="52" cy="218" r="10" fill="#131822" stroke="#F59E0B" strokeWidth="1.6" />
        <circle cx="52" cy="248" r="10" fill="#131822" stroke="#10B981" strokeWidth="1.8" />

        {/* Left 8 Performance Pads */}
        {[0, 1, 2, 3].map((col) => (
          <React.Fragment key={`lpad-${col}`}>
            <rect
              x={84 + col * 42}
              y="214"
              width="35"
              height="18"
              rx="4"
              fill={col === 1 ? '#22D3EE' : 'rgba(34,211,238,0.16)'}
              stroke="rgba(34,211,238,0.55)"
            />
            <rect
              x={84 + col * 42}
              y="238"
              width="35"
              height="18"
              rx="4"
              fill={col === 2 ? '#38BDF8' : 'rgba(56,189,248,0.14)'}
              stroke="rgba(56,189,248,0.45)"
            />
          </React.Fragment>
        ))}

        {/* Right Pitch Fader */}
        <rect x="668" y="72" width="6" height="110" rx="3" fill="#050608" />
        {[0, 1, 2, 3, 4, 5, 6].map((t) => (
          <rect key={`rpt-${t}`} x={t === 3 ? 655 : 659} y={78 + t * 16} width={t === 3 ? 9 : 5} height="1.5" fill="rgba(255,255,255,0.28)" />
        ))}
        <rect x="661" y="132" width="20" height="10" rx="2.5" fill="#CBD5E1" />

        {/* Right Brushed Platter */}
        <circle cx="556" cy="126" r="70" fill="url(#bpPlatter)" stroke="#F59E0B" strokeWidth="3.2" />
        <circle cx="556" cy="126" r="54" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <circle cx="556" cy="126" r="38" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <line x1="556" y1="126" x2="594" y2="96" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="556" cy="126" r="14" fill="#0B0E14" stroke="#F59E0B" strokeWidth="2" />

        {/* Right Transport Buttons */}
        <circle cx="668" cy="218" r="10" fill="#131822" stroke="#F59E0B" strokeWidth="1.6" />
        <circle cx="668" cy="248" r="10" fill="#131822" stroke="#10B981" strokeWidth="1.8" />

        {/* Right 8 Performance Pads */}
        {[0, 1, 2, 3].map((col) => (
          <React.Fragment key={`rpad-${col}`}>
            <rect
              x={476 + col * 42}
              y="214"
              width="35"
              height="18"
              rx="4"
              fill={col === 0 ? '#F59E0B' : 'rgba(245,158,11,0.16)'}
              stroke="rgba(245,158,11,0.55)"
            />
            <rect
              x={476 + col * 42}
              y="238"
              width="35"
              height="18"
              rx="4"
              fill={col === 3 ? '#F43F5E' : 'rgba(244,63,94,0.14)'}
              stroke="rgba(244,63,94,0.45)"
            />
          </React.Fragment>
        ))}

        {/* Center Mixer */}
        <rect x="284" y="44" width="152" height="222" rx="10" fill="#11151E" stroke="rgba(255,255,255,0.1)" />
        {[72, 98, 124, 150].map((cy, idx) => (
          <React.Fragment key={`eq-${cy}`}>
            <circle cx="318" cy={cy} r="8.5" fill="#232B3A" stroke={idx === 3 ? '#22D3EE' : '#94A3B8'} strokeWidth="1.5" />
            <circle cx="402" cy={cy} r="8.5" fill="#232B3A" stroke={idx === 3 ? '#F59E0B' : '#94A3B8'} strokeWidth="1.5" />
          </React.Fragment>
        ))}

        {/* Twin VU Ladders */}
        {[0, 1, 2, 3, 4, 5].map((row) => {
          const color = row === 0 ? '#F43F5E' : row === 1 ? '#F59E0B' : '#10B981';
          return (
            <React.Fragment key={`vuu-${row}`}>
              <rect x="348" y={68 + row * 12} width="8" height="7" rx="1.5" fill={color} opacity={row >= 1 ? 0.92 : 0.3} />
              <rect x="364" y={68 + row * 12} width="8" height="7" rx="1.5" fill={color} opacity={row >= 2 ? 0.92 : 0.25} />
            </React.Fragment>
          );
        })}

        {/* Channel Faders & Crossfader */}
        <rect x="315" y="176" width="5" height="46" rx="2.5" fill="#050608" />
        <rect x="306" y="186" width="23" height="9" rx="2" fill="#22D3EE" />
        <rect x="399" y="176" width="5" height="46" rx="2.5" fill="#050608" />
        <rect x="390" y="200" width="23" height="9" rx="2" fill="#F59E0B" />
        <rect x="314" y="242" width="92" height="5" rx="2.5" fill="#050608" />
        <rect x="352" y="233" width="16" height="23" rx="3" fill="#F5F7FA" />
      </svg>

      {reason && compact && (
        <span className="relative z-10 mt-2 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
          {reason}
        </span>
      )}
    </div>
  );
};
