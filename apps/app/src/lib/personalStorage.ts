"use client";
// What a person keeps in this browser that is theirs (a photo they added, their picks, a draft): it has to outlive the
// tab (the sign-in email opens a new one), but never greet the next person on a shared computer (family rule: users'
// photos are personal data; reviews/lessons.json photo-kept-after-sign-out). So every entry:
// - carries its owner (an email, or "guest") and is read back only by the same owner, or by the guest who signed in;
// - expires after a day;
// - is wiped on sign-out (signOutAndForget) and when another account is seen.
import { signOut } from "next-auth/react";

const PREFIX = "timegennie-personal:";
const MAX_AGE = 24 * 60 * 60 * 1000;
const DRAFT = "gt-draft"; // lib/draft.ts

type Entry<T> = { owner: string; at: number; data: T };

/** Keep `data` under `key` for `owner` (their email, or "guest"). */
export function keepPersonal<T>(key: string, owner: string, data: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify({ owner, at: Date.now(), data } satisfies Entry<T>));
  } catch {
    // private mode or full storage: the page still works, it just won't survive a new tab
  }
}

/** What was kept, with its owner; null when there is nothing or it is too old. */
export function readPersonal<T>(key: string): Entry<T> | null {
  try {
    const e = JSON.parse(localStorage.getItem(PREFIX + key) ?? "null") as Entry<T> | null;
    if (!e || Date.now() - e.at > MAX_AGE) return null;
    return e;
  } catch {
    return null;
  }
}

/** May `viewer` (an email, or "guest") see what `owner` kept? The owner, or a guest who has just signed in. */
export const mayRead = (owner: string, viewer: string) => owner === viewer || owner === "guest";

export function forgetPersonal(key?: string) {
  try {
    if (key) return localStorage.removeItem(PREFIX + key);
    for (const k of Object.keys(localStorage)) if (k.startsWith(PREFIX) || k === DRAFT) localStorage.removeItem(k);
  } catch {
    // nothing kept
  }
}

/** Sign out and leave nothing of theirs in this browser. */
export async function signOutAndForget(opts: { callbackUrl: string }) {
  forgetPersonal();
  await signOut(opts);
}
