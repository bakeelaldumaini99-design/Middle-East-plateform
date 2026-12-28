-- =====================================================================
-- CSCA Academy — a student's progress, for accounts that sign in with e-mail (Supabase)
--   csca_progress   one row per account: answers, lessons, plan, notes and the unfinished exam, as one JSON document.
--                   Only its owner can read, write or delete it; it is removed with the account.
--   rev             raised by the server at every save, so two devices saving at once are merged and neither is lost
-- Google sign-in keeps using the student's own Drive folder. Safe to run again.
-- =====================================================================
create table if not exists public.csca_progress (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 4000000),
  rev int not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.csca_progress enable row level security;
drop policy if exists p_cp_own on public.csca_progress;
create policy p_cp_own on public.csca_progress for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.csca_progress from anon, authenticated;
grant select, delete on public.csca_progress to authenticated;
grant insert (user_id, data) on public.csca_progress to authenticated;
grant update (data) on public.csca_progress to authenticated;

create or replace function public.csca_progress_rev() returns trigger language plpgsql set search_path = '' as $$
begin new.rev := old.rev + 1; new.updated_at := now(); return new; end $$;
drop trigger if exists csca_progress_rev on public.csca_progress;
create trigger csca_progress_rev before update on public.csca_progress for each row execute function public.csca_progress_rev();
