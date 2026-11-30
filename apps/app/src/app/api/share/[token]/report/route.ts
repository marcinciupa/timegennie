import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { REPORT_REASONS } from "@/lib/reportReasons";
import { SHARE_ID, ipHash } from "@/lib/share";
import { notifyReportReceived } from "@/lib/moderation";

// Anyone watching a public link can report it, no account needed (EU DSA notice and action).
// Reports wait in /admin/reports. Max 5 an hour from one address; the same open report twice is not stored again.

const REASONS = new Set<string>(REPORT_REASONS.map((r) => r.id));
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const body = (await req.json().catch(() => null)) as { reason?: unknown; details?: unknown; email?: unknown; name?: unknown; goodFaith?: unknown } | null;
  const reason = String(body?.reason ?? "");
  if (!REASONS.has(reason)) return NextResponse.json({ error: "Pick a reason." }, { status: 400 });
  const details = String(body?.details ?? "").trim().slice(0, 2000) || null;
  const email = String(body?.email ?? "").trim().slice(0, 200) || null;
  const name = String(body?.name ?? "").trim().slice(0, 120) || null;
  const goodFaith = body?.goodFaith === true;
  if (email && !EMAIL.test(email)) return NextResponse.json({ error: "Check the email address." }, { status: 400 });

  const g = SHARE_ID.test(token) ? await prisma.generation.findUnique({ where: { shareId: token }, select: { id: true } }) : null;
  if (!g) return NextResponse.json({ error: "This link no longer works." }, { status: 404 });

  const ip = ipHash(req);
  if (ip) {
    const lastHour = await prisma.shareReport.count({ where: { ipHash: ip, createdAt: { gt: new Date(Date.now() - 3_600_000) } } });
    if (lastHour >= 5) return NextResponse.json({ error: "Too many reports from here. Try again in an hour." }, { status: 429 });
    if (await prisma.shareReport.findFirst({ where: { ipHash: ip, generationId: g.id, resolvedAt: null }, select: { id: true } })) {
      return NextResponse.json({ ok: true });
    }
  }
  await prisma.shareReport.create({ data: { generationId: g.id, reason, details, email, name, goodFaith, ipHash: ip } });
  if (email) void notifyReportReceived(email); // receipt (DSA art. 16(4)); never blocks the answer
  return NextResponse.json({ ok: true });
}
