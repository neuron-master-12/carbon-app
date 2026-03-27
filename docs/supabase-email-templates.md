# Supabase Auth メールテンプレート（Carbon Quiz 用）

アプリのコードではなく、**Supabase ダッシュボード**で編集します。

## 手順

1. [Supabase Dashboard](https://supabase.com/dashboard) → 対象プロジェクト  
2. **Authentication** → **Email Templates**  
3. 次のテンプレートをそれぞれカスタマイズできます  
   - **Confirm signup**（本登録の確認）  
   - **Magic Link**（使用している場合）  
   - **Change Email Address**  
   - **Reset Password**  

## 共通で使える HTML の骨組み

件名・本文は英語のままでも動作しますが、ユーザー向けには日本語にすると分かりやすいです。

### Confirm signup（確認メール）の例

**Subject（件名）例:**

```text
【Carbon Quiz】メールアドレスの確認
```

**Body（HTML）例:**

```html
<h2 style="color:#166534;font-family:sans-serif;">Carbon Quiz</h2>
<p style="font-family:sans-serif;line-height:1.6;">
  ご登録ありがとうございます。下のボタンをクリックして、メールアドレスを確認してください。
</p>
<p style="margin:24px 0;">
  <a
    href="{{ .ConfirmationURL }}"
    style="background:#16a34a;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-family:sans-serif;display:inline-block;"
  >メールアドレスを確認する</a>
</p>
<p style="font-size:12px;color:#666;font-family:sans-serif;">
  ボタンが使えない場合は、次の URL をブラウザに貼り付けてください。<br />
  {{ .ConfirmationURL }}
</p>
<p style="font-size:12px;color:#999;font-family:sans-serif;">
  心当たりがない場合は、このメールを無視してください。
</p>
```

> Supabase のバージョンによって利用できる変数名が異なる場合があります。エディタに表示されている **利用可能な変数**（例: `{{ .ConfirmationURL }}`）を優先してください。

## ロゴを載せる場合

1. ロゴ画像を **公開 URL** でホストする（自サイトの `/logo.png`、Supabase Storage の public URL など）  
2. テンプレートに次のように追加します。

```html
<img src="https://あなたのドメイン/logo.png" alt="Carbon Quiz" width="120" style="margin-bottom:16px;" />
```

## リダイレクト先について

アプリ側では `signUp` 時に **`emailRedirectTo`** を「今開いているサイトの URL」に設定しています。  
Supabase の **Authentication → URL Configuration → Redirect URLs** に、本番・ローカルの URL が登録されていることを確認してください。

## 参考

- [Supabase Email Templates](https://supabase.com/docs/guides/auth/auth-email-templates)
