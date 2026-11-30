import type { Metadata } from "next";
import { SITE_CARD } from "@/seo";
import { LegalPage } from "@/legal/LegalPage";
import { legalDoc } from "@/legal/company";
import source from "@/legal/docs/privacy.md";

const doc = legalDoc("privacy");
const title = "Privacy Policy | TimeGennie";
const description = "What personal data TimeGennie collects, why, how long we keep it, who processes it and how to use your GDPR rights.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { title, description, url: "/privacy", images: [SITE_CARD] },
};

export default function PrivacyPage() {
  return <LegalPage doc={doc} source={source} />;
}
