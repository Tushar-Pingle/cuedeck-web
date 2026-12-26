import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, Play, RotateCcw, Usb, Volume2, VolumeX } from 'lucide-react';
import { DemoAudioSynth } from '../demo/demoAudio';
import {
  BEAT_INTERVAL_SEC,
  buildDemoChart,
  calculateAccuracy,
  createInitialScore,
  DEMO_BPM,
  DEMO_DURATION_SEC,
  DEMO_LANES,
  type DemoCue,
  type DemoScoreState,
  evaluateLaneHit,
  mapMidiNoteToLane,
  NOTE_TRAVEL_SEC,
  sweepMissedCues,
} from '../demo/demoEngine';

type DemoPhase = 'idle' | 'playing' | 'finished';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface CueHighwayDemoProps {
  onJumpToPricing: () => void;
}

export const CueHighwayDemo: React.FC<CueHighwayDemoProps> = ({ onJumpToPricing }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<DemoAudioSynth | null>(null);
  const rafRef = useRef<number | null>(null);
  const startPerfRef = useRef<number>(0);
  const cuesRef = useRef<DemoCue[]>(buildDemoChart());
  const scoreRef = useRef<DemoScoreState>(createInitialScore());
  const activeLaneFlashRef = useRef<number[]>([0, 0, 0, 0, 0]);
  const particlesRef = useRef<Particle[]>([]);
  const phaseRef = useRef<DemoPhase>('idle');

  const [phase, setPhase] = useState<DemoPhase>('idle');
  const [muted, setMuted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(DEMO_DURATION_SEC);
  const [hudScore, setHudScore] = useState(0);
  const [hudStreak, setHudStreak] = useState(0);
  const [hudAccuracy, setHudAccuracy] = useState(100);
  const [lastJudgment, setLastJudgment] = useState<string | null>(null);
  const [midiStatus, setMidiStatus] = useState<'checking' | 'connected' | 'ready' | 'unsupported'>('checking');
  const [midiDeviceName, setMidiDeviceName] = useState<string | null>(null);

  const syncHud = useCallback((elapsed: number) => {
    setTimeRemaining(Math.max(0, DEMO_DURATION_SEC - elapsed));
    setHudScore(scoreRef.current.score);
    setHudStreak(scoreRef.current.streak);
    setHudAccuracy(calculateAccuracy(scoreRef.current));
    setLastJudgment(scoreRef.current.lastJudgment);
  }, []);

  const triggerLane = useCallback(
    (laneIndex: number) => {
      if (phaseRef.current !== 'playing') return;
      const elapsed = (performance.now() - startPerfRef.current) / 1000;
      activeLaneFlashRef.current[laneIndex] = 1;

      const { judgment } = evaluateLaneHit(cuesRef.current, scoreRef.current, laneIndex, elapsed);
      audioRef.current?.triggerHitFeedback(laneIndex, judgment);

      // Spawn hit-burst particles at strike line
      const canvas = canvasRef.current;
      if (canvas && judgment !== 'MISS') {
        const w = canvas.clientWidth || 640;
        const h = canvas.clientHeight || 340;
        const laneW = w / DEMO_LANES.length;
        const cx = laneW * laneIndex + laneW / 2;
        const cy = h * 0.82;
        const color = DEMO_LANES[laneIndex].color;
        for (let i = 0; i < 10; i += 1) {
          const angle = Math.PI + (Math.random() - 0.5) * Math.PI * 1.1;
          const speed = 70 + Math.random() * 140;
          particlesRef.current.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 40,
            life: 1,
            color,
          });
        }
      }

      syncHud(elapsed);
    },
    [syncHud],
  );

  const renderFrame = useCallback((elapsed: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width === 0 || height === 0) return;

    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Background obsidian deck highway
    ctx.fillStyle = '#070A10';
    ctx.fillRect(0, 0, width, height);

    const strikeY = height * 0.82;
    const laneCount = DEMO_LANES.length;
    const laneW = width / laneCount;

    // Subtle beat grid lines scrolling toward strike line
    const firstBeat = Math.floor(elapsed / BEAT_INTERVAL_SEC);
    for (let b = firstBeat - 1; b <= firstBeat + 6; b += 1) {
      if (b < 0) continue;
      const beatTime = b * BEAT_INTERVAL_SEC;
      const norm = 1 - (beatTime - elapsed) / NOTE_TRAVEL_SEC;
      if (norm < -0.05 || norm > 1.12) continue;
      const y = norm * strikeY;
      ctx.strokeStyle = b % 4 === 0 ? 'rgba(148,163,184,0.22)' : 'rgba(148,163,184,0.08)';
      ctx.lineWidth = b % 4 === 0 ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Lane rails & active press glow
    DEMO_LANES.forEach((lane, i) => {
      const x = i * laneW;
      const flash = activeLaneFlashRef.current[i];
      if (flash > 0.01) {
        const grad = ctx.createLinearGradient(0, strikeY - 120, 0, height);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, `${lane.color}${Math.round(flash * 60).toString(16).padStart(2, '0')}`);
        ctx.fillStyle = grad;
        ctx.fillRect(x, strikeY - 120, laneW, height - (strikeY - 120));
        activeLaneFlashRef.current[i] = Math.max(0, flash - 0.08);
      }

      if (i > 0) {
        ctx.strokeStyle = 'rgba(148,163,184,0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
    });

    // Strike target line & receptor pads
    ctx.fillStyle = 'rgba(34,211,238,0.16)';
    ctx.fillRect(0, strikeY - 2, width, 4);
    DEMO_LANES.forEach((lane, i) => {
      const cx = i * laneW + laneW / 2;
      const padW = Math.min(laneW - 14, 92);
      const flash = activeLaneFlashRef.current[i];
      ctx.fillStyle = flash > 0.15 ? lane.color : '#0E141D';
      ctx.strokeStyle = lane.color;
      ctx.lineWidth = flash > 0.15 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.roundRect(cx - padW / 2, strikeY - 12, padW, 24, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = flash > 0.15 ? '#05080D' : '#CBD5E1';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lane.keyLabel, cx, strikeY);
    });

    // Falling cues (hidden while idle for a clean uncluttered start frame)
    if (phaseRef.current !== 'idle') {
      for (const cue of cuesRef.current) {
        if (cue.state === 'hit') continue;
        const dt = cue.timeSec - elapsed;
        if (dt > NOTE_TRAVEL_SEC || dt < -0.35) continue;

        const norm = 1 - dt / NOTE_TRAVEL_SEC;
        const y = norm * strikeY;
        const lane = DEMO_LANES[cue.lane];
        const cx = cue.lane * laneW + laneW / 2;
        const noteW = Math.min(laneW - 18, 86);
        const noteH = 18;

        ctx.save();
        ctx.globalAlpha = cue.state === 'missed' ? 0.3 : 1;
        ctx.fillStyle = cue.state === 'missed' ? '#475569' : lane.color;
        ctx.shadowColor = cue.state === 'missed' ? 'transparent' : lane.color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.roundRect(cx - noteW / 2, y - noteH / 2, noteW, noteH, 5);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#07090D';
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(lane.label, cx, y + 0.5);
        ctx.restore();
      }
    }

    // Particles
    const alive: Particle[] = [];
    for (const pt of particlesRef.current) {
      pt.x += pt.vx * 0.016;
      pt.y += pt.vy * 0.016;
      pt.vy += 260 * 0.016;
      pt.life -= 0.045;
      if (pt.life > 0) {
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = pt.life;
        ctx.fillRect(pt.x - 2.5, pt.y - 2.5, 5, 5);
        alive.push(pt);
      }
    }
    ctx.globalAlpha = 1;
    particlesRef.current = alive;

    // Floating judgment callout
    const judgmentAge = elapsed - scoreRef.current.lastJudgmentAtSec;
    if (scoreRef.current.lastJudgment && judgmentAge >= 0 && judgmentAge < 0.65) {
      const j = scoreRef.current.lastJudgment;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - judgmentAge / 0.65);
      ctx.font = '700 22px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = j === 'PERFECT' ? '#22D3EE' : j === 'GOOD' ? '#10B981' : '#F43F5E';
      ctx.fillText(j, width / 2, height * 0.38 - judgmentAge * 26);
      ctx.restore();
    }

    ctx.restore();
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startDemo = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    if (!audioRef.current) {
      audioRef.current = new DemoAudioSynth();
    }
    audioRef.current.unlock();
    audioRef.current.setMuted(muted);
    audioRef.current.reset();

    cuesRef.current = buildDemoChart();
    scoreRef.current = createInitialScore();
    particlesRef.current = [];
    activeLaneFlashRef.current = [0, 0, 0, 0, 0];
    startPerfRef.current = performance.now();
    phaseRef.current = 'playing';
    setPhase('playing');
    syncHud(0);

    stopLoop();
    const tick = () => {
      if (phaseRef.current !== 'playing') return;
      const elapsed = (performance.now() - startPerfRef.current) / 1000;
      audioRef.current?.tick(elapsed);
      const missed = sweepMissedCues(cuesRef.current, scoreRef.current, elapsed);
      renderFrame(elapsed);

      if (missed > 0 || Math.floor(elapsed * 12) !== Math.floor((elapsed - 0.016) * 12)) {
        syncHud(elapsed);
      }

      if (elapsed >= DEMO_DURATION_SEC) {
        phaseRef.current = 'finished';
        setPhase('finished');
        syncHud(DEMO_DURATION_SEC);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [muted, renderFrame, stopLoop, syncHud]);

  const stopDemo = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    stopLoop();
    audioRef.current?.reset();
    phaseRef.current = 'idle';
    cuesRef.current = buildDemoChart();
    scoreRef.current = createInitialScore();
    particlesRef.current = [];
    activeLaneFlashRef.current = [0, 0, 0, 0, 0];
    setPhase('idle');
    setTimeRemaining(DEMO_DURATION_SEC);
    setHudScore(0);
    setHudStreak(0);
    setHudAccuracy(100);
    setLastJudgment(null);
    renderFrame(0);
  }, [renderFrame, stopLoop]);

  // Draw initial idle canvas preview
  useEffect(() => {
    renderFrame(0);
    const onResize = () => {
      if (phaseRef.current !== 'playing') renderFrame(0);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      stopLoop();
      audioRef.current?.dispose();
    };
  }, [renderFrame, stopLoop]);

  // Sync mute state
  useEffect(() => {
    audioRef.current?.setMuted(muted);
  }, [muted]);

  // Keyboard bindings (A / S / D / F / Space)
  useEffect(() => {
    const codeToLane = new Map(DEMO_LANES.map((l) => [l.keyCode, l.index]));
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      const lane = codeToLane.get(e.code);
      if (lane === undefined) return;
      if (phaseRef.current === 'playing') {
        e.preventDefault();
        triggerLane(lane);
      } else if (
        phaseRef.current === 'idle' &&
        e.code !== 'Space' &&
        !(target && ['BUTTON', 'A'].includes(target.tagName)) &&
        sectionRef.current
      ) {
        const rect = sectionRef.current.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.85 && rect.bottom > window.innerHeight * 0.15) {
          e.preventDefault();
          startDemo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [startDemo, triggerLane]);

  // Optional Web MIDI input detection (gracefully degrades outside Chromium or without device)
  useEffect(() => {
    const nav = navigator as Navigator & {
      requestMIDIAccess?: (opts?: { sysex?: boolean }) => Promise<MIDIAccess>;
    };

    if (typeof nav.requestMIDIAccess !== 'function') {
      setMidiStatus('unsupported');
      return;
    }

    let cancelled = false;
    let settled = false;
    let midiAccess: MIDIAccess | null = null;

    const timeoutId = window.setTimeout(() => {
      if (!cancelled && !settled) {
        setMidiStatus('unsupported');
      }
    }, 1800);

    const bindInputs = (access: MIDIAccess) => {
      const inputs = Array.from(access.inputs.values());
      if (inputs.length > 0) {
        setMidiStatus('connected');
        setMidiDeviceName(inputs[0].name || 'USB MIDI Controller');
      } else {
        setMidiStatus('ready');
        setMidiDeviceName(null);
      }
      inputs.forEach((input) => {
        input.onmidimessage = (ev: MIDIMessageEvent) => {
          const data = ev.data;
          if (!data || data.length < 3) return;
          const lane = mapMidiNoteToLane(data[0], data[1], data[2]);
          if (lane !== null) {
            triggerLane(lane);
          }
        };
      });
    };

    nav
      .requestMIDIAccess({ sysex: false })
      .then((access) => {
        if (cancelled) return;
        settled = true;
        window.clearTimeout(timeoutId);
        midiAccess = access;
        bindInputs(access);
        access.onstatechange = () => bindInputs(access);
      })
      .catch(() => {
        if (!cancelled) {
          settled = true;
          window.clearTimeout(timeoutId);
          setMidiStatus('unsupported');
        }
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      if (midiAccess) {
        midiAccess.onstatechange = null;
        midiAccess.inputs.forEach((input) => {
          input.onmidimessage = null;
        });
      }
    };
  }, [triggerLane]);

  const midiLabel =
    midiStatus === 'connected'
      ? `MIDI: ${midiDeviceName ?? 'Connected'}`
      : midiStatus === 'ready'
        ? 'Web MIDI Ready (No deck plugged in)'
        : midiStatus === 'unsupported'
          ? 'Keyboard Fallback Active'
          : 'Detecting Web MIDI…';

  return (
    <section ref={sectionRef} id="demo" className="scroll-mt-20 border-b border-slate-800/60 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-emerald-400">
              Live Browser Demo · No Download Required
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
              Play 30 seconds of the Cue Highway right here.
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
              Real-time synthesized {DEMO_BPM} BPM beat loop. Plug in a USB MIDI controller in
              Chromium or use keys <span className="font-mono text-cyan-deck">A / S / D / F / Space</span>{' '}
              (or tap pads on mobile).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              id="demo-midi-status"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] ${
                midiStatus === 'connected'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-slate-700 bg-slate-900/90 text-slate-300'
              }`}
            >
              {midiStatus === 'connected' ? (
                <Usb className="h-3.5 w-3.5" />
              ) : (
                <Keyboard className="h-3.5 w-3.5 text-cyan-deck" />
              )}
              {midiLabel}
            </span>
          </div>
        </div>

        <div className="studio-panel-elevated mt-8 overflow-hidden rounded-2xl">
          {/* HUD Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-[#0A0E14] px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center gap-5 sm:gap-7">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Timer
                </div>
                <div id="demo-timer" className="font-mono text-lg font-bold tabular-nums text-cyan-deck">
                  {timeRemaining.toFixed(1)}s
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Score
                </div>
                <div id="demo-score" className="font-mono text-lg font-bold tabular-nums text-slate-50">
                  {hudScore}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Streak
                </div>
                <div id="demo-streak" className="font-mono text-lg font-bold tabular-nums text-amber-deck">
                  {hudStreak}x
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Accuracy
                </div>
                <div id="demo-accuracy" className="font-mono text-lg font-bold tabular-nums text-emerald-400">
                  {hudAccuracy}%
                </div>
              </div>
              {lastJudgment && phase === 'playing' && (
                <span
                  id="demo-judgment"
                  className={`hidden font-mono text-xs font-bold tracking-wider sm:inline ${
                    lastJudgment === 'PERFECT'
                      ? 'text-cyan-deck'
                      : lastJudgment === 'GOOD'
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                  }`}
                >
                  {lastJudgment}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                id="demo-mute-btn"
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="hardware-btn-secondary inline-flex h-9 w-9 items-center justify-center rounded-lg"
                aria-label={muted ? 'Unmute demo audio' : 'Mute demo audio'}
              >
                {muted ? (
                  <VolumeX className="h-4 w-4 text-slate-400" />
                ) : (
                  <Volume2 className="h-4 w-4 text-cyan-deck" />
                )}
              </button>

              {phase === 'playing' && (
                <button
                  id="demo-stop-btn"
                  type="button"
                  onClick={stopDemo}
                  className="hardware-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium text-slate-200 sm:text-sm"
                >
                  Stop
                </button>
              )}

              <button
                id="demo-start-btn"
                type="button"
                onClick={startDemo}
                className="hardware-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold sm:text-sm"
              >
                {phase === 'playing' ? (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restart
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    {phase === 'finished' ? 'Play Again' : 'Start 30s Demo'}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Canvas Highway */}
          <div className="relative h-[300px] w-full sm:h-[340px]">
            <canvas
              ref={canvasRef}
              onClick={() => {
                if (phaseRef.current === 'idle') startDemo();
              }}
              className={`block h-full w-full ${phase === 'idle' ? 'cursor-pointer' : ''}`}
              aria-label="CueDeck 30-second playable Cue Highway canvas"
            />

            {phase === 'idle' && (
              <div className="pointer-events-none absolute inset-x-4 top-[30%] flex flex-col items-center gap-3">
                <button
                  id="demo-overlay-start-btn"
                  type="button"
                  onClick={startDemo}
                  className="hardware-btn-primary pointer-events-auto inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold shadow-2xl"
                >
                  <Play className="h-4 w-4" />
                  Tap to Start 30s Demo
                </button>
                <span className="max-w-md rounded-lg border border-slate-700/70 bg-[#0A0E14]/90 px-3.5 py-1.5 text-center font-mono text-[10px] leading-relaxed tracking-wider text-slate-300 backdrop-blur-sm sm:text-xs">
                  124 BPM · USE{' '}
                  <span className="text-cyan-deck">A / S / D / F / SPACE</span> OR TAP PADS BELOW
                </span>
              </div>
            )}

            {phase === 'finished' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#07090D]/88 p-6 text-center backdrop-blur-sm">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-deck">
                  30s Session Complete
                </p>
                <h3 className="mt-2 font-display text-3xl font-bold text-slate-50">
                  {hudScore.toLocaleString()} pts · {hudAccuracy}% Accuracy
                </h3>
                <p className="mt-2 max-w-md text-sm text-slate-300">
                  Best streak: {scoreRef.current.bestStreak}x ({scoreRef.current.perfect} perfect,{' '}
                  {scoreRef.current.good} good, {scoreRef.current.miss} miss). The full desktop app
                  unlocks 100 tracks, 17 lessons, 4-stem mixing, and live USB hardware LEDs.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={startDemo}
                    className="hardware-btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Run It Back
                  </button>
                  <button
                    type="button"
                    onClick={onJumpToPricing}
                    className="hardware-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm"
                  >
                    Get Founding Access — $49
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Interactive lane trigger pads (keyboard legend + mobile touch pads) */}
          <div className="grid grid-cols-5 gap-2 border-t border-slate-800 bg-[#0A0E14] p-3 sm:gap-3 sm:p-4">
            {DEMO_LANES.map((lane) => (
              <button
                key={lane.index}
                id={`demo-pad-${lane.index}`}
                type="button"
                onPointerDown={() => {
                  if (phaseRef.current === 'idle') {
                    startDemo();
                  } else {
                    triggerLane(lane.index);
                  }
                }}
                className="flex flex-col items-center justify-center rounded-xl border border-slate-700/80 bg-[#101620] px-1 py-2.5 transition active:scale-[0.97] hover:border-slate-500 sm:py-3"
              >
                <span
                  className="font-mono text-xs font-bold sm:text-sm"
                  style={{ color: lane.color }}
                >
                  {lane.keyLabel}
                </span>
                <span className="mt-0.5 text-[9px] font-medium uppercase tracking-wider text-slate-300 sm:text-[10px]">
                  {lane.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
