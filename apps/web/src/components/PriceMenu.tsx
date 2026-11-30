import { APP } from "./Chrome";
import type { PublicPricing } from "@/pricing";
import { exampleUrl } from "@/exampleUrl";

// Pricing as a menu: real things you can make, each with its price in Stardust (1 Moments = $0.01) and in dollars.
// The numbers come from the app (see src/pricing.ts), so a change in the admin panel shows up here by itself.

const itemsOf = (p: PublicPricing): { thumb: string; name: string; note: string; credits: number | null }[] => [
  { thumb: exampleUrl("/examples/thumbs/effects_inputs_cartoon-me-1.jpg"), name: "AI image", note: "From words or your picture. 2 Moments, your free daily Moments pays first", credits: null },
  { thumb: exampleUrl("/examples/effects/tornado.jpg"), name: "5-second video, Fast", note: "Text to video or any effect, about a minute", credits: p.items.fast5 },
  { thumb: exampleUrl("/examples/effects/action-figure.jpg"), name: "5-second video, Premium", note: "Smoother motion, your photos and logo", credits: p.items.premium5 },
  { thumb: exampleUrl("/examples/showcase/talking.jpg"), name: "Talking photo", note: "A face, your words, captions included", credits: p.items.talking },
  { thumb: exampleUrl("/examples/showcase/three-scenes.jpg"), name: "10-second story, 3 scenes", note: "Same character in every scene", credits: p.items.premium10 },
  { thumb: exampleUrl("/examples/effects/kaiju.jpg"), name: "HD upscale", note: "Twice the resolution for any video", credits: p.items.upscaleHd },
];

const FREE_TILES = [
  exampleUrl("/examples/thumbs/effects_inputs_cartoon-me-1.jpg"),
  exampleUrl("/examples/thumbs/effects_inputs_product-hero-1.jpg"),
  exampleUrl("/examples/thumbs/effects_inputs_action-figure-2.jpg"),
  exampleUrl("/examples/thumbs/effects_inputs_cartoon-me-3.jpg"),
  exampleUrl("/examples/thumbs/effects_inputs_product-hero-3.jpg"),
  exampleUrl("/examples/thumbs/effects_inputs_action-figure-4.jpg"),
  exampleUrl("/examples/thumbs/effects_inputs_cartoon-me-5.jpg"),
  exampleUrl("/examples/thumbs/effects_inputs_product-hero-4.jpg"),
  exampleUrl("/examples/thumbs/effects_inputs_cartoon-me-2.jpg"),
  exampleUrl("/examples/thumbs/effects_inputs_product-hero-5.jpg"),
];

export function PriceMenu({ pricing }: { pricing: PublicPricing }) {
  const ITEMS = itemsOf(pricing);
  const PACKS = pricing.packs.map((p) => ({ usd: `$${p.usd}`, credits: p.credits.toLocaleString("en-US"), bonus: p.extra }));
  const free = pricing.freeImagesPerDay;
  return (
    <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.25fr] [&>*]:min-w-0">
      <div className="flex flex-col gap-4">
        {/* Free Moments: 10 a day, enough for five images, shown as five tiles */}
        <div className="rounded-3xl border border-accent/40 bg-panel p-4 shadow-[0_20px_60px_-30px_color-mix(in_srgb,var(--color-brand)_60%,transparent)]">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-h1 tracking-tight">10 free Moments every day</p>
            <span className="rounded-md bg-accent/20 px-2 py-0.5 text-xs font-semibold text-accent">Free</span>
          </div>
          <p className="mt-1 text-sm text-muted">With a free account. Anything you make pays from it first; it comes back every day at midnight UTC.</p>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {FREE_TILES.slice(0, 5).map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={src} alt="" loading="lazy" className="aspect-square w-full rounded-lg border border-line-strong bg-white object-cover" />
            ))}
          </div>
        </div>

        {/* Moments: one price unit, three packs and a custom amount */}
        <div className="flex flex-1 flex-col rounded-3xl border border-line bg-panel p-4">
          <p className="text-h1 tracking-tight">Videos need more Moments</p>
          <p className="mt-1 text-sm text-muted">Moments is TimeGennie's credit: 1 Moments is $0.01. Every video shows its exact price before you create it; your free Moments counts toward it.</p>
          <div className="mt-auto grid grid-cols-2 gap-2 pt-4 text-center sm:grid-cols-4">
            {PACKS.map((p) => (
              <div key={p.usd} className={`relative rounded-lg border px-2 pb-3 pt-4 ${p.bonus ? "border-accent/50 bg-accent/10" : "border-line-strong bg-raised"}`}>
                {p.bonus && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[image:var(--gradient)] px-2 py-0.5 text-[11px] font-semibold text-accent-ink">
                    {p.bonus}
                  </span>
                )}
                <p className="text-xl font-semibold">{p.usd}</p>
                <p className="text-xs text-muted">{p.credits} Moments</p>
              </div>
            ))}
            <a href={`${APP}/credits`} className="rounded-lg border border-dashed border-line-strong px-2 pb-3 pt-4 transition hover:border-accent/60">
              <p className="text-xl font-semibold">Custom</p>
              <p className="text-xs text-muted">any amount from ${pricing.customMinUsd}</p>
            </a>
          </div>
        </div>
      </div>

      <ul className="divide-y divide-line rounded-3xl border border-line bg-panel">
        {ITEMS.map((it) => (
          <li key={it.name} className="flex items-center gap-4 px-4 py-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={it.thumb} alt="" loading="lazy" className="h-14 w-10 shrink-0 rounded-lg border border-line-strong object-cover" />
            <div className="min-w-0 flex-1">
              <p className="font-medium">{it.name}</p>
              <p className="truncate text-sm text-muted">{it.note}</p>
            </div>
            <div className="text-right">
              {it.credits === null ? (
                <p className="text-h2 text-accent">Free</p>
              ) : (
                <p className="text-h2 tabular-nums">{it.credits} Moments</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
