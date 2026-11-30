"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { GenerationDto } from "@/lib/dto";
import { EFFECTS } from "@/lib/effects";
import { ClipEffect, ClipHeader, ClipModel, ClipStage, ClipWords, type FeedSlide } from "./ClipView";
import { isVideo, statusLine } from "./Media";
import { ShareBlock } from "./ShareBlock";
import { initialOf } from "@/lib/nickname";
import { isRunning, type Me } from "./useGenerations";
import { productAgain, productNames } from "@/lib/product";

export type Owner = { initial: string; name?: string | null; picture?: string | null };

/** The owner as their own creations show them: their picture (or letter) and nickname, "You" until they pick one. */
export const ownerOf = (me: Me | null): Owner | undefined =>
  me ? { initial: initialOf(me.nickname || me.email), name: me.nickname, picture: me.avatar } : undefined;

function usePrice(body: Record<string, unknown> | null) {
  const [credits, setCredits] = useState<number | null>(null);
  const key = body ? JSON.stringify(body) : "";
  useEffect(() => {
    if (!key) return setCredits(null);
    let alive = true;
    fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: key })
      .then((r) => r.json())
      .then((j) => alive && setCredits(typeof j.credits === "number" ? j.credits : null))
      .catch(() => alive && setCredits(null));
    return () => {
      alive = false;
    };
  }, [key]);
  return credits;
}

/** What a creation is, in a few words: the effect's name, or the way it was made. */
function titleOf(g: GenerationDto): string {
  const fx = g.effect ? EFFECTS.find((e) => e.id === g.effect) : undefined;
  if (fx) return fx.name;
  if (g.kind === "image") return "Image";
  if (g.kind === "image-to-video") return "Animated photo";
  if (g.kind === "reference-to-video") return g.scenes > 1 ? `Your photos, ${g.scenes} scenes` : "Your photos";
  if (g.kind === "talking") return "Talking photo";
  if (g.kind === "upscale") return "HD upscale";
  return g.scenes > 1 ? `Video, ${g.scenes} scenes` : "Video";
}

function factsOf(g: GenerationDto): string {
  const d = new Date(g.createdAt);
  const when = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }) });
  return [isVideo(g) && g.seconds ? `${g.seconds} seconds` : null, g.aspect, g.free ? "free" : `${g.credits.toLocaleString("en-US")} Moments`, when].filter(Boolean).join(", ");
}

// The open view of one creation (Library, ?open=<id>): the clip big, and beside it what it is, Download and Share in
// view, the words, then what to do next with it. Video starts muted and looping; sound only when the viewer turns it on.
export function Lightbox({
  g,
  items,
  onOpen,
  owner,
  onClose,
  onAnimate,
  onReuse,
  onUpscale,
  onChange,
  onRetry,
  onDelete,
}: {
  g: GenerationDto | null;
  /** The list `g` is one of, in the order it is shown: on a phone a swipe goes to the next or the previous one. */
  items?: GenerationDto[];
  onOpen?: (g: GenerationDto) => void;
  owner?: Owner;
  onClose: () => void;
  /** an app with a free-text form can offer these; the skeleton has none, so they are left out */
  onAnimate?: (g: GenerationDto) => void;
  onReuse?: (g: GenerationDto) => void;
  /** expected = the price on the button. Answers with the new price if it went up, so the button can show it. */
  onUpscale: (g: GenerationDto, upscaler: "hd" | "hd-pro", expected: number | null) => Promise<{ error: string; credits: number } | void>;
  onChange?: (g: GenerationDto) => void; // the item changed here (e.g. its public link)
  /** Failed creation: start it again with the same settings (falls back to onReuse when it needs its photos). */
  onRetry?: (g: GenerationDto) => Promise<void>;
  /** Remove the creation (anything that is not rendering). */
  onDelete?: (g: GenerationDto) => Promise<void>;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const canUpscale = !!g && g.status === "DONE" && isVideo(g) && g.kind !== "upscale";
  const hd = usePrice(canUpscale ? { kind: "upscale", parentId: g!.id, upscaler: "hd" } : null);
  const hdPro = usePrice(canUpscale ? { kind: "upscale", parentId: g!.id, upscaler: "hd-pro" } : null);
  const [raised, setRaised] = useState<{ upscaler: string; credits: number; error: string } | null>(null);
  useEffect(() => setRaised(null), [g?.id]);
  const upscalePrice = (u: "hd" | "hd-pro") => (raised?.upscaler === u ? raised.credits : u === "hd" ? hd : hdPro);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (g && !d.open) d.showModal();
    if (!g && d.open) d.close();
  }, [g]);

  const fx = g?.effect ? EFFECTS.find((e) => e.id === g.effect) : undefined;
  const done = !!g && g.status === "DONE" && !!g.url;
  const what = g && isVideo(g) ? "video" : "image";
  // A phone's view of the list: each creation fills the screen with who made it, its words and the one thing to do next.
  const list = g ? (items?.some((x) => x.id === g.id) && onOpen ? items : [g]) : [];
  const slideOf = (x: GenerationDto): FeedSlide => {
    const xfx = x.effect ? EFFECTS.find((e) => e.id === x.effect) : undefined;
    const ok = x.status === "DONE" && !!x.url;
    return {
      key: x.id,
      media: { src: ok ? x.url : null, poster: x.poster, kind: isVideo(x) ? "video" : "image", aspect: x.aspect, alt: x.prompt || titleOf(x) },
      status: (
        <div className="flex flex-col items-center gap-3">
          {isRunning(x) && <span aria-hidden="true" className="h-9 w-9 animate-spin rounded-full border-2 border-white/20 border-t-white motion-reduce:animate-none" />}
          <p className={isRunning(x) ? "text-white/80" : "text-danger"}>{statusLine(x)}</p>
        </div>
      ),
      maker: { name: owner?.name || "You", mark: owner?.initial ?? "Y", picture: owner?.picture },
      title: titleOf(x),
      // a creation made from the product's picks shows what was picked, not the long prompt built from them
      words: x.picks != null ? productNames(x.picks).join(", ") || null : x.prompt || null,
      note: x.modelName,
      save: ok ? x.url : null,
      cta: !ok
        ? null
        : x.picks != null
          ? productAgain(x.id)
          : x.kind === "image" && onAnimate
          ? { label: "Animate this image", onClick: () => onAnimate(x) }
          : xfx
            ? { label: `Make another ${xfx.name}`, href: `/effects/${xfx.id}${x.prompt ? `?subject=${encodeURIComponent(x.prompt)}` : ""}` }
            : onReuse
              ? { label: "Reuse prompt", onClick: () => onReuse(x) }
              : null,
    };
  };
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={g ? titleOf(g) : "Your creation"}
      // The whole screen. Phones: everything scrolls (the clip, then the panel). Desktop: only the panel scrolls.
      className="m-0 h-[100dvh] max-h-none w-screen max-w-none overflow-y-auto overscroll-contain bg-bg p-0 text-ink backdrop:bg-black/80 md:overflow-hidden"
    >
      {g && (
        <ClipStage
          onClose={onClose}
          feed={{ slides: list.map(slideOf), at: Math.max(0, list.findIndex((x) => x.id === g.id)), onAt: (i) => list[i] && list[i].id !== g.id && onOpen?.(list[i]) }}
          media={{ src: done ? g.url : null, poster: g.poster, kind: isVideo(g) ? "video" : "image", aspect: g.aspect, alt: g.prompt || titleOf(g) }}
          status={<p className={isRunning(g) ? "text-muted" : "text-danger"}>{statusLine(g)}</p>}
          panel={
            <>
              <ClipHeader maker={{ name: owner?.name || "You", mark: owner?.initial ?? "Y", picture: owner?.picture }} title={titleOf(g)} facts={factsOf(g)} onClose={onClose} />
              {(fx || g.modelName) && (
                <div className="-mt-2 space-y-1">
                  {fx && <ClipEffect id={fx.id} name={fx.name} />}
                  {g.modelName && <ClipModel name={g.modelName} />}
                </div>
              )}

              {done && (
                <div className="space-y-4">
                  <a href={g.url!} download className="btn-ghost w-full">
                    Save the {what}
                  </a>
                  {/* One bright button per panel: an image's is Animate, below. */}
                  <ShareBlock source={{ kind: "owned", g, onChange }} title={`Watch this ${what} I made with TimeGennie`} quiet={g.kind === "image"} />
                </div>
              )}

              {/* a creation made from the product's picks says what was picked, never the prompt built from them */}
              {g.picks != null ? (
                productNames(g.picks).length > 0 && <p className="text-sm text-muted">{productNames(g.picks).join(", ")}</p>
              ) : g.prompt && (
                <ClipWords
                  label={g.kind === "talking" ? "Script" : g.effect ? "Your words" : "Prompt"}
                  text={g.prompt}
                  more={g.finalPrompt && g.finalPrompt !== g.prompt ? { label: "Full prompt we sent", text: g.finalPrompt } : undefined}
                />
              )}

              <section aria-label="Next" className="flex flex-col gap-2">
                {g.status === "DONE" && g.picks != null && productAgain(g.id) && (
                  <Link href={productAgain(g.id)!.href} className="btn-primary text-center">
                    {productAgain(g.id)!.label}
                  </Link>
                )}
                {g.status === "DONE" && g.kind === "image" && g.picks == null && onAnimate && (
                  <button onClick={() => onAnimate(g)} className="btn-primary">
                    Animate this image
                  </button>
                )}
                {/* What to do next, in TimeGennie's blue (Patryk 10.11: "nie takie szare"), below the one bright button. */}
                {fx ? (
                  <Link href={`/effects/${fx.id}${g.prompt ? `?subject=${encodeURIComponent(g.prompt)}` : ""}`} className="btn-tint text-center">
                    Make another {fx.name}
                  </Link>
                ) : (
                  g.picks == null &&
                  onReuse && (
                    <button onClick={() => onReuse(g)} className="btn-tint">
                      Reuse prompt
                    </button>
                  )
                )}
                {canUpscale && (
                  <div className="mt-2 rounded-xl bg-black/25 p-4">
                    <h3 className="text-sm font-medium">Upscale to HD</h3>
                    <p className="text-xs text-muted">Twice the resolution, in about a minute. HD sharpens; HD Pro rebuilds real detail.</p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {(["hd", "hd-pro"] as const).map((u) => (
                        <button
                          key={u}
                          disabled={busy !== null}
                          onClick={async () => {
                            setBusy(u);
                            const r = await onUpscale(g, u, upscalePrice(u));
                            setRaised(r ? { upscaler: u, ...r } : null);
                            setBusy(null);
                          }}
                          className="btn-tint"
                        >
                          {busy === u ? "Starting…" : `${u === "hd" ? "HD" : "HD Pro"} for ${upscalePrice(u) ?? "…"} Moments`}
                        </button>
                      ))}
                    </div>
                    {raised && (
                      <p role="alert" className="mt-2 text-xs text-danger">
                        {raised.error}
                      </p>
                    )}
                  </div>
                )}
                {g.status === "FAILED" && onRetry && (
                  <button
                    disabled={busy !== null}
                    onClick={async () => {
                      setBusy("retry");
                      await onRetry(g);
                      setBusy(null);
                    }}
                    className="btn-primary"
                  >
                    {busy === "retry" ? "Starting…" : "Try again"}
                  </button>
                )}
                {onDelete && !isRunning(g) && (
                  <button
                    disabled={busy !== null}
                    onClick={async () => {
                      if (!confirm("Delete this creation? This cannot be undone.")) return;
                      setBusy("delete");
                      await onDelete(g);
                      setBusy(null);
                    }}
                    className="self-end text-xs text-muted hover:text-danger"
                  >
                    {busy === "delete" ? "Deleting…" : "Delete"}
                  </button>
                )}
              </section>
            </>
          }
        />
      )}
    </dialog>
  );
}
