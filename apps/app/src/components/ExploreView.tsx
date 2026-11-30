"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { likeCount, likesLine, type ExploreItem, type ExploreKind, type ExploreTab } from "@/lib/exploreTypes";
import { initialOf } from "@/lib/nickname";
import { AppFooter } from "./AppFooter";
import { ClipEffect, ClipHeader, ClipModel, ClipStage, ClipWords, type FeedSlide } from "./ClipView";
import { Header } from "./Header";
import { LikeButton } from "./LikeButton";
import { ShareBlock } from "./ShareBlock";
import { SignInDialog } from "./SignInDialog";
import { useAccount } from "./useAccount";
import { useArrowKeys } from "./useArrowKeys";
import { useOpenParam } from "./useOpenParam";
import { HOME } from "@/lib/home";

// Explore (#T1553, Patryk 12.11: "wpada to do jednego miejsca tak, że można sobie przeglądać. Taki feed … przeglądam
// to sobie, co użytkownicy tworzą … żeby dało się dawać serduszka"): what people shared as Public, on one wall, newest
// or most liked first. A tile opens the same view as everywhere else (ClipView): the clip big with a panel beside it,
// and on a phone the whole screen, swiped through, with the heart under the thumb. Nothing here shows a prompt, a file
// name or a creation's own id: only what its public page /s/<id> shows.

const SHARE_ID = /^[0-9A-Za-z]{10}$/;

const hrefOf = (tab: ExploreTab, kind: ExploreKind) => {
  const q = new URLSearchParams({ ...(tab !== "new" ? { tab } : {}), ...(kind !== "all" ? { kind } : {}) });
  return `/explore${q.size ? `?${q}` : ""}`;
};

/** TimeGennie itself (its own posts carry its mark), somebody who shows a nickname, or nobody in particular: never a
 *  name we made up for them. */
const makerOf = (x: ExploreItem) =>
  x.maker?.official ? { name: "TimeGennie", mark: "timegennie" } : x.maker ? { name: x.maker.name, mark: initialOf(x.maker.name), picture: x.maker.picture } : { name: "A TimeGennie creator", mark: "" };

function factsOf(x: ExploreItem): string {
  const d = new Date(x.at);
  const when = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }) });
  return [x.kind === "video" && x.seconds ? `${x.seconds} seconds` : null, x.aspect, when].filter(Boolean).join(", ");
}

export function ExploreView({ tab, kind, initial, signedIn }: { tab: ExploreTab; kind: ExploreKind; initial: { items: ExploreItem[]; next: string | null }; signedIn: boolean }) {
  const router = useRouter();
  const { me, guest, loaded } = useAccount();
  const [items, setItems] = useState(initial.items);
  const [next, setNext] = useState(initial.next);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [signIn, setSignIn] = useState<string | null>(null);
  const [openId, setOpenId] = useOpenParam();
  const sentinel = useRef<HTMLDivElement>(null);
  const itemsNow = useRef(items);
  itemsNow.current = items;
  const nextNow = useRef(next);
  nextNow.current = next;
  const fetching = useRef(false);
  const liking = useRef(new Set<string>());
  const open = items.find((x) => x.id === openId) ?? null;
  const canLike = signedIn || !!me;

  // Signed in (or out) in another tab: the page is asked again, so the hearts shown are this account's.
  const known = useRef(signedIn);
  useEffect(() => {
    if (!loaded || !!me === known.current) return;
    known.current = !!me;
    router.refresh();
  }, [loaded, me, router]);

  // An address that opens a creation this list does not hold (an older one, or not Public): its own page has it.
  useEffect(() => {
    if (openId && SHARE_ID.test(openId) && !itemsNow.current.some((x) => x.id === openId)) window.location.replace(`/s/${openId}`);
  }, [openId]);

  const more = useCallback(async () => {
    if (fetching.current || !nextNow.current) return;
    fetching.current = true;
    setLoading(true);
    setFailed(false);
    const q = new URLSearchParams({ tab, kind, after: nextNow.current });
    const r = await fetch(`/api/explore?${q}`, { cache: "no-store" }).catch(() => null);
    const j = r?.ok ? ((await r.json().catch(() => null)) as { items?: ExploreItem[]; next?: string | null } | null) : null;
    fetching.current = false;
    setLoading(false);
    if (!j || !Array.isArray(j.items)) return setFailed(true);
    // The list may have moved while it was read (a new post, a like): what is here already is not added twice.
    const have = new Set(itemsNow.current.map((x) => x.id));
    setItems((prev) => [...prev, ...j.items!.filter((x) => !have.has(x.id))]);
    setNext(j.next ?? null);
  }, [tab, kind]);

  // The wall grows as its end comes near. After a failure it waits for the button, so a dead connection is not hammered.
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !next || failed) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && more(), { rootMargin: "800px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [next, failed, more, items.length]);
  // And as the open view comes near the end of what is loaded: a swipe or → never runs into a wall that has more.
  useEffect(() => {
    if (!openId) return;
    const i = items.findIndex((x) => x.id === openId);
    if (i >= 0 && i >= items.length - 3) more();
  }, [openId, items, more]);

  const like = useCallback(
    async (id: string) => {
      if (!canLike) return setSignIn("Sign in to like it");
      const it = itemsNow.current.find((x) => x.id === id);
      if (!it || liking.current.has(id)) return;
      liking.current.add(id);
      const on = !it.liked;
      const put = (p: Partial<ExploreItem>) => setItems((prev) => prev.map((x) => (x.id === id ? { ...x, ...p } : x)));
      put({ liked: on, likes: Math.max(0, it.likes + (on ? 1 : -1)) }); // at once: the tap is answered before the server is
      const r = await fetch(`/api/share/${id}/like`, { method: on ? "PUT" : "DELETE" }).catch(() => null);
      const j = r?.ok ? ((await r.json().catch(() => null)) as { likes?: number; liked?: boolean } | null) : null;
      liking.current.delete(id);
      if (j && typeof j.likes === "number") return put({ liked: !!j.liked, likes: j.likes });
      put({ liked: it.liked, likes: it.likes }); // it did not go through: as it was
      if (r?.status === 401) setSignIn("Sign in to like it");
    },
    [canLike],
  );

  const at = open ? items.findIndex((x) => x.id === open.id) : -1;
  const step = (by: number) => {
    const to = items[at + by];
    if (to) setOpenId(to.id, true);
  };

  return (
    <>
      <Header me={me} guest={guest} />
      <SignInDialog title={signIn} guest={guest} onClose={() => setSignIn(null)} kept="" next={typeof window === "undefined" ? "/explore" : `${window.location.pathname}${window.location.search}`} />
      <ExploreViewer item={open} items={items} at={at} more={!!next} onStep={step} onOpen={(id) => setOpenId(id, true)} onClose={() => setOpenId(null)} onLike={like} />

      <main className="mx-auto max-w-[1400px] px-4 pb-24 pt-6 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="min-w-0">
            <h1 className="page-title">Exhibition</h1>
            <p className="mt-1.5 max-w-[62ch] text-sm leading-relaxed text-muted">Made with TimeGennie, by the people who chose to show them. Open one, give it a heart, or make your own.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <nav aria-label="Order" className="seg">
              {(
                [
                  ["new", "New"],
                  ["top", "Top"],
                  ...(signedIn ? [["liked", "Liked"] as const] : []),
                ] as const
              ).map(([t, label]) => (
                <Link key={t} href={hrefOf(t, kind)} aria-current={tab === t ? "page" : undefined} scroll={false}>
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="mx-auto mt-20 max-w-md text-center" data-explore-empty>
            {tab === "liked" ? (
              signedIn ? (
                <>
                  <p className="text-lg font-medium">No likes yet</p>
                  <p className="mt-2 text-sm text-muted">Give a heart to anything you want to find again. It is kept here.</p>
                  <Link href={hrefOf("new", "all")} className="btn-primary mt-6 inline-block px-5 py-2.5 text-sm">
                    See what&apos;s new
                  </Link>
                </>
              ) : (
                <>
                  <p className="text-lg font-medium">Sign in to see what you liked</p>
                  <p className="mt-2 text-sm text-muted">Your likes are kept with your account.</p>
                  <Link href={`/login?callbackUrl=${encodeURIComponent(hrefOf("liked", "all"))}`} className="btn-primary mt-6 inline-block px-5 py-2.5 text-sm">
                    Sign in
                  </Link>
                </>
              )
            ) : kind !== "all" ? (
              <>
                <p className="text-lg font-medium">No {kind} here yet</p>
                <p className="mt-2 text-sm text-muted">Nobody has shared one as Public so far.</p>
                <Link href={hrefOf(tab, "all")} className="btn-ghost mt-6 inline-block px-5 py-2.5 text-sm">
                  Show everything
                </Link>
              </>
            ) : (
              <>
                <p className="text-lg font-medium">Nothing here yet</p>
                <p className="mt-2 text-sm text-muted">Develop yourself in a time, share it as Public, and it is the first one here.</p>
                <Link href={HOME} className="btn-primary mt-6 inline-block px-5 py-2.5 text-sm">
                  Open the timeline
                </Link>
              </>
            )}
          </div>
        ) : (
          <div className="explore-box mt-6 max-sm:-mx-4">
            <ul className="explore-wall" data-explore-wall>
              {items.map((x, i) => (
                <Tile key={x.id} item={x} eager={i < 8} onOpen={() => setOpenId(x.id)} onLike={() => like(x.id)} />
              ))}
            </ul>
          </div>
        )}

        {items.length > 0 && (
          <div ref={sentinel} className="mt-10 flex min-h-10 items-center justify-center text-sm text-muted" aria-live="polite" data-explore-more={next ? (failed ? "failed" : loading ? "loading" : "more") : "end"}>
            {failed ? (
              <button onClick={more} className="btn-ghost px-4 py-2 text-sm">
                That didn&apos;t load. Try again
              </button>
            ) : loading ? (
              <span className="flex items-center gap-2.5">
                <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-line-strong border-t-accent motion-reduce:animate-none" />
                Loading more
              </span>
            ) : next ? (
              <button onClick={more} className="btn-ghost px-4 py-2 text-sm">
                Show more
              </button>
            ) : items.length > 12 ? (
              "That's all of them."
            ) : null}
          </div>
        )}
      </main>
      <AppFooter full={!signedIn} />
    </>
  );
}

// One tile of the wall: the picture, and for a clip its small silent preview while a mouse is on it (nothing of a
// video loads until then). The whole tile is a link to the creation's own page, which the click turns into the open
// view; the heart sits on the tile beside the link, so a tap on it likes and a tap anywhere else opens.
function Tile({ item, eager, onOpen, onLike }: { item: ExploreItem; eager: boolean; onOpen: () => void; onLike: () => void }) {
  const [hover, setHover] = useState(false);
  const video = item.kind === "video";
  const shown = item.likes > 0 || item.liked;
  return (
    <li data-shape={item.aspect} data-explore-item={item.id} className="group">
      <a
        href={item.path}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // a new tab is the page itself
          e.preventDefault();
          onOpen();
        }}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
        onPointerLeave={() => setHover(false)}
        aria-label={`${item.title}${item.maker ? ` by ${item.maker.name}` : ""}`}
        className="absolute inset-0 block overflow-hidden bg-raised sm:rounded-2xl sm:border sm:border-line sm:transition sm:group-hover:border-line-strong"
      >
        {item.poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.poster} alt={item.title} loading={eager ? "eager" : "lazy"} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          video && <video src={`${item.src}#t=0.1`} muted playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover" />
        )}
        {video && hover && <video src={item.preview ?? item.src} muted loop autoPlay playsInline className="absolute inset-0 h-full w-full object-cover" />}
        {/* A little shade under the heart and the play mark, so they read on a bright clip. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent" />
        {/* What it is: the effect, or the kind. A post by TimeGennie has a title of its own, and the tile carries it. */}
        <span className="absolute left-2 top-2 max-w-[calc(100%-1rem)] truncate rounded-md bg-black/65 px-1.5 py-0.5 text-[11px] font-medium text-white max-sm:hidden">
          {item.maker?.official ? item.title : (item.effect?.name ?? (video ? "Video" : "Image"))}
        </span>
        {video && (
          <span className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white transition group-hover:opacity-0 max-sm:hidden" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 12 12">
              <path d="M3 1.5v9l7.5-4.5z" fill="currentColor" />
            </svg>
          </span>
        )}
      </a>
      {/* Wide screens: a heart to give. Where a mouse can hover, one that nobody gave yet waits for the mouse to come
          to the tile; a screen that can't hover (a tablet) shows it always. A phone's wall only tells the total: its
          tiles are too small to aim at, and the open view has the heart under the thumb. */}
      <LikeButton
        chip
        on={item.liked}
        count={item.likes}
        onToggle={onLike}
        className={`absolute bottom-2 left-2 max-sm:pointer-events-none max-sm:bottom-1 max-sm:left-1 max-sm:h-6 max-sm:bg-transparent max-sm:px-1 max-sm:backdrop-blur-none max-sm:[text-shadow:0_1px_3px_rgba(0,0,0,0.8)] ${
          shown ? "" : "max-sm:hidden sm:[@media(hover:hover)]:opacity-0 sm:[@media(hover:hover)]:focus-visible:opacity-100 sm:[@media(hover:hover)]:group-hover:opacity-100"
        }`}
      />
    </li>
  );
}

// One creation, open (shared with the Explore page, app/explore/ExploreFeed.tsx): the clip big on its own colours, and beside it who made it, what it is, the heart, the way to
// make one like it, sharing, and the way to report it. A phone gets the full-screen list instead (ClipView's
// PhoneFeed), with the same panel as its sheet.
export function ExploreViewer({
  item,
  items,
  at,
  more,
  onStep,
  onOpen,
  onClose,
  onLike,
}: {
  item: ExploreItem | null;
  items: ExploreItem[];
  at: number;
  more: boolean; // the list goes on past what is loaded
  onStep: (by: number) => void;
  onOpen: (id: string) => void;
  onClose: () => void;
  onLike: (id: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (item && !d.open) d.showModal();
    if (!item && d.open) d.close();
  }, [item]);
  // ← and → wherever the focus is: the video takes it when the view opens or is clicked.
  useArrowKeys(!!item, onStep);

  const slideOf = (x: ExploreItem): FeedSlide => ({
    key: x.id,
    media: { src: x.src, poster: x.poster, kind: x.kind, aspect: x.aspect, alt: x.title },
    maker: makerOf(x),
    title: x.title,
    words: x.words ?? (x.effect ? `${x.effect.blurb}.` : null),
    note: `AI-generated${x.model ? ` with ${x.model}` : ""}`,
    cta: x.make,
    like: { label: x.likes > 0 ? likeCount(x.likes) : "Like", on: x.liked, onToggle: () => onLike(x.id) },
  });
  const what = item?.kind ?? "video";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={item ? item.title : "A creation"}
      className="m-0 h-[100dvh] max-h-none w-screen max-w-none overflow-y-auto overscroll-contain bg-bg p-0 text-ink backdrop:bg-black/85 md:overflow-hidden"
    >
      {item && (
        <ClipStage
          onClose={onClose}
          feed={{ slides: items.map(slideOf), at: Math.max(0, at), onAt: (i) => items[i] && items[i].id !== item.id && onOpen(items[i].id) }}
          media={{ src: item.src, poster: item.poster, kind: item.kind, aspect: item.aspect, alt: item.title }}
          panel={
            <>
              <ClipHeader maker={makerOf(item)} title={item.title} facts={factsOf(item)} onClose={onClose} />
              <div className="-mt-2 space-y-1">
                {item.effect && <ClipEffect id={item.effect.id} name={item.effect.name} blurb={item.effect.blurb} />}
                {item.model && <ClipModel name={item.model} />}
                <p className="text-sm text-muted">AI-generated.</p>
              </div>

              <div className="flex items-center gap-3" data-explore-like>
                <LikeButton on={item.liked} count={item.likes} onToggle={() => onLike(item.id)} />
                <p className="text-sm text-muted">{item.liked ? (item.likes > 1 ? `You and ${item.likes - 1 === 1 ? "one other" : `${(item.likes - 1).toLocaleString("en-US")} others`}` : "You liked it") : likesLine(item.likes)}</p>
              </div>

              {/* TimeGennie's own posts show the words that made them (they are ours); a person's are never shown. */}
              {item.words && <ClipWords label="The words" text={item.words} />}

              {/^https?:/.test(item.make.href) ? (
                <a href={item.make.href} className="btn-primary btn-lg text-center">
                  {item.make.label}
                </a>
              ) : (
                <Link href={item.make.href} className="btn-primary btn-lg text-center">
                  {item.make.label}
                </Link>
              )}

              <section aria-label="Share" className="space-y-3">
                <h3 className="text-[13px] font-medium text-muted">Share it</h3>
                {/* One per creation: "Link copied" belongs to the one whose link was copied. */}
                <ShareBlock key={item.id} source={{ kind: "public", url: `${origin}${item.path}`, what }} title={`${item.title} made with TimeGennie`} quiet />
              </section>

              <p className="text-sm text-faint">
                <a href={`${item.path}#report`} className="underline-offset-4 hover:text-muted hover:underline">
                  Report this {what}
                </a>
              </p>

              <nav aria-label="Other creations" className="mt-auto hidden items-center justify-between gap-2 border-t border-white/10 pt-4 text-sm md:flex">
                <button onClick={() => onStep(-1)} disabled={at <= 0} className="btn-ghost disabled:opacity-45">
                  Previous
                </button>
                <span className="text-muted tabular-nums">
                  {at + 1} of {items.length}
                  {more ? "+" : ""}
                </span>
                <button onClick={() => onStep(1)} disabled={at >= items.length - 1} className="btn-ghost disabled:opacity-45">
                  Next
                </button>
              </nav>
            </>
          }
        />
      )}
    </dialog>
  );
}
