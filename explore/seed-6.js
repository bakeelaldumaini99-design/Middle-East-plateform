/* Guide data, part 6: AI tools for students — 15 built-in calculators/planners (logic in ai-tools.js), prompt builders (data-driven) and a directory of external tools.
   The prompt builders only assemble text; nothing here calls an AI service. Prices and free limits of external tools change, so none are promised. */
(function () {
  'use strict';
  var S = window.MEEP_CATALOG_SEED = window.MEEP_CATALOG_SEED || [];
  var R = [
{
"kind":"ai",
"slug":"gpa-calc",
"title":{
"ar":"حاسبة المعدل التراكمي",
"en":"GPA calculator"
},
"summary":{
"ar":"أضف موادك وساعاتها ودرجاتها لتعرف معدلك الفصلي على مقياس 4.0 أو 5.0.",
"en":"Add your courses, credit hours and grades to get your term GPA on a 4.0 or 5.0 scale."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"أداة مدمجة",
"حسابات الدراسة"
],
"meta":{
"asof":"2026-12",
"type":"tool",
"cat":"حسابات الدراسة"
},
"position":0
},
{
"kind":"ai",
"slug":"gpa-planner",
"title":{
"ar":"مخطِّط رفع المعدل",
"en":"GPA target planner"
},
"summary":{
"ar":"اعرف المعدل الذي تحتاجه في ما تبقى من ساعاتك للوصول إلى معدل تراكمي مستهدف.",
"en":"Find the average you need in your remaining credits to reach a target cumulative GPA."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"أداة مدمجة",
"حسابات الدراسة"
],
"meta":{
"asof":"2026-12",
"type":"tool",
"cat":"حسابات الدراسة"
},
"position":1
},
{
"kind":"ai",
"slug":"grade-converter",
"title":{
"ar":"محوِّل النسبة إلى معدل",
"en":"Percentage to GPA converter"
},
"summary":{
"ar":"حوّل نسبتك المئوية إلى معدل تقريبي على مقياس 4.0 و5.0 مع تقدير بالحروف.",
"en":"Turn a percentage into an approximate GPA on 4.0 and 5.0 scales with a letter estimate."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"أداة مدمجة",
"حسابات الدراسة"
],
"meta":{
"asof":"2026-12",
"type":"tool",
"cat":"حسابات الدراسة"
},
"position":2
},
{
"kind":"ai",
"slug":"final-exam-needed",
"title":{
"ar":"الدرجة المطلوبة في الاختبار النهائي",
"en":"Score needed on the final exam"
},
"summary":{
"ar":"أدخل درجتك الحالية ووزن النهائي وهدفك لتعرف كم تحتاج في الاختبار النهائي.",
"en":"Enter your current grade, the final's weight and your goal to see what you need on the final."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"أداة مدمجة",
"حسابات الدراسة"
],
"meta":{
"asof":"2026-12",
"type":"tool",
"cat":"حسابات الدراسة"
},
"position":3
},
{
"kind":"ai",
"slug":"weighted-average",
"title":{
"ar":"حاسبة المتوسط الموزون",
"en":"Weighted average calculator"
},
"summary":{
"ar":"احسب متوسطًا موزونًا لدرجاتك حسب وزن كل واجب أو اختبار.",
"en":"Calculate a weighted average of your marks by the weight of each assignment or exam."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"أداة مدمجة",
"حسابات الدراسة"
],
"meta":{
"asof":"2026-12",
"type":"tool",
"cat":"حسابات الدراسة"
},
"position":4
},
{
"kind":"ai",
"slug":"ielts-band",
"title":{
"ar":"حاسبة درجة IELTS الكلية",
"en":"IELTS overall band calculator"
},
"summary":{
"ar":"أدخل درجات المهارات الأربع لتعرف الدرجة الكلية بقاعدة التقريب المعتمدة.",
"en":"Enter your four skill scores to get the overall band using the standard rounding rule."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"أداة مدمجة",
"حسابات الدراسة"
],
"meta":{
"asof":"2026-12",
"type":"tool",
"cat":"حسابات الدراسة"
},
"position":5
},
{
"kind":"ai",
"slug":"tuition-estimator",
"title":{
"ar":"مقدِّر الرسوم الدراسية",
"en":"Tuition estimator"
},
"summary":{
"ar":"قدّر الرسوم الكلية من سعر الساعة أو الفصل وعدد الفصول والرسوم الإضافية.",
"en":"Estimate total tuition from the per-credit or per-term price, number of terms and extra fees."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"أداة مدمجة",
"التكاليف والمنح"
],
"meta":{
"asof":"2026-12",
"type":"tool",
"cat":"التكاليف والمنح"
},
"position":6
},
{
"kind":"ai",
"slug":"living-cost",
"title":{
"ar":"حاسبة تكاليف المعيشة",
"en":"Living cost calculator"
},
"summary":{
"ar":"اجمع السكن والطعام والمواصلات والمصاريف الأخرى لتعرف ميزانيتك الشهرية والسنوية.",
"en":"Add housing, food, transport and other costs to see your monthly and yearly budget."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"أداة مدمجة",
"التكاليف والمنح"
],
"meta":{
"asof":"2026-12",
"type":"tool",
"cat":"التكاليف والمنح"
},
"position":7
},
{
"kind":"ai",
"slug":"roi-calculator",
"title":{
"ar":"حاسبة العائد من الدراسة",
"en":"Study return-on-investment calculator"
},
"summary":{
"ar":"قارن تكلفة الدراسة بالراتب المتوقع لتقدّر خلال كم سنة تسترد ما أنفقت.",
"en":"Compare study cost with the expected salary to estimate how many years it takes to earn it back."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"أداة مدمجة",
"التكاليف والمنح"
],
"meta":{
"asof":"2026-12",
"type":"tool",
"cat":"التكاليف والمنح"
},
"position":8
},
{
"kind":"ai",
"slug":"currency-converter",
"title":{
"ar":"محوِّل العملات (بسعر تدخله بنفسك)",
"en":"Currency converter (your own rate)"
},
"summary":{
"ar":"حوّل المبالغ بسعر صرف تكتبه من مصدر موثوق، مع نسبة عمولة اختيارية.",
"en":"Convert amounts using an exchange rate you enter from a trusted source, with an optional fee."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"أداة مدمجة",
"التكاليف والمنح"
],
"meta":{
"asof":"2026-12",
"type":"tool",
"cat":"التكاليف والمنح"
},
"position":9
},
{
"kind":"ai",
"slug":"scholarship-readiness",
"title":{
"ar":"مقياس جاهزية ملف المنحة",
"en":"Scholarship readiness check"
},
"summary":{
"ar":"أجب عن أسئلة سريعة لتعرف نسبة جاهزية ملفك وما ينقصك.",
"en":"Answer quick questions to see how ready your file is and what is missing."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"أداة مدمجة",
"التخطيط والمتابعة"
],
"meta":{
"asof":"2026-12",
"type":"tool",
"cat":"التخطيط والمتابعة"
},
"position":10
},
{
"kind":"ai",
"slug":"timeline-planner",
"title":{
"ar":"مخطِّط الجدول الزمني للتقديم",
"en":"Application timeline planner"
},
"summary":{
"ar":"أدخل موعد الإغلاق فيرتّب لك مراحل التحضير بتواريخها رجوعًا من الموعد.",
"en":"Enter the deadline and get preparation milestones dated backwards from it."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"أداة مدمجة",
"التخطيط والمتابعة"
],
"meta":{
"asof":"2026-12",
"type":"tool",
"cat":"التخطيط والمتابعة"
},
"position":11
},
{
"kind":"ai",
"slug":"deadline-tracker",
"title":{
"ar":"متتبّع المواعيد",
"en":"Deadline tracker"
},
"summary":{
"ar":"سجّل مواعيد التقديم وشاهد الأيام المتبقية. تُحفظ على جهازك فقط.",
"en":"Record application deadlines and see the days left. Saved on your device only."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"أداة مدمجة",
"التخطيط والمتابعة"
],
"meta":{
"asof":"2026-12",
"type":"tool",
"cat":"التخطيط والمتابعة"
},
"position":12
},
{
"kind":"ai",
"slug":"study-planner",
"title":{
"ar":"مخطِّط المذاكرة الأسبوعي",
"en":"Weekly study planner"
},
"summary":{
"ar":"وزّع ساعات مذاكرتك الأسبوعية على موادك حسب صعوبتها وموعد اختبارها.",
"en":"Spread your weekly study hours across subjects by difficulty and exam date."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"أداة مدمجة",
"التخطيط والمتابعة"
],
"meta":{
"asof":"2026-12",
"type":"tool",
"cat":"التخطيط والمتابعة"
},
"position":13
},
{
"kind":"ai",
"slug":"word-counter",
"title":{
"ar":"عدّاد الكلمات للمقالات",
"en":"Essay word counter"
},
"summary":{
"ar":"عدّ الكلمات والحروف والجمل، وتحقّق من حدّ الكلمات المطلوب في مقالتك.",
"en":"Count words, characters and sentences and check your essay against the word limit."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"أداة مدمجة",
"التخطيط والمتابعة"
],
"meta":{
"asof":"2026-12",
"type":"tool",
"cat":"التخطيط والمتابعة"
},
"position":14
},
{
"kind":"ai",
"slug":"motivation-letter",
"title":{
"ar":"مخطِّط خطاب الدافع",
"en":"Motivation letter planner"
},
"summary":{
"ar":"يجهّز لك أمرًا لمساعد ذكي ليبني معك هيكل خطاب دافع من معلوماتك أنت، لتكتبه بنفسك.",
"en":"Builds a prompt that helps an AI assistant structure a motivation letter from your own details, so you write it yourself."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"كتابة وتحرير"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"كتابة وتحرير",
"fields":[
{
"n":"program",
"ar":"البرنامج أو المنحة",
"en":"Programme or scholarship",
"k":"t"
},
{
"n":"level",
"ar":"المرحلة",
"en":"Level",
"k":[
"Bachelor's",
"Master's",
"PhD",
"Language programme"
]
},
{
"n":"background",
"ar":"خلفيتك ودراستك",
"en":"Your background and studies",
"k":"a"
},
{
"n":"why",
"ar":"لماذا تريد هذا البرنامج؟",
"en":"Why you want this programme",
"k":"a"
},
{
"n":"goal",
"ar":"هدفك بعد التخرج",
"en":"Your goal after graduating",
"k":"t"
}
],
"tpl":"Act as a scholarship-application coach. Help me plan a motivation letter for {program} ({level}). Do not invent facts about me; use only what I give you.\nMy background: {background}\nWhy I want it: {why}\nMy goal after graduating: {goal}\nGive me: 1) a paragraph-by-paragraph outline, 2) the strongest points to emphasise, 3) three questions that would make my letter more specific. I will write the letter myself; then I may ask you for feedback."
},
"position":15
},
{
"kind":"ai",
"slug":"personal-statement",
"title":{
"ar":"مخطِّط البيان الشخصي",
"en":"Personal statement planner"
},
"summary":{
"ar":"هيكل بيان شخصي للقبول الجامعي يعتمد على قصتك وإنجازاتك.",
"en":"A personal-statement structure for university admission, built from your story and achievements."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"كتابة وتحرير"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"كتابة وتحرير",
"fields":[
{
"n":"field",
"ar":"التخصص",
"en":"Field of study",
"k":"t"
},
{
"n":"story",
"ar":"لحظة أو تجربة دفعتك لهذا المجال",
"en":"A moment or experience that drew you to this field",
"k":"a"
},
{
"n":"achievements",
"ar":"إنجازاتك وأنشطتك",
"en":"Your achievements and activities",
"k":"a"
},
{
"n":"strengths",
"ar":"نقاط قوتك",
"en":"Your strengths",
"k":"t"
}
],
"tpl":"Help me structure a personal statement for admission to {field}. Use only my details; do not make up experiences.\nExperience that drew me to the field: {story}\nAchievements and activities: {achievements}\nStrengths: {strengths}\nSuggest a clear structure, a strong opening idea, how to connect each achievement to the field, and what to cut. Keep your suggestions as guidance; I will write the text."
},
"position":16
},
{
"kind":"ai",
"slug":"cv-review",
"title":{
"ar":"مراجعة السيرة الذاتية",
"en":"CV review"
},
"summary":{
"ar":"الصق سيرتك ليراجعها المساعد ويقترح تحسينات في الوضوح والترتيب.",
"en":"Paste your CV so the assistant reviews it and suggests improvements in clarity and order."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"كتابة وتحرير"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"كتابة وتحرير",
"fields":[
{
"n":"target",
"ar":"الوظيفة أو البرنامج المستهدف",
"en":"Target job or programme",
"k":"t"
},
{
"n":"cv",
"ar":"نص السيرة الذاتية (احذف بياناتك الحساسة)",
"en":"CV text (remove sensitive personal data)",
"k":"a"
}
],
"tpl":"Review this CV for {target}. Point out unclear wording, missing sections, weak bullet points and layout problems, ordered by importance. Do not add experience I do not have.\n\nCV:\n{cv}"
},
"position":17
},
{
"kind":"ai",
"slug":"cv-bullets",
"title":{
"ar":"تحويل المهام إلى إنجازات",
"en":"Turn duties into achievements"
},
"summary":{
"ar":"حوّل مهامك إلى جمل إنجاز قصيرة بصيغة الفعل والنتيجة.",
"en":"Rewrite your duties as short achievement statements with an action and a result."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"كتابة وتحرير"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"كتابة وتحرير",
"fields":[
{
"n":"role",
"ar":"المنصب أو النشاط",
"en":"Role or activity",
"k":"t"
},
{
"n":"duties",
"ar":"ما كنت تفعله",
"en":"What you did",
"k":"a"
},
{
"n":"results",
"ar":"أي أرقام أو نتائج تعرفها",
"en":"Any numbers or results you know",
"k":"a"
}
],
"tpl":"Rewrite these duties as concise CV bullet points that start with a strong verb and include a result where I provided one. Do not invent numbers or results.\nRole: {role}\nDuties: {duties}\nKnown results: {results}\nGive 4–6 bullets and tell me which extra facts would make them stronger."
},
"position":18
},
{
"kind":"ai",
"slug":"cover-letter",
"title":{
"ar":"مخطِّط خطاب التغطية",
"en":"Cover letter planner"
},
"summary":{
"ar":"هيكل لخطاب تغطية قصير موجَّه لوظيفة أو تدريب.",
"en":"A structure for a short cover letter aimed at a job or internship."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"كتابة وتحرير"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"كتابة وتحرير",
"fields":[
{
"n":"job",
"ar":"الوظيفة والجهة",
"en":"Job and organisation",
"k":"t"
},
{
"n":"skills",
"ar":"مهاراتك ذات الصلة",
"en":"Your relevant skills",
"k":"a"
},
{
"n":"why",
"ar":"لماذا هذه الجهة؟",
"en":"Why this organisation",
"k":"t"
}
],
"tpl":"Help me draft a short cover letter for {job}. Use only my details.\nRelevant skills and experience: {skills}\nWhy this organisation: {why}\nGive a 4-paragraph outline with one sentence of guidance for each, then a first draft of about 250 words that I can edit."
},
"position":19
},
{
"kind":"ai",
"slug":"recommender-brief",
"title":{
"ar":"ملخص لمن يكتب لك توصية",
"en":"Brief for your recommender"
},
"summary":{
"ar":"يجهّز ملخصًا تعطيه لأستاذك ليكتب لك خطاب توصية دقيقًا.",
"en":"Prepares a summary you can give your professor so their recommendation letter is specific."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"كتابة وتحرير"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"كتابة وتحرير",
"fields":[
{
"n":"program",
"ar":"البرنامج المتقدَّم له",
"en":"Programme you apply to",
"k":"t"
},
{
"n":"course",
"ar":"المقرر أو العمل الذي جمعك بالأستاذ",
"en":"The course or work you did with the referee",
"k":"t"
},
{
"n":"highlights",
"ar":"أبرز ما أنجزته معه",
"en":"Your highlights with them",
"k":"a"
},
{
"n":"deadline",
"ar":"موعد التسليم",
"en":"Submission deadline",
"k":"t"
}
],
"tpl":"Write a one-page brief I can send to my recommender. It should politely ask for a recommendation for {program}, remind them of {course}, list these highlights: {highlights}, state the deadline {deadline}, and mention how to submit. Keep a respectful, concise tone and do not exaggerate."
},
"position":20
},
{
"kind":"ai",
"slug":"email-professor",
"title":{
"ar":"رسالة إلى مشرف محتمل",
"en":"Email to a prospective supervisor"
},
"summary":{
"ar":"هيكل رسالة مهذّبة ومحددة إلى أستاذ تتمنى الإشراف عليك.",
"en":"A polite, specific email to a professor you would like to supervise you."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"كتابة وتحرير"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"كتابة وتحرير",
"fields":[
{
"n":"prof",
"ar":"اسم الأستاذ وجامعته",
"en":"Professor and university",
"k":"t"
},
{
"n":"interest",
"ar":"اهتمامك البحثي",
"en":"Your research interest",
"k":"a"
},
{
"n":"paper",
"ar":"بحث أو مقال له قرأته",
"en":"A paper of theirs you read",
"k":"t"
},
{
"n":"about",
"ar":"نبذة عن خلفيتك",
"en":"Short background",
"k":"a"
}
],
"tpl":"Draft a concise email (under 200 words) to Professor {prof} asking about supervision. Mention that I read {paper}, connect it to my interest ({interest}), and summarise my background ({about}). Be specific and polite; do not flatter or claim things I did not say. Add a clear subject line."
},
"position":21
},
{
"kind":"ai",
"slug":"email-admissions",
"title":{
"ar":"رسالة استفسار إلى القبول",
"en":"Admissions enquiry email"
},
"summary":{
"ar":"رسالة قصيرة تسأل مكتب القبول عن شرط أو موعد.",
"en":"A short email asking an admissions office about a requirement or deadline."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"كتابة وتحرير"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"كتابة وتحرير",
"fields":[
{
"n":"university",
"ar":"الجامعة والبرنامج",
"en":"University and programme",
"k":"t"
},
{
"n":"question",
"ar":"سؤالك المحدد",
"en":"Your specific question",
"k":"a"
},
{
"n":"status",
"ar":"وضعك (جنسية، شهادة، مرحلة)",
"en":"Your situation (nationality, qualification, level)",
"k":"t"
}
],
"tpl":"Write a short, polite email to the admissions office of {university}. My situation: {status}. My question: {question}. Ask for the official source of the answer. Include a clear subject line."
},
"position":22
},
{
"kind":"ai",
"slug":"proofread",
"title":{
"ar":"تدقيق لغوي مع الحفاظ على أسلوبك",
"en":"Proofread, keep my voice"
},
"summary":{
"ar":"صحّح الأخطاء دون أن يغيّر المساعد أسلوبك أو معناك.",
"en":"Fix mistakes without the assistant changing your voice or meaning."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"كتابة وتحرير"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"كتابة وتحرير",
"fields":[
{
"n":"type",
"ar":"نوع النص",
"en":"Type of text",
"k":"t"
},
{
"n":"text",
"ar":"النص",
"en":"Text",
"k":"a"
}
],
"tpl":"Proofread this {type}. Correct spelling, grammar and punctuation only. Keep my wording and voice. List each change you made with a one-line reason, then give the corrected text.\n\n{text}"
},
"position":23
},
{
"kind":"ai",
"slug":"clarity-feedback",
"title":{
"ar":"ملاحظات على وضوح نصك",
"en":"Clarity feedback on your text"
},
"summary":{
"ar":"اطلب ملاحظات على الوضوح والتماسك بدل أن يعيد المساعد كتابة النص.",
"en":"Ask for feedback on clarity and flow instead of having the assistant rewrite your text."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"كتابة وتحرير"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"كتابة وتحرير",
"fields":[
{
"n":"audience",
"ar":"القارئ المستهدف",
"en":"Target reader",
"k":"t"
},
{
"n":"text",
"ar":"النص",
"en":"Text",
"k":"a"
}
],
"tpl":"Give me feedback on the clarity and flow of this text for {audience}. Do not rewrite it. Point to the sentences that are unclear or repetitive, explain why, and suggest what to change in each case.\n\n{text}"
},
"position":24
},
{
"kind":"ai",
"slug":"translate-explain",
"title":{
"ar":"ترجمة مع شرح الفروق",
"en":"Translate and explain nuance"
},
"summary":{
"ar":"ترجمة مع تنبيه إلى العبارات التي يختلف معناها بين اللغتين.",
"en":"A translation with notes on phrases whose meaning differs between the two languages."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"كتابة وتحرير"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"كتابة وتحرير",
"fields":[
{
"n":"from",
"ar":"من لغة",
"en":"From language",
"k":"t"
},
{
"n":"to",
"ar":"إلى لغة",
"en":"To language",
"k":"t"
},
{
"n":"text",
"ar":"النص",
"en":"Text",
"k":"a"
}
],
"tpl":"Translate the following from {from} to {to}. Then list up to 5 phrases where nuance, register or cultural meaning differs, with a short explanation. Do not translate official or legal documents for submission; I will use a certified translator for those.\n\n{text}"
},
"position":25
},
{
"kind":"ai",
"slug":"study-plan-statement",
"title":{
"ar":"مخطِّط خطة الدراسة للمنحة",
"en":"Scholarship study-plan outline"
},
"summary":{
"ar":"يرتّب لك أقسام خطة الدراسة التي تطلبها بعض المنح.",
"en":"Outlines the study plan that some scholarships ask for."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"كتابة وتحرير"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"كتابة وتحرير",
"fields":[
{
"n":"program",
"ar":"البرنامج",
"en":"Programme",
"k":"t"
},
{
"n":"years",
"ar":"مدة الدراسة",
"en":"Length of study",
"k":"t"
},
{
"n":"topics",
"ar":"المقررات أو الموضوعات التي تنوي دراستها",
"en":"Courses or topics you plan to study",
"k":"a"
},
{
"n":"after",
"ar":"خطتك بعد التخرج",
"en":"Your plan after graduating",
"k":"t"
}
],
"tpl":"Help me outline a study plan for {program} lasting {years}. Planned courses/topics: {topics}. After graduation: {after}. Provide a year-by-year structure with objectives, and mark where I must fill in details from the university's official curriculum. Do not invent course names."
},
"position":26
},
{
"kind":"ai",
"slug":"research-proposal",
"title":{
"ar":"هيكل مقترح بحثي",
"en":"Research proposal outline"
},
"summary":{
"ar":"هيكل مقترح بحثي من فكرتك: مشكلة وأسئلة ومنهج وخطة زمنية.",
"en":"A research-proposal structure from your idea: problem, questions, method and timeline."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"بحث علمي"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"بحث علمي",
"fields":[
{
"n":"topic",
"ar":"موضوع البحث",
"en":"Research topic",
"k":"t"
},
{
"n":"field",
"ar":"المجال",
"en":"Field",
"k":"t"
},
{
"n":"idea",
"ar":"فكرتك بإيجاز",
"en":"Your idea in brief",
"k":"a"
}
],
"tpl":"Help me outline a research proposal on {topic} in {field}. My idea: {idea}. Provide sections (background, problem, research questions, objectives, method, expected contribution, timeline) with 2–3 guiding questions under each. Tell me where I need to check the literature and do not invent references."
},
"position":27
},
{
"kind":"ai",
"slug":"scholarship-essay-feedback",
"title":{
"ar":"ملاحظات على مقال المنحة",
"en":"Scholarship essay feedback"
},
"summary":{
"ar":"يقيّم المساعد مقالك وفق معايير شائعة دون أن يكتب بدلًا منك.",
"en":"The assistant assesses your essay against common criteria without writing it for you."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"كتابة وتحرير"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"كتابة وتحرير",
"fields":[
{
"n":"prompt",
"ar":"سؤال أو موضوع المقال",
"en":"Essay question or topic",
"k":"t"
},
{
"n":"limit",
"ar":"حدّ الكلمات",
"en":"Word limit",
"k":"t"
},
{
"n":"essay",
"ar":"مقالك",
"en":"Your essay",
"k":"a"
}
],
"tpl":"Assess my scholarship essay. Question: {prompt}. Limit: {limit}. Rate (1–5) clarity, relevance to the question, specificity, structure and authenticity, with one short comment each. Then list the three most valuable changes. Do not rewrite the essay.\n\n{essay}"
},
"position":28
},
{
"kind":"ai",
"slug":"interview-polish",
"title":{
"ar":"صقل إجابة المقابلة",
"en":"Polish an interview answer"
},
"summary":{
"ar":"حسّن إجابتك على سؤال مقابلة مع الحفاظ على صدقك.",
"en":"Improve your answer to an interview question while staying truthful."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"إرشاد وتوجيه"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"إرشاد وتوجيه",
"fields":[
{
"n":"question",
"ar":"سؤال المقابلة",
"en":"Interview question",
"k":"t"
},
{
"n":"answer",
"ar":"إجابتك",
"en":"Your answer",
"k":"a"
}
],
"tpl":"Here is an interview question and my answer. Suggest how to make the answer clearer, more concrete and about 60–90 seconds long when spoken. Keep my facts; do not add claims. Question: {question}\nMy answer: {answer}"
},
"position":29
},
{
"kind":"ai",
"slug":"thank-you-email",
"title":{
"ar":"رسالة شكر بعد المقابلة",
"en":"Thank-you email after an interview"
},
"summary":{
"ar":"رسالة شكر قصيرة بعد مقابلة أو منحة أو مساعدة.",
"en":"A short thank-you email after an interview, scholarship or help received."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"كتابة وتحرير"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"كتابة وتحرير",
"fields":[
{
"n":"who",
"ar":"لمن؟",
"en":"To whom",
"k":"t"
},
{
"n":"what",
"ar":"على ماذا تشكره؟",
"en":"What you thank them for",
"k":"a"
}
],
"tpl":"Write a short, sincere thank-you email to {who} for: {what}. Keep it under 120 words, warm but professional, with a clear subject line."
},
"position":30
},
{
"kind":"ai",
"slug":"linkedin-summary",
"title":{
"ar":"نبذة الملف المهني",
"en":"Professional profile summary"
},
"summary":{
"ar":"نبذة قصيرة لملفك على منصات التوظيف من معلوماتك.",
"en":"A short summary for your professional profile built from your details."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"مهارات مهنية"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"مهارات مهنية",
"fields":[
{
"n":"field",
"ar":"مجالك",
"en":"Your field",
"k":"t"
},
{
"n":"skills",
"ar":"أهم مهاراتك",
"en":"Key skills",
"k":"t"
},
{
"n":"goal",
"ar":"ما تبحث عنه",
"en":"What you are looking for",
"k":"t"
}
],
"tpl":"Write a 3–4 sentence professional summary for my profile. Field: {field}. Skills: {skills}. Looking for: {goal}. Use first person, plain language and no clichés; do not add achievements I did not state."
},
"position":31
},
{
"kind":"ai",
"slug":"presentation-outline",
"title":{
"ar":"هيكل عرض تقديمي",
"en":"Presentation outline"
},
"summary":{
"ar":"هيكل شرائح لعرض قصير مع ما يُقال في كل شريحة.",
"en":"A slide structure for a short talk with what to say on each slide."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"مهارات مهنية"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"مهارات مهنية",
"fields":[
{
"n":"topic",
"ar":"موضوع العرض",
"en":"Topic",
"k":"t"
},
{
"n":"audience",
"ar":"الجمهور",
"en":"Audience",
"k":"t"
},
{
"n":"minutes",
"ar":"المدة بالدقائق",
"en":"Length in minutes",
"k":"t"
}
],
"tpl":"Create a slide-by-slide outline for a {minutes}-minute presentation on {topic} for {audience}. For each slide give a title, 2–3 bullet points and a speaking note. End with a closing slide and 3 questions the audience might ask."
},
"position":32
},
{
"kind":"ai",
"slug":"explain-simply",
"title":{
"ar":"اشرح لي بتبسيط",
"en":"Explain it simply"
},
"summary":{
"ar":"يشرح لك مفهومًا صعبًا بمستوى تحدّده مع أمثلة.",
"en":"Explains a hard concept at the level you choose, with examples."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"دراسة وتعلّم",
"fields":[
{
"n":"concept",
"ar":"المفهوم",
"en":"Concept",
"k":"t"
},
{
"n":"level",
"ar":"مستواك",
"en":"Your level",
"k":[
"Beginner",
"High school",
"Undergraduate",
"Postgraduate"
]
},
{
"n":"known",
"ar":"ما تعرفه عنه مسبقًا",
"en":"What you already know",
"k":"t"
}
],
"tpl":"Explain {concept} to a {level} student. What I already know: {known}. Use plain language, one everyday analogy and two worked examples. Then ask me 3 questions to check I understood."
},
"position":33
},
{
"kind":"ai",
"slug":"summarize-text",
"title":{
"ar":"لخّص لي النص",
"en":"Summarise my text"
},
"summary":{
"ar":"تلخيص منظّم لنص تلصقه مع أهم النقاط وأسئلة للمراجعة.",
"en":"A structured summary of text you paste, with key points and review questions."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"دراسة وتعلّم",
"fields":[
{
"n":"text",
"ar":"النص",
"en":"Text",
"k":"a"
},
{
"n":"length",
"ar":"الطول المطلوب",
"en":"Wanted length",
"k":[
"5 bullet points",
"One paragraph",
"One page"
]
}
],
"tpl":"Summarise the text below as {length}. Then list 5 key terms with one-line definitions and 3 review questions. Stay faithful to the text; if something is unclear, say so rather than guessing.\n\n{text}"
},
"position":34
},
{
"kind":"ai",
"slug":"flashcards",
"title":{
"ar":"بطاقات مراجعة",
"en":"Flashcards"
},
"summary":{
"ar":"يحوّل مادتك إلى بطاقات سؤال وجواب جاهزة للمراجعة.",
"en":"Turns your material into question-and-answer cards ready for revision."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"دراسة وتعلّم",
"fields":[
{
"n":"topic",
"ar":"الموضوع",
"en":"Topic",
"k":"t"
},
{
"n":"material",
"ar":"المادة أو الملاحظات",
"en":"Material or notes",
"k":"a"
},
{
"n":"n",
"ar":"عدد البطاقات",
"en":"Number of cards",
"k":"t"
}
],
"tpl":"Create {n} flashcards on {topic} from the material below. Format each as 'Q: … / A: …'. Cover the most testable ideas and avoid trivia. Use only the material; mark anything you had to assume.\n\n{material}"
},
"position":35
},
{
"kind":"ai",
"slug":"quiz-me",
"title":{
"ar":"اختبرني",
"en":"Quiz me"
},
"summary":{
"ar":"اختبار قصير بأسئلة متنوعة وتصحيح بعد إجابتك.",
"en":"A short quiz with mixed question types, marked after you answer."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"دراسة وتعلّم",
"fields":[
{
"n":"topic",
"ar":"الموضوع",
"en":"Topic",
"k":"t"
},
{
"n":"level",
"ar":"المستوى",
"en":"Level",
"k":"t"
},
{
"n":"n",
"ar":"عدد الأسئلة",
"en":"Number of questions",
"k":"t"
}
],
"tpl":"Quiz me on {topic} at {level} level with {n} questions, one at a time. Mix multiple-choice and short-answer questions. Wait for my answer before revealing the correct one, then explain briefly and adapt the next question to my performance."
},
"position":36
},
{
"kind":"ai",
"slug":"essay-outline",
"title":{
"ar":"مخطِّط مقال",
"en":"Essay outline"
},
"summary":{
"ar":"هيكل مقال من سؤالك مع أفكار لكل فقرة.",
"en":"An essay structure from your question, with ideas for each paragraph."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"دراسة وتعلّم",
"fields":[
{
"n":"question",
"ar":"سؤال المقال",
"en":"Essay question",
"k":"t"
},
{
"n":"words",
"ar":"عدد الكلمات",
"en":"Word count",
"k":"t"
},
{
"n":"thoughts",
"ar":"أفكارك الأولية",
"en":"Your first thoughts",
"k":"a"
}
],
"tpl":"Help me plan an essay of about {words} words on: {question}. My initial thoughts: {thoughts}. Suggest a thesis options list, a paragraph-by-paragraph outline with the point of each paragraph, and counter-arguments to consider. Do not write the essay."
},
"position":37
},
{
"kind":"ai",
"slug":"study-schedule",
"title":{
"ar":"جدول مذاكرة",
"en":"Study schedule"
},
"summary":{
"ar":"جدول أسبوعي يوزّع موادك على أيامك المتاحة.",
"en":"A weekly schedule that spreads your subjects across your available days."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"دراسة وتعلّم",
"fields":[
{
"n":"subjects",
"ar":"المواد",
"en":"Subjects",
"k":"t"
},
{
"n":"hours",
"ar":"ساعات المذاكرة المتاحة يوميًا",
"en":"Study hours available per day",
"k":"t"
},
{
"n":"exam",
"ar":"موعد الاختبار",
"en":"Exam date",
"k":"t"
},
{
"n":"weak",
"ar":"المواد الأضعف",
"en":"Weakest subjects",
"k":"t"
}
],
"tpl":"Build a weekly study schedule for these subjects: {subjects}. Hours per day: {hours}. Exam date: {exam}. Weakest: {weak}. Include short breaks, one revision day a week and a final-week plan. Present it as a table."
},
"position":38
},
{
"kind":"ai",
"slug":"revision-plan",
"title":{
"ar":"خطة مراجعة قبل الاختبار",
"en":"Pre-exam revision plan"
},
"summary":{
"ar":"خطة أيام أخيرة قبل الاختبار بحسب ما تبقّى لك.",
"en":"A last-days plan before the exam based on the time you have left."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"دراسة وتعلّم",
"fields":[
{
"n":"exam",
"ar":"الاختبار",
"en":"Exam",
"k":"t"
},
{
"n":"days",
"ar":"الأيام المتبقية",
"en":"Days left",
"k":"t"
},
{
"n":"topics",
"ar":"الموضوعات المطلوبة",
"en":"Topics to cover",
"k":"a"
}
],
"tpl":"I have {days} days before {exam}. Topics: {topics}. Make a day-by-day revision plan with priorities, practice-question slots and rest. Tell me what to drop first if I run out of time."
},
"position":39
},
{
"kind":"ai",
"slug":"solve-steps",
"title":{
"ar":"افهم خطوات الحل",
"en":"Understand the solution steps"
},
"summary":{
"ar":"اطلب شرح طريقة الحل وتلميحات بدل الإجابة النهائية المباشرة.",
"en":"Ask for the method and hints rather than the bare final answer."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"دراسة وتعلّم",
"fields":[
{
"n":"subject",
"ar":"المادة",
"en":"Subject",
"k":"t"
},
{
"n":"problem",
"ar":"المسألة",
"en":"Problem",
"k":"a"
},
{
"n":"tried",
"ar":"ما جرّبته",
"en":"What you tried",
"k":"a"
}
],
"tpl":"I am studying {subject} and want to understand, not just copy. Here is a problem: {problem}\nWhat I tried: {tried}\nFirst give me a hint only. If I ask, give the next hint, and finally the full worked solution with the reasoning for each step."
},
"position":40
},
{
"kind":"ai",
"slug":"mind-map",
"title":{
"ar":"خريطة ذهنية نصية",
"en":"Text mind map"
},
"summary":{
"ar":"يلخّص موضوعًا في خريطة ذهنية على شكل قائمة متفرعة.",
"en":"Summarises a topic as a branching mind map in list form."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"دراسة وتعلّم",
"fields":[
{
"n":"topic",
"ar":"الموضوع",
"en":"Topic",
"k":"t"
},
{
"n":"material",
"ar":"المادة (اختياري)",
"en":"Material (optional)",
"k":"a"
}
],
"tpl":"Create a text mind map of {topic} as a nested bullet list, with up to 6 main branches and 2–4 sub-points each. Material, if provided: {material}"
},
"position":41
},
{
"kind":"ai",
"slug":"vocab-builder",
"title":{
"ar":"بنّاء المفردات",
"en":"Vocabulary builder"
},
"summary":{
"ar":"قائمة مفردات بأمثلة وتدريب قصير في لغة تتعلمها.",
"en":"A vocabulary list with examples and a short drill in a language you are learning."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"دراسة وتعلّم",
"fields":[
{
"n":"language",
"ar":"اللغة التي تتعلمها",
"en":"Language you are learning",
"k":"t"
},
{
"n":"topic",
"ar":"الموضوع",
"en":"Topic",
"k":"t"
},
{
"n":"level",
"ar":"المستوى",
"en":"Level",
"k":[
"A1",
"A2",
"B1",
"B2",
"C1"
]
}
],
"tpl":"Give me 15 useful {language} words on '{topic}' for CEFR level {level}. For each: the word, pronunciation help, meaning in simple English, and one example sentence. Then give a 5-item fill-in-the-blank drill with answers at the end."
},
"position":42
},
{
"kind":"ai",
"slug":"grammar-explainer",
"title":{
"ar":"شرح قاعدة نحوية",
"en":"Grammar explainer"
},
"summary":{
"ar":"شرح قاعدة لغوية مع أمثلة وأخطاء شائعة وتمارين.",
"en":"A grammar rule explained with examples, common mistakes and exercises."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"دراسة وتعلّم",
"fields":[
{
"n":"language",
"ar":"اللغة",
"en":"Language",
"k":"t"
},
{
"n":"rule",
"ar":"القاعدة",
"en":"Rule or point",
"k":"t"
},
{
"n":"level",
"ar":"المستوى",
"en":"Level",
"k":"t"
}
],
"tpl":"Explain this {language} grammar point at {level} level: {rule}. Give the rule in simple words, 4 examples, 3 common mistakes and 5 practice sentences with answers at the end."
},
"position":43
},
{
"kind":"ai",
"slug":"notes-cleanup",
"title":{
"ar":"ترتيب ملاحظات المحاضرة",
"en":"Clean up lecture notes"
},
"summary":{
"ar":"رتّب ملاحظاتك المبعثرة في عناوين ونقاط واضحة.",
"en":"Turn scattered notes into clear headings and points."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"دراسة وتعلّم",
"fields":[
{
"n":"subject",
"ar":"المادة",
"en":"Subject",
"k":"t"
},
{
"n":"notes",
"ar":"ملاحظاتك",
"en":"Your notes",
"k":"a"
}
],
"tpl":"Organise my lecture notes on {subject} into clear headings and bullet points. Keep my content; flag anything that looks incomplete or contradictory instead of filling it in.\n\n{notes}"
},
"position":44
},
{
"kind":"ai",
"slug":"reading-questions",
"title":{
"ar":"أسئلة فهم المقروء",
"en":"Reading comprehension questions"
},
"summary":{
"ar":"أسئلة متدرجة على نص لتتأكد من فهمك له.",
"en":"Graded questions on a text to check your understanding."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"دراسة وتعلّم",
"fields":[
{
"n":"text",
"ar":"النص",
"en":"Text",
"k":"a"
},
{
"n":"n",
"ar":"عدد الأسئلة",
"en":"Number of questions",
"k":"t"
}
],
"tpl":"Write {n} questions about this text, from simple recall to inference and opinion. Give an answer key with the supporting line from the text.\n\n{text}"
},
"position":45
},
{
"kind":"ai",
"slug":"mock-interview",
"title":{
"ar":"مقابلة تجريبية",
"en":"Mock interview"
},
"summary":{
"ar":"مقابلة تدريبية سؤالًا بسؤال مع تقييم بعد كل إجابة.",
"en":"A practice interview, one question at a time, with feedback after each answer."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"إرشاد وتوجيه"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"إرشاد وتوجيه",
"fields":[
{
"n":"program",
"ar":"المنحة أو البرنامج",
"en":"Scholarship or programme",
"k":"t"
},
{
"n":"level",
"ar":"مستواك",
"en":"Your level",
"k":[
"Bachelor's",
"Master's",
"PhD",
"Language programme"
]
},
{
"n":"focus",
"ar":"ما تريد التدرّب عليه",
"en":"What to practise",
"k":"t"
}
],
"tpl":"Act as an interviewer for {program} ({level}). Ask me one question at a time (8 questions in total) focusing on {focus}. After each answer give short feedback on content, clarity and confidence, then ask the next question. At the end summarise my strengths and 3 improvements."
},
"position":46
},
{
"kind":"ai",
"slug":"major-chooser",
"title":{
"ar":"مساعد اختيار التخصص",
"en":"Major chooser"
},
"summary":{
"ar":"يطرح عليك أسئلة ثم يقترح تخصصات تتأمل فيها.",
"en":"Asks you questions, then suggests majors worth considering."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"إرشاد وتوجيه"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"إرشاد وتوجيه",
"fields":[
{
"n":"interests",
"ar":"اهتماماتك",
"en":"Your interests",
"k":"a"
},
{
"n":"strengths",
"ar":"مواد تتفوق فيها",
"en":"Subjects you are good at",
"k":"t"
},
{
"n":"constraints",
"ar":"قيودك (ميزانية، لغة، بلد)",
"en":"Your constraints (budget, language, country)",
"k":"t"
}
],
"tpl":"Help me think about what to study. Interests: {interests}. Strong subjects: {strengths}. Constraints: {constraints}. Ask me 5 clarifying questions first. After I answer, suggest 5 majors with why they fit, typical subjects studied, and what to check before choosing. Do not guarantee any outcome."
},
"position":47
},
{
"kind":"ai",
"slug":"country-compare",
"title":{
"ar":"مقارنة دولتين للدراسة",
"en":"Compare two study countries"
},
"summary":{
"ar":"إطار مقارنة بين دولتين، وتتحقق أنت من الأرقام من مصادر رسمية.",
"en":"A comparison framework for two countries; you verify the numbers from official sources."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"إرشاد وتوجيه"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"إرشاد وتوجيه",
"fields":[
{
"n":"a",
"ar":"الدولة الأولى",
"en":"First country",
"k":"t"
},
{
"n":"b",
"ar":"الدولة الثانية",
"en":"Second country",
"k":"t"
},
{
"n":"field",
"ar":"التخصص",
"en":"Field",
"k":"t"
},
{
"n":"priority",
"ar":"ما يهمك أكثر",
"en":"What matters most to you",
"k":"t"
}
],
"tpl":"Compare studying {field} in {a} versus {b}. My priority: {priority}. Use a table covering language of instruction, typical costs, scholarship availability, visa considerations, work rights, and recognition of degrees. For every number or rule, say it must be verified on official government or university websites."
},
"position":48
},
{
"kind":"ai",
"slug":"scholarship-search-plan",
"title":{
"ar":"خطة البحث عن منحة",
"en":"Scholarship search plan"
},
"summary":{
"ar":"يقترح كلمات وأماكن بحث منظّمة عن منح تناسبك.",
"en":"Suggests organised keywords and places to search for scholarships that fit you."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"إرشاد وتوجيه"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"إرشاد وتوجيه",
"fields":[
{
"n":"level",
"ar":"المرحلة",
"en":"Level",
"k":[
"Bachelor's",
"Master's",
"PhD",
"Language programme"
]
},
{
"n":"field",
"ar":"التخصص",
"en":"Field",
"k":"t"
},
{
"n":"country",
"ar":"الدولة المفضلة",
"en":"Preferred country",
"k":"t"
},
{
"n":"profile",
"ar":"نبذة عن ملفك",
"en":"Short profile",
"k":"t"
}
],
"tpl":"I want to find scholarships for {level} in {field}, preferably in {country}. Profile: {profile}. Give me a search plan: 10 search phrases, types of funders to look for (government, university, foundation), a weekly routine and a way to record findings. Do not list specific scholarships as facts; I will verify each on the official site."
},
"position":49
},
{
"kind":"ai",
"slug":"application-checklist",
"title":{
"ar":"قائمة تحقق للتقديم",
"en":"Application checklist"
},
"summary":{
"ar":"قائمة بالوثائق والخطوات مرتبة زمنيًا لتقديمك.",
"en":"A time-ordered list of documents and steps for your application."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"إرشاد وتوجيه"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"إرشاد وتوجيه",
"fields":[
{
"n":"program",
"ar":"البرنامج والدولة",
"en":"Programme and country",
"k":"t"
},
{
"n":"deadline",
"ar":"الموعد",
"en":"Deadline",
"k":"t"
},
{
"n":"have",
"ar":"ما جهّزته",
"en":"What you already have",
"k":"t"
}
],
"tpl":"Make an application checklist for {program} with the deadline {deadline}. Already done: {have}. Group tasks (documents, language tests, translations/attestation, letters, forms, fees), order them by when to start, and mark which ones usually take weeks. Remind me to confirm the exact list on the official site."
},
"position":50
},
{
"kind":"ai",
"slug":"budget-plan",
"title":{
"ar":"خطة ميزانية الطالب",
"en":"Student budget plan"
},
"summary":{
"ar":"ميزانية شهرية مقترحة بناءً على أرقامك.",
"en":"A suggested monthly budget based on your figures."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"إرشاد وتوجيه"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"إرشاد وتوجيه",
"fields":[
{
"n":"income",
"ar":"دخلك الشهري (منحة أو أسرة)",
"en":"Monthly income (stipend or family)",
"k":"t"
},
{
"n":"costs",
"ar":"مصاريفك المعروفة",
"en":"Known costs",
"k":"a"
},
{
"n":"city",
"ar":"المدينة",
"en":"City",
"k":"t"
}
],
"tpl":"Build a monthly student budget. Income: {income}. Known costs: {costs}. City: {city}. Organise it into needs, wants and savings, flag categories I may have forgotten (e.g. insurance, documents, winter clothes), and suggest three ways to reduce costs. Use my numbers only."
},
"position":51
},
{
"kind":"ai",
"slug":"decision-matrix",
"title":{
"ar":"مصفوفة قرار",
"en":"Decision matrix"
},
"summary":{
"ar":"قارن خيارات (جامعات أو منح) بمعايير ووزن لكل معيار.",
"en":"Compare options (universities or scholarships) using weighted criteria."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"إرشاد وتوجيه"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"إرشاد وتوجيه",
"fields":[
{
"n":"options",
"ar":"الخيارات",
"en":"Options",
"k":"a"
},
{
"n":"criteria",
"ar":"معاييرك",
"en":"Your criteria",
"k":"a"
}
],
"tpl":"Help me choose between these options: {options}. My criteria: {criteria}. Ask me to weight each criterion 1–5, score each option 1–5 from the facts I give, and show a weighted-score table. Make clear which scores depend on information I still need to verify."
},
"position":52
},
{
"kind":"ai",
"slug":"career-paths",
"title":{
"ar":"مسارات مهنية محتملة",
"en":"Possible career paths"
},
"summary":{
"ar":"يعرض مسارات مهنية مرتبطة بتخصصك وما يلزم لكل منها.",
"en":"Shows career paths linked to your major and what each requires."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"إرشاد وتوجيه"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"إرشاد وتوجيه",
"fields":[
{
"n":"major",
"ar":"تخصصك",
"en":"Your major",
"k":"t"
},
{
"n":"interests",
"ar":"اهتماماتك",
"en":"Your interests",
"k":"t"
}
],
"tpl":"List 6 career paths for someone studying {major} with these interests: {interests}. For each give typical roles, skills to build while studying and one way to get experience as a student. Do not promise salaries or job availability."
},
"position":53
},
{
"kind":"ai",
"slug":"cultural-prep",
"title":{
"ar":"استعداد ثقافي قبل السفر",
"en":"Cultural preparation"
},
"summary":{
"ar":"نقاط تساعدك على التأقلم قبل السفر للدراسة.",
"en":"Points to help you adapt before travelling to study."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"إرشاد وتوجيه"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"إرشاد وتوجيه",
"fields":[
{
"n":"country",
"ar":"الدولة",
"en":"Country",
"k":"t"
},
{
"n":"worries",
"ar":"مخاوفك",
"en":"Your worries",
"k":"a"
}
],
"tpl":"I am going to study in {country}. My worries: {worries}. Give practical preparation tips: daily life, communication norms, food, weather, finding housing, making friends, and common first-month mistakes. Say when information may be outdated."
},
"position":54
},
{
"kind":"ai",
"slug":"embassy-questions",
"title":{
"ar":"أسئلة قبل مراجعة السفارة",
"en":"Questions before the embassy visit"
},
"summary":{
"ar":"قائمة أسئلة وأوراق تتحقق منها قبل إجراءات التأشيرة.",
"en":"A list of questions and papers to check before visa steps."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"إرشاد وتوجيه"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"إرشاد وتوجيه",
"fields":[
{
"n":"country",
"ar":"الدولة",
"en":"Country",
"k":"t"
},
{
"n":"purpose",
"ar":"الغرض",
"en":"Purpose (e.g. study visa)",
"k":"t"
}
],
"tpl":"I will apply for a {purpose} for {country}. Prepare a list of questions to ask the embassy or visa centre, documents people usually need to check, and common reasons for delays. Remind me this is not legal advice and to follow only the official embassy instructions."
},
"position":55
},
{
"kind":"ai",
"slug":"weakness-framing",
"title":{
"ar":"كيف أعرض نقطة ضعفي بصدق",
"en":"Present a weakness honestly"
},
"summary":{
"ar":"اقتراحات لشرح درجة منخفضة أو فجوة دراسية بصدق وبشكل بنّاء.",
"en":"Ideas for explaining a low grade or a gap year honestly and constructively."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"إرشاد وتوجيه"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"إرشاد وتوجيه",
"fields":[
{
"n":"issue",
"ar":"الموضوع (معدل، فجوة…)",
"en":"The issue (low grade, gap…)",
"k":"t"
},
{
"n":"context",
"ar":"السياق الحقيقي",
"en":"The real context",
"k":"a"
},
{
"n":"learned",
"ar":"ما تغيّر بعدها",
"en":"What changed afterwards",
"k":"a"
}
],
"tpl":"Help me explain this honestly in an application: {issue}. Context: {context}. What I did afterwards: {learned}. Suggest a short, factual, non-defensive way to present it, and what not to say. Do not invent excuses or achievements."
},
"position":56
},
{
"kind":"ai",
"slug":"action-plan-30",
"title":{
"ar":"خطة 30 يومًا لهدف",
"en":"30-day action plan"
},
"summary":{
"ar":"يحوّل هدفك إلى خطة أسبوعية بمهام صغيرة.",
"en":"Turns your goal into a weekly plan of small tasks."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"إرشاد وتوجيه"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"إرشاد وتوجيه",
"fields":[
{
"n":"goal",
"ar":"هدفك",
"en":"Your goal",
"k":"t"
},
{
"n":"hours",
"ar":"الساعات المتاحة أسبوعيًا",
"en":"Hours available per week",
"k":"t"
}
],
"tpl":"Turn this goal into a 30-day plan: {goal}. I have {hours} hours per week. Give weekly themes, 3–5 small tasks per week, a way to track progress and what to do if I fall behind."
},
"position":57
},
{
"kind":"ai",
"slug":"research-question",
"title":{
"ar":"صقل سؤال البحث",
"en":"Refine a research question"
},
"summary":{
"ar":"يساعدك على تضييق سؤالك البحثي وجعله قابلًا للدراسة.",
"en":"Helps narrow your research question and make it answerable."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"بحث علمي"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"بحث علمي",
"fields":[
{
"n":"topic",
"ar":"الموضوع العام",
"en":"General topic",
"k":"t"
},
{
"n":"question",
"ar":"سؤالك الحالي",
"en":"Your current question",
"k":"a"
},
{
"n":"field",
"ar":"المجال",
"en":"Field",
"k":"t"
}
],
"tpl":"Help me refine this research question in {field}. Topic: {topic}. Current question: {question}. Point out what is too broad or vague, suggest 3 sharper versions, and for each say what data or evidence would be needed to answer it."
},
"position":58
},
{
"kind":"ai",
"slug":"search-keywords",
"title":{
"ar":"كلمات البحث في الأدبيات",
"en":"Literature search keywords"
},
"summary":{
"ar":"كلمات ومرادفات ومعادلات بحث لقواعد البيانات الأكاديمية.",
"en":"Keywords, synonyms and search strings for academic databases."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"بحث علمي"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"بحث علمي",
"fields":[
{
"n":"topic",
"ar":"الموضوع",
"en":"Topic",
"k":"t"
},
{
"n":"db",
"ar":"قاعدة البيانات",
"en":"Database",
"k":"t"
}
],
"tpl":"Create a literature-search plan for {topic} to use in {db}: main concepts, synonyms and related terms for each, 3 Boolean search strings from broad to narrow, and inclusion/exclusion criteria. Do not cite specific papers."
},
"position":59
},
{
"kind":"ai",
"slug":"method-chooser",
"title":{
"ar":"اختيار منهج البحث",
"en":"Choose a research method"
},
"summary":{
"ar":"يشرح خيارات المنهج المناسبة لسؤالك ومحدداتها.",
"en":"Explains the research methods that suit your question, and their limits."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"بحث علمي"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"بحث علمي",
"fields":[
{
"n":"question",
"ar":"سؤال البحث",
"en":"Research question",
"k":"t"
},
{
"n":"data",
"ar":"البيانات المتاحة لك",
"en":"Data you can access",
"k":"t"
}
],
"tpl":"Given this research question: {question} and the data I can access: {data}, compare 3 suitable research methods. For each give strengths, limitations, sample-size considerations and ethical issues. Recommend one and explain why."
},
"position":60
},
{
"kind":"ai",
"slug":"abstract-writer",
"title":{
"ar":"مسوّدة ملخص بحث",
"en":"Abstract draft"
},
"summary":{
"ar":"مسوّدة ملخص من نقاطك أنت: خلفية، منهج، نتائج، خلاصة.",
"en":"An abstract draft from your own points: background, method, results, conclusion."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"بحث علمي"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"بحث علمي",
"fields":[
{
"n":"title",
"ar":"عنوان البحث",
"en":"Title",
"k":"t"
},
{
"n":"points",
"ar":"نقاطك الأساسية",
"en":"Your key points",
"k":"a"
},
{
"n":"words",
"ar":"الحد الأقصى للكلمات",
"en":"Maximum words",
"k":"t"
}
],
"tpl":"Draft an abstract of at most {words} words for '{title}' from these points only: {points}. Use the structure background, aim, method, results, conclusion. If a result is missing, write [missing] rather than inventing one."
},
"position":61
},
{
"kind":"ai",
"slug":"paper-critique",
"title":{
"ar":"قراءة نقدية لبحث",
"en":"Critical reading of a paper"
},
"summary":{
"ar":"أسئلة لتقرأ ورقة علمية بعين ناقدة.",
"en":"Questions to read a research paper critically."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"بحث علمي"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"بحث علمي",
"fields":[
{
"n":"summary",
"ar":"ملخص الورقة أو مقتطفات منها",
"en":"Paper summary or excerpts",
"k":"a"
}
],
"tpl":"Help me read this paper critically. Based on my summary below, list questions about the research question, sample, method, measurement, results and conclusions, plus likely limitations and alternative explanations. Do not assume details that are not in the summary.\n\n{summary}"
},
"position":62
},
{
"kind":"ai",
"slug":"citation-format",
"title":{
"ar":"تنسيق المراجع",
"en":"Format references"
},
"summary":{
"ar":"نسّق مراجعك التي تعطيها له بأسلوب كتابة محدد.",
"en":"Format the references you give it in a chosen citation style."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"بحث علمي"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"بحث علمي",
"fields":[
{
"n":"style",
"ar":"الأسلوب",
"en":"Style",
"k":[
"APA 7",
"MLA 9",
"Chicago",
"IEEE",
"Harvard"
]
},
{
"n":"refs",
"ar":"مراجعك",
"en":"Your references",
"k":"a"
}
],
"tpl":"Format the following references in {style}. Use only the details I give; if a required element is missing (e.g. year, publisher), mark it as [missing] instead of guessing.\n\n{refs}"
},
"position":63
},
{
"kind":"ai",
"slug":"thesis-planner",
"title":{
"ar":"مخطِّط فصول الرسالة",
"en":"Thesis chapter planner"
},
"summary":{
"ar":"جدول زمني لفصول الرسالة بحسب مدّتك.",
"en":"A timeline for thesis chapters based on your time."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":null,
"tags":[
"قالب أوامر",
"بحث علمي"
],
"meta":{
"asof":"2026-12",
"type":"prompt",
"cat":"بحث علمي",
"fields":[
{
"n":"months",
"ar":"الأشهر المتبقية",
"en":"Months left",
"k":"t"
},
{
"n":"stage",
"ar":"مرحلتك الحالية",
"en":"Your current stage",
"k":"t"
}
],
"tpl":"Plan my thesis writing: {months} months left, current stage: {stage}. Give a chapter-by-chapter schedule with monthly milestones, buffer time for supervisor feedback, and a weekly writing routine."
},
"position":64
},
{
"kind":"ai",
"slug":"chatgpt",
"title":{
"ar":"ChatGPT",
"en":"ChatGPT"
},
"summary":{
"ar":"مساعد محادثة عام من OpenAI للشرح والكتابة والتلخيص والبرمجة.",
"en":"A general chat assistant from OpenAI for explaining, writing, summarising and coding."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://chatgpt.com",
"tags":[
"أداة خارجية",
"مساعدات ذكاء عام"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"مساعدات ذكاء عام",
"sources":[
"https://chatgpt.com"
],
"price":"freemium"
},
"position":65
},
{
"kind":"ai",
"slug":"gemini",
"title":{
"ar":"Gemini",
"en":"Gemini"
},
"summary":{
"ar":"مساعد جوجل للذكاء الاصطناعي، مرتبط بخدمات جوجل.",
"en":"Google's AI assistant, connected to Google services."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://gemini.google.com",
"tags":[
"أداة خارجية",
"مساعدات ذكاء عام"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"مساعدات ذكاء عام",
"sources":[
"https://gemini.google.com"
],
"price":"freemium"
},
"position":66
},
{
"kind":"ai",
"slug":"claude",
"title":{
"ar":"Claude",
"en":"Claude"
},
"summary":{
"ar":"مساعد من Anthropic للكتابة والتحليل وقراءة المستندات الطويلة.",
"en":"An assistant from Anthropic for writing, analysis and reading long documents."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://claude.ai",
"tags":[
"أداة خارجية",
"مساعدات ذكاء عام"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"مساعدات ذكاء عام",
"sources":[
"https://claude.ai"
],
"price":"freemium"
},
"position":67
},
{
"kind":"ai",
"slug":"copilot",
"title":{
"ar":"Microsoft Copilot",
"en":"Microsoft Copilot"
},
"summary":{
"ar":"مساعد مايكروسوفت للذكاء الاصطناعي، مدمج مع Edge وWindows وOffice.",
"en":"Microsoft's AI assistant, integrated with Edge, Windows and Office."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://copilot.microsoft.com",
"tags":[
"أداة خارجية",
"مساعدات ذكاء عام"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"مساعدات ذكاء عام",
"sources":[
"https://copilot.microsoft.com"
],
"price":"freemium"
},
"position":68
},
{
"kind":"ai",
"slug":"perplexity",
"title":{
"ar":"Perplexity",
"en":"Perplexity"
},
"summary":{
"ar":"محرك إجابات يلخّص نتائج البحث مع ذكر المصادر.",
"en":"An answer engine that summarises search results and shows its sources."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.perplexity.ai",
"tags":[
"أداة خارجية",
"مساعدات ذكاء عام"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"مساعدات ذكاء عام",
"sources":[
"https://www.perplexity.ai"
],
"price":"freemium"
},
"position":69
},
{
"kind":"ai",
"slug":"deepseek",
"title":{
"ar":"DeepSeek",
"en":"DeepSeek"
},
"summary":{
"ar":"مساعد صيني للمحادثة والاستدلال والبرمجة.",
"en":"A Chinese assistant for chat, reasoning and coding."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://chat.deepseek.com",
"tags":[
"أداة خارجية",
"مساعدات ذكاء عام"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"مساعدات ذكاء عام",
"sources":[
"https://chat.deepseek.com"
]
},
"position":70
},
{
"kind":"ai",
"slug":"kimi",
"title":{
"ar":"Kimi",
"en":"Kimi"
},
"summary":{
"ar":"مساعد صيني من Moonshot AI يشتهر بقراءة المستندات الطويلة.",
"en":"A Chinese assistant from Moonshot AI known for reading long documents."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.kimi.com",
"tags":[
"أداة خارجية",
"مساعدات ذكاء عام"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"مساعدات ذكاء عام",
"sources":[
"https://www.kimi.com"
]
},
"position":71
},
{
"kind":"ai",
"slug":"qwen",
"title":{
"ar":"Qwen (Tongyi Qianwen)",
"en":"Qwen (Tongyi Qianwen)"
},
"summary":{
"ar":"مساعد من علي بابا للمحادثة والكتابة والبرمجة.",
"en":"Alibaba's assistant for chat, writing and coding."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://chat.qwen.ai",
"tags":[
"أداة خارجية",
"مساعدات ذكاء عام"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"مساعدات ذكاء عام",
"sources":[
"https://chat.qwen.ai"
]
},
"position":72
},
{
"kind":"ai",
"slug":"grok",
"title":{
"ar":"Grok",
"en":"Grok"
},
"summary":{
"ar":"مساعد ذكاء اصطناعي من xAI.",
"en":"An AI assistant from xAI."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://grok.com",
"tags":[
"أداة خارجية",
"مساعدات ذكاء عام"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"مساعدات ذكاء عام",
"sources":[
"https://grok.com"
]
},
"position":73
},
{
"kind":"ai",
"slug":"le-chat",
"title":{
"ar":"Le Chat (Mistral)",
"en":"Le Chat (Mistral)"
},
"summary":{
"ar":"مساعد من شركة Mistral الفرنسية.",
"en":"An assistant from the French company Mistral."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://chat.mistral.ai",
"tags":[
"أداة خارجية",
"مساعدات ذكاء عام"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"مساعدات ذكاء عام",
"sources":[
"https://chat.mistral.ai"
]
},
"position":74
},
{
"kind":"ai",
"slug":"meta-ai",
"title":{
"ar":"Meta AI",
"en":"Meta AI"
},
"summary":{
"ar":"مساعد ميتا للذكاء الاصطناعي.",
"en":"Meta's AI assistant."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.meta.ai",
"tags":[
"أداة خارجية",
"مساعدات ذكاء عام"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"مساعدات ذكاء عام",
"sources":[
"https://www.meta.ai"
]
},
"position":75
},
{
"kind":"ai",
"slug":"poe",
"title":{
"ar":"Poe",
"en":"Poe"
},
"summary":{
"ar":"منصة تجمع عدة نماذج ومساعدين في مكان واحد.",
"en":"A platform that gathers several models and assistants in one place."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://poe.com",
"tags":[
"أداة خارجية",
"مساعدات ذكاء عام"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"مساعدات ذكاء عام",
"sources":[
"https://poe.com"
]
},
"position":76
},
{
"kind":"ai",
"slug":"notebooklm",
"title":{
"ar":"NotebookLM",
"en":"NotebookLM"
},
"summary":{
"ar":"ارفع مصادرك (ملفات ومقالات) واسأل عنها واحصل على ملخصات مبنية عليها.",
"en":"Upload your sources (files, articles), ask about them and get summaries grounded in them."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://notebooklm.google",
"tags":[
"أداة خارجية",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"دراسة وتعلّم",
"sources":[
"https://notebooklm.google"
]
},
"position":77
},
{
"kind":"ai",
"slug":"quizlet",
"title":{
"ar":"Quizlet",
"en":"Quizlet"
},
"summary":{
"ar":"بطاقات مراجعة واختبارات قصيرة، مع أدوات مساعدة بالذكاء الاصطناعي.",
"en":"Flashcards and practice quizzes, with AI-assisted tools."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://quizlet.com",
"tags":[
"أداة خارجية",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"دراسة وتعلّم",
"sources":[
"https://quizlet.com"
],
"price":"freemium"
},
"position":78
},
{
"kind":"ai",
"slug":"khanmigo",
"title":{
"ar":"Khanmigo",
"en":"Khanmigo"
},
"summary":{
"ar":"مساعد تعليمي من خان أكاديمي يرشدك بالأسئلة بدل إعطاء الإجابة مباشرة.",
"en":"Khan Academy's tutoring assistant that guides you with questions rather than giving answers outright."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.khanmigo.ai",
"tags":[
"أداة خارجية",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"دراسة وتعلّم",
"sources":[
"https://www.khanmigo.ai"
]
},
"position":79
},
{
"kind":"ai",
"slug":"photomath",
"title":{
"ar":"Photomath",
"en":"Photomath"
},
"summary":{
"ar":"صوّر مسألة رياضيات لتظهر لك طريقة حلّها.",
"en":"Scan a maths problem to see how it is solved."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://photomath.com",
"tags":[
"أداة خارجية",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"دراسة وتعلّم",
"sources":[
"https://photomath.com"
],
"price":"freemium"
},
"position":80
},
{
"kind":"ai",
"slug":"wolframalpha",
"title":{
"ar":"Wolfram|Alpha",
"en":"Wolfram|Alpha"
},
"summary":{
"ar":"محرك معرفة حسابي لمسائل الرياضيات والعلوم والتحويلات.",
"en":"A computational knowledge engine for maths, science and conversions."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.wolframalpha.com",
"tags":[
"أداة خارجية",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"دراسة وتعلّم",
"sources":[
"https://www.wolframalpha.com"
],
"price":"freemium"
},
"position":81
},
{
"kind":"ai",
"slug":"desmos",
"title":{
"ar":"Desmos",
"en":"Desmos"
},
"summary":{
"ar":"آلة حاسبة بيانية وأدوات رياضية تفاعلية.",
"en":"A graphing calculator and interactive maths tools."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.desmos.com",
"tags":[
"أداة خارجية",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"دراسة وتعلّم",
"sources":[
"https://www.desmos.com"
],
"price":"free"
},
"position":82
},
{
"kind":"ai",
"slug":"geogebra",
"title":{
"ar":"GeoGebra",
"en":"GeoGebra"
},
"summary":{
"ar":"رياضيات تفاعلية: هندسة وجبر ورسوم بيانية.",
"en":"Interactive maths: geometry, algebra and graphs."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.geogebra.org",
"tags":[
"أداة خارجية",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"دراسة وتعلّم",
"sources":[
"https://www.geogebra.org"
],
"price":"free"
},
"position":83
},
{
"kind":"ai",
"slug":"symbolab",
"title":{
"ar":"Symbolab",
"en":"Symbolab"
},
"summary":{
"ar":"حاسبة تعرض خطوات حل المعادلات والتفاضل والتكامل.",
"en":"A calculator showing steps for equations, derivatives and integrals."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.symbolab.com",
"tags":[
"أداة خارجية",
"دراسة وتعلّم"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"دراسة وتعلّم",
"sources":[
"https://www.symbolab.com"
],
"price":"freemium"
},
"position":84
},
{
"kind":"ai",
"slug":"duolingo",
"title":{
"ar":"Duolingo",
"en":"Duolingo"
},
"summary":{
"ar":"تعلّم لغات عبر دروس قصيرة تفاعلية.",
"en":"Learn languages through short interactive lessons."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.duolingo.com",
"tags":[
"أداة خارجية",
"تعلّم اللغات"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"تعلّم اللغات",
"sources":[
"https://www.duolingo.com"
],
"price":"freemium"
},
"position":85
},
{
"kind":"ai",
"slug":"speak",
"title":{
"ar":"Speak",
"en":"Speak"
},
"summary":{
"ar":"تدرّب على المحادثة بالإنجليزية مع مدرّب ذكي.",
"en":"Practise spoken English with an AI tutor."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.speak.com",
"tags":[
"أداة خارجية",
"تعلّم اللغات"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"تعلّم اللغات",
"sources":[
"https://www.speak.com"
]
},
"position":86
},
{
"kind":"ai",
"slug":"elsa-speak",
"title":{
"ar":"ELSA Speak",
"en":"ELSA Speak"
},
"summary":{
"ar":"تدريب على النطق الإنجليزي مع تقييم لنطقك.",
"en":"English pronunciation practice with feedback on how you speak."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://elsaspeak.com",
"tags":[
"أداة خارجية",
"تعلّم اللغات"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"تعلّم اللغات",
"sources":[
"https://elsaspeak.com"
]
},
"position":87
},
{
"kind":"ai",
"slug":"grammarly",
"title":{
"ar":"Grammarly",
"en":"Grammarly"
},
"summary":{
"ar":"تدقيق إملائي ونحوي واقتراحات أسلوبية للإنجليزية.",
"en":"Spelling and grammar checks and style suggestions for English."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.grammarly.com",
"tags":[
"أداة خارجية",
"كتابة وترجمة"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"كتابة وترجمة",
"sources":[
"https://www.grammarly.com"
],
"price":"freemium"
},
"position":88
},
{
"kind":"ai",
"slug":"quillbot",
"title":{
"ar":"QuillBot",
"en":"QuillBot"
},
"summary":{
"ar":"إعادة صياغة وتلخيص وتدقيق. استخدمه على نصك أنت وبنزاهة أكاديمية.",
"en":"Paraphrasing, summarising and grammar checking. Use it on your own text and with academic integrity."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://quillbot.com",
"tags":[
"أداة خارجية",
"كتابة وترجمة"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"كتابة وترجمة",
"sources":[
"https://quillbot.com"
],
"price":"freemium"
},
"position":89
},
{
"kind":"ai",
"slug":"deepl",
"title":{
"ar":"DeepL",
"en":"DeepL"
},
"summary":{
"ar":"مترجم يشتهر بجودة الترجمة بين لغات أوروبية وغيرها.",
"en":"A translator known for quality translation between European and other languages."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.deepl.com",
"tags":[
"أداة خارجية",
"كتابة وترجمة"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"كتابة وترجمة",
"sources":[
"https://www.deepl.com"
],
"price":"freemium"
},
"position":90
},
{
"kind":"ai",
"slug":"languagetool",
"title":{
"ar":"LanguageTool",
"en":"LanguageTool"
},
"summary":{
"ar":"مدقّق نحوي يدعم عدة لغات بينها العربية والإنجليزية.",
"en":"A grammar checker supporting several languages, including Arabic and English."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://languagetool.org",
"tags":[
"أداة خارجية",
"كتابة وترجمة"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"كتابة وترجمة",
"sources":[
"https://languagetool.org"
],
"price":"freemium"
},
"position":91
},
{
"kind":"ai",
"slug":"google-translate",
"title":{
"ar":"Google Translate",
"en":"Google Translate"
},
"summary":{
"ar":"ترجمة نصوص ومواقع وصور بعشرات اللغات.",
"en":"Translate text, websites and images in dozens of languages."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://translate.google.com",
"tags":[
"أداة خارجية",
"كتابة وترجمة"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"كتابة وترجمة",
"sources":[
"https://translate.google.com"
],
"price":"free"
},
"position":92
},
{
"kind":"ai",
"slug":"youdao",
"title":{
"ar":"Youdao Translate (有道翻译)",
"en":"Youdao Translate (有道翻译)"
},
"summary":{
"ar":"مترجم صيني مفيد للصينية والإنجليزية.",
"en":"A Chinese translator, useful for Chinese and English."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://fanyi.youdao.com",
"tags":[
"أداة خارجية",
"كتابة وترجمة"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"كتابة وترجمة",
"sources":[
"https://fanyi.youdao.com"
]
},
"position":93
},
{
"kind":"ai",
"slug":"baidu-translate",
"title":{
"ar":"Baidu Translate (百度翻译)",
"en":"Baidu Translate (百度翻译)"
},
"summary":{
"ar":"مترجم صيني من بايدو يدعم الصينية ولغات أخرى.",
"en":"Baidu's Chinese translator supporting Chinese and other languages."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://fanyi.baidu.com",
"tags":[
"أداة خارجية",
"كتابة وترجمة"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"كتابة وترجمة",
"sources":[
"https://fanyi.baidu.com"
]
},
"position":94
},
{
"kind":"ai",
"slug":"yandex-translate",
"title":{
"ar":"Yandex Translate",
"en":"Yandex Translate"
},
"summary":{
"ar":"مترجم من ياندكس مفيد خصوصًا للروسية.",
"en":"Yandex's translator, especially useful for Russian."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://translate.yandex.com",
"tags":[
"أداة خارجية",
"كتابة وترجمة"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"كتابة وترجمة",
"sources":[
"https://translate.yandex.com"
]
},
"position":95
},
{
"kind":"ai",
"slug":"wordtune",
"title":{
"ar":"Wordtune",
"en":"Wordtune"
},
"summary":{
"ar":"اقتراحات لإعادة صياغة جمل الإنجليزية بنبرات مختلفة.",
"en":"Suggestions for rephrasing English sentences in different tones."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.wordtune.com",
"tags":[
"أداة خارجية",
"كتابة وترجمة"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"كتابة وترجمة",
"sources":[
"https://www.wordtune.com"
]
},
"position":96
},
{
"kind":"ai",
"slug":"paperpal",
"title":{
"ar":"Paperpal",
"en":"Paperpal"
},
"summary":{
"ar":"مساعد كتابة أكاديمية يدقّق ويقترح تحسينات لأبحاثك.",
"en":"An academic writing assistant that checks and suggests improvements to your papers."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://paperpal.com",
"tags":[
"أداة خارجية",
"كتابة وترجمة"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"كتابة وترجمة",
"sources":[
"https://paperpal.com"
]
},
"position":97
},
{
"kind":"ai",
"slug":"writefull",
"title":{
"ar":"Writefull",
"en":"Writefull"
},
"summary":{
"ar":"أدوات لغة أكاديمية للباحثين، منها مراجعة الصياغة.",
"en":"Academic language tools for researchers, including wording review."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.writefull.com",
"tags":[
"أداة خارجية",
"كتابة وترجمة"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"كتابة وترجمة",
"sources":[
"https://www.writefull.com"
]
},
"position":98
},
{
"kind":"ai",
"slug":"elicit",
"title":{
"ar":"Elicit",
"en":"Elicit"
},
"summary":{
"ar":"يساعد في البحث عن الأوراق العلمية واستخلاص معلومات منها.",
"en":"Helps find research papers and extract information from them."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://elicit.com",
"tags":[
"أداة خارجية",
"بحث علمي"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"بحث علمي",
"sources":[
"https://elicit.com"
],
"price":"freemium"
},
"position":99
},
{
"kind":"ai",
"slug":"consensus",
"title":{
"ar":"Consensus",
"en":"Consensus"
},
"summary":{
"ar":"محرك بحث علمي يعرض ما تقوله الأوراق المنشورة عن سؤالك.",
"en":"An academic search engine showing what published papers say about your question."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://consensus.app",
"tags":[
"أداة خارجية",
"بحث علمي"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"بحث علمي",
"sources":[
"https://consensus.app"
],
"price":"freemium"
},
"position":100
},
{
"kind":"ai",
"slug":"scispace",
"title":{
"ar":"SciSpace",
"en":"SciSpace"
},
"summary":{
"ar":"يساعد في قراءة الأوراق العلمية وفهم مصطلحاتها.",
"en":"Helps you read research papers and understand their terms."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://scispace.com",
"tags":[
"أداة خارجية",
"بحث علمي"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"بحث علمي",
"sources":[
"https://scispace.com"
],
"price":"freemium"
},
"position":101
},
{
"kind":"ai",
"slug":"semantic-scholar",
"title":{
"ar":"Semantic Scholar",
"en":"Semantic Scholar"
},
"summary":{
"ar":"محرك بحث أكاديمي مجاني بملخصات قصيرة للأوراق.",
"en":"A free academic search engine with short paper summaries."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.semanticscholar.org",
"tags":[
"أداة خارجية",
"بحث علمي"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"بحث علمي",
"sources":[
"https://www.semanticscholar.org"
],
"price":"free"
},
"position":102
},
{
"kind":"ai",
"slug":"connected-papers",
"title":{
"ar":"Connected Papers",
"en":"Connected Papers"
},
"summary":{
"ar":"خريطة مرئية للأوراق المرتبطة بورقة تحدّدها.",
"en":"A visual map of papers related to one you choose."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.connectedpapers.com",
"tags":[
"أداة خارجية",
"بحث علمي"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"بحث علمي",
"sources":[
"https://www.connectedpapers.com"
],
"price":"freemium"
},
"position":103
},
{
"kind":"ai",
"slug":"researchrabbit",
"title":{
"ar":"ResearchRabbit",
"en":"ResearchRabbit"
},
"summary":{
"ar":"يكتشف أوراقًا وباحثين مرتبطين بمجموعتك البحثية.",
"en":"Discovers papers and authors related to your collection."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.researchrabbitapp.com",
"tags":[
"أداة خارجية",
"بحث علمي"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"بحث علمي",
"sources":[
"https://www.researchrabbitapp.com"
]
},
"position":104
},
{
"kind":"ai",
"slug":"canva",
"title":{
"ar":"Canva",
"en":"Canva"
},
"summary":{
"ar":"تصميم عروض وملصقات وسير ذاتية، مع أدوات ذكاء اصطناعي مدمجة.",
"en":"Design presentations, posters and CVs, with built-in AI tools."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.canva.com",
"tags":[
"أداة خارجية",
"عروض وتصميم"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"عروض وتصميم",
"sources":[
"https://www.canva.com"
],
"price":"freemium"
},
"position":105
},
{
"kind":"ai",
"slug":"gamma",
"title":{
"ar":"Gamma",
"en":"Gamma"
},
"summary":{
"ar":"ينشئ عروضًا ووثائق من وصف نصي تعدّله بعد ذلك.",
"en":"Creates presentations and documents from a text prompt that you then edit."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://gamma.app",
"tags":[
"أداة خارجية",
"عروض وتصميم"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"عروض وتصميم",
"sources":[
"https://gamma.app"
],
"price":"freemium"
},
"position":106
},
{
"kind":"ai",
"slug":"beautiful-ai",
"title":{
"ar":"Beautiful.ai",
"en":"Beautiful.ai"
},
"summary":{
"ar":"قوالب عروض تنسّق شرائحك تلقائيًا.",
"en":"Presentation templates that format your slides automatically."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.beautiful.ai",
"tags":[
"أداة خارجية",
"عروض وتصميم"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"عروض وتصميم",
"sources":[
"https://www.beautiful.ai"
]
},
"position":107
},
{
"kind":"ai",
"slug":"ms-designer",
"title":{
"ar":"Microsoft Designer",
"en":"Microsoft Designer"
},
"summary":{
"ar":"تصميم صور ومنشورات بوصف نصي.",
"en":"Design images and posts from a text description."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://designer.microsoft.com",
"tags":[
"أداة خارجية",
"عروض وتصميم"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"عروض وتصميم",
"sources":[
"https://designer.microsoft.com"
]
},
"position":108
},
{
"kind":"ai",
"slug":"napkin",
"title":{
"ar":"Napkin",
"en":"Napkin"
},
"summary":{
"ar":"يحوّل نصك إلى رسوم ومخططات توضيحية.",
"en":"Turns your text into diagrams and visuals."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.napkin.ai",
"tags":[
"أداة خارجية",
"عروض وتصميم"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"عروض وتصميم",
"sources":[
"https://www.napkin.ai"
]
},
"position":109
},
{
"kind":"ai",
"slug":"otter",
"title":{
"ar":"Otter.ai",
"en":"Otter.ai"
},
"summary":{
"ar":"تفريغ نصي للمحاضرات والاجتماعات الصوتية بالإنجليزية.",
"en":"Transcription of lectures and meetings, mainly in English."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://otter.ai",
"tags":[
"أداة خارجية",
"إنتاجية وصوت"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"إنتاجية وصوت",
"sources":[
"https://otter.ai"
],
"price":"freemium"
},
"position":110
},
{
"kind":"ai",
"slug":"notion",
"title":{
"ar":"Notion",
"en":"Notion"
},
"summary":{
"ar":"مساحة لتنظيم ملاحظاتك ومهامك مع ميزات ذكاء اصطناعي.",
"en":"A workspace for notes and tasks with AI features."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.notion.com",
"tags":[
"أداة خارجية",
"إنتاجية وصوت"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"إنتاجية وصوت",
"sources":[
"https://www.notion.com"
],
"price":"freemium"
},
"position":111
},
{
"kind":"ai",
"slug":"elevenlabs",
"title":{
"ar":"ElevenLabs",
"en":"ElevenLabs"
},
"summary":{
"ar":"تحويل النص إلى كلام بأصوات طبيعية.",
"en":"Turns text into speech with natural voices."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://elevenlabs.io",
"tags":[
"أداة خارجية",
"إنتاجية وصوت"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"إنتاجية وصوت",
"sources":[
"https://elevenlabs.io"
]
},
"position":112
},
{
"kind":"ai",
"slug":"github-copilot",
"title":{
"ar":"GitHub Copilot",
"en":"GitHub Copilot"
},
"summary":{
"ar":"مساعد برمجة يقترح الشيفرة داخل بيئة التطوير.",
"en":"A coding assistant that suggests code inside your editor."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://github.com/features/copilot",
"tags":[
"أداة خارجية",
"برمجة وبيانات"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"برمجة وبيانات",
"sources":[
"https://github.com/features/copilot"
]
},
"position":113
},
{
"kind":"ai",
"slug":"google-ai-studio",
"title":{
"ar":"Google AI Studio",
"en":"Google AI Studio"
},
"summary":{
"ar":"جرّب نماذج Gemini وابنِ عليها أوامر وتطبيقات صغيرة.",
"en":"Try Gemini models and build prompts and small apps on them."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://aistudio.google.com",
"tags":[
"أداة خارجية",
"برمجة وبيانات"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"برمجة وبيانات",
"sources":[
"https://aistudio.google.com"
]
},
"position":114
},
{
"kind":"ai",
"slug":"colab",
"title":{
"ar":"Google Colab",
"en":"Google Colab"
},
"summary":{
"ar":"دفاتر Python على الإنترنت بلا تثبيت، ومناسبة لتعلّم البيانات.",
"en":"Python notebooks in the browser with no installation, good for learning data."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://colab.research.google.com",
"tags":[
"أداة خارجية",
"برمجة وبيانات"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"برمجة وبيانات",
"sources":[
"https://colab.research.google.com"
],
"price":"freemium"
},
"position":115
},
{
"kind":"ai",
"slug":"huggingface",
"title":{
"ar":"Hugging Face",
"en":"Hugging Face"
},
"summary":{
"ar":"مجتمع ونماذج ومجموعات بيانات مفتوحة للتعلّم الآلي.",
"en":"A community with open models and datasets for machine learning."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://huggingface.co",
"tags":[
"أداة خارجية",
"برمجة وبيانات"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"برمجة وبيانات",
"sources":[
"https://huggingface.co"
],
"price":"freemium"
},
"position":116
},
{
"kind":"ai",
"slug":"kaggle",
"title":{
"ar":"Kaggle",
"en":"Kaggle"
},
"summary":{
"ar":"مسابقات ومجموعات بيانات ودفاتر ودورات قصيرة في علم البيانات.",
"en":"Competitions, datasets, notebooks and short courses in data science."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.kaggle.com",
"tags":[
"أداة خارجية",
"برمجة وبيانات"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"برمجة وبيانات",
"sources":[
"https://www.kaggle.com"
],
"price":"free"
},
"position":117
},
{
"kind":"ai",
"slug":"teal",
"title":{
"ar":"Teal",
"en":"Teal"
},
"summary":{
"ar":"تتبّع طلبات التوظيف وتحسين السيرة الذاتية.",
"en":"Track job applications and improve your CV."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.tealhq.com",
"tags":[
"أداة خارجية",
"مسار مهني"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"مسار مهني",
"sources":[
"https://www.tealhq.com"
]
},
"position":118
},
{
"kind":"ai",
"slug":"kickresume",
"title":{
"ar":"Kickresume",
"en":"Kickresume"
},
"summary":{
"ar":"قوالب سير ذاتية مع مساعدة بالذكاء الاصطناعي.",
"en":"CV templates with AI assistance."
},
"body":null,
"country":null,
"city":null,
"level":null,
"url":"https://www.kickresume.com",
"tags":[
"أداة خارجية",
"مسار مهني"
],
"meta":{
"asof":"2026-12",
"type":"ext",
"cat":"مسار مهني",
"sources":[
"https://www.kickresume.com"
]
},
"position":119
}
];
  R.forEach(function (r) { S.push(r); });
})();
