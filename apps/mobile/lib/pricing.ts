import { useEffect, useState } from 'react';
import { api } from './api';

// The price of one Develop (one AI edit), from the server as on the web (components/usePublicPricing.ts): never typed
// into a screen (family rule). It starts from the web's default so nothing jumps while it loads; fetched once per run.
const DEFAULT_EDIT = 21;
let once: Promise<number> | null = null;

export function usePrice(): number {
  const [p, setP] = useState(DEFAULT_EDIT);
  useEffect(() => {
    once ??= api<{ items: { edit: number } }>('/api/public/pricing').then((r) => r.items.edit, () => {
      once = null;
      return DEFAULT_EDIT;
    });
    let on = true;
    once.then((v) => on && setP(v));
    return () => {
      on = false;
    };
  }, []);
  return p;
}
