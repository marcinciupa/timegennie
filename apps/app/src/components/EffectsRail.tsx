"use client";

import Link from "next/link";
import { ScrollRow } from "./ScrollRow";
import { HoverClip } from "./HoverClip";
import { EFFECTS, effectGroups } from "@/lib/effects";
import { usePausedEffects } from "./usePausedEffects";
import { exampleUrl } from "@/lib/exampleUrl";

// Higgsfield-style carousels: the preview is the pitch, the name sits on the clip.
// A card opens the effect page with five examples and the "make your own" form.
// Phones: rows of three, every look of the group in view, as in the mobile app's Looks tab.
export function EffectsRail() {
  const paused = usePausedEffects();
  return (
    <div className="space-y-8">
      {effectGroups().map((group) => {
        const list = EFFECTS.filter((e) => e.group === group && !paused.has(e.id));
        if (list.length === 0) return null;
        return (
          <div key={group}>
            <h3 className="mb-3 text-base font-semibold">{group}</h3>
            <ScrollRow className="scrollbar-none -mx-1 grid grid-cols-3 gap-2 px-1 pb-1 md:flex md:gap-3 md:overflow-x-auto">
              {list.map((e) => (
                <Link
                  key={e.id}
                  href={`/effects/${e.id}`}
                  className="tile group aspect-[9/16] min-w-0 md:w-[168px] md:shrink-0"
                >
                  <HoverClip base={exampleUrl(`/examples/effects/${e.id}`)} alt={e.name} />
                  {e.photo && (
                    <span className="chip-media absolute left-2 top-2">Your photo</span>
                  )}
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-2 pt-8 md:p-3 md:pt-12">
                    <span className="line-clamp-2 block text-sm font-semibold leading-tight text-white md:line-clamp-none md:text-[15px]">{e.name}</span>
                    <span className="mt-0.5 line-clamp-2 block text-xs leading-snug text-white/75 md:line-clamp-none">{e.blurb}</span>
                  </span>
                </Link>
              ))}
            </ScrollRow>
          </div>
        );
      })}
    </div>
  );
}
