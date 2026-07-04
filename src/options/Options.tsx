import { useState } from "react";
import { useSettings, useTheme, type ThemePref } from "@/shared/settings";
import { CLIPBOARD_KEY } from "@/shared/messages";
import { TOOLS } from "../sidepanel/registry";

export default function Options() {
  const [settings, patch] = useSettings();
  useTheme(settings.theme);
  const [cleared, setCleared] = useState(false);

  async function clearData() {
    if (!confirm("Clear clipboard history and all stored data? Settings are kept.")) return;
    await chrome.storage.local.remove(CLIPBOARD_KEY);
    await chrome.storage.session.clear();
    setCleared(true);
    setTimeout(() => setCleared(false), 1500);
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <div className="mx-auto max-w-lg space-y-5 p-6">
        <header className="flex items-center gap-2">
          <span className="text-xl">🧰</span>
          <h1 className="text-lg font-semibold">Frontend Dev Toolkit — Settings</h1>
        </header>

        <Section title="Appearance">
          <Row label="Theme">
            <div className="flex gap-1.5">
              {(["system", "light", "dark"] as ThemePref[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => patch({ theme: t })}
                  className={settings.theme === t ? "btn-primary" : "btn-ghost"}
                >
                  {t}
                </button>
              ))}
            </div>
          </Row>
        </Section>

        <Section title="Clipboard history">
          <Row label="Capture copied text from pages">
            <Toggle on={settings.captureClipboard} onChange={(v) => patch({ captureClipboard: v })} />
          </Row>
          <Row label="Max items to keep">
            <input
              type="number"
              min={5}
              max={500}
              value={settings.clipboardMax}
              onChange={(e) => patch({ clipboardMax: Math.max(5, Math.min(500, Number(e.target.value) || 50)) })}
              className="field w-24"
            />
          </Row>
        </Section>

        <Section title="Behavior">
          <Row label="Tool to open by default">
            <select
              value={settings.defaultToolId ?? ""}
              onChange={(e) => patch({ defaultToolId: e.target.value || null })}
              className="field w-52"
            >
              <option value="">Home (tool grid)</option>
              {TOOLS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </Row>
          <Row label="Keyboard shortcut">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
              }}
              className="text-xs text-brand underline"
            >
              Change at chrome://extensions/shortcuts
            </a>
          </Row>
        </Section>

        <Section title="Data">
          <Row label="Clear stored data">
            <button type="button" onClick={clearData} className="btn-ghost">
              {cleared ? "✓ Cleared" : "Clear now"}
            </button>
          </Row>
        </Section>

        <footer className="pt-4 text-center text-xs text-neutral-500">
          {TOOLS.length} tools · Manifest V3 · settings sync across this browser profile
        </footer>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card space-y-2">
      <h2 className="text-sm font-semibold">{title}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm">{label}</span>
      {children}
    </div>
  );
}

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 rounded-full transition-colors ${on ? "bg-brand" : "bg-black/20 dark:bg-white/20"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}
