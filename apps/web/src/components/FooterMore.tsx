"use client";

import { useState, type ReactNode } from "react";

// The footer's long list (every other effect by category, under the featured ones): open on wide screens, one tap away
// on phones. It stays in the page either way, so search engines still find every effect from every page.
// An identical copy of apps/app/src/components/FooterMore.tsx.
export function FooterMore({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-8">
      <h2 className="font-sans text-sm font-semibold text-ink max-md:hidden">{label}</h2>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-11 w-full items-center justify-between text-left text-sm font-medium text-ink md:hidden"
      >
        {label}
        <span aria-hidden="true" className="text-lg leading-none text-muted">
          {open ? "−" : "+"}
        </span>
      </button>
      <div className={`mt-4 ${open ? "" : "max-md:hidden"}`}>{children}</div>
    </div>
  );
}
