#!/usr/bin/env node
// The age of the sample person in every example in the panel (Marcin, 30.11.2026: the captions say the model's age).
// Both sample people are about thirty (examples/subjects/README.md); an example rendered with an age (the age dial)
// has it in its round's log. Writes apps/app/public/examples/eras/ages.json ({ "<file>": <age> }), which the timeline
// page reads. Run it after examples go into or leave the panel:  node scripts/example-ages.mjs
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PANEL = path.join(ROOT, "apps/app/public/examples/eras");
const SUBJECTS = JSON.parse(readFileSync(path.join(ROOT, "apps/app/src/lib/subjects.json"), "utf8"));
const ageOf = (who) => SUBJECTS.find((x) => x.id === who)?.age ?? 30;
const WHO = SUBJECTS.map((x) => x.id).sort((a, b) => b.length - a.length).join("|");
const ages = {};
const presets = {}; // which preset each example shows (Marcin, 30.11.2026: the example in its preset tile)
for (const f of readdirSync(PANEL).filter((x) => x.endsWith(".jpg")).sort()) {
  const m = new RegExp(`^(.+?)-(${WHO})(?:-round-(\\d+))?(?:-(.+))?\\.jpg$`).exec(f);
  if (!m) continue;
  const log = path.join(ROOT, `examples/eras/round-${m[3] ?? 1}/log.json`);
  const e = existsSync(log) && JSON.parse(readFileSync(log, "utf8")).find((x) => x.era === m[1] && x.who === m[2] && (m[4] ? x.tile && x.preset.endsWith(m[4]) : !x.tile));
  ages[f] = (e && e.age) || ageOf(m[2]);
  if (e && e.preset) presets[f] = e.preset;
}
writeFileSync(path.join(PANEL, "ages.json"), JSON.stringify(ages, null, 1) + "\n");
writeFileSync(path.join(PANEL, "presets.json"), JSON.stringify(presets, null, 1) + "\n");
console.log(`${Object.keys(ages).length} examples, ${Object.entries(ages).filter(([f, a]) => a !== 30).length} not at thirty`);
