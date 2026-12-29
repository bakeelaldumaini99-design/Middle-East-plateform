-- =====================================================================
-- إشعارات أجهزة الطلاب (Web Push) — منصة الشرق الأوسط التعليمية
-- الصق الملف كاملًا في Supabase ← SQL Editor ← Run. إعادة تشغيله آمنة.
-- المطلوب قبله: supabase_student_portal.sql (جدول student_notifications).
-- بعده: انشر دالة الخادم push من الملف tools/push/index.ts
--
-- push_keys   مفتاحا الإرسال. تنشئهما دالة الخادم أول مرة، ولا يقرأ المفتاح الخاص أحد غيرها.
-- push_subs   عنوان الإشعارات لكل جهاز وافق صاحبه. لا اسم ولا بريد ولا حساب ولا عنوان IP.
-- push_log    كم جهازًا وصله كل إشعار، ومن أين يُستأنف الإرسال إن توقف.
-- =====================================================================
create table if not exists public.push_keys (
  id boolean primary key default true check (id),
  public_key text not null,
  private_jwk jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists public.push_subs (
  id bigint generated always as identity primary key,
  endpoint text not null unique check (length(endpoint) between 30 and 1000),
  p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{87}$'),
  auth text not null check (auth ~ '^[A-Za-z0-9_-]{22}$'),
  lang text not null default 'ar' check (lang in ('ar','en','zh')),
  platform text not null default 'other' check (platform in ('android','ios','desktop','other')),
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now()
);
create index if not exists push_subs_created_idx on public.push_subs(created_at);
create table if not exists public.push_log (
  ntf_id bigint primary key references public.student_notifications(id) on delete cascade,
  cursor_id bigint not null default 0,
  max_id bigint not null,
  sent int not null default 0,
  failed int not null default 0,
  started_at timestamptz not null default now(),
  done_at timestamptz
);
alter table public.push_keys enable row level security;
alter table public.push_subs enable row level security;
alter table public.push_log enable row level security;
revoke all on public.push_keys, public.push_subs, public.push_log from public, anon, authenticated;
grant select, insert on public.push_keys to service_role;
grant select, delete on public.push_subs to service_role;
grant select, insert, update on public.push_log to service_role;

-- المفتاح العام وحده (فارغ حتى تُنشر دالة الخادم، فلا يظهر للطالب طلب إذن بلا فائدة)
create or replace function public.push_key() returns text
language sql stable security definer set search_path = '' as $$ select public_key from public.push_keys $$;

-- تسجيل جهاز: خوادم الإشعارات المعروفة فقط (Google وMozilla وApple وMicrosoft)
create or replace function public.push_subscribe(p_endpoint text, p_p256dh text, p_auth text, p_lang text default 'ar', p_platform text default 'other')
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if p_endpoint is null or p_endpoint !~ '^https://(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)/[^\s]+$' then
    raise exception 'unknown push service' using errcode = 'check_violation';
  end if;
  if not exists (select 1 from public.push_subs where endpoint = p_endpoint)
     and (select count(*) from public.push_subs where created_at > now() - interval '1 hour') >= 3000 then
    raise exception 'too many new devices, try later' using errcode = 'check_violation';
  end if;
  insert into public.push_subs as s (endpoint, p256dh, auth, lang, platform)
  values (p_endpoint, p_p256dh, p_auth, case when p_lang in ('ar','en','zh') then p_lang else 'ar' end, case when p_platform in ('android','ios','desktop') then p_platform else 'other' end)
  on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, lang = excluded.lang, platform = excluded.platform, seen_at = now();
  return true;
end $$;

create or replace function public.push_unsubscribe(p_endpoint text) returns void
language sql security definer set search_path = '' as $$ delete from public.push_subs where endpoint = p_endpoint $$;

-- أعداد حقيقية للوحة الإدارة
create or replace function public.push_stats() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return jsonb_build_object(
    'ready', exists (select 1 from public.push_keys),
    'total', (select count(*) from public.push_subs),
    'platforms', (select coalesce(jsonb_object_agg(platform, n), '{}'::jsonb) from (select platform, count(*) n from public.push_subs group by platform) x),
    'log', (select coalesce(jsonb_agg(to_jsonb(y) order by y.id desc), '[]'::jsonb) from (
       select n.id, n.title, l.sent, l.failed, l.started_at, l.done_at from public.push_log l join public.student_notifications n on n.id = l.ntf_id order by n.id desc limit 10) y));
end $$;

-- الدفعة التالية من الأجهزة (لدالة الخادم فقط). تُحجز قبل الإرسال كي لا يصل الإشعار مرتين
create or replace function public.push_claim(p_ntf bigint, p_n int default 200) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare l public.push_log; r jsonb; last_id bigint;
begin
  if not exists (select 1 from public.student_notifications where id = p_ntf and user_id is null) then
    raise exception 'no such broadcast' using errcode = 'check_violation';
  end if;
  insert into public.push_log (ntf_id, max_id) values (p_ntf, coalesce((select max(id) from public.push_subs), 0)) on conflict do nothing;
  select * into l from public.push_log where ntf_id = p_ntf for update;
  select jsonb_agg(jsonb_build_object('id', b.id, 'e', b.endpoint, 'p', b.p256dh, 'a', b.auth, 'l', b.lang) order by b.id), max(b.id) into r, last_id
    from (select * from public.push_subs s where s.id > l.cursor_id and s.id <= l.max_id order by s.id limit least(greatest(p_n, 1), 500)) b;
  update public.push_log set cursor_id = coalesce(last_id, max_id), done_at = case when last_id is null or last_id >= max_id then coalesce(done_at, now()) end where ntf_id = p_ntf;
  return jsonb_build_object('subs', coalesce(r, '[]'::jsonb), 'more', last_id is not null and last_id < l.max_id);
end $$;
create or replace function public.push_count(p_ntf bigint, p_sent int, p_failed int, p_gone bigint[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare l public.push_log;
begin
  delete from public.push_subs where id = any(p_gone);
  update public.push_log set sent = sent + p_sent, failed = failed + p_failed where ntf_id = p_ntf returning * into l;
  return jsonb_build_object('sent', l.sent, 'failed', l.failed);
end $$;

revoke all on function public.push_key(), public.push_subscribe(text, text, text, text, text), public.push_unsubscribe(text), public.push_stats(), public.push_claim(bigint, int), public.push_count(bigint, int, int, bigint[]) from public, anon, authenticated;
grant execute on function public.push_key(), public.push_subscribe(text, text, text, text, text), public.push_unsubscribe(text) to anon, authenticated;
grant execute on function public.push_stats() to authenticated;
grant execute on function public.push_claim(bigint, int), public.push_count(bigint, int, int, bigint[]) to service_role;

select '✅ جداول إشعارات الأجهزة جاهزة. الخطوة التالية: دالة push' as "النتيجة";
