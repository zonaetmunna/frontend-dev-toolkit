import { useMemo, useState } from "react";
import { ToolHeader, Input, Empty, CopyButton } from "../ui";

// A small, extend-me cheatsheet mapping Tailwind classes to the CSS they emit.
// Add rows freely — the search below covers class name, CSS, and group.
const CHEATS: { cls: string; css: string; group: string }[] = [
  { cls: "flex", css: "display: flex", group: "Flexbox" },
  { cls: "inline-flex", css: "display: inline-flex", group: "Flexbox" },
  { cls: "flex-col", css: "flex-direction: column", group: "Flexbox" },
  { cls: "items-center", css: "align-items: center", group: "Flexbox" },
  { cls: "justify-between", css: "justify-content: space-between", group: "Flexbox" },
  { cls: "gap-2", css: "gap: 0.5rem", group: "Flexbox" },
  { cls: "grid", css: "display: grid", group: "Grid" },
  { cls: "grid-cols-3", css: "grid-template-columns: repeat(3, minmax(0,1fr))", group: "Grid" },
  { cls: "col-span-2", css: "grid-column: span 2 / span 2", group: "Grid" },
  { cls: "p-4", css: "padding: 1rem", group: "Spacing" },
  { cls: "px-2", css: "padding-left/right: 0.5rem", group: "Spacing" },
  { cls: "mt-6", css: "margin-top: 1.5rem", group: "Spacing" },
  { cls: "space-y-2", css: "margin-top on children: 0.5rem", group: "Spacing" },
  { cls: "w-full", css: "width: 100%", group: "Sizing" },
  { cls: "max-w-md", css: "max-width: 28rem", group: "Sizing" },
  { cls: "h-screen", css: "height: 100vh", group: "Sizing" },
  { cls: "text-sm", css: "font-size: 0.875rem; line-height: 1.25rem", group: "Typography" },
  { cls: "font-semibold", css: "font-weight: 600", group: "Typography" },
  { cls: "leading-tight", css: "line-height: 1.25", group: "Typography" },
  { cls: "tracking-wide", css: "letter-spacing: 0.025em", group: "Typography" },
  { cls: "text-center", css: "text-align: center", group: "Typography" },
  { cls: "rounded-lg", css: "border-radius: 0.5rem", group: "Borders" },
  { cls: "border", css: "border-width: 1px", group: "Borders" },
  { cls: "shadow-md", css: "box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1)", group: "Effects" },
  { cls: "opacity-50", css: "opacity: 0.5", group: "Effects" },
  { cls: "transition", css: "transition-property: … ; duration: 150ms", group: "Effects" },
  { cls: "absolute", css: "position: absolute", group: "Layout" },
  { cls: "relative", css: "position: relative", group: "Layout" },
  { cls: "z-10", css: "z-index: 10", group: "Layout" },
  { cls: "hidden", css: "display: none", group: "Layout" },
  { cls: "overflow-auto", css: "overflow: auto", group: "Layout" },
];

export default function TailwindHelper() {
  const [q, setQ] = useState("");
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return CHEATS;
    return CHEATS.filter((c) => `${c.cls} ${c.css} ${c.group}`.toLowerCase().includes(s));
  }, [q]);

  return (
    <div className="space-y-2">
      <ToolHeader title="Tailwind Helper" desc="Class → CSS cheatsheet. Search class, CSS, or group." />
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search e.g. flex, padding, grid…" />
      {rows.length === 0 ? (
        <Empty>No classes match “{q}”. Add your own in TailwindHelper.tsx.</Empty>
      ) : (
        <div className="space-y-1">
          {rows.map((c) => (
            <div key={c.cls} className="flex items-center gap-2 rounded-md border border-black/10 px-2 py-1 dark:border-white/10">
              <code className="rounded bg-brand/15 px-1.5 py-0.5 font-mono text-xs text-brand">{c.cls}</code>
              <span className="flex-1 truncate font-mono text-xs text-neutral-500" title={c.css}>
                {c.css}
              </span>
              <CopyButton text={c.cls} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
