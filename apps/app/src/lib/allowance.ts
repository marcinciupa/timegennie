import "server-only";
import type { Prisma } from "@prisma/client";
import { livePricing } from "./prices";
import { prisma } from "./prisma";

// One Moments pocket. Every account gets FREE_STARDUST_PER_DAY free Moments per UTC day; any generation
// pays from it first (Generation.freeCredits), the rest from the balance (Generation.credits). Failed jobs
// drop out of the sum, so their share of the pool comes back by itself.
// TimeGennie (Marcin, 30.11.2026): the pool buys one developed picture a day, so "free to start" is true. A picture is
// about 21 Moments (the edit's live price); 25 leaves room for the price to move. The skeleton kept the pool below
// the cheapest video (20) so videos stayed paid; TimeGennie has no videos. The env can raise it, never lower it under
// one picture (an old FREE_STARDUST_PER_DAY="10" on a server would quietly break the promise).
// The Terms (§8, apps/web/src/legal/docs/terms.md) state "currently 25": change them together.
export const ONE_PICTURE_A_DAY = 25;
export const FREE_STARDUST_PER_DAY = Math.max(ONE_PICTURE_A_DAY, Number(process.env.FREE_STARDUST_PER_DAY ?? ONE_PICTURE_A_DAY) || 0);
// Images are free up to a daily number per account (UTC day): the general one from the prices, or the account's own.
// Videos are never free.

// Collect Moments: a rewarded ad adds AD_REWARD_STARDUST to the balance, at most AD_REWARDS_PER_DAY times a day.
export const AD_REWARD_STARDUST = Number(process.env.AD_REWARD_STARDUST ?? "5");
export const AD_REWARDS_PER_DAY = Number(process.env.AD_REWARDS_PER_DAY ?? "4");

export function startOfUtcDay(): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

export async function freeStardustLeft(userId: string, db: Prisma.TransactionClient = prisma): Promise<number> {
  const used = await db.generation.aggregate({
    _sum: { freeCredits: true },
    where: { userId, createdAt: { gte: startOfUtcDay() }, status: { not: "FAILED" } },
  });
  return Math.max(0, FREE_STARDUST_PER_DAY - (used._sum.freeCredits ?? 0));
}

export async function adRewardsLeft(userId: string, db: Prisma.TransactionClient = prisma): Promise<number> {
  const n = await db.creditEntry.count({ where: { userId, reason: "AD_REWARD", createdAt: { gte: startOfUtcDay() } } });
  return Math.max(0, AD_REWARDS_PER_DAY - n);
}

/** Everything /api/me tells the apps about Moments. */
export async function stardustSummary(userId: string, credits: number) {
  const [free, adsLeft] = await Promise.all([freeStardustLeft(userId), adRewardsLeft(userId)]);
  return {
    credits,
    freeStardustLeft: free,
    freeStardustPerDay: FREE_STARDUST_PER_DAY,
    /** What the user can spend right now: balance + today's free Moments. */
    stardust: credits + free,
    adReward: { amount: AD_REWARD_STARDUST, left: adsLeft, perDay: AD_REWARDS_PER_DAY },
  };
}

// Free images: Patryk's model, still used by the admin panel (Pricing, Users) next to the Moments pool.
export async function freeImagesPerDay(userId?: string, db: Prisma.TransactionClient = prisma): Promise<number> {
  const own = userId ? (await db.user.findUnique({ where: { id: userId }, select: { freeImagesPerDay: true } }))?.freeImagesPerDay : null;
  return own ?? (await livePricing()).freeImagesPerDay;
}

export async function freeImagesLeft(userId: string, db: Prisma.TransactionClient = prisma): Promise<number> {
  const used = await db.generation.count({
    where: { userId, kind: "image", free: true, createdAt: { gte: startOfUtcDay() }, status: { not: "FAILED" } },
  });
  return Math.max(0, (await freeImagesPerDay(userId, db)) - used);
}
