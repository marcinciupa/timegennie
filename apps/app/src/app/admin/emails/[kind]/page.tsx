import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { EMAILS } from "@/lib/email/kinds";
import { previewHtml, render } from "@/lib/email/render";
import { emailStats, lastSentByKind } from "@/lib/email/stats";
import { EmailFrame } from "../EmailFrame";
import { sendPreview } from "../actions";
import { Flash, PageHeader, Panel, ago, num } from "../../ui";

export const dynamic = "force-dynamic";

const VIEWS = { wide: "Wide", phone: "Phone", dark: "Dark", text: "Plain text" } as const;
type View = keyof typeof VIEWS;

// One email as it arrives, from the same code that sends it, with made-up data (lib/email/kinds.ts).
export default async function EmailPage({ params, searchParams }: { params: Promise<{ kind: string }>; searchParams: Promise<{ v?: string; view?: string; msg?: string; err?: string }> }) {
  const admin = await requireAdmin();
  const { kind } = await params;
  const sp = await searchParams;
  const info = EMAILS.find((e) => e.kind === kind);
  if (!info) notFound();
  const v = Math.min(Math.max(Math.trunc(Number(sp.v)) || 0, 0), info.samples.length - 1);
  const view: View = sp.view && sp.view in VIEWS ? (sp.view as View) : "wide";
  const email = info.samples[v].email();
  const r = render(email);
  const [stats, last] = await Promise.all([emailStats(30), lastSentByKind()]);
  const s = stats.get(kind);
  const at = last.get(kind);
  const href = (o: { v?: number; view?: View }) => {
    const q = new URLSearchParams();
    const nv = o.v ?? v;
    const nview = o.view ?? view;
    if (nv) q.set("v", String(nv));
    if (nview !== "wide") q.set("view", nview);
    const qs = q.toString();
    return `/admin/emails/${kind}${qs ? `?${qs}` : ""}`;
  };
  const tab = (on: boolean) => `rounded-[9px] px-3 py-1.5 ${on ? "bg-raised text-ink" : "text-muted hover:text-ink"}`;
  const details: [string, React.ReactNode][] = [
    ["Goes to", info.to],
    ["From", process.env.EMAIL_FROM || "TimeGennie <hello@timegennie.app>"],
    ["Replies go to", process.env.MODERATION_REPLY_TO || "hello@timegennie.app"],
    ["Subject", r.subject],
    ["Inbox preview", email.preheader],
    ["Sent, 30 days", s ? `${num(s.sent)}${s.failed ? `, ${num(s.failed)} failed` : ""}` : "0"],
    ["Last sent", at ? ago(at) : "Never"],
  ];

  return (
    <>
      <PageHeader title={info.name} description={info.when} back={{ href: "/admin/emails", label: "Emails" }} />
      <Flash msg={sp.msg} err={sp.err} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <nav aria-label="View" className="flex gap-1 rounded-[12px] bg-panel p-1 text-sm ring-1 ring-line/80">
              {(Object.keys(VIEWS) as View[]).map((k) => (
                <Link key={k} href={href({ view: k })} aria-current={k === view ? "true" : undefined} className={tab(k === view)}>
                  {VIEWS[k]}
                </Link>
              ))}
            </nav>
            {info.samples.length > 1 && (
              <nav aria-label="Case" className="flex gap-1 rounded-[12px] bg-panel p-1 text-sm ring-1 ring-line/80">
                {info.samples.map((x, i) => (
                  <Link key={x.label} href={href({ v: i })} aria-current={i === v ? "true" : undefined} className={tab(i === v)}>
                    {x.label}
                  </Link>
                ))}
              </nav>
            )}
          </div>
          {view === "text" ? (
            <pre className="max-w-[680px] whitespace-pre-wrap break-words rounded-[14px] border border-line/80 bg-panel p-5 font-mono text-[13px] leading-6 text-ink">{r.text}</pre>
          ) : (
            <EmailFrame key={`${view}-${v}`} html={previewHtml(r, view === "dark")} width={view === "phone" ? 390 : 680} scheme={view === "dark" ? "dark" : "light"} title={`${info.name}: preview`} />
          )}
        </div>
        <Panel title="Details">
          <dl className="space-y-3 text-sm">
            {details.map(([k, val]) => (
              <div key={k}>
                <dt className="text-xs text-faint">{k}</dt>
                <dd className="mt-0.5 break-words">{val}</dd>
              </div>
            ))}
          </dl>
          <form action={sendPreview} className="mt-5 border-t border-line/70 pt-4">
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="v" value={v} />
            <button className="btn-primary w-full px-4 py-2.5 text-sm">Send to me</button>
            <p className="mt-2 text-xs text-faint">
              To {admin.email}, with “[Preview]” in the subject and the made-up data you see here. Not counted above.
            </p>
          </form>
        </Panel>
      </div>
    </>
  );
}
