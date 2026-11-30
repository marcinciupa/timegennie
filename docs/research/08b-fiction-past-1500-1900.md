# TimeGennie: the past as fiction paints it
## Part B: settings from 1500 to 1900 (the lane below the axis)

**How this was checked.** Each setting year marked **(v)** was confirmed by a web search this session (30.11.2026); the source URL is given. Years marked **(k)** come from well-known canon and were not re-checked this session. Check those before shipping. Palettes are read from stills, key art and the crews' own interviews (American Cinematographer, British Cinematographer, costume designers' talks). Stills were studied online only; nothing was saved in the repo.

**Naming rule applied.** Display names, lines, hints, prompts and icons never use titles, characters, actors, studios, logos, coined words or trademarked words. The real title appears only in the **Src** and **IP** lines of this doc, which are internal (add them to `docs/titles.json` when a stop is built). A fan recognizes the work from the look and from the hint (kind of work, year it came out, setting), never from a name.

**Prompt rule.** The prompt below is the stop's own look string (the `prompt` field in the eras code). The builder adds the identity guard, "the person is alone", the head-and-shoulders framing and NO_TEXT itself, so these fragments carry no "no X" phrases. Each prompt describes light, color, grade, dress in generic words and a place; never a composition from a famous frame (round 4: a described layout brings the famous picture along).

**Words that check.ts cannot catch.** Some titles are ordinary words: *Kingdom*, *Shōgun* (and "shogun"), *Ran*, *Elizabeth*, *Napoleon*, *Dracula* (also a name). Keep them out of names, lines and prompts by hand. Real people (a queen, an emperor, a peshwa) are never named either.

---

## 0. Summary
- **16 stops**, from Rome in 1503 to the last outlaw summer of 1899.
- Media: Hollywood (3), British TV (1), European art cinema (1), streaming (1), Chinese TV (1), Korean streaming (1), Indian cinema (2), Japanese anime (2), games (3), and one prestige US series set in Japan.
- Cultures: Italy, England, Korea, Japan (3), the Caribbean, India (2), China, Ireland and Prussia, France, the American West (2), Victorian London and Transylvania.
- **Two pairs that share an era but differ clearly in look:**
  - **1600 to 1603, Japan:** the muted, low-lit prestige drama (browns, greens, gold leaf in the dark) and the saturated open-world game in the northern frontier (flower fields, snow, a cone volcano).
  - **1862 and 1899, the West:** the sun-scorched 1960s Italian Western close-up and the golden-hour painterly game photo.
- **Hardest IP calls** (more in each stop's **IP** line):
  - the pirate blockbuster, where the look is almost all one character;
  - the 1990s gothic film, where the costumes are the look;
  - the two anime, where the hero's design is the look;
  - the Joseon plague series, whose hook is a creature we never show;
  - the Maratha epic, where religion and politics need care.
- Every stop keeps the user's own face and builds the fiction from light, grade, fabric and place.

## 1. The stops at a glance
| # | id | Own name | Kind, made | Snap (range) | Look in four words |
|---|---|---|---|---|---|
| 1 | `rooftop-renaissance` | Rooftops of the Renaissance | game, 2010 | 1503 (1499 to 1507) | terracotta dusk, game photo |
| 2 | `candle-tudor` | Candle-only Tudor court | TV series, 2015 | 1533 (1529 to 1536) | real candlelight, handheld, oak |
| 3 | `frost-joseon` | Frost-bound Joseon court | streaming series, 2019 | 1601 (1598 to 1610) | cold blue, snow, dread |
| 4 | `ink-dark-shogunate` | Low-lit warlord intrigue | streaming series, 2024 | 1600 (1598 to 1600) | top light, browns, gold leaf |
| 5 | `northern-frontier` | Flowers of the far north | game, 2025 | 1603 (1603) | saturated fields, snow, wind |
| 6 | `salt-swashbuckle` | Salt-spray pirate summer | film, 2003 | 1720 (1715 to 1726) | gold sun, teal sea, sweat |
| 7 | `mirror-palace` | A thousand candles in mirrors | film, 2015 | 1730 (1720 to 1740) | crimson, gold, mirror mosaic |
| 8 | `muted-palace-silk` | Muted silk of the inner court | TV series, 2018 | 1745 (1736 to 1765) | dusty teal, rose, grey |
| 9 | `candle-georgian` | Lit by candles alone | film, 1975 | 1765 (1756 to 1789) | amber glow, powder, painting |
| 10 | `rose-shoujo` | Roses before the revolution | anime, 1979 | 1785 (1770 to 1789) | shoujo sparkle, pastel freeze |
| 11 | `candy-regency` | Candy-colored ballroom season | streaming series, 2020 | 1813 (1811 to 1820) | high-key pastel, gloss |
| 12 | `sun-scorched-duel` | Sun-scorched desert close-up | film, 1966 | 1862 (1861 to 1865) | ochre, grit, extreme close-up |
| 13 | `meiji-wanderer` | Gaslamps of the new Meiji | anime, 1996 | 1878 (1877 to 1880) | 1990s cel, brick, kimono |
| 14 | `drought-village` | Before the rains came | film, 2001 | 1893 (1893) | white sky, ochre dust, indigo |
| 15 | `crimson-gothic` | Crimson gaslight gothic | film, 1992 | 1897 (1890 to 1897) | blood red, gold, shadow |
| 16 | `golden-outlaw` | Last outlaw summer | game, 2018 | 1899 (1898 to 1907) | golden hour, pine mist, grain |

Names are at most 32 characters, lines at most 60.

## 2. Stops

**1. `rooftop-renaissance` · Rooftops of the Renaissance · 1503 (1499 to 1507)**
- **Line:** "Italy at dusk, seen from a climbing game's rooftops"
- **Hint (app copy):** "A 2010 game set in Rome from 1499: you climb bell towers and domes across a warm Renaissance city full of plotting families."
- **Src:** *Assassin's Creed: Brotherhood* (Ubisoft Montréal, 2010), Rome, 1499/1500 to 1507 (v); companion *Assassin's Creed II* (2009), Florence and Venice, 1476 to 1499 (v). [Wikipedia: Brotherhood](https://en.wikipedia.org/wiki/Assassin%27s_Creed:_Brotherhood), [Wikipedia: II](https://en.wikipedia.com/wiki/Assassin%27s_Creed_2), [History Hit](https://www.historyhit.com/gaming/assassins-creed-games-in-order/).
- **Look:**
  - Palette: `#C2703D` `#E8C27A` `#6E3B2A` `#8FA3B5` `#F4E6CC`.
  - Light: low warm sun raking across terracotta roofs, hazy blue distance, long shadows.
  - Grade: the late-2000s game look: warm sepia-gold grade, soft bloom, slightly desaturated sky.
  - Costume: a wine-red or russet wool doublet with a plain linen collar, a leather shoulder strap, bare head.
  - Setting: tiled rooftops, bell towers and a great ribbed dome in the haze; a church square below.
  - Mood: freedom, height, conspiracy.
- **Capture:** a game photo-mode shot from a rooftop at dusk, slight vignette, the city far below.
- **Settings:** dusk rooftop over the domes; a Venetian canal at night with lanterns; a sunlit Roman ruin.
- **Prompt:** "Renaissance Italy as a late-2000s open-world game shows it, photo-mode portrait on a rooftop at dusk: low warm sun raking across terracotta tiles, bell towers and a great ribbed dome in blue haze far behind, wine-red wool doublet with a plain linen collar and a leather shoulder strap, bare head, wind in the hair, warm sepia-gold grade with soft bloom, crisp game-engine realism"
- **Icon:** a bell tower against a sun disk.
- **Care / IP:** The look must not lean on the hero. Never the hood, the white robe with the red sash, the wrist blade, the eagle or the order's crest. "Leap of faith" and "Animus" are never used. The domes are real buildings and fine as background shapes. The real Borgia family is never named.
- **Recognizability:** very high. One of the best-selling game series (over 200 million copies across the series). The rooftop-over-the-domes at golden hour is the series' first picture in every fan's head.

**2. `candle-tudor` · Candle-only Tudor court · 1533 (1529 to 1536)**
- **Line:** "A Tudor court lit by real candles, prestige TV"
- **Hint:** "A 2015 British series set from 1529 to 1536: a blacksmith's son rises at a Tudor court where every night scene is lit only by candles."
- **Src:** *Wolf Hall* (BBC Two, 2015; Peter Kosminsky, after Hilary Mantel; DP Gavin Finney), 1529 to 1536 (k). Night interiors lit only by candles, Alexa with Leica Summilux-C at T1.4, largely handheld (v). [British Cinematographer](https://britishcinematographer.co.uk/gavin-finney-bsc-wolf-hall/), [FDTimes](https://www.fdtimes.com/2015/06/17/gavin-finney-bsc-wolf-hall-candlelit-summilux-c-t1-4/), [RTE on the candle budget](https://www.rte.ie/entertainment/2015/0210/679230-bbc-spent-bbc-l20-000-on-candles-for-wolf-hall). Sequel *The Mirror and the Light* (2024).
- **Look:**
  - Palette: `#1A1410` `#5A3B22` `#C98A3E` `#F2C46D` `#2F3A2E`.
  - Light: only candle flames, warm pools on the face fading into near-black; daylight scenes are soft and grey-green through leaded windows.
  - Grade: shallow focus at the widest aperture, slight handheld drift, deep crushed blacks.
  - Costume: dark wool and velvet, a white linen shirt collar showing at the neck, a plain gold chain.
  - Setting: dark oak paneling, tapestries in shadow, a leaded window.
  - Mood: quiet danger, watchfulness.
- **Capture:** a still from a candlelit prestige TV drama, 16:9, very shallow focus.
- **Settings:** a paneled chamber at night; a grey-green garden at dawn; a long torchlit gallery.
- **Prompt:** "Tudor England as a prestige British TV drama shows it, lit only by real candles: warm pools of candlelight on the face fading into near-black, dark oak paneling and tapestries lost in shadow, dark wool and velvet doublet with a white linen collar showing, a plain gold chain, very shallow focus at a wide-open lens, deep crushed blacks, quiet watchful expression"
- **Icon:** a single candle.
- **Care / IP:** No real king or queen, no Holbein layout (the famous portraits are real art and already a painting stop: describe light, not a pose). Never the fur-collared black gown of the famous minister's portrait. Keep the user out of royal regalia.
- **Recognizability:** medium-high in the UK and among prestige-TV fans; the candle-only look is what everyone wrote about (and the £20,000 candle bill).

**3. `frost-joseon` · Frost-bound Joseon court · 1601 (1598 to 1610)**
- **Line:** "Joseon after the war, in a cold, dread-filled winter"
- **Hint:** "A 2019 Korean streaming series set in Joseon soon after the Japanese invasions: a crown prince races across a frozen kingdom while a strange plague spreads."
- **Src:** *Kingdom* (Netflix, Korea, 2019 to 2020; Kim Seong-hun, writer Kim Eun-hee; costumes Kwon Yoo-jin), start of the 17th century, three years after the Imjin War (v). [Wikipedia](https://en.wikipedia.com/wiki/Kingdom:_The_Blood), [JoongAng Daily on the hats](https://www.koreajoongangdaily.com/korea/breaking-down-the-hats-and-hairstyles-of-kingdom-the-hit-netflix-series-has-viewers-curious-about-joseonera-accessories/11475945), [Variety on production](https://variety.com/2019/artisans/production/netflix-south-korea-zombie-series-kingdom-1203123242).
- **Look:**
  - Palette: `#1F2A33` `#6F7E88` `#D8DEE0` `#7A1F1F` `#2B2622`.
  - Light: cold blue dawn, snow glare, torchlight at night; red and black reserved for rank.
  - Grade: steel-blue, desaturated, crisp digital with fine grain.
  - Costume: a padded hemp or silk robe in muted indigo or undyed white, the wide-brimmed black horsehair hat of the period (real Joseon dress), or a fur-lined winter hood.
  - Setting: a snowy mountain palace with curved roofs, frozen fields, a village gate at dusk.
  - Mood: dread, cold, a kingdom holding its breath.
- **Capture:** a widescreen streaming-drama still, cold and crisp.
- **Settings:** snow on a palace courtyard; a frozen reed marsh at dawn; a torchlit village gate.
- **Prompt:** "Joseon Korea around 1600 as a dark Korean streaming drama shows it: cold blue dawn light and snow glare, frost in the air, curved palace roofs heavy with snow behind, padded robe in muted indigo, a wide-brimmed black horsehair hat of the period tied under the chin, pale tense face, a single dark red accent, steel-blue desaturated grade, crisp widescreen look, uneasy stillness"
- **Icon:** a snowflake on a curved roof.
- **Care / IP:** The series' hook is a creature we never show and never name in a prompt; the dread lives in light and expression only. No crown prince's mourning white with the royal emblem, no blood, no bite marks. The horsehair hat is real Joseon dress (worn by the show's whole cast, and the global "hat craze" made it the show's sign): offer it as an option, not the only look, and offer a fur hood or a plain topknot band. Respect the war memory with Japan: no enemy soldiers.
- **Recognizability:** high worldwide (Netflix's first Korean original series; the hats went viral).

**4. `ink-dark-shogunate` · Low-lit warlord intrigue · 1600 (1598 to 1600)**
- **Line:** "Japan in 1600, low top light, muted browns and gold"
- **Hint:** "A 2024 series, after a 1975 novel: Japan in 1600, a lord outmaneuvers his rivals while an English pilot washes ashore. It won a record 18 Emmys."
- **Src:** *Shōgun* (FX / Hulu, 2024; Rachel Kondo and Justin Marks; DPs Christopher Ross, Sam McCurdy and others; colorist Elodie Ichter), Japan, 1600 (v). Muted greens and browns, "Gordon Willis low-exposure top light", costumes in blacks, browns, whites and greys, gold and wood in the sets (v). [PetaPixel](https://petapixel.com/2024/09/17/inside-shoguns-emmy-award-winning-cinematography/), [British Cinematographer](https://britishcinematographer.co.uk/?p=107845), [Awards Daily](https://www.awardsdaily.com/2024/08/16/emmy-nominee-cinematography-christopher-ross-equates-shogun-to-the-godfather-set-in-medieval-japan), [American Cinematographer](https://theasc.com/articles/shōgun-a-stranger-in-a-strange-land).
- **Look:**
  - Palette: `#1B1A16` `#4A4A33` `#6B5236` `#B8913E` `#D9D2C2`.
  - Light: a low-exposure top light that leaves the eyes in soft shadow; rain light through paper screens.
  - Grade: muted greens and browns, small differences inside the dark tones, one restrained color accent.
  - Costume: layered kimono in charcoal, deep brown or slate grey with a plain obi; hair tied back.
  - Setting: a dim castle room with sliding screens and a gold-leaf panel catching the light; a rainy coast.
  - Mood: patience, menace, honor.
- **Capture:** a dark prestige-TV still, top-lit, filmic grain.
- **Settings:** a dim castle room with gold leaf; rain on a fishing village; a misty pine slope.
- **Prompt:** "Japan in 1600 as a dark prestige TV drama shows it: low-exposure top light leaving the eyes in soft shadow, muted greens and browns, layered kimono in charcoal and deep brown with a plain obi, hair tied back neatly, sliding paper screens and a dim gold-leaf panel catching the light behind, rain light from the side, restrained filmic grain, calm unreadable expression"
- **Icon:** a folded paper screen.
- **Care / IP:** Never a family crest (mon) on clothes or screens: describe plain fabric. No characters' looks (the lady's pale robes and the warlord's armor), no sword raised. Avoid the word "shogun" anywhere in the app. Samurai dress on a non-Japanese user is fine as costume, but keep it respectful: no mock seppuku, no ritual poses.
- **Recognizability:** very high in 2024 to 2026 (record Emmys, season 2 in production).

**5. `northern-frontier` · Flowers of the far north · 1603 (1603)**
- **Line:** "The wild north of Japan, painted like a woodblock"
- **Hint:** "A 2025 game set in 1603 in Japan's far northern frontier: a lone fighter rides through flower fields and snow under a great volcano, hunting six outlaws."
- **Src:** *Ghost of Yōtei* (Sucker Punch / Sony, 2025; art director Joanna Wang), Ezo (Hokkaido), 1603 (v). Brighter and more saturated than its 2020 predecessor, inspired by Hiroshige, Hokusai and sumi-e (v). [Inverse review](https://www.inverse.com/gaming/ghost-of-yotei-review), [Automaton interview](https://automaton-media.com/en/news/how-does-ghost-of-yotei-feel-so-japanese-even-to-japanese-people-we-talk-to-the-devs-about-the-responsibility-of-making-games-outside-your-own-culture/), [Japan Times](https://www.japantimes.co.jp/life/2025/10/11/digital/ghost-of-yotei-review-game-hokkaido-tsushima), [Press Start interview](https://press-start.com.au/features/2025/10/02/ghost-of-yotei-interview/).
- **Look:**
  - Palette: `#C7362B` `#F2E6C8` `#3E5C4A` `#E9A23B` `#26303A`.
  - Light: crisp northern sun, golden late afternoon, wind visible in grass and petals.
  - Grade: saturated, painterly, almost woodblock-flat in the distance.
  - Costume: a travel-worn layered kimono in faded indigo with a fur-trimmed vest, a scarf against the wind.
  - Setting: a field of red and white flowers, a snow-capped cone volcano far behind, birch and pine.
  - Mood: solitude, wind, vengeance turned into landscape.
- **Capture:** a game photo-mode shot with the wind blowing petals across the frame.
- **Settings:** a red flower field under the volcano; first snow in a birch wood; a golden grass plain at sunset.
- **Prompt:** "Japan's wild northern frontier in 1603 as a 2020s open-world game shows it, photo-mode portrait: crisp golden late-afternoon sun, wind carrying red and white petals across the frame, a vast field of red flowers and a snow-capped cone volcano far behind, travel-worn layered kimono in faded indigo with a fur-trimmed vest and a scarf, hair moving in the wind, saturated painterly color, distant hills flattened like a woodblock print"
- **Icon:** a cone volcano with a petal.
- **Care / IP:** No wolf companion, no masks, no straw hat with a cloth veil, no blade in frame. The Ainu are the land's people: never dress the user in Ainu robes (attus, embroidered patterns with protective meaning) or use sacred motifs; keep the user a traveler. A cone volcano is a landscape, not a mark, but never name the mountain.
- **Recognizability:** high and current (a 2025 PlayStation flagship; the flower-field-and-volcano shot is its key art).

**6. `salt-swashbuckle` · Salt-spray pirate summer · 1720 (1715 to 1726)**
- **Line:** "The Caribbean of the 1720s as a pirate blockbuster sees it"
- **Hint:** "A 2003 summer blockbuster, after a theme-park ride: a Caribbean port town, a cursed crew that cannot die, and a roguish captain who keeps losing his ship."
- **Src:** *Pirates of the Caribbean: The Curse of the Black Pearl* (Gore Verbinski / Disney, 2003; DP Dariusz Wolski), a fictionalized Golden Age of Piracy (c. 1650 to 1726); sources disagree on 17th or 18th century (v). [Wikipedia](https://en.wikipedia.com/wiki/Pirates_of_the_Caribbean:_Curse_of_the_Black_Pearl), [D23](https://d23.com/a-to-z/pirates-of-the-caribbean-the-curse-of-the-black-pearl-film). Companion for the game look: *Assassin's Creed IV: Black Flag* (Ubisoft, 2013), the Caribbean 1715 to 1722 (v). [Ubisoft](https://www.ubisoft.com/en-gb/game/assassins-creed/IV-black-flag).
- **Look:**
  - Palette: `#0F5E6B` `#3FA7A3` `#E9C46A` `#7A4E2D` `#1A2433`.
  - Light: hard tropical gold sun with sweat and sea spray on skin; the night variant is moonlit teal.
  - Grade: the 2000s blockbuster teal-and-gold split, warm skin against cyan sea.
  - Costume: a salt-stained linen shirt open at the collar, a faded waistcoat, a sash, windblown hair.
  - Setting: a tall ship's rigging and ropes, turquoise shallows, a whitewashed port fort.
  - Mood: swagger, salt, adventure.
- **Capture:** a widescreen blockbuster still, teal-and-gold grade, anamorphic flare.
- **Settings:** the deck in golden sun; a moonlit cove (teal night); a rowdy lantern-lit port tavern (no other faces).
- **Prompt:** "The early-1700s Caribbean as a 2000s pirate blockbuster shows it: hard golden tropical sun, sweat and sea-spray sheen on sun-browned skin, salt-stained linen shirt open at the collar and a faded waistcoat with a cloth sash, windblown hair, tall ship's rigging and coiled ropes behind, turquoise shallows and a whitewashed fort in the distance, teal-and-gold blockbuster grade with a soft anamorphic flare"
- **Icon:** a coil of rope with a sun.
- **Care / IP:** The hardest call in this doc: the film's look is mostly one character. Never the red bandana, the beaded dreadlocks, the dark kohl around the eyes, the tricorn, the compass or the gold teeth; no skeletons in moonlight, no jolly roger, no ship names. "Black Pearl", "Davy Jones" and "Kraken" are never used. The Caribbean of the 1720s was a slave economy: no shackles, no auction, no enslaved figures, and no "pirate" costume that mocks Caribbean people. Treat the companion game's hood and crest the same as stop 1.
- **Recognizability:** very high worldwide (a five-film franchise). Without the hero, it reads through the teal-and-gold sea, sweat, rigging and linen: test it.

**7. `mirror-palace` · A thousand candles in mirrors · 1730 (1720 to 1740)**
- **Line:** "A Maratha epic's mirror hall in crimson and gold"
- **Hint:** "A 2015 Hindi epic set in the 1720s and 1730s: a Maratha general falls for a warrior princess in palaces of mirrors, candles and gold."
- **Src:** *Bajirao Mastani* (Sanjay Leela Bhansali, India, 2015; DP Sudeep Chatterjee), Peshwa Bajirao I (1700 to 1740), from 1720 (v). The Aaina Mahal set was inspired by the Sheesh Mahal of *Mughal-e-Azam* (1960) and won the Filmfare award for production design (v). [Wikipedia](https://en.wikipedia.org/wiki/Bajirao_Mastani), [Bollywood Hungama](https://www.bollywoodhungama.com/news/bollywood/bajirao-mastanis-aena-mahal-inspired-by-mughal-e-azam), [India TV News](https://www.indiatvnews.com/entertainment/bollywood/sanjay-leela-bhansali-recreates-sheesh-mahal-for-bajirao-mastani-23865.html). Companions for the Mughal court: *Mughal-e-Azam* (K. Asif, 1960; Akbar's court, late 16th century, the Sheesh Mahal song in color) and *Jodhaa Akbar* (Ashutosh Gowariker, 2008; 1560s) (k).
- **Look:**
  - Palette: `#7B1C1C` `#C9962E` `#F3D27A` `#2B1A12` `#3D5A80`.
  - Light: hundreds of small flames multiplied in mirror mosaic; warm golden haze; deep shadow beyond.
  - Grade: rich, saturated, glowing; the Bhansali gold.
  - Costume: heavy brocade in crimson or deep teal, gold-thread borders, layered gold jewelry with uncut stones; a turban or a veil as the user chooses.
  - Setting: walls and ceiling of tiny convex mirrors, carved arches, oil lamps and candles.
  - Mood: grandeur, longing, operatic romance.
- **Capture:** a lavish Hindi epic still, golden haze, a 2.35 frame.
- **Settings:** the mirror hall; a fort rampart at sunset; a rain-swept palace courtyard with lamps.
- **Prompt:** "Early-1700s India as a lavish Hindi historical epic shows it: hundreds of tiny candle flames multiplied in walls of convex mirror mosaic, warm golden haze and deep shadow beyond, heavy brocade in crimson with gold-thread borders, layered gold jewelry with uncut stones, carved arches behind, glowing saturated color, operatic longing in the eyes"
- **Icon:** a mirror tile with a flame.
- **Care / IP:** Bhansali's films drew protests and court cases (*Padmaavat*, 2018), and this one mixes Hindu and Muslim faith in a real family. Never a religious mark on the forehead, no temple, no mosque, no deity; no real person's name or likeness (no shaved warrior head with a tuft, no armored princess look). Jewelry stays generic, never bridal regalia by default.
- **Recognizability:** very high in South Asia and the diaspora (one of the decade's biggest Hindi hits); the mirror hall is the most quoted set in Indian cinema.

**8. `muted-palace-silk` · Muted silk of the inner court · 1745 (1736 to 1765)**
- **Line:** "A Qing palace drama in soft, dusty, muted silks"
- **Hint:** "A 2018 Chinese series set in the Forbidden City under the Qianlong emperor: a palace maid climbs to empress, in silks of soft dusty colors."
- **Src:** *Story of Yanxi Palace* (iQiyi, China, 2018; Yu Zheng), Qianlong reign (1736 to 1795); sources give the start as 1741 or 1745 (v, year uncertain). Viewers named its soft palette after the painter Morandi (v; fan observation, not the crew's claim). [Wikipedia](https://en.wikipedia.com/wiki/Story_of_Yanxi_Palace), [China Daily on the palette](https://www.chinadaily.com.cn/a/202109/04/WS6132d2eda310efa1bd66d4f3_2.html), [Apollo](https://apollo-magazine.com/?p=961730), [Harper's Bazaar SG](https://www.harpersbazaar.com.sg/life/story-of-yanxi-palace-guide/). Companion: *Empresses in the Palace* (2011), the Yongzheng court before it (k).
- **Look:**
  - Palette: `#8FA9A3` `#C9A9A6` `#A7A9AC` `#D8CBB3` `#6F5B57`.
  - Light: soft diffused daylight, pale and even, like north light on silk.
  - Grade: low saturation, greyed pastels, gentle contrast.
  - Costume: a Qing court robe in dusty teal or smoky rose with a tidy embroidered collar band, a winged hair board decorated with velvet flowers and small pearls (Manchu court dress of the period).
  - Setting: a palace courtyard of muted red walls and grey-green glazed tiles, a lattice window, plum branches.
  - Mood: composure, intrigue, elegance.
- **Capture:** a Chinese palace-drama still, soft and evenly lit.
- **Settings:** a palace courtyard in light snow; a lattice-window chamber; a garden pavilion in spring.
- **Prompt:** "An 18th-century Qing palace as a Chinese palace drama shows it: soft even diffused daylight, low-saturation greyed pastels of dusty teal, smoky rose and pearl grey, court robe in dusty teal silk with a fine embroidered collar band, a winged hair board decorated with velvet flowers and small pearls, muted red palace walls and grey-green glazed tiles behind, a plum branch, calm composed expression, gentle contrast"
- **Icon:** a plum blossom on a lattice.
- **Care / IP:** No imperial yellow dragon robe and no throne (the user should not be dressed as an emperor or empress by default); no real person's name. In 2019 Chinese state media criticized palace dramas and this one was pulled from some channels: keep it romantic and aesthetic, never political. Manchu dress belongs to a living minority: present it as costume of the court, not as "Chinese" generically.
- **Recognizability:** very high in China and across East and Southeast Asia (Google's most searched TV show worldwide in 2018); the muted palette is its signature.

**9. `candle-georgian` · Lit by candles alone · 1765 (1756 to 1789)**
- **Line:** "An 18th-century art film lit only by candles"
- **Hint:** "A 1975 film set from the Seven Years' War to 1789: an Irish adventurer climbs into the English gentry, in frames lit by candles like old paintings."
- **Src:** *Barry Lyndon* (Stanley Kubrick, UK/US, 1975; DP John Alcott; costumes Milena Canonero and Ulla-Britt Söderlund), the Seven Years' War (1756 to 1763) to a 1789 epilogue (v; the 1789 date is a fan-wiki claim). Interiors shot by candlelight with Zeiss Planar 50mm f/0.7 lenses made for NASA; Oscar for cinematography (v). [ASC](https://theasc.com/article/flashback-barry-lyndon/), [Criterion](https://www.criterion.com/current/posts/5059-kubricks-candle-tricks-in-barry-lyndon), [No Film School](https://nofilmschool.com/natural-light-kubrick-barry-lyndon), [Wikipedia](https://en.wikipedia.org/wiki/Barry_Lyndon).
- **Look:**
  - Palette: `#2A1E14` `#7A5530` `#D9A55B` `#EBD9B4` `#5E6B5A`.
  - Light: candles only, a warm amber glow on the face, everything else falling to brown darkness; by day, soft window light like a Georgian portrait.
  - Grade: pushed film grain, extremely shallow focus, soft painterly edges.
  - Costume: powdered or pale hair tied back, a pale face, a silk coat in muted green or fawn with a lace jabot.
  - Setting: a card table room with candelabra, dark panels, an oval window on parkland.
  - Mood: stillness, melancholy, the elegance of decline.
- **Capture:** a 1970s art-film still that looks like a candlelit oil painting.
- **Settings:** a candlelit card room; misty English parkland at dawn; a pale drawing room by a tall window.
- **Prompt:** "The 1760s as a 1970s European art film shows it, lit only by candles: warm amber glow on the face and everything around falling into soft brown darkness, extremely shallow focus, pushed film grain, powdered pale hair tied back, a pale complexion with period powder over the person's own features, silk coat in muted green with a lace jabot, a candelabra glowing out of focus behind, still melancholy gaze, the softness of an old oil portrait"
- **Icon:** a candelabra.
- **Care / IP:** No soldier's red coat by default, no duel. The title is a name: keep it out. Period powder must sit over the person's own features (round 1 lesson 8).
- **Recognizability:** high among film lovers and photographers (the f/0.7 candle shots are in every cinematography class); medium for the general public. It stands for the whole "candlelit period film" genre.

**10. `rose-shoujo` · Roses before the revolution · 1785 (1770 to 1789)**
- **Line:** "Versailles as a 1970s shoujo anime: roses and sparkle"
- **Hint:** "A 1979 Japanese anime, after a 1972 manga, remade as a film in 2025: Versailles before the revolution, roses, sparkling eyes and doomed loves."
- **Src:** *The Rose of Versailles* (Tokyo Movie Shinsha, 1979 to 1980; directors Tadao Nagahama, then Osamu Dezaki; after Riyoko Ikeda's 1972 manga), France before and during the Revolution (v); 1770 to 1789 (k). Remake film by MAPPA (Ai Yoshimura, 31 Jan 2025; Netflix 30 Apr 2025) (v). [Wikipedia](https://www.Wikipedia.org/wiki/Lady_Oscar), [Anime News Network](https://animenewsnetwork.com/encyclopedia/anime.php?id=26294), [Netflix](https://about.netflix.com/news/the-rose-of-versailles-streams-april-30), [Anime Corner](https://animecorner.me/the-rose-of-versailles-new-movie-by-mappa-reveals-key-visual-and-trailer-spring-2025-premiere/).
- **Look:**
  - Palette: `#F4C6CF` `#E04F6A` `#FBF3E4` `#7FA7D9` `#C9A54A`.
  - Light: soft backlight, glints and four-point star highlights, petals floating.
  - Style: late-1970s shoujo cel: large luminous eyes with layered highlights, long fine lashes, flowing hair; Dezaki's painted "postcard" freeze frame in pastel chalk.
  - Costume: an 18th-century silk coat or gown in ivory and rose with a lace jabot or a lace fichu.
  - Setting: a mirrored hall or a rose garden with fountains.
  - Mood: romance, fate, sparkle before the storm.
- **Capture:** a 1970s anime cel, or the painted pastel freeze frame that ends a scene.
- **Settings:** a rose garden with a fountain; a mirrored hall with chandeliers; a stormy night sky with lightning (the revolution coming).
- **Prompt:** "Versailles in the 1780s as a late-1970s Japanese shoujo anime draws it: hand-painted cel with soft pastel chalk shading, large luminous eyes with layered star-shaped highlights and long fine lashes over the person's own face shape, flowing hair, ivory and rose silk with a lace jabot, rose petals and glints floating in soft backlight, a rose garden with a fountain behind, the frame freezing like a painted postcard"
- **Icon:** a rose with a glint.
- **Care / IP:** The hardest anime call: the heroine is the look. Never the blond mane, the white and gold guard's uniform with epaulettes, a sword, or the red officer's coat. No real queen's name or likeness. Keep the lace-and-silk outfit gender-free (the work is loved for its gender play; let the user pick a coat or a gown). Large anime eyes cost likeness: test that the face stays the user's.
- **Recognizability:** huge in Japan, Italy, France, Spain and Latin America (it aired there as "Lady Oscar"); the 2025 film brought it to Netflix.

**11. `candy-regency` · Candy-colored ballroom season · 1813 (1811 to 1820)**
- **Line:** "The Regency as a candy-colored streaming romance paints it"
- **Hint:** "A 2020 streaming romance, after a novel series: London's 1813 marriage season in sugared pastels, glossy ballrooms and pop songs played by string quartets."
- **Src:** *Bridgerton* (Shondaland / Netflix, 2020 onward; creator Chris Van Dusen; costumes Ellen Mirojnick, season 1), London, 1813 (k). Regency silhouettes with saturated modern color drawn from the 1950s and 1960s; powdery pale blues, silvers and greens for the main family, painter Genieve Figgis for another (v). [Collider interview](https://collider.com/bridgerton-netflix-costumes-interview-ellen-mirojnick/), [The Zoe Report](https://www.thezoereport.com/culture/how-bridgerton-uses-color-to-send-a-secret-message-according-to-its-costume-designer-54335482), [Netflix Tudum](https://www.netflix.com/tudum/articles/a-guide-to-the-regency-inspiration-for-bridgerton-costumes), [PMI](https://www.pmi.org/most-influential-projects-2021/50-most-influential-projects-2021/bridgerton-costume-design).
- **Look:**
  - Palette: `#A9C8E8` `#F2B8C6` `#C8B6E2` `#F7EBD0` `#B7C9A8`.
  - Light: high-key daylight, glowing and shadowless, a soft glossy sheen.
  - Grade: saturated sugared pastels, polished streaming clarity.
  - Costume: an empire-waist gown in powder blue with beading, or a high-collared tailcoat over a silk waistcoat; flowers in the hair or a neat cravat.
  - Setting: a wisteria arch, a pale stone townhouse, a mirrored ballroom with chandeliers.
  - Mood: flirtation, gossip, sweetness.
- **Capture:** a glossy streaming-romance still, 4K clarity.
- **Settings:** a wisteria arch in a London square; a chandelier ballroom (no other faces, blurred lights); a garden maze at golden hour.
- **Prompt:** "Regency London in 1813 as a glossy streaming romance paints it: bright high-key daylight with a soft glossy sheen, saturated sugared pastels of powder blue, blush and lilac, empire-waist gown in powder blue with fine beading or a high-collared tailcoat over a silk waistcoat, flowers or a neat cravat to match, a wisteria arch and a pale stone townhouse behind, flirtatious knowing smile, polished 4K clarity"
- **Icon:** a wisteria cluster.
- **Care / IP:** Never the queen's towering wigs, the family's crest, the gossip sheet or its writer's name. The show's color-conscious casting is a plus: the look must fit every skin tone (no "powdered pale" here).
- **Recognizability:** very high (one of Netflix's most watched series; season 4 in 2026). The wisteria and pastel gowns read at once.

**12. `sun-scorched-duel` · Sun-scorched desert close-up · 1862 (1861 to 1865)**
- **Line:** "A 1960s Italian Western: grit, sun and an extreme close-up"
- **Hint:** "A 1966 Italian Western set in 1862 during the Civil War in New Mexico: three gunmen race for buried gold, filmed in huge landscapes and giant close-ups of eyes."
- **Src:** *The Good, the Bad and the Ugly* (Sergio Leone, Italy, 1966; DP Tonino Delli Colli; Techniscope), the New Mexico Campaign of 1862 (v); shot in Spain (Almería, Burgos) (v). [Wikipedia](https://en.wikipedia.org/wiki/The_Good,_the_Bad_and_the_Ugly), [IMDb technical](https://m.imdb.com/title/tt0060196/technical), [Slashfilm on locations](https://slashfilm.com/2213736/the-good-the-bad-and-the-ugly-filming-locations-explained). The trilogy's other films (1964, 1965) share the look (k).
- **Look:**
  - Palette: `#C88A4A` `#E8C99A` `#7F4A2A` `#9DB4C0` `#3A2A1E`.
  - Light: harsh high sun, bleached sky, deep squint-making glare, hard shadow under a hat brim.
  - Grade: faded 1960s Eastmancolor, Techniscope grain, warm ochre.
  - Costume: a sweat-stained cotton shirt, a dusty neckerchief, a wide-brimmed hat with a battered brim.
  - Setting: an empty desert flat, scrub, a far mesa; or a sun-bleached adobe wall.
  - Mood: tension before the draw, dry heat, silence.
- **Capture:** a 1960s widescreen Western frame cropped to an extreme close-up: eyes and brow fill the frame.
- **Settings:** the desert flat at noon; a whitewashed adobe town; a dusty cemetery circle at the end of the day (a "the light turns" variant).
- **Prompt:** "The 1860s American Southwest as a 1960s Italian Western shows it, extreme close-up from the brow to the chin: harsh high sun and a bleached sky, dust and sweat glazed on the skin, the battered brim of a wide hat casting a hard shadow across the forehead, sweat-stained cotton shirt and a dusty neckerchief, an empty ochre desert and a far mesa behind, faded 1960s color film with coarse widescreen grain, still tense gaze"
- **Icon:** a sun over a mesa.
- **Care / IP:** Never the poncho, the thin cigar or the famous stubble-and-squint as a template (the user keeps their own face and expression). No gun in frame. The Civil War is real: no Confederate flag or uniform. Name no actor, no composer and no theme.
- **Recognizability:** very high worldwide. The extreme close-up and the bleached desert are the most imitated frames in film history; it fits head-and-shoulders perfectly.

**13. `meiji-wanderer` · Gaslamps of the new Meiji · 1878 (1877 to 1880)**
- **Line:** "Meiji Tokyo as a 1990s TV anime draws it"
- **Hint:** "A 1996 anime, after a 1994 manga: Tokyo in 1878, gas lamps and kimonos side by side, and a wandering swordsman who has sworn never to kill again."
- **Src:** *Rurouni Kenshin* (TV anime, Studio Gallop then Studio Deen, 1996 to 1998; director Kazuhiro Furuhashi; manga by Nobuhiro Watsuki, 1994), Tokyo, 1878, Meiji 11 (v). Remake by Liden Films (2023) (v); live-action films from 2012 (k). [Wikipedia (TV series)](https://Www.wikipedia.org/wiki/Rurouni_Kenshin_(TV_series)), [Wikipedia (franchise)](https://wikiwand.com/EN/Rurouni_Kenshin), [EBSCO](https://www.ebsco.com/research-starters/literature-and-writing/rurouni-kenshin-meiji-swordsman-romantic-story).
- **Look:**
  - Palette: `#3D4F7A` `#E7B58E` `#9C3D3D` `#F3E6CF` `#6C8B5A`.
  - Light: warm late-afternoon sun, cherry petals; night scenes in gaslamp amber.
  - Style: mid-1990s TV anime cel: clean ink lines, two-tone cel shading, painted watercolor backgrounds, slightly soft film transfer.
  - Costume: an indigo kimono under a Western waistcoat, or a striped kimono and a bare head; the new and the old mixed.
  - Setting: a street of early brick buildings and wooden shops, gas lamps, a rickshaw lane, a riverside with cherry trees.
  - Mood: a gentle peace after violence, nostalgia.
- **Capture:** a mid-1990s TV anime cel, 4:3, slight film softness.
- **Settings:** a brick-and-wood street with gas lamps; a dojo yard at sunset; a riverbank under cherry blossom.
- **Prompt:** "Tokyo in 1878 as a mid-1990s Japanese TV anime draws it: clean ink lines and two-tone cel shading over the person's own face shape, painted watercolor background of early brick buildings, wooden shops and a gas lamp, cherry petals drifting, indigo kimono worn under a Western waistcoat, warm late-afternoon light, gentle nostalgic expression, slightly soft 4:3 film transfer"
- **Icon:** a gas lamp with a petal.
- **Care / IP:** The hero's design is the look, so it is out entirely: never long red hair in a low tail, never a cross-shaped scar, never a magenta gi, never a sword. No "oro". Keep the fight out; the vibe is the Meiji street itself.
- **Recognizability:** very high among anime fans worldwide (a 1990s classic, revived in 2023 and on streaming); Meiji Tokyo in 1990s cel reads at once.

**14. `drought-village` · Before the rains came · 1893 (1893)**
- **Line:** "A village under the Raj, waiting for rain, Hindi epic"
- **Hint:** "A 2001 Hindi epic set in 1893: villagers in a drought-struck kingdom stake their taxes on a game against the British officers who rule them. Oscar-nominated."
- **Src:** *Lagaan: Once Upon a Time in India* (Ashutosh Gowariker, India, 2001; DP Anil Mehta), the fictional village of Champaner, 1893, a drought (v); shot near Bhuj, Kutch, Gujarat (v). [Wikipedia](https://en.wikipedia.com/wiki/Lagaan), [Hollywood Reporter India: Anil Mehta](https://www.hollywoodreporterindia.com/features/insight/through-the-lens-anil-mehta-on-lagaan-once-upon-a-time-in-india), [The Wire at 25](https://thewire.in/film/why-lagaan-survives-at-25), [George Eastman Museum](https://www.eastman.org/blog/lagaan-once-upon-time-india).
- **Look:**
  - Palette: `#E9D9B0` `#C47A3A` `#2F4A7A` `#A3302A` `#8C7A5B`.
  - Light: blazing white sky of drought, dust hanging in the air, then the first dark rain clouds.
  - Grade: warm, sun-baked, high contrast with bright skies.
  - Costume: block-printed and tie-dyed cotton in indigo and madder red, a wrapped turban or a mirrored embroidered veil, silver jewelry; homespun and practical.
  - Setting: cracked ochre fields, a village well, mud-walled houses with whitewash, a banyan tree.
  - Mood: hope against the sky, dignity, defiance.
- **Capture:** a 2000s Hindi epic widescreen still, sun-baked.
- **Settings:** a cracked field under a white sky; a village under the first rain clouds; a lantern-lit courtyard at night.
- **Prompt:** "A Gujarat village in 1893 as a 2000s Hindi epic shows it: blazing white drought sky, dust hanging in warm air, cracked ochre fields and whitewashed mud walls behind, block-printed and tie-dyed cotton in indigo and madder red, a wrapped turban or a mirror-embroidered veil, simple silver jewelry, hopeful upward gaze, the first dark rain clouds on the horizon, warm sun-baked high-contrast color"
- **Icon:** a cloud over a cracked field.
- **Care / IP:** Told from the colonized side, and that is the point; never put the user in a British officer's red coat by default, and no flag. No cricket bat or ball (the film's one prop). Caste: the film includes a Dalit character; never use caste words or put the user in a role. Regional dress belongs to living communities (Kutch): describe it plainly and respectfully, no "exotic". A turban can carry religious meaning (Sikh dastar): offer a plain village wrap, not a Sikh style.
- **Recognizability:** very high in India and the diaspora (Oscar nominee, a national classic, 25 years old in 2026); the drought sky and indigo cotton read at once.

**15. `crimson-gothic` · Crimson gaslight gothic · 1897 (1890 to 1897)**
- **Line:** "Victorian gothic as a 1990s operatic horror film"
- **Hint:** "A 1992 gothic film, after an 1897 novel: London and the Carpathians in blood red and gold, shot with old in-camera tricks: shadows that move on their own."
- **Src:** *Bram Stoker's Dracula* (Francis Ford Coppola, 1992; DP Michael Ballhaus; costumes Eiko Ishioka, Oscar), London and Transylvania, 1897 (k; the novel's year). No digital effects: back projection, double exposure, miniatures, forced perspective (v). [Oscars.org on Ishioka](https://www.oscars.org/news/how-apocalypse-now-poster-led-oscar-winning-costumes-bram-stokers-dracula), [Academy Museum](https://www.academymuseum.org/en/content/article/bram-stokers-dracula-eiko-ishioka-and-francis-ford-coppola), [Den of Geek on effects](https://www.denofgeek.com/movies/bram-stoker-dracula-visual-effects-francis-ford-coppola/).
- **Look:**
  - Palette: `#6E0F14` `#B3202A` `#C9A13B` `#0E0B0C` `#3E4A3A`.
  - Light: flickering gaslight and candle, deep shadow, a shadow on the wall that does not match.
  - Grade: saturated crimson, gold and black; soft 35mm with in-camera double exposure.
  - Costume: a Victorian high lace collar in blood red or a black frock coat with gold embroidery; patterns that recall Byzantine and Secession gold mosaic.
  - Setting: a gaslit drawing room, a stone castle stair in candlelight, a misty London street.
  - Mood: operatic desire, dread, decadence.
- **Capture:** a 1990s 35mm horror still with a faint double exposure ghosting over the shadows.
- **Settings:** a crimson gaslit drawing room; a candlelit castle stair; a foggy London street with gaslamps.
- **Prompt:** "Victorian London in the 1890s as a 1990s operatic gothic film shows it: flickering gaslight and deep shadow, saturated crimson, antique gold and black, a high Victorian lace collar in blood red or a black frock coat with gold embroidery in a mosaic-like pattern, pale candlelit skin, a soft in-camera double exposure of drifting shadow over the background, a gaslit drawing room behind, intense yearning gaze, soft 35mm film"
- **Icon:** a gaslamp with a red glow.
- **Care / IP:** The costumes are the look, so the famous ones are out: never the red armor, the scarlet robe with a long train, the lace bridal ruff, the double-bun white wig, the top hat and blue glasses. No fangs, no bat, no wolf, no blood drops. Never name the count or use the word "vampire" in a prompt (it draws the full kit): the dread lives in the light and the moving shadow. Gold mosaic patterns recall a famous Viennese painter's work: describe the pattern, never the painter or a painting.
- **Recognizability:** high (a 1990s classic, Oscar for costumes; the red-and-gold look returns every Halloween).

**16. `golden-outlaw` · Last outlaw summer · 1899 (1898 to 1907)**
- **Line:** "The fading West as a 2018 open-world game paints it"
- **Hint:** "A 2018 game set in 1899: an outlaw gang flees across a vast painted America as lawmen and railroads close in on the last of the Wild West."
- **Src:** *Red Dead Redemption 2* (Rockstar Games, 2018), 1899, epilogue 1907 (v). Landscapes inspired by Bierstadt, the Hudson River School, Charles Russell and Frank Johnson (v); its photo mode created a community of in-game photographers (v). [Shacknews](https://www.shacknews.com/article/107495/red-dead-redemption-2-time-period-and-historical-setting), [TweakTown](https://www.tweaktown.com/news/61750/red-dead-redemption-2-set-1899-features-john-marston/index.html), [Game Rant on painters](https://gamerant.com/red-dead-redemption-2-paintings-john-arthur-dutch/), [TechRadar on photo mode](https://techradar.com/uk/news/red-eye-redemption-how-rdr2-inspired-a-posse-of-in-game-photographers).
- **Look:**
  - Palette: `#D9A441` `#6B4A2B` `#2E4034` `#A9B8C2` `#EFE1C2`.
  - Light: low golden hour through pine mist, god rays, a cool blue shadow side.
  - Grade: painterly realism, soft film-grain filter, warm highlights.
  - Costume: a worn wool vest over a collarless work shirt, a neckerchief, a weathered cattleman's hat or bare head, leather suspenders.
  - Setting: a misty pine valley with a river, snowy peaks; a muddy frontier town at dusk.
  - Mood: elegy, the end of an era, loyalty.
- **Capture:** a game photo-mode shot with its grain and soft vignette filter.
- **Settings:** a pine valley at golden hour; snowy mountain pass; a swamp town in green heat.
- **Prompt:** "The American West in 1899 as a 2018 open-world game paints it, photo-mode portrait: low golden-hour sun through pine mist with soft god rays, a cool blue shadow side on the face, worn wool vest over a collarless work shirt, a faded neckerchief, leather suspenders, a misty river valley and snowy peaks behind like a 19th-century landscape painting, painterly realism with a soft film-grain filter and a gentle vignette"
- **Icon:** a pine against a low sun.
- **Care / IP:** Never the hero's flat-crowned gambler's hat with the satchel and journal, the gang, a horse's name or the bounty poster's design. No guns in frame. The frontier's dispossession of Native nations and the game's bounty hunts: never put the user in Native dress or headdress, no wanted poster with the user's face as a criminal joke by default (the code may draw a neutral "wanted" frame only if Marcin wants it; check tone).
- **Recognizability:** very high (over 70 million copies; its photo mode made golden-hour Western portraits a genre of their own).

## 3. How the lane hangs below the axis
- **Order by snap year:** 1503, 1533, 1600, 1601, 1603, 1720, 1730, 1745, 1765, 1785, 1813, 1862, 1878, 1893, 1897, 1899.
- **Crowding:** 1600 to 1603 holds three stops (two Japan, one Korea), and 1862 to 1899 holds four. Stack them on two rows below the axis, or nudge the Korean stop to its range middle (1605).
- **Tags:** kind of work and year it came out (film 2003, anime 1979, game 2025...) as in `inspired.ts`; never the title.
- **Neighbors on the real-media lane:** stop 2 sits under the Tudor panel painting stops, stop 9 under the Georgian oil, stop 15 under cabinet cards, stop 16 under tintypes. The contrast "how it was / how fiction shows it" is the lane's point: the copy can say so.

## 4. Test plan for the first demos (DEMOS=1)
One demo each, in this order, because each tests a different risk:
1. `salt-swashbuckle`: does the vibe survive without the hero?
2. `rose-shoujo`: do anime eyes keep the likeness?
3. `crimson-gothic`: does "crimson gaslight" stay clear of the count's kit?
4. `candle-georgian`: does "lit only by candles" come back dark enough?
5. `sun-scorched-duel`: does the extreme close-up crop work from a phone selfie?
6. `northern-frontier`: does the model add a blade or a mask on its own (round 8: "the model adds a film's hero gear")?

## 5. Considered and left out (why)
- *Marie Antoinette* (Sofia Coppola, 2006), Versailles 1770 to 1793, the macaron pastels (v: [NBC on Canonero and Ladurée](https://www.nbcnewyork.com/local/costume-designer-milena-canonero-talks-stanley-kubrick-getting-inspired-by-macaroons/1921849/)). A strong look, but its pastel overlaps the candy Regency stop and Versailles is already the anime stop. **First reserve**; it could replace `rose-shoujo` if anime eyes fail the likeness test. The title is a real person's name.
- *Master and Commander* (Peter Weir, 2003), 1805, a frigate at sea, bleach-cold blue-grey. The age of sail is covered by the pirate stop. Second reserve, a navy variant.
- *Seven Samurai* (Kurosawa, 1954), 1586, black and white rain and mud; *Ran* (1985), Sengoku, saturated banners. Two Japan stops already sit at 1600; black and white overlaps the real-photo lane. *Ran* is a good later "colored banners" candidate.
- *Ghost of Tsushima* (2020): 1274, out of range. *Sekiro* (2019): Sengoku, but its look is dark fantasy and creatures.
- *Samurai Champloo* (2004): Edo with a hip-hop anachronism; loved, but its look is the anachronism (graffiti, beats) and harder to read as a time.
- *The Tudors* (Showtime, 2007) and *Elizabeth* (Shekhar Kapur, 1998): glossy Tudor looks. *Wolf Hall*'s candlelight is the more distinctive craft; *Elizabeth*'s look is the queen's white face and red hair, a real person's iconography.
- *Pride and Prejudice* (Joe Wright, 2005), misty golden dawns, 1790s to 1810s. A real alternative to the candy Regency, softer and earthier; second Regency stop if wanted.
- *Outlander* (Starz, 2014), Highlands 1743: very popular; tartan and clan marks are hard to avoid and the look is close to generic misty costume drama. *The Great* (2020), Russia 1740s, punk-rococo: a possible later stop.
- *Wuthering Heights* (Emerald Fennell, Feb 2026): a deliberately anachronistic mix (latex-like gloss, 1950s gowns) that is polarizing and only months old ([RogerEbert.com](https://www.rogerebert.com/reviews/wuthering-heights-film-review-2026), [UTS on the costumes](https://www.uts.edu.au/news/2026/02/are-the-costumes-for-wuthering-heights-accurate-no-are-they-magnificent-absolutely-yes)). Watch whether it lasts; it would be a gothic-romance stop around 1780 to 1800.
- *Sherlock Holmes* (Guy Ritchie, 2009), 1890s steel-sepia: close in era and gloom to the gothic stop; the detective's look leans on the hat and pipe we could not use anyway. *Penny Dreadful* (2014) and *Crimson Peak* (2015, set around 1901, out of range): gothic alternatives.
- *Assassin's Creed IV: Black Flag* (2013) and *Black Sails* (2014): kept as the pirate stop's companions; the sunlit turquoise game look could be a setting variant.
- *Assassin's Creed Unity* (2014), *Napoleon* (Ridley Scott, 2023), *Les Misérables* (2012): the Revolution and Napoleon. Grey-blue desaturation does not read as one work; the musical leans on the tricolor and the barricade, both marks of a real political symbol.
- *Mughal-e-Azam* (1960) and *Jodhaa Akbar* (2008): the Mughal court. Kept as companions of the mirror-palace stop; *Mughal-e-Azam* is the better pick if Marcin wants the Mughal court proper (1560s to 1600) instead of the Marathas.
- *RRR* (2022): set in 1920, out of range. *Mangal Pandey* (2005, 1857): less recognizable abroad.
- *Empresses in the Palace* (2011), *Crouching Tiger, Hidden Dragon* (2000, Qing 1779, bamboo-green wuxia): *Crouching Tiger* has a strong, different look (bamboo forest, flying) and is a good later Chinese stop; it was left out only to keep one Qing stop.
- *Mr. Sunshine* (2018, Korea 1871 to 1907) and *Dae Jang Geum* (2003, early 1500s): good Korean candidates; *Kingdom* is the most recognizable worldwide.
- *Golden Kamuy* (1907) and *Demon Slayer* (Taisho, 1912 on): out of range, and the latter's look is its characters' patterns (marks).
- *The Last of the Mohicans* (1992), *The Revenant* (2015), *Django Unchained* (2012), *12 Years a Slave* (2013), *Pocahontas* (1995): frontier and colonial stories whose look is bound to Native or enslaved people's suffering, or to a real people's dress. A face filter that puts the user into those roles is not respectful. Left out by choice. The colonial era is told from the colonized side through `drought-village`, and the Joseon and Ezo stops show their own peoples' worlds.
- *Hamilton* (2015, stage): no distinct visual grade beyond the stage, and filmed theater does not read as a time.

## 6. To do when the stops are built
- Add every real title above to `docs/titles.json`, and list the ordinary-word titles (*Kingdom*, *Shōgun*/*shogun*, *Ran*, *Elizabeth*, *Napoleon*) in its `$comment` for hand reading.
- Re-check the (k) years before shipping: Wolf Hall's 1529 to 1536, the Regency series' 1813, the gothic film's 1897, the anime's 1770 to 1789.
- Bring three calls to Marcin before shipping: the Joseon hat as an option, the turban and veil choices in stops 7 and 14, and whether the pirate stop reads at all without its hero.
