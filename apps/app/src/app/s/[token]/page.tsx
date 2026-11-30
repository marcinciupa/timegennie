import type { Metadata } from "next";
import { livePricing } from "@/lib/pricing";
import { cache } from "react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Logo } from "@/components/Logo";
import { currentUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { APP_URL, BOT_UA, SHARE_ID, SITE_URL, canShare, originOf, publicFiles, shareTitle } from "@/lib/share";
import { ReportForm } from "./ReportForm";
import { ShareLike } from "./ShareLike";
import { AppFooter } from "@/components/AppFooter";
import { ShareBlock } from "@/components/ShareBlock";
import { TIMEGENNIE_MAKER, hasLiked, useWords } from "@/lib/explore";
import { initialOf } from "@/lib/nickname";
import { publicMaker } from "@/lib/profile";
import { LOOKS } from "@/lib/effects";
import { HOME } from "@/lib/home";

// A public link to one creation: no account needed. It shows the result, says it is AI-generated (EU AI Act art. 50),
// carries a heart and invites the viewer to make their own.
// Who can find it is its owner's choice (#T1553): shared as Public it is on the Exhibition, search engines may index this
// page (it says what it is in their terms too: VideoObject or ImageObject), and its files drop their "noindex";
// shared as Link only it is never indexed, as every link was before.

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ token: string }> };

const load = cache(async (token: string) => {
  if (!SHARE_ID.test(token)) return null;
  const g = await prisma.generation.findUnique({
    where: { shareId: token },
    include: { user: { select: { blockedAt: true, nickname: true, showOnShares: true, image: true, useGooglePicture: true } } },
  });
  if (!g || !canShare(g) || g.user.blockedAt) return null;
  const { kind, fx } = await originOf(g);
  const files = publicFiles(g);
  return {
    g,
    fx,
    kind,
    // Who made it: TimeGennie for what staff posted in its name, else the person, only if they show their nickname (#T1482).
    maker: g.official ? TIMEGENNIE_MAKER : publicMaker(g.user, token),
    // The words that made it, only for a post by TimeGennie itself: they are ours. A person's prompt is never shown.
    words: g.official && g.prompt ? g.prompt : null,
    isVideo: g.kind !== "image",
    title: (g.official && g.publicTitle) || shareTitle(kind, fx, g.kind === "upscale"),
    src: `/s/${token}/${files.main}`,
    poster: files.poster ? `/s/${token}/${files.poster}` : null,
  };
});

// "Collectible figure" → "collectible figure", but "FPV dive" and "3D character" stay as they are.
const lowerFirst = (s: string) => s.replace(/^[A-Z][a-z]/, (m) => m.toLowerCase());

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await load((await params).token);
  if (!s) return { title: "This link doesn't work anymore | TimeGennie" };
  const { g, fx, isVideo, title, src, poster, words } = s;
  // The maker's nickname is on the page, not here: a title travels into link previews and search results, which other
  // people keep, and a nickname hidden in the profile must be gone from what we send at once (#T1482).
  // A post by TimeGennie has a title of its own and its words: what a search result should say about this one page.
  const heading = words ? `${title}: AI ${isVideo ? "video" : "image"} made with TimeGennie` : `${title} made with TimeGennie`;
  const description = words
    ? `${words.length > 150 ? `${words.slice(0, 147).trimEnd()}…` : words}`
    : fx
      ? `Made with the ${fx.name} effect on TimeGennie. Make your own in about a minute.`
      : `An AI ${isVideo ? "video" : "picture"} made with TimeGennie. Develop your own photo through time.`;
  const pw = Math.min(540, g.width); // posters are scaled to 540 px wide (lib/previews.ts)
  // Absolute URLs: chat apps ignore relative ones (and metadataBase does not cover og:video).
  const image = poster
    ? { url: `${APP_URL}${poster}`, width: isVideo ? pw : g.width, height: isVideo ? Math.round((pw * g.height) / g.width) : g.height, alt: title }
    : undefined;
  return {
    metadataBase: new URL(APP_URL),
    title: heading,
    description,
    alternates: { canonical: `${APP_URL}/s/${g.shareId}` },
    robots: { index: !!g.listedAt, follow: true },
    openGraph: {
      type: isVideo ? "video.other" : "website",
      siteName: "TimeGennie",
      url: `${APP_URL}/s/${g.shareId}`,
      title: heading,
      description,
      images: image ? [image] : undefined,
      videos: isVideo ? [{ url: `${APP_URL}${src}`, type: "video/mp4", width: g.width, height: g.height }] : undefined,
    },
    twitter: { card: "summary_large_image", title: heading, description, images: image ? [image.url] : undefined },
  };
}

const FRAME: Record<string, { grid: string; media: string }> = {
  "9:16": {
    grid: "md:grid-cols-[auto_minmax(0,360px)] md:justify-center",
    media: "aspect-[9/16] w-[min(100%,40.5vh)] md:w-auto md:h-[min(78vh,760px)]",
  },
  "16:9": { grid: "lg:grid-cols-[minmax(0,1fr)_320px]", media: "aspect-video w-full" },
  "1:1": { grid: "md:grid-cols-[minmax(0,560px)_minmax(0,340px)] md:justify-center", media: "aspect-square w-full" },
};

export default async function SharePage({ params }: Props) {
  const s = await load((await params).token);
  if (!s) notFound();
  const free = (await livePricing()).freeImagesPerDay;
  const { g, fx, kind, maker, words, isVideo, title, src, poster } = s;

  // TimeGennie's own post made from words: the one bright button fills the form with them.
  const own = words && !fx ? useWords(kind, words) : null;
  const make = own ? own.href : fx ? `/effects/${fx.id}` : HOME;
  const makeLabel = own ? own.label : fx ? `Make your own ${lowerFirst(fx.name)}` : `Make your own ${isVideo ? "video" : "image"}`;
  const frame = FRAME[g.aspect] ?? FRAME["9:16"];
  const viewer = await currentUserId();
  const liked = await hasLiked(viewer, g.id);

  // Count real visits: not link previews or crawlers, not the owner checking their own link.
  const ua = (await headers()).get("user-agent") ?? "";
  if (!BOT_UA.test(ua) && viewer !== g.userId) {
    await prisma.generation.update({ where: { id: g.id }, data: { shareViews: { increment: 1 } } }).catch(() => {});
  }

  // For search engines, only when the owner made it Public: what this is, in schema.org's words. A video needs its
  // picture to be listed as one. "trainedAlgorithmicMedia" is IPTC's name for AI-generated. The maker's nickname is
  // not in it, as it is not in the title: only on the page, where hiding it works at once.
  const url = `${APP_URL}/s/${g.shareId}`;
  const published = (g.listedAt ?? g.sharedAt ?? g.createdAt).toISOString();
  const about = words ?? (fx ? `${fx.blurb}. Made with the ${fx.name} effect on TimeGennie.` : `An AI ${isVideo ? "video" : "image"} made with TimeGennie.`);
  const common = {
    "@context": "https://schema.org",
    name: title,
    description: about,
    url,
    ...(maker && "official" in maker ? { creator: { "@type": "Organization", name: "TimeGennie", url: SITE_URL } } : {}),
    publisher: { "@type": "Organization", name: "TimeGennie", url: SITE_URL },
    digitalSourceType: "https://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia",
    interactionStatistic: [
      { "@type": "InteractionCounter", interactionType: { "@type": "LikeAction" }, userInteractionCount: g.likeCount },
      { "@type": "InteractionCounter", interactionType: { "@type": "WatchAction" }, userInteractionCount: g.shareViews },
    ],
  };
  const data = !g.listedAt
    ? null
    : isVideo
      ? poster && {
          ...common,
          "@type": "VideoObject",
          thumbnailUrl: [`${APP_URL}${poster}`],
          contentUrl: `${APP_URL}${src}`,
          uploadDate: published,
          ...(g.seconds ? { duration: `PT${g.seconds}S` } : {}),
          width: g.width,
          height: g.height,
        }
      : { ...common, "@type": "ImageObject", contentUrl: `${APP_URL}${src}`, datePublished: published, width: g.width, height: g.height, creditText: "TimeGennie" };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Nothing in it is somebody's words, and "<" still can't end the script early. */}
      {data && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />}
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4 sm:px-6">
        <a href={SITE_URL} aria-label="TimeGennie home">
          <Logo height={34} />
        </a>
        <a href={make} className="btn-primary ml-auto">
          Make your own
        </a>
      </header>

      {/* Top-aligned, so opening the report form never moves the video. */}
      <main className={`mx-auto grid w-full max-w-6xl flex-1 items-start gap-8 px-4 pb-16 pt-2 sm:px-6 md:gap-12 ${frame.grid}`}>
        <figure className={`stage-frame stage-glow mx-auto overflow-hidden ${frame.media}`}>
          {isVideo ? (
            <video
              src={src}
              poster={poster ?? undefined}
              autoPlay
              muted
              loop
              playsInline
              controls
              preload="metadata"
              className="h-full w-full rounded-xl bg-black object-contain"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={title} className="h-full w-full rounded-xl bg-black object-contain" />
          )}
        </figure>

        <section className="min-w-0 md:pt-12">
          <p className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-raised/70 px-3 py-1 text-xs font-medium text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-[image:var(--gradient)]" aria-hidden="true" />
            AI-generated
          </p>
          <h1 className="mt-4 text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.02em]">{title}</h1>
          {/* Who made it: the nickname they chose, with their picture over its letter (a picture that is not there leaves the letter). */}
          {maker && (
            <p className="mt-4 flex items-center gap-2 text-[15px]" data-share-maker={"official" in maker ? "timegennie" : "person"}>
              {"official" in maker ? (
                // TimeGennie's own posts carry its mark, as its examples do everywhere else.
                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#1c1c1c]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/icon-192.png" alt="" className="h-5 w-5 rounded-[22%]" />
                </span>
              ) : (
                <span aria-hidden="true" className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line-strong bg-raised text-sm font-semibold">
                  {initialOf(maker.name)}
                  {maker.picture && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={maker.picture} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  )}
                </span>
              )}
              <span className="min-w-0 truncate">
                <span className="text-muted">Made by </span>
                <span className="font-medium">{maker.name}</span>
              </span>
            </p>
          )}
          {/* Under "Made by TimeGennie" the line "Made with TimeGennie." would say it twice. */}
          {(fx || !words) && (
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              {fx ? `${fx.blurb}. Made with the ${fx.name} effect on TimeGennie.` : "Made with TimeGennie."}
            </p>
          )}
          {/* TimeGennie's own post: the words that made it, for the reader and for whoever wants to make one like it. */}
          {words && (
            <section aria-label="The words" className="mt-4 rounded-xl bg-panel/70 p-4" data-share-words>
              <h2 className="text-[13px] font-medium text-muted">The words that made it</h2>
              <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed">{words}</p>
            </section>
          )}
          <ShareLike token={g.shareId!} likes={g.likeCount} liked={liked} signedIn={!!viewer} />
          <div className="mt-8 flex flex-col gap-2">
            <a href={make} className="btn-primary btn-lg text-center">
              {makeLabel}
            </a>
            {/* the looks catalog, only when the app has one (lib/effects.ts) */}
            {(fx || LOOKS.length > 0) && (
              <a href={fx ? `${SITE_URL}/effects/${fx.id}` : `${SITE_URL}/effects`} className="btn-ghost btn-lg text-center">
                {fx ? "See more examples" : "Browse looks"}
              </a>
            )}
            {/* What other people made and chose to show (#T1553). */}
            <a href="/explore" className="px-5 py-2 text-center text-[15px] text-muted underline-offset-4 hover:text-ink hover:underline" data-share-explore>
              See the Exhibition
            </a>
          </div>
          {/* Whoever got the link can pass it on (Patryk 10.11). */}
          <section aria-label="Share" className="mt-8 space-y-3">
            <h2 className="text-[13px] font-medium text-muted">Share it</h2>
            <ShareBlock source={{ kind: "public", url: `${APP_URL}/s/${g.shareId}`, what: isVideo ? "video" : "image" }} title={`${title} made with TimeGennie`} quiet />
          </section>
          <p className="mt-6 text-sm leading-relaxed text-faint">
            {isVideo
              ? "Every video shows its price in Moments before you create it. Images come out of the free Moments you get every day."
              : "Every day TimeGennie gives you free Moments for images. Any of them can become a video."}
          </p>
          <ReportForm token={g.shareId!} what={isVideo ? "video" : "image"} />
        </section>
      </main>

      <AppFooter full />
    </div>
  );
}
