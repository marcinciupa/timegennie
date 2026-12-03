import type { Metadata } from "next";
import { pageCard } from "@/seo";

const CARD = pageCard("content-policy", "Content policy, TimeGennie");
import { LegalPage } from "@/legal/LegalPage";
import { legalDoc } from "@/legal/company";
import source from "@/legal/docs/content-policy.md";

const doc = legalDoc("content-policy");
const title = "Content Policy | TimeGennie";
const description = "What you can and can't make with TimeGennie, the AI time machine for your photo, how to report a picture and how we handle reports.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/content-policy" },
  openGraph: { title, description, url: "/content-policy", images: [CARD] },
  twitter: { card: "summary_large_image", images: [CARD.url] },
};

export default function ContentPolicyPage() {
  return <LegalPage doc={doc} source={source} />;
}
