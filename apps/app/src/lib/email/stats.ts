import "server-only";
import { prisma } from "../prisma";

// How many emails of each kind went out, per day (Admin → Emails). Counts only: no address, no person, no message,
// so it holds no personal data. Resend's own log has the single messages. Kept 400 days (lib/retention.ts).

/** Never throws: counting must not fail a send. */
export async function noteSent(kind: string, ok: boolean, now = new Date()): Promise<void> {
  const day = now.toISOString().slice(0, 10);
  try {
    await prisma.$executeRaw`
      INSERT INTO "EmailStat" ("kind", "day", "sent", "failed", "lastSentAt", "lastFailedAt")
      VALUES (${kind}, ${day}::date, ${ok ? 1 : 0}, ${ok ? 0 : 1}, ${ok ? now : null}, ${ok ? null : now})
      ON CONFLICT ("kind", "day") DO UPDATE SET
        "sent" = "EmailStat"."sent" + EXCLUDED."sent",
        "failed" = "EmailStat"."failed" + EXCLUDED."failed",
        "lastSentAt" = COALESCE(EXCLUDED."lastSentAt", "EmailStat"."lastSentAt"),
        "lastFailedAt" = COALESCE(EXCLUDED."lastFailedAt", "EmailStat"."lastFailedAt")`;
  } catch (e) {
    console.error("[mail] could not count the email:", (e as Error).message);
  }
}

export type KindStats = { sent: number; failed: number; lastSentAt: Date | null; lastFailedAt: Date | null };

/** Per kind over the last `days` days, today included. */
export async function emailStats(days = 30, now = new Date()): Promise<Map<string, KindStats>> {
  const since = new Date(`${new Date(now.getTime() - (days - 1) * 86_400_000).toISOString().slice(0, 10)}T00:00:00Z`);
  const rows = await prisma.emailStat.findMany({ where: { day: { gte: since } } });
  const out = new Map<string, KindStats>();
  const later = (a: Date | null, b: Date | null) => (!a ? b : !b ? a : a > b ? a : b);
  for (const r of rows) {
    const s = out.get(r.kind) ?? { sent: 0, failed: 0, lastSentAt: null, lastFailedAt: null };
    out.set(r.kind, { sent: s.sent + r.sent, failed: s.failed + r.failed, lastSentAt: later(s.lastSentAt, r.lastSentAt), lastFailedAt: later(s.lastFailedAt, r.lastFailedAt) });
  }
  return out;
}

/** The last one ever, per kind: some are rare (a statement of reasons may not go out for months). */
export async function lastSentByKind(): Promise<Map<string, Date>> {
  const rows = await prisma.emailStat.groupBy({ by: ["kind"], _max: { lastSentAt: true } });
  return new Map(rows.flatMap((r) => (r._max.lastSentAt ? [[r.kind, r._max.lastSentAt] as [string, Date]] : [])));
}
