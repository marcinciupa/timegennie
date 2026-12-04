// Cookie consent (EU ePrivacy art. 5(3) + GDPR art. 7). apps/app/src/lib/consent.ts is an identical copy —
// edit this file, then copy it.
//
// Rules this follows (EDPB 03/2022 + 05/2020, CNIL):
// - Strictly necessary cookies (sign-in, security, this choice itself) need no consent and are always on.
// - Everything else stays off until the visitor says yes. No pre-ticked boxes, no "by scrolling you agree".
// - "Reject all" is as easy and as visible as "Accept all"; changing your mind is one link away (footer).
// - The banner only shows when an optional category is actually in use (analytics, once NEXT_PUBLIC_GA_ID is set).
// - The choice lives in one first-party cookie on .timegennie.app, shared by timegennie.app and app.timegennie.app,
//   kept 6 months, then we ask again. A new COOKIE_POLICY_VERSION also asks again.

// The Cookie Policy's `updated` date in apps/web/src/legal/company.ts.
export const COOKIE_POLICY_VERSION = "2026-11-07";
export const CONSENT_COOKIE = "gt_consent";
const MAX_AGE_DAYS = 180;

export type Category = "analytics" | "marketing";
export type Consent = { v: string; analytics: boolean; marketing: boolean; at: string };

// `banner` finishes the banner's sentence "With your OK we'd also use …".
export const CATEGORY_INFO: Record<Category, { title: string; text: string; banner: string }> = {
  analytics: {
    title: "Analytics",
    text: "Google Analytics counts visits and shows us which pages people use, so we can improve TimeGennie. Off unless you turn it on.",
    banner: "Google Analytics cookies to count visits",
  },
  marketing: {
    title: "Marketing",
    text: "Measure ads that brought you here. Off unless you turn it on.",
    banner: "marketing cookies to measure our ads",
  },
};

// Optional categories that are really in use. A category is listed only when its tool is configured,
// so the banner never asks about things we don't do.
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";
export const OPTIONAL: Category[] = [...(GA_ID ? (["analytics"] as const) : [])];

// Staff pages are never measured.
export const gaMeasured = (pathname: string) => !/^\/admin(\/|$)/.test(pathname);

// What Google Analytics gets of a page address. A query can hold an email address, a search or sign-in details, so
// only campaign tags and the /create mode stay. Share-link codes are cut out: the Privacy Policy promises no record
// of who viewed a link. Another site's address is reduced to the site.
const GA_PARAM = /^(utm_(source|medium|campaign|term|content|id)|mode)$/;
export function gaAddress(href: string): string {
  let u: URL;
  try {
    u = new URL(href);
  } catch {
    return "";
  }
  const ours = /(^|\.)timegennie\.app$/.test(u.hostname) || u.origin === location.origin;
  if (!ours) return `${u.origin}/`;
  if (!gaMeasured(u.pathname)) return `${u.origin}/admin`;
  const q = new URLSearchParams();
  for (const [k, v] of u.searchParams) if (GA_PARAM.test(k)) q.append(k, v);
  const qs = q.toString();
  return `${u.origin}${u.pathname.replace(/^\/s\/[^/]+/, "/s/[token]")}${qs ? `?${qs}` : ""}`;
}

export const CONSENT_EVENT = "gt:consent";
export const OPEN_SETTINGS_EVENT = "gt:cookie-settings";

function cookieDomain() {
  if (typeof location === "undefined") return "";
  const h = location.hostname;
  return h === "timegennie.app" || h.endsWith(".timegennie.app") ? "; domain=.timegennie.app" : "";
}

export function readConsent(): Consent | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${CONSENT_COOKIE}=`));
  if (!raw) return null;
  try {
    const c = JSON.parse(decodeURIComponent(raw.slice(CONSENT_COOKIE.length + 1))) as Consent;
    return c.v === COOKIE_POLICY_VERSION ? c : null; // a new policy version asks again
  } catch {
    return null;
  }
}

export function saveConsent(choice: { analytics: boolean; marketing: boolean }) {
  const c: Consent = { v: COOKIE_POLICY_VERSION, analytics: choice.analytics, marketing: choice.marketing, at: new Date().toISOString() };
  const secure = typeof location !== "undefined" && location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(c))}; path=/; max-age=${MAX_AGE_DAYS * 86400}; samesite=lax${cookieDomain()}${secure}`;
  // Withdrawn consent: stop GA on this page at once (Google's opt-out flag), or it would still send the engagement time
  // of the page being left and write its cookies again. Then remove what it set (_ga / _ga_<id> on the registrable domain).
  if (!c.analytics) {
    if (GA_ID) (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = true;
    for (const name of document.cookie.split("; ").map((x) => x.split("=")[0])) {
      if (name === "_ga" || name.startsWith("_ga_") || name === "_gid") {
        for (const d of ["", "; domain=.timegennie.app", `; domain=${location.hostname}`])
          document.cookie = `${name}=; path=/; max-age=0${d}`;
      }
    }
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: c }));
  return c;
}

export function allowed(cat: Category): boolean {
  if (!OPTIONAL.includes(cat)) return false;
  return Boolean(readConsent()?.[cat]);
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}
