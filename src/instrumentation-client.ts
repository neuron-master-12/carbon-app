import * as Sentry from "@sentry/nextjs"

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN?.trim()

Sentry.init({
  dsn: dsn && dsn.length > 0 ? dsn : undefined,
  enabled: Boolean(dsn && dsn.length > 0),
  sendDefaultPii: false,
  tracesSampleRate: process.env.NODE_ENV === "development" ? 0.2 : 0.05,
})

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart
