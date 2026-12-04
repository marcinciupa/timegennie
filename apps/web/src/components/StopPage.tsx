import type { Metadata } from "next";
import { APP, SiteFooter, SiteHeader } from "@/components/Chrome";
import { Crumbs } from "@/components/Crumbs";
import { publicPricing } from "@/pricing";
import { abs } from "@/seo";
import { notFound } from "next/navigation";
import { isLive, stopPageOf, stopPostBySlug } from "@/stopPages";
import { toneCss } from "@/timeTone";

// A stop's own search page (Marcin, 30.11.2026; the first was the 1930s glamour portrait). The template:
// - above the fold, for people: plain copy, one button, and the change from a selfie to the portrait;
// - the looks as portraits that show their selfie on hover or tap;
// - below the fold, for search: what the look is, tips, who it suits, how to make it, how it was made, nearby stops, FAQ;
// - structured data: HowTo, FAQPage, BreadcrumbList, ImageObjects with credits; a 1200 x 630 share card.
// The address is the decade and the search phrase (/through-time/<slug>). Pictures: copies of the app's curated examples
// in public/examples/stops/<stop>/, compressed, never a user's photo.

/** label: the sample person's name (lib/subjects.json in the app: Leo, Mira, Samuel, Ivy) */
/** ageTo: an age to show the link opens with (the Now page: only older or younger); tag: the badge on the picture
 *  instead of the page's year */
export type StopLook = { preset: string; name: string; line: string; f: string; who: string; label: string; age: number; ageTo?: number; tag?: string };
export type StopNearby = { stop: string; year: string; name: string; line: string };
export type StopConfig = {
  stop: string;
  /** where the stop sits on the timeline's track (0 to 1, apps/app/src/lib/eras/bands.ts timeToX): the page takes the
   *  tone the timeline has there, warm in the past, neutral at now, cold in the future */
  x: number;
  slug: string;
  crumb: string;
  title: string;
  description: string;
  card: { f: string; alt: string };
  eyebrow: string;
  h1: string;
  intro: string;
  /** the year on the portraits and the hero's two captions */
  year: string;
  hero: { look: number; before: string; after: string };
  /** what the portraits are, for alt text: "a 1930s studio glamour portrait" */
  noun: string;
  looks: StopLook[];
  /** the looks' heading, "Pick your look" unless the page says otherwise */
  looksH2?: string;
  what: { h2: string; paras: string[] };
  tips: { h2: string; items: string[] };
  who: { h2: string; text: string };
  how: { h2: string; steps: { name: string; text: string }[] };
  made: { h2: string; text: string };
  people: { h2: string; text: string };
  nearby: StopNearby[];
  faq: { h2: string; items: (edit: number) => { q: string; a: string }[] };
};

// pictures in WebP (picture review, 30.11.2026: about 40% lighter than the JPEGs); the share card stays a JPEG, which
// every network reads; the selfies are the 640 px originals, since they show at up to 368 px
const ex = (c: StopConfig, f: string) => `/examples/stops/${c.stop}/${f}.webp`;
const card = (c: StopConfig) => `/examples/stops/${c.stop}/${c.card.f}.jpg`;
const selfie = (who: string) => `/examples/stops/selfie-${who}.webp`;
const open = (stop: string, preset?: string, age?: number) => `${APP}/timeline?stop=${stop}${preset ? `&preset=${preset}` : ""}${age ? `&age=${age}` : ""}`;

export function stopMetadata(c: StopConfig): Metadata {
  const shareCard = { url: card(c), width: 1200, height: 630, alt: c.card.alt };
  return {
    title: `${c.title} | TimeGennie`,
    description: c.description,
    alternates: { canonical: `/through-time/${c.slug}` },
    openGraph: { title: c.title, description: c.description, url: `/through-time/${c.slug}`, type: "article", images: [shareCard] },
    twitter: { card: "summary_large_image", title: c.title, description: c.description, images: [shareCard.url] },
  };
}

export async function StopPage({ c }: { c: StopConfig }) {
  // a page written ahead of its day is not out yet (stopPages.ts `publish`)
  const post = stopPostBySlug(c.slug);
  if (!post || !isLive(post)) notFound();
  const pricing = await publicPricing();
  const FAQ = c.faq.items(pricing.items.edit);
  const HERO = c.looks[c.hero.look];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "HowTo", name: c.how.h2, step: c.how.steps.map((st, i) => ({ "@type": "HowToStep", position: i + 1, name: st.name, text: st.text })) },
      { "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
          { "@type": "ListItem", position: 2, name: "Blog", item: abs("/blog") },
          { "@type": "ListItem", position: 3, name: c.crumb, item: abs(`/through-time/${c.slug}`) },
        ],
      },
      ...c.looks.map((l) => ({
        "@type": "ImageObject",
        contentUrl: abs(ex(c, l.f)),
        name: `${l.name}, ${c.noun}`,
        description: `${l.line}. An AI picture of ${l.label}, one of our sample people, made with TimeGennie.`,
        creditText: "TimeGennie",
        creator: { "@type": "Organization", name: "TimeGennie" },
        copyrightNotice: "TimeGennie, CoinAxe Ltd",
      })),
    ],
  };
  const h2 = "text-2xl font-semibold tracking-tight";
  return (
    <>
      {/* the timeline's tone at this stop (Marcin, 30.11.2026): colors, the accent and the corners, as on the timeline */}
      <style dangerouslySetInnerHTML={{ __html: toneCss(c.x) }} />
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 pt-6 sm:px-6">
        <Crumbs items={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: c.crumb }]} />

        {/* above the fold, for people: the words and the button, and the change itself (Marcin, 30.11.2026) */}
        <header className="mt-6 grid items-center gap-8 md:grid-cols-[1fr_1.15fr] md:gap-12">
          <div>
            <p className="font-mono text-sm tracking-wide text-muted">{c.eyebrow}</p>
            <h1 className="mt-2 text-hero-title text-balance sm:text-display">{c.h1}</h1>
            <p className="mt-4 text-lg text-muted">{c.intro}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
              <a href={open(c.stop, HERO.preset, HERO.ageTo)} className="btn-primary btn-lg">
                Try it with my photo
              </a>
              <p className="text-sm text-muted">Your first picture each day is free.</p>
            </div>
          </div>
          <figure className="grid grid-cols-[2fr_auto_3fr] items-center gap-3">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={selfie(HERO.who)} alt={`The photo of ${HERO.label} it started from`} width={400} height={500} className="aspect-[4/5] w-full rounded-md object-cover" />
              <p className="mt-2 text-center font-mono text-[11px] uppercase tracking-wide text-muted">{c.hero.before}</p>
            </div>
            <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-raised text-ink">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </span>
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ex(c, HERO.f)} alt={`${HERO.name}: ${HERO.label} as ${c.noun}`} width={600} height={800} fetchPriority="high" className="aspect-[3/4] w-full rounded-lg object-cover" />
              <p className="mt-2 text-center font-mono text-[11px] uppercase tracking-wide text-muted">{c.hero.after}</p>
            </div>
            <figcaption className="sr-only">{HERO.label}, {HERO.age}, before and after.</figcaption>
          </figure>
        </header>

        {/* the looks as portraits; pointing at one, or tapping it, shows the selfie it started as */}
        <section aria-labelledby="looks" className="mt-16">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 id="looks" className={h2}>{c.looksH2 ?? "Pick your look"}</h2>
            <p className="text-sm text-muted">Tap a picture to see the selfie it started as.</p>
          </div>
          {/* two to a row on phones (low-resolution review: one per row made the page six screens long) */}
          <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-6">
            {c.looks.map((l) => (
              <li key={l.f} className="flex flex-col">
                <figure tabIndex={0} className="group relative cursor-pointer overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ink">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ex(c, l.f)} alt={`${l.name}: ${l.label} as ${c.noun}`} width={600} height={800} className="aspect-[3/4] w-full object-cover" loading="lazy" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={selfie(l.who)} alt="" aria-hidden="true" width={400} height={500} className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus:opacity-100" loading="lazy" />
                  <span className="absolute left-3 top-3 rounded-md bg-bg/75 px-2 py-1 font-mono text-[11px] uppercase tracking-wide text-ink backdrop-blur">
                    <span className="group-hover:hidden group-focus:hidden">{l.tag ?? c.year}</span>
                    <span className="hidden group-hover:inline group-focus:inline">Selfie</span>
                  </span>
                </figure>
                <div className="mt-3 flex flex-col gap-2 md:flex-row md:items-start md:justify-between md:gap-3">
                  <div>
                    <h3 className="font-display text-[18px] italic leading-tight sm:text-[22px]">{l.name}</h3>
                    <p className="mt-0.5 text-sm text-muted">
                      {l.line}. {l.label}, {l.age}.
                    </p>
                  </div>
                  <a href={open(c.stop, l.preset, l.ageTo)} className="btn-light shrink-0 self-start">
                    Try this look
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* below the fold, the page speaks to search too: the phrases people type, in plain sentences */}
        <section aria-labelledby="what" className="mt-20 max-w-3xl">
          <h2 id="what" className={h2}>{c.what.h2}</h2>
          {c.what.paras.map((p) => (
            <p key={p.slice(0, 24)} className="mt-3 leading-relaxed text-muted">{p}</p>
          ))}
        </section>

        <section aria-labelledby="tips" className="mt-12 max-w-3xl">
          <h2 id="tips" className={h2}>{c.tips.h2}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-muted">
            {c.tips.items.map((t) => (
              <li key={t.slice(0, 24)}>{t}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="who" className="mt-12 max-w-3xl">
          <h2 id="who" className={h2}>{c.who.h2}</h2>
          <p className="mt-3 leading-relaxed text-muted">{c.who.text}</p>
        </section>

        <section aria-labelledby="how" className="mt-12 max-w-3xl">
          <h2 id="how" className={h2}>{c.how.h2}</h2>
          <ol className="mt-4 grid gap-4 sm:grid-cols-3">
            {c.how.steps.map((st, i) => (
              <li key={st.name} className="rounded-lg bg-panel p-4">
                <p className="font-mono text-sm text-muted">{i + 1}</p>
                <p className="mt-1 font-semibold">{st.name}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{st.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12 grid gap-10 md:grid-cols-2">
          <div>
            <h2 className={h2}>{c.made.h2}</h2>
            <p className="mt-3 leading-relaxed text-muted">{c.made.text}</p>
          </div>
          <div>
            <h2 className={h2}>{c.people.h2}</h2>
            <p className="mt-3 leading-relaxed text-muted">{c.people.text}</p>
          </div>
        </section>

        <section aria-labelledby="nearby" className="mt-16">
          <h2 id="nearby" className={h2}>Nearby in time</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {c.nearby.map((n) => (
              <li key={n.stop}>
                <a href={stopPageOf(n.stop) ? `/through-time/${stopPageOf(n.stop)!.slug}` : open(n.stop)} className="block h-full rounded-lg bg-panel p-4 transition hover:bg-raised">
                  <p className="font-mono text-sm text-muted">{n.year}</p>
                  <p className="mt-1 font-display text-[20px] italic leading-tight">{n.name}</p>
                  <p className="mt-1 text-sm text-muted">{n.line}</p>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="faq" className="mx-auto mt-16 max-w-[760px]">
          <h2 id="faq" className={h2}>{c.faq.h2}</h2>
          <div className="mt-4 divide-y divide-line">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="cursor-pointer list-none font-semibold [&::-webkit-details-marker]:hidden">{f.q}</summary>
                <p className="mt-2 leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </main>
      <SiteFooter />
    </>
  );
}
