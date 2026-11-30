import { requireAdmin } from "@/lib/admin";
import { FREE_STARDUST_PER_DAY } from "@/lib/allowance";
import Link from "next/link";
import { systemState } from "@/lib/adminQueries";
import { watchState } from "@/lib/priceWatch";
import { prisma } from "@/lib/prisma";
import { Figures, PageHeader, Panel, Status, Table, num, usd, usdCost } from "../ui";

// Health at a glance: is the job loop alive, is anything stuck, do we have deAPI money and disk, is config sane.

function ago(d: Date | null) {
  if (!d) return "never";
  const s = Math.round((Date.now() - d.getTime()) / 1000);
  return s < 90 ? `${s} s ago` : s < 5400 ? `${Math.round(s / 60)} min ago` : `${Math.round(s / 3600)} h ago`;
}

export default async function System() {
  await requireAdmin();
  const st = await systemState();
  const { poller, stuck, failures, freeGb, oldest } = st;
  const balance = st.balanceUsd;
  const inFlight = st.queue.QUEUED + st.queue.PROCESSING + st.queue.SAVING;
  const pollerOk = poller.ok;
  const LOW_BALANCE_USD = st.lowBalanceUsd;
  const enrolledCount = await prisma.adminTotp.count();
  const watch = await watchState();
  const watchText = !watch.daily
    ? "Not by itself on this server: only when asked on the Price watch page"
    : watch.last
      ? `Last measured ${ago(watch.last.takenAt)}; every day after ${String(watch.hourUtc).padStart(2, "0")}:00 UTC`
      : `Not measured yet; every day after ${String(watch.hourUtc).padStart(2, "0")}:00 UTC`;
  const env = (k: string) => !!process.env[k];
  const key = st.keyLimit;
  const per = key?.interval === "daily" ? "today" : key?.interval === "weekly" ? "this week" : key?.interval === "monthly" ? "this month" : "";
  const keyText = key ? `${key.left === null ? "?" : usd(key.left)} of ${usd(key.limit!)} left${per ? ` ${per}` : ""}${key.resetsAt ? `, resets ${new Date(key.resetsAt).toISOString().slice(0, 10)}` : ""}` : "no limit on the key";
  const refused = st.refusals;
  const below = st.belowFloor;
  const checks: [string, boolean, string][] = [
    ["Sign-in emails", env("EMAIL_SERVER"), env("EMAIL_SERVER") ? "SMTP set" : "no SMTP: magic links only in the log"],
    ["Dev magic links", process.env.DEV_MAGIC_LINKS !== "true", process.env.DEV_MAGIC_LINKS === "true" ? "On: never on a public server" : "off"],
    ["Google sign-in", env("GOOGLE_CLIENT_ID") && env("GOOGLE_CLIENT_SECRET"), env("GOOGLE_CLIENT_ID") ? "set" : "not set"],
    ["Price markup", true, `×${st.pricing.markup} on the platform's price`],
    ["Free Moments a day", true, String(FREE_STARDUST_PER_DAY)],
    ["Moments per ad", true, process.env.AD_REWARD_STARDUST ?? "5"],
    ["Ads a day", true, process.env.AD_REWARDS_PER_DAY ?? "4"],
    ["Signup credits", true, String(st.pricing.signupCredits)],
    ["Second factor", enrolledCount > 0, enrolledCount > 0 ? `On for ${enrolledCount} ${enrolledCount === 1 ? "admin" : "admins"}` : "Not set up: scripts/admin-2fa.mjs on the server"],
    ["Admin API", true, process.env.ADMIN_API_ENABLED === "true" ? "On" : "Off"],
    ["deAPI key limit", !key?.low, keyText],
    ["Price watch", !watch.stale, watchText],
    ["Admin alerts", env("ADMIN_ALERT_WEBHOOK"), env("ADMIN_ALERT_WEBHOOK") ? "Slack set" : "no Slack webhook: alerts only in the log"],
    ["Admins", true, `${(process.env.ADMIN_EMAILS ?? "").split(",").filter((s) => s.trim()).length} in ADMIN_EMAILS`],
  ];

  return (
    <>
      <PageHeader title="System" description="Live values, read when you open this page." />
      <Figures
        items={[
          { label: "Job loop", value: pollerOk ? "Running" : "Stopped", hint: `last round ${ago(poller.lastTickAt)}`, tone: pollerOk ? "good" : "bad" },
          { label: "Rendering now", value: num(inFlight), hint: oldest ? `oldest started ${ago(oldest.createdAt)}` : "queue is empty" },
          { label: "deAPI balance", value: balance === null ? "Unknown" : usd(balance), hint: balance !== null && balance < LOW_BALANCE_USD ? "low, top up at deapi.ai" : "on our deAPI account", tone: balance !== null && balance < LOW_BALANCE_USD ? "bad" : "plain" },
          { label: "Media disk", value: freeGb === null ? "Unknown" : `${freeGb.toFixed(1)} GB`, hint: freeGb === null ? "Docker on a Mac hides the size" : "free", tone: freeGb !== null && freeGb < 10 ? "bad" : "plain" },
        ]}
      />

      {(!pollerOk || stuck > 0 || (balance !== null && balance < LOW_BALANCE_USD) || (freeGb !== null && freeGb < 10) || key?.low || refused || below.length > 0) && (
        <div role="alert" className="mt-4 space-y-1 rounded-xl border border-danger/40 bg-danger/[0.08] px-4 py-3 text-sm">
          {!pollerOk && <p>The job loop has not finished a tick in the last minute{poller.lastError ? `: ${poller.lastError.message}` : "."}</p>}
          {stuck > 0 && (
            <p>
              {num(stuck)} job{stuck > 1 ? "s have" : " has"} been running for over 15 minutes (refunded automatically after 40).{" "}
              <Link className="underline" href="/admin/generations?status=PROCESSING&days=1">
                See them
              </Link>
            </p>
          )}
          {balance !== null && balance < LOW_BALANCE_USD && <p>deAPI balance is {usd(balance)}. New jobs fail when it runs out.</p>}
          {key?.low && <p>The deAPI key can spend {key.left === null ? "little" : usd(key.left)} more{per ? ` ${per}` : ""}. Jobs above what is left are refused before anyone is charged; raise the limit in the deAPI dashboard.</p>}
          {refused && (
            <p>
              {num(refused.count)} job{refused.count > 1 ? "s were" : " was"} refused since {ago(refused.since)}, because deAPI could take only {usdCost(Math.max(0, refused.last.left))} more. The last: {usdCost(refused.last.usd)} on {refused.last.model}, {ago(refused.last.at)}. Top up deAPI or raise the key&apos;s limit.
            </p>
          )}
          {below.length > 0 && (
            <p>
              {num(below.length)} paid job{below.length > 1 ? "s" : ""} in the last 7 days {below.length > 1 ? "were" : "was"} billed more than the margin floor (×{st.marginFloor}) allows for {below.length > 1 ? "their" : "its"} price. The worst:{" "}
              <Link className="underline" href={`/admin/generations/${below[0].id}`}>
                {usdCost(below[0].costUsd)} for {num(below[0].credits)} credits on {below[0].model}
              </Link>
              .
            </p>
          )}
          {freeGb !== null && freeGb < 10 && <p>Less than 10 GB left for media.</p>}
        </div>
      )}

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel title="Queue" flush>
          <Table head={["Step", { label: "Jobs", align: "right" }]}>
            {(["QUEUED", "PROCESSING", "SAVING"] as const).map((s) => (
              <tr key={s}>
                <td>{s === "QUEUED" ? "Waiting for a GPU" : s === "PROCESSING" ? "Rendering" : "Saving the file"}</td>
                <td className="text-right tabular-nums">{num(st.queue[s])}</td>
              </tr>
            ))}
          </Table>
          {poller.lastError && (
            <p className="border-t border-line/60 px-4 py-3 text-xs text-muted">
              Last loop error {ago(poller.lastError.at)}: <span className="text-danger">{poller.lastError.message}</span>
            </p>
          )}
        </Panel>

        <Panel title="Settings" flush>
          <Table head={["Setting", "Value"]}>
            {checks.map(([k, ok, v]) => (
              <tr key={k}>
                <td>{k}</td>
                <td>{ok ? <span className="text-muted">{v}</span> : <Status tone="bad">{v}</Status>}</td>
              </tr>
            ))}
          </Table>
        </Panel>
      </div>

      <Panel title="Failures in the last 7 days" className="mt-4" flush>
        <Table head={["Error", { label: "Times", align: "right" }, { label: "Last", align: "right" }]} empty={failures.length ? undefined : "No failures this week."}>
          {failures.map((f) => (
            <tr key={f.error ?? "none"}>
              <td>
                <Link href={`/admin/generations?status=FAILED&days=7`} className="text-danger">
                  {f.error ?? "(no message)"}
                </Link>
              </td>
              <td className="text-right tabular-nums">{num(f.count)}</td>
              <td className="whitespace-nowrap text-right text-muted">{f.lastAt ? ago(f.lastAt) : "–"}</td>
            </tr>
          ))}
        </Table>
      </Panel>
    </>
  );
}
