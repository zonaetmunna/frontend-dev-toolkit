import { useEffect, useMemo, useState } from "react";
import { ToolHeader, Input, Button, ErrorNote, CopyButton } from "../ui";
import { getActiveTab } from "@/shared/chrome";
import type { ToolProps } from "../tool";

export default function UrlInspector({ initialInput }: ToolProps) {
  const [raw, setRaw] = useState(initialInput ?? "https://example.com:8443/path/page?q=hello&lang=en#section");

  useEffect(() => {
    if (initialInput !== undefined) setRaw(initialInput);
  }, [initialInput]);

  const parsed = useMemo(() => {
    try {
      return { url: new URL(raw), error: "" };
    } catch (e) {
      return { url: null, error: (e as Error).message };
    }
  }, [raw]);

  async function loadCurrent() {
    const tab = await getActiveTab();
    if (tab?.url) setRaw(tab.url);
  }

  const url = parsed.url;
  const params = url ? Array.from(url.searchParams.entries()) : [];

  function updateParam(i: number, key: string, value: string) {
    if (!url) return;
    const next = new URL(url.toString());
    const entries = Array.from(next.searchParams.entries());
    entries[i] = [key, value];
    next.search = new URLSearchParams(entries).toString();
    setRaw(next.toString());
  }

  function removeParam(i: number) {
    if (!url) return;
    const next = new URL(url.toString());
    const entries = Array.from(next.searchParams.entries()).filter((_, j) => j !== i);
    next.search = new URLSearchParams(entries).toString();
    setRaw(next.toString());
  }

  return (
    <div className="space-y-2">
      <ToolHeader title="URL Inspector" desc="Parse & edit any URL — components and query params." />
      <div className="flex gap-1.5">
        <Input value={raw} onChange={(e) => setRaw(e.target.value)} className="flex-1" placeholder="https://…" />
        <Button onClick={loadCurrent} title="Load the current tab's URL">
          Tab
        </Button>
      </div>
      <ErrorNote>{parsed.error && `Invalid URL: ${parsed.error}`}</ErrorNote>
      {url && (
        <>
          <div className="space-y-1">
            <Part label="protocol" value={url.protocol} />
            <Part label="host" value={url.host} />
            <Part label="pathname" value={url.pathname} />
            {url.port && <Part label="port" value={url.port} />}
            {url.hash && <Part label="hash" value={url.hash} />}
          </div>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">Query params ({params.length})</span>
            <CopyButton text={url.toString()} label="Copy URL" />
          </div>
          <div className="space-y-1">
            {params.map(([k, v], i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: rows are position-stable; index key keeps input focus while editing
              <div key={i} className="flex items-center gap-1">
                <Input value={k} onChange={(e) => updateParam(i, e.target.value, v)} className="w-1/3" />
                <span className="text-neutral-400">=</span>
                <Input value={v} onChange={(e) => updateParam(i, k, e.target.value)} className="flex-1" />
                <Button onClick={() => removeParam(i)}>✕</Button>
              </div>
            ))}
            {params.length === 0 && <p className="text-xs text-neutral-500">No query parameters.</p>}
          </div>
        </>
      )}
    </div>
  );
}

function Part({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-md border border-black/10 px-2 py-1 text-xs dark:border-white/10">
      <span className="text-neutral-500">{label}</span>
      <span className="truncate font-mono" title={value}>
        {value}
      </span>
    </div>
  );
}
