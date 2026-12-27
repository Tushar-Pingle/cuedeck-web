export interface ShowcaseChapter {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  metrics: Array<{ label: string; value: string; accent?: 'cyan' | 'amber' | 'green' }>;
  progressRange: [number, number];
}

export const SHOWCASE_CHAPTERS: ShowcaseChapter[] = [
  {
    id: 'chapter-hardware',
    index: '01',
    eyebrow: 'USB MIDI Sync',
    title: 'Your real controller, wired straight to the trainer.',
    description:
      'Plug in over USB and CueDeck locks onto your Pioneer DJ or Numark layout automatically. Every jog nudge, 14-bit pitch glide, EQ cut, and pad hit updates live on screen and pushes LED feedback straight back to your hardware.',
    metrics: [
      { label: 'PROFILES', value: '6 Built-In', accent: 'cyan' },
      { label: 'LATENCY', value: 'Direct USB', accent: 'green' },
      { label: 'PITCH', value: '14-Bit Precision', accent: 'amber' },
    ],
    progressRange: [0, 0.28],
  },
  {
    id: 'chapter-highway',
    index: '02',
    eyebrow: 'Cue Highway',
    title: 'Beat-locked falling cues built for real muscle memory.',
    description:
      'Stop scrubbing YouTube videos to guess when to swap the bassline. Color-coded cues rain onto a bar-locked strike line with prompts translated for your exact deck, whether you flip FX paddles on REV1 or trigger BEAT FX on FLX4.',
    metrics: [
      { label: 'LESSONS', value: '17 Guided', accent: 'cyan' },
      { label: 'TIMING', value: 'PERFECT / GOOD', accent: 'amber' },
      { label: 'CATALOG', value: '100 Tracks', accent: 'green' },
    ],
    progressRange: [0.28, 0.56],
  },
  {
    id: 'chapter-stems',
    index: '03',
    eyebrow: 'Offline 4-Stem Split',
    title: 'Pull Vocals, Melody, Bass, and Drums straight off the deck.',
    description:
      'Kill the drums during a build or keep an acapella floating over your incoming drop, 100% offline. All 100 built-in tracks ship with studio-isolated stems, your own MP3 and WAV files separate with zero setup, and local neural separation is ready whenever you want it.',
    metrics: [
      { label: 'ISOLATION', value: '4 Live Layers', accent: 'cyan' },
      { label: 'YOUR LIBRARY', value: 'MP3 & WAV Ready', accent: 'amber' },
      { label: 'PRIVACY', value: '100% Offline', accent: 'green' },
    ],
    progressRange: [0.56, 0.8],
  },
  {
    id: 'chapter-coach',
    index: '04',
    eyebrow: 'Harmonic Sets & AI Coach',
    title: 'Camelot key ordering and mix feedback with zero monthly bill.',
    description:
      'Drop in any music folder or import Serato crates and .m3u playlists. CueDeck analyzes BPM and key to sequence clash-free Camelot progressions, paired with an optional Bring-Your-Own-Key Claude coach that breaks down your recorded transitions.',
    metrics: [
      { label: 'HARMONIC', value: 'Camelot Wheel', accent: 'cyan' },
      { label: 'AI COACH', value: 'Optional BYOK', accent: 'green' },
      { label: 'GIG MODE', value: '14 Days Offline', accent: 'amber' },
    ],
    progressRange: [0.8, 1],
  },
];

export interface ControllerZoneHint {
  zone: 'jog' | 'pads' | 'fx' | 'eq';
  label: string;
  hint: string;
}

export interface ControllerSpec {
  id: 'ddj-flx4' | 'ddj-rev1' | 'ddj-flx6' | 'numark-mixtrack-fx' | 'numark-party-mix';
  tabLabel: string;
  fullName: string;
  manufacturer: string;
  supportedModels: string[];
  mappedControls: string;
  hardwareFeedback: string;
  padLayout: string;
  padCount: 4 | 8;
  eqSpec: string;
  hasMidEq: boolean;
  fxHardware: string;
  hasPaddleFx: boolean;
  pitchLayout: 'vertical-right' | 'battle-top' | 'long-throw' | 'compact';
  hasMergeFx?: boolean;
  tempoStyle: string;
  usbStatus: string;
  hintPreview: string;
  zoneHints: ControllerZoneHint[];
  setupNote: string;
  accent: 'cyan' | 'amber';
}

export const CONTROLLER_SPECS: ControllerSpec[] = [
  {
    id: 'ddj-flx4',
    tabLabel: 'DDJ-FLX4',
    fullName: 'Pioneer DJ DDJ-FLX4 / DDJ-400',
    manufacturer: 'Pioneer DJ',
    supportedModels: ['DDJ-FLX4', 'DDJ-400'],
    mappedControls: '150+ mapped controls · 14-bit pitch',
    hardwareFeedback: 'LEDs + live channel VU meters',
    padLayout: '8 pads per deck',
    padCount: 8,
    eqSpec: '3-band EQ + Smart CFX',
    hasMidEq: true,
    fxHardware: 'BEAT FX ON/OFF + Smart CFX',
    hasPaddleFx: false,
    pitchLayout: 'vertical-right',
    tempoStyle: 'Club-style vertical pitch faders',
    usbStatus: 'Plug & Play USB MIDI',
    hintPreview: 'Press BEAT FX ON (Deck 1)',
    zoneHints: [
      { zone: 'jog', label: 'Platter Nudge', hint: 'Nudge outer rim forward (+0.4%)' },
      { zone: 'eq', label: 'Bass Swap', hint: 'Cut Deck 1 LOW to 9 o clock, bring Deck 2 LOW to 12' },
      { zone: 'fx', label: 'Beat FX', hint: 'Press BEAT FX ON (Deck 1)' },
      { zone: 'pads', label: 'Stems / Hot Cue', hint: 'Tap Pad 1 (HOT CUE) on downbeat 1' },
    ],
    setupNote: 'Close rekordbox or Serato DJ Lite before connecting so CueDeck claims the USB MIDI port cleanly.',
    accent: 'cyan',
  },
  {
    id: 'ddj-rev1',
    tabLabel: 'DDJ-REV1',
    fullName: 'Pioneer DJ DDJ-REV1',
    manufacturer: 'Pioneer DJ',
    supportedModels: ['DDJ-REV1'],
    mappedControls: '190+ mapped controls · 82 hardware LEDs',
    hardwareFeedback: 'Full LED matrix + VU + Stems mode',
    padLayout: '8 pads per deck + Pad FX',
    padCount: 8,
    eqSpec: '3-band EQ + Filter',
    hasMidEq: true,
    fxHardware: 'Dual battle FX paddles',
    hasPaddleFx: true,
    pitchLayout: 'battle-top',
    tempoStyle: 'Horizontal top battle tempo faders',
    usbStatus: 'Flagship Full-Map MIDI',
    hintPreview: 'Flip LEFT FX Paddle ON',
    zoneHints: [
      { zone: 'jog', label: 'Scratch Platter', hint: 'Cue-release Deck 2 platter on bar 16' },
      { zone: 'eq', label: '3-Band EQ', hint: 'Sweep Filter knob to 1 o clock before drop' },
      { zone: 'fx', label: 'Battle Paddles', hint: 'Flip LEFT FX Paddle ON' },
      { zone: 'pads', label: 'Stems Pad Mode', hint: 'Tap Pad 5 (VOC ECHO) to exit vocal cleanly' },
    ],
    setupNote: 'Unlocks dedicated Stems pad mode (VOC ECHO, INST ECHO, INST BRK, DRM ECHO) and all 82 hardware LEDs out of the box.',
    accent: 'cyan',
  },
  {
    id: 'ddj-flx6',
    tabLabel: 'DDJ-FLX6',
    fullName: 'Pioneer DJ DDJ-FLX6 / FLX6-GT',
    manufacturer: 'Pioneer DJ',
    supportedModels: ['DDJ-FLX6', 'DDJ-FLX6-GT'],
    mappedControls: '160+ mapped controls · Decks 1 & 2',
    hardwareFeedback: 'LEDs + live channel VU meters',
    padLayout: '8 pads per deck',
    padCount: 8,
    eqSpec: '3-band EQ + Filter',
    hasMidEq: true,
    fxHardware: 'MERGE FX / BEAT FX',
    hasPaddleFx: false,
    pitchLayout: 'vertical-right',
    hasMergeFx: true,
    tempoStyle: 'Full-size club jog wheels & pitch',
    usbStatus: 'Plug & Play USB MIDI',
    hintPreview: 'Press MERGE FX / BEAT FX ON (Deck 1)',
    zoneHints: [
      { zone: 'jog', label: 'Full-Size Jog', hint: 'Pitch-bend full-size jog rim into phase lock' },
      { zone: 'eq', label: 'Channel Strip', hint: 'Trade MID & LOW curves across an 8-bar phrase' },
      { zone: 'fx', label: 'Merge FX', hint: 'Press MERGE FX / BEAT FX ON (Deck 1)' },
      { zone: 'pads', label: 'Performance Pads', hint: 'Trigger 4-bar Loop Pad while queuing Deck 2' },
    ],
    setupNote: 'Verified dual-deck profile for Decks 1 and 2. Close other DJ apps if the OS MIDI port is occupied.',
    accent: 'cyan',
  },
  {
    id: 'numark-mixtrack-fx',
    tabLabel: 'Mixtrack Pro FX',
    fullName: 'Numark Mixtrack Pro FX / Platinum FX',
    manufacturer: 'Numark',
    supportedModels: ['Mixtrack Pro FX', 'Mixtrack Platinum FX'],
    mappedControls: '115+ mapped controls · 14-bit pitch',
    hardwareFeedback: 'Deck LEDs + channel VU meters',
    padLayout: '8 pads per deck (shared bank)',
    padCount: 8,
    eqSpec: '3-band EQ + Filter',
    hasMidEq: true,
    fxHardware: 'Dual FX paddles (latch & momentary)',
    hasPaddleFx: true,
    pitchLayout: 'long-throw',
    tempoStyle: 'Long-throw 100mm pitch faders',
    usbStatus: 'Plug & Play USB MIDI',
    hintPreview: 'Flip LEFT FX Paddle ON',
    zoneHints: [
      { zone: 'jog', label: '6-Inch Capacitive Jog', hint: 'Match 124.0 BPM using 100mm pitch slider' },
      { zone: 'eq', label: 'EQ & Filter', hint: 'Roll High-Pass Filter up into the breakdown' },
      { zone: 'fx', label: 'FX Paddles', hint: 'Flip LEFT FX Paddle ON' },
      { zone: 'pads', label: 'Shared Pad Bank', hint: 'Hold Auto-Loop Roll on beat 3 for tension' },
    ],
    setupNote: 'Flip paddles up to latch FX or pull down for momentary echo throws during live transitions.',
    accent: 'amber',
  },
  {
    id: 'numark-party-mix',
    tabLabel: 'Party Mix II',
    fullName: 'Numark Party Mix II / Live',
    manufacturer: 'Numark',
    supportedModels: ['Party Mix II', 'Party Mix Live', 'Party Mix'],
    mappedControls: '70+ mapped controls · Plug & play',
    hardwareFeedback: 'Deck LED feedback',
    padLayout: '4 pads per deck',
    padCount: 4,
    eqSpec: '2-band EQ + Filter',
    hasMidEq: false,
    fxHardware: 'FX Pad Mode toggle',
    hasPaddleFx: false,
    pitchLayout: 'compact',
    tempoStyle: 'Compact beginner pitch faders',
    usbStatus: 'Plug & Play USB MIDI',
    hintPreview: 'Press FX Pad Mode ON (Deck 1)',
    zoneHints: [
      { zone: 'jog', label: 'Compact Jog', hint: 'Nudge jog wheel gently to align transient grid' },
      { zone: 'eq', label: '2-Band EQ', hint: 'Swap BASS knob on the 16-bar phrase boundary' },
      { zone: 'fx', label: 'Pad FX Mode', hint: 'Press FX Pad Mode ON (Deck 1)' },
      { zone: 'pads', label: '4-Pad Bank', hint: 'Launch Hot Cue 1 right on the kick transient' },
    ],
    setupNote: 'Lesson cues automatically adapt to 4-pad banks and 2-band EQ + Filter controls.',
    accent: 'amber',
  },
];

export interface StemLayerMeta {
  id: 'vocals' | 'melody' | 'bass' | 'drums';
  label: string;
  color: string;
  range: string;
  elevation: number;
}

export const STEM_LAYERS: StemLayerMeta[] = [
  { id: 'vocals', label: 'VOCALS', color: '#38BDF8', range: '280 Hz - 4.2 kHz', elevation: 2.85 },
  { id: 'melody', label: 'MELODY', color: '#F59E0B', range: 'Harmonic Residual', elevation: 2.18 },
  { id: 'bass', label: 'BASS', color: '#F43F5E', range: 'Sub < 175 Hz', elevation: 1.52 },
  { id: 'drums', label: 'DRUMS', color: '#10B981', range: 'Kick & Percussion', elevation: 0.86 },
];

export const PRICING_FEATURES = [
  'Native desktop app for macOS (Apple Silicon & Intel), Windows, and Linux',
  '6 built-in USB MIDI controller profiles + Universal MIDI Learn',
  '100 built-in multi-genre tracks with studio-isolated 4-stem audio',
  '17 guided lessons, including 2 dedicated 4-stem mixing lessons',
  'Instant offline 4-stem separation for your own MP3 & WAV music library',
  'Serato crate & .m3u import plus Camelot harmonic auto-set builder',
  '2 simultaneous machine activations with instant self-service transfer',
  '14-day offline gig mode & every v3.x desktop update included',
];

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'Why is the AI Coach optional (Bring Your Own Key)?',
    a: 'So you pay $49 once instead of a recurring monthly subscription. If you want live AI feedback on your transitions, drop your own Anthropic Claude API key into CueDeck Settings. Every core deck feature (falling cues, 100 tracks, 17 lessons, 4-stem separation, and Camelot auto-sets) runs 100% locally with no API key.',
  },
  {
    q: 'Which operating systems and DJ controllers are supported?',
    a: 'CueDeck runs natively on macOS (Apple Silicon and Intel .dmg), Windows 10/11 (installer and portable .exe), and Linux (AppImage). It is compatible with Pioneer DJ DDJ-FLX4, DDJ-400, DDJ-REV1, DDJ-FLX6/GT, Numark Mixtrack Pro FX / Platinum FX, Numark Party Mix II / Live, and any class-compliant USB MIDI controller via Universal MIDI Learn.',
  },
  {
    q: 'Can I practice or play gigs completely offline?',
    a: 'Yes. Audio playback, 4-stem separation, lessons, and USB MIDI all run locally on your laptop. Once activated, CueDeck stays unlocked offline for up to 14 days, so flights, hotel rooms, and basement venues never interrupt a session.',
  },
  {
    q: 'How do machine activations and laptop transfers work?',
    a: 'Every license includes 2 simultaneous machine activations, such as a home studio desktop and a gig laptop. Moving to a new machine takes two clicks inside CueDeck Settings or your Polar Customer Portal.',
  },
  {
    q: 'How do I download CueDeck after purchase?',
    a: 'Right after Polar.sh checkout, your license key arrives in your email receipt. Paste it into the Download Portal to generate a private 5-minute installer link for macOS, Windows, or Linux.',
  },
  {
    q: 'How do I install CueDeck on macOS, Windows, and Linux?',
    a: 'Open the .dmg on Mac, run the .exe installer on Windows, or mark the .AppImage executable on Linux. All v3.x updates are included free, and your receipt includes quick setup notes for first-launch OS prompts.',
  },
];

export interface DownloadPlatformInfo {
  platform: 'mac-arm64' | 'mac-x64' | 'win-setup' | 'win-portable' | 'linux-appimage';
  label: string;
  osName: string;
  arch: string;
  filename: string;
  sizeLabel: string;
  notes: string;
}

export const DEFAULT_RELEASE_VERSION = '3.1.1';

export const DOWNLOAD_PLATFORMS: DownloadPlatformInfo[] = [
  {
    platform: 'mac-arm64',
    label: 'macOS (Apple Silicon)',
    osName: 'macOS',
    arch: 'arm64 (M1-M4)',
    filename: `CueDeck-${DEFAULT_RELEASE_VERSION}-arm64.dmg`,
    sizeLabel: '~132 MB',
    notes: 'Native Apple Silicon build for M1, M2, M3, and M4 Macs.',
  },
  {
    platform: 'mac-x64',
    label: 'macOS (Intel)',
    osName: 'macOS',
    arch: 'x64',
    filename: `CueDeck-${DEFAULT_RELEASE_VERSION}-x64.dmg`,
    sizeLabel: '~138 MB',
    notes: 'For Intel-based MacBook Pro and MacBook Air systems.',
  },
  {
    platform: 'win-setup',
    label: 'Windows Installer',
    osName: 'Windows',
    arch: 'x64',
    filename: `CueDeck.Setup.${DEFAULT_RELEASE_VERSION}.exe`,
    sizeLabel: '~124 MB',
    notes: 'Standard Windows 10/11 installer with Start Menu shortcut.',
  },
  {
    platform: 'win-portable',
    label: 'Windows Portable',
    osName: 'Windows',
    arch: 'x64',
    filename: `CueDeck.${DEFAULT_RELEASE_VERSION}.exe`,
    sizeLabel: '~122 MB',
    notes: 'Zero-install portable binary for studio USB drives.',
  },
  {
    platform: 'linux-appimage',
    label: 'Linux AppImage',
    osName: 'Linux',
    arch: 'x86_64',
    filename: `CueDeck-${DEFAULT_RELEASE_VERSION}.AppImage`,
    sizeLabel: '~128 MB',
    notes: 'Universal AppImage. Run chmod +x before launching.',
  },
];
