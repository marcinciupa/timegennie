// TimeGennie design system: blur and shadows (mobile). FIRST PROPOSAL.
// Paper does not glow: shadows are soft and low, cast down (a print lying on the table). Only the playhead glows.
import { colors } from './colors';

export const blurIntensity = { aurora: 40, glass: 10, glassHeavy: 24 } as const;

const glow = (color: string, opacity: number, r: number, elevation: number) => ({
  shadowColor: color,
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: opacity,
  shadowRadius: r,
  elevation,
});
const paper = (opacity: number, y: number, r: number, elevation: number) => ({
  shadowColor: colors.bg.black,
  shadowOffset: { width: 0, height: y },
  shadowOpacity: opacity,
  shadowRadius: r,
  elevation,
});

export const shadows = {
  glowPrimary: glow(colors.brand.glow100, 0.45, 12, 8),
  glowPrimary50: glow(colors.brand.primary, 0.3, 8, 5),
  glowGold50: glow(colors.accent.gold, 0.3, 8, 5),
  glowDanger: glow(colors.text.destructive, 0.4, 8, 5),
  dark: paper(0.12, 2, 6, 3),
  // this app's own: a print on the table, and the photo in its mount
  print: paper(0.14, 6, 16, 6),
  mount: paper(0.2, 12, 28, 10),
} as const;

export type Shadows = typeof shadows;
