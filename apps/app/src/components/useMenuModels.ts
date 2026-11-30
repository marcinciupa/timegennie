"use client";

import { useEffect, useState } from "react";
import type { MenuMode, Resolution } from "@/lib/menu";

// The models the form offers this person (GET /api/menu): Fast and Premium, then the menu; Standard, then the image
// models. Read again when the account changes, because admins also see the entries still for admins only.
export interface MenuModel {
  id: string;
  kind?: "video" | "image"; // missing from a server before stage 4: video
  label: string;
  blurb: string;
  modes: MenuMode[];
  lengths: number[];
  resolutions: Resolution[];
  maxPictures?: number;
  from: number | null;
  free?: boolean;
  adminsOnly: boolean;
}

export function useMenuModels(account: string | null): MenuModel[] {
  const [models, setModels] = useState<MenuModel[]>([]);
  useEffect(() => {
    let alive = true;
    fetch("/api/menu")
      .then((r) => (r.ok ? r.json() : { models: [] }))
      .then((j: { models?: MenuModel[] }) => alive && setModels(Array.isArray(j.models) ? j.models : []))
      .catch(() => alive && setModels([]));
    return () => {
      alive = false;
    };
  }, [account]);
  return models;
}
