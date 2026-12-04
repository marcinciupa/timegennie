// Who runs TimeGennie, and the list of legal documents. One place for names, addresses and dates used by every legal page.
// Company data as published in deAPI's Terms (same operator). Keep in sync with apps/app/src/lib/legal.ts.

export const COMPANY = {
  name: "CoinAxe Ltd",
  address: "Dragonara Business Centre, 5th Floor, Dragonara Road, St. Julian's STJ 3141, Malta",
  registration: "C 94976",
  vat: "MT27120603",
  email: "hello@timegennie.app", // everything else: help, billing, reports, legal notices, DSA point of contact
  privacyEmail: "privacy@timegennie.app", // data protection requests
};

export type LegalDoc = { slug: string; title: string; short: string; updated: string; effective: string };

// Change `updated` (and `effective`) whenever a document changes in substance. Terms/Privacy versions are also
// recorded on the account at sign-up (apps/app/src/lib/legal.ts → TERMS_VERSION).
export const LEGAL_DOCS: LegalDoc[] = [
  { slug: "terms", title: "Terms of Service", short: "Terms", updated: "2026-11-30", effective: "2026-11-30" },
  { slug: "privacy", title: "Privacy Policy", short: "Privacy", updated: "2026-11-30", effective: "2026-11-30" },
  // `updated` is also COOKIE_POLICY_VERSION in consent.ts (both apps): a new date asks everyone for their choice again.
  { slug: "cookies", title: "Cookie Policy", short: "Cookies", updated: "2026-11-07", effective: "2026-11-07" },
  { slug: "content-policy", title: "Content Policy", short: "Content Policy", updated: "2026-11-30", effective: "2026-11-30" },
];

export const legalDoc = (slug: string) => LEGAL_DOCS.find((d) => d.slug === slug)!;
