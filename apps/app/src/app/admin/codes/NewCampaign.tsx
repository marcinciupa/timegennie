"use client";

import { useEffect, useRef, useState } from "react";
import { createCampaign } from "../actions";
import { GoogleConfirm } from "../GoogleConfirm";
import { input } from "../ui";
import { RewardFields } from "./RewardFields";

// "New campaign" opens a side sheet; the list of campaigns stays the page.
export function NewCampaign({ openOnLoad = false, error, ask = null, email = "" }: { openOnLoad?: boolean; error?: string; ask?: "code" | "google" | null; email?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(openOnLoad);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-primary">
        New campaign
      </button>
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === ref.current && setOpen(false)}
        className="sheet m-0 ml-auto h-dvh max-h-none w-[min(520px,100vw)] max-w-none overflow-y-auto border-l border-line bg-panel p-0 text-ink backdrop:bg-black/60 backdrop:backdrop-blur-[2px]"
      >
        <form action={createCampaign} className="flex min-h-full flex-col">
          <div className="flex items-center justify-between border-b border-line/70 px-6 py-4">
            <h2 className="text-lg font-semibold">New campaign</h2>
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost btn-icon text-muted" aria-label="Close">
              ✕
            </button>
          </div>
          <div className="flex-1 space-y-6 px-6 py-6">
            {error && <p role="alert" className="rounded-lg border border-danger/40 bg-danger/[0.08] px-4 py-2 text-sm">{error}</p>}
            <label className="block text-[13px] text-muted">
              Name, only admins see it
              <input name="name" required placeholder="Discord, September" className={`${input} mt-2 block w-full`} />
            </label>
            <RewardFields />
            <div className="space-y-3">
              <label className="block text-[13px] text-muted">
                Works until, optional
                <input name="expiresAt" type="date" className={`${input} mt-2 block`} />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input name="newAccountsOnly" type="checkbox" className="h-4 w-4 accent-accent" />
                Only for accounts created from now on
              </label>
            </div>
            <p className="rounded-lg bg-bg px-4 py-3 text-[13px] text-muted">Each account can use one code from a campaign, so nobody collects a whole batch.</p>
          </div>
          <div className="sticky bottom-0 flex justify-end gap-2 border-t border-line/70 bg-panel px-6 py-4">
            {ask === "google" && <GoogleConfirm email={email} className="btn-ghost mr-auto" />}
            {ask === "code" && <input name="code" required aria-label="Code from your app" inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" placeholder="Code from your app" className={`${input} mr-auto w-44`} />}
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost">
              Cancel
            </button>
            <button className="btn-primary">Create codes</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
