import { useState } from "react";
import { ToolHeader, Button, Input, ErrorNote, Empty, CopyButton } from "../ui";
import { askPage } from "@/shared/chrome";
import type { CssVar } from "@/shared/messages";

export default function CssVariables() {
  const [vars, setVars] = useState<CssVar[] | null>(null);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function scan() {
    setError("");
    setLoading(true);
    try {
      setVars(await askPage<CssVar[]>({ type: "PAGE_CSS_VARS" }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const shown = vars?.filter((v) => `${v.name} ${v.value}`.toLowerCase().includes(q.toLowerCase())) ?? [];
  const isColor = (v: string) => /^#|rgb|hsl/.test(v.trim());

  return (
    <div className="space-y-2">
      <ToolHeader title="CSS Variable Viewer" desc="All custom properties (--vars) resolved on this page." />
      <div className="flex gap-1.5">
        <Button variant="primary" onClick={scan} disabled={loading}>
          {loading ? "Scanning…" : vars ? "Rescan" : "Scan page"}
        </Button>
        {vars && <CopyButton text={vars.map((v) => `${v.name}: ${v.value};`).join("\n")} label="Copy all" />}
      </div>
      <ErrorNote>{error}</ErrorNote>
      {vars && vars.length > 0 && <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter…" />}
      {vars && shown.length === 0 && <Empty>No CSS variables found (or none match the filter).</Empty>}
      <div className="space-y-1">
        {shown.map((v) => (
          <div key={v.name} className="flex items-center gap-1.5 rounded-md border border-black/10 px-2 py-1 text-xs dark:border-white/10">
            {isColor(v.value) && <span className="h-3 w-3 shrink-0 rounded-sm border border-black/20" style={{ background: v.value }} />}
            <code className="truncate font-mono text-brand" title={v.name}>
              {v.name}
            </code>
            <span className="flex-1 truncate text-right font-mono text-neutral-500" title={v.value}>
              {v.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
