#!/usr/bin/env node
// A contact sheet of an example round: one self-contained HTML page (pictures embedded), each result with its era, the
// sample person, the hypothesis it tested, the verdict (docs/examples-lessons.md, `verdicts` below), the cost and the
// prompt. For Marcin's review; it opens anywhere, no server.
//   node scripts/contact-sheet.mjs 1            → examples/eras/round-1/sheet.html
//   node scripts/contact-sheet.mjs 2 scripts/era-examples-2.json   (a later round: retries show the previous round's picture as "before")
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const round = process.argv[2] ?? '1';
const dir = path.join(ROOT, 'examples/eras', `round-${round}`);
const log = JSON.parse(readFileSync(path.join(dir, 'log.json'), 'utf8'));
const verdictsFile = path.join(dir, 'verdicts.json');
const verdicts = existsSync(verdictsFile) ? JSON.parse(readFileSync(verdictsFile, 'utf8')) : {};
const listFile = process.argv[3] ?? 'scripts/era-examples.json';
const order = JSON.parse(readFileSync(path.join(ROOT, listFile), 'utf8')).items.map((i) => i.era);
// the same stop in the previous round, for a before/after
const prevDir = path.join(ROOT, 'examples/eras', `round-${Number(round) - 1}`);
const before = (era) => (existsSync(prevDir) ? readdirSync(prevDir).find((f) => f.startsWith(`${era}-`) && f.endsWith('.jpg')) : undefined);
log.sort((a, b) => order.indexOf(a.era) - order.indexOf(b.era));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const img = (f) => `data:image/jpeg;base64,${readFileSync(path.join(ROOT, f)).toString('base64')}`;
const subject = (who) => img(`examples/subjects/${who}.jpg`);
const total = log.reduce((n, e) => n + (e.cost ?? 0), 0);
const MARK = { hit: ['Hit', '#2F7D4F'], close: ['Close', '#B8862A'], miss: ['Miss', '#B42318'] };

const cards = log
  .map((e) => {
    const v = verdicts[e.era] ?? {};
    const [label, color] = MARK[v.mark] ?? ['Not reviewed', '#9C9384'];
    return `<article>
  ${e.retry && before(e.era) ? `<div class="pair"><figure><img src="${img(path.relative(ROOT, path.join(prevDir, before(e.era))))}" alt="before"><figcaption>Round ${Number(round) - 1}</figcaption></figure><figure><img src="${img(e.file)}" alt="after"><figcaption>Round ${round}</figcaption></figure></div>` : `<div class="pics"><img src="${img(e.file)}" alt="${esc(e.era)}"><img class="src" src="${subject(e.who)}" alt="the sample ${esc(e.who)}"></div>`}
  <div class="meta">
    <h2>${esc(e.era)}</h2>
    <p class="row"><span class="tag" style="background:${color}">${label}</span> ${esc(e.who)}${e.age ? `, aged to ${e.age}` : ''} · ${e.seconds}s · $${(e.cost ?? 0).toFixed(3)}</p>
    <p class="test"><b>Tested:</b> ${esc(e.test)}</p>
    ${v.note ? `<p class="note"><b>Learned:</b> ${esc(v.note)}</p>` : ''}
    <details><summary>Prompt</summary><p class="prompt">${esc(e.prompt)}</p></details>
  </div>
</article>`;
  })
  .join('\n');

writeFileSync(
  path.join(dir, 'sheet.html'),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Era examples, round ${round}</title>
<style>
body{margin:0;background:#F3EFE6;color:#1B1A17;font:14px/1.45 system-ui,sans-serif}
header{padding:24px 20px 8px;max-width:1200px;margin:0 auto}h1{font:400 32px/1.1 Georgia,serif;margin:0 0 6px}header p{margin:0;color:#5F594E}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:16px;padding:16px 20px 48px;max-width:1200px;margin:0 auto}
article{background:#FFF;border-radius:14px;padding:8px;box-shadow:0 6px 16px rgba(20,18,15,.1)}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:6px}.pair figure{margin:0}.pair img{display:block;width:100%;border-radius:6px}.pair figcaption{font-size:11px;color:#5F594E;margin-top:2px}.pics{position:relative}.pics img{display:block;width:100%;border-radius:6px}.pics .src{position:absolute;right:8px;bottom:8px;width:22%;border:2px solid #fff;border-radius:4px;box-shadow:0 2px 6px rgba(0,0,0,.3)}
.meta{padding:8px 6px 4px}h2{font:600 15px/1.3 ui-monospace,monospace;margin:0 0 4px}.row{margin:0 0 6px;color:#5F594E;font-size:12px}
.tag{color:#fff;border-radius:999px;padding:1px 8px;font-weight:600;font-size:11px}.test,.note{margin:0 0 6px}.note{background:#F7F4EC;border-radius:6px;padding:6px 8px}
details{color:#5F594E;font-size:12px}.prompt{font:11px/1.45 ui-monospace,monospace;white-space:pre-wrap}
</style></head><body>
<header><h1>Era examples, round ${round}</h1><p>${log.length} results on the two sample people (small picture: the original), Nano Banana 2.1, $${total.toFixed(2)} in all. Lessons: docs/examples-lessons.md.</p></header>
<main>
${cards}
</main></body></html>\n`,
);
console.log(path.relative(ROOT, path.join(dir, 'sheet.html')));
