// TimeGennie's campaigns by season (drops/christmas-2026/BRIEF.md, the TimeGennie part), read by the promo bar, the
// phone bell, the landing's spotlight and the timeline (its effect tile, chip and ruler stars). The colors are each holiday's
// common ones (nobody owns them): Christmas evergreen, cranberry and candle cream; New Year's Eve midnight navy, gold and
// champagne. Proposals for Marcin. Each "Try it" and each example opens the timeline on its stop with the campaign's
// effect switched on (?stop=&fx=; lib/eras/campaigns.ts, Marcin 01.12.2026: a campaign is an effect on any preset). The same file in apps/app and apps/web (the seasons import differs).
import { stageSeason, type Season } from "@/lib/seasons";

export type PromoExample = { after: string; before: string; label: string; href: string };
export type Promo = {
  name: string;
  line: string;
  href: string;
  about: string;
  how: string;
  examples: PromoExample[];
  background: string;
  panel: string;
  dark: string;
  light: string;
  /** the campaign's other dark (tile gradients), its text on the dark and its soft second line */
  dark2: string;
  ink: string;
  soft: string;
  /** the holiday's short name (the spotlight's kicker, the icon's label) and the word before an example's year */
  tag: string;
  word: string;
  /** the timeline chip ("Midnights 8"), its title, the spotlight's button, and the spotlight's pictures */
  chip: string;
  chipTitle: string;
  cta: string;
  spotlight: { f: string; year: string }[];
  /** the years the landing's spotlight shows, one per sample person (without it, five spread evenly) */
  featured?: string[];
};

const at = (stop: string, fx: Season = "new-year") => `/timeline?stop=${stop}&fx=${fx}`;
const xm = (stop: string) => at(stop, "christmas");

export const PROMOS: Partial<Record<Season, Promo>> = {
  christmas: {
    name: "Every Christmas since 1890",
    line: "You by the tree in every decade, in that decade's own camera.",
    href: xm("color-slide"),
    about: "Eight Christmases: a candlelit Victorian parlor, a 1958 aluminum tree, a 1990s holiday sweater, a snowy market today.",
    how: "Add your photo, pick a Christmas on the timeline and develop it. Each picture costs a few Moments, and you see the price first.",
    examples: [
      { after: "/promo/xm-cabinet-card.jpg", before: "/promo/before-woman2.jpg", label: "1890", href: xm("cabinet-card") },
      { after: "/promo/xm-color-slide.jpg", before: "/promo/before-man2.jpg", label: "1958", href: xm("color-slide") },
      { after: "/promo/xm-film-sim.jpg", before: "/promo/before-woman2.jpg", label: "2024", href: xm("film-sim") },
    ],
    background: "linear-gradient(90deg, #0E3B2C, #1D5A3F 55%, #0E3B2C)",
    panel: "#134632",
    dark: "#0E3B2C",
    dark2: "#1D5A3F",
    light: "#EF7B7E",
    ink: "#F6E7C8",
    soft: "#CFE0D4",
    tag: "Christmas",
    word: "Christmas",
    chip: "Christmases",
    chipTitle: "Jump to the next Christmas",
    cta: "Find your Christmas",
    spotlight: [
      { f: "xm-cabinet-card", year: "1890" },
      { f: "xm-photo-postcard", year: "1912" },
      { f: "xm-box-snapshot", year: "1935" },
      { f: "xm-color-slide", year: "1958" },
      { f: "xm-flashcube-square", year: "1968" },
      { f: "xm-seventies-print", year: "1976" },
      { f: "xm-disposable", year: "1996" },
      { f: "xm-film-sim", year: "2024" },
    ],
    featured: ["1890", "1958", "1996"], // Mira, Samuel, Ivy: each person once (Marcin, 03.12.2026)
  },
  "new-year": {
    name: "Every midnight since 1900",
    line: "You at the stroke of twelve in every decade, in that decade's own camera.",
    href: at("megapixel-digicam"),
    about: "Ring in the new year eight times: a jazz-age crown, a flashbulb, a booth strip, a 1999 street at midnight, a neon 2077.",
    how: "Add your photo, pick a midnight on the timeline and develop it. Each picture costs a few Moments, and you see the price first.",
    examples: [
      { after: "/promo/ny-jazz-lawn.jpg", before: "/promo/before-woman.jpg", label: "1922", href: at("jazz-lawn") },
      { after: "/promo/ny-megapixel-digicam.jpg", before: "/promo/before-man2.jpg", label: "1999", href: at("megapixel-digicam") },
      { after: "/promo/ny-street-chrome.jpg", before: "/promo/before-woman2.jpg", label: "2077", href: at("street-chrome") },
    ],
    background: "linear-gradient(90deg, #0B1533, #1C2A5A 55%, #0B1533)",
    panel: "#13204A",
    dark: "#0B1533",
    light: "#E9C46A",
    dark2: "#1C2A5A",
    ink: "#F6EAC8",
    soft: "#C9CFE3",
    tag: "New Year's Eve",
    word: "Midnight",
    chip: "Midnights",
    chipTitle: "Jump to the next New Year's Eve midnight",
    cta: "Find your midnight",
    spotlight: [
      { f: "ny-jazz-lawn", year: "1922" },
      { f: "ny-press-flash", year: "1945" },
      { f: "ny-booth-strip", year: "1955" },
      { f: "ny-instant-square", year: "1978" },
      { f: "ny-flash-date", year: "1989" },
      { f: "ny-megapixel-digicam", year: "1999" },
      { f: "ny-y2k-digicam", year: "2006" },
      { f: "ny-street-chrome", year: "2077" },
    ],
  },
};

/** The campaign on stage that day, or none (then the bar, the bell and the spotlight show nothing). */
export const currentPromo = (now?: Date): Promo | null => {
  const s = stageSeason(now);
  return (s && PROMOS[s]) || null;
};

/** A season's campaign look (the timeline's tiles and chip), whatever the day. */
export const promoOf = (s?: Season | null): Promo | null => (s && PROMOS[s]) || null;
