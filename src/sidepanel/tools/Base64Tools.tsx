import { useEffect, useState } from "react";
import { ToolHeader, Textarea, Button, CopyButton, ErrorNote } from "../ui";
import type { ToolProps } from "../tool";

// UTF-8 safe encode/decode (btoa/atob only handle Latin-1).
function encode(text: string, urlSafe: boolean): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  const b64 = btoa(bin);
  return urlSafe ? b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : b64;
}

function decode(b64: string): string {
  const norm = b64.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(b64.length / 4) * 4, "=");
  const bin = atob(norm);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export default function Base64Tools({ initialInput }: ToolProps) {
  const [text, setText] = useState(initialInput ?? "Hello, 世界 👋");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [urlSafe, setUrlSafe] = useState(false);
  const [out, setOut] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialInput !== undefined) setText(initialInput);
  }, [initialInput]);

  function run() {
    setError("");
    try {
      setOut(mode === "encode" ? encode(text, urlSafe) : decode(text));
    } catch (e) {
      setOut("");
      setError((e as Error).message);
    }
  }

  return (
    <div className="space-y-2">
      <ToolHeader title="Base64 Tools" desc="UTF-8 safe encode / decode, with URL-safe option." />
      <div className="flex gap-1.5">
        <Button variant={mode === "encode" ? "primary" : "ghost"} onClick={() => setMode("encode")}>
          Encode
        </Button>
        <Button variant={mode === "decode" ? "primary" : "ghost"} onClick={() => setMode("decode")}>
          Decode
        </Button>
        <label className="ml-auto flex items-center gap-1 text-xs text-neutral-500">
          <input type="checkbox" checked={urlSafe} onChange={(e) => setUrlSafe(e.target.checked)} />
          URL-safe
        </label>
      </div>
      <Textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="flex gap-1.5">
        <Button variant="primary" onClick={run}>
          Convert
        </Button>
        {out && <CopyButton text={out} />}
      </div>
      <ErrorNote>{error}</ErrorNote>
      {out && (
        <pre className="max-h-60 overflow-auto rounded-md border border-black/10 bg-black/[0.02] p-2 font-mono text-xs break-all whitespace-pre-wrap dark:border-white/10 dark:bg-white/[0.03]">
          {out}
        </pre>
      )}
    </div>
  );
}
