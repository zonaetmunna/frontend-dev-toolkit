// Content script (docs §4). Runs in the page's ISOLATED world: it can read/modify
// the page's DOM, localStorage/sessionStorage, CSS variables and IndexedDB, but has
// no chrome.* power beyond messaging. It exposes an RPC listener the side panel
// calls, an element picker, layout overlays, and clipboard-copy capture.
import type {
  PageRequest,
  PageResponse,
  CssVar,
  StorageArea,
  StorageEntry,
  IdbInfo,
  IdbRecords,
  PageMeta,
  FontUsage,
  PickedElement,
  RuntimeEvent,
} from "@/shared/messages";

const HL_ID = "__fdt_highlight__";
const OVERLAY_STYLE_ID = "__fdt_overlay_style__";

// ---------------------------------------------------------------- RPC listener
chrome.runtime.onMessage.addListener((req: PageRequest, _sender, sendResponse) => {
  handle(req)
    .then((data) => sendResponse({ ok: true, data } satisfies PageResponse))
    .catch((e) => sendResponse({ ok: false, error: String(e?.message ?? e) } satisfies PageResponse));
  return true; // async response — keep the port open (docs §5)
});

async function handle(req: PageRequest): Promise<unknown> {
  switch (req.type) {
    case "PAGE_STORAGE":
      return readStorage(req.area);
    case "PAGE_STORAGE_SET":
      store(req.area).setItem(req.key, req.value);
      return true;
    case "PAGE_STORAGE_REMOVE":
      store(req.area).removeItem(req.key);
      return true;
    case "PAGE_STORAGE_CLEAR":
      store(req.area).clear();
      return true;
    case "PAGE_CSS_VARS":
      return readCssVars();
    case "PAGE_INDEXEDDB":
      return readIndexedDb();
    case "IDB_RECORDS":
      return readIdbRecords(req.db, req.store, req.limit, req.offset);
    case "PAGE_META":
      return readMeta();
    case "PAGE_FONTS":
      return readFonts();
    case "PICK_ELEMENT":
      startPick();
      return true;
    case "CANCEL_PICK":
      stopPick();
      return true;
    case "OVERLAY":
      applyOverlay(req.mode);
      return true;
    default:
      throw new Error("Unknown request");
  }
}

// ---------------------------------------------------------------- storage
const store = (area: StorageArea) => (area === "local" ? window.localStorage : window.sessionStorage);

function readStorage(area: StorageArea): StorageEntry[] {
  const s = store(area);
  const out: StorageEntry[] = [];
  for (let i = 0; i < s.length; i++) {
    const key = s.key(i)!;
    out.push({ key, value: s.getItem(key) ?? "" });
  }
  return out.sort((a, b) => a.key.localeCompare(b.key));
}

// ---------------------------------------------------------------- CSS variables
function readCssVars(): CssVar[] {
  const names = new Set<string>();
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList | undefined;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; // cross-origin sheet — not readable
    }
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule) {
        for (let i = 0; i < rule.style.length; i++) {
          const prop = rule.style[i];
          if (prop.startsWith("--")) names.add(prop);
        }
      }
    }
  }
  const rootStyle = document.documentElement.style;
  for (let i = 0; i < rootStyle.length; i++) {
    if (rootStyle[i].startsWith("--")) names.add(rootStyle[i]);
  }
  const cs = getComputedStyle(document.documentElement);
  return Array.from(names)
    .sort()
    .map((name) => ({ name, value: cs.getPropertyValue(name).trim() }));
}

// ---------------------------------------------------------------- IndexedDB
function openDb(name: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("open failed"));
  });
}

async function readIndexedDb(): Promise<IdbInfo> {
  if (!("databases" in indexedDB)) return { databases: [], supported: false };
  const list = await indexedDB.databases();
  const databases = await Promise.all(
    list.map(async (meta) => {
      if (!meta.name) return { name: "(unnamed)", version: meta.version ?? 0, stores: [] };
      try {
        const conn = await openDb(meta.name);
        const stores = Array.from(conn.objectStoreNames);
        const version = conn.version;
        conn.close();
        return { name: meta.name, version, stores };
      } catch {
        return { name: meta.name, version: meta.version ?? 0, stores: [] };
      }
    }),
  );
  return { databases, supported: true };
}

async function readIdbRecords(dbName: string, storeName: string, limit: number, offset: number): Promise<IdbRecords> {
  const conn = await openDb(dbName);
  try {
    const tx = conn.transaction(storeName, "readonly");
    const os = tx.objectStore(storeName);
    const total = await promisify<number>(os.count());
    const records: { key: string; value: string }[] = [];
    await new Promise<void>((resolve, reject) => {
      const cursorReq = os.openCursor();
      let skipped = 0;
      cursorReq.onerror = () => reject(cursorReq.error);
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (!cursor || records.length >= limit) return resolve();
        if (skipped < offset) {
          skipped++;
          cursor.continue();
          return;
        }
        records.push({ key: String(cursor.key), value: safeStringify(cursor.value) });
        cursor.continue();
      };
    });
    return { total, records };
  } finally {
    conn.close();
  }
}

function promisify<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function safeStringify(value: unknown): string {
  try {
    return JSON.stringify(value, (_k, v) => (v instanceof Blob ? `[Blob ${v.size}b]` : v), 2).slice(0, 4000);
  } catch {
    return String(value);
  }
}

// ---------------------------------------------------------------- page meta / SEO
function readMeta(): PageMeta {
  const get = (sel: string, attr = "content") =>
    (document.querySelector(sel)?.getAttribute(attr) ?? "").trim();
  const collect = (prefix: string, kind: "property" | "name") => {
    const out: Record<string, string> = {};
    document.querySelectorAll(`meta[${kind}^="${prefix}"]`).forEach((m) => {
      const k = m.getAttribute(kind)!.replace(prefix, "");
      out[k] = m.getAttribute("content") ?? "";
    });
    return out;
  };
  const headings = Array.from(document.querySelectorAll("h1,h2,h3,h4,h5,h6")).map((h) => ({
    level: Number(h.tagName[1]),
    text: (h.textContent ?? "").trim().slice(0, 120),
  }));
  return {
    title: document.title,
    description: get('meta[name="description"]'),
    canonical: get('link[rel="canonical"]', "href"),
    charset: document.characterSet,
    viewport: get('meta[name="viewport"]'),
    lang: document.documentElement.lang,
    og: collect("og:", "property"),
    twitter: collect("twitter:", "name"),
    headings,
    metaCount: document.querySelectorAll("meta").length,
  };
}

// ---------------------------------------------------------------- fonts in use
function readFonts(): FontUsage[] {
  const counts = new Map<string, number>();
  const els = document.querySelectorAll<HTMLElement>("body *");
  els.forEach((el) => {
    if (!el.textContent?.trim()) return;
    const fam = getComputedStyle(el).fontFamily.split(",")[0].replace(/["']/g, "").trim();
    if (fam) counts.set(fam, (counts.get(fam) ?? 0) + 1);
  });
  return Array.from(counts.entries())
    .map(([family, count]) => ({ family, count, sample: "Aa Bb 123" }))
    .sort((a, b) => b.count - a.count);
}

// ---------------------------------------------------------------- element picker
let picking = false;
let hovered: Element | null = null;

function highlightBox(): HTMLElement {
  let el = document.getElementById(HL_ID) as HTMLElement | null;
  if (!el) {
    el = document.createElement("div");
    el.id = HL_ID;
    Object.assign(el.style, {
      position: "fixed",
      zIndex: "2147483647",
      pointerEvents: "none",
      background: "rgba(109,94,252,0.20)",
      border: "1px solid #6d5efc",
      borderRadius: "2px",
      transition: "all .04s ease-out",
      display: "none",
    } as CSSStyleDeclaration);
    document.documentElement.appendChild(el);
  }
  return el;
}

function startPick() {
  if (picking) return;
  picking = true;
  highlightBox();
  document.addEventListener("mouseover", onOver, true);
  document.addEventListener("click", onPick, true);
  document.addEventListener("keydown", onKey, true);
  document.body.style.cursor = "crosshair";
}

function stopPick() {
  picking = false;
  document.removeEventListener("mouseover", onOver, true);
  document.removeEventListener("click", onPick, true);
  document.removeEventListener("keydown", onKey, true);
  document.body.style.cursor = "";
  const box = document.getElementById(HL_ID);
  if (box) box.style.display = "none";
  hovered = null;
}

function onOver(e: MouseEvent) {
  const el = e.target as Element;
  if (!el || el.id === HL_ID) return;
  hovered = el;
  const r = el.getBoundingClientRect();
  const box = highlightBox();
  Object.assign(box.style, {
    display: "block",
    top: `${r.top}px`,
    left: `${r.left}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
  });
}

function onKey(e: KeyboardEvent) {
  if (e.key === "Escape") {
    stopPick();
    broadcast({ type: "PICK_CANCELLED" });
  }
}

function onPick(e: MouseEvent) {
  if (!picking) return;
  e.preventDefault();
  e.stopPropagation();
  const el = hovered ?? (e.target as Element);
  const data = describeElement(el);
  stopPick();
  broadcast({ type: "ELEMENT_PICKED", data });
}

function describeElement(el: Element): PickedElement {
  const cs = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  const pick = (props: string[]) =>
    Object.fromEntries(props.map((p) => [p, cs.getPropertyValue(p)])) as Record<string, string>;
  return {
    tag: el.tagName.toLowerCase(),
    id: (el as HTMLElement).id ?? "",
    classes: Array.from(el.classList),
    box: pick(["width", "height", "padding", "margin", "border", "box-sizing", "border-radius"]),
    typography: pick(["font-size", "font-weight", "line-height", "letter-spacing", "text-align", "text-transform"]),
    colors: pick(["color", "background-color", "border-color", "opacity"]),
    layout: pick([
      "display",
      "position",
      "flex-direction",
      "justify-content",
      "align-items",
      "gap",
      "grid-template-columns",
      "z-index",
    ]),
    fontFamily: cs.fontFamily,
    rect: {
      width: Math.round(r.width),
      height: Math.round(r.height),
      top: Math.round(r.top),
      left: Math.round(r.left),
    },
  };
}

// ---------------------------------------------------------------- flex/grid overlay
function applyOverlay(mode: "flex" | "grid" | "off") {
  document.querySelectorAll("[data-fdt-outline]").forEach((el) => el.removeAttribute("data-fdt-outline"));
  const existing = document.getElementById(OVERLAY_STYLE_ID);
  if (mode === "off") {
    existing?.remove();
    return;
  }
  const want = mode === "flex" ? ["flex", "inline-flex"] : ["grid", "inline-grid"];
  let n = 0;
  document.querySelectorAll<HTMLElement>("body *").forEach((el) => {
    if (want.includes(getComputedStyle(el).display)) {
      el.setAttribute("data-fdt-outline", mode);
      n++;
    }
  });
  const color = mode === "flex" ? "#22c55e" : "#f59e0b";
  const style = existing ?? document.createElement("style");
  style.id = OVERLAY_STYLE_ID;
  style.textContent = `[data-fdt-outline] { outline: 2px dashed ${color} !important; outline-offset: -2px; }
    [data-fdt-outline]::before { content: "${mode}"; position: absolute; font: 10px/1 monospace;
      background: ${color}; color: #000; padding: 1px 3px; z-index: 2147483647; }`;
  if (!existing) document.documentElement.appendChild(style);
  console.debug(`[FDT] outlined ${n} ${mode} containers`);
}

// ---------------------------------------------------------------- clipboard capture
let captureEnabled = true;
chrome.storage.local.get("settings").then((r) => {
  const s = r.settings as { captureClipboard?: boolean } | undefined;
  if (s && typeof s.captureClipboard === "boolean") captureEnabled = s.captureClipboard;
});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.settings) {
    captureEnabled = (changes.settings.newValue as { captureClipboard?: boolean })?.captureClipboard ?? true;
  }
});

document.addEventListener("copy", () => {
  if (!captureEnabled) return;
  const text = window.getSelection?.()?.toString() ?? "";
  if (text.trim()) broadcast({ type: "CLIPBOARD_COPIED", text, url: location.href });
});

// ---------------------------------------------------------------- util
function broadcast(evt: RuntimeEvent) {
  chrome.runtime.sendMessage(evt).catch(() => {
    /* side panel may be closed; fine */
  });
}
