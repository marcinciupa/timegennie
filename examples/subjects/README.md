# The sample people

TimeGennie's invented sample people (Marcin, 29.11.2026; the second pair 30.11.2026): every era, preset and age step is shown on them. Never
real people. Made with `scripts/render-subjects.mjs` (FLUX.2 Klein on deAPI v2, about $0.003 each).

| File | Seed | Made |
|---|---|---|
| `man.jpg` | 886248823 | 29.11.2026 |
| `woman.jpg` | 791185857 | 29.11.2026 |
| `man2.jpg` | 2139487372 | 30.11.2026 (about 50, West African heritage, a short grey beard) |
| `woman2.jpg` | 774872012 | 30.11.2026 (about 25, Irish heritage, copper-red hair, freckles) |

The same person again: `node scripts/render-subjects.mjs man --seed 886248823`. 640 x 800 JPEG (the photo slot's 4:5),
quality 82; the model's original PNGs stay out of git. A copy sits in `apps/app/public/examples/subjects/` for the
local app.

Their ages live in `apps/app/src/lib/subjects.json` (the page, the age captions and the render scripts read it). For a
while new example rounds use only the second pair, to balance the panel (Marcin, 30.11.2026): `PEOPLE=...` in
`render-era-examples.mts` changes the pool.
