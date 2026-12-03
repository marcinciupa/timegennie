// TimeGennie: the future side of the timeline, from 2027 to past the end of everything. Draft profiles, 29.11.2026.
// Research and sources: docs/research/05-future-near.md, 06-future-far.md, 07-future-deep.md (summary in
// docs/RESEARCH.md §13). Every stop is anchored to the year a work of culture (a film, a series, a game, a book, a
// manga) states or strongly implies, or to a scientific milestone of deep time.
//
// THE GAME VI PATTERN, for every stop here (../../../../../../CLAUDE.md): an own name that hints without naming; the
// prompt describes the look (palette, light, materials, technique, setting), never the work; no characters, costumes,
// insignia, vehicles, creatures, factions or trademarked words; "no text, no logos" in every prompt (NO_TEXT). The real
// titles live only in docs/RESEARCH.md §13 and docs/research/. A style reference picture, if one is ever used, is drawn
// for us, never a frame, a poster or a logo.
//
// The face stays the user's at every distance. Far out, where no human would look human, the portrait survives in a
// medium of its time instead: a marble bust, a fossil, a face in ice, a constellation, the last photons.
import { eraBands, timeToX } from './bands';
import { INSPIRED } from './inspired';
import { MORE_FUTURE } from './more';
import type { Era, Setting } from './types';

const icon = (glyph: string) => ({ kind: 'icon' as const, glyph });

type When = { year: number } | { exp10: number; about?: number };
export type Stop = {
  id: string;
  name: string;
  line: string;
  when: When;
  certainty: 'stated' | 'about' | 'style';
  mood: string;
  glyph: string;
  palette: string[];
  /** the capture medium of that world: [name, one line, what it is] */
  medium: [string, string, string];
  people: string;
  prompt: string;
  /** the stop's own setting, its options become the presets (the first one is the hero) */
  setting: [string, string, [string, string, string?][]];
  /** each place is a whole scene (its light, colors and clothes), the era's prompt only what they share; the first
   *  place has its words too (street-chrome, Marcin 30.11.2026: each corner of the city its own colors) */
  scenes?: boolean;
  /** how many places become presets (6 unless a stop is being tried out with more; street-chrome, 01.12.2026) */
  presetCount?: number;
  overlays?: string[];
  filters?: string[];
  care: string;
  sources: string[];
  pair?: string;
  /** the never-came lane: the year the work that imagined this was made */
  madeIn?: number;
  /** on the never-came lane, the past as a later work portrays it (madeIn after the year shown) */
  hindsight?: boolean;
};

/** the band an era falls in, from its place on the track (never assigned by hand) */
function bandAt(x: number): string {
  let acc = 0;
  for (const b of eraBands) {
    if (b.side === 'future' && acc < 57) acc = 58;
    if (x * 100 <= acc + b.width + 1e-9) return b.id;
    acc += b.width;
  }
  return eraBands[eraBands.length - 1].id;
}

export function stop(s: Stop): Era {
  const x = timeToX(s.when);
  const year = 'year' in s.when ? s.when.year : Number.MAX_SAFE_INTEGER;
  const [sid, sname, opts] = s.setting;
  // another place replaces the background the era's own words describe (Marcin's own try, 30.11.2026: "a desert highway"
  // added to "a wet alley behind" gave a wet desert with neon signs); the first option is the era's own place
  const replace = (p: string | undefined, i: number) => (s.scenes ? p : p && sid === 'place' && i > 0 ? `The background is ${p} instead of the one described above` : p);
  const setting: Setting = { id: sid, name: sname, options: opts.map(([id, name, prompt], i) => ({ id, name, prompt: replace(prompt, i) })), default: opts[0][0] };
  return {
    id: s.id,
    band: bandAt(x),
    name: s.name,
    line: s.line,
    from: year,
    to: year,
    snap: year,
    ...('exp10' in s.when ? { exp10: s.when.exp10 } : {}),
    certainty: s.certainty,
    mood: s.mood,
    ...(s.pair ? { pair: s.pair } : {}),
    ...(s.madeIn !== undefined ? { lane: 'never-came' as const, madeIn: s.madeIn, ...(s.hindsight ? { hindsight: true } : {}) } : {}),
    ...(INSPIRED[s.id] ? { inspired: INSPIRED[s.id] } : {}),
    show: icon(s.glyph),
    palette: s.palette,
    prompt: s.prompt,
    people: s.people,
    cost: 'ai',
    recorders: [{ id: `${s.id}-medium`, name: s.medium[0], line: s.medium[1], show: icon(s.glyph), facts: s.medium[2], look: s.prompt, settings: [setting] }],
    filters: s.filters ?? [],
    overlays: s.overlays ?? [],
    presets: opts.slice(0, s.presetCount ?? 6).map(([oid, oname], i) => ({
      id: `${s.id}-${oid}`,
      name: oname,
      line: i === 0 ? s.line : `${s.name}, ${oname.toLowerCase()}`,
      recorder: `${s.id}-medium`,
      filters: [],
      overlays: s.overlays?.slice(0, 1) ?? [],
      settings: { [sid]: oid },
      ...(i === 0 ? { hero: true } : {}),
    })),
    care: s.care,
    sources: s.sources,
  };
}

const RAW: Stop[] = [
  // ── ALMOST TOMORROW (2027 to 2119) ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'grey-exodus', name: 'The year without babies', line: 'A grim, grey near future on a wet checkpoint', when: { year: 2027 }, certainty: 'stated', mood: 'dystopia',
    glyph: 'a single raindrop on a grid', palette: ['#5E6563', '#8A8F86', '#3B3F3C', '#B9AE96', '#A33A2B'],
    medium: ['Checkpoint ID photo', 'A handheld documentary frame', 'A border-check ID photo or a long-take documentary still with lens grime.'],
    people: 'Worn wool coats, knit scarves, practical unwashed hair.',
    prompt: 'Re-render as a grim near-future documentary still: overcast flat daylight, desaturated green-grey palette, worn wool coat and scarf, light drizzle and lens grime, brutalist estate behind, gritty handheld 35mm look, one muted red accent',
    setting: ['place', 'Place', [['checkpoint', 'Checkpoint', 'a rain-wet checkpoint behind'], ['school', 'Empty school', 'a derelict school hall behind'], ['shore', 'Ash shore', 'an ash-grey seaside behind']]],
    overlays: ['id-card'], care: 'No signage, posters or characters from the work.', sources: ['https://www.smithsonianmag.com/arts-culture/what-movies-predict-for-the-next-40-years-1330849/'],
  },
  {
    id: 'gilded-augment', name: 'Black and gold implants', line: 'Gold light, matte black prosthetics', when: { year: 2027 }, certainty: 'stated', mood: 'cyber-noir',
    glyph: 'a hexagon with a gold eye', palette: ['#0B0B0C', '#C8902E', '#E7B75A', '#3A2A14', '#F4E3B5'],
    medium: ['Security clearance portrait', 'A corporate badge, lens flare and all', 'A security-clearance portrait with a triangulated lens flare.'],
    people: 'Matte black composite limbs with gold seams, high-collared coats, sharp undercuts.',
    prompt: 'Near-future augmented portrait: black and amber-gold palette, warm golden light through geometric window shadows, sleek matte black prosthetic shoulder with fine gold seams, subtle reflective eye lenses, high-collared dark coat, cinematic chiaroscuro',
    setting: ['place', 'Place', [['tower', 'Gold-lit tower'], ['clinic', 'Underground clinic', 'an underground clinic behind'], ['roof', 'Rainy rooftop', 'a rainy rooftop at night behind']]],
    overlays: ['hud'], care: 'No protagonist eyewear shape, no company marks.', sources: ['https://www.svg.com/301609/how-deus-ex-human-revolution-actually-predicted-the-future/'],
  },
  {
    id: 'harbor-cyborg', name: 'Harbor-city cyborg', line: 'Teal haze, canals, a seam at the neck', when: { year: 2029 }, certainty: 'stated', mood: 'cyberpunk',
    glyph: 'a head silhouette with a plug', palette: ['#1F3B3A', '#4F7F72', '#9BB8A6', '#C6D3C0', '#D9635B'],
    medium: ['Memory dump still', 'A green-phosphor surveillance frame', 'A cyberbrain memory dump or a green-phosphor surveillance still.'],
    people: 'Smooth synthetic skin with faint seams, cropped hair, muted military jackets.',
    prompt: 'Mid-1990s Japanese cel-animated film still of a cyborg in muted teal-green haze: hand-painted backgrounds, a rain-wet canal city of old concrete blocks, hanging signboards glowing as soft blurred blocks of color in the rain, a clearly visible seam line running from the jaw down the side of the neck, a small cable port behind the ear, olive utility jacket, flat cel shading with soft painted light',
    setting: ['place', 'Place', [['market', 'Flooded market'], ['roof', 'Above the bay', 'a rooftop above a bay at dusk'], ['lab', 'White lab cradle', 'a white laboratory cradle']]],
    overlays: ['mesh-scan'], care: 'Never the heroine\'s haircut or suit; no units or machines from the work.', sources: ['https://pen-online.com/culture/the-future-city-as-imagined-by-animated-films/'],
  },
  {
    id: 'frost-train', name: 'Eternal-winter train', line: 'A carriage, frost on the glass, endless white', when: { year: 2031 }, certainty: 'stated', mood: 'climate dystopia',
    glyph: 'a train window with a snowflake', palette: ['#1E2A33', '#7C8A94', '#D9E4EA', '#8C5A3C', '#E3B04B'],
    medium: ['Passenger class card', 'Taken under the carriage lamp', 'A passenger class card photo under carriage light.'],
    people: 'Fur collars over rags at the tail, lacquered luxury at the front.',
    prompt: 'Post-climate-catastrophe portrait inside a moving train carriage, frost creeping over the window behind, endless white frozen landscape, mixed rags and fur collar, cold blue daylight against warm brass interior lamps',
    setting: ['car', 'Carriage', [['tail', 'Tail car', 'a soot-brown crowded tail car'], ['dining', 'Dining car', 'an ornate gold dining car']]],
    overlays: ['frost-visor'], care: 'No train emblem.', sources: ['https://en.wikipedia.org/wiki/Snowpiercer_(film)'],
  },
  {
    id: 'pastel-pacifist', name: 'Sterile pastel utopia', line: 'Shadowless white, polite smiles, a fine for swearing', when: { year: 2032 }, certainty: 'stated', mood: 'ironic utopia',
    glyph: 'a smiling speech bubble', palette: ['#F2F0EA', '#C9D7E3', '#E8C8C1', '#9AA6B2', '#2E3A46'],
    medium: ['Civic wall-screen portrait', 'With automatic smile correction', 'A wall-screen civic portrait with automatic smile correction.'],
    people: 'Collarless high-shoulder tunics, immaculate hair, placid faces.',
    prompt: '1990s vision of a polite sterile future: shadowless bright white light, pale blue, cream and blush palette, collarless high-shoulder tunic, immaculate groomed hair, rounded minimalist architecture, calm placid expression, glossy clean finish',
    setting: ['place', 'Place', [['plaza', 'White plaza'], ['home', 'Soft-lit home', 'a soft-lit interior with indirect light']]],
    overlays: ['id-card'], care: 'No restaurant brands, no police uniforms, no likenesses.', sources: ['https://gizmodo.com/demolition-mans-gleaming-version-of-utopia-is-much-scar-1821030475'],
  },
  {
    id: 'porcelain-android', name: 'Porcelain android city', line: 'Seamless skin, a glowing dot at the temple', when: { year: 2038 }, certainty: 'stated', mood: 'techno-ethics',
    glyph: 'a circle at a temple, in profile', palette: ['#EDEFF2', '#A9B4C2', '#3B8FD9', '#1A2230', '#C0C6CC'],
    medium: ['Factory certification image', 'Or a memory replay frame', 'A factory-certification image or an android memory-replay frame.'],
    people: 'Porcelain-smooth skin with faint panel seams, minimalist pale jackets.',
    prompt: 'The face rendered as a near-future human-like android: flawless porcelain-smooth skin with a fine, clearly visible panel seam along the jaw and down the neck, minimalist pale grey jacket, soft overcast light, snowy rust-belt city of glass towers behind, crisp game-engine realism',
    setting: ['place', 'Place', [['street', 'Snowy street'], ['showroom', 'White showroom', 'a white product showroom'], ['flat', 'Glass apartment', 'a glass apartment at night']]],
    overlays: ['id-card'], care: 'A generic dot, never the game\'s ring, armband or triangle; no company names.', sources: ['https://www.hollywoodreporter.com/heat-vision/detroit-become-human-review-1114105'],
  },
  {
    id: 'visor-stacks', name: 'Headset in the stacks', line: 'Half you, half your avatar', when: { year: 2045 }, certainty: 'stated', mood: 'escapist dystopia',
    glyph: 'a headset with pixels', palette: ['#1B1E28', '#3D4A5C', '#FF7A3D', '#38D7FF', '#B44CFF'],
    medium: ['Split login frame', 'A webcam half and an avatar half', 'A split frame: a dirty webcam on one side, an avatar render on the other.'],
    people: 'Visor headsets, haptic vests, cluttered dens.',
    prompt: '2040s virtual-reality escapist portrait: bulky visor headset pushed up on the forehead, padded haptic vest, cluttered den of cables, orange dusk and cyan screen glow on the face, one half of the image dissolving into a glossy stylized avatar version of the same person',
    setting: ['place', 'Place', [['stacks', 'Trailer stacks', 'stacked trailers at dusk behind'], ['den', 'Cable den']]],
    overlays: ['hud'], care: 'No virtual-world logo, no 1980s pop-culture cameos.', sources: ['https://en.wikipedia.com/wiki/Ready_Player_One'],
  },
  {
    id: 'green-commons', name: 'Green-roof commons', line: 'The hopeful 2050: vines, timber, sun', when: { year: 2050 }, certainty: 'style', mood: 'solarpunk', pair: 'amber-haze',
    glyph: 'a leaf with a sun', palette: ['#3E7C4A', '#A6C76C', '#F4E1A1', '#E07A3F', '#F7F3E8'],
    medium: ['Cooperative e-paper ID', 'Warm natural light', 'A community cooperative portrait on a solar e-paper ID.'],
    people: 'Linen, handmade jewelry, braids and natural hair.',
    prompt: 'Optimistic mid-century solarpunk portrait: warm golden sunlight through hanging vines, rooftop garden among timber towers with solar glass, linen clothes in ochre and leaf green, handcrafted jewelry, natural relaxed hair, hopeful candid expression, soft airy film look',
    setting: ['place', 'Place', [['roof', 'Rooftop garden'], ['balcony', 'Timber balcony', 'a timber tower balcony'], ['tram', 'Tree-lined tram street', 'a tram street with trees']]],
    overlays: ['id-card'], care: 'A movement, not a franchise.', sources: ['https://wikipedia.com/wiki/The_Ministry_for_the_Future'],
  },
  {
    id: 'amber-haze', name: 'Orange-haze megacity', line: 'Dust, rain and a giant glowing figure far away', when: { year: 2049 }, certainty: 'stated', mood: 'neo-noir', pair: 'green-commons',
    glyph: 'a sun disk in haze', palette: ['#C2581E', '#E89A3C', '#2B2A33', '#5C6E7A', '#F2D27A'],
    medium: ['Baseline close-up', 'An eye-level test frame', 'A baseline-test close-up or a holographic companion projection.'],
    people: 'Shearling-collar coats, clean tired faces.',
    prompt: 'Late-21st-century noir portrait in thick orange dust haze, head and shoulders, the person\'s own hair: monumental brutalist ruins and leaning concrete monoliths fading into the orange, a soft pink and cyan glow from a colossal hologram far away in the haze, fine rain streaks catching the light, a long charcoal wool overcoat with a plain notched collar, damp skin, melancholic stillness, muted amber and slate grade, wide anamorphic cinematic framing',
    setting: ['place', 'Place', [['dust', 'Orange dust ruin'], ['rain', 'Neon rain street', 'a neon-rain street at night'], ['room', 'Brutalist room', 'a brutalist interview room']]],
    overlays: ['hud'], care: 'Never the work\'s words for its androids or tests, no billboards, no copied coat.', sources: ['https://en.wikipedia.org/wiki/Blade_Runner_2049'],
  },
  {
    id: 'gesture-glass', name: 'Gesture-glass precinct', line: 'Bleached blue light, an iris scanner says hello', when: { year: 2054 }, certainty: 'stated', mood: 'surveillance',
    glyph: 'an eye inside concentric rings', palette: ['#C7D6DE', '#7E95A3', '#1F2B33', '#E8EEF1', '#2F7AE5'],
    medium: ['Retina-scan billboard snapshot', 'It greets you by name', 'A retinal-scan billboard snapshot that greets you by name.'],
    people: 'Dark sleek tailored coats.',
    prompt: '2050s surveillance-age portrait: bleached silver-blue overexposed light, transparent glass gesture display floating in front of the face, iris-scanner rings around one eye, dark sleek tailored coat, sterile glass architecture, high-contrast desaturated film grain',
    setting: ['place', 'Place', [['control', 'Glass control room'], ['mall', 'Mall of personal ads', 'a mall of personalized ads'], ['motorway', 'Vertical motorway', 'a vertical motorway of pods']]],
    overlays: ['mesh-scan'], care: 'No unit names, no real brands in the ads.', sources: ['https://en.wikipedia.com/wiki/Minority_Report_(film)'],
  },
  {
    id: 'afro-future', name: 'Purple and gold Afrofuture', line: 'Beadwork with circuitry, a terraced green city', when: { year: 2055 }, certainty: 'style', mood: 'afrofuturism',
    glyph: 'a beaded circuit ring', palette: ['#5B2A86', '#D4A017', '#1B7F5E', '#B5452A', '#F3E3C3'],
    medium: ['Ceremonial hologram', 'Projected bead light', 'A ceremonial holographic portrait in projected bead light.'],
    people: 'Purple-gold regalia, beadwork with circuitry, sculpted natural hair, 3D-printed lace headpieces.',
    prompt: 'Afrofuturist portrait: regal purple and gold garment combining beadwork, raffia and 3D-printed lace-like structures, sculpted natural hairstyle with a futuristic headpiece, warm golden-hour light, terraced green high-tech city in the background, proud luminous presence',
    setting: ['place', 'Place', [['city', 'Terraced city'], ['savanna', 'Savanna at dusk', 'a savanna at dusk with a maglev line'], ['hall', 'Council hall', 'a council hall of carved wood and light']]],
    overlays: ['holo-foil'], care: 'No dated work: a style chip. Never a fictional nation\'s name, metal, armor or tattoos; describe materials, never copy costume pieces.', sources: ['https://www.dezeen.com/2022/12/08/wakanda-forever-black-panther-costume-design-ruth-carter-interviews/amp/', 'https://en.wikipedia.org/wiki/Pumzi'],
  },
  {
    id: 'frozen-engineer', name: 'Frozen-Earth engineer', line: 'Frost on the lashes, engine plumes on the horizon', when: { year: 2061 }, certainty: 'stated', mood: 'hard SF',
    glyph: 'a planet with a thruster flame', palette: ['#0E1C2B', '#3E6A8A', '#D6E6F0', '#F28C28', '#C23B22'],
    medium: ['Helmet-cam ID', 'The visor open', 'A rescue-unit helmet-cam ID with the visor reflection.'],
    people: 'Insulated exosuits with orange accents.',
    prompt: 'Hard-SF portrait: person in a heavy grey insulated rescue exosuit with orange accents, helmet visor open, frost on eyebrows and lashes, a city of skyscrapers buried to their middles in blue ice behind, and far away on the horizon a row of colossal engine towers, each as tall as a mountain, firing straight columns of blue-white plasma up into a dark sky, the columns clearly visible, cold blue light with a white glow from the horizon',
    setting: ['place', 'Place', [['city', 'Frozen megacity'], ['under', 'Underground city', 'a warm underground city'], ['engine', 'Engine horizon', 'a giant engine on the horizon']]],
    overlays: ['frost-visor'], care: 'No unit badges, no AI eye from the film.', sources: ['https://www.wikipedia.org/wiki/The_Wandering_Earth'],
  },
  {
    id: 'push-button-sky', name: 'Push-button sky suburb', line: 'Boomerangs, bouffants, a house on stilts', when: { year: 2062 }, certainty: 'about', mood: 'retro-futurism',
    glyph: 'a starburst', palette: ['#5BC8D6', '#F2C14E', '#E85D75', '#F7F4EA', '#2E4A7D'],
    medium: ['Videophone family portrait', 'Rounded-screen framing', 'A videophone family portrait in a rounded screen, saturated slide color.'],
    people: 'Bouffants and pompadours, A-line dresses, collared tunics.',
    prompt: 'Early-1960s optimistic space-age portrait: saturated slide-film colors, turquoise, mustard and coral, atomic-age boomerang and starburst shapes, sleek bouffant or neat pompadour, collared space-age outfit, saucer-shaped home on tall stilts above clouds, cheerful lighting',
    setting: ['place', 'Place', [['sky', 'Sky apartment'], ['kitchen', 'Push-button kitchen', 'a push-button kitchen']]],
    overlays: ['crt-bezel'], care: 'No family characters, robot maid or car from the cartoon.', sources: ['https://spectrum.ieee.org/the-jetsons'],
  },
  {
    id: 'mars-drifter', name: 'Jazz-age Mars drifter', line: 'A smoky bar on Mars, a bounty on your head', when: { year: 2071 }, certainty: 'stated', mood: 'space noir',
    glyph: 'a horn bell with a planet', palette: ['#1C2B3A', '#C8553D', '#F2C14E', '#6B8F71', '#EDE6D6'],
    medium: ['Bounty poster still', 'A warped screen print', 'A bounty-board screen print, grainy and slightly warped.'],
    people: 'Loose suits, thin ties, tousled hair.',
    prompt: 'Late-1990s anime-inspired jazz-noir portrait set on a colonized Mars city: hand-drawn cel animation with clean ink lines, warm smoky bar light through blinds, rumpled loose suit, shirt open at the collar, rusty Martian dust in the air, slightly worn screen-scan texture, cool blue and burnt orange palette, the bar\'s neon only plain bent tubes in simple circles and curves, softly out of focus',
    setting: ['place', 'Place', [['bar', 'Mars bar'], ['hangar', 'Ship hangar', 'a ship hangar'], ['gate', 'Star highway', 'a star highway gate']]],
    overlays: ['wanted-poster'], care: 'Never the hero\'s suit or hair, no ship, no catchphrase.', sources: ['https://screenrant.com/cowboy-bebop-when-show-takes-place-2071/'],
  },
  {
    id: 'street-chrome', name: 'Cyber chrome', line: 'Chrome under the skin, every corner its own colors', when: { year: 2077 }, certainty: 'stated', mood: 'cyberpunk', pair: 'atomic-vault',
    glyph: 'a chrome jaw with a circuit', palette: ['#C8962E', '#B8322A', '#3FB6B2', '#121018', '#E8A25C'],
    medium: ['Street-doc implant scan', 'Or a memory-replay frame', 'A street clinic implant scan or a memory-replay frame.'],
    // research: docs/research-2026-12-02-street-chrome.md (Marcin, 02.12.2026: research the city again from the fan wiki
    // and his own screenshots; standard framing; face chrome only over the lower face or one side, one eye always human).
    // Each place is a corner of the city with its own light, colors and people, in our own words: no gang, district,
    // company or mark of the work. Each scene says which part of the face its chrome takes (lower face, left or right).
    people: 'Clothes and chrome of their own corner of the city.',
    prompt: 'Late-21st-century street portrait from a loud, crowded megacity, framed like an ordinary portrait: head and shoulders, the camera at eye level, the face large and sharp, the street soft behind. Clearly visible polished chrome cyberware set into the skin: solid raised plates at least a finger wide, with visible seams where metal meets skin, that read at a glance even in a small picture. On the face the chrome takes only one area, the one the scene names: either the lower face (the mouth, chin and jaw) or one side, from the temple down the cheek; the rest of the face stays bare skin. At least one eye is a natural human eye, the person\'s own, with its own iris color and a clear gaze, fully visible and uncovered. The person\'s own face shape, nose, brow and skin tone kept, the hair their own, restyled or dyed only where the scene says; any signs only blurred blocks of colored light, no logos',
    scenes: true,
    presetCount: 6,
    setting: ['place', 'Place', [
      // Marcin's six (02.12.2026): picks 1, 2, 4, 6, 7 and 11 of round 51. The other corners stay as places to pick
      // Marcin's pick of the tryout (03.12.2026): keep 1, 2, 3, 6, 7 and 8; the desert nomads and the ruined resort became places
      ['barrio', 'Lowrider boulevard', 'in a narrow barrio street of a Southern California megacity at midday, a deep canyon between tall futuristic slab-sided concrete megablocks painted rust red and terracotta, rising high on both sides, close together, their upper floors stacked out over the street, steel walkways and a pipe bridge crossing high above, the underside of a massive concrete megabuilding deck overhanging half the street, only a slice of bright hazy sky far above with a flying car crossing it, one shaft of sun falling into the warm shade; terracotta-orange pavement with bold yellow stripes, teal steel railings and a teal stair tower set into a wall, fat rusty orange pipes and cables running along the concrete, a big mural of red roses and a sugar skull on a teal wall, a painted saint on a tall wall, billboards and glowing screens hanging high on the facades, small neon signs over the shop fronts, the glossy candy-pink roof of a lowrider with gold trim out of focus behind; warm bounced light in the shade, the sun shaft catching one side of the face; an open dark leather jacket over a black tank top, layers of gold chains with religious medallions, a patterned bandana tied as a headband, fine-line tattoos on the neck; the chrome on the right side of the face: one solid gold-plated panel about the size of a palm, covering the right cheek from the cheekbone down to the jawline and back to the ear, engraved with fine scrollwork, raised from the skin with a clean seam at its edge, the right ear rimmed in gold; the left side of the face bare, both eyes the person\'s own; gold, terracotta orange, teal and pale blue sky; no readable text'],
      ['walled', 'Walled district', 'at a checkpoint in the huge concrete border wall of a walled-off district at night: stacked shipping-container slums and tents behind razor wire, fires burning in barrels, an orange dusty haze, palm silhouettes, a glass pyramid glowing pale green far off over the rooftops; the face lit by a hard white floodlight from above and one side; a paramilitary soldier\'s kit: a black plate carrier with acid lime-yellow panels and camouflage over the black, a radio at the shoulder, no name, patch, emblem or insignia anywhere; the chrome on the lower face: a matte black armored respirator plate grafted over the face from just under the nose down to the chin and back along the jaw to the ears, with acid lime filter slots, no cap or helmet, the hair and forehead bare, both eyes bare above it; black, acid lime and orange haze'],
      ['factory', 'Factory chrome', 'among derelict factories at night under a curved elevated rail, smoke and a shower of white welding sparks behind, a deep brown-red sodium haze; not a mask: the left side of the face cut open and rebuilt, the skin taken away in a long strip from the brow over the temple down to the cheekbone, black metal hardware sunk and bolted into the bone underneath with brackets, struts, screws and small pistons, cables running back over the skull, the edges of the skin swollen, scarred and raw red with stitches where flesh meets metal, the left eye replaced by a cluster of glowing deep-red optic lenses in a metal socket, casting red light on the metal and the skin around; the right eye, the nose, the mouth, the jaw and the face shape still clearly the person\'s own; a worn black leather jacket with chrome chains over a bare chest, metal plating at the neck; rust, black, sodium orange and red'],
      ['wraiths', 'Desert raiders', 'on a cracked desert road under a hard midday sun among yucca trees: scrap pinwheel sculptures and broken wind turbines, the burnt-out hull of a crashed flying car, red mesas far off and beyond them the hazy neon towers of a colossal megacity, a flickering holographic roadside sign; harsh bright light and short shadows; a raider of the wastes: a teal-dyed mohawk, a hooded black leather coat over tattered dark clothes with teal touches, dust on everything; the chrome on the right side of the face: two or three rough welded scrap-metal plates bolted over the right cheek and jaw from the cheekbone down to the chin, crude and scratched, with bolt heads at the corners; the right eye untouched; a teal-painted respirator hanging loose at the neck; black, teal, sand and sky blue'],
      // the tryout of 02.12.2026 ("try the corporate plaza and a corporate agent"): both kept, 03.12.2026
      ['plaza', 'Corporate plaza', 'on the vast central plaza of the corporate district at golden hour: colossal futuristic megatowers of no present-day design rising on every side, stepped, angular and windowless at the base like fortresses of black stone, their upper floors banded in glowing gold windows, shafts of low sun between the towers falling across palms, bold yellow-and-black hazard stripes painted across the crossing, giant glowing holographic billboards of abstract color shapes hanging between the towers, a stream of flying cars gliding past a skybridge; warm gold sun on one side of the face, cool shadow on the other; a corporate agent in neomilitary power dress: a sharply tailored black suit with a high stiff collar and clean hard shoulders, a thin dark red line along the collar, a black shirt buttoned to the throat, an earpiece, the hair cut short and immaculate; the chrome on the left side of the face: three or four solid plates of polished black chrome, each as wide as a thumb, fitted edge to edge into one sleek panel from the left temple down over the cheekbone to the jaw, about a quarter of the face, raised from the skin with a fine dark red light line along its outer edge; the left eye untouched and the person\'s own; black, gold, dark glass and one dark red accent; no readable text'],
      ['agent', 'Corporate guard', 'at the guarded gate of a corporate tower at night: a black wall with a long horizontal band of deep red light behind, concrete barriers, a hulking security mech standing in the red glow far back, wet black asphalt reflecting the red, dark glass towers rising into the night; the face lit hard and cold from the front, the red light rimming the shoulders; a corporate security operative: heavy matte black armor plates over the shoulders and chest with dark red trim, a black armored collar, the helmet off, no name, logo or insignia anywhere; the chrome on the lower face: a matte black armored plate set into the face that covers the mouth and lips completely, from just under the nose down to the chin and back along the jaw to the ears, thin dark red light slits across it where the mouth would be, the nose and both eyes bare above it; black, deep red and cold white'],
      // places, not presets
      ['desert', 'Desert nomads', 'on a dusty desert road at sunset: an orange dust haze, yucca trees and dry scrub, on the horizon the jagged skyline of a colossal futuristic megacity of towering megastructures already glowing with neon, the lights of a flying car crossing the dusk sky, a battered holographic roadside sign flickering in the dust; warm golden side light, long shadows; a racing jacket in red, orange and yellow panels, goggles pushed up on the forehead, a bandana loose at the neck; the chrome on the right side of the face: one solid panel of scratched dull steel covering the right temple and the upper right cheek down to the level of the nose, about a quarter of the face, dented and dusty, with small rivets along its edge; the right eye untouched and the person\'s own; red, orange, dusty gold and dusk blue'],
      ['camp', 'Ruined resort', 'by a dry, cracked hotel swimming pool of an abandoned seaside resort under a blazing midday sun: palms, sand drifted over the tiles, a rusted Ferris wheel and the sea far off, behind it half-finished futuristic hotel megatowers wrapped in huge flickering holographic billboards of abstract color shapes, cables hanging from bare concrete, a flying car over the sea; harsh bright sunlight; a huge muscled build in a sleeveless loud patterned shirt, a hooligan-style hood down on the shoulders, thick neck; the chrome on the lower face: a heavy reinforced chrome plate over the face from just under the nose down to the chin and back along the jaw to the ears, the mouth set behind a grille, a row of rivets along the jawline, both eyes bare above it; sun-bleached sand, sea blue, faded pink and chrome'],
      ['littlechina', 'Lantern plaza', 'on a crowded market plaza at blue hour: rows of red paper lanterns strung overhead, glowing, tall teal-blue glass towers and orange steel frames behind, steam from food stalls, a palm; deep blue-teal dusk light with warm red lantern glow on one cheek; a worn padded work jacket over a hoodie, the hood down; the chrome on the left side of the face: three or four solid polished chrome plates, each as wide as a thumb, fitted edge to edge into one curved panel from the left temple down over the cheekbone to the middle of the cheek, about a quarter of the face, raised from the skin with dark seams between them, a round chrome data port at the temple; the left eye untouched and the person\'s own; deep teal, lantern red and orange'],
      ['acid', 'Acid rain', 'at the edge of a vast toxic landfill in the eastern wastes under sickly acid rain: yellow-green haze, mountains of trash, rusted oil derricks far off; a hard greenish storm light; a black rain-soaked hooded coat, the hood back, a shaved undercut; the chrome on the lower face: a scrap-metal respirator grafted over the face from just under the nose down to the chin, with two round dark teal filters at the sides of the mouth, rain streaming over it, both eyes bare above it; black, dark teal and acid yellow-green'],
      ['boulevard', 'Lantern night', 'on a rain-wet nightlife street at night: red and teal facades stacked up high, round towers wrapped in screens, rows of red paper lanterns, the wet asphalt mirroring pink and red light; glowing neon light on the face from one side; a sleeveless top showing glowing colorful abstract line tattoos over both shoulders and up the neck, a red and green motorcycle jacket off the shoulders, hair dyed in two bright colors; the chrome on the lower face: a glossy black mask set into the face from just under the nose down to the chin and back to the ears, a glowing pattern of small LED lights across it, both eyes bare above it; red, teal and hot pink'],
      ['militia', 'Desert militia', 'beside a black armored patrol truck among huge round boulders and yucca trees in the desert under a hard blue sky, scrap wind turbines far off; harsh sun; a private militia soldier of the wastes: black armor plates and black fabric printed with a yellow honeycomb camouflage at the shoulders, a black helmet with its yellow visor raised high off the face, a radio, no logo, name or insignia anywhere; the chrome on the right side of the face: a solid chrome plate covering the right temple and the outer cheekbone, ending a thumb\'s width from the outer corner of the right eye, with a small round camera lens mounted on the plate just above the right ear; both eyes bare, open and the person\'s own, nothing in front of either; black and bright yellow against sand and blue'],
      ['kabukiday', 'Teal tenements', 'on a hazy bright day on a street of tall teal-green high-rise tenements with balconies and air conditioners, orange steel walkways overhead, signs only as blurred blocks of color; hazy daylight with teal reflections; a punk look: hot pink hair in two buns, a cropped glossy pink jacket over a cut-off top, a spiked choker; the chrome on the left side of the face: one smooth glossy panel of pale porcelain edged in chrome, like a doll\'s cheek, covering the left cheek and temple from beside the eye down to the jawline, about a quarter of the face, with a fine seam where it meets the skin; the left eye untouched and the person\'s own; teal, hot pink, orange and white'],
      ['ranch', 'Faded ranch street', 'on a wide empty street of a faded mid-century suburb on a hazy bright day: shabby one-storey houses painted teal and pastel, dry grass, palms and wooden power poles, a big Ferris wheel far off; flat hazy sunlight; neighborhood militia streetwear: a baseball cap, a tan plate carrier over a camo shirt, a blue band around each sleeve at the shoulder, no flag, star or emblem; the chrome on the left side of the face: a dull chrome housing set into the left temple and cheekbone, a thick metal ring around the left eye socket with small screws, the eye inside it bare, open and the person\'s own; tan, denim blue, teal and pastel'],
    ]],
    overlays: ['hud'], filters: ['glitch-rgb'], care: 'The year is everyone\'s; the game\'s name, city, districts, gangs, companies and characters never appear, nor a gang\'s mark (sigils, skull masks, katanas, the market\'s flower holograms). Head and shoulders only; face chrome over the lower face or one side, at least one human eye.', sources: ['https://en.wikipedia.org/wiki/Cyberpunk_2077', 'https://cyberpunk.fandom.com/wiki/Cyberpunk_2077', 'docs/research-2026-12-02-street-chrome.md'],
  },
  {
    id: 'atomic-vault', name: 'Atomic tomorrow', line: 'The sunny suburb, seconds before', when: { year: 2077 }, certainty: 'stated', mood: 'retro-futurism', pair: 'street-chrome',
    glyph: 'a smiling sun with a trefoil', palette: ['#2D5DA8', '#F2C230', '#E8DCC0', '#7A5C3B', '#69B34C'],
    medium: ['Studio print or green terminal', 'Cheerful, slightly unsettling', 'A cheerful mid-century studio portrait, or a green monochrome terminal photo.'],
    people: 'Victory rolls, crew cuts, cheerful mid-century work jumpsuits.',
    prompt: '1950s-style atomic-age future portrait: sunny slide-film suburb with chrome-finned car shapes, cheerful advertising-art lighting, cheerful mid-century work jumpsuit in sky blue, neat victory-roll or crew-cut hair, slightly unsettling smile, optional green monochrome terminal rendering',
    setting: ['place', 'Place', [['suburb', 'Sunny suburb'], ['shelter', 'Shelter corridor', 'an underground shelter corridor']]],
    overlays: ['terminal-green'], care: 'No mascot, company logo, wrist computer, armor, drink brand or shelter numbers.', sources: ['https://www.pcgamer.com/major-events-in-the-fallout-timeline'],
  },
  {
    id: 'orbit-scrapper', name: 'Orbital scrap crew', line: 'Patched suits, welding sparks, the rich ring above', when: { year: 2092 }, certainty: 'stated', mood: 'working-class space opera',
    glyph: 'a hook grabbing a shard', palette: ['#2A2F36', '#E0682C', '#9AA3AD', '#4BC0C8', '#F0E5CF'],
    medium: ['Crew license photo', 'Taken in the cockpit', 'A crew license photo taken in a cockpit.'],
    people: 'Patched orange-grey flight suits, grime.',
    prompt: 'Late-21st-century space-salvage crew portrait: patched orange-grey flight suit with grime, cramped scrappy cockpit with welding sparks, cloudy polluted Earth through the window below, a lush green orbital habitat gleaming in the distance, warm cabin light against cold space',
    setting: ['place', 'Place', [['cockpit', 'Cockpit'], ['yard', 'Junkyard in orbit', 'a junkyard in orbit'], ['ring', 'Habitat window', 'a window onto a green ring habitat']]],
    overlays: ['id-card'], care: 'No ship, agency or robot from the film.', sources: ['https://www.koreatimes.co.kr/entertainment/films/20210206/space-sweepers-adventure-of-four-misfits-aboard-spaceship-victory-in-2092'],
  },
  {
    id: 'hue-scan', name: 'Mind-scanned citizen', line: 'A street scanner reads your state of mind', when: { year: 2112 }, certainty: 'stated', mood: 'surveillance',
    glyph: 'a head with a color swatch', palette: ['#0F1E2E', '#2BD4C7', '#6EA8FF', '#E9F2F7', '#FF4D6D'],
    medium: ['Scanner gate frame', 'A soft aura around the head', 'A street-scanner frame with a color aura around the face.'],
    people: 'Office suits, neat bobs, calm faces.',
    prompt: '2010s Japanese TV anime still of a 22nd-century police inspector: clean thin line art and soft gradient cel shading, a dark business suit with a white shirt and a narrow dark tie, a soft translucent cyan aura around the head like a scanner reading, crisp cyan holographic light on the face, a gleaming night megacity of glass towers with holographic facades in pale cyan and white behind, calm composed expression',
    setting: ['place', 'Place', [['gate', 'Scanner gate'], ['flat', 'Hologram apartment', 'a hologram-skinned apartment'], ['bureau', 'Bureau office', 'a bureau office']]],
    overlays: ['mesh-scan'], care: 'Never the work\'s weapon, system or score names (we say "hue index").', sources: ['https://en.wikipedia.com/wiki/Psycho-Pass'],
  },
  // ── THE COLONIAL CENTURY (2120 to 2300) ────────────────────────────────────────────────────────────────────────
  {
    id: 'used-future', name: 'Used-future freighter', line: 'Steam, sweat and chunky green monitors', when: { year: 2122 }, certainty: 'stated', mood: 'blue-collar space horror',
    glyph: 'a cryo pod', palette: ['#2C2F2A', '#6E7464', '#C9B98C', '#E5E1D2', '#3FAF4A'],
    medium: ['Crew dossier photo', 'From the ship computer', 'A crew dossier photo from a green-phosphor ship computer.'],
    people: 'Patched coveralls, feathered 1970s hair.',
    prompt: '1970s-style used-future starship crew portrait: grimy industrial corridor with steam and blinking chunky consoles, sweat-stained patched coverall, feathered 1970s hair, low practical lighting, green monochrome monitor glow, 35mm grain',
    setting: ['place', 'Place', [['mess', 'Mess hall'], ['cryo', 'Cryo bay', 'a cryo pod bay'], ['engine', 'Engine corridor', 'a steam-filled engine corridor']]],
    overlays: ['terminal-green'], care: 'Never the creature, the company, the ship or the heroine\'s look.', sources: ['https://en.wikipedia.com/wiki/Alien_1979'],
  },
  {
    id: 'ring-elite', name: 'Orbital ring elite', line: 'White linen on a lawn that curves into the sky', when: { year: 2154 }, certainty: 'stated', pair: 'glow-jungle', mood: 'class dystopia',
    glyph: 'a ring with a tiny tree', palette: ['#F5F3EE', '#B9D3C2', '#7FA7C9', '#D8C29D', '#2F3B45'],
    medium: ['Citizen wrist scan', 'A faint mark of belonging', 'A citizen-ID laser scan on the wrist or a med-bay scan.'],
    people: 'White linen above; dust and bolted-on exoskeletons below.',
    prompt: '22nd-century orbital elite portrait, head and shoulders: immaculate loose white linen, a slim silver bracelet, on a garden terrace inside a vast rotating ring habitat, curved horizon rising into the sky, soft perfect daylight, polished calm luxury',
    setting: ['side', 'Side', [['ring', 'The ring'], ['ground', 'The ground', 'instead on the dusty overcrowded ground below, a bolted-on exoskeleton, harsh sun']]],
    overlays: ['id-card'], care: 'No station design, exosuit, blue-skinned aliens or alien flora from the films of that year.', sources: ['https://en.Wikipedia.com/wiki/Elysium_(film)'],
  },
  {
    // Marcin, 30.11.2026 ("I think I'm missing the 1999 simulation film"): its real world lies about two centuries on
    id: 'green-simulation', name: 'Green-lit simulation', line: 'A green-tinted city that might be code', when: { year: 2199 }, certainty: 'about', mood: 'cyber-noir',
    glyph: 'a falling green drop', palette: ['#0B1A0F', '#1F6B2E', '#7BD88F', '#C8D6C0', '#2A2A2A'],
    medium: ['Green-graded film still', 'A frame from a late-90s cyber-thriller', 'A 35mm film still graded sickly green.'],
    people: 'Dark tailored clothes, sleek black fabrics, slicked-back hair; in the real world, worn knitted sweaters.',
    prompt: 'Late-1990s cyber-thriller portrait: a sickly green grade over everything, the skin keeping its own warm tone under a faint green cast, hard top light, a dark tailored wool overcoat with a plain turned-down collar, the hair as in the photo, combed and neat, a rain-dark city of grey office towers and fire escapes behind, faint vertical streams of green light falling through the dark like rain, crisp 35mm grain, calm unreadable expression',
    setting: ['place', 'Place', [['city', 'The green city'], ['real', 'The real world', 'a cramped rusty hovercraft deck at the end of the world in cold blue-grey light, cables and dripping pipes, and a worn knitted sweater instead of the coat'], ['rooftop', 'Rainy rooftop', 'a rain-soaked office rooftop at night under a heavy green sky']]],
    overlays: ['terminal-green'], care: 'Vibe only: the green grade, the rain, the dark tailored clothes, the rusty ship. Never the title, the characters, the sunglasses, the long black leather coat, the falling glyphs as text, the two pills or the sockets in the head.', sources: ['https://en.wikipedia.org/wiki/The_Matrix'],
  },
  {
    id: 'star-officer', name: 'Galactic officer', line: 'Armor, a soft implant glow, a white promenade', when: { year: 2183 }, certainty: 'stated', mood: 'space opera',
    glyph: 'a chevron with a star', palette: ['#0D1424', '#1E6BD6', '#C7D4E6', '#D23F31', '#F2F5F8'],
    medium: ['Personnel holo-file', 'A codex render', 'A personnel-file holo-portrait.'],
    people: 'Armored hard-suits, short military hair, faint implant glow.',
    prompt: '22nd-century space-opera officer portrait: sleek armored suit in dark grey and white with a clean asymmetric accent line, short military haircut, cinematic blue lens flares, bright white-and-blue space-station promenade behind, heroic three-quarter light, faint glowing implant lines under the skin',
    setting: ['place', 'Place', [['bridge', 'Starship bridge'], ['promenade', 'White promenade', 'a white citadel promenade'], ['colony', 'Alien-sky colony', 'a colony under an alien sky']]],
    overlays: ['hud'], care: 'No rank codes, alliance mark, ship, villains or alien species.', sources: ['https://kotaku.com/a-beginner-s-guide-to-the-world-of-mass-effect-1793486450'],
  },
  {
    id: 'wasteland-2287', name: 'Bombed-out wasteland', line: 'Two centuries after the bombs', when: { year: 2287 }, certainty: 'stated', mood: 'post-apocalypse',
    glyph: 'a cracked gas mask', palette: ['#8A7552', '#B9A47A', '#4F5A3A', '#2D2A26', '#D9C38A'],
    medium: ['Instant photo found in a ruin', 'Weathered and scratched', 'A weathered photo found in a ruin, or a monochrome terminal print.'],
    people: 'Scrap armor, goggles, patched leather, mohawks.',
    prompt: 'Post-nuclear wasteland portrait two centuries after the bombs: sepia and olive palette, makeshift armor of scrap metal and leather, goggles on the forehead, dusty skin, ruined mid-century city and faded blank billboards behind, harsh desert sun, weathered old-photo texture',
    setting: ['place', 'Place', [['downtown', 'Ruined downtown'], ['camp', 'Scrap settlement', 'a scrap-built settlement'], ['diner', 'Rusted diner', 'a rusted roadside diner']]],
    overlays: ['scratches'], care: 'Pairs with the atomic suburb of 2077; no armor, insignia or shelter marks.', sources: ['https://www.Wikipedia.org/wiki/Fallout_4'],
  },
  // ── STAR-FARING CENTURIES (2300 to 3000) ───────────────────────────────────────────────────────────────────────
  {
    id: 'frontier-spacer', name: 'Spacer of the frontier', line: 'A worn flight suit, an asteroid dock, 0.38 g', when: { year: 2330 }, certainty: 'stated', mood: 'hard SF',
    glyph: 'a helmet in profile', palette: ['#2E3238', '#E0E0D8', '#D96A1E', '#5B6B3A', '#A9B7C6'],
    medium: ['Crew manifest badge', 'A noisy ship camera', 'A crew-manifest badge photo from a ship camera.'],
    people: 'Utilitarian flight suits with blank patches; optional long, thin low-gravity frames.',
    prompt: 'Portrait as a working spacer in a 24th-century colony system: worn flight suit with blank patches, utility harness, practical short hair, hard window light from a ship port, scuffed gray composite cabin, orange hazard stripes, an asteroid habitat outside, documentary realism, faint sensor noise',
    setting: ['place', 'Place', [['bay', 'Cargo bay'], ['dock', 'Mining dock', 'an asteroid mining dock'], ['cockpit', 'Cockpit', 'a cockpit with a planet below']]],
    overlays: ['hud'], care: 'No faction emblems or ship names.', sources: ['https://www.tweaktown.com/news/82291/starfield-set-in-year-2330-systems-50-light-years-from-solar-system/'],
  },
  {
    id: 'bunker-habitat', name: 'City behind a giant planet', line: 'A city curving overhead, a banded giant outside', when: { year: 2333 }, certainty: 'stated', mood: 'melancholy hard SF',
    glyph: 'a cylinder before a striped planet', palette: ['#0E1A2B', '#F2C14E', '#7FB7BE', '#E8E4D9', '#B5651D'],
    medium: ['A living photo', 'A two-second loop', 'A moving photo that loops two seconds, as on every surface of that world.'],
    people: 'Soft minimalist fluid clothes, calm natural hair.',
    prompt: 'Portrait inside a vast rotating habitat cylinder hidden behind a banded gas giant: the city curves up overhead, a line of artificial sunlight along the axis, soft minimalist flowing clothes, calm natural hair, amber and teal light, the planet\'s ochre bands in a huge window, gentle moving-photo shimmer',
    setting: ['place', 'Place', [['cylinder', 'Inside the cylinder'], ['window', 'The giant\'s window', 'a window onto the banded giant'], ['archive', 'Archive hall', 'a quiet archive hall']]],
    overlays: ['holo-foil'], care: 'No characters, alien symbols or the books\' titles for roles.', sources: ['https://three-body-problem.fandom.com/wiki/Timeline'],
  },
  {
    id: 'bridge-portrait', name: 'Starship bridge portrait', line: 'Soft light, a curved bridge, the stars in the window', when: { year: 2364 }, certainty: 'stated', mood: 'utopian space opera',
    glyph: 'a curved console with a star', palette: ['#1B2A4A', '#C8A24A', '#8E1B1B', '#D9D4C7', '#4FA3D9'],
    medium: ['Personnel file still', 'A frontal ID with a slight sheen', 'A crew personnel-file still with a slight scanline sheen.'],
    people: 'Calm one-piece uniforms in soft solid colors, tidy hair.',
    prompt: 'Portrait as a 24th-century starship officer\'s file photo: a calm one-piece uniform in one soft solid color, tidy hair, soft shadowless studio light, curved bridge with beige panels and blue backlit consoles behind, starfield in a large window, clean optimistic color, slight digital sheen',
    setting: ['place', 'Place', [['bridge', 'Bridge'], ['lounge', 'Observation lounge', 'an observation lounge with a starfield window'], ['pad', 'Glowing pad', 'a generic glowing transport pad']]],
    overlays: ['id-card'], care: 'Never the badge, the uniform cut, rank layout, ship names, console font or shapes.', sources: ['https://memory-alpha.fandom.com/wiki/24th_century'],
  },
  {
    id: 'melted-city', name: 'City melted by a machine plague', line: 'Towers grown into metal trees, red lanterns, smog', when: { year: 2517 }, certainty: 'stated', mood: 'gothic noir',
    glyph: 'a tower splitting into branches', palette: ['#2B2230', '#B08D57', '#5E7D6E', '#C94F3D', '#D8CFC0'],
    medium: ['Glitching simulation portrait', 'An interactive recording', 'An interactive simulation portrait that glitches at the edges.'],
    people: 'Decadent long coats, frozen silver implants under the skin.',
    prompt: 'Portrait in a decadent 26th-century domed city whose towers have melted into branching, tree-like metal: smoggy violet air, brass and verdigris, red lanterns, a long elegant coat, faint silver circuitry traced under the skin of the neck, gothic noir light, slightly glitching hologram edges',
    setting: ['place', 'Place', [['canopy', 'Fused canopy'], ['slums', 'Under-dome slums', 'the slums under the dome'], ['gallery', 'Old-money gallery', 'an old-money gallery']]],
    overlays: ['memory-glitch'], care: 'No names of the plague or factions.', sources: ['https://www.alastairreynolds.com/rs-universe/revelation-space-universe-timeline/'],
  },
  {
    id: 'scrapyard-cyborg', name: 'Scrapyard cyborg', line: 'Steel forearm, amber haze, a city floating overhead', when: { year: 2540 }, certainty: 'stated', mood: 'cyberpunk',
    glyph: 'a mechanical hand', palette: ['#6B4E3D', '#A7A9AC', '#D9A441', '#3E5C76', '#EADBC8'],
    medium: ['Dot-matrix bounty printout', 'From a kiosk', 'A bounty-board printout from a dot-matrix kiosk.'],
    people: 'Patched street wear, worn steel plating with visible joints.',
    prompt: 'Portrait as a 26th-century scrapyard cyborg, framed from the chest up with the steel forearm raised into the frame beside the face: one forearm and shoulder replaced by worn steel plating with visible joints, patched street jacket, wind-tousled hair, hazy amber light, rusted junk towers and the dark underside of a floating city filling the sky, halftone print texture',
    setting: ['place', 'Place', [['market', 'Scrap market'], ['tube', 'Under-city tube', 'a tube under the floating city'], ['stands', 'Arena stands', 'generic arena stands']]],
    overlays: ['wanted-poster'], care: 'No heroine\'s face design, body, sport or city name.', sources: ['https://en.wikipedia.org/wiki/Battle_Angel_Alita'],
  },
  {
    id: 'thousand-worlds', name: 'Alien-quarter space station', line: 'Coral-pink alien streets and a portal arch', when: { year: 2740 }, certainty: 'stated', mood: 'pulp space opera',
    glyph: 'a ring portal', palette: ['#FF5E8A', '#2EC4B6', '#FFD23F', '#3D2C8D', '#F7F3E9'],
    medium: ['Transit-pass hologram', 'Iridescent foil', 'A portal transit-pass hologram on iridescent foil.'],
    people: 'Sculpted agent jackets, bold colored bobs.',
    prompt: 'Portrait as a 28th-century special agent on an enormous multi-species space-city, photographed like a glossy live-action space-film still: a sleek fitted jacket in sculpted soft panels, the person\'s own hair, iridescent holographic light, coral-pink and teal alien architecture layered behind, a glowing portal arch opening onto another world, every screen and hologram filled only with soft abstract color, bright pulp optimism, holographic foil sheen',
    setting: ['place', 'Place', [['bazaar', 'Alien bazaar'], ['portal', 'Portal arch', 'a portal arch to another planet'], ['beach', 'Coral beach world', 'a coral-pink beach world']]],
    overlays: ['holo-foil'], care: 'No pearl-skinned aliens, no blade-covered creature, no named bodies of government.', sources: ['https://en.wikipedia.org/wiki/Valerian_and_the_City_of_a_Thousand_Planets', 'https://wikipedia.com/wiki/Hyperion_(Simmons_novel)'],
  },
  {
    id: 'cruise-ark', name: 'Cruise ark recliner', line: 'Seven hundred years on a cruise ship in space', when: { year: 2805 }, certainty: 'stated', mood: 'satirical utopia',
    glyph: 'a floating chair', palette: ['#8FD3F4', '#FF9F1C', '#F2F2F2', '#F4C2C2', '#2B2D42'],
    medium: ['Recliner screen selfie', 'Taken by your own chair', 'A selfie frame captured by the recliner\'s own screen.'],
    people: 'Matching pastel tracksuits, floating recliners; affectionate, never mocking.',
    prompt: 'Portrait as a pampered passenger on a luxury space ark centuries after leaving Earth: matching pastel tracksuit, reclining in a floating lounge chair, a glowing screen near the face, glossy white curved deck with pool-blue and sherbet-orange lights, soft cheerful lighting, mall-like promenade behind',
    setting: ['place', 'Place', [['pool', 'Pool deck'], ['promenade', 'Promenade', 'a shopping promenade'], ['wake', 'Waking from sleep', 'instead waking in a cryo bay after six centuries, frost on the lashes']]],
    overlays: ['hud'], care: 'No robots, store brand or ship name from the film; no colonist initiative logo.', sources: ['https://en.wikipedia.org/wiki/WALL-E'],
  },
  {
    id: 'mythic-megacity', name: 'Mythic megacity', line: 'Stone river steps under a hovering inverted pyramid', when: { year: 2898 }, certainty: 'stated', mood: 'mythic dystopia',
    glyph: 'an inverted pyramid', palette: ['#C2803D', '#4A3B30', '#D4AF37', '#2F4858', '#EDE0C8'],
    medium: ['Ration-gate biometric scan', 'At the gate of the elite city', 'A ration-ID biometric scan at the gate to the elite city.'],
    people: 'Layered draped scarves over techwear, brass jewelry, kohl, long braids or a topknot.',
    prompt: 'Portrait in a dusty 29th-century megacity built over an ancient riverbank of stone steps: layered draped scarves over techwear, brass jewelry, kohl-lined eyes, harsh hazy sun, a colossal inverted pyramid structure hovering above, saffron and umber palette, epic mythic mood, faint biometric scan grid',
    setting: ['place', 'Place', [['ghats', 'River steps'], ['under', 'Under the pyramid', 'the underside of the inverted pyramid'], ['camp', 'Desert camp', 'a desert rebel camp']]],
    overlays: ['mesh-scan'], care: 'No costumes, vehicles or sigils from the film; no sacred figures.', sources: ['https://en.wikipedia.org/wiki/Kalki_2898_AD'],
  },
  // ── THE LONG MILLENNIA (3000 to 10,000) ────────────────────────────────────────────────────────────────────────
  {
    id: 'retro-3000', name: 'Retro tomorrow, year 3000', line: 'Tubes, chrome domes and a cryo-frost welcome', when: { year: 3000 }, certainty: 'stated', mood: 'comic utopia',
    glyph: 'a transit tube loop', palette: ['#3DDC97', '#FF6B6B', '#4D96FF', '#FFD93D', '#E9E9E9'],
    medium: ['Cryo-thaw career chip', 'A welcome to tomorrow', 'A career-chip photo taken on thawing from a cryo pod.'],
    people: 'Bright jumpsuits, quiffed hair.',
    prompt: 'Portrait in a cheerful retro-futurist year 3000: bright mint or coral jumpsuit, chrome domes and transparent transit tubes swooping through a candy-colored skyline, flying cars, clean bright cartoonish-real lighting, a touch of cryo-pod frost at the edges, no characters',
    setting: ['place', 'Place', [['tube', 'Transit tube'], ['skyline', 'Chrome skyline', 'a chrome skyline'], ['cockpit', 'Delivery ship', 'a delivery-ship cockpit']]],
    overlays: ['frost-visor'], care: 'No characters, ship, drinks or drawing style of the series.', sources: ['https://en.wikipedia.org/wiki/Futurama'],
  },
  {
    id: 'sunlight-pilot', name: 'Sunlight-eating pilot', line: 'Your skin, photosynthesizing', when: { year: 3394 }, certainty: 'stated', mood: 'post-human space horror',
    glyph: 'a sun over a rock ship', palette: ['#0B0C10', '#C5C6C7', '#66FCF1', '#F5F5F0', '#45A29E'],
    medium: ['Pilot roster still', 'Monochrome with cyan data', 'A pilot-roster still in monochrome with cyan data.'],
    people: 'Black close-fitting suits, cropped hair, a green-gold photosynthetic sheen.',
    prompt: 'Portrait of a 34th-century generation-ship pilot whose skin clearly shimmers green-gold, a visible photosynthetic sheen across the face and neck like light on a leaf: black close-fitting suit with high collar, cropped hair, the skin is the only warm color in a picture of black, gray and cold cyan, a bank of white bathing lights flooding the face from above, vast carved-rock interior, stark high contrast, photographed, still and solemn',
    setting: ['place', 'Place', [['bath', 'Light bath'], ['hangar', 'Hangar', 'a hangar of giant machine silhouettes'], ['hull', 'Rock hull', 'the asteroid ship\'s exterior']]],
    overlays: ['hud'], care: 'No machines or creatures of the work; the photosynthesis idea is generic.', sources: ['https://wikipedia.com/wiki/Knights_of_Sidonia'],
  },
  {
    id: 'admiral-portrait', name: 'Imperial admiral portrait', line: 'A state portrait over thousands of fleet lights', when: { year: 3596 }, certainty: 'about', mood: 'political space opera',
    glyph: 'a cape over a star', palette: ['#0D0D0D', '#B8860B', '#E8E6E1', '#3B4F7A', '#6F1D1B'],
    medium: ['State light-painting', 'Commissioned for the admiralty', 'An official state portrait painted in light for the admiralty.'],
    people: 'High-collared black and silver dress uniforms with short capes, swept-back hair.',
    prompt: 'Formal state portrait of a 36th-century interstellar admiral: high-collared black dress uniform with silver braid and a short cape, swept-back hair, dramatic oil-painting chiaroscuro, neoclassical palace column behind, a window showing thousands of fleet lights in deep space, gilt frame',
    setting: ['side', 'Side', [['empire', 'Empire'], ['republic', 'Republic', 'instead a rumpled republic officer in a beret and a loose jacket']]],
    overlays: ['gilt-frame'], care: 'No eagles, uniform cuts or flagships of the work.', sources: ['https://gineipaedia.com/wiki/Space_Era'],
  },
  {
    id: 'monastic-dawn', name: 'Monastic second dawn', line: 'An illuminated page, a starship on the pad outside', when: { year: 3781 }, certainty: 'stated', mood: 'post-apocalyptic renaissance',
    glyph: 'a book with a rocket', palette: ['#5C4033', '#E4D5B7', '#B22222', '#1E3A5F', '#C0C0C0'],
    medium: ['Illuminated vellum leaf', 'You, in the initial capital', 'An illuminated vellum leaf with the portrait in the initial capital.'],
    people: 'Rough wool habits, hoods.',
    prompt: 'Portrait as a desert-abbey scholar in a rebuilt atomic age: rough brown wool hood, candlelit scriptorium, vellum pages illuminated with lapis-blue and gold circuit diagrams and wiring schematics drawn like sacred ornament, clearly visible, painted like an illuminated manuscript miniature with gold leaf, while through the arched window a slender silver needle-shaped starship of no known design, smooth and seamless with three swept fins, stands on a plain stone pad in the desert at dusk, quiet reverent mood',
    setting: ['place', 'Place', [['scriptorium', 'Scriptorium'], ['wall', 'Abbey wall', 'a desert abbey wall'], ['pad', 'Launch pad', 'a launch pad at dusk']]],
    overlays: ['gilt-frame'], care: 'Very low risk.', sources: ['https://en.wikipedia.org/wiki/A_Canticle_for_Leibowitz'],
  },
  {
    id: 'far-shore', name: 'Castaway on the far shore', line: 'A canyon lake, a half-buried ruin, 3978', when: { year: 3978 }, certainty: 'stated', mood: 'post-apocalyptic',
    glyph: 'a hand holding a torch, half buried', palette: ['#C9A66B', '#7A5C3E', '#4F6D7A', '#E9E2D0', '#A0522D'],
    medium: ['Last chronometer frame', 'From a crashed ship', 'A crashed ship\'s last chronometer frame.'],
    people: 'Torn flight undersuits, sunburn, wild hair.',
    prompt: 'Portrait as a stranded astronaut two thousand years after leaving Earth: torn silver flight undersuit, sunburned skin, wild hair, harsh desert sun, red canyon walls and a slate lake, a half-buried colossal generic ruin on a distant beach, 1960s widescreen film grain, sun-bleached color',
    setting: ['place', 'Place', [['lake', 'Canyon lake'], ['beach', 'Ruin beach', 'a beach with a buried ruin'], ['village', 'Primitive village', 'a primitive village']]],
    overlays: ['scratches'], care: 'Never the famous statue literally, no ape costumes, no names.', sources: ['https://www.wikipedia.org/wiki/Planet_of_the_Apes_(1968)'],
  },
  // ── DEEP IMPERIAL TIME (10,000 to 1,000,000) ───────────────────────────────────────────────────────────────────
  {
    id: 'overgrown-android', name: 'Android of the overgrown city', line: 'Moss on the skyscrapers, a seam along the jaw', when: { year: 11945 }, certainty: 'stated', mood: 'post-human melancholy',
    glyph: 'a cracked tower with vines', palette: ['#E6E1D3', '#6E8B3D', '#2B2B2B', '#C9C3B3', '#D8C17A'],
    medium: ['Unit registry image', 'Sent to an orbital bunker', 'A unit-registry image sent to an orbital bunker, desaturated.'],
    people: 'Dark gothic dresses with structured shoulders, porcelain android skin.',
    prompt: 'Portrait as an elegant combat android in a city reclaimed by forest twelve thousand years from now: a black high-collared outfit with silver trim and puffed structured shoulders, the person\'s own skin tone with a cool porcelain sheen, moss-covered skyscrapers, bleached washed-out sunlight, melancholic quiet, thin monochrome interface framing',
    setting: ['place', 'Place', [['city', 'Overgrown city'], ['desert', 'Buried towers', 'a desert of buried towers'], ['park', 'Ruined fairground', 'a ruined amusement park']]],
    overlays: ['hud'], care: 'Never the blindfold, white bob and black dress together; no unit names or companions.', sources: ['https://lareviewofbooks.org/article/in-the-year-11945-no-one-really-dies-without-a-reason-on-nier-automata'],
  },
  {
    id: 'capital-world', name: 'Capital world of a galactic empire', line: 'A planet roofed in metal domes', when: { year: 22000 }, certainty: 'about', mood: 'imperial space opera',
    glyph: 'a planet with a grid', palette: ['#D4D7DD', '#F2E9D8', '#8C6A3F', '#263238', '#FFCC66'],
    medium: ['Encyclopedia plate', 'A future reference work', 'A plate in a future encyclopedia.'],
    people: 'Long ivory robes with bronze geometric hems.',
    prompt: 'Portrait as a scholar of a galaxy-spanning empire on a world entirely covered by metal domes: long ivory robe with bronze geometric hems, serene composed look, warm dome light, an endless silver cityscape to the horizon, austere monumental interior, printed like a plate in a future encyclopedia',
    setting: ['place', 'Place', [['domes', 'Endless domes'], ['library', 'Imperial library', 'an imperial library'], ['hall', 'Lecture hall', 'a lecture hall']]],
    overlays: ['gilt-frame'], care: 'No planet, science or device names; the date is only "about".', sources: ['https://asimov.fandom.com/wiki/Galactic_Era'],
  },
  {
    id: 'desert-nobility', name: 'Desert planet nobility', line: 'Hooded robes, a low sun, endless ochre dunes', when: { year: 26000 }, certainty: 'about', mood: 'epic space opera',
    glyph: 'dunes under two moons', palette: ['#D9A066', '#8C4A2F', '#1A1A1A', '#3E6FB0', '#F0E3C8'],
    medium: ['Court filmbook frame', 'Dust in the light', 'A court-archive filmbook frame.'],
    people: 'Hooded desert robes over dark bodysuits, sun-narrowed eyes.',
    prompt: 'Portrait of a noble of a feudal star empire on a vast desert planet tens of thousands of years from now, head and shoulders: a hooded flowing sand-colored robe of fine heavy linen over a high-collared tunic of deep indigo cloth with a thin gold edge, the face open to the light, sun-narrowed eyes, brutal low sun, wind-blown sand, endless ochre dunes, a brutalist stone palace in the distance, muted desaturated sand palette, epic restrained grandeur',
    setting: ['place', 'Place', [['dune', 'Dune crest'], ['cave', 'Rock cave', 'a rock cave shelter'], ['palace', 'Palace hall', 'a brutalist palace hall']]],
    overlays: ['sprocket-border'], care: 'No worms, suits, spice, houses, flying machines or film costumes. NitroGennie already has a desert mod (2026): keep this distinct.', sources: ['https://dune.fandom.com/wiki/10191_AG'],
  },
  {
    id: 'gothic-empire', name: 'Gothic star empire', line: 'The 41st millennium: grim, gilded, candlelit', when: { year: 40000 }, certainty: 'about', mood: 'grimdark', pair: 'groovy-40000',
    glyph: 'a gothic arch with a star', palette: ['#1C1C1C', '#8B0000', '#B5A642', '#E8DCC4', '#4B5320'],
    medium: ['Devotional pict-capture', 'In a reliquary frame', 'A grainy sepia-green devotional image in a reliquary frame.'],
    people: 'Ornate baroque human-scale armor or heavy brocade, devotional ribbons, a brass eyepiece.',
    prompt: 'Portrait forty thousand years from now in a dim colossal hall of dark stone the size of a mountain, ribbed vaults lost in smoke far above, hundreds of tiny candle flames: the person in a heavy high-collared coat of dark oiled leather with plain brass buttons, a thick dark red wool mantle over one shoulder, both eyes bare and clear, the face lit warm from below by candlelight, grim and solemn, grainy sepia-green old photograph look',
    setting: ['place', 'Place', [['nave', 'Cathedral ship'], ['forge', 'Forge world', 'forge-world smokestacks'], ['hive', 'Ruined hive city', 'a ruined hive city']]],
    overlays: ['gilt-frame'], care: 'High risk: never the trademarked soldier name, eagles, skull wings, shoulder-pad shapes, chapter colors or titles. Human scale only.', sources: ['https://wh40k.lexicanum.com/wiki/41st_Millenium'],
  },
  {
    id: 'groovy-40000', name: 'Groovy year 40,000', line: 'The same year, as imagined in 1968', when: { year: 40000 }, certainty: 'about', mood: 'camp utopia', pair: 'gothic-empire',
    glyph: 'a lava-lamp rocket', palette: ['#FF69B4', '#FFB347', '#B39EB5', '#40E0D0', '#F5F5DC'],
    medium: ['Technicolor glamour still', 'Soft-focus halation', 'A technicolor glamour still with soft-focus halation.'],
    people: 'Metallic couture space outfits, big teased hair; tasteful, never sexualized.',
    prompt: 'Glamour portrait in a psychedelic far future imagined in 1968: metallic couture space outfit with clear plastic accents, big teased hair, soft-focus lens halation, fur-lined spaceship cabin in hot pink and tangerine, lava-lamp light, technicolor film grain, playful camp elegance',
    setting: ['place', 'Place', [['cabin', 'Fur-lined cabin'], ['labyrinth', 'Crystal labyrinth', 'a crystal labyrinth'], ['palace', 'Pleasure palace', 'a pastel palace']]],
    filters: ['soft-glow'], care: 'No costume replicas, no actress likeness, nothing sexualized.', sources: ['https://tcm.com/tcmdb/title/17963/wd'],
  },
  {
    id: 'broadcast-station', name: 'Broadcast satellite of the far empire', line: 'A contestant on a game show in orbit', when: { year: 200000 }, certainty: 'stated', mood: 'satirical far future',
    glyph: 'a satellite with a broadcast wave', palette: ['#0A0F2C', '#00B4D8', '#FF0054', '#FFD60A', '#F1F1F1'],
    medium: ['Live broadcast frame', 'Picture in picture', 'A live broadcast frame with an on-air light.'],
    people: 'Sharp glossy future-retail styling.',
    prompt: 'Portrait as a contestant on a broadcast-empire space station two hundred thousand years from now: sharp glossy clothes, studio spotlights, neon floor grid, wall of glowing news screens, Earth\'s lit megacity visible through a huge window, cyan and on-air red, crisp television broadcast look with scan lines',
    setting: ['place', 'Place', [['podium', 'Game-show podium'], ['newsroom', 'Newsroom floor', 'a newsroom floor'], ['window', 'Orbital window', 'an orbital window over a megacity Earth']]],
    overlays: ['crt-bezel'], care: 'No blue box, no machine villains, no hosts, no idents.', sources: ['https://en.Wikipedia.com/wiki/Bad_Wolf'],
  },
  {
    id: 'gentle-garden', name: 'Garden of the gentle', line: 'Eight hundred thousand years from now', when: { year: 802701 }, certainty: 'stated', mood: 'post-human pastoral',
    glyph: 'a brass dial with a flower', palette: ['#F6E7D8', '#A3C4A8', '#E8B4BC', '#8E8D8A', '#2E294E'],
    medium: ['A traveller\'s albumen print', 'As if brought back', 'A sepia albumen print, as if a Victorian traveller brought it back.'],
    people: 'Slight, soft people in pale tunics and flower garlands.',
    prompt: 'Portrait of a gentle descendant of humanity eight hundred thousand years from now: soft smooth skin over the person\'s own features, a light purple tunic, a garland of flowers in loose curls, an overgrown garden of rhododendrons among colossal crumbling halls, the person centered in the foreground, behind them a colossal white stone head half sunk among the hedges on a bronze-paneled pedestal, eroded for ages until it is almost featureless, like a weathered boulder, a warm purple-brown albumen print with yellowed highlights, dreamy and uneasy',
    setting: ['look', 'As', [['living', 'Living'], ['bust', 'Marble bust', 'instead as a weathered marble bust in a ruined hall'], ['wells', 'By the wells', 'at night by the mouths of dark wells']]],
    overlays: ['gilt-frame'], care: 'Public domain book: the safest stop. Avoid the film costume designs.', sources: ['https://en.wikipedia.org/wiki/The_Time_Machine'],
  },
  // ── THE DEEP EARTH (10^6 to 10^10 years) ───────────────────────────────────────────────────────────────────────
  {
    id: 'old-sun-citadel', name: 'Old sun citadel', line: 'A dim spotted sun, cloaks darker than black', when: { exp10: 6 }, certainty: 'about', mood: 'solemn baroque',
    glyph: 'a sun with a dark spot', palette: ['#1A1414', '#5B1E1E', '#C9873A', '#8B7F6E', '#2E3A44'],
    medium: ['Amber-varnished oil', 'In a hall of ancient portraits', 'An oil portrait so old the varnish has turned to amber.'],
    people: 'Heavy black cloaks, towers built from ancient rusted spires.',
    prompt: 'Portrait in a far-future dying-sun citadel, heavy black cloak darker than shadow, towers made from ancient rusted spires behind, dim copper sun with stars visible by day, old master oil technique, cracked amber varnish',
    setting: ['dress', 'Dress', [['cloak', 'Guild cloak'], ['court', 'Courtly', 'in faded courtly finery']]],
    overlays: ['gilt-frame'], care: 'No hero, guild or cloak-color names.', sources: ['https://en.wikipedia.org/wiki/The_Book_of_the_New_Sun'],
  },
  {
    id: 'thousand-selves', name: 'A thousand of you', line: 'Your clones meet every 200,000 years', when: { exp10: 6.78 }, certainty: 'stated', mood: 'grand, nostalgic',
    glyph: 'a flower made of faces', palette: ['#0B1026', '#3A2E6E', '#E8B04B', '#F4E9D8', '#9AD1C9'],
    medium: ['A memory strand', 'Many identical selves in a ring', 'A memory strand where the face appears as many identical selves.'],
    people: 'Elegant flowing travel coats with a flower emblem.',
    prompt: 'Portrait as one of many identical clones meeting after a galactic circuit, elegant flowing travel coat with a flower emblem, other identical copies of the same face fading behind in a ring, star-filled sky crowded with ships, warm gold rim light',
    setting: ['copies', 'Copies', [['seven', 'Seven', 'seven copies'], ['three', 'Three', 'three copies'], ['crowd', 'A crowd', 'a vast crowd of copies']]],
    overlays: ['holo-foil'], care: 'A generic idea.', sources: ['https://en.wikipedia.org/wiki/House_of_Suns'],
  },
  {
    id: 'night-redoubt', name: 'Pyramid in the dark', line: 'The sun is dead, a pyramid of windows glows', when: { exp10: 7 }, certainty: 'about', mood: 'eerie',
    glyph: 'a pyramid of dots', palette: ['#050507', '#2B0F0A', '#E0561B', '#6B7A8F', '#C9D2DA'],
    medium: ['A lit window', 'In a pyramid of millions', 'A portrait seen through one lit window of a vast pyramid.'],
    people: 'The last people, sheltered.',
    prompt: 'Portrait in a world where the sun has died, standing before a colossal metal pyramid glowing with countless windows, black plains lit by distant red fire pits, a faint protective energy dome, eerie low orange light on the face',
    setting: ['place', 'Place', [['window', 'At a window'], ['wall', 'Outside the wall', 'outside the protective wall']]],
    overlays: ['scratches'], care: 'Public domain.', sources: ['https://en.wikipedia.org/wiki/The_Night_Land'],
  },
  {
    id: 'pocket-universe', name: 'Pocket universe', line: 'A small field inside a sealed tiny cosmos', when: { year: 18906416 }, certainty: 'stated', mood: 'serene, lonely',
    glyph: 'a field inside a sphere', palette: ['#F3F1EA', '#A8C686', '#6E8B5B', '#DCE6F2', '#20242B'],
    medium: ['A photo in a sealed world', 'Framed by a glass sphere', 'A photo kept inside a small sealed bottle-world.'],
    people: 'Simple clothes, a simple house.',
    prompt: 'Portrait standing in a tiny sealed universe, a small field of crops and a simple house under a soft artificial sun, edges dissolving into luminous white void, calm minimalist science-fiction light',
    setting: ['view', 'View', [['inside', 'Inside'], ['looking', 'Looking in', 'seen from outside through the curved glass of the sphere']]],
    overlays: ['holo-foil'], care: 'No universe numbers, names or the trilogy\'s phrases.', sources: ['https://three-body-problem.fandom.com/wiki/Timeline'],
  },
  {
    id: 'red-sun-shore', name: 'Red sun shore', line: 'A huge red sun over a black, tideless sea', when: { exp10: 7.48 }, certainty: 'stated', mood: 'sublime dread',
    glyph: 'a half sun over a flat line', palette: ['#8E1B12', '#D2482A', '#1C1A1E', '#4F6B3A', '#EAE6E0'],
    medium: ['A tidepool reflection', 'Or a lone silhouette', 'The face reflected in a black tidepool, or a lone figure lit red.'],
    people: 'Alone.',
    prompt: 'Portrait alone on a cold far-future beach, an enormous dim red sun filling the sky, oily black motionless sea, green lichen on rocks, thin frost, deep crimson side light on the face, desolate sublime atmosphere',
    setting: ['light', 'Light', [['dusk', 'Red dusk'], ['eclipse', 'Eclipse', 'during the final eclipse']]],
    overlays: ['frost-visor'], care: 'Public domain.', sources: ['https://standardebooks.org/ebooks/h-g-wells/the-time-machine/text/chapter-11'],
  },
  {
    id: 'supercontinent-fossil', name: 'Supercontinent fossil', line: 'Your face in red sandstone', when: { exp10: 8.4 }, certainty: 'stated', mood: 'geological calm',
    glyph: 'a spiral fossil', palette: ['#C98B5A', '#8A5A3B', '#E8D3B0', '#5C4632', '#A7B0A0'],
    medium: ['A fossil in rock', 'Mineralized', 'A detailed fossil imprint in layered sandstone.'],
    people: 'Only the face, in stone.',
    prompt: 'A flat slab of layered red sandstone photographed from directly above like a museum specimen, filling the frame, the same person\'s face preserved in it as a shallow fossil impression, every feature recognizable, the eyes, lips and skin all bare stone of the same color as the rock, coarse grainy surface with darker iron-rich infill in the hollows, faint ripple marks and strata lines crossing it, low raking evening light from one side, a dry red desert horizon at the top edge, macro detail',
    setting: ['as', 'As', [['imprint', 'Imprint'], ['slab', 'Polished slab', 'cut and polished as a museum slab']]],
    overlays: ['museum-label'], care: 'Science, no IP.', sources: ['https://en.wikipedia.org/wiki/Future_of_an_expanding_universe'],
  },
  {
    id: 'last-city', name: 'The last city', line: 'A crystal city where the oceans used to be', when: { exp10: 9 }, certainty: 'about', mood: 'perfect, sterile',
    glyph: 'a dome with spires', palette: ['#E7EEF5', '#9FB7C9', '#C7A26B', '#6D5A3F', '#2C3A4A'],
    medium: ['Recalled from memory banks', 'A body rebuilt from light', 'A stored pattern recalled from the city\'s memory, re-materializing.'],
    people: 'Timeless citizens in elegant minimal robes.',
    prompt: 'Portrait as a timeless citizen of a sealed crystal city at the end of Earth\'s history, elegant minimal robes, slender luminous towers, an endless dry desert beyond the dome where oceans once were, cool even light',
    setting: ['place', 'Place', [['dome', 'Inside the dome'], ['desert', 'The desert outside', 'outside in the dry desert']]],
    overlays: ['memory-glitch'], care: 'No city name.', sources: ['https://en.wikipedia.org/wiki/The_City_and_the_Stars'],
  },
  {
    id: 'neptune-choir', name: 'The last humans', line: 'Two billion years on, the last humans on Neptune', when: { exp10: 9.3 }, certainty: 'stated', mood: 'elegiac',
    glyph: 'a planet ringed by three dots', palette: ['#0E2A47', '#2F6FA3', '#8FD3E8', '#F1F4F8', '#3D2C5E'],
    medium: ['Remembered by a shared mind', 'Echoed by evolved figures', 'The face as remembered by a group mind across eons.'],
    people: 'Pale flowing robes, calm serene faces.',
    prompt: 'Portrait as one of the last humans on a blue ice giant two billion years from now, alone on a high crystal terrace, a simple pale flowing robe, cool aquamarine methane light, towering translucent crystalline spires glowing softly from within, the vast banded blue sky of the planet above with a small faint sun, a faint ring of soft light around the head like thin glowing rings of a shared mind',
    setting: ['as', 'As', [['remembered', 'Remembered'], ['evolved', 'A hint of change', 'with a subtle hint of evolution, a faint third eye of light on the crown']]],
    overlays: ['holo-foil'], care: 'Low risk (1930 book).', sources: ['https://en.wikipedia.org/wiki/Last_and_First_Men'],
  },
  {
    id: 'firebird-rebirth', name: 'Firebird rebirth', line: 'Life begins again on a young shore', when: { exp10: 9.5 }, certainty: 'about', mood: 'cyclical hope',
    glyph: 'a flame feather', palette: ['#FF6A2B', '#FFC24B', '#1E3B5A', '#3FA7A0', '#F7EFE2'],
    medium: ['Ink-and-wash scroll', 'The watcher\'s face kept', 'An ink-and-wash scroll painting that keeps the watcher\'s face.'],
    people: 'A lone immortal watcher.',
    prompt: 'Portrait as an immortal lone watcher on a young primordial shore where life begins again, a vast generic bird of living flame rising behind, warm orange and teal, expressive ink-and-wash brushwork',
    setting: ['as', 'As', [['ink', 'Ink'], ['color', 'Full color', 'in full color']]],
    overlays: ['brush-border'], care: 'A famous character design exists: the bird stays generic.', sources: ['https://tezukaosamu.net/en/manga/399.html'],
  },
  {
    id: 'last-continent', name: 'Last continent', line: 'A weak maroon sun over ruins of every age', when: { exp10: 9.6 }, certainty: 'style', mood: 'melancholy wonder',
    glyph: 'a red sun with a crescent', palette: ['#6E1423', '#B5543C', '#3B1F3F', '#D9B26F', '#1A1A24'],
    medium: ['A temple mosaic', 'Garnet tesserae', 'A mosaic of the face in a forgotten temple, dulled garnet tesserae.'],
    people: 'Wandering sorcerers in ornate faded robes.',
    prompt: 'Portrait as a wandering sorcerer of Earth\'s last continent, ornate faded robes, layered ruins of countless ages, a weak swollen maroon sun low in a violet sky, rich decadent fantasy illustration',
    setting: ['as', 'As', [['living', 'Living'], ['mosaic', 'Mosaic', 'instead as a temple mosaic of garnet tesserae']]],
    overlays: ['gilt-frame'], care: 'No names of heroes, sorcerers or lands.', sources: ['https://en.wikipedia.org/wiki/The_Dying_Earth'],
  },
  {
    id: 'farewell-orbit', name: 'Farewell orbit', line: 'A gala on the day the Sun swallows the Earth', when: { exp10: 9.7 }, certainty: 'stated', mood: 'glamorous apocalypse',
    glyph: 'a planet before a big sun', palette: ['#FF8A1F', '#FFD27A', '#10131C', '#5E7FA3', '#C94B2B'],
    medium: ['Farewell gala photo', 'Through a sun filter', 'A gala photo through a window filter that holds back the sun.'],
    people: 'Elegant formal wear.',
    prompt: 'Portrait in elegant formal wear on a far-future orbital observation deck, a vast swelling orange sun and a scorched blue Earth through the panoramic window, warm blazing rim light, glamorous science-fiction gala',
    setting: ['filter', 'Sun filter', [['down', 'Filter down'], ['up', 'Filter up', 'the window filter lifting, blinding light']]],
    overlays: ['hud'], care: 'High risk series: only the date and a generic look; no platform name, characters or blue box.', sources: ['https://en.wikipedia.org/wiki/The_End_of_the_World_(Doctor_Who)'],
  },
  // ── THE LAST STARS (10^10 to 10^15) ────────────────────────────────────────────────────────────────────────────
  {
    id: 'red-star-twilight', name: 'Red-star twilight', line: 'Only ember-red stars left, and a ring on the horizon', when: { exp10: 13 }, certainty: 'stated', mood: 'vast, cooling',
    glyph: 'a ring over dots', palette: ['#3A0A0A', '#8C1C13', '#E05A2B', '#1B1B2F', '#F2C14E'],
    medium: ['Etched ceramic', 'On an orbital habitat', 'A face etched in heat-resistant ceramic on an orbital habitat.'],
    people: 'Whoever is left.',
    prompt: 'Portrait in a far-future sky filled only with dim red dwarf stars, a colossal ring-shaped structure on the horizon, ember red and deep indigo, quiet hard-science-fiction realism',
    setting: ['place', 'Place', [['habitat', 'Habitat'], ['space', 'Open space', 'floating in open space']]],
    overlays: ['hud'], care: 'No aliens or names of the novels.', sources: ['https://en.wikipedia.org/wiki/Ring_(Baxter_novel)'],
  },
  {
    id: 'last-light', name: 'The last light', line: 'One hundred trillion years: the end of the stars', when: { exp10: 14 }, certainty: 'stated', mood: 'hope against the dark',
    glyph: 'a single fading dot', palette: ['#000000', '#1C2430', '#B6C3CE', '#E8A33D', '#5C4A3A'],
    medium: ['Refugee identity card', 'Under a floodlight', 'The last photograph, on a refugee identity card under a floodlight.'],
    people: 'Rugged layered scavenged clothes.',
    prompt: 'Portrait at the end of the universe, rugged layered scavenged clothing and a rough blanket over the shoulders, a flat pure black sky without a single point of light, rusted shelters of salvaged sheet metal behind, far back a tall improvised rocket of patched mismatched metal in a floodlight\'s glare, warm amber floodlight on one side of the face, slate-blue shadow on the other, tired hope',
    setting: ['light', 'Light', [['flood', 'Floodlight'], ['fire', 'Firelight', 'lit by a small fire instead']]],
    overlays: ['id-card'], care: 'High risk series: no names, professor or tribe.', sources: ['https://en.wikipedia.org/wiki/Utopia_(Doctor_Who)'],
  },
  {
    id: 'hundred-divine-years', name: 'The hundred divine years', line: 'A cosmic cycle closes in a lotus of light', when: { exp10: 14.49 }, certainty: 'stated', mood: 'cosmic, devotional',
    glyph: 'a lotus', palette: ['#1B0B3A', '#6A2C91', '#F2B134', '#F7E7C1', '#0E7C7B'],
    medium: ['Gold-leaf relief', 'Generic, never a deity', 'A gold-leaf relief in a temple style, generic.'],
    people: 'You, serene.',
    prompt: 'Portrait of the person as themselves at the close of a cosmic cycle: their own face softly lit in warm gold, a simple pale robe, far behind them a vast lotus of light opening into deep violet space, calm and respectful, a quiet photograph rather than an icon',
    setting: ['as', 'As', [['relief', 'Relief'], ['light', 'Light', 'made of soft light instead of gold']]],
    overlays: ['gilt-frame'], care: 'A living tradition: no deities, review the copy with someone who knows it.', sources: ['https://en.wikipedia.org/wiki/Kalpa_(time)'],
  },
  // ── THE LONG DARK (10^15 to 10^100) ────────────────────────────────────────────────────────────────────────────
  {
    id: 'wandering-world', name: 'Wandering world', line: 'Your face in ancient ice on a sunless planet', when: { exp10: 15 }, certainty: 'stated', mood: 'still, frozen',
    glyph: 'a snowflake orbit', palette: ['#0A0F1A', '#2B3E5C', '#9CC3E0', '#E9F4FB', '#3A3F4B'],
    medium: ['A face in ice', 'Clear and ancient', 'A face preserved in a block of clear ancient ice.'],
    people: 'Only the face.',
    prompt: 'The same person\'s face perfectly preserved inside a block of clear ancient ice on a frozen rogue planet drifting without a sun, every feature recognizable, faint cold blue light from far embers, crystalline detail',
    setting: ['light', 'Light', [['ice', 'Ice'], ['starlit', 'Last starlight', 'lit by the last faint starlight']]],
    overlays: ['frost-visor'], care: 'Science, no IP.', sources: ['https://en.wikipedia.org/wiki/Future_of_an_expanding_universe'],
  },
  {
    id: 'mind-of-stars', name: 'Mind of the stars', line: 'Your face drawn in galaxies linked like neurons', when: { exp10: 18 }, certainty: 'style', mood: 'transcendence',
    glyph: 'a node constellation', palette: ['#04030A', '#2E1A5E', '#7A5CFA', '#C8F1FF', '#FFD9A0'],
    medium: ['A mind upload', 'Points of light', 'The face drawn in points of light across a cosmic mind.'],
    people: 'Minds, not bodies.',
    prompt: 'Portrait drawn only in light on near-black space, like a deep telescope image: the face formed by the density of thousands of tiny galaxies in gold, white and pale blue, faint violet filaments of the cosmic web tracing the brow, nose, lips and jaw and branching out like neurons into the dark, hair dissolving into dark dust, the face clearly recognizable in the light',
    setting: ['as', 'As', [['stars', 'Made of stars'], ['holo', 'Solid hologram', 'as a solid glowing hologram']]],
    overlays: ['holo-foil'], care: 'Low risk.', sources: ['https://en.wikipedia.org/wiki/Star_Maker'],
  },
  {
    id: 'proton-dusk', name: 'Proton dusk', line: 'Even matter fades, but the face stays sharp', when: { exp10: 37 }, certainty: 'stated', mood: 'dissolving',
    glyph: 'a crumbling dot', palette: ['#0B0B0E', '#3B3B46', '#A9A9B8', '#F0EEE9', '#6C5B7B'],
    medium: ['A dead-star diamond', 'Carved', 'The face carved into the diamond of a dead star.'],
    people: 'Only the face.',
    prompt: 'The same person\'s face carved into a vast dark crystalline diamond sphere, a cold dead star, faint grey glow, edges of the image dissolving into fine luminous dust while the face stays sharp and recognizable',
    setting: ['as', 'As', [['carved', 'Carved'], ['dust', 'Dissolving', 'more of the edges dissolving into dust']]],
    care: 'Science, no IP.', sources: ['https://arxiv.org/abs/astro-ph/9701131'],
  },
  {
    id: 'accretion-hearth', name: 'Accretion hearth', line: 'The last warmth: a black hole\'s golden disk', when: { exp10: 40 }, certainty: 'stated', mood: 'awe',
    glyph: 'a ringed black dot', palette: ['#000000', '#FF7A00', '#FFD38A', '#8A2BE2', '#1A0E2E'],
    medium: ['A mirrored hull', 'Orbiting the dark', 'The face reflected in a mirrored hull orbiting a black hole.'],
    people: 'Post-humans, if anyone.',
    prompt: 'Portrait aboard a mirrored station orbiting a black hole, a blazing golden-orange accretion disk bending around the void behind, deep black and amber, cinematic warm rim light on the face',
    setting: ['as', 'As', [['glow', 'Disk glow'], ['silhouette', 'Silhouette', 'mostly in silhouette against the disk']]],
    care: 'Avoid a well-known film still: our own look.', sources: ['https://en.wikipedia.org/wiki/Future_of_an_expanding_universe'],
  },
  {
    id: 'last-glow', name: 'The last glow', line: 'Ten to the hundred years: the final flash', when: { exp10: 100 }, certainty: 'stated', mood: 'final, tender',
    glyph: 'a spark', palette: ['#000000', '#0D0D12', '#3C3C50', '#E6E9FF', '#7F8CFF'],
    medium: ['An archive of light', 'The last photons', 'The portrait encoded in the last photons, a faint afterimage.'],
    people: 'Only light.',
    prompt: 'The same person\'s face appearing as a faint glowing afterimage of light in near-total darkness, the last flash of an evaporating black hole, sparse blue-white photon grain, ghostly but clearly recognizable features',
    setting: ['as', 'As', [['after', 'Afterimage'], ['negative', 'Negative', 'as a faint negative']]],
    care: 'Science, no IP.', sources: ['https://arxiv.org/abs/astro-ph/9701131'],
  },
  // ── PAST THE END (beyond 10^100) ───────────────────────────────────────────────────────────────────────────────
  {
    id: 'dinner-at-the-end', name: 'Dinner at the end', line: 'A table with a view of everything ending', when: { exp10: 1e3 }, certainty: 'style', mood: 'comic, decadent',
    glyph: 'a fork with a spiral', palette: ['#120A1F', '#D4AF37', '#FF4F79', '#3EE6C1', '#F7F3E8'],
    medium: ['Souvenir table photo', 'Taken by the waiter', 'A souvenir table photo at a cosmic restaurant.'],
    people: 'Dressed for dinner.',
    prompt: 'Portrait dressed for a glamorous dinner at a cosmic restaurant, a dazzling spectacle of the universe collapsing in waves of light behind the domed glass, gold and neon pink, playful retro-futurist glamour',
    setting: ['moment', 'Moment', [['table', 'At the table'], ['show', 'Showtime', 'at the very moment of the show, the light at its brightest']]],
    care: 'No restaurant name or jokes of the book.', sources: ['https://en.wikipedia.org/wiki/The_Restaurant_at_the_End_of_the_Universe'],
  },
  {
    id: 'starless-dark', name: 'Starless dark', line: 'After heat death, a memory in the dark', when: { exp10: 1e10 }, certainty: 'stated', mood: 'silence',
    glyph: 'an empty circle', palette: ['#000000', '#050608', '#14161C', '#2A2F3A', '#9AA4B5'],
    medium: ['A memory in a cosmic mind', 'Faint grey on black', 'A memory held by the last mind, faint grey on black.'],
    people: 'Only a memory.',
    prompt: 'The same person\'s face as a faint thought held inside a vast, lonely thinking machine in infinite darkness: soft grey light from pure black, fine threads of light like circuitry fading out at the edges, minimal and quiet, the features gentle but clearly recognizable',
    setting: ['as', 'As', [['memory', 'Memory'], ['silence', 'Silence', 'even fainter, almost gone']]],
    care: 'A concept, not a copy.', sources: ['https://en.wikipedia.org/wiki/The_Last_Question'],
  },
  {
    id: 'first-light-again', name: 'First light again', line: 'And then: the first painting, once more', when: { exp10: 1e56 }, certainty: 'style', mood: 'rebirth',
    glyph: 'a burst', palette: ['#FFF6D6', '#F2C14E', '#9E3B22', '#C8913A', '#2B2522'],
    medium: ['A new cave wall', 'Ochre and charcoal', 'The first painting of a new universe, in ochre and charcoal.'],
    people: 'You, at the beginning again.',
    prompt: 'The same person\'s face emerging in warm ochre and charcoal like a first cave painting, illuminated by a blinding white-gold burst of a new universe being born, sparks of new galaxies scattering outward',
    setting: ['as', 'As', [['burst', 'The burst'], ['wall', 'On the wall', 'on a rock wall as the light settles']]],
    care: 'The loop: the timeline offers to wrap around to the first stop.', sources: ['https://en.wikipedia.org/wiki/Future_of_an_expanding_universe'],
  },
];

/** the future side, nearest first */
export const FUTURE_ERAS: Era[] = [...RAW, ...MORE_FUTURE].map(stop).sort((a, b) => timeToX(a.exp10 !== undefined ? { exp10: a.exp10 } : { year: a.snap }) - timeToX(b.exp10 !== undefined ? { exp10: b.exp10 } : { year: b.snap }));

/** the strongest future hooks (docs/research 05 to 07) */
export const FUTURE_HOOKS = ['street-chrome', 'gentle-garden', 'last-light', 'first-light-again', 'gothic-empire', 'sunlight-pilot', 'thousand-selves', 'red-sun-shore'];

/** the plausible track: real imaging forecasts, no fiction (styles only, docs/research/05 P1 to P3) */
export const PLAUSIBLE = [
  { id: 'glass-capture', year: 2030, name: 'Smart-glasses view', line: 'A first-person frame with a floating card' },
  { id: 'volumetric', year: 2045, name: 'Volumetric keepsake', line: 'You as a hovering cloud of light points' },
  { id: 'neural-memory', year: 2070, name: 'Memory-scan portrait', line: 'Rebuilt from a memory, soft where it fades' },
];
