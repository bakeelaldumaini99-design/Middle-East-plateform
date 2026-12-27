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
