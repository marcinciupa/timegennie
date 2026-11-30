import { DEFAULT_MENU } from "./menu";

// Which model made a clip or a picture, in words people know (#T1482, Patryk 10.11: "info, jaki to był model").
// The names are deAPI's own (its model catalog says "LTX-2.5 22B Distilled INT8"), cut to the name and version people
// know. A place people pick in the form (Fast, Premium, Standard) comes first, with its model in brackets.

const NAMES: Record<string, string> = {
  Ltx2_5_22B_Dist_INT8: "LTX-2.5",
  MiniMaxH3_33B_Turbo_INT8: "MiniMax H3",
  Flux_2_Klein_4B_BF16: "FLUX.2 Klein",
  "gpt-image-2": "GPT Image 2",
  RealESRGAN_Vid_x2: "RealESRGAN",
  FlashVSR_Tiny: "FlashVSR",
};
const PLACES: Record<string, string> = { fast: "Fast", premium: "Premium", image: "Standard", hd: "HD", "hd-pro": "HD Pro" };

/** What the effect examples were rendered with (scripts/render-effect-demos.py): Fast for most, Premium for premium and
 *  photo effects. Checked 10.11 from the files: 130 clips at Fast's 704×1280, 160 at Premium's 736×1312. */
export const DEMO_MODELS = { fast: "Ltx2_5_22B_Dist_INT8", premium: "MiniMaxH3_33B_Turbo_INT8" } as const;

/** "Fast (LTX-2.5)", "Seedance 2.5", or "LTX-2.5" for Talking photo (it has no choice); null when we can't say. */
export function modelName(a: { preset: string; model?: string | null; kind?: string }): string | null {
  const menu = DEFAULT_MENU.find((m) => m.id === a.preset) ?? (a.model ? DEFAULT_MENU.find((m) => m.model === a.model) : undefined);
  if (menu) return menu.label;
  const name = a.model ? (NAMES[a.model] ?? null) : null;
  const place = a.kind === "talking" ? null : (PLACES[a.preset] ?? null);
  if (place && name) return `${place} (${name})`;
  // A model not in the list (an admin put a new one on Fast): the place is still true, its name we don't guess.
  return name ?? place;
}
