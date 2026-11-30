"use client";

import { signOutAndForget } from "@/lib/personalStorage";

/** On the Allow page: sign out and come back to the same request, to connect a different TimeGennie account. */
export function SwitchAccount({ back }: { back: string }) {
  return (
    <button type="button" onClick={() => void signOutAndForget({ callbackUrl: back })} className="text-accent underline-offset-2 hover:underline">
      Use another one
    </button>
  );
}
