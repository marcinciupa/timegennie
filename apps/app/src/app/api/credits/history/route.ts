import { NextResponse } from "next/server";
import { currentUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// The same "Recent activity" list the Get Moments page renders, for the mobile app. Labels are
// user-visible (the app prints them as they are): say Moments, never credits.
const LABEL: Record<string, string> = {
  SIGNUP_BONUS: "Welcome Moments",
  GENERATION: "Created",
  REFUND: "Refund",
  PURCHASE: "Top-up",
  ADMIN: "Added by TimeGennie",
  PROMO: "Promo code",
  AD_REWARD: "Collected from an ad",
};

export async function GET() {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const rows = await prisma.creditEntry.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 30 });
  return NextResponse.json({
    items: rows.map((r) => ({ id: r.id, label: LABEL[r.reason] ?? r.reason, note: r.note ?? null, amount: r.amount, at: r.createdAt.toISOString() })),
  });
}
