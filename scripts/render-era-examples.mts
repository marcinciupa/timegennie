#!/usr/bin/env -S npx tsx
// Era examples: one sample person (examples/subjects, drawn at random per stop) re-made in an era with the era's hero
// preset, through the app's own prompt builder (apps/app/src/lib/eras/prompt.ts), so an example is what a user would get.
// A round is a list of stops picked as experiments (scripts/era-examples.json: each with what it tests); every result
// is logged with its prompt, seed, cost and time, and the lessons go to docs/examples-lessons.md.
//
// Costs money on deAPI v2: one Nano Banana 2.1 edit per stop (about $0.05). One first, look, then the rest.
//   set -a && . ../genniefer/.env && set +a
//   npx tsx scripts/render-era-examples.mts --only mirror-plate      one stop
//   npx tsx scripts/render-era-examples.mts                          the whole round (skips what is already rendered)
//   ... --force (render again) --concurrency 3 --list scripts/era-examples.json
// Writes examples/eras/round-<n>/<era>-<who>.jpg (600 x 800, quality 82) and examples/eras/round-<n>/log.json.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_ERAS } from '../apps/app/src/lib/eras/index';
import { agePrompt, presetPrompt } from '../apps/app/src/lib/eras/prompt';
import SUBJECTS from '../apps/app/src/lib/subjects.json';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sharp = createRequire(path.join(ROOT, 'apps/app/package.json'))('sharp');
const BASE = 'https://api.deapi.ai/api/v2';
const KEY = process.env.DEAPI_API_KEY;
const UA = 'timegennie-render-era-examples/1.0';
const MODEL = process.env.MODEL || 'nano-banana-2.1';
if (!KEY) {
  console.error('DEAPI_API_KEY is not set (see the top of this file)');
  process.exit(2);
}

// source 'profile': start from the sample person turned to a strict side profile (made once by an edit and kept in
// examples/subjects/<who>-profile.jpg), for the profile-only stops (round 2: a frontal photo cannot give a true profile)
type Item = { era: string; test: string; settings?: Record<string, string>; age?: number; preset?: string; who?: Who; tile?: boolean; source?: 'profile'; retry?: boolean };
type Entry = Item & { who: Who; preset: string; prompt: string; seed: number; cost: number | null; seconds: number; file: string; model: string; at: string };

const argv = process.argv.slice(2);
const opt = (f: string, d?: string) => (argv.includes(f) ? argv[argv.indexOf(f) + 1] : d);
const list = JSON.parse(readFileSync(path.join(ROOT, opt('--list', 'scripts/era-examples.json')!), 'utf8')) as { round: number; items: Item[] };
const only = opt('--only');
const force = argv.includes('--force');
const concurrency = Number(opt('--concurrency', '2'));
const OUT = path.join(ROOT, 'examples/eras', `round-${list.round}`);
const LOG = path.join(OUT, 'log.json');
mkdirSync(OUT, { recursive: true });
const log: Entry[] = existsSync(LOG) ? JSON.parse(readFileSync(LOG, 'utf8')) : [];
// the sample people and their ages (apps/app/src/lib/subjects.json, examples/subjects/README.md)
type Who = string;
const ageOf = (who: Who) => SUBJECTS.find((x) => x.id === who)?.age ?? 30;
// who a stop is shown on when the list doesn't say: for a while only the second pair, to balance the panel (Marcin,
// 30.11.2026); PEOPLE=man,woman,man2,woman2 picks from everyone again
const POOL = (process.env.PEOPLE ?? 'man2,woman2').split(',').filter((id) => SUBJECTS.some((x) => x.id === id));

// deAPI rate-limits a burst of jobs (429 "Too Many Attempts", round 2 at 5 at a time): wait and try again, longer each time
async function call(method: string, p: string, body?: FormData) {
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(`${BASE}${p}`, { method, headers: { Authorization: `Bearer ${KEY}`, Accept: 'application/json', 'User-Agent': UA }, body });
    const t = await r.text();
    if (r.status === 429 && attempt < 8) {
      const wait = Number(r.headers.get('retry-after')) || 15 * (attempt + 1);
      await new Promise((res) => setTimeout(res, wait * 1000));
      continue;
    }
    if (!r.ok) throw new Error(`${method} ${p} → ${r.status}: ${t.slice(0, 300)}`);
    return JSON.parse(t);
  }
}
async function wait(id: string) {
  for (let i = 0; i < 150; i++) {
    await new Promise((r) => setTimeout(r, 4000));
    const { data } = await call('GET', `/jobs/${encodeURIComponent(id)}`);
    if (data.status === 'done') return data;
    if (data.status === 'error') throw new Error(`job ${id}: ${data.error_code ?? ''} ${data.error_reason ?? ''}`);
  }
  throw new Error(`job ${id}: timed out`);
}

const PROFILE_PROMPT =
  'Keep the same person: the same face, identity, facial features, face shape and skin tone, clearly recognizable. Turn them to a strict left side profile, the head and shoulders seen exactly from the side, looking to the left, the same hair, the same t-shirt, the same plain light gray studio background and soft even light, photorealistic. No text, no logos, no watermark.';
const profileJobs = new Map<string, Promise<string>>();
// the sample person in profile: made once (one edit) and kept
function profileOf(who: Who): Promise<string> {
  const file = path.join(ROOT, 'examples/subjects', `${who}-profile.jpg`);
  if (existsSync(file)) return Promise.resolve(file);
  if (!profileJobs.has(who)) {
    profileJobs.set(
      who,
      (async () => {
        const fd = new FormData();
        fd.append('prompt', PROFILE_PROMPT);
        fd.append('model', MODEL);
        fd.append('width', '768');
        fd.append('height', '1024');
        fd.append('seed', String(Math.floor(Math.random() * 2_147_483_647)));
        fd.append('image', new Blob([readFileSync(path.join(ROOT, 'examples/subjects', `${who}.jpg`))], { type: 'image/jpeg' }), `${who}.jpg`);
        const job = await wait((await call('POST', '/images/edits', fd)).data.request_id);
        const res = await fetch(job.result_url, { headers: { 'User-Agent': UA } });
        await sharp(Buffer.from(await res.arrayBuffer())).resize(640, 800, { fit: 'cover', position: 'top' }).jpeg({ quality: 82, mozjpeg: true }).toFile(file);
        console.log(`made the ${who}'s profile (examples/subjects/${who}-profile.jpg), $${job.price?.amount ?? '?'}`);
        return file;
      })(),
    );
  }
  return profileJobs.get(who)!;
}

const tileSuffix = (era: string, preset: string) => (preset.startsWith(era + '-') ? preset.slice(era.length + 1) : preset);
// a named person is part of the key (round 35: two people with the same preset overwrote each other in the log)
const keyOf = (x: { era: string; preset?: string; tile?: boolean; who?: string }) => (x.tile ? `${x.era}/${x.preset}${x.who ? `/${x.who}` : ""}` : x.era);

// a different sample person for each example of one era (Marcin, 30.11.2026: never the same model twice within a
// time): the pool's people not yet shown in this era's panel examples or already given out in this run come first
const PANEL = path.join(ROOT, 'apps/app/public/examples/eras');
const givenOut = new Map<string, Set<string>>();
function pickWho(era: string): Who {
  const used = new Set(givenOut.get(era) ?? []);
  if (existsSync(PANEL)) for (const f of readdirSync(PANEL)) for (const p of SUBJECTS) if (f.startsWith(`${era}-${p.id}-`) || f === `${era}-${p.id}.webp`) used.add(p.id);
  const fresh = POOL.filter((p) => !used.has(p));
  const everyone = SUBJECTS.map((p) => p.id).filter((p) => !used.has(p));
  const from = fresh.length ? fresh : everyone.length ? everyone : POOL;
  const who = from[Math.floor(Math.random() * from.length)];
  givenOut.set(era, new Set([...(givenOut.get(era) ?? []), who]));
  return who;
}

async function render(item: Item): Promise<Entry> {
  // Now is no era (Marcin, 30.11.2026: older and younger samples at Now): the photo as it is, only the age changed, by
  // the app's own agePrompt; the item names its person, its age and a preset label such as "now-older-70"
  const now = item.era === 'now';
  const era = ALL_ERAS.find((e) => e.id === item.era);
  if (!era && !now) throw new Error(`no era ${item.era}`);
  const preset = item.preset ?? era!.presets.find((p) => p.hero)!.id;
  const who = item.who ?? pickWho(item.era);
  const prompt = now ? agePrompt({ from: ageOf(who), to: item.age ?? ageOf(who) }) : presetPrompt(era!, preset, item.settings, item.age ? { from: ageOf(who), to: item.age } : undefined);
  if (!prompt) throw new Error(`${item.era}: the age must move at least 5 years`);
  const seed = Math.floor(Math.random() * 2_147_483_647);
  const fd = new FormData();
  fd.append('prompt', prompt);
  fd.append('model', MODEL);
  fd.append('width', '768');
  fd.append('height', '1024');
  fd.append('seed', String(seed));
  const source = item.source === 'profile' ? await profileOf(who) : path.join(ROOT, 'examples/subjects', `${who}.jpg`);
  fd.append('image', new Blob([readFileSync(source)], { type: 'image/jpeg' }), path.basename(source));
  const t0 = Date.now();
  const job = await wait((await call('POST', '/images/edits', fd)).data.request_id);
  // result URLs expire (~5 h): copy at once; the original PNG goes to ORIGINALS (never git)
  const res = await fetch(job.result_url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`download ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (process.env.ORIGINALS) {
    mkdirSync(process.env.ORIGINALS, { recursive: true });
    writeFileSync(path.join(process.env.ORIGINALS, `${item.era}-${who}-${seed}.png`), buf);
  }
  // a preset-tile example (round 22 on) carries the preset in its name, so several presets of one era can share a round
  const file = path.join(OUT, `${item.era}-${who}${item.tile ? `-${tileSuffix(item.era, preset)}` : ''}.jpg`);
  await sharp(buf).resize(600, 800, { fit: 'cover' }).jpeg({ quality: 82, mozjpeg: true }).toFile(file);
  return { ...item, who, preset, prompt, seed, cost: job.price?.amount ?? null, seconds: Math.round((Date.now() - t0) / 1000), file: path.relative(ROOT, file), model: MODEL, at: new Date().toISOString() };
}

const todo = list.items.filter((i) => (!only || i.era === only) && (force || !log.some((e) => keyOf(e) === keyOf(i))));
console.log(`${todo.length} to render with ${MODEL}, ${concurrency} at a time`);
let next = 0;
let spent = 0;
const failed: string[] = [];
await Promise.all(
  Array.from({ length: Math.min(concurrency, todo.length) }, async () => {
    while (next < todo.length) {
      const item = todo[next++];
      try {
        const e = await render(item);
        const i = log.findIndex((x) => keyOf(x) === keyOf(e));
        if (i >= 0) log[i] = e;
        else log.push(e);
        writeFileSync(LOG, JSON.stringify(log, null, 2) + '\n');
        spent += e.cost ?? 0;
        console.log(`ok   ${e.era.padEnd(22)} ${e.who.padEnd(5)} ${e.seconds}s  $${(e.cost ?? 0).toFixed(4)}`);
      } catch (err) {
        failed.push(item.era);
        console.log(`FAIL ${item.era}: ${(err as Error).message}`);
      }
    }
  }),
);
console.log(`spent about $${spent.toFixed(3)}${failed.length ? `; failed: ${failed.join(', ')}` : ''}`);
