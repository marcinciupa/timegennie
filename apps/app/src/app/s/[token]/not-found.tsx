import Link from "next/link";
import { ErrorScene } from "@/components/ErrorScene";
import { AppFooter } from "@/components/AppFooter";

export const metadata = { title: "Link not found | TimeGennie", robots: { index: false } };

// Shown for a stopped, removed or mistyped public link: the same scene as every error page (app/not-found.tsx).
export default function ShareNotFound() {
  return (
    <>
      <ErrorScene title="This link doesn't work anymore" tense="past" mood="hmm" line="This picture went back to its own time. The owner may have stopped sharing it.">
        <Link href="/timeline" className="btn-primary btn-lg">
          Develop your own
        </Link>
        <Link href="/explore" className="btn-ghost btn-lg">
          See the Exhibition
        </Link>
      </ErrorScene>
      <AppFooter />
    </>
  );
}
