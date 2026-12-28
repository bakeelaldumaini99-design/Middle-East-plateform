'use strict';
/* Chinese concepts; same form as math.js */
module.exports = C => {
  C('z-pinyin', 'poly', ['الرمز متعدد القراءات', 'Characters with several readings', '多音字'], '长\\ cháng/zhǎng', /differently|read in|How is|读音不同|多音|加点/i,
    ['رمز واحد في جملتين أو كلمتين والسؤال عن نطقه.', 'One character in several words, asked how it is read.', '同一个字在不同词中，问读音。'],
    ['قراءته بأشهر نطق دون النظر إلى معناه في الجملة.', 'Using the commonest reading without checking the meaning.', '不看意思就用最常见的读音。'],
    ['حدّد المعنى أولًا: 长 «طويل» cháng، و«ينمو» zhǎng.', 'Fix the meaning first: 长 “long” is cháng, “grow” is zhǎng.', '先定意思：长短读 cháng，长大读 zhǎng。']);
  C('z-pinyin', 'tone', ['النغمات والمقاطع', 'Tones and syllables', '声调与拼音'], 'mā\\ má\\ mǎ\\ mà', null,
    ['بينيين والمطلوب الرمز أو العكس.', 'Pinyin to match with a character, or the reverse.', '拼音与汉字对应。'],
    ['الخلط بين zh/z و sh/s و n/ng.', 'Mixing zh/z, sh/s, n/ng.', '混淆 zh/z、sh/s、n/ng。'],
    ['انتبه لعلامة النغمة؛ غالبًا يختلف الخياران بها وحدها.', 'Look at the tone mark; two options often differ only there.', '注意声调，选项常只差声调。'], { last: 1 });
  C('z-char', 'homophone', ['الرموز المتشابهة نطقًا أو شكلًا', 'Look-alike and sound-alike characters', '同音字与形近字'], '同/铜/桐', /\([a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+\)|correct character|____|选字|同音|形近/i,
    ['فراغ مع بينيين وأربعة رموز متشابهة.', 'A blank with pinyin and four similar characters.', '括号中有拼音，四个字相近。'],
    ['اختيار الرمز بالنطق دون الجزء الدلالي.', 'Choosing by sound and ignoring the meaning part.', '只凭读音选字，忽略形旁。'],
    ['انظر إلى الجذر: 氵 ماء، 钅 معدن، 讠 كلام.', 'Check the radical: 氵 water, 钅 metal, 讠 speech.', '看形旁：氵与水，钅与金属，讠与说话有关。']);
  C('z-char', 'radical', ['الجذور ومعانيها', 'Radicals and meaning', '部首与意义'], '氵\\ 木\\ 火\\ 钅', null,
    ['سؤال عن معنى جزء من الرمز.', 'A question on what part of a character means.', '问部首表示的意义。'],
    ['الخلط بين 冫 (ثلج) و氵 (ماء).', 'Confusing 冫 (ice) with 氵 (water).', '混淆两点水与三点水。'],
    ['احفظ عشرين جذرًا شائعًا تكفي لأغلب الأسئلة.', 'Twenty common radicals cover most questions.', '掌握二十个常见部首即可应付多数题。'], { last: 1 });
  C('z-hum', 'terms', ['مصطلحات التخصصات الإنسانية', 'Terms of the humanities', '文科专业词汇'], '宪法、货币、旋律', /(?!)/,
    ['كلمة من مجال القانون أو الأدب أو الاقتصاد أو الفنون.', 'A word from law, literature, economics or the arts.', '法律、文学、经济、艺术等领域的词语。'],
    ['ترجمة كل رمز وحده بدل ربط المصطلح بمجاله.', 'Translating each character instead of linking the term to its field.', '逐字翻译，没有联系所属领域。'],
    ['حدد المجال أولًا، ثم احذف كلمات المجالات الأخرى.', 'Fix the field first, then drop words from other fields.', '先确定领域，再排除其他领域的词。']);
  C('z-sci', 'academic', ['لغة البحث والحاسوب والهندسة', 'Language of research, computing and engineering', '科研、计算机与工程词汇'], '假设、数据、算法', /(?!)/,
    ['وصف تجربة أو بحث أو برنامج.', 'A description of an experiment, a paper or a program.', '描述实验、论文或程序。'],
    ['الخلط بين 假设 (فرضية) و结论 (استنتاج).', 'Confusing 假设 (hypothesis) with 结论 (conclusion).', '混淆“假设”与“结论”。'],
    ['اسأل: هل الكلمة عن بداية البحث أم عن نتيجته؟', 'Ask whether the word is about the start or the result of the work.', '想一想该词属于研究的开始还是结果。']);
  C('z-order', 'link', ['أدوات الربط بين الجمل', 'Connectives between clauses', '关联词语'], '虽然…但是…，只要…就…', /(?!)/,
    ['فراغ عند بداية جملة من جملتين متصلتين.', 'A blank at the start of one of two linked clauses.', '两个分句中的一个开头有空格。'],
    ['الخلط بين 只要 (يكفي) و只有 (لا بد).', 'Mixing 只要 (is enough) with 只有 (is the only way).', '混淆“只要”和“只有”。'],
    ['انظر إلى الأداة الموجودة في الجملة الأخرى؛ فهي تحدد زوجها.', 'Look at the connective in the other clause; it fixes its partner.', '看另一分句的关联词，它决定搭配。']);
  C('z-vocab', 'pair', ['اقتران الكلمات', 'Word collocations', '词语搭配'], '缓解—压力，提高—能力', /to ____|____ (?:the|their|him|every|one|joy|space|pressure|activity)|搭配|缓解|提高|避免/i,
    ['فعل أو صفة يناسب اسمًا بعينه.', 'A verb or adjective that goes with a particular noun.', '动词或形容词与特定名词搭配。'],
    ['ترجمة الخيارات حرفيًا؛ كلها تبدو مناسبة بالعربية.', 'Translating word for word; all options then look fine.', '逐字翻译，觉得每个都对。'],
    ['ابحث عن الاسم بعد الفراغ ثم اسأل: ما الفعل الذي يأتي معه عادة؟', 'Look at the noun after the blank and ask which verb usually goes with it.', '看空格后的名词，想它常与哪个动词搭配。']);
  C('z-vocab', 'context', ['المعنى من السياق', 'Meaning from context', '语境中的词义'], '发现/发生/发展', null,
    ['فراغ في جملة وأربع كلمات قريبة المعنى.', 'A blank with four words of close meaning.', '四个意思相近的词选一个填空。'],
    ['الاختيار من كلمة واحدة دون قراءة الجملة كاملة.', 'Choosing from one word without reading the whole sentence.', '没读完整句就选。'],
    ['حدّد هل الجملة إيجابية أم سلبية، ثم احذف ما يخالفها.', 'Decide whether the sentence is positive or negative, then drop what does not fit.', '先判断句子褒贬，再排除不合的。'], { last: 1 });
  C('z-hum', 'culture', ['الثقافة والأدب الصيني', 'Chinese culture and literature', '中国文化与文学'], '四大名著', null,
    ['أسماء كتب أو أعياد أو شخصيات.', 'Names of books, festivals or people.', '涉及书名、节日或人物。'],
    ['الانشغال بالاسم المجهول وترك الكلمة المطلوبة.', 'Getting stuck on an unknown name instead of the word asked.', '被不认识的专名困住，忽略所考词语。'],
    ['الأسماء بين 《》 كتب؛ تجاوزها وركّز على الفراغ.', 'Names in 《》 are works; skip them and focus on the blank.', '《》中是作品名，跳过它看空格。'], { last: 1 });
  C('z-syn', 'antonym', ['المتضادات', 'Antonyms', '反义词'], '成功—失败', /antonym|opposite|反义/i,
    ['يُطلب عكس كلمة.', 'The opposite of a word is asked.', '求反义词。'],
    ['اختيار المرادف بسرعة لأنه موجود بين الخيارات.', 'Quickly picking the synonym, which is also in the options.', '匆忙中选了选项里的近义词。'],
    ['ضع خطًا تحت 反义 أو 近义 قبل قراءة الخيارات.', 'Underline 反义 or 近义 before reading the options.', '先圈出“反义”或“近义”再看选项。']);
  C('z-syn', 'synonym', ['المترادفات', 'Synonyms', '近义词'], '保存—保留', null,
    ['يُطلب أقرب كلمة في المعنى.', 'The word closest in meaning is asked.', '求近义词。'],
    ['الاعتماد على اشتراك رمز واحد.', 'Relying on one shared character.', '只因有相同的字就选。'],
    ['ضع كل خيار مكان الكلمة في الجملة واقرأها.', 'Put each option in the sentence and read it.', '把选项代入原句读一读。'], { last: 1 });
  C('z-read', 'cloze', ['ملء فراغات النص', 'Cloze passage', '完形填空'], '先通读，再填空', /blank/i,
    ['نص فيه فراغات مرقّمة.', 'A passage with numbered blanks.', '短文中有编号的空格。'],
    ['ملء كل فراغ وحده دون ربطه بالجملة السابقة.', 'Filling each blank alone without linking to the previous sentence.', '孤立地填空，不联系上文。'],
    ['اقرأ النص كاملًا مرة، ثم ابدأ بالفراغات السهلة.', 'Read it all once, then fill the easy blanks first.', '先通读一遍，再从容易的空填起。'], { pre: ['z-vocab.pair'] });
  C('z-read', 'main', ['الفكرة الرئيسة', 'Main idea', '主旨大意'], '主要介绍/主要讲', /mainly|main (?:idea|function)|主要/i,
    ['كلمة 主要 في السؤال.', 'The word 主要 in the question.', '题目中有“主要”。'],
    ['اختيار تفصيل صحيح لكنه جزئي.', 'Choosing a true but partial detail.', '选了正确但片面的细节。'],
    ['الجملة الأولى والأخيرة من كل فقرة تكفي غالبًا.', 'The first and last sentence of each paragraph usually suffice.', '看每段首尾句通常就够了。']);
  C('z-read', 'detail', ['استخراج معلومة من النص', 'Finding a detail', '细节理解'], '带着问题找答案', null,
    ['سؤال بـ 什么 أو 为什么 أو 怎么 عن شيء مذكور.', 'A what, why or how question about something stated.', '问文中提到的什么、为什么、怎么。'],
    ['الإجابة من المعرفة العامة لا من النص.', 'Answering from general knowledge instead of the text.', '凭常识而不是根据文章作答。'],
    ['خذ كلمة مميزة من السؤال وابحث عنها في النص.', 'Take a distinctive word from the question and find it in the text.', '用题中的关键词到文中定位。'], { last: 1 });
  C('z-gram', 'ba', ['جملتا 把 و被', 'The 把 and 被 sentences', '“把”字句与“被”字句'], 'S+把+O+V+\\text{…}', /把|被/,
    ['وجود 把 أو 被 في الخيارات.', '把 or 被 appears in the options.', '选项中有“把”或“被”。'],
    ['ترك الفعل وحده بعد 把 دون تكملة.', 'Leaving a bare verb after 把.', '“把”字句的动词后没有其他成分。'],
    ['بعد 把 يأتي المفعول ثم الفعل ثم نتيجة أو اتجاه.', 'After 把: object, verb, then a result or direction.', '“把”后依次为宾语、动词、结果或趋向。']);
  C('z-gram', 'particle', ['المكمّلات وحروف الربط والأدوات', 'Complements, particles and connectors', '补语、助词与关联词'], '做完、才、对、比', null,
    ['فراغ لكلمة وظيفية مثل 完، 才، 对، 比.', 'A blank for a function word such as 完, 才, 对, 比.', '填“完、才、对、比”等虚词。'],
    ['الخلط بين 才 (متأخر أو طويل) و就 (مبكر أو قصير).', 'Mixing 才 (late or long) with 就 (early or short).', '混淆“才”（晚、久）与“就”（早、快）。'],
    ['حدّد العلاقة: نتيجة أم زمن أم مقارنة أم سبب، ثم اختر.', 'Decide the relation first: result, time, comparison or cause.', '先判断关系：结果、时间、比较还是原因。'], { last: 1 });
  C('z-order', 'order', ['ترتيب الكلمات والجمل', 'Word and sentence order', '词序与语序'], '时间+地点+方式+动词', null,
    ['كلمات مبعثرة أو نصف جملة مفقود.', 'Scrambled words or a missing half of a sentence.', '打乱的词语或缺少半句。'],
    ['وضع الزمان والمكان بعد الفعل كما في العربية.', 'Putting time and place after the verb as in Arabic.', '受母语影响把时间地点放在动词后。'],
    ['فاعل ← زمان ← مكان ← كيفية ← فعل ← مفعول.', 'Subject, time, place, manner, verb, object.', '主语→时间→地点→方式→动词→宾语。'], { last: 1 });
  C('z-sci', 'math', ['المصطلحات الرياضية بالصينية', 'Mathematical terms in Chinese', '数学专业词汇'], '函数、方程、不等式', /function|equation|triangle|circle|set\b|sequence|angle|slope|probab|inequal|vector|函数|方程|集合|数列|三角|圆|向量|概率|不等式|斜率|直线|对数|导数/i,
    ['كلمة علمية من لغة أسئلة الرياضيات.', 'A term from the language of maths questions.', '数学试题中的专业词。'],
    ['ترجمة كل رمز وحده بدل حفظ المصطلح كاملًا.', 'Translating each character instead of learning the whole term.', '逐字翻译，而不是记整个术语。'],
    ['انظر إلى الرمز الأخير: 式 صيغة، 数 عدد، 角 زاوية.', 'Look at the last character: 式 expression, 数 number, 角 angle.', '看最后一字：式、数、角。']);
  C('z-sci', 'science', ['مصطلحات الفيزياء والكيمياء بالصينية', 'Physics and chemistry terms in Chinese', '理化专业词汇'], '速度、力、溶液、元素', null,
    ['كلمة علمية من لغة أسئلة الفيزياء أو الكيمياء.', 'A term from the language of physics or chemistry questions.', '物理或化学试题中的专业词。'],
    ['الخلط بين 速度 (سرعة) و加速度 (تسارع).', 'Confusing 速度 (velocity) with 加速度 (acceleration).', '混淆速度与加速度。'],
    ['加 يعني «زيادة»: 加速 يزيد السرعة، 加热 يسخّن.', '加 means “add”: 加速 speeds up, 加热 heats.', '“加”表示增加：加速、加热。'], { last: 1 });
};
