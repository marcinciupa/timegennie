import "server-only";
import { createHash } from "node:crypto";
import { adminLog, clientIp, isAdminEmail, type Actor } from "../admin";
import { adminAlert } from "../adminAlert";
import { hashKey, ipAllowed } from "../adminKeys";
import { OpError } from "../opError";
import { prisma } from "../prisma";
import { ROUTES, type Route } from "./routes";

// The only door to /api/admin/v1. Every call passes these checks, in this order, before any route code runs:
// switched on → key in the Authorization header → key known, live, not expired → owner still an admin → address on the
// key's list → route exists → scope → rate limit → no unknown parameters → (writes) a reason and an Idempotency-Key.
// Anything before the scope check answers 404, the same as the panel: a stranger learns nothing, not even that this exists.
// The server never reads a key from the URL (it would land in logs) or from cookies (another site could ride on them).

const NOT_FOUND = () => new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" } });
const json = (data: unknown, status = 200, headers: Record<string, string> = {}) => Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });

const READS_A_MINUTE = 60;
const WRITES_A_MINUTE = 10;
const MAX_BODY = 256 * 1024;

// One process serves the app, so the counters can live in memory.
const g = globalThis as unknown as { __gtAdminRate?: Map<string, number[]>; __gtAdminForeign?: Map<string, number> };
const rate = (g.__gtAdminRate ??= new Map());
const foreign = (g.__gtAdminForeign ??= new Map());

function overLimit(keyId: string, write: boolean): number | null {
  const bucket = `${keyId}:${write ? "w" : "r"}`;
  const now = Date.now();
  const recent = (rate.get(bucket) ?? []).filter((t: number) => now - t < 60_000);
  if (recent.length >= (write ? WRITES_A_MINUTE : READS_A_MINUTE)) {
    rate.set(bucket, recent);
    return Math.max(1, Math.ceil((recent[0] + 60_000 - now) / 1000));
  }
  recent.push(now);
  rate.set(bucket, recent);
  return null;
}

/** A good key from a wrong address is worth one alert an hour: someone else may be holding it. */
async function noteForeignAddress(key: { id: string; name: string; ownerEmail: string }, ip: string | null) {
  const last = foreign.get(key.id) ?? 0;
  if (Date.now() - last < 3_600_000) return;
  foreign.set(key.id, Date.now());
  const actor: Actor = { kind: "key", email: key.ownerEmail, keyId: key.id, keyName: key.name, ip: ip ?? "unknown" };
  await adminLog(actor, "key.foreign-address", key.id, { ip });
  await adminAlert(`Key “${key.name}” was used from ${ip ?? "an unknown address"}, which is not on its list. The call was refused.`);
}

function matchRoute(method: string, path: string[]): { route: Route; params: Record<string, string> } | null {
  for (const route of ROUTES) {
    if (route.method !== method) continue;
    const parts = route.path.split("/").filter(Boolean);
    if (parts.length !== path.length) continue;
    const params: Record<string, string> = {};
    if (parts.every((p, i) => (p.startsWith(":") ? ((params[p.slice(1)] = path[i]), true) : p === path[i]))) return { route, params };
  }
  return null;
}

export async function handleAdminApi(req: Request, path: string[]): Promise<Response> {
  if (process.env.ADMIN_API_ENABLED !== "true") return NOT_FOUND();
  const bearer = /^Bearer (gtk_admin_[A-Za-z0-9_-]{20,})$/.exec(req.headers.get("authorization") ?? "");
  if (!bearer) return NOT_FOUND();
  const key = await prisma.adminApiKey.findUnique({ where: { keyHash: hashKey(bearer[1]) } });
  if (!key || key.revokedAt || key.expiresAt <= new Date() || !isAdminEmail(key.ownerEmail)) return NOT_FOUND();
  const ip = clientIp(req.headers);
  if (!ip || !ipAllowed(ip, key.ipAllow)) {
    await noteForeignAddress(key, ip);
    return NOT_FOUND();
  }
  const found = matchRoute(req.method, path);
  if (!found) return NOT_FOUND();
  const { route, params } = found;
  if (!key.scopes.includes(route.scope)) return json({ error: `This key does not have the ${route.scope} scope.` }, 403);

  const write = route.method !== "GET";
  const wait = overLimit(key.id, write);
  if (wait !== null) return json({ error: `Too many ${write ? "writes" : "reads"}. Try again in ${wait} s.` }, 429, { "Retry-After": String(wait) });

  await prisma.adminApiKey.update({ where: { id: key.id }, data: { lastUsedAt: new Date(), lastUsedIp: ip } });

  // A typo in a parameter must not turn "preview" into the real thing.
  const url = new URL(req.url);
  const allowed = new Set([...(route.query ?? []), ...(write ? ["dryRun"] : [])]);
  for (const name of url.searchParams.keys()) if (!allowed.has(name)) return json({ error: `Unknown parameter: ${name}` }, 400);

  const actor: Actor = { kind: "key", email: key.ownerEmail, keyId: key.id, keyName: key.name, ip };
  const ctx = { actor, params, query: url.searchParams, scopes: key.scopes, keyName: key.name, keyExpiresAt: key.expiresAt, body: {} as Record<string, unknown>, reason: null as string | null, dryRun: false };

  if (!write) return run(route, ctx);

  const raw = await req.text();
  if (raw.length > MAX_BODY) return json({ error: "The body is too large." }, 413);
  let body: unknown;
  try {
    body = raw ? JSON.parse(raw) : {};
  } catch {
    return json({ error: "The body must be JSON." }, 400);
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) return json({ error: "The body must be a JSON object." }, 400);
  ctx.body = body as Record<string, unknown>;
  // A typo in a field must not pass silently either, and { "dryRun": true } in the body would run the real thing.
  if ("dryRun" in ctx.body) return json({ error: "dryRun goes in the address: ?dryRun=1. Nothing was changed." }, 400);
  const fields = new Set([...(route.body ?? []), "reason"]);
  for (const name of Object.keys(ctx.body)) if (!fields.has(name)) return json({ error: `Unknown field: ${name}. Use ${[...fields].join(", ")}.` }, 400);
  const dry = url.searchParams.get("dryRun");
  if (dry !== null && dry !== "1") return json({ error: "dryRun takes the value 1." }, 400);
  ctx.dryRun = dry === "1";
  const reason = ctx.body.reason;
  if (typeof reason !== "string" || !reason.trim()) return json({ error: "Add a reason: why this change." }, 400);
  ctx.reason = reason.trim().slice(0, 500);
  if (ctx.dryRun) return run(route, ctx);

  const idem = req.headers.get("idempotency-key")?.trim();
  if (!idem || idem.length > 128) return json({ error: "Writes need an Idempotency-Key header of up to 128 characters." }, 400);
  const bodyHash = createHash("sha256").update(`${req.method} ${url.pathname}?${url.search}\n${raw}`).digest("hex");

  // The row goes in first, so two calls with one key can't both run.
  try {
    await prisma.adminIdempotency.create({ data: { keyId: key.id, idemKey: idem, bodyHash } });
  } catch {
    const seen = await prisma.adminIdempotency.findUnique({ where: { keyId_idemKey: { keyId: key.id, idemKey: idem } } });
    if (!seen) return json({ error: "Try again." }, 409);
    if (seen.bodyHash !== bodyHash) return json({ error: "This Idempotency-Key was already used for a different request." }, 409);
    if (seen.status === 0) return json({ error: "The first call with this Idempotency-Key is still running, or stopped without an answer. Check the log before trying with a new key." }, 409);
    return json(seen.response, seen.status, { "Idempotency-Replayed": "true" });
  }
  const res = await run(route, ctx);
  if (res.status >= 500) {
    await prisma.adminIdempotency.delete({ where: { keyId_idemKey: { keyId: key.id, idemKey: idem } } }).catch(() => {});
    return res;
  }
  const stored = await res.clone().json().catch(() => null);
  await prisma.adminIdempotency.update({ where: { keyId_idemKey: { keyId: key.id, idemKey: idem } }, data: { status: res.status, response: stored ?? {} } });
  return res;
}

export type Ctx = {
  actor: Actor;
  params: Record<string, string>;
  query: URLSearchParams;
  scopes: string[];
  keyName: string;
  keyExpiresAt: Date;
  body: Record<string, unknown>;
  reason: string | null;
  dryRun: boolean;
};

async function run(route: Route, ctx: Ctx): Promise<Response> {
  try {
    const out = await route.handler(ctx);
    if (out instanceof Response) return out;
    return json(out);
  } catch (e) {
    if (e instanceof OpError) return json({ error: e.message }, e.status);
    console.error(`[admin-api] ${route.method} ${route.path}:`, (e as Error).message);
    return json({ error: "Something went wrong on our side. Nothing was confirmed." }, 500);
  }
}
