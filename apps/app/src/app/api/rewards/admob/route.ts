import { NextResponse } from "next/server";
import { grantAdReward, verifyAdmobCallback } from "@/lib/rewards";

export const dynamic = "force-dynamic";

// AdMob rewarded-ad server-side verification callback. Set this URL in the AdMob ad unit; the app passes
// our user id as `user_id` when it loads the ad. Google retries on non-2xx, so a duplicate is a 200.
export async function GET(req: Request) {
  const url = new URL(req.url);
  if (!(await verifyAdmobCallback(url))) return NextResponse.json({ error: "Bad signature" }, { status: 403 });
  const userId = url.searchParams.get("user_id");
  const tx = url.searchParams.get("transaction_id");
  if (!userId || !tx) return NextResponse.json({ error: "Missing user_id or transaction_id" }, { status: 400 });
  const r = await grantAdReward(userId, `admob:${tx}`);
  return NextResponse.json(r, { status: 200 });
}
