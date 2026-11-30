import { legalUrl, COMPANY } from "@/lib/legal";
import { CookieSettingsLink } from "./CookieConsent";
import { PoweredByDeapi } from "./PoweredByDeapi";
import { SiteFooterTop } from "./SiteFooterTop";

// Legal links + "Powered by deAPI" on every app page (login, dashboard, public share pages). `full` puts the whole
// footer above them (#T1490): on the pages strangers land on (effects, a shared link, the create page for a visitor);
// the signed-in pages keep the short one.
export function AppFooter({ compact = false, full = false }: { compact?: boolean; full?: boolean }) {
  const links: [string, string][] = [
    ["Terms", legalUrl("terms")],
    ["Refunds", `${legalUrl("terms")}#refunds`],
    ["Privacy", legalUrl("privacy")],
    ["Cookies", legalUrl("cookies")],
    ["Content Policy", legalUrl("content-policy")],
    ["Company details", legalUrl("legal")],
  ];
  return (
    <footer className={compact ? "text-xs text-faint" : "mt-16 border-t border-line/70"}>
      {full && !compact && <SiteFooterTop />}
      <div
        className={
          compact
            ? "flex flex-wrap items-center gap-x-4 gap-y-2"
            : `mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4 text-sm text-muted sm:px-6${full ? " border-t border-line/60" : ""}`
        }
      >
        {!compact && (
          <span>
            © {new Date().getUTCFullYear()} {COMPANY.name}. All rights reserved.
          </span>
        )}
        <nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-2">
          {links.map(([label, href]) => (
            <a key={label} href={href} className="hover:text-ink">
              {label}
            </a>
          ))}
          <CookieSettingsLink className="hover:text-ink" />
        </nav>
        <PoweredByDeapi className="sm:ml-auto" />
      </div>
    </footer>
  );
}
