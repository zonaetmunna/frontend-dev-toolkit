import { useEffect, useState } from "react";
import { ToolHeader, Textarea, Button, CopyButton, ErrorNote } from "../ui";
import type { ToolProps } from "../tool";

export default function JsonFormatter({ initialInput }: ToolProps) {
  const [input, setInput] = useState(initialInput ?? '{"hello":"world","nums":[1,2,3]}');
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialInput !== undefined) setInput(initialInput);
  }, [initialInput]);

  function run(indent: number | null) {
    setError("");
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, indent ?? undefined));
    } catch (e) {
      setOutput("");
      setError((e as Error).message);
    }
  }

  return (
    <div className="space-y-2">
      <ToolHeader title="JSON Formatter" desc="Pretty-print, minify, and validate JSON." />
      <Textarea rows={6} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste JSON…" />
      <div className="flex flex-wrap gap-1.5">
        <Button variant="primary" onClick={() => run(2)}>
          Format
        </Button>
        <Button onClick={() => run(null)}>Minify</Button>
        <Button onClick={() => run(2)}>Validate</Button>
        {output && <CopyButton text={output} />}
      </div>
      <ErrorNote>{error && `Invalid JSON: ${error}`}</ErrorNote>
      {output && (
        <pre className="max-h-72 overflow-auto rounded-md border border-black/10 bg-black/[0.02] p-2 font-mono text-xs dark:border-white/10 dark:bg-white/[0.03]">
          {output}
        </pre>
      )}
    </div>
  );
}
