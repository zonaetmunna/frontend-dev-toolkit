import { useEffect, useState } from "react";
import { ToolHeader, Button, ErrorNote, Empty, CopyButton } from "../ui";
import { askPage } from "@/shared/chrome";
import type { PickedElement, RuntimeEvent } from "@/shared/messages";

// CSS + Font Inspector. Click "Pick element", then click any element on the page;
// the content script gathers its computed styles and sends them back. See docs §4/§5.
export default function CssInspector() {
  const [picked, setPicked] = useState<PickedElement | null>(null);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onMsg = (evt: RuntimeEvent) => {
      if (evt.type === "ELEMENT_PICKED") {
        setPicked(evt.data);
        setPicking(false);
      } else if (evt.type === "PICK_CANCELLED") {
        setPicking(false);
      }
    };
    chrome.runtime.onMessage.addListener(onMsg);
    return () => chrome.runtime.onMessage.removeListener(onMsg);
  }, []);

  async function pick() {
    setError("");
    try {
      await askPage({ type: "PICK_ELEMENT" });
      setPicking(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const sel = picked
    ? `${picked.tag}${picked.id ? "#" + picked.id : ""}${picked.classes.length ? "." + picked.classes.join(".") : ""}`
    : "";

  return (
    <div className="space-y-2">
      <ToolHeader title="CSS & Font Inspector" desc="Pick an element to read its computed styles and fonts." />
      <div className="flex gap-1.5">
        <Button variant="primary" onClick={pick}>
          {picking ? "Click an element on the page…" : "🔍 Pick element"}
        </Button>
        {picking && (
          <Button onClick={() => askPage({ type: "CANCEL_PICK" }).finally(() => setPicking(false))}>Cancel</Button>
        )}
      </div>
      {picking && <div className="text-xs text-neutral-500">Hover to highlight, click to select, press Esc to cancel.</div>}
      <ErrorNote>{error}</ErrorNote>

      {!picked && !picking && <Empty>No element selected yet.</Empty>}

      {picked && (
        <div className="space-y-2">
          <div className="flex items-center justify-between rounded-md border border-black/10 px-2 py-1 dark:border-white/10">
            <code className="truncate font-mono text-xs text-brand" title={sel}>
              {sel}
            </code>
            <CopyButton text={sel} label="Selector" />
          </div>
          <div className="text-xs text-neutral-500">
            {picked.rect.width} × {picked.rect.height}px
          </div>
          <Group title="Font" rows={{ "font-family": picked.fontFamily, ...picked.typography }} />
          <Group title="Colors" rows={picked.colors} swatch />
          <Group title="Box model" rows={picked.box} />
          <Group title="Layout" rows={picked.layout} />
        </div>
      )}
    </div>
  );
}

function Group({ title, rows, swatch }: { title: string; rows: Record<string, string>; swatch?: boolean }) {
  const entries = Object.entries(rows).filter(([, v]) => v && v !== "none" && v !== "normal");
  if (entries.length === 0) return null;
  return (
    <div>
      <div className="mb-1 text-xs font-medium text-neutral-500">{title}</div>
      <div className="divide-y divide-black/5 overflow-hidden rounded-md border border-black/10 dark:divide-white/5 dark:border-white/10">
        {entries.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] items-center gap-2 px-2 py-1 text-xs">
            <span className="truncate font-mono text-neutral-500">{k}</span>
            <span className="flex items-center gap-1.5 truncate font-mono" title={v}>
              {swatch && /rgb|#|hsl/.test(v) && (
                <span className="h-3 w-3 shrink-0 rounded-sm border border-black/20" style={{ background: v }} />
              )}
              {v}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
