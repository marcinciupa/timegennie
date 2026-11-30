// GENERATED from design-system/tokens/eras.ts by design-system/scripts/sync.ts. Do not edit by hand.
// TimeGennie design system: the era bands on the timeline. FIRST PROPOSAL for Marcin.
// Past bands: colors from each period's own materials (docs/RESEARCH.md): red ochre, Egyptian blue, terracotta, gold
// leaf, ultramarine, a Baroque red-brown ground, graphite, sepia, color film orange, the cyan of an early LCD.
// Future bands: colors from the moods of the visions placed in them (docs/research/05 to 07): street neon, ship steel,
// electric blue, a violet of the long millennia, imperial brass, a red sun, ember, the dark, the first light again.
// They color only the band strip under the ruler and the era chip, never the UI chrome.
//
// The scale is era-anchored: each band gets a share of the track (`width`, in % of the whole timeline) and time runs
// inside a band by its `scale`:
//   linear  years, evenly (all the past, the near future)
//   log     the exponent of years from now (10^4 ... 10^100): every power of ten takes the same room
//   loglog  the exponent of the exponent (10^10^50, 10^10^10^56): past the end of everything
// The past fills 0 to 56%, "now" sits at 57% (components.timeline.nowAt), the future fills 58% to 100%.

export type BandScale = 'linear' | 'log' | 'loglog';
export type EraBand = {
  id: string;
  name: string;
  /** linear: years CE; log: log10(years from now); loglog: log10(log10(years from now)) */
  from: number;
  to: number;
  scale: BandScale;
  width: number;
  color: string;
  ink: string;
  side: 'past' | 'future';
};

export const NOW_YEAR = 2026;
/** where "now" sits on the whole track (0 to 1) */
export const NOW_AT = 0.57;

export const eraBands: EraBand[] = [
  // the past (widths sum to 56)
  { id: 'prehistory', name: 'Prehistory', from: -51200, to: -3200, scale: 'linear', width: 5.5, color: '#9E3B22', ink: '#FFFFFF', side: 'past' },
  { id: 'ancient', name: 'Ancient Egypt and the Near East', from: -3200, to: -700, scale: 'linear', width: 4, color: '#1F5C99', ink: '#FFFFFF', side: 'past' },
  { id: 'classical', name: 'Classical antiquity', from: -700, to: 400, scale: 'linear', width: 4.5, color: '#C46A3A', ink: '#1B1A17', side: 'past' },
  { id: 'medieval', name: 'Middle Ages', from: 400, to: 1400, scale: 'linear', width: 5.5, color: '#C8A04A', ink: '#1B1A17', side: 'past' },
  { id: 'renaissance', name: 'Renaissance', from: 1400, to: 1600, scale: 'linear', width: 4.5, color: '#24418F', ink: '#FFFFFF', side: 'past' },
  { id: 'baroque', name: 'Baroque and Enlightenment', from: 1600, to: 1785, scale: 'linear', width: 4.5, color: '#4A2A1C', ink: '#FFFFFF', side: 'past' },
  { id: 'dawn', name: 'Before the camera', from: 1785, to: 1839, scale: 'linear', width: 3, color: '#5B5B58', ink: '#FFFFFF', side: 'past' },
  { id: 'early-photo', name: 'Early photography', from: 1839, to: 1900, scale: 'linear', width: 6, color: '#8A6A45', ink: '#FFFFFF', side: 'past' },
  { id: 'film', name: 'Film', from: 1900, to: 1995, scale: 'linear', width: 11.5, color: '#D9822B', ink: '#1B1A17', side: 'past' },
  { id: 'digital', name: 'Digital', from: 1995, to: 2026, scale: 'linear', width: 7, color: '#2B8FB3', ink: '#FFFFFF', side: 'past' },
  // the future (widths sum to 42; the 1% between is "now")
  { id: 'tomorrow', name: 'Almost tomorrow', from: 2026, to: 2120, scale: 'linear', width: 8, color: '#00B3A4', ink: '#1B1A17', side: 'future' },
  { id: 'colonial', name: 'The colonial century', from: 2120, to: 2300, scale: 'linear', width: 3.5, color: '#6E7F8F', ink: '#FFFFFF', side: 'future' },
  { id: 'star-faring', name: 'Star-faring centuries', from: 2300, to: 3000, scale: 'linear', width: 6, color: '#3D5AFE', ink: '#FFFFFF', side: 'future' },
  { id: 'millennia', name: 'The long millennia', from: Math.log10(3000 - NOW_YEAR), to: 4, scale: 'log', width: 4, color: '#8E44AD', ink: '#FFFFFF', side: 'future' },
  { id: 'deep-empire', name: 'Deep imperial time', from: 4, to: 6, scale: 'log', width: 4.5, color: '#B5A642', ink: '#1B1A17', side: 'future' },
  { id: 'deep-earth', name: 'The deep Earth', from: 6, to: 10, scale: 'log', width: 6, color: '#8E1B12', ink: '#FFFFFF', side: 'future' },
  { id: 'last-stars', name: 'The last stars', from: 10, to: 15, scale: 'log', width: 3.5, color: '#E05A2B', ink: '#1B1A17', side: 'future' },
  { id: 'dark', name: 'The long dark', from: 15, to: 100.5, scale: 'log', width: 3.5, color: '#2A2F3A', ink: '#FFFFFF', side: 'future' },
  { id: 'beyond', name: 'Past the end', from: 2.002, to: 60, scale: 'loglog', width: 3, color: '#F2E9D8', ink: '#1B1A17', side: 'future' },
];

export type EraBandId = string;

/**
 * Where a moment sits on the track (0 to 1). `year` is CE; for moments too far for a year give `exp10`, the power of
 * ten of the years from now (10^14 years: exp10 14; 10^10^50 years: exp10 1e50).
 */
export function timeToX(t: { year?: number; exp10?: number }): number {
  const exp = t.exp10 ?? (t.year !== undefined && t.year > NOW_YEAR ? Math.log10(t.year - NOW_YEAR) : undefined);
  let x = 0;
  for (const b of eraBands) {
    if (b.side === 'future' && x < NOW_AT * 100) x = NOW_AT * 100 + 1;
    let v: number | undefined;
    if (b.scale === 'linear' && t.year !== undefined && t.exp10 === undefined) v = t.year;
    else if (b.scale === 'log' && exp !== undefined) v = exp;
    else if (b.scale === 'loglog' && exp !== undefined) v = Math.log10(Math.max(exp, 1));
    if (v !== undefined && v <= b.to && (v >= b.from || b === eraBands[0])) {
      return (x + ((Math.max(v, b.from) - b.from) / (b.to - b.from)) * b.width) / 100;
    }
    x += b.width;
  }
  return 1;
}

/** a year CE on the track (kept for the code written before the future came) */
export const yearToX = (year: number) => timeToX({ year });

/** The inverse: the year at a track position, or null where no year can be said (past 10^15 years). */
export function xToYear(pos: number): number | null {
  let x = 0;
  const p = pos * 100;
  for (const b of eraBands) {
    if (b.side === 'future' && x < NOW_AT * 100) {
      if (p <= NOW_AT * 100 + 1) return NOW_YEAR;
      x = NOW_AT * 100 + 1;
    }
    if (p <= x + b.width) {
      const v = b.from + ((p - x) / b.width) * (b.to - b.from);
      if (b.scale === 'linear') return Math.round(v) || 0;
      if (b.scale === 'log') return v < 15 ? Math.round(NOW_YEAR + 10 ** v) : null;
      return null;
    }
    x += b.width;
  }
  return null;
}

/** How a moment reads on the counter: "36,000 BCE", "2077", "802,701", "10^14 years", "10^10^50 years". */
export function formatTime(t: { year?: number; exp10?: number }): string {
  if (t.exp10 !== undefined) {
    if (t.exp10 >= 1000) return `10^10^${Math.round(Math.log10(t.exp10))} years`;
    return `10^${Number.isInteger(t.exp10) ? t.exp10 : t.exp10.toFixed(1)} years`;
  }
  const y = t.year ?? NOW_YEAR;
  if (y < 0) return `${Math.abs(y).toLocaleString('en-US')} BCE`;
  if (y >= 1e7) return `10^${Math.log10(y - NOW_YEAR).toFixed(1)} years`;
  return y >= 10000 ? y.toLocaleString('en-US') : String(y);
}
