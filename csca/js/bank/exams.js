/* Registry of exam sessions / papers that bank questions come from.
   kind: 'official'  = paper published as an official CSCA examination paper
         'mock'      = official CSCA mock test
         'recalled'  = questions recalled by candidates after the real exam session
   Each bank question carries src: { k: 'exam', exam: <key>, n: <number in paper> }
   or src: { k: 'trial' } for platform‑written practice questions.            */
window.EXAMS = {
  '2025-12': { kind: 'recalled', date: '2025-12', name: { ar: 'اختبار CSCA — ديسمبر ٢٠٢٥', en: 'CSCA exam — December 2025', zh: 'CSCA 考试 — 2025年12月' },
    note: { ar: 'أسئلة مسترجعة من دورة ديسمبر ٢٠٢٥، أعيدت صياغتها وحُلّت وتُرجمت على المنصة', en: 'Recalled from the December 2025 session; re‑typeset, solved and translated by the platform', zh: '2025年12月考试回忆题，由平台重新排版、解答并翻译' } },
  '2026-01': { kind: 'recalled', date: '2026-01', name: { ar: 'اختبار CSCA — يناير ٢٠٢٦', en: 'CSCA exam — January 2026', zh: 'CSCA 考试 — 2026年1月' },
    note: { ar: 'أسئلة مسترجعة من دورة يناير، أعيدت صياغتها وحُلّت وتُرجمت على المنصة', en: 'Recalled from the January session; re‑typeset, solved and translated by the platform', zh: '1月考试回忆题，由平台重新排版、解答并翻译' } },
  '2026-03': { kind: 'recalled', date: '2026-03-15', name: { ar: 'اختبار CSCA — مارس ٢٠٢٦', en: 'CSCA exam — March 2026', zh: 'CSCA 考试 — 2026年3月' },
    note: { ar: 'أسئلة مسترجعة من دورة ١٥ مارس ٢٠٢٦، أعيدت صياغتها وحُلّت وتُرجمت على المنصة', en: 'Recalled from the 15 March 2026 session; re‑typeset, solved and translated by the platform', zh: '2026年3月15日考试回忆题，由平台重新排版、解答并翻译' } },
  '2026-03-zh-h': { kind: 'official', date: '2026-03-15', name: { ar: 'ورقة رسمية — صيني إنساني ١٥/٠٣/٢٠٢٦', en: 'Official paper — Humanities Chinese 2026‑03‑15', zh: '官方试卷 — 文科中文 2026-03-15' },
    note: { ar: '٧٩ سؤالًا من ٨٠ في ورقة الاختبار (السؤال ٣٨ غير مقروء في الملف المنشور)، مع شرح عربي وإنجليزي وصيني', en: '79 of the 80 questions of the paper (question 38 cannot be read in the published file), with Arabic, English and Chinese explanations', zh: '试卷 80 题中的 79 题（第 38 题在公布文件中无法辨认），附阿、英、中三语解析' } },
  '2026-03-math-mock': { kind: 'mock', date: '2026-03-15', name: { ar: 'نموذج رسمي تجريبي — رياضيات ١٥/٠٣/٢٠٢٦', en: 'Official mock — Mathematics 2026‑03‑15', zh: '官方模拟卷 — 数学 2026-03-15' },
    note: { ar: 'من نموذج CSCA الرسمي للرياضيات (صيني/إنجليزي) مع الإجابات', en: 'From the official CSCA mathematics mock test (Chinese/English) with answers', zh: '选自 CSCA 官方数学模拟卷（中英双语）及答案' } },
  '2026-04-phys': { kind: 'official', date: '2026-04-25', name: { ar: 'ورقة رسمية — فيزياء ٢٥/٠٤/٢٠٢٦', en: 'Official paper — Physics 2026‑04‑25', zh: '官方试卷 — 物理 2026-04-25' },
    note: { ar: 'من ورقة اختبار الفيزياء الرسمية بتاريخ ٢٥ أبريل ٢٠٢٦', en: 'From the official physics examination paper of 25 April 2026', zh: '选自 2026年4月25日物理官方试卷' } },
  '2026-06': { kind: 'recalled', date: '2026-06', name: { ar: 'اختبار CSCA — يونيو ٢٠٢٦', en: 'CSCA exam — June 2026', zh: 'CSCA 考试 — 2026年6月' },
    note: { ar: 'أسئلة مسترجعة من دورة يونيو ٢٠٢٦ (نسخة غير مكتملة)، أعيدت صياغتها وحُلّت وتُرجمت', en: 'Recalled from the June 2026 session (incomplete set); re‑typeset, solved and translated', zh: '2026年6月考试回忆题（不完整），由平台重新排版、解答并翻译' } },
  '2026-11': { kind: 'recalled', date: '2026-11', name: { ar: 'اختبار CSCA — نوفمبر ٢٠٢٦', en: 'CSCA exam — November 2026', zh: 'CSCA 考试 — 2026年11月' },
    note: { ar: 'أسئلة مسترجعة من دورة نوفمبر ٢٠٢٦ (٤٨ سؤالًا لكل مادة)، أعيدت صياغتها وحُلّت وتُرجمت على المنصة', en: 'Recalled from the November 2026 session (48 questions per subject); re‑typeset, solved and translated by the platform', zh: '2026年11月考试回忆题（每科48题），由平台重新排版、解答并翻译' } },
  '2026-12': { kind: 'recalled', date: '2026-12', name: { ar: 'اختبار CSCA — ديسمبر ٢٠٢٦', en: 'CSCA exam — December 2026', zh: 'CSCA 考试 — 2026年12月' },
    note: { ar: 'نماذج دورة ديسمبر ٢٠٢٦ مع الحل وسبب الإجابة لكل سؤال — الرياضيات والفيزياء ٤٨ سؤالًا لكل منهما، والكيمياء ٣٠ سؤالًا (المتاح من النموذج)', en: 'December 2026 session papers with the solution and the reason for every answer — 48 questions each in mathematics and physics, 30 available questions in chemistry', zh: '2026年12月考试试卷，每题附解析和答案理由——数学、物理各48题，化学30题（现有题目）' } },
  'phys-book-E': { kind: 'book', date: '2026-12', name: { ar: 'كتاب تمارين الفيزياء — الشغل والطاقة', en: 'Physics workbook — Work & energy', zh: '物理练习册 — 功和能' },
    note: { ar: 'أسئلة مختارة من كتاب تمارين الفيزياء التحضيري، حُلّت وتُرجمت وشُرحت على المنصة', en: 'Selected questions from the preparatory physics workbook, solved, translated and explained by the platform', zh: '选自物理预科练习册，由平台解答、翻译与讲解' } },
  'phys-book-U6': { kind: 'book', date: '2026-12', name: { ar: 'كتاب تمارين الفيزياء — الوحدة ٦: المجال الكهربائي', en: 'Physics workbook — Unit 6: Electric field', zh: '物理练习册 — 第6单元 电场' },
    note: { ar: 'أسئلة مختارة من كتاب تمارين الفيزياء التحضيري، حُلّت وتُرجمت وشُرحت على المنصة', en: 'Selected questions from the preparatory physics workbook, solved, translated and explained by the platform', zh: '选自物理预科练习册，由平台解答、翻译与讲解' } },
  'phys-book-U7': { kind: 'book', date: '2026-12', name: { ar: 'كتاب تمارين الفيزياء — الوحدة ٧: دوائر التيار المستمر', en: 'Physics workbook — Unit 7: DC circuits', zh: '物理练习册 — 第7单元 直流电路' },
    note: { ar: 'أسئلة مختارة من كتاب تمارين الفيزياء التحضيري، حُلّت وتُرجمت وشُرحت على المنصة', en: 'Selected questions from the preparatory physics workbook, solved, translated and explained by the platform', zh: '选自物理预科练习册，由平台解答、翻译与讲解' } },
  'phys-book-U8': { kind: 'book', date: '2026-12', name: { ar: 'كتاب تمارين الفيزياء — الوحدة ٨: المجال المغناطيسي', en: 'Physics workbook — Unit 8: Magnetic field', zh: '物理练习册 — 第8单元 磁场' },
    note: { ar: 'أسئلة مختارة من كتاب تمارين الفيزياء التحضيري، حُلّت وتُرجمت وشُرحت على المنصة', en: 'Selected questions from the preparatory physics workbook, solved, translated and explained by the platform', zh: '选自物理预科练习册，由平台解答、翻译与讲解' } },
  'phys-book-U9': { kind: 'book', date: '2026-12', name: { ar: 'كتاب تمارين الفيزياء — الوحدة ٩: الحث الكهرومغناطيسي', en: 'Physics workbook — Unit 9: Electromagnetic induction', zh: '物理练习册 — 第9单元 电磁感应' },
    note: { ar: 'أسئلة مختارة من كتاب تمارين الفيزياء التحضيري، حُلّت وتُرجمت وشُرحت على المنصة', en: 'Selected questions from the preparatory physics workbook, solved, translated and explained by the platform', zh: '选自物理预科练习册，由平台解答、翻译与讲解' } },
  'phys-book-U10': { kind: 'book', date: '2026-12', name: { ar: 'كتاب تمارين الفيزياء — الوحدة ١٠: الاهتزازات والموجات', en: 'Physics workbook — Unit 10: Oscillations & waves', zh: '物理练习册 — 第10单元 机械振动' },
    note: { ar: 'أسئلة مختارة من كتاب تمارين الفيزياء التحضيري، حُلّت وتُرجمت وشُرحت على المنصة', en: 'Selected questions from the preparatory physics workbook, solved, translated and explained by the platform', zh: '选自物理预科练习册，由平台解答、翻译与讲解' } },
  'phys-book-U11': { kind: 'book', date: '2026-12', name: { ar: 'كتاب تمارين الفيزياء — الوحدة ١١: الحرارة', en: 'Physics workbook — Unit 11: Heat', zh: '物理练习册 — 第11单元 热学' },
    note: { ar: 'أسئلة مختارة من كتاب تمارين الفيزياء التحضيري، حُلّت وتُرجمت وشُرحت على المنصة', en: 'Selected questions from the preparatory physics workbook, solved, translated and explained by the platform', zh: '选自物理预科练习册，由平台解答、翻译与讲解' } },
  'phys-book-U12': { kind: 'book', date: '2026-12', name: { ar: 'كتاب تمارين الفيزياء — الوحدة ١٢: البصريات الهندسية', en: 'Physics workbook — Unit 12: Geometrical optics', zh: '物理练习册 — 第12单元 几何光学' },
    note: { ar: 'أسئلة مختارة من كتاب تمارين الفيزياء التحضيري، حُلّت وتُرجمت وشُرحت على المنصة', en: 'Selected questions from the preparatory physics workbook, solved, translated and explained by the platform', zh: '选自物理预科练习册，由平台解答、翻译与讲解' } },
  'math-book': { kind: 'book', date: '2026-12', name: { ar: 'كتاب الرياضيات التحضيري — أمثلة وتمارين', en: 'Preparatory mathematics book — examples & exercises', zh: '数学预科教材 — 例题与练习' },
    note: { ar: 'أسئلة من ملف الرياضيات التحضيري، حلّتها المنصة بنفسها وترجمتها وشرحتها، ولكل فكرة مرجع في الدرس', en: 'From the preparatory mathematics file, solved independently, translated and explained by the platform; every idea is covered in its lesson', zh: '选自数学预科资料，由平台独立解答、翻译与讲解，每个考点都能在对应课程中找到' } },
  'math-bank': { kind: 'book', date: '2026-12', name: { ar: 'بنك أسئلة الرياضيات التحضيري', en: 'Preparatory mathematics question bank', zh: '数学预科题库' },
    note: { ar: 'أسئلة من ملف الرياضيات التحضيري، حلّتها المنصة بنفسها وترجمتها وشرحتها، ولكل فكرة مرجع في الدرس', en: 'From the preparatory mathematics file, solved independently, translated and explained by the platform; every idea is covered in its lesson', zh: '选自数学预科资料，由平台独立解答、翻译与讲解，每个考点都能在对应课程中找到' } },
  'math-hw': { kind: 'book', date: '2026-12', name: { ar: 'واجبات الرياضيات التحضيرية', en: 'Preparatory mathematics homework sheets', zh: '数学预科作业' },
    note: { ar: 'أسئلة من ملف الرياضيات التحضيري، حلّتها المنصة بنفسها وترجمتها وشرحتها، ولكل فكرة مرجع في الدرس', en: 'From the preparatory mathematics file, solved independently, translated and explained by the platform; every idea is covered in its lesson', zh: '选自数学预科资料，由平台独立解答、翻译与讲解，每个考点都能在对应课程中找到' } },
};
window.BANK = window.BANK || [];
window.PASSAGES = window.PASSAGES || {};
