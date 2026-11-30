"use client";

import { useState } from "react";
import { LikeButton } from "@/components/LikeButton";
import { likesLine } from "@/lib/exploreTypes";

// The heart on a shared creation's own page (#T1553). One per account: a visitor is taken to sign in and comes back.
export function ShareLike({ token, likes, liked, signedIn }: { token: string; likes: number; liked: boolean; signedIn: boolean }) {
  const [state, setState] = useState({ likes, liked });
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!signedIn) {
      window.location.href = `/login?callbackUrl=${encodeURIComponent(`/s/${token}`)}`;
      return;
    }
    if (busy) return;
    const was = state;
    const on = !was.liked;
    setBusy(true);
    setState({ liked: on, likes: Math.max(0, was.likes + (on ? 1 : -1)) }); // at once: the tap is answered before the server is
    const r = await fetch(`/api/share/${token}/like`, { method: on ? "PUT" : "DELETE" }).catch(() => null);
    const j = r?.ok ? ((await r.json().catch(() => null)) as { likes?: number; liked?: boolean } | null) : null;
    setBusy(false);
    if (j && typeof j.likes === "number") return setState({ liked: !!j.liked, likes: j.likes });
    setState(was); // it did not go through: as it was
    if (r?.status === 401) window.location.href = `/login?callbackUrl=${encodeURIComponent(`/s/${token}`)}`;
  }

  return (
    <div className="mt-6 flex items-center gap-3" data-share-like>
      <LikeButton on={state.liked} count={state.likes} onToggle={toggle} />
      <p className="text-sm text-muted">{state.liked ? (state.likes > 1 ? `You and ${state.likes - 1 === 1 ? "one other" : `${(state.likes - 1).toLocaleString("en-US")} others`}` : "You liked it") : likesLine(state.likes)}</p>
    </div>
  );
}
