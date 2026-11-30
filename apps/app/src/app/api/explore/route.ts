import { NextResponse } from "next/server";
import { currentUserId } from "@/lib/auth";
import { exploreKind, explorePage, exploreTab } from "@/lib/explore";

// One page of Explore (#T1553), for the list as it grows under the reader: ?tab=new|top|liked&kind=all|videos|images
// &after=<where the last page ended>. Open to everyone; `liked` on each item, and the Liked tab, are the caller's own.
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const userId = await currentUserId();
  const page = await explorePage({ tab: exploreTab(q.get("tab")), kind: exploreKind(q.get("kind")), after: q.get("after"), userId });
  return NextResponse.json(page, { headers: { "Cache-Control": "private, no-store" } });
}
