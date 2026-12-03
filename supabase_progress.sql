-- حفظ تقدم الطلاب في حساباتهم (أكاديمية CSCA + منصة امتحان المفاضلة)
-- شغّل هذا الملف مرة واحدة في Supabase: SQL Editor → New query → الصق → Run
-- كل طالب يقرأ ويكتب تقدمه فقط؛ لا أحد يرى تقدم غيره.

create table if not exists public.user_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  app text not null check (app in ('csca', 'exchange')),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, app),
  constraint user_progress_size check (pg_column_size(data) < 3000000)
);

alter table public.user_progress enable row level security;

revoke all on public.user_progress from anon, authenticated;
grant select, insert, update on public.user_progress to authenticated;

drop policy if exists "progress: own read" on public.user_progress;
create policy "progress: own read" on public.user_progress
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "progress: own insert" on public.user_progress;
create policy "progress: own insert" on public.user_progress
  for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists "progress: own update" on public.user_progress;
create policy "progress: own update" on public.user_progress
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
