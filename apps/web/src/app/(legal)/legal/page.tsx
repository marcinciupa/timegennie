import type { Metadata } from "next";
import { pageCard } from "@/seo";

const CARD = pageCard("legal", "Legal information, TimeGennie");
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/Chrome";
import { Crumbs } from "@/components/Crumbs";
import { COMPANY, LEGAL_DOCS } from "@/legal/company";

const title = "Legal Information and Company Details | TimeGennie";
const description =
  "TimeGennie is operated by CoinAxe Ltd, Malta. Company details, contacts and links to the Terms of Service, Privacy Policy, Cookie Policy and Content Policy.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/legal" },
  openGraph: { title, description, url: "/legal", images: [CARD] },
  twitter: { card: "summary_large_image", images: [CARD.url] },
};

const ABOUT: Record<string, string> = {
  terms: "Accounts, credits, payments, your creations, public links, refunds and your rights as a consumer.",
  privacy: "What data we collect, why, how long we keep it, who processes it and how to use your rights.",
  cookies: "The cookies that keep you signed in and secure, and analytics only if you accept them. No ads.",
  "content-policy": "What you can't make with TimeGennie, how to report a video and what happens next.",
};

// Imprint (Malta Electronic Commerce Act, Cap. 426, art. 7) + index of the legal documents.
export default function LegalIndex() {
  const rows: [string, React.ReactNode][] = [
    ["Operator", COMPANY.name],
    ["Registered office", COMPANY.address],
    ["Company number", `${COMPANY.registration} (Malta Business Registry)`],
    ["VAT number", COMPANY.vat],
    ["Email", <Mail key="s" to={COMPANY.email} />],
    ["Privacy and data requests", <Mail key="p" to={COMPANY.privacyEmail} />],
    ["Point of contact (EU Digital Services Act)", <span key="d">{COMPANY.email}, in English</span>],
  ];
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pt-6">
        <Crumbs items={[{ label: "Home", href: "/" }, { label: "Legal" }]} />
        <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">Legal information</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          TimeGennie is an AI time machine for your photo, run by {COMPANY.name}, a company registered in Malta. The same company runs deAPI, the AI
          platform TimeGennie is built on.
        </p>

        <div className="mt-12 grid gap-3 sm:grid-cols-2">
          {LEGAL_DOCS.map((d) => (
            <Link key={d.slug} href={`/${d.slug}`} className="group rounded-xl border border-line bg-panel p-4 transition-colors hover:border-line-strong">
              <p className="text-lg font-semibold text-ink group-hover:text-accent">{d.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{ABOUT[d.slug]}</p>
            </Link>
          ))}
        </div>

        <section className="mt-12 max-w-3xl">
          <h2 className="text-2xl font-semibold tracking-tight">Company details</h2>
          <dl className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line bg-panel text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="grid gap-1 px-4 py-3 sm:grid-cols-[14rem_1fr]">
                <dt className="text-muted">{k}</dt>
                <dd className="text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Data protection authority: the Information and Data Protection Commissioner, Malta (
            <a href="https://idpc.org.mt" rel="noopener noreferrer" className="text-ink underline decoration-accent underline-offset-4">
              idpc.org.mt
            </a>
            ). Consumer disputes: Office for Consumer Affairs at the Malta Competition and Consumer Affairs Authority (
            <a href="https://mccaa.org.mt" rel="noopener noreferrer" className="text-ink underline decoration-accent underline-offset-4">
              mccaa.org.mt
            </a>
            ).
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function Mail({ to }: { to: string }) {
  return (
    <a href={`mailto:${to}`} className="underline decoration-line-strong underline-offset-4 hover:text-accent">
      {to}
    </a>
  );
}
