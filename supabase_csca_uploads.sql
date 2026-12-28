-- =====================================================================
-- CSCA Academy — questions sent by students, and pooled answer counts for the exam-insights page (Supabase)
-- Needs: supabase_content_policy.sql, supabase_csca_admin.sql and supabase_csca_founder.sql.
--   csca_uploads      text of a question a student chose to send. No name, no account, no picture. Nothing here is ever public:
--                     only the team reads it, and a question reaches students only as a reviewed row of csca_questions.
--   csca_upload_add   the only way in: checks the sizes, the content policy and the pace; the same text twice only raises a counter
--   csca_insights     totals per question (answers, misses, seconds) for questions with 20 answers or more; nothing about any person
-- Safe to run again.
-- =====================================================================
create table if not exists public.csca_uploads (
  id bigint generated always as identity primary key,
  h text not null unique,                                              -- fingerprint of the text: one row per question
  s text not null check (s in ('math', 'physics', 'chemistry', 'chinese')),
  c text check (c is null or c ~ '^[a-z]-[a-z0-9.-]{2,40}$'),          -- the idea the student confirmed
  t text not null check (char_length(t) between 8 and 3000),
  o jsonb not null default '[]'::jsonb check (jsonb_typeof(o) = 'array' and jsonb_array_length(o) <= 6 and octet_length(o::text) <= 4000),
  a smallint check (a between 0 and 5),
  origin text not null check (origin in ('own', 'book', 'recalled', 'unknown')),
  lang text not null default 'ar' check (lang in ('ar', 'en', 'zh')),
  n int not null default 1,
  status text not null default 'new' check (status in ('new', 'accepted', 'rejected')),
  why text check (char_length(why) <= 200),
  qid text,                                                            -- the draft made from it
  reviewed_by uuid, reviewed_at timestamptz,
  first_at timestamptz not null default now(), last_at timestamptz not null default now()
);
create index if not exists csca_uploads_status on public.csca_uploads (status, last_at desc);
alter table public.csca_uploads enable row level security;
drop policy if exists p_cu_read on public.csca_uploads;
create policy p_cu_read on public.csca_uploads for select to authenticated using ((select private.csca_can('questions')));
drop policy if exists p_cu_mark on public.csca_uploads;
create policy p_cu_mark on public.csca_uploads for update to authenticated using ((select private.csca_can('questions'))) with check ((select private.csca_can('questions')));
drop policy if exists p_cu_drop on public.csca_uploads;
create policy p_cu_drop on public.csca_uploads for delete to authenticated using ((select private.csca_can('questions')));
revoke all on public.csca_uploads from anon, authenticated;
grant select, delete on public.csca_uploads to authenticated;
grant update (status, why, qid) on public.csca_uploads to authenticated;

create or replace function public.csca_upload_mark() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status is distinct from old.status then new.reviewed_by := (select auth.uid()); new.reviewed_at := now(); end if;
  return new;
end $$;
drop trigger if exists csca_upload_mark on public.csca_uploads;
create trigger csca_upload_mark before update of status on public.csca_uploads for each row execute function public.csca_upload_mark();

create or replace function public.csca_upload_add(p jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare v_t text := btrim(coalesce(p->>'t', '')); v_o jsonb := '[]'::jsonb; v_h text; v_c text := nullif(p->>'c', ''); v_a int; x jsonb;
begin
  if char_length(v_t) not between 8 and 3000 then raise exception 'text length'; end if;
  if coalesce(p->>'s', '') not in ('math', 'physics', 'chemistry', 'chinese') then raise exception 'subject'; end if;
  if v_c is not null and v_c !~ '^[a-z]-[a-z0-9.-]{2,40}$' then v_c := null; end if;
  if jsonb_typeof(p->'o') = 'array' then
    for x in select * from jsonb_array_elements(p->'o') limit 6 loop v_o := v_o || to_jsonb(left(coalesce(x #>> '{}', ''), 400)); end loop;
  end if;
  v_a := case when (p->>'a') ~ '^[0-5]$' then (p->>'a')::int end;
  if v_a >= jsonb_array_length(v_o) then v_a := null; end if;
  if public.meep_policy_blocked(null, v_t || ' ' || v_o::text) then raise exception 'content policy'; end if;
  if (select count(*) from public.csca_uploads where last_at > now() - interval '1 minute') > 30
     or (select count(*) from public.csca_uploads where status = 'new') >= 3000 then raise exception 'busy, try later'; end if;
  v_h := md5(regexp_replace(lower(v_t), '\s+', '', 'g'));
  insert into public.csca_uploads as u (h, s, c, t, o, a, origin, lang)
  values (v_h, p->>'s', v_c, v_t, v_o, v_a, case when p->>'origin' in ('own', 'book', 'recalled') then p->>'origin' else 'unknown' end, case when p->>'lang' in ('ar', 'en', 'zh') then p->>'lang' else 'ar' end)
  on conflict (h) do update set n = u.n + 1, last_at = now();
  return 'ok';
end $$;
revoke all on function public.csca_upload_add(jsonb) from public;
grant execute on function public.csca_upload_add(jsonb) to anon, authenticated;

create or replace function public.csca_insights() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(x.qid, x.n, x.w, x.sec)), '[]'::jsonb) from (
    select t.qid, sum(t.n) n, sum(t.wrong) w, sum(t.sec) sec from public.csca_tally t group by t.qid having sum(t.n) >= 20 order by sum(t.n) desc limit 3000) x;
$$;
revoke all on function public.csca_insights() from public;
grant execute on function public.csca_insights() to anon, authenticated;
