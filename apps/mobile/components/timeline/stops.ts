import { Confetti, TreeEvergreen } from 'phosphor-react-native';
import type { Stop as ApiStop } from '@/lib/api';
import { NOW_AT } from '@/theme/app';

export type Stop = ApiStop;

/** the ages Now offers as presets after "As shot" (the web's NOW_AGES): a tile sets the age to show */
export const NOW_AGES = [20, 40, 60, 80];

/** Now: the photo as it is, free (the web's NOW stop). The age dial alone makes a picture here. */
export const NOW: Stop = {
  id: 'now',
  name: 'Now',
  line: 'Your photo as it is. Free.',
  label: '2026',
  x: NOW_AT,
  band: 'now',
  palette: [],
  free: true,
  presets: [{ id: 'as-shot', name: 'As shot', line: 'Or set an age to show' }, ...NOW_AGES.map((a) => ({ id: `age-${a}`, name: `At ${a}`, line: 'Just your age' }))],
  effects: [],
  context: { band: 'Now', color: '#CC3B21', medium: "Today's phone", madeLine: '', made: 'Many frames merged into one by the phone itself: shadows lifted, everything sharp, skin a little smoothed.', people: 'You, today.', region: '', mood: '', about: false, examples: [] },
};

// the kinds of imagined works, each in its own quiet color (the web's KIND_GROUPS, Marcin 30.11.2026)
const KINDS: { kinds: string[]; color: string; name: string }[] = [
  { kinds: ['film'], color: '#C9A86A', name: 'Film' },
  { kinds: ['series'], color: '#8DB5A2', name: 'TV series' },
  { kinds: ['anime', 'manga'], color: '#D196AE', name: 'Anime' },
  { kinds: ['game'], color: '#86A9CC', name: 'Game' },
  { kinds: ['book'], color: '#A99BD6', name: 'Book' },
  { kinds: ['comic'], color: '#B3C27E', name: 'Comic' },
  { kinds: ['fair', 'magazine', 'ad'], color: '#BFA992', name: 'Print' },
  { kinds: ['belief'], color: '#DCCFA6', name: 'Myth and belief' },
];
const KIND_NAME: Record<string, string> = { manga: 'Manga', fair: "World's fair", magazine: 'Magazine', ad: 'Picture card' };
export const kindColor = (kind?: string) => KINDS.find((g) => kind && g.kinds.includes(kind))?.color ?? '#A99BD6';
/** "Film, 1982" for a stop from fiction, else null. */
export function sourceOf(st: Stop): { label: string; color: string } | null {
  const k = st.context.inspired?.kind;
  if (!st.fiction || !k) return null;
  const name = KIND_NAME[k] ?? KINDS.find((g) => g.kinds.includes(k))?.name ?? 'Book';
  const year = st.context.inspired?.made ?? st.madeIn;
  return { label: year ? `${name}, ${year}` : name, color: kindColor(k) };
}

// ── what the web's TimeMachine draws next to a stop ──

/** A campaign's own icon (the web's CAMPAIGN_ICON): only a stage campaign has one; an off-stage mod gets "New". */
export const CAMPAIGN_ICON: Record<string, typeof Confetti> = { 'new-year': Confetti, christmas: TreeEvergreen };

/** The glyph of each kind of imagined work (the web's SOURCE, the app's line weight: 1.75 on a 24 grid). */
export const SOURCE_GLYPH: Record<string, string> = {
  film: 'M4 4h16v16H4zM8 4v16M16 4v16M4 8h4M4 12h4M4 16h4M16 8h4M16 12h4M16 16h4',
  series: 'M3 7h18v12H3zM8 3l4 4 4-4',
  anime: 'M3 6h18v13H3zM12 9l1.2 2.3 2.3 1.2-2.3 1.2L12 16l-1.2-2.3-2.3-1.2 2.3-1.2z',
  book: 'M3 5.5c3-1 6-1 9 1 3-2 6-2 9-1V19c-3-1-6-1-9 1-3-2-6-2-9-1V5.5ZM12 6.5V20',
  game: 'M7 8h10a4.5 4.5 0 0 1 4 6.6l-.8 1.6a2 2 0 0 1-3.2.5L15 15H9l-2 1.7a2 2 0 0 1-3.2-.5l-.8-1.6A4.5 4.5 0 0 1 7 8ZM8 10.5v3M6.5 12h3M15.5 11h.01M17.5 13h.01',
  manga: 'M4 4h16v11H11l-4 4v-4H4zM8 8h8M8 11h5',
  comic: 'M4 4h16v11H11l-4 4v-4H4zM8 8h8M8 11h5',
  fair: 'M12 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM12 4v12M6 10h12M7.8 5.8l8.4 8.4M16.2 5.8l-8.4 8.4M9 21l3-5 3 5M7 21h10',
  magazine: 'M5 3h14v18H5zM8 7h8M8 11h8M8 15h5',
  ad: 'M3 6h18v12H3zM6.5 10h5M6.5 13h3.5M14.5 9h3v3.5h-3z',
  belief: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
};

/** "10^14 years" with a raised exponent, as the web's Year draws it (superscript digits: a nested Text cannot rise). */
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '^': '' };
export const formatLabel = (label: string) => label.replace(/\^([\d^-]+)/g, (_, e: string) => [...e].map((ch) => SUP[ch] ?? ch).join(''));

/** The rough, free look of each band while the timeline moves (the web's BAND_LOOK, as RN filters; Android draws them
 *  all, iOS only brightness, so there the palette tint stays). */
export type Look = { filter: object[]; grain: number };
export const BAND_LOOK: Record<string, Look> = {
  prehistory: { filter: [{ sepia: 0.85 }, { saturate: 1.5 }, { hueRotate: '-15deg' }, { contrast: 1.1 }], grain: 0.5 },
  ancient: { filter: [{ sepia: 0.55 }, { saturate: 1.35 }, { contrast: 1.05 }], grain: 0.4 },
  classical: { filter: [{ sepia: 0.6 }, { saturate: 1.25 }, { hueRotate: '-10deg' }], grain: 0.4 },
  medieval: { filter: [{ sepia: 0.5 }, { saturate: 1.5 }, { contrast: 1.1 }], grain: 0.35 },
  renaissance: { filter: [{ sepia: 0.35 }, { contrast: 1.15 }, { brightness: 0.95 }], grain: 0.3 },
  baroque: { filter: [{ sepia: 0.4 }, { contrast: 1.35 }, { brightness: 0.85 }], grain: 0.3 },
  dawn: { filter: [{ grayscale: 1 }, { sepia: 0.25 }, { contrast: 1.05 }], grain: 0.35 },
  'early-photo': { filter: [{ grayscale: 1 }, { sepia: 0.6 }, { contrast: 1.1 }], grain: 0.45 },
  film: { filter: [{ sepia: 0.25 }, { saturate: 1.2 }, { contrast: 1.05 }], grain: 0.3 },
  digital: { filter: [{ saturate: 1.15 }, { contrast: 1.05 }], grain: 0.12 },
  tomorrow: { filter: [{ saturate: 1.35 }, { contrast: 1.12 }, { hueRotate: '-12deg' }], grain: 0.08 },
  colonial: { filter: [{ saturate: 0.8 }, { contrast: 1.15 }, { brightness: 0.92 }], grain: 0.15 },
  'star-faring': { filter: [{ saturate: 1.2 }, { hueRotate: '18deg' }, { contrast: 1.05 }], grain: 0.05 },
  millennia: { filter: [{ saturate: 1.1 }, { hueRotate: '35deg' }, { brightness: 0.95 }], grain: 0.1 },
  'deep-empire': { filter: [{ sepia: 0.35 }, { saturate: 1.2 }, { contrast: 1.15 }], grain: 0.2 },
  'deep-earth': { filter: [{ sepia: 0.5 }, { hueRotate: '-25deg' }, { saturate: 1.6 }, { brightness: 0.85 }], grain: 0.2 },
  'last-stars': { filter: [{ sepia: 0.6 }, { hueRotate: '-30deg' }, { saturate: 1.8 }, { brightness: 0.7 }], grain: 0.25 },
  dark: { filter: [{ grayscale: 0.7 }, { brightness: 0.55 }, { contrast: 1.3 }], grain: 0.35 },
  beyond: { filter: [{ brightness: 1.25 }, { sepia: 0.3 }, { contrast: 0.9 }], grain: 0.1 },
};

/** The source chip's glyph and color for a stop from fiction. */
export const glyphOf = (st: Stop) => (st.fiction && st.context.inspired?.kind ? SOURCE_GLYPH[st.context.inspired.kind] ?? SOURCE_GLYPH.book : null);
