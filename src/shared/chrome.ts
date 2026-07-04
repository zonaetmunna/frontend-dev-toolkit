// Small helpers around the extension APIs so tool components stay clean.
import type { PageRequest, PageResponse } from "./messages";

/** The active tab in the current window (the page the user is looking at). */
export async function getActiveTab(): Promise<chrome.tabs.Tab | undefined> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

/**
 * Send a request to the content script in the active tab and get its response.
 * Throws a friendly error if the content script isn't reachable (e.g. on a
 * chrome:// page, the Web Store, or a freshly opened tab). See docs §5.
 */
export async function askPage<T>(req: PageRequest): Promise<T> {
  const tab = await getActiveTab();
  if (!tab?.id) throw new Error("No active tab.");
  if (isRestrictedUrl(tab.url)) {
    throw new Error("This page can't be inspected (browser-internal or store page). Open a normal website.");
  }
  let res: PageResponse<T>;
  try {
    res = (await chrome.tabs.sendMessage(tab.id, req)) as PageResponse<T>;
  } catch {
    throw new Error(
      "Couldn't reach the page. Reload the tab after (re)loading the extension, then try again.",
    );
  }
  if (!res) throw new Error("No response from the page.");
  if (!res.ok) throw new Error(res.error);
  return res.data;
}

/** Pages where content scripts can't run. */
export function isRestrictedUrl(url?: string): boolean {
  if (!url) return true;
  return (
    url.startsWith("chrome://") ||
    url.startsWith("edge://") ||
    url.startsWith("about:") ||
    url.startsWith("chrome-extension://") ||
    url.startsWith("https://chromewebstore.google.com") ||
    url.startsWith("https://chrome.google.com/webstore")
  );
}

/** Copy text to the clipboard from an extension page. */
export async function copyText(text: string): Promise<void> {
  await navigator.clipboard.writeText(text);
}
