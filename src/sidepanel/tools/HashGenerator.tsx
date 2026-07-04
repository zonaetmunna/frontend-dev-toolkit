import { useEffect, useState } from "react";
import { ToolHeader, Textarea, CopyButton } from "../ui";
import type { ToolProps } from "../tool";

const ALGOS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;

async function hash(algo: string, text: string): Promise<string> {
  const buf = await crypto.subtle.digest(algo, new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function HashGenerator({ initialInput }: ToolProps) {
  const [text, setText] = useState(initialInput ?? "hello world");
  const [out, setOut] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialInput !== undefined) setText(initialInput);
  }, [initialInput]);

  useEffect(() => {
    let cancelled = false;
    Promise.all(ALGOS.map((a) => hash(a, text).then((h) => [a, h] as const))).then((pairs) => {
      if (!cancelled) setOut(Object.fromEntries(pairs));
    });
    return () => {
      cancelled = true;
    };
  }, [text]);

  return (
    <div className="space-y-2">
      <ToolHeader title="Hash Generator" desc="SHA-1/256/384/512 via the Web Crypto API (SubtleCrypto)." />
      <Textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Text to hash…" />
      <div className="space-y-1">
        {ALGOS.map((a) => (
          <div key={a} className="rounded-md border border-black/10 p-1.5 dark:border-white/10">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-medium text-brand">{a}</span>
              <CopyButton text={out[a] ?? ""} />
            </div>
            <div className="mt-0.5 font-mono text-[11px] break-all text-neutral-500">{out[a]}</div>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-neutral-500">Note: MD5 is intentionally omitted — SubtleCrypto doesn't provide it (it's insecure).</p>
    </div>
  );
}
