import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/Chrome";
import { Crumbs } from "@/components/Crumbs";
import { STOP_POSTS } from "@/stopPages";

// The blog (family rule, Marcin 30.11.2026: the phone tab bar always has five items; when an app has fewer places, Blog
// takes the second one and links here). TimeGennie's articles are its stop pages for now (app/through-time/*, listed in
// stopPages.ts): each a look of one time, told with real examples on our sample people.
const POSTS = STOP_POSTS.map((p) => ({ ...p, href: `/through-time/${p.slug}` }));

export const metadata: Metadata = {
  title: "Blog: Your Photo Through Time | TimeGennie",
  description: "Looks from every time, shown on real examples: 1930s glamour, 1970s instant photos, 1980s yearbook photos, the Y2K digicam, cyberpunk, and yourself older or younger.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 pb-20 pt-6 sm:px-6">
        <Crumbs items={[{ label: "Home", href: "/" }, { label: "Blog" }]} />
        <h1 className="mt-6 text-hero-title sm:text-display">Stories from the timeline</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">One look of one time in each, told with real pictures of our sample people, and how to make yours.</p>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {POSTS.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="group block h-full overflow-hidden rounded-lg bg-panel transition hover:bg-raised">
                <span className="relative block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.img} alt={p.alt} width={600} height={800} loading="lazy" className="aspect-[4/3] w-full object-cover object-[50%_22%]" />
                  <span className="absolute left-3 top-3 rounded-md bg-bg/75 px-2 py-1 font-mono text-[11px] uppercase tracking-wide text-ink backdrop-blur">{p.tag}</span>
                </span>
                <span className="block p-4">
                  <span className="block font-display text-[22px] leading-tight">{p.title}</span>
                  <span className="mt-1.5 block text-sm leading-relaxed text-muted">{p.line}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
