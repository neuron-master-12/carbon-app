"use client"

import * as Sentry from "@sentry/nextjs"
import Link from "next/link"
import { useEffect } from "react"
import "./globals.css"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <html lang="ja">
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
          <h1 className="text-xl font-bold">問題が発生しました</h1>
          <p className="text-sm text-muted-foreground">
            ご不便をおかけしています。しばらくしてからもう一度お試しください。
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            再試行
          </button>
          <Link
            href="/"
            className="text-sm text-primary underline-offset-4 hover:underline"
          >
            トップへ戻る
          </Link>
        </div>
      </body>
    </html>
  )
}
