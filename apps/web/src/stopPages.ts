// Every stop that has its own search page (app/through-time/<slug>), in one list: the blog lists them, the sitemap
// carries them, and a stop page's "Nearby in time" links to a neighbor's page when it has one (SEO audit 30.11.2026,
// finding 4: no page is an island), else into the timeline at that stop. A new stop page goes here and nowhere else.
/** updated: the day the page last changed (the sitemap's lastModified, SEO audit 30.11.2026 finding 11) */
export type StopPost = { stop: string; slug: string; title: string; line: string; img: string; alt: string; tag: string; updated: string };

export const STOP_POSTS: StopPost[] = [
  {
    stop: "now",
    slug: "see-yourself-older-and-younger",
    title: "See yourself older or younger, from one selfie",
    line: "The same photo at 25, 55 or 80: what the years add, and what they take back.",
    img: "/examples/stops/now/older-leo-30-to-70.jpg",
    alt: "Leo at 70, made from his selfie at 30",
    tag: "Now",
    updated: "2026-11-30",
  },
  {
    stop: "school-portrait",
    slug: "1980s-yearbook-photo",
    title: "Your 1980s yearbook photo",
    line: "Picture day, laser backdrop, the head tilt: the school portrait you never had.",
    img: "/examples/stops/school-portrait/1980s-yearbook-photo-laser.jpg",
    alt: "Mira's 1980s school portrait on a laser backdrop",
    tag: "1986",
    updated: "2026-11-30",
  },
  {
    stop: "y2k-digicam",
    slug: "2000s-digicam-photo",
    title: "The Y2K digicam look, from your selfie",
    line: "A hard flash, shiny skin and a black room behind: the party photo of 2006.",
    img: "/examples/stops/y2k-digicam/y2k-digital-camera-photo-party-flash-mira.jpg",
    alt: "Mira lit by a hard compact camera flash at a party",
    tag: "2006",
    updated: "2026-11-30",
  },
  {
    stop: "instant-square",
    slug: "1970s-instant-photo",
    title: "A 1970s instant photo of you",
    line: "Creamy color, a white frame and a wood-paneled living room.",
    img: "/examples/stops/instant-square/1970s-instant-photo-golden-ivy.jpg",
    alt: "Ivy in a warm 1970s instant photo with a white frame",
    tag: "1978",
    updated: "2026-11-30",
  },
  {
    stop: "studio-glamour",
    slug: "1930s-glamour-portrait",
    title: "Your 1930s glamour portrait",
    line: "One hard spotlight, a halo of hair light and a retoucher's pencil: old Hollywood glamour, from your photo.",
    img: "/examples/stops/studio-glamour/1930s-glamour-portrait-low-key.jpg",
    alt: "Samuel as a 1930s low-key glamour portrait",
    tag: "1938",
    updated: "2026-11-30",
  },
  {
    stop: "street-chrome",
    slug: "2070s-cyberpunk-portrait",
    title: "You, in a cyberpunk portrait",
    line: "Acid neon, a little chrome at the temple and a rainy street behind you.",
    img: "/examples/stops/street-chrome/2070s-cyberpunk-portrait-neon-alley.jpg",
    alt: "Mira in a neon alley, a cyberpunk portrait",
    tag: "2077",
    updated: "2026-11-30",
  },
];

/** the page of a stop, when it has one */
export const stopPageOf = (stop: string) => STOP_POSTS.find((p) => p.stop === stop);
