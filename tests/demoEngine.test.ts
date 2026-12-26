import { describe, expect, it } from 'vitest';
import {
  buildDemoChart,
  calculateAccuracy,
  createInitialScore,
  DEMO_DURATION_SEC,
  evaluateLaneHit,
  mapMidiNoteToLane,
  sweepMissedCues,
} from '../src/demo/demoEngine';

describe('Cue Highway 30s Demo Engine', () => {
  it('generates a sorted 30-second cue chart within bounds', () => {
    const chart = buildDemoChart();
    expect(chart.length).toBeGreaterThanOrEqual(20);
    for (let i = 0; i < chart.length; i += 1) {
      expect(chart[i].lane).toBeGreaterThanOrEqual(0);
      expect(chart[i].lane).toBeLessThanOrEqual(4);
      expect(chart[i].timeSec).toBeGreaterThan(0);
      expect(chart[i].timeSec).toBeLessThanOrEqual(DEMO_DURATION_SEC);
      if (i > 0) {
        expect(chart[i].timeSec).toBeGreaterThanOrEqual(chart[i - 1].timeSec);
      }
    }
  });

  it('scores PERFECT, GOOD, and MISS windows accurately', () => {
    const cues = buildDemoChart();
    const score = createInitialScore();

    const first = cues[0];
    const perfectRes = evaluateLaneHit(cues, score, first.lane, first.timeSec + 0.03);
    expect(perfectRes.judgment).toBe('PERFECT');
    expect(score.perfect).toBe(1);
    expect(score.streak).toBe(1);
    expect(score.score).toBe(100);

    const second = cues[1];
    const goodRes = evaluateLaneHit(cues, score, second.lane, second.timeSec - 0.12);
    expect(goodRes.judgment).toBe('GOOD');
    expect(score.good).toBe(1);
    expect(score.streak).toBe(2);
    expect(score.score).toBe(160);

    // Off-target tap registers MISS and resets streak
    const missRes = evaluateLaneHit(cues, score, (second.lane + 2) % 5, 0.2);
    expect(missRes.judgment).toBe('MISS');
    expect(score.streak).toBe(0);
    expect(calculateAccuracy(score)).toBeLessThan(100);
  });

  it('sweeps expired pending cues as missed', () => {
    const cues = buildDemoChart();
    const score = createInitialScore();
    const missed = sweepMissedCues(cues, score, cues[0].timeSec + 0.5);
    expect(missed).toBeGreaterThanOrEqual(1);
    expect(cues[0].state).toBe('missed');
    expect(score.miss).toBe(missed);
  });

  it('maps Web MIDI Note On events to lanes and ignores Note Off / velocity 0', () => {
    expect(mapMidiNoteToLane(0x90, 0x0b, 127)).toBe(0); // Play
    expect(mapMidiNoteToLane(0x90, 0x58, 100)).toBe(4); // Sync
    expect(mapMidiNoteToLane(0x90, 0x0b, 0)).toBeNull(); // Velocity 0 Note Off
    expect(mapMidiNoteToLane(0x80, 0x0b, 64)).toBeNull(); // Note Off
    expect(mapMidiNoteToLane(0xb0, 0x13, 80)).toBeNull(); // Control Change
  });
});
