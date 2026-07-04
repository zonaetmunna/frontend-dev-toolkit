import { useState } from "react";
import { ToolHeader, Button, CopyButton, Input, Field } from "../ui";

export default function UuidGenerator() {
  const [count, setCount] = useState(5);
  const [ids, setIds] = useState<string[]>(() => [crypto.randomUUID()]);

  function gen() {
    const n = Math.max(1, Math.min(100, count || 1));
    setIds(Array.from({ length: n }, () => crypto.randomUUID()));
  }

  return (
    <div className="space-y-2">
      <ToolHeader title="UUID Generator" desc="Cryptographically-random v4 UUIDs." />
      <div className="flex items-end gap-1.5">
        <div className="w-24">
          <Field label="How many">
            <Input
              type="number"
              min={1}
              max={100}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            />
          </Field>
        </div>
        <Button variant="primary" onClick={gen}>
          Generate
        </Button>
        {ids.length > 0 && <CopyButton text={ids.join("\n")} label="Copy all" />}
      </div>
      <div className="space-y-1">
        {ids.map((id, i) => (
          <div
            key={i}
            className="flex items-center justify-between rounded-md border border-black/10 px-2 py-1 font-mono text-xs dark:border-white/10"
          >
            <span className="truncate">{id}</span>
            <CopyButton text={id} />
          </div>
        ))}
      </div>
    </div>
  );
}
