import type { MetadataRoute } from "next";
import { exploreLinks } from "@/lib/explore";
import { APP_URL } from "@/lib/share";

// Explore and every creation on it (#T1553): only what its owner shared as Public. A Link only page is never here.
// Read from the database on each request, so a creation taken off Explore leaves the map at once.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const links = await exploreLinks();
  // While nothing is Public the map is empty: Explore itself is not for search engines until something is on it.
  if (!links.length) return [];
  return [
    { url: `${APP_URL}/explore`, lastModified: links[0].at, changeFrequency: "daily", priority: 0.8 },
    ...links.map((l) => ({
      url: `${APP_URL}/s/${l.id}`,
      lastModified: l.at,
      changeFrequency: "monthly" as const,
      priority: 0.5,
      ...(l.poster ? { images: [`${APP_URL}/s/${l.id}/${l.poster}`] } : {}),
    })),
  ];
}
