# Testing Guide — Frontend Developer Toolkit

How to load the extension into Chrome and verify every feature works. Tick each box.

---

## 1. Load it (connect to Chrome)

1. `chrome://extensions` → **Developer mode** ON
2. **Load unpacked** → select the **`dist/`** folder
   (`…\frontend-dev-toolkit\dist`)
3. Card **"Frontend Developer Toolkit v1.0.0"** appears, no red errors

- [ ] Extension loads with no errors on the card
- [ ] Clicking the toolbar `#` icon opens the **side panel**
- [ ] `Ctrl+Shift+K` also opens the side panel
- [ ] The ⚙ button (top-right of the panel) opens the **Settings** page

> Test the page tools on a real site first (e.g. `https://en.wikipedia.org`).
> They will NOT work on `chrome://…`, the Chrome Web Store, or a blank tab.

---

## 2. Inspect Page (needs a normal website open)

- [ ] **CSS & Font Inspector** → "Pick element" → hover highlights, click shows styles + font
- [ ] **CSS Variables** → "Scan page" lists `--vars` (try a site that uses them)
- [ ] **Flex / Grid Visualizer** → "Show flex" outlines flex boxes green; "Show grid" amber; "Off" clears
- [ ] **Meta / SEO Inspector** → "Scan page" shows title/description/OG/headings
- [ ] **Page Fonts** → "Scan page" lists fonts with usage bars
- [ ] **Screenshot** → "Capture visible tab" shows a preview → "Download" saves a PNG

---

## 3. Colors

- [ ] **Color Picker** → "Pick a color from the screen" (eyedropper) → hex/rgb/hsl update; copy works
- [ ] **Contrast Checker** → change fg/bg → ratio + AA/AAA PASS/FAIL update; preview box recolors

---

## 4. Storage & Data (needs a normal website open)

- [ ] **Web Storage Viewer** → localStorage tab loads keys
- [ ] &nbsp;&nbsp;• **Edit** a value → Save → reload the tool → value changed
- [ ] &nbsp;&nbsp;• **+ Add** a key → Save → it appears
- [ ] &nbsp;&nbsp;• **✕** deletes a key; **Clear** empties the store (confirm dialog)
- [ ] **IndexedDB Viewer** → "Scan page" lists DBs → click a store → records paginate (Prev/Next)
- [ ] **Cookie Viewer** → "Load cookies" lists cookies → "Copy header" works → **✕** deletes one
- [ ] **Clipboard History** → select text on a page and copy (Ctrl+C) → it appears here; Clear works

---

## 5. Encode & Generate (work anywhere, no page needed)

- [ ] **JSON Formatter** → Format / Minify / Validate; bad JSON shows an error
- [ ] **JWT Decoder** → paste a token → header + payload + exp status
- [ ] **Base64 Tools** → Encode/Decode, URL-safe toggle, UTF-8 (try emoji)
- [ ] **Regex Tester** → pattern + flags highlight matches live; groups show
- [ ] **UUID Generator** → generate N; copy one / copy all
- [ ] **Hash Generator** → type text → SHA-1/256/384/512 update live
- [ ] **Timestamp Converter** → "Now"; parse a date string; seconds/ms auto-detected
- [ ] **URL Inspector** → paste a URL → parts + editable query params; "Tab" loads current URL
- [ ] **Tailwind Helper** → search "flex" / "padding" → class→CSS rows; copy a class

---

## 6. Power features

- [ ] **Right-click integration**: select a JSON/base64 string on a page → right-click →
      **Frontend Dev Toolkit** → e.g. "Format as JSON" → panel opens with the text pre-filled
- [ ] **Settings → Theme**: switch light/dark → panel + options update immediately
- [ ] **Settings → Clipboard capture OFF** → copying on a page no longer adds history
- [ ] **Settings → Default tool** → close & reopen the panel → it opens on that tool
- [ ] **Settings → Clear now** → clipboard history empties

---

## 7. If something doesn't work — debug it

Each part of the extension has its **own** console (docs §1):

| What to debug | How to open its console |
|---------------|-------------------------|
| Side panel / Settings | Right-click inside the panel → **Inspect** |
| Background worker | `chrome://extensions` → this extension → **"service worker"** link → Inspect |
| Content script | Open the web page's DevTools (F12) → **Console** (switch the top-left context dropdown to the extension if noisy) |

Common issues:
- **"Couldn't reach the page"** → reload that browser tab after (re)loading the extension, then retry.
- **Page tool does nothing on `chrome://` or the Web Store** → expected; use a normal site.
- **Changed the code?** → run `npm run build`, then click the **↻ reload** on the extension card, and
  **reload the web page** (so the new content script injects).

---

## 8. Reload loop while testing

```bash
# Option A — simplest: rebuild, then click ↻ on the card
npm run build

# Option B — live reload while developing (keep it running)
npm run dev
```

With `npm run dev`, edits to the panel/options hot-reload automatically; after editing the manifest,
background, or content script, still click ↻ on the card and reload the page.
