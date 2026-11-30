import type { Metadata } from "next";
import { LegalPage } from "@/legal/LegalPage";
import { legalDoc } from "@/legal/company";
import source from "@/legal/docs/content-policy.md";

const doc = legalDoc("content-policy");
const title = "Content Policy | TimeGennie";
const description = "What you can and can't make with TimeGennie's AI video generator, how to report a video and how we handle reports.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/content-policy" },
  openGraph: { title, description, url: "/content-policy" },
};

export default function ContentPolicyPage() {
  return <LegalPage doc={doc} source={source} />;
}
