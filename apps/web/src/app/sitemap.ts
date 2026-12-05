import type { MetadataRoute } from "next";
import { LEGAL_DOCS } from "@/legal/company";
import { abs } from "@/seo";
import { livePosts } from "@/stopPages";

// The stop pages go live on their publish day without a deploy (stopPages.ts), so the sitemap is made again every hour like
// the pages: without this it was fixed at build time and a page that came out stayed out of it (5.12: desert-planet-portrait).
export const revalidate = 3600;

export default function sitemap(): MetadataRoute.Sitemap {
  // the day the pages last changed, not the request's (SEO audit 30.11.2026): move it when the home, About or the blog change
  const now = new Date("2026-11-30T00:00:00Z");
  return [
    { url: abs("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: abs("/about"), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: abs("/blog"), lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    // the stops' own search pages (stopPages.ts)
    ...livePosts().map((p) => ({ url: abs(`/through-time/${p.slug}`), lastModified: new Date(`${p.updated}T00:00:00Z`), changeFrequency: "monthly" as const, priority: p.stop === "now" ? 0.8 : 0.7 })),
    { url: abs("/legal"), lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    ...LEGAL_DOCS.map((d) => ({ url: abs(`/${d.slug}`), lastModified: new Date(`${d.updated}T00:00:00Z`), changeFrequency: "yearly" as const, priority: 0.2 })),
  ];
}
