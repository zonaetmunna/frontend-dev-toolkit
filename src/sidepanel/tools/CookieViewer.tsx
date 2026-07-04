import { useState } from "react";
import { ToolHeader, Button, Input, ErrorNote, Empty, CopyButton } from "../ui";
import { getActiveTab, isRestrictedUrl } from "@/shared/chrome";

// Uses the chrome.cookies API directly from the side panel (an extension page has
// full API access). Needs "cookies" permission + host access (docs §7/§8).
export default function CookieViewer() {
  const [cookies, setCookies] = useState<chrome.cookies.Cookie[] | null>(null);
  const [url, setUrl] = useState("");
  const [origin, setOrigin] = useState("");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      const tab = await getActiveTab();
      if (!tab?.url || isRestrictedUrl(tab.url)) throw new Error("Open a normal website first.");
      setUrl(tab.url);
      setOrigin(new URL(tab.url).origin);
      setCookies(await chrome.cookies.getAll({ url: tab.url }));
    } catch (e) {
      setCookies(null);
      setError((e as Error).message);
    }
  }

  async function del(c: chrome.cookies.Cookie) {
    try {
      const scheme = c.secure ? "https" : "http";
      await chrome.cookies.remove({ url: `${scheme}://${c.domain.replace(/^\./, "")}${c.path}`, name: c.name });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const shown = cookies?.filter((c) => `${c.name} ${c.value} ${c.domain}`.toLowerCase().includes(q.toLowerCase())) ?? [];
  const asHeader = shown.map((c) => `${c.name}=${c.value}`).join("; ");

  return (
    <div className="space-y-2">
      <ToolHeader title="Cookie Viewer" desc="Inspect, copy, and delete cookies for the current page." />
      <div className="flex items-center gap-1.5">
        <Button variant="primary" onClick={load}>
          {cookies ? "Reload" : "Load cookies"}
        </Button>
        {origin && <span className="truncate text-xs text-neutral-500">{origin}</span>}
      </div>
      <ErrorNote>{error}</ErrorNote>
      {cookies && cookies.length > 0 && (
        <div className="flex gap-1.5">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter…" className="flex-1" />
          <CopyButton text={asHeader} label="Copy header" />
        </div>
      )}
      {cookies && cookies.length === 0 && <Empty>No cookies for {url}.</Empty>}
      <div className="space-y-1">
        {shown.map((c) => (
          <div key={`${c.name}@${c.domain}${c.path}`} className="rounded-md border border-black/10 p-1.5 dark:border-white/10">
            <div className="flex items-center justify-between gap-2">
              <code className="truncate font-mono text-xs font-medium text-brand" title={c.name}>
                {c.name}
              </code>
              <div className="flex shrink-0 gap-1">
                <CopyButton text={c.value} label="Value" />
                <Button onClick={() => del(c)}>✕</Button>
              </div>
            </div>
            <div className="mt-0.5 max-h-16 overflow-auto font-mono text-xs break-all text-neutral-500">{c.value}</div>
            <div className="mt-1 flex flex-wrap gap-1 text-[10px] text-neutral-500">
              <Tag>{c.domain}</Tag>
              <Tag>{c.path}</Tag>
              {c.secure && <Tag>Secure</Tag>}
              {c.httpOnly && <Tag>HttpOnly</Tag>}
              {c.sameSite && c.sameSite !== "unspecified" && <Tag>SameSite={c.sameSite}</Tag>}
              {c.session ? <Tag>session</Tag> : c.expirationDate && <Tag>exp {new Date(c.expirationDate * 1000).toLocaleDateString()}</Tag>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return <span className="rounded bg-black/5 px-1 py-0.5 dark:bg-white/10">{children}</span>;
}
