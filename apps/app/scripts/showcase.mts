// TimeGennie's showcase (Marcin, 03.12.2026: "fill in the Exhibition and My album"). The era examples in the panel
// (public/examples/eras, curated hits made with today's prompts by our own staff, on our invented sample people) become
// real creations:
// - Exhibition: one per era, posted as TimeGennie (official, Public, a title of its own, the words that made it), the
//   same as scripts/explore-post.mjs does for a staff job. The prompt, model and cost come from the round's log
//   (examples/eras/round-<n>/log.json), so the page shows the words that really made the picture.
// - My album (--album <email>): a handful of them as that account's own prints, never shared. For a local or staff
//   account only: it puts pictures in somebody's album.
// Nothing calls deAPI and nothing is charged: the pictures exist already. Run again: what is in place is skipped.
//   npx tsx scripts/showcase.mts exhibition [--limit 60]
//   npx tsx scripts/showcase.mts album <email> [--limit 16]
//   npx tsx scripts/showcase.mts remove                     takes all of it down again (its rows and files)
import { randomInt } from "node:crypto";
import { copyFile, mkdir, readdir, readFile, unlink } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import sharp from "sharp";
import { ALL_ERAS } from "../src/lib/eras/index";
import SUBJECTS from "../src/lib/subjects.json" with { type: "json" };

const APP = path.resolve(import.meta.dirname, "..");
const REPO = path.resolve(APP, "..", "..");
const PANEL = path.join(APP, "public", "examples", "eras");
const ROUNDS = path.join(REPO, "examples", "eras");
const MEDIA_DIR = process.env.MEDIA_DIR || path.join(REPO, "data", "media");
const TIMEGENNIE = "timegennie";
const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const newShareId = () => Array.from({ length: 10 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
const prisma = new PrismaClient();
const [cmd, arg, ...rest] = process.argv.slice(2);
const flag = (name: string, def: number) => {
  const all = [arg, ...rest];
  const i = all.indexOf(name);
  return i >= 0 ? Number(all[i + 1]) : def;
};

type Log = { era: string; who: string; preset?: string; prompt?: string; model?: string; cost?: number; seed?: number; file?: string };
type Example = { file: string; era: (typeof ALL_ERAS)[number]; who: string; age: number; log: Log };

const yearLabel = (e: (typeof ALL_ERAS)[number]) => (e.exp10 !== undefined ? null : e.snap < 0 ? `${(-e.snap).toLocaleString("en-US")} BCE` : String(e.snap));

/** Every panel example with its round's log entry: the prompt, model and cost that made it. */
async function examples(): Promise<Example[]> {
  const ages: Record<string, number> = JSON.parse(await readFile(path.join(PANEL, "ages.json"), "utf8"));
  const logs = new Map<string, Log>();
  for (const dir of await readdir(ROUNDS)) {
    const m = /^round-(\d+)$/.exec(dir);
    if (!m) continue;
    const rows: Log[] = JSON.parse(await readFile(path.join(ROUNDS, dir, "log.json"), "utf8").catch(() => "[]"));
    for (const r of Array.isArray(rows) ? rows : []) if (r.file) logs.set(`${path.basename(r.file).replace(/\.\w+$/, "")}|${m[1]}`, r);
  }
  const eras = new Map(ALL_ERAS.map((e) => [e.id, e]));
  const out: Example[] = [];
  for (const file of (await readdir(PANEL)).filter((f) => f.endsWith(".webp")).sort()) {
    const m = /^(.*)-round-(\d+)(?:-(.+))?\.webp$/.exec(file);
    if (!m) continue;
    const [, stem, round, suffix] = m;
    const log = logs.get(`${stem}${suffix ? `-${suffix}` : ""}|${round}`) ?? logs.get(`${stem}|${round}`);
    if (!log?.prompt) continue; // only what we can show the words of
    const era = eras.get(log.era);
    const who = SUBJECTS.find((s) => s.id === log.who);
    if (!era || !who) continue;
    out.push({ file, era, who: who.name, age: ages[file] ?? who.age, log });
  }
  return out;
}

async function addOne(x: Example, userId: string, when: Date, share: boolean) {
  const meta = await sharp(path.join(PANEL, x.file)).metadata();
  const row = await prisma.generation.create({
    data: {
      userId,
      kind: "image",
      effect: x.era.id,
      inputs: { showcase: x.file, era: x.era.id, preset: x.log.preset ?? null, subject: x.log.who },
      prompt: x.log.prompt!,
      finalPrompt: x.log.prompt!,
      preset: "image",
      model: x.log.model ?? "example",
      aspect: "4:5",
      seconds: 0,
      width: meta.width ?? 1024,
      height: meta.height ?? 1280,
      credits: 0,
      free: true,
      costUsd: x.log.cost ?? 0,
      costFinal: true,
      status: "DONE",
      progress: 1,
      createdAt: when,
      finishedAt: when,
      fromPhoto: false, // our invented sample people, not anybody's photo
    },
  });
  const fileName = `${row.id}.webp`;
  await mkdir(MEDIA_DIR, { recursive: true });
  await copyFile(path.join(PANEL, x.file), path.join(MEDIA_DIR, fileName));
  const label = yearLabel(x.era);
  await prisma.generation.update({
    where: { id: row.id },
    data: {
      resultPath: fileName,
      ...(share ? { shareId: newShareId(), sharedAt: when, listedAt: when, official: true, publicTitle: `${x.era.name}${label ? `, ${label}` : ""}: ${x.who}, ${x.age}`.slice(0, 80) } : {}),
    },
  });
}

/** Already in place for this account (by panel file). */
async function inPlace(userId: string) {
  const rows = await prisma.generation.findMany({ where: { userId, inputs: { path: ["showcase"], string_contains: ".webp" } }, select: { inputs: true } });
  return new Set(rows.map((r) => (r.inputs as { showcase?: string }).showcase));
}

/** One per era (the sample people taking turns), in a scrambled order so past and future mix on the page. */
function spread(all: Example[], limit: number) {
  const byEra = new Map<string, Example[]>();
  for (const x of all) byEra.set(x.era.id, [...(byEra.get(x.era.id) ?? []), x]);
  const firsts = [...byEra.values()].map((xs, i) => xs[i % xs.length]);
  return firsts
    .map((x, i) => ({ x, k: (i * 7919) % 1009 }))
    .sort((a, b) => a.k - b.k)
    .map((o) => o.x)
    .slice(0, limit);
}

try {
  if (cmd === "exhibition") {
    await prisma.user.upsert({ where: { id: TIMEGENNIE }, update: {}, create: { id: TIMEGENNIE, name: "TimeGennie", nickname: "TimeGennie", showOnShares: true, useGooglePicture: false } });
    const have = await inPlace(TIMEGENNIE);
    const list = spread(await examples(), flag("--limit", 60)).filter((x) => !have.has(x.file));
    const start = Date.now();
    let n = 0;
    for (const x of list) await addOne(x, TIMEGENNIE, new Date(start - (n++ * 47 + randomInt(20)) * 60_000), true);
    console.log(`Exhibition: ${n} posted as TimeGennie (${have.size} were there)`);
  } else if (cmd === "album") {
    if (!arg || !arg.includes("@")) throw new Error("Usage: showcase.mts album <email> [--limit 16]");
    const user = await prisma.user.findUnique({ where: { email: arg.toLowerCase() }, select: { id: true } });
    if (!user) throw new Error(`No account with ${arg}. Sign in once first.`);
    const have = await inPlace(user.id);
    const all = await examples();
    const list = spread(all.reverse(), flag("--limit", 16)).filter((x) => !have.has(x.file));
    const start = Date.now();
    let n = 0;
    for (const x of list) await addOne(x, user.id, new Date(start - (n++ * 190 + randomInt(60)) * 60_000), false);
    console.log(`My album of ${arg}: ${n} prints added (${have.size} were there)`);
  } else if (cmd === "remove") {
    const rows = await prisma.generation.findMany({ where: { inputs: { path: ["showcase"], string_contains: ".webp" } }, select: { id: true, resultPath: true } });
    await prisma.like.deleteMany({ where: { generationId: { in: rows.map((r) => r.id) } } });
    await prisma.generation.deleteMany({ where: { id: { in: rows.map((r) => r.id) } } });
    for (const r of rows) if (r.resultPath) await unlink(path.join(MEDIA_DIR, r.resultPath)).catch(() => {});
    console.log(`removed ${rows.length}`);
  } else {
    throw new Error("Usage: showcase.mts exhibition [--limit 60] | album <email> [--limit 16] | remove");
  }
} catch (e) {
  console.error((e as Error).message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
