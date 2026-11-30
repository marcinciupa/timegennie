import "server-only";
import { statfs } from "node:fs/promises";
import { Prisma } from "@prisma/client";
import { RESERVE_USD, refusals } from "./headroom";
import { livePricing } from "./pricing";
import { pollerState } from "./poller";
import { prisma } from "./prisma";
import { providerOf } from "./providers";
import { costHealth } from "./realCost";

// What the panel and the API read. One query each, so both see the same numbers.

const DAY = 86_400_000;

// ─── Accounts ───

export const USER_FILTERS = { all: "All", credits: "With credits", bought: "Bought", inactive: "Inactive 30 days", blocked: "Blocked" } as const;
export const USER_SORTS = { joined: "Newest", spent: "Used most", balance: "Highest balance", last: "Last active" } as const;
export type UserFilter = keyof typeof USER_FILTERS;
export type UserSort = keyof typeof USER_SORTS;
export const asUserFilter = (v: unknown): UserFilter => (typeof v === "string" && v in USER_FILTERS ? (v as UserFilter) : "all");
export const asUserSort = (v: unknown): UserSort => (typeof v === "string" && v in USER_SORTS ? (v as UserSort) : "joined");

export interface UserRow {
  id: string;
  email: string | null;
  credits: number;
  platform: string;
  blockedAt: Date | null;
  createdAt: Date;
  used: number; // credits used on jobs, after refunds
  made: number;
  lastAt: Date | null;
  lastIp: string | null; // the address last seen
  ipCount: number; // addresses kept for the account
  ipShared: number; // other accounts seen at the last address
}

export async function listUsers(a: { q?: string; filter?: UserFilter; sort?: UserSort; page?: number; limit?: number }): Promise<{ total: number; rows: UserRow[] }> {
  const q = (a.q ?? "").trim();
  const conds: Prisma.Sql[] = [Prisma.sql`TRUE`];
  // An email address, part of one, or the start of an IP address ("203.0.113." finds the whole block).
  const like = q.replace(/[\\%_]/g, "\\$&");
  if (q) conds.push(Prisma.sql`(u.email ILIKE ${`%${like}%`} OR EXISTS (SELECT 1 FROM "UserIp" s WHERE s."userId" = u.id AND s.ip LIKE ${`${like}%`}))`);
  const filter = a.filter ?? "all";
  if (filter === "credits") conds.push(Prisma.sql`u.credits > 0`);
  if (filter === "blocked") conds.push(Prisma.sql`u."blockedAt" IS NOT NULL`);
  if (filter === "bought") conds.push(Prisma.sql`EXISTS (SELECT 1 FROM "CreditEntry" c WHERE c."userId" = u.id AND c.reason = 'PURCHASE')`);
  if (filter === "inactive") conds.push(Prisma.sql`NOT EXISTS (SELECT 1 FROM "Generation" g WHERE g."userId" = u.id AND g."createdAt" > now() - interval '30 days')`);
  const where = Prisma.join(conds, " AND ");
  const order = {
    joined: Prisma.sql`u."createdAt" DESC`,
    spent: Prisma.sql`used DESC, u."createdAt" DESC`,
    balance: Prisma.sql`u.credits DESC, u."createdAt" DESC`,
    last: Prisma.sql`"lastAt" DESC NULLS LAST, u."createdAt" DESC`,
  }[a.sort ?? "joined"];
  const limit = Math.min(10_000, Math.max(1, a.limit ?? 50));
  const offset = (Math.max(1, a.page ?? 1) - 1) * limit;
  const [count, rows] = await Promise.all([
    prisma.$queryRaw<{ n: bigint }[]>`SELECT count(*) AS n FROM "User" u WHERE ${where}`,
    prisma.$queryRaw<(Omit<UserRow, "used" | "made" | "ipCount" | "ipShared"> & { used: bigint; made: bigint; ipCount: bigint | null; ipShared: bigint | null })[]>`
      SELECT u.id, u.email, u.credits, u.platform, u."blockedAt", u."createdAt",
        COALESCE((SELECT -SUM(c.amount) FROM "CreditEntry" c WHERE c."userId" = u.id AND c.reason IN ('GENERATION', 'REFUND')), 0) AS used,
        (SELECT count(*) FROM "Generation" g WHERE g."userId" = u.id AND g.platform <> 'sample') AS made,
        (SELECT max(g."createdAt") FROM "Generation" g WHERE g."userId" = u.id AND g.platform <> 'sample') AS "lastAt",
        ip.ip AS "lastIp", ip.n AS "ipCount", ip.shared AS "ipShared"
      FROM "User" u
      LEFT JOIN LATERAL (
        SELECT i.ip,
          (SELECT count(*) FROM "UserIp" a WHERE a."userId" = u.id) AS n,
          (SELECT count(*) FROM "UserIp" o WHERE o.ip = i.ip AND o."userId" <> u.id) AS shared
        FROM "UserIp" i WHERE i."userId" = u.id ORDER BY i."lastSeenAt" DESC LIMIT 1
      ) ip ON TRUE
      WHERE ${where}
      ORDER BY ${order}
      LIMIT ${limit} OFFSET ${offset}`,
  ]);
  return { total: Number(count[0]?.n ?? 0), rows: rows.map((r) => ({ ...r, used: Number(r.used), made: Number(r.made), ipCount: Number(r.ipCount ?? 0), ipShared: Number(r.ipShared ?? 0) })) };
}

// ─── Generations ───

export const GEN_KINDS = ["image", "text-to-video", "image-to-video", "reference-to-video", "talking", "upscale"];
export const GEN_STATUSES = ["QUEUED", "PROCESSING", "SAVING", "DONE", "FAILED"] as const;
export const GEN_PRESETS = ["image", "image-pro", "fast", "premium", "hd", "hd-pro"];
export const GEN_PLATFORMS = ["web", "ios", "android", "api", "sample"];

export interface GenFilter {
  kind?: string;
  status?: string;
  platform?: string;
  effect?: string;
  preset?: string;
  model?: string;
  user?: string;
  days?: number | null;
  /** Searches ids and the owner's email; with `prompts` also the prompt text. */
  q?: string;
  prompts?: boolean;
  /** "explore": Public, on Explore now. "link": shared at all, Public or Link only. */
  shared?: string;
}

export function generationWhere(f: GenFilter): Prisma.GenerationWhereInput {
  const q = (f.q ?? "").trim();
  return {
    ...(f.kind && GEN_KINDS.includes(f.kind) ? { kind: f.kind } : {}),
    ...(f.status && (GEN_STATUSES as readonly string[]).includes(f.status) ? { status: f.status as (typeof GEN_STATUSES)[number] } : {}),
    ...(f.platform && GEN_PLATFORMS.includes(f.platform) ? { platform: f.platform } : { platform: { not: "sample" } }),
    ...(f.effect ? (f.effect === "none" ? { effect: null } : { effect: f.effect }) : {}),
    ...(f.preset && GEN_PRESETS.includes(f.preset) ? { preset: f.preset } : {}),
    ...(f.model ? { model: f.model } : {}),
    ...(f.user ? { userId: f.user } : {}),
    ...(f.shared === "explore" ? { shareId: { not: null }, listedAt: { not: null } } : f.shared === "link" ? { shareId: { not: null } } : {}),
    ...(f.days ? { createdAt: { gte: new Date(Date.now() - f.days * DAY) } } : {}),
    ...(q
      ? {
          OR: [
            ...(f.prompts ? [{ prompt: { contains: q, mode: "insensitive" as const } }] : []),
            { user: { email: { contains: q, mode: "insensitive" as const } } },
            { id: q },
            { requestId: q },
          ],
        }
      : {}),
  };
}

/** A generation without what the person typed: the `read` scope sees this, `read:prompts` sees more. */
export function genSummary(g: Prisma.GenerationGetPayload<object> & { user?: { email: string | null } | null }) {
  return {
    id: g.id,
    userId: g.userId,
    email: g.user?.email,
    kind: g.kind,
    status: g.status,
    preset: g.preset,
    provider: g.provider,
    model: g.model,
    aspect: g.aspect,
    seconds: g.seconds,
    width: g.width,
    height: g.height,
    credits: g.credits,
    free: g.free,
    costUsd: g.costUsd, // what the platform billed once it said, the quote before that
    quotedUsd: g.quotedUsd ?? g.costUsd,
    costFinal: g.costFinal,
    costAt: g.costAt,
    platform: g.platform,
    effect: g.effect,
    scenes: g.scenes,
    error: g.error,
    parentId: g.parentId,
    sourceId: g.sourceId,
    retryOf: g.retryOf,
    shared: !!g.shareId,
    shareBlocked: !!g.shareBlockedAt,
    listed: !!g.listedAt, // Public: on Explore
    exploreBlocked: !!g.exploreBlockedAt,
    likes: g.likeCount,
    fromPhoto: g.fromPhoto,
    removedAt: g.removedAt,
    file: g.resultPath,
    createdAt: g.createdAt,
    finishedAt: g.finishedAt,
  };
}

// ─── System ───

const LOW_BALANCE_USD = 20;
const STUCK_MS = 15 * 60_000;

export async function systemState() {
  const poller = pollerState();
  const [queue, oldest, stuck, failures, balance, disk, pricing, keyLimit, cost] = await Promise.all([
    prisma.generation.groupBy({ by: ["status"], where: { status: { in: ["QUEUED", "PROCESSING", "SAVING"] } }, _count: true }),
    prisma.generation.findFirst({ where: { status: { in: ["QUEUED", "PROCESSING", "SAVING"] } }, orderBy: { createdAt: "asc" }, select: { id: true, createdAt: true } }),
    prisma.generation.count({ where: { status: { in: ["QUEUED", "PROCESSING", "SAVING"] }, createdAt: { lt: new Date(Date.now() - STUCK_MS) } } }),
    prisma.generation.groupBy({
      by: ["error"],
      where: { status: "FAILED", createdAt: { gte: new Date(Date.now() - 7 * DAY) } },
      _count: true,
      _max: { createdAt: true },
      orderBy: { _count: { error: "desc" } },
      take: 12,
    }),
    (providerOf("deapi").balance?.() ?? Promise.resolve(null)).catch(() => null),
    statfs(process.env.MEDIA_DIR || "./data/media").catch(() => null),
    livePricing(),
    (providerOf("deapi").keyLimit?.() ?? Promise.resolve(null)).catch(() => null),
    costHealth(),
  ]);
  const tickAge = poller.lastTickAt ? Date.now() - poller.lastTickAt.getTime() : Infinity;
  // Docker Desktop's file sharing on a Mac reports nonsense block sizes; anything over 100 TB is not a real disk.
  const freeGb = disk && disk.blocks * disk.bsize < 1e14 ? (disk.bavail * disk.bsize) / 1e9 : null;
  return {
    poller: { ok: tickAge < 60_000, lastTickAt: poller.lastTickAt, lastError: poller.lastError },
    queue: Object.fromEntries((["QUEUED", "PROCESSING", "SAVING"] as const).map((s) => [s, queue.find((q) => q.status === s)?._count ?? 0])) as Record<"QUEUED" | "PROCESSING" | "SAVING", number>,
    oldest,
    stuck,
    failures: failures.map((f) => ({ error: f.error, count: f._count, lastAt: f._max.createdAt })),
    balanceUsd: balance,
    lowBalance: balance !== null && balance < LOW_BALANCE_USD,
    lowBalanceUsd: LOW_BALANCE_USD,
    // The key's own spend limit at deAPI: jobs past it are refused before anyone is charged (lib/headroom.ts).
    keyLimit: keyLimit && keyLimit.limit !== null ? { ...keyLimit, low: keyLimit.left !== null && keyLimit.left < RESERVE_USD } : null,
    refusals: refusals(),
    // Billed amounts (lib/realCost.ts): paid jobs whose cost broke the margin floor, and amounts still waiting to settle.
    belowFloor: cost.belowFloor,
    marginFloor: cost.marginFloor,
    estimatedCosts: cost.estimated,
    freeGb,
    pricing,
  };
}

// ─── The action log ───

export interface LogFilter {
  action?: string;
  actor?: string;
  email?: string;
  target?: string;
  days?: number;
  page?: number;
  limit?: number;
}

export async function listLog(f: LogFilter) {
  const where: Prisma.AdminLogWhereInput = {
    ...(f.action ? { action: { startsWith: f.action } } : {}),
    ...(f.actor === "panel" || f.actor === "key" ? { actor: f.actor } : {}),
    ...(f.email ? { adminEmail: { contains: f.email, mode: "insensitive" as const } } : {}),
    ...(f.target ? { target: f.target } : {}),
    ...(f.days ? { createdAt: { gte: new Date(Date.now() - f.days * DAY) } } : {}),
  };
  const limit = Math.min(200, Math.max(1, f.limit ?? 50));
  const [total, rows] = await Promise.all([
    prisma.adminLog.count({ where }),
    prisma.adminLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (Math.max(1, f.page ?? 1) - 1) * limit, take: limit }),
  ]);
  return { total, rows };
}

// ─── CSV ───

/** A cell starting with = + - @ would run as a formula in a spreadsheet, so it gets a leading apostrophe. */
export function csv(rows: (string | number | boolean | Date | null | undefined)[][]): string {
  const cell = (v: string | number | boolean | Date | null | undefined) => {
    if (v === null || v === undefined) return "";
    if (typeof v === "number" || typeof v === "boolean") return String(v);
    const s = v instanceof Date ? v.toISOString() : v;
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

// cost_usd is what the platform billed once it said (cost_final: for good), the quote before that; quoted_usd is the quote.
export const GEN_CSV_HEAD = ["id", "created", "finished", "user", "kind", "status", "preset", "provider", "model", "aspect", "seconds", "credits", "free", "cost_usd", "platform", "effect", "error", "quoted_usd", "cost_final"];
export const genCsvRow = (g: ReturnType<typeof genSummary>) => [g.id, g.createdAt, g.finishedAt, g.userId, g.kind, g.status, g.preset, g.provider, g.model, g.aspect, g.seconds, g.credits, g.free, g.costUsd, g.platform, g.effect, g.error, g.quotedUsd, g.costFinal];
export const CSV_MAX_ROWS = 10_000;
