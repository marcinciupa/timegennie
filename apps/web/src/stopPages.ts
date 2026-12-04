// Every stop that has its own search page (app/through-time/<slug>), in one list: the blog lists them, the sitemap
// carries them, and a stop page's "Nearby in time" links to a neighbor's page when it has one (SEO audit 30.11.2026,
// finding 4: no page is an island), else into the timeline at that stop. A new stop page goes here and nowhere else.
// The pages go live on a plan (docs/seo-stop-pages-plan.md, Marcin 04.12.2026: two a week, tied to events): a page can
// be written and merged ahead, and it shows up on its `publish` day by itself. Until then its address is a 404 and the
// blog, the home page, the sitemap and the neighbors' "Nearby in time" leave it out. The site re-renders every hour
// (app/layout.tsx `revalidate`), so no deploy is needed on the day.
/** publish: the day the page goes live (UTC, YYYY-MM-DD); updated: the day the page last changed (the sitemap's
 *  lastModified, SEO audit 30.11.2026 finding 11), never before `publish` */
export type StopPost = { stop: string; slug: string; title: string; line: string; img: string; alt: string; tag: string; publish: string; updated: string };

export const STOP_POSTS: StopPost[] = [
  {
    stop: "desert-nobility",
    slug: "desert-planet-portrait",
    title: "You, on a desert planet",
    line: "A hooded linen robe, a brutal low sun and ochre dunes, tens of thousands of years from now.",
    img: "/examples/stops/desert-nobility/desert-planet-portrait-palace-samuel.webp",
    alt: "Samuel in a hooded linen robe in a brutalist stone hall on a desert planet",
    tag: "Year 26,000",
    publish: "2026-12-05",
    updated: "2026-12-05",
  },
  {
    stop: "cabinet-card",
    slug: "victorian-portrait",
    title: "Your Victorian portrait, from one selfie",
    line: "Sit for the studio photographer of 1890: a painted backdrop, soft skylight and a warm sepia print.",
    img: "/examples/stops/cabinet-card/victorian-portrait-library-leo.webp",
    alt: "Leo as an 1890s Victorian studio portrait in front of painted bookshelves",
    tag: "1890",
    publish: "2026-12-08",
    updated: "2026-12-08",
  },
  {
    stop: "mind-of-stars",
    slug: "far-future-galaxy-portrait",
    title: "Your face, made of stars",
    line: "A billion billion years from now: a galaxy portrait drawn in light, with violet threads of space.",
    img: "/examples/stops/mind-of-stars/galaxy-portrait-samuel.webp",
    alt: "Samuel's face drawn in thousands of tiny galaxies",
    tag: "Far future",
    publish: "2026-11-30",
    updated: "2026-11-30",
  },
  {
    stop: "now",
    slug: "see-yourself-older-and-younger",
    title: "See yourself older or younger, from one selfie",
    line: "The same photo at 25, 55 or 80: what the years add, and what they take back.",
    img: "/examples/stops/now/older-leo-30-to-70.webp",
    alt: "Leo at 70, made from his selfie at 30",
    tag: "Now",
    publish: "2026-11-30",
    updated: "2026-11-30",
  },
  {
    stop: "school-portrait",
    slug: "1980s-yearbook-photo",
    title: "Your 1980s yearbook photo",
    line: "Picture day, laser backdrop, the head tilt: the school portrait you never had.",
    img: "/examples/stops/school-portrait/1980s-yearbook-photo-laser.webp",
    alt: "Mira's 1980s school portrait on a laser backdrop",
    tag: "1986",
    publish: "2026-11-30",
    updated: "2026-11-30",
  },
  {
    stop: "y2k-digicam",
    slug: "2000s-digicam-photo",
    title: "The Y2K digicam look, from your selfie",
    line: "A hard flash, shiny skin and a black room behind: the party photo of 2006.",
    img: "/examples/stops/y2k-digicam/y2k-digital-camera-photo-party-flash-mira.webp",
    alt: "Mira lit by a hard compact camera flash at a party",
    tag: "2006",
    publish: "2026-11-30",
    updated: "2026-11-30",
  },
  {
    stop: "instant-square",
    slug: "1970s-instant-photo",
    title: "A 1970s instant photo of you",
    line: "Creamy color, a white frame and a wood-paneled living room.",
    img: "/examples/stops/instant-square/1970s-instant-photo-golden-ivy.webp",
    alt: "Ivy in a warm 1970s instant photo with a white frame",
    tag: "1978",
    publish: "2026-11-30",
    updated: "2026-11-30",
  },
  {
    stop: "studio-glamour",
    slug: "1930s-glamour-portrait",
    title: "Your 1930s glamour portrait",
    line: "One hard spotlight, a halo of hair light and a retoucher's pencil: old Hollywood glamour, from your photo.",
    img: "/examples/stops/studio-glamour/1930s-glamour-portrait-low-key.webp",
    alt: "Samuel as a 1930s low-key glamour portrait",
    tag: "1938",
    publish: "2026-11-30",
    updated: "2026-11-30",
  },
  {
    stop: "street-chrome",
    slug: "2070s-cyberpunk-portrait",
    title: "You, in a cyberpunk portrait",
    line: "Chrome set into your face and a corner of the megacity, from a street of skull murals to a desert raider's road.",
    img: "/examples/stops/street-chrome/2070s-cyberpunk-portrait-lowrider-block.webp",
    alt: "Leo with gold chrome on one cheek in a narrow street of red walls and skull murals, a cyberpunk portrait",
    tag: "2077",
    publish: "2026-11-30",
    updated: "2026-12-02",
  },
];

/** today in UTC, the day `publish` is compared with */
const today = () => new Date().toISOString().slice(0, 10);

/** whether a page is out yet; a dev server shows every page, so a page can be checked before its day (the same rule
 *  as the campaign preview: ours on a dev server only, never in a production build, no flag turns it on there) */
export const isLive = (p: StopPost) => process.env.NODE_ENV === "development" || p.publish <= today();

/** the pages that are out, the newest first (the list's own order among pages of one day) */
export const livePosts = () =>
  STOP_POSTS.filter(isLive)
    .map((p, i) => ({ p, i }))
    .sort((a, b) => b.p.publish.localeCompare(a.p.publish) || a.i - b.i)
    .map(({ p }) => p);

/** the page of a stop, when it has one that is out */
export const stopPageOf = (stop: string) => STOP_POSTS.find((p) => p.stop === stop && isLive(p));

/** the entry of a page by its address, out or not */
export const stopPostBySlug = (slug: string) => STOP_POSTS.find((p) => p.slug === slug);
