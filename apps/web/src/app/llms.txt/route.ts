import { COMPANY, LEGAL_DOCS } from "@/legal/company";
import { publicPricing } from "@/pricing";
import { abs } from "@/seo";
import { livePosts } from "@/stopPages";

// A short map of the site for language models (https://llmstxt.org): what TimeGennie is, what it costs, and the pages that
// are out. The stop pages come from stopPages.ts (a page shows up here on its publish day, like in the sitemap) and the
// prices from the app, so it cannot drift from the site. It costs little; what makes a difference is the content it points
// to and mentions elsewhere (docs/SEO-GEO.md in the studio repo).
export const revalidate = 3600;

const APP = process.env.NEXT_PUBLIC_APP_URL || "https://app.timegennie.app";

export async function GET() {
  const p = await publicPricing();
  const packs = p.packs.map((k) => `$${k.usd} for ${k.credits} Moments`).join(", ");
  const lines: string[] = [
    "# TimeGennie",
    "",
    "> TimeGennie is an AI time machine for your photo: pick any moment on the timeline, from a cave wall in 36,000 BCE to the last light of the universe, and see your own face as a picture of that time.",
    "",
    `Your face, your features and your skin tone stay yours; only the medium, the light, the clothes and the setting change. You can also see yourself older or younger, from 5 to 95. The app runs in the browser at ${APP}. Every account gets free Moments every day, enough for one picture. After that a picture costs about ${p.items.edit} Moments and the price is always shown before you start. Moment packs: ${packs}. TimeGennie is run by ${COMPANY.name} in Malta and built on deAPI (https://deapi.ai).`,
    "",
    "## Start here",
    "",
    `- [Home](${abs("/")}): the timeline, how it works, prices and questions`,
    `- [Blog](${abs("/blog")}): looks from every time, shown on real examples`,
    `- [About](${abs("/about")}): what TimeGennie is and who runs it`,
    "",
    "## Looks from every time",
    "",
  ];
  for (const post of livePosts()) lines.push(`- [${post.title}](${abs(`/through-time/${post.slug}`)}): ${post.line}`);
  lines.push("", "## Legal", "");
  for (const d of LEGAL_DOCS) lines.push(`- [${d.title}](${abs(`/${d.slug}`)})`);
  lines.push(`- [Company details](${abs("/legal")})`, "");
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
