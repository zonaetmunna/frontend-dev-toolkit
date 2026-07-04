// Central message protocol. Every message is a discriminated union on `type`, so
// TypeScript checks each sender/handler. See docs §5 (Messaging).

/** Requests the side panel sends to the CONTENT SCRIPT (via chrome.tabs.sendMessage). */
export type PageRequest =
  | { type: "PAGE_STORAGE"; area: StorageArea }
  | { type: "PAGE_STORAGE_SET"; area: StorageArea; key: string; value: string }
  | { type: "PAGE_STORAGE_REMOVE"; area: StorageArea; key: string }
  | { type: "PAGE_STORAGE_CLEAR"; area: StorageArea }
  | { type: "PAGE_CSS_VARS" }
  | { type: "PAGE_INDEXEDDB" }
  | { type: "IDB_RECORDS"; db: string; store: string; limit: number; offset: number }
  | { type: "PAGE_META" }
  | { type: "PAGE_FONTS" }
  | { type: "PICK_ELEMENT" }
  | { type: "CANCEL_PICK" }
  | { type: "OVERLAY"; mode: "flex" | "grid" | "off" };

export type StorageArea = "local" | "session";

/** Generic envelope returned by the content script. */
export type PageResponse<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: string };

/** Fire-and-forget events broadcast via chrome.runtime. */
export type RuntimeEvent =
  | { type: "ELEMENT_PICKED"; data: PickedElement }
  | { type: "PICK_CANCELLED" }
  | { type: "CLIPBOARD_COPIED"; text: string; url: string };

export interface StorageEntry {
  key: string;
  value: string;
}

export interface CssVar {
  name: string;
  value: string;
}

export interface IdbInfo {
  databases: { name: string; version: number; stores: string[] }[];
  supported: boolean;
}

export interface IdbRecords {
  total: number;
  records: { key: string; value: string }[];
}

export interface PageMeta {
  title: string;
  description: string;
  canonical: string;
  charset: string;
  viewport: string;
  lang: string;
  og: Record<string, string>;
  twitter: Record<string, string>;
  headings: { level: number; text: string }[];
  metaCount: number;
}

export interface FontUsage {
  family: string;
  count: number;
  sample: string;
}

export interface PickedElement {
  tag: string;
  id: string;
  classes: string[];
  box: Record<string, string>;
  typography: Record<string, string>;
  colors: Record<string, string>;
  layout: Record<string, string>;
  fontFamily: string;
  rect: { width: number; height: number; top: number; left: number };
}

/** Item stored in clipboard history. */
export interface ClipItem {
  text: string;
  url: string;
  at: number;
}

/** Routed from a context-menu click to a specific tool (docs §5 broadcast pattern). */
export interface PendingInput {
  toolId: string;
  text: string;
  nonce: number;
}

export const CLIPBOARD_KEY = "clipboardHistory";
export const PENDING_KEY = "pendingInput";
