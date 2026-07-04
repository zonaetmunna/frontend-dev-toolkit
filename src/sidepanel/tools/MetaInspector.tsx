import { useState } from "react";
import { ToolHeader, Button, ErrorNote, Empty, CopyButton } from "../ui";
import { askPage } from "@/shared/chrome";
import type { PageMeta } from "@/shared/messages";

export default function MetaInspector() {
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function scan() {
    setError("");
    setLoading(true);
    try {
      setMeta(await askPage<PageMeta>({ type: "PAGE_META" }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <ToolHeader title="Meta / SEO Inspector" desc="Title, description, canonical, Open Graph, Twitter & headings." />
      <Button variant="primary" onClick={scan} disabled={loading}>
        {loading ? "Scanning…" : meta ? "Rescan" : "Scan page"}
      </Button>
      <ErrorNote>{error}</ErrorNote>

      {meta && (
        <div className="space-y-2">
          <Core label="Title" value={meta.title} warn={!meta.title || meta.title.length > 60} hint="≤ 60 chars" />
          <Core
            label="Description"
            value={meta.description}
            warn={!meta.description || meta.description.length > 160}
            hint="≤ 160 chars"
          />
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <Mini label="Canonical" value={meta.canonical || "—"} />
            <Mini label="Lang" value={meta.lang || "—"} />
            <Mini label="Charset" value={meta.charset} />
            <Mini label="Viewport" value={meta.viewport || "—"} />
          </div>

          <Dict title={`Open Graph (${Object.keys(meta.og).length})`} data={meta.og} prefix="og:" />
          <Dict title={`Twitter (${Object.keys(meta.twitter).length})`} data={meta.twitter} prefix="twitter:" />

          <div>
            <div className="mb-1 text-xs font-medium text-neutral-500">Headings outline ({meta.headings.length})</div>
            {meta.headings.length === 0 ? (
              <Empty>No headings found.</Empty>
            ) : (
              <div className="space-y-0.5">
                {meta.headings.map((h, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static read-only outline; headings can repeat text
                  <div key={i} className="truncate text-xs" style={{ paddingLeft: `${(h.level - 1) * 12}px` }} title={h.text}>
                    <span className="mr-1 font-mono text-brand">h{h.level}</span>
                    {h.text}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Core({ label, value, warn, hint }: { label: string; value: string; warn: boolean; hint: string }) {
  return (
    <div className="rounded-md border border-black/10 p-1.5 dark:border-white/10">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-neutral-500">{label}</span>
        <span className={`text-[10px] ${warn ? "text-amber-500" : "text-green-500"}`}>
          {value.length} · {hint}
        </span>
      </div>
      <div className="mt-0.5 text-xs break-words">{value || <span className="text-red-500">missing</span>}</div>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-black/10 px-2 py-1 dark:border-white/10">
      <div className="text-[10px] text-neutral-500">{label}</div>
      <div className="truncate font-mono" title={value}>
        {value}
      </div>
    </div>
  );
}

function Dict({ title, data, prefix }: { title: string; data: Record<string, string>; prefix: string }) {
  const entries = Object.entries(data);
  if (entries.length === 0) return null;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs font-medium text-neutral-500">{title}</span>
        <CopyButton text={entries.map(([k, v]) => `${prefix}${k}: ${v}`).join("\n")} />
      </div>
      <div className="space-y-0.5">
        {entries.map(([k, v]) => (
          <div key={k} className="flex gap-2 text-xs">
            <span className="shrink-0 font-mono text-brand">{prefix}{k}</span>
            <span className="truncate text-neutral-500" title={v}>
              {v}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
