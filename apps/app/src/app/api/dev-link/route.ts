import { NextResponse } from "next/server";
import { devLinksEnabled, devMagicLinks } from "@/lib/auth";

// Dev only: returns the last magic link for an email when no SMTP is configured.
export async function GET(req: Request) {
  if (!devLinksEnabled) {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }
  const email = (new URL(req.url).searchParams.get("email") ?? "").toLowerCase();
  return NextResponse.json({ url: devMagicLinks.get(email) ?? null });
}
