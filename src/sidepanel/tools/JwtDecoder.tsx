import { useEffect, useMemo, useState } from "react";
import { ToolHeader, Textarea, ErrorNote, CopyButton } from "../ui";
import type { ToolProps } from "../tool";

function b64urlToJson(part: string): unknown {
  const b64 = part.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(part.length / 4) * 4, "=");
  const json = decodeURIComponent(
    atob(b64)
      .split("")
      .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
      .join(""),
  );
  return JSON.parse(json);
}

const SAMPLE =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0IiwibmFtZSI6IkFkYSIsImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoxOTAwMDAwMDAwfQ.sig";

export default function JwtDecoder({ initialInput }: ToolProps) {
  const [token, setToken] = useState(initialInput ?? SAMPLE);

  useEffect(() => {
    if (initialInput !== undefined) setToken(initialInput);
  }, [initialInput]);

  const decoded = useMemo(() => {
    const parts = token.trim().split(".");
    if (parts.length < 2) return { error: "A JWT has 3 dot-separated parts (header.payload.signature)." };
    try {
      const header = b64urlToJson(parts[0]);
      const payload = b64urlToJson(parts[1]) as Record<string, unknown>;
      return { header, payload };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [token]);

  const fmt = (v: unknown) => JSON.stringify(v, null, 2);
  const claim = (decoded as { payload?: Record<string, unknown> }).payload;

  return (
    <div className="space-y-2">
      <ToolHeader title="JWT Decoder" desc="Decode header & payload. Signature is NOT verified." />
      <Textarea rows={4} value={token} onChange={(e) => setToken(e.target.value)} placeholder="Paste a JWT…" />
      {"error" in decoded && decoded.error ? (
        <ErrorNote>{decoded.error}</ErrorNote>
      ) : (
        <>
          <Section title="Header" json={fmt((decoded as { header: unknown }).header)} />
          <Section title="Payload" json={fmt(claim)} />
          {claim && (
            <div className="card space-y-1 text-xs">
              {"iat" in claim && <TimeRow label="Issued (iat)" ts={Number(claim.iat)} />}
              {"exp" in claim && <TimeRow label="Expires (exp)" ts={Number(claim.exp)} />}
              {"exp" in claim && (
                <div className={Number(claim.exp) * 1000 < Date.now() ? "text-red-500" : "text-green-600"}>
                  {Number(claim.exp) * 1000 < Date.now() ? "● Expired" : "● Not expired"}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Section({ title, json }: { title: string; json: string }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs font-medium text-neutral-500">{title}</span>
        <CopyButton text={json} />
      </div>
      <pre className="overflow-auto rounded-md border border-black/10 bg-black/[0.02] p-2 font-mono text-xs dark:border-white/10 dark:bg-white/[0.03]">
        {json}
      </pre>
    </div>
  );
}

function TimeRow({ label, ts }: { label: string; ts: number }) {
  if (!Number.isFinite(ts)) return null;
  return (
    <div className="flex justify-between">
      <span className="text-neutral-500">{label}</span>
      <span className="font-mono">{new Date(ts * 1000).toLocaleString()}</span>
    </div>
  );
}
