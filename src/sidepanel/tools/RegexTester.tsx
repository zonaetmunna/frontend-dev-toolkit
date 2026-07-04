import { useMemo, useState } from "react";
import { ToolHeader, Input, Textarea, ErrorNote, Field } from "../ui";

export default function RegexTester() {
  const [pattern, setPattern] = useState("\\b(\\w+)@(\\w+)\\.\\w+\\b");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState("Contact ada@example.com or grace@navy.mil for details.");

  const result = useMemo(() => {
    if (!pattern) return { matches: [], error: "" };
    let re: RegExp;
    try {
      re = new RegExp(pattern, flags.includes("g") ? flags : flags + "g");
    } catch (e) {
      return { matches: [], error: (e as Error).message };
    }
    const matches: { text: string; index: number; groups: string[] }[] = [];
    let m: RegExpExecArray | null;
    let guard = 0;
    while ((m = re.exec(text)) && guard++ < 5000) {
      matches.push({ text: m[0], index: m.index, groups: m.slice(1) });
      if (m.index === re.lastIndex) re.lastIndex++;
    }
    return { matches, error: "" };
  }, [pattern, flags, text]);

  // Build highlighted output.
  const highlighted = useMemo(() => {
    if (result.error || result.matches.length === 0) return null;
    const parts: React.ReactNode[] = [];
    let cursor = 0;
    result.matches.forEach((mt, i) => {
      if (mt.index > cursor) parts.push(text.slice(cursor, mt.index));
      parts.push(
        <mark key={i} className="rounded bg-brand/30 px-0.5">
          {mt.text}
        </mark>,
      );
      cursor = mt.index + mt.text.length;
    });
    parts.push(text.slice(cursor));
    return parts;
  }, [result, text]);

  return (
    <div className="space-y-2">
      <ToolHeader title="Regex Tester" desc="Live matches, groups, and highlighting." />
      <div className="flex gap-1.5">
        <div className="flex-1">
          <Field label="Pattern">
            <Input value={pattern} onChange={(e) => setPattern(e.target.value)} />
          </Field>
        </div>
        <div className="w-20">
          <Field label="Flags">
            <Input value={flags} onChange={(e) => setFlags(e.target.value)} placeholder="gim" />
          </Field>
        </div>
      </div>
      <Field label="Test string">
        <Textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} />
      </Field>
      <ErrorNote>{result.error}</ErrorNote>
      {!result.error && (
        <>
          <div className="text-xs text-neutral-500">{result.matches.length} match(es)</div>
          {highlighted && (
            <div className="rounded-md border border-black/10 bg-black/[0.02] p-2 text-xs whitespace-pre-wrap dark:border-white/10 dark:bg-white/[0.03]">
              {highlighted}
            </div>
          )}
          {result.matches.some((m) => m.groups.length > 0) && (
            <div className="space-y-1">
              {result.matches.map((m, i) => (
                <div key={i} className="rounded-md border border-black/10 p-1.5 font-mono text-xs dark:border-white/10">
                  <span className="text-brand">{m.text}</span>
                  {m.groups.map((g, j) => (
                    <span key={j} className="ml-2 text-neutral-500">
                      ${j + 1}={g}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
