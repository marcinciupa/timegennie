import type { MetadataRoute } from "next";
import { LEGAL_DOCS } from "@/legal/company";
import { abs } from "@/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: abs("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: abs("/mcp"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: abs("/about"), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: abs("/blog"), lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    // the stops' own search pages (the first one, 30.11.2026)
    { url: abs("/through-time/1930s-glamour-portrait"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: abs("/through-time/2070s-cyberpunk-portrait"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: abs("/through-time/see-yourself-older-and-younger"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: abs("/legal"), lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    ...LEGAL_DOCS.map((d) => ({ url: abs(`/${d.slug}`), lastModified: new Date(`${d.updated}T00:00:00Z`), changeFrequency: "yearly" as const, priority: 0.2 })),
  ];
}
