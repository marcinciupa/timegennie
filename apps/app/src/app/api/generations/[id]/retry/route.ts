import { NextResponse } from "next/server";
import { currentUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startGeneration } from "@/lib/startGeneration";
import type { JobRequest } from "@/lib/jobs";

// POST /api/generations/<id>/retry: start a failed generation again with the same settings, as a new
// row (the failed one stays until deleted). Only for jobs without uploaded files: those are rebuilt
// from upload ids the apps no longer hold, so the apps prefill the form instead ("reuse": true).
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const { id } = await ctx.params;
  const g = await prisma.generation.findFirst({ where: { id, userId } });
  if (!g) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (g.status !== "FAILED") return NextResponse.json({ error: "Only a failed creation can be retried." }, { status: 409 });

  const inputs = (g.inputs ?? {}) as Record<string, unknown>;
  const hasFiles = !!(inputs.first || inputs.last || inputs.refs || inputs.images || inputs.faceFile || inputs.scenes || g.kind === "talking");
  if (hasFiles) return NextResponse.json({ error: "This one needs its photos again. Open it in Create.", reuse: true }, { status: 400 });

  let body: JobRequest;
  if (g.kind === "upscale") {
    body = { kind: "upscale", parentId: g.parentId ?? undefined, upscaler: (inputs.upscaler as "hd" | "hd-pro" | undefined) ?? "hd" };
  } else {
    body = {
      kind: g.kind as JobRequest["kind"],
      prompt: g.prompt,
      aspect: g.aspect as JobRequest["aspect"],
      seconds: g.seconds || undefined,
      effectId: g.effect ?? undefined,
      sourceId: g.sourceId ?? undefined,
      ...(g.kind === "image" ? {} : { preset: (g.preset === "premium" ? "premium" : "fast") as "fast" | "premium" }),
    };
  }
  const platform = req.headers.get("x-timegennie-platform") ?? g.platform;
  const r = await startGeneration(userId, body, platform);
  return NextResponse.json(r.json, { status: r.status });
}
