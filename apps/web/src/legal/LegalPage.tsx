import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/Chrome";
import { Crumbs } from "@/components/Crumbs";
import { Markdown, headings } from "./markdown";
import { COMPANY, LEGAL_DOCS, type LegalDoc } from "./company";

function fmt(d: string) {
  return new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

// One layout for every legal document: title, dates, a summary box, a sticky contents list and the text.
export function LegalPage({ doc, source }: { doc: LegalDoc; source: string }) {
  const toc = headings(source);
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pt-6">
        <Crumbs items={[{ label: "Home", href: "/" }, { label: "Legal", href: "/legal" }, { label: doc.title }]} />
        <div className="mt-6 grid gap-12 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <aside className="order-2 min-w-0 lg:order-1">
            <div className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
              <nav aria-label="Legal documents" className="rounded-xl border border-line bg-panel p-2 text-sm">
                {LEGAL_DOCS.map((d) => (
                  <Link
                    key={d.slug}
                    href={`/${d.slug}`}
                    aria-current={d.slug === doc.slug ? "page" : undefined}
                    className={`block rounded-xl px-3 py-2 ${d.slug === doc.slug ? "bg-raised font-medium text-ink" : "text-muted hover:text-ink"}`}
                  >
                    {d.title}
                  </Link>
                ))}
              </nav>
              {toc.length > 2 && (
                <nav aria-label="On this page" className="mt-6 hidden text-sm lg:block">
                  <p className="px-3 text-xs font-medium uppercase tracking-wider text-faint">On this page</p>
                  <ol className="mt-2 space-y-1">
                    {toc.map((h) => (
                      <li key={h.id}>
                        <a href={`#${h.id}`} className="block rounded-md px-3 py-1 text-muted hover:text-ink">
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}
            </div>
          </aside>
          <article className="order-1 min-w-0 max-w-3xl lg:order-2">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{doc.title}</h1>
            <p className="mt-3 text-sm text-muted">
              Last updated {fmt(doc.updated)}. Effective {fmt(doc.effective)}.
            </p>
            {toc.length > 2 && (
              <details className="mt-6 rounded-xl border border-line bg-panel p-4 text-sm lg:hidden">
                <summary className="cursor-pointer font-medium">On this page</summary>
                <ol className="mt-3 space-y-2">
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="text-muted hover:text-ink">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            )}
            <div className="mt-8">
              <Markdown source={source} />
            </div>
            <p className="mt-12 border-t border-line pt-6 text-sm text-muted">
              Questions about this document? Write to{" "}
              <a href={`mailto:${COMPANY.email}`} className="text-ink underline decoration-line-strong underline-offset-4 hover:text-accent">
                {COMPANY.email}
              </a>
              . {COMPANY.name}, {COMPANY.address}.
            </p>
          </article>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
