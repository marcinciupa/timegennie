import { NextResponse } from "next/server";
import { currentUserId } from "@/lib/auth";
import { redeemCode } from "@/lib/promo";

// Wrong guesses per account: 10 per hour, so codes cannot be brute-forced from one account.
const misses = new Map<string, { n: number; reset: number }>();
const MAX_MISSES = 10;

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const now = Date.now();
  const m = misses.get(userId);
  if (m && m.reset > now && m.n >= MAX_MISSES) return NextResponse.json({ error: "Too many tries. Try again in an hour." }, { status: 429 });
  const { code } = (await req.json().catch(() => ({}))) as { code?: string };
  const r = await redeemCode(userId, String(code ?? ""));
  if (!r.ok) {
    const cur = m && m.reset > now ? m : { n: 0, reset: now + 3600_000 };
    misses.set(userId, { ...cur, n: cur.n + 1 });
    return NextResponse.json({ error: r.error }, { status: 400 });
  }
  return NextResponse.json(r);
}
