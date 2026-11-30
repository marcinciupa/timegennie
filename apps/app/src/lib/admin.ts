import "server-only";
import { clientIp } from "./clientIp";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { factorState } from "./adminFactor";
import { currentSession } from "./auth";
import { prisma } from "./prisma";

// Admins are listed by email in ADMIN_EMAILS (lib/adminEmails.ts, kept free of imports for job planning).
import { isAdminEmail } from "./adminEmails";
export { isAdminEmail };

export interface AdminState {
  id: string;
  email: string;
  authAt: number;
  /** Set up on the server for this admin. */
  enrolled: boolean;
  /** Passed the second factor in this session, or none is needed. Only then does the panel open. */
  verified: boolean;
  /** Entered a code in the last few minutes, so a sensitive action needs no new one. */
  recent: boolean;
}

/** Who is at the panel, before asking whether they have passed the second factor. */
export async function adminState(): Promise<AdminState | null> {
  const s = await currentSession();
  if (!s) return null;
  const u = await prisma.user.findUnique({ where: { id: s.id }, select: { email: true } });
  if (!u?.email || !isAdminEmail(u.email)) return null;
  const f = await factorState(s.id, u.email, s.authAt);
  return { id: s.id, email: u.email, authAt: s.authAt, ...f };
}

/** The admin, only when the second factor has passed. Every action and download goes through this, not just the pages. */
export async function currentAdmin(): Promise<{ id: string; email: string } | null> {
  const s = await adminState();
  return s?.verified ? { id: s.id, email: s.email } : null;
}

/** First line of every admin page. The layout's check does not protect a page's data: Next renders them side by side. */
export async function requireAdmin() {
  const s = await adminState();
  if (!s) notFound();
  if (!s.verified) redirect("/admin/verify");
  return s;
}

// Who does something: an admin in the panel or an API key. Both go through the same operations (lib/adminOps.ts).
export type Actor = { kind: "panel"; email: string; userId: string; ip: string | null } | { kind: "key"; email: string; keyId: string; keyName: string; ip: string };

// Where the address comes from: lib/clientIp.ts.
export { clientIp };

export async function panelActor(): Promise<Actor | null> {
  const a = await currentAdmin();
  return a && { kind: "panel", email: a.email, userId: a.id, ip: clientIp(await headers()) };
}

type Db = Pick<Prisma.TransactionClient, "adminLog">;
type Json = Prisma.InputJsonValue;

export async function adminLog(who: Actor, action: string, target?: string, data?: Json, extra?: { reason?: string | null; before?: Json; after?: Json }, db: Db = prisma) {
  await db.adminLog.create({
    data: {
      adminEmail: who.email,
      action,
      target,
      data,
      actor: who.kind,
      keyId: who.kind === "key" ? who.keyId : null,
      ip: who.ip,
      reason: extra?.reason ?? null,
      before: extra?.before,
      after: extra?.after,
    },
  });
}

export const PLATFORMS = ["web", "ios", "android", "api"] as const;
export type Platform = (typeof PLATFORMS)[number];
export const asPlatform = (v: string | null | undefined): Platform => (PLATFORMS.includes(v as Platform) ? (v as Platform) : "web");
