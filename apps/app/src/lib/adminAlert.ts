import "server-only";

// Alerts for things that should never pass unnoticed: a new key, a published price, a foreign address with a good key.
// They go to Slack, not to the admin's mailbox: that mailbox is what a sign-in link goes to.
// Plain facts only: never a key, a prompt or anything a user typed.
export async function adminAlert(text: string): Promise<boolean> {
  console.log(`[admin-alert] ${text}`);
  const url = process.env.ADMIN_ALERT_WEBHOOK;
  if (!url) return false;
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: `TimeGennie admin: ${text}` }),
      signal: AbortSignal.timeout(5000),
    });
    return r.ok;
  } catch (e) {
    console.error("[admin-alert] not sent:", (e as Error).message);
    return false;
  }
}
