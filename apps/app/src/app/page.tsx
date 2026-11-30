import { redirect } from "next/navigation";
import { PRODUCT_TABS } from "@/lib/product";

// The app's home is the product's way in (its first place, lib/product.ts), or Inspiration when it has none yet.
export default function Home() {
  redirect(PRODUCT_TABS[0]?.href ?? "/explore");
}
