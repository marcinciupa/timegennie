# Review round 2: copy and UX (30.11.2026)

Marcin asked for the whole site to be read by creative copywriters and UX experts, and for engaging copy and UX
suggestions. Four agents ran in parallel on fresh headless screenshots (1366 x 768 and 390 x 844: the landing, About,
Timeline, the 1958 stop, Explore, sign in, the Christmas bar and spotlight). The agents were:
(1) a copywriter for the landing and About;
(2) a UX writer for the app;
(3) a UX designer for the landing and its handoff into the app;
(4) a UX designer for the Timeline and the secondary pages.

Nothing was changed in the app; this is a proposal. Every claim below marked ✔ was checked in the code.
The copy and the look are Marcin's: pick what goes in.

## What matters most (merged and ranked)

1. **Develop is off in production** ✔ (`TimeMachine.tsx:1246`): a paid stop says "soon" and the tile is disabled. No
   price, no sign-in prompt, no "out of Moments" path. Everything else is polish until this works.
2. **Skeleton words still talk about videos, wishes and brushes** ✔: "No wishes yet", "Your images and videos…",
   a "Videos" filter (`library/page.tsx:95,110,113`), "Getting my brushes ready" (`RenderProgress.tsx:75`),
   "About N Fast videos" (`BuyCredits.tsx:18`), "1 Moments = $0.01" (`Header.tsx:233`, `BuyCredits.tsx:41`),
   "Make your own from one sentence" (share page), Explore's metadata about talking photos.
3. **"10 free images a day"** ✔ (`SiteFooterTop.tsx:133`) promises more than 10 Moments buy (a picture is about 21).
   A trust problem; say "10 free Moments a day".
4. **Sharing shows the skeleton** ✔: the OG description is "One sentence on what people make with TimeGennie."
   (`web/src/app/layout.tsx:30`), the OG title is just "TimeGennie", and `og.png` is the placeholder.
5. **"AI time machine" in the H1, the title and the FAQ** ✔: our own research (`docs/research/04-market-age-ux-names.md`,
   "Naming") says to avoid it, because it is Apple's feature name and MyHeritage's "AI Time Machine™".
6. **Allusions, not brand leaks** (corrected in the second pass, below): "neon 2077" and "Technicolor" stay (Marcin,
   30.11.2026). Left as suggestions only: "Wall-screen ministry 1984" (`never-came.ts:52`, a title in the name) and the
   "imagined in 1981 / 1982 / 1968" lines next to plot summaries, which make the works recognizable at a glance.
7. **The landing never shows a "before"**: the hero has no face, and no result sits next to the photo it came from.
   `subject-woman2.jpg` is in `public/examples/landing` and unused ✔.
8. **The landing's tiles lead nowhere**: 22 example tiles, none of them a link. The deep links (`?stop=&preset=`)
   already work.
9. **The ruler can't be read in 5 seconds, and a tap on a tick does nothing** ✔ (`onDown` only drags,
   `TimeMachine.tsx:758`).
10. **A result is a dead end**: there is no Save, Share, Download or Try again. A result is lost on reload and never
    reaches My looks.

## Second pass: false alarms and gaps (30.11.2026)

Every claim was read again against the code and the running panel (`/api/public/pricing`).

**False alarms and wrong diagnoses:**
- "neon 2077" is not a trademark problem: a year is everyone's, and the stop already says so
  (`future.ts:239`, the Game VI pattern). "Technicolor" reads as a common adjective; Marcin keeps both.
- "36,000 vs 25,000 BCE": 36,000 BCE is right (the earliest stop, `cave-ochre`). The real bug is the strip's first
  tile: `rock-shelter` is labeled "25,000 BCE" (`web/page.tsx:19`) but that stop sits at 10,000 to 3200 BCE (snap
  6000 BCE). Fix the label, or use the `cave-ochre` picture. The hook "25,000 years of photos" rests on the wrong
  number.
- "'fiction' breaks our own 'Imagined, never fiction'": no such rule exists anywhere in the repo. The H2 proposal
  still stands on its own merits.
- "The age section shows three different people": it is two (the man twice, the woman once). The point stands: nobody
  visibly ages.
- "Remove `/mcp`" is not a no-decision fix: the app has a working MCP server (`app/mcp/route.ts`) and the Terms and
  Privacy Policy describe it. Only the landing has no `/mcp` page. Either write the page or drop the link and the
  sitemap entry, and decide whether TimeGennie offers the connector at all (see the gaps).

**Confirmed again:**
- Develop is off in production;
- a tap on a tick does nothing;
- the result is a dev-only blob (`/api/dev/develop`), so it never reaches My looks;
- the skeleton words;
- `og.png` is byte-identical to the skeleton's (GennieCut ships the same file too);
- `subject-*.jpg` on the landing are unused;
- none of the landing tiles is a link;
- the campaign chip has no `aria-label` (on phones it reads as the number);
- Real and Imagined are 24 px tall;
- the ReportForm middle dot.

**Gaps the agents missed:**
1. **The free allowance is wrong in more places, and in the legal text.** The real pool is 10 free Moments a day
   (`allowance.ts`), but:
   - "10 free images a day" also appears in `SignInDialog.tsx:44`;
   - the Terms say "Images are free up to a daily limit, currently 10 images per UTC day… Videos cost credits"
     (`legal/docs/terms.md`, §8 and the summary).
   The legal text needs a decision and its own change.
2. **"Free to start" can't buy a picture.** A picture is 21 Moments, the daily pool is 10 and `SIGNUP_CREDITS` is 0.
   A new user develops nothing without paying or watching three ads (10 + 3 × 5). The pool's cap ("below the
   cheapest video, 20") is a skeleton reason that TimeGennie, with no videos, doesn't have. Marcin's call: a pool of
   21+, a signup gift, or honest copy ("free Moments every day toward your next picture").
   **Done (Marcin, 30.11.2026: a pool of 21+):** the pool is 25 Moments a day, one picture with room for the price to
   move (`allowance.ts`, `ONE_PICTURE_A_DAY`; the env can raise it, never lower it). Tested in
   `scripts/test-allowance.ts` (`npm test`, NitroGennie's runner). The footer, the sign-in dialog, the landing's price
   and its FAQ say "one free picture every day". The Terms (§8 and the summary) still describe free images and videos:
   they need their own rewrite.
3. **More skeleton words:**
   - `Header.tsx:32`: "Not enough for a video: get more";
   - the MCP server's tool descriptions talk about videos, Seedance and Kling (`app/mcp/route.ts:82`);
   - Explore's metadata (already listed) says "talking photos".
4. **"Time machine" is on About too** (`about/page.tsx:12,29`), not only the H1, the title and the FAQ.
5. **Two more middle dots** in UI: `ProfilePage.tsx:270` and `LegalPage.tsx:53` ("Last updated … · Effective …").
6. **If "1984" counts, so does "A neon bay in 1986"** on the landing (kind "Game", a year and a setting). Judge them
   by the same rule.

## Landing copy (copywriter 1)

Verdict: calm and specific ("made the way that time made pictures", "Where would you like to go?"), but every
headline describes instead of hooking. It never says what nobody else offers: **your real face, in the real medium of
each era. Not a filter.** For each headline, A is the safe SEO choice and B is bolder.

| Block | Now | Proposed |
|---|---|---|
| `<title>` | TimeGennie: an AI time machine for your photo | TimeGennie: See Yourself in Any Era, AI Time Travel Photo |
| Meta / OG description | (skeleton placeholder on OG) | Add a photo and see yourself in any era: a cave painting, a daguerreotype, a 1990s disposable, a future that never came. Older or younger too. Free Moments daily. |
| Hero H1 | An AI time machine for your photo | A: **See yourself in any era** / B: **Your face, in every photo ever invented** |
| Hero subline | Drag a timeline and see your own face… | Drag the timeline from cave walls to faraway futures. Your face comes back as a daguerreotype, a 1990s disposable, an oil portrait or a picture from a future that never came. |
| Hero CTA | Open the timeline | Pick your year |
| Strip H2 | One face, through time | A: **One face, 38,000 years of photos** / B: **Same face. Every era.** |
| How H2 | How it works | A: **How AI time travel photos work** / B: **Three moves to another century** |
| Step 3 | Develop | Press Develop: still your face, made the way that time made pictures. You see the price first. |
| Past H2 | Your photo in the past, as it really was | A: **Vintage photo of you, from the real past** / B: **Not a filter. The real medium.** |
| Past CTA | Start in the past | Go back in time |
| Imagined H2 | Futures, fiction and the past as films imagine it | A: **Futures and pasts the screen imagined** / B: **Futures that never came, starring you** ("fiction" breaks our own "Imagined, never fiction") |
| Age H2 | Older or younger, in any time | A: **See yourself older or younger, in any era** / B: **You at 70, in 1650** |
| Age body | Two dials beside your photo… | Two dials: your age in the photo (we guess it, you fix it) and the age to show, from 5 to 95. Be 70 in a Dutch portrait, or 45 on a street-cafe film roll. |
| Pricing H2 | Free to start | A: **Free to start, every day** / B: **Time travel on the house, daily** |
| FAQ H2 | Questions | Questions about time travel photos |
| FAQ "Will it look like me?" | | Yes, that is rule one. Your features and skin tone stay yours; only the medium, light, clothes and setting change. |
| FAQ "My photo?" | | It makes your picture, which stays in your private library. It goes public only if you share it. (Add the strong facts: the face and age checks run in the browser, you can delete.) |
| Closing H2 | Where would you like to go? | When would you like to go? |
| Header line | Pick a time, add your photo, see yourself then. | Add your photo, pick a year, see yourself then. (The order of the steps.) |
| Footer blurb | Your photo through time… | Your face in every era, from a cave wall to the last light of the universe. Free Moments every day. |
| About intro | | TimeGennie is a photo time travel app. Drag a timeline from the first cave paintings to past the last star, and see your own face as a picture of that time, made the way that time made pictures. |

**Hooks** for social posts, or for the bar when no campaign is on:
- Same face. 38,000 years of photos.
- Every camera ever made, pointed at you.
- You, as your great-great-grandparents' photographer saw you.
- See yourself in the 1890s, the 1990s and 2112, before lunch.
- The future never came. Your photo of it can.

**Facts that disagree** ✔ (corrected in the second pass):
- The strip's first tile says "25,000 BCE", but its stop sits at 10,000 to 3200 BCE; the hero's "36,000 BCE" is right.
- "Ninety moments" is right for the real past (93 stops). About's "about two hundred and fifty" is right for all of
  them (257).
- Read both numbers from the era data instead of typing them.

## App copy (copywriter 2)

Verdict: the Timeline's own lines are the best copy we have, a curator's dry wit ("Shadowless white, polite smiles, a
fine for swearing"). Around it the app still speaks the skeleton. **The darkroom (Develop, prints, the tray) is the
best idea in the copy and lives on one button: let it carry every hint, wait and error.**

| Where | Now | Proposed |
|---|---|---|
| Empty slot | Add a photo of a face, looking at the camera | Your face, looking straight at the lens |
| Samples line | or try it on our samples | or borrow a face |
| Develop, under the label | add a photo / pick a time / soon | add a photo first / pick a year below / {n} Moments |
| Develop error | `Error ${status}` (`TimeMachine.tsx:912`) | The print didn't take. Try again; nothing was charged. |
| Age dials | Your age / Age to show; est. 34, tap to set | Age in photo / Show me at; about 34, set it (Marcin chose "Your age / Age to show" earlier: keep or switch) |
| Stop panel headings | How pictures were made / How people looked / Its colors | The camera / What people wore / The palette |
| Stop panel body | A 35 mm rangefinder or SLR, reversal film at ISO 10 (1936)… | One human sentence first ("Slides shown on a sheet at home, colors that glow"), the specs after it in a smaller line |
| Approx. date | The date is approximate: the work places it only roughly. | The year is our best guess. |
| Now preset | As shot / The starting point | As shot / Today, untouched |
| Examples empty | …the sample man or woman under the photo | No print of {era} yet. Try it on one of the faces under the photo. (There are four now.) |
| Real filter title | Hide the real past and science | Hide history / Show history |
| My looks empty | No wishes yet / Your images and videos… / Create your first image | No prints yet / Everything you develop lands here. / Open the timeline |
| Explore | h1 "Inspiration", footer "Explore" | One name for both. Hint: "Other people's trips through time. Like one? Take your own." |
| Share page | Make your own from one sentence | Develop your own photo through time. |
| Moments packs | About N Fast videos | About N pictures through time |
| Unit | 1 Moments = $0.01 | 1 Moment = $0.01 |
| Sign in | Sign in to create your image | Sign in to develop your photo |

**While it develops** (instead of "Getting my brushes ready"):
- Mixing the developer
- Winding back the years
- Dust off the lens, please
- Waiting for the safelight
- Your face is coming up in the tray
- Fixing the print
- Hanging it up to dry
- Stamping the year on the back

**Voice guide** (until there is a mascot): talk like a kind darkroom keeper, and make the era the joke, never the
user. Use the craft verbs (develop, print, fix). Put price and time in plain words ("About 21 Moments, about 30
seconds"). Keep errors warm ("Nothing was charged"). Don't:
- lead with specs;
- use skeleton words (video, wish, sentence, brushes);
- name a work or year-code its plot;
- use system words ("est.", "dev test", "Error 500");
- call one thing by two names.

Also: a middle dot in `ReportForm.tsx:107`. The Explore and Library hints are spoken by `public/mascot/face.webp`,
a grey placeholder face, although Marcin said "no mascot for now".

## Landing UX (UX 1)

1. **Show the before.** Put the hero's sample photo next to 3 eras (an arrow or a slider), and make the strip's
   tile 0 the photo itself.
2. **Make the proof consistent.** The strip says "the same sample person", but the sunk relief (a profile without hair)
   doesn't read as her. The age section shows three different people, so nobody visibly ages: use one person at
   30, 45 and 70. The Christmas spotlight says "You by the tree" over two different people: one person per row, or a
   different line.
3. **Every tile is a link** into its stop. Better still, `&sample=woman2` opens the app with that person already picked
   at that stop, so the visitor lands on the picture they clicked, not on an empty Now.
4. **A trust row under the CTA:**
   - the face check runs in your browser;
   - your library is private;
   - delete anytime.
5. **Make the price concrete:** "Free every day: N pictures. Then about $0.21 a picture", "$10 ≈ 47 pictures". The gold
   pack tiles look like buttons but are plain list items.
6. **The phone page is long.** On phones the strip and the imagined section become swipe rows (1.3 tiles visible),
   with a raised fill behind lazy images so no blank holes show.
7. **Footer leftovers:**
   - the empty effects band leaves a ~100 px void;
   - "In Claude & ChatGPT" goes to `/mcp`, which has no page but is in the sitemap ✔.
8. **Performance and accessibility:**
   - give images width and height;
   - load the first row eagerly with `fetchpriority="high"`;
   - "Try it free" in the header hops through `/` (point it straight at `/timeline`);
   - check the small cranberry year labels on green against 4.5:1.

Proposed order:
1. hero with the before and the trust row;
2. campaign spotlight;
3. one face through time;
4. how it works;
5. older or younger;
6. the past, then the imagined;
7. price;
8. privacy;
9. FAQ;
10. a final CTA showing the whole timeline bar.

## Timeline UX (UX 2)

Status of round 1:
- **Fixed:** the Videos tab on Explore.
- **Partly fixed:**
  - sign-in and footer copy;
  - the dial labels;
  - preset tiles showing their own example.
- **Not fixed:**
  - the filter and Now chips sit on the ticks;
  - the filter popover's focus;
  - the dials on phones are as tall as the photo;
  - the voids on Explore.

1. **Wire Develop** for real: a guest gets the sign-in dialog, the tile shows the price, and a short balance shows an
   inline "Get Moments".
2. **Make the ruler readable:**
   - sparse year labels (1850, 1950, Now, 2100);
   - a "Past ← → Future" cue;
   - after a photo goes in, a one-time line "Now drag the ruler to a year" and the sway again;
   - the ruler pulses whenever Develop waits on "pick a year".
3. **A tap on a tick snaps to that stop** (today it only drags).
4. **After a result**, a bar with Save (to My looks), Share (`/s/[token]`), Download and Try again, plus a before and
   after slider.
5. **Phone targets:**
   - Real and Imagined are 24 px tall (`h-6`): make them 44 px, on a plate the track starts after;
   - the campaign chip reads "8" to a screen reader on phones: give it an `aria-label` and show "3/8" while stepping.
6. **A screen reader hears only part of a render:**
   - keep one `role=status` mounted at all times ("Developing…", then "Done: 1958, Aluminum tree");
   - give errors friendly copy and a Retry.
7. **Use the empty room:**
   - on phones about 150 px stays empty around the photo;
   - at Now the right panel is one line in a 600 px card: fill it with a "start here" strip of popular stops.
8. **Legend and keyboard:**
   - explain the tick colors in one line and the band colors on hover;
   - Shift+Arrow jumps a band, and the screen says the arrows work;
   - a tap opens a folded preset (today only hover or focus does);
   - "The colonial c…" is cut off under the Now button.

## Bigger ideas (from all four)

- **A guided first trip**: a sample person and three picked stops (Victorian, 1958, a far future), walked through for
  free from the cached examples. It teaches the ruler, presets and Develop in 20 seconds.
- **A live mini-timeline in the hero**: the sample face with a small draggable ruler that swaps the strip's pictures
  (no generation). The product is the drag, so show it.
- **A passport**: a stamp for each stop you develop, shown as filled ticks on the ruler, plus "7 of 257 visited". It
  turns the ruler into a map people come back to fill.
- **Through the ages, a contact sheet**: pick 6 stops, develop them as a pack into one shareable grid with the years
  drawn in code. The most shareable output, and it sells packs.
- **SEO pages per stop** ("yourself as a daguerreotype", "1990s disposable camera photo of you"), built from the era
  data with two examples, a before photo and a deep link.

## Decisions for Marcin

- The H1 and the voice:
  - A "See yourself in any era", or B "Your face, in every photo ever invented";
  - drop "time machine" from the title and the H1.
- Hero CTA: "Pick your year" or keep "Open the timeline".
- The dial labels: keep "Your age / Age to show", or switch to "Age in photo / Show me at".
- One name for the inspiration feed: Explore or Inspiration.
- The placeholder face that speaks the hints: remove it until there is a mascot?
- The imagined stops' plot lines, "1984" and "A neon bay in 1986": rewrite them to the vibe only, or keep them.
- The free allowance: a pool of 21+ Moments, a signup gift, or honest "free to start" copy; and the Terms' §8.
- The MCP connector: a landing page for it, or no link (and does TimeGennie offer it at all).
