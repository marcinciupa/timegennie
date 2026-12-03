// TimeGennie design system: gradients, built from the palette's brand and cta colors (export-css.ts swaps them for
// the second palette). The shape is the skeleton's; the app uses them sparingly (paper is flat): the main button and
// the playhead's trail.
import { colors } from './colors';

type Gradient = { colors: readonly string[]; locations?: readonly number[]; start: { x: number; y: number }; end: { x: number; y: number } };

const stops = [colors.brand.secondary, colors.brand.tertiary, colors.brand.primary] as const;
const reversed = [colors.brand.primary, colors.brand.tertiary, colors.brand.secondary] as const;

export const gradients = {
  sky180: { colors: stops, start: { x: 0.5, y: 0 }, end: { x: 0.5, y: 1 } },
  /** the main button on mobile; the web reads --gradient-cta */
  sky135: { colors: [colors.cta.light, colors.cta.primary, colors.cta.deep] as const, start: { x: 0, y: 0 }, end: { x: 1, y: 1 } },
  gold135: { colors: [colors.cta.light, colors.cta.primary, colors.cta.deep] as const, start: { x: 0, y: 0 }, end: { x: 1, y: 1 } },
  sky270: { colors: stops, start: { x: 1, y: 0.5 }, end: { x: 0, y: 0.5 } },
  sky90: { colors: reversed, start: { x: 0, y: 0.5 }, end: { x: 1, y: 0.5 } },
  sky254: { colors: stops, start: { x: 0.97, y: 0.14 }, end: { x: 0.03, y: 0.86 } },
  sky180Tight: { colors: stops, locations: [0.28, 0.64, 1.0], start: { x: 0.5, y: 0 }, end: { x: 0.5, y: 1 } },
  menuFade: { colors: ['rgba(0, 0, 0, 0)', colors.bg.primary] as const, start: { x: 0.5, y: 0 }, end: { x: 0.5, y: 1 } },
} as const satisfies Record<string, Gradient>;

export const radialGradients = { skyTopRight: { colors: stops, center: { x: 1, y: 0 } } } as const;

export type Gradients = typeof gradients;
