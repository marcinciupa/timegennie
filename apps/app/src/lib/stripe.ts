import "server-only";
import Stripe from "stripe";

// STRIPE_MODE picks the keys, so test and live can never mix. There is deliberately no plain STRIPE_SECRET_KEY.
export type StripeMode = "test" | "live";
export const stripeMode = (): StripeMode => (process.env.STRIPE_MODE === "live" ? "live" : "test");

const secretKey = (mode = stripeMode()) => {
  const key = process.env[mode === "live" ? "STRIPE_LIVE_SECRET_KEY" : "STRIPE_TEST_SECRET_KEY"] ?? "";
  return new RegExp(`^(sk|rk)_${mode}_`).test(key) ? key : null;
};

export const webhookSecret = (mode = stripeMode()) => process.env[mode === "live" ? "STRIPE_LIVE_WEBHOOK_SECRET" : "STRIPE_TEST_WEBHOOK_SECRET"] || null;

// Same code as the old TimeGennie products on the live account; Stripe's tax rules follow it.
export const taxCode = () => process.env.STRIPE_TAX_CODE || "txcd_10103000";
// Stripe refuses this until a Terms URL is set in Dashboard → Settings → Public details.
export const collectTermsConsent = () => process.env.STRIPE_TERMS_CONSENT !== "false";

// The account also carries other projects' events (the sandbox gets the team's RC), so everything of ours carries this tag.
export const APP_TAG = "timegennie-credits";

// Invoices for every payment (Checkout invoice_creation, 0.4% of the amount, at most $2). STRIPE_INVOICES=false turns them off.
export const invoicesOn = () => process.env.STRIPE_INVOICES !== "false";

const clients = new Map<string, Stripe>();
/** The client for the mode the app runs in, or for an older purchase's mode (its documents), when that key is still set. */
export function getStripe(mode: StripeMode = stripeMode()): Stripe | null {
  const key = secretKey(mode);
  if (!key) return null;
  let c = clients.get(key);
  if (!c) clients.set(key, (c = new Stripe(key, { apiVersion: "2026-09-30.endive", appInfo: { name: "TimeGennie" } })));
  return c;
}

// On a public server test mode must stay closed to the public: anyone could pay with Stripe's test card and get real credits.
export const checkoutOpenFor = (isAdmin: boolean) => Boolean(secretKey()) && (stripeMode() === "live" || isAdmin);
