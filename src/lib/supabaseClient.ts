import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing Supabase environment variables. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local"
  )
}

/** Detects keys that must never run in the browser (wrong paste into NEXT_PUBLIC_SUPABASE_ANON_KEY). */
function assertBrowserSafeSupabaseKey(key: string): void {
  const trimmed = key.trim()
  if (trimmed.startsWith("sb_secret_")) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY に Secret キー（sb_secret_…）が設定されています。Supabase ダッシュボード → Project Settings → API の「anon」または「publishable」キーを貼り直してください（Secret はサーバー専用です）。"
    )
  }
  const parts = trimmed.split(".")
  if (parts.length === 3) {
    try {
      const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/")
      const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4)
      const json =
        typeof globalThis.atob === "function"
          ? globalThis.atob(padded)
          : Buffer.from(padded, "base64").toString("utf8")
      const payload = JSON.parse(json) as { role?: string }
      if (payload.role === "service_role") {
        throw new Error(
          "NEXT_PUBLIC_SUPABASE_ANON_KEY に service_role の JWT が入っています。anon（公開）キーを使い、service_role は SUPABASE_SERVICE_ROLE_KEY にだけ置いてください。"
        )
      }
    } catch (e) {
      if (e instanceof Error && e.message.includes("NEXT_PUBLIC_SUPABASE_ANON_KEY")) {
        throw e
      }
      /* not a JWT we could parse; ignore */
    }
  }
}

assertBrowserSafeSupabaseKey(supabaseAnonKey)

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
