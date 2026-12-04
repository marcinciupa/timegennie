import "server-only";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { getServerSession, type NextAuthOptions } from "next-auth";
import { decode, encode } from "next-auth/jwt";
import { headers } from "next/headers";
import EmailProvider from "next-auth/providers/email";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "./prisma";
import { clientIp } from "./clientIp";
import { confirmedByGoogle, googleConfigured, sameAddressLinksOnly } from "./googleSignIn";
import { credit } from "./credits";
import { signInEmail } from "./email/kinds";
import { render } from "./email/render";
import { mailOf, sendMailOrThrow } from "./mail";
import { TERMS_VERSION } from "./legal";
import { livePricing } from "./prices";
import { noteIp } from "./userIp";

// In dev without SMTP the magic link is printed to the server log and kept here,
// so /login can show it. Never active in production.
const g = globalThis as unknown as { __gtMagicLinks?: Map<string, string> };
export const devMagicLinks = (g.__gtMagicLinks ??= new Map<string, string>());
// DEV_MAGIC_LINKS=true lets a local production build (docker compose) work without SMTP. Never set it on a public server.
export const devLinksEnabled =
  !process.env.EMAIL_SERVER && (process.env.NODE_ENV !== "production" || process.env.DEV_MAGIC_LINKS === "true");
const devMode = devLinksEnabled;

const providers: NextAuthOptions["providers"] = [
  EmailProvider({
    server: process.env.EMAIL_SERVER || "smtp://localhost:25",
    from: process.env.EMAIL_FROM || "TimeGennie <hello@timegennie.app>",
    maxAge: 30 * 60,
    async sendVerificationRequest({ identifier, url }) {
      if (devMode) {
        console.log(`\n[auth] magic link for ${identifier}:\n${url}\n`);
        devMagicLinks.set(identifier.toLowerCase(), url);
        return;
      }
      // Throws when it does not go out, so the sign-in page says so instead of "check your email".
      await sendMailOrThrow(mailOf(identifier, render(signInEmail({ url, email: identifier }))));
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
  );
}

export const authOptions: NextAuthOptions = {
  // A Google account joins only the account with its own address: lib/googleSignIn.ts.
  adapter: sameAddressLinksOnly(PrismaAdapter(prisma)),
  session: { strategy: "jwt" },
  pages: { signIn: "/login", verifyRequest: "/login?sent=1" },
  providers,
  callbacks: {
    // Google links to an existing account with the same email (allowDangerousEmailAccountLinking), so trust only addresses Google has confirmed.
    async signIn({ account, profile }) {
      if (account?.provider === "google") return (profile as { email_verified?: boolean } | undefined)?.email_verified === true;
      return true;
    },
    async jwt({ token, user, account, profile }) {
      // authAt is set once, at sign-in. iat will not do: reading the session renews it, so a signed-out device could refresh itself.
      if (user) {
        token.uid = user.id;
        token.authAt = Date.now();
        // The panel takes a Google sign-in in place of the code (lib/adminFactor.ts), but only one where Google confirmed this account's address.
        token.viaGoogle = account?.provider === "google" && confirmedByGoogle(profile, user.email);
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.uid) {
        const u = session.user as { id?: string; authAt?: number; viaGoogle?: boolean };
        u.id = token.uid as string;
        u.authAt = token.authAt as number | undefined;
        u.viaGoogle = token.viaGoogle === true;
      }
      return session;
    },
  },
  events: {
    // Google linking to an account made from an email link copies nothing onto it, and the picture changes when the person changes it in Google.
    async signIn({ user, account, profile }) {
      // The address the person signs in from, for staff (lib/userIp.ts). Never fails a sign-in.
      if (user.id) await noteIp(user.id, clientIp(await headers()));
      if (account?.provider !== "google" || !profile) return;
      const data: { image?: string; name?: string } = {};
      if (profile.image && profile.image !== user.image) data.image = profile.image;
      if (profile.name && !user.name) data.name = profile.name;
      if (!Object.keys(data).length) return;
      // A picture is never a reason to fail a sign-in.
      await prisma.user.update({ where: { id: user.id }, data }).catch((e) => console.error("[auth] profile not saved", e));
    },
    async createUser({ user }) {
      // next-auth fires this as well when Google links to an account that already exists (core/lib/callback-handler.js).
      // Only a brand-new account accepts the Terms here and gets the welcome credits.
      const row = await prisma.user.findUnique({ where: { id: user.id }, select: { createdAt: true, termsAcceptedAt: true } });
      if (!row || row.termsAcceptedAt || Date.now() - row.createdAt.getTime() > 60_000) return;
      // The sign-in page states that continuing means accepting the Terms (18+). Keep proof of which version.
      await prisma.user.update({ where: { id: user.id }, data: { termsVersion: TERMS_VERSION, termsAcceptedAt: new Date() } });
      const bonus = (await livePricing()).signupCredits; // videos are never free — default no paid bonus
      if (bonus > 0) await credit(user.id, bonus, "SIGNUP_BONUS", undefined, "welcome credits");
    },
  },
};

// ─── Mobile sessions ───
// The mobile app has no cookie jar it can rely on, so it sends `Authorization: Bearer <jwt>`.
// The token is a NextAuth JWT (same secret) with `uid`, issued by /api/mobile/* routes.
const MOBILE_TOKEN_MAX_AGE = 365 * 24 * 60 * 60;

export async function issueMobileToken(userId: string): Promise<string> {
  return encode({ token: { uid: userId, mobile: true }, secret: process.env.NEXTAUTH_SECRET!, maxAge: MOBILE_TOKEN_MAX_AGE });
}

async function bearerUserId(): Promise<string | null> {
  const h = (await headers()).get("authorization");
  if (!h?.startsWith("Bearer ")) return null;
  try {
    const t = await decode({ token: h.slice(7), secret: process.env.NEXTAUTH_SECRET! });
    return typeof t?.uid === "string" && t.mobile ? t.uid : null;
  } catch {
    return null;
  }
}

// "Is this account still allowed in?" is asked on every request; the mobile app polls several
// times a minute. Cache the answer per user for a minute (an admin block takes effect within that).
const activeCache = new Map<string, { at: number; ok: boolean }>();
const ACTIVE_TTL = 60_000;
async function isActive(id: string): Promise<boolean> {
  const c = activeCache.get(id);
  if (c && Date.now() - c.at < ACTIVE_TTL) return c.ok;
  const u = await prisma.user.findUnique({ where: { id }, select: { blockedAt: true } });
  const ok = !!u && !u.blockedAt;
  activeCache.set(id, { at: Date.now(), ok });
  return ok;
}

/** The signed-in account, when this session began, and whether Google confirmed the address at that sign-in. */
export async function currentSession(): Promise<{ id: string; authAt: number; viaGoogle: boolean } | null> {
  // Mobile sends a Bearer token: check it first and skip the cookie/session work entirely.
  const mobile = await bearerUserId();
  if (mobile) return (await isActive(mobile)) ? { id: mobile, authAt: 0, viaGoogle: false } : null;
  const s = await getServerSession(authOptions);
  const me = s?.user as { id?: string; authAt?: number; viaGoogle?: boolean } | undefined;
  const id = me?.id;
  if (!id) return null;
  // A blocked (or deleted) account is treated as signed out everywhere, and so is a session from before "Sign out everywhere".
  const u = await prisma.user.findUnique({ where: { id }, select: { blockedAt: true, sessionsValidFrom: true } });
  if (!u || u.blockedAt) return null;
  const authAt = me?.authAt ?? 0;
  if (u.sessionsValidFrom && authAt < u.sessionsValidFrom.getTime()) return null;
  return { id, authAt, viaGoogle: me?.viaGoogle === true };
}

export async function currentUserId(): Promise<string | null> {
  return (await currentSession())?.id ?? null;
}

export const googleEnabled = googleConfigured();
