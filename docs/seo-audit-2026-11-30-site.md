# SEO audit of the whole site, 30.11.2026

Marcin asked for "a SEO audit of the whole site". The single stop page audit, with its decisions, is
`docs/seo-audit-2026-11-30-studio-glamour.md`. This audit covers everything else and how the parts fit together.

**How it was checked.** A headless crawl from the landing's home (localhost:3208), the app's Exhibition and the
timeline (localhost:3218) followed every internal link and covered 62 pages. For each page it read the status, the
title and description, the canonical, the robots tag, the H1 and H2s, the social tags, the structured data, the images
and the console. Each link target was then fetched on its own. The code was read for whatever the crawl could not see,
such as the sitemaps, robots and layouts.

**Not checked:**
- speed, because a dev server's bundles are not a production build;
- search volumes, because no keyword tool is connected.

The keyword part below is a judgment, not data.

## What is good

- Every landing page returns 200 with `lang="en"`. The H1 is server-rendered, there is one H1 per page, and there are
  no images without alt text.
- The six stop pages are in good shape:
  - each title is 52 to 57 characters, each description 130 to 153;
  - each has its own canonical, an `article` Open Graph type and a 1200 × 630 card;
  - their structured data is HowTo, FAQPage, BreadcrumbList and ImageObject;
  - they hold about 770 to 820 words each.
- The sitemap now comes from `stopPages.ts`, so a new stop page cannot be left out.
- The app's indexing is deliberate:
  - every app page says `noindex` except the Exhibition and public creations;
  - robots closes the API, the admin, media, OAuth and MCP;
  - the app's sitemap stays empty until something is shared as Public.

## Findings

| # | Severity | Finding | Fix |
|---|---|---|---|
| 1 | **Critical** | **The blog and the stop pages are not linked from the landing.** There is no link to `/blog` or to any `/through-time/` page from the home page, the navigation or the footer. The only way in is the app's phone tab bar. A crawler finds them through the sitemap alone, and pages with no internal links rank poorly. | Add "Blog" to the landing nav and the footer. On the home page, link each strip tile to its stop page where one exists (finding 4 of the first audit), and add a "Stories from the timeline" row with the latest three posts. |
| 2 | **High** | **A dead link and a dead sitemap entry: `/mcp` returns 404.** The footer link "In Claude & ChatGPT" (`footerLinks.ts`) and the sitemap both point to it, but the page is gone. The 404 page also carries the canonical `/`, inherited from the layout. | Take `/mcp` out of the footer and the sitemap until the MCP decision is made. Drop `alternates.canonical` from the root layout (`layout.tsx:31`), since every page sets its own. |
| 3 | **High** | **The share card for the home, About and Blog is the skeleton's placeholder:** `og.png` is a blue ring on grey, with no name and no picture. It is the image shown whenever the home page is shared. | A TimeGennie card: the logo, one line and the same face across a few times (like the strip). **Marcin's call** (the look). |
| 4 | **High** | **The legal pages still say "AI video generator":** the Terms and Content Policy descriptions and the body of `/legal`. That is the skeleton's product, and photo animation is off for now. | "the AI time machine for your photo", or similar, in all three. |
| 5 | Medium | **The legal pages lose their share image.** Their own `openGraph` has no `images`, so `og:image` is missing while `twitter:image` is the placeholder. | Pass the site card in their `openGraph`, or leave `openGraph` to the layout. |
| 6 | Medium | **The home page has no Organization or WebSite data,** only SoftwareApplication and FAQPage. Search engines use these for the site name and the logo in results. | Add `Organization` (name, logo, url, `sameAs` when there are profiles) and `WebSite` (name, url) to the home page. |
| 7 | Medium | **The home page's strip pictures are four times their size:** 600 px files shown at 157 px, 20 of them. That costs about 1 MB on a phone for no visible gain. The family budget is twice the shown size. | Thumbnails at about 320 px (or `srcset`), WebP where the landing serves it. |
| 8 | Medium | **The blog is thin for search.** It has no H2, no Blog or ItemList data, and each post shows only a title and a line. | An `ItemList` of the posts, a short intro paragraph with the search phrases (old photo styles, vintage photo filter, see yourself older), and the date on each post once there are more. |
| 9 | Medium | **The stop pages' breadcrumb "Through time" points to `/#through-time`,** a home page anchor, not a page. | Point it to `/blog` (or rename the blog "Through time" and keep one word for both). |
| 10 | Low | **The Exhibition (`/explore`) has no share image** and uses `twitter:card` summary, so a shared link shows no picture. | The site card, or the newest public picture. |
| 11 | Low | **The sitemap's `lastModified` is "now" on every request,** so every page always looks freshly changed, and search engines learn to ignore it. | A real date per page (`stopPages.ts` can hold an `updated` field; the legal pages already have one). |
| 12 | Low | **Short titles:** the About page's title is 16 characters, "About TimeGennie". | "About TimeGennie: the AI time machine for your photo". |
| 13 | Low | **The landing and the Exhibition are on two hosts:** `timegennie.app` and `app.timegennie.app`. Links and public pictures on the app host do not build up the landing's authority. | Nothing now. If the Exhibition becomes a real source of visits, consider serving it under the landing host (`/exhibition`). |
| 14 | Low | **Dead code:** `seo.ts` still carries the skeleton's video effect copy ("AI tornado video generator", FAQ about videos). No page uses it, but it is easy to call by mistake. | Leave it while video is only paused (Marcin: "photo animation will come back"); mark it in a comment. |

Fixed already, found during the crawl: the ruler's haptics no longer fire before the first touch. A `?stop=` link
glided the timeline on its own, and Chrome logged three "blocked vibrate" warnings on every such page
(`TimeMachine.tsx`, `navigator.userActivation`).

## Content and keywords (a judgment, not data)

The site speaks to search in two places, the home page and six stop pages. The best next pages are stops that match
big, steady searches and already exist on the timeline. Most of them have only **one** standing example, so each page
needs two more (about $0.10 to $0.15 per page).

| Search people make | The stop | Examples now |
|---|---|---|
| renaissance portrait of yourself, AI renaissance painting | `sfumato-oil` (1505), `northern-oil` (1435) | 1 + 1 |
| turn photo into oil painting, royal portrait | `baroque-oil` (1620), `dutch-portrait` (1650) | 1 + 1 |
| disposable camera filter, 90s photo filter | `disposable` (1996) | 1 |
| tintype photo, Victorian photo of yourself | `iron-plate` (1863), `cabinet-card` (1890) | 1 + 1 |
| daguerreotype portrait | `mirror-plate` (1845) | 2 |
| photo booth strip, 1950s photo | `booth-strip` (1955) | 2 |
| Egyptian portrait of yourself | `egyptian-wall` (-1350) | 1 |
| 90s camcorder look | `camcorder` (1992) | 1 |
| cave painting of yourself | `cave-ochre` (-36000) | 1 |

My order: renaissance, oil painting, disposable camera, tintype and Victorian. They have the most searches and the
clearest picture of the result. The "imagined" stops (fiction and films) should stay off the stop pages, because their
looks lean on other people's work (the "Game VI" rule).

## Open

- Findings 1, 2, 4, 5, 6, 7, 8, 9, 11 and 12 are code and copy fixes I can make.
- Finding 3 (the share card) is Marcin's.
- The production checks, after a deploy:
  - speed (LCP, CLS) on a production build;
  - Search Console: sitemaps submitted for both hosts, coverage, and how the HowTo and FAQ blocks are read (Google
    shows HowTo and FAQ rich results only rarely now, so they help understanding more than looks).

## Fixed (30.11.2026, "Yes, fix them")

- **1:**
  - "Blog" is in the footer (both copies of `footerLinks.ts`);
  - the home page has a "Stories from the timeline" row with four stop pages and "All stories";
  - each stop page's breadcrumb goes to `/blog`.

  The four words of the main nav stay as Marcin set them. The strip tiles on the home page have no stop pages yet, so
  they still link nowhere.
- **2:** `/mcp` is out of the footer and the sitemap. The root layout has no canonical; the home page sets its own.
- **4, 5:**
  - the three "AI video generator" lines say "AI time machine for your photo";
  - the Content Policy reports "a picture";
  - every legal page carries the site card (`SITE_CARD` in `seo.ts`).
- **6:** Organization and WebSite data on the home page.
- **7:** the 17 small home pictures are 400 px wide and recompressed: 1.27 MB down to 0.49 MB.
- **8:**
  - the blog's post titles are H2s;
  - an ItemList of the posts;
  - a second intro line with the search phrases;
  - its own share card (the newest post's).
- **9:** the breadcrumb is Home > Blog > the stop, in the page and in its BreadcrumbList.
- **11:** the sitemap's dates are real. Each stop page has `updated` in `stopPages.ts`, and the other pages have one
  date in `sitemap.ts`.
- **12:** About's title is "About TimeGennie: the AI Time Machine for Your Photo".
- **14:** `seo.ts` says its video copy is for when animation comes back.

Crawled again afterwards: every landing page is 200, there are no broken links, and every page has a share image and
its own canonical.

Still open:
- 3, the share card, which is Marcin's;
- 10, the Exhibition's share image, which waits for 3;
- 13, the two hosts;
- the next stop pages;
- the production checks.
