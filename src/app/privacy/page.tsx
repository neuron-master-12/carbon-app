import type { Metadata } from "next"
import Link from "next/link"
import { Leaf } from "lucide-react"

export const metadata: Metadata = {
  title: "プライバシーポリシー | Carbon Quiz",
  description: "炭素会計アドバイザー3級 Carbon Quiz のプライバシーポリシー",
}

export default function PrivacyPage() {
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
        <h1 className="text-2xl font-bold text-foreground">プライバシーポリシー</h1>
        <p className="rounded-lg border border-amber-200/60 bg-amber-50/80 p-3 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200/90">
          本ページは一般的なひな型です。<strong>個人情報保護法その他の法令への適合は、専門家の確認を推奨します。</strong>
        </p>
        <p>最終更新日: 2026年3月23日</p>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">1. 取得する情報</h2>
          <p>当方は、本サービスの提供にあたり、次の情報を取得する場合があります。</p>
          <ul className="list-inside list-disc space-y-1 pl-1">
            <li>アカウント登録時のメールアドレス、パスワード（ハッシュ化して保管される場合があります）</li>
            <li>決済に関する情報（決済は Stripe 等の第三者が処理し、当方がカード番号の全桁を保持することはありません）</li>
            <li>学習進捗など本サービス内で生成される利用情報</li>
            <li>アクセスログ、Cookie・類似技術により取得する端末・ブラウザ情報</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">2. 利用目的</h2>
          <ul className="list-inside list-disc space-y-1 pl-1">
            <li>本サービスの提供・認証・サポート</li>
            <li>有料プランの契約・請求・不正利用の防止</li>
            <li>サービス改善・統計分析（個人が識別されない形に加工する場合を含む）</li>
            <li>お知らせや規約変更等の連絡（必要な範囲）</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">3. 第三者提供</h2>
          <p>
            当方は、法令に基づく場合を除き、あらかじめ本人の同意なく個人情報を第三者に提供しません。本サービスのホスティング、認証、決済、分析等に必要な範囲で、次のような委託先・サービス提供者にデータが処理されることがあります。
          </p>
          <ul className="list-inside list-disc space-y-1 pl-1">
            <li>
              <span className="font-medium text-foreground">Supabase</span>（認証・データベース等）
            </li>
            <li>
              <span className="font-medium text-foreground">Stripe</span>（決済処理）
            </li>
            <li>
              <span className="font-medium text-foreground">Vercel</span>（ホスティング）
            </li>
            <li>
              <span className="font-medium text-foreground">Sentry</span>（エラー監視を有効にした場合のみ）
            </li>
          </ul>
          <p>各事業者のプライバシーポリシーもあわせてご確認ください。</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">4. 保管期間</h2>
          <p>
            取得した情報は、利用目的の達成に必要な期間保管し、不要となった場合は削除または匿名化します。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">5. セキュリティ</h2>
          <p>
            当方は、個人情報の漏えい・滅失・毀損の防止のため、合理的な安全管理措置を講じます。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">6. 利用者の権利</h2>
          <p>
            個人情報保護法その他の法令に基づき、開示・訂正・削除・利用停止等を求める権利がある場合、当方所定の方法でご請求ください。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">7. 国外への移転</h2>
          <p>
            利用するクラウドサービスのサーバが国外に所在する場合、当該国の法令に従いデータが処理されることがあります。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">8. お問い合わせ</h2>
          <p>本ポリシーに関するお問い合わせは、本サービス上に掲載する連絡先までご連絡ください。</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">9. 変更</h2>
          <p>
            本ポリシーは必要に応じて改定します。改定後の内容は本サービス上に掲示した時点から効力を生じます。
          </p>
        </section>
      </article>
    </main>
  )
}
