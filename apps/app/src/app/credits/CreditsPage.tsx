"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { Stardust } from "@/components/Stardust";
import { CollectStardust } from "@/components/CollectStardust";
import { useGenerations } from "@/components/useGenerations";
import { AppFooter } from "@/components/AppFooter";
import { legalUrl } from "@/lib/legal";
import { WITHDRAWAL_TEXT, creditsFor, type PackPick } from "@/lib/packs";
import type { PublicPricing } from "@/components/usePublicPricing";
import { HOME } from "@/lib/home";

// Buy credits: pick a pack, see what it turns into, check out.
// All the numbers come from the Pricing page in the admin panel, and the server charges from the same place.

// Custom amount bonus: the tiers from the Pricing page (admin), the same ladder the packs follow. Whole percents.
const bonusFor = (usd: number, p: PublicPricing) => p.customTiers.filter((x) => usd >= x.fromUsd).reduce((b, x) => Math.max(b, x.percent), 0);

const faqOf = (p: PublicPricing) => [
  ["Does Moments expire?", `Moments stays on your account for ${p.validityMonths} months from the top-up. We use the ones that expire first and email you before any expire.`],
  ["What if a video fails?", "You get the Moments back automatically. You only pay for videos that finish."],
  ["Are images still free?", "Yes. Every day you get free Moments for images, whether you topped up or not."],
  ["Can I pay monthly instead?", "A monthly plan is coming as a second option at checkout. For now every pack is a one-time top-up."],
];

export function CreditsPage({
  balance,
  history,
  expiry,
  checkoutOpen,
  testMode,
  notice,
  bought,
  initialPick,
  pricing,
  hasPayments,
}: {
  balance: number;
  hasPayments: boolean;
  history: { id: string; label: string; amount: number; at: string }[];
  expiry: { credits: number; at: string } | null;
  checkoutOpen: boolean;
  testMode: boolean;
  notice: "done" | "pending" | "cancelled" | null;
  bought?: { credits: number; bonus: number; expires: string | null; invoice: boolean };
  initialPick: PackPick;
  pricing: PublicPricing;
}) {
  const { me, setMe } = useGenerations();
  const PACKS = pricing.packs;
  const MIN_USD = pricing.customMinUsd;
  const MAX_USD = pricing.customMaxUsd;
  const FAQ = faqOf(pricing);
  // The first option is the rewarded ad: free Moments, no checkout.
  const [pick, setPick] = useState<PackPick | "ad">(initialPick);
  const [custom, setCustom] = useState("100");
  // EU right of withdrawal (Directive 2011/83 art. 16(m)): credits are delivered at once, so the buyer must ask for that
  // and acknowledge losing the 14-day right before paying. Unticked by default; checkout stays closed without it.
  // The server stores the tick (time + text + Terms version) with the payment and the receipt email repeats it.
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  // Back button from Stripe's page restores this page as it was left.
  useEffect(() => {
    const reset = () => setBusy(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  const customUsd = Math.min(MAX_USD, Math.max(0, Math.floor(Number(custom) || 0)));
  const customOk = customUsd >= MIN_USD;
  const ad = me?.adReward ?? { amount: 5, left: 0, perDay: 4, dev: false };
  const pack =
    pick === "custom"
      ? { usd: customUsd, credits: customOk ? creditsFor(customUsd, pricing) : 0 }
      : pick === "ad"
        ? { usd: 0, credits: ad.amount }
        : (PACKS.find((p) => p.id === pick) ?? PACKS[0]);
  const pocket = me?.stardust ?? balance;
  // Balance after adds the pack to the same pocket the page shows, so 10 + 2,750 reads 2,760.
  const after = pocket + pack.credits;
  const freeLeft = me?.freeStardustLeft ?? 0;

  async function pay() {
    setBusy(true);
    setPayError(null);
    const r = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pick, customUsd, agree }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.url) {
      setBusy(false);
      return setPayError(j.error ?? "Something went wrong. You have not been charged. Try again.");
    }
    window.location.assign(j.url);
  }

  return (
    <>
      <Header me={me} onBuy={() => {}} />
      <main className="mx-auto max-w-[1200px] px-4 pb-24 pt-4 sm:px-6">

        {/* Back from paying: the one moment on this page that should be impossible to miss (Patryk 10.11). */}
        {notice === "done" ? (
          <PaidNotice bought={bought} balance={me?.credits ?? balance} />
        ) : (
          notice && (
            <p role="status" className="mt-4 rounded-xl bg-panel p-4 text-sm text-muted">
              {notice === "pending" && "We are waiting for your bank to confirm the payment. Your Moments appears here as soon as it does, and we will email you."}
              {notice === "cancelled" && "Checkout cancelled. You have not been charged."}
            </p>
          )
        )}

        <div className="mt-4">
          <div className="min-w-0">
            <div className="grid gap-3 lg:grid-cols-2 lg:items-center">
              <h1 className="page-title">Get Moments</h1>
              <p className="text-muted lg:justify-self-end lg:max-w-md">One Moments is one cent. Every day starts with free Moments, you can collect more by watching ads, and every video shows its price before you create it.</p>
            </div>

            {/* Packs */}
            {/* The five ways to get Moments, full width, right under the heading. Phones: two a row as in the mobile app,
                the custom amount across both. */}
            <div role="radiogroup" aria-label="Ways to get Moments" className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-5">
              {/* First option: watch an ad. Free, a few times a day. */}
              <button
                role="radio"
                aria-checked={pick === "ad"}
                onClick={() => setPick("ad")}
                className={`relative flex h-[168px] flex-col rounded-3xl p-4 pt-6 text-left transition ${
                  pick === "ad" ? "currency ring-2 ring-cta" : "currency hover:brightness-105"
                }`}
              >
                <span className="absolute -top-2.5 left-5 rounded-full bg-gold px-2 py-0.5 text-[11px] font-semibold text-accent-ink">Free</span>
                <span className="flex h-12 items-center justify-between">
                  <span className="text-h2">Watch an ad</span>
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${pick === "ad" ? "border-gold" : "border-line-strong"}`} aria-hidden="true">
                    {pick === "ad" && <span className="h-2.5 w-2.5 rounded-full bg-gold" />}
                  </span>
                </span>
                <span className="mt-auto block pt-2 text-lg font-medium tabular-nums">
                  +<Stardust n={ad.amount} size={14} />
                </span>
                <span className="mt-0.5 block text-sm text-muted">{`Up to ${ad.perDay} times a day`}</span>
              </button>
              {PACKS.map((p) => {
                const on = p.id === pick;
                return (
                  <button
                    key={p.id}
                    role="radio"
                    aria-checked={on}
                    onClick={() => setPick(p.id)}
                    className={`relative flex h-[168px] flex-col rounded-3xl p-4 pt-6 text-left transition ${
                      on
                        ? "currency ring-2 ring-cta"
                        : "currency hover:brightness-105"
                    }`}
                  >
                    {p.tag && (
                      <span className="absolute -top-2.5 left-5 rounded-full bg-[image:var(--gradient)] px-2 py-0.5 text-[11px] font-semibold text-accent-ink">
                        {p.tag}
                      </span>
                    )}
                    <span className="flex h-12 items-center justify-between">
                      <span className="text-hero-title tabular-nums">${p.usd}</span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${on ? "border-accent" : "border-line-strong"}`}
                        aria-hidden="true"
                      >
                        {on && <span className="h-2.5 w-2.5 rounded-full bg-accent" />}
                      </span>
                    </span>
                    <span className="mt-auto block pt-2 text-lg font-medium tabular-nums"><Stardust n={p.credits} size={14} /></span>
                    <span className={`mt-0.5 block text-sm ${p.extra ? "text-accent" : "text-muted"}`}>{p.extra ?? "Good for trying things out"}</span>
                  </button>
                );
              })}
              <div
                role="radio"
                aria-checked={pick === "custom"}
                tabIndex={0}
                onClick={() => setPick("custom")}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setPick("custom")}
                className={`col-span-2 flex h-[168px] cursor-pointer flex-col rounded-3xl sm:col-span-1 p-4 pt-6 text-left outline-none transition ${
                  pick === "custom"
                    ? "currency ring-2 ring-cta"
                    : "currency hover:brightness-105"
                }`}
              >
                {/* The amount field sits where the price sits on the other tiles; "Custom" goes under it. */}
                <span className="flex h-12 items-center justify-between gap-3">
                  <label className="flex h-12 min-w-0 flex-1 items-center gap-1 rounded-lg bg-bg px-3">
                    <span className="text-hero-title tracking-tight text-ink">$</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={MIN_USD}
                      max={MAX_USD}
                      value={custom}
                      onFocus={() => setPick("custom")}
                      onChange={(e) => setCustom(e.target.value)}
                      aria-label="Custom amount in dollars"
                      className="w-full min-w-0 bg-transparent text-hero-title tabular-nums tracking-tight no-ring [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                  </label>
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${pick === "custom" ? "border-accent" : "border-line-strong"}`} aria-hidden="true">
                    {pick === "custom" && <span className="h-2.5 w-2.5 rounded-full bg-accent" />}
                  </span>
                </span>
                <span className={`mt-auto block pt-2 text-lg font-medium tabular-nums ${customOk ? "" : "text-danger"}`}>
                  {customOk ? <Stardust n={creditsFor(customUsd, pricing)} /> : `From $${MIN_USD}`}
                </span>
                {/* The bonus tier for this amount, in the same place and words as on the packs. */}
                <span className={`mt-0.5 block text-sm ${customOk && bonusFor(customUsd, pricing) > 0 ? "text-accent" : "text-muted"}`}>
                  {!customOk
                    ? `Up to $${MAX_USD}`
                    : bonusFor(customUsd, pricing) > 0
                      ? `+${bonusFor(customUsd, pricing)}% extra`
                      : `+${pricing.customTiers[0]?.percent ?? 10}% extra from $${pricing.customTiers[0]?.fromUsd ?? 25}`}
                </span>
              </div>
            </div>


          </div>

          {/* Summary: four labelled numbers and the button, in a box. */}
          <div className="mt-3">
            <div className="rounded-3xl bg-raised p-4">
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted">Your balance</p>
                  <p className="mt-1 text-h1 tabular-nums"><Stardust n={pocket} size={16} /></p>
                  {expiry && (
                    <p className="mt-1 text-xs text-muted">
                      {expiry.credits.toLocaleString("en-US")} expire on {expiry.at}
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted">{pick === "ad" ? "You collect" : "You get"}</p>
                  <p className="mt-1 text-h1 tabular-nums">{pick === "ad" ? "+" : ""}<Stardust n={pack.credits} size={16} /></p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted">Balance after</p>
                  <p className="mt-1 text-h1 tabular-nums"><Stardust n={pick === "ad" ? pocket + ad.amount : after} size={16} /></p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted">{pick === "ad" ? "Ads left today" : "Price"}</p>
                  <p className="mt-1 text-h1 tabular-nums">{pick === "ad" ? `${ad.left} of ${ad.perDay}` : pack.credits ? `$${pack.usd.toFixed(2)}` : `From $${MIN_USD}`}</p>
                </div>
                <div className="self-end">
                  {pick === "ad" ? (
                    <CollectStardust size="lg" hint={false} me={me} onCollected={(balance) => me && setMe({ ...me, credits: balance, stardust: balance + me.freeStardustLeft, adReward: { ...me.adReward, left: me.adReward.left - 1 } })} />
                  ) : (
                    <button onClick={pay} disabled={!checkoutOpen || !agree || !pack.credits || busy} className="btn-primary btn-lg">
                      {!pack.credits ? `Enter at least $${MIN_USD}` : busy ? "Opening checkout…" : `Pay $${pack.usd} for ${pack.credits.toLocaleString("en-US")} Moments`}
                    </button>
                  )}
                </div>
              </div>
              {pick !== "ad" && (
                /* EU right of withdrawal: Moments is delivered at once, so the buyer asks for that and gives up the 14-day right. */
                <label className="mt-4 flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-muted">
                  <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[var(--color-cta)]" />
                  <span>
                    {WITHDRAWAL_TEXT}{" "}
                    <a href={`${legalUrl("terms")}#your-right-of-withdrawal`} target="_blank" rel="noopener" className="text-ink underline decoration-line-strong underline-offset-2 hover:text-accent">
                      What this means
                    </a>
                  </span>
                </label>
              )}
              {pick !== "ad" && checkoutOpen && !agree && pack.credits > 0 && <p className="mt-2 text-xs text-muted">Tick the box above to continue.</p>}
              {payError && (
                <p role="alert" className="mt-2 text-sm text-danger">
                  {payError}
                </p>
              )}
              {/* One line of small print: the admin-only Stripe note on the left, the note about this choice on the right. */}
              <p className="mt-3 flex items-baseline justify-between gap-4 text-xs">
                {testMode && <span className="shrink-0 text-danger">Stripe test mode, visible to admins only. Use card 4242 4242 4242 4242.</span>}
                <span className="ml-auto truncate text-right text-faint">
                  {pick === "ad"
                    ? ad.dev
                      ? "Simulated in development, real ads come with the TimeGennie app."
                      : "Rewarded ads play in the TimeGennie app, your Moments is the same on the web and in the app."
                    : checkoutOpen
                      ? "One-time top-up. Prices include any VAT due. Card payments through Stripe, every payment comes with an invoice."
                      : "One-time top-up, checkout opens soon with Stripe, VAT added where it applies."}
                </span>
              </p>
            </div>

            <div className="mt-16 space-y-12">
            <RedeemCode onRedeemed={(balance) => me && setMe({ ...me, credits: balance, stardust: balance + me.freeStardustLeft })} />

            {(history.length > 0 || hasPayments) && (
              <div className="border-t border-line pt-8">
                <p className="text-h2">Recent activity</p>
                {history.length > 0 && (
                  <ul className="mt-3 space-y-2 text-sm">
                    {history.map((h) => (
                      <li key={h.id} className="flex items-baseline justify-between gap-3">
                        <span className="min-w-0 truncate text-muted">{h.label}</span>
                        <span className={`shrink-0 tabular-nums ${h.amount > 0 ? "text-accent" : "text-ink"}`}>
                          {h.amount > 0 ? "+" : ""}
                          {h.amount.toLocaleString("en-US")}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                {hasPayments && (
                  <Link href="/payments" className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4 text-sm font-medium hover:text-accent">
                    Payments and invoices
                    <svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true" className="text-muted">
                      <path d="m4.5 2.5 3.5 3.5-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                )}
              </div>
            )}
            </div>
          </div>

          <section className="mx-auto mt-16 max-w-2xl">
            <h2 className="text-center text-h2">Questions</h2>
            <div className="mt-3 space-y-2">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group rounded-xl bg-raised p-4">
                  <summary className="cursor-pointer list-none font-medium">
                    {q}
                    <span className="float-right text-muted group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 text-sm text-muted">{a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </main>
      <AppFooter />
    </>
  );
}

// "Have a code?": promo codes add Moments to the balance right away.
function RedeemCode({ onRedeemed }: { onRedeemed: (balance: number) => void }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  async function redeem(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setMsg(null);
    const r = await fetch("/api/redeem", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: j.error ?? "Something went wrong. Try again." });
    setCode("");
    setMsg({ ok: true, text: `${j.credits.toLocaleString("en-US")} Moments added to your balance.` });
    onRedeemed(j.balance);
    router.refresh();
  }
  return (
    <form onSubmit={redeem} className="grid gap-4 rounded-2xl bg-raised p-4 lg:grid-cols-2 lg:items-center">
      <div>
        <label htmlFor="promo" className="text-h2">
          Have a code?
        </label>
        <p className="mt-1 text-sm text-muted">Promo codes add Moments to your balance right away.</p>
      </div>
      <div>
      <div className="flex gap-2">
        <input
          id="promo"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="GT-XXXXX-XXXXX"
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 rounded-md bg-bg px-3 py-2 font-mono text-sm uppercase tracking-wide placeholder:normal-case placeholder:tracking-normal placeholder:text-faint focus:border-accent focus:outline-none"
        />
        <button disabled={busy || !code.trim()} className="btn-ghost">
          {busy ? "Checking…" : "Redeem"}
        </button>
      </div>
      {msg && <p className={`mt-2 text-sm ${msg.ok ? "text-accent" : "text-danger"}`}>{msg.text}</p>}
      </div>
    </form>
  );
}

/** Back from Stripe with the money in: what was added, what there is now, and the two ways on. Focused, so a screen reader
 *  and a keyboard start here, and in view on a phone. */
function PaidNotice({ bought, balance }: { bought?: { credits: number; bonus: number; expires: string | null; invoice: boolean }; balance: number }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "nearest" });
  }, []);
  const total = bought ? bought.credits + bought.bonus : null;
  const until = bought?.expires ? new Date(bought.expires).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null;
  return (
    <section
      ref={ref}
      tabIndex={-1}
      role="status"
      aria-label="Payment received"
      className="paid-in mt-4 rounded-3xl bg-raised p-6 outline-none sm:p-8"
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-center">
        <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[image:var(--gradient)] shadow-[0_12px_40px_-8px_color-mix(in_srgb,var(--color-brand)_70%,transparent)]">
          <svg viewBox="0 0 24 24" className="h-7 w-7 text-accent-ink">
            <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-h1 tracking-tight">Payment received</h2>
          <p className="mt-2 text-[15px]">
            {total !== null ? (
              <>
                <strong className="font-semibold">+{total.toLocaleString("en-US")} Moments</strong> are in your balance
                {bought!.bonus ? `, ${bought!.bonus.toLocaleString("en-US")} of them extra` : ""}. You now have {balance.toLocaleString("en-US")}.
              </>
            ) : (
              "Your Moments is in your balance."
            )}
          </p>
          <p className="mt-1 text-sm text-muted">
            A confirmation is on its way to your email.{until ? ` This Moments stays valid until ${until}.` : ""}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link href={HOME} className="btn-primary btn-lg">
            Start creating
          </Link>
          {bought?.invoice !== false && (
            <Link href="/payments" className="btn-ghost btn-lg">
              Invoice and receipt
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
