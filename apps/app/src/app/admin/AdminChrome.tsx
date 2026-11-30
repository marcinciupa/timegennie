"use client";

import { Header } from "@/components/Header";
import { useGenerations } from "@/components/useGenerations";

// The same top bar as Create / Characters / Library, so Admin reads as one more tab, not a separate tool.
export function AdminChrome() {
  const { me } = useGenerations();
  return <Header me={me} />;
}
