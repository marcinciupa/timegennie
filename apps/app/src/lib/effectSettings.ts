import "server-only";
import { prisma } from "./prisma";

// Paused effects (admin → Effects). Read on every job, so a pause works at once across web and MCP.
export async function pausedEffects(): Promise<Set<string>> {
  const rows = await prisma.effectSetting.findMany({ select: { id: true } });
  return new Set(rows.map((r) => r.id));
}

export async function isEffectPaused(id: string | undefined | null): Promise<boolean> {
  if (!id) return false;
  return (await prisma.effectSetting.count({ where: { id } })) > 0;
}
