/* صفحة مؤسس المنصة — غير مرتبطة بأي قائمة أو تذييل، وتصل إليها فقط عبر بوابة البحث.
   فيها معلومات مهنية وأكاديمية فقط (بلا عنوان سكن ولا أرقام شخصية ولا تاريخ ميلاد). */
(function () {
  "use strict";
  var M = window.MEP, D = M.D, esc = M.esc, lang = M.lang;
  function tx(ar, en) { return lang === "ar" ? ar : en; }
  function list(items) { return "<ul class=\"fd-list\">" + items.map(function (i) { return "<li>" + esc(tx(i[0], i[1])) + "</li>"; }).join("") + "</ul>"; }
  function sec(ico, ar, en, body) { return '<section class="mep-section mep-fade"><h3>' + ico + " " + esc(tx(ar, en)) + "</h3>" + body + "</section>"; }

  var edu = [
    ["الثانوية العامة (2022–2023) في مدرسة بلقيس الأهلية، بمعدل نهائي 99%.", "General Secondary Certificate (2022–2023) at Belqis Private School, final grade 99%."],
    ["الترتيب السادس على مستوى الجمهورية اليمنية في الشهادة الثانوية العامة.", "Ranked 6th nationwide in Yemen's General Secondary Certificate."],
    ["الأول على الصف الحادي عشر بمعدل 99.64%.", "First in the 11th grade with 99.64%."],
    ["شهادات تقدير من وزارة التربية والتعليم بمحافظة إب ومن المدرسة.", "Appreciation certificates from the Ministry of Education in Ibb and from the school."]
  ];
  var ach = [
    ["المركز الأول في مسابقة علمية — وزارة التربية والتعليم، إب (نوفمبر 2022).", "First place in a scientific competition — Ministry of Education, Ibb (November 2022)."],
    ["المركز الأول في الإذاعة المدرسية.", "First place in the school radio competition."]
  ];
  var lng = [
    ["العربية: اللغة الأم.", "Arabic: native."],
    ["الإنجليزية: مستوى C2 (دبلوم متقدم من معهد Speak Now)، وشهادة TOEFL PBT بدرجة 588 (أبريل 2024)، وتحضير متقدم لاختبار TOEFL iBT.", "English: C2 (Advanced Diploma, Speak Now Institute), TOEFL PBT score 588 (April 2024), and advanced TOEFL iBT preparation."],
    ["الألمانية: مستوى A1.", "German: A1."]
  ];
  var crs = [
    ["الرخصة الدولية لقيادة الحاسوب ICDL.", "International Computer Driving Licence (ICDL)."],
    ["مقدمة في الذكاء الاصطناعي (منصة إدراك، وجامعة أوربينو).", "Introduction to Artificial Intelligence (Edraak; University of Urbino MOOC)."],
    ["مقدمة في الأمن السيبراني (منصة إدراك).", "Introduction to Cybersecurity (Edraak)."],
    ["المنطق لعلوم الحاسوب، وكيف تدخل مجال الروبوتات (FutureLearn بالتعاون مع جامعة ليدز).", "Logic for Computer Science, and How to Get Into Robotics (FutureLearn, with the University of Leeds)."],
    ["دورة تمريض كوفيد-19 (FutureLearn).", "COVID-19 nursing course (FutureLearn)."],
    ["اللغة الإنجليزية المستوى المتوسط B2 والمتقدم C2 (Speak Now).", "English Intermediate B2 and Advanced C2 (Speak Now)."]
  ];
  var skills = [
    ["حزمة Microsoft Office وبرنامج Excel المتقدم.", "Microsoft Office and advanced Excel."],
    ["البرمجة بلغة Python.", "Programming in Python."],
    ["كتابة أدلة التوعية والتحرير التعليمي (معهد كامبريدج، 2021–2022).", "Writing awareness guides and educational content (Cambridge Institute, 2021–2022)."]
  ];
  var vol = [
    ["دورات توعوية وحملة نظافة مع منظمة جواد الخير الإنسانية.", "Awareness courses and a cleaning campaign with the Jawad Alkhair humanitarian organisation."],
    ["حملة تعليمية في مجمع السيدة عائشة التعليمي.", "An educational campaign at the Lady Aisha Educational Complex."],
    ["توزيع السلال الغذائية في مخيم للنازحين في العدين.", "Food-basket distribution in a displacement camp in Al-Odain."]
  ];
  var contact = D.contact || {};
  var links = '<div class="mep-card-foot">' +
    (contact.whatsapp ? '<a class="mep-btn" href="https://wa.me/' + esc(contact.whatsapp) + '" target="_blank" rel="noopener noreferrer">🟢 ' + esc(tx("واتساب المنصة", "Platform WhatsApp")) + "</a>" : "") +
    (contact.telegram ? '<a class="mep-btn ghost" href="' + esc(contact.telegram) + '" target="_blank" rel="noopener noreferrer">✈️ ' + esc(tx("قناة تلجرام", "Telegram channel")) + "</a>" : "") + "</div>";

  var html = M.banner({ ar: "مؤسس المنصة", en: "Platform founder" }, { ar: "بكيل شجاع شجاع الدميني", en: "Bakeel Shajea Shajea Aldumaini" }) +
    '<div class="mep-wrap mep-about">' +
    sec("👤", "من هو؟", "About", "<p>" + esc(tx(
      "بكيل شجاع شجاع الدميني، يمني من مدينة إب، مؤسس منصة الشرق الأوسط التعليمية. أسّس المنصة لتجمع للطالب العربي المنح والجامعات والاختبارات والأدوات في مكان واحد ومجانًا.",
      "Bakeel Shajea Shajea Aldumaini is a Yemeni from the city of Ibb and the founder of the Middle East Educational Platform. He built the platform to give Arab students scholarships, universities, tests and tools in one free place.")) + "</p>") +
    sec("🎓", "التعليم", "Education", list(edu)) +
    sec("🏆", "الإنجازات", "Achievements", list(ach)) +
    sec("🗣️", "اللغات", "Languages", list(lng)) +
    sec("📜", "الدورات والشهادات", "Courses and certificates", list(crs)) +
    sec("💻", "المهارات والخبرة", "Skills and experience", list(skills)) +
    sec("🤝", "العمل التطوعي", "Volunteering", list(vol)) +
    sec("⚽", "الاهتمامات", "Interests", "<p>" + esc(tx("الرياضيات والتقنية والقراءة وكرة القدم والسباحة.", "Mathematics, technology, reading, football and swimming.")) + "</p>") +
    sec("💬", "للتواصل", "Get in touch", "<p>" + esc(tx("للتواصل مع المنصة ومؤسسها استخدم قنوات المنصة الرسمية:", "To reach the platform and its founder, use the platform's official channels:")) + "</p>" + links) +
    "</div>";
  M.mount("founder", html);
  document.title = tx("مؤسس المنصة | منصة الشرق الأوسط التعليمية", "Platform founder | Middle East Educational Platform");
  var st = document.createElement("style");
  st.textContent = ".fd-list{margin:0;padding-inline-start:20px;display:grid;gap:8px}.fd-list li{line-height:1.7}";
  document.head.appendChild(st);
})();
