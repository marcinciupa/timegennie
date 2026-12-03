import Link from "next/link";
import { AppFooter } from "@/components/AppFooter";
import { ErrorScene } from "@/components/ErrorScene";

export const metadata = { title: "Page not found | TimeGennie", robots: { index: false } };

// A page that is not there (and every notFound()): the code stands like a year on the timeline, and the dot, in the
// past's voice, says it got lost there.
export default function NotFound() {
  return (
    <>
      <ErrorScene code="404" title="Page not found" tense="past" mood="hmm" line="This page got lost somewhere around the year 404. Let's get you back to now.">
        <Link href="/timeline" className="btn-primary btn-lg">
          Open the timeline
        </Link>
        <Link href="/explore" className="btn-ghost btn-lg">
          See the Exhibition
        </Link>
      </ErrorScene>
      <AppFooter />
    </>
  );
}
