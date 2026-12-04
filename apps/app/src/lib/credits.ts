import "server-only";
import type { CreditReason, Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { creditsExpiringEmail } from "./email/kinds";
import { longDate } from "./email/format";
import { render } from "./email/render";
import { mailOf, sendMail } from "./mail";
import { livePricing } from "./prices";

// Validity (Terms §7). Every grant is a lot with its own expiry; User.credits is always the sum of `remaining`.
// PURCHASE and its BONUS expire together, 12 months after the purchase. PROMO, ADMIN and SIGNUP: 12 months after they were given.
export type LotSource = "PURCHASE" | "BONUS" | "PROMO" | "ADMIN" | "SIGNUP" | "REFUND";
type Tx = Prisma.TransactionClient;

const VALID_MONTHS = 12; // the settings on the Pricing page can change it for new grants
const REFUND_GRACE_DAYS = 30; // a failed job whose credits expired in the meantime still gets them back for a while
const REMINDER_DAYS = 30;
const DAY = 86_400_000;

export function validUntil(from = new Date(), months = VALID_MONTHS): Date {
  const d = new Date(from);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d;
}

const SOURCE_OF: Partial<Record<CreditReason, LotSource>> = { PURCHASE: "PURCHASE", PROMO: "PROMO", ADMIN: "ADMIN", SIGNUP_BONUS: "SIGNUP" };

// Row lock: everything that changes one account's balance runs one at a time.
const lockUser = (tx: Tx, userId: string) => tx.$executeRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;

async function addToBalance(tx: Tx, userId: string, amount: number) {
  const u = await tx.user.update({ where: { id: userId }, data: { credits: { increment: amount } }, select: { credits: true } });
  return u.credits;
}

/** Removes what has expired from one account. The caller holds the row lock. */
async function expireDueTx(tx: Tx, userId: string, now: Date): Promise<number> {
  const due = await tx.creditLot.findMany({ where: { userId, remaining: { gt: 0 }, expiresAt: { lte: now } }, select: { id: true, remaining: true } });
  const total = due.reduce((a, l) => a + l.remaining, 0);
  if (!total) return 0;
  await tx.creditLot.updateMany({ where: { id: { in: due.map((l) => l.id) } }, data: { remaining: 0 } });
  const balanceAfter = await addToBalance(tx, userId, -total);
  await tx.creditEntry.create({ data: { userId, amount: -total, balanceAfter, reason: "EXPIRY", note: "credits expired" } });
  return total;
}

/** Takes credits, the ones that expire first first; with equal dates bonus and promo go before paid credits. Null when the balance is too low. */
export async function takeTx(
  tx: Tx,
  userId: string,
  amount: number,
  reason: CreditReason,
  opts: { generationId?: string; note?: string; now?: Date } = {},
): Promise<number | null> {
  const now = opts.now ?? new Date();
  await lockUser(tx, userId);
  await expireDueTx(tx, userId, now);
  const res = await tx.user.updateMany({ where: { id: userId, credits: { gte: amount } }, data: { credits: { decrement: amount } } });
  if (res.count !== 1) return null;

  const lots = await tx.creditLot.findMany({ where: { userId, remaining: { gt: 0 } } });
  lots.sort(
    (a, b) =>
      a.expiresAt.getTime() - b.expiresAt.getTime() ||
      Number(a.source === "PURCHASE") - Number(b.source === "PURCHASE") ||
      a.createdAt.getTime() - b.createdAt.getTime(),
  );
  let left = amount;
  for (const lot of lots) {
    if (!left) break;
    const take = Math.min(left, lot.remaining);
    left -= take;
    await tx.creditLot.update({ where: { id: lot.id }, data: { remaining: lot.remaining - take } });
    if (opts.generationId) await tx.creditLotUse.create({ data: { lotId: lot.id, generationId: opts.generationId, amount: take } });
  }
  if (left) console.error(`[credits] lots of ${userId} are ${left} short of the balance`);

  const user = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { credits: true } });
  await tx.creditEntry.create({ data: { userId, amount: -amount, balanceAfter: user.credits, reason, generationId: opts.generationId, note: opts.note } });
  return user.credits;
}

/** Adds credits. A REFUND goes back into the lots the job took them from, so a failed job never changes an expiry date. */
export async function grantTx(
  tx: Tx,
  userId: string,
  amount: number,
  reason: CreditReason,
  opts: { generationId?: string; note?: string; source?: LotSource; expiresAt?: Date; now?: Date; purchaseId?: string } = {},
): Promise<number> {
  const now = opts.now ?? new Date();
  await lockUser(tx, userId);
  let left = amount;
  let tookFromLots = false;
  if (reason === "REFUND" && opts.generationId) {
    const uses = await tx.creditLotUse.findMany({ where: { generationId: opts.generationId }, include: { lot: true } });
    tookFromLots = uses.length > 0;
    for (const use of uses) {
      const back = Math.min(left, use.amount);
      if (back && use.lot.expiresAt > now) {
        await tx.creditLot.update({ where: { id: use.lotId }, data: { remaining: { increment: back } } });
        left -= back;
      }
    }
    if (tookFromLots) await tx.creditLotUse.deleteMany({ where: { generationId: opts.generationId } });
  }
  if (left) {
    const expiresAt = opts.expiresAt ?? (tookFromLots ? new Date(now.getTime() + REFUND_GRACE_DAYS * DAY) : validUntil(now, (await livePricing()).validityMonths));
    const source = opts.source ?? SOURCE_OF[reason] ?? "REFUND";
    await tx.creditLot.create({ data: { userId, source, amount: left, remaining: left, expiresAt, purchaseId: opts.purchaseId } });
  }
  const balanceAfter = await addToBalance(tx, userId, amount);
  await tx.creditEntry.create({ data: { userId, amount, balanceAfter, reason, generationId: opts.generationId, note: opts.note } });
  return balanceAfter;
}

/**
 * A refunded or disputed payment: takes up to `amount` from what is left of that purchase, bonus first. Credits already
 * spent stay spent, and credits from other purchases are never touched, so the balance cannot go below zero. Returns what was taken.
 */
export async function removePurchaseCreditsTx(tx: Tx, userId: string, purchaseId: string, amount: number, note: string, now = new Date()): Promise<number> {
  await lockUser(tx, userId);
  await expireDueTx(tx, userId, now);
  const lots = await tx.creditLot.findMany({ where: { purchaseId, userId, remaining: { gt: 0 } } });
  lots.sort((a, b) => Number(a.source === "PURCHASE") - Number(b.source === "PURCHASE"));
  let left = amount;
  for (const lot of lots) {
    const take = Math.min(left, lot.remaining);
    if (!take) break;
    left -= take;
    await tx.creditLot.update({ where: { id: lot.id }, data: { remaining: lot.remaining - take } });
  }
  const taken = amount - left;
  if (taken) {
    const balanceAfter = await addToBalance(tx, userId, -taken);
    await tx.creditEntry.create({ data: { userId, amount: -taken, balanceAfter, reason: "PAYMENT_REVERSAL", note } });
  }
  return taken;
}

/** A job's credits back, once, whoever asks first: the job loop or an admin. Null when they already went back. */
export function refundOnce(userId: string, amount: number, generationId: string, note: string) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`refund:${generationId}`}))`;
    if (await tx.creditEntry.findFirst({ where: { generationId, reason: "REFUND" } })) return null;
    return grantTx(tx, userId, amount, "REFUND", { generationId, note });
  });
}

/** Atomic debit — fails (returns null) instead of going below zero. */
export function debit(userId: string, amount: number, reason: CreditReason, generationId?: string) {
  return prisma.$transaction((tx) => takeTx(tx, userId, amount, reason, { generationId }));
}

export function credit(userId: string, amount: number, reason: CreditReason, generationId?: string, note?: string) {
  return prisma.$transaction((tx) => grantTx(tx, userId, amount, reason, { generationId, note }));
}

/** Daily: removes expired credits from every account. */
export async function expireDueCredits(now = new Date()): Promise<number> {
  const rows = await prisma.creditLot.findMany({
    where: { remaining: { gt: 0 }, expiresAt: { lte: now } },
    distinct: ["userId"],
    select: { userId: true },
  });
  let total = 0;
  for (const { userId } of rows) {
    try {
      total += await prisma.$transaction(async (tx) => {
        await lockUser(tx, userId);
        return expireDueTx(tx, userId, now);
      });
    } catch (e) {
      console.error(`[credits] expiry failed for ${userId}:`, (e as Error).message);
    }
  }
  return total;
}

export { longDate };

/** Daily: one email per account when credits expire within 30 days (Terms §7). A lot counts as reminded only after the email went out. */
export async function sendExpiryReminders(now = new Date(), send: typeof sendMail = sendMail): Promise<number> {
  const lots = await prisma.creditLot.findMany({
    where: { remaining: { gt: 0 }, reminderSentAt: null, expiresAt: { gt: now, lte: new Date(now.getTime() + REMINDER_DAYS * DAY) } },
    orderBy: { expiresAt: "asc" },
    include: { user: { select: { email: true } } },
  });
  const byUser = new Map<string, typeof lots>();
  for (const l of lots) byUser.set(l.userId, [...(byUser.get(l.userId) ?? []), l]);
  const app = (process.env.NEXTAUTH_URL || "https://app.timegennie.app").replace(/\/$/, "");
  let sent = 0;
  for (const mine of byUser.values()) {
    const to = mine[0].user.email;
    if (!to) continue;
    const ok = await send(mailOf(to, render(creditsExpiringEmail({ lots: mine.map((l) => ({ credits: l.remaining, expiresAt: l.expiresAt })), app }))));
    if (!ok) continue;
    await prisma.creditLot.updateMany({ where: { id: { in: mine.map((l) => l.id) } }, data: { reminderSentAt: now } });
    sent++;
  }
  return sent;
}

/** What a refund of "unused purchased credits" covers (Terms §11): spending counts against bonus and promo credits first. */
export function unusedPurchased(lots: { source: string; amount: number; remaining: number; expiresAt: Date }[], now = new Date()): number {
  const live = lots.filter((l) => l.expiresAt > now);
  const paid = live.filter((l) => l.source === "PURCHASE").reduce((a, l) => a + l.amount, 0);
  const left = live.reduce((a, l) => a + l.remaining, 0);
  return Math.min(paid, left);
}

/** The next credits to expire, for the balance card. */
export async function nextExpiry(userId: string, now = new Date()): Promise<{ credits: number; at: string } | null> {
  const lots = await prisma.creditLot.findMany({ where: { userId, remaining: { gt: 0 }, expiresAt: { gt: now } }, orderBy: { expiresAt: "asc" } });
  if (!lots.length) return null;
  const day = lots[0].expiresAt.toISOString().slice(0, 10);
  const credits = lots.filter((l) => l.expiresAt.toISOString().slice(0, 10) === day).reduce((a, l) => a + l.remaining, 0);
  return { credits, at: longDate(lots[0].expiresAt) };
}
