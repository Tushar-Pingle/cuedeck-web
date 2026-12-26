# CueDeck — Launch & Operations Runbook (Canada)

Step-by-step operator checklist for deploying **Polar.sh** billing/licensing, **Cloudflare Workers + private R2** gated downloads, and phased **macOS / Windows code signing** from Canada.

> **Security rule:** Never commit real secrets, `.env.production`, `.dev.vars`, Polar tokens, R2 S3 keys, `.p12` certificates, or passwords to Git. Keep `Tushar-Pingle/cuedeck-dj-academy` strictly **private** (`ADR-002`) and use **Polar.sh** exclusively (`ADR-003` — do not use Lemon Squeezy).

---

## 0. Configuration & Secret Separation Map

Verify every variable lives in the **exact** right place before running commands.

| Surface | Key Name | Visibility | Where It Is Used |
| --- | --- | --- | --- |
| `cuedeck-web` frontend (`.env.local` / build env) | `VITE_POLAR_CHECKOUT_URL` | **Public** (bundled into browser) | `src/components/PricingSection.tsx` checkout button |
| `cuedeck-web` frontend (`.env.local` / build env) | `VITE_POLAR_PORTAL_URL` | **Public** (bundled into browser) | Customer self-service portal links |
| `cuedeck-web` `wrangler.toml` `[vars]` | `CUEDECK_RELEASE_VERSION` | **Public** | Currently `"3.1.1"` — selects R2 key `releases/v<ver>/<file>` |
| `cuedeck-web` `wrangler.toml` `[vars]` | `POLAR_API_BASE` | **Public** | `"https://api.polar.sh"` |
| `cuedeck-web` `wrangler.toml` `[vars]` | `R2_BUCKET_NAME` | **Public** | `"cuedeck-installers"` |
| `cuedeck-web` `wrangler.toml` `[[r2_buckets]]` | `INSTALLERS_BUCKET` | **Binding** | Private R2 bucket `"cuedeck-installers"` |
| `cuedeck-web` Worker Secrets (`wrangler secret put`) | `POLAR_ORGANIZATION_ID` | **Secret** | Polar org scope for `/api/license/status` & `/api/download` |
| `cuedeck-web` Worker Secrets (`wrangler secret put`) | `POLAR_ACCESS_TOKEN` | **Secret** | Enables authenticated `POST /v1/license-keys/validate` |
| `cuedeck-web` Worker Secrets (`wrangler secret put`) | `POLAR_BENEFIT_ID` | **Secret** | Rejects keys from unrelated Polar benefits |
| `cuedeck-web` Worker Secrets (`wrangler secret put`) | `R2_ACCOUNT_ID` | **Secret** | AWS SigV4 R2 presigner host `<accountId>.r2.cloudflarestorage.com` |
| `cuedeck-web` Worker Secrets (`wrangler secret put`) | `R2_ACCESS_KEY_ID` | **Secret** | Scoped R2 Object Read Only S3 key ID |
| `cuedeck-web` Worker Secrets (`wrangler secret put`) | `R2_SECRET_ACCESS_KEY` | **Secret** | Scoped R2 Object Read Only S3 secret |
| `cuedeck-web` Worker Secrets (optional fallback) | `DOWNLOAD_SIGNING_SECRET` | **Secret** (min 16 chars) | HMAC fallback token for `GET /api/download/file` |
| `cuedeck-dj-academy` **GitHub Actions Variables** | `POLAR_LICENSE_API_BASE` | **Public** (compiled in) | Optional override (default `https://api.polar.sh/v1/customer-portal/license-keys`) |
| `cuedeck-dj-academy` **GitHub Actions Variables** | `POLAR_ORGANIZATION_ID` | **Public** (compiled in) | Required by `electron/licenseManager.ts` for direct Polar calls |
| `cuedeck-dj-academy` **GitHub Actions Variables** | `POLAR_LICENSE_BENEFIT_ID` | **Public** (compiled in) | **Note:** named `POLAR_LICENSE_BENEFIT_ID` in desktop CI (vs `POLAR_BENEFIT_ID` in Worker) |
| `cuedeck-dj-academy` **GitHub Actions Variables** | `CUEDECK_PURCHASE_URL` | **Public** (compiled in) | Default `https://cuedeck.app/#pricing` |
| `cuedeck-dj-academy` **GitHub Actions Variables** | `CUEDECK_PORTAL_URL` | **Public** (compiled in) | Default `https://polar.sh/purchases` |
| `cuedeck-dj-academy` **GitHub Actions Secrets** (macOS) | `CSC_LINK`, `CSC_KEY_PASSWORD`, `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID` | **Secret** | Section 3 (Apple Developer notarization) |
| `cuedeck-dj-academy` **GitHub Actions Secrets** (Windows) | `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET` | **Secret** | Section 4 (Azure Artifact Signing) |

> **Why zero Polar tokens live in the desktop app:** `scripts/build-electron.mjs` explicitly forbids `POLAR_ACCESS_TOKEN`, `polar_oat_*`, and `sk-ant-*` in `dist-electron/`. The desktop app calls Polar's **unauthenticated public customer-portal endpoints** (`POST /v1/customer-portal/license-keys/{activate,validate,deactivate}` with `Polar-Version: 2026-10`).

---

## 1. Polar.sh Setup (Canada)

### 1.1 Account, KYC & Payouts
- [ ] Create your organization at [polar.sh](https://polar.sh) (e.g., slug `cuedeck`).
- [ ] Complete identity/KYC verification as an **Individual / Sole Proprietor in Canada** (government ID + payout verification via Stripe Express inside Polar).
- [ ] Connect your payout bank account:
  - Standard **CAD bank account** works directly (automatic FX conversion), *or*
  - **USD account** (e.g., Wise Business/Personal USD details or a Canadian USD account) if you want to minimize USD→CAD conversion spreads.
- [ ] **Fee tier planning:**
  - Stay on **Starter** (`$0/mo`, `5% + $0.50` per sale; `+1.5%` on non-US cards) during launch.
  - Upgrade to **Pro** (`$20/mo`, `3.8% + $0.40`) once monthly gross volume crosses roughly **`~$1,380 USD/mo`**.
- [ ] **Canadian tax note:** Polar acts as **Merchant of Record** and handles global GST/HST/VAT/US sales tax collection and remittance on every checkout. Export monthly payout statements from Polar for your Canadian sole-proprietor income tax filing (`T2125`).

### 1.2 Create the Shared License Keys Benefit
- [ ] Go to **Benefits → New Benefit → License Keys**.
- [ ] Description: `CueDeck Desktop v3.x License`
- [ ] Key prefix: `CUEDECK-` (recommended)
- [ ] **Limit activations:** **`2`** (studio desktop + gig laptop)
- [ ] **Enable customer self-service deactivation:** **ON** (lets buyers unlink an old laptop from `https://polar.sh/purchases` or directly inside CueDeck Settings).
- [ ] **Expiration:** **Never** (one-time license).
- [ ] Save and record:
  - `Organization ID` (UUID from Settings)
  - `Benefit ID` (UUID of this License Keys benefit)

### 1.3 Create Products (Founding 100 & Standard)
- [ ] **Product 1 — Founding 100 (Live at Launch):**
  - Name: `CueDeck Desktop — Founding 100`
  - Pricing: **One-time `$49 USD`**
  - Cap / track quantity: **100 sales**
  - Attached Benefit: the **shared** `CueDeck Desktop v3.x License` benefit above.
  - Confirmation / receipt message: include the Download Portal link (`https://<your-domain>/download`), the customer portal URL (`https://polar.sh/purchases`), and a brief note on closing Serato/rekordbox before USB MIDI detection (+ first-launch OS steps while bootstrap builds are unsigned).
  - Copy its hosted Checkout Link URL → save for `VITE_POLAR_CHECKOUT_URL`.
- [ ] **Product 2 — Standard (Hidden until Founding 100 Closes):**
  - Name: `CueDeck Desktop — Standard`
  - Pricing: **One-time `$99 USD`**
  - Attached Benefit: **exact same** `CueDeck Desktop v3.x License` benefit (so Worker & desktop app accept keys from both tiers with zero code changes).
  - Leave archived/unlisted until Founding 100 hits 100 sales.

### 1.4 Generate Organization Access Token (Worker Only)
- [ ] Go to **Settings → Developers → Tokens → Create Token** (organization-scoped, license validation read/validate permission).
- [ ] Store securely in your password manager — **never** paste into Git or `cuedeck-dj-academy`.
- [ ] How validation behaves in `cuedeck-web/worker/polar.ts`:
  - With `POLAR_ACCESS_TOKEN` set → calls `POST https://api.polar.sh/v1/license-keys/validate` with `Authorization: Bearer <token>` and `Polar-Version: 2026-10`.
  - Without `POLAR_ACCESS_TOKEN` → falls back to `POST https://api.polar.sh/v1/customer-portal/license-keys/validate`.

### 1.5 Wire Public Polar IDs into Desktop CI (`cuedeck-dj-academy`)
- [ ] Open `Tushar-Pingle/cuedeck-dj-academy → Settings → Secrets and variables → Actions → Variables` (**Variables**, not Secrets — these are public IDs baked into the main process bundle).
- [ ] Add:
  - `POLAR_ORGANIZATION_ID` = `<your Polar org UUID>`
  - `POLAR_LICENSE_BENEFIT_ID` = `<your shared License Keys benefit UUID>`
  - `CUEDECK_PURCHASE_URL` = `https://<your-domain>/#pricing`
  - `CUEDECK_PORTAL_URL` = `https://polar.sh/purchases`
  - *(Optional)* `POLAR_LICENSE_API_BASE` = `https://api.polar.sh/v1/customer-portal/license-keys`
- [ ] **Important:** `electron/licenseManager.ts` requires `POLAR_ORGANIZATION_ID` for direct `polar.sh` activation. After setting these variables, tag a new release (e.g. `v3.1.2` via `gh api`, see Section 2.6) or re-run `.github/workflows/build-desktop.yml` so production installers bake them in.

### 1.6 Create a Test License Key
- [ ] Create a 100%-off internal test discount code (limit 1–2 uses) or generate a test key directly under **Benefits → License Keys** for Section 2.5 smoke testing.

---

## 2. Cloudflare Workers & Private R2 Setup

### 2.1 Create Private R2 Bucket & Verify Public Access Is Disabled
- [ ] Log in to Cloudflare from `cuedeck-web`:
  ```bash
  npx wrangler login
  ```
- [ ] Create the private bucket matching `wrangler.toml`:
  ```bash
  npx wrangler r2 bucket create cuedeck-installers
  ```
- [ ] **Mandatory Security Check:** In **Cloudflare Dashboard → R2 → `cuedeck-installers` → Settings**:
  - Confirm **`r2.dev` Public Development URL** is **Disabled**.
  - Confirm **Public Custom Domains** list is **empty**.

### 2.2 Create Scoped R2 S3 API Token
- [ ] Go to **Cloudflare Dashboard → R2 → Manage R2 API Tokens → Create API Token**.
- [ ] Permission: **Object Read Only**
- [ ] Specify bucket: **`cuedeck-installers`** only (least privilege).
- [ ] Record securely:
  - `R2_ACCOUNT_ID` (Cloudflare Account ID from R2 overview)
  - `R2_ACCESS_KEY_ID`
  - `R2_SECRET_ACCESS_KEY`

### 2.3 Upload Release Installers from Private GitHub Releases
`worker/platforms.ts` maps platform IDs to exact R2 object keys: `releases/v<VERSION>/<FILENAME>`.

For current release **`v3.1.1`**:

```bash
# 1. Download all 5 installers from the private desktop repo release
mkdir -p ./tmp-release
gh release download v3.1.1 \
  -R Tushar-Pingle/cuedeck-dj-academy \
  -D ./tmp-release

# 2. Verify all 5 files are present
ls -lh ./tmp-release

# 3. Upload each installer to its exact private R2 object key (--remote writes to production R2)
npx wrangler r2 object put cuedeck-installers/releases/v3.1.1/CueDeck-3.1.1-arm64.dmg --file ./tmp-release/CueDeck-3.1.1-arm64.dmg --remote
npx wrangler r2 object put cuedeck-installers/releases/v3.1.1/CueDeck-3.1.1-x64.dmg   --file ./tmp-release/CueDeck-3.1.1-x64.dmg   --remote
npx wrangler r2 object put cuedeck-installers/releases/v3.1.1/CueDeck.Setup.3.1.1.exe --file ./tmp-release/CueDeck.Setup.3.1.1.exe --remote
npx wrangler r2 object put cuedeck-installers/releases/v3.1.1/CueDeck.3.1.1.exe       --file ./tmp-release/CueDeck.3.1.1.exe       --remote
npx wrangler r2 object put cuedeck-installers/releases/v3.1.1/CueDeck-3.1.1.AppImage  --file ./tmp-release/CueDeck-3.1.1.AppImage  --remote

# 4. Clean up temporary local installers
rm -rf ./tmp-release
```

### 2.4 Set Worker Secrets & Deploy `cuedeck-web`
- [ ] Upload all required secrets into Cloudflare Worker (**never** commit them):
  ```bash
  npx wrangler secret put POLAR_ORGANIZATION_ID
  npx wrangler secret put POLAR_ACCESS_TOKEN
  npx wrangler secret put POLAR_BENEFIT_ID
  npx wrangler secret put R2_ACCOUNT_ID
  npx wrangler secret put R2_ACCESS_KEY_ID
  npx wrangler secret put R2_SECRET_ACCESS_KEY
  # Optional fallback HMAC secret (min 16 random chars) for /api/download/file:
  # npx wrangler secret put DOWNLOAD_SIGNING_SECRET
  ```
- [ ] Create local gitignored `.env.production` (or export in shell) with public frontend URLs:
  ```bash
  VITE_POLAR_CHECKOUT_URL=https://polar.sh/<your-org>/checkout/<founding-100-id>
  VITE_POLAR_PORTAL_URL=https://polar.sh/purchases
  ```
- [ ] Run gates and deploy:
  ```bash
  npm run typecheck
  npm test
  npm run deploy
  ```
  *(Runs `vite build && wrangler deploy`, bundling static assets from `./dist` and Worker routes from `worker/index.ts`.)*
- [ ] Attach custom domain in **Cloudflare Dashboard → Workers & Pages → `cuedeck-web` → Settings → Domains & Routes** (e.g., `cuedeck.app` and/or `www.cuedeck.app`) and confirm SSL/TLS mode is **Full (Strict)**.

### 2.5 End-to-End Smoke Test (`/api/download` + 5-Min Expiry)
Replace `<DOMAIN>` and `<TEST_KEY>` with your real deployed domain and Polar test key:

```bash
# 1. Health check (expect 200, version "3.1.1")
curl -sS https://<DOMAIN>/api/health

# 2. Invalid key rejection (expect 401)
curl -i -sS -X POST https://<DOMAIN>/api/license/status \
  -H "Content-Type: application/json" \
  -d '{"licenseKey":"INVALID-KEY-0000"}'

# 3. Valid test key status (expect 200, all 5 platforms listed)
curl -sS -X POST https://<DOMAIN>/api/license/status \
  -H "Content-Type: application/json" \
  -d '{"licenseKey":"<TEST_KEY>"}'

# 4. Mint signed 5-minute R2 download URL (expect 200, expiresInSeconds: 300)
curl -sS -X POST https://<DOMAIN>/api/download \
  -H "Content-Type: application/json" \
  -d '{"licenseKey":"<TEST_KEY>","platform":"mac-arm64"}'
```

- [ ] Copy the returned `downloadUrl` (host must be `<accountId>.r2.cloudflarestorage.com` with `X-Amz-Expires=300`).
- [ ] Immediately verify download headers (`200 OK` + `Content-Disposition: attachment; filename="CueDeck-3.1.1-arm64.dmg"`):
  ```bash
  curl -I "<DOWNLOAD_URL>"
  ```
- [ ] **Expiry test:** Wait **> 300 seconds (5 minutes + 10s)** and re-run `curl -I "<DOWNLOAD_URL>"` → confirm **`403 Forbidden`** (`Request has expired`).
- [ ] **Browser UI check:** Open `https://<DOMAIN>/download`, unlock with `<TEST_KEY>`, verify the 5-minute countdown renders, and download the installer for your OS.
- [ ] **Desktop round-trip:** Install CueDeck, activate `<TEST_KEY>`, verify unlock survives offline mode, then test two-step deactivation in Settings → **License & Devices** and confirm the activation slot frees up in Polar.

### 2.6 Publishing Future Desktop Releases (`vX.Y.Z`)
- [ ] Per `ADR-008`, create remote desktop tags via GitHub API (not bare `git push`):
  ```bash
  gh api repos/Tushar-Pingle/cuedeck-dj-academy/git/refs \
    -f ref=refs/tags/vX.Y.Z \
    -f sha=$(git -C /path/to/cuedeck-dj-academy rev-parse HEAD)
  ```
- [ ] Wait for all 4 CI jobs (`macos-latest`, `windows-latest`, `ubuntu-latest`, `release`) to turn green.
- [ ] Download & upload all 5 installers to `cuedeck-installers/releases/vX.Y.Z/<file>` (same commands as Section 2.3).
- [ ] Bump version strings in `cuedeck-web`:
  - `wrangler.toml` → `CUEDECK_RELEASE_VERSION = "X.Y.Z"`
  - `worker/platforms.ts` → `DEFAULT_RELEASE_VERSION = 'X.Y.Z'`
  - `src/data/siteData.ts` → `DEFAULT_RELEASE_VERSION = 'X.Y.Z'`
- [ ] Run `npm run typecheck && npm test && npm run deploy` in `cuedeck-web`, then smoke-test `/api/health` and `/api/download`.

---

## 3. Apple Developer Program & macOS Notarization (`$99 USD/yr`)

> **Phasing (`ADR-005`):** Bootstrap unsigned (`$0`) for close friends. Fund Apple Developer Program out of the **first 4–5 Founding Member sales**. Required for public scale because **macOS Sequoia (15+)** removed the *Right-Click → Open* Gatekeeper bypass for unsigned apps.

### 3.1 Canada Individual Enrollment Checklist
- [ ] Apple Account with **Two-Factor Authentication (2FA)** enabled.
- [ ] Download the **Apple Developer** app on iPhone/iPad/Mac and apply as an **Individual** in **Canada**.
- [ ] Have valid Canadian government-issued photo ID ready for identity verification.
- [ ] Pay **$99 USD/yr** annual fee and wait for enrollment approval email (typically 24–48 hours).
- [ ] Note your 10-character **Team ID** at `developer.apple.com/account → Membership details`.

### 3.2 Generate `Developer ID Application` Certificate (`.p12`)
Run on a Mac (one-time setup):
- [ ] Open **Keychain Access → Certificate Assistant → Request a Certificate From a Certificate Authority...**
  - Enter your email, choose **Saved to disk**, save `CertificateSigningRequest.certSigningRequest`.
- [ ] In **developer.apple.com → Certificates, Identifiers & Profiles → Certificates → +**:
  - Choose **Developer ID Application** (for distribution outside the Mac App Store).
  - Upload your `.certSigningRequest`, download `developerID_application.cer`.
- [ ] Double-click `developerID_application.cer` to import it into your **login** keychain.
- [ ] In Keychain Access → My Certificates, expand the certificate, select both the cert and private key → **Export 2 items...** as `Certificates.p12` with a strong export password.
- [ ] Base64-encode the `.p12` (never commit the `.p12` or output text):
  ```bash
  base64 -i Certificates.p12 | pbcopy
  ```

### 3.3 Generate App-Specific Password
- [ ] Visit [account.apple.com](https://account.apple.com) → **Sign-In and Security → App-Specific Passwords → Generate**.
- [ ] Label it `cuedeck-github-notarize` and save the generated `xxxx-xxxx-xxxx-xxxx` password securely.

### 3.4 Add GitHub Actions Secrets (`cuedeck-dj-academy`)
In `Tushar-Pingle/cuedeck-dj-academy → Settings → Secrets and variables → Actions → Secrets`:
- [ ] `CSC_LINK` — base64 string of `Certificates.p12`
- [ ] `CSC_KEY_PASSWORD` — `.p12` export password
- [ ] `APPLE_ID` — Apple Account email
- [ ] `APPLE_APP_SPECIFIC_PASSWORD` — `xxxx-xxxx-xxxx-xxxx`
- [ ] `APPLE_TEAM_ID` — 10-character Team ID

### 3.5 Enable Signing & Notarization in Desktop Config
When ready to activate signing in `cuedeck-dj-academy`:

1. Create `build/entitlements.mac.plist`:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
    <key>com.apple.security.cs.allow-jit</key>
    <true/>
    <key>com.apple.security.cs.allow-unsigned-executable-memory</key>
    <true/>
    <key>com.apple.security.cs.disable-library-validation</key>
    <true/>
    <key>com.apple.security.device.audio-input</key>
    <true/>
  </dict>
</plist>
```

2. Update the `mac:` block in `electron-builder.yml`:
```yaml
mac:
  category: public.app-category.music
  artifactName: ${productName}-${version}-${arch}.${ext}
  hardenedRuntime: true
  gatekeeperAssess: false
  entitlements: build/entitlements.mac.plist
  entitlementsInherit: build/entitlements.mac.plist
  notarize: true
  target:
    - target: dmg
      arch:
        - arm64
        - x64
```

3. Update `.github/workflows/build-desktop.yml`:
   - Remove the unconditional `CSC_IDENTITY_AUTO_DISCOVERY: 'false'` on the `macos-latest` job (or gate it on whether `CSC_LINK` is empty).
   - Pass the 5 Apple secrets to `npm run dist:mac`:
     ```yaml
     env:
       CSC_LINK: ${{ secrets.CSC_LINK }}
       CSC_KEY_PASSWORD: ${{ secrets.CSC_KEY_PASSWORD }}
       APPLE_ID: ${{ secrets.APPLE_ID }}
       APPLE_APP_SPECIFIC_PASSWORD: ${{ secrets.APPLE_APP_SPECIFIC_PASSWORD }}
       APPLE_TEAM_ID: ${{ secrets.APPLE_TEAM_ID }}
     ```

### 3.6 Verify Signed & Notarized `.dmg` on macOS
```bash
# Attach DMG and verify signature + Gatekeeper + stapled notarization ticket
codesign --verify --deep --strict --verbose=2 "/Volumes/CueDeck/CueDeck.app"
spctl --assess --type execute --verbose "/Volumes/CueDeck/CueDeck.app"
xcrun stapler validate "CueDeck-X.Y.Z-arm64.dmg"
```
Expected: `valid on disk`, `accepted (source=Notarized Developer ID)`, and `The validate action worked!`.

---

## 4. Microsoft Azure Artifact Signing (`$9.99 USD/mo`)

> **Phasing (`ADR-005`):** Fund out of the **first 4–5 Founding Member sales**. Microsoft **Azure Artifact Signing** (formerly Trusted Signing) reached GA in 2026 for **US and Canadian self-employed individuals** on the **Basic tier (`$9.99 USD/mo`, 5,000 signatures/month)** — delivering instant Windows SmartScreen reputation without a costly EV hardware USB token.

### 4.1 Canada Individual Identity Validation & Account Setup
- [ ] Create/open a Pay-As-You-Go **Azure subscription** in your own name (Canada billing address).
- [ ] Register the resource provider: **Subscriptions → Resource providers → `Microsoft.CodeSigning` → Register**.
- [ ] Create an **Artifact Signing Account** (choose the **Basic** `$9.99/mo` SKU and nearest supported region, e.g. `East US` or `North Central US` — note the account endpoint URL, e.g. `https://eus.codesigning.azure.net/`).
- [ ] Complete **Identity Validation → New Validation → Individual** (Canadian self-employed developer):
  - Full legal name & Canadian residential address matching your ID.
  - Complete government photo ID + mobile liveness verification via Microsoft's verification partner (typically completes within minutes to 2 business days).
- [ ] Once status is **Completed**, create a **Certificate Profile**:
  - Profile type: **Public Trust**
  - Select your verified Individual identity.
  - Record the exact **Certificate Profile Name**, **Artifact Signing Account Name**, **Endpoint URL**, and **Publisher CN** (displayed in the profile overview).

### 4.2 Entra ID App Registration (Service Principal) for GitHub Actions
- [ ] Go to **Microsoft Entra ID → App registrations → New registration** (e.g., `cuedeck-github-signing`).
- [ ] Record:
  - **Directory (tenant) ID** → `AZURE_TENANT_ID`
  - **Application (client) ID** → `AZURE_CLIENT_ID`
- [ ] Go to **Certificates & secrets → New client secret**, copy the secret **Value** immediately → `AZURE_CLIENT_SECRET` (set a calendar reminder to rotate before expiration!).
- [ ] Open your **Artifact Signing Account → Access control (IAM) → Add role assignment**:
  - Role: **`Artifact Signing Certificate Profile Signer`**
  - Assign to: **`cuedeck-github-signing`** app registration.

### 4.3 Add GitHub Actions Secrets (`cuedeck-dj-academy`)
In `Tushar-Pingle/cuedeck-dj-academy → Settings → Secrets and variables → Actions → Secrets`:
- [ ] `AZURE_TENANT_ID`
- [ ] `AZURE_CLIENT_ID`
- [ ] `AZURE_CLIENT_SECRET`

### 4.4 Enable Windows Signing in Desktop Config
`electron-builder` v25 supports Azure Artifact Signing natively via `win.azureSignOptions`:

1. Update the `win:` block in `electron-builder.yml`:
```yaml
win:
  target:
    - nsis
    - portable
  azureSignOptions:
    publisherName: "CN=<Your Verified Legal Name>"
    endpoint: "https://<region>.codesigning.azure.net/"
    certificateProfileName: "<your-profile-name>"
    codeSigningAccountName: "<your-account-name>"
```

2. In `.github/workflows/build-desktop.yml`, pass the Azure credentials only to the `windows-latest` job when running `npm run dist:win`:
```yaml
env:
  AZURE_TENANT_ID: ${{ secrets.AZURE_TENANT_ID }}
  AZURE_CLIENT_ID: ${{ secrets.AZURE_CLIENT_ID }}
  AZURE_CLIENT_SECRET: ${{ secrets.AZURE_CLIENT_SECRET }}
```
*(Alternative: keep `electron-builder` unsigned during build and sign `release/*.exe` post-build with `azure/artifact-signing-action@v1` before `actions/upload-artifact@v4` if you ever customize signing flags or sign extra helper binaries.)*

### 4.5 Verify Signed Windows Installers
On Windows PowerShell or Developer Command Prompt:
```powershell
Get-AuthenticodeSignature .\CueDeck.Setup.X.Y.Z.exe | Format-List Status, SignerCertificate
signtool verify /pa /v .\CueDeck.Setup.X.Y.Z.exe
```
Expected: `Status : Valid` and `Successfully verified` with your verified publisher name and timestamp.

---

## 5. Pre-Launch Go / No-Go Master Checklist

### Polar.sh
- [ ] Canada KYC approved & payout bank connected
- [ ] Shared License Keys Benefit created (`limit_activations = 2`, self-service deactivation ON)
- [ ] Founding 100 (`$49 USD one-time`, capped at 100) live; Standard (`$99 USD one-time`) ready & hidden
- [ ] Polar receipt email links to `/download` and `https://polar.sh/purchases`

### Cloudflare Workers & Private R2
- [ ] Bucket `cuedeck-installers` created with `r2.dev` public URL **Disabled**
- [ ] All 5 installers for `CUEDECK_RELEASE_VERSION` uploaded to `releases/v<ver>/<file>`
- [ ] All 6 required Worker secrets set (`POLAR_ORGANIZATION_ID`, `POLAR_ACCESS_TOKEN`, `POLAR_BENEFIT_ID`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`)
- [ ] Custom domain live with HTTPS Full (Strict)
- [ ] Smoke test passed: valid key mints 300s URL (`200`), invalid key returns `401`, URL returns `403` after 5 minutes

### Desktop CI (`cuedeck-dj-academy`)
- [ ] Repo confirmed **private** (`gh repo view --json isPrivate`)
- [ ] Public Polar GitHub Actions **Variables** set (`POLAR_ORGANIZATION_ID`, `POLAR_LICENSE_BENEFIT_ID`, `CUEDECK_PURCHASE_URL`, `CUEDECK_PORTAL_URL`)
- [ ] Latest tagged release includes baked-in `POLAR_ORGANIZATION_ID` and passed all 4 CI jobs (`macos-latest`, `windows-latest`, `ubuntu-latest`, `release`)
- [ ] Test key activates and deactivates cleanly inside the installed app

### Website & Security Hygiene (`cuedeck-web`)
- [ ] `VITE_POLAR_CHECKOUT_URL` points to the live `$49` Founding 100 checkout link
- [ ] `npm run typecheck && npm test && npm run build && npx wrangler deploy --dry-run` all green
- [ ] 30s browser mini-demo works on desktop keyboard + degrades gracefully without Web MIDI
- [ ] Zero secrets in Git history, trademark-safe descriptive copy verified
- [ ] First 4–5 sales earmarked to activate **Section 3 (Apple `$99/yr`)** and **Section 4 (Azure `$9.99/mo`)**
