import { NextResponse } from "next/server";
import { PROMOS } from "@/components/promos";
import { timelineData } from "@/lib/timelineData";

// The mobile app's timeline (apps/mobile): every stop with its presets, context and examples, the bands and the sample
// people, and the campaign that holds the stage today (its bar, its colors). Public, like the /timeline page; never the
// prompts. Picture paths are relative to the app's origin.
export const dynamic = "force-dynamic";

export function GET() {
  const data = timelineData();
  const promo = data.stage ? (PROMOS[data.stage as keyof typeof PROMOS] ?? null) : null;
  return NextResponse.json({ ...data, promo }, { headers: { "Cache-Control": "public, max-age=300" } });
}
