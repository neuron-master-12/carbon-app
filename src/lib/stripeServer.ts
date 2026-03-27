import Stripe from "stripe"

/**
 * Server-side Stripe client. Trims key (Vercel paste often adds trailing newline).
 * Relaxed timeout/retries reduce flaky "connection to Stripe" errors on serverless.
 */
export function getStripeServer(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim()
  if (!key) return null
  return new Stripe(key, {
    timeout: 25_000,
    maxNetworkRetries: 4,
  })
}
