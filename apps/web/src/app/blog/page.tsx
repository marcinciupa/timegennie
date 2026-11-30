import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/Chrome";
import { Crumbs } from "@/components/Crumbs";

// The blog (family rule, Marcin 30.11.2026: the phone tab bar always has five items; when an app has fewer places, Blog
// takes the second one and links here). TimeGennie's articles are its stop pages for now (app/through-time/*): each a
// look of one time, told with real examples on our sample people. A new stop page goes on this list and in the sitemap.
const POSTS = [
  {
    href: "/through-time/see-yourself-older-and-younger",
    title: "See yourself older or younger, from one selfie",
    line: "The same photo at 25, 55 or 80: what the years add, and what they take back.",
    img: "/examples/stops/now/older-leo-30-to-70.jpg",
    alt: "Leo at 70, made from his selfie at 30",
    tag: "Now",
  },
  {
    href: "/through-time/1930s-glamour-portrait",
    title: "Your 1930s glamour portrait",
    line: "One hard spotlight, a halo of hair light and a retoucher's pencil: old Hollywood glamour, from your photo.",
    img: "/examples/stops/studio-glamour/1930s-glamour-portrait-low-key.jpg",
    alt: "Samuel as a 1930s low-key glamour portrait",
    tag: "1938",
  },
  {
    href: "/through-time/2070s-cyberpunk-portrait",
    title: "You, in a cyberpunk portrait",
    line: "Acid neon, a little chrome at the temple and a rainy street behind you.",
    img: "/examples/stops/street-chrome/2070s-cyberpunk-portrait-neon-alley.jpg",
    alt: "Mira in a neon alley, a cyberpunk portrait",
    tag: "2077",
  },
];

export const metadata: Metadata = {
  title: "Blog: Your Photo Through Time | TimeGennie",
  description: "Looks from every time, shown on real examples: 1930s glamour portraits, cyberpunk portraits, and yourself older or younger.",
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
                  <img src={p.img} alt={p.alt} width={600} height={800} loading="lazy" className="aspect-[4/3] w-full object-cover object-top" />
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
