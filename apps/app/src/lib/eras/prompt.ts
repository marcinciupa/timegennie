// TimeGennie: the edit prompt for one picture, from an era, a preset (or the user's own mix) and the age dial.
// The one place prompts are assembled: the app's Develop and the example renders (scripts/render-era-examples.mts) use
// the same function, so an example shows exactly what a user would get. First version, 29.11.2026; what the example
// rounds teach goes to docs/examples-lessons.md and back into this file.
//
// Order (most important first; models weigh the start of a prompt more):
//   1. IDENTITY_GUARD (the same person)
//   2. the era's look (era.prompt) and the chosen settings of the recorder and the era
//   3. the person in that time (era.people), unless the user keeps their own clothes
//   4. AI filters of the mix (blue-sensitive, direct flash...); code filters are drawn later, never asked of the model
//   5. the shared settings (condition, what is shown, expression)
//   6. the age, when the dial moved
//   7. NO_TEXT
import { FILTERS, GLOBAL_SETTINGS } from './blocks';
import { effectOf } from './campaigns';
import { IDENTITY_GUARD, NO_TEXT, type Era, type Setting } from './types';

export type Mix = {
  recorder: string;
  filters: string[];
  overlays: string[];
  /** setting id → option id (recorder, era and shared settings) */
  settings?: Record<string, string>;
};

export type AgeChange = {
  /** the age of the person in the photo (estimated or told): decides only whether the age changes at all */
  from: number;
  /** the age on the dial */
  to: number;
};

/** Whether the dial moved far enough from the age in the photo to change it (the same 5 years everywhere). */
export const ageMoves = (age?: AgeChange): age is AgeChange => !!age && Math.abs(age.to - age.from) >= 5;

// Younger asks for it out loud (Marcin, 30.11.2026: Mira at 20 looked like Mira at 30): the young-adult cues alone fit
// both ages, so the model kept the face as it was; going down, the sentence names the change and what goes away.
const ageSentence = (to: number, from?: number) =>
  from !== undefined && to < from
    ? `Show the same person clearly younger, at about ${to} years old instead of the ${from} they are in the photo: ${ageCues(to)}; take away what the years added since then (fine lines, under-eye shadows, a heavier jaw, grey hairs, dull skin); keep the same eye shape and color, nose, lips, ears, bone structure and skin tone; do not beautify`
    : `Show the same person at about ${to} years old, changing only what their age in the photo needs to reach it: ${ageCues(to)}; keep the same eye shape and color, nose, lips, ears, bone structure and skin tone; do not beautify`;

const sentence = (s: string) => {
  const t = s.trim().replace(/[.\s]+$/, '');
  return t ? `${t[0].toUpperCase()}${t.slice(1)}.` : '';
};

/** The physical cues of an age (docs/research/04 §2b): name the markers, not only the number. */
export function ageCues(age: number): string {
  if (age < 13) return 'a child: rounder cheeks, a shorter lower face, a smaller nose, proportionally larger eyes, a soft jaw, fully clothed, head and shoulders';
  if (age < 18) return 'a teenager: a slightly fuller face, light skin texture, an adolescent jaw, no wrinkles, fully clothed, head and shoulders';
  if (age < 26) return 'early twenties: fuller, rounder cheeks, very smooth taut skin with natural texture, no lines at all, a lighter, softer jawline, bright clear eyes, thick hair';
  if (age < 36) return 'a young adult: firm skin with natural texture and visible pores, a defined jaw';
  if (age < 56) return 'middle age: faint forehead lines, crow\'s feet, deeper lines from nose to mouth, slight softening of the jaw, a little grey at the temples';
  if (age < 75) return 'older age: grey hair, clear wrinkles around the eyes and mouth, age spots, thinner lips, slightly drooping eyelids, looser neck skin';
  return 'old age: white thinning hair, deep wrinkles, age spots, thin skin, drooping eyelids, a slightly larger nose and ears';
}

function chosen(settings: Setting[], picks: Record<string, string> | undefined): string[] {
  return settings
    .map((s) => s.options.find((o) => o.id === (picks?.[s.id] ?? s.default)))
    .map((o) => o?.prompt ?? '')
    .filter(Boolean);
}

/** The edit prompt. Throws when the mix names a recorder the era does not have. */
export function buildPrompt(era: Era, mix: Mix, age?: AgeChange): string {
  const recorder = era.recorders.find((r) => r.id === mix.recorder);
  if (!recorder) throw new Error(`${era.id}: no recorder ${mix.recorder}`);
  const picks = mix.settings ?? {};
  const wardrobe = picks.wardrobe ?? GLOBAL_SETTINGS.find((s) => s.id === 'wardrobe')?.default;

  const parts: string[] = [IDENTITY_GUARD.trim()];
  // Round 1 (docs/examples-lessons.md): eras that describe people in the plural ("friends cheek to cheek") got strangers
  // added next to the user, and a party scene pulled the camera back to the waist and a new pose.
  parts.push('The person is alone in the picture, the only person in it. Keep the framing close to the original photo, head and shoulders, unless the medium itself needs a full figure.');
  // the look: the era's own words, then what the recorder and the era settings add
  // the era's own words as they are (glued into "Re-imagine this photo as ..." they broke the grammar)
  parts.push(sentence(era.prompt));
  const extra = chosen([...(recorder.settings ?? []), ...(era.settings ?? [])], picks);
  if (extra.length) parts.push(sentence(extra.join(', ')));
  // the person in that time
  if (wardrobe !== 'mine' && era.people) parts.push(sentence(`Dressed and styled for the time: ${era.people[0].toLowerCase()}${era.people.slice(1).replace(/\.$/, '')}`));
  // AI filters of the mix (code ones are drawn later)
  const ai = mix.filters
    .map((id) => FILTERS.find((f) => f.id === id))
    .filter((f) => f && f.via !== 'code' && f.prompt)
    .map((f) => f!.prompt!);
  if (ai.length) parts.push(sentence(ai.join('; ')));
  // the shared settings. Condition (as made / aged / worn) is for the past only: the future is not an old artifact. The
  // generic "clothes of the period" goes when the era already says how people looked.
  const future = era.exp10 !== undefined || (era.snap > 2026 && !era.lane);
  const shared = GLOBAL_SETTINGS.filter((s) => !(s.id === 'preservation' && future && !picks.preservation))
    .filter((s) => !(s.id === 'wardrobe' && era.people && (picks.wardrobe ?? s.default) === 'era'))
    // the era's own wear and expression replace the generic words (unless the user picked otherwise)
    .filter((s) => !(s.id === 'preservation' && era.wear && (picks.preservation ?? s.default) === 'museum'))
    .filter((s) => !(s.id === 'expression' && era.expression && picks.expression === undefined));
  parts.push(...chosen(shared, picks).map(sentence));
  if (era.wear && !future && (picks.preservation ?? 'museum') === 'museum') parts.push(sentence(`Aged as a surviving original: ${era.wear}`));
  if (era.expression && picks.expression === undefined) parts.push(sentence(era.expression));
  // the age: only when the dial moved away from the age in the photo. The prompt names the target alone and the model
  // judges the photo itself (Marcin, 30.11.2026): an estimate or a told age that is off never reaches the picture.
  if (ageMoves(age)) parts.push(sentence(ageSentence(age.to, age.from)));
  parts.push(NO_TEXT.trim());
  return parts.filter(Boolean).join(' ');
}

/** Now, with the age dial moved (Marcin, 30.11.2026): the same photo, only older or younger. No era, no medium: the
 *  camera, light, background, clothes, framing, pose and expression stay as they are. Null when the age doesn't move. */
export function agePrompt(age?: AgeChange): string | null {
  if (!ageMoves(age)) return null;
  return [
    IDENTITY_GUARD.trim(),
    'Keep this photo exactly as it is: the same camera and lens, light, colors, background, clothes, framing, pose and expression. It stays a photo taken today; change only the person\'s age.',
    sentence(ageSentence(age.to, age.from)),
    NO_TEXT.trim(),
  ].join(' ');
}

/** The prompt of one of the era's presets (with optional extra settings, e.g. from an experiment), and a campaign
 *  effect on top when one is given (lib/eras/campaigns.ts): its scene goes just before the closing "no text" line. Who
 *  may use which effect where is the caller's check (effectAllowed). */
export function presetPrompt(era: Era, presetId: string, extra: Record<string, string> = {}, age?: AgeChange, effect?: string): string {
  const p = era.presets.find((x) => x.id === presetId);
  if (!p) throw new Error(`${era.id}: no preset ${presetId}`);
  const built = buildPrompt(era, { recorder: p.recorder, filters: p.filters, overlays: p.overlays, settings: { ...p.settings, ...extra } }, age);
  const fx = effect ? effectOf(effect) : undefined;
  if (effect && !fx) throw new Error(`no effect ${effect}`);
  return fx ? built.replace(NO_TEXT.trim(), `${sentence(fx.scene)} ${NO_TEXT.trim()}`) : built;
}
