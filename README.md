# Frontend Developer Toolkit 🧰

An all-in-one **MV3 browser extension** — **21 developer tools** in the browser **side panel**, plus a
settings page, a keyboard shortcut, and right-click integration. Built with
**Vite + React + TypeScript + Tailwind + CRXJS**.

> "Project 1" from the [reference guide](../readme.md), taken to a feature-complete **v1.0**. Every
> architectural choice maps to a section in that guide (linked inline as "docs §N").

---

## Tools (21)

| Category | Tools |
|----------|-------|
| **Inspect Page** | CSS & Font Inspector (click-to-pick) · CSS Variable Viewer · Flex/Grid Visualizer · Meta/SEO Inspector · Page Fonts · Screenshot |
| **Colors** | Color Picker (EyeDropper) · Contrast Checker (WCAG) |
| **Storage & Data** | Web Storage Viewer (read **+ edit/add/delete**) · IndexedDB Viewer (**browse records**) · Cookie Viewer (**+ delete**) · Clipboard History |
| **Encode & Generate** | JSON Formatter · JWT Decoder · Base64 · Regex Tester · UUID · Hash (SHA-1/256/384/512) · Timestamp Converter · URL Inspector · Tailwind Helper |

Everything is fully implemented — no stubs.

## Power features

- **⚙ Settings page** — theme (system/light/dark), clipboard capture on/off + history cap, default tool, clear-data. Opens from the panel's ⚙ button.
- **⌨ Keyboard shortcut** — `Ctrl/Cmd+Shift+K` opens the side panel (rebind at `chrome://extensions/shortcuts`).
- **🖱 Right-click integration** — select text on any page → **Frontend Dev Toolkit** context menu → routes the selection straight into JSON / Base64 / JWT / Hash / URL tools.
- **🎨 Theming** — light/dark, follows OS or your override, applied to the panel and options page.

---

## Quick start

```bash
npm install
npm run dev        # builds to dist/ and watches with HMR
```

Load it in Chrome/Edge:

1. Open `chrome://extensions` → enable **Developer mode**
2. **Load unpacked** → select the **`dist/`** folder
3. Click the toolbar icon (or press `Ctrl/Cmd+Shift+K`) → the **side panel** opens

Production build (type-checks first):

```bash
npm run build      # → optimized dist/, ready to zip for the store
```

> **Reload after changes:** `npm run dev` HMR updates the panel/options automatically. If you change the
> manifest, background worker, or content script, click ↻ on `chrome://extensions` **and reload the web
> page** so the new content script injects.

---

## Architecture

```text
┌────────────────────────┐   chrome.tabs.sendMessage   ┌──────────────────────────┐
│  SIDE PANEL (React)     │ ─────────────────────────▶ │  CONTENT SCRIPT           │
│  src/sidepanel/         │ ◀───────────────────────── │  src/content/index.ts     │
│  21 tools + registry    │   runtime events            │  - read/EDIT page storage │
│  chrome.cookies /       │                             │  - IndexedDB records      │
│  captureVisibleTab      │                             │  - meta, fonts, CSS vars  │
│  + Options page (⚙)     │                             │  - element picker/overlays│
└───────────┬─────────────┘                             │  - clipboard capture      │
            │ context-menu routing (storage.session)    └───────────┬──────────────┘
            ▼                                                        │ CLIPBOARD_COPIED
┌────────────────────────┐                                          ▼
│  BACKGROUND WORKER      │  context menus · keyboard command · opens the panel
│  src/background/index.ts│  persists clipboard history (respects settings)
└────────────────────────┘
```

Why the split? See [reference §1](../readme.md#1-fundamentals-and-the-mental-model): the side panel has UI +
full APIs but can't read a page's DOM; the content script can read/write the DOM but has almost no
`chrome.*`; they talk over messages. The worker does what must survive the panel being closed (context
menus, the keyboard command, clipboard capture).

### File map

```text
frontend-dev-toolkit/
├── src/
│   ├── manifest.ts              # MV3 manifest as typed code (docs §2)
│   ├── background/index.ts      # worker: menus, command, clipboard (docs §3)
│   ├── content/index.ts         # page RPC + picker + overlays + capture (docs §4)
│   ├── shared/
│   │   ├── messages.ts          # typed message protocol (docs §5)
│   │   ├── settings.ts          # typed settings store + theme hook (docs §6)
│   │   └── chrome.ts            # askPage() helper + guards
│   ├── sidepanel/
│   │   ├── App.tsx · main.tsx · styles.css · ui.tsx
│   │   ├── registry.ts          # THE tool list — add tools here
│   │   ├── tool.ts              # ToolProps (context-menu input)
│   │   └── tools/*.tsx          # one file per tool (21)
│   └── options/                 # ⚙ settings page (index.html, main.tsx, Options.tsx)
├── scripts/generate-icons.mjs   # zero-dep PNG icon generator
├── public/icons/                # generated 16/48/128 icons
└── vite.config.ts · tailwind.config.js · tsconfig.json
```

---

## Add your own tool (3 steps)

1. Create `src/sidepanel/tools/MyTool.tsx` — default-export a component. It receives `ToolProps` (an optional
   `initialInput` from context-menu selections; ignore it if unused). Use the `ui.tsx` kit for a consistent look.
2. Need page data? Add a message type in `src/shared/messages.ts`, handle it in `src/content/index.ts`, and
   call it with `askPage(...)`.
3. Register it in `src/sidepanel/registry.ts`:

```ts
import MyTool from "./tools/MyTool";
// …add to the TOOLS array:
{ id: "my-tool", name: "My Tool", icon: "✨", category: "Encode & Generate", Component: MyTool },
```

The home grid, search, settings "default tool", and (optionally) a context-menu entry all pick it up. To also
route selected text into it, add a row to `MENU` in `src/background/index.ts`.

---

## Permissions & why (docs §8)

| Permission | Used by |
|------------|---------|
| `sidePanel` | the whole UI |
| `storage` | clipboard history, settings, last/pending tool |
| `cookies` + `host_permissions: <all_urls>` | Cookie Viewer, screenshot capture |
| `scripting`, `activeTab`, `tabs` | reaching / capturing the active tab |
| `contextMenus` | right-click "send selection to a tool" |
| content script on `<all_urls>` | page inspection + clipboard capture |

`<all_urls>` is **broad** — fine for a personal dev tool; before publishing, narrow it or switch page tools
to on-demand `activeTab` injection. See [reference §8](../readme.md#8-security-permissions-and-csp).

---

## Debugging (docs §1)

- **Side panel / options**: right-click inside → **Inspect**.
- **Background worker**: `chrome://extensions` → this extension → **"service worker"** (Inspect).
- **Content script**: the page's own DevTools console (switch the context dropdown to this extension).
- A page tool says *"couldn't reach the page"* → reload that tab after (re)loading the extension. Page tools
  don't work on `chrome://`, the Web Store, or `about:` pages.

---

## Toward test & deployment

- **Cross-browser (docs §9):** swap `chrome.*`→`browser.*` via `webextension-polyfill`, add a
  `background.scripts` fallback + `browser_specific_settings.gecko.id`, and `sidePanel`→`sidebar_action` for
  Firefox.
- **Publish (docs §12):** `npm run build`, zip the **contents** of `dist/`, bump `version`, upload to the
  Chrome Web Store ($5 one-time). Audit permissions against actual use first.
- **Suggested next tests:** load unpacked → exercise each tool on a content-rich site (e.g. a docs page),
  verify the element picker, storage edit/delete, IndexedDB browse, cookie delete, screenshot download, and
  the right-click → tool routing.

## Scripts

| Command | Does |
|---------|------|
| `npm run dev` | dev build + watch + HMR → `dist/` |
| `npm run build` | typecheck + production build → `dist/` |
| `npm run typecheck` | `tsc --noEmit` only |
| `npm run icons` | regenerate placeholder PNG icons |
