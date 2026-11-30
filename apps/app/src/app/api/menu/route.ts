import { NextResponse } from "next/server";
import { currentUserId } from "@/lib/auth";
import { menuFor } from "@/lib/menuView";

export const dynamic = "force-dynamic";

// GET /api/menu → the models the form offers this person (lib/menuView.ts).
export async function GET() {
  const models = await menuFor(await currentUserId());
  return NextResponse.json({ models }, { headers: { "Cache-Control": "private, no-store" } });
}
