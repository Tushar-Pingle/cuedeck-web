import { BEAT_INTERVAL_SEC, type HitJudgment } from './demoEngine';

/**
 * Procedural 124 BPM Web Audio beat synthesizer for the 30-second live demo.
 * Zero external MP3 dependencies.
 */
export class DemoAudioSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private lastScheduledStep = -1;

  public unlock(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.34;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.34, this.ctx.currentTime, 0.02);
    }
  }

  public reset(): void {
    this.lastScheduledStep = -1;
  }

  public tick(elapsedSec: number): void {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const stepDuration = BEAT_INTERVAL_SEC / 2; // 8th-note groove steps
    const stepIndex = Math.floor(elapsedSec / stepDuration);
    if (stepIndex <= this.lastScheduledStep || stepIndex < 0) return;

    this.lastScheduledStep = stepIndex;
    const now = this.ctx.currentTime;
    const posInBar = stepIndex % 8;

    // Punchy four-on-the-floor kick
    if (posInBar % 2 === 0) {
      this.playKick(now);
    }
    // Off-beat open hi-hat
    if (posInBar % 2 === 1) {
      this.playHat(now, 0.08);
    } else {
      this.playHat(now, 0.025);
    }
    // Crisp clap/snare on 2 and 4
    if (posInBar === 2 || posInBar === 6) {
      this.playSnare(now);
    }
    // Subtle minor bass pulse
    const bassFreqs = [55, 55, 65.41, 49]; // A1, A1, C2, G1
    if (posInBar === 0 || posInBar === 3 || posInBar === 6) {
      const bar = Math.floor(stepIndex / 8) % bassFreqs.length;
      this.playBass(now, bassFreqs[bar]);
    }
    // Bright chord stab on bar downbeats after intro
    if (posInBar === 0 && stepIndex >= 8 && stepIndex % 16 === 0) {
      this.playStab(now);
    }
  }

  public triggerHitFeedback(lane: number, judgment: HitJudgment): void {
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const notes = [440, 523.25, 659.25, 783.99, 880];

    osc.type = judgment === 'MISS' ? 'sawtooth' : 'triangle';
    const baseFreq = judgment === 'MISS' ? 140 : notes[lane % notes.length];
    osc.frequency.setValueAtTime(baseFreq, now);
    if (judgment === 'PERFECT') {
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, now + 0.06);
    }

    gain.gain.setValueAtTime(judgment === 'MISS' ? 0.09 : 0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (judgment === 'MISS' ? 0.12 : 0.14));

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  private playKick(time: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);
    gain.gain.setValueAtTime(0.9, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.22);
  }

  private playSnare(time: number): void {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.09);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.32, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
  }

  private playHat(time: number, peak: number): void {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.045);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7200;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(peak, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.masterGain);
    src.start(time);
  }

  private playBass(time: number, freq: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(340, time);
    lp.frequency.exponentialRampToValueAtTime(110, time + 0.18);
    gain.gain.setValueAtTime(0.35, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
    osc.connect(lp);
    lp.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.22);
  }

  private playStab(time: number): void {
    if (!this.ctx || !this.masterGain) return;
    const freqs = [220, 261.63, 329.63]; // Am chord
    freqs.forEach((f) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.09, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + 0.36);
    });
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }
}
