import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { EMAILS, STRIPE_EMAILS } from "@/lib/email/kinds";
import { emailStats, lastSentByKind } from "@/lib/email/stats";
import { Figures, PageHeader, Panel, Table, ago, num } from "../ui";

export const dynamic = "force-dynamic";

// Everything TimeGennie emails, in one place (#T1481): who gets it, on what, and how many went out. Each opens to a
// preview built by the same code that sends it.
export default async function Emails() {
  await requireAdmin();
  const [stats, last] = await Promise.all([emailStats(30), lastSentByKind()]);
  const sent = [...stats.values()].reduce((a, s) => a + s.sent, 0);
  const failed = [...stats.values()].reduce((a, s) => a + s.failed, 0);
  const smtp = Boolean(process.env.EMAIL_SERVER);
  const from = (process.env.EMAIL_FROM || "TimeGennie <hello@timegennie.app>").replace(/^.*<|>.*$/g, "");

  return (
    <>
      <PageHeader title="Emails" description="Every email TimeGennie sends: who gets it, what sends it and how many went out. Open one to see it as it arrives, with made-up data." />
      <Figures
        items={[
          { label: "Sent, 30 days", value: num(sent) },
          { label: "Failed, 30 days", value: num(failed), tone: failed ? "bad" : "plain", hint: failed ? "the server log says why" : undefined },
          { label: "Kinds", value: num(EMAILS.length) },
          { label: "Sending", value: smtp ? "On" : "Off", tone: smtp ? "good" : "bad", hint: smtp ? `from ${from}` : "no EMAIL_SERVER: only in the log" },
        ]}
      />
      <Panel flush className="mt-6">
        <Table head={["Email", "Goes to", "Sent when", { label: "30 days", align: "right" }, { label: "Last sent", align: "right" }]}>
          {EMAILS.map((e) => {
            const s = stats.get(e.kind);
            const at = last.get(e.kind);
            return (
              <tr key={e.kind}>
                <td className="whitespace-nowrap">
                  <Link href={`/admin/emails/${e.kind}`} className="font-medium hover:text-accent">
                    {e.name}
                  </Link>
                </td>
                <td className="text-muted">{e.to}</td>
                <td className="text-muted">{e.trigger}</td>
                <td className="whitespace-nowrap text-right tabular-nums">
                  {num(s?.sent ?? 0)}
                  {s?.failed ? <span className="ml-1.5 text-danger">· {num(s.failed)} failed</span> : null}
                </td>
                <td className="whitespace-nowrap text-right text-muted">{at ? ago(at) : "Never"}</td>
              </tr>
            );
          })}
        </Table>
      </Panel>
      <Panel title="From Stripe, not from us" className="mt-6">
        <ul className="space-y-3 text-sm">
          {STRIPE_EMAILS.map((e) => (
            <li key={e.name}>
              <span className="font-medium">{e.name}</span> <span className="text-muted">· {e.to}</span>
              <p className="mt-0.5 max-w-[80ch] text-muted">{e.when}</p>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
