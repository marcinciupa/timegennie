#!/usr/bin/env node
// TimeGennie's two sample people (Marcin, 29.11.2026): an invented man and an invented woman (never real people) on
// whom every era, preset and age step is shown. GennieCut's render-hair-examples.mjs `model` is the pattern.
// Costs money on deAPI v2: one FLUX.2 Klein picture each (about $0.003). One first, look, then the other ("Demos cost
// real money"); a new seed gives a new person, so keep the one you like.
//
//   set -a && . ../genniefer/.env && set +a          (the family's deAPI key; TimeGennie's own .env has none yet)
//   node scripts/render-subjects.mjs man              → examples/subjects/man.jpg
//   node scripts/render-subjects.mjs woman            → examples/subjects/woman.jpg
//   node scripts/render-subjects.mjs man --seed 1234  the same person again
//
// What the subjects must survive: the age dial from 5 to 95, every era's clothes and hair, a strict profile for eight
// stops, paint, mosaic and glass. So: about 30 (the middle of the dial), a neutral calm face looking straight at the
// camera, even soft frontal light, a plain background, plain clothes, medium hair any period can restyle, no beard, no
// glasses, no jewelry, no makeup to speak of. Pictures are 640 x 800 JPEGs (the photo slot's 4:5), quality 82, written to
// examples/subjects/ and copied to apps/app/public/examples/subjects/ for the local app.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sharp = createRequire(path.join(ROOT, "apps/app/package.json"))("sharp");
const BASE = "https://api.deapi.ai/api/v2";
const KEY = process.env.DEAPI_API_KEY;
const UA = "timegennie-render-subjects/1.0";
if (!KEY) {
  console.error("DEAPI_API_KEY is not set (see the top of this file)");
  process.exit(2);
}

const SHARED =
  "looking straight into the camera, a calm neutral expression with a hint of a smile, head and shoulders, centered, " +
  "plain warm light gray studio background, soft even frontal daylight with no hard shadows, sharp focus, natural skin " +
  "texture with visible pores, no retouching, a plain crew-neck t-shirt in a muted color. No glasses, no jewelry, no " +
  "hat, no text, no logos, no watermark.";
export const SUBJECTS = {
  man:
    "Photorealistic head-and-shoulders portrait photograph of an invented man about thirty years old, mixed Mediterranean " +
    "and North African heritage, olive skin, short-to-medium dark brown wavy hair with some length on top, clean-shaven, " +
    "strong eyebrows, " + SHARED,
  woman:
    "Photorealistic head-and-shoulders portrait photograph of an invented woman about thirty years old, mixed East Asian " +
    "and Northern European heritage, light warm skin with a few freckles, shoulder-length straight dark chestnut hair " +
    "tucked behind one ear, no makeup or very light, " + SHARED,
  // the second pair (Marcin, 30.11.2026: two more, different from the first): other ages, skin, hair and a beard, so
  // the eras are seen on more than one kind of face. Their ages are in SUBJECT_AGES (render-era-examples.mts).
  man2:
    "Photorealistic head-and-shoulders portrait photograph of an invented man about fifty years old, West African " +
    "heritage, deep brown skin, short cropped black hair going grey at the temples, a short neat salt-and-pepper beard, " +
    "laugh lines, " + SHARED,
  woman2:
    "Photorealistic head-and-shoulders portrait photograph of an invented woman about twenty-two years old, Irish " +
    "heritage, very fair skin with many freckles, long wavy copper-red hair, light green eyes, no makeup, " + SHARED,
};

async function call(method, p, body) {
  const r = await fetch(`${BASE}${p}`, {
    method,
    headers: { Authorization: `Bearer ${KEY}`, Accept: "application/json", "Content-Type": "application/json", "User-Agent": UA },
    body: body ? JSON.stringify(body) : undefined,
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${p} → ${r.status}: ${t.slice(0, 300)}`);
  return JSON.parse(t);
}
async function wait(id) {
  for (let i = 0; i < 120; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    const { data } = await call("GET", `/jobs/${encodeURIComponent(id)}`);
    if (data.status === "done") return data;
    if (data.status === "error") throw new Error(`job ${id}: ${data.error_code ?? ""} ${data.error_reason ?? ""}`);
  }
  throw new Error(`job ${id}: timed out`);
}

const argv = process.argv.slice(2);
const who = argv[0];
if (!SUBJECTS[who]) {
  console.error("usage: node scripts/render-subjects.mjs man|woman|man2|woman2 [--seed n]");
  process.exit(2);
}
const seed = argv.includes("--seed") ? Number(argv[argv.indexOf("--seed") + 1]) : Math.floor(Math.random() * 2_147_483_647);
const { data } = await call("POST", "/images/generations", { prompt: SUBJECTS[who], model: "Flux_2_Klein_4B_BF16", width: 768, height: 960, steps: 4, seed });
const job = await wait(data.request_id);

// the result URL expires (~5 h): the picture is copied at once. The original PNG goes next to the scratch copy, never to git.
const res = await fetch(job.result_url, { headers: { "User-Agent": UA } });
if (!res.ok) throw new Error(`download ${res.status}`);
const original = Buffer.from(await res.arrayBuffer());
const out = path.join(ROOT, "examples/subjects", `${who}.jpg`);
mkdirSync(path.dirname(out), { recursive: true });
await sharp(original).resize(640, 800, { fit: "cover", position: "top" }).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
const local = path.join(ROOT, "apps/app/public/examples/subjects", `${who}.jpg`);
mkdirSync(path.dirname(local), { recursive: true });
writeFileSync(local, readFileSync(out));
if (process.env.ORIGINALS) {
  mkdirSync(process.env.ORIGINALS, { recursive: true });
  writeFileSync(path.join(process.env.ORIGINALS, `${who}-${seed}.png`), original);
}
console.log(`${path.relative(ROOT, out)}  seed ${seed}  cost ${job.price?.amount ?? "?"} ${job.price?.currency ?? ""}`.trim());
