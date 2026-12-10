/* مختبر اللغات — التركية (مستوى A1). دروس أصلية كُتبت لهذه المنصة بصياغتنا؛ الحروف والتحيات والأرقام وقواعد اللغة معلومات عامة.
   لم يُنسخ نص أو تمرين من أي كتاب منشور. بنية الصفوف موضّحة في lang.js. */
(function () {
  "use strict";
  var D = window.MEEP_LABDATA = window.MEEP_LABDATA || {};
  function Q(ar, en, opts, a, why, big) { return { q: { ar: ar, en: en }, opts: opts, a: a, why: why ? { ar: why[0], en: why[1] } : null, big: big || "" }; }
  D.tr = {
    code: "tr", tts: "tr-TR", native: "Türkçe", level: "A1",
    name: { ar: "اللغة التركية", en: "Turkish" },
    tagline: { ar: "ابدأ من الصفر: الحروف، النطق، التحيات، الأرقام، ثم جمل كاملة. كل شيء بالصوت.", en: "Start from zero: letters, pronunciation, greetings, numbers, then full sentences. Everything with audio." },
    units: [
      { id: "start", ico: "🚀", kind: "tips", title: { ar: "ابدأ من هنا", en: "Start here" }, sub: { ar: "كيف تتعلم التركية بسرعة؟", en: "How to learn Turkish fast" },
        intro: { ar: "قبل الدروس: ثلاث معلومات تجعل التركية أسهل مما تتوقع.", en: "Before the lessons: three facts that make Turkish easier than you expect." },
        blocks: [
          { h: { ar: "1) تُكتب كما تُنطق", en: "1) It is written as it sounds" }, p: { ar: "الحروف لاتينية، ولكل حرف صوت واحد ثابت تقريبًا. إذا عرفت الحروف التسعة والعشرين (الوحدة التالية) استطعت قراءة أي كلمة تركية.", en: "The alphabet is Latin and each letter has one stable sound. Learn the 29 letters (next unit) and you can read any Turkish word." },
            ex: [["Türkiye", "تركيا", "Turkey"], ["üniversite", "جامعة", "university"], ["teşekkürler", "شكرًا", "thanks"]] },
          { h: { ar: "2) الكلمة تكبر بإضافات في آخرها", en: "2) Words grow by adding endings" }, p: { ar: "بدل حروف الجر والضمائر المنفصلة تضيف اللغة لواحق: ev (بيت) ← evde (في البيت) ← evlerde (في البيوت). لا توجد أداة تعريف ولا مذكر ومؤنث.", en: "Instead of separate prepositions, Turkish adds endings: ev (house) → evde (at home) → evlerde (in the houses). There are no articles and no grammatical gender." },
            ex: [["ev", "بيت", "house"], ["evde", "في البيت", "at home"], ["evlerde", "في البيوت", "in the houses"]] },
          { h: { ar: "3) الفعل في آخر الجملة", en: "3) The verb comes last" }, p: { ar: "ترتيب الجملة: الفاعل ثم المفعول ثم الفعل. مثال: Ali kitap okuyor = علي كتابًا يقرأ.", en: "Word order is subject – object – verb. Example: Ali kitap okuyor = Ali a book reads." },
            ex: [["Ali kitap okuyor.", "علي يقرأ كتابًا.", "Ali is reading a book."]] },
          { h: { ar: "طريقة الاستخدام", en: "How to use this lab" }, p: { ar: "اقرأ الدرس واضغط على 🔊 لتسمع، ثم كرّر بصوت عالٍ. بعدها تدرّب بالبطاقات والاختبارات. حين تتجاوز 70% تُنجز الوحدة وتكسب نقاطًا.", en: "Read the lesson, tap 🔊 to listen, then repeat out loud. Then practise with the cards and quizzes. Score 70% to complete the unit and earn XP." } }
        ] },
      { id: "alpha", ico: "🔤", kind: "sounds", title: { ar: "الحروف التسعة والعشرون", en: "The 29 letters" }, sub: { ar: "اسمع كل حرف وكلمة مثال", en: "Hear each letter and an example word" },
        intro: { ar: "اضغط على أي حرف لتسمع اسمه، وانتبه للحروف الخاصة: Ç Ğ I İ Ö Ş Ü.", en: "Tap a letter to hear its name, and pay attention to the special letters: Ç Ğ I İ Ö Ş Ü." },
        items: [
          ["A a", "a", "araba", "سيارة", "car", "فتحة قصيرة مفتوحة", "short open a", "araba"],
          ["B b", "be", "balık", "سمكة", "fish", "ب", "b", "balık"],
          ["C c", "ce", "cam", "زجاج", "glass", "ج (مثل جمل)", "like j in jam", "cam"],
          ["Ç ç", "çe", "çay", "شاي", "tea", "تش (مثل تشاي)", "like ch in chair", "çay"],
          ["D d", "de", "deniz", "بحر", "sea", "د", "d", "deniz"],
          ["E e", "e", "elma", "تفاحة", "apple", "بين الفتحة والكسرة", "like e in bed", "elma"],
          ["F f", "fe", "fil", "فيل", "elephant", "ف", "f", "fil"],
          ["G g", "ge", "gül", "وردة", "rose", "g (مثل go)", "hard g as in go", "gül"],
          ["Ğ ğ", "yumuşak ge", "dağ", "جبل", "mountain", "لا يُنطق؛ يمدّ الحرف قبله", "silent; lengthens the vowel", "dağ"],
          ["H h", "he", "hava", "هواء/طقس", "air/weather", "هـ واضحة", "clear h", "hava"],
          ["I ı", "ı", "ışık", "ضوء", "light", "بين الكسرة والضمة، شفتان مسترخيتان", "unrounded, like the a in 'sofa'", "ışık"],
          ["İ i", "i", "ip", "حبل", "rope", "كسرة قصيرة", "short i as in sit", "ip"],
          ["J j", "je", "jilet", "شفرة حلاقة", "razor blade", "ژ (مثل jour بالفرنسية)", "like s in measure", "jilet"],
          ["K k", "ke", "kitap", "كتاب", "book", "ك", "k", "kitap"],
          ["L l", "le", "limon", "ليمون", "lemon", "ل", "l", "limon"],
          ["M m", "me", "masa", "طاولة", "table", "م", "m", "masa"],
          ["N n", "ne", "nar", "رمّان", "pomegranate", "ن", "n", "nar"],
          ["O o", "o", "okul", "مدرسة", "school", "ضمة مستديرة", "rounded o", "okul"],
          ["Ö ö", "ö", "öğrenci", "طالب", "student", "ضمّ الشفتين مع لفظ كسرة (مثل ö الألمانية)", "like German ö: lips rounded, say 'e'", "öğrenci"],
          ["P p", "pe", "pencere", "نافذة", "window", "p (ليست في العربية)", "p as in pen", "pencere"],
          ["R r", "re", "renk", "لون", "colour", "ر خفيفة", "light tapped r", "renk"],
          ["S s", "se", "su", "ماء", "water", "س", "s", "su"],
          ["Ş ş", "şe", "şeker", "سكر", "sugar", "ش", "sh", "şeker"],
          ["T t", "te", "tuz", "ملح", "salt", "ت", "t", "tuz"],
          ["U u", "u", "uçak", "طائرة", "plane", "ضمة قصيرة", "short u as in put", "uçak"],
          ["Ü ü", "ü", "üzüm", "عنب", "grapes", "ضمّ الشفتين مع لفظ ياء (مثل ü الألمانية)", "like German ü: lips rounded, say 'ee'", "üzüm"],
          ["V v", "ve", "vapur", "عبّارة", "ferry", "v (ڤ)", "v", "vapur"],
          ["Y y", "ye", "yıldız", "نجمة", "star", "ي (حرف ساكن)", "y as in yes", "yıldız"],
          ["Z z", "ze", "zeytin", "زيتون", "olive", "ز", "z", "zeytin"]
        ],
        notes: [
          { h: { ar: "انتبه: ı و i حرفان مختلفان", en: "Careful: ı and i are different letters" }, p: { ar: "في التركية i بنقطة وı بلا نقطة، والكبير İ وI. فـ kır (ريف) غير kir (وسخ). كذلك ö وü وç وş وğ حروف مستقلة وليست «أ» بزخرفة.", en: "Turkish has dotted i and dotless ı, with capitals İ and I, so kır (countryside) is not kir (dirt). Also ö, ü, ç, ş and ğ are separate letters, not decorated versions." },
            ex: [["kır", "ريف / حقول", "countryside"], ["kir", "وسخ", "dirt"], ["ışık", "ضوء", "light"], ["ip", "حبل", "rope"]] }
        ] },
      { id: "greet", ico: "👋", kind: "vocab", title: { ar: "التحيات والعبارات الأولى", en: "Greetings and first phrases" }, sub: { ar: "30 عبارة تحتاجها في أول يوم", en: "30 phrases for your first day" },
        intro: { ar: "اضغط على أي عبارة لتسمعها. ابدأ بالتحية والشكر والاعتذار.", en: "Tap any phrase to hear it. Start with greeting, thanking and apologising." },
        items: [
          ["Merhaba", "مرحبًا", "Hello"], ["Selam", "سلام (غير رسمي)", "Hi (informal)"], ["Günaydın", "صباح الخير", "Good morning"], ["İyi günler", "نهارك سعيد", "Good day"],
          ["İyi akşamlar", "مساء الخير", "Good evening"], ["İyi geceler", "تصبح على خير", "Good night"], ["Hoş geldiniz", "أهلًا بكم (عند الاستقبال)", "Welcome"], ["Hoş bulduk", "أهلًا بك (ردًّا على الترحيب)", "Thank you (reply to welcome)"],
          ["Nasılsın?", "كيف حالك؟", "How are you?"], ["İyiyim, teşekkürler", "بخير، شكرًا", "I'm fine, thanks"], ["Sen nasılsın?", "وأنت كيف حالك؟", "And you?"], ["Adın ne?", "ما اسمك؟", "What's your name?"],
          ["Benim adım Ali", "اسمي علي", "My name is Ali"], ["Memnun oldum", "سررت بمعرفتك", "Nice to meet you"], ["Nerelisin?", "من أين أنت؟", "Where are you from?"], ["Yemenliyim", "أنا يمني", "I'm Yemeni"],
          ["Teşekkür ederim", "أشكرك", "Thank you"], ["Rica ederim", "عفوًا", "You're welcome"], ["Lütfen", "من فضلك", "Please"], ["Özür dilerim", "أعتذر", "I'm sorry"],
          ["Pardon", "المعذرة", "Excuse me"], ["Evet", "نعم", "Yes"], ["Hayır", "لا", "No"], ["Tamam", "حسنًا", "OK"],
          ["Anlamıyorum", "لا أفهم", "I don't understand"], ["Yavaş konuşur musunuz?", "هل تتكلم ببطء من فضلك؟", "Could you speak slowly?"], ["Tekrar eder misiniz?", "هل تعيد من فضلك؟", "Could you repeat?"],
          ["Görüşürüz", "نراك لاحقًا", "See you"], ["Hoşça kal", "مع السلامة (لمن يبقى)", "Goodbye (to the one staying)"], ["Güle güle", "مع السلامة (لمن يغادر)", "Goodbye (to the one leaving)"]
        ] },
      { id: "num", ico: "🔢", kind: "vocab", title: { ar: "الأرقام", en: "Numbers" }, sub: { ar: "من 0 إلى 1000", en: "From 0 to 1000" },
        intro: { ar: "الأرقام بسيطة: بعد العشرة تُركَّب الكلمات، فـ 21 = yirmi bir (عشرون + واحد).", en: "Numbers are simple: after ten they combine, so 21 = yirmi bir (twenty + one)." },
        items: [
          ["sıfır", "صفر (0)", "zero (0)"], ["bir", "واحد (1)", "one (1)"], ["iki", "اثنان (2)", "two (2)"], ["üç", "ثلاثة (3)", "three (3)"], ["dört", "أربعة (4)", "four (4)"],
          ["beş", "خمسة (5)", "five (5)"], ["altı", "ستة (6)", "six (6)"], ["yedi", "سبعة (7)", "seven (7)"], ["sekiz", "ثمانية (8)", "eight (8)"], ["dokuz", "تسعة (9)", "nine (9)"],
          ["on", "عشرة (10)", "ten (10)"], ["on bir", "أحد عشر (11)", "eleven (11)"], ["on iki", "اثنا عشر (12)", "twelve (12)"], ["yirmi", "عشرون (20)", "twenty (20)"], ["otuz", "ثلاثون (30)", "thirty (30)"],
          ["kırk", "أربعون (40)", "forty (40)"], ["elli", "خمسون (50)", "fifty (50)"], ["altmış", "ستون (60)", "sixty (60)"], ["yetmiş", "سبعون (70)", "seventy (70)"], ["seksen", "ثمانون (80)", "eighty (80)"],
          ["doksan", "تسعون (90)", "ninety (90)"], ["yüz", "مئة (100)", "hundred (100)"], ["bin", "ألف (1000)", "thousand (1000)"], ["yirmi bir", "واحد وعشرون (21)", "twenty-one (21)"]
        ] },
      { id: "daily", ico: "🏠", kind: "vocab", title: { ar: "كلمات الحياة اليومية", en: "Everyday words" }, sub: { ar: "أسرة، طعام، أماكن", en: "Family, food, places" },
        intro: { ar: "كلمات تستعملها كل يوم في المدينة والجامعة والسوق.", en: "Words you will use every day in the city, university and market." },
        items: [
          ["anne", "أم", "mother"], ["baba", "أب", "father"], ["kardeş", "أخ/أخت (شقيق)", "sibling"], ["arkadaş", "صديق", "friend"], ["öğretmen", "معلّم", "teacher"], ["öğrenci", "طالب", "student"], ["doktor", "طبيب", "doctor"], ["çocuk", "طفل", "child"],
          ["su", "ماء", "water"], ["çay", "شاي", "tea"], ["kahve", "قهوة", "coffee"], ["süt", "حليب", "milk"], ["ekmek", "خبز", "bread"], ["pirinç", "أرز", "rice"], ["et", "لحم", "meat"], ["tavuk", "دجاج", "chicken"], ["balık", "سمك", "fish"], ["meyve", "فاكهة", "fruit"], ["sebze", "خضار", "vegetables"], ["yumurta", "بيضة", "egg"], ["peynir", "جبن", "cheese"],
          ["ev", "بيت", "house"], ["okul", "مدرسة", "school"], ["üniversite", "جامعة", "university"], ["yurt", "سكن طلابي", "dormitory"], ["hastane", "مستشفى", "hospital"], ["otel", "فندق", "hotel"], ["havalimanı", "مطار", "airport"], ["otobüs", "حافلة", "bus"], ["durak", "موقف", "stop"], ["market", "سوبرماركت", "supermarket"], ["banka", "بنك", "bank"], ["eczane", "صيدلية", "pharmacy"], ["müze", "متحف", "museum"], ["cami", "مسجد", "mosque"], ["şehir", "مدينة", "city"]
        ] },
      { id: "time", ico: "📅", kind: "vocab", title: { ar: "الأيام والألوان والصفات", en: "Days, colours, adjectives" }, sub: { ar: "الأسبوع والوقت والوصف", en: "The week, time and description" },
        items: [
          ["Pazartesi", "الاثنين", "Monday"], ["Salı", "الثلاثاء", "Tuesday"], ["Çarşamba", "الأربعاء", "Wednesday"], ["Perşembe", "الخميس", "Thursday"], ["Cuma", "الجمعة", "Friday"], ["Cumartesi", "السبت", "Saturday"], ["Pazar", "الأحد", "Sunday"],
          ["bugün", "اليوم", "today"], ["yarın", "غدًا", "tomorrow"], ["dün", "أمس", "yesterday"], ["şimdi", "الآن", "now"], ["sabah", "الصباح", "morning"], ["akşam", "المساء", "evening"], ["gece", "الليل", "night"],
          ["kırmızı", "أحمر", "red"], ["mavi", "أزرق", "blue"], ["yeşil", "أخضر", "green"], ["sarı", "أصفر", "yellow"], ["siyah", "أسود", "black"], ["beyaz", "أبيض", "white"],
          ["büyük", "كبير", "big"], ["küçük", "صغير", "small"], ["iyi", "جيد", "good"], ["kötü", "سيئ", "bad"], ["yeni", "جديد", "new"], ["güzel", "جميل", "beautiful"], ["çok", "كثير/جدًا", "very/many"], ["az", "قليل", "little/few"]
        ] },
      { id: "dlg", ico: "💬", kind: "dialog", title: { ar: "حوار: التعارف في الجامعة", en: "Dialogue: meeting at university" }, sub: { ar: "اسمع الحوار كاملًا ثم رتّب جُمله", en: "Hear it in full, then rebuild the sentences" },
        intro: { ar: "اضغط على كل جملة لتسمعها أو على «استمع للحوار كاملًا».", en: "Tap any line to hear it, or play the whole dialogue." },
        lines: [
          ["Ali", "Merhaba! Benim adım Ali.", "مرحبًا! اسمي علي.", "Hello! My name is Ali."],
          ["Elif", "Merhaba Ali, ben Elif. Memnun oldum.", "مرحبًا يا علي، أنا إليف. سررت بمعرفتك.", "Hello Ali, I'm Elif. Nice to meet you."],
          ["Ali", "Ben de memnun oldum. Nerelisin?", "وأنا سررت أيضًا. من أين أنت؟", "Nice to meet you too. Where are you from?"],
          ["Elif", "Ben İstanbulluyum. Sen?", "أنا من إسطنبول. وأنت؟", "I'm from Istanbul. And you?"],
          ["Ali", "Ben Yemenliyim. Üniversitede öğrenciyim.", "أنا يمني. أنا طالب في الجامعة.", "I'm Yemeni. I'm a student at the university."],
          ["Elif", "Ne okuyorsun?", "ماذا تدرس؟", "What are you studying?"],
          ["Ali", "Mühendislik okuyorum.", "أدرس الهندسة.", "I'm studying engineering."],
          ["Elif", "Çok güzel! Yarın görüşürüz.", "جميل جدًا! نراك غدًا.", "Great! See you tomorrow."],
          ["Ali", "Görüşürüz!", "إلى اللقاء!", "See you!"]
        ] },
      { id: "g1", ico: "🧩", kind: "grammar", title: { ar: "قواعد 1: انسجام الحروف والجمع والكينونة", en: "Grammar 1: harmony, plurals, 'to be'" }, sub: { ar: "أهم قاعدة في التركية", en: "The most important rule in Turkish" },
        blocks: [
          { h: { ar: "انسجام الحروف المتحركة", en: "Vowel harmony" }, p: { ar: "حروف الإضافات تتغير لتنسجم مع آخر حرف متحرك في الكلمة. الحروف المتحركة: خلفية (a ı o u) وأمامية (e i ö ü). الجمع -lar بعد الخلفية و-ler بعد الأمامية.", en: "Endings change to match the last vowel of the word. Vowels are back (a ı o u) or front (e i ö ü). The plural is -lar after back vowels and -ler after front vowels." },
            ex: [["kitap → kitaplar", "كتب", "books", "kitaplar"], ["araba → arabalar", "سيارات", "cars", "arabalar"], ["ev → evler", "بيوت", "houses", "evler"], ["öğrenci → öğrenciler", "طلاب", "students", "öğrenciler"], ["göz → gözler", "عيون", "eyes", "gözler"]] },
          { h: { ar: "«أكون» لاحقة وليست كلمة", en: "'To be' is an ending, not a word" }, p: { ar: "نضيف إلى الاسم: -(y)im / -sin / (بلا لاحقة) / -(y)iz / -siniz / -ler. يتغير حرف i حسب الانسجام: öğrenciyim لكن doktorum.", en: "Add to the noun: -(y)im / -sin / (nothing) / -(y)iz / -siniz / -ler. The vowel follows harmony: öğrenciyim but doktorum." },
            ex: [["Ben öğrenciyim.", "أنا طالب.", "I am a student."], ["Sen öğrencisin.", "أنت طالب.", "You are a student."], ["O öğrenci.", "هو طالب.", "He is a student."], ["Biz öğrenciyiz.", "نحن طلاب.", "We are students."], ["Siz öğrencisiniz.", "أنتم طلاب.", "You are students."], ["Ben doktorum.", "أنا طبيب.", "I am a doctor."]] },
          { h: { ar: "السؤال والنفي", en: "Questions and negatives" }, p: { ar: "أداة السؤال mi (mı/mu/mü) كلمة منفصلة. والنفي مع الاسم بكلمة değil.", en: "The question particle mi (mı/mu/mü) is a separate word. Negation with a noun uses değil." },
            ex: [["Öğrenci misin?", "هل أنت طالب؟", "Are you a student?"], ["Evet, öğrenciyim.", "نعم، أنا طالب.", "Yes, I am a student."], ["Hayır, öğrenci değilim.", "لا، لست طالبًا.", "No, I am not a student."]] }
        ],
        quiz: [
          Q("ما جمع kitap (كتاب)؟", "What is the plural of kitap (book)?", ["kitaplar", "kitapler", "kitapları"], 0, ["الكلمة تنتهي بحرف خلفي (a) فنستعمل -lar.", "The last vowel is back (a), so we use -lar."]),
          Q("ما جمع ev (بيت)؟", "What is the plural of ev (house)?", ["evlar", "evler", "evleri"], 1, ["الحرف e أمامي فنستعمل -ler.", "The vowel e is front, so we use -ler."]),
          Q("ما جمع okul (مدرسة)؟", "What is the plural of okul (school)?", ["okuller", "okullar", "okullır"], 1, ["الحرف u خلفي فنستعمل -lar.", "The vowel u is back, so we use -lar."]),
          Q("ما جمع göz (عين)؟", "What is the plural of göz (eye)?", ["gözlar", "gözler", "gözlür"], 1, ["ö أمامي فنستعمل -ler.", "ö is front, so we use -ler."]),
          Q("أكمل: Ben öğrenci___ (أنا طالب)", "Complete: Ben öğrenci___ (I am a student)", ["öğrenciyim", "öğrenciyım", "öğrencisin", "öğrenciyiz"], 0, ["بعد حرف متحرك نضيف y: öğrenci + yim.", "After a vowel we add y: öğrenci + yim."]),
          Q("أكمل: Sen doktor___ (أنت طبيب)", "Complete: Sen doktor___ (You are a doctor)", ["doktorsin", "doktorsun", "doktorum", "doktoruz"], 1, ["آخر حرف متحرك o فتصبح اللاحقة -sun.", "The last vowel is o, so the ending is -sun."]),
          Q("أكمل: Biz Yemenli___ (نحن يمنيون)", "Complete: Biz Yemenli___ (We are Yemeni)", ["Yemenliyim", "Yemenliyiz", "Yemenlisiniz", "Yemenliler"], 1, ["لاحقة «نحن» هي -(y)iz.", "The 'we' ending is -(y)iz."]),
          Q("أكمل السؤال: Sen öğrenci ___?", "Complete the question: Sen öğrenci ___?", ["mi", "misin", "mısın", "midir"], 1, ["نضيف mi مع لاحقة الضمير: misin.", "We use mi plus the pronoun ending: misin."]),
          Q("كيف تقول: لستُ طالبًا؟", "How do you say: I am not a student?", ["Öğrenci değilim.", "Öğrenci yokum.", "Öğrenci mi?"], 0, ["النفي مع الاسم: değil + لاحقة الضمير.", "Negation with a noun: değil + the person ending."]),
          Q("أكمل: Siz öğretmen___ (أنتم معلمون)", "Complete: Siz öğretmen___ (You are teachers)", ["öğretmensiniz", "öğretmeniz", "öğretmenim", "öğretmenler"], 0, ["لاحقة «أنتم» هي -siniz.", "The 'you (plural)' ending is -siniz."])
        ] },
      { id: "g2", ico: "🧠", kind: "grammar", title: { ar: "قواعد 2: المكان والزمن الحاضر والنفي", en: "Grammar 2: place, present tense, negation" }, sub: { ar: "-de/-da، var/yok، -iyor", en: "-de/-da, var/yok, -iyor" },
        blocks: [
          { h: { ar: "«في» لاحقة: -de / -da", en: "'In/at' is an ending: -de / -da" }, p: { ar: "بعد حرف خلفي -da وبعد أمامي -de. وإذا انتهت الكلمة بحرف مهموس (p ç t k f h s ş) صارت -ta / -te.", en: "After a back vowel use -da, after a front vowel -de. If the word ends in a voiceless consonant (p ç t k f h s ş) it becomes -ta / -te." },
            ex: [["evde", "في البيت", "at home"], ["okulda", "في المدرسة", "at school"], ["şehirde", "في المدينة", "in the city"], ["kitapta", "في الكتاب", "in the book"], ["Ankara'da", "في أنقرة", "in Ankara"], ["Yemen'de", "في اليمن", "in Yemen"]] },
          { h: { ar: "var و yok: يوجد ولا يوجد", en: "var and yok: there is / there isn't" }, p: { ar: "نكوّن «يوجد في المكان كذا» بوضع المكان بلاحقة -de ثم var أو yok.", en: "To say 'there is X in a place', put the place in -de and add var or yok." },
            ex: [["Evde su var.", "في البيت ماء.", "There is water at home."], ["Masada kitap yok.", "ليس على الطاولة كتاب.", "There is no book on the table."], ["Okulda öğretmen var mı?", "هل يوجد معلم في المدرسة؟", "Is there a teacher at school?"]] },
          { h: { ar: "الزمن الحاضر المستمر: -iyor", en: "Present continuous: -iyor" }, p: { ar: "جذر الفعل + -(i/ı/u/ü)yor + لاحقة الشخص: ‏-um / -sun / (لا شيء) / -uz / -sunuz / -lar. بعض الجذور تتغير: git → gidiyorum.", en: "Verb stem + -(i/ı/u/ü)yor + person ending: -um / -sun / (nothing) / -uz / -sunuz / -lar. Some stems change: git → gidiyorum." },
            ex: [["Ben okuyorum.", "أنا أقرأ.", "I am reading."], ["Sen geliyorsun.", "أنت تأتي.", "You are coming."], ["O gidiyor.", "هو ذاهب.", "He is going."], ["Biz çalışıyoruz.", "نحن نعمل.", "We are working."], ["Onlar geliyorlar.", "هم قادمون.", "They are coming."]] },
          { h: { ar: "النفي ثم الترتيب", en: "Negation and word order" }, p: { ar: "النفي بإضافة -me/-ma قبل -iyor: gelmiyorum (لا آتي). والفعل دائمًا في آخر الجملة: Ali kitap okuyor.", en: "Negate by adding -me/-ma before -iyor: gelmiyorum (I'm not coming). The verb stays last: Ali kitap okuyor." },
            ex: [["Gelmiyorum.", "لا آتي.", "I am not coming."], ["Anlamıyorum.", "لا أفهم.", "I don't understand."], ["Ali kitap okuyor.", "علي يقرأ كتابًا.", "Ali is reading a book."]] }
        ],
        quiz: [
          Q("ماذا تعني evde؟", "What does evde mean?", [{ ar: "في البيت", en: "at home" }, { ar: "من البيت", en: "from home" }, { ar: "إلى البيت", en: "to home" }], 0, ["ev (بيت) + -de (في).", "ev (house) + -de (at/in)."]),
          Q("أكمل: okul + (في) = ?", "Complete: okul + (in/at) = ?", ["okulde", "okulda", "okulta", "okulte"], 1, ["u حرف خلفي وآخر الكلمة l ليس مهموسًا: -da.", "u is back and l is voiced: -da."]),
          Q("أكمل: kitap + (في) = ?", "Complete: kitap + (in) = ?", ["kitapda", "kitapta", "kitapde", "kitapte"], 1, ["p مهموس فنختار -ta.", "p is voiceless so we use -ta."]),
          Q("كيف تقول «في أنقرة»؟", "How do you say 'in Ankara'?", ["Ankara'da", "Ankara'de", "Ankara'ta"], 0, ["a خلفي: -da.", "a is back: -da."]),
          Q("ماذا تعني «Evde su var.»؟", "What does 'Evde su var.' mean?", [{ ar: "في البيت ماء.", en: "There is water at home." }, { ar: "الماء ليس في البيت.", en: "There is no water at home." }, { ar: "أين الماء؟", en: "Where is the water?" }], 0, ["var = يوجد.", "var = there is."]),
          Q("ماذا تعني «Masada kitap yok.»؟", "What does 'Masada kitap yok.' mean?", [{ ar: "ليس على الطاولة كتاب.", en: "There is no book on the table." }, { ar: "على الطاولة كتاب.", en: "There is a book on the table." }, { ar: "الكتاب جديد.", en: "The book is new." }], 0, ["yok = لا يوجد.", "yok = there isn't."]),
          Q("أنا أقرأ = Ben ___ (okumak)", "I am reading = Ben ___ (okumak)", ["okuyorum", "okurum", "okuyorsun", "okuyor"], 0, ["oku + yor + um.", "oku + yor + um."]),
          Q("أنت تأتي = Sen ___ (gelmek)", "You are coming = Sen ___ (gelmek)", ["geliyorum", "geliyorsun", "geliyoruz", "geliyor"], 1, ["لاحقة «أنت» -sun.", "The 'you' ending is -sun."]),
          Q("كيف تقول «لا آتي»؟", "How do you say 'I am not coming'?", ["Gelmiyorum.", "Gelyorum değil.", "Geliyorum yok."], 0, ["gel + mi + yor + um.", "gel + mi + yor + um."]),
          Q("ماذا تعني «Ali kitap okuyor.»؟", "What does 'Ali kitap okuyor.' mean?", [{ ar: "علي يقرأ كتابًا.", en: "Ali is reading a book." }, { ar: "الكتاب يقرأ علي.", en: "The book reads Ali." }, { ar: "علي لا يقرأ.", en: "Ali doesn't read." }], 0, ["الترتيب: فاعل + مفعول + فعل.", "Order: subject + object + verb."]),
          Q("أكمل: Onlar çalış___ (هم يعملون)", "Complete: Onlar çalış___ (They are working)", ["ıyorlar", "ıyoruz", "ıyorum", "ıyorsun"], 0, ["لاحقة «هم» -lar.", "The 'they' ending is -lar."])
        ] }
    ]
  };
})();
