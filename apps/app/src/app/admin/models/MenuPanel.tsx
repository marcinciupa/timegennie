import type { ProviderModel } from "@prisma/client";
import { netMargin, pct } from "@/lib/margin";
import { IMAGE_MODES, MENU_MODES, MODE_NAME, RESOLUTIONS, isImageItem, type MenuItem } from "@/lib/menu";
import type { MenuLine, MenuPrice, ModelStat } from "@/lib/modelConfig";
import { addMenuModel, removeMenuItem, runMenuItemSample, saveMenuItem, toggleMenuItem } from "../config-actions";
import { Panel, Status, dangerButton, input, jobTone, num, usdCost } from "../ui";

// The models people pick after Fast and Premium (lib/menu.ts), and since stage 4 the image models after Standard.
// Edits go to the models draft and go live with Publish; pausing works at once, like a place. Prices are per job: the
// platform's cost × the model's markup, as /api/quote does.

const chip = "rounded-full border px-2 py-0.5 text-[11px]";
const check = "h-4 w-4 accent-[var(--color-cta)]";
const VIDEO_TYPES = ["txt2video", "img2video"];
const IMAGE_TYPES = ["txt2img", "img2img"];

function PriceCell({ p }: { p?: MenuPrice }) {
  return p?.credits != null && p.usd != null ? (
    <>
      <span className="font-medium">{num(p.credits)}</span> <span className="text-faint">credits</span>
      <span className="block text-[11px] text-faint">
        cost {usdCost(p.usd)} · kept {pct(1 - p.usd / (p.credits / 100))} · worst {pct(netMargin(p.usd, p.credits))}
      </span>
    </>
  ) : (
    <span className="text-faint">no price</span>
  );
}

export function MenuPanel({
  items,
  live,
  draft,
  lines,
  prices,
  catalog,
  stats,
}: {
  items: MenuItem[];
  live: MenuItem[];
  draft: boolean;
  lines: MenuLine[];
  prices: MenuPrice[];
  catalog: ProviderModel[];
  stats: ModelStat[];
}) {
  const addable = catalog.filter((c) => !items.some((m) => m.provider === c.provider && m.model === c.slug));
  const addVideo = addable.filter((c) => VIDEO_TYPES.some((t) => c.types.includes(t)));
  const addImage = addable.filter((c) => !VIDEO_TYPES.some((t) => c.types.includes(t)) && IMAGE_TYPES.some((t) => c.types.includes(t)));
  const groups: [string, MenuItem[]][] = [
    ["Video", items.filter((m) => !isImageItem(m))],
    ["Image", items.filter((m) => isImageItem(m))],
  ];
  return (
    <Panel title="Menu: models people pick" className="mt-4" flush>
      <p className="px-5 pt-1 text-sm text-muted">
        After Fast and Premium, people can pick these in Text, Animate and Start to end; after Standard, the image models in Image. Effects, scenes, photos and Talking photo keep their own
        models, and only Standard&apos;s pictures are ever free. A job costs the platform&apos;s price × the markup; the tables are in 9:16, and a picture costs the same in every format (the dearest of the three makes its price). &quot;Worst&quot; is the margin left from a buyer in the EU
        with the $50 pack, after VAT, the extra credits and card fees.
        {draft && " Showing the draft: publish it at the top of the page."}
      </p>
      {groups.map(([group, list]) =>
        list.length ? (
          <div key={group} className="mt-3">
            <p className="border-t border-line/60 px-5 pb-1 pt-3 text-xs font-medium uppercase tracking-wide text-faint">{group}</p>
            <ul className="divide-y divide-line/60">
              {list.map((m) => (
                <Entry key={m.id} m={m} line={lines.find((l) => l.item.id === m.id)} isLive={live.find((x) => x.id === m.id)} mine={prices.filter((p) => p.id === m.id)} stat={stats.find((s) => s.model === m.model)} />
              ))}
            </ul>
          </div>
        ) : null,
      )}
      <form action={addMenuModel} className="mt-3 flex flex-wrap items-end gap-2 border-t border-line/60 px-5 py-4">
        <label className="min-w-64 flex-1 text-[13px] text-muted">
          Add a model from the catalog
          <select name="model" required className={`${input} mt-1.5 block w-full`} defaultValue="">
            <option value="" disabled>
              {addable.length ? "Pick a model" : "Every model is on the menu"}
            </option>
            {[
              ["Video", addVideo],
              ["Image", addImage],
            ].map(([label, rows]) =>
              (rows as ProviderModel[]).length ? (
                <optgroup key={label as string} label={label as string}>
                  {(rows as ProviderModel[]).map((c) => (
                    <option key={`${c.provider}:${c.slug}`} value={`${c.provider}:${c.slug}`}>
                      {c.name} ({c.slug})
                    </option>
                  ))}
                </optgroup>
              ) : null,
            )}
          </select>
        </label>
        <button disabled={!addVideo.length && !addImage.length} className="btn-ghost px-4 py-2 text-sm disabled:opacity-50">
          Add, for admins only
        </button>
      </form>
    </Panel>
  );
}

function Entry({ m, line, isLive, mine, stat }: { m: MenuItem; line?: MenuLine; isLive?: MenuItem; mine: MenuPrice[]; stat?: ModelStat }) {
  const picture = isImageItem(m);
  const facts = picture
    ? [
        m.modes.map((x) => MODE_NAME[x]).join(", "),
        m.steps !== undefined ? `${m.steps} steps` : null,
        m.quality ? `quality ${m.quality}` : null,
        m.modes.includes("edit") ? `edits from up to ${m.maxPictures ?? 2} pictures` : null,
        `markup ×${m.markup ?? "of the price list"}`,
      ]
    : [
        m.modes.map((x) => MODE_NAME[x]).join(", "),
        `${m.lengths.join(", ")} s`,
        m.resolutions.map((r) => (m.sizes?.[r] ? `${r} (${m.sizes[r]!["9:16"].join("×")})` : r)).join(", "),
        `markup ×${m.markup ?? "of the price list"}`,
      ];
  return (
    <li className="px-5 py-4" data-menu={m.id}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{m.label}</span>
        <code className="text-[13px] text-muted">{m.model}</code>
        <span className={`${chip} ${m.audience === "everyone" ? "border-accent/40 text-accent" : "border-line-strong text-muted"}`}>{m.audience === "everyone" ? "everyone" : "admins only"}</span>
        {!m.enabled && <span className={`${chip} border-danger/50 text-danger`}>paused</span>}
        {!isLive && <span className={`${chip} border-[#f5c16c]/50 text-[#f5c16c]`}>draft only</span>}
        {stat && (
          <span className="text-xs text-faint">
            7 days: {num(stat.jobs)} jobs, {num(stat.failed)} failed, {usdCost(stat.costUsd)}
          </span>
        )}
        {isLive && (
          <form action={toggleMenuItem} className="ml-auto">
            <input type="hidden" name="id" value={m.id} />
            <input type="hidden" name="enabled" value={isLive.enabled ? "0" : "1"} />
            <button className="btn-ghost px-3 py-1.5 text-[13px]">{isLive.enabled ? "Pause now" : "Turn back on"}</button>
          </form>
        )}
      </div>
      {m.blurb && <p className="mt-1 text-sm text-muted">{m.blurb}</p>}
      <p className="mt-1 text-xs text-faint">
        {facts.filter(Boolean).join(" · ")}
        {m.maxCredits ? ` · at most ${num(m.maxCredits)} credits a job` : ""}
      </p>

      {mine.length > 0 && (
        <div className="mt-3 overflow-x-auto">
          {picture ? (
            <table className="min-w-[320px] text-[13px]">
              <thead>
                <tr className="text-left text-xs text-faint">
                  {mine.map((p) => (
                    <th key={p.picture} className="pb-1 pr-6 font-normal">
                      {p.picture === "edit" ? "Edit, one picture" : "Picture from text"}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {mine.map((p) => (
                    <td key={p.picture} className="py-1 pr-6 tabular-nums" data-cell={`${m.id}.${p.picture}`}>
                      <PriceCell p={p} />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          ) : (
            <table className="min-w-[420px] text-[13px]">
              <thead>
                <tr className="text-left text-xs text-faint">
                  <th className="pb-1 pr-4 font-normal">Length</th>
                  {m.resolutions.map((r) => (
                    <th key={r} className="pb-1 pr-6 font-normal">
                      {r}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {m.lengths.map((s) => (
                  <tr key={s}>
                    <td className="py-1 pr-4 tabular-nums text-muted">{s} s</td>
                    {m.resolutions.map((r) => (
                      <td key={r} className="py-1 pr-6 tabular-nums" data-cell={`${m.id}.${r}.${s}`}>
                        <PriceCell p={mine.find((x) => x.resolution === r && x.seconds === s)} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {picture ? (
          <form action={runMenuItemSample} className="flex items-center gap-2">
            <input type="hidden" name="id" value={m.id} />
            {line?.samples.image ? (
              <Status tone={jobTone(line.samples.image.status)}>sample {line.samples.image.status.toLowerCase()}</Status>
            ) : (
              <span className="text-xs text-faint">No sample yet</span>
            )}
            {m.modes.includes("image") && (
              <button className="btn-ghost px-3 py-1.5 text-[13px]">
                Run a sample picture{mine.find((x) => x.picture === "image")?.usd != null ? `, about ${usdCost(mine.find((x) => x.picture === "image")!.usd!)}` : ""}
              </button>
            )}
          </form>
        ) : (
          m.resolutions.map((r) => {
            const s = line?.samples[r];
            const cost = mine.find((x) => x.resolution === r && x.seconds === Math.min(...m.lengths))?.usd;
            return (
              <form key={r} action={runMenuItemSample} className="flex items-center gap-2">
                <input type="hidden" name="id" value={m.id} />
                <input type="hidden" name="resolution" value={r} />
                {s ? (
                  <Status tone={jobTone(s.status)}>
                    {r} sample {s.status.toLowerCase()}
                  </Status>
                ) : (
                  <span className="text-xs text-faint">{r}: no sample yet</span>
                )}
                <button className="btn-ghost px-3 py-1.5 text-[13px]">
                  Run a {r} sample{cost != null ? `, about ${usdCost(cost)}` : ""}
                </button>
              </form>
            );
          })
        )}
      </div>
      {line && line.problems.length > 0 && (
        <div role="alert" className="mt-2 space-y-0.5 text-sm text-danger">
          {line.problems.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      )}

      <details className="mt-3">
        <summary className="cursor-pointer text-[13px] text-muted hover:text-ink">Edit</summary>
        <form action={saveMenuItem} className="mt-3 grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="was" value={m.id} />
          <input type="hidden" name="provider" value={m.provider} />
          {picture ? <input type="hidden" name="kind" value="image" /> : <input type="hidden" name="fps" value={m.fps} />}
          {!picture && <input type="hidden" name="sizes" value={JSON.stringify(m.sizes ?? {})} />}
          <label className="text-[13px] text-muted">
            Name
            <input name="label" defaultValue={m.label} maxLength={40} required className={`${input} mt-1 block w-full`} />
          </label>
          <label className="text-[13px] text-muted">
            Id (in links and the price list)
            <input name="id" defaultValue={m.id} maxLength={30} required className={`${input} mt-1 block w-full font-mono`} />
          </label>
          <label className="text-[13px] text-muted sm:col-span-2">
            What it is good at (one line)
            <input name="blurb" defaultValue={m.blurb} maxLength={90} className={`${input} mt-1 block w-full`} />
          </label>
          <label className="text-[13px] text-muted">
            Model on the platform
            <input name="model" defaultValue={m.model} required className={`${input} mt-1 block w-full font-mono`} />
          </label>
          {picture ? (
            <label className="text-[13px] text-muted">
              Steps (empty: the model&apos;s own)
              <input name="steps" defaultValue={m.steps ?? ""} inputMode="numeric" className={`${input} mt-1 block w-full`} />
            </label>
          ) : (
            <label className="text-[13px] text-muted">
              Lengths in seconds
              <input name="lengths" defaultValue={m.lengths.join(", ")} required className={`${input} mt-1 block w-full`} />
            </label>
          )}
          <fieldset className="text-[13px] text-muted">
            <legend>Modes</legend>
            <span className="mt-1 flex flex-wrap gap-3">
              {(picture ? IMAGE_MODES : MENU_MODES).map((x) => (
                <label key={x} className="flex items-center gap-1.5 text-ink">
                  <input type="checkbox" name="modes" value={x} defaultChecked={m.modes.includes(x)} className={check} />
                  {MODE_NAME[x]}
                </label>
              ))}
            </span>
          </fieldset>
          {picture ? (
            <>
              <label className="text-[13px] text-muted">
                Quality (empty: none)
                <input name="quality" defaultValue={m.quality ?? ""} placeholder="high" className={`${input} mt-1 block w-full`} />
              </label>
              <label className="text-[13px] text-muted">
                Pictures an edit starts from, at most
                <select name="maxPictures" defaultValue={String(m.maxPictures ?? 2)} className={`${input} mt-1 block w-full`}>
                  <option value="1">1</option>
                  <option value="2">2</option>
                </select>
              </label>
            </>
          ) : (
            <fieldset className="text-[13px] text-muted">
              <legend>Resolutions</legend>
              <span className="mt-1 flex flex-wrap gap-3">
                {RESOLUTIONS.map((r) => (
                  <label key={r} className="flex items-center gap-1.5 text-ink">
                    <input type="checkbox" name="resolutions" value={r} defaultChecked={m.resolutions.includes(r)} className={check} />
                    {r}
                  </label>
                ))}
              </span>
            </fieldset>
          )}
          <label className="text-[13px] text-muted">
            Markup (empty: the price list&apos;s)
            <input name="markup" defaultValue={m.markup ?? ""} inputMode="decimal" placeholder="1.9" className={`${input} mt-1 block w-full`} />
          </label>
          <label className="text-[13px] text-muted">
            Highest price of one job, credits (empty: none)
            <input name="maxCredits" defaultValue={m.maxCredits ?? ""} inputMode="numeric" className={`${input} mt-1 block w-full`} />
          </label>
          <fieldset className="text-[13px] text-muted">
            <legend>Who sees it</legend>
            <span className="mt-1 flex flex-wrap gap-3">
              <label className="flex items-center gap-1.5 text-ink">
                <input type="radio" name="audience" value="admins" defaultChecked={m.audience === "admins"} className={check} />
                Admins only
              </label>
              <label className="flex items-center gap-1.5 text-ink">
                <input type="radio" name="audience" value="everyone" defaultChecked={m.audience === "everyone"} className={check} />
                Everyone
              </label>
            </span>
          </fieldset>
          <label className="flex items-center gap-1.5 self-end text-[13px] text-ink">
            <input type="checkbox" name="enabled" value="1" defaultChecked={m.enabled} className={check} />
            On
          </label>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button className="btn-primary px-4 py-2 text-sm">Save in the draft</button>
          </div>
        </form>
        <form action={removeMenuItem} className="mt-2">
          <input type="hidden" name="id" value={m.id} />
          <button className={dangerButton}>Take it off the menu (in the draft)</button>
        </form>
      </details>
    </li>
  );
}
