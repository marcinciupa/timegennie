import "server-only";
import { createVerify } from "node:crypto";
import { prisma } from "./prisma";
import { AD_REWARD_STARDUST, adRewardsLeft } from "./allowance";

// Collect Moments: grant the reward for one watched ad, once per transaction, within the daily cap.
export async function grantAdReward(userId: string, ref: string): Promise<{ ok: true; balance: number; amount: number; left: number } | { ok: false; error: string }> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${"ad:" + userId}))`;
    const dup = await tx.creditEntry.findFirst({ where: { userId, reason: "AD_REWARD", note: ref }, select: { id: true } });
    if (dup) return { ok: false as const, error: "This ad was already rewarded." };
    const left = await adRewardsLeft(userId, tx);
    if (left <= 0) return { ok: false as const, error: "That is all the ads for today. Come back tomorrow." };
    const user = await tx.user.update({ where: { id: userId }, data: { credits: { increment: AD_REWARD_STARDUST } }, select: { credits: true } });
    await tx.creditEntry.create({ data: { userId, amount: AD_REWARD_STARDUST, balanceAfter: user.credits, reason: "AD_REWARD", note: ref } });
    return { ok: true as const, balance: user.credits, amount: AD_REWARD_STARDUST, left: left - 1 };
  });
}

// AdMob server-side verification: Google signs the callback's query string (everything before
// `signature`) with ECDSA/SHA-256; the public keys are published at this URL and rotate.
const KEYS_URL = "https://www.gstatic.com/admob/reward/verifier-keys.json";
let keysCache: { at: number; keys: Map<string, string> } | null = null;

async function verifierKeys(): Promise<Map<string, string>> {
  if (keysCache && Date.now() - keysCache.at < 3600_000) return keysCache.keys;
  const r = await fetch(KEYS_URL, { headers: { "User-Agent": "TimeGennie/2" } });
  const j = (await r.json()) as { keys: { keyId: number; pem: string }[] };
  const keys = new Map(j.keys.map((k) => [String(k.keyId), k.pem]));
  keysCache = { at: Date.now(), keys };
  return keys;
}

/** True when the AdMob SSV callback URL carries a valid Google signature. */
export async function verifyAdmobCallback(url: URL): Promise<boolean> {
  const signature = url.searchParams.get("signature");
  const keyId = url.searchParams.get("key_id");
  if (!signature || !keyId) return false;
  const pem = (await verifierKeys()).get(keyId);
  if (!pem) return false;
  const q = url.search.slice(1);
  const signed = q.slice(0, q.indexOf("&signature="));
  if (!signed) return false;
  const v = createVerify("SHA256");
  v.update(signed);
  return v.verify(pem, Buffer.from(signature.replace(/-/g, "+").replace(/_/g, "/"), "base64"));
}
