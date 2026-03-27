-- =============================================================================
-- user_profiles の RLS（Row Level Security）
-- Supabase Dashboard → SQL Editor で実行してください。
-- 前提: public.user_profiles に id (uuid, PK, auth.users.id と一致), is_premium 等があること
-- =============================================================================

-- 既存ポリシーがある場合は名前が違うとエラーになるので、一度 Dashboard の Table Editor → user_profiles → RLS で確認してください。

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- 認証ユーザーは「自分の行」だけ読める（アプリの is_premium 表示用）
DROP POLICY IF EXISTS "users_select_own_profile" ON public.user_profiles;
CREATE POLICY "users_select_own_profile"
  ON public.user_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- 認証ユーザーが自分の行を新規作成する場合のみ（is_premium は常に false）
-- ※ 決済後の is_premium 更新は service_role（API Route / Webhook）のみが行う想定です。
DROP POLICY IF EXISTS "users_insert_own_profile_non_premium" ON public.user_profiles;
CREATE POLICY "users_insert_own_profile_non_premium"
  ON public.user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = id
    AND coalesce(is_premium, false) = false
  );

-- UPDATE / DELETE はポリシーを付けない = ログインユーザーからは不可
-- （service_role は RLS をバイパスするため、Stripe の API / Webhook からの upsert は引き続き動作します）

-- anon ロールにはアクセスさせない（ポリシー未作成のため SELECT 不可）
