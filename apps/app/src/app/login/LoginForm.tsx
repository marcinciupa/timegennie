"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { legalUrl } from "@/lib/legal";
import { HOME } from "@/lib/home";

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export function LoginForm({
  google,
  devLinks,
  next = HOME,
  compact = false,
  connecting = null,
}: {
  google: boolean;
  devLinks: boolean;
  next?: string;
  compact?: boolean;
  connecting?: string | null; // the chat app being connected (Claude, ChatGPT), when sign-in is a step of that
}) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleSoon, setGoogleSoon] = useState(false);
  const [devUrl, setDevUrl] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await signIn("email", { email, redirect: false, callbackUrl: next });
    setBusy(false);
    if (!r?.ok) return setError("We couldn't send the link. Check the address and try again.");
    setSent(true);
    if (devLinks) {
      const j = await fetch(`/api/dev-link?email=${encodeURIComponent(email)}`).then((x) => x.json());
      setDevUrl(j.url);
    }
  }

  function withGoogle() {
    // Google sign-in is wired in auth.ts but needs GOOGLE_CLIENT_ID/SECRET; until then the button explains itself.
    if (google) signIn("google", { callbackUrl: next });
    else setGoogleSoon(true);
  }

  if (sent)
    return (
      <div className={`${compact ? "mt-4" : "mt-8"} rounded-xl border border-accent/40 bg-accent/10 p-4`}>
        <p className="font-medium">Check your inbox</p>
        <p className="mt-1 text-sm text-muted">
          We sent a sign-in link to <b className="text-ink">{email}</b>. It works for 30 minutes.
        </p>
        {connecting && (
          <p className="mt-2 text-sm text-muted">
            Open the link <b className="text-ink">on this device, in this browser</b>. It brings you back to finish connecting {connecting}.
          </p>
        )}
        <button onClick={() => setSent(false)} className="mt-3 text-sm text-accent hover:underline">
          Use a different email
        </button>
        {devUrl && (
          <a href={devUrl} className="btn-primary mt-4 text-center">
            Dev: open magic link
          </a>
        )}
      </div>
    );

  return (
    <div className={compact ? "mt-4" : "mt-8"}>
      <button
        type="button"
        onClick={withGoogle}
        className="flex w-full items-center justify-center gap-3 rounded-xl bg-white px-4 py-3 text-[15px] font-medium text-[#1f1f1f] transition hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <GoogleMark />
        Continue with Google
      </button>
      {googleSoon && <p className="mt-2 text-sm text-muted">Google sign-in is coming soon. Use your email below for now.</p>}

      <div className={`${compact ? "my-4" : "my-6"} flex items-center gap-3 text-xs text-faint`}>
        <span className="h-px flex-1 bg-line" />
        or with email
        <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={submit}>
        <label htmlFor="email" className="block text-sm text-muted">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="mt-2 w-full rounded-xl border border-line-strong bg-bg px-4 py-3 text-[15px] outline-none transition placeholder:text-faint focus:border-accent"
        />
        {error && <p className="mt-2 text-sm text-danger">{error}</p>}
        <button disabled={busy} className="btn-primary btn-lg mt-4 w-full">
          {busy ? "Sending link…" : "Continue with email"}
        </button>
        <p className="mt-3 text-xs text-faint">We email you a one-time link. No password to remember.</p>
      </form>
      {/* Sign-in wrap: covers both buttons. The accepted version is stored at sign-up (auth.ts → events.createUser). */}
      <p className={`${compact ? "mt-4" : "mt-6"} border-t border-line pt-4 text-xs leading-relaxed text-muted`}>
        By continuing, you confirm you are 18 or older and agree to our <Legal href={legalUrl("terms")}>Terms of Service</Legal> and{" "}
        <Legal href={legalUrl("content-policy")}>Content Policy</Legal>. Our <Legal href={legalUrl("privacy")}>Privacy Policy</Legal>{" "}
        explains how we use your data.
      </p>
    </div>
  );
}

function Legal({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" className="text-ink underline decoration-line-strong underline-offset-2 hover:text-accent">
      {children}
    </a>
  );
}
