import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { copyFile, mkdir, stat } from "node:fs/promises";
import path from "node:path";
import type { Prisma } from "@prisma/client";
import { adminLog, type Actor } from "./admin";
import { adminAlert } from "./adminAlert";
import { OpError } from "./opError";
import { canonicalJson, copyAndMakeLive, discardDraftRow, forgetLive, liveRevision, makeLive, openDraft, saveDraftRow } from "./configStore";
import { EFFECTS } from "./effects";
import { planJob, submitPlan, type JobRequest } from "./jobs";
import { MEDIA_DIR } from "./media";
import { usdCost } from "./money";
import { DEFAULT_MENU, IMAGE_MODES, IMAGE_SIZES, MENU_MODES, RESOLUTIONS, isImageItem, isSlotModel, menuProblems, sizesOf, type CatalogLimits, type MenuItem, type Resolution } from "./menu";
import { DEFAULT_SLOTS, SLOT_IDS, SLOT_INFO, isSlot, type SlotConfig, type SlotId } from "./modelSlots";
import { SAMPLE_PICKS } from "./product";
import { ASPECTS, type Aspect } from "./presets";
import { livePricing, priceLines, resetPublicPricing, type PriceLine } from "./pricing";
import { prisma } from "./prisma";
import { PROVIDER_IDS, providerOf } from "./providers";

// Which model runs behind each place in the product. A change is checked against the model's limits, must have passed
// a sample, and may not push a fixed price below the margin floor. It works from the next job.

type Slots = Record<SlotId, SlotConfig>;
const dataOf = (data: unknown): Partial<Slots> => ((data as { slots?: Partial<Slots> } | null)?.slots ?? {}) as Partial<Slots>;

// A model the platform withdrew is treated as paused: a clear message instead of a failed job.
const g = globalThis as unknown as { __gtGoneModels?: { set: Set<string>; at: number } };
async function goneModels(): Promise<Set<string>> {
  const hit = g.__gtGoneModels;
  if (hit && Date.now() - hit.at < 10_000) return hit.set;
  const rows = await prisma.providerModel.findMany({ where: { goneAt: { not: null } }, select: { provider: true, slug: true } });
  const set = new Set(rows.map((r) => `${r.provider}:${r.slug}`));
  g.__gtGoneModels = { set, at: Date.now() };
  return set;
}

export async function liveSlots(): Promise<Slots> {
  const rev = await liveRevision("models");
  const merged: Slots = { ...DEFAULT_SLOTS, ...dataOf(rev?.data) };
  const gone = await goneModels();
  if (!gone.size) return merged;
  for (const id of SLOT_IDS) if (gone.has(`${merged[id].provider}:${merged[id].model}`)) merged[id] = { ...merged[id], enabled: false };
  return merged;
}

// The menu of models after Fast and Premium (lib/menu.ts) lives in the same revisions as the places, so one publish,
// one rollback and one history cover both. A revision without a menu means the default one in the code.
const menuOf = (data: unknown): MenuItem[] | undefined => (data as { menu?: MenuItem[] } | null)?.menu;
const withMenu = (slots: Partial<Slots>, menu: MenuItem[] | undefined) => (menu ? { slots, menu } : { slots });

export async function liveMenu(): Promise<MenuItem[]> {
  const items = menuOf((await liveRevision("models"))?.data) ?? DEFAULT_MENU;
  const gone = await goneModels();
  return items.map((m) => (gone.has(`${m.provider}:${m.model}`) ? { ...m, enabled: false } : m));
}

/** The menu as it will be after the open draft: what the panel edits. */
export async function menuDraftOrLive(): Promise<MenuItem[]> {
  const open = await openDraft("models");
  return menuOf(open?.data) ?? menuOf((await liveRevision("models"))?.data) ?? DEFAULT_MENU;
}

export interface MenuPrice {
  id: string;
  resolution: Resolution | null; // null for a picture
  seconds: number; // 0 for a picture
  picture?: "image" | "edit"; // an image model's two prices: from text, and an edit of the person's pictures
  usd: number | null;
  credits: number | null;
  markup: number;
}

/**
 * What each length and resolution of the menu costs us and costs people: text to video, 9:16, as /api/quote prices it.
 * An image model has two prices, a picture from text and an edit, also in 9:16.
 */
export async function menuPrices(items: MenuItem[], ownerId: string): Promise<MenuPrice[]> {
  const pricing = await livePricing();
  const out: MenuPrice[] = [];
  for (const m of items) {
    const menu = [{ ...m, enabled: true, audience: "everyone" as const }];
    const markup = pricing.modelMarkups[m.model] ?? m.markup ?? pricing.markup;
    if (isImageItem(m)) {
      for (const picture of m.modes as ("image" | "edit")[]) {
        // A quote reads no files: one made-up picture id is enough to price an edit.
        const r = await planJob(ownerId, { kind: "image", model: m.id, aspect: "9:16", ...(picture === "edit" ? { imageUploadIds: ["quote"] } : {}) }, { resolveInputs: false, menu }).catch(() => null);
        out.push({ id: m.id, resolution: null, seconds: 0, picture, usd: r?.ok ? r.plan.usd : null, credits: r?.ok ? r.plan.credits : null, markup });
      }
      continue;
    }
    for (const resolution of m.resolutions)
      for (const seconds of m.lengths) {
        const r = await planJob(ownerId, { kind: "text-to-video", model: m.id, resolution, seconds, aspect: "9:16" }, { resolveInputs: false, menu }).catch(() => null);
        out.push({ id: m.id, resolution, seconds, usd: r?.ok ? r.plan.usd : null, credits: r?.ok ? r.plan.credits : null, markup });
      }
  }
  return out;
}

type CatalogRow = { provider: string; slug: string; types: string[]; limits: Prisma.JsonValue; features: Prisma.JsonValue; goneAt: Date | null };
export const catalogLimitsOf = (rows: CatalogRow[], m: Pick<MenuItem, "provider" | "model">): CatalogLimits | null => {
  const r = rows.find((x) => x.provider === m.provider && x.slug === m.model);
  return r ? { types: r.types, limits: r.limits as CatalogLimits["limits"], features: r.features as CatalogLimits["features"], goneAt: r.goneAt } : null;
};

/** The numbers that decide what a job sends. `enabled` is not one of them: pausing changes nothing about the output. */
export function settingsHash(s: SlotConfig): string {
  const { provider, model, steps, quality, fps, sizes, frames, scale } = s;
  return createHash("sha256").update(canonicalJson({ provider, model, steps, quality, fps, sizes, frames, scale })).digest("hex").slice(0, 16);
}

const sameSettings = (a: SlotConfig, b: SlotConfig) => settingsHash(a) === settingsHash(b);

// ─── Checks against what the provider says about the model ───

type Row = { slug: string; types: string[]; limits: Prisma.JsonValue; features: Prisma.JsonValue; goneAt: Date | null };

export function slotProblems(slot: SlotId, s: SlotConfig, m: Row | null): string[] {
  const info = SLOT_INFO[slot];
  const out: string[] = [];
  if (!PROVIDER_IDS.includes(s.provider)) out.push(`Unknown platform: ${s.provider}`);
  if (!m) return [...out, `${s.model} is not in the catalog. Sync the catalog, or pick another model.`];
  if (m.goneAt) out.push(`${s.model} was withdrawn by the platform.`);
  for (const t of info.needs) if (!m.types.includes(t)) out.push(`${s.model} can't do ${t}, and ${info.label} needs it.`);
  const L = (m.limits ?? {}) as Record<string, number | null | undefined | string[]>;
  const F = (m.features ?? {}) as Record<string, unknown>;
  const n = (k: string) => (typeof L[k] === "number" ? (L[k] as number) : null);
  if (slot === "premium" && F.supports_image_refs !== true) out.push(`${s.model} takes no reference pictures, and Premium needs them for Ingredients.`);
  if (info.shape === "image" || info.shape === "video" || info.shape === "talking") {
    if (!s.sizes) out.push("Sizes are missing.");
    else
      for (const a of ASPECTS) {
        const [w, h] = s.sizes[a] ?? [];
        if (!Number.isInteger(w) || !Number.isInteger(h)) {
          out.push(`${a}: width and height must be whole numbers.`);
          continue;
        }
        const multiple = n("dimension_multiple") ?? n("resolution_step");
        const say = `${a} ${w}×${h}`;
        if (multiple && (w % multiple || h % multiple)) out.push(`${say}: both sides must be multiples of ${multiple}.`);
        if (n("min_width") !== null && w < n("min_width")!) out.push(`${say}: width below ${n("min_width")}.`);
        if (n("max_width") !== null && w > n("max_width")!) out.push(`${say}: width above ${n("max_width")}.`);
        if (n("min_height") !== null && h < n("min_height")!) out.push(`${say}: height below ${n("min_height")}.`);
        if (n("max_height") !== null && h > n("max_height")!) out.push(`${say}: height above ${n("max_height")}.`);
        if (n("max_side") !== null && Math.max(w, h) > n("max_side")!) out.push(`${say}: longest side above ${n("max_side")}.`);
        if (n("min_side") !== null && Math.min(w, h) < n("min_side")!) out.push(`${say}: shortest side below ${n("min_side")}.`);
        if (n("max_pixels") !== null && w * h > n("max_pixels")!) out.push(`${say}: more than ${n("max_pixels")} pixels.`);
        if (n("max_ratio") !== null && Math.max(w, h) / Math.min(w, h) > n("max_ratio")!) out.push(`${say}: wider than ${n("max_ratio")}:1.`);
      }
  }
  if (info.shape === "video" || info.shape === "talking") {
    if (!s.frames || !Object.keys(s.frames).length) out.push("Frames are missing.");
    else
      for (const [k, f] of Object.entries(s.frames)) {
        if (!Number.isInteger(f)) out.push(`${k}: frames must be a whole number.`);
        if (n("min_frames") !== null && f < n("min_frames")!) out.push(`${k}: ${f} frames is below ${n("min_frames")}.`);
        if (n("max_frames") !== null && f > n("max_frames")!) out.push(`${k}: ${f} frames is above ${n("max_frames")}.`);
      }
    if (info.shape === "video" && (!s.frames?.["5"] || !s.frames?.["10"])) out.push("Frames for both 5 and 10 seconds are needed.");
    if (!s.fps) out.push("Frames per second are missing.");
    if (s.fps && n("min_fps") !== null && s.fps < n("min_fps")!) out.push(`${s.fps} fps is below ${n("min_fps")}.`);
    if (s.fps && n("max_fps") !== null && s.fps > n("max_fps")!) out.push(`${s.fps} fps is above ${n("max_fps")}.`);
  }
  if (info.shape === "image") {
    if (s.steps !== undefined && F.supports_steps === false) out.push(`${s.model} takes no steps setting.`);
    if (s.steps !== undefined && n("min_steps") !== null && s.steps < n("min_steps")!) out.push(`${s.steps} steps is below ${n("min_steps")}.`);
    if (s.steps !== undefined && n("max_steps") !== null && s.steps > n("max_steps")!) out.push(`${s.steps} steps is above ${n("max_steps")}.`);
    const q = L.quality_options;
    if (s.quality && Array.isArray(q) && q.length && !q.includes(s.quality)) out.push(`Quality “${s.quality}” is not offered. Use ${q.join(", ")}.`);
    if (s.quality && (!Array.isArray(q) || !q.length)) out.push(`${s.model} takes no quality setting.`);
  }
  if (info.shape === "upscale") {
    if (s.scale !== undefined && n("max_scale") === null) out.push(`${s.model} takes no scale setting.`);
    if (s.scale !== undefined && n("min_scale") !== null && s.scale < n("min_scale")!) out.push(`Scale ${s.scale} is below ${n("min_scale")}.`);
    if (s.scale !== undefined && n("max_scale") !== null && s.scale > n("max_scale")!) out.push(`Scale ${s.scale} is above ${n("max_scale")}.`);
    if (n("max_video_duration_seconds") !== null && n("max_video_duration_seconds")! < 10) out.push(`${s.model} takes videos up to ${n("max_video_duration_seconds")} s, and TimeGennie makes 10 s ones.`);
  }
  return out;
}

export function effectsUsing(slot: SlotId): number {
  if (slot === "premium") return EFFECTS.filter((e) => e.premium || e.photo).length;
  if (slot === "fast") return EFFECTS.filter((e) => !e.premium && !e.photo).length;
  return 0;
}

// ─── Catalog ───

// The job loop reads the catalog every six hours. A person pressing the button means it at once; for the loop a model has to
// be missing twice in a row, so one odd answer from the platform doesn't pause a place in the product.
const AUTO_EVERY_MS = 6 * 3_600_000;
const AUTO_GONE_AFTER_MS = 7 * 3_600_000;
const a2 = globalThis as unknown as { __gtCatalogAt?: number };

export function syncCatalogNow() {
  if (!process.env.DEAPI_API_KEY) return;
  if (Date.now() - (a2.__gtCatalogAt ?? 0) < AUTO_EVERY_MS) return;
  a2.__gtCatalogAt = Date.now();
  void syncCatalog(null).catch((e) => console.warn("[models] catalog not read:", (e as Error).message));
}

/** Reads the provider's list. Works from an empty table; a short or empty answer changes nothing. */
export async function syncCatalog(actor: Actor | null, providerId = "deapi", o: { dryRun?: boolean; reason?: string | null } = {}) {
  const models = await providerOf(providerId).listModels();
  if (!models.length) throw new OpError("The platform returned no models. Nothing changed.", 502);
  const known = await prisma.providerModel.findMany({ where: { provider: providerId } });
  const seen = new Set(models.map((m) => m.slug));
  const added = models.filter((m) => !known.some((k) => k.slug === m.slug)).map((m) => m.slug);
  const back = known.filter((k) => k.goneAt && seen.has(k.slug)).map((k) => k.slug);
  const gone = known.filter((k) => !k.goneAt && !seen.has(k.slug) && (actor || Date.now() - k.lastSeenAt.getTime() > AUTO_GONE_AFTER_MS)).map((k) => k.slug);
  const live = await liveSlots();
  const usedGone = SLOT_IDS.filter((id) => live[id].provider === providerId && gone.includes(live[id].model));
  if (o.dryRun) return { dryRun: true as const, total: models.length, added, gone, back, slotsAffected: usedGone };
  const now = new Date();
  await prisma.$transaction([
    ...models.map((m) => {
      const row = {
        name: m.name,
        types: m.types,
        status: m.status,
        limits: (m.limits ?? undefined) as Prisma.InputJsonValue | undefined,
        defaults: (m.defaults ?? undefined) as Prisma.InputJsonValue | undefined,
        features: (m.features ?? undefined) as Prisma.InputJsonValue | undefined,
      };
      return prisma.providerModel.upsert({
        where: { provider_slug: { provider: providerId, slug: m.slug } },
        create: { provider: providerId, slug: m.slug, ...row, lastSeenAt: now },
        update: { ...row, lastSeenAt: now, goneAt: null },
      });
    }),
    prisma.providerModel.updateMany({ where: { provider: providerId, slug: { in: gone } }, data: { goneAt: now } }),
  ]);
  g.__gtGoneModels = undefined;
  if (actor) await adminLog(actor, "models.sync", providerId, { total: models.length, added, gone, back }, { reason: o.reason });
  if (usedGone.length) await adminAlert(`${providerId} withdrew a model in use: ${usedGone.map((id) => `${SLOT_INFO[id].label} (${live[id].model})`).join(", ")}. Those places are paused until a new model is published.`);
  else if (known.length && (added.length || gone.length)) await adminAlert(`${providerId} catalog changed. New: ${added.join(", ") || "none"}. Withdrawn: ${gone.join(", ") || "none"}.`);
  return { total: models.length, added, gone, back, slotsAffected: usedGone };
}

export const listCatalog = () => prisma.providerModel.findMany({ orderBy: [{ goneAt: "desc" }, { firstSeenAt: "desc" }, { slug: "asc" }] });

// ─── Samples ───

function sampleLimitUsd(): number {
  const v = Number(process.env.ADMIN_SAMPLE_USD_PER_DAY ?? "5");
  return Number.isFinite(v) && v >= 0 ? v : 5; // a mistyped setting must not switch the limit off
}
const SAMPLE_PROMPT = {
  image: "A red fox sitting in fresh snow, soft morning light, sharp detail",
  edit: "Put the person in a snowy forest at sunrise. Keep the face, the hair and the clothes exactly the same.",
  video: "A red fox walks through fresh snow toward the camera, soft morning light, slow steady camera",
  talking: "Hello. This is a short test of the voice and the picture.",
};
export const SAMPLE_MAX_AGE_DAYS = 7;

export async function recentSamples(take = 60) {
  return prisma.generation.findMany({ where: { platform: "sample", createdAt: { gte: new Date(Date.now() - 30 * 86_400_000) } }, orderBy: { createdAt: "desc" }, take });
}

const sampleOf = (inputs: Prisma.JsonValue) => ((inputs ?? {}) as { sample?: { slot: string; hash: string } }).sample;

/** A real job on the settings under test, paid from our provider balance, with a daily limit in dollars. */
export async function runSample(
  actor: Actor,
  a: { slot: unknown; settings?: Partial<SlotConfig>; prompt?: string; seconds?: unknown; resolution?: unknown; aspect?: unknown; edit?: unknown },
  o: { dryRun?: boolean; reason?: string | null } = {},
) {
  if (typeof a.slot === "string" && a.slot.startsWith("menu:")) return runMenuSample(actor, { ...a, slot: a.slot }, o);
  if (!isSlot(a.slot)) throw new OpError(`Unknown place. Use one of: ${SLOT_IDS.join(", ")}, or menu:<id> for a model on the menu.`);
  const slot = a.slot;
  const owner = actor.kind === "panel" ? actor.userId : (await prisma.user.findFirst({ where: { email: { equals: actor.email, mode: "insensitive" } }, select: { id: true } }))?.id;
  if (!owner) throw new OpError("The key's owner has no account here.", 409);
  const base = (await draftOrLiveSlot(slot));
  const cfg: SlotConfig = { ...base, ...(a.settings ?? {}), enabled: true };
  const row = await prisma.providerModel.findUnique({ where: { provider_slug: { provider: cfg.provider, slug: cfg.model } } });
  const problems = slotProblems(slot, cfg, row);
  if (problems.length) throw new OpError(`Not started. ${problems[0]}`, 409);

  const info = SLOT_INFO[slot];
  const overrides = { [slot]: cfg } as Partial<Slots>;
  const prompt = (a.prompt ?? "").trim().slice(0, 500);
  const hash = settingsHash(cfg);
  let body: JobRequest | null = null;
  let upscale: { width: number; height: number; seconds: number; file: string } | null = null;
  if (slot === "edit" && SAMPLE_PICKS != null) body = { kind: "image", picks: SAMPLE_PICKS, aspect: "9:16", imageUploadIds: ["quote"] }; // the picture: below
  else if (info.shape === "image") body = { kind: "image", pro: slot === "image-pro", prompt: prompt || SAMPLE_PROMPT.image, aspect: "9:16" };
  else if (info.shape === "video") body = { kind: "text-to-video", preset: slot === "premium" ? "premium" : "fast", prompt: prompt || SAMPLE_PROMPT.video, aspect: "9:16", seconds: 5 };
  else if (info.shape === "talking" || info.shape === "voice") {
    // The picture is copied only when the limit has room: see below.
    const voiceId = slot === "voice-intl" ? "pl" : "en-female";
    body = { kind: "talking", script: prompt || SAMPLE_PROMPT.talking, voiceId, aspect: "9:16", captions: false };
  } else {
    const file = path.join(process.cwd(), "public", "examples", "fox-snow.p.mp4");
    if (!(await stat(file).catch(() => null))) throw new OpError("The sample video is missing on the server.", 500);
    upscale = { width: 480, height: 856, seconds: 5, file };
  }

  const priced = body ? await planJob(owner, body, { resolveInputs: false, slots: overrides }) : null;
  if (priced && !priced.ok) throw new OpError(`Not started. ${priced.error}`, 409);
  const usd = priced?.ok
    ? priced.plan.usd
    : await providerOf(cfg.provider).quote({ op: "upscale", params: { model: cfg.model, scale: cfg.scale, width: upscale!.width, height: upscale!.height, seconds: upscale!.seconds } });

  const limit = sampleLimitUsd();
  const spent = async (db: Prisma.TransactionClient | typeof prisma) => (await db.generation.aggregate({ where: { platform: "sample", createdAt: { gte: new Date(Date.now() - 86_400_000) } }, _sum: { costUsd: true } }))._sum.costUsd ?? 0;
  const refusal = (today: number) => new OpError(`Samples cost ${usdCost(today)} in the last 24 hours, and the limit is ${usdCost(limit)}.`, 403);
  if (o.dryRun) return { dryRun: true as const, slot, model: cfg.model, costUsd: usd, spentToday: await spent(prisma), limitUsd: limit };
  const already = await spent(prisma);
  if (already + usd > limit) throw refusal(already);

  if (body && (info.shape === "talking" || info.shape === "voice")) body.firstUploadId = await sampleFace(owner);
  // the product's sample edits the sample portrait
  if (body && slot === "edit") body.imageUploadIds = [await sampleFace(owner)];
  const planned = body ? await planJob(owner, body, { resolveInputs: true, slots: overrides }) : null;
  if (planned && !planned.ok) throw new OpError(`Not started. ${planned.error}`, 409);

  const plan = planned?.ok ? planned.plan : null;
  const inputs = {
    ...(plan?.inputs ?? {}),
    ...(plan?.files.face ? { faceFile: path.basename(plan.files.face) } : {}),
    ...(plan?.voiceProvider ? { voiceProvider: plan.voiceProvider } : {}),
    ...(upscale ? { upscaler: slot === "upscale-hd-pro" ? "hd-pro" : "hd" } : {}),
    sample: { slot, hash },
  };
  // The check and the insert share a lock, so parallel samples can't pass the daily limit together.
  const gen = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('admin-samples'))`;
    const today = await spent(tx);
    if (today + usd > limit) throw refusal(today);
    return tx.generation.create({
      data: {
        userId: owner,
        platform: "sample",
        kind: plan?.kind ?? "upscale",
        free: false,
        credits: 0,
        prompt: plan ? (plan.kind === "talking" ? String(plan.inputs.script ?? "") : plan.prompt || plan.basePrompt) : "Sample",
        preset: plan?.preset ?? (slot === "upscale-hd-pro" ? "hd-pro" : "hd"),
        model: plan?.model ?? cfg.model,
        provider: plan?.provider ?? cfg.provider,
        aspect: plan?.aspect ?? "9:16",
        seconds: plan?.seconds ?? upscale!.seconds,
        width: plan?.width ?? upscale!.width * 2,
        height: plan?.height ?? upscale!.height * 2,
        frames: plan?.frames ?? 0,
        fps: plan?.fps ?? 0,
        costUsd: usd,
        scenes: 1,
        inputs: inputs as Prisma.InputJsonValue,
        status: "QUEUED",
      },
    });
  });
  try {
    if (plan) {
      const s = await submitPlan(plan, false);
      await prisma.generation.update({ where: { id: gen.id }, data: { requestId: s.requestId, finalPrompt: s.finalPrompt, stage: s.stage } });
    } else {
      const requestId = await providerOf(cfg.provider).submit({ op: "upscale", params: { model: cfg.model, scale: cfg.scale, width: upscale!.width, height: upscale!.height, seconds: upscale!.seconds }, video: upscale!.file });
      await prisma.generation.update({ where: { id: gen.id }, data: { requestId } });
    }
  } catch (e) {
    await prisma.generation.update({ where: { id: gen.id }, data: { status: "FAILED", error: (e as Error).message.slice(0, 200), finishedAt: new Date(), costUsd: 0 } });
    throw new OpError(`The platform refused the sample: ${(e as Error).message.slice(0, 200)}`, 502);
  }
  await adminLog(actor, "models.sample", gen.id, { slot, model: cfg.model, hash, costUsd: usd }, { reason: o.reason });
  return { id: gen.id, slot, model: cfg.model, costUsd: usd };
}

/** What a menu entry sends at one resolution (an image model: its one kind of picture): a sample counts for these numbers only. */
export const menuSampleHash = (m: MenuItem, key: string) =>
  createHash("sha256")
    .update(
      canonicalJson(
        isImageItem(m)
          ? { provider: m.provider, model: m.model, steps: m.steps, quality: m.quality, sizes: IMAGE_SIZES }
          : { provider: m.provider, model: m.model, fps: m.fps, res: key, sizes: sizesOf(m, key as Resolution) },
      ),
    )
    .digest("hex")
    .slice(0, 16);

/** What one menu entry needs a sample of: each resolution of a video model, the one picture of an image model. */
export const sampleKeysOf = (m: MenuItem): string[] => (isImageItem(m) ? ["image"] : m.resolutions);

/**
 * A sample of one menu entry (slot "menu:<id>"): text to video, the shortest length unless asked, at one resolution; an
 * image model makes one picture from text, or with `edit` an edit of a picture we ship. 9:16 unless `aspect` says
 * otherwise: an outside model's price is an estimate until a job with the same fields has settled, so a sample in each
 * format is also how its real cost gets measured. The entry may still be a draft or for admins only; the job runs at
 * our cost, under the same daily limit as the places.
 */
async function runMenuSample(actor: Actor, a: { slot: string; prompt?: string; seconds?: unknown; resolution?: unknown; aspect?: unknown; edit?: unknown }, o: { dryRun?: boolean; reason?: string | null }) {
  const id = a.slot.slice("menu:".length);
  const item = (await menuDraftOrLive()).find((m) => m.id === id);
  if (!item) throw new OpError(`There is no ${id} on the menu or in its draft.`, 404);
  const owner = actor.kind === "panel" ? actor.userId : (await prisma.user.findFirst({ where: { email: { equals: actor.email, mode: "insensitive" } }, select: { id: true } }))?.id;
  if (!owner) throw new OpError("The key's owner has no account here.", 409);
  const problems = menuProblems(item, catalogLimitsOf(await prisma.providerModel.findMany({ where: { provider: item.provider, slug: item.model } }), item));
  if (problems.length) throw new OpError(`Not started. ${problems[0]}`, 409);
  const picture = isImageItem(item);
  if (a.aspect !== undefined && !ASPECTS.includes(a.aspect as Aspect)) throw new OpError(`aspect is one of ${ASPECTS.join(", ")}.`);
  const aspect: Aspect = (a.aspect as Aspect | undefined) ?? "9:16";
  if (a.edit !== undefined && typeof a.edit !== "boolean") throw new OpError("edit must be true or false.");
  const edit = a.edit === true;
  if (edit && !picture) throw new OpError("Only an image model can run an edit sample.");
  if (edit && !item.modes.includes("edit")) throw new OpError(`${item.label} can't edit pictures.`, 409);
  // An image model: one picture, no resolution or length to pick.
  const resolution = picture ? (edit ? "edit" : "image") : ((a.resolution === undefined ? item.resolutions[0] : a.resolution) as Resolution);
  if (!picture && !item.resolutions.includes(resolution as Resolution)) throw new OpError(`${item.label} offers ${item.resolutions.join(" and ")}.`);
  const seconds = picture ? 0 : a.seconds === undefined ? Math.min(...item.lengths) : Number(a.seconds);
  if (!picture && !item.lengths.includes(seconds)) throw new OpError(`${item.label} offers ${item.lengths.join(", ")} seconds.`);
  if (picture && !edit && !item.modes.includes("image")) throw new OpError(`${item.label} only edits pictures. Run an edit sample: { edit: true }.`, 409);
  const prompt = (a.prompt ?? "").trim().slice(0, 500);
  const body = (uploadId: string): JobRequest =>
    picture
      ? { kind: "image", model: item.id, prompt: prompt || (edit ? SAMPLE_PROMPT.edit : SAMPLE_PROMPT.image), aspect, ...(edit ? { imageUploadIds: [uploadId] } : {}) }
      : { kind: "text-to-video", model: item.id, resolution: resolution as Resolution, seconds, prompt: prompt || SAMPLE_PROMPT.video, aspect };
  const menu = [{ ...item, enabled: true, audience: "everyone" as const }];
  // The price first, without files: the picture an edit starts from is copied only when the limit has room.
  const priced = await planJob(owner, body("quote"), { resolveInputs: false, menu });
  if (!priced.ok) throw new OpError(`Not started. ${priced.error}`, 409);
  const usd = priced.plan.usd;
  const limit = sampleLimitUsd();
  const spent = async (db: Prisma.TransactionClient | typeof prisma) => (await db.generation.aggregate({ where: { platform: "sample", createdAt: { gte: new Date(Date.now() - 86_400_000) } }, _sum: { costUsd: true } }))._sum.costUsd ?? 0;
  const refusal = (today: number) => new OpError(`Samples cost ${usdCost(today)} in the last 24 hours, and the limit is ${usdCost(limit)}. This one would cost ${usdCost(usd)}.`, 403);
  if (o.dryRun) return { dryRun: true as const, slot: a.slot, model: item.model, ...(picture ? { aspect, edit } : { resolution, seconds, aspect }), costUsd: usd, spentToday: await spent(prisma), limitUsd: limit };
  const already = await spent(prisma);
  if (already + usd > limit) throw refusal(already);
  const planned = await planJob(owner, body(edit ? await sampleFace(owner) : ""), { resolveInputs: true, menu });
  if (!planned.ok) throw new OpError(`Not started. ${planned.error}`, 409);
  const plan = planned.plan;
  // An image model's sample counts for the check before "everyone" whichever format it was made in, and an edit counts too.
  const hash = menuSampleHash(item, resolution);
  const gen = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('admin-samples'))`;
    const today = await spent(tx);
    if (today + plan.usd > limit) throw refusal(today);
    return tx.generation.create({
      data: {
        userId: owner,
        platform: "sample",
        kind: plan.kind,
        free: false,
        credits: 0,
        prompt: plan.prompt || plan.basePrompt,
        preset: plan.preset,
        model: plan.model,
        provider: plan.provider,
        aspect: plan.aspect,
        seconds: plan.seconds,
        width: plan.width,
        height: plan.height,
        frames: plan.frames,
        fps: plan.fps,
        costUsd: plan.usd,
        scenes: 1,
        inputs: { ...plan.inputs, sample: { slot: a.slot, hash, resolution } } as Prisma.InputJsonValue,
        status: "QUEUED",
      },
    });
  });
  try {
    const s = await submitPlan(plan, false);
    await prisma.generation.update({ where: { id: gen.id }, data: { requestId: s.requestId, finalPrompt: s.finalPrompt, stage: s.stage } });
  } catch (e) {
    await prisma.generation.update({ where: { id: gen.id }, data: { status: "FAILED", error: (e as Error).message.slice(0, 200), finishedAt: new Date(), costUsd: 0 } });
    throw new OpError(`The platform refused the sample: ${(e as Error).message.slice(0, 200)}`, 502);
  }
  await adminLog(actor, "models.sample", gen.id, { slot: a.slot, model: item.model, ...(picture ? { aspect, edit } : { resolution, seconds, aspect }), hash, costUsd: plan.usd }, { reason: o.reason });
  return { id: gen.id, slot: a.slot, model: item.model, ...(picture ? { aspect, edit } : { resolution, seconds, aspect }), costUsd: plan.usd };
}

/** A face for Talking photo samples: a copy of a picture we ship, so the job has the same inputs as anyone's. */
async function sampleFace(userId: string): Promise<string> {
  const src = path.join(process.cwd(), "public", "examples", "showcase", "talking-face.png");
  const info = await stat(src).catch(() => null);
  if (!info) throw new OpError("The sample picture is missing on the server.", 500);
  await mkdir(MEDIA_DIR, { recursive: true });
  const fileName = `${randomBytes(12).toString("hex")}.png`;
  await copyFile(src, path.join(MEDIA_DIR, fileName));
  const up = await prisma.upload.create({ data: { userId, fileName, mime: "image/png", bytes: info.size } });
  return up.id;
}

async function draftOrLiveSlot(slot: SlotId): Promise<SlotConfig> {
  const open = await openDraft("models");
  const fromDraft = dataOf(open?.data)[slot];
  if (fromDraft) return fromDraft;
  const rev = await liveRevision("models");
  return dataOf(rev?.data)[slot] ?? DEFAULT_SLOTS[slot];
}

// ─── Draft, preview, publish ───

export interface SlotLine {
  slot: SlotId;
  label: string;
  note: string;
  before: SlotConfig;
  after: SlotConfig;
  changed: boolean;
  problems: string[];
  sample: { id: string; status: string; at: Date } | null;
  needsSample: boolean;
  effects: number;
}

export interface MenuLine {
  item: MenuItem;
  before: MenuItem | null;
  changed: boolean;
  removed: boolean;
  problems: string[];
  samples: Partial<Record<string, { id: string; status: string; at: Date } | null>>; // by resolution; "image" for an image model
  needsSample: boolean;
}

export interface ModelsPreview {
  slots: SlotLine[];
  menu: MenuLine[];
  prices: PriceLine[];
  blocked: string[];
}

export async function previewModels(next: Partial<Slots>, nextMenu?: MenuItem[]): Promise<ModelsPreview> {
  const live = await liveSlots();
  const rawLive: Slots = { ...DEFAULT_SLOTS, ...dataOf((await liveRevision("models"))?.data) };
  const candidate: Slots = { ...rawLive, ...next };
  const rows = await prisma.providerModel.findMany();
  const since = new Date(Date.now() - SAMPLE_MAX_AGE_DAYS * 86_400_000);
  const samples = await prisma.generation.findMany({ where: { platform: "sample", createdAt: { gte: since } }, orderBy: { createdAt: "desc" }, take: 200, select: { id: true, status: true, createdAt: true, inputs: true } });
  const lines: SlotLine[] = SLOT_IDS.map((slot) => {
    const after = candidate[slot];
    const before = rawLive[slot];
    const settingsChanged = !sameSettings(before, after);
    const row = rows.find((r) => r.provider === after.provider && r.slug === after.model) ?? null;
    const hash = settingsHash(after);
    const mine = samples.filter((s) => sampleOf(s.inputs)?.slot === slot && sampleOf(s.inputs)?.hash === hash);
    const good = mine.find((s) => s.status === "DONE");
    const newest = good ?? mine[0];
    return {
      slot,
      label: SLOT_INFO[slot].label,
      note: SLOT_INFO[slot].note,
      before,
      after,
      changed: settingsChanged || before.enabled !== after.enabled,
      // Pausing needs no check of the model; turning a place on, or changing what it sends, does.
      problems: settingsChanged || (after.enabled && !before.enabled) ? slotProblems(slot, after, row) : [],
      sample: newest ? { id: newest.id, status: newest.status, at: newest.createdAt } : null,
      needsSample: settingsChanged && !good,
      effects: effectsUsing(slot),
    };
  });
  // The menu: an entry that changes is checked against the catalog; one for everyone needs a good sample at each resolution.
  const liveMenuRaw = menuOf((await liveRevision("models"))?.data) ?? DEFAULT_MENU;
  const candidateMenu = nextMenu ?? liveMenuRaw;
  const menu: MenuLine[] = candidateMenu.map((m) => {
    const before = liveMenuRaw.find((x) => x.id === m.id) ?? null;
    const changed = !before || canonicalJson(before) !== canonicalJson(m);
    const sampled = Object.fromEntries(
      sampleKeysOf(m).map((r) => {
        const h = menuSampleHash(m, r);
        const mine = samples.filter((s) => sampleOf(s.inputs)?.slot === `menu:${m.id}` && sampleOf(s.inputs)?.hash === h);
        const pick = mine.find((s) => s.status === "DONE") ?? mine[0];
        return [r, pick ? { id: pick.id, status: pick.status, at: pick.createdAt } : null];
      }),
    ) as MenuLine["samples"];
    const forEveryone = m.enabled && m.audience === "everyone";
    const wasForEveryone =
      !!before && before.enabled && before.audience === "everyone" && isImageItem(before) === isImageItem(m) && menuSampleHash(before, sampleKeysOf(before)[0] ?? "") === menuSampleHash(m, sampleKeysOf(m)[0] ?? "");
    return {
      item: m,
      before,
      changed,
      removed: false,
      problems: changed && m.enabled ? menuProblems(m, catalogLimitsOf(rows, m)) : [],
      samples: sampled,
      needsSample: changed && forEveryone && !wasForEveryone && sampleKeysOf(m).some((r) => sampled[r]?.status !== "DONE"),
    };
  });
  for (const gone of liveMenuRaw.filter((x) => !candidateMenu.some((m) => m.id === x.id)))
    menu.push({ item: gone, before: gone, changed: true, removed: true, problems: [], samples: {}, needsSample: false });

  const pricing = await livePricing();
  const prices = await priceLines(pricing, pricing, candidate, live);
  const blocked: string[] = [];
  for (const l of lines) {
    for (const p of l.problems) blocked.push(`${l.label}: ${p}`);
    if (l.needsSample) blocked.push(`${l.label}: run a sample on these settings first. It must finish without errors.`);
  }
  const ids = candidateMenu.map((m) => m.id);
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) blocked.push(`Menu: two entries are called ${id}.`);
  for (const l of menu) {
    for (const p of l.problems) blocked.push(`${l.item.label}: ${p}`);
    if (l.needsSample) blocked.push(`${l.item.label}: before everyone sees it, run a sample${isImageItem(l.item) ? "" : " at each resolution"}. It must finish without errors.`);
  }
  for (const p of prices) {
    if (p.source === "below-floor") blocked.push(`${p.label}: the fixed price of ${pricing.fixed[p.item]} credits falls below the margin floor at a cost of ${usdCost(p.costUsd ?? 0)}.`);
    if (p.error && pricing.fixed[p.item] !== undefined) blocked.push(`${p.label}: no price from the platform, so the margin floor can't be checked.`);
  }
  return { slots: lines, menu, prices, blocked };
}

const SLOT_FIELDS = ["provider", "model", "enabled", "steps", "quality", "fps", "sizes", "frames", "scale"];

function cleanSlot(slot: SlotId, base: SlotConfig, patch: Partial<SlotConfig>): SlotConfig {
  for (const k of Object.keys(patch)) if (!SLOT_FIELDS.includes(k)) throw new OpError(`Unknown field: ${k}. Use ${SLOT_FIELDS.join(", ")}.`);
  const next: SlotConfig = { ...base };
  if (patch.provider !== undefined) next.provider = String(patch.provider);
  if (patch.model !== undefined) next.model = String(patch.model).trim();
  if (patch.enabled !== undefined) next.enabled = patch.enabled === true;
  const shape = SLOT_INFO[slot].shape;
  const numeric = (v: unknown) => (v === null ? undefined : Number(v));
  if ("steps" in patch && shape === "image") next.steps = numeric(patch.steps);
  if ("quality" in patch && shape === "image") next.quality = patch.quality ? String(patch.quality) : undefined;
  if ("fps" in patch && (shape === "video" || shape === "talking")) next.fps = numeric(patch.fps);
  if ("scale" in patch && shape === "upscale") next.scale = numeric(patch.scale);
  if (patch.frames && (shape === "video" || shape === "talking")) next.frames = Object.fromEntries(Object.entries(patch.frames).map(([k, v]) => [k, Number(v)]));
  if (patch.sizes && shape !== "voice" && shape !== "upscale") {
    const out = {} as Record<Aspect, [number, number]>;
    for (const a of ASPECTS) {
      const pair = patch.sizes[a];
      if (!Array.isArray(pair) || pair.length !== 2) throw new OpError(`Sizes need ${ASPECTS.join(", ")}, each as [width, height].`);
      out[a] = [Number(pair[0]), Number(pair[1])];
    }
    next.sizes = out;
  }
  return next;
}

export type ModelsPatch = Partial<Record<SlotId, Partial<SlotConfig>>>;

export async function draftModels(actor: Actor, patch: ModelsPatch, o: { dryRun?: boolean; reason?: string | null } = {}) {
  const open = await openDraft("models");
  const liveData = dataOf((await liveRevision("models"))?.data);
  const base: Partial<Slots> = open ? dataOf(open.data) : liveData;
  const next: Partial<Slots> = { ...base };
  for (const [k, p] of Object.entries(patch ?? {})) {
    if (!isSlot(k)) throw new OpError(`Unknown place: ${k}. Use one of: ${SLOT_IDS.join(", ")}`);
    next[k] = cleanSlot(k, base[k] ?? DEFAULT_SLOTS[k], p ?? {});
  }
  const menu = open ? menuOf(open.data) : menuOf((await liveRevision("models"))?.data);
  const preview = await previewModels(next, menu);
  if (o.dryRun) return { dryRun: true as const, ...preview };
  const data = withMenu(next, menu) as unknown as Prisma.InputJsonValue;
  const row = await saveDraftRow("models", data, o.reason ?? null, actor.email);
  await adminLog(actor, "models.draft", row.id, undefined, { reason: o.reason, after: data });
  return { draftId: row.id, ...preview };
}

const MENU_FIELDS = ["id", "label", "blurb", "provider", "model", "kind", "modes", "lengths", "resolutions", "fps", "steps", "quality", "maxPictures", "markup", "maxCredits", "audience", "enabled", "sizes"];

/** One menu entry as typed in the panel or sent to the API, with every field checked for its type. */
export function cleanMenuItem(raw: unknown): MenuItem {
  const x = (raw ?? {}) as Record<string, unknown>;
  for (const k of Object.keys(x)) if (!MENU_FIELDS.includes(k)) throw new OpError(`Unknown field: ${k}. Use ${MENU_FIELDS.join(", ")}.`);
  const list = <T extends string>(v: unknown, allowed: readonly T[], what: string): T[] => {
    const arr = Array.isArray(v) ? v : [];
    for (const e of arr) if (!allowed.includes(e as T)) throw new OpError(`${what}: ${String(e)} is not one of ${allowed.join(", ")}.`);
    return [...new Set(arr as T[])].sort((a, b) => allowed.indexOf(a) - allowed.indexOf(b));
  };
  const optNum = (v: unknown) => (v === undefined || v === null || v === "" ? undefined : Number(v));
  if (x.kind !== undefined && x.kind !== null && x.kind !== "" && x.kind !== "image" && x.kind !== "video") throw new OpError("kind: image for an image model, or leave it out for a video model.");
  if (x.kind === "image") {
    // An image model (Image mode): modes image and edit, no lengths or resolutions.
    const quality = x.quality === undefined || x.quality === null || x.quality === "" ? undefined : String(x.quality).trim();
    const steps = optNum(x.steps);
    const maxPictures = optNum(x.maxPictures);
    return {
      id: String(x.id ?? "").trim().toLowerCase(),
      label: String(x.label ?? "").trim(),
      blurb: String(x.blurb ?? "").trim(),
      provider: PROVIDER_IDS.includes(String(x.provider ?? "deapi") as never) ? String(x.provider ?? "deapi") : (() => { throw new OpError(`Unknown provider. Use one of: ${PROVIDER_IDS.join(", ")}`); })(),
      model: String(x.model ?? "").trim(),
      kind: "image",
      modes: list(x.modes, IMAGE_MODES, "Modes"),
      lengths: [],
      resolutions: [],
      fps: 0,
      ...(steps !== undefined ? { steps } : {}),
      ...(quality ? { quality } : {}),
      ...(maxPictures !== undefined ? { maxPictures } : {}),
      markup: optNum(x.markup),
      maxCredits: optNum(x.maxCredits),
      audience: x.audience === "everyone" ? "everyone" : "admins",
      enabled: x.enabled !== false,
    };
  }
  return {
    id: String(x.id ?? "").trim().toLowerCase(),
    label: String(x.label ?? "").trim(),
    blurb: String(x.blurb ?? "").trim(),
    provider: PROVIDER_IDS.includes(String(x.provider ?? "deapi") as never) ? String(x.provider ?? "deapi") : (() => { throw new OpError(`Unknown provider. Use one of: ${PROVIDER_IDS.join(", ")}`); })(),
    model: String(x.model ?? "").trim(),
    modes: list(x.modes, MENU_MODES, "Modes"),
    lengths: [...new Set((Array.isArray(x.lengths) ? x.lengths : []).map(Number))].sort((a, b) => a - b),
    resolutions: list(x.resolutions, RESOLUTIONS, "Resolutions"),
    fps: Number(x.fps ?? 24),
    markup: optNum(x.markup),
    maxCredits: optNum(x.maxCredits),
    audience: x.audience === "everyone" ? "everyone" : "admins",
    enabled: x.enabled !== false,
    ...(cleanSizes(x.sizes) ? { sizes: cleanSizes(x.sizes) } : {}),
  };
}

/** Own sizes per resolution: { "720p": { "9:16": [704, 1280], "16:9": [1280, 704], "1:1": [704, 704] } }. Empty means the standard ones. */
function cleanSizes(v: unknown): MenuItem["sizes"] | undefined {
  if (v === undefined || v === null || v === "") return undefined;
  if (typeof v !== "object" || Array.isArray(v)) throw new OpError("Sizes: { \"720p\": { \"9:16\": [width, height], … } }.");
  const out: NonNullable<MenuItem["sizes"]> = {};
  for (const [r, per] of Object.entries(v as Record<string, unknown>)) {
    if (!RESOLUTIONS.includes(r as Resolution)) throw new OpError(`Sizes: ${r} is not one of ${RESOLUTIONS.join(", ")}.`);
    const one = {} as Record<Aspect, [number, number]>;
    for (const a of ASPECTS) {
      const pair = (per as Record<string, unknown> | null)?.[a];
      if (!Array.isArray(pair) || pair.length !== 2) throw new OpError(`Sizes: ${r} needs ${ASPECTS.join(", ")}, each as [width, height].`);
      one[a] = [Number(pair[0]), Number(pair[1])];
    }
    out[r as Resolution] = one;
  }
  return Object.keys(out).length ? out : undefined;
}

/** The whole menu, in order, into the models draft. The places in the draft stay as they are. */
export async function draftMenu(actor: Actor, items: unknown, o: { dryRun?: boolean; reason?: string | null } = {}) {
  if (!Array.isArray(items)) throw new OpError("Send the menu as a list of entries: { menu: [ { id, label, model, … } ] }.");
  if (items.length > 20) throw new OpError("Up to 20 models on the menu.");
  const menu = items.map(cleanMenuItem);
  for (const m of menu) if (isSlotModel(m.id)) throw new OpError("Fast and Premium are the places above the menu, not menu entries.");
  const open = await openDraft("models");
  const slots = open ? dataOf(open.data) : dataOf((await liveRevision("models"))?.data);
  const preview = await previewModels(slots, menu);
  if (o.dryRun) return { dryRun: true as const, ...preview };
  const data = withMenu(slots, menu) as unknown as Prisma.InputJsonValue;
  const row = await saveDraftRow("models", data, o.reason ?? null, actor.email);
  await adminLog(actor, "models.menu-draft", row.id, undefined, { reason: o.reason, after: data });
  return { draftId: row.id, ...preview };
}

export async function discardModelsDraft(actor: Actor, o: { dryRun?: boolean; reason?: string | null } = {}) {
  const open = await openDraft("models");
  if (!open) throw new OpError("There is no draft.", 404);
  if (o.dryRun) return { dryRun: true as const, draftId: open.id };
  await discardDraftRow("models");
  await adminLog(actor, "models.discard", open.id, undefined, { reason: o.reason });
  return { discarded: open.id };
}

const who = (a: Actor) => (a.kind === "key" ? `key ${a.keyName}` : a.email);

export async function publishModels(actor: Actor, o: { dryRun?: boolean; reason?: string | null } = {}) {
  const open = await openDraft("models");
  if (!open) throw new OpError("There is no draft to publish.", 404);
  const preview = await previewModels(dataOf(open.data), menuOf(open.data));
  if (preview.blocked.length) throw new OpError(`Not published. ${preview.blocked[0]}`, 409);
  if (o.dryRun) return { dryRun: true as const, ...preview };
  const beforeData = (await liveRevision("models"))?.data ?? null;
  const row = await makeLive("models", open.id, actor.email, o.reason ?? null, open.data);
  if (!row) throw new OpError("The draft changed while it was being checked. Nothing was published: look at it again.", 409);
  resetPublicPricing();
  const changed = [
    ...preview.slots.filter((l) => l.changed).map((l) => `${l.label}: ${l.after.enabled ? l.after.model : "paused"}`),
    ...preview.menu.filter((l) => l.changed).map((l) => `menu ${l.item.label}: ${l.removed ? "removed" : !l.item.enabled ? "paused" : `${l.item.audience === "everyone" ? "everyone" : "admins only"}`}`),
  ];
  await adminLog(actor, "models.publish", row.id, { changed }, { reason: o.reason, before: (beforeData ?? undefined) as Prisma.InputJsonValue | undefined, after: open.data as Prisma.InputJsonValue });
  await adminAlert(`Models published by ${who(actor)}. ${changed.join("; ") || "No change."}`);
  return { published: row.id, ...preview };
}

export async function rollbackModels(actor: Actor, a: { revisionId: string }, o: { dryRun?: boolean; reason?: string | null } = {}) {
  const old = await prisma.configRevision.findFirst({ where: { id: a.revisionId, kind: "models", status: "old" } });
  if (!old) throw new OpError("Pick an earlier published version.", 404);
  const preview = await previewModels(dataOf(old.data), menuOf(old.data) ?? DEFAULT_MENU);
  // These settings already ran in production, so no new sample; the limits and the floor still count.
  const blocked = preview.blocked.filter((b) => !b.includes("run a sample") && !b.includes("run a sample at each"));
  // A revision from before the menu existed means the default menu, as it did then.
  if (blocked.length) throw new OpError(`Not rolled back. ${blocked[0]}`, 409);
  if (o.dryRun) return { dryRun: true as const, ...preview };
  const beforeData = (await liveRevision("models"))?.data ?? null;
  const row = await copyAndMakeLive("models", old, actor.email, o.reason ?? `Back to ${old.id}`);
  resetPublicPricing();
  await adminLog(actor, "models.rollback", row.id, { from: old.id }, { reason: o.reason, before: (beforeData ?? undefined) as Prisma.InputJsonValue | undefined, after: old.data as Prisma.InputJsonValue });
  await adminAlert(`Models rolled back by ${who(actor)}.`);
  return { published: row.id, ...preview };
}

/** Takes one place off at once, for a model that misbehaves. No draft, no sample: pausing changes nothing about the output. */
export async function setSlotEnabled(actor: Actor, a: { slot: unknown; enabled: boolean }, o: { dryRun?: boolean; reason?: string | null } = {}) {
  if (!isSlot(a.slot)) throw new OpError(`Unknown place. Use one of: ${SLOT_IDS.join(", ")}`);
  const slot = a.slot;
  const rev = await liveRevision("models");
  const current: Partial<Slots> = dataOf(rev?.data);
  const s = current[slot] ?? DEFAULT_SLOTS[slot];
  if (s.enabled === a.enabled) throw new OpError(a.enabled ? "That place is already on." : "That place is already paused.", 409);
  const next: Partial<Slots> = { ...current, [slot]: { ...s, enabled: a.enabled } };
  if (a.enabled) {
    const row = await prisma.providerModel.findUnique({ where: { provider_slug: { provider: s.provider, slug: s.model } } });
    if (row?.goneAt) throw new OpError(`${s.model} was withdrawn by the platform. Publish another model instead.`, 409);
  }
  if (o.dryRun) return { dryRun: true as const, slot, enabled: a.enabled };
  const row = await saveDirectLive(withMenu(next, menuOf(rev?.data)), actor.email, o.reason ?? null);
  await adminLog(actor, a.enabled ? "models.resume" : "models.pause", slot, { revision: row.id }, { reason: o.reason });
  await adminAlert(`${SLOT_INFO[slot].label} ${a.enabled ? "turned back on" : "paused"} by ${who(actor)}.`);
  return { slot, enabled: a.enabled, published: row.id };
}

/** Takes one menu model off at once (or back on), without a draft: the same as pausing a place. */
export async function setMenuItemEnabled(actor: Actor, a: { id: unknown; enabled: boolean }, o: { dryRun?: boolean; reason?: string | null } = {}) {
  const rev = await liveRevision("models");
  const menu = menuOf(rev?.data) ?? DEFAULT_MENU;
  const m = menu.find((x) => x.id === a.id);
  if (!m) throw new OpError(`There is no ${String(a.id)} on the menu.`, 404);
  if (m.enabled === a.enabled) throw new OpError(a.enabled ? "That model is already on." : "That model is already paused.", 409);
  if (a.enabled) {
    const row = await prisma.providerModel.findUnique({ where: { provider_slug: { provider: m.provider, slug: m.model } } });
    if (row?.goneAt) throw new OpError(`${m.model} was withdrawn by the platform.`, 409);
  }
  if (o.dryRun) return { dryRun: true as const, id: m.id, enabled: a.enabled };
  const next = menu.map((x) => (x.id === m.id ? { ...x, enabled: a.enabled } : x));
  const row = await saveDirectLive({ slots: dataOf(rev?.data), menu: next }, actor.email, o.reason ?? null);
  await adminLog(actor, a.enabled ? "models.menu-resume" : "models.menu-pause", m.id, { revision: row.id }, { reason: o.reason });
  await adminAlert(`${m.label} on the menu ${a.enabled ? "turned back on" : "paused"} by ${who(actor)}.`);
  return { id: m.id, enabled: a.enabled, published: row.id };
}

async function saveDirectLive(data: { slots: Partial<Slots>; menu?: MenuItem[] }, by: string, note: string | null) {
  const row = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('config:models'))`;
    const live = await tx.configRevision.findFirst({ where: { kind: "models", status: "live" }, select: { id: true } });
    await tx.configRevision.updateMany({ where: { kind: "models", status: "live" }, data: { status: "old" } });
    return tx.configRevision.create({ data: { kind: "models", status: "live", data: data as unknown as Prisma.InputJsonValue, note, basedOn: live?.id ?? null, createdBy: by, publishedBy: by, publishedAt: new Date() } });
  });
  forgetLive("models");
  resetPublicPricing();
  return row;
}

// ─── Figures per model ───

export interface ModelStat {
  provider: string;
  model: string;
  jobs: number;
  failed: number;
  avgSeconds: number | null;
  costUsd: number; // billed where the platform said so, quoted otherwise (lib/realCost.ts)
  quotedUsd: number; // what the same finished jobs were quoted at
  estimated: number; // finished jobs whose amount has not settled yet
}

export async function modelStats(days: number): Promise<ModelStat[]> {
  const rows = await prisma.$queryRaw<{ provider: string; model: string; jobs: bigint; failed: bigint; avg: number | null; cost: number | null; quoted: number | null; estimated: bigint }[]>`
    SELECT provider, model, count(*) AS jobs, count(*) FILTER (WHERE status = 'FAILED') AS failed,
      avg(EXTRACT(EPOCH FROM ("finishedAt" - "createdAt"))) FILTER (WHERE status = 'DONE')::float AS avg,
      sum("costUsd") FILTER (WHERE status = 'DONE')::float AS cost,
      sum(coalesce("quotedUsd", "costUsd")) FILTER (WHERE status = 'DONE')::float AS quoted,
      count(*) FILTER (WHERE status = 'DONE' AND NOT "costFinal") AS estimated
    FROM "Generation"
    WHERE "createdAt" >= now() - make_interval(days => ${days}::int)
    GROUP BY provider, model
    ORDER BY jobs DESC`;
  return rows.map((r) => ({
    provider: r.provider,
    model: r.model,
    jobs: Number(r.jobs),
    failed: Number(r.failed),
    avgSeconds: r.avg === null ? null : Math.round(r.avg),
    costUsd: r.cost ?? 0,
    quotedUsd: r.quoted ?? 0,
    estimated: Number(r.estimated),
  }));
}
