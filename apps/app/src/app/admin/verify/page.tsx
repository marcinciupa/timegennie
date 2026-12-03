import { redirect, notFound } from "next/navigation";
import { adminState } from "@/lib/admin";
import { GoogleConfirm } from "../GoogleConfirm";
import { input } from "../ui";
import { submitCode } from "./action";
import { Logo } from "@/components/Logo";

// After signing in, before anything in the panel. No menu, no numbers: the layout shows only this.
// A Google sign-in or a code from the app opens the panel (lib/adminFactor.ts). A link from email alone does not.
export const metadata = { title: "Admin | TimeGennie", robots: { index: false } };

export default async function Verify({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const s = await adminState();
  if (!s) notFound();
  if (s.verified) redirect("/admin");
  const { err } = await searchParams;
  return (
    <div className="mx-auto mt-[12vh] w-full max-w-[380px]">
      <Logo height={26} />
      {s.google && (
        <>
          <h1 className="mt-8 text-2xl font-semibold tracking-tight">Sign in with Google</h1>
          <p className="mt-2 text-sm text-muted">
            {s.viaGoogle ? "Your Google sign-in is more than 12 hours old." : "A link from email is not enough for the panel."} Continue with the Google account of{" "}
            <b className="text-ink">{s.email}</b>. You stay in for 12 hours.
          </p>
          <GoogleConfirm email={s.email} callbackUrl="/admin" className="btn-primary mt-4 w-full">
            Continue with Google
          </GoogleConfirm>
        </>
      )}
      {s.enrolled && (
        <>
          {s.google ? (
            <h2 className="mt-8 text-base font-semibold">Or enter the code from your app</h2>
          ) : (
            <>
              <h1 className="mt-8 text-2xl font-semibold tracking-tight">Enter the code from your app</h1>
              <p className="mt-2 text-sm text-muted">Six digits from your authenticator app. You stay in for 12 hours.</p>
            </>
          )}
          {err && (
            <p role="alert" className="mt-4 rounded-xl border border-danger/40 bg-danger/[0.08] px-3 py-2 text-sm">
              {err}
            </p>
          )}
          <form action={submitCode} className="mt-4 flex items-end gap-2">
            <label className="flex-1 text-[13px] text-muted">
              Code
              {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
              <input name="code" required autoFocus={!s.google} inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" placeholder="123456" className={`${input} mt-2 block w-full tracking-[0.2em]`} />
            </label>
            <button className="btn-primary">Continue</button>
          </form>
        </>
      )}
      {!s.enrolled && !s.google && (
        <>
          <h1 className="mt-8 text-2xl font-semibold tracking-tight">Set up the second factor first</h1>
          <p className="mt-2 text-sm text-muted">
            The panel needs a code from an authenticator app, and this account has none yet. It is set up only on the server: <code className="text-ink">scripts/admin-2fa.mjs enroll</code>. A
            @gmail.com address can use Google sign-in instead, once Google sign-in is set up.
          </p>
        </>
      )}
    </div>
  );
}
