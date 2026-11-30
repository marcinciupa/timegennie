# TimeGennie: the past as fiction remembers it
## Part 8c: settings from 1900 to about 2015 (below the axis, "fiction")

**What this layer is.** The historical stops show the past through its own media. These stops show the past as famous
films, series, games and anime painted it **in hindsight**: a 1922 lawn party as a 2013 film gilds it, 1983 small-town
America as a 2016 series remembers it. They hang below the axis, tagged with the kind of work and its year ("film,
2013"). They are not the never-came lane (`never-came.ts`): those are futures imagined in their own day. Nothing here
was made in the year it shows; the shortest gap is four years (the 1997 Paris café, made 2001).

**How this was checked.** Each setting year marked **(v)** was confirmed by a web search this session; the source URL is
given. **(k)** means well-known canon not re-checked this session: check it before shipping. Stills and key art were
studied from the URLs listed; nothing was saved in the repo.

**Naming rule applied.** Names, lines, prompts and icons never carry a title, character, actor, studio, coined word,
logo or signature piece. The real titles live only in this doc (and `docs/titles.json` once these stops are added, so
`check.ts` guards them).

**Prompt rule.** The fragments below are the era's style in the comma-separated form `never-came.ts` uses. The builder
adds the identity guard, "the person is alone", head-and-shoulders framing and the no-text clause, so fragments never
say "no X". Live-action stops say "a film still, photographed, not drawn" (lesson 7, round 1); the anime and game stops
name their render style plainly.

---

## 0. Summary

- **18 stops**, from the 1899 frontier to a 1997 Paris café. The 20th century is dense, so the stops are spread one or
  two per decade and picked for a look you can tell apart at thumbnail size.
- **Kinds:** 9 films, 3 series, 3 games, 1 anime series, 1 Korean drama, 1 Indian film. **Outside the US:** Korea, Japan,
  China, Hong Kong, India, Mexico, France, and a central European fantasy hotel.
- **The strongest pure "looks"** (they read even with no costume at all): the pink 4:3 hotel, the red-and-green rain
  corridor, the black-and-white world bleeding into color, the silver 65 mm courtyard, the green-gold Paris café, the
  flare-lit ruins, the magenta-teal neon bay.
- **Hardest IP calls** (details in each stop's "care"):
  1. **The neon bay 1986:** the game's look is built on a floral shirt, a pastel jacket over a T-shirt (borrowed from a
     1980s TV show) and painted cover tiles. All three are out; we keep only the light (magenta-teal sunset, deco neon).
  2. **The Taisho lantern night:** the anime's checked jacket, flame cloak, card earrings, bamboo muzzle and swords are
     the whole silhouette. We keep generic Taisho street fashion (hakama with boots, a student's collar), lantern light
     and the luminous digital compositing.
  3. **The rain-lit corridor 1962:** the film's high-collared dresses are its most famous image, yet the dress itself
     is a common garment of 1960s Hong Kong. We allow "a high-collared fitted dress" in plain colors and never a print,
     sequence of dresses or the pose against the wall.
  4. **The maiden voyage 1912:** a real disaster with 1,500 dead. The stop is the voyage before: never the ice, the
     night, the sea, the lifeboats or the bow pose; it lives in the warm deck light of the first days.
  5. **The flare-lit ruins 1917:** a war stop. No wounds, no bodies, no weapons in frame, no badges or poppies; it is
     a face lit by a falling flare.
- **Dropped:** the 1940s war beach (too violent for a selfie), the 1919 razor gangs (the look is the cap and haircut),
  the 2003 dorm-room founder story (the look is generic without the hoodie), the 1930s gangster game (sepia Prohibition
  reads like our gold 1922 and the 1947 precinct), and others in section 3.

## 1. The stops

| # | id | Own name | Snap year (range) | Kind, made | Region | Look in one line |
|---|---|---|---|---|---|---|
| 1 | `frontier-1899` | Last outlaw summer 1899 | 1899 (1898 to 1907) | game, 2018 | US | Golden painterly frontier light |
| 2 | `hanseong-1902` | Hanseong dawn 1902 | 1902 (1900 to 1907) | series, 2018 | Korea | Hanbok and Western coats, soft dawn |
| 3 | `haveli-1905` | Chandelier haveli 1905 | 1905 (1900 to 1917) | film, 2002 | India | Gold, crimson and a thousand lamps |
| 4 | `maiden-voyage-1912` | Maiden voyage 1912 | 1912 (1910 to 1914) | film, 1997 | Atlantic | Warm deck light, white lace, brass |
| 5 | `flare-ruins-1917` | Flare-lit ruins 1917 | 1917 (1914 to 1918) | film, 2019 | France | Orange flarelight on mud and stone |
| 6 | `taisho-lantern-1918` | Taisho lantern night 1918 | 1918 (1912 to 1926) | anime, 2019 | Japan | Glowing lanterns, luminous cel night |
| 7 | `jazz-lawn-1922` | Gilded jazz lawn 1922 | 1922 (1920 to 1929) | film, 2013 | US | Champagne gold, glitter, deco |
| 8 | `lantern-court-1925` | Red lantern courtyard 1925 | 1925 (1916 to 1928) | film, 1991 | China | Lantern red in a grey stone court |
| 9 | `pink-hotel-1932` | Pink mountain hotel 1932 | 1932 (1930 to 1939) | film, 2014 | Central Europe | Pastel pink, symmetry, 4:3 |
| 10 | `precinct-noir-1947` | Precinct noir 1947 | 1947 (1945 to 1949) | game, 2011 | US | Hazy gold Los Angeles or monochrome |
| 11 | `color-seeps-1958` | Color seeping in 1958 | 1958 (1954 to 1959) | film, 1998 | US | Black and white turning to color |
| 12 | `drowned-deco-1960` | Drowned deco city 1960 | 1960 (1958 to 1960) | game, 2007 | Atlantic | Bronze deco, sea-green leaks |
| 13 | `madison-smoke-1960` | Madison Avenue smoke 1960 | 1960 (1960 to 1969) | series, 2007 | US | Mid-century office, warm haze |
| 14 | `rain-corridor-1962` | Rain-lit corridor 1962 | 1962 (1962 to 1966) | film, 2000 | Hong Kong | Deep red and green, rain, slow time |
| 15 | `silver-court-1971` | Silver courtyard 1971 | 1971 (1970 to 1971) | film, 2018 | Mexico | Crisp silver 65 mm black and white |
| 16 | `flashlight-1983` | Flashlight suburb 1983 | 1983 (1982 to 1986) | series, 2016 | US | Autumn dusk, flashlight beams |
| 17 | `neon-bay-1986` | Neon bay 1986 | 1986 (1984 to 1989) | game, 2002 | US | Magenta-teal sunset, deco neon |
| 18 | `green-gold-cafe-1997` | Green-gold Montmartre 1997 | 1997 (1995 to 1999) | film, 2001 | France | Saturated green and red-gold |

---

## 2. Stop profiles

**1. `frontier-1899` · Last outlaw summer 1899 · 1899 (1898 to 1907)**
- **Line:** The frontier's last summer, golden and fading
- **Tag:** game, 2018.
- **Src:** *Red Dead Redemption 2* (Rockstar Games, 2018), the American West in 1899 (k: the opening card says 1899;
  re-check). [Wikipedia](https://en.wikipedia.org/wiki/Red_Dead_Redemption_2), photo mode references:
  [PC Gamer](https://www.pcgamer.com/red-dead-redemption-2-photo-mode), [GTABase](https://www.gtabase.com/red-dead-redemption-2/photo-mode/).
- **Look:**
  - Palette: `#C98A3D` `#E9C88A` `#5B6B4E` `#3A2C22` `#9DB4C8`.
  - Light: low golden-hour sun raking through dust and pine, long soft shadows, volumetric haze.
  - Style: painterly game-engine realism, slightly warm and filmic, fine dust in the air.
  - Costume: weathered wide-brimmed felt hat, faded wool vest over a collarless cotton shirt, a neckerchief; or a
    high-necked prairie blouse with a shawl.
  - Setting: mountain meadow camp, muddy boomtown street, misty bayou at dawn. Mood: elegiac, a way of life ending.
- **Prompt:** "Late-1890s American frontier portrait as a modern open-world game paints it, head and shoulders, low golden-hour sun raking across the face through dust and pine haze, painterly game-engine realism with soft volumetric light, weathered felt hat with a wide brim or loose pinned-up hair, faded wool vest over a collarless shirt or a high-necked prairie blouse, sun-browned skin and a few days of dust, distant snowy mountains softly out of focus, quiet elegiac mood"
- **Care:** never the gang's or the hero's look: the satchel, the specific hat shape with a cord, the journal sketches,
  the horse, the dead-eye red tint, a revolver. No wanted posters with names. Never "Van der Linde" or any gang name.
  Native American dress is never a costume.
- **Capture:** an in-game photo-mode shot with a soft vignette and a warm filter; a variant as a sepia cabinet-style frame
  (code overlay, not the model).
- **Recognizability:** very high. One of the best-selling games ever (tens of millions of copies); its golden painterly
  light is a meme in itself ("every frame a painting").

**2. `hanseong-1902` · Hanseong dawn 1902 · 1902 (1900 to 1907)**
- **Line:** Old Seoul between hanbok and Western coats
- **Tag:** series, 2018.
- **Src:** *Mr. Sunshine* (Lee Eung-bok, writer Kim Eun-sook, tvN / Netflix, Korea, 2018), Hanseong in the early 1900s,
  framed from 1871 to the 1907 disbandment of the army (v).
  [Wikipedia](https://en.wikipedia.org/wiki/Mr._Sunshine_(2018_TV_series)),
  [Asia Society](https://asiasociety.org/australia/korea-mr-sunshine-television).
- **Look:**
  - Palette: `#E8DCC6` `#7A8C8A` `#3D3A36` `#B5523B` `#C9A86A`.
  - Light: soft morning haze, backlit through paper doors and over tiled roofs; muted, slightly cool earth tones.
  - Style: high-budget Korean drama cinematography, shallow focus, gentle bloom, painterly color.
  - Costume: a mix of the era: a white or jade silk hanbok under a Western wool overcoat; a black horsehair gat and
    dopo; a Western three-piece suit with a high collar; a lace blouse with a long skirt and a parasol.
  - Setting: tiled-roof alley at dawn, a Western-style hotel bar, a stone city gate. Mood: romantic, dignified, a
    country at a turning point.
- **Prompt:** "Early-1900s Seoul as a lavish Korean period drama photographs it, a film still, photographed, not drawn, head and shoulders, soft hazy dawn light backlighting the hair, muted jade, ivory and slate palette with one warm rust accent, a silk hanbok worn under a Western wool overcoat, or a high-collared Western suit, or a traditional black horsehair hat, tiled curved rooftops and a stone gate softly out of focus behind, shallow depth of field, gentle bloom, dignified wistful expression"
- **Care:** the setting is the eve of Japanese colonization and the independence struggle: never armies, uniforms,
  flags, executions or the 1907 battle. The drama was criticized for stereotyping Japanese characters: the app shows no
  nationality as villain. Never a lead's US Marine uniform or a sniper rifle.
- **Capture:** a 16:9 drama still with gentle bloom, or a hand-tinted visiting card of the period (code overlay).
- **Recognizability:** high in Korea and among Netflix K-drama fans (one of the highest-rated Korean cable dramas); the
  hanbok-under-overcoat silhouette reads "this era" at once to that audience.

**3. `haveli-1905` · Chandelier haveli 1905 · 1905 (1900 to 1917)**
- **Line:** A Bengal mansion lit by a thousand lamps
- **Tag:** film, 2002.
- **Src:** *Devdas* (Sanjay Leela Bhansali, India, 2002), after Sarat Chandra Chattopadhyay's 1917 novel; the feudal
  splendor of early-20th-century Bengal under the Raj, no year stated on screen (v for the period, the snap year is
  ours). [Wikipedia](https://en.wikipedia.org/wiki/Devdas_(2002_Hindi_film)),
  [Outlook India](https://www.outlookindia.com/art-entertainment/23-years-of-devdas-what-survives-of-the-iconic-film),
  [Iowa: the Devdas phenomenon](https://indiancinema.sites.uiowa.edu/devdas).
- **Look:**
  - Palette: `#8E1B1B` `#D4A12A` `#F3E2B3` `#1F4E5A` `#2A1A12`.
  - Light: hundreds of oil lamps and crystal chandeliers, warm flicker, gold reflections; stained-glass color spill.
  - Style: opulent saturated Hindi-film color, heavy gold, deep shadows, lens flare from lamps.
  - Costume: a heavy silk sari with a wide gold border and gold jewelry; a silk kurta with a shawl.
  - Setting: a mansion of colored glass, a courtyard of oil lamps, a river ghat at dusk. Mood: grand, tragic romance.
- **Prompt:** "Early-1900s Bengal as a lavish Hindi period film paints it, a film still, photographed, not drawn, head and shoulders, the face lit by the warm flicker of hundreds of small oil lamps, crystal chandeliers glittering behind, deep crimson and gold palette with touches of teal from colored glass, a heavy silk sari with a wide gold border and fine gold jewelry, or a cream silk kurta with an embroidered shawl, rich saturated color, soft lens flare, yearning expression"
- **Care:** the story turns on alcoholism and a courtesan: the stop shows neither (no glass, no dance pose, no "courtesan"
  framing). Never the leads' specific saris or the lamp-carrying dance. Sindoor and a bindi are religious and marital
  signs: never add them by default; respect them where the user's own photo has them.
- **Capture:** a widescreen film still with warm lamp flare; a variant as a hand-painted Indian film lobby card (code
  border).
- **Recognizability:** very high in South Asia and the diaspora (a landmark of 2000s Hindi cinema, Cannes premiere); the
  wall of lamps and gold reads at a glance.

**4. `maiden-voyage-1912` · Maiden voyage 1912 · 1912 (1910 to 1914)**
- **Line:** First days on a great liner, warm and new
- **Tag:** film, 1997.
- **Src:** *Titanic* (James Cameron, 1997), April 1912 (v: ASC describes the aim of feeling "right there in 1912").
  [ASC, December 1997](https://theasc.com/magazine/dec97/titanic/ahod/pg2.htm), [ASC podcast with Russell Carpenter](https://theasc.com/podcast/titanic-20th-anniversary-russell-carpenter-asc/),
  [Wikipedia](https://en.wikipedia.org/wiki/Titanic_(1997_film)).
- **Look:**
  - Palette: `#F4E6CC` `#C8A15A` `#2E4A5E` `#8B2F3A` `#EDEBE6`.
  - Light: warm amber afternoon sun on white decks, gilded highlights; neutral period color by day.
  - Style: big-studio 35 mm film, clean neutral color, warm golden highlights (the ASC notes: blue fill, gold highlights).
  - Costume: an Edwardian lace and silk afternoon gown, an upswept hairdo with a wide hat; a high wing collar and morning
    coat; or a third-class wool cap and waistcoat.
  - Setting: a sunlit promenade deck with white railings, a carved oak grand stair under a glass dome, a lively steerage
    party hall. Mood: hope, romance, a new world ahead.
- **Prompt:** "1912 ocean liner portrait as a big 1990s period film photographs it, a film still, photographed, not drawn, head and shoulders, warm amber afternoon sun on a white promenade deck, glints of polished brass, Edwardian lace and silk with an upswept hairdo, or a high wing collar and dark morning coat, or a wool flat cap and waistcoat, calm open sea far behind softly out of focus, warm golden highlights against cool blue shadow, hopeful bright-eyed expression"
- **Care:** a real disaster: more than 1,500 people died. The stop is the voyage before it: never the iceberg, night, cold
  water, lifeboats, tilt, the word "unsinkable", the ship's name, the White Star flag or funnels shown whole. Never
  the bow pose with arms out, the blue diamond necklace, the drawing scene or the car scene. Ship-name text never on
  life rings. A gentle note in the hint ("a 1997 film about a liner's maiden voyage in 1912") is enough.
- **Capture:** a widescreen 35 mm film still; a variant as a ship's souvenir photographer's postcard (code overlay).
- **Recognizability:** among the highest-grossing films ever; the warm deck light and Edwardian lace read at once.

**5. `flare-ruins-1917` · Flare-lit ruins 1917 · 1917 (1914 to 1918)**
- **Line:** A night of falling flares in a burning town
- **Tag:** film, 2019.
- **Src:** *1917* (Sam Mendes, cinematography Roger Deakins, 2019), the Western Front in 1917 (v); the night sequence in
  the ruins of Écoust-Saint-Mein, lit by flares on wires and a burning church (v). Companion for the daylight variant:
  *All Quiet on the Western Front* (Edward Berger, Germany, 2022).
  [British Cinematographer](https://britishcinematographer.co.uk/exclusive-interview-roger-deakins-cbe-bsc-asc-on-1917-bc97/),
  [AFC](https://afcinema.com/The-Theatre-of-Operations.html), [StudioBinder](https://studiobinder.com/blog/1917-one-shot-cinematography),
  [Wikipedia](https://en.wikipedia.org/wiki/1917_(2019_film)).
- **Look:**
  - Palette: `#E8742A` `#F6C26B` `#2A2522` `#5E5A4E` `#8C9A8A`.
  - Light: a falling magnesium flare overhead, hard orange key swinging across the face, shadows sliding over ruined
    stone; the rest near black. Daylight variant: flat overcast green-grey on chalk mud.
  - Style: large-format digital, deep blacks, naturalistic, long-take immediacy.
  - Costume: a khaki wool tunic with a plain collar, a plain steel helmet (no badge), a canvas strap; grime and sweat.
  - Setting: burning town ruins at night, a chalk trench at dawn, a cherry orchard in blossom. Mood: tense, exhausted,
    unbearably alive.
- **Prompt:** "Great War portrait as a modern long-take war film lights it, a film still, photographed, not drawn, head and shoulders, night in the ruins of a stone town, a falling flare overhead throwing a hard swinging orange light across one side of the face while the rest falls into deep shadow, embers drifting, khaki wool tunic and a plain steel helmet, grime and sweat on the skin, broken arches glowing far behind, tense exhausted wide-eyed expression, large-format clarity with deep blacks"
- **Care:** war and millions of real dead. No wounds, blood, bodies, rats, gas masks or weapons in frame; no regimental
  badges, flags or poppies (remembrance symbols are not decoration). Never the long run across the line, the river or
  the singing soldier. Offer a gentler setting (the orchard) first in the list.
- **Capture:** a 1.90:1 large-format film still; a variant as a soldier's small cabinet photo of 1917 (the historical
  layer already has that medium).
- **Recognizability:** high: a 2019 awards favorite famous for its "one shot" and its flare-lit night, the most-shared
  frame of the film.

**6. `taisho-lantern-1918` · Taisho lantern night 1918 · 1918 (1912 to 1926)**
- **Line:** Lantern-lit Tokyo nights, as a hit anime draws
- **Tag:** anime, 2019.
- **Src:** *Demon Slayer: Kimetsu no Yaiba* (Koyoharu Gotouge manga 2016; ufotable anime, Japan, 2019), the Taisho era
  1912 to 1926, no year stated (v). Companion: *The Wind Rises* (Studio Ghibli, 2013) for a daylight, watercolor
  1920s (see section 3).
  [CBR](https://www.cbr.com/when-demon-slayer-takes-place-and-why-the-time-period-matters-to-the-story/),
  [Game Rant](https://gamerant.com/demon-slayer-taisho-era-history/), [Sportskeeda](https://sportskeeda.com/anime/when-demon-slayer-takes-place-time-period-era-explained).
- **Look:**
  - Palette: `#141A33` `#E8A33D` `#C2364A` `#5C7DB8` `#F2E6D0`.
  - Light: warm paper lanterns and gaslamps against an indigo night, rim light on the hair, glowing particles in the air.
  - Style: modern TV anime: crisp clean line art, cel shading with luminous digital compositing, painted backgrounds,
    flowing ukiyo-e-like water and flame swirls as light effects.
  - Costume: generic Taisho street fashion: a kimono under a Western coat, a hakama with lace-up boots and a ribbon in the
    hair, a dark high-collared student jacket with brass buttons, a bowler hat.
  - Setting: an Asakusa-like entertainment street with lanterns, a quiet mountain path under a full moon, a steam train
    at night. Mood: wonder with a shiver of danger.
- **Prompt:** "Taisho-era Japan as a modern TV anime draws it, an anime cel, head and shoulders, crisp clean line art with cel shading and luminous digital glow, warm paper lanterns and gaslamps against a deep indigo night, soft rim light on the hair, tiny glowing particles drifting, a kimono under a Western wool coat or a hakama with a hair ribbon or a high-collared dark student jacket with brass buttons, a lantern-lined entertainment street softly painted behind, flowing swirls of light like ukiyo-e water, determined gentle expression"
- **Care:** the hardest silhouette in the set. Never a checkered green-and-black pattern, a flame-edged cloak, hanafuda
  earrings, a bamboo muzzle, a boar's head, swords or blade colors, the corps uniform with its kanji, a forehead scar,
  demons or claws. Wisteria is a plot device: keep it out of the default prompt (a setting option at most, reviewed).
  Never the "breathing" forms or the word for them.
- **Capture:** an anime cel at 16:9, with a code option for a painted night sky and drifting light motes.
- **Recognizability:** enormous: among the best-selling manga ever, and its 2020 film was Japan's top-grossing film of
  all time. Lantern light plus glowing swirls plus Taisho dress is the shared shorthand.

**7. `jazz-lawn-1922` · Gilded jazz lawn 1922 · 1922 (1920 to 1929)**
- **Line:** A Long Island party in champagne and glitter
- **Tag:** film, 2013.
- **Src:** *The Great Gatsby* (Baz Luhrmann, costumes and design Catherine Martin, 2013), Long Island and New York,
  summer 1922 (v). Novel: F. Scott Fitzgerald, 1925 (public domain in the US since 2021, the film's look is not).
  [Screen Daily](https://screendaily.com/features/catherine-martin-the-great-gatsby/5065722.article),
  [Collectors Weekly](https://www.collectorsweekly.com/articles/?p=46864), [Wikipedia](https://en.wikipedia.org/wiki/The_Great_Gatsby_(2013_film)).
- **Look:**
  - Palette: `#D9B45A` `#F5E7C4` `#1C1C1C` `#7FA6A0` `#E9D5D0`.
  - Light: warm gold party light, a shower of confetti and fireworks glow, glitter in the air; high-gloss.
  - Style: hyper-saturated, glossy, deco-gold digital, fast and dreamy.
  - Costume: a beaded drop-waist dress, a pearl rope, a finger-wave bob or a jeweled headband; a cream or white
    tailored suit, slicked hair.
  - Setting: a mansion lawn party at night, a deco ballroom, a convertible on a dusty road. Mood: euphoric excess.
- **Prompt:** "Jazz-age 1920s party portrait as a dazzling modern film gilds it, a film still, photographed, not drawn, head and shoulders, warm gold light, falling confetti and soft bokeh of a thousand party lights, glossy champagne, black and pale jade palette with geometric gold deco lines behind, a beaded drop-waist dress with a long pearl rope and finger-waved hair, or a cream tailored suit with slicked hair, glitter catching the light, euphoric dreamy expression"
- **Care:** never the green light across the water, the billboard eyes, the yellow car, the raised-glass toast with
  fireworks (a famous meme pose), the shirt-throwing, or a champagne tower. Never the name of the host or the house.
  The 1920s gangster and bootlegging side stays out.
- **Capture:** a glossy widescreen film still with gold flare; a variant as a deco party invitation frame (code).
- **Recognizability:** very high; the film made "a Gatsby party" a household phrase for gold-and-glitter 1920s.

**8. `lantern-court-1925` · Red lantern courtyard 1925 · 1925 (1916 to 1928)**
- **Line:** Red lanterns glowing in a grey stone court
- **Tag:** film, 1991.
- **Src:** *Raise the Red Lantern* (Zhang Yimou, cinematography Zhao Fei, China / Hong Kong / Taiwan, 1991), the
  Warlord Era of the 1920s, shot in the Qiao Family Compound in Shanxi (v).
  [Wikipedia](https://www.wikipedia.org/wiki/Raise_the_Red_Lantern), [Deep Focus Review](https://deepfocusreview.com/definitives/raise-the-red-lantern/),
  [Encyclopedia.com](https://encyclopedia.com/arts/culture-magazines/raise-red-lantern).
- **Look:**
  - Palette: `#C21E1E` `#F08A3E` `#5E6166` `#2B2D31` `#E7E1D6`.
  - Light: dozens of red silk lanterns glowing at night, the face washed in warm red-orange; grey stone and snow by day.
  - Style: 35 mm, strict frontal symmetry, saturated single color against cold grey.
  - Costume: a padded silk jacket with a mandarin collar and knot buttons; a dark scholar's robe; neat hair in a low knot.
  - Setting: a walled courtyard at night under lanterns, a snowy rooftop, a dim room with lattice screens. Mood:
    beautiful and trapped, a quiet ritual.
- **Prompt:** "1920s northern China as a celebrated early-1990s Chinese art film frames it, a film still, photographed, not drawn, head and shoulders, the face washed in warm red-orange light from many glowing red silk lanterns, cold grey stone walls and tiled eaves behind in strict symmetry, a padded silk jacket with a mandarin collar and knot buttons or a dark scholar's robe, hair neatly in a low knot, saturated red against slate grey, still composed expression with something held back"
- **Care:** the story is about concubinage, cruelty to women and a death: never the "fourth wife" framing, the foot
  massage, burned lanterns, kneeling in the snow or the locked tower. No husband figure. The lanterns are a generic
  Chinese object: fine.
- **Capture:** a 1.85:1 film still, symmetric; a variant as a cinema poster painted in the 1990s Chinese style (code
  border, no type).
- **Recognizability:** high among cinephiles and in China (Oscar-nominated, a fixture of world-cinema lists; the
  courtyard itself became a tourist site with the lanterns still hanging).

**9. `pink-hotel-1932` · Pink mountain hotel 1932 · 1932 (1930 to 1939)**
- **Line:** A pastel grand hotel framed dead center
- **Tag:** film, 2014.
- **Src:** *The Grand Budapest Hotel* (Wes Anderson, US / Germany, 2014), the fictional Republic of Zubrowka in 1932,
  shot at 1.37:1 for the 1930s (with 1968 and 1985 frames in other ratios) (v).
  [No Film School](https://www.nofilmschool.com/grand-budapest-hotel-aspect-ratios), [Post Magazine](https://www.postmagazine.com/Publications/Post-Magazine/2014/March-1-2014/Wes-Andersons-Grand-Budapest-Hotel.aspx),
  [Wikipedia](https://en.wikipedia.org/wiki/The_Grand_Budapest_Hotel).
- **Look:**
  - Palette: `#E8A1B0` `#F3D7DE` `#7A3E6E` `#C9302C` `#E9C46A`.
  - Light: flat, even, frontal light, almost shadowless, like a storybook diorama.
  - Style: 4:3 frame, dead-center symmetric composition, pastel set design, crisp 35 mm.
  - Costume: a fitted wool uniform-like jacket in a jewel tone, a thin pencil mustache or a neat bob, a fur stole; a
    plain cream blouse with a brooch.
  - Setting: a pink hotel facade on a snowy mountain, a red lobby with an elevator, a pastel pastry shop. Mood: whimsical,
    melancholy, precise.
- **Prompt:** "1930s central European grand hotel as a whimsical symmetric modern film frames it, a film still, photographed, not drawn, head and shoulders, the person dead center facing the camera in a strict symmetrical frame, flat even frontal light, pastel pink and rose with deep plum and a crisp red accent, a fitted wool jacket in a jewel tone with neat buttons or a cream blouse with a small brooch, a pink hotel facade with a snowy mountain behind like a diorama, deadpan composed expression"
- **Care:** never the purple bellboy uniform with its pillbox cap, the pink pastry box or the shop's name, the painted
  boy with an apple, the hotel's name, the funicular as signage. Never the black-uniformed militia (a fascist echo).
- **Capture:** a 4:3 film still with code letterboxing to 1.37:1.
- **Recognizability:** very high: the "Wes Anderson look" is a global trend of its own; pink plus symmetry reads at once.

**10. `precinct-noir-1947` · Precinct noir 1947 · 1947 (1945 to 1949)**
- **Line:** Postwar Los Angeles in sun haze and shadow
- **Tag:** game, 2011.
- **Src:** *L.A. Noire* (Team Bondi / Rockstar Games, Australia, 2011), Los Angeles in 1947; known for its MotionScan
  facial capture and an official black-and-white mode (v).
  [Wikipedia](https://en.wikipedia.org/wiki/L.A._Noire), [Rockstar support: black-and-white mode](https://support.rockstargames.com/articles/46UuMuZDHX1suxMHFJShI0/accessing-black-and-white-mode-in-l-a-noire),
  [Engadget](https://www.engadget.com/2011-05-19-are-you-playing-l-a-noire-in-black-and-white.html). Companion: *Chinatown*
  (Roman Polanski, 1974, Los Angeles 1937) for a sun-bleached gold variant.
- **Look:**
  - Palette: `#D9B26F` `#7C6A4E` `#2C2A28` `#9EA7A6` `#B03A2E`.
  - Light: hazy golden California sun outside; inside, venetian-blind stripes across the face and a single desk lamp.
  - Style: game-engine realism with highly detailed captured facial expression; a monochrome variant with deep blacks.
  - Costume: a double-breasted wool suit with wide lapels and a wide tie, a felt hat; or a tailored skirt suit with
    padded shoulders, victory curls, red lips.
  - Setting: an interrogation room with blinds, a palm-lined boulevard with a streetcar, a neon-lit jazz club. Mood:
    suspicion, a lie read in a face.
- **Prompt:** "1947 Los Angeles as a detective game renders it, head and shoulders, game-engine realism with every small facial muscle captured in fine detail, slatted light from venetian blinds falling across the face in a bare interrogation room, warm hazy gold and smoky brown with one red accent, a double-breasted wool suit with wide lapels and a wide patterned tie, or a tailored skirt suit with padded shoulders and victory curls, searching guarded expression"
- **Care:** the game's cases include real murders of the era: never a victim, a crime scene, a body or a real case name.
  No police badge numbers, no LAPD insignia, no handgun. Never the detective's name or his shield.
- **Capture:** an in-game frame with a code toggle for the black-and-white mode; a variant as a 1940s police
  identification card (historical medium already in the app).
- **Recognizability:** high among gamers (millions sold, a cult classic, remastered 2017); the interrogation face and the
  blinds are the meme.

**11. `color-seeps-1958` · Color seeping in 1958 · 1958 (1954 to 1959)**
- **Line:** A black-and-white sitcom town turning to color
- **Tag:** film, 1998.
- **Src:** *Pleasantville* (Gary Ross, 1998), teens trapped in a 1950s black-and-white TV sitcom that bleeds into color;
  one of the first features finished as a digital intermediate (v; the show's year is not stated, the snap year is ours).
  [ASC](https://theasc.com/articles/pleasantville-black-and-white-in-color), [befores & afters](https://beforesandafters.com/2019/04/22/going-back-to-pleasantville-when-doing-a-di-wasnt-so-easy/),
  [Wikipedia](https://en.wikipedia.org/wiki/Pleasantville_(film)).
- **Look:**
  - Palette: `#1A1A1A` `#8C8C8C` `#EDEDED` `#E2524A` `#F2B6A0`.
  - Light: hard, bright, even black-and-white sitcom light; the colored areas softer and warmer.
  - Style: crisp monochrome with selective color: the person's skin, lips and eyes warming to full color while the
    world stays grey; a single red apple-like accent.
  - Costume: a pastel cardigan and a pleated skirt, a ponytail; a letterman sweater or an Oxford shirt, a crew cut.
  - Setting: a tree-lined street with picket fences, a soda-fountain diner, a lovers' lane. Mood: wonder, awakening.
- **Prompt:** "1950s TV-sitcom small town as a late-1990s film shows it waking into color, a film still, photographed, not drawn, head and shoulders, the background and clothes in crisp hard-lit black and white like an old television show, while the person's face, lips and eyes glow in warm natural full color with soft light, a pastel cardigan and a ponytail or an Oxford shirt and a neat crew cut, a picket-fenced street with a diner behind in grey, a single bright red accent in the frame, wide-eyed wondering expression"
- **Care:** the film's segregation allegory ("No Coloreds" signs) and its book burning: never signs, crowds or fires. The
  selective color is better done partly in code (desaturate the background over a color edit): the model often makes
  everything grey or everything color (lessons: fine structure and selective effects are code's job). Never the TV
  repairman or a remote control as prop.
- **Capture:** a 1.85:1 film still with selective color; code applies the mask.
- **Recognizability:** medium-high: a 1990s favorite whose color-bleeding effect is still the reference for selective
  color.

**12. `drowned-deco-1960` · Drowned deco city 1960 · 1960 (1958 to 1960)**
- **Line:** An art deco city under the sea, leaking
- **Tag:** game, 2007.
- **Src:** *BioShock* (Irrational Games / 2K, 2007), an art deco city on the floor of the North Atlantic in 1960, after a
  civil war in 1959 (v). Alternate history.
  [Wikipedia: Rapture](https://en.wikipedia.org/wiki/Rapture_(BioShock)), [WhatCulture: art deco](https://whatculture.com/amp/gaming/art-perspective-bioshock-art-deco),
  [LA Review of Books](https://blog.lareviewofbooks.org/post/return-rapture-celebrating-legacy-bioshock-10-year-anniversary/).
- **Look:**
  - Palette: `#1E4A4F` `#3E8C86` `#C08A3E` `#E8C07A` `#151A1C`.
  - Light: warm amber deco sconces against cold sea-green light falling through a huge porthole; caustic water ripples
    on the face; neon tube glow.
  - Style: moody game render, wet reflections, drips and condensation, decayed glamour.
  - Costume: a 1950s cocktail dress with gloves or a wide-lapel suit and a bow tie, both slightly worn.
  - Setting: a deco atrium with a giant porthole and passing fish, a flooded ballroom, a glass tunnel on the seabed.
    Mood: glamour gone wrong, haunting.
- **Prompt:** "1960 alternate-history art deco city at the bottom of the sea as an atmospheric game renders it, head and shoulders, warm amber light from geometric bronze sconces on one side and cold sea-green light through a huge round porthole on the other, rippling water caustics across the face, beads of condensation, a slightly worn 1950s cocktail dress with long gloves or a wide-lapel suit with a bow tie, a vast window with drifting kelp and a school of fish behind, decayed glamour, haunted watchful expression"
- **Care:** never the armored diving suit with a drill, the little girl with a syringe, the masked splicers, the
  plasmid hand, the lighthouse entry, the city's name, the founder or his slogans. Horror violence and drug themes stay
  out. A party mask is the splicers' sign: leave it out.
- **Capture:** an in-game frame with light film grain in widescreen; a variant as a 1950s
  propaganda-poster style card (code frame, no type).
- **Recognizability:** high among gamers (a landmark of game art, remastered 2016); porthole plus bronze deco plus green
  water is the whole brand.

**13. `madison-smoke-1960` · Madison Avenue smoke 1960 · 1960 (1960 to 1969)**
- **Line:** A 1960 ad agency in warm haze and teak
- **Tag:** series, 2007.
- **Src:** *Mad Men* (Matthew Weiner, AMC, 2007 to 2015), a Madison Avenue agency from March 1960 into 1970 (v).
  [Wikipedia: season 1](https://en.wikipedia.org/wiki/Mad_Men_season_1), [Interior Design](https://interiordesign.net/projects/welcome-to-1969-mad-men-s-award-winning-set-design/),
  [Docomomo](https://docomomo-us.org/news/is-mad-men-good-for-preservation).
- **Look:**
  - Palette: `#2F3A40` `#B88B4A` `#D9C9A8` `#6E2E2A` `#8FA6A3`.
  - Light: soft daylight through tall office windows, a faint haze in the air, warm practical lamps.
  - Style: rich period TV on film-like digital, warm slightly desaturated, mid-century modern set design.
  - Costume: a narrow-lapel charcoal suit with a thin dark tie and a white shirt; a fitted sheath dress with a pointed
    collar, a pearl strand, a bouffant or a sleek flip.
  - Setting: a corner office with teak furniture and a city view, a smoky bar with low light, a suburban kitchen. Mood:
    cool confidence with something hollow under it.
- **Prompt:** "1960 Madison Avenue as an acclaimed period drama series films it, a film still, photographed, not drawn, head and shoulders, soft daylight through tall office windows with a faint haze in the air, warm teak and mid-century modern furniture behind, muted charcoal, caramel and cream palette with one deep red accent, a narrow-lapel charcoal suit with a thin dark tie, or a fitted sheath dress with a pointed collar and a strand of pearls and a bouffant, cool composed expression with a hint of melancholy"
- **Care:** never the falling silhouette, the lead's hat and folded pocket square together, the agency's name or a
  real brand pitch. No cigarette or glass in hand (haze and an ashtray in the background at most). The show's sexism
  stays out of any copy.
- **Capture:** a 16:9 period-drama still; a variant as a 1960s office ID badge (code).
- **Recognizability:** very high: the defining period series of its decade; "the Mad Men look" is the phrase for early
  1960s office style.

**14. `rain-corridor-1962` · Rain-lit corridor 1962 · 1962 (1962 to 1966)**
- **Line:** A narrow Hong Kong stair, rain, and slow time
- **Tag:** film, 2000.
- **Src:** *In the Mood for Love* (Wong Kar-wai, cinematography Christopher Doyle and Mark Lee Ping-bing, Hong Kong,
  2000), Hong Kong's Shanghainese community from 1962 (v).
  [Criterion](https://www.criterion.com/films/198-in-the-mood-for-love), [Film Comment](https://www.filmcomment.com/article/of-love-and-the-city-wong-kar-wais-in-the-mood-for-love/),
  [Wikipedia](https://en.wikipedia.com/wiki/Fa_yeung_nin_wa).
- **Look:**
  - Palette: `#8E1C1F` `#2F5B45` `#D8A24A` `#1A1414` `#E9D8BF`.
  - Light: a single warm streetlamp in the rain, deep red walls, green tiles, cigarette-smoke haze; heavy shadow.
  - Style: rich saturated 35 mm, deep reds and greens, frames within frames (doorways, mirrors), slow-motion feel.
  - Costume: a high-collared fitted dress in a plain deep color; a slim dark suit, slick side-parted hair.
  - Setting: a narrow stair to a noodle stall in the rain, a cramped red-walled corridor, a hotel room with red curtains.
    Mood: longing, restraint, time slowing down.
- **Prompt:** "Early-1960s Hong Kong as a celebrated 2000 romance film photographs it, a film still, photographed, not drawn, head and shoulders, seen through a narrow doorway, a single warm streetlamp in falling rain, deep crimson walls and dark green tiles, soft haze, a high-collared fitted dress in a plain deep color with neatly set hair, or a slim dark suit with slick side-parted hair, rich saturated color with heavy shadow, quiet longing expression, as if time has slowed"
- **Care:** the qipao is a common garment, but the film's sequence of patterned dresses is its signature: plain colors
  only, never a print, never the pose against the wall, never the thermos for noodles, the clock, the temple wall or the
  waltz. Smoking stays out of the hands.
- **Capture:** a 1.66:1 film still with a soft step-printed motion blur (code option).
- **Recognizability:** very high among cinephiles (ranked among the greatest films ever in recent critics' polls) and
  hugely shared online; red, green and rain read at a glance.

**15. `silver-court-1971` · Silver courtyard 1971 · 1971 (1970 to 1971)**
- **Line:** A Mexico City home in crisp silver monochrome
- **Tag:** film, 2018.
- **Src:** *Roma* (Alfonso Cuarón, Mexico, 2018), Colonia Roma, Mexico City, 1970 and 1971; digital 65 mm black and
  white, shot by the director (v).
  [ASC](https://theasc.com/articles/roma-memories-of-mexico), [BFI](https://www.bfi.org.uk/sight-and-sound/reviews/film-week-roma-reframes-alfonso-cuarons-boyhood-through-eyes-his-familys-maid),
  [Criterion](https://www.criterion.com/films/30124-roma), [Wikipedia](https://www.wikipedia.org/wiki/Roma_(2018_film)).
- **Look:**
  - Palette: `#0E0E0E` `#4A4A4A` `#9A9A9A` `#D6D6D6` `#F7F7F7`.
  - Light: bright natural daylight from an open sky into a tiled courtyard; soft, wide, deep-focus.
  - Style: crisp modern digital black and white with a long tonal scale, no grain, wide lens, unhurried.
  - Costume: a simple cotton dress or a short-sleeved shirt of 1970, a cardigan; hair in a plain braid or neatly combed.
  - Setting: a tiled courtyard with laundry on a rooftop, a busy avenue with old cinemas, a beach at dusk. Mood: tender
    memory, quiet dignity.
- **Prompt:** "1970s Mexico City as a modern memory film photographs it, a film still, photographed, not drawn, head and shoulders, crisp clean digital black and white with a long smooth tonal scale and no grain, bright soft daylight from an open sky, deep focus, a simple cotton dress with a cardigan or a short-sleeved shirt of the period, hair in a plain braid or neatly combed, a tiled courtyard and rooftop laundry lines softly behind, calm tender dignified expression"
- **Care:** the film depicts the Corpus Christi massacre of June 1971: never a crowd, riot, gun or street violence; the
  birth scene and the beach rescue also stay out. Never make a domestic worker's uniform the default costume, and never
  frame the user's ethnicity as a role. Never the airplane reflected in floor water (the famous opening).
- **Capture:** a 2.39:1 monochrome film still.
- **Recognizability:** high among cinephiles and in Mexico (three Oscars, Netflix's first Best Picture nominee); its
  silver monochrome is unlike any other period look.

**16. `flashlight-1983` · Flashlight suburb 1983 · 1983 (1982 to 1986)**
- **Line:** Autumn dusk in a Midwest town, flashlights up
- **Tag:** series, 2016.
- **Src:** *Stranger Things* (the Duffer Brothers, Netflix, 2016 to 2025), Hawkins, Indiana, from November 1983
  (v, one source; others give "early 1980s"). [AwardsDaily: Tim Ives](https://awardsdaily.com/?p=111504),
  [StudioBinder](https://www.studiobinder.com/blog/stranger-things-cinematography/), [Looper](https://www.looper.com/1033608/how-stranger-things-manages-to-get-that-signature-80s-look),
  [Wikipedia](https://en.wikipedia.org/wiki/Stranger_Things).
- **Look:**
  - Palette: `#1F2B3A` `#C7652E` `#E3B35C` `#5A6B4A` `#B83A3A`.
  - Light: blue autumn dusk with sodium streetlamps, a warm flashlight beam crossing the face through fog; wood-panel
    den lamps inside.
  - Style: muted early-1980s mainstream-film look, soft halation, warm amber against blue, subtle grain.
  - Costume: a puffy down vest over a plaid flannel shirt, a corduroy jacket, a striped turtleneck, feathered hair or a
    bowl cut.
  - Setting: a wooded road at dusk, a wood-paneled basement den, a small-town arcade. Mood: nostalgia with a chill.
- **Prompt:** "Early-1980s small-town Midwest as a nostalgic 2010s streaming series remembers it, a film still, photographed, not drawn, head and shoulders, blue autumn dusk on a wooded road, the warm beam of a handheld flashlight crossing the face through light fog, orange sodium streetlamp glow behind, muted early-1980s film look with soft halation and fine grain, a puffy down vest over a plaid flannel shirt or a corduroy jacket, feathered hair, curious brave expression"
- **Care:** never the pink dress with a buzz cut and a nosebleed, the alphabet wall of Christmas lights, the walkie-talkie
  bike gang, the red title type, the red-sky upside-down world, the monster or the lab. A child's look is the user's
  own photo only (the app's age rules hold).
- **Capture:** a 2:1 streaming still with halation; a variant as a 1983 school picture-day print (the historical layer
  already has the laser background).
- **Recognizability:** enormous: one of Netflix's most-watched series ever; it defined 2010s 1980s nostalgia.

**17. `neon-bay-1986` · Neon bay 1986 · 1986 (1984 to 1989)**
- **Line:** A Florida bay city in magenta and teal neon
- **Tag:** game, 2002.
- **Src:** *Grand Theft Auto: Vice City* (Rockstar North, UK, 2002), a fictional Miami in 1986; the art team used a 1980s
  crime TV series as the neon reference (v).
  [GamesRadar](https://gamesradar.com/with-gta-6-taking-us-back-to-miami-heres-how-the-original-gta-vice-city-came-to-life),
  [GTA Wiki](https://gta.fandom.com/wiki/Grand_Theft_Auto:_Vice_City), [GG Recon](https://www.ggrecon.com/articles/vice-city-older-than-its-80s-setting/).
- **Look:**
  - Palette: `#FF4FA3` `#29D3C8` `#FFB15C` `#3B1F5E` `#F6E7D7`.
  - Light: a magenta-to-orange sunset sky, teal neon tubes on pastel deco hotels, warm bloom, wet street reflections.
  - Style: game render with heavy bloom and hazy light, flat pastel buildings, saturated neon.
  - Costume: a loose pastel shirt open at the collar with a thin gold chain; big permed hair, a bright one-shoulder top,
    hoop earrings.
  - Setting: a beachfront drive of deco hotels, a palm-lined causeway at dusk, a mirrored nightclub. Mood: glamorous,
    hot, dangerous.
- **Prompt:** "Mid-1980s Florida beach city as a neon-soaked crime game paints it, head and shoulders, magenta, orange and violet sunset sky, teal and pink neon tubes glowing on pastel art deco hotels behind, palm silhouettes, warm hazy bloom and glossy reflections, a loose pastel shirt open at the collar with a thin gold chain, or big permed hair with a bright one-shoulder top and hoop earrings, sun-warmed skin, cool confident half-smile"
- **Care:** the biggest call in the set. Never a floral Hawaiian shirt, a pastel jacket over a T-shirt with rolled
  sleeves (the 1980s TV show's signature), the painted cover tiles with black borders, the logo's pink script, a
  speedboat, a helicopter, specific cars, a gun or the city's name. Crime and drugs stay out of the hint. The 2026
  premiere of the series' next game (NitroGennie's "Game VI") makes this look hot and crowded: keep the stop's neon
  1986, not a modern Florida.
- **Capture:** an in-game frame with bloom; a variant as a 1980s postcard of a beach drive (code border).
- **Recognizability:** enormous: the template for "80s Miami neon" in games, renewed by the GTA VI premiere.

**18. `green-gold-cafe-1997` · Green-gold Montmartre 1997 · 1997 (1995 to 1999)**
- **Line:** A storybook Paris café in green and red-gold
- **Tag:** film, 2001.
- **Src:** *Amélie* (Jean-Pierre Jeunet, cinematography Bruno Delbonnel, France, 2001), Montmartre in late summer 1997
  (k: the plot starts on the night of 31 August 1997); a red-green-gold palette built with filters and a digital
  intermediate (v). [No Film School](https://nofilmschool.com/iconic-film-color-grades),
  [Apollo](https://apollo-magazine.com/?p=1040501), [Wikipedia](https://en.wikipedia.org/wiki/Am%C3%A9lie).
- **Look:**
  - Palette: `#2F6B3A` `#9BBF4E` `#C8321F` `#E9A93A` `#F4E3B8`.
  - Light: warm golden light, saturated greens and reds, every other color pulled toward them; soft and glowing.
  - Style: whimsical wide-lens close-up, storybook saturation, 35 mm through a digital grade.
  - Costume: a knitted cardigan over a simple dress; a wool waistcoat over a shirt with rolled sleeves.
  - Setting: a café with a zinc bar and green walls, a fruit and vegetable shop, steps below a white basilica. Mood:
    playful, secretly tender.
- **Prompt:** "Late-1990s Paris as a whimsical French film paints it, a film still, photographed, not drawn, head and shoulders, a slightly wide lens close to the face, warm golden light with saturated emerald greens and deep reds, every other color pulled toward them, a knitted cardigan over a simple dress or a wool waistcoat over a shirt, a small café with green walls and a zinc bar softly behind, storybook glow, a secret mischievous half-smile"
- **Care:** never the short black bob with straight bangs (the heroine's signature), a garden gnome, a photo-booth album,
  a crème brûlée spoon, skipping stones or the café's name. The plot is set off by a real princess's death: never
  mention it.
- **Capture:** a 2.35:1 film still; a variant as a small photo-booth print strip (the historical layer has the booth).
- **Recognizability:** very high: one of the most successful French films abroad, and its green-and-red grade is the
  textbook example of a signature grade.

---

## 3. Considered and left out (why)

- **The 1944 beach landing** (*Saving Private Ryan*, 1998) and *Band of Brothers* (2001): the desaturated bleach-bypass
  war look is famous, but its identity is the violence. One war stop (1917) is enough; this one cannot be made gentle.
- **The 1919 razor gangs** (*Peaky Blinders*, BBC, 2013): the coal-smoke forge light is distinctive, but the look the
  public knows is the flat cap, the undercut and the tweed: remove them and nothing recognizable is left. Revisit only
  as "industrial forge night" with Marcin.
- **The 1930s gangster game** (*Mafia*, Illusion Softworks, Czech Republic, 2002; *Mafia II*, 2010): the sepia
  Prohibition city sits between our gold 1922 lawn and the 1947 precinct and reads as neither. A candidate setting
  ("Prohibition street") inside `precinct-noir-1947` later.
- **Weimar Berlin 1929** (*Babylon Berlin*, Germany, 2017; *Cabaret*, 1972): strong European pick, but its deco club
  light overlaps the gold 1922 lawn and the pink 1932 hotel, and the show is less known outside Europe. First reserve.
- **The 1912 country house** (*Downton Abbey*, 2010): soft English daylight and lace, but too close to the liner's
  Edwardian lace in a thumbnail. Good reserve if the liner proves too sensitive.
- **The 1912 sky city** (*BioShock Infinite*, 2013): a superb look, but its world is built on racist and jingoist
  imagery; the same studio's 1960 sea city covers the alternate-history slot.
- **1920s Japan in watercolor** (*The Wind Rises*, Ghibli, 2013): lovely, but a Ghibli watercolor is a studio house
  style, and the film's 1923 earthquake and its warplanes are hard to avoid. Could be a daylight setting of the Taisho
  stop.
- **1920 colonial India action** (*RRR*, S. S. Rajamouli, India, 2022): huge recognition, but the look is the two
  heroes' costumes and the violence; *Devdas* has the stronger pure look.
- **1977 film-studio glamour** (*Om Shanti Om*, 2007): a pastiche of 1970s Hindi cinema, fun but a parody of other films
  (their marks would come along).
- **1930s Foshan martial arts** (*The Grandmaster*, Wong Kar-wai, 2013) and **1924 to 1977 Peking opera** (*Farewell My
  Concubine*, 1993): the rain fight and the opera makeup are the signatures (and opera makeup is a role, not a look on
  the user's face). One Wong Kar-wai stop is enough.
- **1930s occupied Korea mansion** (*The Handmaiden*, Park Chan-wook, 2016): explicit; not for a selfie app.
- **1988 Seoul alley** (*Reply 1988*, tvN, 2015): beloved in Korea, but its warm domestic look reads as a generic 1980s
  photo. The Korean slot went to the 1900s.
- **1960s to 1980s Rio** (*City of God*, Brazil, 2002): the golden 1960s and blue 1980s grades are famous, but the film's
  identity is gang violence among children. Latin America is covered by *Roma*.
- **1937 Los Angeles** (*Chinatown*, 1974): kept as the gold variant source of the 1947 precinct.
- **1969 Hollywood** (*Once Upon a Time in Hollywood*, 2019): sun-drenched, but it portrays real people and the Manson
  murders.
- **The 1955 diner** (*Back to the Future*, 1985) and **1958 high school** (*Grease*, 1978): the 1950s slot went to the
  black-and-white sitcom town, whose look is far more distinctive; the same trilogy's 2015 is in the never-came lane.
- **The space race** (*Apollo 13*, 1995; *First Man*, 2018; *Hidden Figures*, 2016; *For All Mankind*, 2019): looks are
  close to a plain 1960s photo, and real astronauts and the Apollo 1 fire are involved. The historical layer covers the
  era's media.
- **The 1960 alternate-history occupation games** (*Wolfenstein: The New Order*, 2014) and **the 1955 Soviet robot game**
  (*Atomic Heart*, 2023): Nazi imagery in one; political controversy in the other.
- **2003 dorm-room founders** (*The Social Network*, 2010): Fincher's amber-green grade is distinctive, but the person
  in it is a generic hoodie in a dorm, and a real living founder. The early internet is better told by the historical
  layer (webcam, first digicam).
- **1990s skateboard video** (*Mid90s*, 2018): a 16 mm 4:3 look that reads as a camcorder medium, already in the
  historical layer; the audience is small.
- **Contemporary works** (*Casablanca*, 1942; *Saturday Night Fever*, 1977; *Miami Vice*, 1984; *Chungking Express*,
  1994): made in the year they show, so they are the historical layer's media, not hindsight.
- **Holocaust and genocide films** (*Schindler's List*, 1993, and others): never a look.

## 4. Notes for building

- **Order on the axis:** these hang below the historical stops of the same year, tagged "film, 1997" and so on, with
  the `inspired.ts` hint style ("A 1997 film about a great liner's maiden voyage in April 1912, warm decks and lace").
- **Code-side effects** (the model will not do them reliably): the selective color of `color-seeps-1958`, the black and
  white toggle of `precinct-noir-1947`, letterbox ratios (4:3, 1.66, 2.39), step-printed motion blur, light motes.
- **First demo round** (one per stop, `DEMOS=1`): test the hardest first: `neon-bay-1986` (does the shirt stay plain?),
  `taisho-lantern-1918` (does a checked pattern appear?), `rain-corridor-1962` (does a print appear?),
  `color-seeps-1958` (does the split hold?), `flare-ruins-1917` (does a weapon appear?).
- **Titles for `docs/titles.json`:** every title in section 2 and its companions, plus the signature words named in each
  "care" line (character names, places like the city of the 1986 game and the sea city), so `check.ts` blocks them.
