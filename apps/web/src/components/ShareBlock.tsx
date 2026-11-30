"use client";

import { useEffect, useState } from "react";
import { ShareIcon, type ShareIconName } from "./ShareIcons";

// Copy of apps/app/src/components/ShareBlock.tsx (edit there, then copy; only these lines differ). The landing shares
// clips that are public already (an effect's examples), so the "owned" kind is never used here: its type stands in
// for the app's GenerationDto to keep the rest of the file the same.
type GenerationDto = {
  id: string;
  kind: string;
  effect: string | null;
  url: string | null;
  share: { path: string; views: number; listed: boolean; likes: number } | null;
  shareBlocked: boolean;
  exploreBlocked: boolean;
  fromPhoto: boolean;
};

// Sharing one clip, always in view (Patryk 10.11: "copy link, WhatsApp czy inne sociale"):
// - the owner's own creation: the first share makes its public link /s/<id> (a player page with a preview card in chats),
//   which can be stopped; until then the buttons say what they will do. Phones also get "Send the video" (the file itself:
//   TikTok, Reels and Shorts take uploads, not links).
// - a clip that is public already (an effect's example, a public link page): the address is known, nothing to create.
//
// Who can find it (#T1553, Patryk 12.11: what people share lands in one place, and Google sees it): the owner says so
// before the link exists and can change it after. Public: on the Exhibition and open to search engines. Link only: off
// TimeGennie's pages, never indexed, as every link was before. Public is what the choice starts on, except for a creation
// made from an uploaded picture (a photo of somebody, most likely), which starts on Link only. "Link only" never
// promises a secret: whoever has the link can pass it on.

const e = encodeURIComponent;

type Target = { icon: ShareIconName; label: string; href: (url: string) => string; popup: boolean };

export type ShareSource =
  | { kind: "owned"; g: GenerationDto; onChange?: (g: GenerationDto) => void }
  | { kind: "public"; url: string; what: "video" | "image" };

function views(n: number) {
  return n === 0 ? "No views yet" : n === 1 ? "1 view" : `${n.toLocaleString("en-US")} views`;
}
const likes = (n: number) => (n === 1 ? "1 like" : `${n.toLocaleString("en-US")} likes`);

const OFF_EXPLORE = "It was taken off the Exhibition after a review, so it can only be shared by its link.";

/** `quiet`: next to another main button (the effect page's Download), Copy link stays plain. `compact`: a narrow column, icons
 *  without their names (the name is in the tooltip and for screen readers). */
export function ShareBlock({ source, title, text = "Made with TimeGennie", quiet = false, compact = false }: { source: ShareSource; title: string; text?: string; quiet?: boolean; compact?: boolean }) {
  const g = source.kind === "owned" ? source.g : null;
  const what = source.kind === "owned" ? (g!.kind === "image" ? "image" : "video") : source.what;
  const [origin, setOrigin] = useState("");
  const [canSheet, setCanSheet] = useState(false);
  const [canFileSheet, setCanFileSheet] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showField, setShowField] = useState(false);
  const [confirmStop, setConfirmStop] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Who can find it, until the link exists; after that the link itself says (g.share.listed).
  const [choice, setChoice] = useState<boolean | null>(null);
  const publicNow = g?.share ? g.share.listed : (choice ?? (!!g && !g.fromPhoto && !g.exploreBlocked));
  const fileName = g ? `timegennie-${g.effect ?? g.kind}-${g.id.slice(-6)}.${(g.url ?? "").split(".").pop() || "mp4"}` : "";

  useEffect(() => {
    setOrigin(window.location.origin);
    setCanSheet(typeof navigator.share === "function");
    if (g?.url) {
      const probe = new File([new Blob()], fileName, { type: what === "image" ? "image/png" : "video/mp4" });
      setCanFileSheet(!!navigator.canShare?.({ files: [probe] }));
    }
  }, [g?.url, fileName, what]);
  useEffect(() => {
    setConfirmStop(false);
    setShowField(false);
    setError(null);
    setChoice(null);
  }, [g?.id]);

  // Phones need the file ready before the tap (the share sheet must open inside the tap), so it is fetched up front.
  useEffect(() => {
    if (!canFileSheet || !g?.url) return;
    let alive = true;
    fetch(g.url)
      .then((r) => r.blob())
      .then((b) => alive && setFile(new File([b], fileName, { type: b.type || (what === "image" ? "image/png" : "video/mp4") })))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [canFileSheet, g?.url, fileName, what]);

  const url = source.kind === "public" ? source.url : g?.share && origin ? `${origin}${g.share.path}` : null;

  async function makeLink(): Promise<string | null> {
    if (url) return url;
    if (!g) return null;
    setBusy(true);
    setError(null);
    const r = await fetch(`/api/generations/${g.id}/share`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ listed: publicNow }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r?.ok || !j.item?.share) {
      setError(j.error ?? "The link couldn't be made. Try again.");
      return null;
    }
    if (source.kind === "owned") source.onChange?.(j.item);
    return `${window.location.origin}${j.item.share.path}`;
  }

  // Public or Link only. Before the link exists it is only a choice; after, the link changes at once.
  async function find(pub: boolean) {
    if (!g || pub === publicNow || busy) return;
    setError(null);
    if (!g.share) return setChoice(pub);
    setBusy(true);
    const r = await fetch(`/api/generations/${g.id}/share`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ listed: pub }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r?.ok || !j.item) return setError(j.error ?? "That didn't work. Try again.");
    if (source.kind === "owned") source.onChange?.(j.item);
  }

  async function stop() {
    if (!g) return;
    setBusy(true);
    const r = await fetch(`/api/generations/${g.id}/share`, { method: "DELETE" }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r?.ok || !j.item) return setError(j.error ?? "That didn't work. Try again.");
    if (source.kind === "owned") source.onChange?.(j.item);
    setConfirmStop(false);
    setShowField(false);
  }

  async function copyLink() {
    const link = await makeLink();
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setShowField(true); // the browser said no (the tap is over): the link stays in a field to copy by hand
    }
  }

  // A chat or a network: the window opens inside the tap, so no pop-up blocker stops it, and gets its address once the
  // link exists.
  async function open(t: Target) {
    const w = t.popup ? window.open("about:blank", "_blank") : null;
    const link = await makeLink();
    if (!link) return w?.close();
    if (w) {
      w.opener = null;
      w.location.href = t.href(link);
    } else window.location.href = t.href(link);
  }

  async function sheet() {
    const link = await makeLink();
    if (link) navigator.share({ url: link, title, text }).catch(() => {});
  }

  if (g?.shareBlocked)
    return (
      <section aria-label="Share" className="text-sm text-muted">
        This {what} can&apos;t be shared. It was turned off after a review.
      </section>
    );

  const targets: Target[] = [
    { icon: "whatsapp", label: "WhatsApp", href: (u) => `https://wa.me/?text=${e(`${text} ${u}`)}`, popup: true },
    { icon: "x", label: "X", href: (u) => `https://x.com/intent/tweet?text=${e(text)}&url=${e(u)}`, popup: true },
    { icon: "facebook", label: "Facebook", href: (u) => `https://www.facebook.com/sharer/sharer.php?u=${e(u)}`, popup: true },
    { icon: "telegram", label: "Telegram", href: (u) => `https://t.me/share/url?url=${e(u)}&text=${e(text)}`, popup: true },
    { icon: "reddit", label: "Reddit", href: (u) => `https://www.reddit.com/submit?url=${e(u)}&title=${e(title)}`, popup: true },
    { icon: "mail", label: "Email", href: (u) => `mailto:?subject=${e(title)}&body=${e(`${text}\n\n${u}`)}`, popup: false },
  ];
  const round = `flex ${compact ? "h-10 w-10" : "h-11 w-11"} items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-ink transition group-hover:border-accent/60 group-hover:text-accent group-disabled:opacity-50`;
  const cell = `group flex ${compact ? "w-10" : "w-12"} flex-col items-center gap-1.5 text-[11px] text-muted hover:text-ink`;

  return (
    <section aria-label="Share" className="space-y-3">
      {g && (
        <div role="group" aria-labelledby={`find-${g.id}`} data-share-find={publicNow ? "public" : "link"}>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <h3 id={`find-${g.id}`} className="text-[13px] font-medium text-muted">
              Who can find it
            </h3>
            <div className="seg">
              <button type="button" aria-pressed={publicNow} disabled={busy || g.exploreBlocked} onClick={() => find(true)} className="disabled:opacity-50">
                Public
              </button>
              <button type="button" aria-pressed={!publicNow} disabled={busy} onClick={() => find(false)}>
                Link only
              </button>
            </div>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted" aria-live="polite">
            {/* Before the link exists the words say what sharing will do; after, what is so. */}
            {publicNow
              ? g.share
                ? "Anyone can find it: on TimeGennie's Exhibition and in search engines like Google."
                : "Sharing puts it on TimeGennie's Exhibition, where anyone can see it, and lets search engines like Google find it."
              : g.exploreBlocked
                ? OFF_EXPLORE
                : g.share
                  ? "Only the people you send the link to. It stays off the Exhibition and out of search engines."
                  : `Sharing makes a link for the people you send it to. It stays off the Exhibition and out of search engines.${choice === null && g.fromPhoto ? " It was made from a photo, so it starts here." : ""}`}
          </p>
        </div>
      )}
      <div className="flex gap-2">
        <button onClick={copyLink} disabled={busy} className={`${quiet ? "btn-ghost" : "btn-primary"} flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-sm`}>
          <ShareIcon name="link" className="h-4 w-4" />
          {busy ? "Making the link…" : copied ? "Link copied" : "Copy link"}
        </button>
        {canFileSheet && (
          <button
            disabled={!file}
            onClick={() => file && navigator.share({ files: [file], title, text }).catch(() => {})}
            className="btn-ghost flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-sm disabled:opacity-60"
          >
            <ShareIcon name="send" className="h-4 w-4" />
            {file ? `Send the ${what}` : "Preparing…"}
          </button>
        )}
      </div>
      {(showField || (url && source.kind === "owned")) && (
        <input
          readOnly
          value={url ?? ""}
          aria-label="Public link"
          onFocus={(ev) => ev.currentTarget.select()}
          className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-[13px] text-muted focus:border-accent focus:text-ink focus:outline-none"
        />
      )}
      <ul className={`flex flex-wrap ${compact ? "gap-1.5" : "gap-x-2 gap-y-3"}`}>
        {targets.map((t) => (
          <li key={t.label}>
            <button onClick={() => open(t)} disabled={busy} className={cell} aria-label={`Share on ${t.label}`} title={compact ? t.label : undefined}>
              <span className={round}>
                <ShareIcon name={t.icon} className="h-[18px] w-[18px]" />
              </span>
              {!compact && t.label}
            </button>
          </li>
        ))}
        {canSheet && (
          <li>
            <button onClick={sheet} disabled={busy} className={cell} aria-label="More ways to share" title={compact ? "More" : undefined}>
              <span className={round}>
                <ShareIcon name="more" className="h-[18px] w-[18px]" />
              </span>
              {!compact && "More"}
            </button>
          </li>
        )}
      </ul>
      {source.kind === "owned" &&
        (confirmStop ? (
          <div className="rounded-xl border border-danger/40 bg-danger/[0.06] p-3">
            <p className="text-sm">Stop sharing? The link stops working for everyone who has it.{g?.share?.listed ? " It leaves the Exhibition too, and its likes are gone." : ""}</p>
            <div className="mt-2.5 flex gap-2">
              <button
                disabled={busy}
                onClick={stop}
                className="rounded-xl border border-danger/50 px-3 py-1.5 text-sm font-medium text-danger transition hover:bg-danger/10"
              >
                {busy ? "Stopping…" : "Stop sharing"}
              </button>
              <button onClick={() => setConfirmStop(false)} className="btn-ghost px-3 py-1.5 text-sm">
                Keep it
              </button>
            </div>
          </div>
        ) : g?.share ? (
          <p className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-muted">
            <span data-share-state>
              {g.share.listed ? "On the Exhibition, for everyone." : "Anyone with the link can see it."} {views(g.share.views)}
              {g.share.likes > 0 ? `, ${likes(g.share.likes)}` : ""}.
            </span>
            <button onClick={() => setConfirmStop(true)} className="underline-offset-4 hover:text-danger hover:underline">
              Stop sharing
            </button>
          </p>
        ) : (
          <p className="text-xs leading-relaxed text-faint">Sharing makes a link anyone can open. Your words and the photos you uploaded stay private either way.</p>
        ))}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </section>
  );
}
