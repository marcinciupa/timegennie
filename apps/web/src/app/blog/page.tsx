import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/Chrome";
import { Crumbs } from "@/components/Crumbs";
import { abs, pageCard } from "@/seo";
import { livePosts } from "@/stopPages";

// The blog (family rule, Marcin 30.11.2026: the phone tab bar always has five items; when an app has fewer places, Blog
// takes the second one and links here). TimeGennie's articles are its stop pages for now (app/through-time/*, listed in
// stopPages.ts): each a look of one time, told with real examples on our sample people.
const posts = () => livePosts().map((p) => ({ ...p, href: `/through-time/${p.slug}` }));

// the blog's own card: every stop page's portrait on the timeline (brand/render-og.mts)
const CARD = pageCard("blog", "Stories from the timeline: a portrait of each look, from 1938 to the far future");

export const metadata: Metadata = {
  title: "Blog: Your Photo Through Time | TimeGennie",
  description: "Looks from every time, shown on real examples: 1930s glamour, 1970s instant photos, 1980s yearbook photos, the Y2K digicam, cyberpunk, galaxy portraits, and yourself older or younger.",
  alternates: { canonical: "/blog" },
  openGraph: { title: "Stories from the timeline | TimeGennie", url: "/blog", type: "website", images: [CARD] },
  twitter: { card: "summary_large_image", images: [CARD.url] },
};

export default function BlogPage() {
  const POSTS = posts();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 pb-20 pt-6 sm:px-6">
        <Crumbs items={[{ label: "Home", href: "/" }, { label: "Blog" }]} />
        <h1 className="mt-6 text-hero-title sm:text-display">Stories from the timeline</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">One look of one time in each, told with real pictures of our sample people, and how to make yours.</p>
        <p className="mt-3 max-w-2xl text-muted">Old photo styles and vintage photo looks, from a 1930s studio portrait to a Y2K party flash, a cyberpunk street, a face made of stars and yourself older or younger. Each story shows the selfie it started from.</p>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ItemList",
              itemListElement: POSTS.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(p.href), name: p.title })),
            }),
          }}
        />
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
                  <h2 className="font-display text-[22px] font-normal leading-tight">{p.title}</h2>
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
