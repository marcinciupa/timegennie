import { NextResponse } from "next/server";
import { devLinksEnabled, issueMobileToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// TEMPORARY — development only. Signs the mobile app in as any email without a magic link,
// the same way the login page's "Dev: open magic link" button does. Gated by DEV_MAGIC_LINKS,
// which is never set on a public server. Remove once the mobile magic-link flow exists.
export async function POST(req: Request) {
  if (!devLinksEnabled) return NextResponse.json({ error: "Not available" }, { status: 404 });
  const { email } = (await req.json().catch(() => ({}))) as { email?: string };
  const e = String(email ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return NextResponse.json({ error: "Enter an email" }, { status: 400 });
  const user = await prisma.user.upsert({ where: { email: e }, update: {}, create: { email: e } });
  if (user.blockedAt) return NextResponse.json({ error: "This account is blocked." }, { status: 403 });
  return NextResponse.json({ token: await issueMobileToken(user.id) });
}
