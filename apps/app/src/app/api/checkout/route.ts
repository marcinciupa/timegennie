import { NextResponse } from "next/server";
import { isAdminEmail } from "@/lib/admin";
import { currentUserId } from "@/lib/auth";
import { createCheckout } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { checkoutOpenFor } from "@/lib/stripe";

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
  if (!user?.email) return NextResponse.json({ error: "Your account has no email address." }, { status: 400 });
  if (!checkoutOpenFor(isAdminEmail(user.email))) return NextResponse.json({ error: "Checkout opens soon." }, { status: 403 });
  const body = (await req.json().catch(() => ({}))) as { pick?: unknown; customUsd?: unknown; agree?: unknown };
  const r = await createCheckout({ userId, email: user.email, pick: body.pick, customUsd: body.customUsd, agreed: body.agree });
  if ("error" in r) return NextResponse.json({ error: r.error }, { status: r.status });
  return NextResponse.json({ url: r.url });
}
