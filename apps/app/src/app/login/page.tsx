import type { Metadata } from "next";
import { shareCard } from "@/lib/shareCards";
import { redirect } from "next/navigation";
import { currentUserId, devLinksEnabled, googleEnabled } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { LoginForm } from "./LoginForm";
import { AppFooter } from "@/components/AppFooter";
import { publicPricing } from "@/lib/pricing";
import { exampleUrl } from "@/lib/exampleUrl";
import { prisma } from "@/lib/prisma";
import { HOME } from "@/lib/home";

// Left: four columns of TimeGennie's own era examples drifting in opposite directions (CSS only), the skeleton's effect
// posters replaced (30.11.2026). Right: the form. On phones only the form shows.
const COLUMNS = [["acid-rain-2019-man-round-2.webp", "afro-future-woman2-round-23-savanna.webp", "baroque-oil-man-round-2.webp", "belle-2000-man-round-23-sea.webp", "blueprint-print-woman2-round-24.webp", "box-snapshot-man-round-2.webp"], ["acid-rain-2019-man2-round-22-blocks.webp", "arena-2018-man2-round-22-lounge.webp", "bay-mech-1999-man2-round-23-hangar.webp", "belle-2000-woman2-round-23-barber.webp", "booth-effects-woman2-round-24.webp", "bronze-stand-man2-round-21.webp"], ["acid-rain-2019-man2-round-22-flat.webp", "atomic-vault-man-round-2.webp", "bay-mech-1999-woman-round-23-alley.webp", "biker-capital-2019-man2-round-22-skyline.webp", "booth-strip-woman2-round-22-booth-color.webp", "candle-georgian-woman2-round-21.webp"], ["afro-future-man2-round-23-hall.webp", "atomic-vault-man2-round-23-shelter.webp", "beauty-filter-woman2-round-25.webp", "biker-capital-2019-woman2-round-22-bar.webp", "borrowed-body-noir-man2-round-21.webp", "candy-regency-woman2-round-21.webp"]];

const CARD = shareCard("og/login", "Sign in to TimeGennie, the photo time machine");
export const metadata: Metadata = {
  title: "Sign in | TimeGennie",
  openGraph: { type: "website", siteName: "TimeGennie", url: "/login", title: "Sign in to TimeGennie", images: [CARD.image] },
  twitter: CARD.twitter,
};

/** Only same-site paths, so the login page can't be used to bounce people to another site. */
function safeNext(v: string | string[] | undefined): string {
  const s = typeof v === "string" ? v : "";
  // A backslash is a slash to a browser ("/" + "\\" + "evil.example" opens evil.example), and a tab or line break inside is dropped by it: neither gets through.
  return s.startsWith("/") && !s.startsWith("//") && !/[\\\x00-\x1f\x7f]/.test(s) ? s : HOME;
}

/**
 * Someone sent here by Claude or ChatGPT in the middle of connecting TimeGennie: the name of that app, to say so.
 * Only apps we already know by a row are named. Nothing is fetched for a visitor who is not signed in.
 */
async function connectingApp(next: string): Promise<string | null> {
  if (!next.startsWith("/oauth/authorize?")) return null;
  const id = new URLSearchParams(next.slice(next.indexOf("?") + 1)).get("client_id") ?? "";
  const row = id && id.length <= 300 ? await prisma.oAuthClient.findUnique({ where: { id }, select: { name: true } }).catch(() => null) : null;
  return row?.name ?? "your chat app";
}

// The page reads prices from the database, so it can't be prepared at build time.
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const pricing = await publicPricing();
  const next = safeNext((await searchParams).callbackUrl);
  if (await currentUserId()) redirect(next);
  const connecting = await connectingApp(next);
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <aside className="login-wall relative hidden overflow-hidden border-r border-line lg:block" aria-hidden="true">
        <div className="absolute inset-0 grid grid-cols-4 gap-3 px-3">
          {COLUMNS.map((col, i) => (
            <div key={i} className={`login-col ${i % 2 ? "login-col--down" : ""}`} style={{ animationDuration: `${60 + i * 12}s` }}>
              {[...col, ...col].map((id, n) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={n} src={exampleUrl(`/examples/eras/${id}`)} alt="" className="mb-3 aspect-[3/4] w-full rounded-xl object-cover" />
              ))}
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_20%_100%,color-mix(in_srgb,var(--color-bg)_96%,transparent)_30%,color-mix(in_srgb,var(--color-bg)_35%,transparent)_70%,color-mix(in_srgb,var(--color-bg)_15%,transparent))]" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-bg to-transparent" />
        <div className="absolute bottom-0 left-0 max-w-md p-12">
          <p className="text-hero-title tracking-tight text-ink sm:text-[40px] sm:leading-[1.1]">
            Sign in and see yourself in any time.
          </p>
          <p className="mt-4 text-muted">From a cave wall to the last light of the universe.</p>
        </div>
      </aside>

      <section className="flex items-center justify-center bg-[radial-gradient(60%_45%_at_50%_45%,color-mix(in_srgb,var(--color-brand)_10%,transparent),transparent)] px-4 py-12">
        <div className="w-full max-w-[380px]">
          <Logo height={34} />
          {connecting && (
            <p data-connecting className="mt-12 rounded-xl bg-accent/10 px-4 py-3 text-sm leading-relaxed">
              <b className="font-semibold">Connecting TimeGennie to {connecting}.</b> Step 1 of 2: sign in to your TimeGennie account. Then you choose whether to allow it.
            </p>
          )}
          <h1 className={`${connecting ? "mt-6" : "mt-12"} text-hero-title tracking-tight`}>Sign in to TimeGennie</h1>
          <p className="mt-2 text-muted">New here? This creates your account, with one free picture through time every day. After that a picture costs about {pricing.items.edit} Moments.</p>
          <LoginForm google={googleEnabled} devLinks={devLinksEnabled} next={next} connecting={connecting} />
          <div className="mt-12">
            <AppFooter compact />
          </div>
        </div>
      </section>
    </main>
  );
}
