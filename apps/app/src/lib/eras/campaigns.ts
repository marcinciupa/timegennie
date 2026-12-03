// TimeGennie's campaigns as effects (Marcin, 01.12.2026: a campaign effect can be added to any prompt). A campaign is
// no longer a preset of its own on a few stops: it is one scene sentence put on top of any preset of any stop, while
// its window lets it (lib/seasons.ts live(): the stage campaign while it holds the stage; an off-stage mod first with a
// small "New" inside its window, then as an ordinary effect from then on). One generic scene per campaign (Marcin,
// 01.12.2026: one scene, not a scene per stop), worded so the stop's own time, place and medium decide how it looks.
// It goes just before the closing "no text" line (prompt.ts presetPrompt). A link with an effect still works any day
// (?fx=<id>); the Develop route takes an effect only on a stop and a day that offer it.
//
// Family-friendly and brand-free, as every prompt: nobody else in the frame (the prompt says so already), no drink,
// no countdown numbers or year text, no holiday figures. A thing is never named to forbid it (applamp rule).
import type { Era } from './types';
import { live, type Season } from '../seasons';

export type Effect = {
  /** the campaign's season (lib/seasons.ts); also the effect's id in links and on Develop */
  season: Season;
  name: string;
  /** one short line for the tile */
  line: string;
  /** the sentence added to the prompt */
  scene: string;
};

export const EFFECTS: Effect[] = [
  {
    season: 'christmas',
    name: 'Christmas',
    line: 'The tree, the lights and the snow of that time',
    scene:
      'It is Christmas, shown the way this time, place and medium would show it: an evergreen tree or evergreen branches behind the person hung with the ornaments and lights of the time, the warm glow of candles or lamps, a little snow falling past a window, the person in festive winter clothes of the period',
  },
  {
    season: 'new-year',
    name: "New Year's Eve",
    line: 'The stroke of midnight, in that time',
    scene:
      "It is New Year's Eve at the stroke of midnight, shown the way this time, place and medium would show it: confetti and paper streamers in the air around the person, a festive party hat of the period, fireworks far off in the night sky behind, warm glittering party light",
  },
  {
    season: 'awards-night',
    name: 'Awards night',
    line: 'A red carpet under a wall of flashbulbs',
    scene:
      'The background is a red carpet at night with a blurred crowd of press photographers and bursting flashbulbs behind the person, instead of the backdrop described above, shown the way this medium would show it; the person in formal evening wear, glamorous and composed',
  },
  {
    season: 'desert-premiere',
    name: 'Sand sea',
    line: 'Endless dunes under a huge pale moon',
    scene:
      'The background is a vast sea of golden sand dunes at dusk under a huge pale moon low in the sky, wind lifting fine sand from the crests, instead of the one described above, shown the way this medium would show it',
  },
];

/** Stops that take no effect (TimeGennie CLAUDE.md, RESEARCH §7): devotional media, funerary portraits and the rock
 *  art of a living tradition keep their own motifs only. The reason is for people; check.ts keeps the ids honest. */
export const NO_EFFECTS: Record<string, string> = {
  'egyptian-wall': 'a tomb painting (funerary)',
  'mummy-portrait': 'a funerary portrait',
  'gold-mosaic': 'devotional mosaic',
  'gold-ground-panel': 'a devotional panel',
  'stained-glass': 'devotional glass',
  manuscript: 'a devotional manuscript',
  'rock-shelter': 'rock art of a living tradition',
};

export type LiveEffect = { id: Season; name: string; line: string; season?: Season };

export const effectOf = (id?: string | null): Effect | undefined => EFFECTS.find((e) => e.season === id);

/** The effects a stop offers on this day, in live() order: the stage campaign first (it keeps its `season`: the
 *  campaign's colors and icon), then an off-stage mod inside its window (`season` kept: a "New" mark), then the ones
 *  past their window (no `season`; `id` keeps what they are). None on a stop of NO_EFFECTS. */
export function effectsFor(era: Pick<Era, 'id'>, day?: Date): LiveEffect[] {
  if (NO_EFFECTS[era.id]) return [];
  return live(EFFECTS.map((e) => ({ id: e.season, name: e.name, line: e.line, season: e.season as Season | undefined })), day).map(({ id, name, line, season }) => ({ id, name, line, ...(season ? { season } : {}) }));
}

/** Whether an effect can go on this stop today (the Develop route asks before it spends anything). */
export const effectAllowed = (era: Pick<Era, 'id'>, id: string, day?: Date) => effectsFor(era, day).some((e) => e.id === id);
