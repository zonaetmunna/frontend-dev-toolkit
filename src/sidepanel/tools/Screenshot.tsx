import { useState } from "react";
import { ToolHeader, Button, ErrorNote, Empty } from "../ui";
import { getActiveTab, isRestrictedUrl } from "@/shared/chrome";

// Captures the visible area of the current tab via chrome.tabs.captureVisibleTab
// (allowed by activeTab / host permission). No downloads permission needed — we
// use an <a download> with the data URL.
export default function Screenshot() {
  const [img, setImg] = useState("");
  const [format, setFormat] = useState<"png" | "jpeg">("png");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function capture() {
    setError("");
    setBusy(true);
    try {
      const tab = await getActiveTab();
      if (!tab?.url || isRestrictedUrl(tab.url)) throw new Error("Can't capture this page. Open a normal website.");
      const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, {
        format,
        quality: format === "jpeg" ? 92 : undefined,
      });
      setImg(dataUrl);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const filename = `screenshot-${Date.now()}.${format}`;

  return (
    <div className="space-y-2">
      <ToolHeader title="Screenshot" desc="Capture the visible part of the current tab." />
      <div className="flex items-center gap-1.5">
        <Button variant="primary" onClick={capture} disabled={busy}>
          {busy ? "Capturing…" : "📸 Capture visible tab"}
        </Button>
        <select
          value={format}
          onChange={(e) => setFormat(e.target.value as "png" | "jpeg")}
          className="field w-24"
          aria-label="format"
        >
          <option value="png">PNG</option>
          <option value="jpeg">JPEG</option>
        </select>
      </div>
      <ErrorNote>{error}</ErrorNote>
      {!img && !error && <Empty>Capture to preview and download.</Empty>}
      {img && (
        <div className="space-y-1.5">
          <img src={img} alt="capture" className="w-full rounded-md border border-black/10 dark:border-white/10" />
          <a href={img} download={filename} className="btn-primary w-full">
            ⬇ Download {filename}
          </a>
        </div>
      )}
    </div>
  );
}
