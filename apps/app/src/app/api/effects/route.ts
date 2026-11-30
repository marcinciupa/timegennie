import { NextResponse } from "next/server";
import { LOOKS, effectGroups } from "@/lib/effects";
import { pausedEffects } from "@/lib/effectSettings";

export const dynamic = "force-dynamic";

// The effect catalog for the mobile app: the same effects and group order the web rails show,
// with demo media as /examples/effects/<id>[-n].{jpg,p.mp4,mp4}. Paused effects are left out.
// Paused ids change rarely (admin action); one DB round-trip per minute is enough.
let pausedCache: { at: number; ids: Set<string> } | null = null;
async function pausedIds(): Promise<Set<string>> {
  if (pausedCache && Date.now() - pausedCache.at < 60_000) return pausedCache.ids;
  const ids = await pausedEffects();
  pausedCache = { at: Date.now(), ids };
  return ids;
}

export async function GET() {
  const paused = await pausedIds();
  const groups = effectGroups();
  // Demo media follow one naming rule, so the client builds the URLs from the id and a count
  // (sending 15 URLs per effect made the catalog 80 KB):
  //   /examples/effects/<id>[-n].jpg | .p.mp4 | .mp4 for n = 1..demoCount (no suffix for n = 1)
  //   /examples/effects/inputs/<id>-n.t.jpg for photo effects
  const items = LOOKS.filter((e) => !paused.has(e.id)).map((e) => ({
    id: e.id,
    name: e.name,
    group: e.group,
    blurb: e.blurb,
    subjectHint: e.subjectHint,
    demoSubject: e.demoSubject,
    moreSubjects: e.moreSubjects,
    premium: !!e.premium,
    note: e.note ?? null,
    template: e.template,
    photo: e.photo ? { role: e.photo.role, label: e.photo.label, ask: e.photo.ask ?? null, firstFrame: !!e.photo.firstFrame } : null,
    hasSubject: e.template.includes("{subject}"),
    demoCount: 5,
  }));
  // Public catalog, same for everyone: let clients and any proxy keep it for a few minutes.
  return NextResponse.json({ groups, items }, { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=600" } });
}
