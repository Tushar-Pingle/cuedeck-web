# CueDeck — Brand Kit & Visual Identity Guidelines

Single source of truth for CueDeck web and marketing surfaces, aligned 1:1 with the CueDeck Desktop Application (`cuedeck-dj-academy`).

## 1. Brand Essence & Voice
- **Audience:** 18–40 aspiring and intermediate DJs who own (or are buying) Pioneer DJ or Numark hardware and want real club muscle memory without monthly subscription traps.
- **Voice:** Direct, technical, grounded in real DJ booth terminology (BPM, phrase swaps, 14-bit pitch, Camelot keys, 4-stem isolation). Zero arcade-toy slang, zero hype filler (*never use "elevate", "unleash", "seamless", "revolutionize", or "Guitar Hero"*).
- **Trademark Hygiene:** Always state compatibility descriptively (*"Compatible with Pioneer DJ DDJ-FLX4, DDJ-REV1, DDJ-FLX6, and Numark controllers"*). Never display manufacturer logos or imply official endorsement.

## 2. Color System (Synced to Desktop App)
| Token | Hex | Role |
| --- | --- | --- |
| `--bg-void` | `#050608` | Page canvas obsidian ground |
| `--bg-obsidian` | `#0B0D10` | Alternating studio section ground (desktop `--bg-obsidian`) |
| `--bg-panel` | `#12161D` | Hardware containers & app frames (desktop `--bg-panel`) |
| `--bg-elevated` | `#171C25` | Flagship pricing card, active controller stage, download vault |
| `--border-hairline` | `rgba(255, 255, 255, 0.08)` | Architectural hairlines |
| `--border-strong` | `rgba(255, 255, 255, 0.14)` | Focused frames & elevated edges |
| `--text-primary` | `#F5F7FA` | Headlines & high-contrast labels |
| `--text-secondary` | `#98A4B3` | Body copy (desktop `--text-secondary`) |
| `--text-muted` | `#647082` | Fine print & secondary captions |
| `--cta-primary-bg` | `#F5F7FA` | Bone-white primary pill CTA (`#050608` ink) |
| `--deck-cyan` | `#22D3EE` | Deck 1 / Vocals functional LED signal |
| `--deck-amber` | `#F59E0B` | Deck 2 / Melody functional LED signal |
| `--stem-bass` | `#F43F5E` | Bass stem / alert functional LED signal |
| `--stem-drums` | `#10B981` | Drums stem / verified status LED signal |

> **Discipline Rule:** Cyan, Amber, Coral, and Emerald are **functional hardware LED signals only** — never full-bleed neon gradients, never glowing colored card outlines, never gradient-filled headlines.

## 3. Typography
- **Display (`Archivo`, 700–800):** Tight Swiss-hardware tracking (`-0.035em`), tight display line-height (`0.98–1.08`).
- **Body (`DM Sans`, 400–600):** Clean, legible optical-size sans (`max-w-[60ch]`).
- **Telemetry (`IBM Plex Mono`, 400–600):** Strictly reserved for real numeric/hardware readouts (`124.0 BPM`, `8A`, `280 Hz - 4.2 kHz`, `v3.1.1`, license keys, countdown timers).

## 4. Motion Choreography
- **Archetype:** *Premium Studio Precision* (`cubic-bezier(0.16, 1, 0.3, 1)`, `0%` overshoot).
- **Micro-interaction Snap:** `150ms cubic-bezier(0.22, 1, 0.36, 1)` on tabs, switches, and CTAs.
- **Scroll Reveals:** Restrained `<= 22px` vertical entrance (`once: true`), strictly disabled under `prefers-reduced-motion: reduce`. Zero perpetual decorative animations.
