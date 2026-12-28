"""Joins the academy's SQL files into supabase_run_once.sql (the one file pasted in the Supabase SQL Editor).
Usage: python3 tools/csca/sql.py"""
import os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
rd = lambda f: open(os.path.join(R, f), encoding='utf8').read().rstrip() + '\n'
CHECK = """
-- الفحص: يجب أن تكون كل الأسطر ✅
notify pgrst, 'reload schema';
select 'جداول لوحة الإدارة (10)' as "الفحص",
  case when (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relrowsecurity
    and c.relname in ('csca_questions','csca_exams','csca_announcements','csca_reports','csca_tally','csca_tally_lessons','csca_team','csca_settings','csca_certs','csca_audit')) = 10 then '✅' else '❌' end as "النتيجة"
union all select 'سياسة المحتوى مفعّلة',
  case when exists (select 1 from pg_trigger where tgname = 'meep_policy_guard' and tgrelid = 'public.csca_questions'::regclass) then '✅' else '❌' end
union all select 'مراحل المراجعة والنسخ السابقة',
  case when to_regprocedure('public.csca_versions(text)') is not null and to_regprocedure('public.csca_levels(integer)') is not null then '✅' else '❌' end
union all select 'أسئلة الطلاب وتحليل الإجابات',
  case when to_regprocedure('public.csca_upload_add(jsonb)') is not null and to_regprocedure('public.csca_insights()') is not null then '✅' else '❌' end
union all select 'حفظ تقدم الطلاب في حساباتهم',
  case when exists (select 1 from pg_class where oid = to_regclass('public.csca_progress') and relrowsecurity) then '✅' else '❌' end
union all select 'يوجد حساب مشرف',
  case when exists (select 1 from public.profiles where role = 'admin') then '✅' else '❌' end
union all select 'حساب المؤسس محدّد',
  case when exists (select 1 from public.csca_team where founder) then '✅' else '⏳ الخطوة الأخيرة: select private.csca_make_founder(''بريد حسابك'');' end;
"""
HEAD = "-- منصة الشرق الأوسط: الصق هذا الملف كاملًا في Supabase ← SQL Editor ← Run. مرة واحدة تكفي، وإعادة تشغيله آمنة.\n-- = supabase_content_policy.sql + supabase_csca_admin.sql + supabase_csca_founder.sql + supabase_csca_uploads.sql + supabase_csca_progress.sql + فحص\n\n"
open(os.path.join(R, 'supabase_run_once.sql'), 'w', encoding='utf8').write(HEAD + '\n'.join(rd(f) for f in ('supabase_content_policy.sql', 'supabase_csca_admin.sql', 'supabase_csca_founder.sql', 'supabase_csca_uploads.sql', 'supabase_csca_progress.sql')) + CHECK)
