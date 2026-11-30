# Time machine research: the analog photography era (about 1826 to 2000)

The web checks for this brief ran 23 searches across museum, encyclopedia and maker sources. Where sources disagree, the range is given. Display names and prompts are brand-free; real brand and product names appear only in **Notes**. Hex values are starting points for LUTs and overlays, not measurements.

**Shared rules for every stop**
- Every prompt is an edit prompt. Each fragment below is meant to sit after a fixed prefix: "Keep the same person, same face, identity, expression, age and proportions. Re-render the photo as if it were taken with ...". Each fragment also ends with "no text, no logos".
- A process older than about 1906 (when panchromatic plates arrived) saw blue light only. The AI pass must render blue eyes very pale, lips and red cheeks dark, and freckles and blemishes stronger. This is the main tell that a LUT cannot fake.
- Wardrobe options for every stop: "keep my clothes", "era clothing (generic)", "era hair". Keeping the user's clothes is the cheap default. Era clothing needs the AI pass.

---

## 1. Stops

### 1.1 `heliograph-plate`: First light plate (1826–1833)
- **Recorder:** camera obscura with a pewter plate coated in bitumen. Exposure about 8 hours to several days. Only one surviving camera image, a view, not a portrait.
- **Look:** almost no midtones. Ghostly pale and dark blobs, sun on both sides of the scene. Readable only at an angle. Monochrome grey on metal, very soft, 6:5 frame.
- **Aging:** pitting, oxidized grey-brown metal (#6E675C), a mottled surface.
- **Overlays:** a museum-style frame and slip mount.
- **Pose:** none existed. For a portrait this is pure fantasy: an "impossible first photograph".
- **Settings:** legibility (ghost / faint / readable); plate angle (flat / tilted glare).
- **Prompt:** "a primitive bitumen-on-pewter plate from the 1820s: almost no tonal range, soft chalky light patches on dark grey metal, double-sided sunlight, heavy blur, pitted oxidized surface, the face barely emerging from the metal, monochrome, no text, no logos."
- **Code vs AI:** code covers threshold, posterize, metal texture and blur. Use AI only for "readable".
- **Icon:** a window with sun rays.
- **Notes:** Niépce, *View from the Window at Le Gras*. Mark as a novelty, not a real portrait medium.
- **Source:** https://smarthistory.org/joseph-nicephore-niepce-view-from-the-window-at-le-gras

### 1.2 `mirror-plate`: Mirror plate portrait (1839–1860)
- **Recorder:** a wooden sliding-box camera with a silver-plated copper plate, sensitized with iodine and bromine and developed with mercury vapor.
  - 1839–41: exposures of 3–15 min, impractical for portraits.
  - After faster lenses and bromine: about 5–60 s, typically 10–30 s in a skylight studio.
  - Petzval portrait lens: sharp center, soft swirly edges, shallow depth of field.
- **Look:** the most detailed image of the century. Mirror-like, so it flips between positive and negative with the viewing angle. Cool silvery neutral, hard on highlights.
  - **Laterally reversed** (part of the parting, buttons, rings on the "wrong" hand).
  - Plate sizes: a sixth plate (2.75×3.25 in, the most common), a quarter plate, a whole plate (6.5×8.5 in). About 4:5 shape.
- **Aging:** a tarnish halo creeping in from the edges, iridescent blue (#3A5A8C), magenta (#8E4A7E) and amber (#B8863B). Wipe marks, fingerprints, spots under the cover glass, a degraded hazy glass.
- **Overlays:** a hinged case, covered in leather or (from 1854) in molded thermoplastic.
  - Inside: a velvet pad in red, purple or green with a pressed pattern.
  - A brass mat (oval, octagonal or "nonpareil") and a brass preserver frame.
- **Filters:** hand gilding and tinting: pink cheeks, gold dabbed on jewelry and buttons.
- **Pose:** seated, still, unsmiling, hands resting. A head brace on a stand behind the sitter. Eyes fixed slightly off-lens, dark sober clothes, center-parted hair.
- **Settings:** case color (red / green / purple velvet); mat shape (oval / octagon / rounded rectangle); tarnish (none / edge halo / heavy); reversed (on / off, default on).
- **Prompt:** "an 1840s mirror-like silver plate portrait: cool silvery monochrome, extremely fine detail, shallow focus with soft swirling edges, blue-sensitive tones (pale eyes, darker lips), still serious expression, image mirrored left to right, faint iridescent tarnish creeping from the edges, no text, no logos."
- **Code vs AI:** code covers the case and mat as a PNG overlay, the flip, the tarnish ring (a radial gradient with a hue noise) and a specular sheen on tilt (a device-orientation gradient). AI handles the tonality, the blue sensitivity and the period clothes.
- **Icon:** an open hinged case.
- **Notes:** daguerreotype; Daguerre, 1839. Preservers were used from about 1847.
- **Sources:** https://www.loc.gov/collections/daguerreotypes/articles-and-essays/glossary-of-terms/ ; https://hnoc.org/virtual-exhibitions/from_daguerreotype_to_digital/daguerreotype-process

### 1.3 `paper-negative-salt`: Paper negative salt print (1841–1860s)
- **Recorder:** a camera with a waxed or plain paper negative, contact printed onto salted paper. Exposure about 1–3 min in sun. Very soft, because the paper fibers print through.
- **Look:** a matte, warm reddish brown to purple brown (#6B4A3A on paper #D8C7A0). Low contrast, blocky dark areas, an impressionistic softness, no fine detail. Not reversed.
- **Aging:** fading to yellow-brown, foxing (rust dots), lost highlights, a faded edge vignette.
- **Overlays:** an album page, a pencil caption, a trimmed irregular edge.
- **Pose:** outdoors, in strong sun, eyes squinting, a seated group.
- **Settings:** tone (warm brown / purple / faded yellow); paper texture (light / strong).
- **Prompt:** "an 1840s salt print made from a paper negative: matte warm brown tones on fibrous paper, soft blurry detail with paper texture printing through, deep blocky shadows, gentle overall fading, sunlit outdoor portrait with squinting eyes, no text, no logos."
- **Code vs AI:** mostly code: a duotone LUT, a paper fiber texture blended multiply, blur, foxing dots. AI is optional.
- **Icon:** a sheet of paper with a sun.
- **Notes:** calotype or talbotype; Talbot, patented 1841.
- **Source:** https://www.metmuseum.org/perspectives/understanding-photographic-processes

### 1.4 `glass-positive`: Glass positive in a case (1854–1865)
- **Recorder:** a wet collodion negative on glass, backed with black varnish or cloth so it reads as a positive. Exposure about 2–20 s. Blue-sensitive.
- **Look:** softer and greyer than the mirror plate, creamy highlights (#DCD3BC), deep but not rich blacks. No mirror flip. Usually reversed. A 4:5 shape in sixth or quarter plate size.
- **Aging:** flaking black backing (the image shows clear patches), collodion lifting, silver at the edges, cracked glass.
- **Overlays:** the same cases, mats and preservers as the mirror plate.
- **Filters:** tinted cheeks, gold jewelry.
- **Pose:** as the mirror plate, slightly more relaxed. Civil War-era soldiers.
- **Settings:** backing damage (none / flaking / severe); tint (none / cheeks / full).
- **Prompt:** "an 1850s collodion glass positive in a case: soft grey monochrome with creamy highlights and deep shadows, blue-sensitive tones (pale eyes, dark lips, stronger freckles), slight blur from a few seconds of exposure, a still serious face, mirrored left to right, edges silvering, no text, no logos."
- **Code vs AI:** code covers the case, the flip, a flaking mask. AI handles the tonality.
- **Icon:** a glass pane with a black backing.
- **Notes:** ambrotype, named in 1855.
- **Source:** https://hnoc.org/virtual-exhibitions/from_daguerreotype_to_digital/wet-plate-process

### 1.5 `iron-plate`: Iron plate fair portrait (1856–1930s)
- **Recorder:** wet collodion on a thin japanned black iron sheet, often from a multi-lens camera (4 to 32 small images at once). Exposure a few seconds. Made by street, fair, beach and army-camp photographers.
- **Look:** dark, low contrast, olive-grey to warm brown (shadows #2B2620, highlights #CFC4A8, never white). Reversed. Uneven collodion pour at the corners, a swirl of fogging.
  - Sizes from a "gem" (about 1 in) to a sixth plate (2.5×3.5 in), cut with tin snips, so edges are uneven.
- **Aging:** rust spots and blooms bleeding through (#7A3E1E), bent corners, scratches through the emulsion, flaking varnish.
- **Overlays:** a paper sleeve with an oval window, printed with a decorative border; gem albums; the plain plate with snipped corners.
- **Filters:** red cheeks, gold dabs, painted blue uniforms.
- **Pose:** serious or (later) jokey fair and carnival poses, soldiers with props (weapons as generic objects), painted fairground backdrops, friends with arms on shoulders.
- **Settings:** presentation (bare plate / paper sleeve / gem album); rust (none / spots / heavy); background (plain / painted fair / sea backdrop).
- **Prompt:** "a 19th-century wet collodion portrait on a black iron plate: dark low-contrast olive-grey tones, creamy but never white highlights, blue-sensitive skin and eyes, slight edge blur, uneven chemical swirls at the corners, mirrored image, rust spots and fine scratches, no text, no logos."
- **Code vs AI:** code covers the sleeve PNG, rust and scratch overlays, corner pour masks, the tone LUT. AI handles the tonality and backdrop changes.
- **Icon:** an oval in a paper sleeve.
- **Notes:** tintype, ferrotype, melainotype; patented 1856 (Hamilton L. Smith). This is the modern wet-plate revival look.
- **Sources:** https://daily.jstor.org/fast-cheap-and-totally-popular-tintypes ; https://en.wikipedia.org/wiki/Tintype

### 1.6 `visiting-card`: Visiting card portrait (1859–1890s)
- **Recorder:** a studio camera with a four-lens or multi-lens back, 8 negatives on one glass plate. Wet collodion, then dry gelatin plates after about 1880. Albumen print. Exposure 2–15 s; head clamps on a cast-iron stand.
- **Look:** a warm purple-brown (gold-toned albumen, shadows #4A2E2A), glossy, sharp, small. Full-length figure, small in the frame. Print about 2.125×3.5 in on a card about 2.5×4 in (vertical).
- **Aging:** highlights yellowing (#E9D9B0), fading to a pale yellow-brown, a fine crackle in the albumen, silver mirroring in the shadows, foxing, card corners worn.
- **Overlays:** a thin card mount.
  - 1860s: a white or cream card with square corners and one or two thin ruled lines.
  - Later: colored cards and rounded corners.
  - The back: the studio's printed imprint (a placeholder "STUDIO NAME, CITY"), handwritten names in ink.
- **Pose:** standing beside a balustrade, a column or a draped chair, hand on a chair back, the posing-stand base visible at the feet. Wide skirts or frock coats, generic.
- **Settings:** prop (column / balustrade / draped chair / plain); card color (cream / white / colored); back side (on / off); fade (fresh / aged / faded).
- **Prompt:** "an 1860s albumen print visiting-card portrait: warm purple-brown monochrome with slightly yellowed highlights, sharp detail, full-length pose beside a classical column and draped curtain in a skylight studio, still expression, plain painted backdrop, a fine crackle in the surface, no text, no logos."
- **Code vs AI:** code covers the card PNG with a text slot and the albumen LUT and crackle. AI handles the reframing to full length, the props, the clothing.
- **Icon:** a small card with a standing figure.
- **Notes:** carte de visite; Disdéri, patented 1854; the craze from 1859.
- **Sources:** https://www.wikipedia.org/wiki/Carte-de-visite ; https://blog.scienceandmediamuseum.org.uk/find-out-when-a-photo-was-taken-identify-a-carte-de-visite

### 1.7 `cabinet-card`: Cabinet card studio portrait (1866–1910s)
- **Recorder:** a large studio camera. Collodion, then dry gelatin plates (about 1880 on), whose shorter exposures (under 1 s to a few seconds) allowed more natural poses. Albumen, then gelatin printing-out papers (POP) or matte collodion after about 1890.
- **Look:** a head-and-shoulders or three-quarters view, larger than the visiting card.
  - Albumen: warm brown-purple.
  - 1890s matte collodion or platinum-like: cool grey-black.
  - Vignetted bust portraits fading to white are common.
  - Print about 4×5.5 in on a card about 4.25×6.5 in.
- **Aging:** like albumen, plus silver mirroring, yellowing, a card warp.
- **Overlays:** a thick card mount.
  - 1870s: buff or cream.
  - 1880s: black or maroon with a gilt edge, beveled and rounded corners.
  - The studio name printed or embossed on the bottom edge (a placeholder). An ornate printed back. Pencil notes.
- **Pose:** painted backdrops (a park, a library, a seaside), wicker or rustic props, a fake rock, a fur rug, a seated wife with a standing husband, children on posing chairs. Victorian generic dress, high collars. Serious faces persist even with faster plates.
- **Settings:** backdrop (garden / library / seaside / plain mottled); framing (vignetted bust / three-quarters / full); mount (cream / black and gilt / maroon); embossed name (placeholder text the user can type).
- **Prompt:** "an 1890s cabinet card studio portrait: warm sepia-brown monochrome, a soft vignette fading to cream around the head and shoulders, a hand-painted garden backdrop and a wicker chair, even north-skylight lighting, composed serious expression, fine detail, slight overall fading, no text, no logos."
- **Code vs AI:** code covers the mount PNG with embossed text rendered in canvas (CSS emboss shadow), the oval white vignette, the toning LUT. AI handles the backdrop and props.
- **Icon:** a tall card with a gilt edge.
- **Notes:** cabinet card; London, about 1863; US, 1866.
- **Sources:** https://en.wikipedia.org/wiki/Cabinet_card ; https://cwfp.biz/cdvcabinet_sizes.php

### 1.8 `stereo-card`: Twin-view stereo card (1851–1930s)
- **Recorder:** a twin-lens camera with two images 2.5 in apart. Albumen, later gelatin silver.
- **Look:** two near-identical images side by side, each with a slightly arched top, on a card about 3.5×7 in. Sepia.
- **Aging:** card stains, curved warp, faded edges.
- **Overlays:** a buff, grey, yellow or orange card (the color dates it), a publisher line (placeholder), a caption strip, a curved card.
- **Pose:** often scenes, tourism, comic tableaux.
- **Settings:** card color (buff / grey / yellow / orange); wiggle animation (on / off).
- **Prompt:** "(uses the visiting-card or cabinet look) ... a 19th-century twin stereo photograph, warm sepia tones, slightly arched tops, no text, no logos."
- **Code vs AI:** all code: duplicate the AI result, shift it a few px, card PNG. A "wiggle" GIF built from a depth map gives a fake parallax and is great for sharing.
- **Icon:** two arches side by side.
- **Notes:** stereograph or stereoview.
- **Source:** https://www.loc.gov/pictures/collection/stereo/background.html

### 1.9 `hand-colored`: Hand-colored print (1850s–1950s)
- **Recorder:** any monochrome print (albumen, then gelatin silver) colored by hand with watercolor, oils or pastel.
- **Look:** transparent, flat washes over the monochrome. Rosy cheeks (#D98C82), tinted lips, a pastel sky, eye colors guessed. Colors often sit slightly outside their edges. 1900s–1950s oil coloring is soft and creamy.
- **Aging:** pigment fading unevenly, a yellowed base.
- **Overlays:** a soft-edged oval, a studio folder.
- **Settings:** intensity (blush only / partial / full); palette (pastel 1900s / creamy 1940s oils / Meiji export style).
- **Prompt:** "a black-and-white portrait hand-colored with transparent paints: soft rosy cheeks and lips, pale tinted eyes and clothing, slightly imprecise color edges over a warm monochrome base, delicate pastel palette, gentle paper texture, no text, no logos."
- **Code vs AI:** possible in code (a monochrome LUT plus a face and skin mask and soft-light color layers, using face landmarks). AI gives better clothing and background washes.
- **Icon:** a brush tip.
- **Notes:** includes Yokohama-style colored albumen prints.
- **Source:** https://www.metmuseum.org/perspectives/understanding-photographic-processes

### 1.10 Post-mortem and Victorian conventions (note only, do not build)
Post-mortem portraits, "hidden mother" baby portraits (the mother draped behind the child) and mourning jewelry photographs were real conventions. Exclude them: building them is ethically fraught and would read as morbid. The myth that subjects were propped on stands is mostly false; the stands were head braces. The "hidden mother" could be a quirky fact in content, not a preset.

### 1.11 `platinum-print`: Platinum print (1879–1916)
- **Recorder:** a large-format view camera (5×7 or 8×10) with a dry plate, contact printed in platinum or palladium.
- **Look:** a matte surface (no gloss). A very long tonal range: delicate silvery greys, neutral to cool grey-black (#3B3833 on #E8E2D4); palladium is warmer brown. The image sits in the paper fibers. Permanent, so there is little fading.
- **Aging:** minimal. The paper yellows slightly, the image offsets onto the facing tissue.
- **Overlays:** a layered mount (a tissue overlay, tipped onto grey and cream card layers), a pencil signature placeholder, a deckled sheet.
- **Filters:** soft focus, a hand-applied vignette.
- **Pose:** artistic, contemplative, profile or three-quarters, soft window light.
- **Settings:** metal (platinum cool / palladium warm); mount (layered card / plain sheet).
- **Prompt:** "an early 1900s platinum print: matte surface, long delicate scale of silvery greys, gentle window light, soft but detailed, contemplative pose, the image sitting in the textured paper, no gloss, no text, no logos."
- **Code vs AI:** mostly a LUT and paper texture. The layered mount is an overlay PNG.
- **Icon:** layered rectangles.
- **Notes:** platinotype (Willis, 1873; Platinotype Company, 1879). Faded after World War I because platinum got expensive.
- **Source:** https://nga.gov/exhibitions/2014/subtle-beauty.html

### 1.12 `pictorialist`: Painterly soft-focus print (about 1890–1914)
- **Recorder:** a view camera with a soft-focus lens (spherical aberration gives a glow and a halation around highlights). Prints in gum bichromate, platinum, or (from 1907) bromoil.
- **Look:** hazy, dreamy, painting-like. Lost midtones, brush marks, soft blurred edges, pigment colors (sepia, red chalk #A0523D, olive, blue #3F5A7A). Grainy, deep low-key shadows.
- **Aging:** pigment rubbing, mount stains.
- **Overlays:** a deep mat, a monogram placeholder, a wide paper margin.
- **Pose:** draped, timeless, allegorical; side or back light, faces turned away, a twilight mood.
- **Settings:** softness (subtle / dreamy / painterly); pigment (sepia / red chalk / blue-grey / olive); brush texture (on / off).
- **Prompt:** "a 1900s pictorialist art print: soft-focus lens glow around the highlights, hazy painterly tones in warm sepia pigment, visible brush strokes and paper grain, dark atmospheric shadows, dreamy contemplative mood, the face recognizable but softened, no text, no logos."
- **Code vs AI:** a glow (blur plus screen), a duotone and a brush texture get 70% of the way. AI gives the painterly breakup.
- **Icon:** a brush over a lens.
- **Notes:** Photo-Secession (1902), gum over platinum.
- **Source:** https://ngv.vic.gov.au/essay/picture-perfect-pictorialism-and-its-processes

### 1.13 `cyanotype`: Blueprint print (1842–1920s amateur)
- **Recorder:** an iron-salt contact print from any negative. Popular for cheap amateur proofs in the 1890s–1910s.
- **Look:** Prussian blue monochrome (#1F3F7A on #E6EEF5), brush-coated edges, matte.
- **Aging:** fading in light (it recovers in the dark), yellowing if washed badly.
- **Overlays:** brushed coating edges, a pencil caption.
- **Settings:** blue depth (pale / prussian / deep); brushed edge (on / off).
- **Prompt:** "a cyanotype print: deep Prussian blue and white monochrome, matte paper, brush-coated uneven edges, slightly soft contact-print detail, no text, no logos."
- **Code vs AI:** pure code: a gradient map plus an edge mask.
- **Icon:** a blue square with a brush edge.
- **Notes:** Herschel, 1842.
- **Source:** https://www.metmuseum.org/perspectives/understanding-photographic-processes

### 1.14 `round-snapshot`: Round snapshot (1888–1895)
- **Recorder:** a hand-held box camera with a fixed-focus lens and one shutter speed (about 1/25 s), on roll film of 100 exposures. The camera went back to the factory for developing.
- **Look:** a **circular image about 2.5 in across** on a square print or mount. Sepia-brown gelatin or albumen. Candid, often off-level, the vignette dark at the circle's edge, soft corners.
- **Aging:** silver mirroring, fading, a chocolate-brown mount.
- **Overlays:** a circular mask on a brown card, gilt edges.
- **Pose:** the first candids: smiles start, outdoor family, bicycles, boats.
- **Settings:** mount (brown card / album page); tilt (level / casual tilt).
- **Prompt:** "an 1890s amateur box camera snapshot: a circular image with darkened edges, warm sepia tones, soft fixed-focus detail, casual outdoor candid with a natural expression, slightly tilted framing, no text, no logos."
- **Code vs AI:** code covers the circle mask, vignette, LUT, mount. AI is optional (period clothes).
- **Icon:** a circle in a square.
- **Notes:** the original Kodak, 1888; "You press the button, we do the rest".
- **Sources:** https://www.britannica.com/technology/Kodak-camera ; https://publicdomainreview.org/collections/kodak-no-1-circular-snapshots/

### 1.15 `box-snapshot`: Box camera family snapshot (1900–1960s)
- **Recorder:** a cardboard or later metal box camera with a meniscus lens (about f/11–f/16) and about 1/50 s. Roll film; early stocks were orthochromatic, panchromatic later. Square 2.25 in frames, or 6×9.
- **Look:** gelatin silver black and white, neutral to warm grey. Mild softness at the edges, sun behind the photographer, squinting, figures small in the frame, sometimes a shadow of the photographer.
  - Square or 2:3 prints with **white borders**.
  - From the 1930s to the 1950s, **deckled (scalloped) edges** and a lab date in the margin.
- **Aging:** silver mirroring, curling, album glue marks, corner tears, yellowing to #EADFC6.
- **Overlays:** white deckled borders, a printed month and year on the margin, black album pages with photo corners, white ink captions.
- **Pose:** the family squinting on the porch, Sunday best, a car or dog as generic props.
- **Settings:** border (plain white / deckled); album (none / black page with corners); era (1910s orthochromatic / 1940s panchromatic / 1950s glossy).
- **Prompt:** "a mid-century box camera snapshot: black-and-white gelatin silver print with neutral grey tones, soft fixed-focus lens with edge blur, bright sun with squinting eyes, casual family framing with the subject a little small in the frame, gentle silvering, no text, no logos."
- **Code vs AI:** nearly all code (grayscale LUT, edge blur, deckle mask, album PNG). AI for reframing and clothes.
- **Icon:** a box camera.
- **Notes:** Brownie, 1900, $1 (117 film, 2.25 in square).
- **Source:** https://en.wikipedia.org/wiki/Kodak_Brownie

### 1.16 `photo-postcard`: Real photo postcard (1903–1930s)
- **Recorder:** a folding postcard-format camera or a studio camera, printed on postcard-backed photo paper.
- **Look:** sepia or neutral silver. Often a hand-scratched white caption on the negative (a placeholder). A white margin.
- **Aging:** postmark stains, corner wear, silvering.
- **Overlays:** a divided postcard back with a stamp box, handwriting.
- **Settings:** caption (none / scratched title); back (on / off).
- **Prompt:** "an early 1900s real photo postcard: warm sepia gelatin silver print, crisp studio or street portrait, slight silvering at the edges, no text, no logos."
- **Code vs AI:** code (the back and caption are canvas text the user types).
- **Icon:** a postcard with a stamp.
- **Notes:** Kodak 3A, 1903. This is a bonus stop.

### 1.17 `starch-color-plate`: Starch-grain color plate (1907–1935)
- **Recorder:** a glass plate under a screen of potato-starch grains dyed red-orange, green and blue-violet, gaps filled with carbon black. About 30× slower than black-and-white plates: at least 1 s, and 60 s or more in shade. A tripod, a still subject.
- **Look:** **pastel, dreamy, pointillist color.** A visible colored-dot grain (clumps of red, green and violet), low saturation, slightly dark and dense (it is a transparency), soft. Greens and reds dominate; skin is peachy. 4:3 or 5:4.
- **Aging:** cracked varnish, mottled color spots, dark clumps, the binding tape around the glass.
- **Overlays:** a glass slide with black tape edges, a handwritten label (placeholder), a viewer box.
- **Pose:** outdoors, gardens, still; a calm, blank expression from the long exposure; Edwardian-era dress.
- **Settings:** grain (fine / visible / coarse clumps); brightness (dense / lightbox backlit); tape frame (on / off).
- **Prompt:** "an early color starch-grain plate from the 1910s: soft pastel colors built from tiny red, green and violet dots, low saturation and dreamy haze, dense slightly dark transparency, long-exposure stillness, calm expression, gentle garden light, no text, no logos."
- **Code vs AI:** the dot-screen grain is code (a three-color stochastic noise multiplied over a desaturated, slightly posterized image). AI handles the color recast and the stillness.
- **Icon:** three colored dots.
- **Notes:** Autochrome Lumière (patented 1903, sold from 1907).
- **Sources:** https://blog.scienceandmediamuseum.org.uk/autochromes-the-dawn-of-colour-photography/ ; https://www.smithsonianmag.com/arts-culture/in-living-color-161118412/

### 1.18 `coin-booth-strip`: Coin booth strip (1925–1990s, monochrome; color from about the 1970s)
- **Recorder:** an automatic booth with a fixed lens and flash or bright lamps, direct-positive paper (no negative), dried in minutes. Often mirror-reversed.
- **Look:** 4 frames in a vertical strip about 1.5×8 in (the earliest booths gave 8 frames for a quarter). High contrast, slightly soft, a plain curtain behind, a flat frontal light, heavy chemical tone variation between frames.
- **Aging:** chemical streaks, brown staining, a silver sheen, curling.
- **Overlays:** the strip layout, rounded frame corners, uneven chemical edges.
- **Pose:** four expressions: serious, smile, silly, kiss or friend; tight head-and-shoulders crop.
- **Settings:** frames (4 / 3); film (monochrome / early color); poses (same / auto-vary expressions).
- **Prompt (per frame):** "a vintage coin-operated photo booth picture: high-contrast black-and-white direct-positive print, flat frontal flash, plain curtain background, tight head-and-shoulders crop, slight chemical unevenness, no text, no logos."
- **Code vs AI:** code covers the strip layout and the chemistry. Varying expressions needs AI (four edits cost four times as much). Use one edit plus crops for the cheap tier.
- **Icon:** a vertical strip of four frames.
- **Notes:** Photomaton, Anatol Josepho, Broadway, 1925 or 1926.
- **Source:** https://www.getty.edu/news/photo-booths-history

### 1.19 `press-flash`: Press flash (late 1920s–1950s)
- **Recorder:** a 4×5 folding press camera. Magnesium flash powder (from about 1887), then flashbulbs from about 1929–30. A typical setting was f/16, focus at about 10 ft.
- **Look:** a harsh on-axis flash: a blown-out face, hard shadows right behind the subject, a black falloff in the background. High contrast, sharp, crisp grain. Startled or deadpan expressions. Halftone-dot reproduction when printed in a paper.
- **Aging:** crop marks from grease pencil, retouching paint, paper yellowing.
- **Overlays:** a newsprint halftone with paper texture, grease-pencil crop lines, a caption slip (placeholder).
- **Pose:** caught in action, hat-and-coat crowds, night scenes, perp-walk staging, a flash glare in the eyes.
- **Settings:** output (glossy print / newsprint halftone); flash (bulb / powder with smoke haze); crop marks (on / off).
- **Prompt:** "a 1940s press photograph taken with a large-format camera and flashbulb: harsh direct flash on the face, hard shadow behind, background falling into black, high-contrast black and white, sharp detail, candid startled expression at night, no text, no logos."
- **Code vs AI:** code covers halftone, grease pencil, contrast. AI does the relighting to a hard flash and the black background, the core of the look.
- **Icon:** a flashbulb.
- **Notes:** Graflex Speed Graphic, 1912–1973; Weegee.
- **Source:** https://en.wikipedia.org/wiki/Speed_Graphic

### 1.20 `glamour-studio`: Studio glamour portrait (1930s–1940s)
- **Recorder:** an 8×10 studio camera on panchromatic film. Hard spot and key light high in front ("butterfly" or "paramount": a small shadow under the nose), a hair light, a rim light. Soft-focus lens, heavy retouching on the negative.
- **Look:** sculpted high contrast, luminous porcelain skin (retouched smooth), deep blacks, glossy, a halo of hair light, often low-key backgrounds. Vertical 4:5.
- **Aging:** little; it lasts well. The print is ferrotyped glossy, with slight silvering.
- **Overlays:** a white border, a studio stamp placeholder on the back, a signature space (the user writes).
- **Pose:** chin lifted, gaze above the lens, smoky eyes, shoulders turned, hands near the face, pin curls and waves, satin, a fur collar (generic). For men: hard side light, sleek hair.
- **Settings:** lighting (butterfly / loop / rim heavy); background (low-key black / gradient grey); retouch (natural / classic porcelain).
- **Prompt:** "a 1930s studio glamour portrait on large-format film: high butterfly key light with a small shadow under the nose, glowing hair light, sculpted high-contrast black and white, smooth retouched luminous skin, soft lens glow, dark gradient background, chin lifted, eyes just above the camera, no text, no logos."
- **Code vs AI:** AI is required (relighting, retouching). Code adds the border and glow.
- **Icon:** a spotlight.
- **Notes:** George Hurrell, Paramount lighting.
- **Source:** https://npg.si.edu/sites/default/files/hurrell_brochure_eng.pdf

### 1.21 `color-slide`: Color slide (1936–1990s)
- **Recorder:** a 35 mm rangefinder or SLR. Reversal film at ISO 10 (1936), later 25–64, so sun was needed. A cooler, bluer user-processed alternative existed from 1946.
- **Look:** saturated, deep reds (#C1272D) and yellows, rich blues, dense dark shadows, fine grain, sharp. Warm and punchy (the warm slide film) or cool and cyan-leaning (the cooler one). 3:2. A projected glow.
- **Aging:**
  - The warm film is dark-stable but loses yellow; projection light fades it.
  - The cooler film fades to magenta-red or cyan.
  - Dust, mount stains.
- **Overlays:** a white or grey cardboard or plastic mount with rounded window corners, a printed processing month and year (placeholder "AUG 58"), a lightbox, a projector screen with a light fall-off and keystone.
- **Pose:** holidays, bright pastel 1950s clothes, cars and travel scenery, posed smiles.
- **Settings:** film (warm punchy / cool bluish); display (mount / projector screen / lightbox); age (fresh / faded).
- **Prompt:** "a 1950s color slide on fine-grain reversal film: saturated warm reds and yellows, deep blue sky, dense shadows, crisp sharp detail, bright midday sun, mid-century holiday look, no text, no logos."
- **Code vs AI:** this is a LUT look: code does well. AI helps with the sun and the era clothes. Code also covers the mount, the projector vignette and keystone.
- **Icon:** a slide mount.
- **Notes:** Kodachrome (1935 movie film, 1936 35 mm slides; ended 2009–2010), Ektachrome (1946).
- **Source:** https://en.wikipedia.org/wiki/Kodachrome

### 1.22 `mid-century-color-print`: Faded mid-century color print (1942–1970s)
- **Recorder:** color negative film in box, folding or 127 cameras, printed by a lab on early chromogenic paper.
- **Look:** when new, soft-saturated and pastel. Today:
  - **Dark-stored prints lose cyan, so they shift magenta-red** (#C77A8E, skies pinkish, skin orange-pink).
  - Displayed prints lose magenta and yellow and turn cyan-green.
  - The base yellows (#F1E3C8). Low contrast, lifted blacks.
  - Square 3.5×3.5 in (127/620 film) or 3.5×5 in, white borders, often deckled.
- **Aging:** the color cast, foxing, album-sleeve marks, borders yellowing.
- **Overlays:** a deckled or straight white border; a lab date on the margin ("MAR 62", a placeholder); a magnetic album with a sleeve glare.
- **Pose:** holiday tables, backyards, Easter and Christmas outfits, beehives and crew cuts.
- **Settings:** fade (fresh / magenta / cyan-green / heavy); border (deckled / straight / none); format (square / 3.5×5).
- **Prompt:** "a 1960s color snapshot print that has faded over time: dominant magenta-red cast, washed-out cyan, soft low-contrast pastel colors, lifted milky blacks, slightly yellowed paper, fixed-focus softness, no text, no logos."
- **Code vs AI:** all code (fade LUT curves per channel, borders). AI only for clothes.
- **Icon:** a square with a pink tint.
- **Notes:** Kodacolor, 1942.
- **Sources:** https://filmcare.org/vd_dyefade.php ; https://www.hagley.org/librarynews/case-mysterious-red-spots-deterioration-chromogenic-color-prints

### 1.23 `peel-apart-instant`: Peel-apart instant print (1948–2000s)
- **Recorder:** a folding instant camera. Sepia roll film (1948), black and white (1950), then color pack film (1963). Peel after 15–60 s.
- **Look:** sepia, warm grey, or soft color with blue-green shadows. A small print (about 3.25×4.25 in) with **rough chemical edges**, reagent streaks, and a missing corner where the pod was. Low sharpness, uneven development. Black and white needed coating (wiper streaks).
- **Aging:** silvering, curling, streaky development, fading color.
- **Overlays:** the rough edge mask, the negative "trash" side (a reversed ghost image, a popular art look).
- **Pose:** party candids, 1960s family groups.
- **Settings:** chemistry (sepia / black and white / color); edges (clean / messy reagent / negative side).
- **Prompt:** "a 1960s peel-apart instant print: soft muted color with greenish shadows, low sharpness, uneven development with chemical streaks near the edges, slightly warm highlights, no text, no logos."
- **Code vs AI:** code covers edge masks and streak overlays. A LUT handles the color.
- **Icon:** a print half peeled.
- **Notes:** Polaroid Land Model 95 (1948); Polacolor (1963).
- **Source:** https://en.wikipedia.org/wiki/Instant_film

### 1.24 `instant-square-frame`: Instant square with white frame (1972–2000)
- **Recorder:** a folding single-lens-reflex instant camera (1972), or a boxy integral camera with a built-in flash (1981, ISO 640). Self-developing; fixed lens, f/8 to f/14; about a 116 mm lens on the folding model.
- **Look:**
  - The image is about 79×79 mm in a **white frame 88×107 mm with a thick bottom strip**.
  - Low contrast, creamy soft color, warm and golden (1972 film, #C9A37A) or cooler with a flash-lit face (1981 film).
  - Teal-green shadows, shallow detail, the flash falloff to dark, a slight vignette, highlight bloom.
  - The image sits behind a shiny plastic window.
- **Aging:** a yellowing frame, color shift to amber, chemical blooms at the edge, a crack in the chemistry, fingerprints.
- **Overlays:** the white frame, marker handwriting on the bottom strip (user-typed, handwriting font), push pins or tape, an emulsion lift (creative), a ghost image developing.
- **Pose:** party flash, friends cheek to cheek, mirror selfies late in the 1990s.
- **Settings:** film (1972 golden / 1981 flash / black and white); development (fresh / developing (animated) / aged); caption (text); flash (on / off).
- **Prompt:** "a 1970s integral instant photo: soft low-contrast creamy colors, warm golden highlights and teal-tinted shadows, slight vignette and bloom, gentle softness, direct flash on the face with the background falling darker, no text, no logos."
- **Code vs AI:** code covers the frame, the caption, the develop animation (fade from a grey-green #4C5A52 blank). A LUT gets far. AI adds the flash relighting.
- **Icon:** a square with a thick bottom border.
- **Notes:** Polaroid SX-70 (1972), 600 (1981). Brand trade dress risk: keep the frame generic; do not copy the rainbow stripe.
- **Source:** https://en.wikipedia.org/wiki/SX-70

### 1.25 `cartridge-square`: Cartridge camera square (1963–1980s)
- **Recorder:** a plastic drop-in cartridge camera, square 28×28 mm (126 film). Fixed focus, about 1/40–1/90 s, a single-use flashcube from 1965 (a four-flash cube that rotates).
- **Look:** square prints about 3.5×3.5 in with **rounded corners**, borderless or with a white border, often a textured "silk" surface. Saturated but soft color, flash-flattened faces, corner softness.
- **Aging:** fading to orange and magenta, yellowing, a textured sheen.
- **Overlays:** rounded corners, a lab date on the back, a silk honeycomb texture.
- **Pose:** 1960s–70s birthday parties, kids, red-eye begins.
- **Settings:** flash (cube on / off); surface (glossy / silk texture); border (borderless / white).
- **Prompt:** "a late 1960s cartridge camera snapshot: square print with soft saturated colors, small cheap plastic lens with soft corners, a direct flashcube light flattening the face with a slight red-eye, mild warm fade, no text, no logos."
- **Code vs AI:** code covers the corners, the texture, the LUT. AI for the flash relighting.
- **Icon:** a cube with four bulbs.
- **Notes:** Kodak Instamatic 126 (1963), flashcube (1965), Magicube (1970).
- **Source:** https://en.wikipedia.org/wiki/Instamatic

### 1.26 `pocket-cartridge`: Pocket cartridge snapshot (1972–1990s)
- **Recorder:** a slim pocket camera with a tiny 13×17 mm frame (110 film), a flip or flash bar, fixed focus.
- **Look:** **coarse grain, soft, muddy**, mild color noise. Prints about 3.5×4.5 in with rounded corners or borderless.
- **Aging:** orange fade.
- **Overlays:** a silk texture, rounded corners, a handwritten date on the back.
- **Settings:** grain (heavy / extreme); flash (on / off).
- **Prompt:** "a 1970s pocket camera snapshot on tiny-format film: heavy coarse grain, soft muddy detail, warm faded colors, small flash with harsh falloff, no text, no logos."
- **Code vs AI:** all code.
- **Icon:** a long thin camera.
- **Notes:** Pocket Instamatic, 110, 1972.
- **Source:** https://en.wikipedia.org/wiki/Instamatic

### 1.27 `warm-seventies-print`: Warm 1970s family print (1970–1982)
- **Recorder:** 35 mm or 126 negative film, a drugstore lab print.
- **Look:** an overall warm amber-orange cast (#E8B867), yellowed whites, brown-orange skin, soft contrast, crushed muted greens, gentle grain. Borderless 3.5×5 in prints with a silk texture and rounded corners. Moderate depth of field.
- **Aging:** amber fade, red-orange shift, sleeve marks, a sticky-album film glare.
- **Overlays:** a magnetic album page with plastic glare, a pen date, a silk texture, rounded corners.
- **Pose:** shag and feathered hair, wide collars, wood paneling, living rooms, holidays.
- **Settings:** warmth (sunny / amber / heavy orange); surface (glossy / silk); album glare (on / off).
- **Prompt:** "a 1970s family snapshot print: warm amber-orange color cast, yellowed highlights, soft contrast, muted greens and browns, gentle grain, slightly soft lens, faded natural light, no text, no logos."
- **Code vs AI:** all code. AI for era hair and clothes or a wood-paneled room.
- **Icon:** a sun over a square.
- **Source:** general color-print fading, https://www.rit.edu/ipi/dp3/fade

### 1.28 `flash-date-stamp`: Flash compact with date stamp (1980–1999)
- **Recorder:** an autofocus 35 mm compact with a pop-up or fixed flash (first autofocus compact 1977). ISO 100–400 film, a 35 mm f/2.8–3.5 lens, a date-back that burns LED digits into the film.
- **Look:**
  - A **direct flash: bright faces, red-eye**, hard shadows on the wall behind, a dark background.
  - Saturated, glossy color with a slight cool-green indoor fluorescent tint.
  - Grain visible at ISO 400.
  - Glossy borderless 4×6 in (or 3.5×5 in) prints, 3:2.
  - The **orange-red date in the lower right** (#FF7A1A, glowing seven-segment digits, a slight bleed, format `'86 7 14`).
- **Aging:** slight color drift, sleeve scratches, the lab's backprint text on the reverse.
- **Overlays:** the date stamp (user-chosen date), a glossy sheen, a lab envelope with negatives (packaging).
- **Pose:** parties, big hair, bright shirts, birthday cakes, peace signs late in the 1990s.
- **Settings:** date (auto from the era / custom / off); flash (direct / off); red-eye (on / off); film speed (100 clean / 400 grainy).
- **Prompt:** "a 1980s point-and-shoot snapshot with direct on-camera flash: bright flash-lit face with slight red-eye, hard shadow on the wall behind, dark background falloff, saturated glossy color, visible film grain, no text, no logos."
- **Code vs AI:** the date stamp is **always code** (never ask the model to draw digits). Code covers the grain, the LUT, the red-eye (from landmarks). AI for the flash relighting.
- **Icon:** a seven-segment digit.
- **Notes:** Konica C35 AF (1977); date backs common in the 1980s–90s.
- **Source:** https://en.wikipedia.org/wiki/Point-and-shoot_camera

### 1.29 `school-portrait`: School portrait (1960s–1990s)
- **Recorder:** a studio camera on medium-format film, umbrella lighting, at the school.
- **Look:** an even soft light. Backdrops:
  - 1970s: a mottled brown or blue canvas.
  - 1980s to early 1990s: **"laser" neon light beams on black**.
  - 1990s: a mottled blue or grey.
  - A soft vignette, sometimes a "ghost" double-exposure profile. Prints in 3.5×5 / 5×7 / wallet sizes.
- **Aging:** slight fade, a wallet-size crease.
- **Overlays:** a yearbook page grid with a name strip (user text), a cardboard folder with an oval window, wallet cut lines.
- **Pose:** head tilt, a shoulder turn, a toothy smile, feathered or permed hair, sweaters.
- **Settings:** backdrop (mottled blue / laser / brown canvas / ghost double); layout (single / yearbook page / wallet sheet).
- **Prompt:** "a 1980s school portrait: soft even studio lighting, head slightly tilted with a polite smile, shoulders angled, glowing neon laser-beam backdrop on black, slightly soft film look, no text, no logos."
- **Code vs AI:** code covers the layout and the backdrop composite (segmentation plus a backdrop image). AI for the pose and relighting.
- **Icon:** crossed laser lines.
- **Source:** https://www.treering.com/post/your-throwback-yearbook-theme-needs-this-laser-photo-background

### 1.30 `single-use-flash`: Single-use flash camera (1986–2000s)
- **Recorder:** a cardboard-wrapped plastic camera with a fixed 30–35 mm plastic lens (about f/10), about 1/100–1/125 s. ISO 100 at first (1986), then ISO 400–800 35 mm film. A charge-up flash with a range of 1–3 m.
- **Look:** a harsh flash with **fast falloff to black**, blown highlights, soft corners, vignetting, a mild barrel distortion. Saturated, punchy, slightly green-cyan shadows. Visible grain, occasional **light leaks** (orange and red, #FF5A1F). Tilted framing. Borderless 4×6 prints.
- **Aging:** minimal (recent), a print-scan dust look.
- **Overlays:** a light-leak PNG, dust, a print border from the scan, a date stamp (optional; most had none).
- **Pose:** parties, the beach, weddings (table cameras), the "photo dump".
- **Settings:** flash (on / off); light leak (none / edge / strong); grain (400 / 800); tilt (level / casual).
- **Prompt:** "a single-use disposable camera photo with built-in flash: harsh direct flash on the face, background falling quickly into darkness, saturated punchy colors, soft blurry corners and vignetting, visible film grain, slightly tilted framing, no text, no logos."
- **Code vs AI:** most of it is code (LUT, vignette, barrel, grain, leaks). AI for the flash relighting in daylight selfies.
- **Icon:** a box camera with a flash bar.
- **Notes:** Fujifilm QuickSnap (July 1986, 110 film, ISO 100); Kodak Fling and FunSaver. **A top current trend.**
- **Source:** https://quicksnap.fujifilm.com/en/history/

### 1.31 `toy-compact-xpro`: Toy compact and cross-processed look (1992–2000s)
- **Recorder:**
  - A compact Soviet-made 32 mm f/2.8 camera with heavy vignetting and zone focus.
  - Toy plastic lenses: multi-lens, fisheye.
  - Slide film developed in negative chemistry (cross-processing).
- **Look:**
  - **Heavy dark vignetting, high saturation and contrast.**
  - Cross-processing: yellow-green highlights (#F3E36B), cyan or teal shadows (#1E6F6A), blown skin, crushed blacks, color shifts.
  - Blurry, motion, shot from the hip, square or 3:2.
- **Aging:** none; it is a style.
- **Overlays:** multi-frame splits (4 or 8 lenses), the sprocket-hole border of a full-negative scan, a light leak.
- **Pose:** spontaneous, from the hip, the "don't think, just shoot" credo, odd angles, clubs, travel.
- **Settings:** vignette (strong / extreme); process (normal / cross-processed); lens (normal / fisheye / 4-frame); sprockets (on / off).
- **Prompt:** "a 1990s toy camera photo: heavy dark vignette, very saturated high-contrast colors, cross-processed palette with yellow-green highlights and teal shadows, slightly blurry hip-shot framing, no text, no logos."
- **Code vs AI:** all code except the fisheye geometry (a shader can do it too).
- **Icon:** a lens with a dark ring.
- **Notes:** LOMO LC-A, Minitar-1; Lomographic Society, Vienna, 1992.
- **Source:** https://www.lomography.com/about/history

### 1.32 `three-format-film`: Three-format film (1996–2005)
- **Recorder:** compact cameras on 24 mm cartridge film. The aspect ratio is chosen per shot: C 3:2 (4×6 in), H 16:9 (4×7 in), P 3:1 (4×11 in panorama).
- **Look:** clean late-1990s consumer color, slight grain, a flash. **The panorama crop is the iconic one.** An index print sheet comes with each roll.
- **Overlays:** the format crop, a backprint of date, time and frame number on the reverse, an index print contact sheet.
- **Settings:** format (C / H / P); index sheet (on / off).
- **Prompt:** "a late 1990s compact film snapshot: clean saturated consumer color, mild grain, slight flash, no text, no logos."
- **Code vs AI:** code covers the crops and the index sheet. AI outpainting is needed for the P and H formats (to widen the scene).
- **Icon:** three nested rectangles.
- **Notes:** Advanced Photo System, IX240, 1996.
- **Source:** https://en.wikipedia.org/wiki/Advanced_Photo_System

### 1.33 `sticker-booth`: Sticker photo booth (1995–2000s)
- **Recorder:** an arcade booth with a video camera and a dye-sublimation printer onto sticker sheets (16 small stickers in a grid).
- **Look:** bright, flat, high-key front light, lifted skin brightness. Low-resolution digital (about 1990s video), cute decorative frames (stars, hearts, flowers), color stamps, hand-drawn pen doodles and words. Large-eye effects mostly arrived after 2000.
- **Overlays:** frame templates, stamps, a doodle layer, the sticker grid with die-cut lines.
- **Pose:** two or three friends squeezed in, peace signs, hands near cheeks, cute poses.
- **Settings:** frame theme (hearts / stars / flowers / seasonal); doodles (on / off, a user pen); grid (16 / 8 / 4).
- **Prompt:** "a 1990s arcade sticker-booth photo: bright flat high-key frontal light, smooth brightened skin, slightly low-resolution video image, cheerful playful pose, no text, no logos."
- **Code vs AI:** almost all code: frames, stamps, the grid, a brighten curve, low-res plus sharpening. **A user pen tool is an engagement win.**
- **Icon:** a sticker with a heart.
- **Notes:** Print Club, Atlus and Sega, 1995 (February or July); the idea came from Sasaki Miho.
- **Source:** https://www.nippon.com/en/features/jg00029/

### 1.34 `camcorder-still`: Camcorder frame (side note; 1985–2000s)
- **Recorder:** a home video camcorder on tape, consumer analog formats.
- **Look:** 4:3, about 240–400 lines, interlace combing, chroma bleed, a smeared red, noise, tracking lines at the bottom, a white blocky timestamp and "REC" or "PLAY" on-screen text.
- **Overlays:** tracking noise, the timestamp OSD (user date), a battery icon (generic).
- **Settings:** tape quality (good / worn / tracking glitch); OSD (date / REC / off).
- **Code vs AI:** **all code** (a shader). It is not photography, so place it at the end of the era as a "bonus" or the first stop of the digital brief.
- **Icon:** a tape cassette.
- **Notes:** VHS-C, Hi8. A strong TikTok overlap: VHS filters are perennial.

---

## 2. Presets by decade (recorder + filters + overlays)

Notation: `preset-id`: Name = recorder + filters + overlays.

**1830s**
- `1830s-first-light`: First light plate = heliograph-plate + ghost-legibility + museum-frame
- `1830s-mirror-early`: Early mirror plate = mirror-plate + long-exposure-blur + case-red, oval-mat
- `1830s-sun-print`: Sun print sketch = paper-negative-salt + warm-brown + fiber-texture

**1840s**
- `1840s-cased-mirror`: Cased mirror portrait = mirror-plate + blue-sensitive + case-velvet, brass-mat, tarnish-halo
- `1840s-gilded`: Gilded cheeks = mirror-plate + hand-tint-blush, gilding + octagon-mat
- `1840s-salt-sun`: Salt print in sun = paper-negative-salt + squint-sun + album-page, foxing
- `1840s-blueprint`: Blueprint proof = cyanotype + brushed-edge

**1850s**
- `1850s-glass-case`: Glass positive in a case = glass-positive + blue-sensitive + case-green, backing-flake
- `1850s-iron-fair`: Iron plate at the fair = iron-plate + low-contrast-olive + paper-sleeve-oval, rust
- `1850s-gilded-mirror`: Gilded mirror plate = mirror-plate + hand-tint + nonpareil-mat
- `1850s-twin-view`: Twin view = stereo-card(albumen) + sepia + card-buff, wiggle

**1860s**
- `1860s-visiting-card`: Visiting card = visiting-card + albumen-warm + card-cream, back-imprint
- `1860s-soldier-iron`: Soldier's iron plate = iron-plate + tint-uniform + paper-sleeve
- `1860s-parlor-stereo`: Parlor stereo = stereo-card + albumen + card-yellow
- `1860s-colored-card`: Colored card = visiting-card + hand-tint + card-cream
- `1860s-faded-album`: Faded album page = visiting-card + fade-heavy, crackle + album-window

**1870s**
- `1870s-cabinet-garden`: Cabinet card garden = cabinet-card + albumen + backdrop-garden, mount-cream
- `1870s-beach-iron`: Iron plate at the beach = iron-plate + sea-backdrop + gem-album
- `1870s-albumen-classic`: Albumen classic = visiting-card + crackle, yellowing + rounded-card
- `1870s-orange-stereo`: Orange stereo card = stereo-card + sepia + card-orange

**1880s**
- `1880s-black-gilt-cabinet`: Black and gilt cabinet = cabinet-card + vignette-bust + mount-black-gilt, embossed-name
- `1880s-first-round`: First round snapshot = round-snapshot + sepia + circle-mount
- `1880s-library-portrait`: Library portrait = cabinet-card + backdrop-library + mount-maroon
- `1880s-fair-tintype`: Fairground tintype = iron-plate + painted-fair + snipped-corners

**1890s**
- `1890s-cabinet-studio`: Cabinet card studio = cabinet-card + matte-silver + embossed-name, printed-back
- `1890s-platinum`: Platinum portrait = platinum-print + matte-long-scale + layered-mount
- `1890s-painterly`: Painterly soft focus = pictorialist + soft-glow, gum-pigment + deep-mat
- `1890s-round-candid`: Round snapshot = round-snapshot + candid-tilt + brown-card
- `1890s-blue-proof`: Blueprint proof = cyanotype + brushed-edge + pencil-caption

**1900s**
- `1900s-box-snapshot`: First box snapshot = box-snapshot(ortho) + squint-sun + plain-border
- `1900s-photo-postcard`: Photo postcard = photo-postcard + sepia + postcard-back
- `1900s-dream-glow`: Dream glow = pictorialist + red-chalk-pigment + monogram
- `1900s-palladium`: Palladium warm = platinum-print(palladium) + layered-mount
- `1900s-starch-garden`: First color garden = starch-color-plate + pastel-grain + tape-frame

**1910s**
- `1910s-starch-color`: Starch-grain color = starch-color-plate + coarse-clumps + glass-tape, label
- `1910s-colored-portrait`: Colored portrait = cabinet-card(silver) + hand-tint-pastel + oval-folder
- `1910s-wartime-postcard`: Wartime postcard = photo-postcard + sepia + handwriting-back
- `1910s-box-family`: Box camera family = box-snapshot + edge-blur + album-black-corners

**1920s**
- `1920s-booth-strip`: Booth strip = coin-booth-strip(mono) + high-contrast + strip-4
- `1920s-flash-powder`: Flash powder night = press-flash(powder) + smoke-haze + glossy-border
- `1920s-sepia-studio`: Sepia studio = cabinet-card(silver) + sepia-tone + folder-oval
- `1920s-oil-colored`: Oil-colored portrait = hand-colored + creamy-oils + soft-oval

**1930s**
- `1930s-glamour`: Studio glamour = glamour-studio + butterfly-light, retouch + white-border
- `1930s-press-flash`: Press flashbulb = press-flash + hard-flash + crop-marks or halftone
- `1930s-deckled-snapshot`: Deckled snapshot = box-snapshot(pan) + deckle-edge + lab-date
- `1930s-first-slide`: First color slide = color-slide(warm) + saturated + mount-white
- `1930s-selenium`: Selenium portrait = glamour-studio + selenium-cool-tone

**1940s**
- `1940s-glamour-low-key`: Low-key glamour = glamour-studio + rim-heavy, low-key-bg
- `1940s-headline`: Front page = press-flash + newsprint-halftone + caption-slip
- `1940s-wartime-snapshot`: Wartime snapshot = box-snapshot + deckle + album-corners, white-ink caption
- `1940s-early-color`: Early color print = mid-century-color-print(fresh) + soft-pastel + deckle
- `1940s-booth`: Booth strip = coin-booth-strip + chemical-streaks

**1950s**
- `1950s-holiday-slide`: Holiday slide = color-slide(warm) + saturated-red + mount-date, projector
- `1950s-first-instant`: First instant = peel-apart-instant(sepia/black and white) + rough-edges
- `1950s-family-print`: Family color print = mid-century-color-print + magenta-fade + deckle, lab-date
- `1950s-backyard-square`: Backyard square = box-snapshot(square) + glossy + white-border
- `1950s-studio-portrait`: Studio portrait = glamour-studio(soft) + hand-tint-light

**1960s**
- `1960s-faded-magenta`: Faded magenta print = mid-century-color-print + magenta-heavy + straight-border, lab-date
- `1960s-flashcube-party`: Flashcube party = cartridge-square + flash-cube + rounded-corners
- `1960s-peel-color`: Peel-apart color = peel-apart-instant(color) + reagent-edges
- `1960s-cool-slide`: Cool slide = color-slide(cool) + cyan-fade + mount-plastic
- `1960s-color-booth`: Color booth strip = coin-booth-strip(color) + strip-4

**1970s**
- `1970s-faded-family`: Faded family print = warm-seventies-print + amber + silk-texture, album-glare
- `1970s-instant-frame`: Instant square = instant-square-frame(golden) + bloom + white-frame, caption
- `1970s-pocket-grain`: Pocket grain = pocket-cartridge + heavy-grain + rounded-corners
- `1970s-school-mottled`: School portrait = school-portrait + mottled-brown + folder
- `1970s-flashcube-square`: Flashcube square = cartridge-square + orange-fade

**1980s**
- `1980s-flash-date`: Flash and date stamp = flash-date-stamp + red-eye + date-orange
- `1980s-laser-portrait`: Laser portrait = school-portrait(laser) + yearbook-grid
- `1980s-instant-party`: Instant flash party = instant-square-frame(1981 flash) + direct-flash + marker-caption
- `1980s-disposable-first`: First disposable = single-use-flash(100) + falloff + no stamp
- `1980s-camcorder`: Camcorder pause = camcorder-still + OSD-REC (bonus)

**1990s**
- `1990s-disposable-party`: Disposable party = single-use-flash(800) + light-leak + grain
- `1990s-toy-xpro`: Toy camera cross-process = toy-compact-xpro + vignette-extreme + sprockets
- `1990s-panorama`: Panorama print = three-format-film(P) + index-sheet
- `1990s-sticker-booth`: Sticker booth = sticker-booth + brighten + frame-hearts, doodles
- `1990s-yearbook-blue`: Yearbook blue = school-portrait(mottled-blue) + yearbook-grid
- `1990s-date-stamp`: Point-and-shoot stamp = flash-date-stamp(400) + date-orange `'97`

---

## 3. Reusable building blocks

**Recorders (16):** `heliograph-plate`, `mirror-plate`, `paper-negative-salt`, `glass-positive`, `iron-plate`, `visiting-card` (albumen studio), `cabinet-card` (studio large plate), `stereo-twin`, `platinum-print`, `pictorialist-soft-lens`, `round-snapshot`, `box-camera`, `photo-postcard`, `starch-color-plate`, `coin-booth`, `press-flash-4x5`, `glamour-8x10`, `color-slide-warm`, `color-slide-cool`, `color-neg-print`, `peel-apart-instant`, `instant-integral-golden`, `instant-integral-flash`, `cartridge-126`, `pocket-110`, `compact-af-35`, `single-use`, `toy-compact`, `three-format`, `sticker-booth`, `camcorder`. These are the 16 stops plus their variants.

**Filters (look and grade):**
- **Spectral:** `blue-sensitive` (pre-1906; AI), `orthochromatic`, `panchromatic`.
- **Toning:** `warm-brown-salt`, `albumen-purple-brown`, `sepia-tone`, `selenium-cool`, `gold-tone`, `platinum-neutral`, `palladium-warm`, `cyanotype-blue`, `gum-pigment` (sepia, red chalk, blue-grey, olive).
- **Color:** `hand-tint` (blush, partial, full), `gilding`, `starch-dot-grain`, `warm-slide`, `cool-slide`, `magenta-fade`, `cyan-green-fade`, `amber-70s`, `instant-golden`, `instant-teal-shadow`, `cross-process`, `fluorescent-green`, `high-key-brighten`.
- **Optics:** `soft-focus-glow`, `petzval-swirl`, `fixed-focus-edge-blur`, `vignette-dark`, `vignette-white-oval`, `barrel-distortion`, `fisheye`, `long-exposure-blur`.
- **Light (AI):** `butterfly-light`, `rim-light`, `direct-flash`, `flash-falloff`, `hard-flash-shadow`, `squint-sun`.
- **Texture:** `grain-fine`, `grain-coarse`, `halftone`, `low-res-video`, `interlace`.

**Overlays (frames, borders, stamps, damage):**
- **Cases:** `case-velvet-{red,green,purple}`, `case-molded`, `mat-{oval,octagon,nonpareil}`, `preserver`, `paper-sleeve-oval`, `gem-album`, `snipped-corners`.
- **Cards:** `card-cdv-{cream,colored}`, `mount-cabinet-{cream,black-gilt,maroon}`, `embossed-name` (user text), `printed-back`, `stereo-card-{buff,grey,yellow,orange}`, `layered-mount`, `deep-mat`, `postcard-back`, `glass-tape-label`, `slide-mount` (date text), `projector-screen`, `lightbox`.
- **Borders:** `circle-mask`, `white-border`, `deckle-edge`, `rounded-corners`, `instant-white-frame` (caption text), `peel-apart-edge`, `strip-4`, `sticker-grid`, `sprocket-border`, `format-crop-{C,H,P}`, `index-sheet`, `yearbook-grid` (name text), `wallet-sheet`, `folder-oval`.
- **Stamps:** `lab-date-margin`, `date-stamp-orange`, `camcorder-osd`, `scratched-caption`, `handwriting-back`, `marker-caption`, `crop-marks`, `caption-slip`.
- **Damage:** `tarnish-halo`, `silver-mirroring`, `foxing`, `crackle`, `rust`, `backing-flake`, `scratches`, `dust`, `light-leak`, `chemical-streaks`, `album-glare`, `silk-texture`, `crease`, `corner-wear`.
- **Booth graphics:** `frame-cute-{hearts,stars,flowers}`, `stamps-cute`, `doodle-pen`.

**Pricing split:** a user-mixed result costs about one AI edit (recorder light, tonality, wardrobe). Everything else is a free code layer, stacked as AI base, then LUT, then grain and optics, then damage, then frame and stamp. Text (dates, captions, studio names) is always rendered in code, never by the model.

---

## 4. What reads instantly, and what trends revive

**Most iconic for marketing (recognized in under a second):**
1. **The instant white frame with handwriting.** The single most recognized analog look; its develop-from-grey animation is a perfect reel moment.
2. **The orange date stamp with flash and red-eye.** It says "1980s and 1990s" instantly, with a custom date as the hook ("put your birthday on it").
3. **The disposable flash with falloff.** The current number-one Gen Z film look (photo dumps, #DisposableCamera).
4. **The cased mirror plate or iron plate.** "Civil War portrait of you". The serious face plus the case and rust reads as 1800s at once. The wet-plate revival keeps it fresh.
5. **The four-frame booth strip.** Shareable and vertical (a 9:16 fit). The photo booth turned 100 in 2025–26, with exhibitions and press.
6. **The laser school portrait.** A meme with a known online revival.
7. **The faded magenta 1960s print and the warm 1970s amber.** Each reads as "parents' album".
8. **Studio glamour.** A flattering look, which matters for retention: people share pictures where they look good.

**Trends now (2024–26):**
- The disposable and point-and-shoot film look and photo dumps. Fujifilm marks the single-use camera's 40th anniversary in 2026 with new single-use models, so the 1986 look has timely press.
- Instant film nostalgia and its "frame plus caption" social format.
- The digicam and early-2000s flash look; it borders the digital brief and is the same flash grammar.
- Analog photo booths (centennial exhibitions) and sticker booths (the Y2K and Japanese-cute aesthetic revival).
- VHS and camcorder overlays, a perennial filter.
- The wet-plate collodion revival (event booths offering tintypes).
- Cross-process and toy-camera looks are dated as a 2010s filter style but recognizable.

**Product notes:**
- Fit the main screen (photo, timeline, presets) above the fold.
- Show presets as **generated examples**, not text chips: one demo per preset first (`DEMOS=1`).
- The best-known looks are mostly code layers (LUT, grain, frame, stamp). So:
  - offer a free live preview while dragging the timeline, using code only;
  - spend the paid AI edit only on "Develop", where it adds the relighting, the blue sensitivity, the era wardrobe and the backdrop.

**Brand and trade-dress cautions:**
- Do not copy the rainbow stripe or the exact frame proportions of the instant brand.
- Do not draw maker names on slide mounts or film edges; use generic text.
- Keep the Soviet camera name, the booth and sticker trademarks, and the maker names in notes only.

**Sources (beyond those in each stop):**
- https://www.loc.gov/pictures/collection/dag/medium.html
- https://www.collectorsweekly.com/photographs/tintypes
- https://www.lacma.org/node/40395
- https://collections.eastman.org/objects/49853/no-1-kodak-camera
- https://www.nationalgeographic.com/culture/article/150131-pictures-autochrome-color-photography-history-people-culture
- https://hnoc.org/node/1598
- https://www.digitalcameraworld.com/features/kodak-instamatic-a-brief-history-of-the-best-selling-camera-that-shot-the-swinging-sixties
- https://www.insidehook.com/article/internet/why-are-young-people-using-disposable-cameras
- https://atlasobscura.com/articles/analog-photo-booth-disappearing-maintenance-film
- https://soranews24.com/2021/08/19/a-history-of-japanese-schoolgirls-purikura-sticker-booth-trends/
- https://fstoppers.com/film/aps-forgotten-film-format-war-1990s-903761
- https://www.stereoscopy.com/faq/stereographdating.html
- https://www.digitalcameraworld.com/cameras/film-cameras/kodaks-fling-failed-while-fujifilms-quicksnap-conquered-the-world-but-the-first-disposable-camera-actually-dates-back-160-years

**Where sources disagree:**
- **Photo booth debut:** 1925 or 1926.
- **Sticker booth launch:** February or July 1995.
- **End of the Soviet compact's production:** 1994 or 2005.
- **First flashbulb:** 1925 or about 1929–30.
- **Unverified (from memory):** two figures in this report were not checked by a source: the end of the deckled-edge print period and the about 4 million grains per square inch figure for the starch plate. Check both before using them in marketing copy.