import { NextResponse } from "next/server";
import { handleStripeEvent } from "@/lib/payments";
import { getStripe, webhookSecret } from "@/lib/stripe";

export const dynamic = "force-dynamic";

// Signed by Stripe, so no session. Any answer other than 2xx makes Stripe send the event again, for up to three days.
export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = webhookSecret();
  if (!stripe || !secret) return NextResponse.json({ error: "Not configured" }, { status: 503 });
  const body = await req.text(); // the signature covers the raw bytes
  let event;
  try {
    event = stripe.webhooks.constructEvent(body, req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }
  try {
    await handleStripeEvent(event);
  } catch (e) {
    console.error(`[payments] ${event.type} ${event.id} failed:`, (e as Error).message);
    return NextResponse.json({ error: "Try again" }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
