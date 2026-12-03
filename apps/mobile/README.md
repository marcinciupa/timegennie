# TimeGennie mobile (Expo)

The phone app of TimeGennie, made on 01.12.2026 from the panel's phone view (`apps/app`, `/timeline` at 390 × 844) and
the family's mobile apps (Genniefer's SDK 57 setup and dev build, NitroGennie's API client), in TimeGennie's own look
(`theme/`, synced from `design-system/tokens`; `theme/app.ts` picks the darkroom palette).

| Tab | What |
|---|---|
| Exhibition | the era examples on our sample people, in the timeline's order; a picture opens the Timeline at its stop |
| Blog | the landing's stop pages (`apps/web/src/stopPages.ts`, read directly; `metro.config.js` watches it) |
| **Timeline** (the way in, the raised diamond) | the photo slot, the two age dials, the era's presets, Develop, the ruler; tones follow the playhead |
| My album | pictures developed on this phone (they stay on the device) |
| Profile | dev sign-in and Moments; legal links, the operator, "Powered by deAPI" |

Data: `GET /api/mobile/timeline` in the panel (`apps/app/src/lib/timelineData.ts`): the stops, presets, context,
examples, bands, sample people and the campaign on stage. Never the prompts. Develop calls `api/dev/develop` (a dev
server only, like the web: a real edit on deAPI, real money; `DEAPI_API_KEY` stays empty until Marcin adds it).

## Run it on the emulator (this Mac)

```bash
../../scripts/dev-local.sh          # the panel on 3218, the landing on 3208
./tools/dev.sh                      # emulator, debug build if needed, Metro on 3703, opens the app
```

The preview runs in **Expo Go** (family rule, ../../CLAUDE.md, Marcin 01.12.2026): no build of our own. `--clear`
after a change in `.env.local`. The emulator is the family's `Genniefer_Pixel` AVD; `AVD=<name> ./tools/dev.sh` picks
another. Saving to Photos falls back to the share sheet in Expo Go (its Android build has no media-library module).

## A local APK

To hand an APK out (never the everyday preview, which is Expo Go: family rule), one script, Genniefer's convention:

```bash
./tools/build-apk.sh --api http://localhost:3218          # emulator: the panel through adb reverse
./tools/build-apk.sh --api http://192.168.x.y:3218        # a phone on the same Wi-Fi
./tools/build-apk.sh --bump                                # next patch version (and versionCode)
```

It checks the types, runs `expo prebuild` when needed, pins Gradle 9.3.1, writes a fresh `BUILD_ID` into
`lib/build.ts` (restored after; Profile shows it), builds `assembleRelease` with a reset Metro cache, checks the
`BUILD_ID` (and `--verify` strings) are really in the bundle, and `tools/deliver-apk.sh` copies it to the share
(`/Volumes/@work/TIMEGENNIE/apk`, else `~/Downloads`) as `timegennie-mobile-<version>[-tN].apk`, keeping 3. An http API
turns cleartext on in the manifest. Signed with the debug keystore: fine for testing, not for a store.

## Compared with the web (01.12.2026)

Three agents compared the mobile app with the panel at phone width (the Timeline, the frame and the other tabs, the
details in px). Carried over: the photo's paper mount and its way out (X, a tap to change), the web's empty slot, the
era looks as filters (Android; iOS keeps the palette tint), the developing and error overlays, the age dials, the
cluster rule and the ruler's marks (Now's dot, the double-arrow playhead, a star over campaign stops, "New" over
off-stage mods, a double tap to Now, the nudge, the screen reader), the readout between About and Examples, the
examples sheet and its large view, the era card's full context, the source chip's glyph, raised exponents, the
future's title face (Saira Condensed, as the web), per-campaign icons, the web's Develop tile and preset ring, the
header with the campaign's bell on every tab, the Moments chip, the tab bar's measures and pill, the mascot's line,
My album by day, the consent line and the six legal links, "Powered by deAPI" with its logo, a confirmation before a
picture is removed.

## Since 01.12.2026, evening

- The first-run tour (components/timeline/TimelineTour.tsx, the web's five steps, moved on by doing them, "Skip tour"
  for good, "Take the tour" in the era card brings it back).
- The format picker (components/timeline/FormatPicker.tsx; the shapes from apps/app/src/lib/eras/formats.ts), sent
  to Develop and remembered on the phone; other shapes show the photo whole with the model's bands hatched.
- The timeline zooms: it opens at 8 screens (the ends much closer to Now than before), a pinch spreads it to 120 or
  draws it in to 3, around the stop under the playhead. On the emulator: hold Cmd and drag for two fingers.
- The side dials' texts hang outward: the left one's to the left, the right one's to the right.
- About and Examples slide in from the sides (components/timeline/SideDrawer.tsx, as the web's phone drawers) over
  the readout and the photo only, never over the presets, Develop or the timeline; a swipe over the photo opens them
  (right: About, left: Examples), a tap beside, the back button or a swipe back closes them.

## Campaigns as effects (01.12.2026)

A campaign is an effect on top of any preset now (the panel's lib/eras/campaigns.ts): the first tile in the presets'
row switches it on or off, in the stage campaign's colors with its icon (off-stage ones: a sparkle and "New"); on, it
is ringed with a tick and its name leads Develop's line ("Christmas + Tower city"). It stays on while the timeline
moves, on every stop that offers it (`effects` in api/mobile/timeline), and is sent to Develop as `fx`. The campaign
chip and the ruler's stars are gone.

## The dot speaks (03.12.2026)

No mascot (Marcin, 03.12.2026): `components/TimeDot.tsx` is the web's TimeDot in React Native. One dot, its spots:
the logo (home, rank 0; its place closes up while the dot stands elsewhere, so the name reads as one word), Now on the ruler's axis (1), a line it says (`DotSays`, 2), the tour's card (3); a tab in
the back does not count. A line keeps the dot 4 to 9 s, then the dot goes home and the line's dark ground closes, the
words stay quieter (a tap brings the dot back). Its moods are reanimated loops (breathe, pop, the loading sweep with a
sonar ring, two blinks when done, "hmm", the pale shake on an error, the nudge). Carried with it: the empty slot's line
(wait), Develop told by the dot ("Going back to 1890…", "There you are, in 1890." for about three seconds), errors in
its voice (never red), the tour as the dot's trail with the ruler's step in the past's and the future's faces, the
dot's lines on the Exhibition and My album, Now's tiles as ages (As shot, 20, 40, 60, 80, following the dial), and the
new icon. Not carried: "I'd guess about 35" (no age estimate on the phone yet).

## In step with the web (03.12.2026, later)

Compared side by side with the panel at 390 × 844 and carried over (the year stays above the stop's name, on the web's
phone too: Marcin, 03.12.2026, one line has no room): the presets as the web's accordion (the chosen tile open with its name, an effect switched on open with "+ name"); Now's
age tiles show their example on a sample person at that age (the web's panelEra), else the age; Develop says "pick a
time or age", "half a minute" while it develops ("Developing") and the price from `/api/public/pricing`
(`lib/pricing.ts`), the effect's name no longer on it; the left dial's note "est. 30" for a sample person; the photo
slot's ground is the web's (the line tone); the sample people stand at the slot's bottom; Develop has no outline; a
picked preset lights the Examples button in the accent, which fades, and the first pick on a phone has the dot say
under the button "Check examples" (Marcin: two words, it may lie over other things) (once, `tg-ex-tip`, web and app); the preset row starts from the first tile on
each stop.

## The app icon (03.12.2026)

`assets/icon.png`, `adaptive-icon.png` and `splash-icon.png` are rendered from Marcin's T•G icon
(`brand/icon-tg.html`) by `node brand/render-icons.mjs`; never hand-edit them. The icon is a full square without
transparency (iOS and the launchers cut the corners); Android's adaptive foreground is transparent with the icon's
square in its middle two thirds, the part a launcher's mask shows (before, the whole icon sat there and a round mask
showed only the dot). A new icon reaches an APK only with `./tools/build-apk.sh --prebuild`.

## Open

- For Marcin: the Moments glyph (the web's star is used now, the first version had an hourglass); whether the Exhibition shows the public feed first (now the curated examples);
  `titleFuture` in the mobile type tokens (theme/app.ts holds it until then).
- The age estimate (face-api is browser only: a server check or ML Kit).
- The real pipeline (jobs, credits, the server library) for Develop and the price on it, the magic-link sign-in,
  profile settings (nickname, sharing), Get and Collect Moments (store purchases, ads).
- Grain over the era looks; the iOS look (an svg color matrix).
- The five review agents for the mobile app.
