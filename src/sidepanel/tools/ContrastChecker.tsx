import { useState } from "react";
import { ToolHeader, Input, Field } from "../ui";

function toRgb(hex: string): [number, number, number] | null {
  let m = hex.trim().replace(/^#/, "");
  if (m.length === 3) m = m.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(m)) return null;
  return [parseInt(m.slice(0, 2), 16), parseInt(m.slice(2, 4), 16), parseInt(m.slice(4, 6), 16)];
}

// WCAG relative luminance + contrast ratio.
function luminance([r, g, b]: [number, number, number]): number {
  const a = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}

function ratio(fg: [number, number, number], bg: [number, number, number]): number {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

export default function ContrastChecker() {
  const [fg, setFg] = useState("#4b4b4b");
  const [bg, setBg] = useState("#ffffff");
  const fgRgb = toRgb(fg);
  const bgRgb = toRgb(bg);
  const cr = fgRgb && bgRgb ? ratio(fgRgb, bgRgb) : null;

  const checks = cr
    ? [
        { label: "AA · normal text", pass: cr >= 4.5, need: "4.5" },
        { label: "AA · large text", pass: cr >= 3, need: "3" },
        { label: "AAA · normal text", pass: cr >= 7, need: "7" },
        { label: "AAA · large text", pass: cr >= 4.5, need: "4.5" },
      ]
    : [];

  return (
    <div className="space-y-2">
      <ToolHeader title="Contrast Checker" desc="WCAG contrast ratio for foreground vs. background." />
      <div className="grid grid-cols-2 gap-1.5">
        <Field label="Foreground">
          <div className="flex gap-1">
            <Input value={fg} onChange={(e) => setFg(e.target.value)} />
            <input type="color" value={fgRgb ? fg : "#000000"} onChange={(e) => setFg(e.target.value)} className="h-9 w-9 rounded" aria-label="fg" />
          </div>
        </Field>
        <Field label="Background">
          <div className="flex gap-1">
            <Input value={bg} onChange={(e) => setBg(e.target.value)} />
            <input type="color" value={bgRgb ? bg : "#ffffff"} onChange={(e) => setBg(e.target.value)} className="h-9 w-9 rounded" aria-label="bg" />
          </div>
        </Field>
      </div>

      <div className="rounded-md border border-black/10 p-3 dark:border-white/10" style={{ background: bgRgb ? bg : undefined, color: fgRgb ? fg : undefined }}>
        <div className="text-base font-semibold">Large text sample</div>
        <div className="text-xs">The quick brown fox jumps over the lazy dog. 0123456789</div>
      </div>

      {cr && (
        <>
          <div className="text-center">
            <span className="font-mono text-2xl font-bold">{cr.toFixed(2)}</span>
            <span className="text-xs text-neutral-500"> : 1</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {checks.map((c) => (
              <div
                key={c.label}
                className={`rounded-md border px-2 py-1.5 text-xs ${
                  c.pass
                    ? "border-green-500/40 bg-green-500/10 text-green-600 dark:text-green-400"
                    : "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{c.label}</span>
                  <span className="font-semibold">{c.pass ? "PASS" : "FAIL"}</span>
                </div>
                <div className="text-[10px] opacity-70">needs ≥ {c.need}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
