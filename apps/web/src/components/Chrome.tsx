import Link from "next/link";
import { MagicWand, SignIn } from "@phosphor-icons/react/dist/ssr";
import { NavMenu } from "./NavMenu";
import { CampaignPreview } from "./CampaignPreview";
import { Logo } from "./Logo";
import { COMPANY, LEGAL_DOCS } from "@/legal/company";
import { CookieSettingsLink } from "./CookieConsent";
import { PoweredByDeapi } from "./PoweredByDeapi";
import { ScrollRow } from "./ScrollRow";
import { HoverClip } from "./HoverClip";
import { FooterMore } from "./FooterMore";
import { CREATE_LINKS, COMPANY_LINKS, FEATURED_EFFECTS, IMAGE_MODEL_LINKS, PLATFORM_LINKS, VIDEO_MODEL_LINKS, type FooterLink } from "@/footerLinks";
import { exampleUrl } from "@/exampleUrl";
import { GROUP_ANCHOR } from "@/seo";
import { EFFECTS, effectGroups, groupSlug } from "@/effects";

export const APP = process.env.NEXT_PUBLIC_APP_URL || "https://app.timegennie.app";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-bg/80 backdrop-blur-md">
      {/* The app's header for a visitor, laid out as NitroGennie's (Marcin, 23.11.2026): the logo on the left, the tabs
          in the middle of the bar, the controls on the right. From 1024 px a three-column grid keeps the tabs centred. */}
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-3 sm:gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex shrink-0 items-center gap-1 justify-self-start">
          {/* below 1024 px the main links fold into a menu (low-resolution review, 30.11.2026) */}
          <div className="lg:hidden">
            <NavMenu
              links={[
                { label: "Through time", href: "/#through-time", site: true },
                { label: "How it works", href: "/#how", site: true },
                { label: "Exhibition", href: `${APP}/explore`, site: false },
                { label: "Pricing", href: "/#pricing", site: true },
              ]}
            />
          </div>
          <Link href="/" aria-label="TimeGennie home" className="inline-flex shrink-0 items-center pointer-coarse:min-h-11">
            <Logo height={26} compact />
          </Link>
        </div>
        {/* The simple layout (Marcin, 13.11.2026): four plain words, no AI jargon. */}
        <nav aria-label="Main" className="hidden min-w-0 items-center justify-center gap-2 lg:flex">
          <Link href="/#through-time" className="nav-link">
            Through time
          </Link>
          <Link href="/#how" className="nav-link">
            How it works
          </Link>
          {/* What people made and shared as Public, in the app (#T1553). */}
          <a href={`${APP}/explore`} className="nav-link">
            Exhibition
          </a>
          <Link href="/#pricing" className="nav-link">
            Pricing
          </Link>
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2 justify-self-end sm:gap-3">
          <CampaignPreview />
          {/* short of room (under 400 px) both buttons become 44 px icons, never vanish (family rule); the hiding sits on
              wrappers, because .btn-light's own display beats a utility on the same element (lessons.json
              unlayered-class-beats-utility) */}
          <span className="hidden min-[400px]:inline-flex">
            <a href={`${APP}/login`} className="btn-light">
              Sign in
            </a>
          </span>
          <span className="inline-flex min-[400px]:hidden">
            <a href={`${APP}/login`} aria-label="Sign in" title="Sign in" className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-ink text-bg">
              <SignIn size={20} weight="light" aria-hidden="true" />
            </a>
          </span>
          {/* Create as in the app's header: the gradient tab with the star glyph. */}
          <a href={`${APP}/timeline`} aria-label="Try it free" className="inline-flex h-8 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[image:var(--gradient-cta)] px-4 text-sm font-semibold text-accent-ink transition hover:brightness-110 max-[399px]:h-11 max-[399px]:w-11 max-[399px]:px-0 pointer-coarse:h-11">
            <MagicWand size={18} weight="light" aria-hidden="true" />
            <span className="max-[399px]:sr-only">Try it free</span>
          </a>
        </div>
      </div>
    </header>
  );
}

// The footer: the simple one (13.11.2026) and, last, the bar: (c), the legal links, deAPI's badge.
/** A footer link: timegennie.app's own pages stay relative (client-side navigation), the app's and outside ones absolute. */
function FooterItem({ l }: { l: FooterLink }) {
  // A real space before the note, so it is read as two words ("LTX-2.5 Fast"), not one.
  const inner = (
    <>
      {l.label}
      {l.note && (
        <>
          {" "}
          {/* the grey note waits for room: on a phone it wrapped and read as a link of its own */}
          <span className="ml-0.5 text-faint max-sm:hidden">{l.note}</span>
        </>
      )}
    </>
  );
  return l.to === "site" ? (
    <Link href={l.path} className="hover:text-ink">
      {inner}
    </Link>
  ) : (
    <a href={l.to === "app" ? `${APP}${l.path}` : l.path} className="hover:text-ink">
      {inner}
    </a>
  );
}

function FooterColumn({ title, links, className = "" }: { title: string; links: FooterLink[]; className?: string }) {
  if (!links.length) return null;
  return (
    <nav aria-label={title} className={className}>
      {/* a column title, not part of the page's outline (SEO audit 30.11.2026: H2s in the footer mixed into every page's headings) */}
      <p className="font-sans text-sm font-semibold text-ink">{title}</p>
      <ul className="mt-3 space-y-2 text-sm text-muted">
        {links.map((l) => (
          <li key={l.label}>
            <FooterItem l={l} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

// The footer (#T1490, Patryk 11.11, after higgsfield.ai; back on 24.11.2026, Marcin: the links matter for search). Two bands on one 12-column grid, so their left edges line up:
// a rail on the left says what the band is, its content sits on the right.
//  1. Effects. The rail names them and links to all of them; six featured ones play on hover (a row to swipe on a
//     phone); under them every other effect by category, none twice ("nie mogą się powtarzać").
//  2. The directory, lower ("Create, Video models (…) powinniśmy mieć niżej"). TimeGennie and Start free in the rail;
//     Create; the models, video over image in one column (as higgsfield stacks them); the company over the platform.
// Last the bar: ©, the legal links, deAPI's badge. The links live in footerLinks.ts, shared with the app's footer.
// The one moving thing is the row of featured effects; everything else is quiet.
export async function SiteFooter() {
  const featured = FEATURED_EFFECTS.map((id) => EFFECTS.find((e) => e.id === id)).filter((e) => !!e);
  const rest = EFFECTS.filter((e) => !FEATURED_EFFECTS.includes(e.id));
  const groups = effectGroups().filter((g) => rest.some((e) => e.group === g));
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6">
        {/* the looks band: only when the app has looks (lib/effects.ts) */}
        {EFFECTS.length > 0 && (
        <section aria-labelledby="footer-featured">
          <div className="lg:grid lg:grid-cols-12 lg:gap-x-6">
            <div className="flex items-baseline justify-between gap-4 lg:col-span-3 lg:block">
              <p id="footer-featured" className="font-sans text-sm font-semibold text-ink">
                Featured effects
              </p>
              <p className="mt-2 hidden max-w-60 text-sm leading-relaxed text-muted lg:block">Pick a time, add your photo, see yourself then.</p>
              <Link href="/effects" className="text-sm text-muted hover:text-ink lg:mt-4 lg:inline-block">
                All {EFFECTS.length} effects
              </Link>
            </div>
            {/* A row to swipe on a phone (the third tile peeks out), six across from 640px. */}
            <ScrollRow className="scrollbar-none -mx-4 mt-3 overflow-x-auto px-4 sm:mx-0 sm:overflow-visible sm:px-0 lg:col-span-9 lg:mt-0">
              <ul className="flex gap-3 sm:grid sm:grid-cols-6">
                {featured.map((e) => (
                  <li key={e.id} className="w-[38%] shrink-0 sm:w-auto">
                    <Link href={`/effects/${e.id}`} className="group block">
                      {/* HoverClip fills its frame (absolute inset-0), so the frame is the positioned box with the shape. */}
                      <span className="relative block aspect-[9/16] w-full overflow-hidden rounded-xl border border-line bg-raised">
                        <HoverClip base={exampleUrl(`/examples/effects/${e.id}`)} alt={e.name} />
                      </span>
                      <span className="mt-2 block truncate text-sm text-muted group-hover:text-ink">{e.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </ScrollRow>
          </div>

          {/* Every other effect under its category (the categories are the "filters"), with natural anchors ("Melting")
              and the category's hub page. CSS columns across the whole width, not a grid: a long category fills one
              column and short ones stack next to it. */}
          <FooterMore label={`${rest.length} more AI video effects`}>
            <nav aria-label="AI video effects" className="-mb-5 columns-2 gap-x-6 text-[13px] leading-6 sm:columns-3 lg:columns-5 xl:columns-6">
              {groups.map((g) => (
                <div key={g} className="break-inside-avoid pb-5">
                  <Link href={`/effects/category/${groupSlug(g)}`} className="font-medium text-ink hover:text-accent">
                    {GROUP_ANCHOR[g]}
                  </Link>
                  <ul className="mt-1 text-muted">
                    {rest
                      .filter((e) => e.group === g)
                      .map((e) => (
                        <li key={e.id}>
                          <Link href={`/effects/${e.id}`} className="hover:text-ink">
                            {e.name}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </nav>
          </FooterMore>
        </section>
        )}

        {/* Phone: TimeGennie across, then two columns (Create | the models, the company | the platform). From 640px: three
            columns under TimeGennie. From 1024px: TimeGennie in the rail beside them. */}
        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-line/60 pt-10 sm:grid-cols-3 lg:grid-cols-12">
          <div className="col-span-2 sm:col-span-3">
            <Logo height={28} />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">Your photo through time: from a cave wall to the last light of the universe. Free Moments every day.</p>
            <a href={`${APP}/timeline`} className="btn-primary mt-5">
              Try it free
            </a>
          </div>
          <FooterColumn title="Create" links={CREATE_LINKS} className="lg:col-span-3" />
          <div className="space-y-8 lg:col-span-3">
            <FooterColumn title="Video models" links={VIDEO_MODEL_LINKS} />
            <FooterColumn title="Image models" links={IMAGE_MODEL_LINKS} />
          </div>
          <div className="max-sm:contents sm:space-y-8 lg:col-span-3">
            <FooterColumn title="Company" links={COMPANY_LINKS} />
            <FooterColumn title="Platform" links={PLATFORM_LINKS} />
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-3 border-t border-line/60 px-4 py-6 text-sm text-muted sm:px-6">
        <p>
          © {new Date().getUTCFullYear()} {COMPANY.name}. All rights reserved.
        </p>
        <nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-2">
          {LEGAL_DOCS.map((d) => (
            <Link key={d.slug} href={`/${d.slug}`} className="hover:text-ink">
              {d.short}
            </Link>
          ))}
          <Link href="/terms#refunds" className="hover:text-ink">
            Refunds
          </Link>
          {/* The company's address, number and VAT live on /legal, one click from every page (the EU wants them easy to
              reach, not in every footer). Patryk 11.11: the full line here "nie jest typowe". */}
          <Link href="/legal" className="hover:text-ink">
            Company details
          </Link>
          <CookieSettingsLink className="hover:text-ink" />
        </nav>
        <PoweredByDeapi className="sm:ml-auto" />
      </div>
    </footer>
  );
}
