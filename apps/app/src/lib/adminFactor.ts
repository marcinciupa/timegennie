import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { adminLog, type Actor } from "./admin";
import { adminAlert } from "./adminAlert";
import { googleConfigured } from "./googleSignIn";
import { OpError } from "./opError";
import { prisma } from "./prisma";
import { decryptSecret, matchStep } from "./totp";

// The second factor of the panel, after signing in: a Google sign-in, or a code from an authenticator app.
// Google counts for an admin with a @gmail.com address once Google sign-in is set up, and only for a sign-in where Google
// confirmed that address (auth.ts, viaGoogle). A link from email is no second factor: it travels through the mail provider
// and through any rule someone set up in the mailbox.
// The code is set up and reset only by the server command (scripts/admin-2fa.mjs).
// A pass lasts 12 hours and belongs to one sign-in: a new sign-in starts over, and so does an old session that comes back.
// For an admin with neither, nothing changes, unless ADMIN_2FA_REQUIRED=true, which closes the panel to them.

const PASS_MS = 12 * 3_600_000;
const RECENT_MS = 5 * 60_000; // a sensitive action right after a code or a Google sign-in needs no new one
const MAX_FAILURES = 5;
const LOCK_MS = 15 * 60_000;
const COOKIE = "gt_admin_pass";

function appSecret(): string {
  const v = process.env.NEXTAUTH_SECRET;
  if (!v) throw new Error("NEXTAUTH_SECRET is not set"); // an empty secret would make a pass anyone can forge
  return v;
}
const macOf = (uid: string, authAt: number, exp: number, at: number) => createHmac("sha256", `${appSecret()}:admin-pass`).update(`${uid}|${authAt}|${exp}|${at}`).digest("base64url");

function readPass(raw: string | undefined, uid: string, authAt: number, now = Date.now()): { at: number } | null {
  const [expS, atS, mac] = (raw ?? "").split(".");
  const [exp, at] = [Number(expS), Number(atS)];
  if (!mac || !exp || !at || exp <= now) return null;
  const want = Buffer.from(macOf(uid, authAt, exp, at));
  const got = Buffer.from(mac);
  return want.length === got.length && timingSafeEqual(want, got) ? { at } : null;
}

/** Google stands in for the code only where Google owns the mailbox. On any other domain, whoever once read a mail there could open a Google account with that address. */
export function googleCounts(email: string): boolean {
  return googleConfigured() && /@(gmail|googlemail)\.com$/i.test(email.trim());
}

export type Factor = {
  /** A code is set up on the server for this admin. */
  enrolled: boolean;
  /** A Google sign-in counts for this admin. */
  google: boolean;
  /** Passed the second factor in this session, or none is needed. Only then does the panel open. */
  verified: boolean;
  /** Entered a code or signed in with Google in the last few minutes, so a sensitive action needs nothing more. */
  recent: boolean;
  /** What a sensitive action needs now. */
  ask: "code" | "google" | null;
};

/** The rules, without cookies or the database. passAt: when a code was entered in this sign-in, if one was. */
export function decide(f: { enrolled: boolean; google: boolean; viaGoogle: boolean; authAt: number; passAt: number | null; required: boolean; now: number }): Factor {
  const byGoogle = f.google && f.viaGoogle && f.now - f.authAt < PASS_MS;
  const byCode = f.enrolled && f.passAt !== null;
  const verified = byGoogle || byCode || (!f.enrolled && !f.google && !f.required);
  const recent = (byGoogle && f.now - f.authAt < RECENT_MS) || (byCode && f.now - (f.passAt ?? 0) < RECENT_MS);
  const ask = recent ? null : f.enrolled ? "code" : f.google ? "google" : null;
  return { enrolled: f.enrolled, google: f.google, verified, recent, ask };
}

export async function factorState(uid: string, email: string, authAt: number, viaGoogle: boolean): Promise<Factor> {
  const row = await prisma.adminTotp.findUnique({ where: { email: email.toLowerCase() }, select: { email: true } });
  const pass = row ? readPass((await cookies()).get(COOKIE)?.value, uid, authAt) : null;
  return decide({ enrolled: !!row, google: googleCounts(email), viaGoogle, authAt, passAt: pass?.at ?? null, required: process.env.ADMIN_2FA_REQUIRED === "true", now: Date.now() });
}

type Result = { ok: true } | { ok: false; error: string };

/**
 * Checks a code: five wrong ones lock the form for 15 minutes, and a code that worked can't be used again.
 * One at a time for each admin, under a lock: otherwise parallel guesses all read "no failures yet" and the lock never comes.
 */
async function checkCode(email: string, code: string, who: Actor): Promise<Result> {
  const key = email.toLowerCase();
  const outcome = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`admin-2fa:${key}`}))`;
    const row = await tx.adminTotp.findUnique({ where: { email: key } });
    if (!row) return { ok: false as const, error: "No second factor is set up for this account.", locked: false };
    if (row.lockedUntil && row.lockedUntil > new Date()) return { ok: false as const, error: "Too many wrong codes. Try again in a few minutes.", locked: false };
    const step = matchStep(decryptSecret(row.secretEnc, appSecret()), code.trim());
    if (step === null || step <= row.lastStep) {
      const failures = row.failures + 1;
      const locked = failures >= MAX_FAILURES;
      await tx.adminTotp.update({ where: { email: key }, data: { failures: locked ? 0 : failures, lockedUntil: locked ? new Date(Date.now() + LOCK_MS) : null } });
      return { ok: false as const, error: step !== null ? "That code was already used. Wait for the next one." : "That code is not right. Check the time on your phone and try again.", locked };
    }
    await tx.adminTotp.update({ where: { email: key }, data: { lastStep: step, failures: 0, lockedUntil: null } });
    return { ok: true as const, locked: false };
  });
  if (outcome.locked) {
    await adminLog(who, "admin.2fa-locked", undefined, { failures: MAX_FAILURES });
    await adminAlert(`Five wrong codes for ${email}. The code form is locked for 15 minutes.`);
  }
  return outcome.ok ? { ok: true } : { ok: false, error: outcome.error };
}

async function setPass(uid: string, authAt: number, exp: number) {
  const at = Date.now();
  (await cookies()).set(COOKIE, `${exp}.${at}.${macOf(uid, authAt, exp, at)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: (process.env.NEXTAUTH_URL ?? "").startsWith("https://"),
    path: "/", // /media reads it too: an admin opens private uploads there
    maxAge: Math.round((exp - at) / 1000),
  });
}

/** The form after sign-in. */
export async function passSecondFactor(s: { id: string; email: string; authAt: number }, code: string, ip: string | null): Promise<Result> {
  const who: Actor = { kind: "panel", email: s.email, userId: s.id, ip };
  const r = await checkCode(s.email, code, who);
  if (!r.ok) return r;
  await setPass(s.id, s.authAt, Date.now() + PASS_MS);
  await adminLog(who, "admin.2fa-pass");
  return r;
}

/** A new key, published prices or models, a large credit change: a code or a Google sign-in again, unless there was one in the last minutes. */
export async function confirmSensitive(a: Actor, code: string): Promise<void> {
  if (a.kind !== "panel") return;
  const row = await prisma.adminTotp.findUnique({ where: { email: a.email.toLowerCase() }, select: { email: true } });
  const google = googleCounts(a.email);
  if (!row && !google) return;
  const raw = (await cookies()).get(COOKIE)?.value ?? "";
  const session = await sessionOf(a.userId);
  const pass = row ? readPass(raw, a.userId, session.authAt) : null;
  const f = decide({ enrolled: !!row, google, ...session, passAt: pass?.at ?? null, required: process.env.ADMIN_2FA_REQUIRED === "true", now: Date.now() });
  if (f.recent) return;
  if (!row) throw new OpError("This needs a Google sign-in from the last 5 minutes. Use “Confirm with Google first”, then send the form again.", 403);
  if (!code) throw new OpError("Enter the code from your app for this.", 403);
  const r = await checkCode(a.email, code, a);
  if (!r.ok) throw new OpError(r.error, 403);
  const exp = Number(raw.split(".")[0]) || Date.now() + PASS_MS;
  await setPass(a.userId, session.authAt, exp);
}

// The same session the pages read.
async function sessionOf(uid: string): Promise<{ authAt: number; viaGoogle: boolean }> {
  const { currentSession } = await import("./auth");
  const s = await currentSession();
  return s?.id === uid ? { authAt: s.authAt, viaGoogle: s.viaGoogle } : { authAt: 0, viaGoogle: false };
}
