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

-- difficulty levels corrected from real answers: {"question id": 1…4}
alter table public.csca_settings drop constraint if exists csca_settings_key_check;
alter table public.csca_settings add constraint csca_settings_key_check check (key in ('founder_page', 'founder_message', 'founder_photo', 'founder_signature', 'picks', 'studio', 'levels'));
drop policy if exists p_cs_levels on public.csca_settings;
create policy p_cs_levels on public.csca_settings for all to authenticated using (key = 'levels' and (select private.csca_can('questions'))) with check (key = 'levels' and (select private.csca_can('questions')));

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
  insert into public.csca_questions (id, s, l, d, q, o, a, e, source, past_paper, year, status, img, rights, c, chk, created_by, created_at)
    select x.id, x.s, x.l, x.d, x.q, x.o, x.a, x.e, x.source, x.past_paper, x.year, x.status, x.img, coalesce(x.rights, 'own'), x.c, x.chk, x.created_by, coalesce(x.created_at, now())
    from jsonb_populate_recordset(null::public.csca_questions, coalesce(p->'questions', '[]'::jsonb)) x
    on conflict (id) do update set s = excluded.s, l = excluded.l, d = excluded.d, q = excluded.q, o = excluded.o, a = excluded.a, e = excluded.e, source = excluded.source,
      past_paper = excluded.past_paper, year = excluded.year, status = excluded.status, img = excluded.img, rights = excluded.rights, c = excluded.c, chk = excluded.chk;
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

-- earlier versions of one question, for the people who may edit questions (the whole log stays with the founder)
create or replace function public.csca_versions(p_id text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.csca_can('questions') then raise exception 'forbidden' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'at', x.at, 'op', x.op, 'who', x.who, 'row', x.old) order by x.at desc, x.id desc), '[]'::jsonb) from (
    select a.id, a.at, a.op, a.old, coalesce(p.full_name, p.email) as who from public.csca_audit a left join public.profiles p on p.id = a.actor
    where a.tbl = 'csca_questions' and a.row_key = p_id and a.op in ('update', 'delete') order by a.at desc, a.id desc limit 50) x);
end $$;
-- how often each question was answered and missed, once enough students answered it
create or replace function public.csca_levels(p_min int default 30) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.csca_can('questions') then raise exception 'forbidden' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_array(x.qid, x.n, x.w)), '[]'::jsonb) from (
    select t.qid, sum(t.n) n, sum(t.wrong) w from public.csca_tally t group by t.qid having sum(t.n) >= greatest(coalesce(p_min, 30), 20) order by sum(t.n) desc limit 2000) x);
end $$;
revoke all on function public.csca_versions(text), public.csca_levels(int) from public, anon, authenticated;
grant execute on function public.csca_versions(text), public.csca_levels(int) to authenticated;

revoke all on function public.csca_me(), public.csca_team_list(), public.csca_team_set(text, text[], boolean), public.csca_founder_stats(), public.csca_backup(), public.csca_restore(jsonb) from public, anon, authenticated;
grant execute on function public.csca_me(), public.csca_team_list(), public.csca_team_set(text, text[], boolean), public.csca_founder_stats(), public.csca_backup(), public.csca_restore(jsonb) to authenticated;
