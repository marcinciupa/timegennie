// Seeds a user's library (and the public Constellation) with the repo's example clips and images,
// so the apps have something to show in development. Idempotent: rows are keyed by requestId "seed:<slug>".
//
//   cd apps/app && DATABASE_URL=… MEDIA_DIR=… node prisma/seed-examples.mjs you@example.com
//
// Files are copied into MEDIA_DIR under names that pass lib/media.ts mediaPath() (lower-case alnum).
import { PrismaClient } from "@prisma/client";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { randomInt } from "node:crypto";

const prisma = new PrismaClient();
const ROOT = path.resolve(process.cwd(), "..", "..");
const EXAMPLES = path.join(ROOT, "examples");
const MEDIA_DIR = process.env.MEDIA_DIR || path.join(ROOT, "data", "media");
const email = (process.argv[2] || "marcin.ciupa@gamerhash.com").toLowerCase();

const FAST = { preset: "fast", model: "Ltx2_5_22B_Dist_INT8", width: 704, height: 1280, frames: 121, fps: 24, credits: 20, costUsd: 0.069 };
const PREMIUM = { preset: "premium", model: "MiniMaxH3_33B_Turbo_INT8", width: 736, height: 1312, frames: 120, fps: 24, credits: 42, costUsd: 0.184 };
const IMAGE = { preset: "image", model: "Flux_2_Klein_4B_BF16", width: 1024, height: 1024, frames: 0, fps: 0, credits: 2, costUsd: 0.004 };

// [slug, kind, source dir+base, prompt, extra]
const ITEMS = [
  ["night-market", "text-to-video", "night-market", "Handheld shot of a street food vendor flipping noodles in a wok at a neon-lit night market, steam rising, crowd behind", {}],
  ["paper-boat", "text-to-video", "paper-boat", "A red paper boat drifting on a calm lake at sunrise, gentle ripples, warm golden light, slow camera push-in", {}],
  ["astronaut-desert", "text-to-video", "astronaut-desert", "An astronaut walking alone across orange desert dunes at dusk, wind blowing sand, wide cinematic tracking shot", {}],
  ["coffee-pour", "text-to-video", "coffee-pour", "Macro slow motion of milk pouring into black coffee, swirling latte art forming, soft window light, shallow depth of field", {}],
  ["fox-snow", "text-to-video", "fox-snow", "A red fox leaping into fresh snow in a quiet pine forest, snowflakes falling, morning light, nature documentary style", {}],
  ["city-rain", "text-to-video", "city-rain", "Pedestrians with transparent umbrellas crossing a Tokyo street at night in the rain, reflections on wet asphalt, slow motion", {}],
  ["fx-tornado", "text-to-video", "effects/tornado", "a small farm town with a red barn and wooden houses", { effect: "tornado" }],
  ["fx-melting", "text-to-video", "effects/melting", "a chocolate bunny", { effect: "melting" }],
  ["fx-glass-fruit", "text-to-video", "effects/glass-fruit", "a glass orange", { effect: "glass-fruit" }],
  ["fx-cyber-avatar", "text-to-video", "effects/cyber-avatar", "a young woman with silver hair", { effect: "cyber-avatar" }],
  ["fx-turn-to-gold", "text-to-video", "effects/turn-to-gold", "a red rose lying on a dark wooden table", { effect: "turn-to-gold" }],
  ["fx-drone-flyover", "text-to-video", "effects/drone-flyover", "a lone red car driving along a winding coastal cliff road", { effect: "drone-flyover" }],
  ["fx-action-figure", "reference-to-video", "effects/action-figure", "", { effect: "action-figure", premium: true }],
  ["fx-plushie", "reference-to-video", "effects/plushie", "", { effect: "plushie", premium: true }],
  ["talking", "talking", "showcase/talking", "Hi! This is TimeGennie. Upload a photo, type a line, and it speaks — with captions.", { premium: true }],
  ["product-ad", "reference-to-video", "showcase/product-ad", "Our ceramic cup on a sunlit cafe table, steam rising, the logo on the cup, a short brand ad", { premium: true }],
  ["start-end", "image-to-video", "showcase/start-end", "The scene moves from the first picture to the second in one smooth camera move", {}],
  ["img-car", "image", "image-mode/car", "A cherry-red 1960s sports car on a rain-soaked Tokyo street at night, neon reflections", { image: true }],
  ["img-portrait", "image", "image-mode/portrait", "Photo of a young woman with a pixie haircut and hoop earrings, plain background", { image: true }],
  ["img-fox", "image", "image-mode/fox", "A red fox in a misty autumn forest at golden hour", { image: true }],
  ["img-burger", "image", "image-mode/burger", "A gourmet double cheeseburger, dramatic studio light on a dark background", { image: true }],
  ["img-astronaut", "image", "image-mode/astronaut", "An astronaut floating above a glowing turquoise ocean planet", { image: true }],
];
// Which of them are public (Constellation). Images stay private except two.
const PUBLIC = new Set(["night-market", "paper-boat", "astronaut-desert", "fox-snow", "city-rain", "fx-tornado", "fx-glass-fruit", "fx-cyber-avatar", "fx-plushie", "talking", "product-ad", "img-car", "img-astronaut"]);

const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const shareId = () => Array.from({ length: 10 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
const safe = (slug) => "seed" + slug.replace(/[^a-z0-9]/g, "");

function copy(src, destName) {
  const from = path.join(EXAMPLES, src);
  if (!existsSync(from)) return null;
  mkdirSync(MEDIA_DIR, { recursive: true });
  copyFileSync(from, path.join(MEDIA_DIR, destName));
  return destName;
}

const user = await prisma.user.upsert({ where: { email }, update: {}, create: { email } });
// Effect demos and the showcase belong to two demo accounts, so the Constellation reads as several people.
const demos = [];
for (const e of ["demo-aurora@timegennie.test", "demo-nova@timegennie.test"]) demos.push(await prisma.user.upsert({ where: { email: e }, update: {}, create: { email: e } }));
const ownerOf = (slug, i) => (slug.startsWith("fx-") || ["talking", "product-ad", "start-end"].includes(slug) ? demos[i % demos.length] : user);
let n = 0;
const now = Date.now();
for (const [i, [slug, kind, base, prompt, extra]] of ITEMS.entries()) {
  const key = safe(slug);
  const isImage = kind === "image";
  const spec = isImage ? IMAGE : extra.premium ? PREMIUM : FAST;
  const resultPath = isImage ? copy(`${base}.jpg`, `${key}.jpg`) : copy(`${base}.mp4`, `${key}.mp4`);
  if (!resultPath) {
    console.warn("skip (no file):", slug);
    continue;
  }
  const posterPath = isImage ? null : copy(`${base}.jpg`, `${key}p.jpg`);
  const previewPath = isImage ? null : copy(`${base}.p.mp4`, `${key}v.mp4`);
  const createdAt = new Date(now - (ITEMS.length - i) * 3 * 3600_000 - randomInt(1800_000));
  const isPublic = PUBLIC.has(slug);
  const existing = await prisma.generation.findUnique({ where: { requestId: `seed:${slug}` }, select: { shareId: true } });
  const data = {
    userId: ownerOf(slug, i).id,
    kind,
    effect: extra.effect ?? null,
    free: isImage,
    platform: "web",
    prompt,
    finalPrompt: prompt,
    preset: spec.preset,
    model: spec.model,
    aspect: isImage ? "1:1" : "9:16",
    seconds: isImage ? 0 : 5,
    width: spec.width,
    height: spec.height,
    frames: spec.frames,
    fps: spec.fps,
    credits: isImage ? 0 : spec.credits,
    costUsd: spec.costUsd,
    status: "DONE",
    progress: 100,
    requestId: `seed:${slug}`,
    resultPath,
    posterPath,
    previewPath,
    createdAt,
    finishedAt: new Date(createdAt.getTime() + 70_000),
    shareId: isPublic ? existing?.shareId ?? shareId() : null,
    sharedAt: isPublic ? new Date(createdAt.getTime() + 120_000) : null,
    shareViews: isPublic ? 3 + randomInt(140) : 0,
  };
  await prisma.generation.upsert({ where: { requestId: `seed:${slug}` }, update: data, create: data });
  n++;
}
console.log(`seeded ${n} generations for ${email} (${PUBLIC.size} public) into ${MEDIA_DIR}`);

// ── More Constellation: every effect's demo clips (the first two subjects of each), spread over six demo
// accounts and the last two weeks, so the feed reads as a busy community. Prompts are the demo subjects
// (placeholders), as a real effect generation stores the subject only. Node ≥ 22.18 imports the .ts directly.
const { EFFECTS } = await import("../src/lib/effects.ts");
const SEEDED = new Set(ITEMS.filter(([, , , , x]) => x.effect).map(([, , , , x]) => x.effect));
const crowd = [];
for (const e of ["demo-lyra@timegennie.test", "demo-vega@timegennie.test", "demo-orion@timegennie.test", "demo-sirius@timegennie.test", "demo-mira@timegennie.test", "demo-altair@timegennie.test"])
  crowd.push(await prisma.user.upsert({ where: { email: e }, update: {}, create: { email: e } }));
let m = 0;
const DAY = 86_400_000;
for (const [ei, fx] of EFFECTS.entries()) {
  for (const v of [1, 2]) {
    if (v === 1 && SEEDED.has(fx.id)) continue; // already in the showcase above
    const base = `effects/${fx.id}${v === 1 ? "" : `-${v}`}`;
    const slug = `fx2-${fx.id}${v === 1 ? "" : `-${v}`}`;
    const key = safe(slug);
    const resultPath = copy(`${base}.mp4`, `${key}.mp4`);
    if (!resultPath) continue;
    const posterPath = copy(`${base}.jpg`, `${key}p.jpg`);
    const previewPath = copy(`${base}.p.mp4`, `${key}v.mp4`);
    const subject = v === 1 ? fx.demoSubject : fx.moreSubjects[0] ?? fx.demoSubject;
    const prompt = subject || fx.photo?.demoImages[v - 1] || "";
    const spec = fx.premium || fx.photo ? PREMIUM : FAST;
    // Deterministic spread: same effect, same slot, every run (keyed on position, not Math.random).
    const createdAt = new Date(now - ((ei * 7 + v * 3) % 14) * DAY - ((ei * 131 + v * 47) % 24) * 3600_000);
    const existing = await prisma.generation.findUnique({ where: { requestId: `seed:${slug}` }, select: { shareId: true } });
    const data = {
      userId: crowd[(ei + v) % crowd.length].id,
      kind: fx.photo ? "reference-to-video" : "text-to-video",
      effect: fx.id,
      free: false,
      platform: ei % 3 === 0 ? "android" : "web",
      prompt,
      finalPrompt: fx.template.replace("{subject}", subject || "the photo"),
      preset: spec.preset,
      model: spec.model,
      aspect: "9:16",
      seconds: 5,
      width: spec.width,
      height: spec.height,
      frames: spec.frames,
      fps: spec.fps,
      credits: spec.credits,
      costUsd: spec.costUsd,
      status: "DONE",
      progress: 100,
      requestId: `seed:${slug}`,
      resultPath,
      posterPath,
      previewPath,
      createdAt,
      finishedAt: new Date(createdAt.getTime() + 90_000),
      shareId: existing?.shareId ?? shareId(),
      sharedAt: new Date(createdAt.getTime() + 150_000),
      shareViews: existing ? undefined : 2 + randomInt(400),
    };
    await prisma.generation.upsert({ where: { requestId: `seed:${slug}` }, update: data, create: { ...data, shareViews: data.shareViews ?? 5 } });
    m++;
  }
}
console.log(`seeded ${m} effect demos into the Constellation (${crowd.length} demo accounts)`);
await prisma.$disconnect();
