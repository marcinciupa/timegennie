// The models people can pick in the form, after Fast and Premium (#T1458, stage 2). Fast and Premium stay what they
// are: the places in lib/modelSlots.ts, which effects, scenes and Talking photo also use. Everything else on the menu
// is one model with its own lengths and resolutions, priced per job from the platform's quote like the rest.
// Since stage 4 the menu also has image models for Image mode, after Standard (the "image" place, the free images).
// Client-safe: no server code here.

import { IMAGE_PRESET, type Aspect } from "./presets";

export type VideoMode = "text" | "animate" | "frames";
export type ImageMode = "image" | "edit";
export type MenuMode = VideoMode | ImageMode;
export const MENU_MODES: VideoMode[] = ["text", "animate", "frames"];
export const IMAGE_MODES: ImageMode[] = ["image", "edit"];
export const MODE_NAME: Record<MenuMode, string> = { text: "Text to video", animate: "Animate a photo", frames: "Start to end", image: "Picture from text", edit: "Edit your pictures" };

export type Resolution = "720p" | "1080p";
export const RESOLUTIONS: Resolution[] = ["720p", "1080p"];

/** The two entries behind the slots. Their ids are reserved. */
export const SLOT_MODELS = ["fast", "premium"] as const;
export type SlotModel = (typeof SLOT_MODELS)[number];
export const isSlotModel = (v: unknown): v is SlotModel => SLOT_MODELS.includes(v as SlotModel);
/** Image mode's own model: the "image" place, the one with the free images. */
export const STANDARD_IMAGE = "standard";
// Ids an entry can't take: the places, and words the price list already uses (image, image.edit, image.pro…).
const RESERVED_IDS = ["fast", "premium", STANDARD_IMAGE, "image", "edit", "pro"];

export interface MenuItem {
  id: string; // in the form, the price list and the job: "seedance"
  label: string; // "Seedance 2.5"
  blurb: string; // one line on what it is good at
  provider: string;
  model: string; // the platform's slug
  kind?: "image"; // a model for Image mode; a video model when missing, as every entry from before stage 4
  modes: MenuMode[]; // video: text, animate, frames; image: image, edit
  lengths: number[]; // seconds; none for an image model
  resolutions: Resolution[]; // none for an image model
  fps: number; // 0 for an image model
  steps?: number; // image: inference steps, on a model that takes them
  quality?: string; // image: low, medium or high, on a model that has a quality
  maxPictures?: number; // image: the most pictures an edit starts from (the form has two)
  markup?: number; // its own markup when the price list sets none for this model
  maxCredits?: number; // the most one job on it may cost
  audience: "admins" | "everyone";
  enabled: boolean;
  sizes?: Partial<Record<Resolution, Record<Aspect, [number, number]>>>; // when the model needs other sides than SIZES (a multiple of 64…)
}

export const isImageItem = (m: Pick<MenuItem, "kind">) => m.kind === "image";
/** An image model's sides: the same as Standard's, so a picture is the same shape whichever model made it. */
export const IMAGE_SIZES: Record<Aspect, [number, number]> = IMAGE_PRESET.sizes;
/** The line on the price list for one picture on a menu model: image.nano-banana, image.nano-banana.edit. */
export const menuImageItem = (id: string, edit: boolean) => `image.${id}${edit ? ".edit" : ""}`;
// deAPI prices these from the model's past jobs, the same whatever the size and quality, so a price from the markup can be
// far off in either direction. They stay off the menu until a menu price can be fixed (#T1458).
const PRICED_FROM_HISTORY = ["gpt-image-2", "gpt-image-2.5"];

export const SIZES: Record<Resolution, Record<Aspect, [number, number]>> = {
  "720p": { "9:16": [720, 1280], "16:9": [1280, 720], "1:1": [720, 720] },
  "1080p": { "9:16": [1080, 1920], "16:9": [1920, 1080], "1:1": [1080, 1080] },
};
const ASPECT_LIST: Aspect[] = ["9:16", "16:9", "1:1"];

/** What one entry sends at one resolution: its own sizes when it has them. */
export const sizesOf = (m: Pick<MenuItem, "sizes">, res: Resolution) => m.sizes?.[res] ?? SIZES[res];

/** The standard sizes moved to the model's step (LTX takes multiples of 64: 720 becomes 704), or null when that is not enough. */
function snappedSizes(res: Resolution, L: Record<string, number | null | undefined>): Record<Aspect, [number, number]> | null {
  const step = typeof L.dimension_multiple === "number" && L.dimension_multiple > 1 ? L.dimension_multiple : 1;
  if (step <= 2) return null;
  const snap = (v: number) => Math.max(step, Math.round(v / step) * step);
  const out = {} as Record<Aspect, [number, number]>;
  // Only rounded to the step, never shrunk: a smaller picture would not be that resolution any more. When the rounded
  // sides break another limit, menuProblems says so and the resolution is not offered.
  for (const a of ASPECT_LIST) out[a] = SIZES[res][a].map(snap) as [number, number];
  return out;
}

export const framesFor = (seconds: number, fps: number) => seconds * fps + 1;

/** The line on the price list for one job: video.seedance.1080p.30s, animate.kling.720p.5s. Start to end is priced as animate. */
export const menuPriceItem = (mode: VideoMode, id: string, res: Resolution, seconds: number) => `${mode === "text" ? "video" : "animate"}.${id}.${res}.${seconds}s`;
export const MENU_PRICE_ITEM = /^(video|animate)\.([a-z0-9-]+)\.(720p|1080p)\.(\d+)s$/;

// With nothing published for the menu, this is what runs. For everyone since 12.11.2026 (Patryk: "chcę je włączyć dla
// userów"), after a good sample of each on production. The outside models at ×1.9 (Patryk 10.11: about 20% kept after
// VAT, pack extras and Stripe; the sums are on #T1458); what they are billed is checked against the quote every day
// (lib/priceWatch.ts).
export const DEFAULT_MENU: MenuItem[] = [
  {
    id: "seedance",
    label: "Seedance 2.5",
    blurb: "Cinematic shots up to 30 seconds, in 1080p",
    provider: "deapi",
    model: "seedance-2.5",
    modes: ["text", "animate", "frames"],
    lengths: [5, 10, 15, 30],
    resolutions: ["720p", "1080p"],
    fps: 24,
    markup: 1.9,
    audience: "everyone",
    enabled: true,
  },
  {
    id: "kling",
    label: "Kling 4.0",
    blurb: "Smooth, true-to-life motion up to 30 seconds",
    provider: "deapi",
    model: "kling-4",
    modes: ["text", "animate", "frames"],
    lengths: [5, 10, 15, 30],
    resolutions: ["720p", "1080p"],
    fps: 24,
    markup: 1.9,
    audience: "everyone",
    enabled: true,
  },
  // Stage 4: image models. Quotes for one 768×1344 picture: Z-Image Turbo $0.0095 (exact, our own GPUs, so the price
  // list's markup), Nano Banana 2.1 $0.049 and $0.054 to edit (billed $0.047), GPT Image 2.6 at high $0.178 and $0.186
  // from deAPI's table, while the first jobs settled at $0.03 to $0.05: its price follows the dearest format's quote
  // (lib/jobs.ts) and comes down by itself as jobs in every format settle.
  {
    id: "z-image",
    kind: "image",
    label: "Z-Image Turbo",
    blurb: "Photorealistic pictures, fast and low-cost",
    provider: "deapi",
    model: "ZImageTurbo_INT8",
    modes: ["image"],
    lengths: [],
    resolutions: [],
    fps: 0,
    steps: 8,
    audience: "everyone",
    enabled: true,
  },
  {
    id: "nano-banana",
    kind: "image",
    label: "Nano Banana 2.1",
    blurb: "Faithful edits of your photos, clean text in pictures",
    provider: "deapi",
    model: "nano-banana-2.1",
    modes: ["image", "edit"],
    lengths: [],
    resolutions: [],
    fps: 0,
    maxPictures: 2,
    markup: 1.9,
    audience: "everyone",
    enabled: true,
  },
  {
    id: "gpt-image",
    kind: "image",
    label: "GPT Image 2.6",
    blurb: "Follows long, detailed prompts closely",
    provider: "deapi",
    model: "gpt-image-2.6",
    modes: ["image", "edit"],
    lengths: [],
    resolutions: [],
    fps: 0,
    quality: "high",
    maxPictures: 2,
    markup: 1.9,
    audience: "everyone",
    enabled: true,
  },
];

// What the platform's catalog says about a model (ProviderModel row).
export interface CatalogLimits {
  types: string[];
  limits: Record<string, number | null | undefined> | null;
  features: Record<string, boolean | null | undefined> | null;
  goneAt?: Date | string | null;
}

/** Everything wrong with an entry against the model's limits. Empty means it can go on the menu. */
export function menuProblems(m: MenuItem, row: CatalogLimits | null): string[] {
  const out: string[] = [];
  if (!/^[a-z0-9-]{2,30}$/.test(m.id) || RESERVED_IDS.includes(m.id)) out.push(`The id must be 2 to 30 lowercase letters, digits or dashes, and not ${RESERVED_IDS.join(", ")}.`);
  if (!m.label.trim() || m.label.length > 40) out.push("Give it a name of up to 40 characters.");
  if (m.blurb.length > 90) out.push("Keep the description under 90 characters.");
  if (!m.modes.length) out.push("Pick at least one mode.");
  if (isImageItem(m)) return imageProblems(m, row, out);
  if (m.modes.some((x) => !(MENU_MODES as string[]).includes(x))) out.push("A video model takes the modes text, animate and frames.");
  if (!m.lengths.length || m.lengths.length > 6) out.push("Offer from one to six lengths.");
  if (!m.resolutions.length) out.push("Pick at least one resolution.");
  if (m.markup !== undefined && !(m.markup >= 1.1 && m.markup <= 20)) out.push("The markup must be from ×1.1 to ×20.");
  if (m.maxCredits !== undefined && !(Number.isInteger(m.maxCredits) && m.maxCredits > 0)) out.push("The highest price must be a whole number of credits.");
  if (!row) return [...out, `The platform does not list ${m.model}.`];
  if (row.goneAt) out.push(`The platform withdrew ${m.model}.`);
  const L = row.limits ?? {};
  const F = row.features ?? {};
  const num = (k: string) => (typeof L[k] === "number" ? (L[k] as number) : null);
  for (const mode of m.modes) {
    const type = mode === "text" ? "txt2video" : "img2video";
    if (!row.types.includes(type)) out.push(`${m.model} can't do ${MODE_NAME[mode].toLowerCase()} (${type}).`);
    if (mode === "frames" && !F.supports_last_frame) out.push(`${m.model} takes no end frame, so no Start to end.`);
  }
  const minF = num("min_frames");
  const maxF = num("max_frames");
  for (const s of m.lengths) {
    if (!(Number.isInteger(s) && s > 0)) out.push(`${s} is not a length in seconds.`);
    const f = framesFor(s, m.fps);
    if ((minF !== null && f < minF) || (maxF !== null && f > maxF)) out.push(`${s} s is ${f} frames; ${m.model} takes ${minF ?? "?"} to ${maxF ?? "?"}.`);
  }
  if ((num("min_fps") !== null && m.fps < num("min_fps")!) || (num("max_fps") !== null && m.fps > num("max_fps")!)) out.push(`${m.model} runs at ${num("min_fps")} to ${num("max_fps")} frames a second.`);
  for (const r of m.resolutions) {
    for (const a of ASPECT_LIST) {
      const pair = sizesOf(m, r)[a];
      if (!Array.isArray(pair) || pair.length !== 2 || !pair.every((v) => Number.isInteger(v) && v > 0)) {
        out.push(`${r} ${a} has no size.`);
        continue;
      }
      const [w, h] = pair;
      const bad =
        (num("max_width") !== null && w > num("max_width")!) ||
        (num("min_width") !== null && w < num("min_width")!) ||
        (num("max_height") !== null && h > num("max_height")!) ||
        (num("min_height") !== null && h < num("min_height")!) ||
        (num("max_side") !== null && Math.max(w, h) > num("max_side")!) ||
        (num("min_side") !== null && Math.min(w, h) < num("min_side")!) ||
        (num("max_pixels") !== null && w * h > num("max_pixels")!) ||
        (num("dimension_multiple") !== null && (w % num("dimension_multiple")! !== 0 || h % num("dimension_multiple")! !== 0)) ||
        (num("max_ratio") !== null && Math.max(w, h) / Math.min(w, h) > num("max_ratio")! + 1e-9);
      if (bad) out.push(`${r} ${a} (${w}×${h}) is outside what ${m.model} takes.`);
    }
  }
  return [...new Set(out)];
}

/** menuProblems for an image model: its modes, steps, quality and the sides of Standard's pictures. */
function imageProblems(m: MenuItem, row: CatalogLimits | null, out: string[]): string[] {
  if (m.modes.some((x) => !(IMAGE_MODES as string[]).includes(x))) out.push("An image model takes the modes image and edit.");
  if (m.lengths.length || m.resolutions.length) out.push("An image model has no lengths or resolutions.");
  if (m.markup !== undefined && !(m.markup >= 1.1 && m.markup <= 20)) out.push("The markup must be from ×1.1 to ×20.");
  if (m.maxCredits !== undefined && !(Number.isInteger(m.maxCredits) && m.maxCredits > 0)) out.push("The highest price must be a whole number of credits.");
  if (m.maxPictures !== undefined && !(Number.isInteger(m.maxPictures) && m.maxPictures >= 1 && m.maxPictures <= 2)) out.push("An edit starts from one or two pictures.");
  if (PRICED_FROM_HISTORY.includes(m.model))
    out.push(`deAPI prices ${m.model} from its past jobs, the same whatever the size and quality, so a price from the markup could be far off. It can't go on the menu until menu prices can be fixed.`);
  if (!row) return [...new Set([...out, `The platform does not list ${m.model}.`])];
  if (row.goneAt) out.push(`The platform withdrew ${m.model}.`);
  const L = (row.limits ?? {}) as Record<string, unknown>;
  const F = row.features ?? {};
  const num = (k: string) => (typeof L[k] === "number" ? (L[k] as number) : null);
  for (const mode of m.modes) {
    const type = mode === "edit" ? "img2img" : "txt2img";
    if (!row.types.includes(type)) out.push(`${m.model} can't do ${MODE_NAME[mode].toLowerCase()} (${type}).`);
  }
  const most = num("max_input_images");
  if (m.modes.includes("edit") && most !== null && (m.maxPictures ?? 2) > most) out.push(`${m.model} starts an edit from at most ${most} picture${most === 1 ? "" : "s"}.`);
  if (m.steps !== undefined) {
    if (!F.supports_steps) out.push(`${m.model} takes no steps.`);
    else if (!Number.isInteger(m.steps) || (num("min_steps") !== null && m.steps < num("min_steps")!) || (num("max_steps") !== null && m.steps > num("max_steps")!))
      out.push(`${m.model} takes ${num("min_steps") ?? 1} to ${num("max_steps") ?? "?"} steps.`);
  }
  const qualities = Array.isArray(L.quality_options) ? (L.quality_options as string[]) : [];
  if (m.quality !== undefined && (!F.supports_quality || !qualities.includes(m.quality))) out.push(`${m.model} has no quality ${m.quality}${qualities.length ? `; it has ${qualities.join(", ")}` : ""}.`);
  if (F.supports_custom_output_size === false) out.push(`${m.model} picks the size of its pictures itself, so the format can't be chosen.`);
  const step = Math.max(num("dimension_multiple") ?? 1, num("resolution_step") ?? 1);
  for (const a of ASPECT_LIST) {
    const [w, h] = IMAGE_SIZES[a];
    const bad =
      (num("max_width") !== null && w > num("max_width")!) ||
      (num("min_width") !== null && w < num("min_width")!) ||
      (num("max_height") !== null && h > num("max_height")!) ||
      (num("min_height") !== null && h < num("min_height")!) ||
      (num("max_side") !== null && Math.max(w, h) > num("max_side")!) ||
      (num("min_side") !== null && Math.min(w, h) < num("min_side")!) ||
      (num("max_pixels") !== null && w * h > num("max_pixels")!) ||
      (step > 1 && (w % step !== 0 || h % step !== 0)) ||
      (num("max_ratio") !== null && Math.max(w, h) / Math.min(w, h) > num("max_ratio")! + 1e-9);
    if (bad) out.push(`${a} (${w}×${h}) is outside what ${m.model} takes.`);
  }
  return [...new Set(out)];
}

/** A new image entry for a model from the catalog: the modes it can do, its steps and quality. The admin names it. */
export function imageMenuItemFor(provider: string, slug: string, name: string, row: CatalogLimits): MenuItem {
  let id = slug.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "model";
  if (RESERVED_IDS.includes(id)) id = `${id}-model`;
  const L = (row.limits ?? {}) as Record<string, unknown>;
  const F = row.features ?? {};
  const num = (k: string) => (typeof L[k] === "number" ? (L[k] as number) : null);
  const base: MenuItem = {
    id,
    kind: "image",
    label: name.slice(0, 40),
    blurb: "",
    provider,
    model: slug,
    modes: IMAGE_MODES.filter((mode) => row.types.includes(mode === "edit" ? "img2img" : "txt2img")),
    lengths: [],
    resolutions: [],
    fps: 0,
    audience: "admins",
    enabled: true,
  };
  if (F.supports_steps) {
    const lo = num("min_steps") ?? 1;
    base.steps = Math.min(Math.max(8, lo), num("max_steps") ?? Math.max(8, lo));
  }
  if (F.supports_quality && Array.isArray(L.quality_options) && (L.quality_options as string[]).includes("high")) base.quality = "high";
  if (base.modes.includes("edit")) base.maxPictures = Math.max(1, Math.min(2, num("max_input_images") ?? 2));
  return base;
}

/** A new entry for a model from the catalog: what it can do, the lengths and resolutions it takes. The admin names it. */
export function menuItemFor(provider: string, slug: string, name: string, row: CatalogLimits): MenuItem {
  const id = slug.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "model";
  const fps = typeof row.limits?.min_fps === "number" ? (row.limits.min_fps as number) : 24;
  const base: MenuItem = { id, label: name.slice(0, 40), blurb: "", provider, model: slug, modes: [], lengths: [], resolutions: [], fps, audience: "admins", enabled: true };
  base.modes = MENU_MODES.filter((mode) => !menuProblems({ ...base, modes: [mode], lengths: [5], resolutions: ["720p"] }, row).some((p) => p.includes("can't do") || p.includes("no end frame")));
  base.lengths = [5, 10, 15, 30].filter((s) => !menuProblems({ ...base, modes: ["text"], lengths: [s], resolutions: ["720p"] }, row).some((p) => p.startsWith(`${s} s`)));
  const fits = (r: Resolution, sizes?: MenuItem["sizes"]) => !menuProblems({ ...base, modes: ["text"], lengths: [5], resolutions: [r], sizes }, row).some((p) => p.startsWith(r));
  for (const r of RESOLUTIONS) {
    if (fits(r)) base.resolutions.push(r);
    else {
      // The standard sides moved to the model's step, when that is what was wrong (LTX: 704×1280 for 720p).
      const snapped = snappedSizes(r, (row.limits ?? {}) as Record<string, number | null | undefined>);
      if (snapped && fits(r, { [r]: snapped })) {
        base.resolutions.push(r);
        base.sizes = { ...base.sizes, [r]: snapped };
      }
    }
  }
  return base;
}

/** The modes a form tab needs: Text → text, Animate → animate, Start to end → frames. */
export const formModeOf = (mode: string): VideoMode | null => (mode === "text" ? "text" : mode === "animate" ? "animate" : mode === "frames" ? "frames" : null);
