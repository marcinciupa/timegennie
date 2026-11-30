import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { pct } from "@/lib/margin";
import { basisWords, doesWords, keptOf, watchDays, watchOf, watchState, type WatchBilled, type WatchFlag, type WatchGroup, type WatchLine, type WatchModel } from "@/lib/priceWatch";
import { Flash, PageHeader, Panel, Table, num, usdCost } from "../ui";
import { measureNow } from "./actions";

// Once a day: what the platform lists and charges, and what that makes here (lib/priceWatch.ts). The page is built around
// the days, because the question it answers is "did anything move since yesterday".

const DAYS = 30;
const dayWords = (day: string, year = false) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}), timeZone: "UTC" });
const clock = (d: Date) => `${d.toISOString().slice(11, 16)} UTC`;

const GROUPS: [WatchGroup, string][] = [
  ["video", "Fast, Premium and Talking photo"],
  ["menu-video", "Video models people pick"],
  ["image", "Standard and Pro pictures"],
  ["menu-image", "Image models people pick"],
  ["extra", "Upscaling"],
];

// The price of an outside model is an estimate; one word says from what.
const BASIS_SHORT: Record<string, string> = { price_matrix: "deAPI's table", request_params: "billed jobs", model_history: "model's history", model_default: "model's fallback", estimate: "estimate" };
const basisShort = (l: { estimated: boolean; basis: string | null }) => (!l.estimated ? "exact" : (l.basis ?? "estimate").split(" + ").map((b) => BASIS_SHORT[b] ?? b).join(" and "));

type Mark = "alarm" | "warn" | "changed" | "quiet" | "none";
const MARK: Record<Mark, string> = {
  alarm: "bg-danger",
  warn: "bg-[#f5c16c]",
  changed: "bg-accent",
  quiet: "bg-line-strong",
  none: "border border-dashed border-line-strong bg-transparent",
};
const LEVEL_DOT = { alarm: "bg-danger", warn: "bg-[#f5c16c]", info: "bg-accent" } as const;

function markOf(d: { alarms: number; fresh: { level: string }[] } | undefined): Mark {
  if (!d) return "none";
  if (d.fresh.some((f) => f.level === "alarm")) return "alarm";
  if (d.fresh.some((f) => f.level === "warn")) return "warn";
  return d.fresh.length ? "changed" : "quiet";
}

/** What is kept of the price, from the worst buyer to the best, as a stretch on a 0 to 100% track. */
function Kept({ line, net }: { line: WatchLine; net: { worst: number; best: number } }) {
  if (line.usd === null || line.credits === null) return <span className="text-faint">–</span>;
  const worst = keptOf(line.usd, line.credits, net.worst)!;
  const best = keptOf(line.usd, line.credits, net.best)!;
  const at = (v: number) => Math.min(100, Math.max(0, v * 100));
  const bad = worst < 0;
  return (
    <span className="inline-flex items-center justify-end gap-2.5">
      <span className="relative hidden h-1.5 w-16 overflow-hidden rounded-full bg-white/[0.07] sm:block" aria-hidden="true">
        <span className={`absolute inset-y-0 rounded-full ${bad ? "bg-danger" : "bg-[image:var(--gradient)]"}`} style={{ left: `${at(worst)}%`, width: `${Math.max(4, at(best) - at(worst))}%` }} />
      </span>
      <span className={`tabular-nums ${bad ? "text-danger" : worst < 0.1 ? "text-[#f5c16c]" : ""}`}>
        {pct(worst)} <span className="text-faint">to</span> {pct(best)}
      </span>
    </span>
  );
}

function FlagList({ flags }: { flags: WatchFlag[] }) {
  return (
    <ul className="space-y-2.5 text-sm">
      {flags.map((f) => (
        <li key={`${f.key}:${f.code}`} className="flex gap-3" data-flag={f.code} data-level={f.level}>
          <span className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${LEVEL_DOT[f.level]}`} aria-hidden="true" />
          <span className="min-w-0">
            <span className="sr-only">{f.level === "alarm" ? "Needs fixing: " : f.level === "warn" ? "Worth a look: " : ""}</span>
            {f.text}
            {f.fresh && f.level !== "info" && <span className="ml-2 whitespace-nowrap rounded-full border border-line-strong px-1.5 py-px text-[11px] text-muted">new</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default async function Watch({ searchParams }: { searchParams: Promise<{ day?: string; msg?: string; err?: string }> }) {
  await requireAdmin();
  const { day, msg, err } = await searchParams;
  const [row, days, state] = await Promise.all([watchOf(day).catch(() => null), watchDays(DAYS), watchState()]);
  const header = (
    <PageHeader
      title="Price watch"
      description="Once a day: the models deAPI lists, what it charges for everything sold here, what that makes in credits and how much of it is kept."
      actions={
        <form action={measureNow}>
          <button className="btn-ghost px-4 py-2 text-sm">Measure now</button>
        </form>
      }
    />
  );
  if (!row)
    return (
      <>
        {header}
        <Flash msg={msg} err={err} />
        <Panel>
          <p className="text-sm text-muted" data-watch="empty">
            {day && days.length ? (
              <>
                Nothing was measured on {day}. <Link href="/admin/watch">See the latest day</Link>.
              </>
            ) : state.daily ? (
              `Nothing has been measured yet. The first measurement runs by itself after ${String(state.hourUtc).padStart(2, "0")}:00 UTC, or now with the button above. It asks deAPI for prices only, which is free.`
            ) : (
              "Nothing has been measured yet, and this server does not measure by itself. Use the button above: it asks deAPI for prices only, which is free."
            )}
          </p>
        </Panel>
      </>
    );

  const { data, flags } = row;
  const today = new Date().toISOString().slice(0, 10);
  const byDay = new Map(days.map((d) => [d.day, d]));
  // The last 30 dates, oldest first: a date without a measurement is a gap worth seeing.
  const strip = Array.from({ length: DAYS }, (_, i) => new Date(Date.parse(`${today}T00:00:00Z`) - (DAYS - 1 - i) * 86_400_000).toISOString().slice(0, 10));
  const earlier = days.find((d) => d.day < row.day);
  const later = [...days].reverse().find((d) => d.day > row.day);
  const loud = flags.filter((f) => f.level !== "info");
  const news = flags.filter((f) => f.level === "info" && f.fresh);
  const standing = flags.filter((f) => f.level === "info" && !f.fresh);
  const fresh = flags.filter((f) => f.fresh).length;
  const priced = data.lines.filter((l) => l.usd !== null).length;
  const newModels = new Set(flags.filter((f) => f.code === "catalog.new").map((f) => f.model));
  const menuKinds = ["txt2video", "img2video", "txt2img", "img2img"];
  const models = data.models ?? [];
  const forMenu = models.filter((m) => m.use.length > 0 || m.types.some((t) => menuKinds.includes(t)));
  const rest = models.filter((m) => !forMenu.includes(m));
  const rank = (m: WatchModel) => (newModels.has(m.slug) ? 0 : m.use.length ? 1 : 2);
  forMenu.sort((a, b) => rank(a) - rank(b) || (a.ref?.usd ?? 0) - (b.ref?.usd ?? 0) || a.slug.localeCompare(b.slug));

  return (
    <>
      {header}
      <Flash msg={msg} err={err} />
      {state.stale && (
        <p role="alert" className="mb-4 rounded-[14px] border border-danger/40 bg-danger/[0.08] px-4 py-3 text-sm">
          {state.last ? `The last measurement is from ${dayWords(state.last.day, true)}: the daily one is not running.` : "The daily measurement has not run yet."} Measure now, and look at the app&apos;s log for lines that start with [watch].
        </p>
      )}

      {data.incomplete && (
        <p role="status" className="mb-4 rounded-[14px] border border-[#f5c16c]/40 bg-[#f5c16c]/[0.06] px-4 py-3 text-sm" data-watch="holes">
          This measurement has holes: deAPI {data.models ? "gave no price for a good part of what is sold" : "did not give its model list"}. {row.trigger === "daily" && row.day === new Date().toISOString().slice(0, 10) ? "It is tried again every half hour." : "Measure now to fill them."}
        </p>
      )}
      <Panel className="mb-4">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="min-w-0">
            <h2 className="text-[22px] font-semibold leading-tight tracking-[-0.02em]" data-watch="day">
              {dayWords(row.day, true)}
            </h2>
            <p className="mt-1 text-sm text-muted" data-watch="verdict">
              Measured at {clock(row.takenAt)}
              {row.trigger === "daily" ? ", by itself" : `, asked by ${row.trigger}`}.{" "}
              {fresh === 0 ? `Nothing moved${earlier ? ` since ${dayWords(earlier.day)}` : ""}.` : `${fresh} ${fresh === 1 ? "thing is" : "things are"} new${earlier ? ` since ${dayWords(earlier.day)}` : ""}.`}{" "}
              {loud.length === 0 ? "Nothing needs a look." : `${loud.length} ${loud.length === 1 ? "needs" : "need"} a look.`}
            </p>
          </div>
          <nav aria-label="Measured days" className="min-w-0">
            <ol className="flex items-end gap-[3px]" data-watch="strip">
              {strip.map((d) => {
                const info = byDay.get(d);
                const mark = markOf(info);
                const on = d === row.day;
                const say = `${dayWords(d)}: ${info ? `${info.fresh.length ? `${info.fresh.length} new` : "nothing new"}${info.alarms ? `, ${info.alarms} to fix` : ""}` : "not measured"}`;
                const cell = <span className={`block w-[7px] rounded-[2px] sm:w-[9px] ${on ? "h-7" : "h-5"} ${MARK[mark]} ${on ? "ring-2 ring-ink/80 ring-offset-2 ring-offset-panel" : ""}`} />;
                return (
                  <li key={d} data-day={d} data-mark={mark}>
                    {info ? (
                      <Link href={`/admin/watch?day=${d}`} title={say} aria-label={say} aria-current={on ? "date" : undefined} className="block rounded-[3px] opacity-90 hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                        {cell}
                      </Link>
                    ) : (
                      <span title={say} aria-label={say} role="img">
                        {cell}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
            <p className="mt-2 flex justify-between gap-6 text-xs text-faint">
              <span>{earlier ? <Link href={`/admin/watch?day=${earlier.day}`} className="!text-muted hover:!text-ink">Earlier: {dayWords(earlier.day)}</Link> : `${DAYS} days`}</span>
              <span>{later ? <Link href={`/admin/watch?day=${later.day}`} className="!text-muted hover:!text-ink">Later: {dayWords(later.day)}</Link> : row.day === today ? "today" : ""}</span>
            </p>
          </nav>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line/60 pt-4 text-sm sm:grid-cols-4" data-watch="sums">
          <div>
            <dt className="text-[13px] text-muted">Prices measured</dt>
            <dd className="mt-0.5 tabular-nums">
              {num(priced)} of {num(data.lines.length)}
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted">Models at deAPI</dt>
            <dd className="mt-0.5 tabular-nums">{data.models ? `${num(models.length)}, ${num(models.filter((m) => m.use.length).length)} in use here` : "list not read"}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted">deAPI balance</dt>
            <dd className={`mt-0.5 tabular-nums ${data.room.balanceUsd !== null && data.room.balanceUsd < 20 ? "text-danger" : ""}`}>{data.room.balanceUsd === null ? "unknown" : usdCost(data.room.balanceUsd)}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted">Our key may still spend</dt>
            <dd className="mt-0.5 tabular-nums">
              {data.room.keyLimit === null ? "no limit" : `${data.room.keyLeft === null ? "?" : usdCost(data.room.keyLeft)} of ${usdCost(data.room.keyLimit)}${data.room.keyInterval === "weekly" ? " a week" : data.room.keyInterval === "daily" ? " a day" : data.room.keyInterval === "monthly" ? " a month" : ""}`}
            </dd>
          </div>
        </dl>
      </Panel>

      {loud.length > 0 && (
        <Panel title="Needs a look" className="mb-4">
          <div data-watch="loud">
            <FlagList flags={loud} />
          </div>
        </Panel>
      )}
      {news.length > 0 && (
        <Panel title={`New on ${dayWords(row.day)}`} className="mb-4">
          <div data-watch="news">
            <FlagList flags={news} />
          </div>
        </Panel>
      )}

      <Panel title="What is sold: cost, price, what is kept" flush>
        <p className="px-5 pb-3 text-sm text-muted">
          The cost is deAPI&apos;s price for the job in 9:16 (a picture: the dearest of the three formats). Credits are the cost × the markup, rounded up. Kept is what is left of the price after the cost, from a buyer in the EU with the biggest pack
          (a credit brings in {data.rules.centNet.worst}¢ after VAT, extra credits and card fees) to a US card buying $10 ({data.rules.centNet.best}¢).
        </p>
        <Table
          head={[
            "Sold",
            "Model",
            { label: "deAPI cost", align: "right" },
            "The cost is",
            { label: "Cost moved", align: "right" },
            { label: "Markup", align: "right" },
            { label: "Credits", align: "right" },
            { label: "Kept, worst to best", align: "right" },
          ]}
        >
          {GROUPS.map(([group, title]) => {
            const lines = data.lines.filter((l) => l.group === group);
            if (!lines.length) return null;
            return [
              <tr key={group} className="hover:!bg-transparent">
                <td colSpan={8} className="!border-b-line !pb-1.5 !pt-5 text-[13px] font-medium text-muted">
                  {title}
                </td>
              </tr>,
              ...lines.map((l) => {
                // Against the day before: by how much the cost moved, or since when it has been the same.
                const step = l.usd !== null && l.usd > 0 && l.was && l.was.usd > 0 && Math.abs(l.usd - l.was.usd) > 0.005 * Math.max(l.usd, l.was.usd) ? l.usd / l.was.usd - 1 : null;
                return (
                  <tr key={l.item} data-line={l.item} className={l.sold ? "" : "text-muted"}>
                    <td className="whitespace-nowrap">
                      {l.label}
                      {l.note && <span className="ml-2 rounded-full border border-line-strong px-1.5 py-px text-[11px] text-muted">{l.note}</span>}
                    </td>
                    <td>
                      <code className="text-[13px] text-muted">{l.model}</code>
                    </td>
                    <td className="whitespace-nowrap text-right tabular-nums" data-cell="cost">
                      {l.usd === null ? (
                        <span className="text-danger" title={l.error}>
                          no price
                        </span>
                      ) : (
                        `${l.estimated ? "~" : ""}${usdCost(l.usd)}`
                      )}
                    </td>
                    <td className="whitespace-nowrap text-[13px] text-muted" title={l.usd === null ? undefined : l.estimated ? `An estimate from ${basisWords(l.basis)}` : "Our own GPUs: the price is exact"} data-cell="basis">
                      {l.usd === null ? "" : basisShort(l)}
                    </td>
                    <td className="whitespace-nowrap text-right tabular-nums" data-cell="moved">
                      {step !== null ? (
                        <span className={step > 0 ? "text-[#f5c16c]" : "text-cyan"}>
                          {step > 0 ? "+" : "−"}
                          {Math.abs(step * 100) < 10 ? Math.abs(step * 100).toFixed(1) : Math.round(Math.abs(step * 100))}%
                        </span>
                      ) : l.since ? (
                        <span className="text-[13px] text-faint">same since {dayWords(l.since)}</span>
                      ) : null}
                    </td>
                    <td className="text-right tabular-nums text-muted">×{l.markup}</td>
                    <td className="whitespace-nowrap text-right tabular-nums" data-cell="credits">
                      {l.was && l.was.credits !== null && l.credits !== null && l.was.credits !== l.credits && <span className="mr-1 text-xs text-faint">was {num(l.was.credits)},</span>}{" "}
                      {l.credits === null ? "–" : <span className="font-medium">{num(l.credits)}</span>}
                      {l.source === "fixed" && <span className="ml-1.5 text-xs text-faint">fixed</span>}
                    </td>
                    <td className="whitespace-nowrap text-right" data-cell="kept">
                      <Kept line={l} net={data.rules.centNet} />
                    </td>
                  </tr>
                );
              }),
            ];
          })}
        </Table>
      </Panel>

      <Panel title={`Billed against quoted, ${data.billedDays} days`} className="mt-4" flush>
        <p className="px-5 pb-3 text-sm text-muted">
          A price is made from deAPI&apos;s quote; what deAPI bills comes after the job, and for outside models some time later. Billed above quoted means a thinner margin than the table above shows. &quot;Kept for real&quot; counts only jobs people paid for,
          at the worst buyer&apos;s rate.
        </p>
        <Table
          head={[
            "Model",
            { label: "Finished", align: "right" },
            { label: "Quoted", align: "right" },
            { label: "Billed", align: "right" },
            { label: "Billed to quoted", align: "right" },
            { label: "Not settled yet", align: "right" },
            { label: "Failed, still billed", align: "right" },
            { label: "Paid jobs", align: "right" },
            { label: "Kept for real", align: "right" },
          ]}
          empty={data.billed.length ? undefined : `No job finished in ${data.billedDays} days.`}
        >
          {data.billed.map((b: WatchBilled) => {
            const ratio = b.quotedUsd > 0 ? b.billedUsd / b.quotedUsd : null;
            const real = b.paidCredits > 0 ? 1 - b.paidBilledUsd / ((b.paidCredits / 100) * data.rules.centNet.worst) : null;
            return (
              <tr key={b.model} data-billed={b.model}>
                <td>
                  <code className="text-[13px]">{b.model}</code>
                </td>
                <td className="text-right tabular-nums">{num(b.jobs)}</td>
                <td className="text-right tabular-nums text-muted">{b.settled ? usdCost(b.quotedUsd) : "–"}</td>
                <td className="text-right tabular-nums">{b.settled ? usdCost(b.billedUsd) : "–"}</td>
                <td className={`text-right tabular-nums ${ratio !== null && ratio > 1.1 ? "text-danger" : ratio !== null && ratio < 0.5 ? "text-cyan" : ""}`}>{ratio === null ? "–" : `${Math.round(ratio * 100)}%`}</td>
                <td className="text-right tabular-nums text-muted">{b.waiting ? num(b.waiting) : "–"}</td>
                <td className={`text-right tabular-nums ${b.failedBilledUsd > 0.005 ? "text-[#f5c16c]" : "text-muted"}`}>{b.failedBilledUsd > 0 ? usdCost(b.failedBilledUsd) : "–"}</td>
                <td className="whitespace-nowrap text-right tabular-nums">{b.paidJobs ? `${num(b.paidJobs)} for ${num(b.paidCredits)} credits` : "–"}</td>
                <td className={`text-right tabular-nums ${real !== null && real < 0 ? "text-danger" : ""}`}>{real === null ? "–" : pct(real)}</td>
              </tr>
            );
          })}
        </Table>
      </Panel>

      <Panel title="deAPI's models" className="mt-4" flush>
        {!data.models ? (
          <p className="px-5 pb-5 text-sm text-danger">The list could not be read that day.</p>
        ) : (
          <>
            <p className="px-5 pb-3 text-sm text-muted">
              Models that make video or pictures, with what one typical job costs at deAPI, so a new one can be weighed before it goes on the menu (Models, &quot;Add a model from the catalog&quot;). The ones in use come first.
            </p>
            <Table head={["Model", "Makes", "Status", "Runs here as", { label: "A typical job", align: "right" }, { label: "At deAPI", align: "right" }]}>
              {forMenu.map((m) => (
                <tr key={m.slug} data-model={m.slug} className={m.use.length ? "" : "text-muted"}>
                  <td className="whitespace-nowrap">
                    <span className={m.use.length ? "text-ink" : ""}>{m.name}</span> <code className="ml-1 text-[12px] text-faint">{m.slug}</code>
                    {newModels.has(m.slug) && <span className="ml-2 rounded-full border border-accent/50 px-1.5 py-px text-[11px] text-accent">new</span>}
                  </td>
                  <td className="text-[13px]">{doesWords(m.types)}</td>
                  <td className="whitespace-nowrap text-[13px]">
                    {m.external ? "outside provider" : "our GPUs"}
                    {m.status && m.status !== "standard_model" ? `, ${m.status.replace(/_/g, " ")}` : ""}
                  </td>
                  <td className="text-[13px]">{m.use.length ? m.use.join(", ") : <span className="text-faint">not used</span>}</td>
                  <td className="whitespace-nowrap text-right text-[13px] text-muted">{m.ref?.what ?? "–"}</td>
                  <td className="whitespace-nowrap text-right tabular-nums" title={m.ref ? (m.ref.estimated ? `An estimate from ${basisWords(m.ref.basis)}` : "Exact") : undefined}>
                    {m.ref ? `${m.ref.estimated ? "~" : ""}${usdCost(m.ref.usd)}` : "–"}
                  </td>
                </tr>
              ))}
            </Table>
            {rest.length > 0 && (
              <details className="border-t border-line/60 px-5 py-3 text-sm">
                <summary className="cursor-pointer text-muted hover:text-ink">
                  {num(rest.length)} more that make neither: {doesWords(rest.flatMap((m) => m.types))}
                </summary>
                <ul className="mt-3 grid gap-x-8 gap-y-1.5 text-[13px] text-muted sm:grid-cols-2">
                  {rest.map((m) => (
                    <li key={m.slug} data-model={m.slug}>
                      {m.name} <code className="text-[12px] text-faint">{m.slug}</code>
                      {newModels.has(m.slug) && <span className="ml-2 rounded-full border border-accent/50 px-1.5 py-px text-[11px] text-accent">new</span>}
                      <span className="text-faint">, {doesWords(m.types)}</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </>
        )}
      </Panel>

      {standing.length > 0 && (
        <Panel title="Still true from earlier days" className="mt-4">
          <FlagList flags={standing} />
        </Panel>
      )}

      <Panel title="What moved, day by day" className="mt-4" flush>
        <Table head={["Day", "What was new"]} empty={days.some((d) => d.fresh.length) ? undefined : "Nothing has moved since the first measurement."}>
          {days
            .filter((d) => d.fresh.length)
            .slice(0, 12)
            .map((d) => (
              <tr key={d.day} data-history={d.day}>
                <td className="whitespace-nowrap align-top">
                  <Link href={`/admin/watch?day=${d.day}`}>{dayWords(d.day, true)}</Link>
                </td>
                <td className="text-[13px] text-muted">
                  {d.fresh.slice(0, 4).map((f, i) => (
                    <p key={i} className={`${i ? "mt-1" : ""} ${f.level === "alarm" ? "text-danger" : f.level === "warn" ? "text-[#f5c16c]" : ""}`}>
                      {f.text}
                    </p>
                  ))}
                  {d.fresh.length > 4 && <p className="mt-1 text-faint">and {d.fresh.length - 4} more</p>}
                </td>
              </tr>
            ))}
        </Table>
      </Panel>
      <p className="mt-4 text-xs text-faint">
        {state.daily ? `Measured by itself every day after ${String(state.hourUtc).padStart(2, "0")}:00 UTC.` : "This server does not measure by itself."} This measurement asked deAPI {num(data.asked)} price questions in {Math.round(data.tookMs / 1000)} s; they are free and
        start no job.
      </p>
    </>
  );
}
