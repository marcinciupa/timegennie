# Research: the 2077 street-chrome stop's presets and examples, 30.11.2026

Marcin asked for "deeper research for the examples of the cyberpunk 2077 presets". The stop is `street-chrome`
(`apps/app/src/lib/eras/future.ts`), inspired by a 2020 open-world game (`inspired.ts`).

**The Game VI rule holds:** the work is studied, never used. Its name, its city, districts, gangs, companies,
characters and fashion labels never go into a preset, a prompt or a page. This file names them only so the research
can be checked; the proposals below describe light, color, places and clothes in our own words.

## What we have now, and what is wrong with it

The stop has three presets: Neon alley (Mira, round 10), Megablock hallway and Badlands highway (Samuel, round 22).

1. **All three look like one picture.** It is the same cropped techwear jacket with the same chest straps, the same two
   tiny chrome dots at the temples and the same yellow-against-cyan light. Only the background changes. In the panel
   and on the stop page they read as one look, not three.
2. **The places fight the prompt.** The base prompt describes "a gritty wet alley… magenta glow far back", and the
   preset adds "the background is a megablock hallway instead". The hallway came out as an alley with a ceiling, and
   the desert one kept the alley's wet-neon key light at dusk.
3. **The implants are too shy to read.** The chrome dots at the temple and the neck seams vanish at tile size (46 px)
   and are faint at 241 px. They are the one thing that says "2077" rather than "neon portrait".
4. **There are no people of different kinds.** The source world is built on visible class, from scavenged street
   clothes to the corporate cut to the gaudy rich. That is the strongest idea we can take without taking anything
   that belongs to it, and we use none of it.

## What the research found

**Color**
- Yellow is the game's own brand mark, its "most important brand element after the logo". The team chose it because
  cyberpunk is usually red and blue, and yellow "almost doesn't exist in the genre". Its identity is neon yellow and
  blue with black or white; the later key art moved to red.
  - So our acid-yellow key against a cyan rim is the closest we come to their mark.
  - It is a palette, which the campaign color rule allows, but by the rule "when a look leans too hard on someone's
    marks, keep only the vibe", it should be **one** of the lights, not every preset's.
- The city is "vibrant with color", the opposite of the cold, subdued dystopia. Each district has its own color
  scheme and architecture, and the most colorful one mixes old subdued buildings with bright new ones.

**Light**
- The lighting art direction treats the city as a film set lit around the clock: strong contrast, but faces always
  readable, never lost in the dark.
- Grates and bars throw shadow patterns across walls and floors on purpose.
- Gangs and districts: [Fextralife](https://cyberpunk2077.wiki.fextralife.com/Gangs),
  [Game8](https://game8.co/games/Cyberpunk-2077/archives/Factions-Gangs),
  [Windows Central](https://www.windowscentral.com/list-gangs-cyberpunk-2077),
  [game-maps districts](https://game-maps.com/C77/Maps-Watson.asp) (and its Westbrook, City Center, Heywood, Santo Domingo,
  Pacifica and Badlands pages), [Fextralife: Outskirts](https://cyberpunk2077.wiki.fextralife.com/Outskirts),
  [SegmentNext](https://segmentnext.com/cyberpunk/gangs),
  the fan wiki's faction pages (cyberpunk.fandom.com/wiki/: Maelstrom, Valentinos, 6th_Street, Animals, Moxes,
  Scavengers, Aldecaldos, Wraiths, BARGHEST, Militech, Voodoo_Boys, Tyger_Claws, Arasaka, Kang_Tao, Watson_(2077),
  Kabuki, Little_China_(2077), Northside, Arasaka_Waterfront, Kabuki_Market, Jig-Jig_Street, Westbrook_(2077),
  Japantown_(2077), Charter_Hill_(2077), North_Oak_(2077), City_Center_(2077), Downtown_(2077), Corpo_Plaza,
  Heywood_(2077), The_Glen, Vista_del_Rey, Wellsprings, Santo_Domingo, Arroyo, Rancho_Coronado_(2077),
  Pacifica_(2077), Coastview_(2077), West_Wind_Estate, Dogtown, Badlands; read 01.12.2026),
  [a fan page on the gangs](https://yanislucero.github.io/Cyberpunk-2077-fanpage/pages/gangs.html),
  [GamesRadar](https://www.gamesradar.com/cyberpunk-2077-gangs-explained),
  [the studio's street photography guide](https://www.cyberpunk.net/en/news/50110/your-trip-to-night-city-best-spots-for-street-photography)
- Pictures: Google Images searches for each gang, corporation and district (30.11.2026), mostly from the fan wiki's
  character line-ups, the character artists' ArtStation portfolios (Bernard Kowalczuk: Tyger Claws and Valentinos; Marta
  Dettlaff: Wraiths; Ben Andrews: Arasaka; Stefan Kopinski: 6th Street) and players' screenshots
- Neon portrait practice:
  - two gelled lights from the sides, magenta against cyan;
  - a colored rim from behind;
  - deep shadow against neon highlights;
  - blue hour, just after sunset, for neon on a face;
  - wet ground for reflections.
- A plain light with a gel reads "tinted", not "lit by neon". So in a prompt, the neon should be a visible source:
  a sign, a tube or a screen in the frame.

**Places**
- **A dense street of an Asian-inspired district,** rebuilt after a disaster: stacked signs, a market, lanterns.
- **The corporate center:** brutalist, fortress-like towers, glass and stone, cold and clean.
- **A failed seaside resort district:** unfinished concrete hotels, power plants, scrapyards, thick graffiti.
- **The desert outside the city:** dust, wrecks, a lone sign, a hard low sun.
- "Microstories" fill every place: broken glass, a half-finished painting, a car taken apart, trash in an alley.

**People (the world's four styles, here only as ideas)**
- **The poor:**
  - in the game: survival clothes, present-day pieces mixed and matched;
  - looks: subdued colors, cheap materials, harsh angles.
- **The loud street:**
  - in the game: form over function;
  - looks: bright saturated color, rounded soft shapes, glowing tattoos, a lot of chrome.
- **The corporate:**
  - in the game: power and status;
  - looks: bold dark colors that intimidate, a sharp military-like cut.
- **The very rich:** the loud style made expensive: animal prints, wood paneling, color as a display of money.
- Body implants are a category of the character itself, next to tattoos, scars and piercings: plates and lines in the
  face, and eyes that are hardware.

## Marcin's notes (30.11.2026, second round)

"Too much yellow, pink and cyan. Cyberpunk doesn't look like that, the colors are very different. It's not only
darkness: it is also loud and varied. In the 2077 world, particular places belong to particular clans and gangs."

The first proposal still read the world as one neon night. The second round below takes it from the other side: **the
city is a set of neighborhoods, each with its own people, its own colors and its own time of day.**

## The map: places, gangs and looks joined (third round)

Marcin asked for the research to be made in three passes and then joined:
1. which gangs live in which places;
2. each gang on its own;
3. each place on its own.

The join is below. **S** means stated by a source; **G** means from the game as I know it, not yet checked against a
source.

| District > sub-district | Holder (others) | The place | Its people | Day or night |
|---|---|---|---|---|
| Watson > Little China | none stated (Scavengers) | poor immigrant quarter, tucked-away shops, food smells, a bright noisy market street, neon storefronts (S) | street vendors, immigrants (S) | busy by day, neon crowds in the evening (S) |
| Watson > Kabuki | Tyger Claws (S, game-maps); Maelstrom in its north (S, fextralife); the Mox at their bar (S) | a winding bazaar in a former medical office cluster, a Chinese-style roundabout, abandoned warehouses to the north (S) | stall keepers, punks and club workers (S) | at night Chinese lanterns and flickering neon over the stalls (S) |
| Watson > Northside | Maelstrom (S) | the dead industrial district: factories, factory-side flats, an abandoned warehouse by the docks, a club of theirs (S) | heavy illegal chrome, faceplates, **blood-red mechanical eyes** (S) | night, rust and sodium (G) |
| Watson > the waterfront | the big Japanese corporation (S) | port land bought cheap, containers, cranes (S/G) | security (G) | grey day (G) |
| Westbrook > Japantown | Tyger Claws (S) | tourist hub: bars, arcades, a Shinto shrine, shiny new towers, a red-light strip, a glass-covered lantern-lit market with **pink-and-white flower holograms** and a giant statue (S) | tattooed gangsters with swords and street bikes, light on chrome (S) | night is its time, glowing neon (S); the market is open day and night (S) |
| Westbrook > Charter Hill | none stated | charming, cleaned up, mid-career office workers (S) | the comfortable middle (S) | day (G) |
| Westbrook > North Oaks | none (security) | the most beautiful, most exclusive hillside, picturesque (S) | the very rich (S) | sunny green day (G) |
| City Center > Downtown | the three corporations, **Arasaka, Militech and Kang Tao** (Marcin, 30.11.2026); gangs guard the nightlife (S) | the newest district, sky-high towers, corporate hotels, exclusive restaurants, animated ads everywhere, sketchy alleys after dusk (S) | executives, celebrities (S) | glamour by night, ads glowing (S) |
| City Center > Corpo Plaza | **Arasaka, Militech and Kang Tao** (Marcin, 30.11.2026) | megabuildings, office blocks, dazzling neon, rebuilt after a nuclear strike (S) | the corporate cut, dark and sharp (S) | clean daylight of glass and steel (S, from the photo guide) |
| Heywood > the north | none (S) | modern and well-kept (S), a lush green park with tall trees, wooden bridges and a lake right under the corporate plaza (S) | families (G) | sunshine (S) |
| Heywood > the south (The Glen, Vista del Rey, Wellsprings) | Valentinos; 6th Street (S) | smaller buildings, mostly Latino, boutiques, seafood saloons, **colorful open-air markets**, taco stands, **colorful murals and shrines** to a folk saint (S) | family and faith, Chicano culture, gold, jewelry (S); street parties and drag races at night (S) | warm sunny day (G), street parties by night (S) |
| Santo Domingo > Arroyo | 6th Street (S) | an endless construction site, unfinished buildings, a power plant, an automated factory, a landfill; closed factories as hideouts (S) | ex-soldiers, ex-police, ex-guards, military weapons, stolen cars (S) | dusty grey day (G) |
| Santo Domingo > Rancho Coronado | 6th Street (S) | white picket fences, green lawns, tree-lined streets, shopping centers, riots after layoffs (S) | suburban workers (S) | bright suburban day (G) |
| Pacifica > Coastview, West Wind Estate | Voodoo Boys (S); Animals at the unfinished mall (S) | a Vegas-style luxury resort with sandy beaches that was never finished, now abandoned, one of the most dangerous parts (S) | netrunners of Haitian roots, their own rules and language (S); huge steroid-built brawlers with almost no chrome (S) | sunset over the sea (G) |
| Dogtown (the walled part of Pacifica) | two forces, not one (Marcin, 30.11.2026): **Barghest**, the paramilitary organization of Kurt Hansen's people, and **the militia**, which acts as the police and guards the walls; Scavengers, Voodoo Boys, Animals (S) | a city within the city: border walls, crumbling streets, container slums, a neon glass pyramid club, a wrecked 99-floor hotel, a church clinic, a stadium market (S) | soldiers armed to the teeth, smugglers, street kids (S) | dusty day, neon pyramid at night (G/S) |
| Badlands > Rocky Ridge, Red Peaks, Laguna Bend, Jackson Plains, Sierra Sonora | Wraiths (S); the nomad family's camp (S); **Militech acts as the police** out here, with a compound of its own (Marcin, 30.11.2026; the compound S) | sandy plains and rock, wind turbines, a ghost roadside town, a trailer park, protein farms in tents, a solar station, a landfill, acid rain; a lake that is the most picturesque sight at **sunset** (S) | raiders in **black and blue, ghost-like** garb who strike at night (S); nomads with RVs turned workshops and souped-up cars (S) | day against night (S), sunset at the lake (S) |
| Everywhere | Scavengers (S) | basements where implants are cut out, Russian-style graffiti on their turf (S) | not stated | night (G) |

**What the join shows:**
- **Color belongs to the place, not to the genre.** The places that sources color are lanterns and neon in the
  bazaar, pink-and-white holograms in the market, colorful murals and markets in the south, green lawns and a green
  park, a sunset lake in the desert, and black-and-blue raiders at night. Only some of them are neon at night.
- **Half the city is seen by day:** the corporate plaza, the park, the barrio, the suburbs and the desert.
- **Each gang is a style of body:**
  - Maelstrom: the machine body;
  - Tyger Claws: the ink and the blade, with little chrome;
  - Animals: muscle with no chrome;
  - Valentinos: gold and faith;
  - Voodoo Boys: the netrunner wired at the neck;
  - Wraiths: the ghost in black and blue;
  - nomads: the road-worn family;
  - 6th Street: the soldier turned street gang.

  A preset can carry one kind of body as well as one place.

## Barghest, from pictures (30.11.2026, Google Images)

Marcin asked to look them up. Text sources say almost nothing about the look, so this comes from the image results:
the official character art on the fan wiki, players' screenshots on Reddit and TV Tropes, and a news piece. They were
looked at in the browser and not saved; nothing of them goes into the app.

- **Colors: black with acid lime.** The plate carriers, pouches and leather are black. Acid lime-yellow (chartreuse)
  panels, straps and stripes run over them, with a few yellow-and-black hazard chevrons. **It is not olive or khaki**:
  my round 42 guess was wrong.
- **Camouflage:** trousers in a blotchy lime-and-black camo, worn with heavy black boots.
- **Gear:**
  - a heavy plate carrier with magazine pouches across the chest;
  - black leather sleeves and gloves;
  - a radio;
  - a tan shemagh scarf at the neck;
  - balaclavas and full helmets with masks;
  - big rifles.
- **Bodies:** veterans, often bare-armed and muscled, with tattoos, a cropped haircut and a few chrome lines in the
  face. Their leader wears a plain black tee with a chest holster.
- **Their scene:** night in the walled district, fires burning, dusty orange haze, palm silhouettes, wrecked cars.
- **Marks we never take:**
  - the name printed across the chest;
  - the dog emblem;
  - the exact patch layout.

  The black-and-lime palette is a palette, and the rules allow a palette.

**The fix for the Walled district preset:**
- black tactical gear with acid-lime panels and straps, not olive or khaki;
- lime-and-black camo below, a tan shemagh, a radio;
- no name and no emblem;
- the face lit by a hard white floodlight from above and one side, against fires and orange haze at night.

## The picture atlas (30.11.2026, Google Images, 28 searches)

Marcin asked for "deep research from Google for the clans, gangs and places". Every gang, the three corporations and
the districts by day and by night were looked up in Google Images in the browser. The sources were:
- the official character line-ups on the fan wiki;
- the character artists' portfolios on ArtStation;
- players' screenshots on Reddit, Pinterest and DeviantArt.

Nothing was saved and nothing goes into the app. These are the looks as seen, in plain words, with what we never take.

### The people

| Who | Seen in the pictures | Palette | Never take |
|---|---|---|---|
| **Maelstrom** (Northside) | **not masks: parts of the face are replaced, often deeply** (Marcin, 30.11.2026; see "Maelstrom faces up close" below); pale shaved heads, black leather, spikes and chains, half-machine bodies | black, gunmetal, glowing red, raw red skin at the seams | their sigil and lettering |
| **Tyger Claws** (Japantown, Kabuki) | satin bomber jackets, shirtless torsos covered in colorful glowing tattoos, white masks, dyed hair (violet, teal, pink), swords, mesh and fishnet | red and black with hot pink and white, neon tattoo colors | the tiger, the masks' exact faces, the lettering |
| **Valentinos** (Heywood) | white tank tops, red or dark patterned shirts open over them, bandanas, gold chains and crosses, slicked hair, wide-brimmed hats, white trousers; **the Santa Muerte motif everywhere** (murals, shrines with candles, pendants, tattoos); **lowriders in glossy metallic candy and metal-flake paint** (Marcin, 30.11.2026) | red, white, gold, black, metallic candy colors | the "V" emblem and their lettering; Santa Muerte is a real folk saint of Mexican culture, not theirs, so a mural or a pendant is fine, shown with respect |
| **6th Street** (Santo Domingo) | military surplus: denim and khaki, plate carriers, blue caps and cowboy hats, aviators, eye patches, red-white-blue armbands, flags and stars | denim and khaki as the base; **the accents are mostly blue, with a little white and red** (Marcin, 30.11.2026: the caps, armbands and bandanas) | the flag and the skull emblem |
| **Voodoo Boys** (Pacifica) | long layered coats in denim, leather and earth tones, dreadlocks and mohawks, white body paint patterns on dark skin, teal-glowing hair and implants, sunglasses | deep slate blue, earth brown, glowing teal, white paint | their sacred symbols and lettering |
| **Animals** (Pacifica) | walking mountains of muscle, grotesquely swollen like a synthol abuser, the skin stretched so tight it often splits and cracks over the bulges (Marcin, 30.11.2026); wrestling tights in leopard and zebra print, a championship belt, fight wraps, tank tops, almost no chrome | skin, black, animal prints | the sigil |
| **Moxes** (Kabuki) | punk: latex, fishnets, studded leather jackets, hot pink and cyan hair, a neon-yellow jacket, baseball bats | hot pink, cyan, neon yellow, black | their lettering, the leader's face |
| **Scavengers** (everywhere) | tracksuits (red and blue), leather jackets, goggles, glowing face masks | red, blue, leather brown, glowing cyan | brand stripes on the tracksuits |
| **Aldecaldos** (Badlands) | padded navy-blue utility jackets with orange and yellow panels, work gear, bandanas, goggles, RVs | navy, orange, yellow, desert tan | the flaming skull emblem |
| **Wraiths** (Badlands) | punk raiders: gas masks and respirators, mohawks, black gear with dark green-teal, armored junk cars | black and dark teal-green | their lettering |
| **Barghest** (Dogtown) | black tactical gear with acid-lime panels, lime-and-black camo, shemaghs, balaclavas | black and acid lime | the name, the dog emblem |
| **Arasaka** (City Center) | black armor with red seams, helmets with visors | black and red | the logo |
| **Militech** (Badlands police) | desert-tan and olive armor, helmets with a dark visor, in hard sunlight | olive, tan, khaki | the logo |
| **Kang Tao** (City Center) | dark grey suits with orange panels, helmets with a visor | graphite and orange | the logo and the characters on it |

### Maelstrom faces up close (30.11.2026, Google Images: in-game close-ups, the character art, the face-cyberware sheets on ArtStation)

- **The face is cut open, not covered.** Skin is taken away in a long strip from the brow over the temple and down the
  cheek. Into the bone underneath, black metal hardware is sunk and bolted: brackets, struts, screws and little
  pistons, with cables running back over the skull.
- **The seams are raw.** Where flesh meets metal, the skin is swollen, scarred and red, with stitches and old wounds.
  The work looks done in a back room.
- **The eyes are replaced.** A big round red lens sits where the bridge of the nose and the eyes were, with three to
  six smaller red lenses on metal arms around it, like a cluster. On others, both eyes are swapped for red optics set
  deep in metal sockets. The red light spills onto the skin and the metal around.
- **The jaw is sometimes gone.** On some, the lower jaw is cut away and replaced by a black mechanical jaw, with no
  mouth left to see. Ports sit in the ear and down the spine.
- **On the body:** bald or shaved heads, a beard on the rest of the face, a heavy leather jacket over a bare chest,
  plating on the neck and the spine.

**For our preset:** to keep the person, take the depth on **one side** only:
- the strip cut open from the brow over the temple to the cheekbone, with black hardware bolted into the bone;
- one eye replaced by a red optic cluster;
- raw scarred seams;
- cables over the skull.

The other eye, the nose, the mouth and the face shape stay the person's. Never their sigil, and never the exact
lens layout of one character.

### Heywood at street level (30.11.2026, Google Images; Marcin: "it is not a barrio, it does not look like Heywood")

"Barrio" made the model draw a low Los Angeles side street with houses and palms. Heywood is a dense city district:
- **Vista del Rey:** wide streets between tall concrete and teal-faced mid-rise and high-rise blocks, overpasses and
  elevated roads above, steam from vents, colorful shop signs in pink and blue, a hazy, slightly grey bright daylight,
  only a few palms; the gang's bar is a teal block with a yellow neon sign.
- **The Glen:** old stone, neoclassical buildings with balconies next to glass towers, concrete road barriers, flying
  traffic overhead.
- **The murals:** on concrete walls and roll-up shop shutters: Day of the Dead skulls, skeletal hands, the folk saint,
  saints and candles; plenty of tags around them.

So the preset is a **dense midday street of tall concrete blocks** with overpasses above and murals on the shutters
at street level. It is not a suburb, and the word "barrio" stays out of the prompt.

### Heywood, from the game's own pictures (01.12.2026; Marcin: "that Heywood does not look like the game's")

Rounds 44 and 47 were written from words and came out as Hong Kong tenements and then a Mexican village street. The
in-game and concept pictures (the fan wiki's Vista del Rey shot, the environment artists' ArtStation shots, the
district concept art, players' photo-mode shots) show something else.

- **Scale:** wide multi-lane boulevards and big open plazas, not narrow lanes.
- **Architecture:**
  - large terraced and stepped megabuildings with long horizontal bands of balconies, often white, blue or beige;
  - chunky retro-futurist towers, cylinders and slabs;
  - heavy steel truss bridges and walkways crossing the street overhead;
  - parking structures and pipes;
  - brick and concrete mid-rises mixed in.
- **Southern California:**
  - tall palms along the boulevards and in planters;
  - hazy, slightly smoggy sun with crisp shadows;
  - a pale sky.
- **Ads:** huge fashion billboards and screens on the facades, many of them yellow; storefronts with glass and
  mannequins.
- **Street life:** open-air market stalls with umbrellas in the plazas, food kiosks, lots of people, cars and lowriders,
  yellow-and-black road barriers, steam from vents, worn and cracked asphalt.
- **At night:** the same wide streets, wet, under big glowing screens and long neon strips, red and pink signs, cars'
  tail lights.
- **The Valentinos' mark on it** is on top of this city: their murals and graffiti on the walls, the shrines, the
  lowriders and the people. The buildings are not a village.

### The places

| Place | Day | Night |
|---|---|---|
| Kabuki | jade-tiled courtyards and roofs, an overcast sky, a round screen tower over the roundabout | dark lanes, neon characters, stalls |
| Little China | dusty sunlit haze in canyons of tall buildings, warm light shafts | dense neon |
| Northside | (not seen) | blue dusk, rust, fog lit orange, rail lines |
| Japantown | (not seen) | red gates, red and teal, pink signs, wet streets, warm orange |
| Corpo Plaza | a clear blue sky, dark glass and golden towers, a huge animal hologram (theirs, never ours) | (not seen) |
| Heywood | palms, colorful murals, a bustling street, dusty daylight | neon storefronts |
| Vista del Rey | hazy bright day, colorful facades, pink and teal signs | (not seen) |
| Santo Domingo | bright sun and haze, low sprawl, overpasses, beige and rust | (not seen) |
| Pacifica, Coastview | the bare concrete resort in a low warm sun, beach haze | (not seen) |
| Dogtown | wet streets with puddles, palms and overgrowth over ruined luxury, golden backlight | neon over the ruins |
| Badlands | an orange dust haze, golden sunsets, yuccas and dry scrub, the city far off on the horizon | (not seen) |

### What changes in the presets

- **Sunny barrio** (with Marcin's notes: Santa Muerte, metallic lowriders): dress it as the pictures show: a white tank top under a red patterned shirt, a bandana, gold
  chains and a cross, slicked hair. Add a flame-painted lowrider pickup. Red, white and gold against the turquoise sky.
- **Seaside ruin:** keep the concrete resort and the sunset. The netrunner wears a long layered coat in denim and
  earth tones over the wired bodysuit, with teal-glowing implants and fine white paint lines on the skin (not symbols).
- **Desert nomads:** a padded navy utility jacket with orange and yellow panels, goggles on the forehead, a bandana,
  under an orange dust haze at sunset, the city skyline far off.
- **Night market:** add red gates and wet streets; the jacket is red satin; violet or teal dyed hair is allowed.
  Glowing tattoos stay, with no tiger.
- **Factory chrome** (round 41) and **Walled district** (fixed today) already match.

## Factions tied to a people (01.12.2026, the fan wiki; Marcin: "the Voodoo Boys are Haitians; Arasaka, the Tyger Claws and Kang Tao are Japanese")

**What the wiki says:**
- **Voodoo Boys.** Haitians:
  - **History:** refugees of 2062, when climate change wiped Haiti out. They came to build the Pacifica resort and
    stayed in its half-built hotels. Outsiders gave them the name; their own name is secret. They hold Vodou as a
    serious faith, retold for the Net: AIs in place of the spirits, netrunner priests.
  - **Look:** cooling suits and neural implants, dreadlocks, tattoos, and small bird and rodent bones and skulls worn
    as charms. Their assassins wear holographic skulls over the face. They avoid guns: machetes and needles.
- **Tyger Claws.** A Japanese-rooted gang:
  - **History:** born as a motorcycle club backed by the Japanese corporation, then a guardian gang of Night City's
    Japanese community; run like the Yakuza.
  - **Look:** luminous Asian-style tattoos (some of them electronic countermeasures in disguise), fast bikes,
    swords and short blades, reflex boosters.
- **Arasaka.** Japanese, headquartered in Tokyo, founded in 1915. Its guards are known "black-clad".
- **Kang Tao.** **Chinese, not Japanese** (01.12.2026, the wiki):
  - founded in Taiwan;
  - restructured in China in the 2040s, now headquartered in Shenyang;
  - its slogan: intelligence;
  - its smart guns.
- Elsewhere in the map: the Valentinos draw on Chicano culture, the Aldecaldos are a Latino nomad family, 6th Street
  is American patriotism.

**What it means for us:** a preset is worn by anyone, so it must never hand a user someone else's ethnicity, faith or
sacred signs.
- **We take the role, the place and the gear,** never the people:
  - the Seaside ruin is a netrunner in a half-built resort, not a Haitian;
  - the Night market is a night bazaar, not Japanese.
- **The identity guard does the rest:** the face, the features and the skin tone are always the user's own.
- **We never take a faith's signs:**
  - nothing of Vodou: no vèvè, no bone charms, no ritual face paint, no "voodoo";
  - no Shinto gate;
  - no kanji or other script.
- **A real culture's everyday style is fine when shown with respect:** the Chicano lowrider street with its folk
  saint mural is the community's own art in public, not a religious rite worn on the person.

**Fixes made:**
- **Seaside ruin:**
  - the white paint lines on the cheeks are gone, as they read as ritual face paint;
  - the suit gets the texture the pictures and Marcin point to: a cooling bodysuit of heavily ribbed, segmented
    panels like ridged tubing and plated muscle, silver-grey and dark, with cables built in.
- **Night market:**
  - "red gates" is gone (rounds 43 and 45 drew Shinto gates);
  - the tattoos stay abstract glowing lines, never Japanese motifs.

## Every faction on the fan wiki (01.12.2026; Marcin: "research them all on Fandom")

Read from each faction's page on cyberpunk.fandom.com: Maelstrom, Valentinos, 6th Street, Animals, Moxes, Scavengers,
Aldecaldos, Wraiths, BARGHEST and Militech. The Voodoo Boys, Tyger Claws, Arasaka and Kang Tao are in the section above.

| Faction | Roots, as the wiki tells it | Look, as the wiki tells it | For us |
|---|---|---|---|
| **Maelstrom** | no people or nation: a cult of the machine, the "weak flesh" to be replaced, a taste for the occult, cyberpsychosis welcome | "dehumanizing" heavy cyberware, occult-inspired tattoos, black leather and chrome chains, dirty and dangerous; their symbol is a fist on a hammer in a whirlwind | the depth of the face work (done in Factory chrome); no occult signs, no symbol |
| **Valentinos** | mostly of Mexican heritage but open to all; they carry the Chicano culture of the district "for more than a century", one big family with the neighborhood; Día de Muertos, quinceañeras, Holy Week, Our Lady of Guadalupe | gang tattoos and gold jewelry with religious motifs; patrons Santa Muerte and Jesús Malverde; colorful clothes, pimped-out lowriders, silver and gold-plated guns | the Lowrider block: gold, color, metallic lowriders, the street's murals. **The Madonna the model drew in round 43 is the community's own Guadalupe**, so it fits; the folk saints only as the street's art, never as a uniform |
| **6th Street** | patriotism without a nation or ethnicity: loyal to the neighborhood "no matter their appearance or origins"; veterans, later a private security contractor | military boots, tactical vests, knee pads, cargo pants, caps with the old flag, stars, stripes and eagles | no preset; if one comes: blue-led accents with a little white and red (Marcin), never a real flag |
| **Animals** | no people: a street-fighting pack that worships strength, proud as football hooligans | pack colors and emblems, hooligan hoods, tattoos; muscles about to burst from hormones and vat-grown grafts; spotted or striped skin, sometimes bestial jaws | no preset; if one comes: the body swells, the face stays the user's |
| **Moxes** | outcasts of every background: club workers, punks, anarchists, minorities, banded together for self-defense | punk mixed with cheap club fashion, nothing that restrains movement; some bodies remade in a "plastic doll" style; a double-headed axe as their sign, their own clothing label | no preset; never the axe sign or their label |
| **Scavengers** | loose bands that rip implants out of victims; speak European languages, Russian graffiti and music | tracksuits, Soviet-era cyberware, criminal tattoos | no preset: it leans on a national stereotype (Russian, tracksuits, prison tattoos), so we leave it alone |
| **Aldecaldos** | the first nomad family, founded by an immigrant father after his family was lost to gang violence; one of the Seven Nations; salvage, farm work, convoys | heavily modified cars and bikes, desert camps, caravans | Desert nomads: the road family's gear, never their emblem; it dresses the user, it does not make them anyone's family |
| **Wraiths** | outlaw nomads, exiles from the nomad nations, night raiders who sell body parts | (pictures: black and dark teal, gas masks) | no preset |
| **BARGHEST** | a former Militech unit that took Dogtown; army ranks under its colonel; veterans, mercenaries and street kids who joined for a gun, a salary and a ripperdoc | (pictures: black with acid lime) | Walled district: the paramilitary kit, never the name or emblem |
| **Militech** | the American weapons and private military giant, Arasaka's rival | (pictures: olive and tan armor) | the Badlands police; no preset |

**What the wiki adds to our rules:**
- **Two of the gangs are defined by a people:** the Voodoo Boys are Haitian, the Valentinos Chicano. Two corporations
  are national: Arasaka is Japanese, Kang Tao Chinese. One gang leans on a national stereotype: the Scavengers are
  coded Russian.
- **The rest are defined by an idea:**
  - Maelstrom by the machine;
  - 6th Street by the neighborhood;
  - the Animals by muscle;
  - the Moxes by self-defense;
  - Barghest by the army.
- **Each preset takes the idea, the place and the gear, never the people,** and the user's own face and skin stay as
  they are.
- **Where a culture is real and public,** like the Chicano street with its saints and lowriders, we show it with
  respect as the street's own art. We never put a faith's signs on the person.
- **No preset for the Scavengers.** Their look is a national stereotype.

## Watson in depth (01.12.2026; the fan wiki's pages on Watson and its sub-districts, and Google Images by day and night)

**The district.** Watson "used to have it all": nightclubs, skyscrapers, offices and a top medical center. Economic
disaster ended that, and it is now "the bad neighborhood" of the city:
- one of the poorest districts, with factories and plants abandoned;
- the battleground of Maelstrom and the Tyger Claws;
- after the corporate war, a Japanese corporate consortium resettled the Japantown and Little China communities here;
- when the big corporation returned in the 2070s, the Japanese residents left and the Chinese diaspora moved in.

| Sub-district | Who | The place (wiki) | Seen in pictures |
|---|---|---|---|
| **Little China** | no gang claims it; the Tyger Claws come for fun | meant to be a second city center: towers, the Med Center, then crowded with immigrants, mostly of the Chinese diaspora. Poor now, but "its food, smells, neon lights, tucked-away little shops" draw crowds. Living blocks next to condos, gambling dens next to offices, suits walking past the homeless | megabuildings with stacked balconies, an elevated train, hazy sun through tall canyons, palms, crowds |
| **Kabuki** | **the Mox hold it now**; the Tyger Claws and Maelstrom come, but neither claims it | once a tidy cluster of corporate medical offices, now perhaps the poorest place outside Pacifica. By day: narrow tangled alleys of cheap food joints, seedy cosmetics shops and junk stores, decorated with Chinese lanterns and flickering neon. By night: the city's black market for implants, organs, combat drugs, prototypes and viruses, with back-room clinics in basements. Empty warehouses and factories to the north | strings of red lanterns over narrow wet lanes, blue and teal neon, a fogged round tower over the roundabout |
| **Kabuki market (the roundabout)** | (once a Tyger Claws market boss; now the diaspora's) | a "Chinese-inspired architectural gem", open at all hours, the most colorful shopping street of the city, old friends meeting over a bowl, children watching ads, workers buying cheap goods | a round tower and canopy over the plaza, stalls all around |
| **Northside** | **Maelstrom** (also the Mox and Scavengers) | the dead factory district: works shut by earthquake damage and lost investment, developments left unfinished; a row of tall apartment blocks built through the middle to hide the view from the rich; Maelstrom's hideouts, illegal braindance studios and loot warehouses in the empty buildings; "you move to Northside, you'll die in Northside" | by day: sun-bleached dust, storage tanks, cooling towers, warm haze over dirt lots; by night: blue-teal wet streets, orange glow, smoke |
| **The waterfront** | **the Japanese corporation**, closed to all others | a walled logistics port with motion sensors, electrified razor wire and turrets; automated warehouses, hangars and assembly lines; a "neomilitarist" complex built to dwarf the human form under hundred-meter logos | (not looked at) |

**What it means for the presets:**
- **Factory chrome is Northside:** Maelstrom's dead factories, already right. It could also be **day** (dust, tanks,
  cooling towers) for one more daylight look.
- **Night market sits closer to Kabuki than to Japantown.** Kabuki is a Chinese-diaspora bazaar held by the Mox, and
  its night trade is implants, organs and prototypes. I made it a Japanese red-satin crowd, which is the other
  district.
- **A truer Watson night would be the implant bazaar:**
  - the place: red lanterns over a narrow wet lane, flickering blue neon, a stall of chrome parts and cables, a
    glimpse of a back-room chair;
  - the person: wearing fresh, still-raw implants and a cheap jacket;
  - with no script, no gang and no people's signs.

## The other districts in depth (01.12.2026; the fan wiki's district and sub-district pages, and Google Images)

### Westbrook: "the best place to live and have fun, if you've got money"

Home of the rich, the famous and the corporations. Japantown is the cultural center of the city's Japanese community
and a base of the Yakuza families; the Tyger Claws rule it, **but only by night**, to stay clear of corporate
security by day.

| Sub-district | Who | The place | Light |
|---|---|---|---|
| **Japantown** | mostly people of Japanese descent; the Tyger Claws at night | by day clean and safe, crowded with tourists: bars, fine restaurants, gaming parlors, the cherry blossom market, a Shinto temple, love hotels and hostess clubs. By night the party district of the rich, with brothels and casinos | day: tourist crowds; night: red gates, red and teal, pink signs, wet streets |
| **Charter Hill** | mid-level corporate staff, artists, well-paid freelancers | new, well kept, built from scratch in the 2040s: work all day in the center, party in Japantown, sleep it off here | clean daylight (not looked at in detail) |
| **North Oak** | the super rich | the newest and most exclusive district, free of poverty and gangs. Once arid hills, then 25 years of refugee favelas cleared by force in the 2050s. Gardeners keep plants alive, and lawns are cut into intricate showy patterns | modernist glass villas on green hills, infinity pools, palms, a clear blue sky |

### City Center: "the corporate showcase"

"Sleek skyscrapers form a brutalist, fortress-like skyline". It is the most fortified part of the city.

| Sub-district | Who | The place | Light |
|---|---|---|---|
| **Corpo Plaza** | Arasaka, Militech, Biotechnica, Petrochem, Kang Tao and others | the old crown jewel, destroyed in 2023 by a nuclear blast in a corporate tower; the "Hot Zone" ruins were cleared of radiation by 2052, then rebuilt; brutal towers and blinding floodlights | clear blue day, dark glass and gold towers, floodlit at night |
| **Downtown** | the rich and the overworked; gangs guard the nightlife | first rebuilt as "Little Europe" in Western European style, then turned into a mix of cheap and neomilitarist architecture; huge offices and apartments, luxury hotels, posh restaurants, exclusive clubs, a waterfront of galleries, concert halls and ateliers; animated ads everywhere | glamour and ads at night, sketchy alleys after dusk |

### Heywood: "the biggest bedroom in the city", a district of contrasts

The rich north borders the center: parks and modern towers. The south is dangerous slums. The Valentinos and 6th Street
fight over it.

| Sub-district | Who | The place |
|---|---|---|
| **The Glen** | government; Valentinos and 6th Street in the south | planned as the seat of city power: City Hall and the Hall of Justice, corporate and financial buildings, megabuildings for the displaced, the elevated train; one of the safest areas thanks to police and private security |
| **Vista del Rey** | Valentinos | the poorest part of Heywood, born when Santo Domingo's people spread into the old Little China and Japantown; run-down blocks, poverty and violence |
| **Wellsprings** | middle class; tourists on the waterfront | the north is new and safe, with working stiffs and corporate clerks; a waterfront of boutiques, seafood restaurants, a mall and yachts on the bay; further south the buildings get smaller and older |

### Santo Domingo: "the corporations' testing ground"

One of the oldest districts. Corporations tear down old factories to build new ones, while people live in crowded
megabuildings. It became 6th Street's home when veterans "took matters into their own hands".

| Sub-district | Who | The place | Light |
|---|---|---|---|
| **Arroyo** | 6th Street (and guarded corporate sites) | always under construction: an old power plant, robot factories, a logistics center, a giant junkyard, unfinished buildings; closed factories as 6th Street's hideouts | dusty sun |
| **Rancho Coronado** | 6th Street keeps the peace; factory workers and some tired corporate staff | sold as "the real American dream": a self-contained town of identical mid-twentieth-century houses with its own bars, shops, school, park and metro, now in visible neglect | sunny palms, dry gardens, power lines, desert hills behind |

### Pacifica: the resort that never opened

Meant as a vacation paradise for the ultra-rich, guarded by Militech, with golden beaches and luxury hotels. The money
dried up, and in 2077 it is a lawless combat zone, no longer counted as part of the city.

| Sub-district | Who | The place |
|---|---|---|
| **Coastview** and **West Wind Estate** | Voodoo Boys; the Animals at the unfinished mall | when investors tried to restart the project around 2070, the locals had turned the half-built resort into favelas. The police were pushed out after weeks of riots, and the city cut off all services. Outsiders need the gang's okay. In pictures: bare concrete resort towers on sand by the sea |
| **Dogtown** (once "Serenisands") | Barghest | a walled-off part, once the luxury heart of the resort, Militech its main investor; "a city within the city", now with container slums, a neon pyramid club and a wrecked luxury tower |

### The Badlands

"Unchecked resource extraction, burning oil fields, rampant pollution":
- the north: oil fields;
- the east: chemical wastelands and landfills under acid rain;
- the south: mostly desert, softened by protein farms and a power plant;
- in between: endless dry scrub, abandoned towns and dry lake beds.

### What it means for the presets

- **Lowrider block is Vista del Rey,** the poorest and most Valentino part. The run-down blocks and the street murals
  are right; the Glen's government towers and Wellsprings' waterfront are other moods.
- **Seaside ruin is Coastview,** and right: the half-built resort turned favela by the sea.
- **Walled district is Dogtown,** and right.
- **Desert nomads is the southern Badlands,** and right. The north (oil fields) and the east (chemical waste, acid
  rain) are darker looks for later.
- **Three daylight looks the city offers that we do not use yet:**
  - North Oak: a glass villa, a patterned lawn, an infinity pool; the rich and loud;
  - Rancho Coronado: the faded "American dream" suburb under 6th Street, sunny;
  - Corpo Plaza: brutal towers, floodlights, a crisp suit.

## Marcin's own screenshots (01.12.2026, first batch)

Marcin took photo-mode shots in the game and put them in `~/Documents/Cyberpunk 2077/`, sorted by district and by
faction: about 210 pictures. Many places come as a pair, the same view by day and at night. They are research only:
- they stay in that folder;
- nothing of them goes into the app, git or a prompt;
- contact sheets for viewing were made in the scratchpad only.

More are coming. Below is what they show, and where they correct the earlier rounds.

### People

| Faction | What the shots show |
|---|---|
| **Maelstrom** | Their club bar: red light, skull motifs, smoke. Women in crop tops and mohawks, metal arms. **Faceplates that replace the face**, chrome and black with a cluster of glowing red lenses across it; heavy goggles and red multi-eye optics. They are seen by day under the overpasses of the north too |
| **Tyger Claws** | **By day** in Kabuki and Japantown: teal walls, red lanterns. White tank tops, arms covered in colorful tattoos, pink accents, red and green motorcycle jackets, LED masks, a glowing pink sword, street bikes |
| **6th Street** | Sunny back alleys under billboards. Tan and orange cargo trousers with stripes, camo trousers, **blue sleeve bands** (the blue accent Marcin named), cowboy hats, caps, bandanas, white sneakers, plate carriers |
| **Mox** | Their club: neon pink and cyan outlines on the walls, hair in buns, latex, a pink bat, crop tops |
| **Aldecaldos** | A blazing desert camp under yuccas, with tankers and blue crates. **Olive-green coveralls with red and orange harness straps**, leather vests, caps; women in orange and yellow racing jackets with red; trucks |
| **Wraiths** | The desert under a hard sun: **teal-dyed mohawks** and some pink hair, gas masks and respirators, hooded black leather coats, tattered dark clothes with teal touches; scrap pinwheel sculptures among the yuccas |
| **Militech militia** (the Badlands police) | **Black armor with yellow honeycomb camouflage**, black helmets with yellow visors, black armored trucks among boulders and yuccas. Not olive and tan, as the Google round guessed |
| **Arasaka** | Dark interiors, red-lit gates with a guard mech, an aircraft in the rain |
| **NCPD** | Dark blue uniforms and caps, white and teal police cars |
| **Trauma Team** | White and teal medics in an air vehicle |
| **Voodoo Boys** | A netrunner in a long leather coat, cables in the hair, in the dark |
| **Animals** | A woman in a gold puffer jacket and a crop top, muscled, in a sunlit gym |

### Places, each by day and by night

| Place | Day | Night |
|---|---|---|
| **Northside** | sun-bleached concrete, wide empty streets, palms, curved elevated rail, red-and-white striped chimneys, orange steel frames | deep brown-red sodium haze, almost dark |
| **Kabuki** | teal-green high-rise tenements with balconies and AC units, red neon characters, green street signs, orange walkways, hazy | the same in teal and red neon |
| **Little China** | teal façades, orange steel frames, big blue glass towers, palms; a plaza of red lanterns strung over a market | deep blue-teal with the red lanterns glowing |
| **Arasaka waterfront** | black walls with red trim, a palm plaza, red-and-white towers, megablock rooftops at sunset | cold white light on black |
| **Wellsprings** | yellow grid-painted junctions, tall towers with orange and teal neon trim, a palm waterfront with boats | wet asphalt mirroring orange and pink neon |
| **The Glen** | blocky towers with orange panels, an orange elevated walkway, palms, big billboards, a gang mural with police graffiti | dark blue with lit windows |
| **Rancho Coronado** | wide empty streets, dry grass, shabby one-storey houses in teal and pastel, palms and power poles, a Ferris wheel, a gas station, an elevated train, hazy bright sun | dark teal, a pink-lit Ferris wheel |
| **Arroyo** | a car junkyard under highway overpasses | a fire among the wrecks |
| **Corpo Plaza** | big yellow-and-black hazard stripes on the crossings, golden-lit towers, dark glass, palms in shafts of sun | gold windows, wet streets |
| **Downtown** | yellow-and-black striped crossings, huge fashion billboards, a cable-stayed bridge | the same, neon-lit |
| **Badlands, east** | scrap pinwheel sculptures and wind turbines, yuccas, a cracked road, a pink starburst neon sign of a roadside motel, the city far off | pitch dark teal, the sign glowing |
| **Dogtown** | a dusty sunlit lot under a huge banner, the glass pyramid, palms | warm lanterns and string lights in the trees, a fire |
| **The netrunner club** (Little China) | teal and green light, glass, chrome | |

### What changes

- **Yellow and black is the city's road paint:** hazard stripes on the crossings of the center, and the Militech
  militia's armor. Barghest's black and acid lime is its cousin, which fits a former Militech unit.
- **Teal is Watson's color by day** (Kabuki, Little China), not only by night, with red lanterns and orange steel.
- **The Glen and Wellsprings have orange steel walkways, yellow grid junctions and blocky towers.** Round 48's truss
  walkway was close; the color should be orange.
- **The Aldecaldos are olive coveralls with red and orange straps,** and orange racing jackets. Desert nomads (navy
  with orange) is near but not right.
- **The Wraiths are teal mohawks and hooded black leather.** The acid rain raider (black with dark teal) is right.

## How we take it without taking it

- **No gang, no district and no corporation is named:** not in a preset, a prompt or a page. The preset names are our
  own and generic: "Night market", "Sunny barrio".
- **The gangs' marks are their marks,** so we take only the kind of thing, never the one thing that identifies the gang:
  - the chrome cult's glowing red optics become "a cluster of small lenses in place of one eye, glowing amber";
  - the barrio gang's saint tattoos become "fine-line religious tattoos", gold chrome and a rosary, which are real-world
    Chicano culture, not the game's;
  - no swords and no bike club patches;
  - nothing on the back of a jacket;
  - no tiger, no logo, no sigil.
- **The preset dresses the person and places them; it never changes who they are.** The barrio is a style and a
  street, not an ethnicity. The face, the skin tone and the features stay the user's.
- **The stop's acid yellow and cyan becomes one preset of many,** in line with the first round's finding that the
  yellow is the game's brand mark.

## Proposal: six neighborhoods, six palettes (each one row of the map, in our own words)

The base prompt becomes neutral. It names no colors and no place, only what every corner of the city shares:
- late-21st-century street portrait;
- visible chrome cyberware that reads at a glance;
- a dense layered city behind;
- signs only as blurred blocks of colored light;
- no logos, no readable text.

Each preset brings the rest: the place, the time of day, its colors and its people.

| # | Preset | Time | Palette | The person | The place |
|---|---|---|---|---|---|
| 1 | **Night market** | night, after rain | deep violet, lantern red, warm white | an embroidered satin jacket, glowing fine-line tattoos down the neck, little chrome | a winding bazaar of stalls under paper lanterns, steam, signs stacked up the walls (no flower holograms or giant statue: those are the market's own) |
| 2 | **Sunny barrio** | high noon | gold, brick red, turquoise sky, warm skin light | a loud patterned vest, gold chrome along the jaw and a gold-plated ear, a rosary, fine-line tattoos | painted murals, palm trees, the chrome and gloss of a polished classic car behind |
| 3 | **Factory chrome** | night | rust, black steel, sodium orange, white sparks | a metal plate over half the face, a cluster of small amber lenses in place of one eye (never red: red eyes are the gang's mark), oil-stained work clothes | a factory floor, smoke, welding sparks, cables |
| 4 | **Seaside ruin** | sunset | pink and orange sky, sea blue, bare grey concrete | a tight dark suit wired at the neck with thin teal cables, a netrunner's visor pushed up | an unfinished concrete resort hotel by the ocean, graffiti, an empty coaster far off |
| 5 | **Candy club** | late night | bubblegum pink, lilac, chrome, glitter | glossy candy-colored plastic and latex, chrome studs, glitter on the cheekbones | a club bar with a mirror ball and neon tubes |
| 6 | **Desert nomads** | golden hour | sand, rust, sun-faded denim blue, a low orange sun (never the raiders' black and blue) | sun-faded leather and denim, a bandana at the neck, scratched chrome at the jaw, dust | a dusty desert road, wind turbines, a converted truck |
| (7) | **Walled district** (replaced the neon alley, round 42) | night | black and acid lime (from pictures: not olive, as round 42 guessed), orange haze and fires, a hard white floodlight | black tactical gear with acid-lime straps, lime-and-black camo, a tan shemagh, no name or emblem | a checkpoint in the border wall, container slums behind razor wire |

The current Megablock hallway and Badlands highway become Factory chrome and Desert nomads.

**On the stop page:** Sunny barrio, Night market and Seaside ruin. Daylight, night and sunset show at a glance that the
look is not only dark.

## The test

- One demo per preset, six edits, about $0.30. Each goes on a different sample person, never the same person twice in
  one look.
- What to check on each:
  - the face, skin tone and features are clearly the person's;
  - the chrome reads at 241 px and at 46 px;
  - the place and its time of day match the preset;
  - the palettes differ from each other at a glance (a contact sheet of all six side by side);
  - no logos, no readable text;
  - nothing that reads as a gang of the game.
- Optionally, before the renders and for research only:
  - look at screenshots of each district by day and by night, kept in the scratchpad with their sources;
  - check the palettes that come from memory above.

  Nothing of them goes into the app.

## Sources

- Why the yellow: [80.lv](https://80.lv/articles/cd-projekt-red-explained-why-it-used-bright-yellow-for-cyberpunk-2077),
  [TweakTown](https://www.tweaktown.com/news/76570/cd-projekt-red-reveals-why-cyberpunk-2077s-cover-art-is-yellow/index.html),
  [Game World Observer](https://gameworldobserver.com/2022/05/25/cd-projekt-cyberpunk-2077-yellow-coca-cola),
  [1000 Logos](https://1000logos.net/cyberpunk-2077-logo/)
- Lighting: [80.lv lighting and environments](https://80.lv/articles/creating-lighting-and-environments-for-cyberpunk-2077/),
  [GDC 2022 session](https://www.gamedeveloper.com/marketing/find-out-how-cyberpunk-2077-lit-up-night-city-in-this-gdc-2022-session)
- Districts and color: [RPG Site interview](https://rpgsite.net/interview/8896-cyberpunk-2077-interview-exploring-the-environment-with-senior-concept-artist-marthe-jonkers),
  [GamingBolt](https://gamingbolt.com/?p=413490), [GamesRadar](https://gamesradar.com/with-cyberpunk-2077-cdpr-wants-each-district-of-night-city-to-have-its-very-own-atmosphere-and-vibe),
  [PC Gamer concept art](https://pcgamer.com/heres-some-beautiful-new-cyberpunk-2077-concept-art)
- Styles: [Shacknews](https://shacknews.com/article/120937/cyberpunk-2077-will-feature-four-specific-fashion-styles),
  [Altchar](https://www.altchar.com/game-news/cyberpunk-2077s-fashion-styles-explained-a9rIZ6t3Pd3q),
  [Fextralife](https://cyberpunk2077.wiki.fextralife.com/Styles)
- Implants: [PC Gamer character creation](https://www.pcgamer.com/cyberpunk-2077-character-customization-creation)
- Gangs and districts: [Fextralife](https://cyberpunk2077.wiki.fextralife.com/Gangs),
  [Game8](https://game8.co/games/Cyberpunk-2077/archives/Factions-Gangs),
  [Windows Central](https://www.windowscentral.com/list-gangs-cyberpunk-2077),
  [a fan page on the gangs](https://yanislucero.github.io/Cyberpunk-2077-fanpage/pages/gangs.html),
  [GamesRadar](https://www.gamesradar.com/cyberpunk-2077-gangs-explained),
  [the studio's street photography guide](https://www.cyberpunk.net/en/news/50110/your-trip-to-night-city-best-spots-for-street-photography)
- Neon portrait practice: [Photography News](https://www.photographynews.co.uk/learning/how-to-capture-dazzling-neon-street-portraits/),
  [DIY Photography](https://www.diyphotography.net/how-to-create-studio-lighting-setup-for-these-futuristic-neon-portraits/),
  [Skylum](https://blog.skylum.com/cyberpunk-aesthetic/)

These are mostly sources from 2019 to 2022, written before and around the release. No screenshot or frame was
downloaded; nothing of the work goes into the app.
