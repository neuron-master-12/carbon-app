/**
 * Fixes NEXT_PUBLIC_SUPABASE_ANON_KEY when it mistakenly contains sb_secret_ (server-only).
 * Fetches the publishable key or legacy anon JWT via Supabase Management API or CLI.
 *
 * Prerequisites (either):
 *   - SUPABASE_ACCESS_TOKEN in environment or in .env.local (Personal Access Token from
 *     https://supabase.com/dashboard/account/tokens — needs "read" on projects / API keys), or
 *   - `npx supabase login` already done on this machine (CLI uses stored credentials).
 *
 * Usage: node scripts/fix-supabase-anon-env.mjs
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { dirname, join } from "node:path"

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, "..")
const envPath = join(root, ".env.local")

function readEnvLocalText() {
  if (!existsSync(envPath)) {
    console.error("Missing .env.local at project root.")
    process.exit(1)
  }
  return readFileSync(envPath, "utf8")
}

function applyEnvLocalToProcess(text) {
  for (const line of text.split("\n")) {
    const t = line.trim()
    if (!t || t.startsWith("#")) continue
    const eq = t.indexOf("=")
    if (eq < 1) continue
    const k = t.slice(0, eq).trim()
    let v = t.slice(eq + 1).trim()
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1)
    }
    process.env[k] = v
  }
}

/** Reads PAT from file text (disk). Unsaved editor buffers are not visible here. */
function extractAccessTokenFromEnvText(text) {
  const m = text.match(/^\s*SUPABASE_ACCESS_TOKEN\s*=\s*(.+)$/m)
  if (!m) return ""
  let v = m[1].trim()
  if (
    (v.startsWith('"') && v.endsWith('"')) ||
    (v.startsWith("'") && v.endsWith("'"))
  ) {
    v = v.slice(1, -1).trim()
  }
  return v
}

function setEnvLine(content, key, value) {
  const line = `${key}=${value}`
  const re = new RegExp(`^${key}=.*$`, "m")
  if (re.test(content)) return content.replace(re, line)
  return content.replace(/\s*$/, "") + "\n" + line + "\n"
}

function decodeJwtRole(jwt) {
  const parts = jwt.split(".")
  if (parts.length !== 3) return null
  try {
    const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/")
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4)
    const json = Buffer.from(padded, "base64").toString("utf8")
    const payload = JSON.parse(json)
    return payload?.role ?? null
  } catch {
    return null
  }
}

function pickBrowserKeyFromApiList(keys) {
  if (!Array.isArray(keys)) {
    throw new Error(
      "Unexpected API response (expected array). Try: npx supabase login"
    )
  }

  const publishable = keys.find((k) => k.api_key?.startsWith("sb_publishable_"))
  if (publishable?.api_key) return publishable.api_key.trim()

  for (const k of keys) {
    const key = k.api_key?.trim()
    if (!key || key.startsWith("sb_secret_")) continue
    if (key.split(".").length === 3 && decodeJwtRole(key) === "anon") return key
  }

  const names = keys.map((k) => k.name || k.type || "?").join(", ")
  throw new Error(
    `No publishable or anon JWT in API response (entries: ${names || "none"}).`
  )
}

function refFromSupabaseUrl(url) {
  const m = String(url).match(/https?:\/\/([^.]+)\.supabase\.co/)
  if (!m) throw new Error("Could not parse project ref from NEXT_PUBLIC_SUPABASE_URL")
  return m[1]
}

async function fetchKeysViaManagementApi(token, ref) {
  const url = `https://api.supabase.com/v1/projects/${ref}/api-keys?reveal=true`
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  })
  const text = await res.text()
  if (!res.ok) {
    throw new Error(`Management API ${res.status}: ${text.slice(0, 200)}`)
  }
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error("Management API returned non-JSON")
  }
  if (Array.isArray(data)) return data
  if (data?.data && Array.isArray(data.data)) return data.data
  if (data?.api_keys && Array.isArray(data.api_keys)) return data.api_keys
  return data
}

function fetchKeysViaCli(ref) {
  const r = spawnSync(
    "npx",
    ["supabase", "projects", "api-keys", "--project-ref", ref, "-o", "json"],
    {
      cwd: root,
      encoding: "utf8",
      shell: true,
      env: process.env,
    }
  )
  if (r.error) throw r.error
  if (r.status !== 0) {
    throw new Error((r.stderr || r.stdout || "supabase CLI failed").trim())
  }
  try {
    return JSON.parse(r.stdout)
  } catch {
    throw new Error("Could not parse supabase CLI JSON output")
  }
}

/** Normalize CLI or API payloads into a flat list of { api_key, name?, type? } */
function normalizeKeyRows(raw) {
  if (Array.isArray(raw)) return raw
  if (raw && Array.isArray(raw.api_keys)) return raw.api_keys
  if (raw && Array.isArray(raw.keys)) return raw.keys
  return []
}

function pickBrowserKeyFromCliJson(raw) {
  const rows = normalizeKeyRows(raw)
  if (rows.length === 0) {
    throw new Error("CLI returned no API keys (try Management API with PAT)")
  }
  return pickBrowserKeyFromApiList(rows)
}

function runVercelEnvAdd(name, value) {
  const r = spawnSync(
    "npx",
    ["vercel", "env", "add", name, "production", "--yes", "--force", "--value", value],
    { cwd: root, stdio: "inherit", shell: true, env: process.env }
  )
  if (r.status !== 0) {
    console.warn(
      "\nVercel env update failed (run manually): npx vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production --yes --force --value <key>\n"
    )
  }
}

async function main() {
  const originalEnv = readEnvLocalText()
  applyEnvLocalToProcess(originalEnv)

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!url) {
    console.error("NEXT_PUBLIC_SUPABASE_URL missing in .env.local")
    process.exit(1)
  }
  const ref = refFromSupabaseUrl(url)
  const token =
    extractAccessTokenFromEnvText(originalEnv).trim() ||
    process.env.SUPABASE_ACCESS_TOKEN?.trim()

  if (!token) {
    console.error(
      ".env.local（ディスクに保存された内容）に SUPABASE_ACCESS_TOKEN がありません。\n" +
        "エディタで .env.local を開き、トークン行を追加したあと必ず Ctrl+S で保存してから再実行してください。"
    )
    process.exit(1)
  }

  let browserKey
  if (token) {
    const data = await fetchKeysViaManagementApi(token, ref)
    browserKey = pickBrowserKeyFromApiList(data)
  } else {
    try {
      const cliJson = fetchKeysViaCli(ref)
      browserKey = pickBrowserKeyFromCliJson(cliJson)
    } catch (e) {
      console.error(String(e.message || e))
      console.error(
        "\n---\n" +
          "Supabase の Personal Access Token が必要です。\n" +
          "1) https://supabase.com/dashboard/account/tokens でトークンを作成\n" +
          "2) .env.local に 1 行追加: SUPABASE_ACCESS_TOKEN=sbp_...\n" +
          "3) 再度: node scripts/fix-supabase-anon-env.mjs\n" +
          "（または `npx supabase login --token ...` のあと再実行）\n"
      )
      process.exit(1)
    }
  }

  if (browserKey.startsWith("sb_secret_")) {
    console.error("Fetched key still looks like a secret key; aborting.")
    process.exit(1)
  }

  const nextContent = setEnvLine(originalEnv, "NEXT_PUBLIC_SUPABASE_ANON_KEY", browserKey)
  writeFileSync(envPath, nextContent, "utf8")
  console.log("Updated .env.local → NEXT_PUBLIC_SUPABASE_ANON_KEY (publishable or anon)")

  runVercelEnvAdd("NEXT_PUBLIC_SUPABASE_ANON_KEY", browserKey)
  console.log("Done. Restart `npm run dev` and try sign up again.")
  if (token) {
    console.log(
      "Tip: remove SUPABASE_ACCESS_TOKEN from .env.local when finished (optional but safer)."
    )
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
