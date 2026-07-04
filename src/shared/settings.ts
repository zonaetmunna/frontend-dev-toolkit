// Typed settings store (docs §6). Persisted in chrome.storage.local so it is
// shared across the side panel, options page, background worker, and content
// script — and every context can subscribe to changes via storage.onChanged.
import { useEffect, useState } from "react";

export type ThemePref = "system" | "light" | "dark";

export interface Settings {
  theme: ThemePref;
  captureClipboard: boolean;
  clipboardMax: number;
  defaultToolId: string | null;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: "system",
  captureClipboard: true,
  clipboardMax: 50,
  defaultToolId: null,
};

const KEY = "settings";

export async function getSettings(): Promise<Settings> {
  const { [KEY]: s } = await chrome.storage.local.get(KEY);
  return { ...DEFAULT_SETTINGS, ...(s as Partial<Settings> | undefined) };
}

export async function setSettings(patch: Partial<Settings>): Promise<Settings> {
  const next = { ...(await getSettings()), ...patch };
  await chrome.storage.local.set({ [KEY]: next });
  return next;
}

export function onSettingsChanged(fn: (s: Settings) => void): () => void {
  const listener = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
    if (area === "local" && changes[KEY]) {
      fn({ ...DEFAULT_SETTINGS, ...(changes[KEY].newValue as Partial<Settings>) });
    }
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}

/** React hook: current settings + a patch function, live-updating across contexts. */
export function useSettings(): [Settings, (patch: Partial<Settings>) => void] {
  const [settings, setLocal] = useState<Settings>(DEFAULT_SETTINGS);
  useEffect(() => {
    void getSettings().then(setLocal);
    return onSettingsChanged(setLocal);
  }, []);
  return [settings, (patch) => void setSettings(patch)];
}

/** Applies the theme preference to <html> as a `dark` class (Tailwind darkMode: 'class'). */
export function useTheme(theme: ThemePref): void {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", dark);
    };
    apply();
    if (theme === "system") {
      media.addEventListener("change", apply);
      return () => media.removeEventListener("change", apply);
    }
  }, [theme]);
}
