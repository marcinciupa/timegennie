import type { Metadata } from "next";
import { pageCard } from "@/seo";
import Link from "next/link";
import { APP, SiteFooter, SiteHeader } from "@/components/Chrome";
import { Crumbs } from "@/components/Crumbs";
import { COMPANY } from "@/legal/company";

// About (#T1490, the footer's Company column): what TimeGennie is, what it runs on, who runs it and how to reach us.
// Only facts the legal pages already state; prices come from the app like everywhere on the site.

const CARD = pageCard("about", "About TimeGennie, the photo time machine");

export const metadata: Metadata = {
  title: "About TimeGennie: the AI Time Machine for Your Photo",
  description: "TimeGennie is an AI time machine for your photo: your own face as a picture of any time, from a cave wall to the far future. Run by CoinAxe Ltd in Malta, built on deAPI.",
  alternates: { canonical: "/about" },
  openGraph: { title: "About TimeGennie", url: "/about", images: [CARD] },
  twitter: { card: "summary_large_image", images: [CARD.url] },
};

const MODELS: [string, string][] = [
  ["Nano Banana 2.1", "Develops your photo into a picture of the time you picked"],
  ["FLUX.2 Klein", "Our invented sample people"],
];

export default async function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[760px] px-4 pt-6 sm:px-6">
        <Crumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />
        <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">About TimeGennie</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          TimeGennie is a time machine for your photo. Drag a timeline from the first cave paintings to past the last star,
          and see your own face as a picture of that time, made the way that time made pictures. It is for anyone curious
          how they would have looked in a fresco, a daguerreotype, a 1990s disposable or a future from a film.
        </p>

        <section aria-labelledby="about-make" className="mt-12">
          <h2 id="about-make" className="text-xl font-semibold">
            What you can make
          </h2>
          <p className="mt-3 leading-relaxed text-muted">
            Your photo through about two hundred and fifty moments: the real past, each with its own medium; the futures
            that films, books and games imagined; the past as the screen remembers it; and the deep future, out to the end of
            the universe. Two dials make you older or younger in any of them. Every account gets free Moments every day, and
            every picture shows its price in Moments before you develop it.
          </p>
        </section>

        <section aria-labelledby="about-models" className="mt-12">
          <h2 id="about-models" className="text-xl font-semibold">
            What runs it
          </h2>
          <dl className="mt-4 divide-y divide-line rounded-2xl border border-line bg-panel/60">
            {MODELS.map(([name, use]) => (
              <div key={name} className="grid gap-1 px-5 py-4 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-4">
                <dt className="font-medium">{name}</dt>
                <dd className="text-muted">{use}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Every job goes through{" "}
            <a href="https://deapi.ai" className="text-ink underline decoration-white/30 underline-offset-4 hover:decoration-accent">
              deAPI
            </a>
            , our own AI service.
          </p>
        </section>

        <section aria-labelledby="about-who" className="mt-12">
          <h2 id="about-who" className="text-xl font-semibold">
            Who runs it
          </h2>
          <p className="mt-3 leading-relaxed text-muted">
            {COMPANY.name}, a company in Malta, runs TimeGennie and also runs deAPI. Company no. {COMPANY.registration}, VAT {COMPANY.vat}. Full details are on the{" "}
            <Link href="/legal" className="text-ink underline decoration-white/30 underline-offset-4 hover:decoration-accent">
              company details
            </Link>{" "}
            page. How we treat your data is in the{" "}
            <Link href="/privacy" className="text-ink underline decoration-white/30 underline-offset-4 hover:decoration-accent">
              Privacy Policy
            </Link>
            .
          </p>
        </section>

        <section aria-labelledby="about-contact" className="mt-12">
          <h2 id="about-contact" className="text-xl font-semibold">
            Contact
          </h2>
          <p className="mt-3 leading-relaxed text-muted">
            Questions, ideas or trouble with an order:{" "}
            <a href="mailto:hello@timegennie.app" className="text-ink underline decoration-white/30 underline-offset-4 hover:decoration-accent">
              hello@timegennie.app
            </a>
            . Your data:{" "}
            <a href={`mailto:${COMPANY.privacyEmail}`} className="text-ink underline decoration-white/30 underline-offset-4 hover:decoration-accent">
              {COMPANY.privacyEmail}
            </a>
            .
          </p>
          <a href={`${APP}/`} className="btn-light mt-8 inline-flex px-5 py-2.5 text-[15px]">
            Try it free
          </a>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
