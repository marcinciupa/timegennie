# TimeGennie: rules for AI agents

TimeGennie is a sibling app of the applamp family. Read the family rules first: `../CLAUDE.md`, then `../ANALIZA.md`
for what is shared. This file says what is TimeGennie's own.

## What this is

A photo time machine. People drop a portrait into the slot in the middle of the screen and drag a full-width timeline
under it: from the first cave paintings (about 51,200 BCE) through frescoes, icons, oil, the first photographs, film
and the digital years to now (the future side comes later). Each point in time re-makes the photo with that era's
technology and fashionable looks; under the timeline the era offers a few presets, and people can mix their own from
three kinds of blocks: a **recorder** (the device and medium), **filters** (the look) and **overlays** (frames, mounts,
stamps, damage). An age dial beside the photo makes the person older or younger (we estimate the age, they correct it).
The mascot is not chosen yet (placeholder: TimeGennie). The currency is Moments (working word; 1 = $0.01).

Research behind every decision: `docs/RESEARCH.md` (summary, in Polish) and `docs/research/` (four full reports).

## Layout

The skeleton's (../skeleton/CLAUDE.md), plus TimeGennie's own product. TimeGennie's own modules:

- `apps/app/src/lib/eras/`: the era profiles (92 past, 64 future and 25 never-came eras, 375 presets; future.ts and never-came.ts), the shared filters and overlays
  (`blocks.ts`), the types and the prompt guards (`types.ts`). `npx tsx apps/app/src/lib/eras/check.ts` validates them.
- `design-system/tokens/eras.ts`: the era bands on the timeline, their colors and the era-anchored scale
  (`yearToX`, `xToYear`).
- `design-system/preview.html`: a clickable preview of the main screen and the tokens (a snapshot, not the app).

Local ports: web 3701, app 3702 in Docker; 3208 and 3218 with `next dev`; Postgres 5493.
Without Docker (the family's Mac way): `./scripts/dev-local.sh` (start, `stop`, `status`): Postgres 16 from npm in
`~/.local/timegennie-pg`, the app on 3218 and the landing on 3208 with hot reload. `DEAPI_API_KEY` in `.env` is empty
on purpose until Marcin adds it (every call costs money).

## Rules

- **One AI edit per picture, at most.** Everything a code block can do (LUT, grain, optics, compression, damage,
  frames, stamps) runs in the browser, free, live while the timeline moves. Credits are spent only on "Develop".
  Pipeline order: the AI pass first, degradation last (the model cleans up anything degraded before it).
- **Text is drawn in code, never by the model**: dates, captions, studio names. Every prompt starts with
  `IDENTITY_GUARD` and ends with `NO_TEXT` (`lib/eras/types.ts`).
- **Brand-free, stricter than the family rule:** no camera, film, app, artist, work or museum names in the data of
  `lib/eras/` or in UI, prompts, demos or SEO. The real names behind each stop live only in `docs/RESEARCH.md` §11 and
  `docs/research/`. `check.ts` fails on them. Generic frames only (never an instant brand's stripe or proportions).
- **Never recolor a person's skin to a period convention.** No halos, saints' attributes, crosses or inscriptions on
  devotional media; no motifs of living Indigenous traditions; a black-figure vase always shows as a vase; funerary
  portraits are "the first lifelike portraits", never "your mummy". See RESEARCH §7.
- **Minors:** when the estimated or chosen age is under 18, only locked presets (head and shoulders, clothed, school or
  family portrait), no free text; the youngest age on the dial is about 5. Every result is moderated.
- **Age** moves in 5-year steps; aging is a two-stage edit (the person at age N, cached, then the era on top).
  Age estimation and the face check run in the browser and nothing about the face is stored.
- **The timeline opens on "Now"** (the photo as it is, free) and snaps to eras; the main screen fits above the fold at
  1366 × 768 and 390 × 844, including the preset row (fixed-height tiles, the main button always visible).
- Era examples in the panel (`apps/app/public/examples/eras`) are curated (Marcin, 30.11.2026): only hits, and
  only those made with today's prompt. Several good ones of one era may stay. When an era's prompt changes, its
  examples are rendered again in a refresh round (`scripts/stale-examples.mts` lists them); a hit replaces the old
  one, otherwise the old one leaves. Originals and verdicts stay in `examples/eras/round-<n>/`; lessons in
  `docs/examples-lessons.md`.
- Every vision (the future side and the never-came lane) says where it comes from, so a fan recognizes the source
  at a glance (Marcin, 30.11.2026): `lib/eras/inspired.ts` holds the kind of work, the year it came out and a one or
  two sentence hint (setting, year, premise, mood, craft), shown in the context box under "Where it comes from".
  The hint never carries a title, a character, a creator, a coined word or a quote. The real titles live in
  `docs/titles.json`; `check.ts` fails when one reaches a name, line, hint, preset or prompt.
- One timeline, no lanes (Marcin, 30.11.2026): the futures fiction imagined for years now past stand among the past
  stops. A stop from fiction (a film, a book, a game, a fair, a magazine) is marked: a line hanging below the axis in its kind's quiet color (films gold, series sage, anime and manga rose,
  games steel blue, books lavender, comics olive, fairs and print sand, myth and belief ivory; the past and the real
  future stand above it in ink) and a
  chip in the same color by its name with a glyph and the kind of work and year ("Film, 1982"). Science and today's research are not fiction. Stops of the same year are spread a
  hair apart so each can be reached.
- Example captions say the sample person's age (Marcin, 30.11.2026): `node scripts/example-ages.mjs` writes
  `public/examples/eras/ages.json` from the round logs; run it whenever examples go into or leave the panel.
- The timeline filter (Marcin, 30.11.2026): All, Real (the past as it was and today's science) or Imagined (fiction,
  and myth and belief with it), plus the kinds of imagined works (films, TV series, anime and manga, games, books,
  comics, fairs and print, myth and belief). The copy says "Imagined", never "fiction", so a faith is never called
  fiction. It is remembered in the browser only.
- One theme, the darkroom (Marcin, 30.11.2026: no light mode). Both apps set `data-theme="dark"` and have no theme
  switch. On the timeline the page's tones follow the playhead (`lib/timeTone.ts`): warm in the past (the darkroom
  palette), neutral within a short reach of today, cold in the future. The orange accent stays orange but shifts: a
  golden amber in the past, the vermilion safelight at now, a cool coral far out (warm to cool). The anchors are a proposal for
  Marcin; the token files are untouched. The corners follow too: every radius step moves by the same pixels (+8 in
  the far past, -8 in the far future, never under 2 px), so nested corners stay concentric.
- Every example of one era uses a different sample person where possible (Marcin, 30.11.2026); `render-era-examples.mts` picks one not yet shown in that era.
