import { useState } from "react";
import { ToolHeader, Button, ErrorNote, Empty, CopyButton } from "../ui";
import { askPage } from "@/shared/chrome";
import type { IdbInfo, IdbRecords } from "@/shared/messages";

const PAGE = 25;

export default function IndexedDbViewer() {
  const [info, setInfo] = useState<IdbInfo | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<{ db: string; store: string } | null>(null);
  const [recs, setRecs] = useState<IdbRecords | null>(null);
  const [offset, setOffset] = useState(0);

  async function scan() {
    setError("");
    setLoading(true);
    setOpen(null);
    setRecs(null);
    try {
      setInfo(await askPage<IdbInfo>({ type: "PAGE_INDEXEDDB" }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function browse(db: string, storeName: string, off = 0) {
    setError("");
    setOpen({ db, store: storeName });
    setOffset(off);
    try {
      setRecs(await askPage<IdbRecords>({ type: "IDB_RECORDS", db, store: storeName, limit: PAGE, offset: off }));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  if (open && recs) {
    const end = Math.min(offset + recs.records.length, recs.total);
    return (
      <div className="space-y-2">
        <ToolHeader title="IndexedDB Viewer" desc={`${open.db} › ${open.store}`} />
        <div className="flex items-center gap-1.5">
          <Button onClick={() => { setOpen(null); setRecs(null); }}>← Stores</Button>
          <span className="ml-auto text-xs text-neutral-500">
            {offset + 1}–{end} of {recs.total}
          </span>
        </div>
        <ErrorNote>{error}</ErrorNote>
        {recs.records.length === 0 && <Empty>No records in this store.</Empty>}
        <div className="space-y-1">
          {recs.records.map((r) => (
            <div key={r.key} className="rounded-md border border-black/10 p-1.5 dark:border-white/10">
              <div className="flex items-center justify-between">
                <code className="truncate font-mono text-xs font-medium text-brand" title={r.key}>
                  key: {r.key}
                </code>
                <CopyButton text={r.value} />
              </div>
              <pre className="mt-1 max-h-40 overflow-auto font-mono text-[11px] break-all whitespace-pre-wrap text-neutral-500">
                {r.value}
              </pre>
            </div>
          ))}
        </div>
        <div className="flex gap-1.5">
          <Button disabled={offset === 0} onClick={() => browse(open.db, open.store, Math.max(0, offset - PAGE))}>
            ← Prev
          </Button>
          <Button disabled={end >= recs.total} onClick={() => browse(open.db, open.store, offset + PAGE)}>
            Next →
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <ToolHeader title="IndexedDB Viewer" desc="List databases, open a store to browse records." />
      <Button variant="primary" onClick={scan} disabled={loading}>
        {loading ? "Scanning…" : info ? "Rescan" : "Scan page"}
      </Button>
      <ErrorNote>{error}</ErrorNote>
      {info && !info.supported && <Empty>indexedDB.databases() isn't supported here.</Empty>}
      {info?.supported && info.databases.length === 0 && <Empty>No IndexedDB databases on this page.</Empty>}
      <div className="space-y-1.5">
        {info?.databases.map((db) => (
          <div key={db.name} className="card">
            <div className="flex items-center justify-between">
              <code className="font-mono text-xs font-semibold text-brand">{db.name}</code>
              <span className="text-[10px] text-neutral-500">v{db.version}</span>
            </div>
            {db.stores.length > 0 ? (
              <div className="mt-1.5 flex flex-wrap gap-1">
                {db.stores.map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => browse(db.name, s)}
                    className="rounded bg-brand/10 px-1.5 py-0.5 font-mono text-[10px] text-brand hover:bg-brand/20"
                  >
                    {s} →
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-1 text-[10px] text-neutral-500">no object stores</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
