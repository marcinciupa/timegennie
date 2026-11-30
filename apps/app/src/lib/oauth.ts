import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "./prisma";

// Minimal OAuth 2.1 authorization server for the MCP endpoint: authorization code + PKCE S256, refresh tokens.
// An app names itself with a Client ID Metadata Document or registers at /oauth/register (lib/oauthClients.ts).
// Claude and ChatGPT only need the MCP URL; they discover everything below from /.well-known.

export const BASE = (process.env.NEXTAUTH_URL || "http://localhost:3218").replace(/\/$/, "");
export const MCP_URL = `${BASE}/mcp`;

const ACCESS_TTL = 60 * 60; // 1 h
const REFRESH_TTL = 60 * 60 * 24 * 90; // 90 days
const CODE_TTL = 5 * 60;
// A refresh token that has just been swapped still works for a minute. Two chats refreshing at the same moment, or a
// reply lost on the way, must not cut the connection and send the person back to "Connect".
const SWAP_GRACE_MS = 60_000;

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
const secret = (prefix: string) => `${prefix}_${randomBytes(32).toString("base64url")}`;

export function authServerMetadata() {
  return {
    issuer: BASE,
    authorization_endpoint: `${BASE}/oauth/authorize`,
    token_endpoint: `${BASE}/oauth/token`,
    registration_endpoint: `${BASE}/oauth/register`,
    revocation_endpoint: `${BASE}/oauth/revoke`,
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none"],
    scopes_supported: ["timegennie"],
    // An app may name itself by the https address of its own details instead of registering (Claude and ChatGPT prefer it).
    client_id_metadata_document_supported: true,
    // Every answer from /oauth/authorize says who gave it (RFC 9207).
    authorization_response_iss_parameter_supported: true,
  };
}

export function resourceMetadata() {
  return {
    resource: MCP_URL,
    authorization_servers: [BASE],
    scopes_supported: ["timegennie"],
    bearer_methods_supported: ["header"],
    resource_name: "TimeGennie",
  };
}

export async function issueCode(clientId: string, userId: string, redirectUri: string, codeChallenge: string) {
  const code = secret("gtc");
  await prisma.oAuthCode.create({
    data: { codeHash: sha256(code), clientId, userId, redirectUri, codeChallenge, expiresAt: new Date(Date.now() + CODE_TTL * 1000) },
  });
  return code;
}

async function issueTokens(clientId: string, userId: string) {
  const access = secret("gta");
  const refresh = secret("gtr");
  const now = Date.now();
  await prisma.oAuthToken.createMany({
    data: [
      { tokenHash: sha256(access), kind: "access", clientId, userId, expiresAt: new Date(now + ACCESS_TTL * 1000) },
      { tokenHash: sha256(refresh), kind: "refresh", clientId, userId, expiresAt: new Date(now + REFRESH_TTL * 1000) },
    ],
  });
  return { access_token: access, token_type: "Bearer", expires_in: ACCESS_TTL, refresh_token: refresh, scope: "timegennie" };
}

type TokenError = { error: string; error_description?: string };

const usable = async (userId: string) => {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { blockedAt: true } });
  return !!u && !u.blockedAt;
};

export async function exchangeCode(p: URLSearchParams): Promise<ReturnType<typeof issueTokens> | TokenError> {
  const code = p.get("code") ?? "";
  const verifier = p.get("code_verifier") ?? "";
  const row = await prisma.oAuthCode.findUnique({ where: { codeHash: sha256(code) } });
  if (!row || row.usedAt || row.expiresAt < new Date()) return { error: "invalid_grant", error_description: "Code expired or already used" };
  // Single use: mark first, so a replayed code never yields a second token pair.
  const claimed = await prisma.oAuthCode.updateMany({ where: { codeHash: row.codeHash, usedAt: null }, data: { usedAt: new Date() } });
  if (claimed.count !== 1) return { error: "invalid_grant" };
  if (p.get("client_id") && p.get("client_id") !== row.clientId) return { error: "invalid_client" };
  if (p.get("redirect_uri") && p.get("redirect_uri") !== row.redirectUri) return { error: "invalid_grant", error_description: "redirect_uri mismatch" };
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  if (!verifier || challenge !== row.codeChallenge) return { error: "invalid_grant", error_description: "PKCE check failed" };
  // The account may have been blocked between Allow and this request.
  if (!(await usable(row.userId))) return { error: "invalid_grant" };
  return issueTokens(row.clientId, row.userId);
}

export async function refresh(p: URLSearchParams): Promise<ReturnType<typeof issueTokens> | TokenError> {
  const gone: TokenError = { error: "invalid_grant", error_description: "Refresh token expired or revoked. Connect again." };
  const hash = sha256(p.get("refresh_token") ?? "");
  const live = () => prisma.oAuthToken.findFirst({ where: { tokenHash: hash, kind: "refresh", revokedAt: null, expiresAt: { gt: new Date() } } });
  const row = await live();
  if (!row) return gone;
  if (p.get("client_id") && p.get("client_id") !== row.clientId) return gone; // issued to another app (RFC 6749 §5.2)
  if (!(await usable(row.userId))) return gone;
  // Rotate: the old refresh token is given a minute to live instead of its 90 days. A token someone revoked
  // (Disconnect, a block) has revokedAt set and is dead at once: the minute is only for a swap.
  const soon = new Date(Date.now() + SWAP_GRACE_MS);
  if (row.expiresAt > soon) {
    const swapped = await prisma.oAuthToken.updateMany({ where: { tokenHash: hash, revokedAt: null, expiresAt: row.expiresAt }, data: { expiresAt: soon } });
    // Someone else swapped it in the same instant: fine while its minute lasts, gone if it was revoked meanwhile.
    if (swapped.count !== 1 && !(await live())) return gone;
  }
  const pair = await issueTokens(row.clientId, row.userId);
  // Disconnect (or a block) may have landed between the check above and the new pair: then the pair is not handed out.
  const still = await prisma.oAuthToken.findUnique({ where: { tokenHash: hash }, select: { revokedAt: true } });
  if (!still || still.revokedAt || !(await usable(row.userId))) {
    await prisma.oAuthToken.updateMany({ where: { tokenHash: { in: [sha256(pair.access_token), sha256(pair.refresh_token)] } }, data: { revokedAt: new Date() } });
    return gone;
  }
  return pair;
}

export async function revoke(token: string) {
  await prisma.oAuthToken.updateMany({ where: { tokenHash: sha256(token), revokedAt: null }, data: { revokedAt: new Date() } });
}

/** Cuts one app off one account: every token it holds stops working at once. Returns how many were live. */
export async function disconnectApp(userId: string, clientId: string): Promise<number> {
  const now = new Date();
  // A code from an Allow pressed a moment ago would otherwise still turn into tokens after this.
  await prisma.oAuthCode.updateMany({ where: { userId, clientId, usedAt: null }, data: { usedAt: now } });
  const r = await prisma.oAuthToken.updateMany({ where: { userId, clientId, revokedAt: null }, data: { revokedAt: now } });
  return r.count;
}

/** userId for a valid Bearer access token, else null. */
export async function userFromBearer(req: Request): Promise<string | null> {
  const m = /^Bearer\s+(\S+)$/i.exec(req.headers.get("authorization") ?? "");
  if (!m) return null;
  const row = await prisma.oAuthToken.findUnique({ where: { tokenHash: sha256(m[1]) } });
  if (!row || row.kind !== "access" || row.revokedAt || row.expiresAt < new Date()) return null;
  // A blocked account can't use connectors either (Terms: a suspended account can't sign in or create).
  return (await usable(row.userId)) ? row.userId : null;
}
