import type { Metadata } from "next";
import { pageCard } from "@/seo";

const CARD = pageCard("terms", "Terms of service, TimeGennie");
import { LegalPage } from "@/legal/LegalPage";
import { legalDoc } from "@/legal/company";
import source from "@/legal/docs/terms.md";

const doc = legalDoc("terms");
const title = "Terms of Service | TimeGennie";
const description = "The rules for using TimeGennie, the AI time machine for your photo by CoinAxe Ltd: accounts, credits, payments, your creations, public links and your rights as a consumer.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/terms" },
  openGraph: { title, description, url: "/terms", images: [CARD] },
  twitter: { card: "summary_large_image", images: [CARD.url] },
};

export default function TermsPage() {
  return <LegalPage doc={doc} source={source} />;
}
