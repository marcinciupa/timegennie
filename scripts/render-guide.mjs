#!/usr/bin/env node
// The face drawn in the empty photo slot (Marcin, 30.11.2026: "a gender-neutral face outline above Add a photo", as in
// Genniefer's mirror). Genniefer's idea, our own drawing: a fine line drawing made with FLUX.2 Klein on deAPI v2 (about
// $0.003 each), then turned into a mask (the line is the alpha) so it takes the text color where it stands.
//
//   set -a && . ./.env && set +a
//   node scripts/render-guide.mjs            three tries → scratch dir (GUIDE_OUT), pick one
//   node scripts/render-guide.mjs --use 2    turn try 2 into apps/app/public/guides/face.png
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sharp = createRequire(path.join(ROOT, "apps/app/package.json"))("sharp");
const OUT = process.env.GUIDE_OUT || path.join(ROOT, "data/guides");
const UA = "timegennie-render-guide/1.0";
const PROMPT =
  "A minimal line drawing of an androgynous, gender-neutral human head and shoulders seen straight from the front, simple oval face, " +
  "chin-length straight hair parted in the middle, neither masculine nor feminine, soft neutral features, calm closed-mouth expression, eyes, nose and mouth drawn with a few fine strokes, " +
  "the neck and the top of the shoulders, drawn in one thin even black line on a pure white background, like a passport " +
  "photo guide or an icon, centered, lots of white space around it. No shading, no fill, no color, no text.";
const argv = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

if (argv.includes("--use")) {
  const n = argv[argv.indexOf("--use") + 1];
  const src = path.join(OUT, `face-${n}.png`);
  if (!existsSync(src)) throw new Error(`no ${src}`);
  // dark line on white → white line with alpha = darkness, trimmed and square
  const { data, info } = await sharp(src).greyscale().resize(512, 512, { fit: "contain", background: "#fff" }).raw().toBuffer({ resolveWithObject: true });
  const rgba = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    const a = Math.max(0, Math.min(255, Math.round((255 - data[i]) * 1.6)));
    rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = 255;
    rgba[i * 4 + 3] = a < 24 ? 0 : a;
  }
  const dir = path.join(ROOT, "apps/app/public/guides");
  mkdirSync(dir, { recursive: true });
  await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } }).trim().png({ compressionLevel: 9 }).toFile(path.join(dir, "face.png"));
  console.log("apps/app/public/guides/face.png");
  process.exit(0);
}

const KEY = process.env.DEAPI_API_KEY;
if (!KEY) throw new Error("DEAPI_API_KEY is not set");
const call = async (method, p, body) => {
  const r = await fetch(`https://api.deapi.ai/api/v2${p}`, { method, headers: { Authorization: `Bearer ${KEY}`, Accept: "application/json", "Content-Type": "application/json", "User-Agent": UA }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  if (!r.ok) throw new Error(`${p} ${r.status}: ${t.slice(0, 200)}`);
  return JSON.parse(t);
};
for (let n = 0; n < 3; n++) {
  const { data } = await call("POST", "/images/generations", { prompt: PROMPT, model: "Flux_2_Klein_4B_BF16", width: 768, height: 768, steps: 4, seed: Math.floor(Math.random() * 2_147_483_647) });
  let job;
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    job = (await call("GET", `/jobs/${data.request_id}`)).data;
    if (job.status === "done" || job.status === "error") break;
  }
  if (job.status !== "done") throw new Error(`job ${data.request_id}: ${job.status}`);
  writeFileSync(path.join(OUT, `face-${n}.png`), Buffer.from(await (await fetch(job.result_url, { headers: { "User-Agent": UA } })).arrayBuffer()));
  console.log(path.join(OUT, `face-${n}.png`));
}
