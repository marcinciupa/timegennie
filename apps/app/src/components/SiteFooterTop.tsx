"use client";

import Link from "next/link";
import { LOOKS as EFFECTS, effectGroups, groupSlug } from "@/lib/effects";
import { exampleUrl } from "@/lib/exampleUrl";
import { CREATE_LINKS, COMPANY_LINKS, FEATURED_EFFECTS, IMAGE_MODEL_LINKS, PLATFORM_LINKS, VIDEO_MODEL_LINKS, type FooterLink } from "@/lib/footerLinks";
import { SITE } from "@/lib/legal";
import { FooterMore } from "./FooterMore";
import { HoverClip } from "./HoverClip";
import { Logo } from "./Logo";
import { ScrollRow } from "./ScrollRow";
import { HOME } from "@/lib/home";

// The upper part of the full footer on the app's public pages: effects, a shared link (/s/), the create page for a
// visitor (#T1490). The same as timegennie.app's footer (apps/web Chrome.tsx), from the same links (lib/footerLinks.ts);
// here the app's pages stay relative (effects open their maker page) and timegennie.app's are absolute.

function FooterItem({ l }: { l: FooterLink }) {
  // A real space before the note, so it is read as two words ("LTX-2.5 Fast"), not one.
  const inner = (
    <>
      {l.label}
      {l.note && (
        <>
          {" "}
          <span className="ml-0.5 text-faint max-sm:hidden">{l.note}</span>
        </>
      )}
    </>
  );
  return l.to === "app" ? (
    <Link href={l.path} className="hover:text-ink">
      {inner}
    </Link>
  ) : (
    <a href={l.to === "site" ? `${SITE}${l.path}` : l.path} className="hover:text-ink">
      {inner}
    </a>
  );
}

function FooterColumn({ title, links, className = "" }: { title: string; links: FooterLink[]; className?: string }) {
  if (!links.length) return null;
  return (
    <nav aria-label={title} className={className}>
      <h2 className="text-sm font-medium text-ink">{title}</h2>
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

// The same layout as timegennie.app's, see the note there: two bands on one 12-column grid, a rail on the left saying what
// the band is. The effects (featured, then every other one by category, none twice), then the directory lower, with
// TimeGennie and Start free in its rail. The bar under it (©, legal links, deAPI's badge) is AppFooter's.
export function SiteFooterTop() {
  const featured = FEATURED_EFFECTS.map((id) => EFFECTS.find((e) => e.id === id)).filter((e) => !!e);
  const rest = EFFECTS.filter((e) => !FEATURED_EFFECTS.includes(e.id));
  const groups = effectGroups().filter((g) => rest.some((e) => e.group === g));
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6">
      {/* the looks band: only when the app has looks (lib/effects.ts) */}
        {EFFECTS.length > 0 && (
        <section aria-labelledby="footer-featured">
        <div className="lg:grid lg:grid-cols-12 lg:gap-x-6">
          <div className="flex items-baseline justify-between gap-4 lg:col-span-3 lg:block">
            <h2 id="footer-featured" className="text-sm font-medium text-ink">
              Featured effects
            </h2>
            <p className="mt-2 hidden max-w-60 text-sm leading-relaxed text-muted lg:block">Pick a time, add your photo, see yourself then.</p>
            <Link href="/effects" className="text-sm text-muted hover:text-ink lg:mt-4 lg:inline-block">
              All {EFFECTS.length} looks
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

        <FooterMore label={`${rest.length} more AI video effects`}>
          <nav aria-label="AI video effects" className="-mb-5 columns-2 gap-x-6 text-[13px] leading-6 sm:columns-3 lg:columns-5 xl:columns-6">
            {groups.map((g) => (
              <div key={g} className="break-inside-avoid pb-5">
                <a href={`${SITE}/effects/category/${groupSlug(g)}`} className="font-medium text-ink hover:text-accent">
                  {g}
                </a>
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

      {/* the rule and its room only under the looks band: without it they framed an empty strip (low-resolution review) */}
      <div className={`grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-12 ${EFFECTS.length > 0 ? "mt-12 border-t border-line/60 pt-10" : ""}`}>
        <div className="col-span-2 sm:col-span-3">
          <Logo height={28} />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">Your photo through time: from a cave wall to the last light of the universe, one picture at a time.</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href={HOME} className="btn-primary whitespace-nowrap px-4 py-2 text-sm">
              Start free
            </Link>
            <p className="text-sm text-muted">One free picture every day</p>
          </div>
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
  );
}
