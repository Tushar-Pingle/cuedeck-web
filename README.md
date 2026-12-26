# CueDeck Web (`cuedeck-web`)

Commercial website, scroll-choreographed 3D hardware showcase, embedded **30-second playable Web MIDI + keyboard Cue Highway mini-demo**, and **Cloudflare Workers + private R2** gated download portal for **CueDeck Desktop**.

> Separate repository from the private desktop application source (`Tushar-Pingle/cuedeck-dj-academy`) per ADR-002.

## Stack

- **Frontend:** React 18, Vite 6, TypeScript, Tailwind CSS, Three.js (`@react-three/fiber`, `@react-three/drei`), GSAP ScrollTrigger
- **Edge API & Hosting:** Cloudflare Workers (Static Assets + private R2 bucket binding `INSTALLERS_BUCKET`)
- **Payments & Licensing:** Polar.sh (Merchant of Record & License Key validation)

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Vite binds to `http://127.0.0.1:5173`.

## Verification Gates

```bash
npm run typecheck
npm test
npm run build
npx wrangler deploy --dry-run
```

## Cloudflare Worker Secrets

Never commit real secrets. Configure them in Cloudflare via `wrangler secret put`:

```bash
npx wrangler secret put POLAR_ORGANIZATION_ID
npx wrangler secret put POLAR_ACCESS_TOKEN
npx wrangler secret put POLAR_BENEFIT_ID
npx wrangler secret put R2_ACCOUNT_ID
npx wrangler secret put R2_ACCESS_KEY_ID
npx wrangler secret put R2_SECRET_ACCESS_KEY
# Optional fallback HMAC secret when streaming directly through the R2 binding
npx wrangler secret put DOWNLOAD_SIGNING_SECRET
```

## API Routes

- `POST /api/license/status` — validates `{ licenseKey }` against Polar.sh and returns masked license metadata + platform list.
- `POST /api/download` — validates `{ licenseKey, platform }` (`win-setup`, `win-portable`, `mac-arm64`, `mac-x64`, `linux-appimage`) and returns a **5-minute (300s)** expiring signed R2 download URL.
- `GET /api/download/file?token=...` — fallback HMAC-signed streaming route backed by `INSTALLERS_BUCKET`.
- `GET /api/health` — lightweight health check.

## Go-To-Market & Launch Operations

- [`GTM-PLAYBOOK.md`](./GTM-PLAYBOOK.md) — Founding 100 positioning, 10 short-form video scripts, filming & direct audio setup, community launch templates, micro-DJ affiliate outreach, countdown calendar, and trademark-safe copy sheet.
- [`LAUNCH-OPS-RUNBOOK.md`](./LAUNCH-OPS-RUNBOOK.md) — Canada-specific step-by-step checklists for Polar.sh, Cloudflare Workers + private R2 gated downloads, Apple Developer notarization, and Microsoft Azure Artifact Signing.

## Trademark Notice

CueDeck is an independent DJ training application. Compatible with Pioneer DJ DDJ-FLX4, DDJ-REV1, DDJ-FLX6, and Numark controllers. All product names and trademarks belong to their respective owners.
