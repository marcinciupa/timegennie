"use client";

import Link from "next/link";
import { Clock, Heart, Image, SquaresFour, TrendUp, VideoCamera } from "@phosphor-icons/react/dist/ssr";
import { DotSays } from "@/components/TimeDot";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppFooter } from "@/components/AppFooter";
import { ExploreViewer } from "@/components/ExploreView";
import { useOpenParam } from "@/components/useOpenParam";
import { Header } from "@/components/Header";
import { Masonry, tileWeight } from "@/components/Masonry";
import { SignInDialog } from "@/components/SignInDialog";
import { TabBar, TabStrip } from "@/components/TabBar";
import { useGenerations } from "@/components/useGenerations";
import { likeCount, type ExploreItem, type ExploreKind, type ExploreTab } from "@/lib/exploreTypes";
import { HOME } from "@/lib/home";

// Explore (decided 13.11.2026: Marcin's feed, formerly the Constellation, with Patryk's data and filters).
// What people shared as Public (lib/explore.ts): New, Top (most liked) or Liked (one's own hearts), and Everything,
// Videos or Images. The cards keep the feed's look: the media fills the card, who made it and the hearts on top, the
// actions as circles at the bottom. Hearts are real and kept with the account; a visitor is asked to sign in.
// A person's prompt is never shown (Patryk's rule for Explore): the card says what it is, a post by TimeGennie its words.
// A card opens Patryk's full-screen view (ExploreViewer: the clip big with its panel, swiped through on a phone, ← →
// on a keyboard) at ?open=<id>; each card is also a real link to the creation's page, for search engines and new tabs.

const SHARE_ID = /^[0-9A-Za-z]{10}$/;

type Page = { items: ExploreItem[]; next: string | null };

const href = (tab: ExploreTab, kind: ExploreKind) => {
  const q = new URLSearchParams();
  if (tab !== "new") q.set("tab", tab);
  if (kind !== "all") q.set("kind", kind);
  const s = q.toString();
  return s ? `/explore?${s}` : "/explore";
};

export function ExploreFeed({ tab, kind, initial, signedIn }: { tab: ExploreTab; kind: ExploreKind; initial: Page; signedIn: boolean }) {
  const router = useRouter();
  const { me, guest, loaded } = useGenerations();
  const [items, setItems] = useState(initial.items);
  const itemsNow = useRef(items);
  itemsNow.current = items;
  const [openId, setOpenId] = useOpenParam();
  const open = items.find((x) => x.id === openId) ?? null;
  const at = open ? items.findIndex((x) => x.id === open.id) : -1;
  const step = (by: number) => {
    const to = items[at + by];
    if (to) setOpenId(to.id, true);
  };
  // An address that opens a creation this list does not hold (an older one, or not Public): its own page has it.
  useEffect(() => {
    if (openId && SHARE_ID.test(openId) && !itemsNow.current.some((x) => x.id === openId)) window.location.replace(`/s/${openId}`);
  }, [openId]);
  // Signed in (or out) in another tab: the page is asked again, so the hearts shown are this account's.
  const known = useRef(signedIn);
  useEffect(() => {
    if (!loaded || !!me === known.current) return;
    known.current = !!me;
    router.refresh();
  }, [loaded, me, router]);
  const [next, setNext] = useState(initial.next);
  const [signIn, setSignIn] = useState<string | null>(null);
  const canLike = signedIn || !!me;

  // The list grows as the reader nears its end.
  // As in Patryk's Explore: a line under the list says it is loading, offers to try again, or that this is all.
  const sentinel = useRef<HTMLDivElement>(null);
  const fetching = useRef(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const more = useCallback(async () => {
    if (fetching.current || !next) return;
    fetching.current = true;
    setLoading(true);
    setFailed(false);
    const q = new URLSearchParams({ tab, kind, after: next });
    const r = await fetch(`/api/explore?${q}`, { cache: "no-store" }).catch(() => null);
    const j = r?.ok ? ((await r.json().catch(() => null)) as Page | null) : null;
    fetching.current = false;
    setLoading(false);
    if (!j || !Array.isArray(j.items)) return setFailed(true);
    setItems((cur) => [...cur, ...j.items.filter((x) => !cur.some((c) => c.id === x.id))]);
    setNext(j.next ?? null);
  }, [tab, kind, next]);
  // After a failure it waits for the button, so a dead connection is not hammered.
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !next || failed) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && more(), { rootMargin: "800px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [more, next, failed, items.length]);

  // The open view nears the end of what is loaded: the next page comes, so a swipe never runs into a wall.
  useEffect(() => {
    if (at >= 0 && at >= items.length - 3) more();
  }, [at, items.length, more]);

  const liking = useRef(new Set<string>());
  const like = useCallback(
    async (it: ExploreItem) => {
      if (!canLike) return setSignIn("Sign in to like it");
      if (liking.current.has(it.id)) return;
      liking.current.add(it.id);
      const put = (p: Partial<ExploreItem>) => setItems((cur) => cur.map((x) => (x.id === it.id ? { ...x, ...p } : x)));
      const on = !it.liked;
      put({ liked: on, likes: Math.max(0, it.likes + (on ? 1 : -1)) }); // at once, before the server answers
      const r = await fetch(`/api/share/${it.id}/like`, { method: on ? "PUT" : "DELETE" }).catch(() => null);
      const j = r?.ok ? ((await r.json().catch(() => null)) as { likes?: number; liked?: boolean } | null) : null;
      liking.current.delete(it.id);
      if (j && typeof j.likes === "number") return put({ liked: !!j.liked, likes: j.likes });
      put({ liked: it.liked, likes: it.likes }); // it did not go through: as it was
      if (r?.status === 401) setSignIn("Sign in to like it");
    },
    [canLike],
  );

  return (
    <>
      <Header me={me} guest={guest} />
      <SignInDialog title={signIn} guest={guest} onClose={() => setSignIn(null)} kept="" next={href(tab, kind)} />
      <ExploreViewer
        item={open}
        items={items}
        at={at}
        more={!!next}
        onStep={step}
        onOpen={(id) => setOpenId(id, true)}
        onClose={() => setOpenId(null)}
        onLike={(id) => {
          const it = items.find((x) => x.id === id);
          if (it) like(it);
        }}
      />
      {/* All the filters on the bar, as the second-level tabs (Create's modes, Library's filters): the order on the left,
          what kind on the right (Marcin, 13.11.2026). One row that scrolls sideways on a phone. */}
      <TabStrip>
        <div className="scrollbar-none -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="flex w-full min-w-max items-center justify-between gap-8 [&>nav]:mx-0 [&>nav]:overflow-visible [&>nav]:px-0">
            <TabBar<string>
              label="Order"
              value={tab}
              items={[
                { id: "new", href: href("new", kind), keepScroll: true, label: "New", icon: <Clock size={20} weight="light" aria-hidden="true" /> },
                { id: "top", href: href("top", kind), keepScroll: true, label: "Top", icon: <TrendUp size={20} weight="light" aria-hidden="true" /> },
                ...(canLike ? [{ id: "liked", href: href("liked", kind), keepScroll: true, label: "Liked", icon: <Heart size={20} weight="light" aria-hidden="true" /> }] : []),
              ]}
            />
            {/* TimeGennie makes pictures only: no Videos / Images switch (review 30.11.2026) */}
          </div>
        </div>
      </TabStrip>
      <main className="mx-auto max-w-[1400px] px-4 pb-24 pt-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          {/* the dot's line is the tip here (03.12.2026: the dot speaks instead of a mascot), right of the title */}
          <h1 className="page-title">Exhibition</h1>
          <DotSays side="right" className="ml-auto max-w-2xl">
            {tab === "liked" ? "Here is everything you gave a heart." : `Looks other people made and chose to share${tab === "top" ? ", the most loved first" : ""}. See one you like? Make your own.`}
          </DotSays>
        </div>

        {items.length === 0 ? (
          <div className="mx-auto mt-16 max-w-md text-center" data-explore-empty>
            {tab === "liked" ? (
              canLike ? (
                <>
                  <p className="text-h2">No likes yet</p>
                  <p className="mt-2 text-sm text-muted">Give a heart to anything you want to find again. It is kept here.</p>
                  <Link href={href("new", "all")} className="btn-primary mt-6">
                    See what&apos;s new
                  </Link>
                </>
              ) : (
                <>
                  <p className="text-h2">Sign in to see what you liked</p>
                  <p className="mt-2 text-sm text-muted">Your likes are kept with your account.</p>
                  <Link href={`/login?callbackUrl=${encodeURIComponent(href("liked", "all"))}`} className="btn-primary mt-6">
                    Sign in
                  </Link>
                </>
              )
            ) : kind !== "all" ? (
              <>
                <p className="text-h2">No {kind} here yet</p>
                <p className="mt-2 text-sm text-muted">Nobody has shared one as Public so far.</p>
                <Link href={href(tab, "all")} className="btn-ghost mt-6">
                  Show everything
                </Link>
              </>
            ) : (
              <>
                <p className="text-h2">Nothing here yet</p>
                <p className="mt-2 text-sm text-muted">Develop yourself in a time, share it as Public, and it is the first one here.</p>
                <Link href="/timeline" className="btn-primary mt-6">
                  Open the timeline
                </Link>
              </>
            )}
          </div>
        ) : (
          <div className="mt-6">
            <Masonry
              items={items}
              columns={{ base: 1, sm: 2, lg: 3, xl: 4 }}
              gap="gap-3"
              keyOf={(it) => it.id}
              weight={(it) => tileWeight(it.aspect, 0.3)}
              render={(it) => <FeedCard item={it} eager={items.indexOf(it) < 8} onOpen={() => setOpenId(it.id)} onLike={() => like(it)} />}
            />
            <div ref={sentinel} className="mt-12 flex min-h-12 items-center justify-center text-sm text-muted" aria-live="polite" data-explore-more={next ? (failed ? "failed" : loading ? "loading" : "more") : "end"}>
              {failed ? (
                <button onClick={more} className="btn-ghost">
                  That didn&apos;t load. Try again
                </button>
              ) : loading ? (
                <span className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-line-strong border-t-accent motion-reduce:animate-none" />
                  Loading more
                </span>
              ) : next ? (
                <button onClick={more} className="btn-ghost">
                  Show more
                </button>
              ) : items.length > 12 ? (
                "That's all of them."
              ) : null}
            </div>
          </div>
        )}
      </main>
      {/* Visitors get the full footer (the site's links, as Patryk's Explore): the page is the app's door from search. */}
      <AppFooter full={!signedIn} />
    </>
  );
}

function FeedCard({ item, eager = false, onOpen, onLike }: { item: ExploreItem; eager?: boolean; onOpen: () => void; onLike: () => void }) {
  const [hover, setHover] = useState(false);
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  // Autoplay: the clip runs while the card crosses the middle band of the window (decided 09.11.2026), muted.
  const ref = useRef<HTMLElement>(null);
  const [centered, setCentered] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || item.kind !== "video" || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setCentered(e.isIntersecting), { rootMargin: "-35% 0px -35% 0px", threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [item.kind]);
  const playing = hover || centered;
  const [copied, setCopied] = useState(false);
  // any "w:h" the picture has (TimeGennie's prints are 4:5; a 9:16 frame cut them into strips), else 9:16
  const [aw, ah] = item.aspect.split(":").map(Number);
  const ratio = aw > 0 && ah > 0 ? `${aw} / ${ah}` : "9 / 16";

  async function share(e: React.MouseEvent) {
    e.preventDefault();
    const url = `${window.location.origin}${item.path}`;
    if (navigator.share) {
      await navigator.share({ url, title: "TimeGennie" }).catch(() => {});
      return;
    }
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <article
      ref={ref}
      data-explore-item={item.id}
      data-shape={item.aspect}
      className="group relative overflow-hidden rounded-xl border border-line bg-raised"
      style={{ aspectRatio: ratio }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => {
        setHover(false);
        setOpen(false);
      }}
    >
      {/* A real link to the creation's page (search engines, a new tab); a plain click opens the full-screen view. */}
      <a
        href={item.path}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          onOpen();
        }}
        className="absolute inset-0 block"
        aria-label={`${item.title}${item.maker ? ` by ${item.maker.name}` : ""}`}
      >
        {/* Poster first; the small silent preview plays on hover or in the middle of the window. */}
        {item.poster && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.poster}
            alt={item.title}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            onLoad={() => setShown(true)}
            ref={(el) => {
              if (el?.complete && el.naturalWidth) setShown(true); // already in the cache
            }}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`}
          />
        )}
        {item.kind === "video" && playing && <video src={item.preview ?? item.src} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />}
      </a>

      {/* Bottom overlay: on hover with a mouse, always on touch screens. Actions as circles, then what it is. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-4 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-3 pt-12 opacity-0 transition-opacity group-hover:opacity-100 [@media(hover:none)]:opacity-100">
        <div className="pointer-events-auto flex items-start justify-center gap-2">
          <Action>
            <Circle label={item.liked ? "Liked. Take the like back" : "Like"} on={item.liked} onClick={onLike}>
              <path d="M10 17.2 3.6 11a3.8 3.8 0 0 1 5.4-5.4L10 6.6l1-1a3.8 3.8 0 0 1 5.4 5.4z" fill={item.liked ? "currentColor" : "none"} />
            </Circle>
          </Action>
          <Action>
            <Circle label={copied ? "Link copied" : "Share"} on={copied} onClick={share}>
              <circle cx="13.6" cy="4.6" r="2.3" /><circle cx="4.9" cy="10" r="2.3" /><circle cx="13.6" cy="15.4" r="2.3" /><path d="M6.9 8.8 11.6 5.8M6.9 11.2l4.7 3" />
            </Circle>
          </Action>
          <Action>
            <Link href={item.make.href} aria-label={item.make.label} title={item.make.label} className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white transition hover:border-accent hover:text-accent">
              <svg width="24" height="24" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M16.5 8.5A6.7 6.7 0 0 0 4.4 6.6M3.5 3.5v3.3h3.3M3.5 11.5a6.7 6.7 0 0 0 12.1 1.9M16.5 16.5v-3.3h-3.3" />
              </svg>
            </Link>
          </Action>
          <Action>
            {/* Download: the file itself, the same circle as the other actions (decided 09.11.2026). */}
            <a href={item.src} download aria-label="Save" title="Save" className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white transition hover:border-accent hover:text-accent">
              <svg width="24" height="24" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M10 3v10M5.5 8.5 10 13l4.5-4.5M3.5 16.5h13" />
              </svg>
            </a>
          </Action>
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="pointer-events-auto text-left text-sm leading-snug text-white"
        >
          {/* the title first (the stop, its year, who): what it is at a glance; a post's words under it, quieter */}
          <span className="line-clamp-2 font-semibold">{item.title}</span>
          {item.words && <span className={`mt-1 text-xs text-white/75 ${open ? "block" : "line-clamp-2"}`}>{item.words}</span>}
        </button>
      </div>

      {/* Top strip: who made it (when they show a nickname, or TimeGennie) and the hearts, shown with the bottom overlay. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-2 bg-gradient-to-b from-black/70 to-transparent p-3 pb-8 text-[11px] text-white/85 opacity-0 transition-opacity group-hover:opacity-100 [@media(hover:none)]:opacity-100">
        {item.maker ? (
          <span className="inline-flex min-w-0 items-center gap-2">
            {item.maker.official ? (
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1c1c1c]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icon-192.png" alt="" className="h-4 w-4 rounded-[22%]" />
              </span>
            ) : (
              <span className="relative flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent text-[10px] font-semibold uppercase text-accent-ink">
                {item.maker.name.slice(0, 1)}
                {item.maker.picture && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.maker.picture} alt="" className="absolute inset-0 h-full w-full object-cover" />
                )}
              </span>
            )}
            <span className="truncate font-medium">{item.maker.name}</span>
          </span>
        ) : (
          <span />
        )}
        <span className="inline-flex shrink-0 items-center gap-1 tabular-nums" aria-label={`${item.likes} likes`}>
          <svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 17.2 3.6 11a3.8 3.8 0 0 1 5.4-5.4L10 6.6l1-1a3.8 3.8 0 0 1 5.4 5.4z" />
          </svg>
          {likeCount(item.likes)}
        </span>
      </div>
    </article>
  );
}

/** One action slot on the overlay; the same width for all of them so the circles line up. */
function Action({ children }: { children: React.ReactNode }) {
  return <div className="flex w-16 flex-col items-center">{children}</div>;
}

/** A round icon button on the overlay. */
function Circle({ label, on = false, onClick, children }: { label: string; on?: boolean; onClick: (e: React.MouseEvent) => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={on}
      title={label}
      className={`flex h-12 w-12 items-center justify-center rounded-full border bg-black/55 transition hover:border-accent hover:text-accent ${on ? "border-accent text-accent" : "border-white/25 text-white"}`}
    >
      <svg width="24" height="24" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {children}
      </svg>
    </button>
  );
}
