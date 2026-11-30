// What Explore shows of one shared creation (#T1553). Client-safe: the page, the API and the viewer share it.

export type ExploreTab = "new" | "top" | "liked";
export type ExploreKind = "all" | "videos" | "images";

export interface ExploreItem {
  id: string; // the link's id: all the public ever sees of a creation
  path: string; // /s/<id>
  kind: "video" | "image";
  aspect: string; // 9:16, 16:9 or 1:1
  seconds: number;
  title: string; // "Collectible figure video", "AI image"; a post by TimeGennie has a title of its own
  words: string | null; // the words that made it: only for a post by TimeGennie itself (a person's prompt is never shown)
  effect: { id: string; name: string; blurb: string } | null;
  model: string | null; // "Fast (LTX-2.5)"
  make: { label: string; href: string }; // the way to make one like it: the effect's page, or the form in its mode
  src: string;
  poster: string | null;
  preview: string | null; // the small silent clip a tile plays
  maker: { name: string; picture: string | null; official?: boolean } | null; // someone who shows their nickname, or TimeGennie itself (official)
  likes: number;
  liked: boolean; // by whoever is asking
  listed: boolean; // Public; false only in one's own Liked list, for a link that is Link only
  at: string; // when it took its place in the list it is in
}

/** "1 like", "12 likes", "1.2K likes": short enough for a tile. */
export function likeCount(n: number): string {
  if (n < 1000) return String(n);
  if (n < 10_000) return `${(Math.floor(n / 100) / 10).toFixed(1).replace(/\.0$/, "")}K`;
  if (n < 1_000_000) return `${Math.floor(n / 1000)}K`;
  return `${(Math.floor(n / 100_000) / 10).toFixed(1).replace(/\.0$/, "")}M`;
}
export const likesLine = (n: number) => (n === 0 ? "No likes yet" : n === 1 ? "1 like" : `${n.toLocaleString("en-US")} likes`);
