import { NextResponse } from "next/server";
import { currentUserId } from "@/lib/auth";
import { planJob, type JobRequest } from "@/lib/jobs";

// POST /api/quote with the same body as /api/generations → { credits }. Inputs are not required for a quote.
export async function POST(req: Request) {
  const userId = (await currentUserId()) ?? "anonymous";
  const body = (await req.json().catch(() => ({}))) as JobRequest;
  try {
    const r = await planJob(userId, body, { resolveInputs: false });
    if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status ?? 400 });
    return NextResponse.json({ credits: r.plan.credits, seconds: r.plan.seconds, preset: r.plan.preset });
  } catch (e) {
    console.error("[quote]", (e as Error).message);
    return NextResponse.json({ error: "Pricing unavailable, try again" }, { status: 502 });
  }
}
