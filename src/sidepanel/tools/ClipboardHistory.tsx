import { useEffect, useState } from "react";
import { ToolHeader, Button, Empty, CopyButton } from "../ui";
import { CLIPBOARD_KEY, type ClipItem } from "@/shared/messages";

// The content script captures text copied on any page and the background worker
// stores it (docs §3/§6). Here we just read + subscribe to that storage key.
export default function ClipboardHistory() {
  const [items, setItems] = useState<ClipItem[]>([]);

  useEffect(() => {
    chrome.storage.local.get(CLIPBOARD_KEY).then((r) => setItems((r[CLIPBOARD_KEY] as ClipItem[]) ?? []));
    const onChange = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === "local" && changes[CLIPBOARD_KEY]) setItems((changes[CLIPBOARD_KEY].newValue as ClipItem[]) ?? []);
    };
    chrome.storage.onChanged.addListener(onChange);
    return () => chrome.storage.onChanged.removeListener(onChange);
  }, []);

  async function clearAll() {
    await chrome.storage.local.set({ [CLIPBOARD_KEY]: [] });
  }

  return (
    <div className="space-y-2">
      <ToolHeader title="Clipboard History" desc="Text you copy on web pages is captured here." />
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-neutral-500">{items.length} item(s)</span>
        {items.length > 0 && (
          <Button className="ml-auto" onClick={clearAll}>
            Clear all
          </Button>
        )}
      </div>
      {items.length === 0 && <Empty>Nothing captured yet. Select text on a page and copy it (Ctrl/Cmd+C).</Empty>}
      <div className="space-y-1">
        {items.map((it) => (
          <div key={it.at} className="rounded-md border border-black/10 p-1.5 dark:border-white/10">
            <div className="flex items-start justify-between gap-2">
              <div className="max-h-20 flex-1 overflow-auto font-mono text-xs break-all whitespace-pre-wrap">{it.text}</div>
              <CopyButton text={it.text} />
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-neutral-500">
              <span className="truncate" title={it.url}>
                {safeHost(it.url)}
              </span>
              <span>{new Date(it.at).toLocaleTimeString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function safeHost(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
