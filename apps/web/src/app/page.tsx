import { APP, SiteFooter, SiteHeader } from "@/components/Chrome";
import { cookies } from "next/headers";
import { publicPricing, type PublicPricing } from "@/pricing";
import { PREVIEW_COOKIE, previewDate } from "@/seasonPreview";
import { stageSeason } from "@/seasons";
import { promoOf } from "@/components/promos";
import type { Metadata } from "next";
import Link from "next/link";
import { abs } from "@/seo";
import { STOP_POSTS } from "@/stopPages";
import { DotSays } from "@/components/TimeDot";

// the home page's own canonical (the layout has none, SEO audit 30.11.2026)
export const metadata: Metadata = { alternates: { canonical: "/" } };

// TimeGennie's landing (Marcin, 30.11.2026: "create the rest of the pages"). The skeleton's starter rewritten around the
// product: the headline carries the search phrase (applamp rule), one person seen across the timeline, then the three
// ways in (the past as it was, the futures and fiction, the age), the price from publicPricing() only, and questions.
// The pictures are real example renders on our invented sample people (public/examples/landing, copies of the app's
// curated examples). No mascot: the dot speaks (components/TimeDot.tsx).

const T = "/timeline";
const ex = (f: string) => `/examples/landing/${f}.webp`; // WebP (picture review, 30.11.2026)

/** one person across the timeline, from the cave wall to past the far future */
const STRIP = [
  { f: "rock-shelter", year: "6000 BCE", name: "Rock shelter" },
  { f: "egyptian-relief", year: "1350 BCE", name: "Sunk relief" },
  { f: "neoclassical-oil", year: "1800", name: "Neoclassical oil" },
  { f: "round-snapshot", year: "1890", name: "Round snapshot" },
  { f: "pocket-grain", year: "1975", name: "Pocket camera" },
  { f: "megapixel-digicam", year: "2000", name: "Millennium digicam" },
  { f: "hue-scan", year: "2112", name: "Mind-scanned citizen" },
  { f: "neptune-choir", year: "2 billion years", name: "The last humans" },
];

const IMAGINED = [
  { f: "nile-technicolor", kind: "Film", name: "A Technicolor Nile court" },
  { f: "misty-marches", kind: "Game", name: "Misty monster-hunter marches" },
  { f: "candy-regency", kind: "TV series", name: "A candy-colored Regency" },
  { f: "taisho-lantern", kind: "Anime", name: "A lantern-lit Taisho night" },
  { f: "neon-bay", kind: "Game", name: "A neon bay in 1986" },
  { f: "green-simulation", kind: "Film", name: "A green-lit simulation" },
];

const STEPS = [
  { n: 1, title: "Add a photo of your face", say: "From your gallery, your camera, or try one of our sample people first." },
  { n: 2, title: "Drag the timeline", say: "From the first cave paintings through every camera to futures past the last star." },
  { n: 3, title: "Develop", say: "Your face, kept as yours, made the way that time made pictures. You see the price first." },
];

const faqOf = (p: PublicPricing) => [
  {
    q: "What is TimeGennie?",
    a: "An AI time machine for your photo. Pick any moment on the timeline, from a cave wall in 36,000 BCE to the last light of the universe, and see your own face as a picture of that time: a fresco, a daguerreotype, a 1990s disposable, a neon 2077.",
  },
  {
    q: "Will it still look like me?",
    a: "That is the first rule of every picture: your face, your features and your skin tone stay yours. Only the medium, the light, the clothes and the setting change.",
  },
  {
    q: "Can it make me older or younger?",
    a: "Yes. Set your age in the photo and the age you want to see, from 5 to 95, and the picture shows you at that age in that time.",
  },
  {
    q: "What does it cost?",
    a: `Every account gets free Moments every day, enough for one picture. After that a picture costs about ${p.items.edit} Moments, and you always see the price before you develop.`,
  },
  {
    q: "What happens to my photo?",
    a: "It is used to make your picture, and the picture stays in your own library. Nobody else sees it unless you choose to share it.",
  },
];

const jsonLdOf = (FAQ: ReturnType<typeof faqOf>) => ({
  "@context": "https://schema.org",
  "@graph": [
    // the site's name and logo in results (SEO audit 30.11.2026, finding 6)
    { "@type": "Organization", "@id": abs("/#org"), name: "TimeGennie", url: abs("/"), logo: abs("/icon-512.png"), parentOrganization: { "@type": "Organization", name: "CoinAxe Ltd" } },
    { "@type": "WebSite", "@id": abs("/#site"), name: "TimeGennie", url: abs("/"), publisher: { "@id": abs("/#org") } },
    {
      "@type": "SoftwareApplication",
      name: "TimeGennie",
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Web",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD", description: "Free Moments (credits) every day" },
    },
    { "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ],
});

function Shot({ f, alt }: { f: string; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={ex(f)} alt={alt} loading="lazy" className="aspect-[3/4] w-full rounded-lg object-cover" />;
}

export default async function Home() {
  const pricing = await publicPricing();
  const FAQ = faqOf(pricing);
  // the season on stage (a dev server may preview another day, lib/seasonPreview.ts)
  const stage = stageSeason(previewDate(process.env.NODE_ENV === "development" ? (await cookies()).get(PREVIEW_COOKIE)?.value : undefined));
  const spot = promoOf(stage);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOf(FAQ)) }} />
      <SiteHeader />
      <main>
        {/* the promise, with the search phrase */}
        <section className="mx-auto max-w-[1200px] px-4 pt-14 text-center sm:px-6 sm:pt-20">
          <p className="font-mono text-sm tracking-wide text-muted">36,000 BCE to the end of time</p>
          <h1 className="mx-auto mt-3 max-w-3xl text-display text-balance sm:text-display-lg">An AI time machine for your photo</h1>
          <p className="mx-auto mt-5 max-w-lg text-lg text-muted">
            Drag a timeline and see your own face as a cave painting, a daguerreotype, a 1990s snapshot or a picture from a future that never came.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3">
            <a href={`${APP}${T}`} className="btn-primary btn-lg min-w-60">
              Open the timeline
            </a>
            {/* the dot leaves the logo to say the offer (Marcin, 03.12.2026: the dot where it fits) */}
            <DotSays className="mx-auto w-fit max-w-[22rem] text-left">Free Moments every day. Try it on our sample people first.</DotSays>
          </div>
        </section>

        {/* the campaign's spotlight, only while it holds the stage (applamp CLAUDE.md "A season is promoted") */}
        {spot && (
          <section id={stage ?? undefined} className="mx-auto mt-14 max-w-[1400px] scroll-mt-20 px-3">
            <div className="rounded-xl p-5 sm:p-8" style={{ background: `linear-gradient(135deg, ${spot.dark}, ${spot.dark2} 60%, ${spot.dark})` }}>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[12px] font-bold uppercase tracking-[.12em]" style={{ color: spot.light }}>{spot.tag}</p>
                  <h2 className="mt-1 text-hero-title sm:text-display" style={{ color: spot.ink }}>{spot.name}</h2>
                  <p className="mt-2 max-w-xl" style={{ color: spot.soft }}>{spot.line} Free Moments every day.</p>
                </div>
                <a href={`${APP}${spot.href}`} className="inline-flex h-12 items-center rounded-full px-6 font-semibold" style={{ background: spot.light, color: spot.dark }}>
                  {spot.cta}
                </a>
              </div>
              <ol className="mt-6 grid grid-cols-4 gap-2 sm:gap-3 lg:grid-cols-8">
                {spot.spotlight.map((m) => (
                  <li key={m.f}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ex(m.f)} alt={`The sample person, ${spot.word} ${m.year}`} loading="lazy" className="aspect-[3/4] w-full rounded-lg object-cover" />
                    <p className="mt-1.5 font-mono text-[12px]" style={{ color: spot.light }}>{m.year}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* one person through time */}
        <section id="through-time" className="mx-auto max-w-[1400px] scroll-mt-20 px-3 pt-14">
          <div className="flex items-end justify-between gap-4 px-1">
            <h2 className="text-h1">One face, through time</h2>
            <p className="hidden text-sm text-muted sm:block">The same sample person in eight moments</p>
          </div>
          <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {STRIP.map((s) => (
              <li key={s.f}>
                <Shot f={s.f} alt={`The sample person as a ${s.name.toLowerCase()}, ${s.year}`} />
                <p className="mt-2 font-mono text-[12px] text-muted">{s.year}</p>
                <p className="text-sm font-semibold leading-tight">{s.name}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="how" className="mx-auto max-w-[1200px] scroll-mt-20 px-4 pt-24 sm:px-6">
          <h2 className="text-center text-hero-title sm:text-display">How it works</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="rounded-xl bg-panel p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[image:var(--gradient-cta)] text-lg font-bold text-accent-ink">{s.n}</span>
                <h3 className="mt-4 text-h1">{s.title}</h3>
                <p className="mt-2 text-muted">{s.say}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* the past as it was */}
        <section id="past" className="mx-auto max-w-[1200px] scroll-mt-20 px-4 pt-24 sm:px-6">
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <h2 className="text-hero-title sm:text-display">Your photo in the past, as it really was</h2>
              <p className="mt-4 text-lg text-muted">
                Ninety moments of real picture-making, each with its own medium: ochre on rock, fresco, oil on oak, a silver plate, a tintype,
                a peel-apart instant, a camera phone. The context of each time, how pictures were made and what people wore, sits beside it.
              </p>
              <a href={`${APP}${T}`} className="btn-light mt-6">
                Start in the past
              </a>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Shot f="rock-shelter" alt="A cave painting of the sample person" />
              <Shot f="round-snapshot" alt="An 1890s round snapshot of the sample person" />
              <Shot f="pocket-grain" alt="A 1970s pocket camera print of the sample person" />
            </div>
          </div>
        </section>

        {/* the futures and fiction */}
        <section id="imagined" className="mx-auto max-w-[1200px] scroll-mt-20 px-4 pt-24 sm:px-6">
          <h2 className="text-center text-hero-title sm:text-display">Futures, fiction and the past as films imagine it</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-muted">
            Below the timeline hang the worlds that films, books, games and anime imagined: tomorrows that came true, futures that never
            came, and the past the way the screen remembers it. Each one only by its look, never by its name.
          </p>
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {IMAGINED.map((s) => (
              <li key={s.f}>
                <Shot f={s.f} alt={`The sample person in ${s.name.toLowerCase()}`} />
                <p className="mt-2 text-[12px] font-semibold uppercase tracking-wide text-muted">{s.kind}</p>
                <p className="text-sm font-semibold leading-tight">{s.name}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* the age */}
        <section id="age" className="mx-auto max-w-[1200px] scroll-mt-20 px-4 pt-24 sm:px-6">
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div className="grid grid-cols-3 gap-3 md:order-2">
              <Shot f="film-sim-man-round-12" alt="Leo, one of our sample people, at about 45" />
              <Shot f="dutch-portrait-woman-round-12" alt="Mira, one of our sample people, at about 70" />
              <Shot f="platinum-print-man-round-12" alt="Leo at about 80" />
            </div>
            <div>
              <h2 className="text-hero-title sm:text-display">Older or younger, in any time</h2>
              <p className="mt-4 text-lg text-muted">
                Two dials beside your photo: how old you are in it, and the age you want to see. We guess the first for you. Move the
                second anywhere from 5 to 95 and develop yourself at 70 in a Dutch portrait, or at 45 on a street-cafe film roll.
              </p>
            </div>
          </div>
        </section>

        {/* the stop pages, from the home page (SEO audit 30.11.2026, finding 1: no page links to them) */}
        <section id="stories" aria-labelledby="stories-h" className="mx-auto max-w-[1200px] scroll-mt-20 px-4 pt-24 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <h2 id="stories-h" className="text-hero-title sm:text-display">Stories from the timeline</h2>
            <Link href="/blog" className="shrink-0 text-sm font-semibold text-ink underline underline-offset-4 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center">
              All stories
            </Link>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {STOP_POSTS.slice(0, 4).map((p) => (
              <li key={p.slug}>
                <Link href={`/through-time/${p.slug}`} className="group block h-full overflow-hidden rounded-lg bg-panel transition hover:bg-raised">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.img} alt={p.alt} width={600} height={800} loading="lazy" className="aspect-[4/3] w-full object-cover object-[50%_22%]" />
                  <span className="block p-3">
                    <span className="block font-mono text-[11px] uppercase tracking-wide text-muted">{p.tag}</span>
                    <span className="mt-1 block text-sm font-semibold leading-snug">{p.title}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="pricing" className="mx-auto max-w-[800px] scroll-mt-20 px-4 pt-24 sm:px-6">
          <div className="rounded-xl bg-panel p-8 text-center sm:p-12">
            <h2 className="text-hero-title sm:text-display">Free to start</h2>
            <p className="mx-auto mt-3 max-w-md text-lg text-muted">
              Every day one picture is on us: you get free Moments enough to develop it. After that a picture costs about {pricing.items.edit} Moments, and you always see the price before you develop.
            </p>
            <ul className="mx-auto mt-8 grid max-w-lg gap-3 sm:grid-cols-3">
              {pricing.packs.slice(0, 3).map((p) => (
                <li key={p.id} className="currency rounded-lg px-4 py-4">
                  <span className="block text-2xl font-bold">${p.usd}</span>
                  <span className="mt-1 block text-sm text-muted">{p.credits} Moments</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 pt-24">
          <h2 className="text-center text-hero-title sm:text-display">Questions</h2>
          <div className="mt-8 space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-lg bg-panel p-5">
                <summary className="cursor-pointer list-none text-lg font-medium">
                  {f.q}
                  <span className="float-right text-muted transition-transform duration-150 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto flex max-w-[1200px] flex-col items-center px-4 pb-8 pt-24 text-center sm:px-6">
          <h2 className="text-hero-title">Where would you like to go?</h2>
          <a href={`${APP}${T}`} className="btn-primary btn-lg mt-6 min-w-60">
            Open the timeline
          </a>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
