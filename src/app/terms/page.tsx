import type { Metadata } from "next"
import Link from "next/link"
import { Leaf } from "lucide-react"

export const metadata: Metadata = {
  title: "利用規約 | Carbon Quiz",
  description: "炭素会計アドバイザー3級 Carbon Quiz の利用規約",
}

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold text-foreground">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Leaf className="h-5 w-5 text-primary-foreground" />
            </span>
            Carbon Quiz
          </Link>
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            トップへ
          </Link>
        </div>
      </header>

      <article className="mx-auto max-w-3xl space-y-6 px-4 py-10 text-sm leading-relaxed text-muted-foreground">
        <h1 className="text-2xl font-bold text-foreground">利用規約</h1>
        <p className="rounded-lg border border-amber-200/60 bg-amber-50/80 p-3 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200/90">
          本ページは一般的なひな型です。<strong>法務の専門家による確認をせずにそのまま利用しないでください。</strong>
        </p>
        <p>最終更新日: 2026年3月23日</p>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">第1条（適用）</h2>
          <p>
            本規約は、当サービス「Carbon Quiz」（以下「本サービス」）の利用条件を定めるものです。利用者は本規約に同意のうえ本サービスを利用するものとします。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">第2条（サービス内容）</h2>
          <p>
            本サービスは、炭素会計アドバイザー3級試験の学習を補助するクイズ形式のコンテンツを提供します。内容・機能は予告なく変更される場合があります。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">第3条（アカウント）</h2>
          <p>
            利用者は、登録情報の正確性を保ち、第三者への譲渡・貸与をしてはなりません。不適切な利用が判明した場合、当方は利用停止等の措置をとることがあります。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">第4条（有料プラン）</h2>
          <p>
            有料プランの料金・支払方法・提供範囲は、本サービス上の表示または決済プロバイダ（Stripe 等）の画面に従います。法令に基づく場合を除き、支払済み料金の返金には応じられないことがあります。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">第5条（知的財産権）</h2>
          <p>
            本サービスに関する著作権その他の権利は、当方または正当な権利者に帰属します。無断複製・転載・再配布を禁じます。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">第6条（免責）</h2>
          <p>
            本サービスは参考情報の提供を目的とするものであり、試験合格や特定の結果を保証するものではありません。本サービスの利用により生じた損害について、当方の故意または重過失がある場合を除き責任を負いません。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">第7条（規約の変更）</h2>
          <p>
            当方は、必要に応じて本規約を変更できます。変更後に本サービスを利用した場合、変更に同意したものとみなします。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">第8条（準拠法・管轄）</h2>
          <p>
            本規約は日本法に準拠し、本サービスに関する紛争については、当方の所在地を管轄する裁判所を専属的合意管轄とします。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">お問い合わせ</h2>
          <p>本規約に関するお問い合わせは、本サービス上に掲載する方法にて受け付けます。</p>
        </section>
      </article>
    </main>
  )
}
