// The single source of truth for the tool list. To add a tool: write a component
// under tools/ (default-export a component taking optional ToolProps), then add
// one row here. The App renders everything from this array.
import type { ToolComponent } from "./tool";

import CssInspector from "./tools/CssInspector";
import CssVariables from "./tools/CssVariables";
import LayoutVisualizer from "./tools/LayoutVisualizer";
import MetaInspector from "./tools/MetaInspector";
import PageFonts from "./tools/PageFonts";
import Screenshot from "./tools/Screenshot";
import ColorPicker from "./tools/ColorPicker";
import ContrastChecker from "./tools/ContrastChecker";
import StorageViewer from "./tools/StorageViewer";
import IndexedDbViewer from "./tools/IndexedDbViewer";
import CookieViewer from "./tools/CookieViewer";
import ClipboardHistory from "./tools/ClipboardHistory";
import JsonFormatter from "./tools/JsonFormatter";
import JwtDecoder from "./tools/JwtDecoder";
import Base64Tools from "./tools/Base64Tools";
import RegexTester from "./tools/RegexTester";
import UuidGenerator from "./tools/UuidGenerator";
import HashGenerator from "./tools/HashGenerator";
import TimestampConverter from "./tools/TimestampConverter";
import UrlInspector from "./tools/UrlInspector";
import TailwindHelper from "./tools/TailwindHelper";

export type Category = "Inspect Page" | "Colors" | "Storage & Data" | "Encode & Generate";

export interface Tool {
  id: string;
  name: string;
  icon: string;
  category: Category;
  /** True if it reads/acts on the current web page (needs a normal http(s) tab). */
  needsPage?: boolean;
  Component: ToolComponent;
}

export const CATEGORIES: Category[] = ["Inspect Page", "Colors", "Storage & Data", "Encode & Generate"];

export const TOOLS: Tool[] = [
  // Inspect Page
  { id: "css-inspector", name: "CSS & Font Inspector", icon: "🔍", category: "Inspect Page", needsPage: true, Component: CssInspector },
  { id: "css-vars", name: "CSS Variables", icon: "🎨", category: "Inspect Page", needsPage: true, Component: CssVariables },
  { id: "layout", name: "Flex / Grid Visualizer", icon: "🧱", category: "Inspect Page", needsPage: true, Component: LayoutVisualizer },
  { id: "meta", name: "Meta / SEO Inspector", icon: "🏷️", category: "Inspect Page", needsPage: true, Component: MetaInspector },
  { id: "fonts", name: "Page Fonts", icon: "🔤", category: "Inspect Page", needsPage: true, Component: PageFonts },
  { id: "screenshot", name: "Screenshot", icon: "📸", category: "Inspect Page", needsPage: true, Component: Screenshot },

  // Colors
  { id: "color", name: "Color Picker", icon: "🌈", category: "Colors", Component: ColorPicker },
  { id: "contrast", name: "Contrast Checker", icon: "◐", category: "Colors", Component: ContrastChecker },

  // Storage & Data
  { id: "storage", name: "Web Storage Viewer", icon: "🗄️", category: "Storage & Data", needsPage: true, Component: StorageViewer },
  { id: "indexeddb", name: "IndexedDB Viewer", icon: "📦", category: "Storage & Data", needsPage: true, Component: IndexedDbViewer },
  { id: "cookies", name: "Cookie Viewer", icon: "🍪", category: "Storage & Data", needsPage: true, Component: CookieViewer },
  { id: "clipboard", name: "Clipboard History", icon: "📋", category: "Storage & Data", Component: ClipboardHistory },

  // Encode & Generate
  { id: "json", name: "JSON Formatter", icon: "{ }", category: "Encode & Generate", Component: JsonFormatter },
  { id: "jwt", name: "JWT Decoder", icon: "🔐", category: "Encode & Generate", Component: JwtDecoder },
  { id: "base64", name: "Base64 Tools", icon: "🔡", category: "Encode & Generate", Component: Base64Tools },
  { id: "regex", name: "Regex Tester", icon: ".*", category: "Encode & Generate", Component: RegexTester },
  { id: "uuid", name: "UUID Generator", icon: "🆔", category: "Encode & Generate", Component: UuidGenerator },
  { id: "hash", name: "Hash Generator", icon: "#️⃣", category: "Encode & Generate", Component: HashGenerator },
  { id: "timestamp", name: "Timestamp Converter", icon: "🕒", category: "Encode & Generate", Component: TimestampConverter },
  { id: "url", name: "URL Inspector", icon: "🔗", category: "Encode & Generate", Component: UrlInspector },
  { id: "tailwind", name: "Tailwind Helper", icon: "💨", category: "Encode & Generate", Component: TailwindHelper },
];
