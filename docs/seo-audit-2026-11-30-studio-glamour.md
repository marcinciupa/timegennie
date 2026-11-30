# SEO audit: `/through-time/studio-glamour` (30.11.2026)

**What was checked:** the page rendered on the dev landing (`apps/web/src/app/through-time/studio-glamour/page.tsx`) at 1366 x 768 and 390 x 844, with its HTML head, headings, images, links, structured data, the sitemap and robots, and speed measured headless. There is no live site yet, so search volumes and rankings are not measured. The phrases below are the ones the page aims at.

Target phrases (proposed):
- **Main:** "1930s glamour portrait".
- **Close variants:**
  - "1930s studio portrait";
  - "vintage glamour photo of me";
  - "1930s photo of yourself";
  - "old black and white portrait from a selfie";
  - "1940s glamour portrait".

## What is already good

- **Technical basics:**
  - one H1, `lang="en"`, a canonical and a viewport;
  - in the sitemap, and robots allows it;
  - the dev server's `no-store` is dev only.
- **Speed and stability:**
  - the LCP is the hero portrait, at 76 to 140 ms locally;
  - CLS is 0, because every image has a width and a height;
  - pictures total about 245 KB, each under 60 KB.
- **Structured data:** HowTo, FAQPage and three ImageObjects. The JSON-LD is valid.
- **Images:** real, unique ones (our own renders) with descriptive alt text. The hidden "before" duplicates have an empty alt, as they should.
- **Content and links:**
  - the search sections sit below the fold, so people and search engines both get what they need;
  - the CTA links are crawlable `<a href>`.

## Findings, ranked

| # | Impact | Finding | Fix |
|---|---|---|---|
| 1 | High | **The H1 lacks the main phrase.** "You, in a 1930s studio portrait" has no "glamour". The H1 is the strongest on-page signal after the title. | "You, in a 1930s glamour portrait": still human, now with the phrase. Marcin's call: the top is copy. |
| 2 | High | **The title is 70 characters and gets cut** (Google shows about 60). It also says "Studio Glamour Portrait", not the phrase people type. | "1930s Glamour Portrait of You, from a Selfie \| TimeGennie" (56) |
| 3 | High | **The content is thin:** about 400 words of the page's own text (619 with the header and footer). Rival "1930s photo effect" pages run 800 to 1,500. | Add, below the fold: |
| | | | - a short history of the studio portrait (the 1930s and 1940s, the 8 x 10 camera, retouching); |
| | | | - "Tips for the best result" (which selfie, light, glasses); |
| | | | - "Who it suits" (women and men, any age, with the age dial). |
| | | | Never name a studio, a film or a person (family rule). |
| 4 | High | **No internal links to other stops.** The breadcrumb's "Through time" goes to an anchor on the home page, so the page is an island once more stop pages exist. | A "Nearby in time" row (the 1920s, 1950s and 1958 slide stops) linking to their pages, or to the timeline until they exist. Link to this page from the home page's strip tile and from the app's stop card. |
| 5 | Medium | **The meta description is about 200 characters** (cut at about 155) and opens with the light setup, not the benefit. | "Turn one selfie into a 1930s glamour portrait: the spotlight, the glow, the deep blacks. Still you. Your first picture each day is free." (about 150) |
| 6 | Medium | **The social cards disagree.** `og:image` is a 600 x 800 portrait (cropped on most networks), and `twitter:image` is still the skeleton's `/og.png`. | A 1200 x 630 card per stop (the selfie, an arrow, the 1938 portrait, drawn by `ImageResponse` or exported once), set for both `openGraph.images` and `twitter.images`. |
| 7 | Medium | **No BreadcrumbList.** The visible crumbs have no structured data, so the search result shows the bare URL path. | Add a BreadcrumbList to the JSON-LD graph (Home > Through time > 1930s studio glamour). |
| 8 | Medium | **The ImageObjects use relative URLs** and carry no credit. Google wants absolute `contentUrl`, and `creditText` / `creator` / `copyrightNotice` give them the image metadata badge. | Build absolute URLs from `SITE` and add `creditText: "TimeGennie"` and `creator: {"@type":"Organization","name":"TimeGennie"}`. |
| 9 | Medium | **The slug has no year or phrase:** `/through-time/studio-glamour`. | `/through-time/1930s-glamour-portrait`. It is new and unlinked, so changing it now costs nothing; later it needs a redirect. Decide the pattern for all 257 stops at once. |
| 10 | Low | **The image file names are internal** (`studio-glamour-man2-round-23-glamour-lowkey.jpg`). | Descriptive names in `public/examples/stops/`, for example `1930s-glamour-portrait-low-key.jpg`. |
| 11 | Low | **The LCP image has no priority hint.** It is fast locally, but on a real network the hero portrait competes with the fonts. | `fetchPriority="high"` on the hero portrait, `decoding="async"` on the rest. Serve WebP (about 30% smaller) once the stop pages are built from a script. |
| 12 | Low | **The FAQ and HowTo rich results are mostly gone** (Google limited FAQ rich results to a few kinds of sites in 2023 and dropped HowTo). They still help understanding and other engines, but expect no stars or steps in Google. | Keep them, at no cost. Do not count on them for clicks. |
| 13 | Low | **The footer's column titles are H2s** (Create, Company, Platform), mixing them into the page's outline. | Make them `<p>` or `<h3>` in `Chrome.tsx`: one change for the whole landing. |
| 14 | Low | **The 1940s are in the stop's dates (1930 to 1949) but nowhere in the text.** | One sentence that mentions "1930s and 1940s" under "What is…". |
| 15 | Decision | **"Old Hollywood glamour"** is the phrase most people search for this look. The family rule keeps film and industry names out of the copy. | Marcin's call. Without it, "old movie-star portrait" (already in the hero) is the closest safe phrase. |

## Before launch (all stop pages)

- **Make the page static with a revalidate.** It reads `publicPricing()`, which already revalidates every 120 s. With `export const revalidate = 3600` it is served as HTML from the cache.
- **Check that the canonical and OG URLs come from `NEXT_PUBLIC_SITE_URL`** on the server. Here they show `localhost:3208`, because that is the dev value.
- **Generate every stop page from the era data** with the same template. Each page needs at least two curated examples, at $0.05 per missing render, one first.
- **Add each stop page to the sitemap from the same list.**
- **Submit the sitemap in Search Console.**
- **Watch the "1930s glamour portrait" cluster for 4 to 6 weeks** before rolling out the next 20 stops.

## Done the same day

**Fixed:**
- **2.** The title is "1930s Glamour Portrait of You, from a Selfie | TimeGennie" (57 characters).
- **3.** The page's own text grew from about 400 to about 760 words, with three new parts below the fold:
  - the 1930s and 1940s history;
  - tips for the best portrait;
  - who it suits.
- **4.** "Nearby in time" links to four real stops (1925, 1935, 1945, 1955), opening the timeline until those stops have pages of their own.
- **5.** The description is 136 characters.
- **6.** A 1200 x 630 card (the selfie, an arrow, the 1938 portrait) is set for both OG and Twitter, with `og:type` article.
- **7.** A BreadcrumbList was added.
- **8.** The ImageObjects have absolute URLs and carry `creditText`, `creator` and `copyrightNotice`.
- **10.** Clear file names (`1930s-glamour-portrait-*.jpg`, `selfie-*.jpg`).
- **11.** `fetchPriority="high"` on the hero portrait.
- **13.** The footer's column titles are plain text, not H2s.
- **14.** The 1940s are in the text.

**Open (Marcin's):**
- 1: "glamour" in the H1;
- 9: the slug pattern;
- 15: "old Hollywood".

**Open (later, for all stop pages):**
- WebP;
- the static `revalidate`;
- links into this page from the home page and the app.

## Decisions (Marcin, 30.11.2026)

1. **H1:** "You, in a 1930s glamour portrait".
2. **Address pattern for every stop page:** the decade and the search phrase, so this page is `/through-time/1930s-glamour-portrait`. The old address redirects (308). Every stop will need its own phrase in the era data.
3. **"Old Hollywood glamour":** as a style term it is fine ("I see no problem"). It is now in the meta description and in the first sentence under "What is a 1930s glamour portrait?". The title stays as it is, because with the phrase it would run past 60 characters.
