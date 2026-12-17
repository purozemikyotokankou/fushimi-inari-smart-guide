-- V236: route_feedback の管理者削除権限を確実に設定する修正
-- Supabase Dashboard > SQL Editor で、このファイル全体を1回実行してください。
-- 既存の評価データ、管理者登録、公開評価のINSERT権限は削除しません。

begin;

-- 管理者判定を SECURITY DEFINER 関数に集約します。
-- search_path を空にし、テーブル/関数を完全修飾して安全性を確保します。
create or replace function public.is_feedback_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.feedback_admins as a
    where a.user_id = (select auth.uid())
  );
$function$;

revoke all on function public.is_feedback_admin() from public;
revoke all on function public.is_feedback_admin() from anon;
grant execute on function public.is_feedback_admin() to authenticated;

grant usage on schema public to authenticated;

-- ログイン時の管理者確認（自分自身のUUIDだけ参照可能）
alter table public.feedback_admins enable row level security;
grant select on public.feedback_admins to authenticated;
drop policy if exists "admins can read own admin record" on public.feedback_admins;
create policy "admins can read own admin record"
on public.feedback_admins
for select to authenticated
using (user_id = (select auth.uid()));

-- 評価一覧の読み取りと削除は feedback_admins に登録された管理者だけ
alter table public.route_feedback enable row level security;
grant select, delete on public.route_feedback to authenticated;
drop policy if exists "admins can read route feedback" on public.route_feedback;
create policy "admins can read route feedback"
on public.route_feedback
for select to authenticated
using (public.is_feedback_admin());

drop policy if exists "admins can delete route feedback" on public.route_feedback;
create policy "admins can delete route feedback"
on public.route_feedback
for delete to authenticated
using (public.is_feedback_admin());

commit;

-- 実行後、管理画面から一度ログアウトして再ログインしてください。
-- 管理者の登録（feedback_admins の user_id）が残っていることが前提です。
