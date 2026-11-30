"use client";

import type { GenerationDto } from "@/lib/dto";
import { MediaCard } from "./MediaCard";
import { useSyncExternalStore } from "react";
import { Masonry, tileWeight } from "./Masonry";

const PHONE = "(max-width: 639px)";
function usePhone() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(PHONE);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
}

// All results in one place, newest first. Click opens the big player.
// Phones (Patryk 12.11: "coś jak na TikToku"): a wall of three even tiles with hairline gaps and no words, which opens
// into the full-screen view; from 640 px up, Masonry that fills every column (Masonry.tsx), each creation in its own shape.
export function Feed({ items, onOpen }: { items: GenerationDto[]; onOpen: (g: GenerationDto) => void }) {
  const phone = usePhone();
  return (
    phone ? (
      <div className="-mx-4 grid grid-cols-3 gap-0.5" data-feed-wall>
        {items.map((g) => (
          <MediaCard key={g.id} g={g} onOpen={onOpen} />
        ))}
      </div>
    ) : (
      <Masonry
        items={items}
        columns={{ base: 2, sm: 3, lg: 4, xl: 5 }}
        gap="gap-3"
        keyOf={(g) => g.id}
        weight={(g) => tileWeight(g.aspect)}
        render={(g) => <MediaCard g={g} onOpen={onOpen} />}
      />
    )
  );
}
