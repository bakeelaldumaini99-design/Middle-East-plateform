# MEEP Design System

المصدر الوحيد للرموز: `opportunities/meep.css` (يُحمَّل في كل الصفحات قبل `theme.js`).
يعيد تعريف متغيرات `--mep-*` القديمة إلى قيم الهوية، فلا حاجة لتعديل ملفات CSS القديمة صفحةً صفحة.

## الألوان
| Token | قيمة | الاستخدام |
|---|---|---|
| `--meep-burgundy` | #8B0E1D | اللون الأساسي: أزرار رئيسية، روابط نشطة |
| `--meep-burgundy-deep` | #600A15 | hover، رؤوس |
| `--meep-navy` | #0B1F3A | خلفيات مؤسسية، نصوص قوية |
| `--meep-gold` | #DDAE36 | الإنجازات والشارات فقط |
| `--meep-gold-muted` | #B8892A | تفاصيل ذهبية على خلفية فاتحة |
| `--meep-ivory` / `--meep-white` | #FAF8F4 / #FFFFFF | أسطح |
| `--meep-text` / `--meep-text-2` | #111827 / #64748B | نص أساسي / ثانوي |
| `--meep-bg` / `--meep-border` | #F8F9FB / #E2E8F0 | خلفية / حدود |
| success / warning / error / info | #15803D / #B45309 / #B91C1C / #2563EB | حالات فقط |

قواعد: لا نيون، لا تدرجات ثقيلة، لا مساحات حمراء كبيرة، تباين WCAG AA. للوضع الداكن كتلة `[data-theme="dark"]` في نفس الملف.

**الوضع الليلي «منتصف الليل»:** خلفية `#060D1C`، سطح `#0E1B31`/`#112440`، ذهبي `#D4AF37`، سماوي `#22D3EE` (تركيز ولمسات فقط)، أزرق `#2563EB`، نص `#F1F5F9`. بلا اختيار محفوظ يتبع الموقع إعداد الجهاز؛ اختيار المستخدم يُحفظ في `mep-theme`.

## الخطوط
- العربية + اللاتينية: IBM Plex Sans Arabic (مستضاف ذاتيًا باسم `MEP Sans`، يحتوي subset لاتيني).
- **قرار:** لم نضف Inter؛ Plex Latin يؤدي الدور ويوفّر تحميل خط إضافي (أداء LCP).
- العناوين h1–h4: Plex 700. خط Kufi فقط مع `.mep-display`.
- الصينية: `:lang(zh)` → Noto Sans SC (من خطوط النظام).
- خطوط التوقيع (Aref Ruqaa/Cinzel) تُحمَّل فقط عند وجود `.mep-sign` أو `.mep-wordmark`.
- المقاسات: `--fs-xs … --fs-3xl`، أرقام جدولية `tabular-nums`.

## المسافات والزوايا والظلال
- شبكة 4px: `--sp-1 … --sp-16`.
- الزوايا: `--r-sm/md/lg/xl/pill`.
- الظلال: `--sh-1/2/3`. الحلقة: `--ring` (ذهبي، focus-visible).

## الأيقونات
- Lucide SVG عبر `MEPICON.svg(name)` في `theme.js` (stroke 1.75، `currentColor`).
- المقاسات: `--ic-16/20/24/32`. الإيموجي يُستبدل تدريجيًا؛ أعلام الدول تبقى لأنها تحمل معنى.

## الحركة
| Token | مدة |
|---|---|
| `--dur-fast` | 120ms (ضغط/لون) |
| `--dur-std` | 180ms (hover) |
| `--dur-smooth` | 250ms (لوحات/تبديل السمة) |
| `--dur-complex` | 320ms (دخول/انتقال الصفحة) |
- Easing: `--ease-std: cubic-bezier(.2,0,0,1)`، `--ease-in: cubic-bezier(.16,1,.3,1)`.
- transform/opacity فقط. رفع البطاقة 3px عند hover (أجهزة hover فقط). ضغط الأزرار scale .97.
- `.meep-enter` و`.meep-stagger` للدخول. `prefers-reduced-motion` يلغي كل ذلك.
- Motion (vanilla، MIT) مُضمَّنة في `opportunities/vendor/motion/motion.min.js` (≈71KB gzip) وتُحمَّل فقط في الصفحة التي تحتاج حركة لا يكفيها CSS. لا حركة مستمرة، باستثناء الكرة الأرضية: الكرة الأرضية في واجهة الرئيسية (`opportunities/globe.js`، canvas بلا مكتبة) تدور ببطء، وتتوقف خارج الشاشة وعند إخفاء التبويب، وتصبح ثابتة مع `prefers-reduced-motion` أو حفظ البيانات أو الأجهزة الضعيفة.
- عمق البطاقات (`touches.js` → `depth`): ميلان خفيف مع المؤشر ولمعة على أجهزة الماوس، وضغطة قصيرة على اللمس.

## مكونات الحالة
- `.meep-status.is-open|closing|closed|submitted|review|done|error`: نقطة + نص دائمًا (لا تعتمد على اللون وحده)، وتعكس حالة حقيقية من البيانات.
- `.meep-dot-unread`، `.meep-verified`، `.meep-skel` (هيكل تحميل)، `.meep-empty` (حالة فارغة).

## التنقل
- `GROUPS` في `theme.js` مصدر واحد للقائمة العلوية (سطح المكتب) والجانبية (الجوال).
- الشريط السفلي `BBAR`: 5 عناصر ثابتة، `bbarKey()` يحدد القسم النشط من المسار.
- العدادات حقيقية فقط (`.mep-cnt`، `.mep-bdg`) ولا تظهر إن كانت صفرًا.

## الإصدارات
عند تعديل `meep.css`/`theme.js`/`touches.*`: ارفع `?v=` في الصفحات وفي `sw.js` (CORE + VERSION).

## Responsive & Adaptive shell (2026-12-14)
- Mobile ≤760px: fixed bottom bar (الرئيسية، التعلّم، الاختبارات، المنح، حسابي) from `opportunities/theme.js` BBAR; all other services in the side drawer (☰). Unread-notification badge sits on «حسابي».
- Tablet 761–1023px: compact header + drawer, floating bottom bar (max 560px).
- Desktop ≥1024px: top nav with dropdown groups (hover/focus/arrow keys, Esc closes); `.mep-wrap` widens to 1280px from 1440px.
- Every page uses `viewport-fit=cover`; headers, bottom bars and quiz bars pad with `env(safe-area-inset-*)`.
- Generated pages (CSCA guide, /en/, /zh/) get a static no-JS bottom bar from `tools/seo/bbar.js` and follow the system dark mode.
- Quiz UI (`csca/css/style.css`, `exchange-exam/exx.css`): ≥48px options on touch, sticky prev/next bar on phones, scrollable question palette that keeps the current question centred; side panel 320px on ≥1440px.
- Skeleton shimmer for JS-filled home containers, `@view-transition` page fades; both off under `prefers-reduced-motion`.

## MEEP UI — مكونات Magic UI منقولة (2026-12-14)
`opportunities/meep-ui.js` + قسم «MEEP UI» في `meep.css`. كلها opt-in ولا تُحمَّل في أي صفحة حتى يُطلب استخدامها.
| المكوّن | الاستخدام |
|---|---|
| Magic Card | `data-mui="spot"` على بطاقة (أجهزة الماوس فقط) |
| Border Beam | `data-mui="beam"` على عنصر له `border-radius` و`position` |
| Number Ticker | `<b data-mui="ticker" data-n="4340">4,340</b>` (الرقم الحقيقي مكتوب في HTML لأجل SEO) |
| Shimmer Button | `class="mep-btn mui-shimmer"` |
| Circular Progress | `MEEPUI.ring(pct, label)` يعيد HTML |
لإضافتها لصفحة: `<script src="/opportunities/meep-ui.js?v=…" defer></script>`.
