"use client";

// The landing's main links below 1024 px (low-resolution review, 30.11.2026: the nav simply vanished there, against the
// family rule "short of room: an icon, not a hidden button"). One 44 px icon button that opens the same four links in a
// small panel; a link, Esc or a tap outside closes it, and the focus goes back to the button.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { List, X } from "@phosphor-icons/react/dist/ssr";

export function NavMenu({ links }: { links: { label: string; href: string; site: boolean }[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      btn.current?.focus();
    };
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);
  const item = "flex min-h-11 items-center rounded-sm px-3 text-[15px] font-medium text-ink hover:bg-raised";
  return (
    <div ref={box} className="relative">
      <button
        ref={btn}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Menu"
        title="Menu"
        className="inline-flex h-11 w-11 items-center justify-center rounded-md text-ink hover:bg-raised"
      >
        {open ? <X size={22} weight="light" aria-hidden="true" /> : <List size={22} weight="light" aria-hidden="true" />}
      </button>
      {open && (
        <nav aria-label="Main" className="absolute left-0 top-full z-40 mt-2 w-56 rounded-lg border border-line bg-panel p-1.5 shadow-xl">
          {links.map((l) =>
            l.site ? (
              <Link key={l.label} href={l.href} onClick={() => setOpen(false)} className={item}>
                {l.label}
              </Link>
            ) : (
              <a key={l.label} href={l.href} className={item}>
                {l.label}
              </a>
            ),
          )}
        </nav>
      )}
    </div>
  );
}
