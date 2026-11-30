import "server-only";
import type { Prisma } from "@prisma/client";
import { adminLog, type Actor } from "./admin";
import { adminAlert } from "./adminAlert";
import { OpError } from "./opError";
import { canonicalJson, copyAndMakeLive, discardDraftRow, makeLive, openDraft, saveDraftRow } from "./configStore";
import { marginPct } from "./margin";
import { usdCost } from "./money";
import { liveSlots } from "./modelConfig";
import { DEFAULT_SLOTS, type SlotConfig, type SlotId } from "./modelSlots";
import { ASPECTS } from "./presets";
import { defaultPricing, livePricing, priceOf, type Pack, type PriceSource, type PricingData } from "./prices";
import { prisma } from "./prisma";
import { cachedQuote } from "./quotes";
import type { ProviderJob } from "./providers";

export { defaultPricing, livePricing, priceOf };
export type { Pack, PriceSource, PricingData };

// Drafts, previews and publishing of prices, and what the public sees. The numbers and the formula are in lib/prices.ts.

// The provider raised a price past a fixed one: the job goes out at the markup, and the admin hears about it, at most once an hour per item.
const g = globalThis as unknown as { __gtFloorAlerts?: Map<string, number> };
const floorAlerts = (g.__gtFloorAlerts ??= new Map());
export function noteBelowFloor(item: string, fixed: number, usd: number, charged: number) {
  const last = floorAlerts.get(item) ?? 0;
  if (Date.now() - last < 3_600_000) return;
  floorAlerts.set(item, Date.now());
  void adminAlert(`The fixed price of ${item} (${fixed} credits) is below the margin floor at a cost of ${usdCost(usd)}. Charging ${charged} credits from the markup until it is fixed.`);
}

// ─── The price list: every item a fixed price can be set on ───

export interface PriceItem {
  id: string;
  label: string;
  slot: SlotId;
}

export const PRICE_ITEMS: PriceItem[] = [
  { id: "image", label: "Image", slot: "image" },
  { id: "image.edit", label: "Image from your pictures", slot: "image" },
  { id: "image.pro", label: "Pro image", slot: "image-pro" },
  { id: "image.pro.edit", label: "Pro image from references", slot: "image-pro" },
  { id: "video.fast.5s", label: "Video, Fast, 5 s", slot: "fast" },
  { id: "video.fast.10s", label: "Video, Fast, 10 s", slot: "fast" },
  { id: "video.premium.5s", label: "Video, Premium, 5 s", slot: "premium" },
  { id: "video.premium.10s", label: "Video, Premium, 10 s", slot: "premium" },
  { id: "animate.fast.5s", label: "Animate a photo, Fast, 5 s", slot: "fast" },
  { id: "animate.fast.10s", label: "Animate a photo, Fast, 10 s", slot: "fast" },
  { id: "animate.premium.5s", label: "Animate a photo, Premium, 5 s", slot: "premium" },
  { id: "animate.premium.10s", label: "Animate a photo, Premium, 10 s", slot: "premium" },
  { id: "ingredients.5s", label: "Ingredients, 5 s", slot: "premium" },
  { id: "ingredients.10s", label: "Ingredients, 10 s", slot: "premium" },
  { id: "talking", label: "Talking photo", slot: "talking" },
  { id: "upscale.hd", label: "HD upscale, 5 s", slot: "upscale-hd" },
  { id: "upscale.hd-pro", label: "HD Pro upscale, 5 s", slot: "upscale-hd-pro" },
  { id: "edit", label: "Photo edit, one picture", slot: "edit" },
];
export const isPriceItem = (v: string) => PRICE_ITEMS.some((i) => i.id === v);

type Slots = Record<SlotId, SlotConfig>;

/** What one item costs us at this provider, in the format where it costs most: the floor must hold for all of them. */
export async function itemCost(id: string, slots: Slots): Promise<{ usd: number; model: string }> {
  const item = PRICE_ITEMS.find((i) => i.id === id)!;
  const s = slots[item.slot];
  const q = (key: string, job: ProviderJob) => cachedQuote(s.provider, key, job);
  const most = async (f: (w: number, h: number) => Promise<number>) => {
    const sizes = s.sizes ?? slots.fast.sizes ?? DEFAULT_SLOTS.fast.sizes!;
    return Math.max(...(await Promise.all(ASPECTS.map((a) => f(sizes[a][0], sizes[a][1])))));
  };
  const image = (edit: boolean) =>
    most((w, h) => {
      const params = { prompt: "quote", model: s.model, width: w, height: h, steps: s.steps, quality: s.quality };
      return q(`${edit ? "edit" : "img"}:${s.model}:${w}x${h}:${s.steps ?? ""}:${s.quality ?? ""}`, { op: edit ? "image-edit" : "image", params });
    });
  const video = (op: "text-to-video" | "animation" | "references", seconds: number) =>
    most((w, h) => {
      const frames = s.frames?.[String(seconds)] ?? 0;
      return q(`${op}:${s.model}:${w}x${h}:${frames}`, { op, params: { prompt: "quote", model: s.model, width: w, height: h, frames, fps: s.fps ?? 24 } });
    });
  let usd: number;
  if (id === "image") usd = await image(false);
  else if (id === "image.edit") usd = await image(true);
  else if (id === "image.pro") usd = await image(false);
  else if (id === "image.pro.edit") usd = await image(true);
  else if (id === "edit") usd = await image(true);
  else if (id.startsWith("video.")) usd = await video("text-to-video", id.endsWith("10s") ? 10 : 5);
  else if (id.startsWith("animate.")) usd = await video("animation", id.endsWith("10s") ? 10 : 5);
  else if (id.startsWith("ingredients.")) usd = await video("references", id.endsWith("10s") ? 10 : 5);
  else if (id === "talking") {
    const voice = slots["voice-en"];
    const chars = 120;
    const tts = await cachedQuote(voice.provider, `voice:${voice.model}:${chars}`, { op: "voice", params: { text: "x".repeat(chars), model: voice.model, lang: "en-us", voice: "af_heart" } });
    const frames = s.frames?.max ?? 241;
    const a2v = await most((w, h) => q(`a2v:${s.model}:${w}x${h}:${frames}`, { op: "audio-sync", params: { prompt: "quote", model: s.model, width: w, height: h, frames, fps: s.fps ?? 24 } }));
    usd = tts + a2v;
  } else {
    // Upscaling is priced per video: the biggest Fast format at 5 seconds stands for the item.
    const fast = slots.fast.sizes ?? DEFAULT_SLOTS.fast.sizes!;
    usd = Math.max(
      ...(await Promise.all(
        ASPECTS.map((a) => {
          const [width, height] = fast[a];
          return q(`up:${s.model}:${width}x${height}:5:${s.scale ?? ""}`, { op: "upscale", params: { model: s.model, scale: s.scale, width, height, seconds: 5 } });
        }),
      )),
    );
  }
  return { usd, model: s.model };
}

export interface PriceLine {
  item: string;
  label: string;
  costUsd: number | null;
  before: number | null;
  after: number | null;
  source: PriceSource | null;
  margin: number | null;
  marginBestPack: number | null; // at the pack with the most extra credits
  raisedBy: number | null; // percent, when the price goes up
  error?: string;
}

/** Every item at the numbers in `next`, next to what it costs today. A provider failure on one line does not hide the others. */
export async function priceLines(next: PricingData, current: PricingData, slots: Slots, currentSlots: Slots = slots): Promise<PriceLine[]> {
  const creditValue = Math.min(0.01, ...next.packs.filter((p) => p.credits > 0).map((p) => p.usd / p.credits));
  // A few at a time: the first look at this list asks the platform for dozens of quotes (they are kept for an hour after that).
  const line = async (it: PriceItem): Promise<PriceLine> => {
      try {
        const [cost, was] = await Promise.all([itemCost(it.id, slots), itemCost(it.id, currentSlots)]);
        const now = priceOf(current, it.id, was.model, was.usd);
        const then = priceOf(next, it.id, cost.model, cost.usd);
        return {
          item: it.id,
          label: it.label,
          costUsd: cost.usd,
          before: now.credits,
          after: then.credits,
          source: then.source,
          margin: cost.usd > 0 ? Math.round((then.credits / 100 / cost.usd) * 100) / 100 : null,
          marginBestPack: cost.usd > 0 ? Math.round(((then.credits * creditValue) / cost.usd) * 100) / 100 : null,
          raisedBy: then.credits > now.credits ? Math.round((then.credits / now.credits - 1) * 100) : null,
        };
      } catch (e) {
        console.warn(`[pricing] no quote for ${it.id}:`, (e as Error).message);
        return { item: it.id, label: it.label, costUsd: null, before: null, after: null, source: null, margin: null, marginBestPack: null, raisedBy: null, error: "No price from the provider right now" };
      }
  };
  const out: PriceLine[] = new Array(PRICE_ITEMS.length);
  let next_ = 0;
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (next_ < PRICE_ITEMS.length) {
        const i = next_++;
        out[i] = await line(PRICE_ITEMS[i]);
      }
    }),
  );
  return out;
}

// ─── Draft, preview, publish ───

export interface PricingPatch {
  markup?: number;
  modelMarkups?: Record<string, number | null>;
  rules?: { item: string; credits: number | null }[];
  marginFloor?: number;
  packs?: Pack[];
  customMinUsd?: number;
  customMaxUsd?: number;
  customTiers?: { fromUsd: number; percent: number }[];
  freeImagesPerDay?: number;
  signupCredits?: number;
  validityMonths?: number;
}

// The floor can be moved, but never to where a sale loses money.
const HARD_FLOOR = 1.1;
const MOST_SIGNUP_CREDITS = 1000; // $10 to anyone who signs up, as many times as they sign up
const MOST_FREE_IMAGES = 100;

const whole = (v: unknown, lo: number, hi: number) => Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi;

/** Refusals that do not need a price from the provider. */
export function pricingProblems(p: PricingData): string[] {
  const out: string[] = [];
  if (!(p.marginFloor >= HARD_FLOOR && p.marginFloor <= 20)) out.push(`The margin floor must be between ${HARD_FLOOR} and 20.`);
  if (!(p.markup > 0 && p.markup <= 50)) out.push("The markup must be between 0.1 and 50.");
  if (p.markup < p.marginFloor) out.push(`The markup (×${p.markup}) can't be below the margin floor (×${p.marginFloor}).`);
  for (const [slug, m] of Object.entries(p.modelMarkups)) {
    if (!(m > 0 && m <= 50)) out.push(`The markup of ${slug} must be between 0.1 and 50.`);
    else if (m < p.marginFloor) out.push(`The markup of ${slug} (×${m}) can't be below the margin floor (×${p.marginFloor}).`);
  }
  for (const [item, c] of Object.entries(p.fixed)) {
    if (!isPriceItem(item)) out.push(`Unknown item: ${item}`);
    else if (!whole(c, 1, 100_000)) out.push(`The price of ${item} must be a whole number of credits.`);
  }
  if (!p.packs.length) out.push("Keep at least one pack.");
  const ids = new Set<string>();
  for (const k of p.packs) {
    if (!/^[a-z0-9-]{2,24}$/.test(k.id) || ids.has(k.id)) out.push(`Pack id “${k.id}”: use lower-case letters and digits, each id once.`);
    for (const label of [k.extra, k.tag]) if (label !== null && (typeof label !== "string" || label.length > 40)) out.push(`Pack ${k.id}: labels are text of up to 40 characters.`);
    ids.add(k.id);
    if (!whole(k.usd, 1, 10_000)) out.push(`Pack ${k.id}: the price must be whole dollars.`);
    else if (!whole(k.credits, k.usd * 100, k.usd * 200)) out.push(`Pack ${k.id}: $${k.usd} must give between ${k.usd * 100} and ${k.usd * 200} credits.`);
  }
  if (!whole(p.customMinUsd, 1, 1000) || !whole(p.customMaxUsd, p.customMinUsd, 100_000)) out.push("Custom amount: whole dollars, the lowest below the highest.");
  for (const t of p.customTiers) if (!whole(t.fromUsd, 1, 100_000) || !whole(t.percent, 0, 100)) out.push("Custom extra: whole dollars and a percent from 0 to 100.");
  if (!whole(p.freeImagesPerDay, 0, MOST_FREE_IMAGES)) out.push(`Free images a day: a whole number from 0 to ${MOST_FREE_IMAGES}.`);
  if (!whole(p.signupCredits, 0, MOST_SIGNUP_CREDITS)) out.push(`Credits at sign-up: a whole number from 0 to ${MOST_SIGNUP_CREDITS.toLocaleString("en-US")}.`);
  if (!whole(p.validityMonths, 1, 120)) out.push("Credits stay valid for 1 to 120 months.");
  return out;
}

export const PRICING_PATCH_FIELDS = ["markup", "modelMarkups", "rules", "marginFloor", "packs", "customMinUsd", "customMaxUsd", "customTiers", "freeImagesPerDay", "signupCredits", "validityMonths"];

function applyPatch(base: PricingData, patch: PricingPatch): PricingData {
  for (const k of Object.keys(patch)) if (!PRICING_PATCH_FIELDS.includes(k)) throw new OpError(`Unknown field: ${k}. Use ${PRICING_PATCH_FIELDS.join(", ")}.`);
  const next: PricingData = { ...base, modelMarkups: { ...base.modelMarkups }, fixed: { ...base.fixed } };
  for (const k of ["markup", "marginFloor", "customMinUsd", "customMaxUsd", "freeImagesPerDay", "signupCredits", "validityMonths"] as const) {
    if (patch[k] !== undefined) next[k] = Number(patch[k]);
  }
  for (const [slug, m] of Object.entries(patch.modelMarkups ?? {})) {
    if (m === null) delete next.modelMarkups[slug];
    else next.modelMarkups[slug] = Number(m);
  }
  if (patch.rules !== undefined && !Array.isArray(patch.rules)) throw new OpError("rules must be a list of { item, credits }.");
  if (patch.packs !== undefined && !Array.isArray(patch.packs)) throw new OpError("packs must be a list.");
  if (patch.customTiers !== undefined && !Array.isArray(patch.customTiers)) throw new OpError("customTiers must be a list.");
  for (const r of patch.rules ?? []) {
    if (!isPriceItem(r.item)) throw new OpError(`Unknown item: ${r.item}`);
    if (r.credits === null) delete next.fixed[r.item];
    else next.fixed[r.item] = Number(r.credits);
  }
  if (patch.packs) next.packs = patch.packs;
  if (patch.customTiers) next.customTiers = patch.customTiers;
  return next;
}

export interface PricingPreview {
  /** The items whose price moves. */
  changes: { item: string; label: string; before: number | null; after: number | null; costUsd: number | null; margin: number | null }[];
  /** The numbers that move: markup, packs and so on. */
  settings: { field: string; before: unknown; after: unknown }[];
  /** The same in plain words, for the panel. */
  summary: string[];
  lines: PriceLine[];
  /** Publishing stops on these. */
  blocked: string[];
  /** Publishing goes ahead, but someone should read these. */
  warnings: string[];
}

export async function previewPricing(next: PricingData, slots?: Slots): Promise<PricingPreview> {
  const current = await livePricing();
  const live = await liveSlots();
  const lines = await priceLines(next, current, slots ?? live, live);
  const blocked = pricingProblems(next);
  const warnings: string[] = [];
  for (const l of lines) {
    if (l.source === "below-floor") blocked.push(`${l.label}: a fixed price of ${next.fixed[l.item]} credits is below the margin floor (cost ${usdCost(l.costUsd ?? 0)} × ${next.marginFloor}).`);
    if (l.error && next.fixed[l.item] !== undefined) blocked.push(`${l.label}: no price from the provider, so the margin floor can't be checked.`);
    // Packs give extra credits, so a credit bought in the biggest pack brings in less than a cent.
    if (l.marginBestPack !== null && l.marginBestPack < 1) blocked.push(`${l.label}: at the pack with the most extra credits it sells below cost (margin ${marginPct(l.marginBestPack)}).`);
    // A jump this big is more often a typo than a plan. Prices may change: the customer sees the price on the screen before every job.
    if ((l.raisedBy ?? 0) >= 20) warnings.push(`${l.label} goes up ${l.raisedBy}%.`);
  }
  if (next.validityMonths !== current.validityMonths) warnings.push(`Credits stay valid for ${next.validityMonths} months instead of ${current.validityMonths}. Terms §7 states 12: change them together.`);
  if (canonicalJson(next.packs) !== canonicalJson(current.packs)) warnings.push("Packs changed: only new purchases get the new numbers.");
  if (next.freeImagesPerDay !== current.freeImagesPerDay) warnings.push(`Free images a day is ${next.freeImagesPerDay}: TimeGennie gives free Moments instead (Terms §8, lib/allowance.ts), so this number shows nowhere.`);
  const settings = (Object.keys(next) as (keyof PricingData)[])
    .filter((k) => canonicalJson(next[k]) !== canonicalJson(current[k]))
    .map((field) => ({ field, before: current[field], after: next[field] }));
  const changes = lines
    .filter((l) => l.before !== l.after)
    .map((l) => ({ item: l.item, label: l.label, before: l.before, after: l.after, costUsd: l.costUsd, margin: l.margin }));
  return { changes, settings, summary: describe(current, next), lines, blocked, warnings };
}

const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const packWords = (ps: Pack[]) => ps.map((p) => `${money(p.usd)} = ${p.credits.toLocaleString("en-US")} credits`).join(", ");

function describe(a: PricingData, b: PricingData): string[] {
  const out: string[] = [];
  const was = <T,>(label: string, x: T, y: T, show: (v: T) => string = String) => {
    if (x !== y) out.push(`${label}: ${show(x)} becomes ${show(y)}`);
  };
  const times = (n: number) => `×${n}`;
  was("Markup", a.markup, b.markup, times);
  was("Margin floor", a.marginFloor, b.marginFloor, times);
  was("Free images a day", a.freeImagesPerDay, b.freeImagesPerDay);
  was("Credits at sign-up", a.signupCredits, b.signupCredits);
  was("Credits stay valid, months", a.validityMonths, b.validityMonths);
  was("Custom amount from", a.customMinUsd, b.customMinUsd, money);
  was("Custom amount up to", a.customMaxUsd, b.customMaxUsd, money);
  for (const i of PRICE_ITEMS) {
    const [x, y] = [a.fixed[i.id], b.fixed[i.id]];
    if (x !== y) out.push(`${i.label}: ${x === undefined ? "from markup" : `fixed at ${x} credits`} becomes ${y === undefined ? "from markup" : `fixed at ${y} credits`}`);
  }
  for (const slug of new Set([...Object.keys(a.modelMarkups), ...Object.keys(b.modelMarkups)])) {
    const [x, y] = [a.modelMarkups[slug], b.modelMarkups[slug]];
    if (x !== y) out.push(`Markup of ${slug}: ${x === undefined ? "general" : times(x)} becomes ${y === undefined ? "general" : times(y)}`);
  }
  if (canonicalJson(a.packs) !== canonicalJson(b.packs)) out.push(`Packs: ${packWords(a.packs)} becomes ${packWords(b.packs)}`);
  if (canonicalJson(a.customTiers) !== canonicalJson(b.customTiers)) out.push("The extra on custom amounts changes");
  return out;
}

export interface Opts {
  dryRun?: boolean;
  reason?: string | null;
}

export async function draftPricing(actor: Actor, patch: PricingPatch, o: Opts = {}) {
  const open = await openDraft("pricing");
  const base = open ? { ...defaultPricing(), ...(open.data as Partial<PricingData>) } : await livePricing();
  const next = applyPatch(base, patch);
  // Credits for every new account and free images for everybody are money, in bulk: above what a key may move, these stay in the panel.
  if (actor.kind === "key") {
    const live = await livePricing();
    if (next.signupCredits !== live.signupCredits) throw new OpError("A key can't change the credits at sign-up. Use the panel.", 403);
    if (next.freeImagesPerDay > live.freeImagesPerDay) throw new OpError("A key can't raise the free images. Use the panel.", 403);
  }
  const preview = await previewPricing(next);
  if (o.dryRun) return { dryRun: true as const, ...preview };
  const wrong = pricingProblems(next);
  if (wrong.length) throw new OpError(wrong[0]);
  const row = await saveDraftRow("pricing", next as unknown as Prisma.InputJsonValue, o.reason ?? null, actor.email);
  await adminLog(actor, "pricing.draft", row.id, undefined, { reason: o.reason, before: open ? (open.data as Prisma.InputJsonValue) : undefined, after: next as unknown as Prisma.InputJsonValue });
  return { draftId: row.id, ...preview };
}

export async function discardPricingDraft(actor: Actor, o: Opts = {}) {
  const open = await openDraft("pricing");
  if (!open) throw new OpError("There is no draft.", 404);
  if (o.dryRun) return { dryRun: true as const, draftId: open.id };
  await discardDraftRow("pricing");
  await adminLog(actor, "pricing.discard", open.id, undefined, { reason: o.reason });
  return { discarded: open.id };
}

export async function publishPricing(actor: Actor, o: Opts = {}) {
  const open = await openDraft("pricing");
  if (!open) throw new OpError("There is no draft to publish.", 404);
  const next = { ...defaultPricing(), ...(open.data as Partial<PricingData>) };
  const preview = await previewPricing(next);
  if (preview.blocked.length) throw new OpError(`Not published. ${preview.blocked[0]}`, 409);
  if (o.dryRun) return { dryRun: true as const, ...preview };
  const before = await livePricing();
  const row = await makeLive("pricing", open.id, actor.email, o.reason ?? null, open.data);
  if (!row) throw new OpError("The draft changed while it was being checked. Nothing was published: look at it again.", 409);
  resetPublicPricing();
  await adminLog(actor, "pricing.publish", row.id, { changes: preview.settings.map((c) => c.field) }, { reason: o.reason, before: before as unknown as Prisma.InputJsonValue, after: next as unknown as Prisma.InputJsonValue });
  await adminAlert(`Prices published by ${actor.kind === "key" ? `key ${actor.keyName}` : actor.email}: ${preview.settings.map((c) => c.field).join(", ") || "no change"}.`);
  return { published: row.id, ...preview };
}

export async function rollbackPricing(actor: Actor, a: { revisionId: string }, o: Opts = {}) {
  const old = await prisma.configRevision.findFirst({ where: { id: a.revisionId, kind: "pricing", status: "old" } });
  if (!old) throw new OpError("Pick an earlier published version.", 404);
  const next = { ...defaultPricing(), ...(old.data as Partial<PricingData>) };
  const preview = await previewPricing(next);
  if (preview.blocked.length) throw new OpError(`Not rolled back. ${preview.blocked[0]}`, 409);
  if (o.dryRun) return { dryRun: true as const, ...preview };
  const before = await livePricing();
  const row = await copyAndMakeLive("pricing", old, actor.email, o.reason ?? `Back to ${old.id}`);
  resetPublicPricing();
  await adminLog(actor, "pricing.rollback", row.id, { from: old.id }, { reason: o.reason, before: before as unknown as Prisma.InputJsonValue, after: next as unknown as Prisma.InputJsonValue });
  await adminAlert(`Prices rolled back by ${actor.kind === "key" ? `key ${actor.keyName}` : actor.email}.`);
  return { published: row.id, ...preview };
}

// ─── What the public sees: the landing, the sign-in page, the credits page ───

export interface PublicPricing {
  creditUsd: number;
  freeImagesPerDay: number;
  validityMonths: number;
  // Typical prices in the default format (9:16), the same way the app quotes them.
  items: { fast5: number; premium5: number; premium10: number; talking: number; proImage: number; upscaleHd: number; edit: number };
  packs: Pack[];
  customMinUsd: number;
  customMaxUsd: number;
  customTiers: { fromUsd: number; percent: number }[];
}

// What the pages said before prices came from one place; used only until the provider answers for the first time.
const FALLBACK_ITEMS: PublicPricing["items"] = { fast5: 20, premium5: 42, premium10: 64, talking: 21, proImage: 17, upscaleHd: 4, edit: 15 };

const p2 = globalThis as unknown as { __gtPublicPricing?: { value: PublicPricing; at: number } | null; __gtPublicPricingBusy?: Promise<PublicPricing> | null; __gtPublicPricingRound?: number };
const PUBLIC_TTL_MS = 5 * 60_000;
const PUBLIC_WAIT_MS = 2500;
export const resetPublicPricing = () => {
  p2.__gtPublicPricing = null;
  p2.__gtPublicPricingBusy = null;
  p2.__gtPublicPricingRound = (p2.__gtPublicPricingRound ?? 0) + 1; // a refresh already running must not write over a publish
};

/**
 * The sign-in page and the landing wait on this, and anyone can ask for it. So one refresh at a time however many people
 * ask, a failed one counts as an answer for five minutes, and no page waits long for the provider: it gets the last numbers.
 */
export async function publicPricing(): Promise<PublicPricing> {
  const hit = p2.__gtPublicPricing;
  if (hit && Date.now() - hit.at < PUBLIC_TTL_MS) return hit.value;
  if (!p2.__gtPublicPricingBusy) {
    const started: Promise<PublicPricing> = refreshPublicPricing().finally(() => {
      if (p2.__gtPublicPricingBusy === started) p2.__gtPublicPricingBusy = null;
    });
    p2.__gtPublicPricingBusy = started;
  }
  const busy = p2.__gtPublicPricingBusy;
  const soon = new Promise<null>((r) => setTimeout(() => r(null), PUBLIC_WAIT_MS));
  const value = await Promise.race([busy, soon]);
  if (value) return value;
  return hit?.value ?? withoutQuotes(await livePricing());
}

const withoutQuotes = (cfg: PricingData): PublicPricing => ({
  creditUsd: 0.01,
  freeImagesPerDay: cfg.freeImagesPerDay,
  validityMonths: cfg.validityMonths,
  items: FALLBACK_ITEMS,
  packs: cfg.packs,
  customMinUsd: cfg.customMinUsd,
  customMaxUsd: cfg.customMaxUsd,
  customTiers: cfg.customTiers,
});

async function refreshPublicPricing(): Promise<PublicPricing> {
  const hit = p2.__gtPublicPricing;
  const round = p2.__gtPublicPricingRound ?? 0;
  const [cfg, slots] = await Promise.all([livePricing(), liveSlots()]);
  const one = async (item: string, shape: { op: "text-to-video"; slot: SlotId; seconds: 5 | 10 } | { op: "image" | "image-edit" | "talking" | "upscale"; slot: SlotId }, was: number) => {
    const s = slots[shape.slot];
    const [width, height] = s.sizes?.["9:16"] ?? slots.fast.sizes?.["9:16"] ?? [704, 1280];
    try {
      let usd: number;
      if (shape.op === "text-to-video") {
        const frames = s.frames?.[String(shape.seconds)] ?? 0;
        usd = await cachedQuote(s.provider, `text-to-video:${s.model}:${width}x${height}:${frames}`, { op: "text-to-video", params: { prompt: "quote", model: s.model, width, height, frames, fps: s.fps ?? 24 } });
      } else if (shape.op === "image") {
        usd = await cachedQuote(s.provider, `img:${s.model}:${width}x${height}:${s.steps ?? ""}:${s.quality ?? ""}`, { op: "image", params: { prompt: "quote", model: s.model, width, height, steps: s.steps, quality: s.quality } });
      } else if (shape.op === "image-edit") {
        // an edit costs the same in every format here (lib/jobs.ts prices a photo edit by the dearest): the dearest of the three
        const sizes = s.sizes ?? slots.fast.sizes!;
        usd = Math.max(
          ...(await Promise.all(
            ASPECTS.map((a) => {
              const [w, h] = sizes[a];
              return cachedQuote(s.provider, `edit:${s.model}:${w}x${h}:${s.steps ?? ""}:${s.quality ?? ""}`, { op: "image-edit", params: { prompt: "quote", model: s.model, width: w, height: h, steps: s.steps, quality: s.quality } });
            }),
          )),
        );
      } else if (shape.op === "upscale") {
        usd = await cachedQuote(s.provider, `up:${s.model}:${width}x${height}:5:${s.scale ?? ""}`, { op: "upscale", params: { model: s.model, scale: s.scale, width, height, seconds: 5 } });
      } else {
        const v = slots["voice-en"];
        const frames = s.frames?.max ?? 241;
        const tts = await cachedQuote(v.provider, `voice:${v.model}:120`, { op: "voice", params: { text: "x".repeat(120), model: v.model, lang: "en-us", voice: "af_heart" } });
        const a2v = await cachedQuote(s.provider, `a2v:${s.model}:${width}x${height}:${frames}`, { op: "audio-sync", params: { prompt: "quote", model: s.model, width, height, frames, fps: s.fps ?? 24 } });
        usd = tts + a2v;
      }
      return priceOf(cfg, item, s.model, usd).credits;
    } catch {
      return cfg.fixed[item] ?? was; // the provider is down: the last number we showed
    }
  };
  const was = hit?.value.items ?? FALLBACK_ITEMS;
  const [fast5, premium5, premium10, talking, proImage, upscaleHd, edit] = await Promise.all([
    one("video.fast.5s", { op: "text-to-video", slot: "fast", seconds: 5 }, was.fast5),
    one("video.premium.5s", { op: "text-to-video", slot: "premium", seconds: 5 }, was.premium5),
    one("video.premium.10s", { op: "text-to-video", slot: "premium", seconds: 10 }, was.premium10),
    one("talking", { op: "talking", slot: "talking" }, was.talking),
    one("image.pro", { op: "image", slot: "image-pro" }, was.proImage),
    one("upscale.hd", { op: "upscale", slot: "upscale-hd" }, was.upscaleHd),
    one("edit", { op: "image-edit", slot: "edit" }, was.edit ?? FALLBACK_ITEMS.edit),
  ]);
  const value: PublicPricing = {
    creditUsd: 0.01,
    freeImagesPerDay: cfg.freeImagesPerDay,
    validityMonths: cfg.validityMonths,
    items: { fast5, premium5, premium10, talking, proImage, upscaleHd, edit },
    packs: cfg.packs,
    customMinUsd: cfg.customMinUsd,
    customMaxUsd: cfg.customMaxUsd,
    customTiers: cfg.customTiers,
  };
  if (round === (p2.__gtPublicPricingRound ?? 0)) p2.__gtPublicPricing = { value, at: Date.now() };
  return value;
}
