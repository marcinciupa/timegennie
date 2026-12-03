// TimeGennie design system: type. FIRST PROPOSAL for Marcin.
// Three voices, like a museum label:
// - titles: Instrument Serif (Google Fonts, 400 + italic), the caption on a museum wall;
// - text: Hanken Grotesk (Google Fonts), a plain, warm grotesque;
// - years and numbers: JetBrains Mono (Google Fonts), the readout of the machine (the timeline, the age, prices).
// The web loads them as --font-title, --font-text and --font-mono; mobile reads the names below
// (@expo-google-fonts/instrument-serif, hanken-grotesk, jetbrains-mono).
export const fontFamily = {
  regular: 'HankenGrotesk_400Regular',
  medium: 'HankenGrotesk_500Medium',
  semibold: 'HankenGrotesk_600SemiBold',
  bold: 'HankenGrotesk_700Bold',
  title: 'InstrumentSerif_400Regular',
  titleItalic: 'InstrumentSerif_400Regular_Italic',
  mono: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',
} as const;

const lh = (size: number, ratio: number) => Math.round(size * ratio);

export const typography = {
  displayLg: { fontFamily: fontFamily.title, fontSize: 64, lineHeight: lh(64, 1.0) },
  display: { fontFamily: fontFamily.title, fontSize: 48, lineHeight: lh(48, 1.05) },
  heroTitle: { fontFamily: fontFamily.title, fontSize: 36, lineHeight: lh(36, 1.1) },
  h1: { fontFamily: fontFamily.title, fontSize: 28, lineHeight: lh(28, 1.15) },
  h1Medium: { fontFamily: fontFamily.medium, fontSize: 22, lineHeight: lh(22, 1.25) },
  h2: { fontFamily: fontFamily.semibold, fontSize: 18, lineHeight: lh(18, 1.35) },
  buttonLg: { fontFamily: fontFamily.semibold, fontSize: 16, lineHeight: lh(16, 1.25) },
  bodyLg: { fontFamily: fontFamily.regular, fontSize: 16, lineHeight: lh(16, 1.5) },
  bodyLgMedium: { fontFamily: fontFamily.medium, fontSize: 16, lineHeight: lh(16, 1.5) },
  body: { fontFamily: fontFamily.medium, fontSize: 14, lineHeight: lh(14, 1.45) },
  bodyRegular: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: lh(14, 1.45) },
  buttonMd: { fontFamily: fontFamily.semibold, fontSize: 14, lineHeight: lh(14, 1.25) },
  counter: { fontFamily: fontFamily.mono, fontSize: 14, lineHeight: lh(14, 1.25) },
  caption: { fontFamily: fontFamily.medium, fontSize: 12, lineHeight: lh(12, 1.35) },
  label: { fontFamily: fontFamily.semibold, fontSize: 12, lineHeight: lh(12, 1.25) },
  username: { fontFamily: fontFamily.medium, fontSize: 11, lineHeight: lh(11, 1.25) },
  tabLabel: { fontFamily: fontFamily.medium, fontSize: 10, lineHeight: lh(10, 1.25) },
  tinyLabel: { fontFamily: fontFamily.regular, fontSize: 10, lineHeight: lh(10, 1.35) },
  tinySemibold: { fontFamily: fontFamily.semibold, fontSize: 10, lineHeight: lh(10, 1.35) },
  micro: { fontFamily: fontFamily.medium, fontSize: 9, lineHeight: lh(9, 1.25) },
  // this app's own: the machine's readouts
  /** the big year above the playhead ("1972", "30,000 BCE") */
  year: { fontFamily: fontFamily.monoBold, fontSize: 28, lineHeight: lh(28, 1.1) },
  /** the era's name under the year ("Instant film") */
  eraTitle: { fontFamily: fontFamily.titleItalic, fontSize: 20, lineHeight: lh(20, 1.2) },
  /** the timeline's tick labels and the age readout */
  tick: { fontFamily: fontFamily.mono, fontSize: 11, lineHeight: lh(11, 1.2) },
} as const;

export type Typography = typeof typography;
