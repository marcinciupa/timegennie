"use client";

import { signIn } from "next-auth/react";

// A Google sign-in from the panel, with the admin's own address (login_hint picks that account at Google).
// On a sensitive form it confirms the action: for 5 minutes after it, sensitive actions need nothing more (lib/adminFactor.ts).
// It leaves the page for Google and comes back to it, so a form filled in before it starts empty again.
export function GoogleConfirm({
  email,
  callbackUrl,
  className = "btn-ghost",
  children = "Confirm with Google first",
}: {
  email: string;
  callbackUrl?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <button type="button" onClick={() => signIn("google", { callbackUrl: callbackUrl ?? window.location.href }, { login_hint: email })} className={className}>
      {children}
    </button>
  );
}
