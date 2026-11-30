"use client";

import Link from "next/link";
import { Fragment, type ReactNode } from "react";

// Second-level tabs, the same element on every first-level tab (Create's mode bar is the reference):
// a row of rounded-md (12 px) tabs with an optional 20 px line icon, no outer panel; the active one an accent-tinted
// pill with accent text, the header tabs' style in the second color. Tabs are buttons (onSelect) or links (href).
export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: ReactNode;
  badge?: ReactNode;
  href?: string;
  /** A link that changes a view of the same page (filters): the page keeps its scroll position. */
  keepScroll?: boolean;
  /** A vertical line before this tab: a second group in the same row. */
  separatorBefore?: boolean;
}

export function TabIcon({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  );
}

export function TabBar<T extends string>({
  items,
  value,
  onSelect,
  label,
  size = "md",
}: {
  items: TabItem<T>[];
  value: T;
  onSelect?: (id: T) => void;
  label: string;
  /** md = Create's mode bar; sm = the same shape, tighter, for filters. */
  size?: "md" | "sm";
}) {
  // md = 38 px tall (between the 32 px header tabs and the primary buttons); sm keeps its padding for filters.
  const pad = size === "md" ? "h-[38px] gap-2 px-4 text-[15px]" : "gap-2 px-4 py-2 text-sm";
  return (
    <nav aria-label={label} className="scrollbar-none -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div role="tablist" className="flex min-w-max gap-2">
        {items.map((t) => {
          const on = t.id === value;
          // The header's tab style (a tinted pill with the text in the same color), in the accent blue so the two levels read apart.
          const cls = `flex items-center rounded-md ${pad} text-left font-semibold transition ${
            on ? "bg-select text-select-ink" : "text-muted hover:bg-raised/60 hover:text-ink"
          }`;
          const body = (
            <>
              {t.icon && <span className="flex shrink-0">{t.icon}</span>}
              <span>{t.label}</span>
              {t.badge}
            </>
          );
          const tab = t.href ? (
            <Link key={t.id} href={t.href} scroll={t.keepScroll ? false : undefined} role="tab" aria-selected={on} aria-current={on ? "page" : undefined} className={cls}>
              {body}
            </Link>
          ) : (
            <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => onSelect?.(t.id)} className={cls}>
              {body}
            </button>
          );
          if (!t.separatorBefore) return tab;
          return (
            <Fragment key={t.id}>
              <span role="separator" aria-orientation="vertical" className="mx-2 my-1 w-px shrink-0 self-stretch bg-line-strong" />
              {tab}
            </Fragment>
          );
        })}
      </div>
    </nav>
  );
}

/** The strip under the header that holds a TabBar, as on Create: sticky, blurred, full width. */
export function TabStrip({ children }: { children: ReactNode }) {
  return (
    <div className="sticky top-16 z-20 border-b border-line/70 bg-bg/85 backdrop-blur-md">
      <div className="mx-auto max-w-[1400px] px-4 py-3 sm:px-6">{children}</div>
    </div>
  );
}
