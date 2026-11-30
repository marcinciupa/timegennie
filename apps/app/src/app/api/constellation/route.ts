import { NextResponse } from "next/server";
import { listConstellation, MAX_TAKE } from "@/lib/constellation";

export const dynamic = "force-dynamic";

// Public feed for the mobile app's Constellation tab; the web page /constellation renders the same list.
export async function GET(req: Request) {
  // ?take= up to MAX_TAKE (default 60); newest first.
  const take = Math.min(MAX_TAKE, Math.max(1, Number(new URL(req.url).searchParams.get("take")) || 60));
  const items = await listConstellation(take);
  return NextResponse.json({ items }, { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=60" } });
}
