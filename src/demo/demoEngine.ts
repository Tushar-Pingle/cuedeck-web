export type HitJudgment = 'PERFECT' | 'GOOD' | 'MISS';

export interface DemoLane {
  index: number;
  label: string;
  keyLabel: string;
  keyCode: string;
  color: string;
  actionHint: string;
}

export interface DemoCue {
  id: number;
  lane: number;
  timeSec: number;
  state: 'pending' | 'hit' | 'missed';
  judgment?: HitJudgment;
}

export interface DemoScoreState {
  score: number;
  streak: number;
  bestStreak: number;
  perfect: number;
  good: number;
  miss: number;
  lastJudgment: HitJudgment | null;
  lastJudgmentLane: number | null;
  lastJudgmentAtSec: number;
}

export const DEMO_DURATION_SEC = 30;
export const DEMO_BPM = 124;
export const BEAT_INTERVAL_SEC = 60 / DEMO_BPM;
export const PERFECT_WINDOW_SEC = 0.085;
export const GOOD_WINDOW_SEC = 0.17;
export const NOTE_TRAVEL_SEC = 1.9;

export const DEMO_LANES: readonly DemoLane[] = [
  {
    index: 0,
    label: 'HOT CUE',
    keyLabel: 'A',
    keyCode: 'KeyA',
    color: '#22D3EE',
    actionHint: 'Deck 1 Cue',
  },
  {
    index: 1,
    label: 'BASS EQ',
    keyLabel: 'S',
    keyCode: 'KeyS',
    color: '#F43F5E',
    actionHint: 'Swap Low',
  },
  {
    index: 2,
    label: 'STEMS',
    keyLabel: 'D',
    keyCode: 'KeyD',
    color: '#10B981',
    actionHint: 'Isolate Drums',
  },
  {
    index: 3,
    label: 'FX ECHO',
    keyLabel: 'F',
    keyCode: 'KeyF',
    color: '#F59E0B',
    actionHint: 'Echo Throw',
  },
  {
    index: 4,
    label: 'DROP',
    keyLabel: 'SPACE',
    keyCode: 'Space',
    color: '#38BDF8',
    actionHint: 'Deck 2 Drop',
  },
] as const;

export function createInitialScore(): DemoScoreState {
  return {
    score: 0,
    streak: 0,
    bestStreak: 0,
    perfect: 0,
    good: 0,
    miss: 0,
    lastJudgment: null,
    lastJudgmentLane: null,
    lastJudgmentAtSec: -10,
  };
}

/**
 * Generates a deterministic, musically phrased 30-second cue chart at 124 BPM.
 */
export function buildDemoChart(): DemoCue[] {
  // Hand-sequenced groove pattern in beats (intro -> build -> stem swap -> drop)
  const pattern: Array<{ beat: number; lane: number }> = [
    // Phrase 1: Warm-up (beats 3..14)
    { beat: 3, lane: 0 },
    { beat: 5, lane: 0 },
    { beat: 7, lane: 1 },
    { beat: 9, lane: 0 },
    { beat: 11, lane: 2 },
    { beat: 13, lane: 1 },
    { beat: 15, lane: 3 },
    // Phrase 2: Transition groove (beats 16..31)
    { beat: 17, lane: 0 },
    { beat: 19, lane: 1 },
    { beat: 21, lane: 2 },
    { beat: 23, lane: 4 },
    { beat: 25, lane: 0 },
    { beat: 27, lane: 3 },
    { beat: 28, lane: 2 },
    { beat: 30, lane: 1 },
    { beat: 31, lane: 4 },
    // Phrase 3: Peak 4-stem mix (beats 32..47)
    { beat: 33, lane: 0 },
    { beat: 34, lane: 2 },
    { beat: 36, lane: 1 },
    { beat: 38, lane: 3 },
    { beat: 39, lane: 4 },
    { beat: 41, lane: 0 },
    { beat: 42, lane: 1 },
    { beat: 44, lane: 2 },
    { beat: 45, lane: 3 },
    { beat: 47, lane: 4 },
    // Phrase 4: Finale (beats 48..58)
    { beat: 49, lane: 2 },
    { beat: 50, lane: 3 },
    { beat: 52, lane: 0 },
    { beat: 53, lane: 1 },
    { beat: 55, lane: 4 },
    { beat: 56, lane: 2 },
    { beat: 58, lane: 4 },
  ];

  return pattern
    .map((item, idx) => ({
      id: idx + 1,
      lane: item.lane,
      timeSec: Number((item.beat * BEAT_INTERVAL_SEC).toFixed(4)),
      state: 'pending' as const,
    }))
    .filter((cue) => cue.timeSec <= DEMO_DURATION_SEC - 0.6);
}

export function evaluateLaneHit(
  cues: DemoCue[],
  scoreState: DemoScoreState,
  lane: number,
  elapsedSec: number,
): { matchedCueId: number | null; judgment: HitJudgment } {
  let bestCue: DemoCue | null = null;
  let bestDelta = Infinity;

  for (const cue of cues) {
    if (cue.state !== 'pending' || cue.lane !== lane) continue;
    const delta = Math.abs(elapsedSec - cue.timeSec);
    if (delta <= GOOD_WINDOW_SEC && delta < bestDelta) {
      bestCue = cue;
      bestDelta = delta;
    }
  }

  if (!bestCue) {
    scoreState.miss += 1;
    scoreState.streak = 0;
    scoreState.lastJudgment = 'MISS';
    scoreState.lastJudgmentLane = lane;
    scoreState.lastJudgmentAtSec = elapsedSec;
    return { matchedCueId: null, judgment: 'MISS' };
  }

  const judgment: HitJudgment = bestDelta <= PERFECT_WINDOW_SEC ? 'PERFECT' : 'GOOD';
  bestCue.state = 'hit';
  bestCue.judgment = judgment;

  scoreState.streak += 1;
  scoreState.bestStreak = Math.max(scoreState.bestStreak, scoreState.streak);

  const multiplier = Math.min(4, 1 + Math.floor(scoreState.streak / 6));
  if (judgment === 'PERFECT') {
    scoreState.perfect += 1;
    scoreState.score += 100 * multiplier;
  } else {
    scoreState.good += 1;
    scoreState.score += 60 * multiplier;
  }

  scoreState.lastJudgment = judgment;
  scoreState.lastJudgmentLane = lane;
  scoreState.lastJudgmentAtSec = elapsedSec;
  return { matchedCueId: bestCue.id, judgment };
}

export function sweepMissedCues(
  cues: DemoCue[],
  scoreState: DemoScoreState,
  elapsedSec: number,
): number {
  let newlyMissed = 0;
  for (const cue of cues) {
    if (cue.state === 'pending' && elapsedSec - cue.timeSec > GOOD_WINDOW_SEC) {
      cue.state = 'missed';
      cue.judgment = 'MISS';
      scoreState.miss += 1;
      scoreState.streak = 0;
      scoreState.lastJudgment = 'MISS';
      scoreState.lastJudgmentLane = cue.lane;
      scoreState.lastJudgmentAtSec = elapsedSec;
      newlyMissed += 1;
    }
  }
  return newlyMissed;
}

export function calculateAccuracy(scoreState: DemoScoreState): number {
  const total = scoreState.perfect + scoreState.good + scoreState.miss;
  if (total === 0) return 100;
  const weighted = scoreState.perfect * 1 + scoreState.good * 0.65;
  return Math.round((weighted / total) * 100);
}

/**
 * Maps standard DJ controller Web MIDI Note On events (status 0x90..0x9F, velocity > 0)
 * onto the 5 demo lanes so users with any USB MIDI deck can plug in and play immediately.
 */
export function mapMidiNoteToLane(status: number, data1: number, data2: number): number | null {
  const messageType = status & 0xf0;
  if (messageType !== 0x90 || data2 <= 0) return null;

  // Pioneer DJ common Play / Cue / Pads
  if (data1 === 0x0b || data1 === 0x0c) return 0; // Play / Cue
  if (data1 === 0x58 || data1 === 0x02) return 4; // Sync / Drop
  if (data1 >= 0x00 && data1 <= 0x07) return data1 % 5;

  // Map performance pad notes across lanes 0..4
  return Math.abs(data1) % DEMO_LANES.length;
}
