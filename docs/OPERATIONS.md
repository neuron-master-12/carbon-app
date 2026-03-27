# 運用・リポジトリ・デプロイ

## 1. `.env.local` の整理

- **`SUPABASE_ACCESS_TOKEN`** … キー取得スクリプト用。**不要になったら削除**（リポジトリにコミットしない）。
- トークンをどこかに貼った場合は [Account → Access Tokens](https://supabase.com/dashboard/account/tokens) から**失効**を検討。

## 2. Git と GitHub

### 初回（ローカル）

**初めて `git commit` する前に**、名前とメールを設定してください（GitHub と揃えるとよいです）。

```powershell
cd carbon-app
git config user.name "あなたの名前"
git config user.email "あなたのメール@example.com"
# または PC 全体でよければ: git config --global user.name "..."
```

```powershell
git init   # 未実施の場合のみ
git add .
git status   # .env.local は .gitignore で除外されていることを確認
git commit -m "chore: initial commit"
```

> このリポジトリでは `git init` 済み・ステージ済みの状態まで用意してあります。**上記 `user.name` / `user.email` を設定したうえで `git commit` を実行**してください。

### GitHub に空リポジトリを作る

1. [github.com/new](https://github.com/new) でリポジトリ作成（例: `carbon-app`）
2. **README / .gitignore は追加しない**（既にローカルにあるため）

### リモートに push

```powershell
git branch -M main
git remote add origin https://github.com/<あなたのユーザー名>/carbon-app.git
git push -u origin main
```

（SSH を使う場合は remote URL を `git@github.com:...` に変更）

## 3. Vercel と GitHub を接続

1. [Vercel Dashboard](https://vercel.com/dashboard) → **Add New** → **Project**
2. **Import Git Repository** で GitHub の `carbon-app` を選択
3. 既存の **carbon-app** プロジェクトがある場合: **Settings → Git** からリポジトリを接続するか、新規プロジェクトとしてインポート（環境変数の移し替えに注意）
4. **Production Branch** は `main` が一般的
5. 以降は **`git push` で自動デプロイ**（設定による）

**注意:** 環境変数は Vercel 側にのみあり、GitHub には載りません。新プロジェクトを作る場合は **Settings → Environment Variables を再入力**してください。

## 4. Supabase `user_profiles` の RLS

1. SQL: `docs/supabase-user-profiles-rls.sql` を **Supabase → SQL Editor** で実行
2. **Authentication → Policies** または **Table Editor → user_profiles → RLS** でポリシーが付いたか確認
3. **Database → Advisors → Security**（Security Advisor）で警告があれば内容に従って修正

### 想定されるテーブル（未作成の場合の例）

Dashboard の Table Editor または SQL で `user_profiles` を用意し、`id` を `auth.users(id)` に紐づけてください。Stripe の `confirm` / `webhook` が `upsert` する列名と一致させること。

## 5. バックアップ

- **コード:** GitHub がソースのバックアップになる
- **Supabase:** ダッシュボードのバックアップ機能・プロジェクト設定を確認
- **Stripe:** ダッシュボード上のデータは Stripe 側に保持
