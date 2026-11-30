import "server-only";
import { createHash } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { adminLog, isAdminEmail, type Actor } from "./admin";
import { grantTx, takeTx } from "./credits";
import { removeMedia } from "./media";
import { groundOf, notifyAccountBlocked, notifyFileRemoved, notifyLinkTurnedOff, notifyReportDecision, notifyTakenOffExplore } from "./moderation";
import { prisma } from "./prisma";
import { UNSHARED } from "./explore";
import { planJob, submitPlan, type JobRequest } from "./jobs";
import { OpError } from "./opError";

// What an admin can do, in one place for the panel and the API: same checks, same log, same messages.
// A refusal is an OpError: the panel shows its message, the API returns it with its status.
// dryRun answers what would change and touches nothing.

export { OpError };

export interface Opts {
  dryRun?: boolean;
  reason?: string | null;
}

// ─── Credits ───

export const KEY_CREDITS_AT_ONCE = 5000;
export const KEY_CREDITS_A_DAY = 20_000;
const PANEL_CREDITS_AT_ONCE = 1_000_000;

/** Credits moved by all API keys in the last 24 hours: added, removed and refunded alike. */
async function creditsMovedByKeys(db: Prisma.TransactionClient | typeof prisma): Promise<number> {
  const r = await db.$queryRaw<{ total: number }[]>`
    SELECT COALESCE(SUM(CASE WHEN action = 'credits.adjust' THEN ABS((data->>'amount')::int) ELSE (data->>'credits')::int END), 0)::int AS total FROM "AdminLog"
    WHERE action IN ('credits.adjust', 'generation.refund') AND actor = 'key' AND "createdAt" > now() - interval '24 hours'`;
  return r[0]?.total ?? 0;
}

const overDailyLimit = (today: number) => new OpError(`Keys moved ${today.toLocaleString("en-US")} credits in the last 24 hours, and the limit is ${KEY_CREDITS_A_DAY.toLocaleString("en-US")}. Use the panel.`, 403);

/** Credits moved in the panel in the last 24 hours: many small changes add up to one big one. */
export async function creditsMovedInPanel(): Promise<number> {
  const r = await prisma.$queryRaw<{ total: number }[]>`
    SELECT COALESCE(SUM(ABS((data->>'amount')::int)), 0)::int AS total FROM "AdminLog"
    WHERE action = 'credits.adjust' AND actor = 'panel' AND "createdAt" > now() - interval '24 hours'`;
  return r[0]?.total ?? 0;
}

export async function adjustCredits(actor: Actor, a: { userId: string; amount: number; note: string }, o: Opts = {}) {
  const amount = Math.trunc(Number(a.amount));
  const note = (a.note ?? "").trim().slice(0, 500);
  const most = actor.kind === "key" ? KEY_CREDITS_AT_ONCE : PANEL_CREDITS_AT_ONCE;
  if (!amount || Math.abs(amount) > PANEL_CREDITS_AT_ONCE) throw new OpError("Enter a whole number of credits, e.g. 500 or -200.");
  if (Math.abs(amount) > most) throw new OpError(`A key moves at most ${most.toLocaleString("en-US")} credits at once. Above that, use the panel.`, 403);
  if (!note) throw new OpError("Add a note: why the change.");
  const user = await prisma.user.findUnique({ where: { id: a.userId }, select: { credits: true } });
  if (!user) throw new OpError("That account does not exist.", 404);
  if (o.dryRun) {
    const today = actor.kind === "key" ? await creditsMovedByKeys(prisma) : null;
    const after = user.credits + amount;
    if (after < 0) throw new OpError("The balance is lower than that. Nothing changed.", 409);
    if (today !== null && today + Math.abs(amount) > KEY_CREDITS_A_DAY) throw overDailyLimit(today);
    return { dryRun: true as const, before: user.credits, after, movedByKeysToday: today };
  }
  // The limit check and the log row share a transaction and a lock, so parallel calls cannot slip past the daily total.
  const balance = await prisma.$transaction(async (tx) => {
    if (actor.kind === "key") {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('admin-key-credits'))`;
      const today = await creditsMovedByKeys(tx);
      if (today + Math.abs(amount) > KEY_CREDITS_A_DAY) throw overDailyLimit(today);
    }
    const opts = { note: `${note} (${actor.email})` };
    const done = amount < 0 ? await takeTx(tx, a.userId, -amount, "ADMIN", opts) : await grantTx(tx, a.userId, amount, "ADMIN", opts);
    if (done === null) throw new OpError("The balance is lower than that. Nothing changed.", 409);
    await adminLog(actor, "credits.adjust", a.userId, { amount, note }, { reason: o.reason ?? note, before: { credits: user.credits }, after: { credits: done } }, tx);
    return done;
  });
  return { amount, balance };
}

// ─── Accounts ───

export async function setBlocked(actor: Actor, a: { userId: string; block: boolean; ground?: unknown; note?: string }, o: Opts = {}) {
  if (actor.kind === "panel" && a.userId === actor.userId) throw new OpError("You cannot block yourself.");
  const u = await prisma.user.findUnique({ where: { id: a.userId }, select: { email: true, blockedAt: true } });
  if (!u) throw new OpError("That account does not exist.", 404);
  if (actor.kind === "key" && isAdminEmail(u.email)) throw new OpError("A key cannot block an admin account.", 403);
  const ground = groundOf(a.ground as string);
  const note = String(a.note ?? "").trim().slice(0, 500);
  const before = { blocked: !!u.blockedAt };
  if (o.dryRun) return { dryRun: true as const, before, after: { blocked: a.block } };
  const now = new Date();
  await prisma.user.update({ where: { id: a.userId }, data: { blockedAt: a.block ? now : null } });
  let mailed = false;
  if (a.block) {
    // Connectors stop working, open reports about this account's links are closed and their reporters told.
    await prisma.oAuthToken.updateMany({ where: { userId: a.userId, revokedAt: null }, data: { revokedAt: now } });
    const open = await prisma.shareReport.findMany({ where: { resolvedAt: null, generation: { userId: a.userId } }, select: { id: true, email: true } });
    if (open.length) {
      await prisma.shareReport.updateMany({ where: { id: { in: open.map((r) => r.id) } }, data: { resolvedAt: now, resolvedBy: actor.email, resolution: "disabled" } });
      await notifyReportDecision(open.flatMap((r) => (r.email ? [r.email] : [])), "disabled");
    }
    // DSA art. 17: the owner always gets a statement of reasons by email.
    mailed = await notifyAccountBlocked(a.userId, ground.id, note);
  }
  await adminLog(actor, a.block ? "user.block" : "user.unblock", a.userId, a.block ? { ground: ground.id, note, mailed } : undefined, { reason: o.reason, before, after: { blocked: a.block } });
  return { blocked: a.block, mailed };
}

export async function addNote(actor: Actor, a: { userId: string; text: string }, o: Opts = {}) {
  const text = (a.text ?? "").trim().slice(0, 2000);
  if (!text) throw new OpError("Write the note first.");
  const exists = await prisma.user.count({ where: { id: a.userId } });
  if (!exists) throw new OpError("That account does not exist.", 404);
  if (o.dryRun) return { dryRun: true as const, text };
  const note = await prisma.adminNote.create({ data: { userId: a.userId, text, author: actor.email } });
  await adminLog(actor, "user.note", a.userId, { noteId: note.id }, { reason: o.reason });
  return { id: note.id };
}

export async function deleteNote(actor: Actor, id: string) {
  const r = await prisma.adminNote.deleteMany({ where: { id } });
  if (r.count !== 1) throw new OpError("That note is already gone.", 404);
  await adminLog(actor, "user.note-delete", id);
}

/** One account's own limit of free images a day. Null goes back to the general number. */
export async function setFreeImageLimit(actor: Actor, a: { userId: string; perDay: number | null }, o: Opts = {}) {
  const perDay = a.perDay === null ? null : Math.trunc(Number(a.perDay));
  if (perDay !== null && !(perDay >= 0 && perDay <= 1000)) throw new OpError("Free images a day: a whole number from 0 to 1,000, or empty for the general number.");
  if (actor.kind === "key" && perDay !== null && perDay > 100) throw new OpError("A key gives one account up to 100 free images a day. Above that, use the panel.", 403);
  const u = await prisma.user.findUnique({ where: { id: a.userId }, select: { freeImagesPerDay: true } });
  if (!u) throw new OpError("That account does not exist.", 404);
  const before = { freeImagesPerDay: u.freeImagesPerDay };
  const after = { freeImagesPerDay: perDay };
  if (o.dryRun) return { dryRun: true as const, before, after };
  await prisma.user.update({ where: { id: a.userId }, data: { freeImagesPerDay: perDay } });
  await adminLog(actor, "user.free-images", a.userId, undefined, { reason: o.reason, before, after });
  return after;
}

export async function signOutEverywhere(actor: Actor, a: { userId: string }, o: Opts = {}) {
  const exists = await prisma.user.count({ where: { id: a.userId } });
  if (!exists) throw new OpError("That account does not exist.", 404);
  if (o.dryRun) return { dryRun: true as const, signedOut: false };
  const at = new Date();
  await prisma.user.update({ where: { id: a.userId }, data: { sessionsValidFrom: at } });
  await prisma.session.deleteMany({ where: { userId: a.userId } });
  await adminLog(actor, "user.sign-out", a.userId, undefined, { reason: o.reason });
  return { signedOut: true, at };
}

/** Clears a nickname that breaks the Content Policy (#T1482): the person's shared pages show no name until they pick another. */
export async function clearNickname(actor: Actor, a: { userId: string }, o: Opts = {}) {
  const u = await prisma.user.findUnique({ where: { id: a.userId }, select: { nickname: true } });
  if (!u) throw new OpError("That account does not exist.", 404);
  if (!u.nickname) throw new OpError("This account has no nickname.");
  const before = { nickname: u.nickname };
  const after = { nickname: null };
  if (o.dryRun) return { dryRun: true as const, before, after };
  await prisma.user.update({ where: { id: a.userId }, data: { nickname: null } });
  await adminLog(actor, "user.nickname-clear", a.userId, undefined, { reason: o.reason, before, after });
  return after;
}

/** Claude and ChatGPT connections of one account: one row per connected app. */
export async function listConnections(userId: string) {
  const now = new Date();
  const tokens = await prisma.oAuthToken.findMany({ where: { userId, revokedAt: null, expiresAt: { gt: now } }, select: { clientId: true, createdAt: true, kind: true } });
  const ids = [...new Set(tokens.map((t) => t.clientId))];
  const clients = await prisma.oAuthClient.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } });
  return ids.map((id) => {
    const mine = tokens.filter((t) => t.clientId === id);
    return { clientId: id, name: clients.find((c) => c.id === id)?.name ?? "Unknown app", tokens: mine.length, lastAt: new Date(Math.max(...mine.map((t) => t.createdAt.getTime()))) };
  });
}

export async function revokeConnection(actor: Actor, a: { userId: string; clientId: string }, o: Opts = {}) {
  const live = await prisma.oAuthToken.count({ where: { userId: a.userId, clientId: a.clientId, revokedAt: null } });
  if (!live) throw new OpError("That connection is already off.", 404);
  if (o.dryRun) return { dryRun: true as const, revoked: live };
  await prisma.oAuthToken.updateMany({ where: { userId: a.userId, clientId: a.clientId, revokedAt: null }, data: { revokedAt: new Date() } });
  await adminLog(actor, "user.connection-revoke", a.userId, { clientId: a.clientId, tokens: live }, { reason: o.reason });
  return { revoked: live };
}

/** Everything we hold about one person, for a data access request (GDPR art. 15). Panel only. */
export async function exportAccount(actor: Actor, userId: string) {
  if (actor.kind !== "panel") throw new OpError("Only the panel can export an account.", 403);
  const u = await prisma.user.findUnique({ where: { id: userId } });
  if (!u) throw new OpError("That account does not exist.", 404);
  const [ledger, lots, generations, uploads, cast, redemptions, tokens, notes, ips, purchases, likes] = await Promise.all([
    prisma.creditEntry.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select: { createdAt: true, amount: true, balanceAfter: true, reason: true, note: true, generationId: true } }),
    prisma.creditLot.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select: { createdAt: true, source: true, amount: true, remaining: true, expiresAt: true } }),
    prisma.generation.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      select: { id: true, createdAt: true, finishedAt: true, kind: true, status: true, prompt: true, finalPrompt: true, effect: true, preset: true, aspect: true, seconds: true, credits: true, free: true, platform: true, resultPath: true, shareId: true, sharedAt: true, listedAt: true, shareViews: true, likeCount: true, removedAt: true },
    }),
    prisma.upload.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select: { createdAt: true, fileName: true, mime: true, bytes: true } }),
    prisma.castItem.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select: { createdAt: true, kind: true, name: true, description: true, fileName: true } }),
    prisma.promoRedemption.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select: { createdAt: true, credits: true, code: { select: { code: true } } } }),
    prisma.oAuthToken.findMany({ where: { userId }, select: { clientId: true, kind: true, createdAt: true, expiresAt: true, revokedAt: true } }),
    prisma.adminNote.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select: { createdAt: true, text: true } }),
    prisma.userIp.findMany({ where: { userId }, orderBy: { lastSeenAt: "desc" }, select: { ip: true, firstSeenAt: true, lastSeenAt: true } }),
    // Payments: what we keep ourselves. Billing name and address are on the invoices, which Stripe holds.
    prisma.purchase.findMany({
      where: { userId, status: { not: "CREATED" } },
      orderBy: { createdAt: "asc" },
      select: {
        createdAt: true, paidAt: true, mode: true, status: true, priceCents: true, taxCents: true, country: true, paidCredits: true, bonusCredits: true, creditsExpireAt: true,
        refundedCents: true, cardBrand: true, cardLast4: true, payMethod: true, businessName: true, taxId: true, taxExempt: true, invoiceNumber: true,
        withdrawalAckAt: true, withdrawalText: true, termsVersion: true, termsConsentAt: true, paymentIntentId: true,
        creditNotes: { select: { number: true, amountCents: true, createdAt: true } },
      },
    }),
    // The hearts they gave (#T1553): which shared creations, by their links, and when.
    prisma.like.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select: { createdAt: true, generation: { select: { shareId: true } } } }),
  ]);
  await adminLog(actor, "user.export", userId);
  return {
    exportedAt: new Date().toISOString(),
    account: { id: u.id, email: u.email, name: u.name, image: u.image, credits: u.credits, platform: u.platform, createdAt: u.createdAt, blockedAt: u.blockedAt, termsVersion: u.termsVersion, termsAcceptedAt: u.termsAcceptedAt },
    credits: { ledger, lots },
    generations,
    uploads,
    charactersAndPlaces: cast,
    codesUsed: redemptions.map((r) => ({ createdAt: r.createdAt, credits: r.credits, code: r.code.code })),
    connections: tokens,
    staffNotes: notes,
    likesGiven: likes.map((l) => ({ createdAt: l.createdAt, link: l.generation.shareId ? `/s/${l.generation.shareId}` : null })),
    ipAddresses: ips,
    payments: purchases,
  };
}

const emailHash = (email: string | null) => (email ? createHash("sha256").update(email.toLowerCase()).digest("hex").slice(0, 16) : null);

/**
 * Deletes one account for good: files, characters, connections, the row and everything hanging on it.
 * Stays: payment records (a purchase loses its user link) and the staff action log (Privacy Policy, section 10). Panel only.
 */
export async function deleteAccount(actor: Actor, a: { userId: string; confirmEmail: string; note: string }) {
  if (actor.kind !== "panel") throw new OpError("Only the panel can delete an account.", 403);
  const u = await prisma.user.findUnique({ where: { id: a.userId }, select: { id: true, email: true, credits: true } });
  if (!u) throw new OpError("That account does not exist.", 404);
  if (isAdminEmail(u.email)) throw new OpError("An admin account can't be deleted. Take the address off ADMIN_EMAILS first.");
  const label = u.email ?? u.id;
  if (a.confirmEmail.trim().toLowerCase() !== label.toLowerCase()) throw new OpError("Type the account's email exactly, to confirm.");
  const note = (a.note ?? "").trim().slice(0, 500);
  if (!note) throw new OpError("Add a note: why it is being deleted, for example the date of the request.");

  const [gens, uploads, cast] = await Promise.all([
    prisma.generation.findMany({ where: { userId: u.id }, select: { id: true, resultPath: true, posterPath: true, previewPath: true } }),
    prisma.upload.findMany({ where: { userId: u.id }, select: { fileName: true } }),
    prisma.castItem.findMany({ where: { userId: u.id }, select: { fileName: true } }),
  ]);
  const files = [
    ...gens.flatMap((g) => [g.resultPath, g.posterPath, g.previewPath, `${g.id}v.mp3`]),
    ...uploads.map((f) => f.fileName),
    ...cast.map((c) => c.fileName),
  ];
  await prisma.$transaction(async (tx) => {
    await tx.castItem.deleteMany({ where: { userId: u.id } });
    await tx.oAuthToken.deleteMany({ where: { userId: u.id } });
    await tx.oAuthCode.deleteMany({ where: { userId: u.id } });
    if (u.email) await tx.verificationToken.deleteMany({ where: { identifier: u.email } });
    // Their hearts go with them (#T1553): the totals other people's creations show go down by one each.
    await tx.$executeRaw`UPDATE "Generation" g SET "likeCount" = GREATEST(g."likeCount" - 1, 0) FROM "Like" l WHERE l."userId" = ${u.id} AND l."generationId" = g.id`;
    await tx.user.delete({ where: { id: u.id } });
    // The log keeps a code of the address, so a later "did you delete me?" can be answered without keeping the address.
    await adminLog(actor, "user.delete", u.id, { emailCode: emailHash(u.email), generations: gens.length, uploads: uploads.length, cast: cast.length }, { reason: note, before: { credits: u.credits } }, tx);
  });
  const removed = await removeMedia(files);
  return { deleted: true, filesRemoved: removed };
}

// ─── Generations ───

const RUNNING = ["QUEUED", "PROCESSING", "SAVING"];

export async function refundGeneration(actor: Actor, a: { id: string; note: string }, o: Opts = {}) {
  const note = (a.note ?? "").trim().slice(0, 500);
  if (!note) throw new OpError("Add a note: why the refund.");
  // One refund per generation, whether it came from the poller (failed job) or from an admin.
  const r = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`refund:${a.id}`}))`;
    const g = await tx.generation.findUnique({ where: { id: a.id } });
    if (!g) throw new OpError("That generation does not exist.", 404);
    if (g.free || g.credits <= 0) throw new OpError("Nothing to refund: it was free.", 409);
    // While it runs, the job loop may still refund it, and the person may still get the video.
    if (RUNNING.includes(g.status)) throw new OpError("This job is still running. A failed job gets its credits back by itself.", 409);
    if (await tx.creditEntry.findFirst({ where: { generationId: a.id, reason: "REFUND" } })) throw new OpError("Already refunded.", 409);
    if (actor.kind === "key") {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('admin-key-credits'))`;
      const today = await creditsMovedByKeys(tx);
      if (today + g.credits > KEY_CREDITS_A_DAY) throw overDailyLimit(today);
    }
    if (o.dryRun) return { credits: g.credits, userId: g.userId };
    await grantTx(tx, g.userId, g.credits, "REFUND", { generationId: a.id, note: `${note} (${actor.email})` });
    await adminLog(actor, "generation.refund", a.id, { credits: g.credits, note }, { reason: o.reason ?? note }, tx);
    return { credits: g.credits, userId: g.userId };
  });
  return o.dryRun ? { dryRun: true as const, ...r } : r;
}

// Turning a public link off also stops the owner from sharing it again, and closes its open reports.
export async function setShareDisabled(actor: Actor, a: { id: string; disable: boolean; ground?: unknown; note?: string }, o: Opts = {}) {
  const g = await prisma.generation.findUnique({ where: { id: a.id }, select: { shareId: true, shareBlockedAt: true } });
  if (!g) throw new OpError("That generation does not exist.", 404);
  const ground = groundOf(a.ground as string);
  const note = String(a.note ?? "").trim().slice(0, 500);
  const before = { shared: !!g.shareId, blocked: !!g.shareBlockedAt };
  if (o.dryRun) return { dryRun: true as const, before, after: { shared: a.disable ? false : before.shared, blocked: a.disable } };
  let mailed = false;
  if (a.disable) {
    const now = new Date();
    const open = await prisma.shareReport.findMany({ where: { generationId: a.id, resolvedAt: null }, select: { email: true } });
    const reported = open.length > 0;
    // The creation's row first, its hearts after: a heart on its way waits for the row and then finds no link.
    await prisma.$transaction([
      prisma.generation.update({ where: { id: a.id }, data: { ...UNSHARED, shareBlockedAt: now } }),
      prisma.like.deleteMany({ where: { generationId: a.id } }),
      prisma.shareReport.updateMany({ where: { generationId: a.id, resolvedAt: null }, data: { resolvedAt: now, resolvedBy: actor.email, resolution: "disabled" } }),
    ]);
    // DSA art. 17: the owner gets a statement of reasons by email.
    mailed = await notifyLinkTurnedOff(a.id, ground.id, note, reported);
    await notifyReportDecision(open.flatMap((r) => (r.email ? [r.email] : [])), "disabled");
  } else {
    await prisma.generation.update({ where: { id: a.id }, data: { shareBlockedAt: null } });
  }
  await adminLog(actor, a.disable ? "share.disable" : "share.allow", a.id, { ...(g.shareId ? { shareId: g.shareId } : {}), ...(a.disable ? { ground: ground.id, note, mailed } : {}) }, { reason: o.reason, before });
  return { disabled: a.disable, mailed };
}

/**
 * Takes a creation off Explore (#T1553): its link still works for whoever has it, it is no longer listed or indexed,
 * and its owner can't make it Public again. A restriction of visibility, so the owner gets a statement of reasons
 * (DSA art. 17). Allowing again only lifts the block: the owner decides whether it goes back.
 */
export async function setExploreBlocked(actor: Actor, a: { id: string; block: boolean; ground?: unknown; note?: string }, o: Opts = {}) {
  const g = await prisma.generation.findUnique({ where: { id: a.id }, select: { shareId: true, listedAt: true, exploreBlockedAt: true } });
  if (!g) throw new OpError("That generation does not exist.", 404);
  const ground = groundOf(a.ground as string);
  const note = String(a.note ?? "").trim().slice(0, 500);
  const before = { listed: !!g.listedAt, blocked: !!g.exploreBlockedAt };
  if (o.dryRun) return { dryRun: true as const, before, after: { listed: a.block ? false : before.listed, blocked: a.block } };
  let mailed = false;
  if (a.block) {
    await prisma.generation.update({ where: { id: a.id }, data: { listedAt: null, exploreBlockedAt: new Date() } });
    mailed = await notifyTakenOffExplore(a.id, ground.id, note);
  } else {
    await prisma.generation.update({ where: { id: a.id }, data: { exploreBlockedAt: null } });
  }
  await adminLog(actor, a.block ? "explore.remove" : "explore.allow", a.id, { ...(g.shareId ? { shareId: g.shareId } : {}), ...(a.block ? { ground: ground.id, note, mailed } : {}) }, { reason: o.reason, before });
  return { blocked: a.block, mailed };
}

/** The job and everything made from it: its HD versions, the videos that animate it. A copy must not outlive a takedown. */
async function withDescendants(id: string) {
  const out: { id: string; status: string; resultPath: string | null; posterPath: string | null; previewPath: string | null }[] = [];
  const seen = new Set<string>();
  let wave = [id];
  while (wave.length) {
    const rows = await prisma.generation.findMany({
      where: { OR: [{ id: { in: wave } }, { parentId: { in: wave } }, { sourceId: { in: wave } }], removedAt: null },
      select: { id: true, status: true, resultPath: true, posterPath: true, previewPath: true },
    });
    const fresh = rows.filter((r) => !seen.has(r.id));
    fresh.forEach((r) => seen.add(r.id));
    out.push(...fresh);
    wave = fresh.map((r) => r.id);
  }
  return out;
}

/**
 * Takes a job's file down: it leaves the server and the owner's library, and any public link stops working. So does what
 * was made from it. The owner gets a statement of reasons (DSA art. 17). The rows stay, without their files, for the ledger and the log.
 */
export async function removeGeneration(actor: Actor, a: { id: string; ground?: unknown; note: string }, o: Opts = {}) {
  const note = (a.note ?? "").trim().slice(0, 500);
  if (!note) throw new OpError("Add a note: why the file is being taken down.");
  const g = await prisma.generation.findUnique({ where: { id: a.id }, include: { user: { select: { email: true } } } });
  if (!g) throw new OpError("That generation does not exist.", 404);
  if (g.removedAt) throw new OpError("This file was already taken down.", 409);
  const family = await withDescendants(a.id);
  // A job still rendering would write its file after we deleted it.
  if (family.some((f) => RUNNING.includes(f.status))) throw new OpError("This job, or one made from it, is still running. Try again when it finishes.", 409);
  const ground = groundOf(a.ground as string);
  const ids = family.map((f) => f.id);
  const before = { status: g.status, resultPath: g.resultPath, shared: !!g.shareId, alsoRemoves: ids.filter((i) => i !== a.id) };
  if (o.dryRun) return { dryRun: true as const, before, after: { removed: true } };
  const now = new Date();
  const open = await prisma.shareReport.findMany({ where: { generationId: { in: ids }, resolvedAt: null }, select: { email: true } });
  await prisma.$transaction([
    prisma.generation.updateMany({
      where: { id: { in: ids } },
      data: { removedAt: now, removedBy: actor.email, ...UNSHARED, shareBlockedAt: now, resultPath: null, posterPath: null, previewPath: null },
    }),
    prisma.like.deleteMany({ where: { generationId: { in: ids } } }),
    prisma.castItem.deleteMany({ where: { generationId: { in: ids } } }),
    prisma.shareReport.updateMany({ where: { generationId: { in: ids }, resolvedAt: null }, data: { resolvedAt: now, resolvedBy: actor.email, resolution: "disabled" } }),
  ]);
  const files = await removeMedia(family.flatMap((f) => [f.resultPath, f.posterPath, f.previewPath, `${f.id}v.mp3`]));
  const mailed = await notifyFileRemoved(g.user.email, g, ground.id, note, ids.length - 1, open.length > 0);
  await notifyReportDecision(open.flatMap((r) => (r.email ? [r.email] : [])), "disabled");
  await adminLog(actor, "generation.remove", a.id, { ground: ground.id, note, mailed, files, also: ids.filter((i) => i !== a.id) }, { reason: o.reason ?? note, before });
  return { removed: true, mailed, files, alsoRemoved: ids.length - 1 };
}

/** What the job was started with, so it can run again the same way. */
function requestOf(g: { kind: string; prompt: string; preset: string; aspect: string; seconds: number; effect: string | null; sourceId: string | null; parentId: string | null; inputs: Prisma.JsonValue }): JobRequest {
  const i = (g.inputs ?? {}) as Record<string, unknown>;
  const scenes = i.scenes as string[] | undefined;
  const overlay = i.overlay as { headline?: string; cta?: string; captions?: string } | undefined;
  return {
    kind: g.kind as JobRequest["kind"],
    // A job with scenes and no lead sentence stored the assembled prompt: the scenes rebuild it.
    prompt: g.kind === "talking" || (scenes && g.prompt.includes("[Shot 1]")) ? "" : g.prompt,
    preset: g.preset === "premium" ? "premium" : "fast",
    aspect: g.aspect as JobRequest["aspect"],
    seconds: g.seconds,
    effectId: g.effect ?? undefined,
    sourceId: g.sourceId ?? undefined,
    parentId: g.parentId ?? undefined,
    firstUploadId: ((i.first ?? i.face) as string | null) ?? undefined,
    lastUploadId: (i.last as string | null) ?? undefined,
    imageUploadIds: i.images as string[] | undefined,
    refs: i.refs as JobRequest["refs"],
    scenes,
    script: i.script as string | undefined,
    voiceId: i.voice as string | undefined,
    upscaler: i.upscaler as JobRequest["upscaler"],
    pro: g.preset === "image-pro",
    castIds: i.castIds as string[] | undefined,
    captions: overlay?.captions !== undefined,
    headline: overlay?.headline,
    cta: overlay?.cta,
  };
}

/** Support runs a job again at our cost, instead of a refund and "please try again". Panel only. */
export async function retryGeneration(actor: Actor, a: { id: string; note: string }) {
  if (actor.kind !== "panel") throw new OpError("Only the panel can run a job again.", 403);
  const note = (a.note ?? "").trim().slice(0, 500);
  if (!note) throw new OpError("Add a note: why it runs again.");
  const g = await prisma.generation.findUnique({ where: { id: a.id } });
  if (!g) throw new OpError("That generation does not exist.", 404);
  if (!["FAILED", "DONE"].includes(g.status)) throw new OpError("This job has not finished yet.", 409);
  if (g.removedAt) throw new OpError("This file was taken down, so it can't run again.", 409);
  const body = requestOf(g);
  const planned = await planJob(g.userId, body, { resolveInputs: true }).catch(() => null);
  if (!planned) throw new OpError("The price could not be read, try again.", 502);
  if (!planned.ok) throw new OpError(planned.error, 409);
  const plan = planned.plan;
  const inputs = { ...plan.inputs, ...(plan.files.face ? { faceFile: plan.files.face.split("/").pop() } : {}), ...(plan.voiceProvider ? { voiceProvider: plan.voiceProvider } : {}) };
  const copy = await prisma.generation.create({
    data: {
      userId: g.userId,
      platform: g.platform,
      kind: plan.kind,
      free: false,
      credits: 0,
      retryOf: g.id,
      fromPhoto: g.fromPhoto, // the same job again: made from the same things
      prompt: g.prompt,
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
      effect: plan.effect ?? null,
      sourceId: plan.sourceId ?? null,
      parentId: plan.parentId ?? null,
      scenes: plan.scenes,
      inputs: inputs as Prisma.InputJsonValue,
      status: "QUEUED",
    },
  });
  try {
    const s = await submitPlan(plan, true);
    await prisma.generation.update({ where: { id: copy.id }, data: { requestId: s.requestId, finalPrompt: s.finalPrompt, stage: s.stage } });
  } catch (e) {
    console.error("[admin] retry failed:", (e as Error).message);
    await prisma.generation.update({ where: { id: copy.id }, data: { status: "FAILED", error: "Could not start", finishedAt: new Date() } });
    throw new OpError("The job could not start. Nothing changed for the user.", 502);
  }
  await adminLog(actor, "generation.retry", g.id, { copy: copy.id, costUsd: plan.usd, note }, { reason: note });
  return { id: copy.id };
}
