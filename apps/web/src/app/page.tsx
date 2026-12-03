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
import { HeroTimeline } from "@/components/HeroTimeline";
import { ClockCounterClockwise, ImageSquare, MagicWand } from "@phosphor-icons/react/dist/ssr";

// the home page's own canonical (the layout has none, SEO audit 30.11.2026)
export const metadata: Metadata = { alternates: { canonical: "/" } };

// TimeGennie's landing (Marcin, 30.11.2026: "create the rest of the pages"). The skeleton's starter rewritten around the
// product: the headline carries the search phrase (applamp rule), one person seen across the timeline, then the three
// ways in (the past as it was, the futures and fiction, the age), the price from publicPricing() only, and questions.
// The pictures are real example renders on our invented sample people (public/examples/landing, copies of the app's
// curated examples). No mascot: the dot speaks (components/TimeDot.tsx).

const T = "/timeline";
const ex = (f: string) => `/examples/landing/${f}.webp`; // WebP (picture review, 30.11.2026)

/** Ivy across the timeline, from the cave wall to the far future */
const STRIP = [
  // Ivy can be told at a glance in every one (Marcin, 03.12.2026): her face toward us, her red hair and freckles kept
  { f: "rock-shelter", y: -6000, year: "6000 BCE", name: "Rock shelter painting" },
  { f: "neoclassical-oil", y: 1800, year: "1800", name: "Neoclassical oil" },
  { f: "color-dots-woman2-round-24", y: 1912, year: "1912", name: "First color plate" },
  { f: "pocket-grain", y: 1975, year: "1975", name: "Pocket camera" },
  { f: "flash-date-woman2-round-22-clean", y: 1989, year: "1989", name: "Flash and date stamp" },
  { f: "megapixel-digicam", y: 2000, year: "2000", name: "Millennium digicam" },
  { f: "neon-grid-woman2-round-22-sea", y: 2040, year: "2040", name: "Inside the glowing grid", fiction: "#C9A86A" }, // a film: films hang gold
  { f: "star-officer-woman2-round-23-promenade", y: 2183, year: "2183", name: "Galactic officer", fiction: "#86A9CC" }, // a game: steel blue
]

// Every section shows other people (Marcin, 03.12.2026: "all the examples look the same"): the hero follows Ivy, the
// past Leo, the imagined worlds all four, the age Mira. Each picture is a curated panel example (apps/app examples/eras).
const IMAGINED = [
  { f: "maiden-voyage-man2-round-21", kind: "Film", name: "A maiden voyage, 1912", who: "Samuel" },
  { f: "candy-regency-woman2-round-21", kind: "TV series", name: "A candy-colored Regency", who: "Ivy" },
  { f: "telescreen-1984-woman-round-3", kind: "Book", name: "A wall-screen ministry, 1984", who: "Mira" },
  { f: "bay-mech-1999-woman-round-23-alley", kind: "Anime", name: "Bay-reclamation Tokyo, 1999", who: "Mira" },
  { f: "acid-rain-2019-man-round-2", kind: "Film", name: "An acid-rain megacity, 2019", who: "Leo" },
];

/** the past: Leo's own photo, then two times that made pictures their own way */
const PAST = [
  { f: "mirror-plate-man-round-2", year: "1845", name: "Mirror plate" },
  { f: "baroque-oil-man-round-2", year: "1620", name: "Chiaroscuro oil" },
];

/** the age: Mira, one face at three ages */
const AGES = [
  { f: "roman-fresco-woman-round-4", age: 30, where: "a Roman fresco" },
  { f: "cabinet-card-woman-round-12", age: 50, where: "an 1890 cabinet card" },
  { f: "dutch-portrait-woman-round-12", age: 70, where: "a Dutch portrait" },
];

// each step wears the glyph the panel shows for it (Phosphor Light): the Gallery button, the timeline's tab, Develop
const STEPS = [
  { n: 1, Icon: ImageSquare, title: "Add a photo of your face", say: "From your gallery, your camera, or try one of our sample people first." },
  { n: 2, Icon: ClockCounterClockwise, title: "Drag the timeline", say: "From the first cave paintings through every camera to futures past the last star." },
  { n: 3, Icon: MagicWand, title: "Develop", say: "Your face, kept as yours, made the way that time made pictures. You see the price first." },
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

/** the campaign's featured years (one per sample person: two faces taking turns looked odd, Marcin 03.12.2026), else
 * five of its years spread evenly (eight were too many) */
function pickPrints<T extends { year: string }>(all: T[], featured?: string[]): T[] {
  const chosen = featured ? all.filter((m) => featured.includes(m.year)) : [];
  if (chosen.length) return chosen;
  if (all.length <= 5) return all;
  return [0, 1, 2, 3, 4].map((i) => all[Math.round((i * (all.length - 1)) / 4)]);
}

/** a print with its year and medium on it; `big` fills its column */
function Print({ m, alt, big = false }: { m: { f: string; year: string; name: string }; alt: string; big?: boolean }) {
  return (
    <figure className={`relative overflow-hidden rounded-lg ${big ? "h-full" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ex(m.f)} alt={alt} loading="lazy" className={`w-full object-cover ${big ? "h-full min-h-full" : "aspect-[3/4]"}`} />
      <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2.5 pt-8 text-white">
        <span className="block font-mono text-[11px] text-white/75">{m.year}</span>
        <span className={`block font-semibold leading-tight ${big ? "text-base" : "text-[13px]"}`}>{m.name}</span>
      </figcaption>
    </figure>
  );
}


/** the picture over each step of How it works (decorative: the step's words say it) */
function StepArt({ n }: { n: number }) {
  const img = (f: string, cls: string) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={ex(f)} alt="" loading="lazy" className={`object-cover shadow-[0_12px_28px_-10px_rgba(0,0,0,.8)] ${cls}`} />
  );
  if (n === 1)
    // Mira's photo dropped into the slot: the slot's corner marks around it
    return (
      <div className="relative p-3">
        {["left-0 top-0 border-l border-t", "right-0 top-0 border-r border-t", "bottom-0 left-0 border-b border-l", "bottom-0 right-0 border-b border-r"].map((c) => (
          <span key={c} className={`absolute h-5 w-5 border-[#FF5F45]/70 ${c}`} />
        ))}
        {img("subject-woman", "h-40 w-[120px] rounded-md")}
      </div>
    );
  if (n === 2)
    // three of Samuel's times fanned over a stretch of the axis, the marker under the one shown
    return (
      <div className="flex flex-col items-center">
        <div className="flex items-end">
          {img("stained-glass-man2-round-18", "relative z-0 h-28 w-[84px] -rotate-6 rounded-md opacity-80")}
          {img("photo-postcard-man2-round-24", "relative z-10 -mx-3 h-32 w-24 rounded-md")}
          {img("mars-drifter-man2-round-18", "relative z-0 h-28 w-[84px] rotate-6 rounded-md opacity-80")}
        </div>
        <div className="relative mt-5 h-3 w-56">
          <span className="absolute inset-x-0 top-1/2 h-px bg-line-strong" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <span key={i} className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-ink/40" style={{ left: `${(i / 6) * 100}%` }} />
          ))}
          <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF5F45] shadow-[0_0_0_4px_rgba(255,95,69,.18)]" />
        </div>
        <div className="mt-2 flex w-56 justify-between font-mono text-[11px] text-muted">
          <span>1250</span>
          <span className="text-[#FF5F45]">1912</span>
          <span>2071</span>
        </div>
      </div>
    );
  // the photo Leo gave, and the print it developed into
  return (
    <div className="flex items-center gap-3">
      {img("subject-man", "h-24 w-[72px] rounded-md opacity-70 grayscale-[.3]")}
      <span className="font-mono text-lg text-[#FF5F45]">&rarr;</span>
      {img("seventies-print-man-round-4", "h-40 w-[120px] rotate-3 rounded-sm border-[6px] border-b-[18px] border-[#F7F2E8]")}
    </div>
  );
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
        {/* the promise beside one face moving through time (the old eight-tile strip, Marcin 03.12.2026: too many) */}
        <section id="through-time" className="mx-auto grid max-w-[1200px] scroll-mt-20 items-center gap-8 px-4 pt-6 sm:px-6 md:grid-cols-[1fr_minmax(0,340px)] md:gap-16 md:pt-16">
          <div className="text-center md:text-left">
            <p className="font-mono text-sm tracking-wide text-muted">36,000 BCE to the end of time</p>
            <h1 className="mt-3 text-display text-balance sm:text-display-lg">An AI time machine for your photo</h1>
            <p className="mx-auto mt-5 max-w-lg text-lg text-muted md:mx-0">
              Drag a timeline and see your own face as a cave painting, a daguerreotype, a 1990s snapshot or a picture from a future that never came.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 md:items-start">
              <a href={`${APP}${T}`} className="btn-primary btn-lg min-w-60">
                Open the timeline
              </a>
              {/* the dot leaves the logo to say the offer (Marcin, 03.12.2026: the dot where it fits) */}
              <DotSays className="w-fit max-w-[22rem] text-left">Free Moments every day. Try it on our sample people first.</DotSays>
            </div>
          </div>
          {/* on a phone the picture comes first, over the title (Marcin, 03.12.2026) */}
          <div className="order-first md:order-none">
            <HeroTimeline moments={STRIP.map((m) => ({ src: ex(m.f), alt: `Ivy, one of our sample people, as a ${m.name.toLowerCase()}, ${m.year}`, year: m.y, label: m.year, name: m.name, fiction: "fiction" in m ? m.fiction : undefined }))} />
          </div>
        </section>

        {/* the campaign's spotlight, only while it holds the stage (applamp CLAUDE.md "A season is promoted") */}
        {spot && (
          <section id={stage ?? undefined} className="relative mt-6 scroll-mt-20 overflow-hidden pb-12 pt-8 sm:mt-8 sm:pb-16 sm:pt-12">
            {/* no box (Marcin, 03.12.2026: the heavy block, the empty middle; "make it fun, instant prints at an angle"): the
                campaign's color as a soft glow behind, the words in the middle, and three of its years scattered across the
                width as prints, one per sample person (Marcin: eight were too many, two faces taking turns looked odd), each a way into that Christmas on the timeline. Generic frames only: a white mount,
                deeper at the foot, never an instant brand's proportions or stripe (TimeGennie CLAUDE.md). */}
            {/* the glow fades out inside the section, never cut off by its edges (Marcin, 03.12.2026) */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(transparent,#000_18%,#000_72%,transparent)]" style={{ background: `radial-gradient(60% 70% at 50% 55%, ${spot.dark2}cc, ${spot.dark}66 55%, transparent 80%)` }} />
            <div className="relative mx-auto max-w-[1200px] px-4 text-center sm:px-6">
              <p className="text-[12px] font-bold uppercase tracking-[.12em]" style={{ color: spot.light }}>{spot.tag}</p>
              <h2 className="mt-1 text-hero-title sm:text-display" style={{ color: spot.ink }}>{spot.name}</h2>
              <p className="mx-auto mt-2 max-w-xl" style={{ color: spot.soft }}>{spot.line} Free Moments every day.</p>
            </div>
            <ol className="relative mx-auto mt-10 flex max-w-[1240px] snap-x snap-mandatory justify-center gap-0 overflow-x-auto px-4 pb-8 pt-4 [scrollbar-width:none] md:justify-center md:overflow-visible md:px-4">
              {pickPrints(spot.spotlight, spot.featured).map((m, i) => (
                <li key={m.f} className="-ml-3 shrink-0 snap-center first:ml-0 hover:!z-20 focus-within:!z-20 md:-ml-4" style={{ zIndex: i % 2 ? 2 : 1 }}>
                  <a
                    href={`${APP}/timeline?stop=${m.f.replace(/^[a-z]+-/, "")}&fx=${stage}`}
                    aria-label={`Open ${spot.word} ${m.year} on the timeline`}
                    className="group/print relative block w-[124px] rounded-[3px] bg-[#F7F2E8] p-2 pb-9 shadow-[0_14px_30px_-12px_rgba(0,0,0,.75)] [transform:rotate(var(--r))_translateY(var(--y))] transition-[transform,scale] duration-300 ease-out hover:z-10 hover:scale-110 hover:[--r:0deg] hover:[--y:-10px] focus-visible:z-10 focus-visible:scale-110 focus-visible:[--r:0deg] focus-visible:[--y:-10px] sm:w-[200px] lg:w-[232px]"
                    style={{ ["--r" as string]: `${[-7, 4, -3, 6, -5, 3, -6, 5][i % 8]}deg`, ["--y" as string]: `${[10, -8, 14, -4, 8, -10, 6, -6][i % 8]}px` }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ex(m.f)} alt={`A sample person, ${spot.word} ${m.year}`} loading="lazy" className="aspect-[3/4] w-full object-cover" />
                    <span className="absolute inset-x-0 bottom-1.5 text-center text-[19px] leading-none text-[#2A2622]" style={{ fontFamily: "var(--font-title-past), ui-serif, Georgia, serif", fontStyle: "italic" }}>
                      {m.year}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
            <div className="relative mt-4 flex justify-center px-4">
              <a href={`${APP}${spot.href}`} className="inline-flex h-12 items-center rounded-full px-6 font-semibold" style={{ background: spot.light, color: spot.dark }}>
                {spot.cta}
              </a>
            </div>
          </section>
        )}

        {/* how it works, shown as well as said (Marcin, 03.12.2026: "could look more attractive"): each step over a
            picture of it, each with another of our people (Marcin, 03.12.2026: not Ivy over and over, she is the hero): Mira's own
            photo in the slot, Samuel on a stretch of the axis in three times, then Leo's print beside the photo it came from */}
        <section id="how" className="mx-auto max-w-[1200px] scroll-mt-20 px-4 pt-24 sm:px-6">
          <h2 className="text-center text-hero-title sm:text-display">How it works</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="overflow-hidden rounded-xl bg-panel">
                <div aria-hidden="true" className="relative flex h-56 items-center justify-center overflow-hidden bg-[radial-gradient(70%_80%_at_50%_45%,rgba(255,95,69,.14),transparent_70%)]">
                  <StepArt n={s.n} />
                </div>
                <div className="relative px-6 pb-6">
                  <div className="-mt-6 flex items-end justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[image:var(--gradient-cta)] text-accent-ink shadow-[0_0_0_6px_var(--color-panel)]">
                      <s.Icon size={26} weight="light" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-sm text-muted">Step {s.n}</span>
                  </div>
                  <h3 className="mt-4 text-h1">{s.title}</h3>
                  <p className="mt-2 text-muted">{s.say}</p>
                </div>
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
            {/* Leo's own photo, small, and the same face made two ways: one large print, one under his photo */}
            <div className="grid grid-cols-[1fr_1.5fr] gap-3">
              <div className="flex flex-col gap-3">
                <figure className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ex("subject-man")} alt="Leo, one of our sample people, in his own photo" loading="lazy" className="aspect-[3/4] w-full rounded-lg object-cover" />
                  <figcaption className="absolute left-2 top-2 rounded-md bg-black/65 px-2 py-0.5 text-[11px] font-semibold text-white">His photo</figcaption>
                </figure>
                {PAST.slice(1).map((m) => (
                  <Print key={m.f} m={m} alt={`Leo as a ${m.name.toLowerCase()}, ${m.year}`} />
                ))}
              </div>
              <Print m={PAST[0]} big alt={`Leo as a ${PAST[0].name.toLowerCase()}, ${PAST[0].year}`} />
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
          {/* one large world and four smaller ones, each with another of our people, the caption on the picture */}
          <ul className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {IMAGINED.map((m, i) => (
              <li key={m.f} className={`relative overflow-hidden rounded-lg ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ex(m.f)} alt={`${m.who}, one of our sample people, in ${m.name.toLowerCase()}`} loading="lazy" className="aspect-[3/4] h-full w-full object-cover" />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10">
                  <span className="block text-[11px] font-semibold uppercase tracking-wide text-white/75">{m.kind}</span>
                  <span className={`block font-semibold leading-tight text-white ${i === 0 ? "text-lg" : "text-sm"}`}>{m.name}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* the age */}
        <section id="age" className="mx-auto max-w-[1200px] scroll-mt-20 px-4 pt-24 sm:px-6">
          <div className="grid items-center gap-8 md:grid-cols-2">
            {/* one face at three ages, the age large on each, the prints growing a little with the years */}
            <ol className="grid grid-cols-3 items-end gap-3 md:order-2">
              {AGES.map((m, i) => (
                <li key={m.f} style={{ paddingTop: `${(2 - i) * 24}px` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ex(m.f)} alt={`Mira, one of our sample people, at about ${m.age} in ${m.where}`} loading="lazy" className="aspect-[3/4] w-full rounded-lg object-cover" />
                  <p className="mt-2 font-mono text-2xl leading-none">{m.age}</p>
                  <p className="mt-1 text-[12px] text-muted">{m.where}</p>
                </li>
              ))}
            </ol>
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
