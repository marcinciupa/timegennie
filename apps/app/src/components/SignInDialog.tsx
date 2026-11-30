"use client";

import { useEffect, useRef } from "react";
import { LoginForm } from "@/app/login/LoginForm";
import type { Guest } from "./useGenerations";

// The forms are open to visitors. This appears over the form when they press Create or add a photo, so what they typed stays in view.
// `kept`: what the visitor would otherwise fear to lose. The forms say "What you typed stays here."; a page with
// nothing typed (a heart on Explore) passes its own words, or an empty string for none.
// `next`: where sign-in comes back to, when the page's path alone would lose something (Explore's open clip).
export function SignInDialog({ title, guest, onClose, kept = "What you typed stays here.", next }: { title: string | null; guest: Guest | null; onClose: () => void; kept?: string; next?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const open = title !== null && !!guest; // closes by itself once a sign-in from another tab is noticed
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      // A keyboard user can type right away. On a phone the keyboard would cover the choice between Google and email, so focus stays on the title.
      d.querySelector<HTMLElement>(window.matchMedia("(pointer: coarse)").matches ? "#sign-in-title" : "#email")?.focus();
    }
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="sign-in-title"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(26rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl border border-line-strong bg-panel p-0 text-ink backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      {open && (
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 id="sign-in-title" tabIndex={-1} className="text-xl tracking-tight [&:focus-visible]:outline-none">
              {title}
            </h2>
            <button type="button" onClick={onClose} className="btn-ghost btn-icon shrink-0 text-muted" aria-label="Close">
              ✕
            </button>
          </div>
          <p className="mt-2 text-sm text-muted">
            {kept ? `${kept} ` : ""}New to TimeGennie? This creates your account, with one free picture every day.
          </p>
          <LoginForm compact google={guest.google} devLinks={guest.devLinks} next={next ?? window.location.pathname} />
        </div>
      )}
    </dialog>
  );
}
