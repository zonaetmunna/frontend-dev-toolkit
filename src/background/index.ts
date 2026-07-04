// Background service worker — the event-driven coordinator (docs §3). Kept lean:
// opens the side panel, wires context menus + the keyboard command, and persists
// clipboard history (so copies are captured even while the panel is closed).
import {
  CLIPBOARD_KEY,
  PENDING_KEY,
  type ClipItem,
  type PendingInput,
  type RuntimeEvent,
} from "@/shared/messages";
import { getSettings } from "@/shared/settings";

// Context-menu items → the tool they route selected text to.
const MENU: { id: string; title: string; toolId: string }[] = [
  { id: "fdt-json", title: "Format as JSON", toolId: "json" },
  { id: "fdt-base64", title: "Base64 encode/decode", toolId: "base64" },
  { id: "fdt-jwt", title: "Decode as JWT", toolId: "jwt" },
  { id: "fdt-hash", title: "Hash this text", toolId: "hash" },
  { id: "fdt-url", title: "Inspect as URL", toolId: "url" },
];

chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch((e) => console.warn("setPanelBehavior failed:", e));

  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: "fdt-root", title: "Frontend Dev Toolkit", contexts: ["selection"] });
    for (const m of MENU) {
      chrome.contextMenus.create({ id: m.id, parentId: "fdt-root", title: m.title, contexts: ["selection"] });
    }
  });
});

// Toolbar click → open the panel (fallback to setPanelBehavior).
chrome.action.onClicked.addListener(async (tab) => {
  if (tab.windowId != null) await openPanel(tab.windowId);
});

// Keyboard shortcut → open the panel.
chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "open-toolkit") return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.windowId != null) await openPanel(tab.windowId);
});

// Context-menu click → stash the selection for a tool, then open the panel.
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const item = MENU.find((m) => m.id === info.menuItemId);
  if (!item || !info.selectionText) return;
  const pending: PendingInput = { toolId: item.toolId, text: info.selectionText, nonce: Date.now() };
  await chrome.storage.session.set({ [PENDING_KEY]: pending });
  if (tab?.windowId != null) await openPanel(tab.windowId);
});

// Persist clipboard copies captured by the content script (respect settings).
chrome.runtime.onMessage.addListener((msg: RuntimeEvent) => {
  if (msg?.type === "CLIPBOARD_COPIED") void storeClip({ text: msg.text, url: msg.url, at: Date.now() });
  return false;
});

async function openPanel(windowId: number) {
  try {
    await chrome.sidePanel.open({ windowId });
  } catch (e) {
    console.warn("sidePanel.open failed:", e);
  }
}

async function storeClip(item: ClipItem) {
  const settings = await getSettings();
  if (!settings.captureClipboard || !item.text.trim()) return;
  const { [CLIPBOARD_KEY]: history = [] } = (await chrome.storage.local.get(CLIPBOARD_KEY)) as {
    [CLIPBOARD_KEY]?: ClipItem[];
  };
  if (history[0]?.text === item.text) return; // de-dupe consecutive copies
  const next = [item, ...history].slice(0, Math.max(1, settings.clipboardMax));
  await chrome.storage.local.set({ [CLIPBOARD_KEY]: next });
}
