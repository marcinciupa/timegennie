import { useEffect, useState } from 'react';
import { NOW_AT } from '@/theme/app';
import { colorsDark as d } from '@/theme/colors';

// The screen's tones follow the playhead, as on the web (apps/app/src/lib/timeTone.ts, the same anchors, a proposal
// for Marcin; the token files are untouched): warm in the past, neutral within a short reach of now, cold in the
// future. The accent stays orange but travels from a golden amber through the vermilion safelight to a cool coral.
// The corners travel too: +8 px in the far past, -8 in the far future, never under 2 (nested corners stay concentric).
export type Tone = { bg: string; low: string; panel: string; raised: string; line: string; lineStrong: string; mutedSurface: string; ink: string; muted: string; brand: string; cta: string; shift: number };
const KEYS = ['bg', 'low', 'panel', 'raised', 'line', 'lineStrong', 'mutedSurface', 'ink', 'muted', 'brand', 'cta'] as const;
const WARM = ['#14120F', '#1B1915', '#221F1A', '#2B2721', '#3A352D', '#4A443A', '#6B6457', '#EFE9DC', '#B3AA99', '#E8892E', '#E8892E'];
const NEUTRAL = ['#121212', '#191919', '#202020', '#282828', '#363636', '#464646', '#6A6A6A', '#EDEDED', '#ABABAB', '#FF5F45', '#FF5F45'];
const COLD = ['#0D1117', '#131A22', '#19212B', '#212B36', '#2E3A48', '#3D4B5B', '#5D6C7E', '#E5EDF5', '#A1AFC0', '#F2606F', '#F2606F'];

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) =>
  '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
export const alpha = (h: string, a: number) => {
  const [r, g, b] = hex(h);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};
const ease = (t: number) => t * t * (3 - 2 * t);
const SHIFT = 8;

export function toneAt(x: number): Tone {
  let to = NEUTRAL;
  let t = 0;
  let shift = 0;
  const reach = 0.04;
  if (x < NOW_AT - reach) {
    to = WARM;
    t = ease(Math.min(1, (NOW_AT - reach - x) / 0.2));
    shift = SHIFT * t;
  } else if (x > NOW_AT + reach) {
    to = COLD;
    t = ease(Math.min(1, (x - NOW_AT - reach) / 0.25));
    shift = -SHIFT * t;
  }
  const out = { shift: Math.round(shift) } as Tone;
  KEYS.forEach((k, i) => ((out as Record<string, string | number>)[k] = mix(NEUTRAL[i], to[i], t)));
  return out;
}

/** A radius step moved with the time (never under 2 px). */
export const r = (base: number, tone: Tone) => Math.max(2, base + tone.shift);

/** The other tabs' tone: the darkroom as it is (colorsDark), as the web's pages off the timeline (clearTone). */
export const PAGE: Tone = { bg: d.bg.primary, low: d.bg.surfaceLow, panel: d.bg.surfaceContainer, raised: d.bg.surfaceHigh, line: d.surface.border, lineStrong: d.surface.divider, mutedSurface: d.surface.muted, ink: d.text.primary, muted: d.text.secondary, brand: d.brand.primary, cta: d.cta.primary, shift: 0 };

/** The main button's fill, as the web's --gradient-cta (timeTone.ts): the accent toward white 20 %, then black 15 %. */
export const ctaGradient = (t: Tone) => [mix(t.cta, '#FFFFFF', 0.2), t.cta, mix(t.cta, '#000000', 0.15)] as const;

// The Timeline's live tone, for what stands outside its screen (the tab bar follows it while the Timeline is open).
let live: Tone = PAGE;
const subs = new Set<(t: Tone) => void>();
export function setTimelineTone(t: Tone) {
  if (t.bg === live.bg && t.brand === live.brand) return;
  live = t;
  subs.forEach((s) => s(t));
}
export function useTimelineTone() {
  const [t, setT] = useState(live);
  useEffect(() => {
    subs.add(setT);
    return () => void subs.delete(setT);
  }, []);
  return t;
}
