// TimeGennie: the shape of an era profile (the past side of the timeline). Draft, 29.11.2026.
// Lives in apps/app/src/lib/eras/ (made in timemachine/ before the app existed).
//
// Brand-free rule (../../../../../../CLAUDE.md): no product, brand, app, artist or work names in any field here, not even in
// `notes`; the one exception is `sources` (links, whose addresses may carry a title). The real names behind each stop live only in docs/RESEARCH.md.
//
// How a picture is made (docs/RESEARCH.md, "Pipeline"):
//   1. AI pass (one image edit): IDENTITY_GUARD + era.prompt + the recorder's prompt + chosen settings' prompt bits
//      + the age bit (AGE slider) + NO_TEXT. Skipped when every chosen block is `code` only.
//   2. Code pass, in this order: resample → grade (LUT/curves) → optics (blur, fringe, vignette) → noise/grain →
//      compression (JPEG, dither) → damage (dust, scratches, fading) → overlays (frames, stamps, UI).
//   Degradation always goes last: the model "cleans up" anything degraded before it.

/** a year on the timeline; negative = BCE (−45000 is 45,000 BCE) */
export type Year = number;

/** how an option is shown in the panel (family rule: shown, not only named) */
export type Show =
  | { kind: 'icon'; glyph: string } // a drawn glyph (the app's own thin-line set); `glyph` describes it for the designer
  | { kind: 'swatch'; colors: string[] } // 1 to 6 hex colors
  | { kind: 'example' }; // a generated example picture (costs money: one first for review)

export type SettingOption = { id: string; name: string; prompt?: string; code?: Record<string, number | string | boolean> };
export type Setting = { id: string; name: string; options: SettingOption[]; default: string };

/** recorder = the capture device or medium (a camera and its film, a brush on a wall, a sensor) */
export type Recorder = {
  id: string;
  name: string;
  line: string;
  show: Show;
  /** what it physically was: device, medium, exposure, resolution */
  facts: string;
  /** the visual signature, for the prompt and for people */
  look: string;
  aspect?: string; // '4:3', '1:1', '3:2', 'free'
  prompt?: string;
  settings?: Setting[];
};

/** filter = a look laid over the picture (a grade, grain, softness, toning). Most are code only. */
export type Filter = {
  id: string;
  name: string;
  show: Show;
  /** 'code' = LUT/curves/noise in the browser or with sharp; 'ai' = needs the edit model; 'both' = code by default, AI for the full effect */
  via: 'code' | 'ai' | 'both';
  look: string;
  prompt?: string;
};

/** overlay = something on or around the picture (a frame, a mount, a stamp, dust, a UI). Code only. */
export type Overlay = {
  id: string;
  name: string;
  show: Show;
  look: string;
  /** free text the user can type (a date, a caption) */
  input?: 'date' | 'text';
};

export type Preset = {
  id: string;
  name: string;
  line: string;
  recorder: string;
  filters: string[];
  overlays: string[];
  /** setting id → option id */
  settings?: Record<string, string>;
  /** the era's hero for marketing and the first card under the timeline */
  hero?: boolean;
  /** a campaign preset (lib/eras/campaigns.ts): listed only while its season holds the stage */
  season?: import('../seasons').Season;
  /** a campaign's scene, one sentence added to the prompt */
  scene?: string;
};

export type Era = {
  id: string;
  band: string; // tokens/eras.ts band id
  name: string; // display name, brand-free
  line: string; // one short line for the card
  from: Year;
  to: Year;
  /** where the snap point sits on the timeline (the "typical" year) */
  snap: Year;
  /** for moments too far for a year: the power of ten of the years from now (10^14 years: 14; 10^10^50: 1e50).
   *  When set, it places the era on the timeline and `snap` is only a rough number for sorting. */
  exp10?: number;
  /** how the work states its date: 'stated' in the work, 'about' (estimated, shown as "about"), 'style' (no date at
   *  all, placed by its look) */
  certainty?: 'stated' | 'about' | 'style';
  /** a second lane on the past side: a future a work imagined for a year that has now passed */
  lane?: 'never-came';
  /** the never-came lane: the year the work that imagined this future was made ("imagined in 1989") */
  madeIn?: number;
  /** the past as a later work of fiction portrays it: madeIn comes after the year shown (more.ts MORE_PAST_FICTION) */
  hindsight?: boolean;
  /** where a culture or science stop comes from (lib/eras/inspired.ts), shown in the context box; the work is never named */
  inspired?: Inspired;
  /** the mood of the vision (future and never-came eras): dystopia, utopia, retro-futurism, space opera... */
  mood?: string;
  /** another era at the same moment, offered as a one-tap toggle ("grim or groovy") */
  pair?: string;
  /** the medium's own set expression (a grave Fayum gaze, a still silver-plate sitter): used instead of "keep the
   *  person's expression" unless the user picks Keep mine. Round 1: "keep" fought every medium with a convention. */
  expression?: string;
  /** how this medium ages (a panel splits along the grain, glass pits, a silver plate blooms at the edge): used for
   *  the Aged condition instead of the generic wording, which gave flaking paint on wax and tintype scratches on a
   *  mirror plate (docs/examples-lessons.md, round 1). */
  wear?: string;
  region?: string;
  show: Show;
  /** the period's palette (pigments, dyes, film): the era chip and the band */
  palette: string[];
  /** the era's base prompt fragment (used by every recorder in it) */
  prompt: string;
  /** how people were shown then: pose, clothes, hair (the AI styles the subject to the period) */
  people: string;
  /** cheap in code vs needs the model */
  cost: 'code' | 'ai' | 'mixed';
  recorders: Recorder[];
  filters: string[]; // ids from blocks.ts
  overlays: string[]; // ids from blocks.ts
  settings?: Setting[];
  presets: Preset[];
  /** risks and how to handle them (cultural, identity drift, sensitivity) */
  care?: string;
  sources: string[];
};

// Only the face: the expression and the pose belong to the era (a serious mirror plate, a strict profile, a Dutch three
// quarter view) and to the Expression setting. Examples 29.11.2026: a guard that also kept "expression and pose" fought
// every period portrait (docs/examples-lessons.md).
export const IDENTITY_GUARD =
  'Keep the same person: the same face, identity, facial features, face shape and skin tone, clearly recognizable. ';
// Round 1 (docs/examples-lessons.md): print on a T-shirt and posters slipped through a shorter line.
export const NO_TEXT = ' No text, no readable words anywhere (not on clothes, signs or walls), no letters, no logos, no watermark, no signature.';

/** The source of a vision, hinted (Marcin, 30.11.2026): the kind of work, the year it was made, a line a fan recognizes. */
export type Inspired = {
  kind: 'film' | 'series' | 'game' | 'book' | 'manga' | 'anime' | 'comic' | 'fair' | 'magazine' | 'ad' | 'belief' | 'science' | 'tech';
  /** the year the work came out (left out for science, and on the never-came lane, where madeIn says it) */
  made?: number;
  hint: string;
};
