/* مختبر اللغات — الإنجليزية (A1–B1، للدراسة بالخارج والتوفل). دروس أصلية كُتبت لهذه المنصة بصياغتنا؛
   القواعد والأصوات والمفردات الشائعة معلومات عامة عن اللغة، والأمثلة من تأليفنا. لم يُنسخ نص أو تمرين أو قائمة من أي كتاب منشور.
   بنية الصفوف موضّحة في lang.js. */
(function () {
  "use strict";
  var D = window.MEEP_LABDATA = window.MEEP_LABDATA || {};
  function Q(ar, en, opts, a, why) { return { q: { ar: ar, en: en }, opts: opts, a: a, why: why ? { ar: why[0], en: why[1] } : null }; }
  D.en = {
    code: "en", tts: "en-US", native: "English", level: "A1–B1",
    name: { ar: "اللغة الإنجليزية", en: "English" },
    tagline: { ar: "أصوات وحروف، كلمات أساسية وأكاديمية، قواعد مبسّطة، وتدريب على الاستماع والإملاء لمن يستعد للتوفل أو الدراسة بالخارج.", en: "Sounds and letters, core and academic words, simple grammar, and listening and dictation drills for TOEFL and study abroad." },
    units: [
      { id: "start", ico: "🚀", kind: "tips", title: { ar: "ابدأ من هنا", en: "Start here" }, sub: { ar: "خطة تعلّم الإنجليزية للدراسة بالخارج", en: "A plan for learning English for study abroad" },
        intro: { ar: "الإنجليزية لغة الدراسة في كثير من البرامج الدولية. هذه الوحدة تعطيك الخريطة.", en: "English is the language of study in many international programmes. This unit gives you the map." },
        blocks: [
          { h: { ar: "1) الكتابة لا تطابق النطق دائمًا", en: "1) Spelling does not always match sound" }, p: { ar: "لهذا نتعلّم الكلمة بصوتها: اسمعها، كرّرها، ثم اكتبها. تمارين الإملاء في هذا المختبر مبنية على هذه الفكرة.", en: "That is why we learn a word with its sound: hear it, repeat it, then write it. The dictation drills here are built on this idea." },
            ex: [["though", "رغم أن", "although"], ["through", "عبر", "through"], ["enough", "كافٍ", "enough"]] },
          { h: { ar: "2) أصوات ليست في العربية", en: "2) Sounds that Arabic lacks" }, p: { ar: "أصوات مثل p و v و th وحروف العلة القصيرة (ship / sheep) تحتاج تدريبًا. وحدة «أصوات صعبة» تجعلك تسمع الفرق بين كلمتين متقاربتين.", en: "Sounds like p, v, th and short vowels (ship / sheep) need practice. The 'tricky sounds' unit trains your ear on near-identical words." },
            ex: [["very", "جدًا", "very"], ["berry", "توتة", "berry"], ["think", "يفكّر", "think"]] },
          { h: { ar: "3) تعلّم الكلمات في جمل", en: "3) Learn words inside sentences" }, p: { ar: "حفظ الكلمة وحدها ينسى سريعًا. اقرأ الجملة كاملة، ثم أعدها بصوتك، ثم اكتبها من الذاكرة. ركّز على كلمات الدراسة: application, deadline, tuition…", en: "A word learned alone is forgotten quickly. Read the whole sentence, say it aloud, then write it from memory. Focus on study words: application, deadline, tuition…" },
            ex: [["The deadline is next Friday.", "الموعد النهائي يوم الجمعة القادم.", "The deadline is next Friday."]] },
          { h: { ar: "طريقة الاستخدام", en: "How to use this lab" }, p: { ar: "اسمع، كرّر بصوت عالٍ، ثم تدرّب. حين تتجاوز 70% تُنجز الوحدة. ورجاءً أضف 10 دقائق يوميًا؛ الاستمرار أهم من الطول.", en: "Listen, repeat aloud, then practise. Score 70% to complete a unit. Add ten minutes a day; consistency beats length." } }
        ] },
      { id: "abc", ico: "🔤", kind: "sounds", title: { ar: "الحروف الستة والعشرون", en: "The 26 letters" }, sub: { ar: "اسم الحرف وكلمة مثال", en: "Letter name and an example word" },
        intro: { ar: "اضغط على الحرف لتسمع اسمه. الكلمة المثال تساعدك على تذكّر صوته.", en: "Tap a letter to hear its name. The example word helps you remember its sound." },
        items: [
          ["A a", "ay", "apple", "تفاحة", "apple", "", ""], ["B b", "bee", "book", "كتاب", "book", "", ""], ["C c", "see", "cat", "قطة", "cat", "ك أو س", "k or s sound"], ["D d", "dee", "door", "باب", "door", "", ""],
          ["E e", "ee", "egg", "بيضة", "egg", "", ""], ["F f", "eff", "fish", "سمكة", "fish", "ف", "f"], ["G g", "gee", "girl", "بنت", "girl", "g أو ج", "g or j sound"], ["H h", "aitch", "house", "بيت", "house", "هـ", "h"],
          ["I i", "eye", "ice", "جليد", "ice", "", ""], ["J j", "jay", "juice", "عصير", "juice", "ج", "j"], ["K k", "kay", "key", "مفتاح", "key", "", ""], ["L l", "el", "lemon", "ليمون", "lemon", "", ""],
          ["M m", "em", "milk", "حليب", "milk", "", ""], ["N n", "en", "night", "ليل", "night", "", ""], ["O o", "oh", "orange", "برتقالة", "orange", "", ""], ["P p", "pee", "pen", "قلم", "pen", "p (لا يوجد في العربية)", "p (no Arabic equivalent)"],
          ["Q q", "cue", "queen", "ملكة", "queen", "kw", "kw"], ["R r", "are", "rain", "مطر", "rain", "", ""], ["S s", "ess", "sun", "شمس", "sun", "", ""], ["T t", "tee", "tea", "شاي", "tea", "", ""],
          ["U u", "you", "umbrella", "مظلة", "umbrella", "", ""], ["V v", "vee", "visa", "تأشيرة", "visa", "v (ڤ)", "v"], ["W w", "double you", "water", "ماء", "water", "و", "w"], ["X x", "ex", "x-ray", "أشعة", "x-ray", "", ""],
          ["Y y", "why", "yellow", "أصفر", "yellow", "ي", "y"], ["Z z", "zee", "zero", "صفر", "zero", "ز", "z"]
        ] },
      { id: "tricky", ico: "👂", kind: "sounds", title: { ar: "أصوات صعبة على العرب", en: "Tricky sounds" }, sub: { ar: "كلمات متقاربة تدرّب أذنك", en: "Near-identical words to train your ear" },
        intro: { ar: "اضغط على كل كلمة وسمّع الفرق مع الكلمة القريبة منها. ثم جرّب اختبار «أي كلمة سمعت؟».", en: "Tap each word and hear the difference with its near neighbour. Then try the 'Which did you hear?' quiz." },
        modes: ["flash", "hearglyph", "listen"],
        items: [
          ["sheep", "sheep", "/iː/ طويلة", "خروف", "sheep", "الصوت طويل", "long vowel", "sheep", ["ship", "cheap", "sip"]],
          ["ship", "ship", "/ɪ/ قصيرة", "سفينة", "ship", "الصوت قصير", "short vowel", "ship", ["sheep", "chip", "sip"]],
          ["cheap", "cheap", "ch + ee", "رخيص", "cheap", "تش + ي طويلة", "ch + long ee", "cheap", ["sheep", "chip", "jeep"]],
          ["chip", "chip", "ch + i", "رقاقة", "chip", "تش + كسرة", "ch + short i", "chip", ["ship", "cheap", "sip"]],
          ["park", "park", "/p/", "حديقة", "park", "p مع نَفَس", "p with a puff of air", "park", ["bark", "dark", "mark"]],
          ["bark", "bark", "/b/", "ينبح", "to bark", "ب", "b", "bark", ["park", "dark", "mark"]],
          ["very", "very", "/v/", "جدًا", "very", "أسنان على الشفة السفلى", "teeth on lower lip", "very", ["berry", "fairy", "vary"]],
          ["berry", "berry", "/b/", "توتة", "berry", "شفتان معًا", "lips together", "berry", ["very", "bury", "ferry"]],
          ["think", "think", "/θ/", "يفكّر", "think", "اللسان بين الأسنان", "tongue between teeth", "think", ["sink", "thick", "drink"]],
          ["sink", "sink", "/s/", "حوض", "sink", "لسان خلف الأسنان", "tongue behind teeth", "sink", ["think", "sing", "zinc"]],
          ["three", "three", "/θr/", "ثلاثة", "three", "th ثم r", "th then r", "three", ["tree", "free", "thee"]],
          ["tree", "tree", "/tr/", "شجرة", "tree", "t ثم r", "t then r", "tree", ["three", "free", "tea"]],
          ["pool", "pool", "/uː/", "مسبح", "pool", "ضمة طويلة", "long oo", "pool", ["pull", "poll", "pole"]],
          ["pull", "pull", "/ʊ/", "يسحب", "to pull", "ضمة قصيرة", "short oo", "pull", ["pool", "pill", "pole"]],
          ["bed", "bed", "/e/", "سرير", "bed", "", "", "bed", ["bad", "bid", "bud"]],
          ["bad", "bad", "/æ/", "سيّئ", "bad", "فمك أوسع", "mouth wider", "bad", ["bed", "bid", "bud"]]
        ] },
      { id: "core", ico: "📚", kind: "vocab", title: { ar: "كلمات أساسية", en: "Core words" }, sub: { ar: "٦٠ كلمة تفتح لك أبواب الجمل", en: "60 words that open sentences" },
        intro: { ar: "كلمات استفهام وأفعال وصفات وحروف جر شائعة. تعلّمها بالاستماع ثم الاختبار.", en: "Common question words, verbs, adjectives and prepositions. Learn by listening, then quiz yourself." },
        items: [
          ["I", "أنا", "I"], ["you", "أنت / أنتم", "you"], ["he", "هو", "he"], ["she", "هي", "she"], ["we", "نحن", "we"], ["they", "هم", "they"],
          ["what", "ماذا", "what"], ["who", "من", "who"], ["where", "أين", "where"], ["when", "متى", "when"], ["why", "لماذا", "why"], ["how", "كيف", "how"],
          ["yes", "نعم", "yes"], ["no", "لا", "no"], ["please", "من فضلك", "please"], ["thank you", "شكرًا", "thank you"], ["sorry", "آسف", "sorry"], ["excuse me", "عذرًا", "excuse me"], ["help", "مساعدة / يساعد", "help"],
          ["study", "يدرس", "study"], ["go", "يذهب", "go"], ["come", "يأتي", "come"], ["have", "يملك", "have"], ["need", "يحتاج", "need"], ["want", "يريد", "want"], ["like", "يحب", "like"], ["know", "يعرف", "know"], ["understand", "يفهم", "understand"],
          ["speak", "يتحدث", "speak"], ["read", "يقرأ", "read"], ["write", "يكتب", "write"], ["listen", "يستمع", "listen"], ["learn", "يتعلّم", "learn"], ["ask", "يسأل", "ask"], ["answer", "يجيب", "answer"], ["buy", "يشتري", "buy"], ["pay", "يدفع", "pay"],
          ["big", "كبير", "big"], ["small", "صغير", "small"], ["good", "جيد", "good"], ["bad", "سيّئ", "bad"], ["new", "جديد", "new"], ["old", "قديم / كبير في السن", "old"], ["easy", "سهل", "easy"], ["difficult", "صعب", "difficult"], ["fast", "سريع", "fast"], ["slow", "بطيء", "slow"],
          ["today", "اليوم", "today"], ["tomorrow", "غدًا", "tomorrow"], ["yesterday", "أمس", "yesterday"], ["now", "الآن", "now"], ["always", "دائمًا", "always"], ["never", "أبدًا", "never"],
          ["in", "في", "in"], ["on", "على", "on"], ["at", "عند / في", "at"], ["with", "مع", "with"], ["without", "بدون", "without"], ["for", "لأجل", "for"], ["from", "من", "from"], ["to", "إلى", "to"]
        ] },
      { id: "acad", ico: "🎓", kind: "vocab", title: { ar: "كلمات الدراسة بالخارج", en: "Study-abroad words" }, sub: { ar: "٤٠ كلمة للتقديم والجامعة", en: "40 words for applications and campus" },
        intro: { ar: "هذه الكلمات تسمعها وتقرؤها في مواقع الجامعات والمنح ورسائل القبول.", en: "You will hear and read these on university and scholarship websites and in admission emails." },
        items: [
          ["admission", "قبول", "admission"], ["application", "طلب تقديم", "application"], ["apply", "يتقدّم", "apply"], ["scholarship", "منحة دراسية", "scholarship"], ["tuition", "رسوم دراسية", "tuition"], ["fee", "رسم", "fee"], ["deadline", "الموعد النهائي", "deadline"], ["requirement", "شرط", "requirement"],
          ["document", "وثيقة", "document"], ["certificate", "شهادة", "certificate"], ["transcript", "كشف الدرجات", "transcript"], ["degree", "درجة علمية", "degree"], ["bachelor's", "بكالوريوس", "bachelor's"], ["master's", "ماجستير", "master's"], ["PhD", "دكتوراه", "PhD"],
          ["faculty", "كلية / هيئة تدريس", "faculty"], ["department", "قسم", "department"], ["major", "التخصص", "major"], ["semester", "فصل دراسي", "semester"], ["course", "مقرّر", "course"], ["lecture", "محاضرة", "lecture"], ["exam", "امتحان", "exam"], ["grade", "درجة", "grade"],
          ["passport", "جواز سفر", "passport"], ["visa", "تأشيرة", "visa"], ["embassy", "سفارة", "embassy"], ["dormitory", "سكن طلابي", "dormitory"], ["campus", "حرم جامعي", "campus"], ["library", "مكتبة", "library"], ["professor", "أستاذ جامعي", "professor"],
          ["research", "بحث علمي", "research"], ["thesis", "رسالة علمية", "thesis"], ["essay", "مقال", "essay"], ["reference letter", "خطاب توصية", "reference letter"], ["interview", "مقابلة", "interview"], ["acceptance letter", "خطاب قبول", "acceptance letter"],
          ["enroll", "يسجّل", "enroll"], ["graduate", "يتخرّج", "graduate"], ["submit", "يقدّم / يرسل", "submit"], ["eligible", "مؤهَّل", "eligible"]
        ] },
      { id: "dlg", ico: "💬", kind: "dialog", title: { ar: "حوار: في مكتب القبول", en: "Dialogue: at the admissions office" }, sub: { ar: "طالب يسأل عن التقديم", en: "A student asks about applying" },
        lines: [
          ["Student", "Good morning. I would like to apply for the master's programme.", "صباح الخير. أود التقديم على برنامج الماجستير.", "Good morning. I would like to apply for the master's programme."],
          ["Officer", "Good morning. Do you have your documents with you?", "صباح الخير. هل معك أوراقك؟", "Good morning. Do you have your documents with you?"],
          ["Student", "Yes, I have my transcript and my passport.", "نعم، معي كشف الدرجات وجواز السفر.", "Yes, I have my transcript and my passport."],
          ["Officer", "Please fill in this application form.", "من فضلك املأ نموذج التقديم هذا.", "Please fill in this application form."],
          ["Student", "When is the deadline?", "متى الموعد النهائي؟", "When is the deadline?"],
          ["Officer", "The deadline is the thirtieth of June.", "الموعد النهائي هو الثلاثون من يونيو.", "The deadline is the thirtieth of June."],
          ["Student", "Is there a scholarship for international students?", "هل توجد منحة للطلاب الدوليين؟", "Is there a scholarship for international students?"],
          ["Officer", "Yes, you can find the details on our website.", "نعم، تجد التفاصيل على موقعنا.", "Yes, you can find the details on our website."],
          ["Student", "Thank you very much for your help.", "شكرًا جزيلًا على مساعدتك.", "Thank you very much for your help."],
          ["Officer", "You are welcome. Good luck!", "عفوًا. حظًا موفقًا!", "You are welcome. Good luck!"]
        ] },
      { id: "g1", ico: "🧩", kind: "grammar", title: { ar: "قواعد 1: الأساس", en: "Grammar 1: the basics" }, sub: { ar: "be، أدوات التنكير، الجمع، حروف الجر", en: "be, articles, plurals, prepositions" },
        blocks: [
          { h: { ar: "فعل الكينونة be", en: "The verb be" }, p: { ar: "I am — you are — he/she/it is — we/you/they are. الصورة المختصرة شائعة: I'm, she's, they're.", en: "I am — you are — he/she/it is — we/you/they are. Short forms are common: I'm, she's, they're." },
            ex: [["I am a student.", "أنا طالب.", "I am a student."], ["She is from Yemen.", "هي من اليمن.", "She is from Yemen."], ["They are in the library.", "هم في المكتبة.", "They are in the library."]] },
          { h: { ar: "a / an / the", en: "a / an / the" }, p: { ar: "a قبل صوت ساكن، وan قبل صوت متحرك (الصوت لا الحرف): a book, an apple, an hour, a university. وthe للشيء المعروف: the sun.", en: "a before a consonant sound, an before a vowel sound (sound, not letter): a book, an apple, an hour, a university. the for something known: the sun." },
            ex: [["a book", "كتاب", "a book"], ["an apple", "تفاحة", "an apple"], ["an hour", "ساعة", "an hour"], ["a university", "جامعة", "a university"]] },
          { h: { ar: "الجمع", en: "Plurals" }, p: { ar: "الأصل إضافة s. وbox ← boxes. وcity ← cities. ومن الشاذ: man ← men، child ← children، person ← people.", en: "Usually add s. box → boxes. city → cities. Irregular: man → men, child → children, person → people." },
            ex: [["book → books", "كتب", "books", "books"], ["city → cities", "مدن", "cities", "cities"], ["child → children", "أطفال", "children", "children"]] },
          { h: { ar: "there is / there are", en: "there is / there are" }, p: { ar: "للدلالة على الوجود: there is مع المفرد، وthere are مع الجمع.", en: "To say something exists: there is with singular, there are with plural." },
            ex: [["There is a library on campus.", "توجد مكتبة في الحرم.", "There is a library on campus."], ["There are two books on the table.", "يوجد كتابان على الطاولة.", "There are two books on the table."]] },
          { h: { ar: "حروف الجر: in / on / at", en: "Prepositions: in / on / at" }, p: { ar: "للزمن: in للأشهر والسنوات، on للأيام والتواريخ، at للساعات. وللمكان: in داخل، on فوق سطح، at عند نقطة.", en: "For time: in for months and years, on for days and dates, at for clock times. For place: in inside, on on a surface, at at a point." },
            ex: [["in May", "في مايو", "in May"], ["on Monday", "يوم الاثنين", "on Monday"], ["at nine o'clock", "الساعة التاسعة", "at nine o'clock"]] }
        ],
        quiz: [
          Q("She ___ a student.", "She ___ a student.", ["am", "is", "are"], 1, ["مع he/she/it نستعمل is.", "With he/she/it use is."]),
          Q("They ___ from Yemen.", "They ___ from Yemen.", ["is", "am", "are"], 2, ["مع they نستعمل are.", "With they use are."]),
          Q("I have ___ apple.", "I have ___ apple.", ["a", "an", "the"], 1, ["apple تبدأ بصوت متحرك فنستعمل an.", "apple starts with a vowel sound, so an."]),
          Q("She studies at ___ university.", "She studies at ___ university.", ["a", "an", "the"], 0, ["university تبدأ بصوت «يو» الساكن فنستعمل a.", "university starts with a 'y' sound, so a."]),
          Q("The plural of city is ___.", "The plural of city is ___.", ["citys", "cities", "citis"], 1, ["نبدّل y بـ ies.", "Change y to ies."]),
          Q("The plural of child is ___.", "The plural of child is ___.", ["childs", "childes", "children"], 2, ["جمع شاذ.", "An irregular plural."]),
          Q("There ___ two books on the table.", "There ___ two books on the table.", ["is", "are", "am"], 1, ["الجمع يأخذ are.", "Plural takes are."]),
          Q("The class starts ___ nine o'clock.", "The class starts ___ nine o'clock.", ["in", "on", "at"], 2, ["at مع الساعات.", "at with clock times."]),
          Q("My birthday is ___ May.", "My birthday is ___ May.", ["in", "on", "at"], 0, ["in مع الأشهر.", "in with months."]),
          Q("The exam is ___ Monday.", "The exam is ___ Monday.", ["in", "on", "at"], 1, ["on مع الأيام.", "on with days."])
        ] },
      { id: "g2", ico: "🧠", kind: "grammar", title: { ar: "قواعد 2: الأزمنة والأسئلة", en: "Grammar 2: tenses and questions" }, sub: { ar: "المضارع، الماضي، المستقبل، الأفعال المساعدة", en: "Present, past, future, modals" },
        blocks: [
          { h: { ar: "المضارع البسيط", en: "Present simple" }, p: { ar: "للعادات والحقائق. مع he/she/it نضيف s أو es: study → studies. وللنفي والسؤال نستعمل do/does.", en: "For habits and facts. With he/she/it add s or es: study → studies. For negatives and questions use do/does." },
            ex: [["He studies English every day.", "هو يدرس الإنجليزية كل يوم.", "He studies English every day."], ["She doesn't like coffee.", "هي لا تحب القهوة.", "She doesn't like coffee."], ["Do you speak Turkish?", "هل تتكلم التركية؟", "Do you speak Turkish?"]] },
          { h: { ar: "الماضي البسيط", en: "Past simple" }, p: { ar: "نضيف ed للأفعال المنتظمة، وهناك أفعال شاذة: go → went، see → saw، have → had، take → took. وللنفي والسؤال: did + الفعل الأصلي.", en: "Add ed to regular verbs; some are irregular: go → went, see → saw, have → had, take → took. For negatives and questions: did + base verb." },
            ex: [["I went to the library yesterday.", "ذهبت إلى المكتبة أمس.", "I went to the library yesterday."], ["Did you finish the form?", "هل أنهيت النموذج؟", "Did you finish the form?"], ["She didn't go.", "هي لم تذهب.", "She didn't go."]] },
          { h: { ar: "المستقبل", en: "Future" }, p: { ar: "will للقرارات الفورية والتوقعات، وbe going to للخطط.", en: "will for instant decisions and predictions, be going to for plans." },
            ex: [["I will help you.", "سأساعدك.", "I will help you."], ["I am going to study medicine.", "أنوي دراسة الطب.", "I am going to study medicine."]] },
          { h: { ar: "المضارع المستمر والتام", en: "Present continuous and perfect" }, p: { ar: "المستمر am/is/are + V-ing لما يحدث الآن. والتام have/has + التصريف الثالث لنتيجة حاضرة أو تجربة.", en: "Continuous: am/is/are + V-ing for what is happening now. Perfect: have/has + past participle for a present result or experience." },
            ex: [["It is raining now.", "تمطر الآن.", "It is raining now."], ["I have sent my documents.", "لقد أرسلت أوراقي.", "I have sent my documents."]] },
          { h: { ar: "الأفعال الناقصة والأسئلة", en: "Modals and questions" }, p: { ar: "can للقدرة، should للنصيحة، must للإلزام. وفي الأسئلة: كلمة الاستفهام + do/does/did + الفاعل + الفعل.", en: "can for ability, should for advice, must for obligation. Questions: wh-word + do/does/did + subject + verb." },
            ex: [["You should apply early.", "ينبغي أن تقدّم مبكرًا.", "You should apply early."], ["You must bring your passport.", "يجب أن تحضر جواز سفرك.", "You must bring your passport."], ["Where does she live?", "أين تسكن هي؟", "Where does she live?"]] }
        ],
        quiz: [
          Q("He ___ English every day.", "He ___ English every day.", ["study", "studies", "studying"], 1, ["مع he نضيف es بعد تحويل y.", "With he, y becomes ies."]),
          Q("She ___ like coffee.", "She ___ like coffee.", ["don't", "doesn't", "isn't"], 1, ["نفي المضارع مع she: doesn't.", "Negative with she: doesn't."]),
          Q("Yesterday I ___ to the library.", "Yesterday I ___ to the library.", ["go", "went", "goed"], 1, ["الماضي الشاذ من go هو went.", "The past of go is went."]),
          Q("___ you finish the form?", "___ you finish the form?", ["Do", "Did", "Are"], 1, ["السؤال عن الماضي بـ did.", "A past question uses did."]),
          Q("I ___ study medicine next year (a plan).", "I ___ study medicine next year (a plan).", ["will to", "am going to", "going"], 1, ["للخطط: be going to.", "For plans: be going to."]),
          Q("Look! It ___ now.", "Look! It ___ now.", ["rains", "is raining", "rained"], 1, ["ما يحدث الآن: is + V-ing.", "Happening now: is + V-ing."]),
          Q("I ___ already sent my documents.", "I ___ already sent my documents.", ["have", "has", "am"], 0, ["التام مع I: have.", "Perfect with I: have."]),
          Q("You ___ bring your passport. (obligation)", "You ___ bring your passport. (obligation)", ["can", "should", "must"], 2, ["must للإلزام.", "must for obligation."]),
          Q("Where ___ she live?", "Where ___ she live?", ["do", "does", "is"], 1, ["مع she نستعمل does.", "With she use does."]),
          Q("She ___ go yesterday.", "She ___ go yesterday.", ["didn't", "doesn't", "don't"], 0, ["نفي الماضي: didn't + الفعل الأصلي.", "Past negative: didn't + base verb."]),
          Q("They ___ playing football now.", "They ___ playing football now.", ["is", "are", "do"], 1, ["مع they نستعمل are.", "With they use are."])
        ] },
      { id: "sent", ico: "📝", kind: "dialog", title: { ar: "جمل يومية وأكاديمية للإملاء", en: "Everyday and academic sentences" }, sub: { ar: "استمع ثم اكتب ما سمعت", en: "Listen, then type what you hear" },
        intro: { ar: "اختر «إملاء» أو «رتّب الجملة» من التدريب. الإملاء أفضل تمرين للاستماع.", en: "Choose 'Dictation' or 'Build the sentence' in the practice area. Dictation is the best listening drill." },
        lines: [
          ["•", "Could you speak more slowly, please?", "هل يمكنك التحدث ببطء من فضلك؟", "Could you speak more slowly, please?"],
          ["•", "I don't understand this question.", "لا أفهم هذا السؤال.", "I don't understand this question."],
          ["•", "Where is the library?", "أين المكتبة؟", "Where is the library?"],
          ["•", "How much is the tuition fee?", "كم الرسوم الدراسية؟", "How much is the tuition fee?"],
          ["•", "I would like to book a room in the dormitory.", "أود حجز غرفة في السكن الطلابي.", "I would like to book a room in the dormitory."],
          ["•", "My flight arrives at nine in the evening.", "تصل رحلتي الساعة التاسعة مساءً.", "My flight arrives at nine in the evening."],
          ["•", "I have an appointment with my supervisor.", "لدي موعد مع مشرفي.", "I have an appointment with my supervisor."],
          ["•", "Please send me the application form by email.", "من فضلك أرسل لي نموذج التقديم بالبريد الإلكتروني.", "Please send me the application form by email."],
          ["•", "The lecture starts at ten o'clock.", "تبدأ المحاضرة الساعة العاشرة.", "The lecture starts at ten o'clock."],
          ["•", "I need to submit my documents before Friday.", "عليّ تقديم أوراقي قبل يوم الجمعة.", "I need to submit my documents before Friday."],
          ["•", "Can I pay by card?", "هل يمكنني الدفع بالبطاقة؟", "Can I pay by card?"],
          ["•", "I am looking for the admissions office.", "أبحث عن مكتب القبول.", "I am looking for the admissions office."],
          ["•", "Could you repeat that, please?", "هل يمكنك إعادة ذلك من فضلك؟", "Could you repeat that, please?"]
        ] },
      { id: "toefl", ico: "🎯", kind: "tips", title: { ar: "استراتيجيات التوفل وتعلّم اللغة", en: "TOEFL and study strategies" }, sub: { ar: "نصائح عامة للمهارات الأربع", en: "General tips for the four skills" },
        intro: { ar: "نصائح عامة لا تعتمد على شكل اختبار بعينه. صيغة التوفل وتقييمه تتغير، فراجع موقع ETS الرسمي لمعرفة الشكل الحالي والتفاصيل قبل حجز موعدك.", en: "General tips that do not depend on one exact test format. The TOEFL format and scoring change, so check the official ETS website for the current format before you book." },
        blocks: [
          { h: { ar: "القراءة", en: "Reading" }, p: { ar: "اقرأ نصًا أكاديميًا يوميًا (مقال علمي مبسّط، موقع جامعة). ابدأ بالفكرة العامة ثم ابحث عن التفاصيل. خمّن معنى الكلمة الجديدة من السياق قبل أن تفتح القاموس.", en: "Read one academic text a day (a simple science article, a university page). Get the main idea first, then look for details. Guess a new word from context before opening a dictionary." } },
          { h: { ar: "الاستماع", en: "Listening" }, p: { ar: "استمع إلى محاضرات قصيرة وبودكاست وأنت تدوّن الأفكار الرئيسية فقط. كرّر الاستماع، ثم اكتب ما فهمته، ثم قارنه بالنص إن وُجد. استعمل الإملاء في هذا المختبر.", en: "Listen to short lectures and podcasts while writing only the main ideas. Listen again, write what you understood, then compare it with the transcript if there is one. Use the dictation drills here." } },
          { h: { ar: "التحدّث", en: "Speaking" }, p: { ar: "سجّل صوتك وأنت تجيب عن سؤال عن حياتك لمدة دقيقة. ثم استمع وصحّح. تقنية «الظلّ»: اسمع جملة وكرّرها فورًا بنفس النغمة والسرعة.", en: "Record yourself answering a question about your life for one minute, then listen and correct. 'Shadowing': hear a sentence and repeat it at once with the same rhythm and speed." } },
          { h: { ar: "الكتابة", en: "Writing" }, p: { ar: "فقرة منظّمة: رأيك في جملة، سببان، مثال لكل سبب، وخاتمة قصيرة. اكتب بزمن محدّد ثم راجع: الفاعل والفعل، والأدوات a/an/the، وعلامات الترقيم.", en: "An organised paragraph: your opinion in a sentence, two reasons, an example for each, and a short conclusion. Write against the clock, then check subject-verb agreement, a/an/the and punctuation." } },
          { h: { ar: "المفردات", en: "Vocabulary" }, p: { ar: "عشر كلمات جديدة يوميًا مع جملة لكل كلمة. راجعها بعد يوم ثم بعد ثلاثة أيام ثم بعد أسبوع (التكرار المتباعد). استعمل البطاقات والاختبارات في وحدة «كلمات الدراسة».", en: "Ten new words a day, each with a sentence. Review after a day, three days and a week (spaced repetition). Use the cards and quizzes in the 'Study-abroad words' unit." } }
        ] }
    ]
  };
})();
