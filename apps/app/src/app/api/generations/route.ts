import { NextResponse } from "next/server";
import { currentUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { JobRequest } from "@/lib/jobs";
import { startGeneration } from "@/lib/startGeneration";
import { OWNER_VISIBLE, toDto } from "@/lib/dto";
import { asPlatform } from "@/lib/admin";

export async function GET() {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const rows = await prisma.generation.findMany({ where: { userId, ...OWNER_VISIBLE }, orderBy: { createdAt: "desc" }, take: 80 });
  return NextResponse.json({ items: rows.map(toDto) });
}

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as JobRequest;
  // Mobile apps send X-TimeGennie-Platform: ios | android; the browser sends nothing (= web).
  const r = await startGeneration(userId, body, asPlatform(req.headers.get("x-timegennie-platform")));
  return NextResponse.json(r.json, { status: r.status });
}
