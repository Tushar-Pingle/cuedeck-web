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
  const showHighway = !compact && activeChapter === 1;
  const showStems = !compact && activeChapter >= 2;

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-700/40 bg-[#0A0E14] px-4 sm:px-6 ${
        compact ? 'py-4' : 'pb-16 pt-16'
      }`}
      role="img"
      aria-label="CueDeck isometric 2-deck DJ controller schematic"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(34,211,238,0.12),transparent_68%)]" />

      {reason && !compact && (
        <span className="relative z-10 mb-2 self-end rounded border border-slate-700/60 bg-[#0A0E14]/90 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
          {reason}
        </span>
      )}

      {showStems && (
        <div className="relative z-10 mb-3 flex w-full max-w-[460px] flex-col gap-1.5">
          {STEM_LAYERS.map((stem) => (
            <div
              key={stem.id}
              className="flex items-center justify-between rounded-md border px-3 py-1.5 text-[11px] font-mono backdrop-blur-sm"
              style={{
                borderColor: `${stem.color}66`,
                backgroundColor: `${stem.color}14`,
              }}
            >
              <span style={{ color: stem.color }} className="font-semibold tracking-wider">
                {stem.label}
              </span>
              <div className="mx-3 flex h-3 flex-1 items-center gap-[3px]">
                {Array.from({ length: 18 }, (_, i) => {
                  const h = 30 + Math.abs(Math.sin(i * 0.7 + stem.elevation * 2)) * 70;
                  return (
                    <span
                      key={i}
                      className="flex-1 rounded-sm"
                      style={{ height: `${h}%`, backgroundColor: stem.color, opacity: 0.78 }}
                    />
                  );
                })}
              </div>
              <span className="text-[10px] text-slate-400">{stem.range}</span>
            </div>
          ))}
        </div>
      )}

      <svg
        viewBox="0 0 640 280"
        className={`relative z-10 w-full max-w-[560px] transition-transform duration-500 ${
          compact ? '' : 'drop-shadow-[0_24px_40px_rgba(0,0,0,0.85)]'
        }`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="chassisGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B2330" />
            <stop offset="100%" stopColor="#0D1219" />
          </linearGradient>
        </defs>

        {/* Chassis */}
        <rect
          x="20"
          y="26"
          width="600"
          height="228"
          rx="18"
          fill="url(#chassisGrad)"
          stroke="rgba(148,163,184,0.32)"
          strokeWidth="1.5"
        />
        <rect x="34" y="40" width="572" height="200" rx="12" fill="#0B1017" stroke="rgba(148,163,184,0.12)" />

        {/* Cue Highway overlay in chapter 2 */}
        {showHighway && (
          <g>
            <polygon points="220,0 420,0 385,155 255,155" fill="rgba(34,211,238,0.11)" stroke="rgba(34,211,238,0.45)" />
            <rect x="255" y="142" width="130" height="5" rx="2.5" fill="#22D3EE" />
            <rect x="266" y="34" width="24" height="11" rx="3" fill="#22D3EE" />
            <rect x="310" y="64" width="24" height="11" rx="3" fill="#10B981" />
            <rect x="352" y="96" width="24" height="11" rx="3" fill="#F59E0B" />
          </g>
        )}

        {/* Left Jog Wheel (Cyan) */}
        <circle cx="136" cy="118" r="64" fill="#161D28" stroke="#22D3EE" strokeWidth="3.5" />
        <circle cx="136" cy="118" r="46" fill="#0A0E14" stroke="rgba(34,211,238,0.35)" strokeWidth="1.2" />
        <line x1="136" y1="118" x2="136" y2="75" stroke="#22D3EE" strokeWidth="3" strokeLinecap="round" />
        <circle cx="136" cy="118" r="10" fill="#22D3EE" opacity="0.85" />

        {/* Left Performance Pads */}
        {[0, 1, 2, 3].map((col) => (
          <React.Fragment key={`lpad-${col}`}>
            <rect
              x={64 + col * 37}
              y="196"
              width="31"
              height="16"
              rx="3"
              fill={col === 1 ? '#22D3EE' : 'rgba(34,211,238,0.2)'}
              stroke="rgba(34,211,238,0.55)"
            />
            <rect
              x={64 + col * 37}
              y="218"
              width="31"
              height="16"
              rx="3"
              fill={col === 2 ? '#38BDF8' : 'rgba(56,189,248,0.16)'}
              stroke="rgba(56,189,248,0.45)"
            />
          </React.Fragment>
        ))}

        {/* Right Jog Wheel (Amber) */}
        <circle cx="504" cy="118" r="64" fill="#161D28" stroke="#F59E0B" strokeWidth="3.5" />
        <circle cx="504" cy="118" r="46" fill="#0A0E14" stroke="rgba(245,158,11,0.35)" strokeWidth="1.2" />
        <line x1="504" y1="118" x2="538" y2="95" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        <circle cx="504" cy="118" r="10" fill="#F59E0B" opacity="0.85" />

        {/* Right Performance Pads */}
        {[0, 1, 2, 3].map((col) => (
          <React.Fragment key={`rpad-${col}`}>
            <rect
              x={434 + col * 37}
              y="196"
              width="31"
              height="16"
              rx="3"
              fill={col === 0 ? '#F59E0B' : 'rgba(245,158,11,0.2)'}
              stroke="rgba(245,158,11,0.55)"
            />
            <rect
              x={434 + col * 37}
              y="218"
              width="31"
              height="16"
              rx="3"
              fill={col === 3 ? '#F43F5E' : 'rgba(244,63,94,0.16)'}
              stroke="rgba(244,63,94,0.45)"
            />
          </React.Fragment>
        ))}

        {/* Center Mixer Section */}
        <rect x="256" y="48" width="128" height="184" rx="8" fill="#0F151F" stroke="rgba(148,163,184,0.16)" />
        {[68, 92, 116, 140].map((cy, idx) => (
          <React.Fragment key={`eq-${cy}`}>
            <circle cx="286" cy={cy} r="7.5" fill="#1E293B" stroke={idx === 3 ? '#22D3EE' : '#94A3B8'} strokeWidth="1.4" />
            <circle cx="354" cy={cy} r="7.5" fill="#1E293B" stroke={idx === 3 ? '#F59E0B' : '#94A3B8'} strokeWidth="1.4" />
          </React.Fragment>
        ))}
        {/* Twin VU bars */}
        {[0, 1, 2, 3, 4].map((row) => {
          const color = row === 0 ? '#F43F5E' : row === 1 ? '#F59E0B' : '#10B981';
          return (
            <React.Fragment key={`vuu-${row}`}>
              <rect x="311" y={68 + row * 12} width="7" height="7" rx="1.5" fill={color} opacity={row >= 1 ? 0.9 : 0.35} />
              <rect x="322" y={68 + row * 12} width="7" height="7" rx="1.5" fill={color} opacity={row >= 2 ? 0.9 : 0.3} />
            </React.Fragment>
          );
        })}
        {/* Faders & Crossfader */}
        <rect x="284" y="160" width="4" height="38" rx="2" fill="#06090D" />
        <rect x="276" y="169" width="20" height="8" rx="2" fill="#22D3EE" />
        <rect x="352" y="160" width="4" height="38" rx="2" fill="#06090D" />
        <rect x="344" y="180" width="20" height="8" rx="2" fill="#F59E0B" />
        <rect x="280" y="214" width="80" height="4" rx="2" fill="#06090D" />
        <rect x="314" y="206" width="12" height="20" rx="2" fill="#E2E8F0" />
      </svg>

      {reason && compact && (
        <span className="relative z-10 mt-2 font-mono text-[10px] uppercase tracking-wider text-slate-400">
          {reason}
        </span>
      )}
    </div>
  );
};
