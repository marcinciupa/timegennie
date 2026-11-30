"use client";

import { usePathname } from "next/navigation";
import { TabBar, TabIcon } from "@/components/TabBar";

// Sections of the admin panel as the same second-level tab bar Create uses for its modes. Grouped as Patryk
// grouped them (People, Money, Product, Safety, Control); the groups only set the order here.
const I: Record<string, React.ReactNode> = {
  home: <path d="M3 9.5 10 4l7 5.5V16a.5.5 0 0 1-.5.5h-4v-5h-5v5h-4A.5.5 0 0 1 3 16z" />,
  users: <path d="M7.5 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5 7c0-2.8 2.2-5 5-5s5 2.2 5 5m2-7.5a2.5 2.5 0 1 0 0-5m2 12c0-2.2-1.1-4-2.9-4.7" />,
  card: <path d="M2.5 5.5h15v9h-15zM2.5 8.5h15M5.5 12h3" />,
  ticket: <path d="M2.5 7V5h15v2a2 2 0 0 0 0 4v2h-15v-2a2 2 0 0 0 0-4ZM12 5v8" />,
  film: <path d="M3 3.5h14v13H3zM6 3.5v13M14 3.5v13M3 7.5h3m-3 5h3m8-5h3m-3 5h3" />,
  spark: <path d="M10 2.5v4m0 7v4M2.5 10h4m7 0h4M5 5l2.5 2.5m5 5L15 15m0-10-2.5 2.5m-5 5L5 15" />,
  flag: <path d="M4.5 17.5V3m0 .5h10.5l-2.5 3.5 2.5 3.5H4.5" />,
  pulse: <path d="M2 10h3.5l2-5 4 10 2-5H18" />,
  // 16 px drawings from the grouped nav, scaled to the 20 px box.
  chip: <g transform="scale(1.25)"><path d="M4.5 4.5h7v7h-7zM6.5 2v2.5m3-2.5v2.5m-3 7V14m3-2.5V14M2 6.5h2.5M2 9.5h2.5m7-3H14m-2.5 3H14" /></g>,
  tag: <g transform="scale(1.25)"><path d="M2.5 2.5h5l6 6-5 5-6-6zM5.5 5.5v.01" /></g>,
  key: <g transform="scale(1.25)"><path d="M10 2.5a3.5 3.5 0 1 1-2.8 5.6L3 12.3V14H1.5v-2l4.7-4.6A3.5 3.5 0 0 1 10 2.5ZM11 5v.01" /></g>,
  list: <g transform="scale(1.25)"><path d="M5 4h9M5 8h9M5 12h9M2 4v.01M2 8v.01M2 12v.01" /></g>,
  mail: <g transform="scale(1.25)"><path d="M2 3.5h12v9H2zM2.5 4 8 8.5 13.5 4" /></g>,
  trend: <g transform="scale(1.25)"><path d="M2 11.5 6 7.5l2.5 2.5 5-5.5M10.5 4.5h3v3" /></g>,
};

const GROUPS: { label: string | null; items: { href: string; label: string; icon: keyof typeof I }[] }[] = [
  { label: null, items: [{ href: "/admin", label: "Dashboard", icon: "home" }] },
  {
    label: "People",
    items: [
      { href: "/admin/users", label: "Users", icon: "users" },
      { href: "/admin/emails", label: "Emails", icon: "mail" },
    ],
  },
  {
    label: "Money",
    items: [
      { href: "/admin/payments", label: "Payments", icon: "card" },
      { href: "/admin/codes", label: "Codes", icon: "ticket" },
      { href: "/admin/pricing", label: "Pricing", icon: "tag" },
      { href: "/admin/watch", label: "Price watch", icon: "trend" },
    ],
  },
  {
    label: "Product",
    items: [
      { href: "/admin/generations", label: "Generations", icon: "film" },
      { href: "/admin/effects", label: "Effects", icon: "spark" },
      { href: "/admin/models", label: "Models", icon: "chip" },
    ],
  },
  { label: "Safety", items: [{ href: "/admin/reports", label: "Reports", icon: "flag" }] },
  {
    label: "Control",
    items: [
      { href: "/admin/system", label: "System", icon: "pulse" },
      { href: "/admin/log", label: "Action log", icon: "list" },
      { href: "/admin/keys", label: "API keys", icon: "key" },
    ],
  },
];
const ITEMS = GROUPS.flatMap((g) => g.items);

export function AdminNav({ alert, reports = 0, watch }: { alert?: boolean; reports?: number; watch?: boolean }) {
  const path = usePathname();
  const active = ITEMS.find((i) => (i.href === "/admin" ? path === "/admin" : path.startsWith(i.href)))?.href ?? "/admin";
  return (
    <TabBar
      label="Admin sections"
      value={active}
      items={ITEMS.map((i) => ({
        id: i.href,
        href: i.href,
        label: i.label,
        icon: <TabIcon>{I[i.icon]}</TabIcon>,
        badge:
          (i.href === "/admin/system" && alert) || (i.href === "/admin/watch" && watch) ? (
            <span className="h-2 w-2 rounded-full bg-danger" aria-label="needs attention" />
          ) : i.href === "/admin/reports" && reports > 0 ? (
            <span className="rounded-full bg-danger/15 px-2 text-xs tabular-nums text-danger" aria-label={`${reports} open`}>
              {reports}
            </span>
          ) : undefined,
      }))}
    />
  );
}
