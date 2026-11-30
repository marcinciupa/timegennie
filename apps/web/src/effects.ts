// Effects: named looks with an expert prompt template. The user only says what is in the shot ({subject}) and the
// template writes the rest. THE CATALOG IS THE APP'S OWN: the skeleton keeps the machinery (the type, groups, seasons,
// applyEffect) and an empty list. Each app fills EFFECTS and EFFECT_GROUPS with its own looks (see ../../CLAUDE.md,
// the family's drops and core/CATALOG.md for ideas). apps/web/src/effects.ts is an identical copy: change both.
// Demo clips: /examples/effects/<id>.mp4 (demoSubject) and <id>-2..5.mp4 (moreSubjects), rendered by
// scripts/render-effect-demos.py.

/** A group of looks on the rails, the Looks page, the landing and the sitemap. */
export type EffectGroup = string;

/** The groups that are listed, in screen order. */
export const EFFECT_GROUPS: EffectGroup[] = [];

// Season = [first day, day after the last] as UTC "MM-DD"; a group in season moves to the front.
const SEASONS: Partial<Record<EffectGroup, [string, string]>> = {};

/** Groups in screen order on a given day. The landing is static, so its order follows the day it was built. */
export function effectGroups(now = new Date()): EffectGroup[] {
  const day = now.toISOString().slice(5, 10);
  const inSeason = (g: EffectGroup) => {
    const s = SEASONS[g];
    return !!s && (s[0] <= s[1] ? day >= s[0] && day < s[1] : day >= s[0] || day < s[1]);
  };
  return [...EFFECT_GROUPS.filter(inSeason), ...EFFECT_GROUPS.filter((g) => !inSeason(g))];
}

export interface Effect {
  id: string;
  name: string;
  group: EffectGroup;
  blurb: string; // one line under the name
  about: string; // 2 plain sentences for the effect's landing page (SEO — unique per effect)
  template: string; // must contain {subject}
  demoSubject: string;
  subjectHint: string; // placeholder for the subject field
  moreSubjects: string[]; // 4 more demo subjects → examples/effects/<id>-2..5.mp4
  premium?: boolean; // hard motion (fast camera, crowds) — always rendered with MiniMax H3
  hidden?: boolean; // not a TimeGennie look: kept for old links and videos, never listed (set from LOOK_PLAN)
  note?: string; // small print under the examples (e.g. whose logos these are)
  photo?: {
    role: "person" | "product" | "logo";
    label: string; // what we ask the user to upload
    demoImages: string[]; // FLUX prompts for the 5 demo input photos
    firstFrame?: boolean; // the photo is the video's first frame (the change happens to it), not a <Picture 1> reference
    ask?: string; // label of the words field when the template has a {subject} slot, e.g. "Which animal?"
  };
}

export const EFFECTS: Effect[] = [];

/** The Looks catalog: what every list shows. EFFECTS keeps the hidden ones too, for lookups by id. */
export const LOOKS: Effect[] = EFFECTS.filter((e) => !e.hidden);

/** URL slug for a category: "Crashes & chaos" → "crashes-chaos". */
export function groupSlug(g: EffectGroup): string {
  return g.toLowerCase().replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function applyEffect(e: Effect, subject: string): string {
  const clean = subject.trim().replace(/[.\s]+$/, "");
  // Photo effects: the subject fills {subject} when the template has one (falls back to the demo subject), else it is an optional extra.
  if (e.photo && e.template.includes("{subject}")) return e.template.replace("{subject}", clean || e.demoSubject);
  if (e.photo) return clean ? `${e.template} ${clean}.` : e.template;
  return e.template.replace("{subject}", clean);
}
