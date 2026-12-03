#!/usr/bin/env -S npx tsx
// Which era examples in the panel were made with an older prompt (Marcin, 30.11.2026: always the best prompt).
// Rebuilds each logged example's prompt with today's builder and compares. A STALE one is re-rendered in a refresh
// round (scripts/era-examples-5.json is the pattern); a hit replaces it, anything else and it leaves the panel.
//   npx tsx scripts/stale-examples.mts            the panel's stale examples
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_ERAS } from '../apps/app/src/lib/eras/index';
import { presetPrompt } from '../apps/app/src/lib/eras/prompt';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PANEL = path.join(ROOT, 'apps/app/public/examples/eras');
const shown = new Set(readdirSync(PANEL));
let stale = 0;
for (let r = 1; existsSync(path.join(ROOT, `examples/eras/round-${r}`)); r++) {
  const log = path.join(ROOT, `examples/eras/round-${r}/log.json`);
  if (!existsSync(log)) continue;
  for (const e of JSON.parse(readFileSync(log, 'utf8'))) {
    const tile = e.tile ? `-${e.preset.startsWith(e.era + '-') ? e.preset.slice(e.era.length + 1) : e.preset}` : '';
    const name = `${e.era}-${e.who}${r > 1 ? `-round-${r}` : ''}${tile}.webp`; // the panel's WebP (scripts/example-ages.mjs)
    if (!shown.has(name)) continue;
    // Now's examples come from the age prompt (agePrompt), not from a preset: not compared here
    if (e.era === 'now') continue;
    const era = ALL_ERAS.find((x) => x.id === e.era);
    // a preset that is gone (the campaign presets became effects, 01.12.2026) makes the example stale too
    const gone = !!era && !era.presets.some((p) => p.id === e.preset);
    const now = era && !gone ? presetPrompt(era, e.preset, e.settings, e.age ? { from: 30, to: e.age } : undefined) : null;
    if (now !== e.prompt) {
      stale++;
      console.log(`STALE ${name}${!era ? ' (the era is gone)' : gone ? ' (the preset is gone)' : ''}`);
    }
  }
}
console.log(stale ? `${stale} stale in the panel` : 'every example in the panel is on today\'s prompt');
