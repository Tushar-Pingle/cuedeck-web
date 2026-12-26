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
    eyebrow: 'USB MIDI · PLUG & PLAY',
    title: 'Your real controller, wired straight to the trainer.',
    description:
      'CueDeck auto-detects connected Pioneer DJ and Numark controllers over low-latency USB MIDI. Every jog turn, fader slide, EQ sweep, and FX toggle renders live on screen and pushes feedback to your hardware LEDs.',
    metrics: [
      { label: 'PROFILES', value: '6 Built-In', accent: 'cyan' },
      { label: 'MIDI LATENCY', value: 'O(1) Lookup', accent: 'green' },
      { label: 'FADERS', value: '14-bit MSB+LSB', accent: 'amber' },
    ],
    progressRange: [0, 0.28],
  },
  {
    id: 'chapter-highway',
    index: '02',
    eyebrow: 'CUE HIGHWAY ENGINE',
    title: 'Falling visual cues synced to every bar and beat.',
    description:
      'Stop pausing YouTube tutorials to guess when to drop the bass. Color-coded cue bars descend onto a beat-locked strike line with controller-specific instructions—telling you to flip FX paddles on REV1 or tap BEAT FX on FLX4.',
    metrics: [
      { label: 'LESSONS', value: '17 Guided', accent: 'cyan' },
      { label: 'SCORING', value: 'PERFECT / GOOD', accent: 'amber' },
      { label: 'TRACKS', value: '100 Built-In', accent: 'green' },
    ],
    progressRange: [0.28, 0.56],
  },
  {
    id: 'chapter-stems',
    index: '03',
    eyebrow: 'OFFLINE 3-TIER 4-STEM ENGINE',
    title: 'Lift Vocals, Melody, Bass, and Drums straight off the deck.',
    description:
      'Isolate any stem live—even without internet. Tier 1 ships studio-separated PCM stems for all 100 built-in tracks. Tier 2 separates your own MP3/WAV files instantly via zero-phase DSP. Tier 3 taps optional local HTDemucs neural separation.',
    metrics: [
      { label: 'VOCALS / MELODY', value: 'Live Dimming', accent: 'cyan' },
      { label: 'BASS / DRUMS', value: 'Zero-Phase DSP', accent: 'amber' },
      { label: 'CLOUD UPLOAD', value: '0 Bytes', accent: 'green' },
    ],
    progressRange: [0.56, 0.8],
  },
  {
    id: 'chapter-coach',
    index: '04',
    eyebrow: 'HARMONIC SET BUILDER + BYOK AI',
    title: 'Camelot key ordering and an AI coach with zero monthly fees.',
    description:
      'Drop any local music folder or import Serato crates and .m3u playlists. CueDeck analyzes BPM and key to build clash-free Camelot progressions—paired with a Bring-Your-Own-Key Claude coach that reviews your recorded transitions.',
    metrics: [
      { label: 'KEY MATCH', value: 'Camelot Wheel', accent: 'cyan' },
      { label: 'AI BILLING', value: 'BYOK ($0/mo)', accent: 'green' },
      { label: 'GIG MODE', value: '14-Day Offline', accent: 'amber' },
    ],
    progressRange: [0.8, 1],
  },
];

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
  tempoStyle: string;
  usbStatus: string;
  hintPreview: string;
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
    mappedControls: '50+ core routes · 14-bit pitch',
    hardwareFeedback: 'LEDs + live channel VU meters',
    padLayout: '8 pads per deck',
    padCount: 8,
    eqSpec: '3-band EQ + Filter',
    hasMidEq: true,
    fxHardware: 'BEAT FX ON/OFF + Smart CFX',
    hasPaddleFx: false,
    tempoStyle: 'Club-style vertical pitch faders',
    usbStatus: 'Auto-detected USB MIDI',
    hintPreview: 'Press BEAT FX ON (Deck 1)',
    setupNote: 'Close rekordbox or Serato DJ Lite before connecting so CueDeck can claim the USB MIDI port.',
    accent: 'cyan',
  },
  {
    id: 'ddj-rev1',
    tabLabel: 'DDJ-REV1',
    fullName: 'Pioneer DJ DDJ-REV1',
    manufacturer: 'Pioneer DJ',
    supportedModels: ['DDJ-REV1'],
    mappedControls: '190+ controls · 82 hardware LEDs',
    hardwareFeedback: 'Full LED matrix + VU + Stems mode',
    padLayout: '8 pads per deck + Pad FX',
    padCount: 8,
    eqSpec: '3-band EQ + Filter',
    hasMidEq: true,
    fxHardware: 'Dual battle FX paddles',
    hasPaddleFx: true,
    tempoStyle: 'Horizontal top battle tempo faders',
    usbStatus: 'Flagship full-map USB MIDI',
    hintPreview: 'Flip LEFT FX Paddle ON',
    setupNote: 'Supports Serato-style Stems pad mode (VOC ECHO, INST ECHO, INST BRK, DRM ECHO) out of the box.',
    accent: 'cyan',
  },
  {
    id: 'ddj-flx6',
    tabLabel: 'DDJ-FLX6',
    fullName: 'Pioneer DJ DDJ-FLX6 / FLX6-GT',
    manufacturer: 'Pioneer DJ',
    supportedModels: ['DDJ-FLX6', 'DDJ-FLX6-GT'],
    mappedControls: '54+ core routes · Decks 1 & 2',
    hardwareFeedback: 'LEDs + live channel VU meters',
    padLayout: '8 pads per deck',
    padCount: 8,
    eqSpec: '3-band EQ + Filter',
    hasMidEq: true,
    fxHardware: 'MERGE FX / BEAT FX',
    hasPaddleFx: false,
    tempoStyle: 'Full-size club jog wheels & pitch',
    usbStatus: 'Auto-detected USB MIDI',
    hintPreview: 'Press MERGE FX / BEAT FX ON (Deck 1)',
    setupNote: 'Verified mapping for Decks 1 & 2. Switch controller utility mode to MIDI if another app locked it.',
    accent: 'cyan',
  },
  {
    id: 'numark-mixtrack-fx',
    tabLabel: 'Mixtrack Pro FX',
    fullName: 'Numark Mixtrack Pro FX / Platinum FX',
    manufacturer: 'Numark',
    supportedModels: ['Mixtrack Pro FX', 'Mixtrack Platinum FX'],
    mappedControls: '36+ core routes · 14-bit pitch',
    hardwareFeedback: 'Deck LEDs + channel VU meters',
    padLayout: '8 pads per deck (shared pad bank)',
    padCount: 8,
    eqSpec: '3-band EQ + Filter',
    hasMidEq: true,
    fxHardware: 'Dual FX paddles (latch & momentary)',
    hasPaddleFx: true,
    tempoStyle: 'Long-throw 100mm pitch faders',
    usbStatus: 'Auto-detected USB MIDI',
    hintPreview: 'Flip LEFT FX Paddle ON',
    setupNote: 'Flip paddles up to latch FX or pull down for momentary performance triggers during transitions.',
    accent: 'amber',
  },
  {
    id: 'numark-party-mix',
    tabLabel: 'Party Mix II',
    fullName: 'Numark Party Mix II / Live',
    manufacturer: 'Numark',
    supportedModels: ['Party Mix II', 'Party Mix Live', 'Party Mix'],
    mappedControls: '25+ core routes · plug & play',
    hardwareFeedback: 'Deck LED feedback',
    padLayout: '4 pads per deck',
    padCount: 4,
    eqSpec: '2-band EQ + Filter',
    hasMidEq: false,
    fxHardware: 'FX Pad Mode toggle',
    hasPaddleFx: false,
    tempoStyle: 'Compact beginner pitch faders',
    usbStatus: 'Auto-detected USB MIDI',
    hintPreview: 'Press FX Pad Mode ON (Deck 1)',
    setupNote: 'Lesson hints automatically adapt to 4-pad banks and 2-band EQ + Filter layouts.',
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
  { id: 'vocals', label: 'VOCALS', color: '#38BDF8', range: '280 Hz – 4.2 kHz', elevation: 2.35 },
  { id: 'melody', label: 'MELODY', color: '#F59E0B', range: 'Lossless Residual', elevation: 1.72 },
  { id: 'bass', label: 'BASS', color: '#F43F5E', range: '< 175 Hz LP', elevation: 1.09 },
  { id: 'drums', label: 'DRUMS', color: '#10B981', range: 'Transient Engine', elevation: 0.46 },
];

export const PRICING_FEATURES = [
  'Desktop app for macOS (Apple Silicon + Intel), Windows (Setup & Portable), and Linux',
  'All 6 built-in USB MIDI controller profiles + Universal MIDI Learn overrides',
  '100 studio-synthesized multi-genre tracks with native 4-stem isolation',
  '17 guided lessons including 2 dedicated 4-stem mixing lessons',
  'Offline 3-tier stem engine (Native PCM, zero-phase DSP, optional local HTDemucs)',
  'Unlimited local library, Serato crate & .m3u import, Camelot harmonic set builder',
  '2 machine activations with instant self-service laptop deactivation',
  '14-day signed offline grace window for Wi-Fi-free gigs & all v3.x updates',
];

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'Why is the AI Coach "BYOK" (Bring Your Own Key)?',
    a: 'So you pay $49 once instead of a $15/month subscription. CueDeck includes a simple API Key modal where you paste your own Anthropic Claude key if you want live AI transition coaching. Every core feature—falling cues, 100 tracks, 17 lessons, 4-stem separation, and Camelot auto-sets—works 100% free with no API key.',
  },
  {
    q: 'Which operating systems and controllers are supported?',
    a: 'CueDeck v3.1.1 ships native builds for macOS (arm64 Apple Silicon and x64 Intel .dmg), Windows 10/11 (NSIS installer and portable .exe), and Linux (AppImage). It is compatible with Pioneer DJ DDJ-FLX4, DDJ-400, DDJ-REV1, DDJ-FLX6/GT, Numark Mixtrack Pro FX / Platinum FX, Numark Party Mix II / Live, and any class-compliant USB MIDI controller via Universal MIDI Learn.',
  },
  {
    q: 'Can I play gigs or practice completely offline?',
    a: 'Yes. Audio playback, 4-stem DSP separation, HTDemucs neural stems, lessons, and USB MIDI all run locally on your machine. Once activated, CueDeck caches a signed license valid for 14 days offline—so basement gigs, flights, and hotel rooms never lock you out.',
  },
  {
    q: 'How do machine activations and laptop transfers work?',
    a: 'Every license includes 2 simultaneous machine activations (for example, a studio desktop and a gig laptop). You can deactivate an old machine yourself right inside CueDeck Settings or through your Polar Customer Portal in two clicks.',
  },
  {
    q: 'How do downloads stay secure after checkout?',
    a: 'Payments and global tax handling run through Polar.sh. After purchase, enter your license key on the /download portal to mint a fresh, expiring 5-minute signed download URL from CueDeck’s private Cloudflare R2 installer vault.',
  },
  {
    q: 'What if I am using an unsigned early-access build on macOS or Windows?',
    a: 'Founding 100 purchases directly fund annual Apple Developer notarization and Microsoft Azure Artifact Signing certificates. Until signed builds land, macOS and Windows setup notes are included right inside your receipt email and download guide.',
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
    arch: 'arm64 (M1–M4)',
    filename: `CueDeck-${DEFAULT_RELEASE_VERSION}-arm64.dmg`,
    sizeLabel: '~132 MB',
    notes: 'Recommended for M1, M2, M3, and M4 Macs.',
  },
  {
    platform: 'mac-x64',
    label: 'macOS (Intel)',
    osName: 'macOS',
    arch: 'x64',
    filename: `CueDeck-${DEFAULT_RELEASE_VERSION}-x64.dmg`,
    sizeLabel: '~138 MB',
    notes: 'For Intel-based MacBook Pro / MacBook Air models.',
  },
  {
    platform: 'win-setup',
    label: 'Windows Installer (NSIS)',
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
    notes: 'Run directly without installation — ideal for USB drives.',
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
