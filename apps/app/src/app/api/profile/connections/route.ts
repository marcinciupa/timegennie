import { NextResponse } from "next/server";
import { currentUserId } from "@/lib/auth";
import { connectionsOf } from "@/lib/connections";
import { disconnectApp } from "@/lib/oauth";

// Profile → Connected apps: the chat apps that can create on this account, and cutting one off.
// Disconnecting ends every token that app holds for this account at once; the app has to be allowed again to come back.

export async function GET() {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  return NextResponse.json({ connections: await connectionsOf(userId) });
}

export async function DELETE(req: Request) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { clientId?: unknown } | null;
  const clientId = typeof body?.clientId === "string" ? body.clientId : "";
  if (!clientId || clientId.length > 300) return NextResponse.json({ error: "Say which app to disconnect." }, { status: 400 });
  const ended = await disconnectApp(userId, clientId);
  return NextResponse.json({ ok: true, ended, connections: await connectionsOf(userId) });
}
