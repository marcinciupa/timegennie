// TimeGennie design system: colors. FIRST PROPOSAL for Marcin (he owns every value here; agents never retune them).
// The shape (the groups and names below, which export-css.ts turns into the CSS variables the components read) is the
// skeleton's; the values are this app's own.
//
// The idea: "an archive by day, a darkroom by night".
// - `colors` (default, light): archive paper, archive ink, one red playhead (the needle on the timeline, the main
//   button) and cyanotype blue as the second color. Light by default because the eras bring all the color: the UI
//   stays a quiet museum wall around the photo. Every sibling is dark by default; this one is not.
// - `colorsDark` (the header's theme switch, <html data-theme="dark">): a darkroom under a safelight. Same roles, the
//   red turns into a warmer safelight red.
export const colors = {
  bg: {
    // archive paper: the page
    primary: '#F3EFE6',
    // surfaces, each a step lighter than the page (paper cards on the wall): rows, cards, sheets and dialogs
    surfaceLow: '#F7F4EC',
    surfaceContainer: '#FBF9F4',
    surfaceHigh: '#FFFFFF',
    overlay95: 'rgba(243, 239, 230, 0.95)',
    overlay80: 'rgba(243, 239, 230, 0.8)',
    overlay75: 'rgba(243, 239, 230, 0.75)',
    overlay50: 'rgba(243, 239, 230, 0.5)',
    overlay65: 'rgba(20, 18, 15, 0.65)',
    overlay55: 'rgba(20, 18, 15, 0.55)',
    black: '#14120F',
  },
  surface: {
    border: '#DCD5C6',
    divider: '#C6BDAA',
    muted: '#9C9384',
    light: '#FFFDF8',
    whiteOverlay10: 'rgba(255, 255, 255, 0.1)',
  },
  text: {
    // archive ink
    primary: '#1B1A17',
    secondary: '#5F594E',
    disabled: 'rgba(95, 89, 78, 0.5)',
    // ink on the accent and on the main button (white on playhead red: 4.8:1)
    onAccent: '#FFFFFF',
    destructive: '#B42318',
    success: '#2F7D4F',
  },
  brand: {
    // playhead red: the needle on the timeline, "now" and the main button
    primary: '#CC3B21',
    secondary: '#1B1A17',
    // cyanotype blue: links, the age slider, the second accent
    tertiary: '#2F5D8C',
    glow10: 'rgba(204, 59, 33, 0.1)',
    glow22: 'rgba(204, 59, 33, 0.22)',
    glow32: 'rgba(204, 59, 33, 0.32)',
    glow50: 'rgba(204, 59, 33, 0.5)',
    glow100: 'rgba(204, 59, 33, 1)',
  },
  // the selected tab or option: an inked label
  select: {
    bg: '#1B1A17',
    ink: '#F3EFE6',
  },
  // the main call to action ("Travel", Create)
  cta: {
    primary: '#CC3B21',
    light: '#E35A3D',
    deep: '#A82E17',
    glow50: 'rgba(204, 59, 33, 0.5)',
  },
  accent: {
    // the currency's color (balance, prices, packs): old brass
    gold: '#B8862A',
    goldGlow50: 'rgba(184, 134, 42, 0.5)',
    purple: '#6E5BA6',
  },
  // the page background behind everything (web body::before): paper with faint ruler ticks (export-css.ts `pattern`)
  page: {
    top: '#F6F2EA',
    middle: '#F3EFE6',
    bottom: '#EEE9DD',
    patternColor: '#E2DBCB',
    glowA: 'rgba(255, 255, 255, 0.5)',
    glowB: 'rgba(204, 59, 33, 0.04)',
  },
} as const;

export type Colors = typeof colors;
type Palette = { [G in keyof Colors]: { [K in keyof Colors[G]]: string } };

// The darkroom: warm near-black, paper-white ink, safelight red.
export const colorsDark: Palette = {
  bg: {
    primary: '#14120F',
    surfaceLow: '#1B1915',
    surfaceContainer: '#221F1A',
    surfaceHigh: '#2B2721',
    overlay95: 'rgba(20, 18, 15, 0.95)',
    overlay80: 'rgba(20, 18, 15, 0.8)',
    overlay75: 'rgba(20, 18, 15, 0.75)',
    overlay50: 'rgba(20, 18, 15, 0.5)',
    overlay65: 'rgba(0, 0, 0, 0.65)',
    overlay55: 'rgba(0, 0, 0, 0.55)',
    black: '#000000',
  },
  surface: {
    border: '#3A352D',
    divider: '#4A443A',
    muted: '#6B6457',
    light: '#EDE7DA',
    whiteOverlay10: 'rgba(255, 255, 255, 0.1)',
  },
  text: {
    primary: '#EFE9DC',
    secondary: '#B3AA99',
    disabled: 'rgba(179, 170, 153, 0.5)',
    // dark ink on safelight red: 6.3:1
    onAccent: '#14120F',
    destructive: '#F2795F',
    success: '#6FCF97',
  },
  brand: {
    primary: '#FF5F45',
    secondary: '#EFE9DC',
    tertiary: '#7FA7CF',
    glow10: 'rgba(255, 95, 69, 0.1)',
    glow22: 'rgba(255, 95, 69, 0.22)',
    glow32: 'rgba(255, 95, 69, 0.32)',
    glow50: 'rgba(255, 95, 69, 0.5)',
    glow100: 'rgba(255, 95, 69, 1)',
  },
  select: { bg: '#EFE9DC', ink: '#14120F' },
  cta: { primary: '#FF5F45', light: '#FF8268', deep: '#E0472B', glow50: 'rgba(255, 95, 69, 0.5)' },
  accent: { gold: '#D9A845', goldGlow50: 'rgba(217, 168, 69, 0.5)', purple: '#A898DA' },
  page: {
    top: '#17150F',
    middle: '#14120F',
    bottom: '#100E0C',
    // no ruler ticks on the dark page (Marcin, 30.11.2026: they read like part of the timeline)
    patternColor: '',
    glowA: 'rgba(255, 255, 255, 0.03)',
    glowB: 'rgba(255, 95, 69, 0.07)',
  },
};
