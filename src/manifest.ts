import { defineManifest } from "@crxjs/vite-plugin";
import pkg from "../package.json";

// The manifest is authored as typed code so CRXJS can resolve the source entry
// paths and rewrite them to the built files. See docs §2 for field meanings.
export default defineManifest({
  manifest_version: 3,
  name: "Frontend Developer Toolkit",
  version: pkg.version,
  description: pkg.description,

  action: {
    default_title: "Open Frontend Dev Toolkit",
  },

  icons: {
    "16": "icons/icon-16.png",
    "48": "icons/icon-48.png",
    "128": "icons/icon-128.png",
  },

  background: {
    service_worker: "src/background/index.ts",
    type: "module",
  },

  side_panel: {
    default_path: "src/sidepanel/index.html",
  },

  options_page: "src/options/index.html",

  content_scripts: [
    {
      matches: ["<all_urls>"],
      js: ["src/content/index.ts"],
      run_at: "document_idle",
      all_frames: false,
    },
  ],

  // Keyboard shortcut to open the panel (rebindable at chrome://extensions/shortcuts).
  commands: {
    "open-toolkit": {
      suggested_key: { default: "Ctrl+Shift+K", mac: "Command+Shift+K" },
      description: "Open the Frontend Dev Toolkit side panel",
    },
  },

  permissions: [
    "sidePanel",
    "storage",
    "cookies",
    "scripting",
    "activeTab",
    "tabs",
    "contextMenus",
  ],

  // Broad host access powers the cookie viewer, screenshot capture, and the
  // content script on every site. For a published build, narrow this — see docs §8.
  host_permissions: ["<all_urls>"],
});
