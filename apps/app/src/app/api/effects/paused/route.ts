import { NextResponse } from "next/server";
import { pausedEffects } from "@/lib/effectSettings";

export const dynamic = "force-dynamic";

// Effect ids an admin paused — the rails hide them and the effect page says so. Public: ids only.
export async function GET() {
  return NextResponse.json({ paused: [...(await pausedEffects())] });
}
