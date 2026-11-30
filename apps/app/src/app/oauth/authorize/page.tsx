import { redirect } from "next/navigation";
import { livePricing } from "@/lib/pricing";
import { currentUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BASE, issueCode } from "@/lib/oauth";
import { findApp, keepApp, redirectAllowed } from "@/lib/oauthClients";
import { CookieSettingsLink } from "@/components/CookieConsent";
import { SwitchAccount } from "@/components/SwitchAccount";
import { Logo } from "@/components/Logo";
import { legalUrl } from "@/lib/legal";
import { HOME } from "@/lib/home";

// OAuth consent: Claude / ChatGPT send the user here; after "Allow" we redirect back with a one-time code.

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

async function check(p: Params) {
  const clientId = one(p.client_id);
  const redirectUri = one(p.redirect_uri);
  if (one(p.response_type) !== "code") return { error: "This app asked for an unsupported sign-in type." } as const;
  const app = await findApp(clientId);
  // Nothing is ever sent to an address the app did not name as its own, so these two end here, on our page.
  if (!app) return { error: "TimeGennie doesn't know this app. Remove the TimeGennie connector in your chat app and add it again." } as const;
  if (!redirectAllowed(app.redirectUris, redirectUri)) return { error: `${app.name} asked to send you to an address it has not registered. Remove the TimeGennie connector and add it again.` } as const;
  // An S256 challenge is 32 bytes in base64url: always these 43 characters.
  if (!/^[A-Za-z0-9_-]{43}$/.test(one(p.code_challenge)) || one(p.code_challenge_method) !== "S256") return { error: "This app did not send a secure sign-in request (PKCE)." } as const;
  return { app, redirectUri, challenge: one(p.code_challenge), state: one(p.state) } as const;
}

async function approve(formData: FormData) {
  "use server";
  // Who is asking comes first: nothing is looked up or read for someone who is not signed in.
  const userId = await currentUserId();
  if (!userId) redirect("/login");
  const p = Object.fromEntries(formData.entries()) as Params;
  const c = await check(p);
  if ("error" in c) redirect(HOME);
  const back = new URL(c.redirectUri);
  if (formData.get("decision") === "allow") {
    await keepApp(c.app);
    back.searchParams.set("code", await issueCode(c.app.id, userId, c.redirectUri, c.challenge));
  } else back.searchParams.set("error", "access_denied");
  if (c.state) back.searchParams.set("state", c.state);
  // Who answered (RFC 9207): the app checks it against the server it asked, so a code can't be passed off as another's.
  back.searchParams.set("iss", BASE);
  redirect(back.toString());
}

export default async function Authorize({ searchParams }: { searchParams: Promise<Params> }) {
  const p = await searchParams;
  const here = `/oauth/authorize?${new URLSearchParams(Object.entries(p).map(([k, v]) => [k, one(v)])).toString()}`;
  const userId = await currentUserId();
  if (!userId) redirect(`/login?callbackUrl=${encodeURIComponent(here)}`);
  const c = await check(p);
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, credits: true } });
  const free = (await livePricing()).freeImagesPerDay;
  const backHost = "error" in c ? "" : new URL(c.redirectUri).host;
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(backHost);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[radial-gradient(60%_45%_at_50%_40%,color-mix(in_srgb,var(--color-brand)_10%,transparent),transparent)] px-4 py-12">
      <div className="w-full max-w-[440px] rounded-3xl border border-line bg-panel p-4">
        <Logo height={30} />
        {"error" in c ? (
          <>
            <h1 className="mt-8 page-title">Can't connect</h1>
            <p className="mt-2 text-muted">{c.error}</p>
            <a href={HOME} className="btn-ghost mt-6 block px-4 py-3 text-center text-[15px]">
              Go to TimeGennie
            </a>
          </>
        ) : (
          <>
            <h1 className="mt-8 page-title">Connect {c.app.name} to TimeGennie?</h1>
            <p className="mt-2 text-muted">
              {c.app.name} will develop pictures on your account <b className="break-all text-ink">{user?.email}</b>.
            </p>
            <p className="mt-1 text-sm text-muted">
              Not your account? <SwitchAccount back={here} />
            </p>
            <p data-app-origin className="mt-4 rounded-xl border border-line bg-bg px-4 py-3 text-sm leading-relaxed">
              {c.app.host ? (
                <>
                  This app is published by <b className="break-all text-ink">{c.app.host}</b>
                  {local ? (
                    <>
                      {" "}
                      and runs on this computer: it sends you back to <b className="break-all text-ink">{backHost}</b>. Allow it only if you started this yourself, just now.
                    </>
                  ) : c.app.host === new URL(c.redirectUri).hostname ? (
                    <> and sends you back there.</>
                  ) : (
                    <>
                      {" "}
                      and sends you back to <b className="break-all text-ink">{backHost}</b>. Allow it only if you recognize both.
                    </>
                  )}
                </>
              ) : (
                <>
                  Anyone can choose an app name. This app sends you back to <b className="break-all text-ink">{backHost}</b>.{" "}
                  {local ? "That is this computer: allow it only if you started this yourself, just now." : "Allow it only if you recognize this address."}
                </>
              )}
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              <li className="rounded-xl border border-line bg-bg px-4 py-3">Develop pictures with your free daily Moments</li>
              <li className="rounded-xl border border-line bg-bg px-4 py-3">
                Develop more pictures with your Moments. You have <b>{(user?.credits ?? 0).toLocaleString("en-US")}</b>. Anything that costs Moments starts only with its price stated first
              </li>
              <li className="rounded-xl border border-line bg-bg px-4 py-3">See your creations and your balance</li>
            </ul>
            <form action={approve} className="mt-6 grid grid-cols-2 gap-3">
              {Object.entries(p).map(([k, v]) => (
                <input key={k} type="hidden" name={k} value={one(v)} />
              ))}
              <button name="decision" value="deny" className="btn-ghost btn-lg">
                Cancel
              </button>
              <button name="decision" value="allow" className="btn-primary btn-lg">
                Allow
              </button>
            </form>
            <p className="mt-4 text-xs leading-relaxed text-faint">
              {c.app.name} will see what you ask it to make, the prices and the results with their links. Its own privacy terms apply to what it keeps. It
              can't buy credits or change your account. Disconnect any time: remove TimeGennie in {c.app.name}, or open{" "}
              <a href="/profile#connected-apps" className="text-muted underline underline-offset-2 hover:text-ink">
                Profile → Connected apps
              </a>{" "}
              here.{" "}
              <a href={legalUrl("privacy")} className="text-muted underline underline-offset-2 hover:text-ink">
                Privacy Policy
              </a>
            </p>
          </>
        )}
      </div>
      {/* This page has no footer, and the Cookie Policy promises the link on every page. */}
      <CookieSettingsLink className="mt-4 text-xs text-faint hover:text-ink" />
    </main>
  );
}
