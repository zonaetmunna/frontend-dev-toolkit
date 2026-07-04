import { useState } from "react";
import { ToolHeader, Button, Input, Field, CopyButton, ErrorNote } from "../ui";

// EyeDropper is a real browser API but not always in the TS DOM lib.
interface EyeDropperResult {
  sRGBHex: string;
}
interface EyeDropperCtor {
  new (): { open: () => Promise<EyeDropperResult> };
}
const HasEyeDropper = "EyeDropper" in window;

function hexToRgb(hex: string): [number, number, number] | null {
  const m = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-f]{6}$/i.test(m)) return null;
  return [parseInt(m.slice(0, 2), 16), parseInt(m.slice(2, 4), 16), parseInt(m.slice(4, 6), 16)];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h = 0,
    s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

export default function ColorPicker() {
  const [hex, setHex] = useState("#6d5efc");
  const [error, setError] = useState("");

  async function pick() {
    setError("");
    try {
      const ctor = (window as unknown as { EyeDropper: EyeDropperCtor }).EyeDropper;
      const res = await new ctor().open();
      setHex(res.sRGBHex);
    } catch {
      /* user cancelled */
    }
  }

  const rgb = hexToRgb(hex);
  const hsl = rgb ? rgbToHsl(...rgb) : null;
  const rgbStr = rgb ? `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})` : "";
  const hslStr = hsl ? `hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)` : "";

  return (
    <div className="space-y-2">
      <ToolHeader title="Color Picker" desc="Pick any pixel on screen and convert formats." />
      {HasEyeDropper ? (
        <Button variant="primary" onClick={pick}>
          🎯 Pick a color from the screen
        </Button>
      ) : (
        <ErrorNote>EyeDropper API not available in this browser — type a hex value instead.</ErrorNote>
      )}
      <div className="flex items-center gap-2">
        <div className="h-12 w-12 shrink-0 rounded-md border border-black/10 dark:border-white/10" style={{ background: hex }} />
        <div className="flex-1">
          <Field label="Hex">
            <Input value={hex} onChange={(e) => setHex(e.target.value)} placeholder="#rrggbb" />
          </Field>
        </div>
        <input
          type="color"
          value={hexToRgb(hex) ? hex : "#000000"}
          onChange={(e) => setHex(e.target.value)}
          className="h-9 w-9 cursor-pointer rounded"
          aria-label="native color input"
        />
      </div>
      {!rgb && hex && <ErrorNote>Enter a 6-digit hex like #6d5efc.</ErrorNote>}
      {rgb && (
        <div className="space-y-1">
          <Row label={hex} />
          <Row label={rgbStr} />
          <Row label={hslStr} />
        </div>
      )}
      <ErrorNote>{error}</ErrorNote>
    </div>
  );
}

function Row({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-between rounded-md border border-black/10 px-2 py-1 font-mono text-xs dark:border-white/10">
      <span>{label}</span>
      <CopyButton text={label} />
    </div>
  );
}
