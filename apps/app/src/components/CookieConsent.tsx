"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  CATEGORY_INFO,
  CONSENT_EVENT,
  GA_ID,
  OPEN_SETTINGS_EVENT,
  OPTIONAL,
  allowed,
  gaAddress,
  gaMeasured,
  readConsent,
  saveConsent,
  type Category,
} from "@/lib/consent";

// Banner + settings for optional cookies. Renders nothing while no optional category is in use (no NEXT_PUBLIC_GA_ID),
// so visitors are never asked about cookies we don't set. Copy of apps/web/src/components/CookieConsent.tsx (edit there, then copy).
export function CookieConsent({ policyUrl }: { policyUrl: string }) {
  const [open, setOpen] = useState<"banner" | "settings" | null>(null);
  const [choice, setChoice] = useState<Record<Category, boolean>>({ analytics: false, marketing: false });

  useEffect(() => {
    if (!OPTIONAL.length) return;
    const c = readConsent();
    if (c) setChoice({ analytics: c.analytics, marketing: c.marketing });
    // The Allow page of a connector (/oauth/authorize) is one decision, often in a small window: the banner would cover
    // its buttons. Nothing optional runs without an answer, and that page has its own Cookie settings link.
    else if (!location.pathname.startsWith("/oauth/")) setOpen("banner");
    const onOpen = () => {
      const now = readConsent();
      if (now) setChoice({ analytics: now.analytics, marketing: now.marketing });
      setOpen("settings");
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, onOpen);
  }, []);

  if (!OPTIONAL.length || !open) return null;

  const save = (c: Record<Category, boolean>) => {
    const before = readConsent();
    saveConsent(c);
    setOpen(null);
    // Turning a tool off after it ran: reload so its script is gone from the page.
    if (before && OPTIONAL.some((k) => before[k] && !c[k])) location.reload();
  };
  const all = (v: boolean) => Object.fromEntries((["analytics", "marketing"] as Category[]).map((k) => [k, v && OPTIONAL.includes(k)])) as Record<Category, boolean>;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cc-title"
      className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:bottom-4 sm:left-4 sm:right-auto sm:max-w-md sm:p-0"
    >
      <div className="rounded-xl border border-line-strong bg-panel p-4 text-sm shadow-2xl shadow-black/60">
        <p id="cc-title" className="text-base font-semibold text-ink">
          {open === "banner" ? "Cookies on TimeGennie" : "Cookie settings"}
        </p>
        <p className="mt-2 leading-relaxed text-muted">
          We use cookies that keep you signed in and the site secure. With your OK we&apos;d also use{" "}
          {OPTIONAL.map((k) => CATEGORY_INFO[k].banner).join(" and ")}. You can change this any time under
          “Cookie settings” at the bottom of every page.{" "}
          <a href={policyUrl} className="text-ink underline decoration-accent underline-offset-4">
            Cookie Policy
          </a>
        </p>

        {open === "settings" && (
          <ul className="mt-4 space-y-2">
            <li className="flex items-start gap-3 rounded-xl border border-line bg-bg/60 p-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink">Strictly necessary</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">Sign-in, security and remembering this choice. Always on.</p>
              </div>
              <span className="mt-0.5 shrink-0 rounded-full bg-raised px-2 py-0.5 text-xs text-muted">Always on</span>
            </li>
            {OPTIONAL.map((k) => (
              <li key={k} className="flex items-start gap-3 rounded-xl border border-line bg-bg/60 p-3">
                <label htmlFor={`cc-${k}`} className="min-w-0 flex-1 cursor-pointer">
                  <span className="block font-medium text-ink">{CATEGORY_INFO[k].title}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted">{CATEGORY_INFO[k].text}</span>
                </label>
                <input
                  id={`cc-${k}`}
                  type="checkbox"
                  role="switch"
                  checked={choice[k]}
                  onChange={(e) => setChoice((c) => ({ ...c, [k]: e.target.checked }))}
                  className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[var(--color-cta)]"
                />
              </li>
            ))}
          </ul>
        )}

        {/* Reject and Accept look the same and sit side by side (EDPB: refusing must be as easy as accepting). */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => save(all(false))} className="btn-ghost">
            Reject all
          </button>
          <button type="button" onClick={() => save(all(true))} className="btn-ghost">
            Accept all
          </button>
        </div>
        {open === "banner" ? (
          <button type="button" onClick={() => setOpen("settings")} className="mt-2 w-full rounded-md px-3 py-2 text-sm text-muted hover:text-ink">
            Choose what to allow
          </button>
        ) : (
          <button type="button" onClick={() => save(choice)} className="btn-primary mt-2 w-full">
            Save my choice
          </button>
        )}
      </div>
    </div>
  );
}

// Loads optional tools only after consent, and again whenever consent changes. Nothing loads before that.
// Page views are sent from here, also when a link changes the page without a reload. GA notices those only through
// enhanced measurement, which is off for our stream: keep it off, or such pages would count twice.
export function ConsentScripts() {
  const [ok, setOk] = useState(false);
  const pathname = usePathname();
  const last = useRef("");
  useEffect(() => {
    const check = () => setOk(allowed("analytics"));
    check();
    window.addEventListener(CONSENT_EVENT, check);
    return () => window.removeEventListener(CONSENT_EVENT, check);
  }, []);
  useEffect(() => {
    if (!ok || !GA_ID || !gaMeasured(location.pathname)) return;
    const w = window as unknown as { dataLayer: unknown[]; gtag: (...a: unknown[]) => void };
    const page = {
      page_location: gaAddress(location.href),
      page_referrer: last.current || gaAddress(document.referrer),
      page_title: document.title,
    };
    if (page.page_location === last.current) return;
    if (!document.getElementById("gt-ga")) {
      w.dataLayer = w.dataLayer || [];
      w.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        w.dataLayer.push(arguments);
      };
      // Analytics only. Google may use nothing from these visits for ads and gets no user-provided data (an email typed
      // into a form), even if such features get switched on in GA. Enhanced measurement can't be blocked from here: keep it off.
      w.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      // Settings go through `set`, before `js` and `config`. Our id is served from a Tag Manager container that configures
      // GA by itself and ignores what our `config` call asks: with the settings only there, GA sent its own page view with
      // the full address next to ours (seen 07.11). `set` reaches that page view too, and turns it off.
      w.gtag("set", { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
      w.gtag("set", page);
      w.gtag("js", new Date());
      w.gtag("config", GA_ID, { send_page_view: false });
      const s = document.createElement("script");
      s.id = "gt-ga";
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
      document.head.appendChild(s);
    } else {
      // Every later event, such as engagement time, carries the cleaned address, not location.href.
      w.gtag("set", page);
    }
    w.gtag("event", "page_view", page);
    last.current = page.page_location;
  }, [ok, pathname]);
  return null;
}

// Footer link. Only shown when there is something to choose.
export function CookieSettingsLink({ className }: { className?: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => setShow(OPTIONAL.length > 0), []);
  if (!show) return null;
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT))} className={className}>
      Cookie settings
    </button>
  );
}
