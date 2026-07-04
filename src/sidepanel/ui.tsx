// Tiny shared UI kit so every tool looks consistent. Intentionally dependency-free
// (no component library) to keep the bundle small — swap for shadcn/ui if you like.
import { useState, type ReactNode, type TextareaHTMLAttributes, type InputHTMLAttributes } from "react";
import { copyText } from "@/shared/chrome";

export function ToolHeader({ title, desc }: { title: string; desc?: string }) {
  return (
    <div className="mb-3">
      <h2 className="text-sm font-semibold">{title}</h2>
      {desc && <p className="mt-0.5 text-xs text-neutral-500">{desc}</p>}
    </div>
  );
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea spellCheck={false} {...props} className={`field resize-y ${props.className ?? ""}`} />;
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`field ${props.className ?? ""}`} />;
}

export function Button({
  children,
  variant = "ghost",
  ...rest
}: { children: ReactNode; variant?: "primary" | "ghost" } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={`${variant === "primary" ? "btn-primary" : "btn-ghost"} ${rest.className ?? ""}`}
    >
      {children}
    </button>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button
      onClick={async () => {
        await copyText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1200);
      }}
    >
      {done ? "✓ Copied" : label}
    </Button>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <div className="rounded-md border border-red-400/40 bg-red-500/10 px-2.5 py-1.5 text-xs text-red-600 dark:text-red-400">
      {children}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="py-8 text-center text-xs text-neutral-500">{children}</div>;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-neutral-500">{label}</span>
      {children}
    </label>
  );
}

/** A key/value list used by the viewers. */
export function KV({ rows }: { rows: { k: string; v: string }[] }) {
  return (
    <div className="divide-y divide-black/5 overflow-hidden rounded-md border border-black/10 dark:divide-white/5 dark:border-white/10">
      {rows.map((r, i) => (
        <div key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-2 px-2 py-1.5 text-xs">
          <div className="truncate font-mono font-medium" title={r.k}>
            {r.k}
          </div>
          <div className="truncate font-mono text-neutral-500" title={r.v}>
            {r.v}
          </div>
        </div>
      ))}
    </div>
  );
}
