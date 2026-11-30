import "server-only";
import path from "node:path";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { debit, credit } from "./credits";
import { freeStardustLeft } from "./allowance";
import { planJob, submitPlan, type JobRequest } from "./jobs";
import { roomFor, tookFrom } from "./headroom";
import { toDto } from "./dto";
import { madeFromPhoto } from "./explore";

// One path for every way of starting a job (web form, MCP): plan → reserve under a per-user lock → charge → submit.

// Concurrent jobs per user — images are quick, so they get their own lane.
const MAX_ACTIVE_VIDEOS = 3;
const MAX_ACTIVE_IMAGES = 4;

export interface StartResult {
  status: number;
  json: Record<string, unknown>;
}

const res = (json: Record<string, unknown>, init?: { status: number }): StartResult => ({ status: init?.status ?? 200, json });

export async function startGeneration(userId: string, body: JobRequest, platform: string = "web"): Promise<StartResult> {
  const owner = await prisma.user.findUnique({ where: { id: userId }, select: { blockedAt: true } });
  if (!owner || owner.blockedAt) return res({ error: "This account is blocked." }, { status: 403 });
  const planned = await planJob(userId, body, { resolveInputs: true }).catch((e) => {
    console.error("[generations] plan failed:", (e as Error).message);
    return { ok: false as const, error: "Pricing unavailable, try again", status: 502 };
  });
  if (!planned.ok) return res({ error: planned.error }, { status: planned.status ?? 400 });
  const plan = planned.plan;
  // The platform's balance and our key's spend limit must cover the job: refused here, nothing is charged (lib/headroom.ts).
  const busy = await roomFor(plan.provider, plan.usd, plan.model);
  if (busy) return res({ error: busy }, { status: 503 });

  const isImage = plan.kind === "image";
  const limit = isImage ? MAX_ACTIVE_IMAGES : MAX_ACTIVE_VIDEOS;
  const inputs = { ...plan.inputs, ...(plan.files.face ? { faceFile: path.basename(plan.files.face) } : {}), ...(plan.voiceProvider ? { voiceProvider: plan.voiceProvider } : {}) };
  const expected = typeof body.expectedCredits === "number" ? body.expectedCredits : null;

  // One pocket: the daily free Moments pays first, the balance pays the rest.
  // Sum + insert run under a per-user advisory lock, so parallel requests cannot all spend the last free Moments.
  const gen = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${userId}))`;
    const active = await tx.generation.count({
      where: { userId, status: { in: ["QUEUED", "PROCESSING", "SAVING"] }, kind: isImage ? "image" : { not: "image" } },
    });
    if (active >= limit) return null;
    const fromPool = Math.min(plan.credits, await freeStardustLeft(userId, tx));
    // Terms: the price went up after it was shown, so the person sees the new one before anything is charged.
    if (fromPool < plan.credits && expected !== null && plan.credits > expected) return "price" as const;
    return tx.generation.create({
      data: {
      userId,
      platform,
      kind: plan.kind,
      free: fromPool >= plan.credits,
      freeCredits: fromPool,
      credits: plan.credits - fromPool,
      prompt: plan.kind === "talking" ? String(plan.inputs.script ?? "") : plan.prompt || plan.basePrompt,
      preset: plan.preset,
      model: plan.model,
      provider: plan.provider,
      aspect: plan.aspect,
      seconds: plan.seconds,
      width: plan.width,
      height: plan.height,
      frames: plan.frames,
      fps: plan.fps,
      costUsd: plan.usd,
      effect: plan.effect ?? null,
      sourceId: plan.sourceId ?? null,
      parentId: plan.parentId ?? null,
      scenes: plan.scenes,
      inputs: inputs as Prisma.InputJsonValue,
      fromPhoto: await madeFromPhoto({ inputs, sourceId: plan.sourceId, parentId: plan.parentId }, tx),
      status: "QUEUED",
      },
    });
  });
  if (!gen)
    return res(
      {
        error: isImage
          ? `${limit} images are already rendering. Start the next one when one finishes.`
          : `${limit} videos are already rendering. You can still create images meanwhile.`,
      },
      { status: 429 },
    );
  if (gen === "price") return res({ error: `The price changed to ${plan.credits} Moments. Press Create again to continue.`, credits: plan.credits, priceChanged: true }, { status: 409 });
  const free = gen.free;
  const cost = gen.credits;

  let balance: number | null = null;
  if (cost > 0) {
    balance = await debit(userId, cost, "GENERATION", gen.id);
    if (balance === null) {
      await prisma.generation.delete({ where: { id: gen.id } });
      return res(
        { error: `This needs ${cost + gen.freeCredits} Moments. Collect some or top up.`, needed: cost, buy: true },
        { status: 402 },
      );
    }
  }

  try {
    const s = await submitPlan(plan, body.enhance !== false);
    tookFrom(plan.provider, plan.usd);
    const saved = await prisma.generation.update({
      where: { id: gen.id },
      data: { requestId: s.requestId, finalPrompt: s.finalPrompt, stage: s.stage },
    });
    return res({ item: toDto(saved), balance });
  } catch (e) {
    console.error("[generations] submit failed:", (e as Error).message);
    await prisma.generation.update({ where: { id: gen.id }, data: { status: "FAILED", error: "Could not start", finishedAt: new Date() } });
    const after = cost > 0 ? await credit(userId, cost, "REFUND", gen.id, "submit failed") : balance;
    return res({ error: "Could not start. Nothing was charged.", balance: after }, { status: 502 });
  }
}
