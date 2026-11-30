import "server-only";
import type { Prisma } from "@prisma/client";
import { adminLog, type Actor } from "./admin";
import { adminAlert } from "./adminAlert";
import { planJob, type JobRequest } from "./jobs";
import { EXPENSIVE_USD, RESERVE_USD } from "./headroom";
import { CENT_NET } from "./margin";
import { IMAGE_SIZES, framesFor, imageMenuItemFor, isImageItem, menuImageItem, menuItemFor, menuPriceItem, menuProblems, sizesOf, type CatalogLimits, type VideoMode } from "./menu";
import { liveMenu, liveSlots } from "./modelConfig";
import { SLOT_IDS, SLOT_INFO } from "./modelSlots";
import { usdCost } from "./money";
import { OpError } from "./opError";
import { livePricing, markupFor, priceOf, type PriceSource } from "./prices";
import { PRICE_ITEMS, itemCost } from "./pricing";
import { prisma } from "./prisma";
import { providerOf, type CatalogModel, type ProviderJob, type Quote } from "./providers";
import { basisOf, cachedQuote, withQuotes } from "./quotes";

// The daily price watch (#T1458, Patryk 12.11.2026: "musimy to raz dziennie mierzyć"). Once a day, and whenever an admin
// asks: what the platform lists (a new model, one withdrawn, one that changed), what it charges for everything sold here,
// what that makes in credits at our markup and what is kept of it, and what finished jobs were really billed against
// their quotes. One row a day, compared with the day before; what moved or needs a look becomes a flag.
//
// Everything is priced through the code that prices a job (planJob, itemCost), so a number here is the number a person
// is charged. The price questions are free at the platform and create no job.

const PROVIDER = "deapi";
export const BILLED_DAYS = 30;
const SAME = 0.005; // two costs within half a percent are the same cost
const UP_WARN = 0.05; // a cost that rose by this much is worth a look

export type WatchGroup = "video" | "image" | "extra" | "menu-video" | "menu-image";
export type WatchLevel = "alarm" | "warn" | "info";

export interface WatchModel {
  slug: string;
  name: string;
  types: string[];
  status: string | null;
  external: boolean;
  use: string[]; // where it runs here: "Fast video", "Menu: Seedance 2.5"
  ref: { what: string; usd: number; estimated: boolean; basis: string | null } | null; // one typical job, for a model that could go on the menu
}

export interface WatchLine {
  item: string; // the line on the price list: video.fast.5s, video.seedance.1080p.30s, image.gpt-image.edit
  label: string;
  group: WatchGroup;
  model: string;
  sold: boolean; // on sale to everyone today
  note?: string; // why not: "paused", "admins only"
  usd: number | null; // what the platform charges us; null when it gave no price
  estimated: boolean;
  basis: string | null;
  markup: number;
  credits: number | null;
  source: PriceSource | null;
  since: string | null; // the day this cost was first measured
  was: { usd: number; credits: number | null; estimated: boolean; basis: string | null; day: string } | null; // the same line the last time it had a price
  error?: string;
}

export interface WatchBilled {
  model: string;
  jobs: number; // finished
  settled: number; // of them, billed for good
  billedUsd: number;
  quotedUsd: number; // what the settled ones were quoted
  waiting: number; // finished, amount not final yet
  failedBilledUsd: number; // failed jobs the platform billed anyway
  paidJobs: number; // settled jobs people paid for
  paidCredits: number;
  paidBilledUsd: number;
  belowFloor: number; // paid jobs billed past the margin floor
}

export interface WatchRoom {
  balanceUsd: number | null;
  keyLimit: number | null;
  keyLeft: number | null;
  keyInterval: string | null;
  keyResetsAt: string | null;
}

export interface WatchData {
  v: 1;
  provider: string;
  models: WatchModel[] | null; // null: the platform's list could not be read
  lines: WatchLine[];
  billed: WatchBilled[];
  billedDays: number;
  room: WatchRoom;
  rules: { markup: number; marginFloor: number; centNet: { worst: number; best: number } };
  asked: number; // price questions put to the platform
  tookMs: number;
  incomplete?: boolean; // the platform did not answer for part of it: the daily run tries again
}

export interface WatchFlag {
  key: string; // what it is about: the same key the next day means "still so", not "again"
  level: WatchLevel;
  code: string;
  text: string;
  item?: string;
  model?: string;
  before?: number | string | null;
  after?: number | string | null;
  pct?: number;
  fresh: boolean; // not there the day before
}

export interface WatchRow {
  day: string; // YYYY-MM-DD, UTC
  takenAt: Date;
  trigger: string;
  data: WatchData;
  flags: WatchFlag[];
  alarms: number;
  warnings: number;
  changes: number;
}

// ─── Reading ───

const dayOf = (d: Date) => d.toISOString().slice(0, 10);
const asDay = (day: string) => new Date(`${day}T00:00:00.000Z`);
const isDay = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(asDay(v).getTime());

type Row = { day: Date; takenAt: Date; trigger: string; data: Prisma.JsonValue; flags: Prisma.JsonValue; alarms: number; warnings: number; changes: number };
const rowOf = (r: Row): WatchRow => ({ day: dayOf(r.day), takenAt: r.takenAt, trigger: r.trigger, data: r.data as unknown as WatchData, flags: r.flags as unknown as WatchFlag[], alarms: r.alarms, warnings: r.warnings, changes: r.changes });

/** One day's measurement, or the latest. Null when there is none. */
export async function watchOf(day?: string | null): Promise<WatchRow | null> {
  if (day && !isDay(day)) throw new OpError("day is a date: YYYY-MM-DD.");
  const r = day ? await prisma.priceWatch.findUnique({ where: { day: asDay(day) } }) : await prisma.priceWatch.findFirst({ orderBy: { day: "desc" } });
  return r ? rowOf(r) : null;
}

/** The days measured, newest first, with their counts and the flags that were new that day. */
export async function watchDays(days = 30) {
  const rows = await prisma.priceWatch.findMany({ orderBy: { day: "desc" }, take: days, select: { day: true, takenAt: true, trigger: true, alarms: true, warnings: true, changes: true, flags: true } });
  return rows.map((r) => ({
    day: dayOf(r.day),
    takenAt: r.takenAt,
    trigger: r.trigger,
    alarms: r.alarms,
    warnings: r.warnings,
    changes: r.changes,
    fresh: (r.flags as unknown as WatchFlag[]).filter((f) => f.fresh).map((f) => ({ level: f.level, code: f.code, text: f.text })),
  }));
}

/** For the menu's dot and the System page: when it last ran and how much needs a look. Cheap. */
export async function watchState() {
  const last = await prisma.priceWatch.findFirst({ orderBy: { day: "desc" }, select: { day: true, takenAt: true, alarms: true, warnings: true } });
  const hour = watchHour();
  return {
    daily: hour !== null,
    hourUtc: hour,
    last: last ? { day: dayOf(last.day), takenAt: last.takenAt, alarms: last.alarms, warnings: last.warnings } : null,
    // A day and a half without a measurement means the daily one is not running.
    stale: hour !== null && (!last || Date.now() - last.takenAt.getTime() > 36 * 3_600_000),
  };
}

// ─── When it runs ───

/**
 * The hour (UTC) of the daily measurement, or null when it does not run by itself. On by default at 04:00; a test stack
 * (DEAPI_BASE_URL set, which production never has) only measures when asked, unless PRICE_WATCH_HOUR_UTC says otherwise.
 */
export function watchHour(): number | null {
  const raw = process.env.PRICE_WATCH_HOUR_UTC;
  if (raw === "off") return null;
  if (raw !== undefined && raw !== "") {
    const h = Number(raw);
    return Number.isInteger(h) && h >= 0 && h <= 23 ? h : 4; // a mistyped hour must not switch the watch off
  }
  if (!process.env.DEAPI_API_KEY || process.env.DEAPI_BASE_URL) return null;
  return 4;
}

const g = globalThis as unknown as { __gtWatchBusy?: Promise<WatchRow> | null; __gtWatchLookAt?: number; __gtWatchRetryAt?: number; __gtWatchTries?: { day: string; n: number } };
const LOOK_EVERY_MS = 5 * 60_000;
const RETRY_AFTER_MS = 30 * 60_000;
const MOST_RETRIES = 6; // of a measurement with holes; after that the day keeps what it has

/**
 * Called from the job loop: measures once a day after the hour, when today has no row yet. A measurement with holes
 * (the platform gave no model list, or no price for a good part of what is sold) is kept, and tried again every half
 * hour a few times: a hole would otherwise stay for the day and hide a price that moved from the next day's comparison.
 * Never throws.
 */
export async function priceWatchDaily(): Promise<void> {
  const hour = watchHour();
  if (hour === null) return;
  const now = Date.now();
  if (now - (g.__gtWatchLookAt ?? 0) < LOOK_EVERY_MS || now < (g.__gtWatchRetryAt ?? 0)) return;
  g.__gtWatchLookAt = now;
  const at = new Date();
  if (at.getUTCHours() < hour) return;
  const today = dayOf(at);
  try {
    const has = await prisma.priceWatch.findUnique({ where: { day: asDay(today) }, select: { data: true } });
    if (has) {
      const tries = g.__gtWatchTries?.day === today ? g.__gtWatchTries.n : 0;
      if (!(has.data as { incomplete?: boolean } | null)?.incomplete || tries >= MOST_RETRIES) return;
      g.__gtWatchTries = { day: today, n: tries + 1 };
    }
    // The day is fixed here: a run that starts a moment before midnight still belongs to the day that asked for it.
    const row = await runPriceWatch("daily", undefined, { day: today });
    console.log(`[watch] ${row.day}: ${row.data.lines.length} prices, ${row.data.models?.length ?? "no"} models, ${row.alarms} alarms, ${row.warnings} warnings, ${row.changes} new${row.data.incomplete ? "; with holes, trying again in half an hour" : ""}`);
    if (row.data.incomplete) g.__gtWatchRetryAt = Date.now() + RETRY_AFTER_MS;
  } catch (e) {
    g.__gtWatchRetryAt = Date.now() + RETRY_AFTER_MS;
    console.warn("[watch] not measured, trying again in half an hour:", (e as Error).message);
  }
}

/** Measures now and keeps the result as today's row (a second run the same day replaces the first). One at a time. */
export function runPriceWatch(trigger: string, actor?: Actor, o: { reason?: string | null; day?: string } = {}): Promise<WatchRow> {
  if (g.__gtWatchBusy) return g.__gtWatchBusy;
  const run = measure(trigger, actor, o).finally(() => {
    if (g.__gtWatchBusy === run) g.__gtWatchBusy = null;
  });
  g.__gtWatchBusy = run;
  return run;
}

// ─── Measuring ───

async function measure(trigger: string, actor?: Actor, o: { reason?: string | null; day?: string } = {}): Promise<WatchRow> {
  const started = Date.now();
  const today = o.day ?? dayOf(new Date());
  const [slots, menu, pricing] = await Promise.all([liveSlots(), liveMenu(), livePricing()]);
  // The two weeks before today, newest first. "The day before" is the newest; but a line is compared with the last day it
  // HAD a price, and the list with the last list that was read: a hole in yesterday's measurement must not hide what moved.
  const earlier = (await prisma.priceWatch.findMany({ where: { day: { lt: asDay(today) } }, orderBy: { day: "desc" }, take: 14 })).map(rowOf);
  const before = earlier[0] ?? null;
  const listBefore = earlier.find((r) => r.data.models) ?? null;
  const lastPriced = (item: string) => {
    for (const r of earlier) {
      const l = r.data.lines.find((x) => x.item === item);
      if (l && l.usd !== null) return { line: l, day: r.day };
    }
    return null;
  };

  // One set of answers for the whole measurement: a shape asked twice (Fast 5 s is also the Animate price) is asked once.
  const share = new Map<string, Promise<Quote>>();
  const priced = <T,>(fn: () => Promise<T>) => withQuotes(fn, { fresh: true, share });
  // The platform sometimes drops one answer in a hundred: a second try before a line goes without a price.
  const twice = async <T,>(fn: () => Promise<T>): Promise<T> => {
    try {
      return await fn();
    } catch {
      await new Promise((r) => setTimeout(r, 1500));
      return fn();
    }
  };

  // What is sold: the price list's lines, then every cell of the menu.
  const jobs: (() => Promise<WatchLine>)[] = [];
  for (const it of PRICE_ITEMS) {
    const s = slots[it.slot];
    const base = { item: it.id, label: it.label, group: (it.id.startsWith("image") ? "image" : it.id.startsWith("upscale") ? "extra" : "video") as WatchGroup, model: s.model, sold: s.enabled, ...(s.enabled ? {} : { note: "paused" }), markup: markupFor(pricing, s.model), since: null, was: null };
    jobs.push(async () => {
      try {
        const { value, quotes } = await twice(() => priced(() => itemCost(it.id, slots)));
        const price = priceOf(pricing, it.id, value.model, value.usd);
        return { ...base, model: value.model, usd: value.usd, ...basisOf(quotes), credits: price.credits, source: price.source };
      } catch (e) {
        return { ...base, usd: null, estimated: false, basis: null, credits: null, source: null, error: reasonOf(e) };
      }
    });
  }
  for (const m of menu) {
    const one = [{ ...m, enabled: true, audience: "everyone" as const }]; // a paused or admins-only entry is still measured
    const sold = m.enabled && m.audience === "everyone";
    const base = { model: m.model, sold, ...(sold ? {} : { note: m.enabled ? "admins only" : "paused" }), markup: markupFor(pricing, m.model, m.markup), since: null, was: null };
    const cell = (item: string, label: string, group: WatchGroup, body: JobRequest) =>
      jobs.push(async () => {
        try {
          const { value, quotes } = await twice(() => priced(() => planJob("anonymous", body, { resolveInputs: false, menu: one })));
          if (!value.ok) return { ...base, item, label, group, usd: null, estimated: false, basis: null, credits: null, source: null, error: value.error };
          return { ...base, item, label, group, usd: value.plan.usd, ...basisOf(quotes), credits: value.plan.credits, source: value.plan.priceSource };
        } catch (e) {
          return { ...base, item, label, group, usd: null, estimated: false, basis: null, credits: null, source: null, error: reasonOf(e) };
        }
      });
    if (isImageItem(m)) {
      // A quote reads no files: one made-up picture id prices an edit.
      for (const mode of m.modes) cell(menuImageItem(m.id, mode === "edit"), `${m.label}, ${mode === "edit" ? "edit" : "picture"}`, "menu-image", { kind: "image", model: m.id, aspect: "9:16", ...(mode === "edit" ? { imageUploadIds: ["quote"] } : {}) });
      continue;
    }
    const mode: VideoMode = m.modes.includes("text") ? "text" : (m.modes[0] as VideoMode);
    const kind = mode === "text" ? "text-to-video" : "image-to-video";
    for (const resolution of m.resolutions) for (const seconds of m.lengths) cell(menuPriceItem(mode, m.id, resolution, seconds), `${m.label}, ${resolution}, ${seconds} s`, "menu-video", { kind, model: m.id, resolution, seconds, aspect: "9:16" });
    // Animating a photo is priced apart at the platform: one cell of it, so a change there shows too.
    if (mode === "text" && m.modes.includes("animate") && m.resolutions.length && m.lengths.length)
      cell(menuPriceItem("animate", m.id, m.resolutions[0], m.lengths[0]), `${m.label}, animate, ${m.resolutions[0]}, ${m.lengths[0]} s`, "menu-video", { kind: "image-to-video", model: m.id, resolution: m.resolutions[0], seconds: m.lengths[0], aspect: "9:16" });
  }
  const lines = await pool(jobs, 3);
  const fresh = new Set<string>(); // lines that were on no earlier day's list at all
  for (const l of lines) {
    const prev = lastPriced(l.item);
    l.was = prev ? { usd: prev.line.usd!, credits: prev.line.credits, estimated: prev.line.estimated, basis: prev.line.basis, day: prev.day } : null;
    l.since = l.usd === null ? null : prev && same(prev.line.usd!, l.usd) ? (prev.line.since ?? prev.day) : today;
    if (before && !earlier.some((r) => r.data.lines.some((x) => x.item === l.item))) fresh.add(l.item);
  }

  // The platform's list, with where each model runs here and what one typical job on it costs.
  const uses = new Map<string, string[]>();
  const use = (slug: string, where: string) => uses.set(slug, [...(uses.get(slug) ?? []), where]);
  for (const id of SLOT_IDS) if (slots[id].provider === PROVIDER) use(slots[id].model, `${SLOT_INFO[id].label}${slots[id].enabled ? "" : " (paused)"}`);
  for (const m of menu) if (m.provider === PROVIDER) use(m.model, `Menu: ${m.label}${!m.enabled ? " (paused)" : m.audience === "admins" ? " (admins only)" : ""}`);
  let models: WatchModel[] | null = null;
  let listError: string | null = null;
  try {
    const list = await twice(() => providerOf(PROVIDER).listModels());
    if (!list.length) throw new Error("the platform returned no models");
    models = await pool(
      list.map((m) => async (): Promise<WatchModel> => {
        const ref = await referenceCost(m, priced).catch(() => null);
        return { slug: m.slug, name: m.name, types: [...m.types].sort(), status: m.status, external: m.external, use: uses.get(m.slug) ?? [], ref };
      }),
      3,
    );
    models.sort((a, b) => a.slug.localeCompare(b.slug));
  } catch (e) {
    listError = reasonOf(e);
  }

  const [billed, room] = await Promise.all([billedByModel(pricing.marginFloor), roomNow()]);
  // Holes: no model list, or no price for more than a tenth of what is on sale (one model the platform has no price for
  // is a finding, not a hole).
  const onSale = lines.filter((l) => l.sold);
  const unpriced = onSale.filter((l) => l.usd === null).length;
  const incomplete = !models || unpriced > Math.max(1, Math.floor(onSale.length / 10));
  const data: WatchData = { v: 1, provider: PROVIDER, models, lines, billed, billedDays: BILLED_DAYS, room, rules: { markup: pricing.markup, marginFloor: pricing.marginFloor, centNet: CENT_NET }, asked: share.size, tookMs: Date.now() - started, ...(incomplete ? { incomplete } : {}) };

  // A measurement where the platform answered nothing is not a measurement: no row, and the loop tries again.
  if (!lines.some((l) => l.usd !== null) && !models) throw new OpError("The platform gave no prices and no model list. Nothing was kept.", 502);

  const flags = flagsOf(data, before, listBefore, listError, uses, fresh);
  const count = (level: WatchLevel) => flags.filter((f) => f.level === level).length;
  const fields = { takenAt: new Date(), trigger, data: data as unknown as Prisma.InputJsonValue, flags: flags as unknown as Prisma.InputJsonValue, alarms: count("alarm"), warnings: count("warn"), changes: flags.filter((f) => f.fresh).length };
  // What an earlier run today already said is not said again: "new" is against yesterday, so a second run finds the same.
  const mine = await prisma.priceWatch.findUnique({ where: { day: asDay(today) }, select: { flags: true } });
  const said = new Set(((mine?.flags ?? []) as unknown as WatchFlag[]).filter((f) => f.fresh && f.level !== "info").map((f) => f.key));
  const saved = await prisma.priceWatch.upsert({ where: { day: asDay(today) }, create: { day: asDay(today), ...fields }, update: fields });
  const row = rowOf(saved);

  if (actor) await adminLog(actor, "watch.run", today, { alarms: row.alarms, warnings: row.warnings, changes: row.changes, asked: data.asked, ...(incomplete ? { incomplete } : {}) }, { reason: o.reason });
  // What is new and serious goes out at once; the rest waits on the Price watch page.
  const loud = flags.filter((f) => f.fresh && f.level !== "info" && !said.has(f.key));
  if (loud.length) await adminAlert(`Price watch ${today}: ${loud.length === 1 ? loud[0].text : `${loud.length} things need a look. First: ${loud[0].text}`}`);
  return row;
}

const reasonOf = (e: unknown) => String((e as Error)?.message ?? e).slice(0, 200);
const same = (a: number, b: number) => (a === b ? true : Math.abs(a - b) <= SAME * Math.max(Math.abs(a), Math.abs(b)));

/** Runs the jobs a few at a time and keeps their order. */
async function pool<T>(jobs: (() => Promise<T>)[], width: number): Promise<T[]> {
  const out: T[] = new Array(jobs.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(width, jobs.length) }, async () => {
      while (next < jobs.length) {
        const i = next++;
        out[i] = await jobs[i]();
      }
    }),
  );
  return out;
}

/**
 * What one typical job costs on a model that could go on the menu: the shortest clip at the lowest resolution the menu
 * would offer, or one picture, in 9:16. Null for the other kinds of model, or when the platform has no price for it.
 * The shapes are the menu's own, so a model already on the menu is not asked about twice.
 */
async function referenceCost(m: CatalogModel, priced: <T>(fn: () => Promise<T>) => Promise<{ value: T; quotes: Quote[] }>): Promise<WatchModel["ref"]> {
  const row: CatalogLimits = { types: m.types, limits: m.limits as CatalogLimits["limits"], features: m.features as CatalogLimits["features"] };
  const D = (m.defaults ?? {}) as Record<string, unknown>;
  const n = (k: string) => (typeof D[k] === "number" ? (D[k] as number) : null);
  let key: string;
  let job: ProviderJob;
  let what: string;
  if (m.types.includes("txt2video") || m.types.includes("img2video")) {
    const it = menuItemFor(PROVIDER, m.slug, m.name, row);
    const op = m.types.includes("txt2video") ? "text-to-video" : "animation";
    let width: number, height: number, frames: number;
    if (it.lengths.length && it.resolutions.length) {
      [width, height] = sizesOf(it, it.resolutions[0])["9:16"];
      frames = framesFor(it.lengths[0], it.fps);
      what = `${it.lengths[0]} s, ${it.resolutions[0]}`;
    } else if (n("width") && n("height") && n("frames")) {
      // None of the menu's lengths or sizes fit this model: what the platform itself calls its default job.
      [width, height, frames] = [n("width")!, n("height")!, n("frames")!];
      what = `${Math.max(1, Math.round((frames - 1) / (n("fps") ?? it.fps)))} s, ${width}×${height}`;
    } else return null;
    key = `${op}:${m.slug}:${width}x${height}:${frames}`;
    job = { op, params: { prompt: "quote", model: m.slug, width, height, frames, fps: n("fps") ?? it.fps } };
  } else if (m.types.includes("txt2img") || m.types.includes("img2img")) {
    const it = imageMenuItemFor(PROVIDER, m.slug, m.name, row);
    const edit = !m.types.includes("txt2img");
    const misfit = menuProblems({ ...it, label: it.label || m.slug }, row).some((p) => p.includes("is outside what") || p.includes("picks the size"));
    let [width, height] = IMAGE_SIZES["9:16"];
    what = edit ? "one edit" : "one picture";
    if (misfit) {
      if (!n("width") || !n("height")) return null;
      [width, height] = [n("width")!, n("height")!];
      what += `, ${width}×${height}`;
    }
    if (it.quality) what += `, ${it.quality}`;
    key = `${edit ? "edit" : "img"}:${m.slug}:${width}x${height}:${it.steps ?? ""}:${it.quality ?? ""}`;
    job = { op: edit ? "image-edit" : "image", params: { prompt: "quote", model: m.slug, width, height, steps: it.steps, quality: it.quality } };
  } else return null;
  const { value, quotes } = await priced(() => cachedQuote(PROVIDER, key, job));
  return { what, usd: value, ...basisOf(quotes) };
}

/** What finished jobs of the last 30 days were billed against what they were quoted, per model. */
async function billedByModel(marginFloor: number): Promise<WatchBilled[]> {
  const rows = await prisma.$queryRaw<
    { model: string; jobs: bigint; settled: bigint; billed: number; quoted: number; waiting: bigint; failed_billed: number; paid_jobs: bigint; paid_credits: bigint; paid_billed: number; below: bigint }[]
  >`
    SELECT model,
      count(*) FILTER (WHERE status = 'DONE') AS jobs,
      count(*) FILTER (WHERE status = 'DONE' AND "costFinal") AS settled,
      coalesce(sum("costUsd") FILTER (WHERE status = 'DONE' AND "costFinal"), 0)::float AS billed,
      coalesce(sum(coalesce("quotedUsd", "costUsd")) FILTER (WHERE status = 'DONE' AND "costFinal"), 0)::float AS quoted,
      count(*) FILTER (WHERE status = 'DONE' AND NOT "costFinal") AS waiting,
      coalesce(sum("costUsd") FILTER (WHERE status = 'FAILED' AND "costFinal" AND "costUsd" > 0), 0)::float AS failed_billed,
      count(*) FILTER (WHERE status = 'DONE' AND "costFinal" AND credits > 0 AND NOT free AND platform <> 'sample' AND "retryOf" IS NULL) AS paid_jobs,
      coalesce(sum(credits) FILTER (WHERE status = 'DONE' AND "costFinal" AND credits > 0 AND NOT free AND platform <> 'sample' AND "retryOf" IS NULL), 0) AS paid_credits,
      coalesce(sum("costUsd") FILTER (WHERE status = 'DONE' AND "costFinal" AND credits > 0 AND NOT free AND platform <> 'sample' AND "retryOf" IS NULL), 0)::float AS paid_billed,
      count(*) FILTER (WHERE status = 'DONE' AND "costFinal" AND credits > 0 AND NOT free AND platform <> 'sample' AND "retryOf" IS NULL AND "costUsd" * ${marginFloor}::float > credits / 100.0) AS below
    FROM "Generation"
    WHERE "createdAt" >= now() - make_interval(days => ${BILLED_DAYS}::int) AND status IN ('DONE', 'FAILED')
    GROUP BY model
    ORDER BY billed DESC, model`;
  return rows.map((r) => ({
    model: r.model,
    jobs: Number(r.jobs),
    settled: Number(r.settled),
    billedUsd: r.billed,
    quotedUsd: r.quoted,
    waiting: Number(r.waiting),
    failedBilledUsd: r.failed_billed,
    paidJobs: Number(r.paid_jobs),
    paidCredits: Number(r.paid_credits),
    paidBilledUsd: r.paid_billed,
    belowFloor: Number(r.below),
  }));
}

async function roomNow(): Promise<WatchRoom> {
  const p = providerOf(PROVIDER);
  const [balance, key] = await Promise.all([p.balance ? p.balance().catch(() => null) : null, p.keyLimit ? p.keyLimit().catch(() => null) : null]);
  return { balanceUsd: balance, keyLimit: key?.limit ?? null, keyLeft: key?.left ?? null, keyInterval: key?.interval ?? null, keyResetsAt: key?.resetsAt ?? null };
}

// ─── What changed, and what needs a look ───

/** Kept of the price in the worst case (an EU buyer of the biggest pack) and the best (lib/margin.ts). */
export const keptOf = (usd: number, credits: number, net: number) => (credits > 0 ? 1 - usd / ((credits / 100) * net) : null);
const pc = (v: number) => `${v < 0 ? "−" : ""}${Math.abs(Math.round(v * 100))}%`;
const BASIS_WORDS: Record<string, string> = {
  price_matrix: "the platform's table",
  request_params: "what jobs with the same fields were billed",
  model_history: "the model's past jobs, whatever their size",
  model_default: "the model's fallback price, while it has no jobs behind it",
  estimate: "an estimate",
};
export const basisWords = (basis: string | null) => (basis ? basis.split(" + ").map((b) => BASIS_WORDS[b] ?? b).join(" and ") : "an exact price");

function flagsOf(data: WatchData, before: WatchRow | null, listBefore: WatchRow | null, listError: string | null, uses: Map<string, string[]>, newLines: Set<string>): WatchFlag[] {
  const out: Omit<WatchFlag, "fresh">[] = [];
  const event = new Set<string>(); // something that happened between two days: new by nature
  const add = (f: Omit<WatchFlag, "fresh" | "key"> & { key?: string }, happened = false) => {
    const key = f.key ?? `${f.code}:${f.item ?? f.model ?? ""}`;
    out.push({ ...f, key });
    if (happened) event.add(key);
  };
  const { marginFloor, centNet } = data.rules;

  // The platform's list.
  if (listError) add({ level: "warn", code: "list.failed", text: `The platform's model list could not be read: ${listError}` });
  if (data.models && listBefore?.data.models) {
    const old = new Map(listBefore.data.models.map((m) => [m.slug, m]));
    const now = new Map(data.models.map((m) => [m.slug, m]));
    for (const m of data.models) {
      const was = old.get(m.slug);
      const kinds = doesWords(m.types);
      if (!was) {
        add({ level: "info", code: "catalog.new", model: m.slug, text: `New at the platform: ${m.name} (${m.slug}), for ${kinds || "nothing we know"}${m.ref ? `. ${cap(m.ref.what)} is quoted ${usdCost(m.ref.usd)}${m.ref.estimated ? ", an estimate" : ""}` : ""}.` }, true);
        continue;
      }
      const used = m.use.length > 0;
      if ((was.status ?? "") !== (m.status ?? ""))
        add({ level: used ? "warn" : "info", code: "catalog.status", model: m.slug, before: was.status, after: m.status, text: `${m.name} (${m.slug}) went from ${was.status ?? "no status"} to ${m.status ?? "no status"}${used ? `. It runs ${m.use.join(", ")}` : ""}.` }, true);
      if (was.types.join(",") !== m.types.join(","))
        add({ level: used ? "warn" : "info", code: "catalog.types", model: m.slug, before: was.types.join(", "), after: m.types.join(", "), text: `${m.name} (${m.slug}) is now for ${kinds || "nothing"}; it was for ${doesWords(was.types) || "nothing"}${used ? `. It runs ${m.use.join(", ")}` : ""}.` }, true);
      if (!used && was.ref && m.ref && !same(was.ref.usd, m.ref.usd) && was.ref.what === m.ref.what)
        add({ level: "info", code: "catalog.cost", model: m.slug, before: was.ref.usd, after: m.ref.usd, pct: m.ref.usd / was.ref.usd - 1, text: `${m.name}, not sold here: ${m.ref.what} went from ${usdCost(was.ref.usd)} to ${usdCost(m.ref.usd)}.` }, true);
    }
    for (const was of listBefore.data.models) {
      if (now.has(was.slug)) continue;
      // Where it runs is read from today's settings, not from the old row.
      const runs = uses.get(was.slug) ?? [];
      add({ level: runs.length ? "alarm" : "info", code: "catalog.gone", model: was.slug, text: `The platform no longer lists ${was.name} (${was.slug})${runs.length ? `. It runs ${runs.join(", ")}: that stops working` : ""}.` }, true);
    }
  }

  // What is sold. A platform price that moved: one model's lines usually move together (it charges by the second), so
  // they are told as one thing; a line that moved alone is told alone.
  // (A cost of zero on either side has no percent to speak of, and deAPI's zero estimates are refused before they get here.)
  const moves = data.lines.filter((l) => l.usd !== null && l.usd > 0 && l.was && l.was.usd > 0 && !same(l.was.usd, l.usd));
  // When yesterday had no price for the line, the comparison is with the last day that had one: said, so the dates add up.
  const since = (l: WatchLine) => (before && l.was!.day !== before.day ? ` (its last price, on ${l.was!.day})` : "");
  const basisNow = (l: WatchLine) => (l.estimated ? `an estimate from ${basisWords(l.basis)}` : "an exact price");
  const basisWas = (l: WatchLine) => (l.was!.estimated ? `from ${basisWords(l.was!.basis)}` : "exact");
  const creditsSay = (l: WatchLine) => (l.was!.credits === l.credits ? `${l.credits} credits, as before` : `${l.credits} credits instead of ${l.was!.credits ?? "?"}`);
  const told = new Set<string>();
  for (const model of new Set(moves.map((l) => l.model))) {
    for (const up of [true, false]) {
      const group = moves.filter((l) => l.model === model && l.usd! > l.was!.usd === up);
      const pcts = group.map((l) => l.usd! / l.was!.usd - 1);
      if (group.length < 3 || Math.max(...pcts) - Math.min(...pcts) > 0.01) continue;
      const pct = pcts.reduce((a, b) => a + b, 0) / pcts.length;
      const all = data.lines.filter((l) => l.model === model && l.usd !== null).length;
      // A menu model's lines all start with its name ("Seedance 2.5, 720p, 5 s"); a place's lines don't, so the slug stands for them.
      const names = new Set(group.map((l) => l.label.split(",")[0]));
      const name = names.size === 1 ? [...names][0] : model;
      const eg = group[0];
      const sold = group.some((l) => l.sold);
      add(
        {
          level: up && pct >= UP_WARN && sold ? "warn" : "info",
          code: up ? "cost.up" : "cost.down",
          key: `${up ? "cost.up" : "cost.down"}:${model}`,
          model,
          pct,
          text: `${name}: the platform's price went ${up ? "up" : "down"} ${pc(Math.abs(pct))} on ${group.length === all ? `all ${all} prices measured` : `${group.length} of its ${all} prices`}. ${eg.label.slice(name === model ? 0 : name.length + 2) || eg.label}: from ${usdCost(eg.was!.usd)}${since(eg)} to ${usdCost(eg.usd!)}, here ${creditsSay(eg)}.${eg.was!.basis !== eg.basis ? ` It is now ${basisNow(eg)}; it was ${basisWas(eg)}.` : ""}`,
        },
        true,
      );
      for (const l of group) told.add(l.item);
    }
  }
  for (const l of data.lines) {
    const was = l.was;
    if (l.usd === null || l.credits === null) {
      add({ level: l.sold ? "warn" : "info", code: "cost.none", item: l.item, model: l.model, text: `No price for ${l.label} today: ${l.error ?? "the platform did not answer"}.` });
      continue;
    }
    if (newLines.has(l.item)) add({ level: "info", code: "line.new", item: l.item, model: l.model, after: l.credits, text: `${l.label} is measured from today: ${usdCost(l.usd)} at the platform, ${l.credits} credits here.` }, true);
    if (told.has(l.item)) {
      // said with its model, above
    } else if (was && was.usd > 0 && l.usd > 0 && !same(was.usd, l.usd)) {
      const up = l.usd > was.usd;
      const pct = l.usd / was.usd - 1;
      add(
        {
          level: up && pct >= UP_WARN && l.sold ? "warn" : "info",
          code: up ? "cost.up" : "cost.down",
          item: l.item,
          model: l.model,
          before: was.usd,
          after: l.usd,
          pct,
          text: `${l.label}: the platform's price went ${up ? "up" : "down"} ${pc(Math.abs(pct))}, from ${usdCost(was.usd)}${since(l)} to ${usdCost(l.usd)}. Here it costs ${creditsSay(l)}.${was.basis !== l.basis ? ` It is now ${basisNow(l)}; it was ${basisWas(l)}.` : ""}`,
        },
        true,
      );
    } else if (was && was.credits !== null && was.credits !== l.credits)
      add({ level: "info", code: "price.changed", item: l.item, model: l.model, before: was.credits, after: l.credits, text: `${l.label} costs ${l.credits} credits instead of ${was.credits}, at the same platform price (${usdCost(l.usd)}): the markup or a fixed price changed.` }, true);
    else if (was && was.basis !== l.basis)
      add({ level: "info", code: "basis.changed", item: l.item, model: l.model, before: was.basis, after: l.basis, text: `${l.label}: the platform's price (${usdCost(l.usd)}) is now ${basisNow(l)}; it was ${basisWas(l)}.` }, true);

    // The margin, on what people can buy today.
    if (!l.sold) continue;
    const worst = keptOf(l.usd, l.credits, centNet.worst)!;
    if (l.source === "below-floor") add({ level: "alarm", code: "margin.fixed", item: l.item, model: l.model, text: `${l.label}: its fixed price is below the margin floor at today's cost of ${usdCost(l.usd)}, so it is charged ${l.credits} credits from the markup. Set a new fixed price or take it off.` });
    else if (l.credits / 100 < l.usd * marginFloor - 1e-9) add({ level: "alarm", code: "margin.floor", item: l.item, model: l.model, text: `${l.label} sells at ${l.credits} credits for a cost of ${usdCost(l.usd)}: below the margin floor of ×${marginFloor}.` });
    if (worst < 0) add({ level: "alarm", code: "margin.loss", item: l.item, model: l.model, pct: worst, text: `${l.label} loses money on a buyer in the EU with the biggest pack: ${l.credits} credits bring in ${usdCost((l.credits / 100) * centNet.worst)} against a cost of ${usdCost(l.usd)}.` });
    else if (worst < 0.1) add({ level: "warn", code: "margin.thin", item: l.item, model: l.model, pct: worst, text: `${l.label} keeps only ${pc(worst)} in the worst case (${l.credits} credits, cost ${usdCost(l.usd)}).` });
    // Not wrong by itself, so not a warning: what would be wrong is a bill above the quote, and that is an alarm of its own below.
    if (l.basis?.includes("model_history") || l.basis?.includes("model_default"))
      add({ level: "info", code: "basis.history", item: l.item, model: l.model, text: `${l.label}: the platform's price (${usdCost(l.usd)}) comes from ${l.basis.includes("model_default") ? "the model's fallback price" : "the model's past jobs"}, the same whatever the size and quality. Billed against quoted, below, says how close it is.` });
  }
  if (before)
    for (const was of before.data.lines)
      if (!data.lines.some((l) => l.item === was.item)) add({ level: "info", code: "line.gone", item: was.item, model: was.model, text: `${was.label} is no longer on sale or measured.` }, true);

  // What jobs were really billed.
  for (const b of data.billed) {
    if (b.settled > 0 && b.quotedUsd > 0 && b.billedUsd > b.quotedUsd * 1.1 && b.billedUsd - b.quotedUsd > 0.01)
      add({ level: "alarm", code: "billed.over", model: b.model, pct: b.billedUsd / b.quotedUsd - 1, before: b.quotedUsd, after: b.billedUsd, text: `${b.model} was billed ${usdCost(b.billedUsd)} for ${b.settled} job${b.settled === 1 ? "" : "s"} quoted ${usdCost(b.quotedUsd)} in ${data.billedDays} days: ${pc(b.billedUsd / b.quotedUsd - 1)} over. Prices are made from the quote, so its margin is thinner than it looks.` });
    if (b.belowFloor > 0) add({ level: "alarm", code: "billed.floor", model: b.model, after: b.belowFloor, text: `${b.belowFloor} paid job${b.belowFloor === 1 ? "" : "s"} on ${b.model} ${b.belowFloor === 1 ? "was" : "were"} billed more than the margin floor (×${marginFloor}) allows for the price. See System for the worst.` });
    if (b.failedBilledUsd > 0.005) add({ level: "warn", code: "billed.failed", model: b.model, after: b.failedBilledUsd, text: `Failed jobs on ${b.model} were still billed ${usdCost(b.failedBilledUsd)} by the platform in ${data.billedDays} days. People got their credits back.` });
    if (b.settled >= 3 && b.quotedUsd > 0.01 && b.billedUsd < b.quotedUsd * 0.5)
      add({ level: "info", code: "billed.under", model: b.model, pct: b.billedUsd / b.quotedUsd - 1, before: b.quotedUsd, after: b.billedUsd, text: `${b.model} is billed far less than quoted: ${usdCost(b.billedUsd)} for ${b.settled} jobs quoted ${usdCost(b.quotedUsd)}. Its price here could be lower.` });
  }

  // Room at the platform: the balance and what is left of our key's limit, the smaller of the two (lib/headroom.ts). A job
  // of $0.50 and more must leave the reserve, so the dear models are the first to be refused.
  const { balanceUsd, keyLimit, keyLeft } = data.room;
  const rooms = [balanceUsd, keyLimit === null ? null : keyLeft].filter((x): x is number => typeof x === "number");
  if (rooms.length) {
    const left = Math.min(...rooms);
    const which = balanceUsd !== null && left === balanceUsd ? `the balance is ${usdCost(balanceUsd)}` : `our key can spend ${usdCost(left)} more of its ${usdCost(keyLimit!)}${data.room.keyInterval && data.room.keyInterval !== "none" ? ` ${data.room.keyInterval}` : ""} limit${data.room.keyResetsAt ? ` (it resets ${data.room.keyResetsAt.slice(0, 10)})` : ""}`;
    const fix = balanceUsd !== null && left === balanceUsd ? "Top up the balance." : "Raise the key's limit in the platform's dashboard.";
    const dear = data.lines.filter((l) => l.sold && l.usd !== null && l.usd >= EXPENSIVE_USD).sort((a, b) => b.usd! - a.usd!);
    const dearest = dear[0];
    const cheapest = dear[dear.length - 1];
    if (cheapest && left < cheapest.usd! + RESERVE_USD)
      add({ level: "alarm", code: "room.low", key: "room", after: left, text: `At the platform ${which}. Every job of ${usdCost(EXPENSIVE_USD)} and more is refused (it must leave ${usdCost(RESERVE_USD)}): ${[...new Set(dear.map((l) => l.label.split(",")[0]))].join(", ")} do not run. ${fix}` });
    else if (dearest && left < dearest.usd! + RESERVE_USD)
      add({ level: "warn", code: "room.dearest", key: "room", after: left, text: `At the platform ${which}. The dearest job on sale, ${dearest.label} at ${usdCost(dearest.usd!)}, must leave ${usdCost(RESERVE_USD)} and is refused until there is more. ${fix}` });
    else if (!dear.length && left < RESERVE_USD) add({ level: "warn", code: "room.low", key: "room", after: left, text: `At the platform ${which}. ${fix}` });
  }

  const had = new Set((before?.flags ?? []).map((f) => f.key));
  const order: Record<WatchLevel, number> = { alarm: 0, warn: 1, info: 2 };
  return out
    .map((f) => ({ ...f, fresh: event.has(f.key) || !had.has(f.key) })) // the first measurement ever: everything it finds is new
    .sort((a, b) => order[a.level] - order[b.level] || Number(b.fresh) - Number(a.fresh));
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// The platform's kinds of job, in words.
const DOES: Record<string, string> = {
  txt2video: "video from text",
  img2video: "video from a photo",
  audio2video: "talking video",
  txt2img: "pictures",
  img2img: "picture edits",
  "img-upscale": "picture upscaling",
  "img-rmbg": "background removal",
  img2txt: "reading pictures",
  "vid-upscale": "video upscaling",
  txt2audio: "voices",
  txt2music: "music",
  txt2embedding: "embeddings",
  audio2text: "transcription",
  video2text: "transcription",
  audio_file2text: "transcription",
  video_file2text: "transcription",
  video2desc: "video description",
  video_file2desc: "video description",
};
export const doesWords = (types: string[]) => [...new Set(types.map((t) => DOES[t] ?? t))].join(", ");
