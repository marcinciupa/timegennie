import "server-only";
import type { Generation, Prisma } from "@prisma/client";
import { adminAlert } from "./adminAlert";
import { DeapiError, type JobStatus } from "./deapi";
import { usdCost } from "./money";
import { livePricing } from "./prices";
import { prisma } from "./prisma";
import { providerOf } from "./providers";

// What a job really cost us. The quote makes the price; once a job is done or failed the platform says what it billed
// (0 after a refund). Our own fleet knows it at once. External models (Seedance, Kling, GPT Image and the like) report the
// estimate from the start and settle later under the same id, so those are read again until the amount is final.
// costUsd takes the billed amount, so every total in the panel counts it; quotedUsd keeps the quote next to it.

const SETTLE_EVERY_MS = 60_000; // how often the loop looks for jobs to read again
const SETTLE_WAIT_MS = 10 * 60_000; // between two reads of the same job
const SETTLE_FOR_MS = 7 * 86_400_000; // after this the last amount we have stays
const SETTLE_PER_ROUND = 10;

type Price = JobStatus["price"];
type Job = Pick<Generation, "id" | "costUsd" | "quotedUsd" | "credits" | "free" | "platform" | "retryOf" | "model" | "inputs">;

/** A talking photo pays for its voice first; the poller notes that part when it starts the video. */
interface VoiceCost {
  usd: number;
  estimated: boolean;
}
const voiceOf = (inputs: Prisma.JsonValue): VoiceCost | null => {
  const v = (inputs as { voiceCost?: VoiceCost } | null)?.voiceCost;
  return v && typeof v.usd === "number" ? v : null;
};

const known = (p: Price): p is NonNullable<Price> => !!p && typeof p.amount === "number" && Number.isFinite(p.amount) && p.amount >= 0;

/** The voice's part, to keep in the job's inputs until the video is done. */
export function voiceCostInputs(inputs: Prisma.JsonValue, p: Price): Prisma.InputJsonValue | undefined {
  if (!known(p)) return undefined;
  return { ...((inputs ?? {}) as Record<string, unknown>), voiceCost: { usd: p.amount, estimated: !!p.is_estimated } } as Prisma.InputJsonValue;
}

/** The fields to write when the platform reports a price for the job's current request. Nothing when it reports none. */
export function costFields(g: Job, p: Price) {
  if (!known(p)) return null;
  const voice = voiceOf(g.inputs);
  return {
    costUsd: p.amount + (voice?.usd ?? 0),
    quotedUsd: g.quotedUsd ?? g.costUsd,
    costFinal: !p.is_estimated && !voice?.estimated,
    costAt: new Date(),
  };
}

/** Writes the price the platform reported for a finished or failed job, and checks it against what the job charged. */
export async function noteCost(g: Job, p: Price): Promise<void> {
  const f = costFields(g, p);
  if (!f) return;
  await prisma.generation.update({ where: { id: g.id }, data: f });
  if (f.costFinal) await checkFloor(g, f.costUsd);
}

// ─── Jobs that cost more than their price allows ───

const g2 = globalThis as unknown as { __gtCostAlerts?: Map<string, number>; __gtSettleAt?: number };
const alerted = (g2.__gtCostAlerts ??= new Map());

/** A paid job whose billed cost breaks the margin floor: the price of that model needs a look. At most one alert an hour per model. */
async function checkFloor(g: Job, costUsd: number) {
  if (g.free || g.credits <= 0 || g.platform === "sample" || g.retryOf) return;
  const { marginFloor } = await livePricing();
  const charged = g.credits / 100;
  if (costUsd * marginFloor <= charged) return;
  const last = alerted.get(g.model) ?? 0;
  if (Date.now() - last < 3_600_000) return;
  alerted.set(g.model, Date.now());
  await adminAlert(`A job on ${g.model} was billed ${usdCost(costUsd)} and charged ${g.credits} credits (${usdCost(charged)}), below the margin floor of ×${marginFloor}. Job ${g.id}. Check the price of ${g.model}.`);
}

// ─── Reading estimates again until they settle ───

/** Called from the job loop: at most once a minute, a few jobs whose amount is not final yet. */
export async function settleCosts(): Promise<void> {
  if (Date.now() - (g2.__gtSettleAt ?? 0) < SETTLE_EVERY_MS) return;
  g2.__gtSettleAt = Date.now();
  const rows = await prisma.generation.findMany({
    where: {
      costFinal: false,
      requestId: { not: null },
      status: { in: ["DONE", "FAILED"] },
      finishedAt: { gte: new Date(Date.now() - SETTLE_FOR_MS) },
      OR: [{ costAt: null }, { costAt: { lt: new Date(Date.now() - SETTLE_WAIT_MS) } }],
    },
    orderBy: { finishedAt: "asc" },
    take: SETTLE_PER_ROUND,
  });
  for (const g of rows) {
    try {
      const j = await providerOf(g.provider).getJob(g.requestId!);
      if (known(j.price)) await noteCost(g, j.price);
      else await prisma.generation.update({ where: { id: g.id }, data: { costAt: new Date() } }); // no amount yet: ask again after the wait
    } catch (e) {
      // The platform no longer knows the job, or did not answer: ask again after the wait, and give up after SETTLE_FOR_MS.
      if (!(e instanceof DeapiError && e.status === 404)) console.warn(`[cost] ${g.id}:`, (e as Error).message);
      await prisma.generation.update({ where: { id: g.id }, data: { costAt: new Date() } }).catch(() => {});
    }
  }
}

// ─── For the System page ───

/** Paid jobs of the last 7 days whose billed cost breaks the floor, and how many amounts are still estimates. */
export async function costHealth() {
  const { marginFloor } = await livePricing();
  const since = new Date(Date.now() - 7 * 86_400_000);
  const [below, estimated] = await Promise.all([
    prisma.$queryRaw<{ id: string; model: string; costUsd: number; credits: number }[]>`
      SELECT id, model, "costUsd", credits FROM "Generation"
      WHERE "costFinal" AND credits > 0 AND NOT free AND platform <> 'sample' AND "retryOf" IS NULL
        AND "finishedAt" >= ${since} AND "costUsd" * ${marginFloor}::float > credits / 100.0
      ORDER BY "costUsd" * 100.0 / credits DESC LIMIT 50`,
    prisma.generation.count({ where: { costFinal: false, costAt: { not: null }, status: { in: ["DONE", "FAILED"] }, finishedAt: { gte: since } } }),
  ]);
  return { marginFloor, belowFloor: below.map((r) => ({ ...r, costUsd: Number(r.costUsd), credits: Number(r.credits) })), estimated };
}
