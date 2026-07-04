import { useState } from "react";
import { ToolHeader, Button, Input, Textarea, ErrorNote, Empty, CopyButton } from "../ui";
import { askPage } from "@/shared/chrome";
import type { StorageEntry, StorageArea } from "@/shared/messages";

// Read AND write the active page's localStorage / sessionStorage via the content
// script, which shares the page's origin (docs §4/§6).
export default function StorageViewer() {
  const [area, setArea] = useState<StorageArea>("local");
  const [entries, setEntries] = useState<StorageEntry[] | null>(null);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState(false);
  const [newKey, setNewKey] = useState("");
  const [newVal, setNewVal] = useState("");

  async function load(next: StorageArea = area) {
    setError("");
    setArea(next);
    setEditing(null);
    setAdding(false);
    try {
      setEntries(await askPage<StorageEntry[]>({ type: "PAGE_STORAGE", area: next }));
    } catch (e) {
      setEntries(null);
      setError((e as Error).message);
    }
  }

  async function save(key: string, value: string) {
    try {
      await askPage({ type: "PAGE_STORAGE_SET", area, key, value });
      setEditing(null);
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function remove(key: string) {
    try {
      await askPage({ type: "PAGE_STORAGE_REMOVE", area, key });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function clearAll() {
    if (!confirm(`Clear ALL ${area}Storage for this page?`)) return;
    try {
      await askPage({ type: "PAGE_STORAGE_CLEAR", area });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const shown = entries?.filter((e) => `${e.key} ${e.value}`.toLowerCase().includes(q.toLowerCase())) ?? [];

  return (
    <div className="space-y-2">
      <ToolHeader title="Web Storage Viewer" desc="Read, edit, add & delete localStorage / sessionStorage." />
      <div className="flex gap-1.5">
        <Button variant={area === "local" ? "primary" : "ghost"} onClick={() => load("local")}>
          localStorage
        </Button>
        <Button variant={area === "session" ? "primary" : "ghost"} onClick={() => load("session")}>
          sessionStorage
        </Button>
        {entries && <span className="ml-auto self-center text-xs text-neutral-500">{entries.length} keys</span>}
      </div>
      <ErrorNote>{error}</ErrorNote>

      {!entries && !error && <Empty>Pick a store above to load its keys.</Empty>}

      {entries && (
        <>
          <div className="flex gap-1.5">
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter…" className="flex-1" />
            <Button onClick={() => setAdding((v) => !v)}>+ Add</Button>
            {entries.length > 0 && <Button onClick={clearAll}>Clear</Button>}
          </div>

          {adding && (
            <div className="card space-y-1.5">
              <Input value={newKey} onChange={(e) => setNewKey(e.target.value)} placeholder="key" />
              <Textarea rows={2} value={newVal} onChange={(e) => setNewVal(e.target.value)} placeholder="value" />
              <div className="flex gap-1.5">
                <Button
                  variant="primary"
                  disabled={!newKey}
                  onClick={() => {
                    void save(newKey, newVal);
                    setNewKey("");
                    setNewVal("");
                    setAdding(false);
                  }}
                >
                  Save
                </Button>
                <Button onClick={() => setAdding(false)}>Cancel</Button>
              </div>
            </div>
          )}
        </>
      )}

      {entries && entries.length === 0 && !adding && <Empty>This page has no {area}Storage entries.</Empty>}

      <div className="space-y-1">
        {shown.map((e) => (
          <div key={e.key} className="rounded-md border border-black/10 p-1.5 dark:border-white/10">
            <div className="flex items-center justify-between gap-2">
              <code className="truncate font-mono text-xs font-medium text-brand" title={e.key}>
                {e.key}
              </code>
              <div className="flex shrink-0 gap-1">
                <CopyButton text={e.value} label="Value" />
                {editing === e.key ? null : (
                  <Button
                    onClick={() => {
                      setEditing(e.key);
                      setDraft(e.value);
                    }}
                  >
                    Edit
                  </Button>
                )}
                <Button onClick={() => remove(e.key)}>✕</Button>
              </div>
            </div>
            {editing === e.key ? (
              <div className="mt-1 space-y-1.5">
                <Textarea rows={3} value={draft} onChange={(ev) => setDraft(ev.target.value)} />
                <div className="flex gap-1.5">
                  <Button variant="primary" onClick={() => save(e.key, draft)}>
                    Save
                  </Button>
                  <Button onClick={() => setEditing(null)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <div className="mt-0.5 max-h-24 overflow-auto font-mono text-xs break-all text-neutral-500">{e.value}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
