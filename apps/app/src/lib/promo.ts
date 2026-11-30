import "server-only";
import { randomInt } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { grantTx } from "./credits";

// Codes are stored normalized (upper case, letters and digits only), so "gt-7kq2m-x9p4r" and "GT7KQ2MX9P4R" are the same code.
// Generated codes skip look-alike characters (0/O, 1/I/L).
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export const normalizeCode = (raw: string) => raw.toUpperCase().replace(/[^A-Z0-9]/g, "");

export function randomCode(): string {
  let s = "GT";
  for (let i = 0; i < 10; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return s;
}

/** GT7KQ2MX9P4R → GT-7KQ2M-X9P4R; custom codes (TIMEGENNIE10) stay as they are. */
export const formatCode = (c: string) => (c.length === 12 && c.startsWith("GT") ? `${c.slice(0, 2)}-${c.slice(2, 7)}-${c.slice(7)}` : c);

export type RedeemResult = { ok: true; credits: number; balance: number } | { ok: false; error: string };

export async function redeemCode(userId: string, raw: string): Promise<RedeemResult> {
  const code = normalizeCode(raw);
  const fail = (error: string): RedeemResult => ({ ok: false, error });
  if (code.length < 4 || code.length > 32) return fail("That code doesn't exist.");
  try {
    return await prisma.$transaction(async (tx) => {
      const c = await tx.promoCode.findUnique({ where: { code }, include: { campaign: true } });
      if (!c) return fail("That code doesn't exist.");
      const camp = c.campaign;
      if (c.disabledAt || camp.disabledAt) return fail("This code is no longer active.");
      if (camp.expiresAt && camp.expiresAt < new Date()) return fail("This code has expired.");
      if (camp.kind !== "credits" || !camp.credits)
        return fail(`This code gives ${camp.percentOff ?? 0}% off a top-up. It will work at checkout, which opens soon.`);
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { createdAt: true } });
      if (camp.newAccountsOnly && user.createdAt < camp.createdAt) return fail("This code is for new accounts only.");
      const used = await tx.promoRedemption.findUnique({ where: { campaignId_userId: { campaignId: camp.id, userId } } });
      if (used) return fail("You have already used a code from this offer.");
      // Take one use only while uses < maxUses; a parallel redeem of the last use gets 0 rows.
      const took = await tx.$executeRaw`UPDATE "PromoCode" SET uses = uses + 1 WHERE id = ${c.id} AND ("maxUses" IS NULL OR uses < "maxUses")`;
      if (took !== 1) return fail("This code has been used up.");
      await tx.promoRedemption.create({ data: { codeId: c.id, campaignId: camp.id, userId, credits: camp.credits } });
      const balance = await grantTx(tx, userId, camp.credits, "PROMO", { note: `code ${formatCode(code)}` });
      return { ok: true as const, credits: camp.credits, balance };
    });
  } catch (e) {
    // Two parallel redeems by the same account: the unique (campaign, user) index stops the second one.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return fail("You have already used a code from this offer.");
    throw e;
  }
}
