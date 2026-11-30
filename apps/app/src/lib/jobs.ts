import "server-only";
import { productPlan } from "./product";
import path from "node:path";
import sharp from "sharp";
import { prisma } from "./prisma";
import { mediaPath } from "./media";
import { EFFECTS, applyEffect } from "./effects";
import { isEffectPaused } from "./effectSettings";
import { VOICES, MAX_SCRIPT, type VoiceOption } from "./voices";
import { ASPECTS, SECONDS, type Aspect, type VideoPresetId } from "./presets";
import type { UpscaleParams, VideoParams, VoiceParams } from "./deapi";
import { isAdminEmail } from "./adminEmails";
import { IMAGE_SIZES, STANDARD_IMAGE, framesFor, isImageItem, isSlotModel, menuImageItem, menuPriceItem, sizesOf, type MenuItem, type Resolution, type VideoMode } from "./menu";
import { liveMenu, liveSlots } from "./modelConfig";
import type { SlotConfig, SlotId } from "./modelSlots";
import { livePricing, noteBelowFloor, priceOf, type PriceSource } from "./pricing";
import { providerOf } from "./providers";
import { cachedQuote } from "./quotes";

// One place that turns a request into a priced, validated job — used by /api/quote and /api/generations,
// so the price the user sees is the price they pay.

export type Kind = "image" | "text-to-video" | "image-to-video" | "reference-to-video" | "talking" | "upscale";
export type CastKind = "character" | "place";
export type RefRole = "person" | "product" | "logo" | "place" | "style";

export interface JobRequest {
  kind?: Kind;
  prompt?: string;
  preset?: VideoPresetId;
  model?: string; // fast | premium | a menu entry's id (lib/menu.ts)
  resolution?: string; // a menu entry's resolution: 720p | 1080p
  aspect?: Aspect;
  seconds?: number;
  enhance?: boolean;
  effectId?: string;
  sourceId?: string; // animate one of my generated images
  firstUploadId?: string;
  lastUploadId?: string;
  imageUploadIds?: string[]; // Image mode: start from up to 3 pictures (edit / combine)
  /** the app's own product (lib/product.ts): its picks; the prompt is built from them on the server, never typed */
  picks?: unknown;
  /** what else the product's page sends with the picks (lib/product.ts reads it, e.g. GennieCut's barber) */
  productOpts?: Record<string, unknown>;
  refs?: { uploadId: string; role: RefRole }[];
  script?: string;
  scriptChars?: number; // quote only
  voiceId?: string;
  scenes?: string[];
  parentId?: string;
  upscaler?: "hd" | "hd-pro";
  pro?: boolean; // image: GPT Image 2 (characters, places, scene frames) — never free
  castIds?: string[]; // image (pro): saved character + place that go into the picture
  castSave?: { kind: CastKind; name: string }; // image (pro): save the result as a character or place when done
  captions?: boolean; // talking photo: burn the script as captions
  headline?: string; // ad text on top
  cta?: string; // ad button text at the end
  expectedCredits?: number; // the price the person saw: a higher one stops the job until they have seen it (Terms)
}

export interface Plan {
  kind: Kind;
  preset: string;
  model: string;
  provider: string;
  voiceProvider?: string; // talking photo: where the voice runs, when not on the video's platform
  item: string; // the line on the price list (lib/pricing.ts)
  priceSource: PriceSource;
  aspect: Aspect;
  seconds: number;
  width: number;
  height: number;
  frames: number;
  fps: number;
  steps?: number;
  quality?: string;
  usd: number;
  credits: number;
  prompt: string; // what the user typed (subject for effects)
  basePrompt: string; // prompt before the booster
  boostType: "images.generations" | "videos.generations" | "videos.animations" | null;
  boostUsd?: number; // More detail on an effect: the rewrite is paid for, in the price (credits) and in usd
  boost?: boolean; // the rewrite runs although an effect is set (More detail)
  files: { first?: string; last?: string; refs?: string[]; face?: string; video?: string; images?: string[] };
  voice?: VoiceParams;
  upscale?: UpscaleParams;
  inputs: Record<string, unknown>;
  scenes: number;
  effect?: string;
  parentId?: string;
  sourceId?: string;
}

type Result = { ok: true; plan: Plan } | { ok: false; error: string; status?: number };
const fail = (error: string, status = 400): Result => ({ ok: false, error, status });

const ROLE_WORD: Record<RefRole, string> = {
  person: "the person",
  product: "the product",
  logo: "the logo",
  place: "the place",
  style: "the visual style",
};

const PAUSED = "This option is paused for now. Try another one.";

/** The photo a product edit was made from, as the page knows it: its upload id and address. */
async function photoFrom(userId: string, id?: string): Promise<{ id: string; url: string } | null> {
  if (!id) return null;
  const u = await prisma.upload.findFirst({ where: { id, userId } });
  return u ? { id: u.id, url: `/media/${u.fileName}` } : null;
}

/**
 * A product edit keeps the photo's own shape (test 24.11.2026: a 3:4 or 4:5 photo on a 9:16 or 1:1 job came back cropped or
 * with more arm): the same number of pixels as the place's 9:16 size, her photo's proportions, sides in steps of 16.
 * Only for a model that takes any size; null when the photo or the model can't, and the place's own sizes are used.
 */
async function photoShape(file: string, s: SlotConfig): Promise<{ width: number; height: number; aspect: Aspect } | null> {
  const row = await prisma.providerModel.findUnique({ where: { provider_slug: { provider: s.provider, slug: s.model } } }).catch(() => null);
  if ((row?.features as { supports_custom_output_size?: boolean } | null)?.supports_custom_output_size !== true) return null;
  const m = await sharp(file).metadata().catch(() => null);
  if (!m?.width || !m.height) return null;
  const turned = (m.orientation ?? 1) >= 5; // a phone's portrait photo, stored on its side
  const ratio = Math.min(2.4, Math.max(1 / 2.4, turned ? m.height / m.width : m.width / m.height));
  const [w0, h0] = s.sizes!["9:16"];
  const area = w0 * h0;
  const step = (v: number) => Math.max(352, Math.round(v / 16) * 16);
  const width = step(Math.sqrt(area * ratio));
  const height = step(Math.sqrt(area / ratio));
  const near = ASPECTS.map((a) => { const [x, y] = a.split(":").map(Number); return { a, d: Math.abs(Math.log(ratio / (x / y))) }; }).sort((x, y) => x.d - y.d)[0].a;
  return { width, height, aspect: near };
}

async function uploadFile(userId: string, id?: string): Promise<string | null> {
  if (!id) return null;
  const u = await prisma.upload.findFirst({ where: { id, userId } });
  return u ? mediaPath(u.fileName) : null;
}

function speechSeconds(chars: number): number {
  // ≈ 15 characters per second of natural speech, plus a breath at the end
  return Math.min(10, Math.max(3, chars / 15 + 0.6));
}

export async function planJob(userId: string, body: JobRequest, opts: { resolveInputs: boolean; slots?: Partial<Record<SlotId, SlotConfig>>; menu?: MenuItem[] }): Promise<Result> {
  const [liveSlotList, pricing] = await Promise.all([liveSlots(), livePricing()]);
  const slots: Record<SlotId, SlotConfig> = { ...liveSlotList, ...opts.slots }; // samples try settings that are not live yet
  const kind: Kind = body.kind ?? "text-to-video";
  // ── The product's edit: one photo of the user, a prompt made only from the product's picks (lib/product.ts), on the
  // `edit` place. The skeleton's product has none; an app's lib/product.ts says what its picks mean.
  if (body.picks !== undefined) {
    if (kind !== "image") return fail("This makes pictures");
    const made = productPlan(body.picks, body.productOpts ?? {});
    if (!made) return fail("This app has no photo edits");
    const ids = (body.imageUploadIds ?? []).filter(Boolean);
    if (ids.length !== 1) return fail("Add one photo");
    const prompt = made.prompt;
    if (!prompt) return fail("Pick at least one change");
    const s = slots.edit;
    if (!s.enabled) return fail(PAUSED, 503);
    const aspect: Aspect = ASPECTS.includes(body.aspect as Aspect) ? (body.aspect as Aspect) : "9:16";
    const quoteAt = (w: number, h: number) =>
      cachedQuote(s.provider, `edit:${s.model}:${w}x${h}:${s.steps ?? ""}:${s.quality ?? ""}`, { op: "image-edit", params: { prompt: "quote", model: s.model, width: w, height: h, steps: s.steps, quality: s.quality } });
    // One price for every photo: the dearest of the place's three sizes (its job is sized to the photo, below).
    const usd = Math.max(...(await Promise.all(ASPECTS.map((a) => quoteAt(...s.sizes![a])))));
    let shape = { width: s.sizes![aspect][0], height: s.sizes![aspect][1], aspect };
    const files: Plan["files"] = {};
    if (opts.resolveInputs) {
      const f = await uploadFile(userId, ids[0]);
      if (!f) return fail("Your photo is missing, upload it again");
      files.images = [f];
      shape = (await photoShape(f, s)) ?? shape;
    }
    // priced here, not through ok(): ok() reads `menuItem`, which is declared further down (its dead zone)
    const price = priceOf(pricing, "edit", s.model, usd);
    if (price.source === "below-floor") noteBelowFloor("edit", pricing.fixed.edit, usd, price.credits);
    const plan: Omit<Plan, "credits" | "priceSource"> = {
      kind, preset: "edit", model: s.model, provider: s.provider, item: "edit", aspect: shape.aspect, seconds: 0, width: shape.width, height: shape.height, frames: 0, fps: 0,
      steps: s.steps, quality: s.quality, usd, prompt, basePrompt: prompt, boostType: null, files,
      // the picks and the photo, so the edit can be opened again (lib/product.ts productAgain)
      inputs: { images: ids.slice(0, 1), picks: made.picks, picksFrom: await photoFrom(userId, ids[0]), ...(made.meta ?? {}) },
      scenes: 1,
    };
    return { ok: true, plan: { ...plan, credits: price.credits, priceSource: price.source } };
  }
  const prompt = (body.prompt ?? "").trim();
  if (prompt.length > 1000) return fail("Keep it under 1000 characters");
  if (await isEffectPaused(body.effectId)) return fail("This effect is paused for now. Try another one.");
  const aspect: Aspect = ASPECTS.includes(body.aspect as Aspect) ? (body.aspect as Aspect) : "9:16";
  const R = opts.resolveInputs;
  // A model picked from the menu, set in the video part below. Declared here because ok() at the end reads it, and the
  // image and upscale branches return through ok() first: a `let` further down would still be in its dead zone then.
  let menuItem: MenuItem | null = null;
  let res: Resolution | null = null;

  // ── Pro image: characters, places and scene frames (GPT Image 2, always paid) ──
  if (kind === "image" && body.pro) {
    const save = body.castSave && ["character", "place"].includes(body.castSave.kind) ? body.castSave : undefined;
    const name = (save?.name ?? "").trim().slice(0, 40);
    if (R && save && !name) return fail(`Give your ${save.kind} a name`);
    const castIds = (body.castIds ?? []).filter(Boolean).slice(0, 2);
    const uploadIds = (body.imageUploadIds ?? []).filter(Boolean).slice(0, 1);
    if (R && prompt.length < 3) return fail(save?.kind === "place" ? "Describe the place" : save ? "Describe the character" : "Say what happens in the scene");
    // Places are wide establishing shots; characters and scenes are vertical like the video.
    const shape: Aspect = save?.kind === "place" ? "16:9" : save ? "9:16" : aspect;
    const s = slots["image-pro"];
    if (!s.enabled) return fail(PAUSED, 503);
    const [width, height] = s.sizes![shape];
    const edit = castIds.length > 0 || uploadIds.length > 0;
    const ip = { prompt: "quote", model: s.model, width, height, quality: s.quality };
    const usd = await cachedQuote(s.provider, `${edit ? "edit" : "img"}:${s.model}:${width}x${height}::${s.quality ?? ""}`, { op: edit ? "image-edit" : "image", params: ip });
    const files: Plan["files"] = {};
    let cast: { kind: string; name: string }[] = [];
    if (R && edit) {
      files.images = [];
      if (castIds.length) {
        const rows = await prisma.castItem.findMany({ where: { id: { in: castIds }, userId } });
        if (rows.length !== castIds.length) return fail("One of your characters or places is missing");
        rows.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "character" ? -1 : 1)); // character first, then place
        cast = rows.map((r) => ({ kind: r.kind, name: r.name }));
        for (const r of rows) files.images.push(mediaPath(r.fileName)!);
      }
      for (const id of uploadIds) {
        const f = await uploadFile(userId, id);
        if (!f) return fail("Your photo is missing, upload it again");
        files.images.push(f);
      }
    }
    let basePrompt: string;
    if (save?.kind === "character")
      basePrompt = uploadIds.length
        ? `Photorealistic full-body character reference photo of the same person as in the picture: keep the face, hair and features exactly the same. ${prompt}. Standing straight, facing the camera, plain light grey studio background, soft even light, sharp detail.`
        : `Photorealistic full-body character reference photo of ${prompt}. Standing straight, facing the camera, plain light grey studio background, soft even light, sharp detail.`;
    else if (save?.kind === "place")
      basePrompt = `Photorealistic wide establishing photo of ${prompt}. Natural cinematic light, architectural photography, no people.`;
    else {
      const who = cast.find((c) => c.kind === "character");
      const where = cast.find((c) => c.kind === "place");
      const legend = [who && `the person is from picture ${cast.indexOf(who) + 1}`, where && `the place is from picture ${cast.indexOf(where) + 1}`]
        .filter(Boolean)
        .join(", ");
      basePrompt = `${legend ? `Use the reference pictures: ${legend}. ` : ""}${prompt}. ${
        who ? "Keep the person's face, hair and outfit exactly the same. " : ""
      }${where ? "Keep the place exactly the same. " : ""}Photorealistic ${shape === "16:9" ? "wide" : shape === "1:1" ? "square" : "vertical"} video frame, natural light, sharp detail.`;
    }
    return ok({
      kind, preset: "image-pro", model: s.model, provider: s.provider, item: edit ? "image.pro.edit" : "image.pro", aspect: shape, seconds: 0, width, height, frames: 0, fps: 0,
      quality: s.quality, usd, prompt, basePrompt, boostType: null, files,
      inputs: {
        ...(castIds.length ? { castIds } : {}),
        ...(uploadIds.length ? { images: uploadIds } : {}),
        ...(save ? { cast: { kind: save.kind, name } } : {}),
      },
      scenes: 1,
    });
  }

  // ── Image (free allowance handled by the caller: only Standard's pictures, preset "image", are ever free) ──
  if (kind === "image") {
    const ids = (body.imageUploadIds ?? []).filter(Boolean).slice(0, 3);
    const edit = ids.length > 0;
    if (R && prompt.length < 3) return fail(edit ? "Say what should change" : "Describe the image in a few words");
    let s: SlotConfig = slots.image;
    let preset = "image";
    let item = edit ? "image.edit" : "image";
    // A model from the menu (lib/menu.ts, stage 4): its own price line, never free, the prompt as typed.
    if (body.model && body.model !== STANDARD_IMAGE) {
      const m = (opts.menu ?? (await liveMenu())).find((x) => x.id === body.model && isImageItem(x));
      if (!m || (m.audience === "admins" && !(await isAdminUser(userId)))) return fail("That model is not available. Pick another one.", 404);
      if (!m.enabled) return fail(PAUSED, 503);
      if (!m.modes.includes(edit ? "edit" : "image")) return fail(`${m.label} can't ${edit ? "edit pictures" : "make a picture from text"}. Pick another model.`);
      const most = m.maxPictures ?? 2;
      if (ids.length > most) return fail(`${m.label} starts from ${most === 1 ? "one picture" : `up to ${most} pictures`}. Take one out or pick another model.`);
      menuItem = m;
      s = { provider: m.provider, model: m.model, enabled: true, steps: m.steps, quality: m.quality, sizes: IMAGE_SIZES };
      preset = m.id;
      item = menuImageItem(m.id, edit);
    }
    if (!s.enabled) return fail(PAUSED, 503);
    const [width, height] = s.sizes![aspect];
    // Standard sends no quality, as before the menu; a menu model sends its own.
    const quality = menuItem ? s.quality : undefined;
    const quoteAt = (w: number, h: number) =>
      cachedQuote(s.provider, `${edit ? "edit" : "img"}:${s.model}:${w}x${h}:${s.steps ?? ""}:${quality ?? ""}`, { op: edit ? "image-edit" : "image", params: { prompt: "quote", model: s.model, width: w, height: h, steps: s.steps, quality } });
    // A menu model's picture costs the same in every format: the three have the same number of pixels, so when the
    // platform quotes them apart it is its estimate that differs, not the work (GPT Image 2.6 on 12.11.2026: $0.03 where
    // a job had settled, $0.18 from the platform's table where none had). The dearest of the three makes the price.
    const usd = menuItem ? Math.max(...(await Promise.all(ASPECTS.map((a) => quoteAt(...s.sizes![a]))))) : await quoteAt(width, height);
    const files: Plan["files"] = {};
    if (R && edit) {
      files.images = [];
      for (const id of ids) {
        const f = await uploadFile(userId, id);
        if (!f) return fail("One of your pictures is missing, upload it again");
        files.images.push(f);
      }
    }
    return ok({
      kind, preset, model: s.model, provider: s.provider, item, aspect, seconds: 0, width, height, frames: 0, fps: 0, steps: s.steps, quality, usd, prompt, basePrompt: prompt,
      // The booster writes for diffusion models; the menu's models follow the words as they are.
      boostType: edit || menuItem ? null : "images.generations",
      files, inputs: edit ? { images: ids } : {}, scenes: 1,
    });
  }

  // ── Upscale ──
  if (kind === "upscale") {
    const parent = body.parentId ? await prisma.generation.findFirst({ where: { id: body.parentId, userId, status: "DONE" } }) : null;
    if (!parent || parent.kind === "image" || parent.kind === "upscale" || !parent.resultPath) return fail("Pick one of your finished videos to upscale");
    const pro = body.upscaler === "hd-pro";
    const s = pro ? slots["upscale-hd-pro"] : slots["upscale-hd"];
    if (!s.enabled) return fail(PAUSED, 503);
    const up: UpscaleParams = { model: s.model, scale: s.scale, width: parent.width, height: parent.height, seconds: parent.seconds };
    const usd = await cachedQuote(s.provider, `up:${up.model}:${up.width}x${up.height}:${up.seconds}:${up.scale ?? ""}`, { op: "upscale", params: up });
    const video = mediaPath(parent.resultPath) ?? undefined;
    return ok({ kind, preset: pro ? "hd-pro" : "hd", model: up.model, provider: s.provider, item: pro ? "upscale.hd-pro" : "upscale.hd", aspect: parent.aspect as Aspect, seconds: parent.seconds, width: parent.width * 2, height: parent.height * 2, frames: 0, fps: 0, usd, prompt: parent.prompt, basePrompt: parent.prompt, boostType: null, files: { video }, upscale: up, inputs: { upscaler: pro ? "hd-pro" : "hd" }, scenes: 1, parentId: parent.id });
  }

  // ── Videos ──
  const scenes = (body.scenes ?? []).map((s) => s.trim()).filter(Boolean).slice(0, 3);
  const multi = scenes.length >= 2;
  // Multi-scene and ingredients need MiniMax H3; talking uses LTX-2.5 (audio-driven).
  const fxPremium = kind === "text-to-video" && !!body.effectId && !!EFFECTS.find((e) => e.id === body.effectId)?.premium;
  const presetId: VideoPresetId =
    kind === "reference-to-video" || multi || fxPremium
      ? "premium"
      : kind === "talking"
        ? "fast"
        : body.preset === "premium" || body.model === "premium"
          ? "premium"
          : "fast";

  // A model from the menu (lib/menu.ts): its own lengths, sizes and price. Effects, scenes and photos keep their models.
  // (menuItem and res are declared at the top: ok() reads them, and the image branches call it before this point.)
  const menuMode: VideoMode = kind === "text-to-video" ? "text" : body.lastUploadId ? "frames" : "animate";
  if (body.model && !isSlotModel(body.model)) {
    if (kind !== "text-to-video" && kind !== "image-to-video") return fail("This mode has no choice of model.");
    if (body.effectId) return fail("Effects use their own model. Pick Fast or Premium, or no effect.");
    if (multi) return fail("Several scenes use Premium. Pick Premium, or one scene.");
    const m = (opts.menu ?? (await liveMenu())).find((x) => x.id === body.model && !isImageItem(x));
    if (!m || (m.audience === "admins" && !(await isAdminUser(userId)))) return fail("That model is not available. Pick another one.", 404);
    if (!m.enabled) return fail(PAUSED, 503);
    if (!m.modes.includes(menuMode)) return fail(`${m.label} can't ${menuMode === "frames" ? "go from a start photo to an end photo" : menuMode === "animate" ? "animate a photo" : "make a video from text"}. Pick another model.`);
    if (body.resolution !== undefined && !m.resolutions.includes(body.resolution as Resolution)) return fail(`${m.label} makes ${m.resolutions.join(" or ")} videos.`);
    if (body.seconds !== undefined && !m.lengths.includes(Number(body.seconds))) return fail(`${m.label} makes videos of ${m.lengths.join(", ")} seconds.`);
    menuItem = m;
    res = (body.resolution as Resolution | undefined) ?? m.resolutions[0];
  }
  const p: SlotConfig = menuItem
    ? { provider: menuItem.provider, model: menuItem.model, enabled: true, fps: menuItem.fps, sizes: sizesOf(menuItem, res!), frames: Object.fromEntries(menuItem.lengths.map((s) => [String(s), framesFor(s, menuItem!.fps)])) }
    : slots[kind === "talking" ? "talking" : presetId];
  if (!p.enabled) return fail(PAUSED, 503);
  const [width, height] = p.sizes![aspect];
  let seconds = menuItem ? (body.seconds !== undefined ? Number(body.seconds) : menuItem.lengths[0]) : SECONDS.includes(body.seconds as 5 | 10) ? (body.seconds as number) : 5;
  if (multi) seconds = 10;
  let frames = p.frames![String(seconds)];
  const vp = (text: string): VideoParams => ({ prompt: text, model: p.model, width, height, frames, fps: p.fps! });
  const shapeKey = () => `${p.model}:${width}x${height}:${frames}`;
  const files: Plan["files"] = {};
  const inputs: Record<string, unknown> = {};
  let basePrompt = prompt;
  let boostType: Plan["boostType"] = null;
  let usd: number;
  let effect: string | undefined;
  let sourceId: string | undefined;
  let voice: VoiceParams | undefined;
  let voiceProvider: string | undefined;
  let item: string;
  let boostUsd: number | undefined;

  const withScenes = (lead: string) => (multi ? `${lead ? `${lead}. ` : ""}${scenes.map((s, i) => `[Shot ${i + 1}] ${s}`).join(" ")}` : lead);

  if (kind === "text-to-video") {
    const fx = body.effectId ? EFFECTS.find((e) => e.id === body.effectId) : undefined;
    if (body.effectId && !fx) return fail("That effect is not available");
    if (fx) {
      if (R && prompt.length < 2) return fail("Say what should be in the shot");
      basePrompt = applyEffect(fx, prompt || fx.demoSubject);
      effect = fx.id;
      // More detail (Patryk 10.11): only when asked for in so many words, so effects stay repeatable by default (and
      // Claude's and ChatGPT's effect jobs, which send no enhance, never pay for it). deAPI rewrites the whole prompt.
      if (body.enhance === true && !multi) {
        boostType = "videos.generations";
        boostUsd = await cachedQuote(p.provider, `boost:videos.generations:${p.model}`, { op: "boost", type: "videos.generations", model: p.model });
      }
    } else {
      if (R && !multi && prompt.length < 3) return fail("Describe your video in a few words");
      basePrompt = withScenes(prompt);
      boostType = multi ? null : "videos.generations";
    }
    if (multi) inputs.scenes = scenes;
    usd = await cachedQuote(p.provider, `text-to-video:${shapeKey()}`, { op: "text-to-video", params: vp("quote") });
    item = menuItem ? menuPriceItem("text", menuItem.id, res!, seconds) : `video.${presetId}.${seconds}s`;
  } else if (kind === "image-to-video") {
    if (R) {
      if (body.sourceId) {
        const src = await prisma.generation.findFirst({ where: { id: body.sourceId, userId, kind: "image", status: "DONE" } });
        files.first = src?.resultPath ? (mediaPath(src.resultPath) ?? undefined) : undefined;
        sourceId = src?.id;
      } else files.first = (await uploadFile(userId, body.firstUploadId)) ?? undefined;
      if (!files.first) return fail("Add the photo you want to animate");
      if (body.lastUploadId) {
        files.last = (await uploadFile(userId, body.lastUploadId)) ?? undefined;
        if (!files.last) return fail("The end photo is missing, upload it again");
      }
      if (prompt.length < 3) return fail(files.last ? "Describe what happens between the two photos" : "Describe how it should move");
    }
    inputs.first = body.firstUploadId ?? null;
    inputs.last = body.lastUploadId ?? null;
    basePrompt = prompt;
    boostType = files.last ? null : "videos.animations";
    usd = await cachedQuote(p.provider, `animation:${shapeKey()}`, { op: "animation", params: vp("quote") });
    item = menuItem ? menuPriceItem(menuMode, menuItem.id, res!, seconds) : `animate.${presetId}.${seconds}s`;
  } else if (kind === "reference-to-video") {
    const refs = (body.refs ?? []).slice(0, 3);
    const fx = body.effectId ? EFFECTS.find((e) => e.id === body.effectId && e.photo) : undefined;
    if (body.effectId && !fx) return fail("That effect is not available");
    if (R) {
      if (refs.length === 0) return fail("Add at least one photo, product or logo");
      const paths: string[] = [];
      for (const r of refs) {
        const f = await uploadFile(userId, r.uploadId);
        if (!f) return fail("One of your images is missing, upload it again");
        paths.push(f);
      }
      // First-frame photo effects (aging, animal): the photo is where the video starts.
      if (fx?.photo?.firstFrame) files.first = paths[0];
      else files.refs = paths;
      if (!fx && !multi && prompt.length < 3) return fail("Describe the scene you want");
    }
    if (fx) {
      // Photo effect: our template already addresses the photo as <Picture 1>; the text is an optional extra.
      basePrompt = applyEffect(fx, prompt);
      effect = fx.id;
    } else {
      const legend = refs.map((r, i) => `${ROLE_WORD[r.role] ?? "the subject"} is <Picture ${i + 1}>`).join(", ");
      basePrompt = `${legend ? `Use the reference pictures: ${legend}. ` : ""}${withScenes(prompt)}`;
    }
    inputs.refs = refs;
    if (multi) inputs.scenes = scenes;
    usd = await cachedQuote(p.provider, `references:${shapeKey()}`, { op: "references", params: vp("quote") });
    item = `ingredients.${seconds}s`;
  } else if (kind === "talking") {
    const script = (body.script ?? "").trim();
    const v: VoiceOption = VOICES.find((x) => x.id === body.voiceId) ?? VOICES[0];
    const vs = slots[v.slot];
    if (!vs.enabled) return fail("This voice is paused for now. Pick another one.", 503);
    if (vs.provider !== p.provider) voiceProvider = vs.provider;
    // Same floor for quote and charge, so the price shown is the price paid.
    const chars = Math.max(10, Math.min(MAX_SCRIPT, R ? script.length : (body.scriptChars ?? 120)));
    if (R) {
      if (script.length < 5) return fail("Write what the person should say");
      if (script.length > MAX_SCRIPT) return fail(`Keep the script under ${MAX_SCRIPT} characters (about 10 seconds)`);
      if (body.sourceId) {
        const src = await prisma.generation.findFirst({ where: { id: body.sourceId, userId, kind: "image", status: "DONE" } });
        files.face = src?.resultPath ? (mediaPath(src.resultPath) ?? undefined) : undefined;
        sourceId = src?.id;
      } else files.face = (await uploadFile(userId, body.firstUploadId)) ?? undefined;
      if (!files.face) return fail("Add a photo of the face that will talk");
    }
    seconds = Math.round(speechSeconds(chars)); // display only
    // Always ask for the maximum: audio-sync trims the video to the voice, so a long script is never cut off,
    // and the LTX price barely depends on frames.
    frames = p.frames!.max;
    voice = { text: R ? script : "x".repeat(chars), model: vs.model, lang: v.lang, voice: v.voice };
    basePrompt =
      `The person looks into the camera and talks naturally with accurate lip movement, small head movements and friendly expressions. ${prompt}`.trim();
    inputs.script = script;
    inputs.voice = v.id;
    inputs.face = body.firstUploadId ?? null;
    const tts = await cachedQuote(vs.provider, `voice:${vs.model}:${chars}:${v.lang}:${v.voice}`, { op: "voice", params: { ...voice!, text: "x".repeat(Math.max(10, chars)) } });
    const a2v = await cachedQuote(p.provider, `a2v:${shapeKey()}`, { op: "audio-sync", params: vp("quote") });
    usd = tts + a2v;
    item = "talking";
  } else return fail("Unknown mode");

  // Text burned in after rendering (no deAPI cost).
  const headline = (body.headline ?? "").trim().slice(0, 60);
  const cta = (body.cta ?? "").trim().slice(0, 30);
  const overlay = {
    ...(kind === "talking" && body.captions !== false ? { captions: String(inputs.script ?? "") } : {}),
    ...(headline ? { headline } : {}),
    ...(cta ? { cta } : {}),
  };
  if (Object.keys(overlay).length) inputs.overlay = overlay;
  if (menuItem) inputs.resolution = res;

  return ok({ kind, preset: menuItem?.id ?? presetId, model: p.model, provider: p.provider, voiceProvider, item, aspect, seconds, width, height, frames, fps: p.fps!, usd, prompt, basePrompt, boostType, ...(boostUsd !== undefined ? { boostUsd, boost: true } : {}), files, voice, inputs, scenes: multi ? scenes.length : 1, effect, sourceId });

  function ok(x: Omit<Plan, "credits" | "priceSource">): Result {
    const price = priceOf(pricing, x.item, x.model, x.usd, menuItem?.markup);
    if (price.source === "below-floor") noteBelowFloor(x.item, pricing.fixed[x.item], x.usd, price.credits);
    // More detail: the rewrite at the price list's markup, at least a credit, on top of the effect's own price.
    if (x.boostUsd !== undefined) {
      const extra = Math.max(1, Math.ceil(x.boostUsd * pricing.markup * 100 - 1e-9));
      return { ok: true, plan: { ...x, usd: x.usd + x.boostUsd, credits: price.credits + extra, priceSource: price.source } };
    }
    if (menuItem?.maxCredits && price.credits > menuItem.maxCredits)
      return fail(
        isImageItem(menuItem)
          ? `${menuItem.label} takes up to ${menuItem.maxCredits.toLocaleString("en-US")} credits a picture, and this one would cost more. Pick another model.`
          : `${menuItem.label} takes up to ${menuItem.maxCredits.toLocaleString("en-US")} credits a video. Pick a shorter length or a lower resolution.`,
      );
    return { ok: true, plan: { ...x, credits: price.credits, priceSource: price.source } };
  }
}

async function isAdminUser(userId: string): Promise<boolean> {
  if (!userId || userId === "anonymous") return false;
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
  return isAdminEmail(u?.email);
}

/** Sends the planned job to its platform. Returns the request id, the prompt actually used and the stage. */
export async function submitPlan(plan: Plan, enhance: boolean): Promise<{ requestId: string; finalPrompt: string; stage: string | null }> {
  const pv = providerOf(plan.provider);
  let finalPrompt = plan.basePrompt;
  if (enhance && plan.boostType && (!plan.effect || plan.boost) && pv.boostPrompt) {
    finalPrompt = (await pv.boostPrompt(plan.basePrompt, plan.model, plan.boostType, plan.boostType === "videos.animations" ? plan.files.first : undefined)) ?? plan.basePrompt;
  }
  const vp: VideoParams = { prompt: finalPrompt, model: plan.model, width: plan.width, height: plan.height, frames: plan.frames, fps: plan.fps };
  switch (plan.kind) {
    case "image": {
      const ip = { prompt: finalPrompt, model: plan.model, width: plan.width, height: plan.height, steps: plan.steps, quality: plan.quality };
      const requestId = plan.files.images?.length ? await pv.submit({ op: "image-edit", params: ip, images: plan.files.images }) : await pv.submit({ op: "image", params: ip });
      return { requestId, finalPrompt, stage: null };
    }
    case "text-to-video":
      return { requestId: await pv.submit({ op: "text-to-video", params: vp }), finalPrompt, stage: null };
    case "image-to-video":
      return { requestId: await pv.submit({ op: "animation", params: vp, first: plan.files.first, last: plan.files.last }), finalPrompt, stage: null };
    case "reference-to-video":
      return {
        requestId: plan.files.refs ? await pv.submit({ op: "references", params: vp, refs: plan.files.refs }) : await pv.submit({ op: "animation", params: vp, first: plan.files.first }),
        finalPrompt,
        stage: null,
      };
    case "talking":
      // Step 1: the voice. The poller runs step 2 (audio-driven video) when the voice is ready.
      return { requestId: await providerOf(plan.voiceProvider ?? plan.provider).submit({ op: "voice", params: plan.voice! }), finalPrompt, stage: "voice" };
    case "upscale":
      return { requestId: await pv.submit({ op: "upscale", params: plan.upscale!, video: plan.files.video }), finalPrompt: plan.basePrompt, stage: null };
  }
}
