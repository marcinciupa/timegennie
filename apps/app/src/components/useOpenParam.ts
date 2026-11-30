"use client";

import { useCallback, useEffect, useState } from "react";

// The opened creation lives in the address (?open=<id>): the link can be copied or bookmarked,
// reloading keeps it open, and the browser's Back button closes it.
export function useOpenParam(): [string | null, (id: string | null, swap?: boolean) => void] {
  const [openId, setState] = useState<string | null>(null);

  useEffect(() => {
    const read = () => setState(new URLSearchParams(window.location.search).get("open"));
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);

  // `swap`: going from one open creation to the next (a swipe on a phone) is not a step for the Back button to undo
  // one by one: Back still closes the view.
  const setOpenId = useCallback((id: string | null, swap = false) => {
    const url = new URL(window.location.href);
    const current = url.searchParams.get("open");
    if (id === current) return setState(id);
    if (id) {
      url.searchParams.set("open", id);
      if (swap && current) window.history.replaceState(null, "", url);
      else window.history.pushState(null, "", url);
    } else {
      url.searchParams.delete("open");
      window.history.replaceState(null, "", url);
    }
    setState(id);
  }, []);

  return [openId, setOpenId];
}
