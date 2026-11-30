import type { Metadata } from "next";
import { SITE_CARD } from "@/seo";
import { LegalPage } from "@/legal/LegalPage";
import { legalDoc } from "@/legal/company";
import source from "@/legal/docs/cookies.md";

const doc = legalDoc("cookies");
const title = "Cookie Policy | TimeGennie";
const description = "The cookies TimeGennie uses: the ones that keep you signed in and secure, and Google Analytics only if you accept it. No ads.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/cookies" },
  openGraph: { title, description, url: "/cookies", images: [SITE_CARD] },
};

export default function CookiesPage() {
  return <LegalPage doc={doc} source={source} />;
}
