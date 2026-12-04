import Link from "next/link";
import { APP, SiteFooter } from "@/components/Chrome";
import { ErrorScene } from "@/components/ErrorScene";

export const metadata = { title: "Page not found | TimeGennie", robots: { index: false } };

// A page that is not on timegennie.app: the code stands like a year on the timeline, and the dot says it got lost there.
export default function NotFound() {
  return (
    <>
      <ErrorScene code="404" title="Page not found" tense="past" mood="hmm" line="This page got lost somewhere around the year 404. Let's get you back to now.">
        <a href={`${APP}/timeline`} className="btn-primary btn-lg">
          Open the timeline
        </a>
        <Link href="/" className="btn-ghost btn-lg">
          Back to the home page
        </Link>
      </ErrorScene>
      <SiteFooter />
    </>
  );
}
