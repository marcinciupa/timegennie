"use client";

import "./globals.css";
import { useEffect } from "react";
import { ErrorScene } from "@/components/ErrorScene";
import { PoweredByDeapi } from "@/components/PoweredByDeapi";
import { TheDot } from "@/components/TimeDot";

// When even the page's frame broke (the root layout): the same scene in a document of its own, in the darkroom.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <html lang="en" data-theme="dark">
      <body className="min-h-screen">
        <ErrorScene title="Something went wrong" mood="oops" home="/timeline" line="Something slipped out of time, and it's on my side. Try again in a moment.">
          <button type="button" onClick={reset} className="btn-primary btn-lg">
            Try again
          </button>
          <a href="/timeline" className="btn-ghost btn-lg">
            Back to the timeline
          </a>
        </ErrorScene>
        <footer className="flex justify-center px-4 py-6">
          <PoweredByDeapi />
        </footer>
        <TheDot />
      </body>
    </html>
  );
}
