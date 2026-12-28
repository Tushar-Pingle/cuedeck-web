# CueDeck — Single-Sitting Launch & Operations Runbook (Canada)

Complete, chronological, copy-pasteable walkthrough to go from **zero live infrastructure → live custom domain + Polar.sh payments + Cloudflare Workers + private R2 gated downloads + licensed desktop installers** in **one ~45–60 minute sitting** from Canada.

> **Security & Repo Guardrails (`AGENTS.md` / `ADR-002` / `ADR-003`):**
> - Never commit `.env.production`, `.dev.vars`, Polar tokens (`polar_oat_*`), R2 S3 keys, `.p12` certificates, or passwords to Git.
> - Keep `Tushar-Pingle/cuedeck-dj-academy` strictly **private**; keep website/Worker code in `Tushar-Pingle/cuedeck-web`.
> - Use **Polar.sh** exclusively (do not use Lemon Squeezy).

---

## Before You Start (2-Minute Desk Prep)

Have these ready so you can finish in one uninterrupted session:
- [ ] **Canadian government photo ID** (for Polar.sh / Stripe Express KYC verification)
- [ ] **Canadian bank account info** (transit / institution / account number for CAD EFT payouts — or Wise USD details if you prefer USD payouts)
- [ ] **Credit/debit card** (for Cloudflare Registrar domain registration, typically `~$10–$16 USD/yr` at wholesale cost)
- [ ] **Terminal** in `/path/to/cuedeck-web` with Node 22+, `git`, and GitHub CLI authenticated (`gh auth status`)
- [ ] **Password manager / private scratchpad** (never paste secrets into Git)

### Your Launch Scratchpad (Fill As You Go)

| Variable | Where You Get It | Visibility | Your Value (keep in password manager) |
| --- | --- | --- | --- |
| `YOUR_DOMAIN` | Phase 1 (Cloudflare Registrar) | Public | `e.g. cuedeck.app` |
| `SUPPORT_EMAIL` | Phase 1 (Cloudflare Email Routing) | Public | `e.g. support@cuedeck.app` |
| `POLAR_ORG_SLUG` | Phase 2.1 (Polar Org Slug) | Public | `e.g. cuedeck` |
| `POLAR_ORGANIZATION_ID` | Phase 2.1 (Polar Settings → General) | Public ID / Worker Secret | `uuid...` |
| `POLAR_BENEFIT_ID` | Phase 2.3 (License Keys Benefit UUID) | Public ID / Worker Secret | `uuid...` |
| `VITE_POLAR_CHECKOUT_URL` | Phase 2.4 (Founding 100 Checkout Link) | Public (Frontend) | `https://buy.polar.sh/polar_cl_...` |
| `VITE_POLAR_PORTAL_URL` | Phase 2.1 (`https://polar.sh/<slug>/portal`) | Public (Frontend) | `https://polar.sh/cuedeck/portal` |
| `POLAR_ACCESS_TOKEN` | Phase 2.5 (OAT with `license_keys:write`) | **SECRET (Worker only!)** | `polar_oat_...` |
| `POLAR_TEST_KEY` | Phase 2.6 (Internal test license key) | Private test key | `CUEDECK-...` |
| `R2_ACCOUNT_ID` | Phase 4.2 (Cloudflare R2 Overview) | **SECRET (Worker)** | `32-char hex` |
| `R2_ACCESS_KEY_ID` | Phase 4.2 (R2 Object Read Only token) | **SECRET (Worker)** | `...` |
| `R2_SECRET_ACCESS_KEY` | Phase 4.2 (R2 Object Read Only token) | **SECRET (Worker)** | `...` |

---

## Phase 1 — Buy Domain & Set Up Free Support Email on Cloudflare (~10 min)

Doing the domain first lets you enter your real website URL and `support@<YOUR_DOMAIN>` inside Polar right away, and avoids DNS/nameserver friction because Cloudflare Registrar automatically activates Cloudflare DNS.

### 1.1 Buy Your Domain via Cloudflare Registrar (Wholesale Cost, Free WHOIS Privacy)
1. Log in to [dash.cloudflare.com](https://dash.cloudflare.com) (the Free account tier covers Workers, R2 free allowance, DNS, SSL, and Email Routing).
2. In the left sidebar, go to **Domain Registration → Register Domains**.
3. Search for a clean CueDeck domain name. Strong choices supported directly by Cloudflare Registrar (400+ TLDs including `.app`, `.com`, `.ca`, `.studio`, `.dev`):
   - **Top pick for desktop software:** `cuedeck.app` *(note: `.app` enforces HTTPS globally in all browsers — great for trust)*
   - **Clean alternatives if taken:** `getcuedeck.com`, `cuedeckdj.com`, `cuedeck.studio`, `cuedeck.ca`, `trycuedeck.com`
   - *Tip:* Stick to a TLD available directly inside Cloudflare Registrar so DNS, SSL, Workers Custom Domains, and Email Routing all work in 1 click with zero external nameserver changes.
4. Click **Purchase**, fill in your ICANN registrant details (Cloudflare redacts personal details from public WHOIS for free by default), keep **Auto-renew ON**, and complete checkout.
5. Verify your email address if ICANN sends a registrant verification link.
6. Confirm `<YOUR_DOMAIN>` now shows **Active** under **Account Home → Websites / Domains**.

### 1.2 Set Up Free `support@<YOUR_DOMAIN>` Email Forwarding (~3 min)
Polar requires a public support email on customer receipts and disputes. Forwarding `support@<YOUR_DOMAIN>` to your personal Gmail/inbox via Cloudflare Email Routing is completely free.

1. In Cloudflare Dashboard, go to **Compute → Email Service → Email Routing** *(or open your domain → **Email → Email Routing**)*.
2. Click **Onboard Domain** → select `<YOUR_DOMAIN>` → click **Done** (Cloudflare automatically adds the MX, SPF, and DKIM DNS records).
3. Go to **Destination Addresses** → add your personal email (e.g., `you@gmail.com`) → open your inbox and click **Verify email address**.
4. Go to **Routing Rules → Create routing rule**:
   - **Email pattern:** `support` (creates `support@<YOUR_DOMAIN>`)
   - **Action:** `Send to an email`
   - **Destination:** your verified personal email
   - Click **Save**.
5. Quick test: email `support@<YOUR_DOMAIN>` from another address and verify it arrives in your inbox.

---

## Phase 2 — Polar.sh Setup from Canada (~15 min)

> **Order matters (checked Dec 2026):** Polar only approves the account once **Finance → Account** shows a product, a checkout link, ID verification, a payout account, a **reachable website** and a **verified support email**. Do Phases 4 and 5 first, then press **Submit for review**. Real payments stay off until Polar approves.
>
> **Domain verification (optional):** Polar gives a TXT record named `_polar-challenge.<YOUR_DOMAIN>`. Add it in Cloudflare DNS, press **Verify**, and leave the record in place, because Polar checks it again during reviews.

### 2.1 Create Organization & Record Public IDs
1. Sign up / log in at [polar.sh](https://polar.sh) and create an organization (e.g., name `CueDeck`, slug `cuedeck`).
2. Under **Settings → General**:
   - Set **Website** to `https://<YOUR_DOMAIN>`
   - Set **Support Email** to `support@<YOUR_DOMAIN>`
   - Copy **Organization ID** (UUID) → save as `POLAR_ORGANIZATION_ID`.
   - Record your hosted Customer Portal URL:
     ```text
     https://polar.sh/<POLAR_ORG_SLUG>/portal
     ```
     *(Customers enter their checkout email, receive a 6-digit code, and manage receipts, license keys, and device activations themselves.)*

### 2.2 Canada KYC & Bank Payout Account (Stripe Connect Express)
1. Go to **Finance → Payout accounts** → click **Connect / Create Payout Account**.
2. Complete Stripe Connect Express onboarding as an **Individual / Sole Proprietor in Canada** (or Canadian business if incorporated) using your Canadian photo ID.
3. Link your Canadian bank account:
   - **Standard Canadian CAD chequing account:** works directly via EFT (Stripe auto-converts USD → CAD).
   - **Optional FX tip:** A **Wise USD** account or compatible Canadian USD account reduces USD → CAD conversion spreads once volume grows.
4. **Pricing tier:** Stay on **Starter** (`$0/mo`, `5% + $0.50` per sale; `+1.5%` on non-US cards) at launch. Switch to **Pro** (`$20/mo`, `3.8% + $0.40`) only after crossing `~$1,380 USD/mo`.
5. **Canadian tax reminder:** Polar handles *global sales tax / VAT / Canadian GST & HST* automatically as Merchant of Record. You still report net payout income on your Canadian income tax return (e.g., Form `T2125` for sole proprietors) using CSV exports from **Finance → Payouts**.

### 2.3 Create the Shared License Keys Benefit
1. Go to **Catalog → Benefits → New Benefit → License Keys**.
2. Fill in:
   - **Description:** `CueDeck Desktop v3.x License`
   - **Visibility:** **Visible** *(Hidden is the default, and it hides the key from customers)*
   - **Key Prefix:** `CUEDECK` *(Polar adds the hyphen itself)*
   - **Limit Activations:** `2` *(home studio desktop + gig laptop)*
   - **Enable Customer Self-Service Deactivation:** **ON**
   - **Expiration:** **Never** *(one-time lifetime v3.x license)*
3. Click **Create**, open the benefit, and copy its UUID → save as `POLAR_BENEFIT_ID`.

### 2.4 Create Products & Founding 100 Checkout Link
1. **Product 1 — Founding 100 (Live at Launch):**
   - Go to **Catalog → Products → New Product**.
   - **Name:** `CueDeck Desktop — Founding 100`
   - **Billing Type:** **One-time purchase**
   - **Price:** **`$49 USD`**
   - **Benefits:** Attach your shared **`CueDeck Desktop v3.x License`** benefit.
   - **Confirmation / Receipt Message** (paste and replace `<YOUR_DOMAIN>` and `<POLAR_ORG_SLUG>`):
     ```text
     Welcome to CueDeck Founding 100!

     1. Copy your CUEDECK-... license key from this receipt.
     2. Download CueDeck Desktop (macOS, Windows, Linux): https://<YOUR_DOMAIN>/download
     3. Open CueDeck and paste your key to unlock (up to 2 machines, 14-day offline gig mode).
     4. Quick MIDI tip: Close Serato DJ / rekordbox before plugging in your USB controller so CueDeck claims MIDI cleanly.

     Manage devices & invoices anytime: https://polar.sh/<POLAR_ORG_SLUG>/portal
     Questions? Reply or email support@<YOUR_DOMAIN>
     ```
   - Save the product.
2. **Create the Hosted Checkout Link for Founding 100:**
   - Go to **Sales / Products → Checkout Links → Create Checkout Link**.
   - Select **`CueDeck Desktop — Founding 100`**.
   - **Success URL:** `https://<YOUR_DOMAIN>/download` *(sends buyers straight to the Download Portal right after payment!)*
   - Allow discount codes: **ON** *(lets you run a 100%-off internal test or creator promo codes later)*.
   - Click **Create** and copy the generated link (looks like `https://buy.polar.sh/polar_cl_...`) → save as `VITE_POLAR_CHECKOUT_URL`.
3. **Product 2 — Standard (Hidden until Founding 100 Sells Out):**
   - Create a second one-time product: **`CueDeck Desktop — Standard`** at **`$99 USD`**.
   - Attach the **exact same** `CueDeck Desktop v3.x License` benefit so the Worker and desktop app accept keys from both products with zero code changes.
   - Leave archived/unlisted until 100 Founding copies sell (then swap `VITE_POLAR_CHECKOUT_URL` and redeploy).

### 2.5 Create Organization Access Token (For Cloudflare Worker Only)
1. Go to **Settings → Developers → Tokens → Create Token** (Organization Access Token).
2. Name: `cuedeck-web-download-worker`.
3. **CRITICAL SCOPE:** Enable **`license_keys:write`** *(Polar's `POST /v1/license-keys/validate` requires `license_keys:write`; `license_keys:read` alone returns `403 Forbidden`)*.
4. Copy the generated `polar_oat_...` token into your password manager → save as `POLAR_ACCESS_TOKEN`.

### 2.6 Generate 1 Internal Test License Key
- Option A (fastest): Go to **Sales → Discounts → Create Discount** (`100% off`, max redemptions `2`, code e.g. `FOUNDER-TEST`), run through your own checkout link with your email to verify the entire buyer experience + receipt email, and copy the real `CUEDECK-...` key it issues.
- Option B: Open **Catalog → Benefits → CueDeck Desktop v3.x License → License Keys** and grant/inspect a test key directly.
- Save this key as `POLAR_TEST_KEY`.

---

## Phase 3 — Kick Off Desktop Installer Build with Your Real Polar Org ID (~3 min active)

> **Why do this BEFORE Cloudflare R2?**
> The earlier `v3.1.1` installers were built before your Polar organization existed, so `POLAR_ORGANIZATION_ID` wasn't compiled into the desktop binary yet. Setting these 4 public GitHub Actions **Variables** now and triggering `build-desktop.yml` rebuilds all 5 `v3.1.1` installers **in the background (~5–7 min)** while you finish Phases 4 and 5!

### 3.1 Set the 4 Public GitHub Actions Variables (`cuedeck-dj-academy`)
Run in your terminal (replace the 4 placeholder values — these are **public** IDs, NOT secrets):

```bash
gh variable set POLAR_ORGANIZATION_ID    -R Tushar-Pingle/cuedeck-dj-academy --body "<POLAR_ORGANIZATION_ID>"
gh variable set POLAR_LICENSE_BENEFIT_ID -R Tushar-Pingle/cuedeck-dj-academy --body "<POLAR_BENEFIT_ID>"
gh variable set CUEDECK_PURCHASE_URL     -R Tushar-Pingle/cuedeck-dj-academy --body "https://<YOUR_DOMAIN>/#pricing"
gh variable set CUEDECK_PORTAL_URL       -R Tushar-Pingle/cuedeck-dj-academy --body "https://polar.sh/<POLAR_ORG_SLUG>/portal"

# Verify all 4 variables are saved (and confirm desktop repo is strictly private)
gh variable list -R Tushar-Pingle/cuedeck-dj-academy
gh repo view Tushar-Pingle/cuedeck-dj-academy --json isPrivate
```

*(Note the variable name difference: desktop CI uses `POLAR_LICENSE_BENEFIT_ID`, while the Cloudflare Worker uses `POLAR_BENEFIT_ID`.)*

### 3.2 Trigger the Background Desktop Build (All 5 Installers)
```bash
gh workflow run build-desktop.yml -R Tushar-Pingle/cuedeck-dj-academy
gh run list -R Tushar-Pingle/cuedeck-dj-academy -L 1
```
Leave it running in GitHub Actions and move straight to **Phase 4**!

---

## Phase 4 — Set Up Private R2, Worker Secrets & Deploy `cuedeck-web` (~12 min)

Run all commands below from inside your local `cuedeck-web` repository folder.

### 4.1 Log In to Wrangler & Create Private R2 Bucket
```bash
npx wrangler login
npx wrangler r2 bucket create cuedeck-installers
```

**Mandatory Security Check (Cloudflare Dashboard):**
1. Open **Cloudflare Dashboard → R2 Object Storage → `cuedeck-installers` → Settings**.
2. Confirm **`r2.dev` Public Development URL** is **Disabled**.
3. Confirm **Custom Domains** on the R2 bucket is **empty** (installers must ONLY be served via 5-minute presigned URLs after Polar key verification).

### 4.2 Create Scoped R2 S3 API Token (Least Privilege)
1. In **Cloudflare Dashboard → R2 Object Storage → Overview**, copy your **Account ID** → save as `R2_ACCOUNT_ID`.
2. Click **Manage R2 API Tokens → Create API Token**:
   - **Token Name:** `cuedeck-web-r2-presigner`
   - **Permissions:** **`Object Read Only`**
   - **Specify Bucket(s):** **`cuedeck-installers`** only
   - Click **Create API Token**.
3. Copy **Access Key ID** (`R2_ACCESS_KEY_ID`) and **Secret Access Key** (`R2_SECRET_ACCESS_KEY`) immediately into your password manager.

### 4.3 Upload All 6 Worker Secrets to Cloudflare
> **Shortest working setup:** `POLAR_ORGANIZATION_ID` and `POLAR_BENEFIT_ID` are public IDs and already live in `wrangler.toml`, so do not add them as secrets. The only secret you need is `DOWNLOAD_SIGNING_SECRET` (a long random string): keys are then checked through Polar's public endpoint, and downloads go through the Worker with 5-minute signed links. The Polar token and the R2 keys below are optional.

Run each command and paste the value from your scratchpad when prompted (**never commit these files or keys**):

```bash
npx wrangler secret put DOWNLOAD_SIGNING_SECRET
# Optional:
npx wrangler secret put POLAR_ACCESS_TOKEN
npx wrangler secret put R2_ACCOUNT_ID
npx wrangler secret put R2_ACCESS_KEY_ID
npx wrangler secret put R2_SECRET_ACCESS_KEY
```

### 4.4 Configure Public Frontend URLs & Deploy `cuedeck-web`
Create a local, **gitignored** `.env.production` inside `cuedeck-web`:

```bash
cat <<'EOF' > .env.production
VITE_POLAR_CHECKOUT_URL=https://buy.polar.sh/polar_cl_<YOUR_FOUNDING_100_ID>
VITE_POLAR_PORTAL_URL=https://polar.sh/<POLAR_ORG_SLUG>/portal
EOF
```

Verify `.env.production` is gitignored (`git status` must NOT list it), then run all gates and deploy:

```bash
git status --short
npm run typecheck
npm test
npm run deploy
```

`npm run deploy` runs `vite build && wrangler deploy`, bundling your static site + images from `./dist` and deploying `worker/index.ts` globally on Cloudflare's edge.

---

## Phase 5 — Connect Your Cloudflare Registrar Custom Domain (~5 min)

Because your domain is on Cloudflare Registrar, connecting it to `cuedeck-web` takes under 5 minutes with automatic DNS + SSL provisioning.

### 5.1 Attach Apex Domain (`<YOUR_DOMAIN>`) to the Worker
1. Open **Cloudflare Dashboard → Workers & Pages → `cuedeck-web`**.
2. Open the **Domains** tab *(or **Settings → Domains & Routes**)*.
3. Click **Add → Custom Domain**, enter `<YOUR_DOMAIN>` (e.g., `cuedeck.app`), and click **Add Custom Domain**.
4. Cloudflare automatically creates the DNS record and provisions the Edge SSL certificate (usually active within 30–90 seconds).

### 5.2 Redirect `www.<YOUR_DOMAIN>` → `<YOUR_DOMAIN>` (Canonical Apex)
1. Add a proxied DNS record so `www` resolves to Cloudflare:
   - Go to **Account Home → `<YOUR_DOMAIN>` → DNS → Records → Add record**.
   - **Type:** `AAAA`, **Name:** `www`, **IPv6 address:** `100::`, **Proxy status:** **Proxied (Orange Cloud)** → **Save**.
2. Create the 301 Redirect Rule:
   - Go to **Rules → Overview → Create rule → Redirect Rule** (use the built-in template **"Redirect from WWW to root"**).
   - **When incoming requests match:** Hostname equals `www.<YOUR_DOMAIN>`
   - **Then:** Dynamic redirect to `concat("https://<YOUR_DOMAIN>", http.request.uri.path)` with **Status Code `301`** and **Preserve query string** checked → **Deploy**.

### 5.3 Verify SSL/TLS & HTTPS Security
1. Open **`<YOUR_DOMAIN>` → SSL/TLS → Overview** → confirm encryption mode is **Full (Strict)**.
2. Open **SSL/TLS → Edge Certificates** → confirm **Always Use HTTPS** is **ON**.

---

## Phase 6 — Upload the Newly Built Desktop Installers to Private R2 (~5 min)

By now, the GitHub Actions run you kicked off in **Phase 3** should be green!

### 6.1 Check Build Status & Download All 5 Fresh `v3.1.1` Installers
```bash
# 1. Confirm the latest build-desktop.yml run finished with status "completed / success"
gh run list -R Tushar-Pingle/cuedeck-dj-academy -L 3

# 2. Download all 3 OS artifact bundles (replace <RUN_ID> with the green run's numeric ID)
rm -rf ./tmp-release && mkdir -p ./tmp-release
gh run download <RUN_ID> -R Tushar-Pingle/cuedeck-dj-academy -D ./tmp-release

# 3. Flatten artifacts into ./tmp-release and verify all 5 exact filenames are present
mv ./tmp-release/cuedeck-*/* ./tmp-release/
ls -lh ./tmp-release
```

Confirm these **5 exact filenames** exist inside `./tmp-release`:
- `CueDeck-3.1.1-arm64.dmg`
- `CueDeck-3.1.1-x64.dmg`
- `CueDeck.Setup.3.1.1.exe`
- `CueDeck.3.1.1.exe`
- `CueDeck-3.1.1.AppImage`

### 6.2 Upload All 5 Installers to Private R2 (`--remote`)
```bash
npx wrangler r2 object put cuedeck-installers/releases/v3.1.1/CueDeck-3.1.1-arm64.dmg --file ./tmp-release/CueDeck-3.1.1-arm64.dmg --remote
npx wrangler r2 object put cuedeck-installers/releases/v3.1.1/CueDeck-3.1.1-x64.dmg   --file ./tmp-release/CueDeck-3.1.1-x64.dmg   --remote
npx wrangler r2 object put cuedeck-installers/releases/v3.1.1/CueDeck.Setup.3.1.1.exe --file ./tmp-release/CueDeck.Setup.3.1.1.exe --remote
npx wrangler r2 object put cuedeck-installers/releases/v3.1.1/CueDeck.3.1.1.exe       --file ./tmp-release/CueDeck.3.1.1.exe       --remote
npx wrangler r2 object put cuedeck-installers/releases/v3.1.1/CueDeck-3.1.1.AppImage  --file ./tmp-release/CueDeck-3.1.1.AppImage  --remote

# Optional: also refresh the private GitHub v3.1.1 Release assets so GitHub & R2 stay identical
gh release upload v3.1.1 ./tmp-release/CueDeck-* ./tmp-release/CueDeck.* \
  -R Tushar-Pingle/cuedeck-dj-academy --clobber

# Clean up temporary local installers
rm -rf ./tmp-release
```

---

## Phase 7 — Complete Live End-to-End Smoke Test (~5 min)

Replace `<YOUR_DOMAIN>` and `<POLAR_TEST_KEY>` with your live values and run every check below:

### 7.1 Domain, Redirect, Health & API Checks
```bash
# 1. Apex HTTPS loads (expect HTTP/2 200)
curl -I -sS https://<YOUR_DOMAIN>/

# 2. www redirects 301 to apex (expect 301 -> https://<YOUR_DOMAIN>/)
curl -I -sS https://www.<YOUR_DOMAIN>/

# 3. Worker health check (expect 200, {"ok":true,"service":"cuedeck-web","version":"3.1.1"})
curl -sS https://<YOUR_DOMAIN>/api/health

# 4. Invalid key rejected cleanly (expect HTTP 401)
curl -i -sS -X POST https://<YOUR_DOMAIN>/api/license/status \
  -H "Content-Type: application/json" \
  -d '{"licenseKey":"INVALID-KEY-0000"}'

# 5. Valid test key unlocks all 5 platforms (expect HTTP 200)
curl -sS -X POST https://<YOUR_DOMAIN>/api/license/status \
  -H "Content-Type: application/json" \
  -d '{"licenseKey":"<POLAR_TEST_KEY>"}'

# 6. Mint a 5-minute presigned R2 URL (expect HTTP 200, expiresInSeconds: 300)
curl -sS -X POST https://<YOUR_DOMAIN>/api/download \
  -H "Content-Type: application/json" \
  -d '{"licenseKey":"<POLAR_TEST_KEY>","platform":"mac-arm64"}'
```

### 7.2 Presigned R2 Expiry & Private Bucket Verification
- [ ] Copy the returned `downloadUrl` (must use `<accountId>.r2.cloudflarestorage.com` with `X-Amz-Expires=300`).
- [ ] Verify immediate download headers (`200 OK` + `Content-Disposition: attachment; filename="CueDeck-3.1.1-arm64.dmg"`):
  ```bash
  curl -I "<DOWNLOAD_URL>"
  ```
- [ ] Wait **5 minutes + 10 seconds** and re-run `curl -I "<DOWNLOAD_URL>"` → confirm **`403 Forbidden`** (`Request has expired`).

### 7.3 Real Browser & Desktop Round-Trip
- [ ] Open `https://<YOUR_DOMAIN>` in an incognito browser:
  - Click through all 4 Hero app screens and all 5 Controller cards.
  - Click **Get Founding 100 · $49** → confirm it opens your real Polar.sh `$49 USD` checkout page.
  - Click **Manage License & Devices** in the footer → confirm it opens `https://polar.sh/<POLAR_ORG_SLUG>/portal`.
- [ ] Open `https://<YOUR_DOMAIN>/download` directly (tests SPA routing):
  - Enter `<POLAR_TEST_KEY>` → verify **License Verified · v3.1.1** unlocks all 5 OS cards.
  - Click **Get Download Link** for your OS → verify the 5-minute countdown appears and the real binary downloads cleanly.
- [ ] Install and launch the downloaded CueDeck Desktop app:
  - Activate with `<POLAR_TEST_KEY>` → confirm app unlocks and survives offline mode (Wi-Fi off).
  - Test two-step deactivation in CueDeck **Settings → License & Devices** (or in `https://polar.sh/<POLAR_ORG_SLUG>/portal`) and verify the activation slot frees up in Polar Dashboard.

**Once all boxes above pass — you are LIVE and ready to accept real Founding 100 orders!**

---

## Publishing Future Desktop Releases (`vX.Y.Z`)

When you ship a future update (e.g., `v3.2.0`):
1. Bump `"version"` in `cuedeck-dj-academy/package.json`, commit, and push to `origin/main`.
2. Per `ADR-008`, create the remote desktop tag via GitHub API (not bare `git push`):
   ```bash
   gh api repos/Tushar-Pingle/cuedeck-dj-academy/git/refs \
     -f ref=refs/tags/vX.Y.Z \
     -f sha=$(git -C /path/to/cuedeck-dj-academy rev-parse HEAD)
   ```
3. Wait for all 4 CI jobs (`macos-latest`, `windows-latest`, `ubuntu-latest`, `release`) to turn green.
4. Download `vX.Y.Z` release assets (`gh release download vX.Y.Z -R Tushar-Pingle/cuedeck-dj-academy -D ./tmp-release`) and upload all 5 to `cuedeck-installers/releases/vX.Y.Z/<file>` with `--remote`.
5. Bump version strings in `cuedeck-web` (3 places — `HeroSection.tsx` automatically follows `siteData.ts`):
   - `wrangler.toml` → `CUEDECK_RELEASE_VERSION = "X.Y.Z"`
   - `worker/platforms.ts` → `DEFAULT_RELEASE_VERSION = 'X.Y.Z'`
   - `src/data/siteData.ts` → `DEFAULT_RELEASE_VERSION = 'X.Y.Z'`
6. Run `npm run typecheck && npm test && npm run deploy` in `cuedeck-web`, then smoke-test `/api/health` and `/api/download`.

---

## Post-Launch Code Signing Roadmap (Fund From First 4–5 Sales)

> **Phasing (`ADR-005`):** Launch unsigned (`$0` upfront) for early adopters, then activate Apple & Microsoft code signing out of your first **4–5 Founding 100 sales**.

### A. Apple Developer Program & macOS Notarization (`$99 USD/yr`)
*Required for public scale because macOS Sequoia (15+) removed the Right-Click → Open bypass for unsigned apps.*

1. **Enroll (Canada Individual):** Enable 2FA on your Apple Account → download the **Apple Developer** app → apply as an **Individual in Canada** with Canadian photo ID (`$99 USD/yr`). Note your 10-character **Team ID** under `developer.apple.com/account → Membership details`.
2. **Generate `Developer ID Application` `.p12` (on a Mac):**
   - **Keychain Access → Certificate Assistant → Request a Certificate From a Certificate Authority...** → save `.certSigningRequest`.
   - Upload to `developer.apple.com → Certificates → + → Developer ID Application`, download `.cer`, double-click to import into **login** keychain.
   - Select both certificate + private key → **Export 2 items...** as `Certificates.p12` with a strong password, then encode:
     ```bash
     base64 -i Certificates.p12 | pbcopy
     ```
3. **Create App-Specific Password:** At [account.apple.com](https://account.apple.com) → **Sign-In and Security → App-Specific Passwords → Generate** (`cuedeck-github-notarize`).
4. **Add 5 GitHub Actions Secrets** in `Tushar-Pingle/cuedeck-dj-academy`:
   - `CSC_LINK`, `CSC_KEY_PASSWORD`, `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`
5. **Enable in Desktop Config:** Add `build/entitlements.mac.plist` (`allow-jit`, `allow-unsigned-executable-memory`, `disable-library-validation`, `device.audio-input`), set `hardenedRuntime: true` and `notarize: true` in `electron-builder.yml`, and pass the 5 secrets to `npm run dist:mac` in `.github/workflows/build-desktop.yml` (removing `CSC_IDENTITY_AUTO_DISCOVERY: 'false'` on `macos-latest`).
6. **Verify signed `.dmg`:**
   ```bash
   codesign --verify --deep --strict --verbose=2 "/Volumes/CueDeck/CueDeck.app"
   spctl --assess --type execute --verbose "/Volumes/CueDeck/CueDeck.app"
   xcrun stapler validate "CueDeck-X.Y.Z-arm64.dmg"
   ```

### B. Microsoft Azure Artifact Signing (`$9.99 USD/mo`)
*Available for Canadian self-employed individuals on Basic SKU (`$9.99 USD/mo`, 5,000 signatures/mo) — no USB hardware token. It does **not** give instant SmartScreen trust: Microsoft says reputation builds over several weeks and hundreds of clean installs, but it then carries over to new versions signed by the same publisher. EV certificates no longer skip this either.*

1. **Azure Setup (Canada Individual):** Create a Pay-As-You-Go Azure subscription whose billing account type is **Individual**, with legal name and address exactly matching your photo ID → register `Microsoft.CodeSigning` provider → create an **Artifact Signing Account** (Basic SKU, `East US` or `North Central US`).
2. **Identity Validation & Certificate Profile:** Assign yourself the **Artifact Signing Identity Verifier** role (allow 1–30 business days for validation). Run **Identity Validation → New Validation → Individual** (Canadian residential address + photo ID + liveness check). Once **Completed**, create a **Public Trust** Certificate Profile and note your **Endpoint URL**, **Account Name**, **Certificate Profile Name**, and **Publisher CN**.
3. **Entra ID Service Principal:** Create App Registration `cuedeck-github-signing`, note `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, create a Client Secret (`AZURE_CLIENT_SECRET`), and assign the **`Artifact Signing Certificate Profile Signer`** IAM role on your Artifact Signing Account.
4. **Add 3 GitHub Actions Secrets** in `Tushar-Pingle/cuedeck-dj-academy`: `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`.
5. **Turn signing on:** Add 3 GitHub Actions **Variables** in the same repo: `AZURE_SIGNING_ENDPOINT` (e.g. `https://eus.codesigning.azure.net`), `AZURE_SIGNING_ACCOUNT`, `AZURE_SIGNING_PROFILE`. `build-desktop.yml` then signs and verifies the Windows installers. Do not add `publisherName` to `azureSignOptions`: the pinned electron-builder 25.1.8 passes it to the signing command as an unknown option.
6. **Verify signed `.exe` (PowerShell):**
   ```powershell
   Get-AuthenticodeSignature .\CueDeck.Setup.X.Y.Z.exe | Format-List Status, SignerCertificate
   signtool verify /pa /v .\CueDeck.Setup.X.Y.Z.exe
   ```

---

## Master Go / No-Go Launch Checklist

- [ ] **Domain & Email:** `<YOUR_DOMAIN>` registered on Cloudflare Registrar, `www.<YOUR_DOMAIN>` 301 redirects to apex, SSL **Full (Strict)**, `support@<YOUR_DOMAIN>` forwarding tested
- [ ] **Polar.sh:** Canada KYC submitted & payout bank linked; shared `CUEDECK-` License Keys benefit (`limit_activations = 2`, self-service deactivation ON); `$49` Founding 100 checkout link (`https://buy.polar.sh/polar_cl_...`) live; `$99` Standard hidden; OAT created with **`license_keys:write`** scope
- [ ] **Cloudflare R2 & Worker:** Private `cuedeck-installers` bucket has `r2.dev` **Disabled**; all 5 rebuilt `v3.1.1` installers uploaded to `releases/v3.1.1/<file>`; all 6 Worker secrets set; `cuedeck-web` deployed with `.env.production`
- [ ] **Desktop App (`cuedeck-dj-academy`):** Repo confirmed **private**; all 4 public GitHub Actions **Variables** set (`POLAR_ORGANIZATION_ID`, `POLAR_LICENSE_BENEFIT_ID`, `CUEDECK_PURCHASE_URL`, `CUEDECK_PORTAL_URL`); rebuilt `v3.1.1` desktop binary activates and deactivates cleanly with `<POLAR_TEST_KEY>`
- [ ] **Live QA Verified:** Valid key mints 300s R2 link (`200`), invalid key returns `401`, signed R2 URL returns `403` after 5 minutes, zero secrets in Git, trademark-safe copy verified
