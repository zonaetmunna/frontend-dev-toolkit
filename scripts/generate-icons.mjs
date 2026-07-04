// Generates placeholder PNG icons (16/48/128) with no external dependencies.
// A rounded brand-colored square with a white "#" glyph (reads as code/CSS).
// Swap these for real artwork before publishing. Run: npm run icons
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(__dirname, "../public/icons");

// ---- tiny PNG encoder (RGBA, 8-bit) ----
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const body = Buffer.concat([typeBuf, data]);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePng(size, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  // rows with filter byte 0 prefix
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---- draw the icon ----
function draw(size) {
  const px = Buffer.alloc(size * size * 4);
  const r = 0.2; // corner radius (normalized)
  const set = (x, y, [red, g, b, a]) => {
    const i = (y * size + x) * 4;
    px[i] = red; px[i + 1] = g; px[i + 2] = b; px[i + 3] = a;
  };
  const inRoundedRect = (u, v) => {
    // u,v in 0..1. Round only the four corners.
    const cx = u < r ? r : u > 1 - r ? 1 - r : u;
    const cy = v < r ? r : v > 1 - r ? 1 - r : v;
    const dx = u - cx, dy = v - cy;
    return dx * dx + dy * dy <= r * r || (u >= r && u <= 1 - r) || (v >= r && v <= 1 - r);
  };
  const bars = [[0.30, 0.40], [0.60, 0.70]]; // "#" bars (both axes)
  const inBar = (t) => bars.some(([a, b]) => t >= a && t <= b);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size, v = (y + 0.5) / size;
      if (!inRoundedRect(u, v)) { set(x, y, [0, 0, 0, 0]); continue; }
      // vertical brand gradient
      const top = [124, 108, 255], bot = [91, 75, 214];
      const g = top.map((c, k) => Math.round(c + (bot[k] - c) * v));
      // white "#": vertical bars (by u) or horizontal bars (by v)
      if (inBar(u) || inBar(v)) set(x, y, [255, 255, 255, 255]);
      else set(x, y, [g[0], g[1], g[2], 255]);
    }
  }
  return px;
}

mkdirSync(OUT_DIR, { recursive: true });
for (const size of [16, 48, 128]) {
  const png = encodePng(size, draw(size));
  writeFileSync(resolve(OUT_DIR, `icon-${size}.png`), png);
  console.log(`wrote icons/icon-${size}.png (${png.length} bytes)`);
}
