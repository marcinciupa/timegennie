// Checks the era profiles: ids, references, dates, bands, the family's copy rules and the brand-free rule.
// Run: npx tsx apps/app/src/lib/eras/check.ts (from the repo root)   (exits 1 on any error)
import { readFileSync } from 'node:fs';
import { eraBands } from './bands';
import { EFFECTS, NO_EFFECTS } from './campaigns';
import { ALL_ERAS, FILTERS, FUTURE_ERAS, GLOBAL_SETTINGS, HOOKS, NEVER_CAME_ERAS, OVERLAYS, PAST_ERAS, PROFILE_ONLY } from './index';

const errors: string[] = [];
const warn: string[] = [];
const err = (m: string) => errors.push(m);

const filterIds = new Set(FILTERS.map((f) => f.id));
const overlayIds = new Set(OVERLAYS.map((o) => o.id));
const bandIds = new Set<string>(eraBands.map((b) => b.id));
const globalIds = new Set(GLOBAL_SETTINGS.map((s) => s.id));
const eraIds = new Set<string>();
const presetIds = new Set<string>();

const dupe = (set: Set<string>, id: string, what: string) => {
  if (set.has(id)) err(`duplicate ${what} id: ${id}`);
  set.add(id);
};
for (const list of [FILTERS, OVERLAYS]) {
  const seen = new Set<string>();
  for (const b of list) dupe(seen, b.id, 'block');
}

// Words that must never ship in UI copy or prompts (brand-free rule). Notes with real names live in RESEARCH.md only.
const BRANDS = /\b(Polaroid|Kodak|Kodachrome|Ektachrome|Fuji|Fujifilm|Instagram|Snapchat|TikTok|MySpace|Hipstamatic|VSCO|FaceTune|Lomo|Lomography|Daguerre|Talbot|Niépce|Niepce|Brownie|Instamatic|Glamour Shots|Photomaton|Photobooth|iPhone|Canon|Sony|Nikon|Casio|Leica|Ricoh|Bayeux|Lascaux|Chauvet|Fayum|Leonardo|Vermeer|Rembrandt|Caravaggio|Dürer|Durer|Hokusai|Utamaro|Ghibli|Hurrell|Weegee|BeReal|purikura|Print Club)\b/i;
// The family's copy rules for UI text: no em dashes, no middle dots, never "no subscription".
const COPY = /[—·]|no subscription/i;

const textOf = (o: unknown): string[] => {
  if (typeof o === 'string') return [o];
  if (Array.isArray(o)) return o.flatMap(textOf);
  if (o && typeof o === 'object') return Object.entries(o).filter(([k]) => k !== 'sources').flatMap(([, v]) => textOf(v));
  return [];
};

// The real titles behind the visions (docs/titles.json, never in the app): none may reach a name, line, hint or prompt
const TITLES: string[] = (() => {
  try {
    return JSON.parse(readFileSync(new URL('../../../../../docs/titles.json', import.meta.url), 'utf8')).titles.map((t: { title: string }) => t.title);
  } catch {
    // review 30.11.2026: a missing list must not switch the guard off quietly
    err('docs/titles.json is missing or unreadable: the title guard cannot run');
    return [];
  }
})();
const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// word edges by lookaround, so a title that ends in a dot ("Escape from L.A.") still matches
const TITLE_RE = TITLES.length ? new RegExp(`(?<![\\w])(${TITLES.map(esc).join('|')})(?![\\w])`) : null;
const shown = (e: (typeof ALL_ERAS)[number]) => textOf({ ...e, care: undefined, sources: undefined });

for (const e of ALL_ERAS) {
  dupe(eraIds, e.id, 'era');
  if (TITLE_RE) for (const t of shown(e)) {
    const m = TITLE_RE.exec(t);
    if (m) err(`${e.id}: a real title "${m[0]}" in: ${t.slice(0, 80)}`);
  }
  if ((FUTURE_ERAS.includes(e) || NEVER_CAME_ERAS.includes(e)) && !e.inspired) err(`${e.id}: no source hint (lib/eras/inspired.ts)`);
  if (e.inspired) {
    const h = e.inspired.hint;
    if (COPY.test(h) || h.includes(';')) err(`${e.id}: copy rule broken in the hint "${h}"`);
    if (h.length > 180) err(`${e.id}: the hint is ${h.length} characters (180 at most)`);
  }
  if (!bandIds.has(e.band)) err(`${e.id}: unknown band ${e.band}`);
  if (e.exp10 === undefined && !(e.from <= e.snap && e.snap <= e.to)) err(`${e.id}: snap ${e.snap} outside ${e.from}..${e.to}`);
  const band = eraBands.find((b) => b.id === e.band);
  if (band && band.scale === 'linear' && e.exp10 === undefined && !(band.from <= e.snap && e.snap <= band.to)) warn.push(`${e.id}: snap ${e.snap} sits outside its band ${e.band} (${band.from}..${band.to})`);
  if (e.lane === 'never-came' && e.hindsight && !(e.madeIn !== undefined && e.madeIn > e.snap)) err(`${e.id}: a hindsight era needs madeIn after the year it shows`);
  if (e.lane === 'never-came' && !e.hindsight && !(e.madeIn !== undefined && e.madeIn < e.snap && e.snap <= 2026)) err(`${e.id}: a never-came era needs madeIn before its imagined year, and an imagined year that has passed`);
  if (band && band.side === 'future' && e.lane) err(`${e.id}: the never-came lane belongs to the past side`);
  if (e.pair && !ALL_ERAS.some((x) => x.id === e.pair && x.pair === e.id)) err(`${e.id}: pair ${e.pair} does not point back`);
  if (!e.sources.length) err(`${e.id}: no sources`);
  if (e.recorders.length === 0) err(`${e.id}: no recorder`);
  if (e.presets.length === 0) err(`${e.id}: no preset`);
  if (e.presets.filter((p) => p.hero).length !== 1) err(`${e.id}: needs exactly one hero preset`);
  for (const f of e.filters) if (!filterIds.has(f)) err(`${e.id}: unknown filter ${f}`);
  for (const o of e.overlays) if (!overlayIds.has(o)) err(`${e.id}: unknown overlay ${o}`);
  const recIds = new Set(e.recorders.map((r) => r.id));
  for (const p of e.presets) {
    dupe(presetIds, p.id, 'preset');
    const r = e.recorders.find((x) => x.id === p.recorder);
    if (!recIds.has(p.recorder) || !r) {
      err(`${e.id}/${p.id}: unknown recorder ${p.recorder}`);
      continue;
    }
    for (const f of p.filters) if (!filterIds.has(f)) err(`${e.id}/${p.id}: unknown filter ${f}`);
    for (const o of p.overlays) if (!overlayIds.has(o)) err(`${e.id}/${p.id}: unknown overlay ${o}`);
    const settings = [...(r.settings ?? []), ...(e.settings ?? []), ...GLOBAL_SETTINGS];
    for (const [k, v] of Object.entries(p.settings ?? {})) {
      const st = settings.find((x) => x.id === k);
      if (!st) err(`${e.id}/${p.id}: unknown setting ${k}`);
      else if (!st.options.some((o) => o.id === v)) err(`${e.id}/${p.id}: setting ${k} has no option ${v}`);
    }
  }
  for (const r of e.recorders)
    for (const st of r.settings ?? []) {
      if (globalIds.has(st.id)) err(`${e.id}/${r.id}: setting ${st.id} shadows a global setting`);
      if (!st.options.some((o) => o.id === st.default)) err(`${e.id}/${r.id}: setting ${st.id} default ${st.default} is not an option`);
    }
  for (const t of textOf(e)) {
    const b = BRANDS.exec(t) ?? /\bApple\b/.exec(t); // the brand capitalized: an apple on a table is fine
    if (b) err(`${e.id}: brand or name "${b[0]}" in: ${t.slice(0, 80)}`);
  }
  for (const t of [e.name, e.line, ...e.presets.flatMap((p) => [p.name, p.line])]) if (COPY.test(t)) err(`${e.id}: copy rule broken in "${t}"`);
}
for (const t of textOf([FILTERS, OVERLAYS, GLOBAL_SETTINGS])) {
  const b = BRANDS.exec(t);
  if (b) err(`blocks: brand or name "${b[0]}" in: ${t.slice(0, 80)}`);
  if (COPY.test(t)) err(`blocks: copy rule broken in "${t.slice(0, 80)}"`);
}
for (const id of [...HOOKS, ...PROFILE_ONLY]) if (!eraIds.has(id)) err(`hook or profile list names unknown era ${id}`);
// the campaign effects (campaigns.ts): every stop kept free of them exists, and their words pass the same guards as the
// eras' (brands, real titles, the copy rules for the name and the line)
for (const id of Object.keys(NO_EFFECTS)) if (!eraIds.has(id)) err(`NO_EFFECTS names unknown era ${id}`);
for (const fx of EFFECTS) {
  for (const t of [fx.name, fx.line, fx.scene]) {
    const b = BRANDS.exec(t);
    if (b) err(`effect ${fx.season}: brand or name "${b[0]}" in: ${t.slice(0, 80)}`);
    const m = TITLE_RE?.exec(t);
    if (m) err(`effect ${fx.season}: a real title "${m[0]}"`);
  }
  for (const t of [fx.name, fx.line]) if (COPY.test(t)) err(`effect ${fx.season}: copy rule broken in "${t}"`);
}

// unused blocks are fine (Mix your own shows them) but worth knowing
const used = new Set(ALL_ERAS.flatMap((e) => [...e.filters, ...e.overlays, ...e.presets.flatMap((p) => [...p.filters, ...p.overlays])]));
const unused = [...filterIds, ...overlayIds].filter((id) => !used.has(id));

const byBand = eraBands.map((b) => `${b.id} ${ALL_ERAS.filter((e) => e.band === b.id && !e.lane).length}`).join(', ');
const presets = ALL_ERAS.reduce((n, e) => n + e.presets.length, 0);
const codeOnly = ALL_ERAS.filter((e) => e.cost === 'code').length;
console.log(`${ALL_ERAS.length} eras (past ${PAST_ERAS.length}, future ${FUTURE_ERAS.length}, never came ${NEVER_CAME_ERAS.length}), ${presets} presets, ${FILTERS.length} filters, ${OVERLAYS.length} overlays`);
console.log(`by band: ${byBand}`);
console.log(`code only (free preview, no edit): ${codeOnly} eras`);
if (unused.length) console.log(`blocks no era uses yet: ${unused.join(', ')}`);
for (const w of warn) console.log(`warn: ${w}`);
for (const e of errors) console.log(`ERROR: ${e}`);
console.log(errors.length ? `${errors.length} errors` : 'ok');
process.exit(errors.length ? 1 : 0);
