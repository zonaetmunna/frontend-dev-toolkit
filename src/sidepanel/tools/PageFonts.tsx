import { useState } from "react";
import { ToolHeader, Button, ErrorNote, Empty, CopyButton } from "../ui";
import { askPage } from "@/shared/chrome";
import type { FontUsage } from "@/shared/messages";

export default function PageFonts() {
  const [fonts, setFonts] = useState<FontUsage[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function scan() {
    setError("");
    setLoading(true);
    try {
      setFonts(await askPage<FontUsage[]>({ type: "PAGE_FONTS" }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const total = fonts?.reduce((a, f) => a + f.count, 0) ?? 0;

  return (
    <div className="space-y-2">
      <ToolHeader title="Page Fonts" desc="Every font-family actually rendered on the page, by usage." />
      <Button variant="primary" onClick={scan} disabled={loading}>
        {loading ? "Scanning…" : fonts ? "Rescan" : "Scan page"}
      </Button>
      <ErrorNote>{error}</ErrorNote>
      {fonts && fonts.length === 0 && <Empty>No fonts detected.</Empty>}
      <div className="space-y-1.5">
        {fonts?.map((f) => (
          <div key={f.family} className="rounded-md border border-black/10 p-2 dark:border-white/10">
            <div className="flex items-center justify-between">
              <code className="truncate font-mono text-xs font-medium text-brand" title={f.family}>
                {f.family}
              </code>
              <CopyButton text={f.family} />
            </div>
            <div className="mt-1 text-2xl leading-tight" style={{ fontFamily: f.family }}>
              {f.sample}
            </div>
            <div className="mt-0.5 h-1 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
              <div className="h-full bg-brand" style={{ width: `${total ? (f.count / total) * 100 : 0}%` }} />
            </div>
            <div className="mt-0.5 text-[10px] text-neutral-500">{f.count} elements</div>
          </div>
        ))}
      </div>
    </div>
  );
}
