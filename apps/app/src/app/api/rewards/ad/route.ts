import { NextResponse } from "next/server";
import { currentUserId, devLinksEnabled } from "@/lib/auth";
import { grantAdReward } from "@/lib/rewards";

// DEV ONLY: the apps call this instead of a real rewarded ad while AdMob is not wired (Expo Go cannot
// load it). Same gate as the dev magic links, so it never exists on a public server.
export async function POST() {
  if (!devLinksEnabled) return NextResponse.json({ error: "Not available" }, { status: 404 });
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const r = await grantAdReward(userId, `dev:${Date.now()}`);
  return NextResponse.json(r, { status: r.ok ? 200 : 400 });
}
