// The footer's links (#T1490, Patryk 11.11: "porządna stopka (…) pomoże wypromować modele, które mamy, filtry, efekty",
// after higgsfield.ai). One list for both footers: timegennie.app (apps/web) and the app's public pages (apps/app). Each link
// says where it lives, so each app keeps its own links short and makes the other's absolute.
// apps/web/src/footerLinks.ts is an identical copy: edit this one, then copy it over (like effects.ts).

export type FooterLink = { label: string; note?: string; to: "site" | "app" | "out"; path: string };

/** Effects with a moving preview above the columns (ids from lib/effects.ts). The app's own. */
export const FEATURED_EFFECTS: string[] = [];

/** The ways to make something: the product's places (paths in the app). The app's own; an empty column is not drawn. */
export const CREATE_LINKS: FooterLink[] = [
  { label: "The timeline", note: "your photo through time", to: "app", path: "/timeline" },
  { label: "The past as it was", to: "site", path: "/#past" },
  { label: "Futures and fiction", to: "site", path: "/#imagined" },
  { label: "Older or younger", to: "site", path: "/#age" },
];

/** The models people can pick, by name (the app's own). */
export const VIDEO_MODEL_LINKS: FooterLink[] = [];
export const IMAGE_MODEL_LINKS: FooterLink[] = [];

export const PLATFORM_LINKS: FooterLink[] = [
  { label: "Exhibition", note: "made by people", to: "app", path: "/explore" }, // what people shared as Public (#T1553)
  // "In Claude & ChatGPT" (/mcp) comes back with its page (SEO audit 30.11.2026: the page is gone, the link was a 404)
  { label: "API for developers", note: "deAPI", to: "out", path: "https://deapi.ai" },
];

/** Company details (/legal) is not here: it sits with the other legal links in the bar under the columns, once. */
export const COMPANY_LINKS: FooterLink[] = [
  { label: "Pricing", to: "site", path: "/#pricing" },
  { label: "FAQ", to: "site", path: "/#faq" },
  { label: "Blog", note: "stories from the timeline", to: "site", path: "/blog" }, // SEO audit 30.11.2026, finding 1
  { label: "About", to: "site", path: "/about" },
  { label: "Contact", to: "out", path: "mailto:hello@timegennie.app" },
];
