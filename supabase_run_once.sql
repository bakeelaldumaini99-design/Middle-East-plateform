-- منصة الشرق الأوسط: الصق هذا الملف كاملًا في Supabase ← SQL Editor ← Run. مرة واحدة تكفي، وإعادة تشغيله آمنة.
-- = supabase_content_policy.sql + supabase_csca_admin.sql + supabase_csca_founder.sql + فحص

-- =====================================================================
-- سياسة المحتوى — منصة الشرق الأوسط التعليمية (قرار إدارة المنصة، ديسمبر 2026)
-- 1) تحذف من catalog_items وstudent_notifications أي سجل لدولة IL أو يذكر الأسماء المحظورة.
-- 2) تمنع إضافة أو تعديل أي سجل يطابقها مستقبلًا، من أي طريق: لوحة الإدارة، الاستيراد، السكربتات، أو أدوات الذكاء الاصطناعي.
-- القائمة نفسها مطبّقة في المتصفح (MEPPOLICY في opportunities/theme.js) وفي أدوات البناء (tools/policy.js).
-- التشغيل: Supabase ← SQL Editor ← الصق الملف كاملًا ← Run. آمن لإعادة التشغيل.
-- =====================================================================

create or replace function public.meep_policy_blocked(p_country text, p_text text)
returns boolean language sql immutable as $$
  select upper(coalesce(p_country, '')) in ('IL', 'ISR')
      or regexp_replace(coalesce(p_text, ''), 'universidad tecnol[oó]gica israel|uisrael\.ec', ' ', 'gi')
         ~* '(إسرائيل|اسرائيل|الكيان الصهيوني|\misrael(i|is)?\M|以色列|\misrail\M|İsrail|tel[ -]?aviv|تل[ -]?أبيب|تل[ -]?ابيب|technion|تخنيون|weizmann|وايزمان|hebrew university|الجامعة العبرية|ben[ -]?gurion|بن[ -]?غوريون|bar[ -]?ilan|بار[ -]?إيلان|university of haifa|جامعة حيفا|ariel university|جامعة أرئيل|reichman university|\.(ac|org|gov|co)\.il\M)'
$$;

create or replace function public.meep_policy_check() returns trigger language plpgsql as $$
declare j jsonb := to_jsonb(new);
begin
  if public.meep_policy_blocked(j->>'country', j::text) then
    raise exception 'content policy: this item is not allowed on the platform' using errcode = 'check_violation';
  end if;
  return new;
end $$;

do $$
begin
  if to_regclass('public.catalog_items') is not null then
    execute 'delete from public.catalog_items c where public.meep_policy_blocked(c.country, to_jsonb(c)::text)';
    execute 'drop trigger if exists meep_policy_guard on public.catalog_items';
    execute 'create trigger meep_policy_guard before insert or update on public.catalog_items for each row execute function public.meep_policy_check()';
  end if;
  if to_regclass('public.student_notifications') is not null then
    execute 'delete from public.student_notifications n where public.meep_policy_blocked(null, to_jsonb(n)::text)';
    execute 'drop trigger if exists meep_policy_guard on public.student_notifications';
    execute 'create trigger meep_policy_guard before insert or update on public.student_notifications for each row execute function public.meep_policy_check()';
  end if;
end $$;

-- دولة فلسطين: تحديث الاسم في بطاقات الجامعات الفلسطينية المنشورة
do $$
begin
  if to_regclass('public.catalog_items') is not null then
    execute $q$update public.catalog_items
      set summary = jsonb_build_object(
            'ar', replace(summary->>'ar', 'في فلسطين.', 'في دولة فلسطين.'),
            'en', replace(summary->>'en', 'in Palestine.', 'in the State of Palestine.')) || (summary - 'ar' - 'en')
      where country = 'PS' and kind = 'university' and summary ? 'ar'$q$;
  end if;
end $$;

-- =====================================================================
-- CSCA Academic Academy — admin panel (Supabase)
-- What it adds:
--   csca_questions      questions written or imported by the admins (drafts stay hidden from students)
--   csca_exams          exams the admins assemble from question ids
--   csca_announcements  announcements shown on the student dashboard
--   csca_reports        question reports from students (one row per question and reason, with a counter)
--   csca_tally, csca_tally_lessons
--                       anonymous daily counts: how often each question is answered and missed, and how
--                       often each lesson is opened. No user id, no device id, no IP is stored.
--   csca_admin_stats()  aggregate numbers for the admin overview (admins only)
-- Who can do what is enforced here by row level security, not by the page:
--   students and visitors can read published content, send a report and add to the anonymous counts;
--   only accounts with role 'admin' in public.profiles can write content or read reports and counts.
-- Run: Supabase dashboard → SQL Editor → paste the whole file → Run. Safe to run again.
-- =====================================================================

-- ---------- helpers ----------
do $outer$
begin
  if to_regprocedure('public.is_admin()') is null then
    execute $f$create function public.is_admin() returns boolean
      language sql stable security definer set search_path = public as $b$
        select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false)
      $b$ $f$;
  end if;
end $outer$;

-- the platform's content policy (same list as supabase_content_policy.sql and tools/policy.js)
create or replace function public.meep_policy_blocked(p_country text, p_text text)
returns boolean language sql immutable as $$
  select upper(coalesce(p_country, '')) in ('IL', 'ISR')
      or regexp_replace(coalesce(p_text, ''), 'universidad tecnol[oó]gica israel|uisrael\.ec', ' ', 'gi')
         ~* '(إسرائيل|اسرائيل|الكيان الصهيوني|\misrael(i|is)?\M|以色列|\misrail\M|İsrail|tel[ -]?aviv|تل[ -]?أبيب|تل[ -]?ابيب|technion|تخنيون|weizmann|وايزمان|hebrew university|الجامعة العبرية|ben[ -]?gurion|بن[ -]?غوريون|bar[ -]?ilan|بار[ -]?إيلان|university of haifa|جامعة حيفا|ariel university|جامعة أرئيل|reichman university|\.(ac|org|gov|co)\.il\M)'
$$;
create or replace function public.meep_policy_check() returns trigger language plpgsql as $$
declare j jsonb := to_jsonb(new);
begin
  if public.meep_policy_blocked(j->>'country', j::text) then
    raise exception 'content policy: this item is not allowed on the platform' using errcode = 'check_violation';
  end if;
  return new;
end $$;

create or replace function public.csca_touch() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;

-- ---------- questions ----------
create table if not exists public.csca_questions (
  id text primary key check (id ~ '^A-[A-Za-z0-9-]{3,40}$'),
  s text not null check (s in ('math', 'physics', 'chemistry', 'chinese')),
  l text not null check (l ~ '^[a-z0-9-]{2,40}$'),
  d smallint not null default 2 check (d between 1 and 3),
  q jsonb not null check (jsonb_typeof(q) = 'object'),            -- {"ar": "…", "en": "…", "zh": "…"}
  o jsonb not null check (jsonb_typeof(o) = 'array' and jsonb_array_length(o) between 2 and 6),
  a smallint not null check (a between 0 and 5),
  e jsonb check (e is null or jsonb_typeof(e) = 'object'),
  source text check (char_length(source) <= 200),                  -- where the question comes from, in words
  past_paper boolean not null default false,                         -- true only for a question from a real past exam
  year smallint check (year between 2000 and 2100),
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (a < jsonb_array_length(o)),
  check (pg_column_size(q) + pg_column_size(o) + coalesce(pg_column_size(e), 0) < 24000)
);
-- picture of the question (small, kept with the row; students fetch it only when the question is on screen) and the right to use it
alter table public.csca_questions add column if not exists img text;
alter table public.csca_questions add column if not exists rights text not null default 'own';
alter table public.csca_questions add column if not exists has_img boolean generated always as (img is not null) stored;
alter table public.csca_questions drop constraint if exists csca_questions_img_ok;
alter table public.csca_questions add constraint csca_questions_img_ok check (img is null or (char_length(img) <= 300000 and img ~ '^data:image/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$'));
alter table public.csca_questions drop constraint if exists csca_questions_rights_ok;
alter table public.csca_questions add constraint csca_questions_rights_ok check (rights in ('own', 'licensed', 'open', 'recalled', 'unknown') and (rights <> 'unknown' or status = 'draft'));
alter table public.csca_questions enable row level security;
drop policy if exists p_cq_read on public.csca_questions;
create policy p_cq_read on public.csca_questions for select using (status = 'published' or public.is_admin());
drop policy if exists p_cq_admin on public.csca_questions;
create policy p_cq_admin on public.csca_questions for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.csca_questions to anon, authenticated;
grant insert, update, delete on public.csca_questions to authenticated;
drop trigger if exists meep_policy_guard on public.csca_questions;
create trigger meep_policy_guard before insert or update on public.csca_questions for each row execute function public.meep_policy_check();
drop trigger if exists csca_touch on public.csca_questions;
create trigger csca_touch before update on public.csca_questions for each row execute function public.csca_touch();

-- ---------- exams assembled by the admins ----------
create table if not exists public.csca_exams (
  id bigint generated by default as identity primary key,
  s text not null check (s in ('math', 'physics', 'chemistry', 'chinese')),
  title jsonb not null check (jsonb_typeof(title) = 'object'),
  note jsonb,
  minutes smallint not null check (minutes between 5 and 240),
  qids text[] not null check (cardinality(qids) between 5 and 120),
  published boolean not null default false,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.csca_exams enable row level security;
drop policy if exists p_ce_read on public.csca_exams;
create policy p_ce_read on public.csca_exams for select using (published or public.is_admin());
drop policy if exists p_ce_admin on public.csca_exams;
create policy p_ce_admin on public.csca_exams for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.csca_exams to anon, authenticated;
grant insert, update, delete on public.csca_exams to authenticated;
drop trigger if exists meep_policy_guard on public.csca_exams;
create trigger meep_policy_guard before insert or update on public.csca_exams for each row execute function public.meep_policy_check();
drop trigger if exists csca_touch on public.csca_exams;
create trigger csca_touch before update on public.csca_exams for each row execute function public.csca_touch();

-- ---------- announcements ----------
create table if not exists public.csca_announcements (
  id bigint generated by default as identity primary key,
  title jsonb not null check (jsonb_typeof(title) = 'object'),
  body jsonb,
  url text check (url is null or url ~ '^(https://|#/)'),
  level text not null default 'info' check (level in ('info', 'important')),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  published boolean not null default false,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.csca_announcements enable row level security;
drop policy if exists p_ca_read on public.csca_announcements;
create policy p_ca_read on public.csca_announcements for select
  using ((published and starts_at <= now() and (ends_at is null or ends_at > now())) or public.is_admin());
drop policy if exists p_ca_admin on public.csca_announcements;
create policy p_ca_admin on public.csca_announcements for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.csca_announcements to anon, authenticated;
grant insert, update, delete on public.csca_announcements to authenticated;
drop trigger if exists meep_policy_guard on public.csca_announcements;
create trigger meep_policy_guard before insert or update on public.csca_announcements for each row execute function public.meep_policy_check();

-- ---------- question reports ----------
create table if not exists public.csca_reports (
  qid text not null check (qid ~ '^[A-Za-z0-9-]{2,48}$'),
  reason text not null check (reason in ('answer', 'text', 'solution', 'other')),
  n int not null default 1,
  notes jsonb not null default '[]'::jsonb,                          -- the latest five notes: [{"t": …, "lang": …, "text": …}]
  status text not null default 'open' check (status in ('open', 'fixed', 'rejected')),
  first_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  resolved_by uuid,
  resolved_at timestamptz,
  primary key (qid, reason)
);
alter table public.csca_reports enable row level security;
drop policy if exists p_cr_admin on public.csca_reports;
create policy p_cr_admin on public.csca_reports for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.csca_reports from anon;
grant select, update, delete on public.csca_reports to authenticated;

-- anyone may report; identical reports add to a counter, a fixed question that is reported again reopens
create or replace function public.csca_report(p_qid text, p_reason text, p_note text default null, p_lang text default null)
returns void language plpgsql security definer set search_path = public as $$
declare note text := left(btrim(coalesce(p_note, '')), 500); item jsonb;
begin
  if p_qid !~ '^[A-Za-z0-9-]{2,48}$' then raise exception 'invalid question id'; end if;
  if p_reason not in ('answer', 'text', 'solution', 'other') then raise exception 'invalid reason'; end if;
  if (select count(*) from public.csca_reports where last_at > now() - interval '1 minute') > 120 then raise exception 'busy, try later'; end if;
  if note <> '' and public.meep_policy_blocked(null, note) then note := ''; end if;
  item := case when note = '' then null else jsonb_build_object('t', extract(epoch from now())::bigint, 'lang', left(coalesce(p_lang, ''), 2), 'text', note) end;
  insert into public.csca_reports as r (qid, reason, notes) values (p_qid, p_reason, case when item is null then '[]'::jsonb else jsonb_build_array(item) end)
  on conflict (qid, reason) do update set
    n = r.n + 1, last_at = now(),
    status = case when r.status = 'fixed' then 'open' else r.status end,
    notes = case when item is null then r.notes else jsonb_path_query_array(jsonb_build_array(item) || r.notes, '$[0 to 4]') end;
end $$;
revoke all on function public.csca_report(text, text, text, text) from public;
grant execute on function public.csca_report(text, text, text, text) to anon, authenticated;

-- ---------- anonymous usage counts ----------
create table if not exists public.csca_tally (
  day date not null default current_date,
  qid text not null check (qid ~ '^[A-Za-z0-9-]{2,48}$'),
  n int not null default 0,
  wrong int not null default 0,
  sec bigint not null default 0,
  primary key (day, qid)
);
create table if not exists public.csca_tally_lessons (
  day date not null default current_date,
  lid text not null check (lid ~ '^[a-z0-9-]{2,40}$'),
  opens int not null default 0,
  primary key (day, lid)
);
alter table public.csca_tally enable row level security;
alter table public.csca_tally_lessons enable row level security;
drop policy if exists p_ct_admin on public.csca_tally;
create policy p_ct_admin on public.csca_tally for select to authenticated using (public.is_admin());
drop policy if exists p_ctl_admin on public.csca_tally_lessons;
create policy p_ctl_admin on public.csca_tally_lessons for select to authenticated using (public.is_admin());
revoke all on public.csca_tally, public.csca_tally_lessons from anon;
grant select on public.csca_tally, public.csca_tally_lessons to authenticated;

-- p: {"q": [[question id, 1 if correct else 0, seconds], …], "l": [lesson id, …]}; at most 100 answers and 40 lessons a call
create or replace function public.csca_tally_add(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare x jsonb; v_qid text; v_ok int; v_s int; v_lid text; nq int := 0; nl int := 0;
begin
  if jsonb_typeof(p->'q') = 'array' then
    for x in select * from jsonb_array_elements(p->'q') loop
      nq := nq + 1; exit when nq > 100;
      v_qid := x->>0; v_ok := case when (x->>1) = '1' then 1 else 0 end;
      v_s := least(greatest(coalesce(nullif(regexp_replace(coalesce(x->>2, ''), '[^0-9]', '', 'g'), '')::int, 0), 0), 1800);
      continue when v_qid is null or v_qid !~ '^[A-Za-z0-9-]{2,48}$';
      insert into public.csca_tally as t (qid, n, wrong, sec) values (v_qid, 1, 1 - v_ok, v_s)
      on conflict (day, qid) do update set n = t.n + 1, wrong = t.wrong + (1 - v_ok), sec = t.sec + v_s;
    end loop;
  end if;
  if jsonb_typeof(p->'l') = 'array' then
    for x in select * from jsonb_array_elements(p->'l') loop
      nl := nl + 1; exit when nl > 40;
      v_lid := x #>> '{}';
      continue when v_lid is null or v_lid !~ '^[a-z0-9-]{2,40}$';
      insert into public.csca_tally_lessons as t (lid, opens) values (v_lid, 1)
      on conflict (day, lid) do update set opens = t.opens + 1;
    end loop;
  end if;
end $$;
revoke all on function public.csca_tally_add(jsonb) from public;
grant execute on function public.csca_tally_add(jsonb) to anon, authenticated;

-- ---------- admin overview ----------
create or replace function public.csca_admin_stats(p_days int default 30) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare since date := current_date - least(greatest(coalesce(p_days, 30), 1), 400); r jsonb;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select jsonb_build_object(
    'days', least(greatest(coalesce(p_days, 30), 1), 400),
    'accounts', (select count(*) from public.profiles),
    'answers', (select coalesce(sum(n), 0) from public.csca_tally where day >= since),
    'wrong', (select coalesce(sum(wrong), 0) from public.csca_tally where day >= since),
    'opens', (select coalesce(sum(opens), 0) from public.csca_tally_lessons where day >= since),
    'daily', (select coalesce(jsonb_agg(jsonb_build_array(day, n, w) order by day), '[]') from
               (select day, sum(n) n, sum(wrong) w from public.csca_tally where day >= since group by day) d),
    'top', (select coalesce(jsonb_agg(jsonb_build_array(qid, n, w, sec) order by n desc), '[]') from
               (select qid, sum(n) n, sum(wrong) w, sum(sec) sec from public.csca_tally where day >= since group by qid order by sum(n) desc limit 50) t),
    'missed', (select coalesce(jsonb_agg(jsonb_build_array(qid, n, w) order by w::numeric / n desc, n desc), '[]') from
               (select qid, sum(n) n, sum(wrong) w from public.csca_tally where day >= since group by qid having sum(n) >= 5 order by sum(wrong)::numeric / sum(n) desc, sum(n) desc limit 50) t),
    'lessons', (select coalesce(jsonb_agg(jsonb_build_array(lid, o) order by o desc), '[]') from
               (select lid, sum(opens) o from public.csca_tally_lessons where day >= since group by lid order by sum(opens) desc limit 60) t),
    'reports', (select count(*) from public.csca_reports where status = 'open'),
    'questions', (select jsonb_build_object('draft', count(*) filter (where status = 'draft'), 'published', count(*) filter (where status = 'published')) from public.csca_questions),
    'exams', (select count(*) from public.csca_exams where published),
    'announcements', (select count(*) from public.csca_announcements where published and (ends_at is null or ends_at > now()))
  ) into r;
  return r;
end $$;
revoke all on function public.csca_admin_stats(int) from public;
grant execute on function public.csca_admin_stats(int) to authenticated;

-- counts older than 400 days are removed by the admin overview's "clean up" action
create or replace function public.csca_tally_prune() returns int
language plpgsql security definer set search_path = public as $$
declare k int;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  delete from public.csca_tally where day < current_date - 400; get diagnostics k = row_count;
  delete from public.csca_tally_lessons where day < current_date - 400;
  return k;
end $$;
revoke all on function public.csca_tally_prune() from public;
grant execute on function public.csca_tally_prune() to authenticated;

-- =====================================================================
-- CSCA Academy — Founder Control Center (Supabase)
-- Needs: supabase_setup.sql (profiles, schema private) and supabase_csca_admin.sql.
-- What it adds:
--   csca_team       who may do what; the founder is a row here, not a name or an e-mail typed in the page
--   csca_settings   founder page, message, photo, signature, picks and question-studio options
--   csca_certs      certificate register: the server gives the number, anyone can verify it, nobody can list it
--   csca_audit      change log written by triggers; nobody can edit it
--   functions       csca_me, csca_team_list, csca_team_set, csca_cert_issue, csca_cert_verify,
--                   csca_founder_stats, csca_backup, csca_restore
-- The founder can be appointed only from the SQL Editor:  select private.csca_make_founder('account e-mail');
-- No API role can call that function, so knowing the founder's name or e-mail gives nothing.
-- Safe to run again.
-- =====================================================================
create schema if not exists private;
grant usage on schema private to authenticated;

-- ---------- team and permissions ----------
create table if not exists public.csca_team (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  founder boolean not null default false,
  perms text[] not null default '{}' check (perms <@ array['questions', 'exams', 'announcements', 'reports', 'picks', 'studio', 'certs']),
  added_at timestamptz not null default now()
);
create unique index if not exists csca_team_one_founder on public.csca_team (founder) where founder;
alter table public.csca_team enable row level security;
revoke all on public.csca_team from anon, authenticated;

create or replace function private.csca_founder() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.csca_team t join public.profiles p on p.id = t.user_id
                 where t.user_id = (select auth.uid()) and t.founder and p.role = 'admin')
$$;
-- an admin without a row keeps the content permissions admins already had; a row narrows them to its list
create or replace function private.csca_can(p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles a left join public.csca_team t on t.user_id = a.id
    where a.id = (select auth.uid()) and a.role = 'admin'
      and (t.founder or p = any (coalesce(t.perms, array['questions', 'exams', 'announcements', 'reports']))))
$$;
revoke all on function private.csca_founder(), private.csca_can(text) from public;
grant execute on function private.csca_founder(), private.csca_can(text) to authenticated;

create or replace function private.csca_make_founder(p_email text) returns text
language plpgsql set search_path = '' as $$
declare v uuid; n int;
begin
  select count(*), min(id::text)::uuid into n, v from public.profiles where lower(email) = lower(btrim(p_email));
  if n <> 1 then return '❌ لا يوجد حساب واحد بهذا البريد. سجّل الدخول به في المنصة أولًا'; end if;
  update public.csca_team set founder = false where founder and user_id <> v;
  update public.profiles set role = 'admin' where id = v and role <> 'admin';
  insert into public.csca_team as t (user_id, founder) values (v, true) on conflict (user_id) do update set founder = true;
  return '✅ هذا الحساب هو حساب المؤسس الآن';
end $$;
revoke all on function private.csca_make_founder(text) from public;

-- the permission lists decide who may write each kind of content
drop policy if exists p_cq_admin on public.csca_questions;
create policy p_cq_admin on public.csca_questions for all to authenticated using ((select private.csca_can('questions'))) with check ((select private.csca_can('questions')));
drop policy if exists p_ce_admin on public.csca_exams;
create policy p_ce_admin on public.csca_exams for all to authenticated using ((select private.csca_can('exams'))) with check ((select private.csca_can('exams')));
drop policy if exists p_ca_admin on public.csca_announcements;
create policy p_ca_admin on public.csca_announcements for all to authenticated using ((select private.csca_can('announcements'))) with check ((select private.csca_can('announcements')));
drop policy if exists p_cr_admin on public.csca_reports;
create policy p_cr_admin on public.csca_reports for all to authenticated using ((select private.csca_can('reports'))) with check ((select private.csca_can('reports')));

-- ---------- settings ----------
create table if not exists public.csca_settings (
  key text primary key check (key in ('founder_page', 'founder_message', 'founder_photo', 'founder_signature', 'picks', 'studio')),
  value jsonb not null check (jsonb_typeof(value) = 'object' and octet_length(value::text) <= 420000),
  published boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint csca_settings_img check (not (value ? 'img') or value->>'img' ~ '^data:image/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$')
);
alter table public.csca_settings enable row level security;
revoke all on public.csca_settings from anon, authenticated;
grant select on public.csca_settings to anon, authenticated;
grant insert, update, delete on public.csca_settings to authenticated;
drop policy if exists p_cs_read on public.csca_settings;
create policy p_cs_read on public.csca_settings for select to anon, authenticated using (published);
drop policy if exists p_cs_founder on public.csca_settings;
create policy p_cs_founder on public.csca_settings for all to authenticated using ((select private.csca_founder())) with check ((select private.csca_founder()));
drop policy if exists p_cs_picks on public.csca_settings;
create policy p_cs_picks on public.csca_settings for all to authenticated using (key = 'picks' and (select private.csca_can('picks'))) with check (key = 'picks' and (select private.csca_can('picks')));
drop policy if exists p_cs_studio on public.csca_settings;
create policy p_cs_studio on public.csca_settings for all to authenticated using (key = 'studio' and (select private.csca_can('studio'))) with check (key = 'studio' and (select private.csca_can('studio')));
drop trigger if exists meep_policy_guard on public.csca_settings;
create trigger meep_policy_guard before insert or update on public.csca_settings for each row execute function public.meep_policy_check();
drop trigger if exists csca_touch on public.csca_settings;
create trigger csca_touch before update on public.csca_settings for each row execute function public.csca_touch();

-- ---------- certificate register ----------
create table if not exists public.csca_certs (
  code text primary key check (code ~ '^MEP-[A-Z]{3,4}-[0-9A-F]{10}$'),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('math', 'physics', 'chemistry', 'chinese', 'all', 'award-math', 'award-physics', 'award-chemistry', 'award-chinese')),
  name_ar text not null check (char_length(name_ar) between 2 and 80),
  name_en text not null check (char_length(name_en) between 2 and 80),
  name_zh text not null default '' check (char_length(name_zh) <= 30),
  score smallint not null check (score >= 0),
  total smallint not null check (total between 1 and 200),
  edits smallint not null default 0,
  revoked boolean not null default false,
  issued_at timestamptz not null default now(),
  unique (user_id, kind),
  check (score <= total)
);
alter table public.csca_certs enable row level security;
revoke all on public.csca_certs from anon, authenticated;
grant select on public.csca_certs to authenticated;
grant update (revoked) on public.csca_certs to authenticated;
drop policy if exists p_cc_read on public.csca_certs;
create policy p_cc_read on public.csca_certs for select to authenticated using (user_id = (select auth.uid()) or (select private.csca_can('certs')));
drop policy if exists p_cc_revoke on public.csca_certs;
create policy p_cc_revoke on public.csca_certs for update to authenticated using ((select private.csca_can('certs'))) with check ((select private.csca_can('certs')));

-- A signed-in student records their own certificate. The number is made here and stays the same when the name or score is corrected.
create or replace function public.csca_cert_issue(p_kind text, p_ar text, p_en text, p_zh text, p_score int, p_total int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := (select auth.uid()); r public.csca_certs; c text;
begin
  if u is null then raise exception 'signin required' using errcode = '42501'; end if;
  c := case p_kind when 'math' then 'MAT' when 'physics' then 'PHY' when 'chemistry' then 'CHE' when 'chinese' then 'CHN' when 'all' then 'ALL'
    when 'award-math' then 'EXMA' when 'award-physics' then 'EXPH' when 'award-chemistry' then 'EXCH' when 'award-chinese' then 'EXCN' end;
  if c is null then raise exception 'invalid kind'; end if;
  if p_total is null or p_score is null or p_score > p_total or p_score * 100 < p_total * (case when p_kind like 'award-%' then 85 else 66 end) then raise exception 'invalid score'; end if;
  if p_kind = 'all' and (select count(*) from public.csca_certs where user_id = u and kind in ('math', 'physics', 'chemistry', 'chinese') and not revoked) < 4 then raise exception 'four subject certificates are needed first'; end if;
  if public.meep_policy_blocked(null, concat_ws(' ', p_ar, p_en, p_zh)) then raise exception 'content policy'; end if;
  insert into public.csca_certs as x (code, user_id, kind, name_ar, name_en, name_zh, score, total)
    values ('MEP-' || c || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)), u, p_kind, btrim(p_ar), btrim(p_en), btrim(coalesce(p_zh, '')), p_score, p_total)
  on conflict (user_id, kind) do update set name_ar = excluded.name_ar, name_en = excluded.name_en, name_zh = excluded.name_zh,
    score = case when excluded.score::numeric / excluded.total > x.score::numeric / x.total then excluded.score else x.score end,
    total = case when excluded.score::numeric / excluded.total > x.score::numeric / x.total then excluded.total else x.total end,
    edits = x.edits + 1
    where x.edits < 10 and not x.revoked and (x.name_ar, x.name_en, x.name_zh, x.score) is distinct from (excluded.name_ar, excluded.name_en, excluded.name_zh, excluded.score);
  select * into r from public.csca_certs where user_id = u and kind = p_kind;
  return jsonb_build_object('code', r.code, 'date', r.issued_at::date, 'revoked', r.revoked, 'name_ar', r.name_ar, 'name_en', r.name_en, 'name_zh', r.name_zh, 'score', r.score, 'total', r.total);
end $$;
-- anyone holding a number can check it; the answer has only what is printed on the certificate
create or replace function public.csca_cert_verify(p_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('code', code, 'kind', kind, 'name_ar', name_ar, 'name_en', name_en, 'name_zh', name_zh, 'score', score, 'total', total, 'date', issued_at::date, 'revoked', revoked)
  from public.csca_certs where code = upper(btrim(p_code))
$$;
revoke all on function public.csca_cert_issue(text, text, text, text, int, int), public.csca_cert_verify(text) from public, anon, authenticated;
grant execute on function public.csca_cert_issue(text, text, text, text, int, int) to authenticated;
grant execute on function public.csca_cert_verify(text) to anon, authenticated;

-- ---------- change log ----------
create table if not exists public.csca_audit (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid,
  tbl text not null,
  op text not null,
  row_key text,
  old jsonb,
  new jsonb
);
create index if not exists csca_audit_at on public.csca_audit (at desc);
alter table public.csca_audit enable row level security;
revoke all on public.csca_audit from anon, authenticated;
grant select on public.csca_audit to authenticated;
drop policy if exists p_cau_read on public.csca_audit;
create policy p_cau_read on public.csca_audit for select to authenticated using ((select private.csca_founder()));

-- pictures and long rows are left out of the log; it says who changed what and when
create or replace function private.csca_slim(j jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select case when j is null then null when octet_length(k::text) > 12000 then jsonb_build_object('size', octet_length(k::text)) else k end
  from (select case when jsonb_typeof(j->'value') = 'object' then jsonb_set(j - 'img', '{value}', (j->'value') - 'img') else j - 'img' end as k) x
$$;
create or replace function private.csca_audit_row() returns trigger
language plpgsql security definer set search_path = '' as $$
declare o jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end; n jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end; r jsonb := coalesce(n, o);
begin
  insert into public.csca_audit (actor, tbl, op, row_key, old, new)
  values ((select auth.uid()), tg_table_name, lower(tg_op), coalesce(r->>'id', r->>'key', r->>'code', r->>'user_id', r->>'qid'), private.csca_slim(o), private.csca_slim(n));
  delete from public.csca_audit where at < now() - interval '400 days';
  return null;
end $$;
revoke all on function private.csca_slim(jsonb), private.csca_audit_row() from public;
do $$ declare t text; begin
  foreach t in array array['csca_questions', 'csca_exams', 'csca_announcements', 'csca_settings', 'csca_team'] loop
    execute format('drop trigger if exists csca_audit on public.%I', t);
    execute format('create trigger csca_audit after insert or update or delete on public.%I for each row execute function private.csca_audit_row()', t);
  end loop;
  drop trigger if exists csca_audit on public.csca_certs;
  create trigger csca_audit after update of revoked on public.csca_certs for each row when (old.revoked is distinct from new.revoked) execute function private.csca_audit_row();
end $$;

-- ---------- functions of the control center ----------
create or replace function public.csca_me() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce((select jsonb_build_object('admin', a.role = 'admin', 'founder', a.role = 'admin' and coalesce(t.founder, false),
      'perms', case when a.role <> 'admin' then '[]'::jsonb else to_jsonb(coalesce(t.perms, array['questions', 'exams', 'announcements', 'reports'])) end)
    from public.profiles a left join public.csca_team t on t.user_id = a.id where a.id = (select auth.uid())), '{"admin": false, "founder": false, "perms": []}'::jsonb)
$$;

create or replace function public.csca_team_list() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.csca_founder() then raise exception 'forbidden' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'email', a.email, 'name', a.full_name, 'founder', coalesce(t.founder, false),
    'perms', coalesce(t.perms, array['questions', 'exams', 'announcements', 'reports'])) order by coalesce(t.founder, false) desc, a.email), '[]'::jsonb)
    from public.profiles a left join public.csca_team t on t.user_id = a.id where a.role = 'admin');
end $$;

-- the founder adds or removes admins and chooses their permissions; the founder's own row cannot be changed from the page
create or replace function public.csca_team_set(p_email text, p_perms text[], p_on boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid; n int;
begin
  if not private.csca_founder() then raise exception 'forbidden' using errcode = '42501'; end if;
  select count(*), min(id::text)::uuid into n, v from public.profiles where lower(email) = lower(btrim(p_email));
  if n <> 1 then raise exception 'no such account'; end if;
  if exists (select 1 from public.csca_team where user_id = v and founder) then raise exception 'founder row is protected'; end if;
  if p_on then
    insert into public.csca_team as t (user_id, perms) values (v, coalesce(p_perms, '{}')) on conflict (user_id) do update set perms = excluded.perms;
    update public.profiles set role = 'admin' where id = v and role <> 'admin';
  else
    delete from public.csca_team where user_id = v;
    update public.profiles set role = 'student' where id = v;
  end if;
end $$;

create or replace function public.csca_founder_stats() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.csca_founder() then raise exception 'forbidden' using errcode = '42501'; end if;
  return jsonb_build_object('accounts', (select count(*) from public.profiles), 'new7', (select count(*) from public.profiles where created_at > now() - interval '7 days'),
    'new30', (select count(*) from public.profiles where created_at > now() - interval '30 days'), 'admins', (select count(*) from public.profiles where role = 'admin'),
    'certs', (select coalesce(jsonb_object_agg(kind, n), '{}'::jsonb) from (select kind, count(*) n from public.csca_certs where not revoked group by kind) x));
end $$;

create or replace function public.csca_backup() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.csca_founder() then raise exception 'forbidden' using errcode = '42501'; end if;
  return jsonb_build_object('format', 'csca-backup-1', 'at', now(),
    'questions', (select coalesce(jsonb_agg(to_jsonb(q) - 'has_img'), '[]'::jsonb) from public.csca_questions q),
    'exams', (select coalesce(jsonb_agg(to_jsonb(e)), '[]'::jsonb) from public.csca_exams e),
    'announcements', (select coalesce(jsonb_agg(to_jsonb(a)), '[]'::jsonb) from public.csca_announcements a),
    'settings', (select coalesce(jsonb_agg(to_jsonb(s)), '[]'::jsonb) from public.csca_settings s));
end $$;

-- puts back what a backup file holds; rows added since then stay, nothing is deleted
create or replace function public.csca_restore(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a int; b int; c int; d int;
begin
  if not private.csca_founder() then raise exception 'forbidden' using errcode = '42501'; end if;
  if p->>'format' is distinct from 'csca-backup-1' then raise exception 'not a backup file'; end if;
  insert into public.csca_questions (id, s, l, d, q, o, a, e, source, past_paper, year, status, img, rights, created_by, created_at)
    select x.id, x.s, x.l, x.d, x.q, x.o, x.a, x.e, x.source, x.past_paper, x.year, x.status, x.img, coalesce(x.rights, 'own'), x.created_by, coalesce(x.created_at, now())
    from jsonb_populate_recordset(null::public.csca_questions, coalesce(p->'questions', '[]'::jsonb)) x
    on conflict (id) do update set s = excluded.s, l = excluded.l, d = excluded.d, q = excluded.q, o = excluded.o, a = excluded.a, e = excluded.e, source = excluded.source,
      past_paper = excluded.past_paper, year = excluded.year, status = excluded.status, img = excluded.img, rights = excluded.rights;
  get diagnostics a = row_count;
  insert into public.csca_exams (id, s, title, note, minutes, qids, published, created_by, created_at)
    select x.id, x.s, x.title, x.note, x.minutes, x.qids, x.published, x.created_by, coalesce(x.created_at, now()) from jsonb_populate_recordset(null::public.csca_exams, coalesce(p->'exams', '[]'::jsonb)) x
    on conflict (id) do update set s = excluded.s, title = excluded.title, note = excluded.note, minutes = excluded.minutes, qids = excluded.qids, published = excluded.published;
  get diagnostics b = row_count;
  insert into public.csca_announcements (id, title, body, url, level, starts_at, ends_at, published, created_by, created_at)
    select x.id, x.title, x.body, x.url, x.level, x.starts_at, x.ends_at, x.published, x.created_by, coalesce(x.created_at, now()) from jsonb_populate_recordset(null::public.csca_announcements, coalesce(p->'announcements', '[]'::jsonb)) x
    on conflict (id) do update set title = excluded.title, body = excluded.body, url = excluded.url, level = excluded.level, starts_at = excluded.starts_at, ends_at = excluded.ends_at, published = excluded.published;
  get diagnostics c = row_count;
  insert into public.csca_settings (key, value, published)
    select x.key, x.value, x.published from jsonb_populate_recordset(null::public.csca_settings, coalesce(p->'settings', '[]'::jsonb)) x
    on conflict (key) do update set value = excluded.value, published = excluded.published;
  get diagnostics d = row_count;
  perform setval(pg_get_serial_sequence('public.csca_exams', 'id'), greatest((select coalesce(max(id), 1) from public.csca_exams), 1));
  perform setval(pg_get_serial_sequence('public.csca_announcements', 'id'), greatest((select coalesce(max(id), 1) from public.csca_announcements), 1));
  return jsonb_build_object('questions', a, 'exams', b, 'announcements', c, 'settings', d);
end $$;

revoke all on function public.csca_me(), public.csca_team_list(), public.csca_team_set(text, text[], boolean), public.csca_founder_stats(), public.csca_backup(), public.csca_restore(jsonb) from public, anon, authenticated;
grant execute on function public.csca_me(), public.csca_team_list(), public.csca_team_set(text, text[], boolean), public.csca_founder_stats(), public.csca_backup(), public.csca_restore(jsonb) to authenticated;

-- =====================================================================
-- CSCA Academy — Founder Control Center (Supabase)
-- Needs: supabase_setup.sql (profiles, schema private) and supabase_csca_admin.sql.
-- What it adds:
--   csca_team       who may do what; the founder is a row here, not a name or an e-mail typed in the page
--   csca_settings   founder page, message, photo, signature, picks and question-studio options
--   csca_certs      certificate register: the server gives the number, anyone can verify it, nobody can list it
--   csca_audit      change log written by triggers; nobody can edit it
--   functions       csca_me, csca_team_list, csca_team_set, csca_cert_issue, csca_cert_verify,
--                   csca_founder_stats, csca_backup, csca_restore
-- The founder can be appointed only from the SQL Editor:  select private.csca_make_founder('account e-mail');
-- No API role can call that function, so knowing the founder's name or e-mail gives nothing.
-- Safe to run again.
-- =====================================================================
create schema if not exists private;
grant usage on schema private to authenticated;

-- ---------- team and permissions ----------
create table if not exists public.csca_team (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  founder boolean not null default false,
  perms text[] not null default '{}' check (perms <@ array['questions', 'exams', 'announcements', 'reports', 'picks', 'studio', 'certs']),
  added_at timestamptz not null default now()
);
create unique index if not exists csca_team_one_founder on public.csca_team (founder) where founder;
alter table public.csca_team enable row level security;
revoke all on public.csca_team from anon, authenticated;

create or replace function private.csca_founder() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.csca_team t join public.profiles p on p.id = t.user_id
                 where t.user_id = (select auth.uid()) and t.founder and p.role = 'admin')
$$;
-- an admin without a row keeps the content permissions admins already had; a row narrows them to its list
create or replace function private.csca_can(p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles a left join public.csca_team t on t.user_id = a.id
    where a.id = (select auth.uid()) and a.role = 'admin'
      and (t.founder or p = any (coalesce(t.perms, array['questions', 'exams', 'announcements', 'reports']))))
$$;
revoke all on function private.csca_founder(), private.csca_can(text) from public;
grant execute on function private.csca_founder(), private.csca_can(text) to authenticated;

create or replace function private.csca_make_founder(p_email text) returns text
language plpgsql set search_path = '' as $$
declare v uuid; n int;
begin
  select count(*), min(id::text)::uuid into n, v from public.profiles where lower(email) = lower(btrim(p_email));
  if n <> 1 then return '❌ لا يوجد حساب واحد بهذا البريد. سجّل الدخول به في المنصة أولًا'; end if;
  update public.csca_team set founder = false where founder and user_id <> v;
  update public.profiles set role = 'admin' where id = v and role <> 'admin';
  insert into public.csca_team as t (user_id, founder) values (v, true) on conflict (user_id) do update set founder = true;
  return '✅ هذا الحساب هو حساب المؤسس الآن';
end $$;
revoke all on function private.csca_make_founder(text) from public;

-- the permission lists decide who may write each kind of content
drop policy if exists p_cq_admin on public.csca_questions;
create policy p_cq_admin on public.csca_questions for all to authenticated using ((select private.csca_can('questions'))) with check ((select private.csca_can('questions')));
drop policy if exists p_ce_admin on public.csca_exams;
create policy p_ce_admin on public.csca_exams for all to authenticated using ((select private.csca_can('exams'))) with check ((select private.csca_can('exams')));
drop policy if exists p_ca_admin on public.csca_announcements;
create policy p_ca_admin on public.csca_announcements for all to authenticated using ((select private.csca_can('announcements'))) with check ((select private.csca_can('announcements')));
drop policy if exists p_cr_admin on public.csca_reports;
create policy p_cr_admin on public.csca_reports for all to authenticated using ((select private.csca_can('reports'))) with check ((select private.csca_can('reports')));

-- ---------- settings ----------
create table if not exists public.csca_settings (
  key text primary key check (key in ('founder_page', 'founder_message', 'founder_photo', 'founder_signature', 'picks', 'studio')),
  value jsonb not null check (jsonb_typeof(value) = 'object' and octet_length(value::text) <= 420000),
  published boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint csca_settings_img check (not (value ? 'img') or value->>'img' ~ '^data:image/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$')
);
alter table public.csca_settings enable row level security;
revoke all on public.csca_settings from anon, authenticated;
grant select on public.csca_settings to anon, authenticated;
grant insert, update, delete on public.csca_settings to authenticated;
drop policy if exists p_cs_read on public.csca_settings;
create policy p_cs_read on public.csca_settings for select to anon, authenticated using (published);
drop policy if exists p_cs_founder on public.csca_settings;
create policy p_cs_founder on public.csca_settings for all to authenticated using ((select private.csca_founder())) with check ((select private.csca_founder()));
drop policy if exists p_cs_picks on public.csca_settings;
create policy p_cs_picks on public.csca_settings for all to authenticated using (key = 'picks' and (select private.csca_can('picks'))) with check (key = 'picks' and (select private.csca_can('picks')));
drop policy if exists p_cs_studio on public.csca_settings;
create policy p_cs_studio on public.csca_settings for all to authenticated using (key = 'studio' and (select private.csca_can('studio'))) with check (key = 'studio' and (select private.csca_can('studio')));
drop trigger if exists meep_policy_guard on public.csca_settings;
create trigger meep_policy_guard before insert or update on public.csca_settings for each row execute function public.meep_policy_check();
drop trigger if exists csca_touch on public.csca_settings;
create trigger csca_touch before update on public.csca_settings for each row execute function public.csca_touch();

-- ---------- certificate register ----------
create table if not exists public.csca_certs (
  code text primary key check (code ~ '^MEP-[A-Z]{3,4}-[0-9A-F]{10}$'),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('math', 'physics', 'chemistry', 'chinese', 'all', 'award-math', 'award-physics', 'award-chemistry', 'award-chinese')),
  name_ar text not null check (char_length(name_ar) between 2 and 80),
  name_en text not null check (char_length(name_en) between 2 and 80),
  name_zh text not null default '' check (char_length(name_zh) <= 30),
  score smallint not null check (score >= 0),
  total smallint not null check (total between 1 and 200),
  edits smallint not null default 0,
  revoked boolean not null default false,
  issued_at timestamptz not null default now(),
  unique (user_id, kind),
  check (score <= total)
);
alter table public.csca_certs enable row level security;
revoke all on public.csca_certs from anon, authenticated;
grant select on public.csca_certs to authenticated;
grant update (revoked) on public.csca_certs to authenticated;
drop policy if exists p_cc_read on public.csca_certs;
create policy p_cc_read on public.csca_certs for select to authenticated using (user_id = (select auth.uid()) or (select private.csca_can('certs')));
drop policy if exists p_cc_revoke on public.csca_certs;
create policy p_cc_revoke on public.csca_certs for update to authenticated using ((select private.csca_can('certs'))) with check ((select private.csca_can('certs')));

-- A signed-in student records their own certificate. The number is made here and stays the same when the name or score is corrected.
create or replace function public.csca_cert_issue(p_kind text, p_ar text, p_en text, p_zh text, p_score int, p_total int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := (select auth.uid()); r public.csca_certs; c text;
begin
  if u is null then raise exception 'signin required' using errcode = '42501'; end if;
  c := case p_kind when 'math' then 'MAT' when 'physics' then 'PHY' when 'chemistry' then 'CHE' when 'chinese' then 'CHN' when 'all' then 'ALL'
    when 'award-math' then 'EXMA' when 'award-physics' then 'EXPH' when 'award-chemistry' then 'EXCH' when 'award-chinese' then 'EXCN' end;
  if c is null then raise exception 'invalid kind'; end if;
  if p_total is null or p_score is null or p_score > p_total or p_score * 100 < p_total * (case when p_kind like 'award-%' then 85 else 66 end) then raise exception 'invalid score'; end if;
  if p_kind = 'all' and (select count(*) from public.csca_certs where user_id = u and kind in ('math', 'physics', 'chemistry', 'chinese') and not revoked) < 4 then raise exception 'four subject certificates are needed first'; end if;
  if public.meep_policy_blocked(null, concat_ws(' ', p_ar, p_en, p_zh)) then raise exception 'content policy'; end if;
  insert into public.csca_certs as x (code, user_id, kind, name_ar, name_en, name_zh, score, total)
    values ('MEP-' || c || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)), u, p_kind, btrim(p_ar), btrim(p_en), btrim(coalesce(p_zh, '')), p_score, p_total)
  on conflict (user_id, kind) do update set name_ar = excluded.name_ar, name_en = excluded.name_en, name_zh = excluded.name_zh,
    score = case when excluded.score::numeric / excluded.total > x.score::numeric / x.total then excluded.score else x.score end,
    total = case when excluded.score::numeric / excluded.total > x.score::numeric / x.total then excluded.total else x.total end,
    edits = x.edits + 1
    where x.edits < 10 and not x.revoked and (x.name_ar, x.name_en, x.name_zh, x.score) is distinct from (excluded.name_ar, excluded.name_en, excluded.name_zh, excluded.score);
  select * into r from public.csca_certs where user_id = u and kind = p_kind;
  return jsonb_build_object('code', r.code, 'date', r.issued_at::date, 'revoked', r.revoked, 'name_ar', r.name_ar, 'name_en', r.name_en, 'name_zh', r.name_zh, 'score', r.score, 'total', r.total);
end $$;
-- anyone holding a number can check it; the answer has only what is printed on the certificate
create or replace function public.csca_cert_verify(p_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('code', code, 'kind', kind, 'name_ar', name_ar, 'name_en', name_en, 'name_zh', name_zh, 'score', score, 'total', total, 'date', issued_at::date, 'revoked', revoked)
  from public.csca_certs where code = upper(btrim(p_code))
$$;
revoke all on function public.csca_cert_issue(text, text, text, text, int, int), public.csca_cert_verify(text) from public, anon, authenticated;
grant execute on function public.csca_cert_issue(text, text, text, text, int, int) to authenticated;
grant execute on function public.csca_cert_verify(text) to anon, authenticated;

-- ---------- change log ----------
create table if not exists public.csca_audit (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid,
  tbl text not null,
  op text not null,
  row_key text,
  old jsonb,
  new jsonb
);
create index if not exists csca_audit_at on public.csca_audit (at desc);
alter table public.csca_audit enable row level security;
revoke all on public.csca_audit from anon, authenticated;
grant select on public.csca_audit to authenticated;
drop policy if exists p_cau_read on public.csca_audit;
create policy p_cau_read on public.csca_audit for select to authenticated using ((select private.csca_founder()));

-- pictures and long rows are left out of the log; it says who changed what and when
create or replace function private.csca_slim(j jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select case when j is null then null when octet_length(k::text) > 12000 then jsonb_build_object('size', octet_length(k::text)) else k end
  from (select case when jsonb_typeof(j->'value') = 'object' then jsonb_set(j - 'img', '{value}', (j->'value') - 'img') else j - 'img' end as k) x
$$;
create or replace function private.csca_audit_row() returns trigger
language plpgsql security definer set search_path = '' as $$
declare o jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end; n jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end; r jsonb := coalesce(n, o);
begin
  insert into public.csca_audit (actor, tbl, op, row_key, old, new)
  values ((select auth.uid()), tg_table_name, lower(tg_op), coalesce(r->>'id', r->>'key', r->>'code', r->>'user_id', r->>'qid'), private.csca_slim(o), private.csca_slim(n));
  delete from public.csca_audit where at < now() - interval '400 days';
  return null;
end $$;
revoke all on function private.csca_slim(jsonb), private.csca_audit_row() from public;
do $$ declare t text; begin
  foreach t in array array['csca_questions', 'csca_exams', 'csca_announcements', 'csca_settings', 'csca_team'] loop
    execute format('drop trigger if exists csca_audit on public.%I', t);
    execute format('create trigger csca_audit after insert or update or delete on public.%I for each row execute function private.csca_audit_row()', t);
  end loop;
  drop trigger if exists csca_audit on public.csca_certs;
  create trigger csca_audit after update of revoked on public.csca_certs for each row when (old.revoked is distinct from new.revoked) execute function private.csca_audit_row();
end $$;

-- ---------- functions of the control center ----------
create or replace function public.csca_me() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce((select jsonb_build_object('admin', a.role = 'admin', 'founder', a.role = 'admin' and coalesce(t.founder, false),
      'perms', case when a.role <> 'admin' then '[]'::jsonb else to_jsonb(coalesce(t.perms, array['questions', 'exams', 'announcements', 'reports'])) end)
    from public.profiles a left join public.csca_team t on t.user_id = a.id where a.id = (select auth.uid())), '{"admin": false, "founder": false, "perms": []}'::jsonb)
$$;

create or replace function public.csca_team_list() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.csca_founder() then raise exception 'forbidden' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'email', a.email, 'name', a.full_name, 'founder', coalesce(t.founder, false),
    'perms', coalesce(t.perms, array['questions', 'exams', 'announcements', 'reports'])) order by coalesce(t.founder, false) desc, a.email), '[]'::jsonb)
    from public.profiles a left join public.csca_team t on t.user_id = a.id where a.role = 'admin');
end $$;

-- the founder adds or removes admins and chooses their permissions; the founder's own row cannot be changed from the page
create or replace function public.csca_team_set(p_email text, p_perms text[], p_on boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid; n int;
begin
  if not private.csca_founder() then raise exception 'forbidden' using errcode = '42501'; end if;
  select count(*), min(id::text)::uuid into n, v from public.profiles where lower(email) = lower(btrim(p_email));
  if n <> 1 then raise exception 'no such account'; end if;
  if exists (select 1 from public.csca_team where user_id = v and founder) then raise exception 'founder row is protected'; end if;
  if p_on then
    insert into public.csca_team as t (user_id, perms) values (v, coalesce(p_perms, '{}')) on conflict (user_id) do update set perms = excluded.perms;
    update public.profiles set role = 'admin' where id = v and role <> 'admin';
  else
    delete from public.csca_team where user_id = v;
    update public.profiles set role = 'student' where id = v;
  end if;
end $$;

create or replace function public.csca_founder_stats() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.csca_founder() then raise exception 'forbidden' using errcode = '42501'; end if;
  return jsonb_build_object('accounts', (select count(*) from public.profiles), 'new7', (select count(*) from public.profiles where created_at > now() - interval '7 days'),
    'new30', (select count(*) from public.profiles where created_at > now() - interval '30 days'), 'admins', (select count(*) from public.profiles where role = 'admin'),
    'certs', (select coalesce(jsonb_object_agg(kind, n), '{}'::jsonb) from (select kind, count(*) n from public.csca_certs where not revoked group by kind) x));
end $$;

create or replace function public.csca_backup() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.csca_founder() then raise exception 'forbidden' using errcode = '42501'; end if;
  return jsonb_build_object('format', 'csca-backup-1', 'at', now(),
    'questions', (select coalesce(jsonb_agg(to_jsonb(row_q) - 'has_img'), '[]'::jsonb) from public.csca_questions row_q),
    'exams', (select coalesce(jsonb_agg(to_jsonb(e)), '[]'::jsonb) from public.csca_exams e),
    'announcements', (select coalesce(jsonb_agg(to_jsonb(a)), '[]'::jsonb) from public.csca_announcements a),
    'settings', (select coalesce(jsonb_agg(to_jsonb(s)), '[]'::jsonb) from public.csca_settings s));
end $$;

-- puts back what a backup file holds; rows added since then stay, nothing is deleted
create or replace function public.csca_restore(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a int; b int; c int; d int;
begin
  if not private.csca_founder() then raise exception 'forbidden' using errcode = '42501'; end if;
  if p->>'format' is distinct from 'csca-backup-1' then raise exception 'not a backup file'; end if;
  insert into public.csca_questions (id, s, l, d, q, o, a, e, source, past_paper, year, status, img, rights, created_by, created_at)
    select x.id, x.s, x.l, x.d, x.q, x.o, x.a, x.e, x.source, x.past_paper, x.year, x.status, x.img, coalesce(x.rights, 'own'), x.created_by, coalesce(x.created_at, now())
    from jsonb_populate_recordset(null::public.csca_questions, coalesce(p->'questions', '[]'::jsonb)) x
    on conflict (id) do update set s = excluded.s, l = excluded.l, d = excluded.d, q = excluded.q, o = excluded.o, a = excluded.a, e = excluded.e, source = excluded.source,
      past_paper = excluded.past_paper, year = excluded.year, status = excluded.status, img = excluded.img, rights = excluded.rights;
  get diagnostics a = row_count;
  insert into public.csca_exams (id, s, title, note, minutes, qids, published, created_by, created_at)
    select x.id, x.s, x.title, x.note, x.minutes, x.qids, x.published, x.created_by, coalesce(x.created_at, now()) from jsonb_populate_recordset(null::public.csca_exams, coalesce(p->'exams', '[]'::jsonb)) x
    on conflict (id) do update set s = excluded.s, title = excluded.title, note = excluded.note, minutes = excluded.minutes, qids = excluded.qids, published = excluded.published;
  get diagnostics b = row_count;
  insert into public.csca_announcements (id, title, body, url, level, starts_at, ends_at, published, created_by, created_at)
    select x.id, x.title, x.body, x.url, x.level, x.starts_at, x.ends_at, x.published, x.created_by, coalesce(x.created_at, now()) from jsonb_populate_recordset(null::public.csca_announcements, coalesce(p->'announcements', '[]'::jsonb)) x
    on conflict (id) do update set title = excluded.title, body = excluded.body, url = excluded.url, level = excluded.level, starts_at = excluded.starts_at, ends_at = excluded.ends_at, published = excluded.published;
  get diagnostics c = row_count;
  insert into public.csca_settings (key, value, published)
    select x.key, x.value, x.published from jsonb_populate_recordset(null::public.csca_settings, coalesce(p->'settings', '[]'::jsonb)) x
    on conflict (key) do update set value = excluded.value, published = excluded.published;
  get diagnostics d = row_count;
  perform setval(pg_get_serial_sequence('public.csca_exams', 'id'), greatest((select coalesce(max(id), 1) from public.csca_exams), 1));
  perform setval(pg_get_serial_sequence('public.csca_announcements', 'id'), greatest((select coalesce(max(id), 1) from public.csca_announcements), 1));
  return jsonb_build_object('questions', a, 'exams', b, 'announcements', c, 'settings', d);
end $$;

revoke all on function public.csca_me(), public.csca_team_list(), public.csca_team_set(text, text[], boolean), public.csca_founder_stats(), public.csca_backup(), public.csca_restore(jsonb) from public, anon, authenticated;
grant execute on function public.csca_me(), public.csca_team_list(), public.csca_team_set(text, text[], boolean), public.csca_founder_stats(), public.csca_backup(), public.csca_restore(jsonb) to authenticated;

-- الفحص: يجب أن تكون كل الأسطر ✅
notify pgrst, 'reload schema';
select 'جداول لوحة الإدارة (10)' as "الفحص",
  case when (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relrowsecurity
    and c.relname in ('csca_questions','csca_exams','csca_announcements','csca_reports','csca_tally','csca_tally_lessons','csca_team','csca_settings','csca_certs','csca_audit')) = 10 then '✅' else '❌' end as "النتيجة"
union all select 'سياسة المحتوى مفعّلة',
  case when exists (select 1 from pg_trigger where tgname = 'meep_policy_guard' and tgrelid = 'public.csca_questions'::regclass) then '✅' else '❌' end
union all select 'يوجد حساب مشرف',
  case when exists (select 1 from public.profiles where role = 'admin') then '✅' else '❌' end
union all select 'حساب المؤسس محدّد',
  case when exists (select 1 from public.csca_team where founder) then '✅' else '⏳ الخطوة الأخيرة: select private.csca_make_founder(''بريد حسابك'');' end;
