// Legal documents live on the landing (timegennie.app/terms …); the app links there. Client-safe.
// Company data: keep in sync with apps/web/src/legal/company.ts.

export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://timegennie.app").replace(/\/$/, "");
export const legalUrl = (slug: "terms" | "privacy" | "cookies" | "content-policy" | "legal") => `${SITE}/${slug}`;

// Version of the Terms + Content Policy shown on the sign-in page. Recorded on the account at sign-up
// (User.termsVersion / termsAcceptedAt). Bump it together with `updated` in apps/web/src/legal/company.ts.
export const TERMS_VERSION = "2026-11-30";

export const COMPANY = {
  name: "CoinAxe Ltd",
  address: "Dragonara Business Centre, 5th Floor, Dragonara Road, St. Julian's STJ 3141, Malta",
  registration: "C 94976",
  vat: "MT27120603",
  email: "hello@timegennie.app",
  privacyEmail: "privacy@timegennie.app",
};
