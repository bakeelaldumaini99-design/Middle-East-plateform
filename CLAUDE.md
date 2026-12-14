# CLAUDE.md — قواعد تطوير واجهة MEEP (دائمة)

اقرأ أولًا `PROJECT_STATE.md` و`DESIGN_SYSTEM.md`. هذا الملف يضيف قواعد استخدام مكتبات التصميم الخارجية.

## البنية التقنية (حقيقة لا تُتجاهل)
- موقع ثابت HTML/CSS/JS بلا React ولا Tailwind ولا خطوة بناء، منشور على Cloudflare Pages عند الدمج في `main`.
- لذلك مكونات shadcn/ui وAceternity UI وMagic UI (وهي React + Tailwind) **لا تُثبَّت كما هي**: يُؤخذ كودها المفتوح المصدر وتُنقل إلى CSS/JS خفيف داخل `opportunities/meep-ui.js` وقسم «MEEP UI» في `opportunities/meep.css`، مع ذكر المصدر والترخيص في رأس الملف.
- لا يُرحَّل الموقع إلى React/إطار عمل دون موافقة صريحة من المالك.

## المصادر المعتمدة
- https://ui.aceternity.com/ — 3D Cards، Bento Grid، Spotlight، Floating Navigation، خلفيات فاخرة، واجهات Hero سينمائية.
- https://magicui.design/ — Globe، Number Tickers، Animated Lists، مؤشرات التقدّم، حركة النصوص، تأثيرات الأزرار. (MIT، المصدر: github.com/magicuidesign/magicui)
- https://ui.shadcn.com/ — الجداول، القوائم، البحث، النماذج، لوحة الطالب، الحاسبات، النوافذ التفاعلية، صفحات الاختبارات والدورات.
- https://21st.dev/community/components — للبحث عن أفضل مكوّن مناسب.
- https://www.figma.com/community — عبر Figma MCP عند توفر ملفات قابلة للوصول.
- https://spline.design/ — مشاهد ومجسمات 3D مرخّصة (الكرة الأرضية، الكتب، الشهادات، قبعات التخرج).
- https://motion.dev/ — الحركة والانتقالات: النسخة vanilla في `opportunities/vendor/motion/motion.min.js` (تُحمَّل عند الحاجة فقط).
- https://lucide.dev/ — الأيقونات الموحدة عبر `MEPICON.svg(name)` في `theme.js`.

## الأدوات المثبتة
- `.mcp.json`: خادم shadcn MCP (`npx shadcn@latest mcp`) للبحث في السجلات واستعراض المكونات. سجلا `@aceternity` و`@magicui` موجودان في الفهرس الرسمي لـshadcn فلا يحتاجان إعدادًا إضافيًا في `components.json`.
- `components.json`: إعداد shadcn (بلا Tailwind؛ يُستخدم لقراءة الكود من السجلات ثم نقله يدويًا).
- `opportunities/meep-ui.js`: المكونات المنقولة (Magic Card، Border Beam، Number Ticker، Shimmer Button، Circular Progress) — opt-in عبر `data-mui`.

## طريقة العمل الإلزامية قبل أي مكوّن جديد
1. ابحث عنه في المكتبات المعتمدة.
2. افحص النماذج المتاحة بصريًا.
3. اختر أفضل مكوّن مناسب.
4. تحقّق من توافقه (مع الموقع الثابت) وترخيصه.
5. استورده (انقل كوده) داخل المشروع.
6. خصّصه بهوية MEEP.
7. اربطه بالبيانات والوظائف الحقيقية.
8. اختبره على الجوال والكمبيوتر (Playwright 390 و1280، فاتح وداكن، بلا تمرير أفقي ولا أخطاء JS).

لا تستخدم مكوّنًا جاهزًا إذا كان المكوّن الحالي أفضل منه (مثال: الكرة الأرضية الحالية `globe.js` تفاعلية بمسارات الدول، وهي أغنى من Magic UI Globe).

## الهوية البصرية
خصّص كل مكوّن مستورد وفق: Deep Burgundy، Champagne Gold، Midnight Navy، Warm Ivory، Liquid Glass، Realistic 3D Depth، Apple-Inspired Luxury، Premium Arabic Typography. الرموز في `opportunities/meep.css`. حافظ على هوية المنصة المستقلة وشعارها الرسمي.

## أوامر صارمة
- يُمنع إعادة تصميم المكونات من الصفر إذا وُجد بديل احترافي جاهز ومناسب.
- لا قوالب مدفوعة دون موافقة المالك.
- لا نسخ لهويات المواقع الأخرى.
- لا مجسمات أو صور دون ترخيص مناسب (سجّل المصدر والترخيص).
- لا تثبيت عشوائي للمكتبات؛ كل مكتبة تُحمَّل فقط في الصفحة التي تحتاجها.
- لا تكرار للوظائف والمكونات.
- لا حذف لأي محتوى أو وظيفة حالية.
- لا تغيير لقواعد البيانات دون ضرورة.
- قلّل استهلاك التوكنز.
- حافظ على سرعة المنصة وSEO (المحتوى الحقيقي في HTML، الحركة تحسين فقط، `prefers-reduced-motion` يوقفها).
- نفّذ على فرع تطوير منفصل وافتح PR قبل النشر.
- قارن لقطات الواجهة الناتجة بالصورة المرجعية.
- نفّذ فعليًا ولا تكتفِ بإرسال اقتراحات.
- عند تعديل ملف أساسي: ارفع `?v=` في الصفحات و`VERSION` في `sw.js`.
