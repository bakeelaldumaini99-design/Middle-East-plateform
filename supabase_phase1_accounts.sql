-- ============================================================================
-- المرحلة الأولى: الحسابات الشخصية، الأدوار والصلاحيات، الأجهزة والجلسات،
-- سجل الإدارة (Audit Log)، ومفاتيح الميزات (Feature Flags).
-- شغّله في Supabase -> SQL Editor بعد: supabase_setup.sql ثم csca/supabase/schema.sql
-- ثم supabase_student_portal.sql ثم supabase_academy.sql.
-- ترحيل آمن: لا يحذف أي بيانات، ويمكن إعادة تشغيله أكثر من مرة.
-- ============================================================================

-- ---------- 1) حقول الملف الشخصي ----------
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists country text;            -- رمز ISO من حرفين (بلد الطالب)
alter table public.profiles add column if not exists target_countries text[] not null default '{}';
alter table public.profiles add column if not exists university text;
alter table public.profiles add column if not exists major text;
alter table public.profiles add column if not exists study_stage text;        -- المرحلة الحالية
alter table public.profiles add column if not exists target_degree text;      -- المرحلة التي يبحث عن منحة لها
alter table public.profiles add column if not exists interests text[] not null default '{}';
alter table public.profiles add column if not exists goals text;
alter table public.profiles add column if not exists bio text;
alter table public.profiles add column if not exists privacy jsonb not null default '{"public_profile":false,"show_in_leaderboard":true,"allow_messages":"none"}'::jsonb;
alter table public.profiles add column if not exists notify jsonb not null default '{"email":true,"push":false}'::jsonb;
alter table public.profiles add column if not exists onboarded_at timestamptz;
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

-- القيم المسموح بها (تُفحص هنا وفي الدالة update_my_profile)
alter table public.profiles drop constraint if exists profiles_stage_check;
alter table public.profiles add constraint profiles_stage_check check (study_stage is null or study_stage in ('secondary','language','bachelor','master','phd','graduate'));
alter table public.profiles drop constraint if exists profiles_target_check;
alter table public.profiles add constraint profiles_target_check check (target_degree is null or target_degree in ('language','bachelor','master','phd','training'));
alter table public.profiles drop constraint if exists profiles_country_check;
alter table public.profiles add constraint profiles_country_check check (country is null or country ~ '^[A-Z]{2}$');

-- ---------- 2) الأدوار: طالب، مدرس، مشرف محتوى، سفير، مدير المنصة ----------
update public.profiles set role = 'student' where role is null or role not in ('student','teacher','moderator','ambassador','admin');
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('student','teacher','moderator','ambassador','admin'));

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select role from public.profiles where id = auth.uid()), 'anon')
$$;
create or replace function public.has_role(p_roles text[]) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = any(p_roles))
$$;
grant execute on function public.my_role() to authenticated;
grant execute on function public.has_role(text[]) to authenticated;

-- ملف الطالب يُنشأ من Google أيضًا: الاسم والصورة من بيانات المزوّد
create or replace function public.create_meef_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, role, avatar_url)
  values (new.id, coalesce(new.email, ''),
          left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''), 120),
          'student',
          nullif(left(coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture', ''), 500), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

-- ---------- 3) تعديل الطالب لملفه (لا يستطيع تغيير الدور أو البريد) ----------
create or replace function public.update_my_profile(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  arr text[];
  pv jsonb;
  r public.profiles;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if jsonb_typeof(p) <> 'object' then raise exception 'invalid payload'; end if;

  if p ? 'full_name' then
    if length(trim(coalesce(p->>'full_name',''))) not between 2 and 120 then raise exception 'full_name length'; end if;
    update public.profiles set full_name = trim(p->>'full_name') where id = uid;
  end if;
  if p ? 'avatar_url' then
    if p->>'avatar_url' is not null and (length(p->>'avatar_url') > 500 or p->>'avatar_url' !~ '^https://') then raise exception 'avatar_url'; end if;
    update public.profiles set avatar_url = p->>'avatar_url' where id = uid;
  end if;
  if p ? 'country' then
    update public.profiles set country = nullif(upper(trim(coalesce(p->>'country',''))), '') where id = uid;
  end if;
  if p ? 'university' then
    if length(coalesce(p->>'university','')) > 160 then raise exception 'university length'; end if;
    update public.profiles set university = nullif(trim(coalesce(p->>'university','')), '') where id = uid;
  end if;
  if p ? 'major' then
    if length(coalesce(p->>'major','')) > 120 then raise exception 'major length'; end if;
    update public.profiles set major = nullif(trim(coalesce(p->>'major','')), '') where id = uid;
  end if;
  if p ? 'study_stage' then update public.profiles set study_stage = nullif(p->>'study_stage','') where id = uid; end if;
  if p ? 'target_degree' then update public.profiles set target_degree = nullif(p->>'target_degree','') where id = uid; end if;
  if p ? 'goals' then
    if length(coalesce(p->>'goals','')) > 600 then raise exception 'goals length'; end if;
    update public.profiles set goals = nullif(trim(coalesce(p->>'goals','')), '') where id = uid;
  end if;
  if p ? 'bio' then
    if length(coalesce(p->>'bio','')) > 300 then raise exception 'bio length'; end if;
    update public.profiles set bio = nullif(trim(coalesce(p->>'bio','')), '') where id = uid;
  end if;
  if p ? 'interests' then
    if jsonb_typeof(p->'interests') <> 'array' or jsonb_array_length(p->'interests') > 12 then raise exception 'interests'; end if;
    select coalesce(array_agg(distinct left(trim(x), 40)), '{}') into arr from jsonb_array_elements_text(p->'interests') x where trim(x) <> '';
    update public.profiles set interests = arr where id = uid;
  end if;
  if p ? 'target_countries' then
    if jsonb_typeof(p->'target_countries') <> 'array' or jsonb_array_length(p->'target_countries') > 8 then raise exception 'target_countries'; end if;
    select coalesce(array_agg(distinct upper(x)), '{}') into arr from jsonb_array_elements_text(p->'target_countries') x;
    if exists (select 1 from unnest(arr) c where c !~ '^[A-Z]{2}$') then raise exception 'target_countries code'; end if;
    update public.profiles set target_countries = arr where id = uid;
  end if;
  if p ? 'privacy' then
    pv := p->'privacy';
    if jsonb_typeof(pv) <> 'object' then raise exception 'privacy'; end if;
    update public.profiles set privacy = jsonb_build_object(
      'public_profile', coalesce((pv->>'public_profile')::boolean, (privacy->>'public_profile')::boolean, false),
      'show_in_leaderboard', coalesce((pv->>'show_in_leaderboard')::boolean, (privacy->>'show_in_leaderboard')::boolean, true),
      'allow_messages', case when pv->>'allow_messages' in ('none','followers','everyone') then pv->>'allow_messages' else coalesce(privacy->>'allow_messages','none') end)
    where id = uid;
  end if;
  if p ? 'notify' then
    pv := p->'notify';
    if jsonb_typeof(pv) <> 'object' then raise exception 'notify'; end if;
    update public.profiles set notify = jsonb_build_object(
      'email', coalesce((pv->>'email')::boolean, (notify->>'email')::boolean, true),
      'push', coalesce((pv->>'push')::boolean, (notify->>'push')::boolean, false))
    where id = uid;
  end if;
  if coalesce((p->>'onboarded')::boolean, false) then
    update public.profiles set onboarded_at = coalesce(onboarded_at, now()) where id = uid;
  end if;
  update public.profiles set updated_at = now() where id = uid returning * into r;
  if r.id is null then raise exception 'profile missing'; end if;
  return to_jsonb(r) - 'role';
end;
$$;
revoke all on function public.update_my_profile(jsonb) from public, anon;
grant execute on function public.update_my_profile(jsonb) to authenticated;

-- ---------- 4) صورة الملف الشخصي (Storage) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 524288, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 524288, allowed_mime_types = array['image/jpeg','image/png','image/webp'];
drop policy if exists s_avatars_read on storage.objects;
create policy s_avatars_read on storage.objects for select using (bucket_id = 'avatars');
drop policy if exists s_avatars_insert on storage.objects;
create policy s_avatars_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists s_avatars_update on storage.objects;
create policy s_avatars_update on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists s_avatars_delete on storage.objects;
create policy s_avatars_delete on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------- 5) الأجهزة والجلسات ----------
create table if not exists public.user_devices (
  user_id uuid not null references auth.users(id) on delete cascade,
  device_id text not null check (device_id ~ '^[a-zA-Z0-9-]{8,64}$'),
  label text not null default '' check (char_length(label) <= 120),
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  revoked_at timestamptz,
  primary key (user_id, device_id)
);
create index if not exists user_devices_seen_idx on public.user_devices(user_id, last_seen desc);
alter table public.user_devices enable row level security;
revoke all on public.user_devices from anon, authenticated;
grant select on public.user_devices to authenticated;
drop policy if exists p_dev_read on public.user_devices;
create policy p_dev_read on public.user_devices for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- يسجّل الجهاز الحالي ويعيد revoked=true إن ألغى الطالب هذا الجهاز من جهاز آخر
create or replace function public.touch_device(p_device text, p_label text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); rv timestamptz; n int;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if p_device !~ '^[a-zA-Z0-9-]{8,64}$' then raise exception 'device id'; end if;
  select revoked_at into rv from public.user_devices where user_id = uid and device_id = p_device;
  if rv is not null then
    delete from public.user_devices where user_id = uid and device_id = p_device;  -- الدخول التالي يبدأ صفحة جديدة
    return jsonb_build_object('revoked', true);
  end if;
  select count(*) into n from public.user_devices where user_id = uid;
  if n >= 30 then  -- حد أقصى لمنع الإغراق: نحذف الأقدم
    delete from public.user_devices where user_id = uid and device_id = (select device_id from public.user_devices where user_id = uid order by last_seen limit 1);
  end if;
  insert into public.user_devices (user_id, device_id, label) values (uid, p_device, left(coalesce(p_label, ''), 120))
  on conflict (user_id, device_id) do update set last_seen = now(), label = excluded.label;
  return jsonb_build_object('revoked', false);
end;
$$;
create or replace function public.revoke_device(p_device text) returns void
language sql security definer set search_path = public as $$
  update public.user_devices set revoked_at = now() where user_id = auth.uid() and device_id = p_device and revoked_at is null;
$$;
create or replace function public.revoke_other_devices(p_keep text) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update public.user_devices set revoked_at = now() where user_id = auth.uid() and device_id <> p_keep and revoked_at is null;
  get diagnostics n = row_count; return n;
end;
$$;
revoke all on function public.touch_device(text, text) from public, anon;
revoke all on function public.revoke_device(text) from public, anon;
revoke all on function public.revoke_other_devices(text) from public, anon;
grant execute on function public.touch_device(text, text) to authenticated;
grant execute on function public.revoke_device(text) to authenticated;
grant execute on function public.revoke_other_devices(text) to authenticated;

-- ---------- 6) سجل العمليات الإدارية الحساسة ----------
create table if not exists public.admin_audit_log (
  id bigint generated by default as identity primary key,
  actor uuid references auth.users(id) on delete set null,
  action text not null check (char_length(action) <= 60),
  target text check (char_length(target) <= 200),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists admin_audit_date_idx on public.admin_audit_log(created_at desc);
alter table public.admin_audit_log enable row level security;
revoke all on public.admin_audit_log from anon, authenticated;
grant select on public.admin_audit_log to authenticated;
drop policy if exists p_audit_read on public.admin_audit_log;
create policy p_audit_read on public.admin_audit_log for select to authenticated using (public.is_admin());

create or replace function public.audit(p_action text, p_target text, p_details jsonb default '{}'::jsonb) returns void
language sql security definer set search_path = public as $$
  insert into public.admin_audit_log (actor, action, target, details) values (auth.uid(), p_action, p_target, coalesce(p_details, '{}'::jsonb));
$$;
revoke all on function public.audit(text, text, jsonb) from public, anon, authenticated;

-- تغيير دور مستخدم: لمدير المنصة فقط، ولا يستطيع إزالة صلاحيته بنفسه
create or replace function public.admin_set_role(p_user uuid, p_role text) returns void
language plpgsql security definer set search_path = public as $$
declare old text;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if p_role not in ('student','teacher','moderator','ambassador','admin') then raise exception 'invalid role'; end if;
  if p_user = auth.uid() and p_role <> 'admin' then raise exception 'cannot demote yourself'; end if;
  select role into old from public.profiles where id = p_user for update;
  if old is null then raise exception 'user not found'; end if;
  if old = p_role then return; end if;
  update public.profiles set role = p_role, updated_at = now() where id = p_user;
  perform public.audit('set_role', p_user::text, jsonb_build_object('from', old, 'to', p_role));
end;
$$;
revoke all on function public.admin_set_role(uuid, text) from public, anon;
grant execute on function public.admin_set_role(uuid, text) to authenticated;

-- ---------- 7) مفاتيح الميزات: إخفاء الميزات غير المكتملة عن الطلاب ----------
create table if not exists public.feature_flags (
  key text primary key check (key ~ '^[a-z0-9_]{2,40}$'),
  enabled boolean not null default false,          -- مفعّلة للجميع
  roles text[] not null default '{admin}',          -- أدوار تراها قبل الإطلاق (تجريبي)
  description text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.feature_flags enable row level security;
revoke all on public.feature_flags from anon, authenticated;
grant select on public.feature_flags to anon, authenticated;
drop policy if exists p_flags_read on public.feature_flags;
create policy p_flags_read on public.feature_flags for select using (true);

create or replace function public.admin_set_flag(p_key text, p_enabled boolean, p_roles text[] default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  update public.feature_flags set enabled = p_enabled, roles = coalesce(p_roles, roles), updated_at = now() where key = p_key;
  if not found then raise exception 'unknown flag'; end if;
  perform public.audit('set_flag', p_key, jsonb_build_object('enabled', p_enabled, 'roles', p_roles));
end;
$$;
revoke all on function public.admin_set_flag(text, boolean, text[]) from public, anon;
grant execute on function public.admin_set_flag(text, boolean, text[]) to authenticated;

insert into public.feature_flags (key, description) values
  ('gamification', 'Phase 2: XP, levels, badges, streaks, leaderboards'),
  ('scholarship_match', 'Phase 4: full scholarship matching engine'),
  ('ai_assistant', 'Phase 5: Middle East AI'),
  ('community', 'Phase 6: student community and chat'),
  ('arena', 'Phase 7: Middle East Arena competitions')
on conflict (key) do nothing;

-- ---------- 8) فهارس للأداء ----------
create index if not exists profiles_role_idx on public.profiles(role);
create index if not exists profiles_created_idx on public.profiles(created_at desc);

-- قائمة المستخدمين للإدارة مع ترقيم الصفحات والبحث (لا تُرجع أكثر من 100 صف)
create or replace function public.admin_list_users(p_q text default '', p_role text default null, p_offset int default 0) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return (select jsonb_build_object(
    'total', (select count(*) from public.profiles p where (coalesce(p_q,'') = '' or p.email ilike '%' || p_q || '%' or p.full_name ilike '%' || p_q || '%') and (p_role is null or p.role = p_role)),
    'rows', coalesce(jsonb_agg(x order by x->>'created_at' desc), '[]'::jsonb))
  from (select jsonb_build_object('id', p.id, 'email', p.email, 'full_name', p.full_name, 'role', p.role, 'country', p.country, 'created_at', p.created_at) x
        from public.profiles p
        where (coalesce(p_q,'') = '' or p.email ilike '%' || p_q || '%' or p.full_name ilike '%' || p_q || '%') and (p_role is null or p.role = p_role)
        order by p.created_at desc offset greatest(p_offset, 0) limit 50) s);
end;
$$;
revoke all on function public.admin_list_users(text, text, int) from public, anon;
grant execute on function public.admin_list_users(text, text, int) to authenticated;
