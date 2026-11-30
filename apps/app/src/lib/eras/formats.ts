// The picture's shape, picked for where it will be posted (Marcin, 30.11.2026: ratio presets for the social networks).
// Client-safe: the timeline shows them, the Develop route turns the id into the size the edit model is asked for.
// Named by use, never by a network (applamp rule "Brand-free content"). No size is bigger than the edit place's own
// largest (lib/modelSlots.ts, about 1.05 megapixels), so the price shown, quoted at those sizes, covers every shape
// (review round 3); multiples of 32, and the model draws the nearest shape it knows.
export type Format = {
  id: string;
  name: string;
  /** where it fits, for the menu's second line */
  use: string;
  /** the shape, width : height */
  ratio: [number, number];
  /** what the edit model is asked for */
  size: [number, number];
};

export const FORMATS: Format[] = [
  { id: "feed", name: "Feed post", use: "Tall post, fills a phone feed", ratio: [4, 5], size: [896, 1120] },
  { id: "square", name: "Square", use: "Posts and profile pictures", ratio: [1, 1], size: [1024, 1024] },
  { id: "story", name: "Story", use: "Full screen on a phone", ratio: [9, 16], size: [768, 1344] },
  { id: "tall", name: "Tall board", use: "Tall posts and mood boards", ratio: [2, 3], size: [832, 1248] },
  { id: "print", name: "Photo print", use: "A classic print to frame", ratio: [3, 4], size: [768, 1024] },
  { id: "wide", name: "Wide", use: "Wide posts, headers and thumbnails", ratio: [16, 9], size: [1344, 768] },
];

/** The slot's own shape (the photo mount is 4:5), so the feed post needs no crop guide. */
export const DEFAULT_FORMAT = "feed";

export const formatOf = (id?: string | null): Format => FORMATS.find((f) => f.id === id) ?? FORMATS[0];
