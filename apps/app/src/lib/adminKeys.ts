import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { BlockList, isIP } from "node:net";
import { adminLog, type Actor } from "./admin";
import { adminAlert } from "./adminAlert";
import { prisma } from "./prisma";

// Keys for /api/admin/v1. 256 random bits, shown once; the database keeps only the hash.
// Only the panel (or the server command) makes a key: a key can never make or widen a key.

export const SCOPES = {
  read: "Accounts, balances, jobs, costs, system state and the log. No prompt text.",
  "read:prompts": "Prompt text and input files. Each read is logged.",
  "write:users": "Block, notes, free image limit, sign out, connections.",
  "write:credits": "Add and remove credits: 5,000 at once, 20,000 a day across all keys.",
  "write:generations": "Refund, turn off a link, take a file down.",
  draft: "Sync the catalog, run samples, draft models and prices.",
  publish: "Publish drafts of models and prices, roll back. Never below the margin floor.",
} as const;

export type Scope = keyof typeof SCOPES;
export const SCOPE_NAMES = Object.keys(SCOPES) as Scope[];
export const isScope = (v: unknown): v is Scope => typeof v === "string" && v in SCOPES;

const PREFIX = "gtk_admin_";
export const MAX_KEY_DAYS = 365;

export const hashKey = (value: string) => createHash("sha256").update(value).digest("hex");

export const bareIp = (ip: string) => ip.replace(/^::ffff:/i, "");

/** Single addresses and narrow ranges only: an IPv4 range of /24 or smaller, an IPv6 range of /64 or smaller. */
export function parseIpList(raw: string): { ok: true; list: string[] } | { ok: false; error: string } {
  const parts = raw.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
  if (!parts.length) return { ok: false, error: "Add at least one IP address. A key without a list does not exist." };
  if (parts.length > 20) return { ok: false, error: "Twenty addresses at most." };
  const list: string[] = [];
  for (const p of parts) {
    const [addr, bits, extra] = p.split("/");
    const v = isIP(bareIp(addr ?? ""));
    if (!v || extra !== undefined) return { ok: false, error: `Not an IP address: ${p}` };
    if (bits !== undefined) {
      const n = Number(bits);
      const min = v === 4 ? 24 : 64;
      const max = v === 4 ? 32 : 128;
      if (!Number.isInteger(n) || n < min || n > max) return { ok: false, error: `Range too wide: ${p}. The widest allowed is /${min}.` };
    }
    list.push(p);
  }
  return { ok: true, list: [...new Set(list)] };
}

export function ipAllowed(ip: string, list: string[]): boolean {
  const addr = bareIp(ip);
  const type = isIP(addr) === 6 ? "ipv6" : "ipv4";
  const block = new BlockList();
  for (const entry of list) {
    const [a, bits] = entry.split("/");
    const t = isIP(bareIp(a)) === 6 ? "ipv6" : "ipv4";
    if (bits !== undefined) block.addSubnet(bareIp(a), Number(bits), t);
    else block.addAddress(bareIp(a), t);
  }
  return block.check(addr, type);
}

export interface NewKey {
  name: string;
  scopes: unknown[];
  ips: string;
  days: number;
}

export async function createKey(actor: Actor, k: NewKey): Promise<{ id: string; value: string; expiresAt: Date }> {
  if (actor.kind !== "panel") throw new Error("Only the panel makes keys");
  const name = k.name.trim().slice(0, 60);
  if (!name) throw new KeyError("Give the key a name, for example “Pat laptop”.");
  const scopes = [...new Set(k.scopes.filter(isScope))];
  if (!scopes.length) throw new KeyError("Pick at least one scope.");
  const ips = parseIpList(k.ips);
  if (!ips.ok) throw new KeyError(ips.error);
  if (!Number.isInteger(k.days) || k.days < 1 || k.days > MAX_KEY_DAYS) throw new KeyError(`A key lives between 1 and ${MAX_KEY_DAYS} days.`);
  const value = PREFIX + randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + k.days * 86_400_000);
  const row = await prisma.adminApiKey.create({
    data: { name, prefix: value.slice(0, PREFIX.length + 6), keyHash: hashKey(value), scopes, ipAllow: ips.list, ownerEmail: actor.email, expiresAt },
  });
  await adminLog(actor, "key.create", row.id, { name, scopes, ipAllow: ips.list, days: k.days });
  await adminAlert(`New admin API key “${name}” with scopes ${scopes.join(", ")}, valid ${k.days} days. Made in the panel by ${actor.email} from ${actor.ip ?? "an unknown address"}.`);
  return { id: row.id, value, expiresAt };
}

export class KeyError extends Error {}

export async function revokeKey(actor: Actor, id: string): Promise<boolean> {
  const r = await prisma.adminApiKey.updateMany({ where: { id, revokedAt: null }, data: { revokedAt: new Date(), revokedBy: actor.email } });
  if (r.count !== 1) return false;
  await adminLog(actor, "key.revoke", id);
  await adminAlert(`Admin API key ${id} revoked by ${actor.email}.`);
  return true;
}

export async function revokeAllKeys(actor: Actor): Promise<number> {
  const r = await prisma.adminApiKey.updateMany({ where: { revokedAt: null }, data: { revokedAt: new Date(), revokedBy: actor.email } });
  if (r.count) {
    await adminLog(actor, "key.revoke-all", undefined, { count: r.count });
    await adminAlert(`All ${r.count} admin API keys revoked by ${actor.email}.`);
  }
  return r.count;
}
