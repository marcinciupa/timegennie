# Era examples: what each round taught

Every round of examples is an experiment (scripts/era-examples.json says what each stop tests). The results, prompts,
seeds and costs are in `examples/eras/round-<n>/log.json`, the verdicts in `verdicts.json`, the contact sheet in
`sheet.html`. What we learn goes back into `apps/app/src/lib/eras/` (the prompt builder and the eras) and is listed here.
The goal: hit the vibe of each time and vision exactly, with the person still clearly themselves.

## Round 1 (29.11.2026): 25 stops, Nano Banana 2.1, $1.30

**15 hits, 8 close, 2 misses. Identity held in 23 of 25** (the misses for identity: the Egyptian profile, and the
silhouette, where a frontal photo cannot show a profile). Each edit about 22 s and $0.05.

### What works (keep doing it)
- **The era's own description of medium, light and dress carries the vibe.** Mirror plate, encaustic, woodblock, iron
  plate, studio glamour, the 1980s flash, the laser school portrait, the 1900 card, rain noir, street chrome: all
  landed from the description alone.
- **Aging inside a medium works** (30 to 70 in Dutch oil): name the physical cues (prompt.ts ageCues), keep the list of
  features to preserve.
- **Code-only parts stay out of the model:** it drew no date stamp and no instant frame when they were not asked for.
- **The IP bypass keeps the vibe:** 2019 rain noir, 2077 street chrome and the 1989 vision of 2015 read at once,
  without a single prop, logo or character of the works.
- **Deep time survives as a medium:** the face as sandstone or as a constellation stays recognizable.

### What failed, and the fix (already in the code)
1. **The identity guard fought the eras** when it also kept "expression and pose" (found before rendering). It keeps
   only the face now (types.ts IDENTITY_GUARD).
2. **Plural people invite strangers** ("friends cheek to cheek" added two). The builder now says the person is alone,
   and era descriptions never describe groups.
3. **A party scene pulls the camera back** to the waist with a new pose. The builder keeps the original framing (head
   and shoulders) unless the medium needs a full figure.
4. **Print on clothes and posters slips through "no text".** NO_TEXT now names clothes, signs and walls.
5. **Strong period conventions beat "keep the skin tone"** (Egypt). Say what to keep, concretely: the person's own
   nose, lips, brow and jaw, the exact tone of the photo.
6. **Associations add what we never asked for:** a church window got a halo; "sphinx-like" became the real Giza Sphinx;
   "a rocket" became a real, recognizable one. Describe the wanted thing positively and precisely (plain cobalt glass
   behind the head; a white winged sphinx of no known culture; an improvised rocket of patched metal). Never name the
   unwanted thing in a prompt.
7. **A word about a medium can turn into the medium:** "comic vision" made a comic drawing. Say "a film still,
   photographed, not drawn".
8. **Beauty words pull the face to a template** (heavy 1990s makeup). "Period makeup over the person's own features".
9. **Subtle body changes vanish** (the photosynthetic sheen). Name a body change first, strongly, with a comparison
   ("like light on a leaf").
10. **The model cannot invent a true profile** from a frontal photo: profile stops (PROFILE_ONLY) need a side photo or a
    cached "turn to profile" step first.
11. **Fine optical structure is code's job:** the starch-grain color dots were weak; draw them in code over the edit.

### Next round
Render the 10 fixed stops again (the misses and the close ones) and compare; then try the age dial at 8 (locked
child template), 50 and 90, the never-came lane's hardest IP cases, and a second model in the `edit` slot for price
and likeness.

## Round 2 (30.11.2026): 50 stops (20 retries, 30 new), Nano Banana 2.1, $2.50

**38 hits, 12 close, 0 misses** (round 1: 15 / 8 / 2). Of the 20 retries, 14 went to a hit. Before this round every
prompt was compared with real references (museum pieces on Wikimedia Commons; press photos and stills for research only).

### What the fixes proved
- **Describe light and color physically and the vibe follows:** an acid-yellow key against a cyan rim (2077), backlight
  in haze (2019 noir), "the skin is the only warm color" (the photosynthetic sheen finally shows), amber floodlight
  against slate shadow (the last light).
- **Medium-specific wear and expression** (types.ts `wear`, `expression`): the Fayum panel splits along the grain and
  gazes gravely; the mirror plate blooms at the edge instead of looking like a tintype.
- **Positive replacements beat associations:** a donor panel with cobalt glass behind the head had no halo; canvas bat
  wings and biplanes replaced the angels; an improvised rocket replaced the real one.
- **"The person is alone"** removed the strangers; the framing rule kept head and shoulders.
- **Age works across media and decades:** 50 on a cabinet card, 70 in Dutch oil, 90 on the dying-sun shore, and 10 in
  the locked school template (recognizable, clothed, safe).
- **The model can do in one edit what we planned as four:** the booth strip came with four expressions in one picture.

### New lessons
1. **Clothing carries iconography too:** a blue mantle and a veil on a woman read as a devotional figure without any
   halo. Describe an ordinary person's clothes for devotional media.
2. **A "decorated initial" becomes a letter.** Ask for a shape (a medallion), never a letter form.
3. **Strong period light needs a strong physical description** ("the face blown almost white"); "harsh flash" alone
   was ignored on a black-and-white press photo.
4. **A camera position must be stated as a camera position** ("the camera looks down from the ceiling corner"); "fish-eye
   angle" was ignored.
5. **Styling defaults must fit the person:** the mall boa lands on a man too. Next: defaults per sample or per user.
6. **Fixing one thing can remove the vibe:** the head-and-shoulders rule emptied the Y2K party. Keep the scene's mood as
   background light and blurred shapes with no faces.
7. **Low quality on purpose is code's job** (VGA phone, early digicam): the model makes clean pictures.
8. **Profile media stay close** until a profile step exists (Egypt, silhouette, and partly the red-figure vase).
9. **deAPI rate limits a burst:** 5 at a time hit 429 "Too Many Attempts" after 14 jobs. The script now retries with
   growing waits and runs 2 at a time by default.

### Next round
Retry the 12 close ones with the same person as before (the comparison was muddied by a new random person), test the
profile step for the eight profile stops, and try the plausible future (AR glasses, volumetric, memory scan).

## Round 3 (30.11.2026, 16 stops and 2 profile edits, about $0.89)
13 hits, 3 close, 0 misses. Verdicts: `examples/eras/round-3/verdicts.json`.

- **The profile step works.** One edit turns the sample person to a strict side profile (`examples/subjects/<who>-profile.jpg`),
  then the era goes on top of that. Egyptian wall, silhouette, red-figure and court miniature now carry the person's
  real nose, lips and chin. Every profile-only stop uses `source: 'profile'` from now on; in the app, a profile stop
  will need the same first step (or a profile upload).
- **A tradition draws its own anatomy.** The palace relief carved a long beard on a clean-shaven man. The prompt now says
  the person's own jawline and chin are carved exactly as in the photo. It doesn't name what it must not add.
- **"A figure with spread wings" is always an angel.** The garden of the gentle tried three times. Now the prompt asks for
  a colossal worn stone head half sunk in the hedges: no wings, no Giza.
- **Party without strangers:** the room's lights, clutter and a fridge give the party back with nobody else in it.
- **A styling that fits the person** (denim and pearls on the man) beats one default for everybody.

## Curation (Marcin, 30.11.2026)
The panel shows only real hits, and only ones made with the best (today's) prompt. Several good examples of one era
may stay; a clearly weaker one leaves `apps/app/public/examples/eras`. After a prompt changes, `scripts/stale-examples.mts`
lists the examples made with the old one, and a refresh round renders them again on the same person (round 5). Every original stays in
`examples/eras/round-<n>/` with its verdict. An era whose examples are all close shows none until a retry hits
(garden of the gentle). New rounds go into the panel only after their verdicts, and only their hits.

## Round 4 (30.11.2026, 50 new stops, about $2.48)
40 hits, 9 close, 1 miss. Verdicts: `examples/eras/round-4/verdicts.json`.

- **A prompt that describes a famous composition gets that painting.** The sfumato stop asked for half-length, folded
  hands and a misty landscape: the model painted the famous picture with his face. Describe the technique and the light,
  never the masterpiece's layout. Now: head and shoulders on a dark ground.
- **Aging works.** At 45, 60 and 80 the person stays recognizable (film-sim, northern-oil, platinum-print).
- **A small sign must be "clearly visible".** A faint seam or a port at the nape disappears (harbor-cyborg,
  overgrown-android). A forearm is cut off by the head-and-shoulders rule unless the prompt raises it into the frame.
- **Profile vessels need the profile step too.** The black-figure vase reads as a vase, but the profile is a stranger.
  It joins the profile-source stops.
- **The model leaves the code's work undone, as it should:** low resolution (first-digicam) and face stickers (face-lens)
  come back clean. They stay out of the panel until the code filters exist.
- **A named garment brings the film along.** "A worn leather jacket" over a red-lit 2019 city gave the film's look and a
  bandaged hand. Now an olive nylon jacket, hands out of the picture.
- **Weak angle words do nothing.** "From far above" came back nearly level; now the forehead is large and the chin small.

## Round 6 (30.11.2026, 8 retries of round 4, about $0.40)
6 hits, 2 close. Verdicts: `examples/eras/round-6/verdicts.json`.

- **The fixes held:**
  - sfumato without the famous layout;
  - black-figure from the profile step;
  - the raised steel forearm;
  - the olive jacket in the 2019 megacity;
  - the cross-processed toy camera.
- **Steep camera angles stay hard.** Twice now the model raised the arm but kept the lens level. The angle is probably
  better done as a cue in the app (hold the phone high) than in the prompt.
- **The overgrown android** still gives a man in a jacket with a faint seam. It needs a stronger, era-only outfit and
  seam wording. Held out of the panel.

## Round 7 (30.11.2026, 2 retries, about $0.10)
- **Garden of the gentle: a hit on the fourth try.** "Eroded for ages until it is almost featureless" plus "the person
  centered in the foreground" gave a fallen worn head in the ruins, with no angel and no Giza.
- **The model won't draw a color plate's dot grain**, even when asked for it plainly. Like low resolution and stickers, it is
  a code texture over the result. Color-dots stays out of the panel until that filter exists.

## Round 8 (30.11.2026, 46 visions and 1 refresh, about $2.33)
41 hits, 5 close. Verdicts: `examples/eras/round-8/verdicts.json`. Every vision now has at least one example except
those five.

- **The source hints work as a yardstick.** Most first renders read as their source at a glance once the prompt
  carries its setting and craft. Examples: the upside-down pyramid over river steps, the scalp net on millennium eve,
  the pyramid of lit windows, the sleepers on the green stairs.
- **A tiny signature prop is still a mark.** The glowing dot at the android's temple is the game's own sign, so it is out.
- **The model adds a film's hero gear on its own.** An exoskeleton appeared on the orbital elite without being asked,
  wrong for the class and right for the film's hero. Describe what the body wears instead (loose linen, bare forearms).
- **A sacred cosmology became an idol.** "Gold-leaf relief", "lotus" and "sacred geometry" together made a deity
  statue. Now the person as themselves, the lotus far behind. Bring it to Marcin before it ships.
- **An abstract ending needs one concrete image.** "A faint memory in the dark" is just a dark portrait. Now: a thought
  inside a lonely thinking machine, with threads of light.

## Round 9 (30.11.2026, 4 retries, about $0.20)
- Three hits: the android without the temple light, the cosmology as the person themselves, and the lonely thinking
  machine. The cosmology stop waits for Marcin's eye.
- **The orbital elite still gets the hero's exoskeleton** with a full figure on a lawn. Now head and shoulders on a
  garden terrace. When a model insists on a prop, take away the framing that shows where it sits.

## Marcin's own try and rounds 10 and 11 (30.11.2026)
Marcin's try was street chrome with the badlands preset, aged to 55. Compared with the source's look (acid yellow
and cyan neon, chrome cyberware, the desert outside the city):
- **Another place was added, not swapped.** "A wet alley behind" plus "a desert highway" gave a wet desert with neon
  signs. Every non-first place option now says "the background is ... instead of the one described above" (stop() in
  future.ts). Round 11 checked it: a dry desert dusk.
- **Chrome along the jaw changes the face shape**, and a dyed undercut replaces the person's own hair. Both cost
  likeness. Now: small inlays at the temple and neck, the jawline left as it is, and a neon streak in the person's own
  hair.
- **The high-collared bomber was the hero's jacket.** Now it is a cropped techwear jacket.
- **The orbital elite** (round 10) still gets a harness on the shoulders. Held out of the panel.

## Round 13 (30.11.2026, 18 recent-past stops, about $0.89)
13 hits, 5 close. Verdicts: `examples/eras/round-13/verdicts.json`.
- **The model is good at the recent past** when the look lives in light, color and setting: a flashcube party, a
  pocket camera by the tree, camcorder tracking lines, a mirror selfie with the flash flaring, HDR, portrait mode.
- **The look that lives in the frame or the software stays with the code:** the flatbed scan, home clip-art edits,
  the laptop booth warps, vertical video, the dual camera's inset. These came back as plain photos, like low
  resolution and face stickers before them. They wait for the code filters.

## Rounds 15 and 16 (30.11.2026, the 24 added futures, about $1.24)
23 hits on the first try. The one close came back with a lettered store sign: a "gigantic warehouse store" invites
its lettering, and a near-brand with it. "Every storefront bare and blank" fixed it in round 16, the first example on
the second pair of sample people (man2, about 50, with a beard: he kept the beard and the face).
- **Vibe-only drafting works when the stop is built from the research up.** The setting, the light, the grade and a
  generic garment carried each source (the ring arching into the sky, the gel-lit purple frontier, the neon grid,
  the dome mall), with none of the works' own pieces.

## The source audit (30.11.2026, 201 examples, four reviewers)
Each panel example was compared with its real medium or its work (references studied, nothing kept) and with the
sample person's photo. 156 ok, 45 off, and every off one got a new prompt (round 18).
- **Readable letters are the commonest miss** (9): neon, shop signs, posters and pages still spell bits of words even
  when told "blurred blocks of color". The fixes describe the signs as unlit, shapes of plain colored light, or out of
  frame.
- **Strangers in the frame (5):** a prompt that mentions people anywhere (sleepers on stairs, a street party, figures in
  the distance) gets them. Describe empty places.
- **Drift to a famous picture (6):** a Northern self-portrait with a red turban, the 1500 frontal self-portrait, a
  Florentine pearl-capped profile, the Byzantine empress panel, the hero detective's coat, the desert survival suit.
  A detail that belongs to the masterpiece (the turban, the pearl net, the coat) is enough to pull it all in.
- **The wrong medium (5):** a comic instead of a film still, a modern vector illustration instead of TV cel anime, a
  modern comic face in stained glass. The medium needs its period craft words (lead lines and trace paint on flat
  glass, 35mm film grain, late-80s cels).
- **The wrong decade (2):** "of the chosen decade" or "holidays" left the model to guess: 1940s hair on a 1925 card, and
  Christmas trees in evergreen examples. Name the decade and the season.
- **Period conventions:** an Assyrian relief needs the frontal eye in the profile and stacked curls; an Egyptian sunk
  relief needs the wig and the stylized eye. Natural anatomy reads as modern carving.

## Round 21 (30.11.2026, 39 after the top-up, about $1.93)
32 hits, 7 close. The simulation (her own hair, no star's face), the monster hunter's misty marches and the epic
green hills all hit.
- **Some masterpieces keep coming back.** Three tries each, and the model still draws them:
  - the Flemish window portrait gets the red turban;
  - the early Renaissance profile gets the pearl net and the river landscape;
  - the armored crusader in a cathedral gets paper strips on wax seals.

  The genre word itself (Flemish portrait, early Renaissance profile, armor plus cathedral) is enough to pull the
  famous picture back. Next: describe the craft without the genre (an oil on oak with transparent glazes, a tempera
  bust on a plain ground) or change the setting.
- **Signs still slip in** (a broken neon, one shop sign in a manga street): keep storefronts and signs out of frame.
- **Veils came back on the Indian stops** (the mirror palace, the drought village, the haveli) as a draped end of the
  sari or dupatta. That is ordinary dress, not a religious mark, but Marcin wanted to decide the veil: they are in the
  panel and flagged.

## Round 22 (30.11.2026, 60 preset-tile examples, about $2.97)
52 hits went into their preset tiles. 8 were held back:
- **Drift to a famous face:** the two picture-card renders of the older bearded man (an illustrated, kindly, white-haired
  portrait) drifted toward a well-known actor. Watch this sample in illustrated styles.
- **Strangers:** a queue and a street.
- **A hero's coat:** the 2049 haze, twice.
- **A hero's chest gadgets** came back.
- **A plain photo where code is needed:** the dual-camera inset.

## Rounds 24 and 25 (30.11.2026)
- **Code looks for the examples** (scripts/code-looks.mjs) work for frames and media: a blocky first digicam, a skewed
  scan, a clip-art frame, a webcam bulge, color-plate dots, a panorama strip, a dual-camera inset, a keystone. They look
  wrong for anything that sits on the face: pasted ears missed the head, and a blur pass washed the skin grey.
- **The model draws a face lens when asked plainly** (round 4 only said the look was code's job): ears on the head, a
  puppy nose, blush. And it does a believable beauty retouch by itself. Both now come from the model.

## Round 39 (30.11.2026): mind-of-stars

- Samuel made of stars: a hit (the beard and the grey hair turn into galaxies, still clearly him). In the panel.
- Ivy as a "solid hologram": a miss. The model kept the galaxy portrait and only softened it, and her red hair went
  brown. The hologram setting needs its own prompt, not a phrase added to the star one. Not in the panel.

## Round 40 (30.11.2026): street-chrome as six corners of the city

The stop was rebuilt after Marcin's notes ("too much yellow, pink and cyan; it is loud and varied; places belong to
gangs", docs/research-2026-11-30-street-chrome.md). Each place is now a whole scene (`scenes: true` in future.ts): the
era's prompt carries only what they share (visible chrome, a loud megacity, no logos), the place brings its light,
colors and clothes. The old "the background is X instead" gave alleys with a ceiling.

- All six are hits, and the six palettes differ at a glance: noon gold and turquoise, lantern red and violet, a pink
  sunset, rust and sparks, golden dust, and the yellow and cyan alley.
- The chrome reads now that it is named as plates, rings, lenses and cables, not "small inlays".
- Watch: the market and the barrio drew crowds behind (blurred enough here) and sign-like letters in the market; the
  alley put Leo in a bright yellow puffer, close to the work's brand yellow. Keep an eye on these when the look is used.
- The old tower and desert examples (round 22) left the panel: their presets are gone or changed.
- Round 41: Factory chrome again (Marcin: "Maelstrom rebuilds the body and face far more, and the light of its optics
  is usually red"). Naming each machine part (a faceplate over the jaw with pistons, plating on one cheek, a cluster of
  red lenses that throws red light on the skin, a segmented steel neck) and saying what stays the person's own (the
  other eye, the brow, the nose, the face shape) gave a heavy rebuild that is still Leo. It replaces round 40's.
- Round 42: the walled district replaces the neon alley (Marcin, 30.11.2026), and with it the last yellow-and-cyan
  look leaves the stop. Mira at a dusk checkpoint: the wall, the container slums, the floodlit tower and the glowing
  pyramid read well, and the kit has no insignia. Weak: her face is lit flat and evenly, not by the floodlights, so it
  looks pasted in; next time name the light on the face ("hard white floodlight from above and one side").

## Rounds 50 to 52 (02.12.2026): street-chrome researched again, precise face chrome

Marcin's rules: standard framing, face chrome only over the lower face or one side, at least one human eye
(docs/research-2026-12-02-street-chrome.md). Round 50 kept every rule, but some chrome was weak. Round 51 made each
scene precise, and the weak ones read now:
- **Give the chrome a size and two edges:** "one solid panel about the size of a palm, from the cheekbone down to the
  jawline and back to the ear", "about a quarter of the face". "A line of small plates" drew a thin wire.
- **Say what stays bare:** "the left side bare, both eyes the person's own" stops the chrome from spreading.
- **Masks over the lower face need a top edge:** "from just under the nose down to the chin and back to the ears".
- **A lens "beside the eye" lands on the eye** (rounds 50 and 51). Mount it somewhere else entirely ("on the plate just
  above the right ear") and say "nothing in front of either eye" (round 52).
- "No cap or helmet, the forehead bare" took off the cap the soldier's kit had added.
- **Marcin's six (round 51):** Lowrider boulevard, Walled district, Factory chrome, Desert nomads, Ruined resort and
  Desert raiders are the stop's presets now; the other six corners stay as places only.
- **Round 53: daylight lost the genre** (Marcin: "on some the cyberpunk is too weak in the background"). A sunny barrio,
  a desert road, a resort pool and a raiders' road read as today's California. Naming the future city behind them
  fixed all four: colossal megabuildings or a megacity skyline already lit with neon, giant holographic billboards of
  abstract color shapes even by day, a flying car in the sky, a flickering holographic roadside sign, a crashed flying
  car. Round 53's four replaced round 51's in the panel.
- **Rounds 54 and 55: the corporate plaza and a corporate guard** (Marcin: "try the corporate plaza and a corporate
  agent"). "Brutalist skyscrapers of dark glass" drew today's office towers; "futuristic megatowers of no present-day
  design, stepped, angular and windowless at the base like fortresses" drew the future. "One sleek panel" came out a
  thin strip again; "three or four solid plates, each as wide as a thumb, fitted edge to edge" read. A plate "from
  under the nose to the chin" sat on the chin; "covers the mouth and lips completely" covered them.
- **Rounds 56 and 57: Heywood is a canyon of red walls** (Marcin: "rather red walls, and the streets usually narrower,
  closed in by higher and high buildings"; his screenshots looked at again, larger). "Rust-red brick" with "stairways up
  the walls" drew an old brick alley with fire escapes; "slab-sided concrete megablocks painted rust red and
  terracotta, upper floors stacked out over the street, steel walkways and a pipe bridge crossing high above, the
  underside of a megabuilding deck overhanging half the street" drew the district. Round 57's Leo replaced round 53's.
