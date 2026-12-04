import Link from "next/link";
import type { AdminState } from "@/lib/admin";
import { countryName, flagOf } from "@/lib/countries";
import { GoogleConfirm } from "./GoogleConfirm";

// Building blocks of the admin panel. Quiet, dense, numbers right-aligned.
// The brand gradient is kept for two things only: where you are (nav) and money.

export const usd = (n: number) => `${n < 0 ? "−" : ""}$${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export { usdCost } from "@/lib/money";
export const num = (n: number) => n.toLocaleString("en-US");
export const when = (d: Date) => d.toISOString().slice(0, 16).replace("T", " ");

export function ago(d: Date) {
  const s = Math.round((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86_400) return `${Math.round(s / 3600)} h ago`;
  if (s < 30 * 86_400) return `${Math.round(s / 86_400)} d ago`;
  return d.toISOString().slice(0, 10);
}

export function PageHeader({ title, description, actions, back }: { title: string; description?: React.ReactNode; actions?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="mb-6">
      {back && (
        <Link href={back.href} className="mb-3 inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-h1 tracking-tight">{title}</h1>
          {description && <p className="mt-1 max-w-[70ch] text-sm text-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}

/** A section of a page. Big radius outside, content decides its own inner layout. */
export function Panel({ title, action, children, className = "", flush = false }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string; flush?: boolean }) {
  return (
    <section className={`rounded-xl border border-line/80 bg-panel ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 px-4 pb-1 pt-4">
          {title && <h2 className="text-h2">{title}</h2>}
          {action}
        </div>
      )}
      <div className={flush ? "" : "px-4 pb-4 pt-3"}>{children}</div>
    </section>
  );
}

type Tone = "plain" | "good" | "bad" | "warn";
const toneText: Record<Tone, string> = { plain: "text-ink", good: "text-cyan", bad: "text-danger", warn: "text-gold" };

/** One strip of figures with dividers, instead of a wall of identical cards. */
export function Figures({ items }: { items: { label: string; value: string; hint?: string; tone?: Tone }[] }) {
  return (
    <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-line/80 bg-panel sm:grid-cols-4 [&>*]:border-line/70 max-sm:[&>*:nth-child(odd)]:border-r sm:[&>*:not(:last-child)]:border-r max-sm:[&>*:nth-child(n+3)]:border-t">
      {items.map((i) => (
        // A value never breaks across lines (a lone "−" read as an empty tile). In a narrow tile the type gets smaller instead,
        // down to 16px; the full size is the design system's h1.
        <div key={i.label} className="@container px-4 py-4">
          <p className="text-[13px] text-muted">{i.label}</p>
          <p className={`mt-1 whitespace-nowrap text-h1 text-[length:clamp(16px,20cqi,var(--text-h1))] tabular-nums tracking-tight ${toneText[i.tone ?? "plain"]}`}>{i.value}</p>
          {i.hint && <p className="mt-2 text-xs text-faint">{i.hint}</p>}
        </div>
      ))}
    </div>
  );
}

type Col = string | { label: string; align?: "right"; className?: string };

export function Table({ head, children, empty }: { head: Col[]; children: React.ReactNode; empty?: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-0 text-left text-sm">
        <thead>
          <tr>
            {head.map((h, i) => {
              const c = typeof h === "string" ? { label: h } : h;
              return (
                <th
                  key={i}
                  scope="col"
                  className={`sticky top-0 whitespace-nowrap border-b border-line bg-panel px-3 py-2 text-xs font-medium text-faint first:pl-4 last:pr-4 ${c.align === "right" ? "text-right" : ""} ${c.className ?? ""}`}
                >
                  {c.label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="[&_td]:border-b [&_td]:border-line/50 [&_td]:px-3 [&_td]:py-2 [&_td:first-child]:pl-4 [&_td:last-child]:pr-4 [&_tr:last-child_td]:border-b-0 [&_tr]:transition-colors hover:[&_tr]:bg-raised/40">
          {children}
        </tbody>
      </table>
      {empty && <div className="px-4 py-12 text-center text-sm text-muted">{empty}</div>}
    </div>
  );
}

const dot: Record<Tone, string> = { plain: "bg-faint", good: "bg-cyan", bad: "bg-danger", warn: "bg-gold" };

export function Status({ children, tone = "plain", pulse = false }: { children: React.ReactNode; tone?: Tone; pulse?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap text-[13px] ${tone === "plain" ? "text-muted" : toneText[tone]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot[tone]} ${pulse ? "animate-pulse" : ""}`} aria-hidden="true" />
      {children}
    </span>
  );
}

export const jobTone = (s: string): Tone => (s === "DONE" ? "good" : s === "FAILED" ? "bad" : "warn");

/** After an action: what happened (msg) or why nothing happened (err), in one line. */
export function Flash({ msg, err }: { msg?: string; err?: string }) {
  if (!msg && !err) return null;
  return (
    <p
      role={err ? "alert" : "status"}
      className={`mb-6 flex items-center gap-2 rounded-xl border px-4 py-2 text-sm ${err ? "border-danger/40 bg-danger/[0.08]" : "border-accent/30 bg-accent/[0.08]"}`}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={`shrink-0 ${err ? "text-danger" : "text-accent"}`}>
        {err ? (
          <path d="M8 4.5v4.5M8 11.5v.01" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        ) : (
          <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
      {err ?? msg}
    </p>
  );
}

/** A thin proportional bar for "how much of the whole". */
export function Bar({ value, max, className = "" }: { value: number; max: number; className?: string }) {
  const w = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return (
    <span className={`block h-1.5 overflow-hidden rounded-full bg-white/[0.06] ${className}`} aria-hidden="true">
      <span className="block h-full rounded-full bg-[image:var(--gradient)]" style={{ width: `${w}%` }} />
    </span>
  );
}

export function Avatar({ email }: { email: string | null }) {
  const ch = (email ?? "?").trim()[0]?.toUpperCase() ?? "?";
  const hue = [...(email ?? "")].reduce((a, c) => (a + c.charCodeAt(0)) % 360, 200);
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white/90"
      style={{ background: `linear-gradient(135deg, hsl(${hue} 55% 42%), hsl(${(hue + 40) % 360} 60% 32%))` }}
    >
      {ch}
    </span>
  );
}

export const input =
  "rounded-md border border-line-strong bg-bg px-3 py-2 text-sm text-ink placeholder:text-faint focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

/** For a sensitive form: the code from the app, or a fresh Google sign-in, when the admin has a second factor and has not just used it. */
export function CodeField({ admin, hint = "Code from your app", googleHint }: { admin: Pick<AdminState, "ask" | "email">; hint?: string; googleHint?: string }) {
  if (admin.ask === "google") return <GoogleConfirm email={admin.email}>{googleHint}</GoogleConfirm>;
  if (admin.ask !== "code") return null;
  return (
    <label className="text-[13px] text-muted">
      {hint}
      <input name="code" inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" placeholder="123456" className={`${input} mt-2 block w-32`} />
    </label>
  );
}

// The small button metrics (globals.css): 32 px, 14 px text, 14 px sides.
export const dangerButton = "inline-flex min-h-8 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-danger/10 px-4 text-sm font-semibold text-danger transition hover:bg-danger/20";

export function UserLink({ id, email }: { id: string; email: string | null }) {
  return (
    <Link href={`/admin/users/${id}`} className="inline-flex max-w-full items-center gap-2 hover:text-accent">
      <Avatar email={email} />
      <span className="truncate">{email ?? id}</span>
    </Link>
  );
}

/** 🇵🇱 Poland, from a two-letter code. The flag is decoration; the name is what a screen reader reads. `short` keeps the flag only. */
export function Country({ code, short = false, className = "" }: { code?: string | null; short?: boolean; className?: string }) {
  if (!code) return null;
  const name = countryName(code);
  return (
    <span className={`whitespace-nowrap ${className}`} title={name}>
      <span aria-hidden="true">{flagOf(code)}</span>
      {short ? <span className="sr-only">{name}</span> : ` ${name}`}
    </span>
  );
}

/** DB-IP's licence (CC BY 4.0): a link back on every page that shows a country it gave (lib/geo.ts). */
export function GeoCredit({ className = "" }: { className?: string }) {
  return (
    <p className={`text-xs text-faint ${className}`}>
      Countries of IP addresses:{" "}
      <a href="https://db-ip.com" className="!text-faint underline-offset-2 hover:underline">
        IP Geolocation by DB-IP
      </a>
    </p>
  );
}

/** A thumbnail of a generation (poster, or the image itself). */
export function Thumb({ src, className = "h-12 w-9" }: { src: string | null; className?: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" loading="lazy" className={`${className} rounded-md bg-raised object-cover`} />
  ) : (
    <span className={`${className} block rounded-md bg-raised`} />
  );
}

export const thumbOf = (g: { posterPath: string | null; resultPath: string | null; kind: string }) =>
  g.posterPath ? `/media/${g.posterPath}` : g.kind === "image" && g.resultPath ? `/media/${g.resultPath}` : null;

export function Pager({ page, pages, href }: { page: number; pages: number; href: (n: number) => string }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between border-t border-line/60 px-4 py-3 text-sm text-muted">
      <span className="tabular-nums">
        Page {page} of {pages}
      </span>
      <span className="flex gap-2">
        {page > 1 && (
          <Link className="btn-ghost" href={href(page - 1)}>
            Previous
          </Link>
        )}
        {page < pages && (
          <Link className="btn-ghost" href={href(page + 1)}>
            Next
          </Link>
        )}
      </span>
    </div>
  );
}
