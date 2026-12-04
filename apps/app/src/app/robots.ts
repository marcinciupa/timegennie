import type { MetadataRoute } from "next";
import { APP_URL } from "@/lib/share";

// What search engines may read on app.timegennie.app (#T1553). Explore and the pages of creations shared as Public are
// for them; every other page says "noindex" itself (the layout), and a Link only page does too, so they stay readable:
// a crawler that may not open a page never sees that word. Closed: the API, the panel, sign-in for chat apps, and the
// files people did not share.
// Answered on each request: built once, it would carry the address the image was built with, not the one it runs at.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: ["/explore", "/s/"], disallow: ["/api/", "/admin", "/media/", "/oauth/", "/mcp"] }],
    sitemap: `${APP_URL}/sitemap.xml`,
  };
}
