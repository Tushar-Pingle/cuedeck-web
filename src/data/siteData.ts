export interface HeroAppView {
  id: 'highway' | 'stems' | 'library' | 'coach';
  tabLabel: string;
  windowTitle: string;
  image: string;
  alt: string;
  caption: string;
  telemetry: string;
}

export const HERO_APP_VIEWS: HeroAppView[] = [
  {
    id: 'highway',
    tabLabel: 'Cue Highway',
    windowTitle: 'CueDeck Studio · Live Cue Highway',
    image: '/images/app/cuedeck-highway.webp',
    alt: 'CueDeck Desktop running a live Bass-Swap guided lesson with scrolling RGB waveforms, beat-locked Cue Highway, and glowing Deck 2 SYNC guide',
    caption: 'Beat-locked cues rain onto the hit line while your deck controls highlight in real time.',
    telemetry: '126.0 BPM · 6A -> 10A · Δ 0.0 BPM',
  },
  {
    id: 'stems',
    tabLabel: '4-Stem Mode',
    windowTitle: 'CueDeck Studio · Live 4-Stem Pad Mode',
    image: '/images/app/cuedeck-stems.webp',
    alt: 'CueDeck Desktop in STEMS pad mode showing VOCAL, MELODY, BASS, DRUMS toggles, Pad FX buttons, and live dimmed stem waveforms',
    caption: 'Mute drums or float an acapella live from your pads with real-time stem waveform dimming.',
    telemetry: 'NATIVE 4-STEM · VOC · MEL · BAS · DRM',
  },
  {
    id: 'library',
    tabLabel: 'Library (100)',
    windowTitle: 'CueDeck Library · 100 Tracks & Serato Import',
    image: '/images/app/cuedeck-library.webp',
    alt: 'CueDeck Music Library displaying 100 built-in multi-genre tracks with BPM, Camelot keys, energy ratings, and Serato crate import tools',
    caption: '100 multi-genre tracks built in, plus unlimited MP3/WAV folders, .m3u playlists, and Serato crates.',
    telemetry: '10 GENRES · CAMELOT KEY ANALYSIS',
  },
  {
    id: 'coach',
    tabLabel: 'AI Auto-Set',
    windowTitle: 'CueDeck AI Coach · Harmonic Auto-Set Builder',
    image: '/images/app/cuedeck-coach.webp',
    alt: 'CueDeck AI DJ Coach and Auto-Set Builder displaying a generated 4-track harmonic Jersey Club blueprint with Camelot progression and 12 cue instructions',
    caption: 'Generate clash-free Camelot progressions with custom 12-cue choreography and optional BYOK Claude coaching.',
    telemetry: '5A -> 7A -> 8A -> 9A · OPTIONAL BYOK',
  },
];

export interface ControllerSpec {
  id: 'ddj-flx4' | 'ddj-rev1' | 'ddj-flx6' | 'numark-mixtrack-fx' | 'numark-party-mix';
  tabLabel: string;
  fullName: string;
  manufacturer: string;
  supportedModels: string[];
  image: string;
  imageAlt: string;
  mappedControls: string;
  hardwareFeedback: string;
  padLayout: string;
  eqSpec: string;
  fxHardware: string;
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
    image: '/images/controllers/ddj-flx4.webp',
    imageAlt: 'Top-down studio hardware layout representing the compact 2-deck club layout with vertical pitch faders and 8 performance pads per deck',
    mappedControls: '150+ mapped controls · 14-bit pitch',
    hardwareFeedback: 'Deck LEDs + channel VU meters',
    padLayout: '8 pads per deck',
    eqSpec: '3-band EQ + Smart CFX',
    fxHardware: 'BEAT FX ON/OFF + Smart CFX',
    tempoStyle: 'Club-style vertical pitch faders',
    usbStatus: 'Plug & Play USB MIDI',
    hintPreview: 'Press BEAT FX ON (Deck 1)',
    setupNote: 'Close rekordbox or Serato DJ Lite before connecting so CueDeck claims the USB MIDI port cleanly.',
    accent: 'cyan',
  },
  {
    id: 'ddj-rev1',
    tabLabel: 'DDJ-REV1',
    fullName: 'Pioneer DJ DDJ-REV1',
    manufacturer: 'Pioneer DJ',
    supportedModels: ['DDJ-REV1'],
    image: '/images/controllers/ddj-rev1.webp',
    imageAlt: 'Top-down studio hardware layout representing the battle-style scratch controller with horizontal top pitch faders and dual center FX paddles',
    mappedControls: '190+ mapped controls · 82 hardware LEDs',
    hardwareFeedback: 'Full LED matrix + VU + Stems mode',
    padLayout: '8 pads per deck + Pad FX',
    eqSpec: '3-band EQ + Filter',
    fxHardware: 'Dual battle FX paddles',
    tempoStyle: 'Horizontal top battle tempo faders',
    usbStatus: 'Flagship Full-Map MIDI',
    hintPreview: 'Flip LEFT FX Paddle ON',
    setupNote: 'Unlocks dedicated Stems pad mode (VOC ECHO, INST ECHO, INST BRK, DRM ECHO) and all 82 hardware LEDs out of the box.',
    accent: 'cyan',
  },
  {
    id: 'ddj-flx6',
    tabLabel: 'DDJ-FLX6',
    fullName: 'Pioneer DJ DDJ-FLX6 / FLX6-GT',
    manufacturer: 'Pioneer DJ',
    supportedModels: ['DDJ-FLX6', 'DDJ-FLX6-GT'],
    image: '/images/controllers/ddj-flx6.webp',
    imageAlt: 'Top-down studio hardware layout representing the wide full-size club jog controller with dedicated upper-corner FX rotary knobs',
    mappedControls: '160+ mapped controls · Decks 1 & 2',
    hardwareFeedback: 'Deck LEDs + channel VU meters',
    padLayout: '8 pads per deck',
    eqSpec: '3-band EQ + Filter',
    fxHardware: 'MERGE FX / BEAT FX',
    tempoStyle: 'Full-size club jog wheels & pitch',
    usbStatus: 'Plug & Play USB MIDI',
    hintPreview: 'Press MERGE FX / BEAT FX ON (Deck 1)',
    setupNote: 'Verified dual-deck profile for Decks 1 and 2. Close other DJ apps if the OS MIDI port is occupied.',
    accent: 'cyan',
  },
  {
    id: 'numark-mixtrack-fx',
    tabLabel: 'Mixtrack Pro FX',
    fullName: 'Numark Mixtrack Pro FX / Platinum FX',
    manufacturer: 'Numark',
    supportedModels: ['Mixtrack Pro FX', 'Mixtrack Platinum FX'],
    image: '/images/controllers/numark-mixtrack-fx.webp',
    imageAlt: 'Top-down studio hardware layout representing the 2-deck controller with extra-long 100mm outer pitch faders and dual center toggle FX paddles',
    mappedControls: '115+ mapped controls · 14-bit pitch',
    hardwareFeedback: 'Deck LEDs + channel VU meters',
    padLayout: '8 pads per deck (shared bank)',
    eqSpec: '3-band EQ + Filter',
    fxHardware: 'Dual FX paddles (latch & momentary)',
    tempoStyle: 'Long-throw 100mm pitch faders',
    usbStatus: 'Plug & Play USB MIDI',
    hintPreview: 'Flip LEFT FX Paddle ON',
    setupNote: 'Flip paddles up to latch FX or pull down for momentary echo throws during live transitions.',
    accent: 'amber',
  },
  {
    id: 'numark-party-mix',
    tabLabel: 'Party Mix II',
    fullName: 'Numark Party Mix II / Live',
    manufacturer: 'Numark',
    supportedModels: ['Party Mix II', 'Party Mix Live', 'Party Mix'],
    image: '/images/controllers/numark-party-mix.webp',
    imageAlt: 'Top-down studio hardware layout representing the ultra-compact 2-deck beginner controller with 4 performance pads per deck and 2-band EQ',
    mappedControls: '70+ mapped controls · Plug & play',
    hardwareFeedback: 'Deck LED feedback',
    padLayout: '4 pads per deck',
    eqSpec: '2-band EQ + Filter',
    fxHardware: 'FX Pad Mode toggle',
    tempoStyle: 'Compact beginner pitch faders',
    usbStatus: 'Plug & Play USB MIDI',
    hintPreview: 'Press FX Pad Mode ON (Deck 1)',
    setupNote: 'Lesson cues automatically adapt to 4-pad banks and 2-band EQ + Filter controls.',
    accent: 'amber',
  },
];

export interface StemLayerMeta {
  id: 'vocals' | 'melody' | 'bass' | 'drums';
  label: string;
  color: string;
  range: string;
}

export const STEM_LAYERS: StemLayerMeta[] = [
  { id: 'vocals', label: 'VOCALS', color: '#38BDF8', range: '280 Hz - 4.2 kHz' },
  { id: 'melody', label: 'MELODY', color: '#F59E0B', range: 'Harmonic Residual' },
  { id: 'bass', label: 'BASS', color: '#F43F5E', range: 'Sub < 175 Hz' },
  { id: 'drums', label: 'DRUMS', color: '#10B981', range: 'Kick & Percussion' },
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
    a: 'So you pay $49 once instead of a recurring monthly subscription. If you want live AI feedback on your transitions, paste your own Anthropic Claude API key into CueDeck Settings. Every core deck feature (falling cues, 100 tracks, 17 lessons, 4-stem separation, and Camelot auto-sets) runs 100% locally with no API key.',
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

export const DEFAULT_RELEASE_VERSION = '3.2.0';

// Public Polar.sh links (safe to ship in the browser). VITE_POLAR_* build variables override them.
export const POLAR_CHECKOUT_URL =
  import.meta.env.VITE_POLAR_CHECKOUT_URL?.trim() ||
  'https://buy.polar.sh/polar_cl_Dm05fr1L8vrp57bW4ip7I6lDyo0009lY8nFu32ahFoS';
export const POLAR_PORTAL_URL =
  import.meta.env.VITE_POLAR_PORTAL_URL?.trim() || 'https://polar.sh/cuedeck/portal';

export const DOWNLOAD_PLATFORMS: DownloadPlatformInfo[] = [
  {
    platform: 'mac-arm64',
    label: 'macOS (Apple Silicon)',
    osName: 'macOS',
    arch: 'arm64 (M1-M4)',
    filename: `CueDeck-${DEFAULT_RELEASE_VERSION}-arm64.dmg`,
    sizeLabel: '~133 MB',
    notes: 'Native Apple Silicon build for M1, M2, M3, and M4 Macs.',
  },
  {
    platform: 'mac-x64',
    label: 'macOS (Intel)',
    osName: 'macOS',
    arch: 'x64',
    filename: `CueDeck-${DEFAULT_RELEASE_VERSION}-x64.dmg`,
    sizeLabel: '~137 MB',
    notes: 'For Intel-based MacBook Pro and MacBook Air systems.',
  },
  {
    platform: 'win-setup',
    label: 'Windows Installer',
    osName: 'Windows',
    arch: 'x64',
    filename: `CueDeck.Setup.${DEFAULT_RELEASE_VERSION}.exe`,
    sizeLabel: '~114 MB',
    notes: 'Standard Windows 10/11 installer with Start Menu shortcut.',
  },
  {
    platform: 'win-portable',
    label: 'Windows Portable',
    osName: 'Windows',
    arch: 'x64',
    filename: `CueDeck.${DEFAULT_RELEASE_VERSION}.exe`,
    sizeLabel: '~114 MB',
    notes: 'Zero-install portable binary for studio USB drives.',
  },
  {
    platform: 'linux-appimage',
    label: 'Linux AppImage',
    osName: 'Linux',
    arch: 'x86_64',
    filename: `CueDeck-${DEFAULT_RELEASE_VERSION}.AppImage`,
    sizeLabel: '~142 MB',
    notes: 'Universal AppImage. Run chmod +x before launching.',
  },
];
