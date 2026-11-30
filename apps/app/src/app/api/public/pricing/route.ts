import { NextResponse } from "next/server";
import { publicPricing } from "@/lib/pricing";

// One source for every price the public sees: the landing reads this. Prices only, no costs and no margins.
export async function GET() {
  return NextResponse.json(await publicPricing(), { headers: { "Cache-Control": "public, max-age=60" } });
}
