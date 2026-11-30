# Fiction set in the past: the index (30.11.2026)

Marcin asked for research on fiction set in the past: the past as famous films, series, games, anime and novels
portray it in hindsight. On the timeline these hang below the axis as imagined stops, the same way as the futures
that never came. Each one carries the kind of work and its year ("Film, 2000"), and the timeline filter covers them
(Imagined, by kind). The real titles live only in these docs (see docs/titles.json for the guard).

Three parts, written by three research agents in parallel:
- [08a](08a-fiction-past-ancient-medieval.md): before 1500, 16 stops
- [08b](08b-fiction-past-1500-1900.md): 1500 to 1900, 16 stops
- [08c](08c-fiction-past-1900-2015.md): 1900 to 2015, 18 stops

That makes 49 distinct stops. The 1899 frontier game appears in both 08b and 08c, and 08c's entry is the one to keep.

## How they differ from the real past stops
A real stop is the medium of its time: a fresco, a daguerreotype, a disposable camera. A past-fiction stop is the
cinema, game or anime version of that time: the grade, the light, the costume palette and the craft of the work.
Two stops can sit in the same year with no conflict, for example a real 1912 glass plate and the liner film's warm
1912. They read differently, one above the axis and one below it.

## Decisions for Marcin before anything renders
- **The Mesoamerican jungle city (08a):** Maya scholars criticized the source's picture of the Maya. The suggestion is
  a real-medium Maya mural stop instead.
- **The Chola lamp-lit empire (08a):** temple imagery risks an idol (see round 8). Render one first.
- **The Silla golden crown (08a):** early history is contested between Korea and China. Render one first.
- **The Joseon hat (08b):** the black horsehair hat is real dress, but the series made it its sign. Offer it as an
  option, not the default?
- **The turban and the veil in the Maratha and village stops (08b):** need a careful default.
- **The pirate stop (08b):** does it read at all without its hero's look? Demo it first.
- **Ordinary-word titles** (Kingdom, Shogun, Ran, Elizabeth, Napoleon, 300, 1917, Roma, Rome, Hero): the guard can't
  catch these case-sensitive words, so read them by hand.

## Left out on purpose, across all three parts
- **Respect:** stories bound to slavery or the suffering or dress of Native peoples (12 Years a Slave, Django Unchained,
  The Last of the Mohicans, The Revenant, Pocahontas).
- **Violence or protests:** Padmaavat, Saving Private Ryan.
- **Religious imagery:** Ben-Hur, The Ten Commandments, Kingdom of Heaven.
- **The face paint or the cap is the whole image:** Braveheart, Peaky Blinders.
- **Fantasy rather than the past:** Princess Mononoke, Baahubali.
- Each part keeps its own reserves list.

## Code, not the model (as with the real past)
The image model will not do these reliably, so they belong to code filters:
- letterbox ratios;
- the color seeping into black and white;
- a black-and-white toggle;
- slow-motion blur.

## Suggested first demo round (one each, the hardest)
The pirate sea, the neon bay of 1986, the Taisho lantern night, the 1962 rain-lit corridor, the sitcom town where
color seeps in, the 1917 flare-lit ruins, the plague year in black and white, and the bronze last stand.
