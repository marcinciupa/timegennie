"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { SITE } from "@/lib/legal";
import { initialOf } from "@/lib/nickname";
import { Logo } from "./Logo";
import { TabGlyph, type TabGlyphName } from "./tabIcons";
import { StardustStar } from "./Stardust";
import { CollectStardust } from "./CollectStardust";

// One picture's price (TimeGennie makes pictures only for now), from the app's public prices (never typed here): below
// it the balance shows as low. Asked once per page load and shared by every header.
let cheapest: Promise<number | null> | null = null;
// a failed answer is not kept (review round 3: one failed fetch hid "low" for the page's life)
const onePicture = () =>
  (cheapest ??= fetch("/api/public/pricing")
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => (typeof j?.items?.edit === "number" ? (j.items.edit as number) : null))
    .catch(() => null)
    .then((v) => {
      if (v === null) cheapest = null;
      return v;
    }));

function CurrencyBalance({ me }: { me: Me }) {
  const [least, setLeast] = useState<number | null>(null);
  useEffect(() => {
    void onePicture().then(setLeast);
  }, []);
  const low = least !== null && me.stardust < least;
  return (
    <Link
      href="/credits"
      aria-label={`${me.stardust} Moments. Get Moments`}
      title={[`Your Moments: ${me.stardust}`, me.freeStardustLeft > 0 ? `${me.freeStardustLeft} of it is today's free Moments` : null, "1 Moment = $0.01", low ? "Not enough for a picture: get more" : "Get more"].filter(Boolean).join("\n")}
      // always the currency's look; low: only the plus's square changes
      className="currency flex h-[32px] items-center gap-2 rounded-md pl-3 pr-1 text-sm font-semibold transition hover:brightness-105"
    >
      <StardustStar size={14} />
      {/* the amount and the word together, one space apart (Marcin 24.11.2026) */}
      <span>
        <span className="tabular-nums">{me.stardust.toLocaleString("en-US")}</span>
        <span className="max-sm:hidden"> Moments</span>
      </span>
      {/* the plus in a square of its own, concentric with the chip (12 less 4 = 8): white on the dark ink (Marcin,
          25.11.2026: easier to read); when low, the dark ink on the main button's neon yellow, where Moments is got */}
      <span aria-hidden="true" className={`flex h-6 w-6 items-center justify-center rounded-sm ${low ? "bg-cta text-accent-ink" : "bg-accent-ink text-white"}`}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M6 1.5v9M1.5 6h9" />
        </svg>
      </span>
    </Link>
  );
}
import type { Guest, Me } from "./useGenerations";
import { CampaignPreview } from "./CampaignPreview";
import { PromoBell } from "./PromoBell";
import { signOutAndForget } from "@/lib/personalStorage";
import { PRODUCT_TABS } from "@/lib/product";

// The places in the app, in the mobile app's order. Wide screens: text tabs in the top bar. Phones: a bottom tab bar,
// so every place is one thumb away and the top bar keeps room for the logo, the Moments and the account.
// Inspiration (Explore) first and My looks last; the product's own places in between (lib/product.ts PRODUCT_TABS).
// The way in (the first of PRODUCT_TABS, the raised tab on phones) stands in the MIDDLE of the phone's tab bar, as in
// Genniefer (Marcin, 25.11.2026): the other product places go around it. With Profile as the fifth tab on phones, two
// product places give Inspiration, <second>, <the way in>, My looks, Profile.
const WAY_IN = PRODUCT_TABS[0];
const OTHERS = PRODUCT_TABS.slice(1);
const BEFORE = OTHERS.slice(0, Math.ceil(OTHERS.length / 2));
const AFTER = OTHERS.slice(BEFORE.length);
const TABS: { href: string; label: string; glyph: TabGlyphName; desktop?: boolean; external?: boolean }[] = [
  { href: "/explore", label: "Exhibition", glyph: "constellation" },
  ...BEFORE,
  ...(WAY_IN ? [WAY_IN] : []),
  ...AFTER,
  { href: "/library", label: "My album", glyph: "library" },
];
// The phone bar always has five items (family rule, Marcin 30.11.2026): the places and the account; short of places,
// Blog takes the second one (the landing's /blog).
const BLOG = { href: `${process.env.NEXT_PUBLIC_SITE_URL || "https://timegennie.app"}/blog`, label: "Blog", glyph: "blog" as TabGlyphName, external: true };
const PHONE_PLACES = TABS.filter((t) => !t.desktop);
const PHONE_TABS = PHONE_PLACES.length + 1 < 5 ? [PHONE_PLACES[0], BLOG, ...PHONE_PLACES.slice(1)] : PHONE_PLACES;


// The product's places stand out (the first one of PRODUCT_TABS: the way in).
const LOUD = new Set(PRODUCT_TABS.slice(0, 1).map((t) => t.href));

const menuItem =
  "group flex min-h-11 w-full items-center gap-3 rounded-md px-2 text-left text-sm text-ink transition-colors hover:bg-raised focus-visible:bg-raised sm:min-h-10";

function MenuIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 text-muted transition-colors group-hover:text-ink group-focus-visible:text-ink"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

// The photo lies over the letter: the square is never empty while it loads, and a photo that fails leaves the letter.
// The letter is the nickname's when there is one, so it matches what shared pages show.
function AvatarFace({ me }: { me: Me }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [me.avatar]);
  return (
    <>
      {initialOf(me.nickname || me.email)}
      {me.avatar && !broken && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={me.avatar} alt="" onError={() => setBroken(true)} />
      )}
    </>
  );
}

// `tab`: the phone bar's fifth tab, Profile, as in the mobile app: the face and the label, and the menu opens upwards.
function AccountMenu({ me, tab = false, on = false, className = "" }: { me: Me; tab?: boolean; on?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const path = usePathname();
  // Opened from the keyboard: focus goes straight to the first choice. A mouse leaves it where it is.
  const focusFirst = useRef(false);
  const choices = () => [...(panel.current?.querySelectorAll<HTMLElement>("a[href], button") ?? [])];
  const ranOut = me.stardust === 0 && me.hadCredits;

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    if (focusFirst.current) choices()[0]?.focus();
    focusFirst.current = false;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      focusFirst.current = true;
      setOpen(true);
      return;
    }
    const all = choices();
    const at = all.indexOf(document.activeElement as HTMLElement);
    const last = all.length - 1;
    const to = ({ ArrowDown: at === last ? 0 : at + 1, ArrowUp: at <= 0 ? last : at - 1, Home: 0, End: last } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    all[to]?.focus();
  };

  return (
    <div
      ref={root}
      className={`relative shrink-0 ${className}`}
      onKeyDown={onKeyDown}
      onBlur={(e) => {
        // Tab past the last choice closes the menu. Clicking its text moves focus nowhere and leaves it open.
        if (e.relatedTarget && !root.current?.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        onClick={(e) => {
          focusFirst.current = !open && e.detail === 0;
          setOpen((x) => !x);
        }}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label="Account"
        className={tab ? `flex h-16 w-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${on || open ? "text-ink" : "text-muted"}` : "avatar flex h-[32px] w-[32px] items-center justify-center text-sm font-semibold"}
      >
        {tab ? (
          <>
            <TabPill on={on || open}>
              <span className="avatar flex h-6 w-6 items-center justify-center text-[11px] font-semibold">
                <AvatarFace me={me} />
              </span>
            </TabPill>
            Profile
          </>
        ) : (
          <AvatarFace me={me} />
        )}
      </button>
      {open && (
        <div
          ref={panel}
          id={panelId}
          role="group"
          aria-label="Account"
          onClick={(e) => {
            if ((e.target as Element).closest("a, button")) setOpen(false);
          }}
          className={`pop-in absolute z-40 max-h-[calc(100dvh-8.5rem)] ${tab ? "bottom-full right-4 mb-2" : "right-0 top-full mt-2"} w-[min(19.5rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl border border-line-strong bg-panel p-4 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)] md:max-h-[calc(100dvh-5rem)]`}
        >
          <div className="flex items-center gap-3 p-2">
            <span className="avatar avatar-lg flex h-11 w-11 shrink-0 items-center justify-center text-base font-semibold">
              <AvatarFace me={me} />
            </span>
            <div className="min-w-0">
              {(me.nickname || me.name) && <p className="truncate text-sm font-semibold">{me.nickname || me.name}</p>}
              <p className={`truncate ${me.nickname || me.name ? "text-xs text-muted" : "text-sm font-medium"}`} title={me.email ?? undefined}>
                {me.email}
              </p>
            </div>
          </div>

          {/* The Moments section of the mobile profile: the balance row, the free row, then the gold "Get Moments" pill. */}
          <div className="currency mt-1 rounded-xl p-3">
            <p className="flex items-center justify-between gap-3 text-[13px]">
              <span className="text-muted">Moments</span>
              <span className={`flex items-center gap-2 font-semibold tabular-nums ${ranOut ? "text-danger" : ""}`} title="1 Moment = $0.01">
                <StardustStar size={14} />
                {me.stardust.toLocaleString("en-US")} Moments
              </span>
            </p>
            {me.freeStardustPerDay > 0 && (
              <p className="mt-2 flex items-center justify-between gap-3 text-[13px]">
                <span className="text-muted">Free today</span>
                <span className="tabular-nums">
                  {me.freeStardustLeft} of {me.freeStardustPerDay} Moments
                </span>
              </p>
            )}
            <CollectStardust me={me} className="mt-3 w-full justify-center" />
          </div>

          <div className="mt-2">
            <Link href="/profile" className={menuItem}>
              <MenuIcon>
                <circle cx="10" cy="7" r="3.25" />
                <path d="M3.75 17.5c.9-3.4 3.3-5 6.25-5s5.35 1.6 6.25 5" />
              </MenuIcon>
              Profile
            </Link>
            <Link href="/payments" className={menuItem}>
              <MenuIcon>
                <path d="M5.5 2.5h9v15l-2.25-1.5L10 17.5 7.75 16 5.5 17.5v-15ZM8 6.5h4M8 9.5h4M8 12.5h2.5" />
              </MenuIcon>
              Payments and invoices
            </Link>
            <a href={`${SITE}/mcp`} className={menuItem}>
              <MenuIcon>
                <path d="M7 2.5v4M13 2.5v4M5 6.5h10v3a5 5 0 0 1-10 0v-3ZM10 14.5v3" />
              </MenuIcon>
              Use in Claude and ChatGPT
            </a>
            {me.isAdmin && (
              <Link href="/admin" className={menuItem}>
                <MenuIcon>
                  <path d="M3.5 6h7M14.5 6h2M3.5 14h2M9.5 14h7" />
                  <circle cx="12.5" cy="6" r="2" />
                  <circle cx="7.5" cy="14" r="2" />
                </MenuIcon>
                Admin
              </Link>
            )}
          </div>
          <div className="mt-2 border-t border-line pt-1">
            <button type="button" onClick={() => void signOutAndForget({ callbackUrl: "/login" })} className={menuItem}>
              <MenuIcon>
                <path d="M8 3.5H5.5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2H8M12.5 6.5 16 10l-3.5 3.5M16 10H8" />
              </MenuIcon>
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// The mobile tab bar's active marker: a pill behind the icon, in the same select colour as the active wide-screen tab.
function TabPill({ on, children }: { on: boolean; children: React.ReactNode }) {
  return <span className={`flex h-8 w-16 items-center justify-center rounded-md transition-colors ${on ? "bg-select text-select-ink" : ""}`}>{children}</span>;
}

/** `tools`: a page's own icon buttons, next to the light/dark switch */
export function Header({ me, guest, tools }: { me: Me | null; guest?: Guest | null; onBuy?: () => void; tools?: React.ReactNode }) {
  const path = usePathname();
  const isOn = (href: string) => path === href || path.startsWith(`${href}/`);
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line/70 bg-bg/80 backdrop-blur-md">
        {/* As NitroGennie's header (Marcin, 23.11.2026): the logo on the left, the tabs in the middle of the bar, your
            Moments and account on the right. From 768 px a three-column grid keeps the tabs centred. */}
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-3 sm:gap-4 md:grid md:grid-cols-[1fr_auto_1fr]">
          <Link href="/" aria-label="TimeGennie home" className="inline-flex shrink-0 items-center justify-self-start pointer-coarse:min-h-11">
            <Logo height={26} compact />
          </Link>
          {/* First-level tabs as in the mobile app's bar: icon and label in a tinted pill, the active one in the brand violet. */}
          <nav aria-label="Main" className="hidden min-w-0 items-center justify-center gap-2 md:flex">
            {TABS.map((t) => {
              const on = isOn(t.href);
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  aria-current={on ? "page" : undefined}
                  className={`flex h-[32px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-4 text-sm font-semibold transition ${
                    LOUD.has(t.href)
                      ? /* Create: on its page the filled gradient with dark ink and the strong glow; elsewhere no fill,
                           the label and the star drawn in the gradient (Marcin, 09.11.2026); both in the yellow of the main button (13.11.2026) */
                        on
                          ? "bg-[image:var(--gradient-cta)] text-accent-ink hover:brightness-110"
                          : "hover:bg-raised/60 [&>span]:bg-[image:var(--gradient-cta)] [&>span]:bg-clip-text [&>span]:text-transparent"
                      : on
                        ? "bg-select text-select-ink"
                        : "text-muted hover:bg-raised/60 hover:text-ink"
                  }`}
                >
                  <TabGlyph name={t.glyph} size={18} gradient={LOUD.has(t.href) && !on} />
                  <span>{t.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-2 justify-self-end sm:gap-3">
            <CampaignPreview />
            <PromoBell className="md:hidden" />
            {tools}
            {guest && (
              // phones sign in from the tab bar, where the Profile tab sits once signed in (Marcin, 30.11.2026: not twice)
              <Link href={`/login?callbackUrl=${encodeURIComponent(path)}`} className="btn-light max-md:!hidden">
                Sign in
              </Link>
            )}
            {/* One control (Marcin, 24.11.2026): the star, the balance (with today's free Moments) and a plus in a square of
                its own, all leading to Get Moments. When the balance can't pay for the cheapest video it wears the yellow of
                the main button and its glow, so it is found when it is needed. */}
            {me && (
              <CurrencyBalance me={me} />
            )}
            {/* Phones reach the account from the Profile tab in the bottom bar. */}
            {me && <AccountMenu me={me} className="hidden md:block" />}
          </div>
        </div>
      </header>

      {/* As the mobile app's bar (TabBar.tsx): Inspiration, the product's places, My looks, Profile.
          The active tab wears a pill behind its icon. */}
      {/* as many columns as items: the tabs and the account, five with Blog (the family's five-item rule) */}
      <nav aria-label="Main" className="tabbar fixed inset-x-0 bottom-0 z-30 grid border-t border-line/70 bg-bg/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden" style={{ gridTemplateColumns: `repeat(${PHONE_TABS.length + 1}, minmax(0, 1fr))` }}>
        {PHONE_TABS.map((t) => {
          const on = isOn(t.href);
          return (
            <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined} className={`relative flex h-16 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${LOUD.has(t.href) ? "font-semibold text-accent-ink" : on ? "text-ink" : "text-muted"}`}>
              {LOUD.has(t.href) ? (
                <>
                  {/* the way in stands on the timeline playhead's lower arrow (Marcin, 01.12.2026): a 56 px pentagon in the
                      playhead's color pointing up, its shoulders on the bar's top edge and its point 18 px over the bar on
                      the timeline, running down to the screen's bottom edge; the icon and the label stay level with the
                      other tabs' */}
                  <span aria-hidden="true" className="absolute -top-[18px] bottom-[calc(-1*env(safe-area-inset-bottom))] left-1/2 w-14 -translate-x-1/2 bg-brand" style={{ clipPath: "polygon(50% 0, 100% 18px, 100% 100%, 0 100%, 0 18px)" }} />
                  <span className="relative flex h-8 w-16 items-center justify-center">
                    <TabGlyph name={t.glyph} size={22} />
                  </span>
                </>
              ) : (
                <TabPill on={on}>
                  <TabGlyph name={t.glyph} size={22} />
                </TabPill>
              )}
              <span className="relative">{t.label}</span>
            </Link>
          );
        })}
        {me ? (
          <AccountMenu me={me} tab on={isOn("/profile") || isOn("/payments")} />
        ) : (
          <Link
            href={guest ? `/login?callbackUrl=${encodeURIComponent(path)}` : "/profile"}
            className="flex h-16 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted"
          >
            <TabPill on={false}>
              <span className="avatar h-6 w-6" aria-hidden="true" />
            </TabPill>
            {guest ? "Sign in" : "Profile"}
          </Link>
        )}
      </nav>
    </>
  );
}
