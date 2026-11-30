// TimeGennie's campaigns: seasonal presets added to existing stops, listed only while their season holds the stage
// (lib/seasons.ts, applamp CLAUDE.md "The stage and off the stage"). The stop keeps its own medium; the preset adds one
// scene sentence to the prompt. A saved setup or a link with one of these presets still works any day.
//
// New Year's Eve 2026, "Every midnight since 1900" (Marcin, 30.11.2026; drops/christmas-2026/BRIEF.md, the NYE part):
// the user at the stroke of midnight in every decade, each in that decade's own camera. Family-friendly: drinks never the
// focus, no countdown numbers or year text in the picture (the year is drawn in code if ever), nobody else in the frame.
import type { Era, Preset } from './types';
import type { Season } from '../seasons';

type Campaign = { season: Season; id: string; name: string; line: string; scene: string };

const NEW_YEAR: Record<string, Campaign> = {
  'jazz-lawn': { season: 'new-year', id: 'midnight', name: 'Midnight', line: 'A jazz-age New Year at the stroke of twelve', scene: 'It is New Year\'s Eve at the stroke of midnight: gold paper streamers and confetti falling around the person, a paper party crown, both hands out of the picture, warm glittering party light, a night sky with a few distant fireworks' },
  'press-flash': { season: 'new-year', id: 'midnight', name: 'Midnight', line: 'Flashbulb at the stroke of twelve', scene: 'It is New Year\'s Eve at midnight: the person caught by the flash wearing a paper party hat, confetti and streamers frozen in the air around them, the room behind falling into black' },
  'booth-strip': { season: 'new-year', id: 'midnight', name: 'Midnight', line: 'A party booth strip at midnight', scene: 'It is New Year\'s Eve: in each frame the person wears a paper party hat and a party blower, confetti in the air, a joyful midnight mood' },
  'instant-square': { season: 'new-year', id: 'midnight', name: 'Midnight', line: 'A 1970s New Year living room', scene: 'It is New Year\'s Eve at midnight in a 1970s living room: tinsel garlands, foil streamers, a paper party hat on the person, warm lamp light and a little flash' },
  'flash-date': { season: 'new-year', id: 'midnight', name: 'Midnight', line: 'A loud 1980s New Year party', scene: 'It is New Year\'s Eve at midnight at a 1980s house party: metallic streamers and confetti in the air, a shiny paper party hat on the person, hard on-camera flash, the room behind empty and festive' },
  'megapixel-digicam': { season: 'new-year', id: 'midnight', name: 'Millennium midnight', line: 'The night the century turned', scene: 'It is the very last midnight of the millennium: the person outdoors on a city street at night wearing glittery party glasses with plain unlettered star shapes, fireworks bursting in the dark sky behind, the street behind them empty, harsh flash' },
  'y2k-digicam': { season: 'new-year', id: 'midnight', name: 'Midnight', line: 'A flash-lit New Year party', scene: 'It is New Year\'s Eve at midnight: the person in a sparkly party top with confetti caught in their hair, colored party lights and a glitter curtain behind, nobody else in the frame' },
  'street-chrome': { season: 'new-year', id: 'midnight', name: 'Neon midnight', line: 'New Year in the neon city', scene: 'It is New Year\'s Eve at midnight: neon fireworks bursting over the rain-wet megacity behind the person, falling holographic confetti glowing cyan and magenta' },
};

// Christmas 2026, "Every Christmas since 1890" (01.12 to 25.12; drops/christmas-2026/BRIEF.md, the TimeGennie part):
// the user by the tree in every decade, each in that decade's own camera. Other stops than the midnights, so the two
// campaigns never look alike. Family-friendly: nobody else in the frame (no Santa, no family), no drink, no text.
const CHRISTMAS: Record<string, Campaign> = {
  'cabinet-card': { season: 'christmas', id: 'christmas', name: 'Parlor Christmas', line: 'A Victorian tree lit with candles', scene: 'It is Christmas in a Victorian parlor: a tall fir tree behind the person hung with glass ornaments, paper chains and small lit candles, holly along the mantel, the person in their best winter clothes' },
  'photo-postcard': { season: 'christmas', id: 'christmas', name: 'Christmas postcard', line: 'A snowy greeting from 1912', scene: 'It is Christmas: snow falling past a frosted window behind the person, sprigs of holly and mistletoe framing the picture, a fur-trimmed winter coat, a festive greeting-card mood' },
  'box-snapshot': { season: 'christmas', id: 'christmas', name: 'Christmas morning', line: 'By a little tinsel tree, 1930s', scene: 'It is Christmas morning in a 1930s living room: the person beside a small fir tree hung with tinsel and glass baubles, wrapped presents with ribbons at their feet, frost on the window' },
  'color-slide': { season: 'christmas', id: 'christmas', name: 'Aluminum tree', line: 'Bubble lights and foil, 1958', scene: 'It is Christmas in 1958: a shiny silver aluminum tree with glowing colored bubble lights behind the person, presents in bright foil paper, a festive knit cardigan' },
  'flashcube-square': { season: 'christmas', id: 'christmas', name: 'Christmas morning', line: 'Wrapping paper everywhere, 1968', scene: 'It is Christmas morning: torn wrapping paper and curled ribbons all around the person, a tree with big colored bulbs behind them, a cozy robe, the flash catching it all' },
  'seventies-print': { season: 'christmas', id: 'christmas', name: 'Seventies Christmas', line: 'Heavy tinsel and wood paneling', scene: 'It is Christmas in a 1970s living room: a tree loaded with heavy silver tinsel and big colored bulbs, a wood-paneled wall, a patterned knit sweater on the person' },
  'disposable': { season: 'christmas', id: 'christmas', name: 'Holiday sweater', line: 'A loud knit at the 1990s party', scene: 'It is a 1990s Christmas party: the person in a loud knitted holiday sweater with snowflake and reindeer patterns, a string of colored fairy lights behind them, the room behind empty' },
  'film-sim': { season: 'christmas', id: 'christmas', name: 'Christmas market', line: 'String lights and falling snow', scene: 'It is Christmas evening at an outdoor Christmas market: warm string lights and wooden stalls softly blurred behind the person, gentle snow falling, a wool scarf and coat, nobody else close' },
};

// Off the stage (applamp CLAUDE.md): one mod each for a moment or a premiere that cannot take the stage. Inside its window
// it stands first with a small "New" mark and no campaign colors; after it, it stays as an ordinary preset (live()).
const OFF_STAGE_MODS: Record<string, Campaign> = {
  'studio-glamour': { season: 'awards-night', id: 'awards-night', name: 'Awards night', line: 'A red carpet under a wall of flashbulbs', scene: 'The background is a red carpet at night with a blurred crowd of press photographers and bursting flashbulbs behind the person, instead of the plain backdrop described above; the person in formal evening wear, glamorous and composed' },
  'desert-nobility': { season: 'desert-premiere', id: 'sand-sea', name: 'Sand sea', line: 'Endless dunes under a huge pale moon', scene: 'The background is a vast sea of golden sand dunes at dusk under a huge pale moon low in the sky, wind lifting fine sand from the crests, instead of the one described above' },
};

/** The stops' campaign presets: the stop's hero preset with the campaign's scene and its season. */
export function withCampaigns(eras: Era[]): Era[] {
  return eras.map((e) => {
    const hero = e.presets.find((p) => p.hero) ?? e.presets[0];
    const extra = [CHRISTMAS[e.id], NEW_YEAR[e.id], OFF_STAGE_MODS[e.id]]
      .filter((c): c is Campaign => !!c)
      .map((c): Preset => ({ ...hero, id: `${e.id}-${c.id}`, name: c.name, line: c.line, hero: undefined, season: c.season, scene: c.scene }));
    return extra.length ? { ...e, presets: [...e.presets, ...extra] } : e;
  });
}
