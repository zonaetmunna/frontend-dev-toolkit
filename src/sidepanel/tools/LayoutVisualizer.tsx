import { useState } from "react";
import { ToolHeader, Button, ErrorNote } from "../ui";
import { askPage } from "@/shared/chrome";

// Toggles outlines on the page's flex or grid containers via the content script,
// which injects a <style> and tags matching elements (docs §4).
export default function LayoutVisualizer() {
  const [mode, setMode] = useState<"flex" | "grid" | "off">("off");
  const [error, setError] = useState("");

  async function set(next: "flex" | "grid" | "off") {
    setError("");
    try {
      await askPage({ type: "OVERLAY", mode: next });
      setMode(next);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="space-y-2">
      <ToolHeader title="Flexbox & Grid Visualizer" desc="Outline every flex or grid container on the page." />
      <div className="flex gap-1.5">
        <Button variant={mode === "flex" ? "primary" : "ghost"} onClick={() => set("flex")}>
          Show flex
        </Button>
        <Button variant={mode === "grid" ? "primary" : "ghost"} onClick={() => set("grid")}>
          Show grid
        </Button>
        <Button variant={mode === "off" ? "primary" : "ghost"} onClick={() => set("off")}>
          Off
        </Button>
      </div>
      <ErrorNote>{error}</ErrorNote>
      <div className="card space-y-1 text-xs text-neutral-500">
        <div>
          <span className="mr-1 inline-block h-2 w-2 rounded-sm" style={{ background: "#22c55e" }} /> green dashed = flex
          container
        </div>
        <div>
          <span className="mr-1 inline-block h-2 w-2 rounded-sm" style={{ background: "#f59e0b" }} /> amber dashed = grid
          container
        </div>
        <p className="pt-1">Outlines update when you click — re-click after the page changes to refresh.</p>
      </div>
    </div>
  );
}
