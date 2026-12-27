-- منصة الشرق الأوسط: الصق هذا الملف كاملًا في Supabase ← SQL Editor ← Run. مرة واحدة تكفي، وإعادة تشغيله آمنة.
-- = supabase_content_policy.sql + supabase_csca_admin.sql + فحص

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

-- الفحص: يجب أن تكون كل الأسطر ✅
notify pgrst, 'reload schema';
select 'جداول لوحة الإدارة (6)' as "الفحص",
  case when (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relrowsecurity
    and c.relname in ('csca_questions','csca_exams','csca_announcements','csca_reports','csca_tally','csca_tally_lessons')) = 6 then '✅' else '❌' end as "النتيجة"
union all select 'سياسة المحتوى مفعّلة',
  case when exists (select 1 from pg_trigger where tgname = 'meep_policy_guard' and tgrelid = 'public.csca_questions'::regclass) then '✅' else '❌' end
union all select 'يوجد حساب مشرف',
  case when exists (select 1 from public.profiles where role = 'admin') then '✅' else '❌' end;
