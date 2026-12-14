# PROJECT_STATE — منصة الشرق الأوسط التعليمية

آخر تحديث: 2026-12-14 · المرحلة الحالية: **Phase 1 (مكتملة برمجيًا، بانتظار تشغيل ترحيل قاعدة البيانات)**

## البنية (لا تُعِد تحليلها)
- موقع ثابت (HTML/CSS/JS بدون أدوات بناء) منشور على `middleeast.stream` (CNAME). لا يوجد package.json.
- قاعدة البيانات والحسابات: Supabase (`config.js` و`csca/js/config.js`). المكتبة `@supabase/supabase-js@2` تُحمَّل من jsDelivr عند الحاجة.
- التنقل والأيقونات والوضع الليلي والشريط السفلي: `opportunities/theme.js` (يُحمَّل في كل الصفحات مع `?v=`).
- PWA: `sw.js` + `manifest.webmanifest`. عند تغيير ملف أساسي: غيّر `?v=` في الصفحات و`VERSION` في `sw.js`.
- الأقسام: `opportunities/` (الفرص، لوحة الطالب `account.html`)، `academy/` (أكاديمية الشرق الأوسط)، `csca/` (أكاديمية CSCA وبنك الأسئلة)، `exchange-exam/`، `explore/` (الدليل: منح/جامعات/تخصصات من `catalog_items`)، `scholarships/`، `majors/`، `stories/`، `study-timer/`، `search/`.
- تطبيق Android (WebView) في `android/` مع workflow للبناء.

## ترتيب ملفات SQL (كلها آمنة لإعادة التشغيل)
1. `supabase_setup.sql` — profiles + access_events
2. `csca/supabase/schema.sql` — الدورات المدفوعة، `is_admin()`
3. `supabase_student_portal.sql` — student_state، الإشعارات، المراسلات، الطلبات
4. `supabase_academy.sql` — دورات الأكاديمية والاختبارات والشهادات
5. `supabase_phase1_accounts.sql` — Phase 1
6. `supabase_academy_seed.sql` — محتوى الدورتين وبنك الأسئلة (إدراج فقط)

حالة الإنتاج (2026-12-14): نُفّذت 3 و4 و5. لم يُنفَّذ 6 بعد (الأكاديمية تعرض الدروس من JSON، والاختبارات والشهادات تحتاجه).

## القرارات الهندسية
- لا إطار عمل جديد ولا مكتبات ثقيلة؛ نبني على JS الحالي.
- كل منطق حساس (الأدوار، تعديل الملف، الأجهزة، الإعدادات) عبر دوال `security definer` في Postgres مع RLS؛ العميل لا يكتب مباشرة في `profiles`.
- الأدوار: `student, teacher, moderator, ambassador, admin` (عمود `profiles.role`)؛ `is_admin()` و`has_role(text[])` و`my_role()`.
- العمليات الإدارية الحساسة تُسجَّل في `admin_audit_log` عبر `audit()` (غير متاحة للعميل مباشرة).
- Feature flags في جدول `feature_flags` (مفعّلة للجميع أو لأدوار محددة)؛ العميل: `MEPSP.flag(ctx, key)`.
- لوحة الطالب تعمل بدون ترحيل Phase 1 (تعود للسلوك السابق تلقائيًا).
- مؤشرات توافق المنح مبنية على شروط فعلية (المرحلة/البلد)، ولا نعرض نسب قبول.

## Phase 1 — المنجز
- الدخول: البريد/كلمة المرور، Google (GIS + `signInWithIdToken`)، استعادة كلمة المرور، التحقق من البريد برمز OTP (موجودة سابقًا، مُراجعة).
- الملف الشخصي: الاسم، الصورة (تصغير 256px WebP ورفع إلى bucket `avatars`)، الدولة، المرحلة، الجامعة، التخصص، المرحلة المستهدفة، بلدان الدراسة، الاهتمامات، الأهداف، نبذة.
- الخصوصية والإشعارات: ملف عام، الظهور في المتصدرين، من يراسلني، رسائل البريد.
- الأجهزة والجلسات: تسجيل الجهاز (`touch_device`)، إخراج جهاز محدد، إخراج كل الأجهزة الأخرى (`signOut({scope:'others'})` + إلغاء في الجدول).
- لوحة الطالب (ملخصي): اكتمال الملف، المتابعة من آخر درس، نقاط القوة والضعف (من إجابات CSCA الحقيقية)، منح تناسب الملف مع أسباب المطابقة والناقص، إضافة لما كان موجودًا (الدورات، التقدم، الشهادات، المفضلة، الإشعارات، الخطوات التالية).
- الإدارة: قائمة المستخدمين مع بحث وترقيم وتغيير الأدوار، سجل العمليات، مفاتيح الميزات.
- الملفات: `supabase_phase1_accounts.sql`، `opportunities/student-profile.js`، تعديلات في `student.js` و`student.css` و`account.html`.

## الاختبارات المنفذة
- SQL على Postgres 16 محلي مع محاكاة auth/storage: الترحيل مرتين بلا أخطاء، منع رفع الدور ذاتيًا، رفض القيم غير الصالحة، RLS للأجهزة والصور، صلاحيات الإدارة، سجل العمليات.
- واجهة end-to-end (Playwright + PostgREST حقيقي): دخول طالب، حفظ الملف، رفع الصورة، الخصوصية، مطابقة المنح، إلغاء جهاز ثانٍ وخروجه، دخول مدير وتغيير دور ومفتاح ميزة. بلا أخطاء JS.

## مطلوب من المالك
- تشغيل `supabase_academy_seed.sql` (كبير ~300KB، لم يُرسل عبر الموصل لتوفير التكلفة).
- تسجيل الدخول بـ Google: تفعيل مزوّد Google في Supabase Auth بنفس Client ID الموجود في `config.js` وإضافة `https://middleeast.stream` إلى Authorized JavaScript origins.

## المتبقي (المراحل التالية)
- Phase 2: XP والمستويات والشارات والسلسلة والمتصدرون (خلف flag `gamification`)، توحيد الإشعارات.
- Phase 3: الأكاديمية ومختبر الاختبارات. Phase 4: المنح الذكية (flag `scholarship_match`). Phase 5: Middle East AI (`ai_assistant`). Phase 6: المجتمع (`community`). Phase 7: Arena (`arena`). Phase 8: أدوات الطالب ولوحة الإدارة المركزية. Phase 9: الأداء والأمان والاختبارات النهائية.
- ملاحظات تقنية: يوجد جدولان للتسجيل في الدورات (`enrollments` و`academy_enrollments`) ونظاما Profiles من ملفين؛ يُوحَّد في Phase 3. فحص Cloudflare Workers كان فاشلًا على main قبل هذا العمل.
