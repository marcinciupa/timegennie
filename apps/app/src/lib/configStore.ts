import "server-only";
import type { ConfigRevision, Prisma } from "@prisma/client";
import { prisma } from "./prisma";

// Models and prices live as versions: one open draft per kind, one live version, the older ones for rollback.
// No live version means the defaults in the code. The live version is read on every job, so it is cached for a moment;
// a publish clears the cache at once and a change works from the next job.

export type ConfigKind = "models" | "pricing";

// The database returns JSON keys in its own order, so "the same" has to ignore the order.
const canonical = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(canonical) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).sort(([x], [y]) => x.localeCompare(y)).map(([k, w]) => [k, canonical(w)])) : v;
export const canonicalJson = (v: unknown) => JSON.stringify(canonical(v));

const TTL_MS = 10_000;
const g = globalThis as unknown as { __gtLiveConfig?: Map<ConfigKind, { row: ConfigRevision | null; at: number }> };
const cache = (g.__gtLiveConfig ??= new Map());

export async function liveRevision(kind: ConfigKind): Promise<ConfigRevision | null> {
  const hit = cache.get(kind);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.row;
  const row = await prisma.configRevision.findFirst({ where: { kind, status: "live" }, orderBy: { publishedAt: "desc" } });
  cache.set(kind, { row, at: Date.now() });
  return row;
}

export const forgetLive = (kind: ConfigKind) => void cache.delete(kind);

export const openDraft = (kind: ConfigKind) => prisma.configRevision.findFirst({ where: { kind, status: "draft" }, orderBy: { createdAt: "desc" } });

export const revisionHistory = (kind: ConfigKind, take = 20) =>
  prisma.configRevision.findMany({ where: { kind, status: { in: ["live", "old"] } }, orderBy: { publishedAt: "desc" }, take });

/** Replaces the open draft, or starts one. One draft at a time: two half-finished ideas can't both be published. */
export async function saveDraftRow(kind: ConfigKind, data: Prisma.InputJsonValue, note: string | null, by: string): Promise<ConfigRevision> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`config:${kind}`}))`;
    const live = await tx.configRevision.findFirst({ where: { kind, status: "live" }, select: { id: true } });
    const open = await tx.configRevision.findFirst({ where: { kind, status: "draft" }, select: { id: true } });
    if (open) return tx.configRevision.update({ where: { id: open.id }, data: { data, note, createdBy: by, basedOn: live?.id ?? null, createdAt: new Date() } });
    return tx.configRevision.create({ data: { kind, status: "draft", data, note, createdBy: by, basedOn: live?.id ?? null } });
  });
}

/**
 * Makes a draft the live version and retires the previous one. `previewed` is the content the checks ran on: if the draft
 * was rewritten since (they take a while, they ask the provider), nothing goes live. Null means that.
 */
export async function makeLive(kind: ConfigKind, id: string, by: string, note: string | null, previewed: unknown): Promise<ConfigRevision | null> {
  const row = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`config:${kind}`}))`;
    const r = await tx.configRevision.findFirst({ where: { id, kind, status: "draft" } });
    if (!r || canonicalJson(r.data) !== canonicalJson(previewed)) return null;
    await tx.configRevision.updateMany({ where: { kind, status: "live" }, data: { status: "old" } });
    return tx.configRevision.update({ where: { id }, data: { status: "live", publishedBy: by, publishedAt: new Date(), note: note ?? r.note } });
  });
  forgetLive(kind);
  return row;
}

/** A rollback is a new live version with the old content, so the history reads straight. */
export async function copyAndMakeLive(kind: ConfigKind, from: ConfigRevision, by: string, note: string): Promise<ConfigRevision> {
  const row = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`config:${kind}`}))`;
    const live = await tx.configRevision.findFirst({ where: { kind, status: "live" }, select: { id: true } });
    await tx.configRevision.updateMany({ where: { kind, status: "live" }, data: { status: "old" } });
    return tx.configRevision.create({
      data: { kind, status: "live", data: from.data as Prisma.InputJsonValue, note, basedOn: live?.id ?? null, createdBy: by, publishedBy: by, publishedAt: new Date() },
    });
  });
  forgetLive(kind);
  return row;
}

export const discardDraftRow = (kind: ConfigKind) => prisma.configRevision.updateMany({ where: { kind, status: "draft" }, data: { status: "discarded" } });
