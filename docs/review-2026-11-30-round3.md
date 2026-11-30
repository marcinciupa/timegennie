# Review round 3 (30.11.2026)

The five family reviewers (`../../reviews/briefs/`) ran in parallel after the day's bigger changes:
- the ruler boxes;
- the shape picker;
- the tour;
- the accordion;
- the Exhibition tab;
- Now's age-only edits;
- the overlay scrollbar;
- the copy and legal rewrite.

They worked from 28 fresh headless screenshots at 1366 x 768 and 390 x 844. `lessons.mjs --check timegennie` ran first and gave 59 places to look, mostly admin and skeleton code. The bug reviewer triaged them (below). Nothing was fixed in this round: this file is the record.

Every bug below was checked in the code (✔) or is marked plausible.

## Bugs

| # | Finding | Where | Status |
|---|---|---|---|
| 1 | **Real and Imagined flip each other.** Uncheck Real, then click Imagined, and Real comes back on while Imagined goes off. One three-way `scope` drives two checkboxes. ✔ | `TimeMachine.tsx:1408,1421` | Open |
| 2 | **Develop says "free" for code-only eras, but every Develop is a paid edit.** ✔ | `TimeMachine.tsx` tile label, `page.tsx` `free` | Open |
| 3 | **Cancel races.** The controller is set only after `await fetch(photo)`. The `finally` of a first call clears the ref of a second call. The server never checks `req.signal`. ✔ | `TimeMachine.tsx:961-987`, the dev route | Open |
| 4 | **Cancel can disappear.** It hides when the era, preset or age changes mid-job, while Develop stays busy. ✔ | the overlay's `developing === resultKey` | Open |
| 5 | **The tour's Esc fights other layers.** One Esc closes the shape menu or the lightbox and also hides the tour. ✔ | `TimelineTour.tsx` | Open |
| 6 | **Tour roles and steps.** The card is `role="status"` with buttons in it. It re-renders every 400 ms. `tourNext` writes inside a state updater. Step 3 waits for a preset change at Now, where there is one preset. Step 5 asks for Develop, which is "soon" in production. ✔ | `TimelineTour.tsx`, `TimeMachine.tsx` | Open |
| 7 | **The shape picker is a fake radiogroup.** There are no arrow keys, focus does not move in or back, and `aria-haspopup="true"` announces a menu. ✔ (lesson `radio-roster-a11y`) | `FormatPicker.tsx` | Open |
| 8 | **The quote may not match the job size.** The edit is quoted at the slot's sizes, but 4:5 asks for 1024 x 1280 (1.31 MP). This matters if deAPI prices by pixels. Plausible. | `lib/pricing.ts`, `lib/eras/formats.ts` | Check the price endpoint |
| 9 | **Leftovers.** ✔ | | Open |
| | - `.env.example` still has `FREE_STARDUST_PER_DAY="10"` | | |
| | - `/api/me` still returns `hintsSeen` | | |
| | - a stale comment in `useGenerations.ts` | | |
| | - the connector consent page says "Create videos with your Moments" (`oauth/authorize/page.tsx:110`) | | |
| | - My album says "Tap one to watch it" and still has an Everything / Images filter | | |
| 10 | **Test edges.** `test-allowance.ts` breaks if the env raises the pool to 42 or more. Nothing ties the live `items.edit` to the 25-Moment floor. | | Open (minor) |
| 11 | **The Header caches a failed price fetch for the page's life.** | `Header.tsx:16` | Open (minor) |
| 12 | **OverlayScroll ignores `pointercancel` on the thumb.** | `OverlayScroll.tsx` | Open (minor) |
| 13 | **A deep link to an imagined stop under a saved "real" filter lands elsewhere.** The delayed preset index can then hit the wrong stop. Plausible. | `TimeMachine.tsx` deep-link effect | Open (minor) |
| from round 1 | **Still open:** | | |
| | - #2 examples in production (Docker drops `public/examples`) | | |
| | - #10 result blob URLs never revoked | | |
| | - #17 the production CSP has no `blob:` or media host in `connect-src` | | |
| skeleton | **Also in the skeleton:** | | Skeleton |
| | - no focus ring anywhere (`:focus-visible { outline: none }`, lesson `focus-outline-removed`) | | |
| | - two writers of the tab title | | |
| | - a failed age-model load is cached | | |

The lessons hits the reviewer checked: `innerhtml-attr-unescaped` and `header-without-guest` are false positives. `scroll-row-scrollbar` and `skeleton-product-words` hit only admin pages and old docs.

## UX (for Marcin where it is the look or the copy)

1. **The result is a dead end.** It is a blob URL, lost on reload, never in My album, and it has no Save, Share, Download or Try again. The Exhibition's empty state promises "share it as Public", which no flow offers yet.
2. **The tour card covers what it points at.** Step 1 sits over the presets and Develop, and on phones it hides Develop. Proposal:
   - step 1 at the side on desktop, above the slot on phones;
   - a non-modal dialog role;
   - a separate polite announcement.
3. **Errors are raw and leave no way on.** Proposal: "The print didn't take. Nothing was charged." and Retry. Cancel should say whether Moments come back.
4. **The render is not announced.** Proposal: one always-mounted status that says "Developing 1958, Holiday slide…", then Done, Cancelled or the error.
5. **Copy that disagrees with the UI.**
   - The tour says "Leave it empty", but the dial says "same age".
   - The examples empty state says "the sample man or woman", but there are four people.
   - At Now, "free" sits next to a paid "Older" without saying why.
   - "est. 30" and "tap to set" are system words.
6. **On phones:**
   - the signed-out My album (the sign-in page) has no tab bar or way back;
   - about 70 px stays empty under the photo;
   - the Exhibition's empty state leaves a void.

## Layout (measured)

1. **The phone ruler keeps only 126 px of track (32%)** between the two 132 px boxes. Proposal:
   - 96 px rows on the left;
   - a 2 x 2 grid on the right (88 px);
   - Now moved to the year row on phones;
   - the track grows to 206 px (53%).
2. **The phone Timeline tab overlaps the ruler by 15 px** (`-mt-7` on the raised diamond).
3. **The phone stage has about 77 px of void above the photo and 70 px below.** `--slot-h` is capped by width: `calc((100vw - 120px) * 1.25)`.
4. **The phone dial labels do not share a baseline.** "AGE TO SHOW" wraps to two lines, and "YOUR AGE" touches the frame.
5. **The desktop side panels are mostly empty glass** (53% on the left with one example). Proposal: panels that hug their content, or "Take the tour" pinned to the foot.
6. **Two dead columns of about 150 px** sit between the panels and the dials on desktop.
7. **The preset row never shares an edge with the photo frame.** At Now it misses by 5 px on each side.
8. **The phone preset row clips a third tile behind Develop with no fade**, and at Now leaves an 86 px hole.
9. **The dials do not line up with the frame:** label 25 px below its top, caption 26 px above its bottom.
10. **The right ruler box mixes two column grids** (2 cells over 3), so its dividers never line up.
11. **The era labels sit 4 px off the screen edge**, 5 px under the ticks.
12. **The preset tile's inner radius is 8.5 px**, off the scale. The photo frame and the pills are right.

**Rules proposed:**
- one gutter (12 px desktop, 16 px phone);
- the frame sets the column;
- the ruler track gets at least half the width;
- fixed phone chrome takes at most 25% of the height;
- panels hug their content;
- paired controls mirror each other;
- concentric corners on the scale.

## Look (Marcin's)

1. **The playhead vanishes on the Film band.** The accent `#E8892E` on the band `#D9822B` is about 1.1:1. Quick win: a 2 px ring in the background color around the knob.
2. **Palette tiles read as flags** (vertical red, yellow and blue). Proposal: stacked swatches or dots, better one example per preset.
3. **The active tab has three looks:**
   - an orange pill on Timeline;
   - a cream pill on Exhibition, where the inactive Timeline stays orange;
   - a diamond on phones.

   Proposal: one cream `bg-select` active state, with orange only for the playhead and the main action.
4. **The placeholder mascot face is still shown** in a pure white bubble with the skeleton's genie motion. Proposal: no face, a plain caption card on `--color-raised`.
5. **Four button styles.** Proposal:
   - primary is always the orange gradient;
   - secondary is always dark with a line;
   - cream marks the selected state only.
6. **The sign-in headline is a big sans over a dimmed collage**, while every other title is the serif. Proposal: the display serif, and less or no dimming.
7. **The landing's solid brass price slabs echo a sibling's yellow chips.** Proposal: dark cards with the price in brass mono.
8. **Micro type.**
   - Dial numerals 9 px and captions 10 px. Proposal: both 11 px.
   - `--muted-surface` is 3.0:1 when used as text. Proposal: keep it for strokes only.
   - The disabled Develop is about 3.3:1. Proposal: drop its `opacity-70`.

**What improved:**
- the one-line year and name as a signature;
- one icon weight with the drawn easel;
- the calm upload slab;
- the price on Develop;
- the quiet Cancel;
- the flush ruler boxes.

## Features (ranked)

1. **A share card per picture (S, $0).** It shows the year and the stop drawn in code, with a "Try this stop" link that opens the timeline there.
2. **"Through the ages" contact sheet (M, $0.30 for six).** Six stops on one sheet with the years drawn in code, sold as a pack below the single price. It needs a credits test.
3. **A search page per stop (M, $0).** About 257 static pages built from the era data and curated examples.
4. **A likeness check in the browser and one free retake (M, up to $0.05 a miss).**
5. **"Born in…": the age follows the playhead (S).** The same rules for minors apply.
6. **"Made here":** the stop's public pictures beside its examples.
7. **A passport of stamps per era.** Rewards need a test.
8. **Gift a trip:** a Moments pack as a gift link.
9. **A greeting card layout (2:3).**
10. **Then and now, side by side.**

**Drops:**
- Winter takes the stage on 03.01 and TimeGennie has no part in its brief yet ("Every snow day since 1880").
- Valentine's is solo portraits only, because a second face needs consent.
- Lunar New Year needs research first.
- Hanukkah: say in its brief that TimeGennie sits it out.

## Fixed the same day (checked headless and by the tests)

- **Bug 1.** Real and Imagined are two checkboxes (`role="checkbox"`). The last one on stays on and says so ("One row always stays on").
- **Bug 2.** Develop always shows the price, never "free".
- **Bug 3.** The AbortController exists before the first await. A call clears only its own. The dev route stops before sending, and stops waiting once the page lets go (status 499).
- **Bug 4.** Cancel shows whenever a picture is developing, whatever the user changed meanwhile.
- **Bugs 5 and 6, the tour:**
  - Esc ignores keys another layer used, and it ignores open menus and dialogs;
  - the card is a non-modal dialog, with its text announced once;
  - the card re-renders only when it moves;
  - `tourNext` has no side effects inside the updater;
  - the looks step is skipped where a stop has one look;
  - step 1 sits beside the slot (inside its top edge on phones);
  - step 2 sits at the ruler's left end, off the photo, its shape pill and the presets.
- **Bug 7.** The shape picker:
  - focus goes to the chosen shape on open and back to the pill on close;
  - the arrows move the choice;
  - Esc is captured and marked as used;
  - `aria-haspopup="dialog"`.
- **Bug 8.** No shape asks for more than the slot's quoted size: 4:5 is now 896 x 1120 and 2:3 is 832 x 1248.
- **Bug 9.** The leftovers are gone:
  - `.env.example` is 25, with its comment;
  - `hintsSeen` is out of `/api/me`;
  - the connector page says "Develop pictures";
  - My album has no filter row and says "Tap one to save it or share it".
- **Bug 10.** The pool test holds when the env raises the pool.
- **Bugs 11 and 12.** A failed price fetch is no longer kept, and the overlay scrollbar ends a cancelled drag.
- **Still open:**
  - bug 13 (deep link vs saved filter);
  - the round 1 items (examples in production, blob URLs, the production CSP);
  - the skeleton ones;
  - everything under UX, Layout and Look (Marcin's) and Features.
