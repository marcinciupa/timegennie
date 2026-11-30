// The app's own product: THE ONE FILE OF THE SKELETON AN APP REWRITES (applamp rule, 25.11.2026: every app is built on
// the skeleton). The skeleton's product is empty. An app fills these in and keeps its product's own code in its own
// files (a page, a lib module); the skeleton's shared files only ever call what is here:
//
// - lib/jobs.ts: a page sends `picks` (and `productOpts`), and productPlan() turns them into the edit prompt for the
//   `edit` model place. The user's own words never reach the model: only known picks do.
// - lib/dto.ts, MediaCard, Lightbox: productNames() is the caption of a creation made from picks, productAgain() the
//   link that opens it again on the product's page.
// - components/Header.tsx: PRODUCT_TABS are the product's places in the app, in the tab bar's order.
// - lib/modelConfig.ts: SAMPLE_PICKS is the sample job of the `edit` place on Admin → Models.
import type { TabGlyphName } from "@/components/tabIcons";

export type ProductPlan = {
  /** the edit prompt; "" when nothing is picked */
  prompt: string;
  /** the picks as they were understood (only known ids), kept on the creation to open it again */
  picks: unknown;
  /** anything else the creation keeps (inputs), e.g. who made it */
  meta?: Record<string, unknown>;
};

/** The edit for these picks, or null when the app has no photo edits. */
export function productPlan(_picks: unknown, _opts: Record<string, unknown>): ProductPlan | null {
  return null;
}

/** Short names of what was picked, for a creation's caption ("Side part, Low fade"). */
export function productNames(_picks: unknown): string[] {
  return [];
}

/** The tag on a creation made from picks ("Haircut"). */
export const PRODUCT_TAG = "Edited";

/** The link that opens a creation again on the product's page, or null. */
export function productAgain(_id: string): { label: string; href: string } | null {
  return null;
}

/** The product's places in the app, after Inspiration and before My looks. */
// TimeGennie (Marcin, 29.11.2026): the Timeline is the way in, where the Garage stands in NitroGennie's header (the loud
// tab after Inspiration; the raised middle tab on phones). The app's home opens it.
export const PRODUCT_TABS: { href: string; label: string; glyph: TabGlyphName; desktop?: boolean }[] = [
  { href: "/timeline", label: "Timeline", glyph: "timeline" },
];

/** The sample picks for the `edit` place on Admin → Models, or null. */
export const SAMPLE_PICKS: unknown = null;
