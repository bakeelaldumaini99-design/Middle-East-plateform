/* مختبر اللغات — الصينية (مستوى المبتدئ، قريب من HSK 1). دروس أصلية كُتبت لهذه المنصة بصياغتنا؛
   الحروف والبينيين والأرقام والتحيات معلومات عامة عن اللغة. لم يُنسخ نص أو تمرين أو قائمة من أي كتاب منشور.
   عناصر المفردات: [الكلمة، العربية، الإنجليزية، البينيين]. بنية الصفوف موضّحة في lang.js. */
(function () {
  "use strict";
  var D = window.MEEP_LABDATA = window.MEEP_LABDATA || {};
  function Q(ar, en, opts, a, why, big) { return { q: { ar: ar, en: en }, opts: opts, a: a, why: why ? { ar: why[0], en: why[1] } : null, big: big || "" }; }
  D.zh = {
    code: "zh", tts: "zh-CN", native: "中文", level: "HSK 1",
    name: { ar: "اللغة الصينية", en: "Chinese" },
    tagline: { ar: "ابدأ بالبينيين والنغمات الأربع، ثم التحيات والأرقام والجمل البسيطة، وتعلّم كتابة الحروف الصينية.", en: "Start with pinyin and the four tones, then greetings, numbers, simple sentences and writing characters." },
    units: [
      { id: "start", ico: "🚀", kind: "tips", title: { ar: "ابدأ من هنا", en: "Start here" }, sub: { ar: "ما الذي يميّز الصينية؟", en: "What makes Chinese different?" },
        intro: { ar: "الصينية أسهل في القواعد من كثير من اللغات، وأصعب في النطق والكتابة. هذه هي الخريطة.", en: "Chinese has simpler grammar than many languages, but harder pronunciation and writing. Here is the map." },
        blocks: [
          { h: { ar: "1) البينيين: كتابة الصوت بحروف لاتينية", en: "1) Pinyin: sounds in Latin letters" }, p: { ar: "البينيين نظام يكتب نطق الحروف الصينية بحروف لاتينية. به تتعلم النطق قبل الحروف الصينية، وبه تكتب الصينية على الهاتف.", en: "Pinyin writes the sound of Chinese in Latin letters. You learn pronunciation with it before characters, and you type Chinese with it on a phone." },
            ex: [["你好", "مرحبًا", "hello", "你好", "nǐ hǎo"], ["谢谢", "شكرًا", "thanks", "谢谢", "xièxie"]] },
          { h: { ar: "2) النغمة جزء من الكلمة", en: "2) The tone is part of the word" }, p: { ar: "للمقطع الواحد أربع نغمات ونغمة خفيفة، وتغيّر النغمة المعنى كليًا: mā (أم) má (قنّب) mǎ (حصان) mà (يشتم).", en: "A syllable has four tones and a neutral tone, and the tone changes the meaning: mā (mother), má (hemp), mǎ (horse), mà (to scold)." },
            ex: [["妈", "أمّ", "mother", "妈", "mā"], ["马", "حصان", "horse", "马", "mǎ"]] },
          { h: { ar: "3) لا تصريف ولا جمع", en: "3) No conjugation, no plurals" }, p: { ar: "الفعل لا يتغير مع الزمن أو الضمير: 我去 (أنا أذهب)، 他去 (هو يذهب). الترتيب مثل الإنجليزية: فاعل + فعل + مفعول.", en: "Verbs do not change with person or tense: 我去 (I go), 他去 (he goes). Word order is subject + verb + object." },
            ex: [["我吃米饭。", "أنا آكل الأرز.", "I eat rice.", "我吃米饭", "wǒ chī mǐfàn"]] },
          { h: { ar: "4) الحروف الصينية تُحفظ شيئًا فشيئًا", en: "4) Characters are learned step by step" }, p: { ar: "لا تتعجل. تعلّم النطق والكلمات الشائعة أولًا، ثم أضف الحروف بمعدل قليل يوميًا. في الوحدة الأخيرة لوحة لتجريب كتابة الحروف.", en: "Do not rush. Learn pronunciation and common words first, then add a few characters a day. The last unit has a pad to trace characters." } }
        ] },
      { id: "init", ico: "🔤", kind: "sounds", title: { ar: "البينيين 1: الأصوات الأولى", en: "Pinyin 1: initial sounds" }, sub: { ar: "٢٣ صوتًا في بداية المقطع", en: "23 sounds at the start of a syllable" },
        intro: { ar: "كل بطاقة تعرض الصوت وكلمة مثال بالصينية. اسمع الكلمة وركّز على أول صوت. التشبيهات العربية تقريبية.", en: "Each card shows the sound and an example word. Listen and focus on the first sound. Arabic comparisons are approximate." },
        items: [
          ["b", "爸", "爸", "أب (bà)", "dad (bà)", "ب غير مهموسة بلا نَفَس", "unaspirated b", "爸"],
          ["p", "怕", "怕", "يخاف (pà)", "afraid (pà)", "ب مع نَفَس قوي", "aspirated p, puff of air", "怕"],
          ["m", "妈", "妈", "أم (mā)", "mom (mā)", "م", "m", "妈"],
          ["f", "饭", "饭", "طعام/أرز (fàn)", "meal (fàn)", "ف", "f", "饭"],
          ["d", "大", "大", "كبير (dà)", "big (dà)", "د بلا نَفَس", "unaspirated d", "大"],
          ["t", "他", "他", "هو (tā)", "he (tā)", "ت مع نَفَس", "aspirated t", "他"],
          ["n", "你", "你", "أنت (nǐ)", "you (nǐ)", "ن", "n", "你"],
          ["l", "来", "来", "يأتي (lái)", "come (lái)", "ل", "l", "来"],
          ["g", "高", "高", "طويل (gāo)", "tall (gāo)", "g كما في go بلا نَفَس", "unaspirated g", "高"],
          ["k", "看", "看", "ينظر (kàn)", "look (kàn)", "ك مع نَفَس", "aspirated k", "看"],
          ["h", "好", "好", "جيد (hǎo)", "good (hǎo)", "هـ مع احتكاك من الحلق", "h with friction", "好"],
          ["j", "家", "家", "بيت (jiā)", "home (jiā)", "ج رقيقة، اللسان مسطّح", "soft j, flat tongue", "家"],
          ["q", "七", "七", "سبعة (qī)", "seven (qī)", "تش رقيقة مع نَفَس", "soft aspirated ch", "七"],
          ["x", "谢", "谢", "شكرًا (xiè)", "thanks (xiè)", "بين س وش رقيقة", "soft sh, between s and sh", "谢"],
          ["zh", "中", "中", "وسط (zhōng)", "middle (zhōng)", "ج مع التفاف اللسان للخلف", "j with the tongue curled back", "中"],
          ["ch", "吃", "吃", "يأكل (chī)", "eat (chī)", "تش مع التفاف اللسان ونَفَس", "ch, tongue curled, aspirated", "吃"],
          ["sh", "是", "是", "يكون (shì)", "is (shì)", "ش مع التفاف اللسان", "sh, tongue curled", "是"],
          ["r", "人", "人", "إنسان (rén)", "person (rén)", "بين ر وژ، اللسان ملتفّ", "between r and zh, tongue curled", "人"],
          ["z", "在", "在", "في/موجود (zài)", "at/exist (zài)", "دز (ts مجهورة) بلا نَفَس", "dz, unaspirated", "在"],
          ["c", "菜", "菜", "طبق/خضار (cài)", "dish (cài)", "تس مع نَفَس", "ts, aspirated", "菜"],
          ["s", "三", "三", "ثلاثة (sān)", "three (sān)", "س", "s", "三"],
          ["y", "一", "一", "واحد (yī)", "one (yī)", "ي", "y", "一"],
          ["w", "我", "我", "أنا (wǒ)", "I/me (wǒ)", "و", "w", "我"]
        ],
        notes: [
          { h: { ar: "النَّفَس: الفرق بين b/p و d/t و g/k", en: "Aspiration: b/p, d/t, g/k" }, p: { ar: "ضع ورقة أمام فمك: مع p و t و k تتحرك الورقة بنفخة هواء، ومع b و d و g لا تتحرك. هذا الفرق هو الذي يميّز الكلمات.", en: "Hold a piece of paper in front of your mouth: it moves with p, t and k (a puff of air) but not with b, d and g. This difference separates words." } }
        ] },
      { id: "fin", ico: "🔡", kind: "sounds", title: { ar: "البينيين 2: الأصوات المتحركة", en: "Pinyin 2: finals (vowels)" }, sub: { ar: "الأصوات التي تأتي بعد البداية", en: "The part after the first sound" },
        items: [
          ["a", "阿", "阿", "آ (ā)", "ah (ā)", "فتحة واسعة", "open a", "阿"],
          ["o", "哦", "哦", "أوه (ò)", "oh (ò)", "ضمة مستديرة", "rounded o", "哦"],
          ["e", "饿", "饿", "جائع (è)", "hungry (è)", "بين الضمة والكسرة، الحلق مسترخٍ", "relaxed back vowel, like 'uh'", "饿"],
          ["i", "一", "一", "واحد (yī)", "one (yī)", "ياء", "ee", "一"],
          ["u", "五", "五", "خمسة (wǔ)", "five (wǔ)", "واو/ضمة", "oo", "五"],
          ["ü", "鱼", "鱼", "سمكة (yú)", "fish (yú)", "اضمم الشفتين وانطق ياء", "lips rounded, say 'ee'", "鱼"],
          ["ai", "爱", "爱", "حب (ài)", "love (ài)", "مثل «آي»", "like 'eye'", "爱"],
          ["ei", "给", "给", "يعطي (gěi)", "give (gěi)", "مثل «ِيْ»", "like 'ay'", "给"],
          ["ao", "好", "好", "جيد (hǎo)", "good (hǎo)", "مثل «آو»", "like 'ow'", "好"],
          ["ou", "狗", "狗", "كلب (gǒu)", "dog (gǒu)", "مثل «أُو»", "like 'oh'", "狗"],
          ["an", "三", "三", "ثلاثة (sān)", "three (sān)", "آن", "an", "三"],
          ["en", "人", "人", "إنسان (rén)", "person (rén)", "ـِن", "en", "人"],
          ["ang", "上", "上", "فوق (shàng)", "up (shàng)", "آنغ (أنف)", "ahng, nasal", "上"],
          ["eng", "冷", "冷", "بارد (lěng)", "cold (lěng)", "ُنغ", "ung, nasal", "冷"],
          ["ong", "中", "中", "وسط (zhōng)", "middle (zhōng)", "أونغ", "ong, nasal", "中"],
          ["ia", "家", "家", "بيت (jiā)", "home (jiā)", "ياء + آ", "ee + ah", "家"]
        ],
        modes: ["flash", "hearglyph", "exglyph"] },
      { id: "tone", ico: "🎶", kind: "tones", title: { ar: "النغمات الأربع", en: "The four tones" }, sub: { ar: "اسمع الفرق بين mā má mǎ mà", en: "Hear the difference: mā má mǎ mà" },
        intro: { ar: "اضغط على كل بطاقة لتسمع النغمة. خذ وقتك: هذه أهم وحدة في الصينية.", en: "Tap each card to hear the tone. Take your time: this is the most important unit in Chinese." },
        notes: [
          { h: { ar: "ثلاث قواعد لتغيّر النغمة", en: "Three tone-change rules" }, p: { ar: "1) نغمتان ثالثتان متتاليتان: الأولى تصير ثانية، فتنطق 你好 «ني هاو». 2) 不 تصير bú قبل نغمة رابعة: 不是 búshì. 3) 一 تصير yí قبل نغمة رابعة وyì قبل غيرها: 一个 yí gè، 一百 yìbǎi.", en: "1) Two third tones in a row: the first becomes second, so 你好 is pronounced ní hǎo. 2) 不 becomes bú before a fourth tone: 不是 búshì. 3) 一 becomes yí before a fourth tone and yì before others: 一个 yí gè, 一百 yìbǎi." },
            ex: [["你好", "مرحبًا (نطقها ní hǎo)", "hello (said ní hǎo)", "你好", "nǐ hǎo → ní hǎo"], ["不是", "ليس", "is not", "不是", "bú shì"], ["一个", "واحد (مع المقيّس)", "one (with a measure word)", "一个", "yí gè"]] }
        ] },
      { id: "greet", ico: "👋", kind: "vocab", title: { ar: "التحيات والعبارات الأولى", en: "Greetings and first phrases" }, sub: { ar: "٢٣ عبارة للأيام الأولى", en: "23 phrases for the first days" },
        intro: { ar: "اضغط على أي عبارة لتسمعها. البينيين ظاهر بجانبها (يمكنك إخفاؤه من الشريط أعلاه).", en: "Tap a phrase to hear it. Pinyin is shown beside it (you can hide it using the bar above)." },
        items: [
          ["你好", "مرحبًا", "Hello", "nǐ hǎo"], ["您好", "مرحبًا (باحترام)", "Hello (polite)", "nín hǎo"], ["早上好", "صباح الخير", "Good morning", "zǎoshang hǎo"], ["晚上好", "مساء الخير", "Good evening", "wǎnshang hǎo"], ["晚安", "تصبح على خير", "Good night", "wǎn'ān"],
          ["谢谢", "شكرًا", "Thank you", "xièxie"], ["不客气", "عفوًا", "You're welcome", "bú kèqi"], ["对不起", "آسف", "Sorry", "duìbuqǐ"], ["没关系", "لا بأس", "It's OK", "méi guānxi"], ["请", "من فضلك / تفضّل", "Please", "qǐng"], ["再见", "إلى اللقاء", "Goodbye", "zàijiàn"],
          ["你好吗？", "كيف حالك؟", "How are you?", "nǐ hǎo ma?"], ["我很好", "أنا بخير", "I'm fine", "wǒ hěn hǎo"], ["你叫什么名字？", "ما اسمك؟", "What's your name?", "nǐ jiào shénme míngzi?"], ["我叫阿里", "اسمي علي", "My name is Ali", "wǒ jiào Ālǐ"],
          ["很高兴认识你", "سررت بمعرفتك", "Nice to meet you", "hěn gāoxìng rènshi nǐ"], ["你是哪国人？", "من أي بلد أنت؟", "Which country are you from?", "nǐ shì nǎ guó rén?"], ["我是也门人", "أنا يمني", "I'm Yemeni", "wǒ shì Yěmén rén"],
          ["是", "نعم / يكون", "yes / to be", "shì"], ["不是", "لا / ليس", "no / is not", "bú shì"], ["我不懂", "لا أفهم", "I don't understand", "wǒ bù dǒng"], ["请再说一遍", "أعد من فضلك", "Please say it again", "qǐng zài shuō yí biàn"], ["请说慢一点", "تكلّم ببطء من فضلك", "Please speak more slowly", "qǐng shuō màn yìdiǎn"]
        ] },
      { id: "num", ico: "🔢", kind: "vocab", title: { ar: "الأرقام والوقت", en: "Numbers and time" }, sub: { ar: "من 0 إلى 1000، والأيام", en: "From 0 to 1000, plus days" },
        intro: { ar: "الأرقام منتظمة: 11 = عشرة + واحد (十一)، و20 = اثنان + عشرة (二十).", en: "Numbers are regular: 11 = ten + one (十一), 20 = two + ten (二十)." },
        items: [
          ["零", "صفر", "zero", "líng"], ["一", "واحد", "one", "yī"], ["二", "اثنان", "two", "èr"], ["三", "ثلاثة", "three", "sān"], ["四", "أربعة", "four", "sì"], ["五", "خمسة", "five", "wǔ"], ["六", "ستة", "six", "liù"], ["七", "سبعة", "seven", "qī"], ["八", "ثمانية", "eight", "bā"], ["九", "تسعة", "nine", "jiǔ"], ["十", "عشرة", "ten", "shí"],
          ["十一", "أحد عشر", "eleven", "shíyī"], ["二十", "عشرون", "twenty", "èrshí"], ["一百", "مئة", "one hundred", "yìbǎi"], ["一千", "ألف", "one thousand", "yìqiān"],
          ["今天", "اليوم", "today", "jīntiān"], ["明天", "غدًا", "tomorrow", "míngtiān"], ["昨天", "أمس", "yesterday", "zuótiān"], ["现在", "الآن", "now", "xiànzài"], ["星期一", "الاثنين", "Monday", "xīngqīyī"], ["星期天", "الأحد", "Sunday", "xīngqītiān"], ["三点", "الساعة الثالثة", "three o'clock", "sān diǎn"], ["年", "سنة", "year", "nián"], ["月", "شهر", "month", "yuè"]
        ] },
      { id: "core", ico: "📚", kind: "vocab", title: { ar: "كلمات المبتدئ الأساسية", en: "Core beginner words" }, sub: { ar: "٥٠ كلمة من أكثر الكلمات استعمالًا", en: "50 high-use words" },
        items: [
          ["我", "أنا", "I / me", "wǒ"], ["你", "أنت", "you", "nǐ"], ["他", "هو", "he", "tā"], ["她", "هي", "she", "tā"], ["我们", "نحن", "we", "wǒmen"], ["你们", "أنتم", "you (plural)", "nǐmen"], ["他们", "هم", "they", "tāmen"],
          ["的", "أداة الملكية ('s)", "possessive particle", "de"], ["是", "يكون", "to be", "shì"], ["有", "يملك / يوجد", "to have", "yǒu"], ["没有", "لا يملك / لا يوجد", "to not have", "méiyǒu"], ["在", "في / موجود في", "at / to be at", "zài"],
          ["这", "هذا", "this", "zhè"], ["那", "ذاك", "that", "nà"], ["什么", "ماذا", "what", "shénme"], ["谁", "من", "who", "shéi"], ["哪", "أي", "which", "nǎ"],
          ["吃", "يأكل", "to eat", "chī"], ["喝", "يشرب", "to drink", "hē"], ["看", "ينظر / يقرأ", "to look / read", "kàn"], ["说", "يتكلم", "to speak", "shuō"], ["听", "يستمع", "to listen", "tīng"], ["写", "يكتب", "to write", "xiě"], ["学习", "يدرس", "to study", "xuéxí"], ["去", "يذهب", "to go", "qù"], ["来", "يأتي", "to come", "lái"], ["想", "يريد / يفكّر", "to want / think", "xiǎng"], ["喜欢", "يحب", "to like", "xǐhuan"], ["买", "يشتري", "to buy", "mǎi"], ["住", "يسكن", "to live (reside)", "zhù"],
          ["人", "إنسان", "person", "rén"], ["学生", "طالب", "student", "xuésheng"], ["老师", "معلّم", "teacher", "lǎoshī"], ["朋友", "صديق", "friend", "péngyou"], ["爸爸", "أب", "dad", "bàba"], ["妈妈", "أم", "mom", "māma"], ["家", "بيت / أسرة", "home / family", "jiā"], ["学校", "مدرسة", "school", "xuéxiào"], ["大学", "جامعة", "university", "dàxué"], ["中国", "الصين", "China", "Zhōngguó"], ["水", "ماء", "water", "shuǐ"], ["茶", "شاي", "tea", "chá"], ["米饭", "أرز", "cooked rice", "mǐfàn"], ["书", "كتاب", "book", "shū"], ["钱", "مال", "money", "qián"],
          ["好", "جيد", "good", "hǎo"], ["大", "كبير", "big", "dà"], ["小", "صغير", "small", "xiǎo"], ["多", "كثير", "many", "duō"], ["很", "جدًا", "very", "hěn"], ["也", "أيضًا", "also", "yě"]
        ] },
      { id: "dlg", ico: "💬", kind: "dialog", title: { ar: "حوار: التعارف", en: "Dialogue: introductions" }, sub: { ar: "طالب يمني يتعرف على صديقة صينية", en: "A Yemeni student meets a Chinese friend" },
        lines: [
          ["阿里", "你好！我叫阿里。", "مرحبًا! اسمي علي.", "Hello! My name is Ali.", "nǐ hǎo! wǒ jiào Ālǐ."],
          ["小红", "你好，我叫小红。很高兴认识你。", "مرحبًا، اسمي شياو هونغ. سررت بمعرفتك.", "Hello, I'm Xiaohong. Nice to meet you.", "nǐ hǎo, wǒ jiào Xiǎohóng. hěn gāoxìng rènshi nǐ."],
          ["阿里", "我也很高兴认识你。你是中国人吗？", "وأنا أيضًا. هل أنتِ صينية؟", "Nice to meet you too. Are you Chinese?", "wǒ yě hěn gāoxìng rènshi nǐ. nǐ shì Zhōngguórén ma?"],
          ["小红", "是，我是中国人。你呢？", "نعم، أنا صينية. وأنت؟", "Yes, I'm Chinese. And you?", "shì, wǒ shì Zhōngguórén. nǐ ne?"],
          ["阿里", "我是也门人。我是学生。", "أنا يمني. أنا طالب.", "I'm Yemeni. I'm a student.", "wǒ shì Yěmén rén. wǒ shì xuésheng."],
          ["小红", "你学习什么？", "ماذا تدرس؟", "What do you study?", "nǐ xuéxí shénme?"],
          ["阿里", "我学习中文。", "أدرس الصينية.", "I study Chinese.", "wǒ xuéxí Zhōngwén."],
          ["小红", "很好！再见！", "رائع! إلى اللقاء!", "Great! Goodbye!", "hěn hǎo! zàijiàn!"],
          ["阿里", "再见！", "إلى اللقاء!", "Goodbye!", "zàijiàn!"]
        ] },
      { id: "gram", ico: "🧩", kind: "grammar", title: { ar: "قواعد الجملة الأساسية", en: "Basic sentence grammar" }, sub: { ar: "الترتيب، 是، 吗، 不/没، 的، المقيّسات", en: "Order, 是, 吗, 不/没, 的, measure words" },
        blocks: [
          { h: { ar: "الترتيب والجملة الاسمية", en: "Word order and 是 sentences" }, p: { ar: "فاعل + فعل + مفعول. و«يكون» تُقال 是 مع الأسماء فقط، أما مع الصفات فنستعمل 很 بدلًا منها.", en: "Subject + verb + object. 是 (to be) is used with nouns only; with adjectives we use 很 instead." },
            ex: [["我吃米饭。", "أنا آكل الأرز.", "I eat rice.", "我吃米饭", "wǒ chī mǐfàn"], ["我是学生。", "أنا طالب.", "I am a student.", "我是学生", "wǒ shì xuésheng"], ["她很好。", "هي بخير.", "She is well.", "她很好", "tā hěn hǎo"]] },
          { h: { ar: "الأسئلة بـ 吗", en: "Yes/no questions with 吗" }, p: { ar: "أضف 吗 في آخر الجملة الخبرية فتتحول إلى سؤال بنعم/لا.", en: "Add 吗 to the end of a statement to turn it into a yes/no question." },
            ex: [["你是学生吗？", "هل أنت طالب؟", "Are you a student?", "你是学生吗", "nǐ shì xuésheng ma?"], ["你好吗？", "كيف حالك؟", "How are you?", "你好吗", "nǐ hǎo ma?"]] },
          { h: { ar: "النفي: 不 و 没", en: "Negation: 不 and 没" }, p: { ar: "نستعمل 不 مع 是 ومع الأفعال العادية، و没 مع 有 فقط: 没有.", en: "Use 不 with 是 and ordinary verbs; use 没 with 有 only: 没有." },
            ex: [["我不是老师。", "لستُ معلمًا.", "I am not a teacher.", "我不是老师", "wǒ bú shì lǎoshī"], ["我没有钱。", "ليس معي مال.", "I don't have money.", "我没有钱", "wǒ méiyǒu qián"], ["我不吃肉。", "لا آكل اللحم.", "I don't eat meat.", "我不吃肉", "wǒ bù chī ròu"]] },
          { h: { ar: "الملكية 的 والمقيّسات", en: "Possession 的 and measure words" }, p: { ar: "的 تربط المالك بالمملوك: 我的书. وبين العدد والاسم نضع «مقيّسًا»: 个 للأشخاص عمومًا، 本 للكتب، 杯 للأكواب. والعدد 2 قبل المقيّس يُقال 两.", en: "的 links owner and thing: 我的书. Between a number and a noun we place a measure word: 个 for people in general, 本 for books, 杯 for cups. Two before a measure word is 两." },
            ex: [["我的书", "كتابي", "my book", "我的书", "wǒ de shū"], ["一个人", "شخص واحد", "one person", "一个人", "yí gè rén"], ["一本书", "كتاب واحد", "one book", "一本书", "yì běn shū"], ["一杯水", "كوب ماء", "a glass of water", "一杯水", "yì bēi shuǐ"], ["两个学生", "طالبان", "two students", "两个学生", "liǎng gè xuésheng"]] },
          { h: { ar: "الزمن والمكان قبل الفعل", en: "Time and place go before the verb" }, p: { ar: "كلمة الزمن تأتي بعد الفاعل وقبل الفعل. والمكان بـ 在.", en: "A time word comes after the subject and before the verb. Location uses 在." },
            ex: [["我明天去学校。", "أذهب إلى المدرسة غدًا.", "I go to school tomorrow.", "我明天去学校", "wǒ míngtiān qù xuéxiào"], ["他在家。", "هو في البيت.", "He is at home.", "他在家", "tā zài jiā"]] }
        ],
        quiz: [
          Q("اختر الجملة الصحيحة: أنا آكل الأرز", "Choose the correct sentence: I eat rice", ["我吃米饭", "吃我米饭", "米饭吃我"], 0, ["الترتيب: فاعل + فعل + مفعول.", "Order: subject + verb + object."], ""),
          Q("أكمل لتصير سؤالًا: 你是学生 ___ ？", "Complete to make a question: 你是学生 ___ ?", ["吗", "不", "的", "也"], 0, ["吗 تحوّل الجملة إلى سؤال نعم/لا.", "吗 turns a statement into a yes/no question."]),
          Q("ليس معي مال: 我 ___ 有钱", "I don't have money: 我 ___ 有钱", ["没", "不", "很", "吗"], 0, ["نستعمل 没 مع 有.", "Use 没 with 有."]),
          Q("كيف تقول: لستُ معلمًا؟", "How do you say: I am not a teacher?", ["我不是老师", "我没是老师", "我是不老师"], 0, ["不 قبل 是.", "不 goes before 是."]),
          Q("أكمل: 我 ___ 好 (أنا بخير)", "Complete: 我 ___ 好 (I am well)", ["很", "是", "有", "吗"], 0, ["مع الصفة نستعمل 很 لا 是.", "With an adjective use 很, not 是."]),
          Q("المقيّس الصحيح للكتاب: 一 ___ 书", "Measure word for a book: 一 ___ 书", ["本", "杯", "个", "不"], 0, ["本 للكتب والمجلات.", "本 is for books."]),
          Q("ماذا تعني 我的朋友؟", "What does 我的朋友 mean?", [{ ar: "صديقي", en: "my friend" }, { ar: "أنا صديق", en: "I am a friend" }, { ar: "أصدقاؤنا", en: "our friends" }], 0, ["的 تربط المالك بالمملوك.", "的 links owner and thing."]),
          Q("كيف تقول: أذهب إلى المدرسة غدًا؟", "How do you say: I go to school tomorrow?", ["我明天去学校", "我去学校明天", "明天学校去我"], 0, ["الزمن قبل الفعل.", "The time word comes before the verb."]),
          Q("ماذا تعني 他在家؟", "What does 他在家 mean?", [{ ar: "هو في البيت", en: "He is at home" }, { ar: "هو يحب البيت", en: "He likes home" }, { ar: "بيته كبير", en: "His home is big" }], 0, ["在 = موجود في.", "在 = to be at."]),
          Q("المقيّس العام للأشخاص: 一 ___ 人", "General measure word for people: 一 ___ 人", ["个", "本", "杯", "吗"], 0, ["个 أكثر مقيّس استعمالًا.", "个 is the most common measure word."]),
          Q("كوب ماء: 一 ___ 水", "A glass of water: 一 ___ 水", ["杯", "本", "个", "的"], 0, ["杯 للأكواب والأقداح.", "杯 is for cups and glasses."])
        ] },
      { id: "write", ico: "🖌", kind: "write", title: { ar: "كتابة الحروف الصينية", en: "Writing characters" }, sub: { ar: "٢٤ حرفًا شائعًا مع لوحة رسم", en: "24 common characters with a tracing pad" },
        intro: { ar: "اختر حرفًا، انظر مكوّناته، ثم ارسمه فوق الظل. الكتابة تثبّت الحفظ أكثر من القراءة وحدها.", en: "Pick a character, look at its parts, then trace it over the faint shadow. Writing fixes memory better than reading alone." },
        items: [
          ["你", "nǐ", "أنت", "you", "亻 (إنسان) + 尔", "亻 (person) + 尔"], ["好", "hǎo", "جيد", "good", "女 (امرأة) + 子 (طفل)", "女 (woman) + 子 (child)"], ["我", "wǒ", "أنا", "I / me", "", ""],
          ["人", "rén", "إنسان", "person", "خطّان كأنهما ساقان", "two strokes like legs"], ["大", "dà", "كبير", "big", "إنسان بذراعين ممدودتين", "a person with arms stretched"], ["小", "xiǎo", "صغير", "small", "", ""],
          ["中", "zhōng", "وسط", "middle", "خط يخترق 口 من الوسط", "a line through the middle of 口"], ["国", "guó", "بلد", "country", "囗 (سور) + 玉 (جوهرة)", "囗 (border) + 玉 (jade)"], ["学", "xué", "يدرس", "to study", "", ""],
          ["水", "shuǐ", "ماء", "water", "تشبه مجرى ماء وقطراته", "looks like a stream with drops"], ["火", "huǒ", "نار", "fire", "تشبه لهبًا", "looks like flames"], ["木", "mù", "شجرة / خشب", "tree / wood", "جذع وفروع وجذور", "trunk, branches and roots"],
          ["山", "shān", "جبل", "mountain", "ثلاث قمم", "three peaks"], ["日", "rì", "شمس / يوم", "sun / day", "", ""], ["月", "yuè", "قمر / شهر", "moon / month", "", ""],
          ["口", "kǒu", "فم", "mouth", "مربع كفتحة الفم", "a square like an open mouth"], ["手", "shǒu", "يد", "hand", "", ""], ["心", "xīn", "قلب", "heart", "", ""],
          ["爱", "ài", "حب", "love", "", ""], ["家", "jiā", "بيت", "home", "宀 (سقف) في الأعلى", "宀 (roof) on top"], ["书", "shū", "كتاب", "book", "", ""],
          ["上", "shàng", "فوق", "up / above", "", ""], ["下", "xià", "تحت", "down / below", "", ""], ["天", "tiān", "سماء / يوم", "sky / day", "一 فوق 大 (ما فوق الإنسان الكبير)", "一 above 大 (above the big person)"]
        ] }
    ]
  };
})();
