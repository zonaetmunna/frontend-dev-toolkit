# Frontend Developer Toolkit

A Chrome / Edge extension (Manifest V3) that puts 21 frontend developer tools in the browser side panel, so you can inspect pages, check colours, edit storage and transform data without leaving the tab.

<p>
  <img src="Screenshot%202026-07-05%20014306.png" alt="Tool list in the side panel" width="260" />
  <img src="Screenshot%202026-07-05%20014416.png" alt="CSS and Font Inspector showing computed styles of a picked element" width="260" />
  <img src="Screenshot%202026-07-05%20014346.png" alt="JSON Formatter tool" width="260" />
</p>

## Features

**21 tools in 4 categories** (from [`src/sidepanel/registry.ts`](src/sidepanel/registry.ts)):

| Category | Tools |
| --- | --- |
| Inspect Page (6) | CSS & Font Inspector (click to pick an element) · CSS Variables · Flex / Grid Visualizer (page overlays) · Meta / SEO Inspector · Page Fonts · Screenshot (visible tab) |
| Colors (2) | Color Picker (EyeDropper API) · Contrast Checker (WCAG) |
| Storage & Data (4) | Web Storage Viewer (read, edit, add, delete `localStorage` / `sessionStorage`) · IndexedDB Viewer (browse records) · Cookie Viewer (view, delete) · Clipboard History |
| Encode & Generate (9) | JSON Formatter · JWT Decoder · Base64 · Regex Tester · UUID Generator · Hash Generator (SHA-1/256/384/512) · Timestamp Converter · URL Inspector · Tailwind Helper |

Also included:

- **Keyboard shortcut**: `Ctrl+Shift+K` (`Cmd+Shift+K` on macOS) opens the side panel.
- **Right-click menu**: select text on any page and send it straight to the JSON, Base64, JWT, Hash or URL tool.
- **Settings page**: theme (system / light / dark), clipboard capture on/off, history size, default tool, clear stored data.
- **Search** across all tools from the panel home screen.
- **Local only**: no backend, no analytics, no network calls with page data. See [PRIVACY.md](PRIVACY.md).

## How it works

```text
┌──────────────────────────┐  chrome.tabs.sendMessage  ┌──────────────────────────┐
│ Side panel (React)       │ ────────────────────────▶ │ Content script           │
│ src/sidepanel/           │ ◀──────────────────────── │ src/content/index.ts     │
│ 21 tools + registry      │   { ok, data | error }    │ DOM, storage, IndexedDB, │
│ chrome.cookies,          │                           │ meta, fonts, CSS vars,   │
│ tabs.captureVisibleTab   │                           │ element picker, overlays │
└────────────┬─────────────┘                           └────────────┬─────────────┘
             │ chrome.storage (settings, pending input)             │ CLIPBOARD_COPIED
             ▼                                                      ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│ Background service worker  (src/background/index.ts)                             │
│ opens the panel · context menus · keyboard command · saves clipboard history     │
└──────────────────────────────────────────────────────────────────────────────────┘
```

- The **side panel** has full extension APIs but cannot touch the page DOM.
- The **content script** can read and change the page, but has almost no `chrome.*` access. It answers typed requests from the panel.
- The **service worker** handles anything that must work while the panel is closed: context menus, the shortcut, and clipboard capture.

## Tech stack

| Area | Choice |
| --- | --- |
| Platform | Chrome / Edge extension, Manifest V3 (side panel API) |
| UI | React 18, TypeScript, Tailwind CSS |
| Build | Vite 5 + `@crxjs/vite-plugin` (manifest-driven entry points, HMR) |
| Browser APIs | `chrome.sidePanel`, `tabs`, `scripting`, `cookies`, `storage`, `contextMenus`, `commands`, EyeDropper, Web Crypto (`crypto.subtle`) |
| Runtime deps | `react`, `react-dom` only |

## Key engineering decisions

- **Typed message protocol.** All panel-to-page requests are one discriminated union in [`src/shared/messages.ts`](src/shared/messages.ts). The content script returns a `{ ok: true, data } | { ok: false, error }` envelope, and a small `askPage()` helper turns that into a promise with friendly errors (for example on `chrome://` pages where content scripts cannot run).
- **Registry-driven UI.** Every tool is one component plus one row in `registry.ts`. The home grid, search, categories and the "default tool" setting all read from that array, so adding a tool is a two-file change.
- **Right-click routing through `chrome.storage.session`.** The worker stores the selected text with the target tool id and a nonce, then opens the panel; the panel reads it and opens the right tool with the text pre-filled.
- **Shared settings store.** Settings live in `chrome.storage.local` and every context (panel, options page, worker) subscribes to changes with `storage.onChanged`, so theme and clipboard options stay in sync.
- **Manifest as typed code.** `src/manifest.ts` uses `defineManifest`, so CRXJS can resolve source entry paths and the version comes from `package.json`. Permissions are documented with the tool that needs each one; `<all_urls>` is broad and is noted in the code as something to narrow before a public release.

## Project structure

```text
src/
├── manifest.ts            # MV3 manifest (typed)
├── background/index.ts    # service worker: panel, menus, shortcut, clipboard history
├── content/index.ts       # page RPC handler, element picker, flex/grid overlays, copy capture
├── shared/                # messages.ts (protocol), settings.ts, chrome.ts (askPage helper)
├── sidepanel/
│   ├── App.tsx, ui.tsx    # shell + shared UI kit
│   ├── registry.ts        # the tool list
│   └── tools/*.tsx        # one file per tool (21)
└── options/               # settings page
scripts/generate-icons.mjs # dependency-free PNG icon generator
```

More docs: [TESTING.md](TESTING.md) (manual test checklist for every tool), [DEPLOY.md](DEPLOY.md) (store packaging notes), [PRIVACY.md](PRIVACY.md).

## Getting started

Prerequisites: Node.js 18+ and Chrome or Edge.

```bash
npm install
npm run dev         # dev build into dist/ with HMR
npm run build       # type-check + production build into dist/
npm run typecheck   # tsc --noEmit only
npm run icons       # regenerate the PNG icons
```

Load the extension:

1. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**.
2. Click **Load unpacked** and select the `dist/` folder.
3. Click the toolbar icon or press `Ctrl+Shift+K` to open the side panel.

Page tools need a normal `http(s)` tab. After reloading the extension, reload the web page so the content script is injected again.

---

Built by Md. Zonaet Hossain Munna — [LinkedIn](https://www.linkedin.com/in/md-zonaet-hossain-munna-22b909216/)
