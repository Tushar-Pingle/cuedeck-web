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
  size: number;
  color: string;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  life: number;
  color: string;
}

interface CueHighwayDemoProps {
  onJumpToPricing: () => void;
}

/** Projects a normalized highway coordinate (lane 0..5, t 0=horizon..1=strike) to 2D canvas perspective */
function projectHighwayPoint(
  lanePos: number,
  tNorm: number,
  width: number,
  height: number,
): { x: number; y: number; scale: number } {
  const topY = height * 0.08;
  const strikeY = height * 0.83;
  // Perspective acceleration curve so notes accelerate cleanly as they approach the deck
  const depth = Math.pow(Math.max(0, tNorm), 1.42);
  const y = topY + depth * (strikeY - topY);
  const topHalfW = Math.min(width * 0.24, 210);
  const botHalfW = Math.min(width * 0.46, 460);
  const halfW = topHalfW + depth * (botHalfW - topHalfW);
  const centerX = width / 2;
  const u = lanePos / DEMO_LANES.length; // 0..1
  const x = centerX - halfW + u * halfW * 2;
  const scale = 0.45 + depth * 0.55;
  return { x, y, scale };
}

export const CueHighwayDemo: React.FC<CueHighwayDemoProps> = ({ onJumpToPricing }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<DemoAudioSynth | null>(null);
  const rafRef = useRef<number | null>(null);
  const idleRafRef = useRef<number | null>(null);
  const startPerfRef = useRef<number>(0);
  const cuesRef = useRef<DemoCue[]>(buildDemoChart());
  const scoreRef = useRef<DemoScoreState>(createInitialScore());
  const activeLaneFlashRef = useRef<number[]>([0, 0, 0, 0, 0]);
  const particlesRef = useRef<Particle[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const phaseRef = useRef<DemoPhase>('idle');

  const [phase, setPhase] = useState<DemoPhase>('idle');
  const [muted, setMuted] = useState(false);
  const [activePadIdx, setActivePadIdx] = useState<number | null>(null);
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
      setActivePadIdx(laneIndex);
      window.setTimeout(() => {
        setActivePadIdx((curr) => (curr === laneIndex ? null : curr));
      }, 110);

      const { judgment } = evaluateLaneHit(cuesRef.current, scoreRef.current, laneIndex, elapsed);
      audioRef.current?.triggerHitFeedback(laneIndex, judgment);

      const canvas = canvasRef.current;
      if (canvas && judgment !== 'MISS') {
        const w = canvas.clientWidth || 720;
        const h = canvas.clientHeight || 380;
        const pt = projectHighwayPoint(laneIndex + 0.5, 1, w, h);
        const color = DEMO_LANES[laneIndex].color;

        shockwavesRef.current.push({
          x: pt.x,
          y: pt.y,
          radius: 12,
          life: 1,
          color,
        });

        const count = judgment === 'PERFECT' ? 14 : 8;
        for (let i = 0; i < count; i += 1) {
          const angle = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
          const speed = 90 + Math.random() * 170;
          particlesRef.current.push({
            x: pt.x,
            y: pt.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 30,
            life: 1,
            size: 2.5 + Math.random() * 2.5,
            color,
          });
        }
      }

      syncHud(elapsed);
    },
    [syncHud],
  );

  const renderFrame = useCallback((elapsed: number, isIdlePreview = false) => {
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

    // Deep obsidian stage background with subtle beat-pulsed horizon glow
    ctx.fillStyle = '#06080C';
    ctx.fillRect(0, 0, width, height);

    const beatPhase = (elapsed % BEAT_INTERVAL_SEC) / BEAT_INTERVAL_SEC;
    const kickPulse = Math.pow(1 - beatPhase, 3);

    const horizonGlow = ctx.createRadialGradient(
      width / 2,
      height * 0.14,
      8,
      width / 2,
      height * 0.42,
      width * 0.56,
    );
    horizonGlow.addColorStop(0, `rgba(34, 211, 238, ${(0.09 + kickPulse * 0.07).toFixed(3)})`);
    horizonGlow.addColorStop(0.55, `rgba(245, 158, 11, ${(0.03 + kickPulse * 0.03).toFixed(3)})`);
    horizonGlow.addColorStop(1, 'rgba(6, 8, 12, 0)');
    ctx.fillStyle = horizonGlow;
    ctx.fillRect(0, 0, width, height);

    // Draw perspective deck surface trapezoid
    const tl = projectHighwayPoint(0, 0, width, height);
    const tr = projectHighwayPoint(DEMO_LANES.length, 0, width, height);
    const bl = projectHighwayPoint(0, 1.15, width, height);
    const br = projectHighwayPoint(DEMO_LANES.length, 1.15, width, height);

    const deckGrad = ctx.createLinearGradient(0, tl.y, 0, height);
    deckGrad.addColorStop(0, 'rgba(13, 18, 28, 0.2)');
    deckGrad.addColorStop(0.3, 'rgba(14, 19, 29, 0.78)');
    deckGrad.addColorStop(1, 'rgba(10, 13, 20, 0.96)');
    ctx.fillStyle = deckGrad;
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    ctx.fill();

    // Subtle live waveform EQ bars across horizon vanishing edge
    const waveBars = 36;
    const waveSpan = tr.x - tl.x;
    for (let i = 0; i < waveBars; i += 1) {
      const u = i / (waveBars - 1);
      const env = Math.sin(u * Math.PI);
      const barH = 3 + env * (12 + kickPulse * 14) * Math.abs(Math.sin(elapsed * 4.5 + i * 0.55));
      const bx = tl.x + u * waveSpan;
      ctx.fillStyle = i < waveBars / 2 ? 'rgba(34,211,238,0.4)' : 'rgba(245,158,11,0.38)';
      ctx.fillRect(bx - 1.5, tl.y - barH - 4, 3, barH);
    }

    // Active lane illuminated floor beams
    DEMO_LANES.forEach((lane, i) => {
      const flash = activeLaneFlashRef.current[i];
      if (flash > 0.01) {
        const p0 = projectHighwayPoint(i, 0.15, width, height);
        const p1 = projectHighwayPoint(i + 1, 0.15, width, height);
        const p2 = projectHighwayPoint(i + 1, 1.12, width, height);
        const p3 = projectHighwayPoint(i, 1.12, width, height);
        const beamGrad = ctx.createLinearGradient(0, p0.y, 0, p2.y);
        beamGrad.addColorStop(0, 'rgba(0,0,0,0)');
        beamGrad.addColorStop(1, `${lane.color}${Math.round(flash * 75).toString(16).padStart(2, '0')}`);
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineTo(p3.x, p3.y);
        ctx.closePath();
        ctx.fill();
        activeLaneFlashRef.current[i] = Math.max(0, flash - 0.075);
      }
    });

    // Perspective beat-grid horizontal bars scrolling toward strike line
    const firstBeat = Math.floor(elapsed / BEAT_INTERVAL_SEC);
    for (let b = firstBeat - 1; b <= firstBeat + 6; b += 1) {
      if (b < 0) continue;
      const beatTime = b * BEAT_INTERVAL_SEC;
      const norm = 1 - (beatTime - elapsed) / NOTE_TRAVEL_SEC;
      if (norm < 0.02 || norm > 1.08) continue;
      const left = projectHighwayPoint(0, norm, width, height);
      const right = projectHighwayPoint(DEMO_LANES.length, norm, width, height);
      const isDownbeat = b % 4 === 0;
      ctx.strokeStyle = isDownbeat
        ? `rgba(255,255,255,${(0.08 + norm * 0.22).toFixed(2)})`
        : `rgba(148,163,184,${(0.03 + norm * 0.09).toFixed(2)})`;
      ctx.lineWidth = isDownbeat ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(left.x, left.y);
      ctx.lineTo(right.x, right.y);
      ctx.stroke();
    }

    // Perspective lane rail lines
    for (let i = 0; i <= DEMO_LANES.length; i += 1) {
      const top = projectHighwayPoint(i, 0, width, height);
      const bot = projectHighwayPoint(i, 1.15, width, height);
      const isOuter = i === 0 || i === DEMO_LANES.length;
      ctx.strokeStyle = isOuter ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.07)';
      ctx.lineWidth = isOuter ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(top.x, top.y);
      ctx.lineTo(bot.x, bot.y);
      ctx.stroke();
    }

    // Strike target line glow
    const sl = projectHighwayPoint(0, 1, width, height);
    const sr = projectHighwayPoint(DEMO_LANES.length, 1, width, height);
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 247, 250, 0.45)';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#22D3EE';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(sl.x, sl.y);
    ctx.lineTo(sr.x, sr.y);
    ctx.stroke();
    ctx.restore();

    // Strike Receptor Pads along perspective strike line
    DEMO_LANES.forEach((lane, i) => {
      const pL = projectHighwayPoint(i + 0.1, 1, width, height);
      const pR = projectHighwayPoint(i + 0.9, 1, width, height);
      const cx = (pL.x + pR.x) / 2;
      const padW = pR.x - pL.x;
      const padH = 26;
      const flash = activeLaneFlashRef.current[i];

      ctx.save();
      ctx.fillStyle = flash > 0.15 ? lane.color : 'rgba(13, 17, 24, 0.92)';
      ctx.strokeStyle = lane.color;
      ctx.lineWidth = flash > 0.15 ? 2.5 : 1.5;
      if (flash > 0.15) {
        ctx.shadowColor = lane.color;
        ctx.shadowBlur = 18;
      }
      ctx.beginPath();
      ctx.roundRect(cx - padW / 2, pL.y - padH / 2, padW, padH, 7);
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = flash > 0.15 ? '#050608' : '#E2E8F0';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lane.keyLabel, cx, pL.y + 0.5);
      ctx.restore();
    });

    // Falling cues (Live mode OR subtle ghost attract preview while idle!)
    const cuesToRender = isIdlePreview
      ? cuesRef.current.slice(0, 14)
      : cuesRef.current;
    const loopElapsed = isIdlePreview ? (elapsed % 8) + 1.2 : elapsed;

    for (const cue of cuesToRender) {
      if (!isIdlePreview && cue.state === 'hit') continue;
      const dt = cue.timeSec - loopElapsed;
      if (dt > NOTE_TRAVEL_SEC || dt < -0.28) continue;

      const norm = 1 - dt / NOTE_TRAVEL_SEC;
      if (norm < 0.01) continue;

      const lane = DEMO_LANES[cue.lane];
      const pL = projectHighwayPoint(cue.lane + 0.12, norm, width, height);
      const pR = projectHighwayPoint(cue.lane + 0.88, norm, width, height);
      const cx = (pL.x + pR.x) / 2;
      const noteW = Math.max(14, pR.x - pL.x);
      const noteH = Math.max(8, 20 * pL.scale);

      ctx.save();
      const alphaFadeIn = Math.min(1, norm * 3.5);
      const baseAlpha = isIdlePreview ? 0.32 * alphaFadeIn : cue.state === 'missed' ? 0.28 : alphaFadeIn;
      ctx.globalAlpha = baseAlpha;

      const noteColor = !isIdlePreview && cue.state === 'missed' ? '#475569' : lane.color;
      ctx.fillStyle = noteColor;
      if (!isIdlePreview && cue.state !== 'missed') {
        ctx.shadowColor = lane.color;
        ctx.shadowBlur = 16;
      }
      ctx.beginPath();
      ctx.roundRect(cx - noteW / 2, pL.y - noteH / 2, noteW, noteH, 5);
      ctx.fill();

      // Top glossy specular ridge
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.roundRect(cx - noteW / 2 + 3, pL.y - noteH / 2 + 2, noteW - 6, Math.max(2, noteH * 0.22), 2);
      ctx.fill();

      if (noteW > 46 && !isIdlePreview) {
        ctx.fillStyle = '#050608';
        ctx.font = `700 ${Math.round(9 * pL.scale + 1)}px "IBM Plex Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(lane.label, cx, pL.y + 1);
      }
      ctx.restore();
    }

    // Expanding radial shockwaves on hit
    const liveWaves: Shockwave[] = [];
    for (const sw of shockwavesRef.current) {
      sw.radius += 3.2;
      sw.life -= 0.06;
      if (sw.life > 0) {
        ctx.save();
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = sw.life * 0.85;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(sw.x, sw.y, sw.radius * 1.4, sw.radius * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        liveWaves.push(sw);
      }
    }
    shockwavesRef.current = liveWaves;

    // Sparks
    const alive: Particle[] = [];
    for (const pt of particlesRef.current) {
      pt.x += pt.vx * 0.016;
      pt.y += pt.vy * 0.016;
      pt.vy += 310 * 0.016;
      pt.life -= 0.042;
      if (pt.life > 0) {
        ctx.save();
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = pt.life;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        alive.push(pt);
      }
    }
    particlesRef.current = alive;

    // Floating timing judgment callout
    if (!isIdlePreview) {
      const judgmentAge = elapsed - scoreRef.current.lastJudgmentAtSec;
      if (scoreRef.current.lastJudgment && judgmentAge >= 0 && judgmentAge < 0.65) {
        const j = scoreRef.current.lastJudgment;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - judgmentAge / 0.65);
        ctx.font = '800 24px Archivo, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = j === 'PERFECT' ? '#22D3EE' : j === 'GOOD' ? '#10B981' : '#F43F5E';
        ctx.fillText(j, width / 2, height * 0.42 - judgmentAge * 28);
        ctx.restore();
      }
    }

    ctx.restore();
  }, []);

  const stopLoops = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (idleRafRef.current !== null) {
      cancelAnimationFrame(idleRafRef.current);
      idleRafRef.current = null;
    }
  }, []);

  const startIdlePreview = useCallback(() => {
    stopLoops();
    renderFrame(1.4, true);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    const idleOrigin = performance.now();
    let lastDraw = 0;
    const tickIdle = (now: number) => {
      if (phaseRef.current !== 'idle') return;
      const el = sectionRef.current;
      const visible =
        !el ||
        (el.getBoundingClientRect().bottom > -80 &&
          el.getBoundingClientRect().top < window.innerHeight + 80);
      if (visible && now - lastDraw >= 32) {
        lastDraw = now;
        const t = (now - idleOrigin) / 1000;
        renderFrame(t, true);
      }
      idleRafRef.current = requestAnimationFrame(tickIdle);
    };
    idleRafRef.current = requestAnimationFrame(tickIdle);
  }, [renderFrame, stopLoops]);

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
    shockwavesRef.current = [];
    activeLaneFlashRef.current = [0, 0, 0, 0, 0];
    startPerfRef.current = performance.now();
    phaseRef.current = 'playing';
    setPhase('playing');
    syncHud(0);

    stopLoops();
    const tick = () => {
      if (phaseRef.current !== 'playing') return;
      const elapsed = (performance.now() - startPerfRef.current) / 1000;
      audioRef.current?.tick(elapsed);
      const missed = sweepMissedCues(cuesRef.current, scoreRef.current, elapsed);
      renderFrame(elapsed, false);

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
  }, [muted, renderFrame, stopLoops, syncHud]);

  const stopDemo = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    stopLoops();
    audioRef.current?.reset();
    phaseRef.current = 'idle';
    cuesRef.current = buildDemoChart();
    scoreRef.current = createInitialScore();
    particlesRef.current = [];
    shockwavesRef.current = [];
    activeLaneFlashRef.current = [0, 0, 0, 0, 0];
    setPhase('idle');
    setTimeRemaining(DEMO_DURATION_SEC);
    setHudScore(0);
    setHudStreak(0);
    setHudAccuracy(100);
    setLastJudgment(null);
    startIdlePreview();
  }, [startIdlePreview, stopLoops]);

  useEffect(() => {
    startIdlePreview();
    const onResize = () => {
      if (phaseRef.current === 'idle') renderFrame(1.4, true);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      stopLoops();
      audioRef.current?.dispose();
    };
  }, [renderFrame, startIdlePreview, stopLoops]);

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

  // Web MIDI detection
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
      ? `MIDI Connected: ${midiDeviceName ?? 'USB Deck'}`
      : midiStatus === 'ready'
        ? 'Web MIDI Ready · Keyboard Active'
        : midiStatus === 'unsupported'
          ? 'Keyboard & Touch Ready'
          : 'Detecting Web MIDI…';

  return (
    <section
      ref={sectionRef}
      id="demo"
      className="scroll-mt-20 border-b border-white/[0.06] bg-[#050608] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-tight text-emerald-400">
              Live playable preview · No download required
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold leading-[1.06] tracking-[-0.035em] text-[#F5F7FA] sm:text-4xl lg:text-5xl">
              Try 30 seconds of the Cue Highway right now.
            </h2>
            <p className="mt-3 max-w-2xl text-base text-zinc-400">
              Synthesized {DEMO_BPM} BPM house loop running locally in your browser. Plug in a USB
              MIDI controller in Chromium, press{' '}
              <span className="font-mono text-zinc-200">A / S / D / F / Space</span>, or tap the
              pads below.
            </p>
          </div>

          <span
            id="demo-midi-status"
            className={`inline-flex w-fit shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 font-mono text-xs ${
              midiStatus === 'connected'
                ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300'
                : 'border-white/10 bg-[#0D1016] text-zinc-300'
            }`}
          >
            {midiStatus === 'connected' ? (
              <Usb className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Keyboard className="h-3.5 w-3.5 shrink-0 text-cyan-deck" />
            )}
            {midiLabel}
          </span>
        </div>

        {/* Studio Hardware Console Enclosure */}
        <div className="studio-surface-elevated mt-9 overflow-hidden rounded-3xl">
          {/* Top Console Telemetry Rail */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] bg-[#0B0E14] px-5 py-3.5 sm:px-6">
            <div className="flex flex-wrap items-center gap-6 sm:gap-8">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Time
                </div>
                <div id="demo-timer" className="font-mono text-lg font-semibold tabular-nums text-cyan-deck">
                  {timeRemaining.toFixed(1)}s
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Score
                </div>
                <div id="demo-score" className="font-mono text-lg font-semibold tabular-nums text-[#F5F7FA]">
                  {hudScore}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Streak
                </div>
                <div id="demo-streak" className="font-mono text-lg font-semibold tabular-nums text-amber-deck">
                  {hudStreak}x
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Accuracy
                </div>
                <div id="demo-accuracy" className="font-mono text-lg font-semibold tabular-nums text-emerald-400">
                  {hudAccuracy}%
                </div>
              </div>
              {lastJudgment && phase === 'playing' && (
                <span
                  id="demo-judgment"
                  className={`hidden font-mono text-xs font-semibold tracking-wider sm:inline ${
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
                className="cta-secondary inline-flex h-9 w-9 items-center justify-center rounded-full"
                aria-label={muted ? 'Unmute demo audio' : 'Mute demo audio'}
              >
                {muted ? (
                  <VolumeX className="h-4 w-4 text-zinc-400" />
                ) : (
                  <Volume2 className="h-4 w-4 text-cyan-deck" />
                )}
              </button>

              {phase === 'playing' && (
                <>
                  <button
                    id="demo-stop-btn"
                    type="button"
                    onClick={stopDemo}
                    className="cta-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium"
                  >
                    Stop
                  </button>
                  <button
                    id="demo-start-btn"
                    type="button"
                    onClick={startDemo}
                    className="cta-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restart
                  </button>
                </>
              )}

              {phase === 'finished' && (
                <button
                  id="demo-start-btn"
                  type="button"
                  onClick={startDemo}
                  className="cta-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Play Again
                </button>
              )}
            </div>
          </div>

          {/* 3D Perspective Highway Canvas */}
          <div className="relative h-[330px] w-full sm:h-[380px]">
            <canvas
              ref={canvasRef}
              onClick={() => {
                if (phaseRef.current === 'idle') startDemo();
              }}
              className={`block h-full w-full ${phase === 'idle' ? 'cursor-pointer' : ''}`}
              aria-label="CueDeck 30-second playable Cue Highway canvas"
            />

            {/* Single Clean Launch Overlay while Idle (zero duplicate CTAs) */}
            {phase === 'idle' && (
              <div className="pointer-events-none absolute inset-x-4 top-[34%] flex flex-col items-center gap-3">
                <button
                  id="demo-start-btn"
                  type="button"
                  onClick={startDemo}
                  className="cta-primary pointer-events-auto inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm shadow-2xl sm:text-[15px]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Launch 30s Demo · {DEMO_BPM} BPM
                </button>
                <span className="rounded-full border border-white/10 bg-black/75 px-4 py-1.5 text-center font-mono text-[11px] tracking-wider text-zinc-300 backdrop-blur-md">
                  KEYS <span className="text-white">A · S · D · F · SPACE</span> OR TAP PADS BELOW
                </span>
              </div>
            )}

            {phase === 'finished' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050608]/90 p-6 text-center backdrop-blur-md">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-deck">
                  30s Session Complete
                </p>
                <h3 className="mt-2 font-display text-3xl font-bold text-[#F5F7FA] sm:text-4xl">
                  {hudScore.toLocaleString()} pts · {hudAccuracy}% Accuracy
                </h3>
                <p className="mt-2 max-w-md text-sm text-zinc-400">
                  Best streak: {scoreRef.current.bestStreak}x ({scoreRef.current.perfect} perfect,{' '}
                  {scoreRef.current.good} good, {scoreRef.current.miss} miss). The full desktop app
                  unlocks 100 tracks, 17 lessons, 4-stem mixing, and live USB hardware LEDs.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={startDemo}
                    className="cta-secondary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Run It Back
                  </button>
                  <button
                    type="button"
                    onClick={onJumpToPricing}
                    className="cta-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm"
                  >
                    Get Founding 100 · $49
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Physical Rubberized Performance Pads */}
          <div className="grid grid-cols-5 gap-2 border-t border-white/[0.08] bg-[#0B0E14] p-3 sm:gap-3 sm:p-4">
            {DEMO_LANES.map((lane) => {
              const isPressed = activePadIdx === lane.index;
              return (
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
                  style={
                    isPressed
                      ? {
                          borderColor: lane.color,
                          boxShadow: `0 0 24px -4px ${lane.color}99, inset 0 0 18px ${lane.color}33`,
                        }
                      : undefined
                  }
                  className="hardware-pad relative flex flex-col items-center justify-center overflow-hidden rounded-xl px-1 py-3 sm:py-3.5"
                >
                  {/* Top backlit LED edge strip */}
                  <span
                    className="absolute inset-x-3 top-0 h-[2.5px] rounded-b-full"
                    style={{ backgroundColor: lane.color, opacity: isPressed ? 1 : 0.72 }}
                  />
                  <span
                    className="font-mono text-xs font-semibold sm:text-sm"
                    style={{ color: lane.color }}
                  >
                    {lane.keyLabel}
                  </span>
                  <span className="mt-0.5 text-[9px] font-medium uppercase tracking-wider text-zinc-400 sm:text-[10px]">
                    {lane.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
