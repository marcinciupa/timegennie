import { AspectGlyph, ASPECT_NAME } from "./AspectGlyph";
import type { TileOption } from "./ValueTile";

export type Aspect = "9:16" | "16:9" | "1:1";

export const FORMAT_OPTIONS: TileOption<Aspect>[] = [
  { value: "9:16", label: ASPECT_NAME["9:16"], note: "9:16, TikTok, Reels, Shorts", icon: <AspectGlyph aspect="9:16" /> },
  { value: "16:9", label: ASPECT_NAME["16:9"], note: "16:9, YouTube", icon: <AspectGlyph aspect="16:9" /> },
  { value: "1:1", label: ASPECT_NAME["1:1"], note: "1:1", icon: <AspectGlyph aspect="1:1" /> },
];

export const QUALITY_OPTIONS: TileOption<"fast" | "premium">[] = [
  { value: "fast", label: "Fast", note: "About 1 min" },
  { value: "premium", label: "Premium", note: "About 2 min" },
];

export const LENGTH_OPTIONS: TileOption<5 | 10>[] = [
  { value: 5, label: "5 sec" },
  { value: 10, label: "10 sec" },
];
