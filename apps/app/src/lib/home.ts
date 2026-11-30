import { PRODUCT_TABS } from "./product";

// Where "make something" leads in the app: the product's way in (its first place, lib/product.ts), or Inspiration when
// the app has no product yet. Every "Create", "Make your own" and after-sign-in link uses this, never a page of its own.
export const HOME_TAB: { label: string; href: string } = PRODUCT_TABS[0] ? { label: PRODUCT_TABS[0].label, href: PRODUCT_TABS[0].href } : { label: "Exhibition", href: "/explore" };
export const HOME = HOME_TAB.href;
