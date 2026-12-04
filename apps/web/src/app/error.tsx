"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ErrorScene } from "@/components/ErrorScene";
import { PoweredByDeapi } from "@/components/PoweredByDeapi";

// Something broke on a page of timegennie.app: the dot owns it with its little shake (never red) and offers to try again.
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <>
      <ErrorScene title="Something went wrong" mood="oops" line="Something slipped out of time, and it's on my side. Try again in a moment.">
        <button type="button" onClick={reset} className="btn-primary btn-lg">
          Try again
        </button>
        <Link href="/" className="btn-ghost btn-lg">
          Back to the home page
        </Link>
      </ErrorScene>
      <footer className="flex justify-center px-4 py-6">
        <PoweredByDeapi />
      </footer>
    </>
  );
}
