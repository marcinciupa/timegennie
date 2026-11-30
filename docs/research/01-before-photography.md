# Time Machine research: before photography (c. 51,000 BCE to 1830)

All names below follow the brand-free rule: no artist, work or person names appear in display names or prompts. Real names appear only in the source notes, and only where a source needs them. Hex values are approximations of each pigment as it looks on a surviving piece, not lab values. Dates use negative numbers for BCE.

---

## 1. Timeline overview and spacing

**The problem:** the span is about 52,000 years, and 34 of the stops below fall after 3000 BCE. On a linear slider, everything after cave painting would sit in the last ~9% of the track.

**Options:**
- **Pure log scale** (x ∝ log(1840 − year)). It is smooth, but the 1400–1830 stretch (12 stops) gets about as much track as 45,000–3000 BCE. It also feels arbitrary to users, and centuries get unequal room.
- **Era bands (recommended).** Split the slider into named bands of roughly equal width, so each band gets about the same thumb travel. Time runs linearly inside each band, and the thumb snaps to stops with a light detent. The bands show as labeled segments under the track. Band widths can also be weighted by stop count, which still reads as fair.

**Proposed bands for this brief** (the sibling brief on photography continues from 1830):

| Band | Years | Stops | Suggested share of track |
|---|---|---|---|
| Prehistory | −51,200 to −3200 | cave, handprint, rock-art (late) | 10% |
| Ancient Near East and Egypt | −3200 to −700 | Egyptian painting, Egyptian relief, Mesopotamian relief | 10% |
| Classical Antiquity | −700 to 400 | black-figure, red-figure, Roman fresco, Fayum, mosaic | 15% |
| Middle Ages | 400 to 1400 | Byzantine icon, Byzantine mosaic, illuminated manuscript, Bayeux-style embroidery, stained glass, Chinese silk | 17% |
| Renaissance (global) | 1400 to 1600 | tempera profile, Northern oil, sfumato oil, woodcut/engraving, Persian/Mughal miniature | 18% |
| Baroque and Enlightenment | 1600 to 1785 | Baroque oil, Dutch oil, portrait miniature, silhouette, pastel, ukiyo-e, camera obscura | 18% |
| Revolution and Romantic dawn | 1785 to 1830 | physionotrace, camera lucida, Neoclassical oil, Romantic oil, lithography | 12% |

**Parallel traditions:** East Asian, Persian and Mughal stops overlap in time with European ones. Two ways to handle that: (a) put them on a second lane, or (b) add a "region" toggle (Europe / Asia / Africa and the Middle East) that swaps which stop a given year lands on. The second approach also answers the Eurocentrism risk (see section 4).

---

## 2. The stops

Each stop uses the same field order. **id, name, dates, region** / **medium** / **technique** / **palette** / **depiction** / **aging** / **settings** / **dress** / **prompt** / **icon** / **sources**.

**Shared prompt suffix** for every stop: "Keep the person's facial structure, eye shape, nose, mouth, skin tone and identity unchanged; only the medium, clothing and setting change. No text, no signatures, no logos, no frame unless asked."

### PREHISTORY

**1. `cave-ochre`: Cave Painting**, −51,200 to −10,000. Sulawesi, Borneo, Iberia, France.
- **Medium:** limestone cave wall or ceiling.
- **Technique:** pigment applied with fingers, pads, chewed-twig brushes, or blown through a tube. Outlines are often drawn in charcoal, and the bulge of the rock is used as volume. The oldest known dated figurative scene is a Sulawesi pig with three human-like figures, at least 51,200 years old (U-series dating on calcite over the paint). Chauvet dates to about 36,000 years ago and Lascaux to about 17,000 to 15,000 BCE.
- **Palette:**
  - red ochre (hematite) #9E3B22
  - yellow ochre (goethite) #C8913A
  - manganese oxide black #2B2522
  - charcoal #1C1A19
  - kaolin/calcite white #E6DCCB
  - limestone wall #D8C3A0
- **Depiction:** humans were rare and schematic: stick-like or therianthropic, shown in profile or frontal, with no facial detail. Animals are naturalistic. For the app, "you" becomes a simplified ochre figure-portrait with the face kept recognizable but rendered in broad ochre strokes, flat, on bumpy rock.
- **Aging:** calcite crust ("popcorn" speleothem), flaking, mineral bloom, faded patches, rock cracks, and water streaks.
- **Settings:**
  - surface: wall / ceiling / rock shelter
  - light: torchlit / daylight
  - preservation: vivid / faded under calcite
- **Dress:** furs, hide wraps, bone or shell beads, ochre body paint, loose hair.
- **Prompt:** "Transform this portrait into a prehistoric cave painting: the person rendered in red and yellow ochre and charcoal outlines, finger-and-pad strokes, flat with no shading, painted directly on uneven limestone that bulges through the image, torchlit, faint calcite crust and flaking, simple hide garment and bead necklace."
- **Icon:** a bison silhouette, or a spray-stencil hand.
- **Sources:** https://news.griffith.edu.au/2024/07/04/cave-painting-in-indonesia-is-the-oldest-known-picture-story/ · https://archeologie.culture.gouv.fr/lascaux/en/raw-materials

**2. `ochre-handprint`: Stencil Handprints**, −45,000 to −8000. Worldwide.
- **Technique:** a hand is held against rock and pigment is spat or blown around it, leaving a negative stencil. This is the earliest "signature" or self-image.
- **Palette:** red ochre #A43E26, mulberry ochre #6E2A24, black #262220, rock #CDB592.
- **Depiction:** works best as a variant or frame of stop 1. The portrait is painted on the wall surrounded by stencil hands, or the face sits inside a stencil halo of sprayed ochre.
- **Aging:** soft spray edge, speckle, rock pitting.
- **Settings:** hand count (1/5/many); spray color (red/mulberry/white).
- **Prompt:** "Prehistoric rock wall where the person's face is painted in ochre and surrounded by negative stencil handprints made by blowing red pigment around hands, soft speckled spray edges, pitted limestone, faded and weathered."
- **Icon:** an open hand.
- **Sources:** https://pmc.ncbi.nlm.nih.gov/articles/PMC11269172

**3. `rock-art-shelter`: Rock Shelter Painting (late)** (optional), −10,000 to −3000. Sahara, southern Africa, Levantine Spain.
- **Depiction:** livelier human figures (dancers, herders) in elongated silhouettes, in ochre and white on sandstone. It offers a less Eurocentric prehistory variant.
- **Palette:** #8C3A24 / #D9A05B / #F0E8D8 / #3A2E28 / sandstone #C79A6B.
- **Icon:** a running figure.
- **Note:** some sites are sacred to living communities (San, Aboriginal Australian). Keep it generic and never copy specific motifs. See section 4.

### ANCIENT NEAR EAST AND EGYPT

**4. `egyptian-wall`: Egyptian Wall Painting**, −2600 to −30. Nile valley.
- **Medium:** dry plaster (secco) over mud or gypsum, in tombs.
- **Technique:** a red-string grid was snapped onto the wall, the drawing was drafted in red and corrected in black, then filled one flat color at a time. The figure followed a canonical grid of 18 squares hairline-to-sole, later 21.
- **Palette:**
  - Egyptian blue (synthetic calcium copper silicate) #1F5C99
  - malachite or Egyptian green #3E8A63
  - red ochre #A8442A
  - yellow ochre #D4A04A
  - orpiment yellow for gold, New Kingdom #E4B33A
  - gypsum white #EFE8D8
  - carbon black #1E1B18
- **Depiction:** composite view: head in profile, eye frontal, shoulders frontal, legs in profile. Flat color with crisp dark outlines and no shadow. Skin tone was gendered by convention (men red-brown, women yellow-ochre); **do not apply this to users** (see risks). Hierarchy of scale.
- **Aging:** faded blue turned green-grey, flaking plaster, salt bloom, missing patches, soot.
- **Settings:**
  - surface: tomb wall / papyrus
  - preservation: fresh / faded / fragment
  - framing: with hieroglyph-like border (purely decorative pattern, no legible text)
- **Dress:** white linen sheath or kilt, broad beaded collar, kohl-lined eyes, straight black wig with bangs, gold armlets.
- **Prompt:** "Recreate as an ancient Egyptian tomb wall painting: the person shown in strict profile with a frontal eye, flat areas of Egyptian blue, ochre and malachite green with crisp dark outlines, no shading, white linen garment, beaded broad collar, black bobbed wig, kohl eyeliner, on plaster with faded, flaking edges. Keep the person's natural skin tone."
- **Icon:** a profile eye (generic almond eye, not the Eye of Horus).
- **Sources:** https://edu.rsc.org/resources/egyptian-materials-and-pigments/1621.article · https://australian.museum/learn/cultures/international-collection/ancient-egyptian/the-painter-in-ancient-egypt/

**5. `egyptian-relief`: Painted Sunk Relief**, −2600 to −30.
- **Technique:** the same conventions as stop 4, but carved in limestone or sandstone with low or sunk relief, often with paint traces surviving.
- **Palette:** limestone #DCCDB0, shadow #8E7D63, paint-trace blue #3B6E9C, red #A64B33.
- **Aging:** chisel marks, chipped noses (a common feature of surviving reliefs), worn paint.
- **Settings:** paint (full/traces/bare stone); light (raking sun/flat).
- **Prompt:** "…carved as a sunk relief in sandstone, strict profile, raking sunlight casting crisp shadows in the carved outline, traces of faded blue and red paint, weathered stone grain."
- **Icon:** a chisel.

**6. `assyrian-relief`: Mesopotamian Palace Relief**, −900 to −600. Assyria.
- **Medium:** gypsum alabaster orthostat slabs.
- **Technique:** low relief, originally painted. Dense patterning.
- **Palette:** alabaster #D7CFC0, grey veining #9C978C, red trace #9A3D2C, black trace #2A2725, blue trace #3E5E86.
- **Depiction:** strict profile, large frontal-looking eye, tightly curled rows of beard and hair, heavy musculature, fringed robes. Rigid and ceremonial.
- **Dress:** long fringed robe, rosette armbands, rosette headband or fez-like cap, earrings, combed spiral curls.
- **Aging:** cracked slab seams, burn darkening, chipping.
- **Settings:** stone (pale / fire-darkened); beard styling (on/off, so the stop works for everyone).
- **Prompt:** "Carve the person as an ancient Mesopotamian palace relief in pale gypsum stone: strict profile, large almond eye, hair (and beard if present) rendered as rows of tight carved spiral curls, fringed robe with rosette bands, shallow relief with crisp edges, cracked slab seam and faint red paint traces."
- **Icon:** a rosette.
- **Sources:** https://www.metmuseum.org/essays/assyria-1365-609-b-c

### CLASSICAL ANTIQUITY

**7. `black-figure`: Black-Figure Pottery**, −700 to −480. Greece (Corinth, Athens).
- **Technique:** figures painted in refined clay slip that fires black. Details are incised through to the orange clay; added purple-red and white. Three-stage firing (oxidizing, reducing, reoxidizing).
- **Palette:** clay orange #C9733F, gloss black #1B1714, added red #7E2E25, added white #EDE3D1, incision line #D88A55.
- **Depiction:** silhouette in profile, a frontal eye on a profile face, incised hair and drapery. Women's skin was conventionally white (optional).
- **Aging:** chipped rim, worn gloss, repaired breaks (glued shards with gaps), encrustation.
- **Settings:**
  - vessel: amphora / cup tondo / flat panel
  - condition: intact / mended shards
  - added-white skin: on / off (default off, keep natural mapping)
- **Dress:** chiton or himation with incised folds, fillet headband, long braided hair or short beard.
- **Prompt:** "Render the person as a black-figure painting on an ancient Greek vase: glossy black silhouette in profile on orange terracotta, fine lines incised through the black to show hair, eye and drapery folds, touches of dark red and white, curved vessel surface, chipped and mended."
- **Icon:** an amphora.

**8. `red-figure`: Red-Figure Pottery**, −530 to −300. Athens, South Italy.
- **Technique:** the reverse of black-figure: the background is painted black and the figures are left in clay color, with detail in brushed relief lines and dilute glaze washes (invented in Athens c. 530 BCE).
- **Palette:** #C46A3A, #E39A63 (dilute wash), #17130F, #EDE0C8.
- **Depiction:** more natural three-quarter views and foreshortening become possible. Profile still dominates, and the eye is drawn correctly in profile after about 480 BCE.
- **Settings:** vessel (cup interior tondo, round, great for a portrait / amphora / krater); condition.
- **Dress:** the same as black-figure, plus a himation over the shoulder and a laurel wreath.
- **Prompt:** "…red-figure Greek vase painting: the person in warm terracotta against a glossy black background, fine black relief lines for features and drapery, diluted golden-brown washes for hair and muscle, shown in profile inside the round tondo of a drinking cup, meander border, ancient wear."
- **Icon:** a round cup tondo with a meander ring.
- **Sources:** https://www.metmuseum.org/essays/athenian-vase-painting-black-and-red-figure-techniques

**9. `roman-fresco`: Roman Fresco**, −100 to 79 (Pompeian styles; continues to c. 400).
- **Technique:** true fresco on wet lime plaster, burnished. Portrait roundels and imagines.
- **Palette:** cinnabar or Pompeian red #A3302A, yellow ochre #D3A048, Egyptian blue #3A6EA5, green earth #7B8A5A, carbon black #22201E, lime white #F1EBDD.
- **Depiction:** naturalistic, three-quarter view, modeled with light and shade, large eyes, and often holding a stylus and wax tablet or a scroll (a known Pompeii couple-portrait pattern).
- **Aging:** volcanic-ash staining, plaster loss in islands, fine crack web, faded cinnabar darkened to brown.
- **Settings:** background (Pompeian red / black panel / garden); format (roundel / wall panel); preservation (fresh / excavated).
- **Dress:** tunic and toga or palla in white, saffron or red; hair in a center part with curls (women), short cropped (men); gold earrings.
- **Prompt:** "Make it a Roman wall fresco: the person in three-quarter view, painted in quick confident brushwork on lime plaster, modeled with soft light, Pompeian red background panel, holding a stylus to the lips, tunic and draped mantle, excavated look with crack network and missing plaster islands."
- **Icon:** a column with a red panel.
- **Sources:** https://www.metmuseum.org/essays/roman-painting

**10. `fayum-portrait`: Mummy Portrait (Encaustic)**, 30 to 300. Roman Egypt.
- **Medium:** thin linden or lime wood panel (sometimes linen), bound into the mummy wrappings.
- **Technique:** encaustic (hot pigmented beeswax applied with brush and spatula, leaving thick, directional, glossy strokes) or animal-glue tempera. Wafer-thin gold leaf on wreaths and jewelry.
- **Palette:**
  - lead white #EDE4D3
  - yellow ochre #C79A52
  - red ochre/hematite #8F3A27
  - madder lake #8B2E3E
  - carbon black #1F1B19
  - gold leaf #C9A24B
  - grey-green ground #6F735E
- **Depiction:** **this is the closest ancient thing to a photo.** Frontal to slight three-quarter bust, large dark eyes with catchlights, naturalistic skin modeling, a direct gaze, and a plain neutral background.
- **Aging:** cracked panel along the grain, cut-down top corners (shaped to fit the wrappings), wax bloom, missing flakes, linen fragments at the edges.
- **Settings:**
  - binder: encaustic (glossy, thick) / tempera (matte, hatched)
  - gilding: none / wreath / full gold
  - condition: intact / cracked panel
- **Dress:** tunic with a dark clavus stripe, mantle; pearl or gold earrings, necklace; men short curls and beard; women center-parted hair or a bun.
- **Prompt:** "Turn this into a Roman-Egyptian mummy portrait in encaustic on a thin wooden panel: frontal bust, large luminous eyes with highlights, thick glossy strokes of colored beeswax modeling the face, warm ochre skin tones true to the person, plain grey-green background, gold-leaf wreath, tunic with a dark stripe, panel cracked along the wood grain, top corners cut."
- **Icon:** an arched panel with two big eyes.
- **Sources:** https://www.getty.edu/publications/mummy-portraits-2/12/ · https://www.metmuseum.org/exhibitions/listings/2000/mummy-portraits

**11. `roman-mosaic`: Roman Floor Mosaic**, −200 to 500.
- **Technique:** opus tessellatum (about 1 cm stone cubes) or the finer opus vermiculatum for faces; mortar bed.
- **Palette:** marble white #E8E2D4, black stone #2C2A28, terracotta #A9573A, ochre limestone #C9A262, green serpentine #5E6F55, grey #8B867D.
- **Depiction:** a portrait bust in a roundel, three-quarter view, shading built from rows of tesserae following the contours (andamento).
- **Aging:** missing tesserae, dips in the floor, worn polish, grout lines.
- **Settings:** tesserae size (fine/coarse); missing tiles (0–30%); border (guilloche/wave).
- **Prompt:** "Rebuild as a Roman stone floor mosaic: the person as a bust in a roundel, made of small matte stone tesserae in white, black, terracotta and ochre, rows of tiles following the contours of the face, guilloche border, some tesserae missing, worn surface."
- **Icon:** a 3×3 tile grid.

### MIDDLE AGES

**12. `byzantine-icon`: Gold-Ground Panel Icon**, 500 to 1453, and to the present in Orthodox tradition.
- **Medium:** wood panel, linen, multiple gesso layers (levkas). Gold leaf on red bole, breathed on and burnished.
- **Technique:** egg tempera in layers from dark to light, finished with a linseed-oil varnish (olifa) that yellows.
- **Palette:** gold leaf #C8A04A, red bole #8C3B2A, ochre flesh base (sankir) #6B5A3A, vermilion #C2402E, lapis/azurite #2E4A8C, lead white #EEE6D2, umber #4A3528.
- **Depiction:** strictly frontal or slight three-quarter; elongated nose, large eyes, small mouth; stylized highlights as white hatching; flat gold background without space; inverse perspective.
- **Aging:** darkened olifa, craquelure, rubbed gold showing red bole, candle soot, worm holes.
- **Settings:**
  - halo: **off by default** (see risks)
  - ground: gold / red / green
  - aging: bright / smoke-darkened
- **Dress:** draped himation and chiton in deep blue or red with gold-line highlights (chrysography), or a veil (maphorion-like).
- **Prompt:** "Paint as a medieval gold-ground panel in egg tempera: frontal bust, solemn calm expression, elongated features with large eyes, skin built from greenish underlayer up to fine white hatched highlights, deep blue and red drapery with gold-line highlights, flat burnished gold-leaf background, no halo, no inscriptions, darkened varnish, fine craquelure, gold rubbed to red bole at the edges."
- **Icon:** an arched panel with a gold field.
- **Sources:** https://www.iconmuseum.org/wp-content/uploads/2024/11/Creation-of-an-Icon.pdf

**13. `byzantine-mosaic`: Gold Wall Mosaic**, 500 to 1300.
- **Technique:** glass tesserae (smalti) and gold-glass tesserae set at slight angles to catch the light.
- **Palette:** gold tessera #D1A93E, smalti blue #1E3F8A, emerald #2F7A5A, crimson #8E2433, flesh stone #D8B49A, white #EEEAE0.
- **Depiction:** frontal, staring, outlined features, flat; a court-portrait feel (ceremonial robes, jewels).
- **Aging:** dark gaps from lost tesserae, uneven glitter.
- **Settings:** shimmer (low/high); ceremony (plain/jeweled).
- **Prompt:** "…a shimmering wall mosaic of glass and gold tesserae, frontal ceremonial bust, outlined features, jeweled collar and pearl-trimmed robe, glittering gold background with uneven angled tiles catching light, some tesserae missing."
- **Icon:** a diamond tessera.

**14. `illuminated-manuscript`: Illuminated Manuscript**, 700 to 1500. Insular, Carolingian, Romanesque, Gothic.
- **Medium:** vellum or parchment.
- **Technique:** gum-arabic or glair-bound pigments, raised and burnished gold on gesso.
- **Palette:** ultramarine (lapis) #1F3F99, vermilion #D23E2C, verdigris #3E8C6E, orpiment/lead-tin yellow #E2B83E, gold #C9A040, parchment #EADBB8, iron-gall ink #2E241C.
- **Depiction:** a figure inside a historiated initial or a miniature in a margin border; outlined, flat-ish, gestural hands, tilted head (Gothic sway); diapered or gold background.
- **Aging:** cockled vellum, flaking gold, rubbed pigment, thumb-darkened corners.
- **Settings:**
  - layout: historiated initial / full-page miniature / margin
  - style: Insular knotwork / Gothic diaper
  - border: ivy vines
- **Dress:** tunic and mantle, wimple or veil, chaperon hood, coif, circlet.
- **Prompt:** "Paint the person as a medieval manuscript illumination on parchment: inside a large decorated initial letter shape (no legible letters), outlined figure, flat ultramarine, vermilion and green, burnished raised gold, diapered background, ivy-vine border, gently tilted head and expressive hands, hooded tunic, cockled vellum and rubbed gold."
- **Icon:** a quill.
- **Sources:** https://www.getty.edu/art/collection (illuminated manuscripts, search "illumination")

**15. `bayeux-embroidery`: Wool Embroidery Frieze**, 1066 to 1300. Northern Europe.
- **Medium:** linen cloth, wool thread dyed with woad (blues), madder (reds) and weld (yellows), with weld over woad for greens; about ten colors.
- **Technique:** stem-stitch outlines, laid-and-couched fill ("Bayeux stitch").
- **Palette:** linen #E3D8BE, madder red #A2462F, weld yellow #C9A54A, woad blue #3E5A7A, dark blue #283A52, sage green #6E7F5C, beige #BFA780.
- **Depiction:** narrative frieze; simple outlined figures in profile or three-quarter; arbitrary colors (a blue horse is fine); hatched fill direction visible.
- **Aging:** faded wool, darkened linen, holes, repairs.
- **Settings:** strip (single figure / frieze with border animals); fade.
- **Dress:** tunic, cloak with brooch, conical helmet with nasal (optional), shaved-back hair.
- **Prompt:** "Stitch the person into a medieval wool-embroidery frieze on linen: outlined in stem stitch, filled with couched wool in madder red, woad blue, weld yellow and sage green, visible thread direction, flat stylized figure with simple tunic and cloak, decorative border strip of stylized beasts, faded and slightly frayed."
- **Icon:** needle and thread.
- **Sources:** https://www.bayeuxmuseum.com/en/the-bayeux-tapestry/discover-the-bayeux-tapestry/tapestry-or-embroidery/

**16. `stained-glass`: Gothic Stained Glass**, 1140 to 1530.
- **Technique:** pot-metal colored glass cut and joined with lead cames; dark vitreous paint for features fired on; silver stain (yellow) from about 1300; grisaille panels.
- **Palette:** cobalt blue #1D3F96, ruby red (flashed) #A11E2C, emerald #2C7A4A, silver-stain yellow #E5B53A, murrey purple #6A2E5A, lead black #1A1A1A, clear grisaille #D9DCCB.
- **Depiction:** frontal or three-quarter, heavy black lead outlines across the figure, painted features in trace lines, glowing backlight.
- **Aging:** corrosion pitting, crizzled darkened glass, mending leads, cracked panes.
- **Settings:** light (sunlit glow / overcast); shape (lancet / rose roundel); lead density.
- **Dress:** mantle, crown-less circlet or veil, simple tunic.
- **Prompt:** "Rebuild the portrait as a Gothic stained-glass window panel: deep cobalt blue, ruby red and emerald pot-metal glass joined by thick black lead lines, face and hair painted in dark trace lines on pale glass, silver-stain yellow accents, backlit glow, pointed lancet shape, slight corrosion pitting."
- **Icon:** a pointed lancet window.
- **Sources:** https://www.metmuseum.org/toah/hd/glas/hd_glas.htm

**17. `chinese-silk`: Ink and Color on Silk**, 700 to 1830. China; equivalents in Korea and Japan.
- **Medium:** silk or paper scroll, mounted.
- **Technique:** fine "iron-wire" or "gossamer" ink outline, mineral pigments (malachite, azurite, cinnabar, lead white), washes; seals in vermilion (**avoid legible seals or text**).
- **Palette:** aged silk #C9B48A, ink black #232020, cinnabar #B2392A, malachite #4E8A6A, azurite #3E5C8C, lead white #E6DFCC.
- **Depiction:** formal ancestor portraits (Ming/Qing) were frontal, symmetrical, seated in a chair, faces realistic, robes flat and patterned. Scholar portraits were three-quarter and in a landscape.
- **Aging:** silk darkened to tea brown, fine vertical cracks from rolling, worm holes, flaking white.
- **Settings:**
  - format: hanging scroll / album leaf
  - pose: formal frontal seated / scholar in landscape
  - silk age: fresh / tea-dark
- **Dress:** loose robe with wide sleeves, sash, official-style hat (generic), hair in topknot, or women's high bun with hairpins.
- **Prompt:** "Paint as a classical East Asian portrait in ink and mineral color on silk: fine even ink outlines, delicate washes on the face, realistic features, flat patterned robe with wide sleeves, seated frontally on a carved chair, plain background, aged tea-brown silk with fine vertical creases, no writing or seals."
- **Icon:** a hanging scroll.
- **Sources:** https://smarthistory.org/portraits-shi-wenying-lady-guan · https://art.nelson-atkins.org/objects/24787/ancestor-portrait-of-a-court-lady

### RENAISSANCE (global)

**18. `persian-miniature`: Persian Miniature**, 1300 to 1650.
- **Medium:** burnished paper.
- **Technique:** opaque watercolor (gum-bound), gold.
- **Palette:** lapis #2A47A8, vermilion #D2452F, malachite #3F9A6C, gold #CFA54A, lead white #F1EADB, pink madder #D98A8F, apricot #E6B26A.
- **Depiction:** slender figures, round moon faces, three-quarter view, almond eyes, no cast shadow, high-horizon jewel-toned gardens, patterned carpets.
- **Aging:** flaking lead white darkened to grey, worm tracks, trimmed margins, gold-sprinkled borders.
- **Settings:** setting (garden / pavilion); border (gold-flecked margin).
- **Dress:** turban or cap, long coat with sash, embroidered robe, slim shoes.
- **Prompt:** "Paint as a Persian-style miniature in opaque watercolor on burnished paper: slender figure in three-quarter view with almond eyes, no shadows, jewel-bright lapis, vermilion and green, flowering garden with patterned carpet and high horizon, gold-flecked margin, turban or cap and embroidered robe."
- **Icon:** a cypress tree.

**19. `mughal-miniature`: Mughal Court Portrait**, 1560 to 1800. India.
- **Technique:** opaque watercolor on wasli (layered handmade paper) burnished on stone; Indian yellow, indigo, lead white, lampblack, gold, sometimes beetle-wing.
- **Palette:** Indian yellow #E3A72F, indigo #2A3A6A, vermilion #C93E2F, gold #C9A13F, lead white #EEE6D3, celadon ground #9DB59A, sky #A9C2D6.
- **Depiction:** **strict profile** portrait standing or holding a flower or jewel, highly naturalistic face, plain colored or green background, ornate border (hashiya).
- **Settings:** background (plain green / sunset sky); border (floral gold margin); pose (standing / holding a flower).
- **Dress:** jama (side-tied long coat), patka sash, turban with plume, pearls; women's veil (odhni), jewelry.
- **Prompt:** "Recreate as an Indian court portrait miniature in opaque watercolor on burnished paper: the person in strict profile, finely detailed naturalistic face, holding a flower, long white side-tied coat with patterned sash, turban or veil with pearls, plain soft green background, gold floral border, delicate brushwork."
- **Icon:** a flower held in profile, or a lotus.
- **Sources:** https://asiasociety.org/node/13216

**20. `tempera-profile`: Early Renaissance Profile on Panel**, 1430 to 1500. Italy.
- **Technique:** egg tempera on gessoed poplar, fine hatching; profile derived from portrait medals.
- **Palette:** lead white #EEE5D0, vermilion #C9452E, azurite sky #5C7EA8, terre verte underpaint #7C8A62, ochre #C8A060, gold brocade #C0973E.
- **Depiction:** **strict profile**, bust-length, crisp outline, porcelain skin, dark plain or blue-sky background with a distant landscape; jewels and brocade detailed.
- **Aging:** craquelure, abraded glazes showing green underlayer in shadows, panel warp.
- **Settings:** background (dark / sky landscape); headdress (plucked forehead and pearls / red cap).
- **Dress:** brocade sleeve gown, pearl net, high-plucked hairline, or a red cappuccio for men.
- **Prompt:** "Paint the person as an early Renaissance profile portrait in egg tempera on wood: strict side profile, bust-length, crisp contour, smooth pale-lit skin true to the person's tone, brocade gown and pearl hair net or red hood, against a blue sky with a tiny distant landscape, fine hatching, light craquelure."
- **Icon:** a profile head in a medallion.

**21. `northern-oil`: Northern Renaissance Oil**, 1420 to 1560. Flanders, Germany.
- **Technique:** thin oil glazes on chalk-ground oak panel; microscopic detail, luminous.
- **Palette:** lead white #EFE6D3, vermilion #B8382A, red lake glaze #7A1F2A, ultramarine #24418F, copper resinate green #2F5E3E, bone black #1A1817, umber #4D3A2A.
- **Depiction:** **three-quarter view** (the turn from profile), dark background, hands resting on a ledge (a parapet), meticulous textures (fur, wrinkles, reflections in eyes).
- **Aging:** fine net craquelure, yellowed varnish, a darkened green.
- **Settings:** background (black / window landscape); headwear (chaperon / white starched headdress).
- **Dress:** dark fur-trimmed gown, chaperon turban, white linen wimple.
- **Prompt:** "…a fifteenth-century Flemish-style oil on oak panel: three-quarter view, black background, hands on a stone ledge, transparent glazes, minutely detailed skin, fur trim and reflected window light in the eyes, red cloth turban-hood or starched white headdress, fine craquelure and warm aged varnish."
- **Icon:** a small convex mirror.
- **Sources:** https://www.metmuseum.org/essays/early-netherlandish-painting

**22. `sfumato-oil`: High Renaissance Oil (Sfumato)**, 1490 to 1530. Italy.
- **Technique:** oil on poplar panel; sfumato (smoky, edgeless transitions), pyramidal composition, atmospheric blue landscape.
- **Palette:** #3F3424 umber, #7B6A44 green-brown glaze, #D9B98E flesh, #5E7480 hazy blue, #1E1A15 shadow.
- **Depiction:** half-length three-quarter, hands folded, soft enigmatic expression, dreamy landscape; strong yellowed varnish typical of survivors.
- **Settings:** varnish (cleaned / yellowed); landscape (hazy mountains / dark).
- **Prompt:** "…a High Renaissance oil on panel: half-length, three-quarter turn, hands folded, smoky sfumato blending with no hard edges, soft calm expression, misty blue-green imaginary landscape behind, dark simple gown with gathered neckline and sheer veil, warm yellowed varnish and fine cracks."
- **Icon:** a soft gradient circle (smoke).

**23. `woodcut-engraving`: Woodcut and Engraving**, 1430 to 1830 (peak 1490 to 1530). Germany, Netherlands, Italy.
- **Technique:**
  - woodcut: relief, bold black lines carved from the plank
  - engraving: burin on copper, swelling lines, cross-hatching, dot-and-lozenge flesh
- **Palette:** black ink #141210, laid paper #EDE3CC, foxing #B58A55, optional sepia #5A4030.
- **Depiction:** three-quarter bust, dense parallel hatching following form, often in an oval or with a tablet (**leave blank, no text or monogram**).
- **Aging:** foxing spots, chain lines in paper, plate-mark border, worn plate weakening lines.
- **Settings:** technique (bold woodcut / fine engraving / etching); hand-coloring (none / light watercolor).
- **Dress:** flat beret or cap, fur collar, pleated shirt, long curled hair.
- **Prompt:** "Engrave the person as a Renaissance copperplate print: black ink on cream laid paper, the face modeled entirely with swelling burin lines and cross-hatching that follow the form, three-quarter bust, flat beret and fur collar, visible plate mark and light foxing, no text or monogram."
- **Icon:** a burin, or a cross-hatch square.

### BAROQUE AND ENLIGHTENMENT

**24. `baroque-oil`: Baroque Chiaroscuro Oil**, 1600 to 1700. Italy, Spain, Flanders.
- **Technique:** oil on canvas, dark red-brown ground; tenebrism (a single strong side light, deep black shadows).
- **Palette:** red-brown ground #4A2A1C, lead white #EADBC2, vermilion #B23A28, ochre #B8893F, bone black #141110, lake #6E1E22.
- **Depiction:** half-length, dramatic turn, raking light from upper left, face emerging from darkness, loose impasto highlights.
- **Aging:** darkened ground "sinking in" the shadows, canvas weave texture, linear craquelure, yellow varnish.
- **Settings:** light intensity (soft / tenebrist); drama (calm / theatrical gesture).
- **Dress:** white lace collar, slashed doublet or satin gown, pearl drop.
- **Prompt:** "Paint as a Baroque oil on canvas with dramatic chiaroscuro: a single strong light from the upper left carving the face out of near-black shadow, warm red-brown ground showing through, thick white highlights, satin and lace collar, canvas weave and aged varnish."
- **Icon:** a candle flame.

**25. `dutch-golden-age`: Dutch Golden Age Portrait**, 1620 to 1680.
- **Technique:** oil on canvas or panel; warm grey ground, soft window light, either loose bravura brushwork or smooth finish.
- **Palette:** black silk #1B1918, millstone ruff white #EDE8DC, warm grey #7B7466, flesh #D7AE8E, ochre #B58A44, olive shadow #4E4A35.
- **Depiction:** three-quarter, sober black clothing with large white ruff or flat collar, plain warm background, or a pearl-earring-style turban study (keep generic).
- **Settings:** collar (millstone ruff / falling band); light (window / studio); finish (smooth / loose).
- **Prompt:** "…a seventeenth-century Dutch oil portrait: three-quarter view, soft window light from the left, warm grey-olive plain background, sober black silk garment with a crisp white ruff collar, lifelike skin with subtle glazes, aged varnish and fine cracks."
- **Icon:** a ruff collar.

**26. `portrait-miniature`: Portrait Miniature on Ivory**, 1520 to 1850 (vellum/card early; ivory from c. 1700).
- **Technique:** watercolor and gouache stippled on vellum or on ivory, where the ivory's translucence lights the skin; oval, worn in a locket.
- **Palette:** ivory #F1E6CF, rose stipple #D99A8C, blue-grey shadow #8A97A8, sky-blue background #9FB6CC, gold bezel #C9A24B.
- **Depiction:** bust, oval, three-quarter, soft blue sky or cloud background, keepsake intimacy.
- **Aging:** ivory warp, flaking around the edges, glass reflections, tarnished frame.
- **Settings:** frame (gold locket / bracelet clasp); background (sky / blue); support (vellum / ivory look). **Never claim real ivory; it is a style only.**
- **Prompt:** "Make a tiny oval portrait miniature: watercolor stippled on a luminous ivory-like surface, soft rosy skin with fine dots, blue-grey cloud background, three-quarter bust, period dress, set in a gold locket frame under domed glass with a soft reflection."
- **Icon:** an oval locket.
- **Sources:** https://www.metmuseum.org/essays/american-portrait-miniatures-of-the-eighteenth-century

**27. `silhouette`: Cut-Paper Silhouette**, 1700 to 1850 (craze from the 1760s; "shades" in Britain by the 1720s).
- **Technique:** black paper cut freehand with scissors in a minute, or a traced shadow reduced with a pantograph, or painted on glass or plaster; sometimes bronzed highlights.
- **Palette:** black #111111, cream card #EFE6D2, bronze highlight #A8823F, frame black #2B2622.
- **Depiction:** **pure profile**, the only thing preserved is the outline: nose, lips, chin, hair, collar and bow. It was the cheap, fast "selfie" of the 18th century, a democratic alternative to oil.
- **Identity note:** identity survives only as the outline. The model must follow the user's real profile, and a frontal photo needs an inferred profile. Warn in the UI ("Works best with a side photo").
- **Settings:** mount (cream card / painted glass); bronzing (off / gilt highlights); frame (oval / rectangular).
- **Prompt:** "Turn the person into an eighteenth-century cut-paper silhouette: their exact side profile (forehead, nose, lips, chin) cut from matte black paper, period hairstyle with ribbon and ruffled collar, mounted on cream card in a small oval black frame, slight paper aging."
- **Icon:** a profile head in solid black. **This is the strongest single icon for the whole app.**
- **Sources:** https://www.metmuseum.org/art/collection/search/661691

**28. `rococo-pastel`: Rococo Pastel**, 1720 to 1790. France, Venice.
- **Technique:** dry pastel sticks on blue-grey paper; soft blending, powdery bloom, highlight flicks.
- **Palette:** powder blue #A9BCD3, rose #E7B2B0, pearl white #F3EDE4, dove grey #9C9AA2, pale gold #D9C08A.
- **Depiction:** bust, three-quarter, charming smile, powdered hair, soft focus edges, pale background.
- **Aging:** pastel dust loss at the edges, glass shadow, foxing on the paper.
- **Settings:** wig (powdered / natural); paper (blue / buff).
- **Dress:** powdered curls, silk with lace, ribbon choker, beauty patch (optional).
- **Prompt:** "…a Rococo pastel portrait on blue-grey paper: soft powdery pastel strokes, rosy cheeks, gentle smile, powdered curled hair with ribbon, silk bodice or coat with lace jabot, pale blue background, velvety texture and slight dust loss at the edges."
- **Icon:** a pastel stick.

**29. `camera-obscura`: Camera Obscura Tracing**, 1550 to 1830 (drawing aid). Optional "proto-camera" stop; strong narrative bridge to photography.
- **Technique:** an image projected through a lens into a dark box or room is traced in pencil or ink; the result is upside-down or mirrored and has the soft vignette of the lens.
- **Palette:** pencil graphite #4A4A4A, sepia ink #6B4A2E, paper #EEE5CF, wash #B7A585.
- **Prompt:** "…a careful pencil and sepia-wash tracing made from a camera obscura projection: accurate proportions with tentative outline, soft circular vignette, faint grid and construction lines, cream paper, unfinished edges."
- **Settings:** finish (outline only / wash); mirror (on / off for fun).
- **Icon:** a box with a lens and an inverted triangle.

**30. `ukiyo-e`: Edo Woodblock Print**, 1765 to 1860 (full-color nishiki-e from 1765; bust-format ōkubi-e from the 1780s to 1790s). Japan.
- **Technique:** a keyblock line plus one carved block per color, kento registration marks, sometimes mica background, embossing (karazuri).
- **Palette:** sumi black #1E1C1A, beni red #C7473A, Prussian blue (from 1829) #2F4F7A, ai indigo #3B5470, yellow #E1B54C, mica grey #CFC8B6, washi #EFE2C6.
- **Depiction:** flat color fields, elegant black contour, stylized eyes and small mouths, elaborate hair; bust format (ōkubi-e) for beauties and actors; mica-dusted background.
- **Aging:** faded reds (beni fades to tan), wormholes, toned paper, trimmed margins.
- **Settings:** format (bust / full-length); background (mica / plain / wave pattern); fade.
- **Dress:** kimono with patterned obi, elaborate hairstyle with combs and pins, or topknot.
- **Prompt:** "Print the person as an Edo-period Japanese woodblock bust portrait: crisp black keyblock outlines, flat areas of indigo, soft red and yellow, subtle wood grain, shimmering mica background, patterned kimono and elaborate hairstyle with combs, slight color fade, toned washi paper, no text or seals."
- **Icon:** a wave crest, or a woodblock.
- **Sources:** https://www.metmuseum.org/toah/hd/ukiy/hd_ukiy.htm · https://projects.mcah.columbia.edu/jaanus/node/1837

### REVOLUTION AND ROMANTIC DAWN

**31. `physionotrace`: Physionotrace Profile**, 1786 to 1830. Paris, then the US.
- **Technique:** a pantograph traced the sitter's life-size profile; it was reduced and engraved on copper as a small roundel (about 5 cm), with aquatint and stipple. A dozen prints were the "mass-produced" portrait before photography.
- **Palette:** black ink #1A1715, grey aquatint #7E7A72, paper #EFE7D3, optional hand-tint #C79B7A.
- **Depiction:** **strict profile** in a round medallion, tonal stipple shading, accurate outline.
- **Settings:** output (life-size chalk drawing / small engraved roundel); tint (none / light wash).
- **Prompt:** "Recreate as a late-eighteenth-century mechanically traced profile portrait: the person's exact side profile in a small circular medallion, engraved in fine stipple and grey aquatint on cream paper, crisp precise contour, period collar and hair ribbon, plate mark border."
- **Icon:** a pantograph (zigzag arm).
- **Sources:** https://en.wikipedia.org/wiki/Physiognotrace · https://www.pastellists.com/Articles/Chretien.pdf

**32. `camera-lucida`: Camera Lucida Drawing**, 1806 to 1850.
- **Technique:** a prism superimposes the sitter onto paper; graphite outline portraits with precise contours and lightly modeled faces. It was the precursor that led directly to the invention of photography.
- **Palette:** graphite #3C3C3C, paper #F2ECDD, light wash #CBB89A.
- **Depiction:** a fine pencil portrait with a highly finished face and sketchy clothes.
- **Prompt:** "…a delicate early-nineteenth-century graphite portrait drawn with an optical prism aid: precise finished face, faint sketchy body and clothing lines, cream paper, soft smudges."
- **Icon:** a prism.
- **Sources:** https://www.britannica.com/technology/camera-lucida

**33. `neoclassical-oil`: Neoclassical Oil**, 1760 to 1830.
- **Technique:** smooth, invisible brushwork, cool even light, clear contours.
- **Palette:** white muslin #F2EEE6, Empire green #4F6B4A, red drape #9E2F2A, grey-blue wall #8A9399, flesh #E1BFA2.
- **Depiction:** calm, idealized, white high-waisted muslin, plain background or classical furniture.
- **Dress:** Empire-waist white gown with a cashmere shawl; short "à la Titus" curls; high-collared coat and cravat.
- **Prompt:** "…a Neoclassical oil portrait: smooth enamel-like finish, cool even light, clear contours, white high-waisted muslin gown with a red shawl or dark tailcoat and white cravat, short curled hair, plain grey-green background, light craquelure."
- **Icon:** a laurel wreath.

**34. `romantic-oil`: Romantic Oil**, 1800 to 1830 (and later).
- **Technique:** loose, energetic brushwork, stormy sky backgrounds, intense mood.
- **Palette:** storm grey #5A606A, umber #4A3A2E, crimson #8E2A2A, bone #E2D6C0, sky gold #C9A45E.
- **Depiction:** turned head, windswept hair, cloak, dramatic sky.
- **Prompt:** "…a Romantic-era oil portrait: loose expressive brushwork, the person with windswept hair and an intense gaze, dark cloak with high collar, stormy clouds with a gold break of light behind, rich umber shadows, aged varnish."
- **Icon:** a storm cloud.

**35. `lithograph`: Early Lithograph**, 1796 to 1830 (portrait use from the 1810s).
- **Technique:** greasy crayon on Bavarian limestone, chemically treated and printed. It gives a grainy crayon texture and soft tones, and became the cheap portrait print of the 1820s to 1840s.
- **Palette:** crayon black #22201E, mid grain #8A847A, China paper tint #E8DEC6, tint stone #D7C7A0.
- **Prompt:** "…an early nineteenth-century crayon lithograph: soft grainy black crayon texture from a limestone print, tonal shading, three-quarter bust, high collar and cravat or Empire dress, buff tint stone background, light foxing, no lettering."
- **Settings:** tint stone (none / buff); grain (fine / coarse).
- **Icon:** a stone slab with a crayon.
- **Sources:** https://www.metmuseum.org/toah/hd/lith/hd_lith.htm

---

## 3. Product notes

**Front vs profile:** about 8 stops depend on a strict profile: Egyptian, Mesopotamian, Greek vases, tempera profile, Mughal, silhouette, physionotrace and woodcut medallions. Most users upload a frontal selfie. Options:
- the model infers a profile (identity drifts), or
- the UI offers a "turn to profile" toggle with a note ("A side photo gives the truest profile"), and
- by default, for frontal input, uses the three-quarter variants where history allows (red-figure, Roman fresco, Fayum).

**Identity strength by stop:**
- **High:** Fayum, Northern oil, Dutch, miniature, camera lucida, Neoclassical.
- **Medium:** fresco, mosaic, icon, Mughal, ukiyo-e, engraving.
- **Low (stylization wins):** cave, Egyptian, vases, embroidery, stained glass, silhouette.

Show a "likeness" hint in the stop card so expectations match.

**Settings that recur everywhere:** "Preservation" (fresh as painted / museum-aged / fragment) is the universal tweak. "Show the frame" (vase, locket, scroll mount, window, museum wall) is the second. Both deserve a global control, with per-stop extras.

**Color swatches:** use the palettes above as 4 to 6 swatch dots per stop. They double as the timeline band colors:

| Band | Swatch tones |
|---|---|
| Prehistory | ochres |
| Egypt | blue and ochre |
| Classical | terracotta and black |
| Middle Ages | gold and lapis |
| Renaissance | vermilion and umber |
| Baroque | black and lead white |
| Romantic dawn | graphite and cream |

**Text artifacts:** many media carry inscriptions (hieroglyphs, Greek kalos names, icon labels, manuscript text, seals, monograms). Image models invent fake text, so every prompt says "no text, no seals". Decorative non-legible borders are fine.

---

## 4. Risks and respectful handling

- **Skin color conventions:** Egyptian gendered skin (red-brown men, ochre women), Greek white-for-women, and repainting skin as black slip or silhouette. Never recolor the user's skin to a convention. Prompts say "keep the person's natural skin tone". On black-figure, the figure is a black silhouette by technique, which can read as blackface on a real person's photo. Mitigations:
  - render it on the vase as a clearly ceramic glaze with incised lines, and keep the vase context (no isolated black face on a plain background); or
  - make red-figure the default Greek stop and black-figure the secondary one.

  Silhouettes are culturally established as profile cutouts and read as paper, so they are lower risk, but keep the paper or frame context.
- **Sacred and religious imagery:** Byzantine icons, gold mosaics, stained glass, manuscripts and Buddhist or ancestral portraits are devotional objects. Rules:
  - **no halo by default**, no saint attributes, no crosses or inscriptions, no religious figures' poses (blessing hand, Madonna and child);
  - offer "gold ground" as an aesthetic, not "make me a saint";
  - Chinese ancestor portraits were made for veneration of the dead, so present them as "formal portrait on silk", never "ancestor of yourself";
  - avoid Islamic depictions of religious figures in the Persian stop.
- **Living Indigenous traditions:** Aboriginal Australian and San rock art, and some Native American imagery, belong to living communities, and some motifs are restricted. Use generic ochre technique, never copy specific motifs, and do not make an "Aboriginal dot painting" stop (it is modern and culturally owned anyway).
- **Funerary context:** Fayum portraits were bound onto mummies. Market them as "the first true-to-life portraits", not "your mummy portrait". Show no wrappings unless the user picks "museum context".
- **Ivory:** a style name only ("on ivory-like surface"). Never sell or imply real ivory.
- **Eurocentrism:** about 25 of 35 stops are European. The region toggle and the East Asian, Persian, Mughal, Egyptian and Mesopotamian stops help. Add West African (Benin brass plaque, 1500s to 1800s) and Mesoamerican (Maya mural, 600 to 900) stops later, both with care (Benin works are subject to restitution debates; no royal regalia).
- **Brand-free:** no artist names in prompts. "Sfumato", "chiaroscuro", "ukiyo-e" and "encaustic" are technique words and allowed. "Leonardo-style" and the titles of works are not.

---

## 5. Marketing hooks (strongest at a glance)

1. **Silhouette:** instantly legible, iconic, cheap to render, and "the selfie of the 1700s" is a ready-made headline. Best icon for the app.
2. **Fayum mummy portrait:** "your face, 2,000 years ago", and the most photo-like ancient portrait; the eyes are uncanny.
3. **Cave painting:** "the first portrait ever made", with the extreme end of the slider as the hook.
4. **Egyptian wall painting:** universally recognized, colorful, meme-friendly.
5. **Ukiyo-e bust print:** bold flat color, very shareable.
6. **Stained glass:** glow makes thumbnails pop.
7. **Red-figure vase:** the clever "you on a vase" format.
8. **Dutch ruff portrait** or **Baroque chiaroscuro:** "museum-grade you".

**Best short reel:** cave → Egyptian → red-figure vase → Fayum → icon gold → stained glass → profile tempera → Dutch ruff → silhouette → ukiyo-e → lithograph, then a handoff to the daguerreotype at 1839 (the next brief).

---

## Sources (consolidated)

- Leang Karampuang 51,200 BP (Nature 2024): https://news.griffith.edu.au/2024/07/04/cave-painting-in-indonesia-is-the-oldest-known-picture-story/ · https://pmc.ncbi.nlm.nih.gov/articles/PMC11269172
- Lascaux pigments: https://archeologie.culture.gouv.fr/lascaux/en/raw-materials · https://edu.rsc.org/resources/prehistoric-pigments/1540.article · https://www.metmuseum.org/toah/hd/lasc/hd_lasc.htm
- Egyptian pigments and grid: https://edu.rsc.org/resources/egyptian-materials-and-pigments/1621.article · https://australian.museum/learn/cultures/international-collection/ancient-egyptian/the-painter-in-ancient-egypt/
- Greek vase techniques (Met): https://www.metmuseum.org/essays/athenian-vase-painting-black-and-red-figure-techniques
- Fayum portraits: https://www.getty.edu/publications/mummy-portraits-2/12/ · https://www.metmuseum.org/exhibitions/listings/2000/mummy-portraits
- Icon technique: https://www.iconmuseum.org/wp-content/uploads/2024/11/Creation-of-an-Icon.pdf
- Bayeux dyes and stitches: https://www.bayeuxmuseum.com/en/the-bayeux-tapestry/discover-the-bayeux-tapestry/tapestry-or-embroidery/
- Stained glass (Met): https://www.metmuseum.org/toah/hd/glas/hd_glas.htm
- Chinese ancestor portraits: https://smarthistory.org/portraits-shi-wenying-lady-guan · https://art.nelson-atkins.org/objects/24787/ancestor-portrait-of-a-court-lady
- Mughal technique: https://asiasociety.org/node/13216
- Portrait miniatures (Met): https://www.metmuseum.org/essays/american-portrait-miniatures-of-the-eighteenth-century
- Silhouettes (Met): https://www.metmuseum.org/art/collection/search/661691
- Physionotrace: https://en.wikipedia.org/wiki/Physiognotrace · https://www.pastellists.com/Articles/Chretien.pdf
- Camera lucida: https://www.britannica.com/technology/camera-lucida
- Ukiyo-e and ōkubi-e: https://www.metmuseum.org/toah/hd/ukiy/hd_ukiy.htm · https://projects.mcah.columbia.edu/jaanus/node/1837
- Lithography (Met): https://www.metmuseum.org/toah/hd/lith/hd_lith.htm · https://www.britannica.com/biography/Alois-Senefelder

**Not checked against a source:**
- the Assyria, Roman painting, Early Netherlandish and Getty manuscript URLs (standard Met and Getty pages from general knowledge);
- the Egyptian 18/21-square grid figures;
- the date watercolor on ivory began (c. 1700 to 1707).

**Contested dates:**
- Physionotrace: 1783 to 1787; 1786 is the best-documented.
- Camera lucida: patented 1806, named and described 1807.
- Lithography: 1796, with 1798 in some sources.