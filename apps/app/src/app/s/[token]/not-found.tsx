import { Logo } from "@/components/Logo";
import { SITE_URL } from "@/lib/share";
import { HOME } from "@/lib/home";

// Shown for a stopped, removed or mistyped public link.
export default function ShareNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <a href={SITE_URL} aria-label="TimeGennie home">
        <Logo height={30} />
      </a>
      <h1 className="mt-12 page-title">This link doesn&apos;t work anymore</h1>
      <p className="mt-2 max-w-sm text-muted">The owner may have stopped sharing it.</p>
      <a href={HOME} className="btn-primary mt-8">
        Make your own video
      </a>
    </main>
  );
}
