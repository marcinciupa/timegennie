import { DeapiLogo } from "./DeapiLogo";

// "Powered by deAPI" as a small badge with deAPI's own logo in deAPI's own amber, #FFBA00: the colour deapi.ai paints
// it in (its --amber-500). Patryk 11.11: "oryginalne, ten kolor (…) żebyśmy nie robili go niebieskiego". The pill stays
// quiet and the logo never takes TimeGennie's blue, not even on hover. The link's name is the whole phrase, so a screen
// reader says "Powered by deAPI", not the logo's shapes.
// The same file sits in the other app (apps/app/src/components and apps/web/src/components).
export function PoweredByDeapi({ className = "" }: { className?: string }) {
  return (
    <a
      href="https://deapi.ai"
      aria-label="Powered by deAPI"
      className={`inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs text-muted transition-colors hover:border-[#ffba00]/45 hover:text-ink ${className}`}
    >
      <span aria-hidden="true">Powered by</span>
      <DeapiLogo className="h-[18px] w-auto text-[#ffba00]" />
    </a>
  );
}
