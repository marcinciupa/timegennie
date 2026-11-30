import "server-only";
import { prisma } from "./prisma";

// The chat apps (Claude, ChatGPT…) connected to one account, for the account's own Profile page.
// One line per app: an app holds a short-lived token and a long-lived one, swapped about every hour while it is used,
// so the newest token says roughly when the app last worked with the account.

export interface Connection {
  clientId: string;
  name: string;
  host: string | null; // for an app named by its own https address: the host that vouches for the name
  lastAt: string; // ISO
}

export async function connectionsOf(userId: string): Promise<Connection[]> {
  const tokens = await prisma.oAuthToken.findMany({ where: { userId, revokedAt: null, expiresAt: { gt: new Date() } }, select: { clientId: true, createdAt: true } });
  const last = new Map<string, Date>();
  for (const t of tokens) if (!last.has(t.clientId) || last.get(t.clientId)! < t.createdAt) last.set(t.clientId, t.createdAt);
  if (last.size === 0) return [];
  const apps = await prisma.oAuthClient.findMany({ where: { id: { in: [...last.keys()] } }, select: { id: true, name: true } });
  return [...last.entries()]
    .map(([clientId, at]) => ({
      clientId,
      name: apps.find((a) => a.id === clientId)?.name ?? "An app",
      host: clientId.startsWith("https://") ? new URL(clientId).hostname : null,
      lastAt: at.toISOString(),
    }))
    .sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}
