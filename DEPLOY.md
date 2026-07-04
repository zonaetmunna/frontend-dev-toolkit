# Deployment Kit — Frontend Developer Toolkit v1.0.0

Everything you need to publish. **Chrome + Edge use the same package** (`frontend-dev-toolkit-1.0.0.zip`,
already built at the project root). **Firefox needs a separate build** (see the last section).

Rebuild the package any time with:

```bash
npm run build
# then zip the CONTENTS of dist/ (manifest.json must be at the zip root)
```

---

## 0. Pre-submit checklist

- [x] Production build passes (`npm run build`, 0 type errors)
- [x] `manifest.json` at the **root** of the zip
- [x] `version` = 1.0.0 (bump it for every future update)
- [ ] 1–5 screenshots ready (see §2)
- [ ] Privacy policy hosted at a public URL (see §3)
- [ ] Developer account created for each store

---

## 1. Store listing copy (reuse for all three stores)

**Name:** `Frontend Developer Toolkit`

**Summary / short description (≤132 chars):**
> 21 frontend dev tools in one side panel: CSS & font inspector, storage/cookie viewers, JSON/JWT/Base64, hashing, and more.

**Category:** Developer Tools

**Detailed description:**
```
Frontend Developer Toolkit puts 21 everyday web-development utilities in one convenient browser side panel — no more juggling random websites for quick tasks.

INSPECT THE PAGE
• CSS & Font Inspector — click any element to see its computed styles and fonts
• CSS Variable Viewer — list every --custom-property in use
• Flex / Grid Visualizer — outline all flex and grid containers
• Meta / SEO Inspector — title, description, Open Graph, Twitter cards, heading outline
• Page Fonts — every font-family actually rendered, by usage
• Screenshot — capture the visible tab and download it

COLORS
• Color Picker — eyedropper any pixel; convert HEX / RGB / HSL
• Contrast Checker — WCAG AA/AAA pass-fail

STORAGE & DATA
• Web Storage Viewer — read, edit, add, and delete localStorage / sessionStorage
• IndexedDB Viewer — browse databases, stores, and records
• Cookie Viewer — inspect, copy, and delete cookies
• Clipboard History — keep the text you copy while browsing

ENCODE & GENERATE
• JSON Formatter, JWT Decoder, Base64 (UTF-8 + URL-safe), Regex Tester,
  UUID Generator, Hash (SHA-1/256/384/512), Timestamp Converter, URL Inspector,
  Tailwind cheatsheet

EXTRAS
• Right-click selected text to send it straight to a tool
• Keyboard shortcut to open the panel
• Light / dark theme
• 100% local — no accounts, no tracking, no data leaves your device

Open it from the toolbar icon or the side panel and get to work.
```

**Language:** English · **Support email:** we.are.softimist@gmail.com

---

## 2. Screenshots (required by all stores)

You need at least one. Recommended: **1280×800** (also accepted: 640×400).

How to capture on Windows:
1. Open the extension side panel on a real website.
2. Press **Win + Shift + S** → drag to select the panel → it copies to clipboard.
3. Paste into Paint (or any editor), and if needed place it on a 1280×800 canvas.

Good screenshots to take (3–5):
- The tool grid (home)
- CSS & Font Inspector with an element picked
- Web Storage Viewer editing a value
- JSON Formatter or JWT Decoder with output
- The Settings page (light + dark)

Optional promo tiles: Chrome small tile 440×280; Edge 300×188 (skip if you don't have art).

---

## 3. Privacy & permissions answers (you WILL be asked these)

**Single purpose:**
> A collection of local frontend web-development utilities accessible from the browser side panel.

**Data collection:** **None.** The extension does not collect, transmit, or sell any user data — all
processing is local. (In Chrome's "Privacy practices" tab, tick that you do **not** collect any of the listed
data categories, and certify compliance.)

**Privacy policy URL:** required because of the broad permissions. Host [`PRIVACY.md`](PRIVACY.md) publicly and
paste its URL. Easiest free options:
- Push this repo to GitHub → the raw URL of `PRIVACY.md`, or enable **GitHub Pages** and link the page.
- Or a free GitHub Gist.

**Permission justifications** (copy these into the review form):

| Permission | Justification |
|------------|---------------|
| `sidePanel` | Renders the extension's user interface as a browser side panel. |
| `storage` | Stores user settings and clipboard history locally on the device. |
| `cookies` | Powers the Cookie Viewer, which lists and lets the user delete cookies for the current site. |
| `scripting` | Injects the inspection helpers (element picker, overlays) into the current tab on demand. |
| `activeTab` | Targets the tab the user is currently viewing when a tool runs. |
| `tabs` | Reads the active tab's URL and captures the visible tab for the Screenshot tool. |
| `contextMenus` | Adds right-click items to send selected text to the JSON/Base64/JWT/Hash/URL tools. |
| `host_permissions: <all_urls>` | The developer tools must work on whatever website the developer is currently inspecting. No site data is collected or transmitted. |

> **Note on `<all_urls>`:** this is broad and can slow review. It's justified for a universal dev tool, but if
> a reviewer pushes back, the fallback is to drop the always-on content script and switch page tools to
> on-demand `activeTab` injection (a code change — ask and I'll do it).

---

## 4. Chrome Web Store (one-time $5)

1. Go to the **[Developer Dashboard](https://chrome.google.com/webstore/devconsole)** → sign in with a Google account.
2. Pay the **one-time $5** registration fee (first time only).
3. **+ New item** → upload `frontend-dev-toolkit-1.0.0.zip`.
4. Fill the **Store listing** (use §1 copy + §2 screenshots).
5. Fill **Privacy practices** (use §3: no data collection, permission justifications, privacy policy URL).
6. Set visibility (Public / Unlisted) → **Submit for review**.
7. Review: hours → ~2 weeks. You'll get an email. Updates: bump `version`, re-zip, upload.

## 5. Microsoft Edge Add-ons (FREE)

1. Go to **[Partner Center → Edge](https://partner.microsoft.com/dashboard/microsoftedge)** → register (free).
2. **New extension** → upload the **same** `frontend-dev-toolkit-1.0.0.zip`.
3. Fill **Properties / Listing / Availability** (reuse §1 copy + §2 screenshots).
4. Under **Privacy**, declare no data collection and add the privacy policy URL.
5. **Publish** → submit for certification (usually a few days).

> Tip: do Edge **first** — it's free, so you can go live and test the real store install flow before paying
> Chrome's $5.

## 6. Firefox Add-ons (FREE) — needs a port first

The current build targets Chromium. Firefox needs: `browser.*` namespace (via `webextension-polyfill`),
a `sidebar_action` instead of the Chrome side panel, an event-page background fallback, and a
`browser_specific_settings.gecko.id`. **I'm doing this port next** and will produce a separate
`frontend-dev-toolkit-firefox-1.0.0.zip`. After that:

1. Test it in Firefox: `about:debugging` → **This Firefox** → **Load Temporary Add-on** → pick the built `manifest.json`.
2. Go to **[addons.mozilla.org/developers](https://addons.mozilla.org/developers/)** (free account).
3. **Submit a New Add-on** → upload the Firefox zip → AMO signs it → publish (listed) or self-host the signed file.

---

## 7. After you're live

- Watch reviews/ratings and the dashboards' error stats.
- For updates: change code → `npm run build` → **bump `version`** → re-zip → upload to each store.
- Keep dependencies patched (`npm audit`).
