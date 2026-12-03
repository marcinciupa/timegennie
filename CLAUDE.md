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
There is no mascot (Marcin, 03.12.2026): the voice of every hint is the dot (see Rules). The currency is Moments (working word; 1 = $0.01).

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

- **The phone app keeps step with the web** (Marcin, 03.12.2026: "the mobile app's changes don't keep up with the
  web's"). A change to what a phone sees in the panel (`apps/app`, at 390 × 844: the Timeline, its slot, presets,
  Develop, the dot, the tabs) lands in `apps/mobile` in the same piece of work, and the other way round; data goes
  through `api/mobile/timeline` (`lib/timelineData.ts`), so a new field is added there too. Check both: `look.mjs` at
  390 × 844 and the emulator (Expo Go), side by side in the same state. What is left out on purpose is listed in
  `apps/mobile/README.md` with its reason.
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
- **The dot speaks, no mascot** (Marcin, 03.12.2026). Every hint, hello and line the family gives a mascot is said
  by the dot, no bubble (`components/TimeDot.tsx`, the same file in both apps). **There is one dot** (Marcin,
  03.12.2026): `<TheDot />` in the root layout picks where it stands, and each of its spots (`DotSpot`) draws it in the page itself, so it moves with its content and hides under whatever covers its place (Marcin, 03.12.2026: an overlay drifted on an overscroll); it stands in one of them: its home in
  the logo, Now on the timeline's axis, the start of a line it says (`DotSays`). Among the spots on screen the highest
  rank wins (a line 2, the axis 1, the logo 0), then the one that spoke last; the others keep an empty place. When it
  has something to say elsewhere it goes out where it stood (the axis) and lights up there, never flying across.
  A line keeps the dot only for the time it takes to read it (4 to 9 s), then the dot goes home (the axis, else the
  logo) and the line's dark ground closes while its words stay, quieter; pointing at the line brings the dot back
  (Marcin, 03.12.2026: the dot belongs on the timeline's axis). Loading, an error, the no-face note and the tour keep
  it while they last (`stay`).
  What it says shows on its **trail** (`DotSays`, Marcin 03.12.2026: a dark ground like a cloud, text aligned from the
  dot, it may cover things as long as it is not in the way): a dark strip that opens out of the dot in a growing circle
  centered on it and closes back into it, its round end holding the dot (the dot's middle is the corner's center:
  20 px in, 20 px down, a 20 px corner; small 16), the far end cut almost square, a hairline in the line's time along its
  foot. The text starts at the dot and keeps that edge on every line. The ground is out only while the dot stands in
  it and closes into the dot when it leaves (the words stay; a `float` trail goes whole). Laid over the page (`float`) it never takes a click.
  The timeline tour is told by the dot (`TimelineTour.tsx`): its card is a trail (rank 3) with the lines and the
  buttons flush to the dot, mirrored when it stands left of its target so the dot stays next to it; the dot lights up
  anew at each step with the step's mood and goes home to the axis at the end.
  Develop is told by the dot too (TimeMachine): while a picture develops it stands in the slot and sweeps toward the
  era ("Going back to 1890…" in the past's face, "Going forward to …" in the future's, "Making you 45…" at Now); a
  picture back gets "There you are, in 1890." with two blinks for about three seconds, then the dot goes home; an error
  is said by the dot with its shake, never in red.
  Where else it stands (Marcin, 03.12.2026: "put it where you think, we'll fix it"): beside the empty slot's line,
  nudging for the photo; in the slot with "I'd guess about 35. Am I close?" (hmm) for a few seconds after our estimate
  of a photo of your own; with the no-face note (oops); on the landing under the hero button with the free offer. Each line has one time (`tense`): now for neutral lines (vermilion, the text face), past (the
  past's amber, the past serif in italic), future (the plain cool coral, the future's condensed face; no cold glow).
  A line about two times is two lines. Its character is micro-expressions only (`.tdot` in globals.css): it breathes,
  pops up as it speaks, leans 3 px toward its time, sweeps cold to warm (or warm to cold) toward where it goes while
  loading, blinks twice when done, squashes "hmm" while it guesses the age, shakes a little on an error (never red)
  and nudges toward what it waits for. Reduced motion keeps only the color. A campaign's "mascot's hello" is the dot's hello in its tense colors; the campaign's colors stay on the bar.
- One theme, the darkroom (Marcin, 30.11.2026: no light mode). Both apps set `data-theme="dark"` and have no theme
  switch. On the timeline the page's tones follow the playhead (`lib/timeTone.ts`): warm in the past (the darkroom
  palette), neutral within a short reach of today, cold in the future. The orange accent stays orange but shifts: a
  golden amber in the past, the vermilion safelight at now, a cool coral far out (warm to cool). The anchors are a proposal for
  Marcin; the token files are untouched. The corners follow too: every radius step moves by the same pixels (+8 in
  the far past, -8 in the far future, never under 2 px), so nested corners stay concentric.
- The showcase (Marcin, 03.12.2026: fill the Exhibition and My album): `npx tsx apps/app/scripts/showcase.mts
  exhibition` posts one panel example per era as TimeGennie (official, Public, titled, with the round log's real
  prompt, model and cost); `album <email>` puts a handful in a local or staff account's album; `remove` takes it all
  down. No deAPI call, nothing charged; a second run skips what is there. Run with the app's DATABASE_URL and MEDIA_DIR.
- Every example of one era uses a different sample person where possible (Marcin, 30.11.2026); `render-era-examples.mts` picks one not yet shown in that era.
