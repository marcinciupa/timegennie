import type { Metadata } from "next";
import { shareCard } from "@/lib/shareCards";
import { ExploreFeed } from "./ExploreFeed";
import { currentUserId } from "@/lib/auth";
import { exploreCount, exploreKind, explorePage, exploreTab } from "@/lib/explore";
import { APP_URL } from "@/lib/share";

// Explore (#T1553): what people made and shared as Public, for anyone, no account needed. The one page of the app
// (with the Public /s/ pages it links to) that search engines may index; its other views (Top, Liked, a filter, an
// open clip) are the same page to them. While nothing is on it, it is not for them either: an empty page in a search
// result helps nobody.

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ tab?: string; kind?: string }> };

const CARD = shareCard("og/explore", "The Exhibition: faces of the sample people through time, developed with TimeGennie");
const TITLE = "The Exhibition: AI photos through time made with TimeGennie";
const DESCRIPTION = "Pictures people developed with TimeGennie and chose to show: themselves as a cave painting, a 1950s slide, a far future and more. Open one, give it a heart, or develop your own.";

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const plain = exploreTab(sp.tab) === "new" && exploreKind(sp.kind) === "all";
  const index = plain && (await exploreCount()) > 0;
  return {
    metadataBase: new URL(APP_URL),
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: `${APP_URL}/explore` },
    robots: { index, follow: true },
    openGraph: { type: "website", siteName: "TimeGennie", url: `${APP_URL}/explore`, title: TITLE, description: DESCRIPTION, images: [CARD.image] },
    twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [CARD.image.url] },
  };
}

export default async function ExplorePage({ searchParams }: Props) {
  const sp = await searchParams;
  const tab = exploreTab(sp.tab);
  const kind = exploreKind(sp.kind);
  const userId = await currentUserId();
  const initial = await explorePage({ tab, kind, userId });
  // A new view, or a new viewer, starts the list again: what was loaded belongs to the old one.
  return <ExploreFeed key={`${tab}:${kind}:${userId ? 1 : 0}`} tab={tab} kind={kind} initial={initial} signedIn={!!userId} />;
}
