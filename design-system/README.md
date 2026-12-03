# TimeGennie design system

The app's own look, a **first, simple proposal** for Marcin to tune (he owns every value). Family rule: every app has
its own design system, clearly different from the siblings'. The machinery (`scripts/export-css.ts`, `sync.ts`, the
token file shapes and CSS variable names) comes from the skeleton; the values are this app's.

- **Where it lives:** `tokens/*.ts`. `npm run build` writes `theme.css`; `npm run sync` copies it into the apps once
  they exist.
- **Status:** proposal, 29.11.2026, reworked with Marcin on 30.11.2026: dark only, tones that follow the time.

## The idea: a darkroom whose light follows the time

The eras bring all the color (ochre caves, gold icons, sepia, faded 70s prints, neon futures). The interface steps back
and stays a quiet darkroom around the photo, so whatever time the user lands in, the picture is the loudest thing on
screen. There is **one theme, dark** (no light mode, no switch). On the timeline the page's tones follow the playhead
(`apps/app/src/lib/timeTone.ts`), and leave every other page in the plain darkroom:

| | The past | Around now | The future |
|---|---|---|---|
| Background | warm brown-black `#14120F` | neutral graphite `#121212` | navy `#0D1117` |
| Ink | cream `#EFE9DC` | `#EDEDED` | cool white `#E5EDF5` |
| Accent | golden amber `#E8892E` | vermilion `#FF5F45` | red-orange `#FF6A3D` |
| Corners | every radius step +8 px | as in the tokens | every step -8 px (never under 2) |

- **The accent** stays orange and shifts warm to cool with the time. It marks the playhead, the main action
  (Develop, or Gallery or Camera while the slot is empty), the age to show, and the active tab (flat, no glow).
- **Fiction has its own quiet colors,** one per kind (films gold, series sage, anime and manga rose, games steel blue,
  books lavender, comics olive, fairs and print sand, myth and belief ivory). They mark the ticks under the axis and
  the source chip, and never recolor the chrome.
- **Lines stay faint** on purpose (Marcin, 30.11.2026).
- **No page pattern** on the dark page: the ruler ticks read like part of the timeline.
- **Era colors** live only on the timeline's bands and the stop's palette (`tokens/eras.ts`).

## Type: a museum label

| Role | Font | Where |
|---|---|---|
| Titles | **Instrument Serif** (400, italic) | headlines, the era's name under the year |
| Text | **Hanken Grotesk** (400 to 700) | everything else |
| Readouts | **JetBrains Mono** (500, 700) | the year above the playhead, tick labels, the age, prices |

All three are on Google Fonts and `@expo-google-fonts`. The year readout (`typography.year`) is the signature: a big
mono number that rolls like an odometer while the timeline moves.

## Shapes

- **Cards and the photo's mount:** `radius.lg`, moving with the time; every inner corner is the outer one less the
  gap (concentric), written as `calc(var(--radius-lg) - gap)` so it moves too.
- **Buttons:** pills; the main action a gradient of the accent. Develop is a low tile beside the presets with a magic
  wand, quiet grey while it waits, lit and shimmering when it is ready.
- **Preset tiles:** low and wide, a square of the preset's own example (or the stop's palette) and its name.
- **The timeline:** a symmetric ruler: era bands on the axis, real ticks above it and imagined ones below, both 2 px,
  labeled Real and Imagined at the left, Now at the right. The playhead is a double arrow: two pentagons pointing at
  the axis, joined by a hairline. At Now, until touched, the ruler sways gently ("drag me").
- **Age dials:** a rail with a scale every ten years, the value in a pentagon arrow pointing at the rail; empty until
  the user sets it; the estimate a short dark notch.
- **Icons:** Phosphor **Light**, everywhere.

## Motion

- The timeline scrolls with inertia and **snaps to the nearest era** (on phones a light haptic tick at each era).
- The year readout rolls digit by digit; the era's name cross-fades.
- The photo's mount **develops** the result: it fades up from paper white like a print in the tray (night: under the
  safelight). No sparkles, no genie smoke.

## How we differ from the siblings

| | Genniefer | NitroGennie | GennieCut | TimeGennie |
|---|---|---|---|---|
| Theme | dark, hot pink | dark midnight blue | dark warm charcoal | dark only, its **tone follows the time** (warm, neutral, cold) |
| Page | quilted diamonds | garage photo | diagonal pinstripes | plain, a faint glow in the time's accent |
| Accent | neon yellow, fixed | violet-blue-cyan gradient | the chosen barber's color | one orange that **shifts amber to red-orange** with the time |
| Titles | Cookie script | slanted caps | Bebas Neue caps | **Instrument Serif**, sentence case, italic for stops |
| Text | Nunito | its own sans | Manrope | Hanken Grotesk + **JetBrains Mono** for years and ages |
| Icons | Phosphor duotone, bold | its own drawn set | Phosphor fill | **Phosphor Light** |
| Corners | soft, 12 to 16 px | rounded rects, slanted | crisp, 2 to 12 px | **move with the time**: round in the past, tight in the future |
| Markers | | | | **pentagon arrows** (the playhead, the age dials) |
| Motion | sparkles, mirror bulbs | Sebastian hovers | smoke tail, jolt | timeline snap, the ruler's sway, the shimmer on the next step |
| Mascot | white round bubble | bubble by Sebastian | cream card, accent edge | **none: the dot speaks** (Marcin, 03.12.2026), one dot that moves between the logo, Now on the axis and the line it says; its color and face follow the line's time |

## Open for Marcin

1. No mascot (Marcin, 03.12.2026): the dot is the voice (`components/TimeDot.tsx`); its tense colors are the
   accent anchors of `lib/timeTone.ts`, a proposal like them.
2. The tone anchors and the kind colors are proposals in code (`lib/timeTone.ts`, `TimeMachine.tsx` KIND_GROUPS); the
   token files still hold the starter's light palette, unused since the app is dark only.

## Files

| Path | What is in it |
|---|---|
| `tokens/colors.ts` | the two palettes (archive, darkroom) |
| `tokens/eras.ts` | the era bands' colors on the timeline |
| `tokens/typography.ts` | the three fonts and the scale, plus `year`, `eraTitle`, `tick` |
| `tokens/components.ts` | buttons, chips (index tabs), the photo slot, the timeline, preset cards, the age dial |
| `tokens/radius.ts`, `spacing.ts`, `effects.ts`, `gradients.ts` | the rest of the scale |
| `scripts/export-css.ts` | tokens → `theme.css` (light first, the darkroom under `data-theme="dark"`, the ruler pattern) |
| `theme.css` | generated, never edit by hand |
| `preview.html` | a clickable preview: the main screen (timeline built from the real era data, age dial, presets, both themes) and the token sheet; a snapshot, open it in a browser |


## Icons (30.11.2026)
Phosphor at the **light** weight everywhere (the tab bar, the header, Explore, the timeline's Gallery, Camera, Now and
Develop). Genniefer uses the duotone weight of the same set, so the light line keeps TimeGennie apart. Develop shows a
magic wand: an action, not an object.
