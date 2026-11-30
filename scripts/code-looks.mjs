#!/usr/bin/env node
// The looks the image model will not draw (rounds 4, 13 and 21: low resolution, a flatbed scan, home clip-art edits,
// webcam warps, face stickers, beauty smoothing, vertical video, color-plate dots, the panorama print, the dual-camera
// inset, a steep angle). In the app they belong to code over the edit; for the examples this script applies a simple
// version of each to a plain render, so the panel shows what the user will get (Marcin, 30.11.2026: fill every stop).
//
//   node scripts/code-looks.mjs <era> <in.jpg> <out.jpg>
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sharp = createRequire(path.join(ROOT, "apps/app/package.json"))("sharp");
const [era, input, output] = process.argv.slice(2);
const W = 600, H = 800;
const raw = async (img) => {
  const { data, info } = await img.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
};
const fromRaw = (d, w, h) => sharp(Buffer.from(d), { raw: { width: w, height: h, channels: 3 } });
const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const svg = (s) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${s}</svg>`);

const base = sharp(input).resize(W, H, { fit: "cover" });
let out;
switch (era) {
  case "first-digicam": {
    // 320 x 240 class sensor: tiny, blocky, heavy JPEG
    const small = await base.resize(150, 200).jpeg({ quality: 30 }).toBuffer();
    out = sharp(small).resize(W, H, { kernel: "nearest" }).modulate({ saturation: 0.85 });
    break;
  }
  case "scanned-print": {
    // a print a little askew on a pale scanner bed, a warm cast and dust
    const print = await base.resize(500, 666).modulate({ saturation: 1.1 }).tint({ r: 255, g: 238, b: 215 }).extend({ top: 10, bottom: 10, left: 10, right: 10, background: "#f7f4ee" }).rotate(-1.6, { background: "#e9eef0" }).toBuffer();
    const r = rng(7);
    const dust = Array.from({ length: 70 }, () => `<circle cx="${r() * W}" cy="${r() * H}" r="${0.6 + r() * 1.6}" fill="#ffffff" opacity="${0.4 + r() * 0.5}"/>`).join("");
    out = sharp({ create: { width: W, height: H, channels: 3, background: "#e9eef0" } }).composite([{ input: print, gravity: "center" }, { input: svg(dust) }]);
    break;
  }
  case "home-edit": {
    // a clip-art frame from a 1990s home photo program: a thick pastel border with stars and a drop shadow
    const inner = await base.resize(480, 640).toBuffer();
    const stars = [[40, 40], [560, 50], [30, 760], [565, 755], [300, 30], [300, 772]].map(([x, y]) => `<polygon points="${x},${y - 14} ${x + 4},${y - 4} ${x + 14},${y - 4} ${x + 6},${y + 3} ${x + 9},${y + 13} ${x},${y + 7} ${x - 9},${y + 13} ${x - 6},${y + 3} ${x - 14},${y - 4} ${x - 4},${y - 4}" fill="#ffd84a" stroke="#c78a00" stroke-width="1.5"/>`).join("");
    out = sharp({ create: { width: W, height: H, channels: 3, background: "#9fd3f0" } }).composite([
      { input: svg(`<rect x="66" y="86" width="480" height="640" rx="24" fill="#000" opacity=".35"/>`) },
      { input: await sharp(inner).composite([{ input: Buffer.from(`<svg width="480" height="640"><rect width="480" height="640" rx="24" fill="#fff"/></svg>`), blend: "dest-in" }]).png().toBuffer(), left: 60, top: 80 },
      { input: svg(stars) },
    ]);
    break;
  }
  case "booth-effects": {
    // a laptop booth bulge: the middle swells
    const { data, w, h } = await raw(base);
    const o = Buffer.alloc(data.length);
    const cx = w / 2, cy = h * 0.42, R = Math.min(w, h) * 0.55;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
      const k = d < R ? Math.pow(d / R, 1.45) * R / (d || 1) : 1;
      const sx = Math.min(w - 1, Math.max(0, Math.round(cx + dx * k))), sy = Math.min(h - 1, Math.max(0, Math.round(cy + dy * k)));
      data.copy(o, (y * w + x) * 3, (sy * w + sx) * 3, (sy * w + sx) * 3 + 3);
    }
    out = fromRaw(o, w, h).modulate({ brightness: 1.08 });
    break;
  }
  case "face-lens": {
    // the stickers a face lens adds: soft animal ears on the head, a blush, smoothing
    const ears = `<g fill="#d9a77a" stroke="#7a4b2a" stroke-width="3"><ellipse cx="185" cy="150" rx="55" ry="85" transform="rotate(-24 185 150)"/><ellipse cx="415" cy="150" rx="55" ry="85" transform="rotate(24 415 150)"/></g><g fill="#f4b6c2"><ellipse cx="185" cy="160" rx="28" ry="55" transform="rotate(-24 185 160)"/><ellipse cx="415" cy="160" rx="28" ry="55" transform="rotate(24 415 160)"/></g><circle cx="300" cy="372" r="16" fill="#3a2418"/><g fill="#ff8fa3" opacity=".35"><ellipse cx="225" cy="390" rx="34" ry="18"/><ellipse cx="375" cy="390" rx="34" ry="18"/></g>`;
    out = sharp(await base.modulate({ brightness: 1.06 }).toBuffer()).composite([{ input: svg(ears) }]);
    break;
  }
  case "beauty-filter": {
    // airbrushed skin, high key and a pink glow
    const soft = await base.clone().blur(3.2).toBuffer();
    out = sharp(await sharp(await base.toBuffer()).composite([{ input: await sharp(soft).ensureAlpha(0.45).toBuffer(), blend: "over" }]).toBuffer()).modulate({ brightness: 1.08, saturation: 1.05 }).linear(1.04, 6);
    break;
  }
  case "vertical-video": {
    // a vertical video frame: soft, a little overexposed, with a progress bar and a play glyph in code's place
    out = sharp(await base.modulate({ brightness: 1.1 }).blur(0.6).toBuffer()).composite([{ input: svg(`<rect x="0" y="790" width="600" height="10" fill="#000" opacity=".35"/><rect x="0" y="790" width="230" height="10" fill="#fff" opacity=".9"/><circle cx="230" cy="795" r="9" fill="#fff"/>`) }]);
    break;
  }
  case "color-dots": {
    // the color plate's starch grains: a fine mosaic of red, green and violet dots over everything
    const { data, w, h } = await raw(base.modulate({ saturation: 0.9 }).blur(0.8));
    const r = rng(11);
    const tints = [[1.18, 0.86, 0.86], [0.86, 1.14, 0.86], [0.92, 0.86, 1.18]];
    for (let i = 0; i < w * h; i++) {
      const t = tints[Math.floor(r() * 3)];
      for (let c = 0; c < 3; c++) data[i * 3 + c] = Math.min(255, data[i * 3 + c] * t[c]);
    }
    out = fromRaw(data, w, h).blur(0.5);
    break;
  }
  case "panorama-film": {
    // the panorama print: a wide strip of the same roll, full width on a print, the person framed close
    const strip = await sharp(input).resize(W, 360, { fit: "cover", position: "attention" }).toBuffer();
    out = sharp({ create: { width: W, height: H, channels: 3, background: "#f3efe6" } }).composite([{ input: strip, top: 220, left: 0 }, { input: svg(`<rect x="0" y="219" width="600" height="362" fill="none" stroke="#d8d1c2" stroke-width="2"/>`) }]);
    break;
  }
  case "dual-camera": {
    // the two-camera frame: the scene full size and the face in a rounded inset at the top left
    const face = await sharp(input).resize(180, 240, { fit: "cover", position: "top" }).composite([{ input: Buffer.from(`<svg width="180" height="240"><rect width="180" height="240" rx="18" fill="#fff"/></svg>`), blend: "dest-in" }]).png().toBuffer();
    out = sharp(await base.blur(1.4).modulate({ brightness: 0.95 }).toBuffer()).composite([{ input: svg(`<rect x="18" y="18" width="184" height="244" rx="20" fill="#000"/>`) }, { input: face, left: 20, top: 20 }]);
    break;
  }
  case "profile-angle": {
    // the arm held high: a keystone that shrinks the chin and swells the forehead
    const { data, w, h } = await raw(base);
    const o = Buffer.alloc(data.length);
    for (let y = 0; y < h; y++) {
      const s = 0.78 + 0.34 * (1 - y / h); // wide at the top, narrow at the bottom
      const sy = Math.min(h - 1, Math.round(h * Math.pow(y / h, 1.15)));
      for (let x = 0; x < w; x++) {
        const sx = Math.min(w - 1, Math.max(0, Math.round(w / 2 + (x - w / 2) / s)));
        data.copy(o, (y * w + x) * 3, (sy * w + sx) * 3, (sy * w + sx) * 3 + 3);
      }
    }
    out = fromRaw(o, w, h).modulate({ saturation: 1.2 });
    break;
  }
  default:
    out = base;
}
await out.jpeg({ quality: 82, mozjpeg: true }).toFile(output);
console.log(output);
