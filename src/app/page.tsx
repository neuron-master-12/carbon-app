"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  Clock3,
  Leaf,
  LogOut,
  MessageCircleMore,
  Sparkles,
} from "lucide-react"
import { chapters, Chapter } from "@/lib/quiz-data"
import { ChapterSelection } from "@/components/chapter-selection"
import { QuizScreen } from "@/components/quiz-screen"
import { supabase } from "@/lib/supabaseClient"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { LegalFooter } from "@/components/legal-footer"

export default function HomePage() {
  const router = useRouter()
  const pathname = usePathname()
  const [authChecked, setAuthChecked] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [authLoading, setAuthLoading] = useState(false)
  const [authMessage, setAuthMessage] = useState<string | null>(null)
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null)
  const [completedQuestions, setCompletedQuestions] = useState<Record<number, number>>({})
  const [isPremium, setIsPremium] = useState(false)
  const [checkoutLoading, setCheckoutLoading] = useState(false)

  /** メール確認リンクから戻ったときの #error=... を表示し、URL をきれいにする */
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "")
    if (!hash) return
    const params = new URLSearchParams(hash)
    const err = params.get("error")
    const code = params.get("error_code")
    const desc = params.get("error_description")
    if (!err && !code) return
    const readable =
      desc != null
        ? decodeURIComponent(desc.replace(/\+/g, " "))
        : [err, code].filter(Boolean).join(" / ")
    setAuthMessage(
      `メール確認でエラー: ${readable} — 古いメールのリンクは一度しか使えません。**今いるサイト（本番 or ローカル）と同じ場所から**もう一度新規登録するか、Supabase の確認メールを再送してください。`
    )
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}`
    )
  }, [])

  useEffect(() => {
    if (!authChecked || isLoggedIn || !authMessage?.startsWith("メール確認でエラー")) return
    const id = window.requestAnimationFrame(() => {
      document.getElementById("auth-section")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })
    })
    return () => window.cancelAnimationFrame(id)
  }, [authChecked, isLoggedIn, authMessage])

  const chaptersForView = useMemo(() => {
    return chapters.map((chapter) => ({
      ...chapter,
      isLocked: chapter.id > 1 && !isPremium,
    }))
  }, [isPremium])

  useEffect(() => {
    const loadAuthState = async () => {
      const timeoutMs = 12_000
      let timedOutEarly = false
      const timer = window.setTimeout(() => {
        timedOutEarly = true
        // Supabase やネットワークが応答しない／エディタ内ブラウザが固まる場合でも一旦 LP を出す
        setIsLoggedIn(false)
        setAuthChecked(true)
        setAuthMessage(
          "接続確認に時間がかかっています。外部ブラウザ（Chrome 等）で http://localhost:3000 を開くか、ネットワークを確認してください。"
        )
      }, timeoutMs)

      try {
        const { data } = await supabase.auth.getSession()
        window.clearTimeout(timer)
        const loggedIn = Boolean(data.session?.user)
        setIsLoggedIn(loggedIn)
        setAuthChecked(true)
        if (timedOutEarly && loggedIn) {
          setAuthMessage(null)
        }
      } catch {
        window.clearTimeout(timer)
        setIsLoggedIn(false)
        setAuthChecked(true)
        setAuthMessage("セッションの読み込みに失敗しました。ページを再読み込みするか、別ブラウザで試してください。")
      }
    }

    void loadAuthState()

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(Boolean(session?.user))
    })

    return () => {
      data.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!isLoggedIn) return
    const localPremium = window.localStorage.getItem("is_premium") === "true"
    if (localPremium) setIsPremium(true)
  }, [isLoggedIn])

  useEffect(() => {
    if (!isLoggedIn) return
    const loadPremiumFromSupabase = async () => {
      const { data: authData } = await supabase.auth.getUser()
      const userId = authData?.user?.id
      if (!userId) return

      const { data } = await supabase
        .from("user_profiles")
        .select("is_premium")
        .eq("id", userId)
        .maybeSingle()

      if (data?.is_premium) {
        setIsPremium(true)
        window.localStorage.setItem("is_premium", "true")
      }
    }

    void loadPremiumFromSupabase()
  }, [isLoggedIn])

  useEffect(() => {
    if (!isLoggedIn) return
    const params = new URLSearchParams(window.location.search)
    const checkoutStatus = params.get("checkout")
    const sessionId = params.get("session_id")
    if (checkoutStatus !== "success" || !sessionId) return

    const confirmPayment = async () => {
      const res = await fetch("/api/stripe/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      })
      const data = await res.json()
      if (data?.premium) {
        setIsPremium(true)
        window.localStorage.setItem("is_premium", "true")
        // is_premium は API（service role）のみが書き換え。クライアントからの upsert は行わない（RLS 整合・改ざん防止）。
        router.replace(pathname)
      }
    }

    void confirmPayment()
  }, [isLoggedIn, pathname, router])

  const handleSelectChapter = (chapter: Chapter) => {
    if (chapter.id > 1 && !isPremium) return
    setSelectedChapter(chapter)
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setSelectedChapter(null)
    setIsPremium(false)
    setIsLoggedIn(false)
    window.localStorage.removeItem("is_premium")
  }

  const handleUnlock = async () => {
    try {
      setCheckoutLoading(true)
      const { data: authData, error: authError } = await supabase.auth.getUser()
      if (authError) {
        alert(`ログイン情報の取得に失敗しました: ${authError.message}`)
        return
      }
      const user = authData?.user

      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id ?? "",
          email: user?.email ?? "",
        }),
      })

      const text = await res.text()
      let data: { url?: string; error?: string } = {}
      try {
        data = text ? (JSON.parse(text) as typeof data) : {}
      } catch {
        alert(
          `決済サーバーの応答が不正です (${res.status})。Vercel の STRIPE_SECRET_KEY と Stripe ダッシュボードを確認してください。`
        )
        return
      }

      if (!res.ok) {
        alert(data?.error || `決済の準備に失敗しました (${res.status})。`)
        return
      }
      if (data?.url) {
        window.location.href = data.url
        return
      }
      alert(data?.error || "決済ページの URL を取得できませんでした。")
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      alert(
        `通信エラー: ${msg}\n\n広告ブロックやネットワークを確認するか、別ブラウザで試してください。`
      )
    } finally {
      setCheckoutLoading(false)
    }
  }

  const scrollToAuth = () => {
    const section = document.getElementById("auth-section")
    if (section) section.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const handleSignIn = async () => {
    if (!email || !password) {
      setAuthMessage("メールアドレスとパスワードを入力してください。 / Enter email and password.")
      return
    }
    setAuthLoading(true)
    setAuthMessage(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setAuthLoading(false)
    if (error) {
      setAuthMessage(`ログインに失敗しました: ${error.message}`)
      return
    }
    setAuthMessage("ログインに成功しました。 / Signed in successfully.")
  }

  const handleSignUp = async () => {
    if (!email || !password) {
      setAuthMessage("メールアドレスとパスワードを入力してください。 / Enter email and password.")
      return
    }
    setAuthLoading(true)
    setAuthMessage(null)
    // メール内の「Confirm」の redirect_to を、サインアップしたページのオリジンに合わせる（本番で localhost にならないようにする）
    const emailRedirectTo = `${window.location.origin}/`
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo },
    })
    setAuthLoading(false)
    if (error) {
      setAuthMessage(`サインアップに失敗しました: ${error.message}`)
      return
    }
    setAuthMessage("サインアップ完了。メール確認後にログインしてください。 / Sign-up complete. Please verify your email.")
  }

  if (!authChecked) {
    return (
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-5xl px-4 py-20 text-center text-muted-foreground">
          Loading...
        </div>
      </main>
    )
  }

  if (!isLoggedIn) {
    return (
      <main className="min-h-screen bg-background">
        <header className="sticky top-0 z-10 border-b border-border bg-card/80 backdrop-blur-sm">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Leaf className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-semibold text-foreground">Carbon Quiz</span>
            </div>
            <Button size="sm" className="gap-2" onClick={scrollToAuth}>
              無料で始める
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <section className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-2 md:py-20">
          <div className="space-y-6">
            <Badge className="bg-primary/10 text-primary hover:bg-primary/10">Smart Prep for Carbon Advisor Lv.3</Badge>
            <h1 className="text-3xl font-bold leading-tight text-balance sm:text-5xl">
              炭素会計アドバイザー3級合格を確実にする
              <br />
              スマホ問題集
            </h1>
            <p className="text-lg text-muted-foreground">
              Pass with confidence, not guesswork.
              <br />
              通勤時間・昼休み・寝る前の10分を、合格点に変える。
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" className="gap-2" onClick={scrollToAuth}>
                無料で始める / Start Free
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" onClick={scrollToAuth}>
                ログイン / Sign In
              </Button>
            </div>
          </div>

          <Card className="border-primary/20 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-primary" />
                App Preview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-xl border border-border bg-secondary/50 p-4">
                <p className="text-sm font-medium">Q. Scope2算定の正しい式は？</p>
                <div className="mt-3 space-y-2 text-sm">
                  <div className="rounded-md border border-primary/50 bg-primary/10 px-3 py-2">
                    購入電力量 × 排出係数
                  </div>
                  <div className="rounded-md border px-3 py-2">売上高 × 係数</div>
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card p-4 text-sm">
                <p className="font-semibold text-primary">Instant Feedback / 即時フィードバック</p>
                <p className="mt-1 text-muted-foreground">解いた瞬間に正誤判定 + 詳細解説。記憶に残る学習設計。</p>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-6 md:py-10">
          <h2 className="mb-6 text-2xl font-bold">3つの強み / Why it sells results</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Clock3 className="h-4 w-4 text-primary" />
                  隙間時間を黄金に変える
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                スマホ特化UIで、1問30秒から学習。Move your prep forward anywhere.
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <MessageCircleMore className="h-4 w-4 text-primary" />
                  記憶に残る学習
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                正誤判定 + 具体解説の即時表示で、理解がその場で定着。
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <BarChart3 className="h-4 w-4 text-primary" />
                  データに基づく進捗管理
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                正答率と進捗の可視化で、弱点を最短で補強。Study smart, not hard.
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-4">
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="flex flex-col gap-2 p-6 text-center">
              <p className="text-lg font-semibold">合格までの学習時間を最大30%削減*</p>
              <p className="text-sm text-muted-foreground">
                Cut your prep time by up to 30% while improving retention.
              </p>
            </CardContent>
          </Card>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-8">
          <h2 className="mb-4 text-2xl font-bold">価格プラン / Pricing</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">無料プラン / Free</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="font-semibold text-primary">第1章：無料公開中</p>
                <p className="text-muted-foreground">基本操作と出題傾向を体験可能。</p>
              </CardContent>
            </Card>
            <Card className="border-primary shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-lg">
                  <span>全章アンロック / Premium</span>
                  <Badge className="bg-primary text-primary-foreground">限定価格</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="text-3xl font-bold text-primary">¥2,980</p>
                <p className="text-muted-foreground line-through">通常価格 ¥4,980</p>
                <p>全300問 + 詳細解説 + 進捗可視化</p>
                <p className="pt-1 text-xs text-muted-foreground">
                  購入前に{" "}
                  <Link href="/terms" className="text-primary underline-offset-4 hover:underline">
                    利用規約
                  </Link>
                  ・
                  <Link href="/privacy" className="text-primary underline-offset-4 hover:underline">
                    プライバシーポリシー
                  </Link>
                  をご確認ください。
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section id="auth-section" className="mx-auto max-w-5xl px-4 py-8">
          <Card className="mx-auto max-w-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpenCheck className="h-5 w-5 text-primary" />
                無料で始める / Start for Free
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                type="email"
                placeholder="メールアドレス / Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                type="password"
                placeholder="パスワード / Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <div className="grid gap-2 sm:grid-cols-2">
                <Button onClick={handleSignIn} disabled={authLoading}>
                  ログイン / Sign In
                </Button>
                <Button onClick={handleSignUp} variant="outline" disabled={authLoading}>
                  新規登録 / Sign Up
                </Button>
              </div>
              {authMessage && <p className="text-sm text-muted-foreground">{authMessage}</p>}
            </CardContent>
          </Card>
        </section>

        <footer className="border-t border-border bg-card/30 py-8">
          <div className="mx-auto max-w-5xl space-y-3 px-4 text-center">
            <LegalFooter />
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} Carbon Quiz
            </p>
          </div>
        </footer>
      </main>
    )
  }

  const handleBackToChapters = () => {
    setSelectedChapter(null)
  }

  const handleQuizComplete = () => {
    if (selectedChapter) {
      setCompletedQuestions((prev) => ({
        ...prev,
        [selectedChapter.id]: selectedChapter.questions.length
      }))
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-lg items-center justify-between gap-2 px-4">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary">
              <Leaf className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="truncate font-semibold text-foreground">Carbon Quiz</span>
          </div>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <span className="hidden text-sm text-muted-foreground sm:inline">
              炭素会計アドバイザー3級
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 text-muted-foreground"
              onClick={() => void handleSignOut()}
            >
              <LogOut className="h-4 w-4" />
              ログアウト
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-lg px-4 py-6">
        {selectedChapter ? (
          <QuizScreen
            chapter={selectedChapter}
            onBack={handleBackToChapters}
            onComplete={handleQuizComplete}
          />
        ) : (
          <ChapterSelection
            chapters={chaptersForView}
            onSelectChapter={handleSelectChapter}
            completedQuestions={completedQuestions}
            isPremium={isPremium}
            onUnlock={handleUnlock}
            checkoutLoading={checkoutLoading}
          />
        )}
      </div>

      <footer className="border-t border-border bg-card/50 py-6">
        <div className="mx-auto max-w-lg space-y-3 px-4 text-center text-xs text-muted-foreground">
          <p>環境に配慮したサステナブルな学習をサポートします</p>
          <LegalFooter />
        </div>
      </footer>
    </main>
  )
}
