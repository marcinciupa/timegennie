"use client";

import { likeCount, likesLine } from "@/lib/exploreTypes";
import { HeartIcon } from "./ClipView";

// The heart (#T1553, Patryk 12.11: "żeby dało się dawać serduszka … widziałbym po prostu liczbę lajków"). Pressed, it
// is filled in its own colour: the one warm thing on a screen of blues, so a glance tells what was liked.

/** `chip`: on a tile of the wall, small, on the clip itself, with the total beside the heart. Otherwise a button in a
 *  panel or on a page that says what a press does ("Like", then "Liked"); the total stands in words beside it. */
export function LikeButton({ on, count, onToggle, disabled = false, chip = false, className = "" }: { on: boolean; count: number; onToggle: () => void; disabled?: boolean; chip?: boolean; className?: string }) {
  const label = `${on ? "Liked. Take the like back" : "Like"}${count > 0 ? `. ${likesLine(count)}` : ""}`;
  return (
    <button
      type="button"
      data-like={on ? "on" : "off"}
      aria-pressed={on}
      aria-label={label}
      title={chip ? (on ? "Liked" : "Like") : undefined}
      disabled={disabled}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onToggle();
      }}
      className={
        chip
          ? `flex h-8 items-center gap-1.5 rounded-full bg-black/60 px-2.5 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-black/80 ${className}`
          : `btn-ghost inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm ${className}`
      }
    >
      <HeartIcon on={on} size={chip ? 15 : 18} />
      <span className="tabular-nums" data-like-count>
        {chip ? (count > 0 ? likeCount(count) : "") : on ? "Liked" : "Like"}
      </span>
    </button>
  );
}
