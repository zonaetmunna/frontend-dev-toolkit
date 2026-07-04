import { useEffect, useMemo, useState } from "react";
import { TOOLS, CATEGORIES, type Tool } from "./registry";
import { useSettings, useTheme } from "@/shared/settings";
import { PENDING_KEY, type PendingInput } from "@/shared/messages";

const LAST_TOOL_KEY = "lastToolId";

export default function App() {
  const [settings] = useSettings();
  useTheme(settings.theme);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingInput | null>(null);
  const [q, setQ] = useState("");

  // On open: honor a context-menu routed selection, else the last/default tool.
  useEffect(() => {
    const applyPending = (p: PendingInput) => {
      setPending(p);
      setActiveId(p.toolId);
      void chrome.storage.session.set({ [LAST_TOOL_KEY]: p.toolId });
    };

    (async () => {
      const { [PENDING_KEY]: p } = await chrome.storage.session.get(PENDING_KEY);
      if (p) {
        applyPending(p as PendingInput);
        await chrome.storage.session.remove(PENDING_KEY);
        return;
      }
      const { [LAST_TOOL_KEY]: last } = await chrome.storage.session.get(LAST_TOOL_KEY);
      const start = (last as string) ?? settings.defaultToolId;
      if (start && TOOLS.some((t) => t.id === start)) setActiveId(start);
    })();

    // React to context-menu clicks while the panel is already open.
    const onChange = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === "session" && changes[PENDING_KEY]?.newValue) {
        applyPending(changes[PENDING_KEY].newValue as PendingInput);
        void chrome.storage.session.remove(PENDING_KEY);
      }
    };
    chrome.storage.onChanged.addListener(onChange);
    return () => chrome.storage.onChanged.removeListener(onChange);
  }, [settings.defaultToolId]);

  function open(id: string) {
    setPending(null); // manual navigation clears any routed input
    setActiveId(id);
    void chrome.storage.session.set({ [LAST_TOOL_KEY]: id });
  }

  function home() {
    setPending(null);
    setActiveId(null);
  }

  const active = TOOLS.find((t) => t.id === activeId) ?? null;
  const injected = active && pending?.toolId === active.id ? pending : null;

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? TOOLS.filter((t) => `${t.name} ${t.category}`.toLowerCase().includes(s)) : TOOLS;
  }, [q]);

  return (
    <div className="flex h-full flex-col bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <header className="flex items-center gap-2 border-b border-black/10 px-3 py-2 dark:border-white/10">
        {active ? (
          <button type="button" onClick={home} className="btn-ghost" title="Back to all tools">
            ← All tools
          </button>
        ) : (
          <>
            <span className="text-base">🧰</span>
            <h1 className="text-sm font-semibold">Frontend Dev Toolkit</h1>
          </>
        )}
        <button
          type="button"
          onClick={() => chrome.runtime.openOptionsPage()}
          className="btn-ghost ml-auto"
          title="Settings"
        >
          ⚙
        </button>
      </header>

      <main className="min-h-0 flex-1 overflow-auto p-3">
        {active ? (
          <active.Component key={injected?.nonce ?? active.id} initialInput={injected?.text} />
        ) : (
          <Home tools={filtered} q={q} setQ={setQ} onOpen={open} />
        )}
      </main>

      <footer className="border-t border-black/10 px-3 py-1.5 text-[10px] text-neutral-500 dark:border-white/10">
        {active?.needsPage ? "Acts on the current tab — open a normal website." : `${TOOLS.length} tools · MV3 side panel`}
      </footer>
    </div>
  );
}

function Home({
  tools,
  q,
  setQ,
  onOpen,
}: {
  tools: Tool[];
  q: string;
  setQ: (v: string) => void;
  onOpen: (id: string) => void;
}) {
  return (
    <div className="space-y-3">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tools…" className="field" />
      {CATEGORIES.map((cat) => {
        const items = tools.filter((t) => t.category === cat);
        if (items.length === 0) return null;
        return (
          <section key={cat}>
            <h2 className="mb-1.5 text-[11px] font-semibold tracking-wide text-neutral-500 uppercase">{cat}</h2>
            <div className="grid grid-cols-2 gap-1.5">
              {items.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onOpen(t.id)}
                  className="card flex items-center gap-2 text-left transition-colors hover:border-brand hover:bg-brand/5"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-brand/10 font-mono text-xs">
                    {t.icon}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-medium">{t.name}</span>
                    {t.needsPage && <span className="text-[10px] text-neutral-500">page tool</span>}
                  </span>
                </button>
              ))}
            </div>
          </section>
        );
      })}
      {tools.length === 0 && <p className="py-8 text-center text-xs text-neutral-500">No tools match “{q}”.</p>}
    </div>
  );
}
