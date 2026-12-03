import "server-only";
import type { Adapter, AdapterAccount } from "next-auth/adapters";

// Google sign-in and the address Google confirms with it. auth.ts signs people in with these rules,
// and adminFactor.ts lets a Google sign-in stand in for the panel's code.

export const googleConfigured = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const sameAddress = (a: unknown, b: unknown): boolean =>
  typeof a === "string" && typeof b === "string" && a.trim() !== "" && a.trim().toLowerCase() === b.trim().toLowerCase();

/** At sign-in: Google itself confirmed this address. The profile is the ID token, which next-auth checked when it got it from Google. */
export function confirmedByGoogle(profile: unknown, address: unknown): boolean {
  const p = profile as { email?: unknown; email_verified?: unknown } | null | undefined;
  return p?.email_verified === true && sameAddress(p.email, address);
}

/** The confirmed address in an ID token kept with an account link, or null. */
export function confirmedAddressOf(idToken: unknown): string | null {
  if (typeof idToken !== "string") return null;
  try {
    const claims = JSON.parse(Buffer.from(idToken.split(".")[1] ?? "", "base64url").toString("utf8"));
    return claims?.email_verified === true && typeof claims.email === "string" ? claims.email : null;
  } catch {
    return null;
  }
}

/**
 * next-auth gives a new Google account to whoever is signed in at that moment, whatever address the Google account has
 * (next-auth/core/lib/callback-handler.js). Someone holding a session, say from a sign-in link that reached them, could
 * add their own Google account and sign in with it for good, even after "Sign out everywhere". So an account from a
 * provider joins only the account with the same address, confirmed by the provider. A provider without a confirmed
 * address in its ID token joins nothing until this learns how it confirms one.
 */
export function sameAddressLinksOnly(adapter: Adapter): Adapter {
  const { getUser, linkAccount } = adapter;
  if (!getUser || !linkAccount) throw new Error("The adapter must get users and link accounts");
  return {
    ...adapter,
    async linkAccount(account: AdapterAccount) {
      const user = await getUser(account.userId);
      if (!sameAddress(confirmedAddressOf(account.id_token), user?.email)) {
        throw new Error(`A ${account.provider} account with another address can't join this account`);
      }
      return linkAccount(account);
    },
  };
}
