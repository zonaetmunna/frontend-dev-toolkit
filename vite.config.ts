import { defineConfig } from "vite";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { crx } from "@crxjs/vite-plugin";
import manifest from "./src/manifest.ts";

// CRXJS reads the manifest, wires every entry point (side panel, content script,
// background worker), and gives HMR for extension pages + auto-reload for content
// scripts. See README "How the build works".
export default defineConfig({
  plugins: [react(), crx({ manifest })],
  resolve: {
    alias: { "@": resolve(__dirname, "src") },
  },
  server: {
    port: 5173,
    strictPort: true,
    hmr: { port: 5173 },
  },
  build: {
    target: "es2022",
    sourcemap: false,
  },
});
