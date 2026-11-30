"use client";
// The dev-only campaign switcher in the header (Marcin, 30.11.2026): pick a campaign's day and the whole app shows it.
// Never in a production build (lib/seasonPreview.ts).
import { useEffect, useState } from "react";
import { PREVIEW_COOKIE, PREVIEW_DAYS, PREVIEW_ON } from "@/lib/seasonPreview";

export function CampaignPreview() {
  const [value, setValue] = useState<string>("today");
  useEffect(() => {
    const m = new RegExp(`(?:^|; )${PREVIEW_COOKIE}=([^;]+)`).exec(document.cookie);
    const d = PREVIEW_DAYS.find((x) => x.date === m?.[1]);
    if (d) setValue(d.id);
  }, []);
  if (!PREVIEW_ON) return null;
  const pick = (id: string) => {
    const d = PREVIEW_DAYS.find((x) => x.id === id);
    document.cookie = d?.date ? `${PREVIEW_COOKIE}=${d.date}; path=/; samesite=lax` : `${PREVIEW_COOKIE}=; path=/; max-age=0`;
    location.reload();
  };
  return (
    <label className="hidden items-center gap-1.5 rounded-full border border-dashed border-line-strong px-2 py-1 text-[11px] font-semibold text-muted lg:inline-flex" title="Development only: preview a campaign's day">
      DEV
      <select value={value} onChange={(e) => pick(e.target.value)} aria-label="Preview a campaign" className="bg-transparent text-ink outline-none">
        {([["stage", "On the stage"], ["none", "No campaign"], ["off", "Off the stage"]] as const).map(([row, title]) => (
          <optgroup key={row} label={title} className="bg-raised">
            {PREVIEW_DAYS.filter((d) => d.row === row).map((d) => (
              <option key={d.id} value={d.id} className="bg-raised">
                {d.label}
                {d.has && !d.has.length ? " (nothing yet)" : ""}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}
