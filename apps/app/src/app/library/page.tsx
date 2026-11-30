"use client";

import Link from "next/link";
import { TimeGennieSays } from "@/components/TimeGennieSays";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Header } from "@/components/Header";
import { BuyCredits } from "@/components/BuyCredits";
import { Feed } from "@/components/Feed";
import { Lightbox, ownerOf } from "@/components/Lightbox";
import { useOpenParam } from "@/components/useOpenParam";
import { isVideo } from "@/components/Media";
import { useGenerations } from "@/components/useGenerations";
import type { GenerationDto } from "@/lib/dto";
import { AppFooter } from "@/components/AppFooter";
import { HOME } from "@/lib/home";
import { productAgain } from "@/lib/product";

type Filter = "all" | "images" | "videos";

export default function LibraryPage() {
  const router = useRouter();
  const { items, me, setMe, loaded, upsert, patch, refresh, remove } = useGenerations();
  const [filter] = useState<Filter>("all");
  const [buy, setBuy] = useState<string | null>(null);
  const [openId, setOpenId] = useOpenParam();
  const open = items.find((x) => x.id === openId) ?? null;
  const shown = items.filter((g) => (filter === "all" ? true : filter === "images" ? !isVideo(g) : isVideo(g)));

  async function upscale(g: GenerationDto, upscaler: "hd" | "hd-pro", expected: number | null) {
    const r = await fetch("/api/generations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "upscale", parentId: g.id, upscaler, ...(expected !== null ? { expectedCredits: expected } : {}) }),
    });
    const j = await r.json().catch(() => ({}));
    if (j.priceChanged) return { error: String(j.error), credits: Number(j.credits) };
    if (!r.ok) {
      if (j.buy) setBuy(j.error);
      return;
    }
    upsert(j.item);
    if (typeof j.balance === "number" && me) setMe({ ...me, credits: j.balance, stardust: j.balance + me.freeStardustLeft });
    setOpenId(null);
    refresh();
  }

  // Failed creation: the same settings again as a new job; with photos involved the form is prefilled.
  async function retry(g: GenerationDto) {
    const r = await fetch(`/api/generations/${g.id}/retry`, { method: "POST" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      // needs its photo again: back to the product's page with it (lib/product.ts), else the way in
      if (j.reuse) return router.push(g.picks != null ? (productAgain(g.id)?.href ?? HOME) : HOME);
      if (j.buy) return setBuy(j.error);
      return alert(j.error ?? "Could not start. Try again.");
    }
    upsert(j.item);
    if (typeof j.balance === "number" && me) setMe({ ...me, credits: j.balance, stardust: j.balance + me.freeStardustLeft });
    setOpenId(j.item.id);
    refresh();
  }
  async function del(g: GenerationDto) {
    const r = await fetch(`/api/generations/${g.id}`, { method: "DELETE" });
    if (!r.ok) return alert((await r.json().catch(() => ({}))).error ?? "Could not delete.");
    remove(g.id);
    setOpenId(null);
  }

  return (
    <>
      <Header me={me} onBuy={() => setBuy("")} />
      <BuyCredits open={buy !== null} onClose={() => setBuy(null)} reason={buy || undefined} />
      <Lightbox
        g={open}
        items={shown}
        onOpen={(g) => setOpenId(g.id, true)}
        owner={ownerOf(me)}
        onClose={() => setOpenId(null)}
        onUpscale={upscale}
        onChange={patch}
        onRetry={retry}
        onDelete={del}
      />
      {/* no filter row while TimeGennie makes pictures only: Everything and Images were the same list (review round 3) */}
      <main className="mx-auto max-w-[1400px] px-4 pb-24 pt-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <h1 className="page-title">My album</h1>
            <span className="text-sm text-muted">{shown.length} items</span>
          </div>
          <TimeGennieSays side="left" mirror className="ml-auto max-w-xl">Everything you develop is kept here. Tap one to save it or share it.</TimeGennieSays>
        </div>

        {loaded && shown.length === 0 && (
          <div className="mt-16 text-center">
            <p className="text-lg font-medium">{items.length === 0 ? "No prints yet" : "Nothing in this filter"}</p>
            {items.length === 0 ? (
              <>
                <p className="mt-2 text-sm text-muted">Everything you develop lands here.</p>
                <Link href={HOME} className="btn-primary mt-6">
                  Open the timeline
                </Link>
              </>
            ) : (
              <p className="mt-2 text-sm text-muted">Nothing you made matches this filter. Try Everything.</p>
            )}
          </div>
        )}
        {/* by day, newest first (Marcin, 23.11.2026): Today, Yesterday, then the date */}
        {byDay(shown).map(([day, list]) => (
          <section key={day} className="mt-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{day}</h2>
            <Feed items={list} onOpen={(g) => setOpenId(g.id)} />
          </section>
        ))}
      </main>
      <AppFooter />
    </>
  );
}

/** The looks grouped by the day they were made: "Today", "Yesterday", then "Friday, November 21" (this year) or with the year. */
function byDay(items: GenerationDto[]): [string, GenerationDto[]][] {
  const out = new Map<string, GenerationDto[]>();
  const now = new Date();
  const key = (d: Date) => d.toDateString();
  const yesterday = new Date(now.getTime() - 86_400_000);
  for (const g of items) {
    const d = new Date(g.createdAt);
    const label =
      key(d) === key(now)
        ? "Today"
        : key(d) === key(yesterday)
          ? "Yesterday"
          : d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", ...(d.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }) });
    out.set(label, [...(out.get(label) ?? []), g]);
  }
  return [...out];
}
