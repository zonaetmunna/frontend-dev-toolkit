import { useState } from "react";
import { ToolHeader, Input, Button, Field, CopyButton, ErrorNote } from "../ui";

function fromUnix(raw: string): Date | null {
  const n = Number(raw.trim());
  if (!Number.isFinite(n) || raw.trim() === "") return null;
  // Heuristic: >= 1e12 is milliseconds, otherwise seconds.
  const ms = Math.abs(n) >= 1e12 ? n : n * 1000;
  const d = new Date(ms);
  return Number.isNaN(d.getTime()) ? null : d;
}

function relative(d: Date): string {
  const diff = d.getTime() - Date.now();
  const abs = Math.abs(diff);
  const units: [number, string][] = [
    [86400000, "day"],
    [3600000, "hour"],
    [60000, "minute"],
    [1000, "second"],
  ];
  for (const [ms, name] of units) {
    if (abs >= ms) {
      const v = Math.round(diff / ms);
      return new Intl.RelativeTimeFormat(undefined, { numeric: "auto" }).format(v, name as Intl.RelativeTimeFormatUnit);
    }
  }
  return "just now";
}

export default function TimestampConverter() {
  const [unix, setUnix] = useState(String(Math.floor(Date.now() / 1000)));
  const [dateStr, setDateStr] = useState("");
  const d = fromUnix(unix);

  function useNow() {
    setUnix(String(Math.floor(Date.now() / 1000)));
    setDateStr("");
  }

  function fromDate() {
    const parsed = new Date(dateStr);
    if (!Number.isNaN(parsed.getTime())) setUnix(String(Math.floor(parsed.getTime() / 1000)));
  }

  return (
    <div className="space-y-2">
      <ToolHeader title="Timestamp Converter" desc="Unix ⇄ human date. Auto-detects seconds vs. milliseconds." />
      <div className="flex items-end gap-1.5">
        <div className="flex-1">
          <Field label="Unix timestamp">
            <Input value={unix} onChange={(e) => setUnix(e.target.value)} placeholder="e.g. 1700000000" />
          </Field>
        </div>
        <Button variant="primary" onClick={useNow}>
          Now
        </Button>
      </div>
      {unix && !d && <ErrorNote>Not a valid timestamp.</ErrorNote>}
      {d && (
        <div className="space-y-1">
          <Row label="ISO 8601" value={d.toISOString()} />
          <Row label="Local" value={d.toLocaleString()} />
          <Row label="UTC" value={d.toUTCString()} />
          <Row label="Relative" value={relative(d)} />
          <Row label="Seconds" value={String(Math.floor(d.getTime() / 1000))} />
          <Row label="Milliseconds" value={String(d.getTime())} />
        </div>
      )}
      <div className="border-t border-black/10 pt-2 dark:border-white/10">
        <Field label="…or parse a date string">
          <div className="flex gap-1.5">
            <Input
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              placeholder="2026-07-05 or Jul 5 2026 14:00"
              className="flex-1"
            />
            <Button onClick={fromDate}>Convert →</Button>
          </div>
        </Field>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-md border border-black/10 px-2 py-1 text-xs dark:border-white/10">
      <span className="text-neutral-500">{label}</span>
      <span className="flex items-center gap-1.5 truncate font-mono" title={value}>
        {value}
        <CopyButton text={value} />
      </span>
    </div>
  );
}
