/* تفاصيل موثّقة لصفحات الاختبارات (قالب موحّد). لا تُضاف قيمة إلا من مصدر رسمي يُذكر في sources. */
window.MEP_TEST_SPECS = {
  sat: {
    short: "SAT",
    overview: {
      ar: "اختبار SAT هو اختبار معياري للاستعداد الأكاديمي للالتحاق بالجامعة، تديره هيئة College Board. يقيس مهارات القراءة والكتابة باللغة الإنجليزية والرياضيات، ويُقدَّم رقميًا عبر تطبيق Bluebook.",
      en: "The SAT is a standardized college-readiness test run by College Board. It measures English reading and writing skills and maths, and is taken digitally in the Bluebook app."
    },
    facts: [
      ["landmark", { ar: "الجهة المنظِّمة", en: "Organiser" }, { ar: "College Board", en: "College Board" }],
      ["languages", { ar: "لغة الاختبار", en: "Language" }, { ar: "الإنجليزية", en: "English" }],
      ["grid", { ar: "عدد الأسئلة", en: "Questions" }, { ar: "98 سؤالًا", en: "98 questions" }],
      ["timer", { ar: "زمن الاختبار", en: "Testing time" }, { ar: "134 دقيقة", en: "134 minutes" }]
    ],
    sections: [
      [{ ar: "Reading and Writing", en: "Reading and Writing" }, 200, 800, { ar: "القراءة والكتابة · 54 سؤالًا · 64 دقيقة", en: "54 questions · 64 min" }],
      [{ ar: "Math", en: "Math" }, 200, 800, { ar: "الرياضيات · 44 سؤالًا · 70 دقيقة", en: "44 questions · 70 min" }]
    ],
    total: [400, 1600],
    range: {
      ar: "الدرجة الكلية هي مجموع درجتي القسمين، من 400 إلى 1600. يتكوّن كل قسم من وحدتين، وتتحدد صعوبة الوحدة الثانية حسب أدائك في الأولى، وبين القسمين استراحة قصيرة.",
      en: "The total score is the sum of the two section scores, from 400 to 1600. Each section has two modules, and the second module's difficulty depends on how you did in the first; there is a short break between sections."
    },
    res: [
      ["calendar", { ar: "خطة دراسة مقترحة", en: "Suggested study plan" }, "https://satsuite.collegeboard.org/sat/practice-preparation/studying-practicing"],
      ["target", { ar: "أسئلة تدريبية", en: "Practice questions" }, "https://satsuite.collegeboard.org/practice/practice-tests/bluebook"],
      ["book", { ar: "مصادر رسمية (College Board)", en: "Official sources (College Board)" }, "https://satsuite.collegeboard.org/sat/whats-on-the-test/structure"],
      ["play", { ar: "دورات تحضيرية", en: "Prep courses" }, "https://satsuite.collegeboard.org/practice/khan-academy"]
    ],
    cta: "https://satsuite.collegeboard.org/practice/practice-tests/bluebook",
    sources: ["https://satsuite.collegeboard.org/sat/whats-on-the-test/structure", "https://satsuite.collegeboard.org/practice/practice-tests/bluebook"],
    asof: "2026-12"
  }
};
