/* ============================================================
   منصة الشرق الأوسط التعليمية — ملف البيانات المركزي
   ============================================================
   لوحة الإدارة: كل محتوى قسم «الفرص والمنح» يُدار من هذا الملف فقط.
   لإضافة جامعة أو منحة جديدة: انسخ أي عنصر داخل opportunities[]
   وعدّل حقوله ثم ارفع الملف — لا حاجة لتعديل الكود.
   الحقول:
     id        معرّف فريد (إنجليزي بدون مسافات)
     category  china-language | bachelor | graduate
     status    open (متاح) | pending (قيد التحقق) | closed (مغلق)
     deadline  تاريخ بصيغة YYYY-MM-DD أو "" إن غير محدد
   ============================================================ */
window.MEP_DATA = {

  updated: "2026-11-08",

  contact: {
    whatsapp:  "967716621214",
    phone:     "+967 716 621 214",
    telegram:  "https://t.me/mideast99",
    facebook:  "",
    instagram: "",
    email:     ""
  },

  /* ---------- الفرص والجامعات ---------- */
  opportunities: [
    {
      id: "hit-language",
      category: "china-language",
      name: { ar: "معهد هاربين للتكنولوجيا (HIT)", en: "Harbin Institute of Technology (HIT)" },
      program: { ar: "برنامج اللغة الصينية الطويل — دفعة مارس 2027", en: "Long-term Chinese Language Program — March 2027 intake" },
      city: { ar: "هاربين — مقاطعة هيلونغجيانغ", en: "Harbin, Heilongjiang" },
      duration: { ar: "فصل دراسي واحد (16 أسبوعًا) وقابل للتجديد", en: "One semester (16 weeks), renewable" },
      status: "pending",
      deadline: "2026-12-30",
      deadlineNote: {
        ar: "حسب دورة العام السابق: 30 ديسمبر 2026 لفصل الربيع (مارس–يونيو). يُتحقق من الإعلان الرسمي لدفعة 2027.",
        en: "Per last year's cycle: Dec 30, 2026 for the spring semester (Mar–Jun). Verify with the official 2027 notice."
      },
      tuition: { ar: "الرسوم الدراسية: 7,300 يوان صيني / فصل (16 أسبوعًا)", en: "Tuition: CNY 7,300 / semester (16 weeks)" },
      fees: [
        { ar: "رسوم التقديم: 400–500 يوان", en: "Application fee: CNY 400–500" },
        { ar: "التأمين الطبي: 400 يوان / نصف سنة", en: "Medical insurance: CNY 400 / half year" },
        { ar: "السكن الجامعي: 800–1,000 يوان / شهر", en: "On-campus housing: CNY 800–1,000 / month" }
      ],
      eligibility: [
        { ar: "أن يكون المتقدم من غير المواطنين الصينيين وبصحة جيدة", en: "Non-Chinese citizen in good health" },
        { ar: "العمر 16 سنة فما فوق", en: "Aged 16 or above" }
      ],
      applyUrl: "https://apply.hit.edu.cn/",
      sourceUrl: "https://studyathit.hit.edu.cn/",
      sourceDate: "2026-11",
      contactInfo: { ar: "StudyatHIT@hit.edu.cn — هاتف: +86-451-86418461", en: "StudyatHIT@hit.edu.cn — Tel: +86-451-86418461" }
    }
    /* ← أضف جامعات برامج اللغة الأخرى هنا بنفس البنية */
  ],

  /* ---------- صفحات المنح التفصيلية ---------- */
  details: {

    hungary: {
      title: { ar: "المنحة المجرية — Stipendium Hungaricum", en: "Stipendium Hungaricum Scholarship" },
      badge: { ar: "منحة حكومية ممولة بالكامل", en: "Fully funded government scholarship" },
      status: "open",
      deadline: "2027-02-01",
      deadlineNote: {
        ar: "فُتح التقديم لدورة 2027/2028 في 14 ديسمبر 2026، ومُدّد الموعد النهائي من 15 يناير إلى 1 فبراير 2027 (إعلان الموقع الرسمي في 22 ديسمبر 2026). موعد الترشيح لدى الجهة المرسِلة في بلدك قد يختلف.",
        en: "The 2027/2028 call opened on 14 December 2026, and the deadline was extended from 15 January to 1 February 2027 (official notice of 22 December 2026). Your Sending Partner's nomination deadline may differ."
      },
      about: {
        ar: "منحة حكومة المجر للطلاب الدوليين للدراسة في الجامعات المجرية لمراحل البكالوريوس والماجستير والدكتوراه، بتمويل يشمل الرسوم الدراسية كاملة ومعاشًا شهريًا (نحو 43,700 فورنت مجري) وبدل سكن أو سكنًا جامعيًا وتأمينًا صحيًا.",
        en: "The Hungarian government's scholarship for international students to study at Hungarian universities (Bachelor's, Master's, PhD), covering full tuition, a monthly stipend (~HUF 43,700), housing or housing allowance, and health insurance."
      },
      coverage: [
        { ar: "إعفاء كامل من الرسوم الدراسية", en: "Full tuition waiver" },
        { ar: "معاش شهري (~43,700 فورنت مجري)", en: "Monthly stipend (~HUF 43,700)" },
        { ar: "سكن جامعي أو بدل سكن", en: "Dormitory place or housing allowance" },
        { ar: "تأمين صحي", en: "Health insurance" }
      ],
      requirements: [
        { ar: "خطاب دافع (Motivation Letter)", en: "Motivation letter" },
        { ar: "الشهادات الدراسية وكشوف الدرجات مترجمة", en: "Translated diplomas and transcripts" },
        { ar: "إثبات إتقان لغة الدراسة", en: "Proof of language proficiency" },
        { ar: "جواز سفر أو وثيقة هوية سارية", en: "Valid passport or ID" },
        { ar: "قبول «Statement» في نظام التقديم الإلكتروني", en: "Acceptance of the Statement in the online system" }
      ],
      notes: [
        { ar: "يمر الترشيح عبر الجهة الوطنية الشريكة في بلدك (لليمن: وزارة التعليم العالي والبحث العلمي — قيد التحقق من آلية هذه الدورة).", en: "Nomination goes through the partner national authority in your country (for Yemen: Ministry of Higher Education — mechanism for this cycle pending verification)." }
      ],
      howToApply: [
        { ar: "سجّل حسابًا في بوابة التقديم apply.stipendiumhungaricum.hu", en: "Create an account at apply.stipendiumhungaricum.hu" },
        { ar: "اختر برنامجين دراسيين بترتيب الأولوية", en: "Choose up to two study programs by priority" },
        { ar: "ارفع الوثائق المطلوبة قبل الموعد النهائي", en: "Upload required documents before the deadline" },
        { ar: "تابع نتيجة الترشيح الوطني ثم قبول الجامعة", en: "Follow the national nomination result, then university admission" }
      ],
      applyUrl: "https://apply.stipendiumhungaricum.hu/",
      sourceUrl: "https://stipendiumhungaricum.hu/",
      sourceDate: "2026-11",
      /* دليل عملي (نصائح وتجارب، بالعربية) */
      guide: {
       "title": "دليل عملي للمنحة المجرية",
       "sub": "نصائح وتجارب عملية لطلاب اليمن المتقدمين للمنحة المجرية عبر التبادل الثقافي.",
       "parts": [
        {
         "h": "الجامعات الهندسية وعلوم الحاسوب",
         "items": [
          {
           "h4": "جامعة بودابست للتكنولوجيا والاقتصاد (BME)"
          },
          {
           "ul": [
            "تُعد الأقوى هندسيًا في المجر، ومن تخصصاتها هندسة علوم الحاسوب (CSE).",
            "دراستها قوية وصارمة من الناحية النظرية.",
            "يمكن التدرب على اختبارات القبول عبر موقعها الرسمي: alfa.bme.hu"
           ]
          },
          {
           "h4": "جامعة أوبودا (Óbuda)"
          },
          {
           "ul": [
            "خيار ممتاز ومصنفة ضمن تصنيف QS."
           ]
          },
          {
           "p": "وتوجد أيضًا جامعات ديبريسن (Debrecen)، ونيرجهازا (Nyíregyháza)، وMATE."
          },
          {
           "p": "هذه الجامعات توفر خيارات في التخصصات الهندسية وعلوم الحاسوب، وبعضها يقبل دون اشتراط التوفل مسبقًا، ويكتفي بشهادة EF SET أو اختبار القبول الداخلي."
          },
          {
           "h4": "الدراسة باللغة المجرية (السنة التحضيرية)"
          },
          {
           "p": "القبول في التحضيري للتخصصات الهندسية وعلوم الحاسوب أسهل من الطب لتوفر المقاعد في أكثر من جامعة، لذلك المخاطرة فيها أقل."
          },
          {
           "p": "وغالبًا يختارها من مستواه ضعيف بالإنجليزي أو يريد الاستقرار في المجر."
          },
          {
           "p": "ومع ذلك، لا تنسوا أن اللغة المجرية من أصعب 5 لغات في العالم."
          }
         ]
        },
        {
         "h": "كيف تسير السنة التحضيرية؟",
         "items": [
          {
           "ol": [
            "بعد الترشيح يسألونك عن التخصص الذي ترغب بدراسته بعد السنة التحضيرية، لكن هذا الاختيار لا يفرق في النهاية.",
            "قبل انتهاء الفصل الدراسي الأول بفترة بسيطة، وتحديدًا في شهر ديسمبر، تختار القسم فقط: هندسي أو طبي، دون تحديد التخصص.",
            "بعد اختيار القسم، تدرس في الفصل الدراسي الثاني مواد متعلقة بالقسم الذي اخترته؛ لذلك لن تتمكن من التحويل إلى القسم الآخر بعد ذلك. بمعنى أنك إذا اخترت القسم الهندسي، فلن تستطيع التحويل إلى الطبي، والعكس صحيح.",
            "بعد انتهاء السنة التحضيرية تختار التخصص الذي تريده، وبناءً على المقابلات يأتي القبول أو الرفض."
           ]
          }
         ]
        },
        {
         "h": "متى تختار السنة التحضيرية للطب؟",
         "items": [
          {
           "ol": [
            "إذا كان مستواك ضعيفًا بالإنجليزي ولا تستطيع التقديم لجامعة سيملفايز (Semmelweis).",
            "إذا كانت لديك المرونة الكافية لتغيير التخصص قبل اختيار القسم في شهر ديسمبر؛ فإذا رأيت أن المنافسة في القسم الطبي قوية وأن هناك طلابًا أفضل منك، تقدر تختار القسم الهندسي بدلًا منه. أما بعد اختيار القسم والبدء بدراسة مواده في الفصل الثاني، فلن تستطيع التحويل.\nويمكنك أيضًا إكمال القسم الطبي واختيار تخصص طبي ليست عليه منافسة شديدة؛ فالمنافسة تتركز في الطب البشري وطب الأسنان، لأن لكل منهما نحو 5 مقاعد للعالم كامل، أما التخصصات الأخرى مثل الصيدلة والمختبرات والهندسة الطبية والتكنولوجيا الحيوية فمقاعدها متوفرة أكثر.",
            "إذا كانت رغبتك بالدراسة في المجر أكبر من رغبتك بدراسة الطب؛ أما إذا كنت تريد الطب لا غير، فاختر دولة عربية لأنه مضمون فيها.",
            "إذا كانت لديك القابلية والاستعداد لاحتمال العودة إلى اليمن؛ فمن يُصرّ على المجازفة والتقديم للطب البشري بعد التحضيري دون تغيير التخصص، يظل احتمال عودته قائمًا، لذا يجب أن يكون مستعدًا لذلك ولا ييأس."
           ]
          }
         ]
        },
        {
         "h": "شهادة اللغة والتعهد والمقابلات",
         "items": [
          {
           "ul": [
            "يمكن التقديم بشهادة مؤقتة (مثل EF SET) مع رفع تعهد بتسليم شهادة لغة معتمدة (IELTS أو TOEFL) قبل 1 أغسطس، إذا كانت الجامعة تطلب ذلك.",
            "إن لم تطلب الجامعة شهادة معتمدة، يُكتفى بـ EF SET.",
            "بعض الجامعات تجري اختبارات أو مقابلات لقياس مستوى الطالب بدلًا من شهادة اللغة.",
            "تُعقد المقابلات والاختبارات عادةً بين شهري مارس ومايو باللغة الإنجليزية، وأداؤك فيها هو الحاسم.",
            "في حال عدم الحصول على إعفاء لغوي من الجامعة وعدم تسليم الشهادة بحلول أغسطس، تُلغى المنحة.",
            "يُلزم الطلاب الذين يدرسون بالإنجليزية بدراسة مقررات اللغة المجرية في السنة الأولى. وهذه المقررات إلزامية، ولا علاقة لها بصرف راتب المنحة، لكن إتمامها شرط للتخرج؛ فإذا لم يدرس الطالب هذه المادة فلن يتمكن من التخرج."
           ]
          }
         ]
        },
        {
         "h": "تفاصيل التقديم وسياسات القبول",
         "items": [
          {
           "h4": "خطاب الدافع"
          },
          {
           "p": "يتيح الموقع خانة لخطاب الدافع بحسب متطلبات الجامعات:"
          },
          {
           "ul": [
            "إذا كانت الجامعتان اللتان تتقدم إليهما تشترطان خطاب الدافع بشكل إلزامي، فستظهر لك خانتان لرفع الخطابين.",
            "إذا كانت جامعة واحدة فقط تشترطه، فستظهر لك خانة واحدة."
           ]
          },
          {
           "p": "وفي الحالة الثانية، يُفضّل عدم حصر الخطاب باسم جامعة واحدة، والتركيز على التخصص والدولة."
          },
          {
           "h4": "الرغبة الأولى هي الأساس"
          },
          {
           "p": "ركّز اختيارك الأقوى في الرغبة الأولى؛ فالقبول في الرغبة الثانية ممكن، لكن فرصه أضعف بكثير."
          },
          {
           "h4": "أسباب الرفض"
          },
          {
           "ul": [
            "رفض الجامعة يكون بسبب المستوى في الاختبار أو المقابلة.",
            "أما رفض مؤسسة التامبوس فيرتبط غالبًا بمحدودية المقاعد (الكوتا).",
            "في حال الرفض بسبب الكوتا، وليس بسبب الجامعة، يمكن مراجعة التعليم العالي لبحث إمكانية التعويض لدولة أخرى."
           ]
          }
         ]
        },
        {
         "h": "الجانب المعيشي وما بعد القبول",
         "items": [
          {
           "ul": [
            "المنحة لا تغطي كامل المصاريف، والراتب الشهري لا يكفي لتغطية جميع احتياجات الطالب.",
            "يُفضّل توفر ميزانية إضافية تُقدّر بـ 2000 إلى 4000 دولار للسنة الأولى، حسب المدينة والسكن.",
            "بعد ذلك، من السنة الثانية تبدأ الأرباع، فلا يحتاج الطالب إلى أي مبلغ إضافي."
           ]
          }
         ]
        },
        {
         "h": "نصائح عامة وبدائل",
         "items": [
          {
           "ul": [
            "التقديم للمجر يتم عبر التبادل الثقافي لوزارة التعليم العالي، ويجب الاستعداد جيدًا لاختبار التبادل."
           ]
          },
          {
           "p": "يُنصح دائمًا بوجود خطة بديلة، مثل:"
          },
          {
           "ul": [
            "الدول العربية كالمغرب والجزائر ومصر والأردن.",
            "تركيا للتخصصات غير الطبية؛ لأن مقاعد الطب فيها قليلة جدًا."
           ]
          }
         ]
        }
       ]
      }
    },

    kazakhstan: {
      title: { ar: "منحة حكومة كازاخستان", en: "Kazakhstan Government Scholarship" },
      badge: { ar: "550 مقعدًا سنويًا للطلاب الدوليين", en: "550 annual seats for international students" },
      status: "pending",
      deadline: "2027-05-31",
      deadlineNote: {
        ar: "نافذة دورة 2026 كانت 30 مارس – 31 مايو 2026. مواعيد دورة 2027 تُعلن في البوابة الرسمية — قيد التحقق.",
        en: "The 2026 cycle window was Mar 30 – May 31, 2026. The 2027 cycle dates are announced on the official portal — pending verification."
      },
      about: {
        ar: "منحة حكومة جمهورية كازاخستان للطلاب الأجانب: 490 مقعد بكالوريوس و50 ماجستير و10 دكتوراه سنويًا، وتغطي الرسوم الدراسية كاملة مع معاش شهري. التقديم عبر بوابة الدراسة في كازاخستان للأجانب (ليست برنامج بولاشاك الداخلي).",
        en: "The Republic of Kazakhstan government scholarship for foreign students: 490 Bachelor's, 50 Master's and 10 PhD seats per year, covering full tuition plus a monthly stipend. Applications go through the Study in Kazakhstan portal for foreigners (not the domestic Bolashak program)."
      },
      coverage: [
        { ar: "تغطية كاملة للرسوم الدراسية", en: "Full tuition coverage" },
        { ar: "معاش شهري", en: "Monthly stipend" }
      ],
      requirements: [
        { ar: "وثيقة هوية / جواز سفر", en: "ID / passport" },
        { ar: "الشهادة الدراسية وكشف الدرجات", en: "Diploma and transcript" },
        { ar: "مقال دافع (250–500 كلمة)", en: "Motivational essay (250–500 words)" },
        { ar: "خطابا توصية", en: "Two recommendation letters" },
        { ar: "شهادة طبية + فحص خلوٍّ من فيروس نقص المناعة (HIV)", en: "Medical certificate + HIV-free certificate" },
        { ar: "للدراسات العليا: شهادة لغة (IELTS 5.5 أو TOEFL 46 للبرامج الإنجليزية) ومعدل لا يقل عن 2.33/4", en: "For graduate studies: language certificate (IELTS 5.5 or TOEFL 46 for English programs) and GPA ≥ 2.33/4" }
      ],
      notes: [],
      howToApply: [
        { ar: "سجّل في بوابة studyin.kz", en: "Register at studyin.kz" },
        { ar: "اجتز الاختبار النفسي-التقني عبر البوابة", en: "Pass the psycho-technical test on the portal" },
        { ar: "احضر المقابلة عبر الإنترنت", en: "Attend the online interview" },
        { ar: "انتظر نتيجة المفاضلة ثم قبول الجامعة", en: "Wait for the selection result, then university admission" }
      ],
      applyUrl: "https://studyin.kz/",
      sourceUrl: "https://studyin.kz/",
      sourceDate: "2026-11"
    },

    exchange: {
      title: { ar: "منح التبادل الثقافي — طلاب اليمن", en: "Cultural Exchange Scholarships — Yemeni Students" },
      badge: { ar: "عبر وزارة التعليم العالي اليمنية", en: "Via Yemen's Ministry of Higher Education" },
      status: "pending",
      deadline: "",
      deadlineNote: {
        ar: "المواعيد تُعلن مع كل إعلان رسمي من وزارة التعليم العالي والبحث العلمي اليمنية — تابع الإعلانات الرسمية.",
        en: "Dates are announced with each official notice from Yemen's Ministry of Higher Education — follow official announcements."
      },
      about: {
        ar: "برامج التبادل الثقافي مخصصة لطلاب الجمهورية اليمنية، وتتوزع مقاعدها على عدة دول منها الصين والمجر والمغرب وتونس وكوبا والجزائر، وتُدار عبر وزارة التعليم العالي والبحث العلمي.",
        en: "Cultural exchange programs are dedicated to students of the Republic of Yemen, with seats across several countries including China, Hungary, Morocco, Tunisia, Cuba and Algeria, administered through the Ministry of Higher Education and Scientific Research."
      },
      coverage: [],
      requirements: [
        { ar: "أن يكون المتقدم من طلاب الجمهورية اليمنية", en: "Applicant must be a Yemeni national" },
        { ar: "معدل فوق 85% حسب آخر إعلان", en: "GPA above 85% per the latest announcement" },
        { ar: "أن يكون من خريجي آخر سنة دراسية أو آخر سنتين", en: "Graduate of the most recent one or two academic years" }
      ],
      notes: [
        { ar: "كان القبول يشمل اختبارًا في الرياضيات والكيمياء والإنجليزية، لكنه أُلغي عام 2025 بسبب الأوضاع الراهنة واعتُمدت طريقة مفاضلة بديلة — المصدر: معلومات مقدَّمة من إدارة المنصة، تُتحقق دائمًا من الإعلان الرسمي.", en: "Admission used to include tests in Math, Chemistry and English, but the test was cancelled in 2025 due to current circumstances and an alternative selection method was adopted — source: information provided by the platform administration; always verify with the official announcement." }
      ],
      howToApply: [
        { ar: "تابع إعلانات وزارة التعليم العالي والبحث العلمي اليمنية", en: "Follow announcements from Yemen's Ministry of Higher Education" },
        { ar: "جهّز الشهادات والوثائق المطلوبة في الإعلان", en: "Prepare the documents listed in the announcement" },
        { ar: "قدّم عبر القناة التي يحددها الإعلان في موعدها", en: "Apply through the channel specified in the announcement on time" }
      ],
      applyUrl: "",
      sourceUrl: "",
      sourceDate: "2026-11"
    }
  },

  /* ---------- ملف المنحة: قوائم التجهيز ---------- */
  filePrep: {
    general: {
      title: { ar: "المتطلبات العامة المشتركة", en: "Common general requirements" },
      items: [
        { id: "g-passport", req: "required",    text: { ar: "جواز سفر ساري المفعول (يفضل صلاحية تتجاوز سنة)", en: "Valid passport (preferably valid for over a year)" } },
        { id: "g-diploma",  req: "translation", text: { ar: "الشهادة الدراسية مترجمة ومصدقة حسب جهة المنحة", en: "Diploma translated and attested per the scholarship's rules" } },
        { id: "g-transcript", req: "translation", text: { ar: "كشف الدرجات مترجم ومصدق", en: "Transcript translated and attested" } },
        { id: "g-photo",    req: "required",    text: { ar: "صور شخصية بخلفية بيضاء بمقاسات رسمية", en: "Passport photos with white background" } },
        { id: "g-medical",  req: "required",    text: { ar: "شهادة فحص طبي (بعض المنح تشترط نموذجًا خاصًا بها)", en: "Medical examination certificate (some scholarships require their own form)" } },
        { id: "g-lang",     req: "optional",    text: { ar: "شهادة إتقان لغة (IELTS/TOEFL/HSK) حسب لغة البرنامج", en: "Language certificate (IELTS/TOEFL/HSK) per the program language" } }
      ]
    },
    scholarships: [
      {
        id: "fp-hit",
        name: { ar: "معهد هاربين HIT — برنامج اللغة", en: "HIT — Language Program" },
        updated: "2026-11",
        sourceUrl: "https://studyathit.hit.edu.cn/",
        items: [
          { id: "hit-app",  req: "required", text: { ar: "تعبئة نموذج التقديم الإلكتروني في بوابة HIT", en: "Complete the online application on the HIT portal" } },
          { id: "hit-pass", req: "required", text: { ar: "نسخة من جواز السفر", en: "Passport copy" } },
          { id: "hit-dip",  req: "required", text: { ar: "صورة من آخر شهادة دراسية", en: "Copy of the latest diploma" } },
          { id: "hit-photo", req: "required", text: { ar: "صورة شخصية إلكترونية", en: "Digital passport photo" } },
          { id: "hit-fee",  req: "required", text: { ar: "سداد رسوم التقديم (400–500 يوان)", en: "Pay the application fee (CNY 400–500)" } }
        ]
      },
      {
        id: "fp-hungary",
        name: { ar: "المنحة المجرية Stipendium Hungaricum", en: "Stipendium Hungaricum" },
        updated: "2026-11",
        sourceUrl: "https://stipendiumhungaricum.hu/",
        items: [
          { id: "hu-motiv", req: "required",    text: { ar: "خطاب الدافع (Motivation Letter)", en: "Motivation letter" } },
          { id: "hu-dip",   req: "translation", text: { ar: "الشهادات وكشوف الدرجات مترجمة", en: "Translated diplomas and transcripts" } },
          { id: "hu-lang",  req: "required",    text: { ar: "إثبات إتقان لغة الدراسة", en: "Proof of language proficiency" } },
          { id: "hu-pass",  req: "required",    text: { ar: "جواز سفر أو هوية سارية", en: "Valid passport or ID" } },
          { id: "hu-stmt",  req: "required",    text: { ar: "قبول «Statement» داخل نظام التقديم", en: "Accept the Statement in the application system" } },
          { id: "hu-med",   req: "optional",    text: { ar: "شهادة طبية (تُطلب عند مراحل لاحقة في بعض البرامج)", en: "Medical certificate (required at later stages for some programs)" } }
        ]
      },
      {
        id: "fp-kazakh",
        name: { ar: "منحة حكومة كازاخستان", en: "Kazakhstan Government Scholarship" },
        updated: "2026-11",
        sourceUrl: "https://studyin.kz/",
        items: [
          { id: "kz-id",    req: "required", text: { ar: "وثيقة هوية / جواز سفر", en: "ID / passport" } },
          { id: "kz-dip",   req: "required", text: { ar: "الشهادة وكشف الدرجات", en: "Diploma and transcript" } },
          { id: "kz-essay", req: "required", text: { ar: "مقال الدافع (250–500 كلمة)", en: "Motivational essay (250–500 words)" } },
          { id: "kz-rec",   req: "required", text: { ar: "خطابا توصية", en: "Two recommendation letters" } },
          { id: "kz-med",   req: "required", text: { ar: "شهادة طبية + شهادة خلو من HIV", en: "Medical certificate + HIV-free certificate" } },
          { id: "kz-lang",  req: "required", text: { ar: "للدراسات العليا: شهادة لغة (IELTS 5.5 / TOEFL 46 للإنجليزية)", en: "Graduate only: language certificate (IELTS 5.5 / TOEFL 46 for English)" } }
        ]
      },
      {
        id: "fp-exchange",
        name: { ar: "التبادل الثقافي — اليمن", en: "Cultural Exchange — Yemen" },
        updated: "2026-11",
        sourceUrl: "",
        items: [
          { id: "ex-dip",   req: "required", text: { ar: "شهادة الثانوية بمعدل فوق 85% (حسب آخر إعلان)", en: "High-school diploma with GPA above 85% (per latest notice)" } },
          { id: "ex-grad",  req: "required", text: { ar: "أن يكون التخرج ضمن آخر سنة أو سنتين دراسيتين", en: "Graduation within the last one or two academic years" } },
          { id: "ex-docs",  req: "required", text: { ar: "بقية الوثائق حسب ما يحدده الإعلان الرسمي للوزارة", en: "Remaining documents per the Ministry's official announcement" } }
        ]
      }
    ]
  }
  ,

  /* ---------- شريط الأرقام في الرئيسية ----------
     students: عدد الطلاب المستفيدين — اكتب الرقم الحقيقي هنا (مثلاً 500)
     ليظهر في الشريط. يبقى مخفيًا ما دام 0.
     universities / countries / courses / scholarships / majors / tests:
     تُحسب تلقائيًا من جدول catalog_items عند فتح الرئيسية (نفس أرقام صفحة «استكشف»)،
     والقيم هنا احتياطية فقط، تظهر إن تعذّر الاتصال بقاعدة البيانات. */
  stats: {
    students: 0,
    guides: 11,          // عدد الأدلة في مكتبة الأدلة
    questions: 10033,    // أسئلة بنك أكاديمية CSCA (الأسئلة الفريدة المعتمدة: total في csca/guide/stats.json)
    exchange: 2318,      // أسئلة امتحان التبادل الثقافي: بنك التدريب (3 مواد) + النماذج السابقة؛ حدّثه عند إضافة أسئلة (exchange-exam/data)
    universities: 3185, countries: 200, courses: 40, scholarships: 17, majors: 78, tests: 85
  },

  /* ---------- تجارب الطلاب ----------
     أضف تجارب حقيقية فقط بإذن أصحابها، بهذا الشكل:
     { name: "اسم الطالب", from: "صنعاء", text: { ar: "...", en: "..." }, program: { ar: "...", en: "..." } } */
  testimonials: [],

  /* ---------- الأسئلة الشائعة ---------- */
  faq: [
    { q: { ar: "هل المنصة مجانية؟", en: "Is the platform free?" },
      a: { ar: "نعم، كل محتوى المنصة مجاني: أدلة المنح، قوائم التحقق، أكاديمية CSCA ببنك أسئلتها، والنماذج الجاهزة للتحميل.", en: "Yes. Everything is free: scholarship guides, checklists, the CSCA academy with its question bank, and the downloadable templates." } },
    { q: { ar: "هل تضمن المنصة القبول في المنحة؟", en: "Does the platform guarantee admission?" },
      a: { ar: "لا. نحن نجمع المعلومات من المصادر الرسمية ونساعدك في التجهيز، لكن القرار النهائي للجهة المانحة. تحقّق دائمًا من الإعلان الرسمي قبل التقديم.", en: "No. We gather information from official sources and help you prepare, but the final decision belongs to the provider. Always check the official notice before applying." } },
    { q: { ar: "ما هو اختبار CSCA ومن يحتاجه؟", en: "What is the CSCA exam and who needs it?" },
      a: { ar: "اختبار القبول الأكاديمي الموحد للطلاب الدوليين في الجامعات الصينية (مرحلة البكالوريوس). يشمل الرياضيات والفيزياء والكيمياء واللغة الصينية حسب التخصص. تجد التحضير الكامل في أكاديمية CSCA.", en: "The unified academic admission exam for international undergraduate applicants to Chinese universities. It covers math, physics, chemistry and Chinese depending on the major. Full preparation is in the CSCA academy." } },
    { q: { ar: "كيف أعرف موعد إغلاق التقديم؟", en: "How do I know when applications close?" },
      a: { ar: "كل منحة تعرض موعدها وعدادًا تنازليًا. ومن «الرزنامة الأكاديمية» تضيف تذكيرًا إلى تقويم جوالك قبل الإغلاق بأسبوع.", en: "Each scholarship shows its deadline with a countdown. From the Academic Calendar you can add a reminder to your phone calendar one week before it closes." } },
    { q: { ar: "ما الوثائق التي أحتاجها عادة؟", en: "Which documents do I usually need?" },
      a: { ar: "غالبًا: جواز سفر، شهادات وكشوف درجات مترجمة، خطاب دافع، خطابات توصية، وشهادة طبية. افتح «ملف المنحة» أو صفحة المنحة لقائمة تحقق تفاعلية تحفظ تقدّمك.", en: "Usually: passport, translated diplomas and transcripts, motivation letter, recommendation letters and a medical certificate. Open File Prep or the scholarship page for an interactive checklist that saves your progress." } },
    { q: { ar: "هل أحتاج إلى حساب؟", en: "Do I need an account?" },
      a: { ar: "التصفح متاح للجميع. سجّل الدخول لتدخل أكاديمية CSCA ولتحفظ منحك المفضلة وتقدّمك في قوائم التحقق على حسابك.", en: "Browsing is open to everyone. Sign in to enter the CSCA academy and to keep your favorite scholarships and checklist progress on your account." } },
    { q: { ar: "كيف أتواصل معكم؟", en: "How can I contact you?" },
      a: { ar: "عبر واتساب أو الاتصال على الرقم ‎+967 716 621 214‎ — الأزرار في أسفل كل صفحة.", en: "Via WhatsApp or a call to +967 716 621 214 — the buttons are at the bottom of every page." } }
  ],

  /* ---------- جدول مقارنة المنح ---------- */
  compare: [
    { id: "hit-language", page: "china-language.html#hit-language", fp: "fp-hit", deadline: "2026-12-30",
      name: { ar: "برنامج اللغة — معهد هاربين HIT", en: "HIT Chinese Language Program" },
      country: { ar: "الصين", en: "China" },
      type: { ar: "برنامج مدفوع (ليس منحة)", en: "Self-funded program (not a scholarship)" },
      tuition: { ar: "7,300 يوان / فصل", en: "CNY 7,300 / semester" },
      stipend: { ar: "لا يوجد", en: "None" },
      housing: { ar: "سكن جامعي على حساب الطالب: 800–1,000 يوان/شهر", en: "On-campus housing at own cost: CNY 800–1,000/month" },
      language: { ar: "لا يُشترط (برنامج لتعلّم اللغة)", en: "Not required (it is a language course)" } },
    { id: "hungary", page: "hungary.html", fp: "fp-hungary", deadline: "2027-02-01",
      name: { ar: "المنحة المجرية Stipendium Hungaricum", en: "Stipendium Hungaricum" },
      country: { ar: "المجر", en: "Hungary" },
      type: { ar: "منحة حكومية ممولة بالكامل", en: "Fully funded government scholarship" },
      tuition: { ar: "إعفاء كامل", en: "Full waiver" },
      stipend: { ar: "~43,700 فورنت مجري شهريًا", en: "~HUF 43,700 / month" },
      housing: { ar: "سكن جامعي أو بدل سكن", en: "Dormitory or housing allowance" },
      language: { ar: "إثبات إتقان لغة الدراسة (حسب البرنامج)", en: "Proof of proficiency in the study language (per program)" } },
    { id: "kazakhstan", page: "kazakhstan.html", fp: "fp-kazakh", deadline: "2027-05-31",
      name: { ar: "منحة حكومة كازاخستان", en: "Kazakhstan Government Scholarship" },
      country: { ar: "كازاخستان", en: "Kazakhstan" },
      type: { ar: "منحة حكومية", en: "Government scholarship" },
      tuition: { ar: "تغطية كاملة", en: "Fully covered" },
      stipend: { ar: "معاش شهري (المبلغ حسب الإعلان)", en: "Monthly stipend (amount per notice)" },
      housing: { ar: "غير مذكور في المصدر — قيد التحقق", en: "Not stated in the source — pending verification" },
      language: { ar: "للدراسات العليا: IELTS 5.5 أو TOEFL 46 للبرامج الإنجليزية", en: "Graduate: IELTS 5.5 or TOEFL 46 for English programs" } },
    { id: "exchange", page: "exchange.html", fp: "fp-exchange", deadline: "",
      name: { ar: "منح التبادل الثقافي — اليمن", en: "Cultural Exchange — Yemen" },
      country: { ar: "عدة دول", en: "Several countries" },
      type: { ar: "مقاعد عبر وزارة التعليم العالي", en: "Seats via the Ministry of Higher Education" },
      tuition: { ar: "حسب الدولة والاتفاقية", en: "Per country and agreement" },
      stipend: { ar: "حسب الدولة والاتفاقية", en: "Per country and agreement" },
      housing: { ar: "حسب الدولة والاتفاقية", en: "Per country and agreement" },
      language: { ar: "معدل فوق 85% — لا يوجد شرط لغة معلن", en: "GPA above 85% — no announced language requirement" } }
  ],

  /* ---------- منحة الأسبوع المميزة ----------
     تتبدّل تلقائيًا كل أسبوع بين المنح المفتوحة في القائمة (التي لم يمر موعد إغلاقها).
     لتثبيت منحة معيّنة: اكتب معرّفها في pin، مثل pin: "hungary" — واتركه فارغًا للتبديل التلقائي. */
  featured: {
    pin: "",
    items: [
      { id: "hungary", page: "opportunities/hungary.html", img: "assets/scholar/hungary.webp", deadline: "2027-02-01", flag: "🇭🇺",
        name: { ar: "المنحة المجرية — Stipendium Hungaricum", en: "Stipendium Hungaricum (Hungary)" },
        tag: { ar: "ممولة بالكامل — جميع المراحل", en: "Fully funded — all levels" },
        perks: [
          { ar: "إعفاء كامل من الرسوم الدراسية", en: "Full tuition waiver" },
          { ar: "راتب شهري ~43,700 فورنت", en: "Monthly stipend ~HUF 43,700" },
          { ar: "سكن جامعي أو بدل سكن", en: "Dormitory or housing allowance" },
          { ar: "تأمين صحي", en: "Health insurance" }
        ] },
      { id: "kazakhstan", page: "opportunities/kazakhstan.html", img: "assets/scholar/kazakhstan.webp", deadline: "2027-05-31", flag: "🇰🇿",
        name: { ar: "منحة حكومة كازاخستان", en: "Kazakhstan Government Scholarship" },
        tag: { ar: "550 مقعدًا سنويًا", en: "550 seats a year" },
        perks: [
          { ar: "تغطية كاملة للرسوم الدراسية", en: "Tuition fully covered" },
          { ar: "معاش شهري", en: "Monthly stipend" },
          { ar: "بكالوريوس وماجستير ودكتوراه", en: "Bachelor, master's and PhD" },
          { ar: "برامج بالإنجليزية للدراسات العليا", en: "English-taught graduate programs" }
        ] }
    ]
  },

  /* ---------- خريطة الجامعات ----------
     لإضافة مدينة: انسخ عنصرًا وعدّل الإحداثيات (lat, lng) والجامعات والروابط. */
  mapCities: [
    { id: "harbin", lat: 45.75, lng: 126.65, region: "china", city: { ar: "هاربين", en: "Harbin" }, country: { ar: "الصين", en: "China" },
      unis: [{ ar: "معهد هاربين للتكنولوجيا (HIT)", en: "Harbin Institute of Technology" }],
      links: [{ href: "opportunities/china-language.html#hit-language", label: { ar: "برنامج اللغة — مارس 2027", en: "Language program — March 2027" } }] },
    { id: "beijing", lat: 39.90, lng: 116.40, region: "china", city: { ar: "بكين", en: "Beijing" }, country: { ar: "الصين", en: "China" },
      unis: [{ ar: "جامعة بكين", en: "Peking University" }, { ar: "جامعة تسينغهوا", en: "Tsinghua University" }, { ar: "جامعة بكين للغات والثقافة", en: "Beijing Language and Culture University" }],
      links: [{ href: "scholarships/china-comprehensive.html", label: { ar: "دليل المنحة الصينية الشاملة", en: "Chinese Government Scholarship guide" } }, { href: "csca/", label: { ar: "التحضير لاختبار CSCA", en: "CSCA preparation" } }] },
    { id: "shanghai", lat: 31.23, lng: 121.47, region: "china", city: { ar: "شنغهاي", en: "Shanghai" }, country: { ar: "الصين", en: "China" },
      unis: [{ ar: "جامعة فودان", en: "Fudan University" }, { ar: "جامعة شنغهاي جياو تونغ", en: "Shanghai Jiao Tong University" }, { ar: "جامعة تونغجي", en: "Tongji University" }],
      links: [{ href: "scholarships/china-comprehensive.html", label: { ar: "دليل المنحة الصينية الشاملة", en: "Chinese Government Scholarship guide" } }, { href: "csca/", label: { ar: "التحضير لاختبار CSCA", en: "CSCA preparation" } }] },
    { id: "hangzhou", lat: 30.27, lng: 120.15, region: "china", city: { ar: "هانغتشو", en: "Hangzhou" }, country: { ar: "الصين", en: "China" },
      unis: [{ ar: "جامعة تشجيانغ", en: "Zhejiang University" }, { ar: "جامعة تشجيانغ للعلوم والتكنولوجيا", en: "Zhejiang Sci-Tech University" }],
      links: [{ href: "scholarships/china-faq.html", label: { ar: "أسئلة شائعة عن الدراسة في الصين", en: "China study FAQ" } }, { href: "csca/", label: { ar: "التحضير لاختبار CSCA", en: "CSCA preparation" } }] },
    { id: "wuhan", lat: 30.59, lng: 114.31, region: "china", city: { ar: "ووهان", en: "Wuhan" }, country: { ar: "الصين", en: "China" },
      unis: [{ ar: "جامعة ووهان", en: "Wuhan University" }, { ar: "جامعة هواتشونغ للعلوم والتكنولوجيا", en: "Huazhong University of Science and Technology" }],
      links: [{ href: "scholarships/china-comprehensive.html", label: { ar: "دليل المنحة الصينية الشاملة", en: "Chinese Government Scholarship guide" } }] },
    { id: "riyadh", lat: 24.71, lng: 46.68, region: "me", city: { ar: "الرياض", en: "Riyadh" }, country: { ar: "السعودية", en: "Saudi Arabia" },
      unis: [{ ar: "جامعة الملك سعود", en: "King Saud University" }, { ar: "جامعة الإمام محمد بن سعود الإسلامية", en: "Imam Mohammad Ibn Saud Islamic University" }],
      links: [{ href: "scholarships/saudi-external.html", label: { ar: "دليل المنح السعودية للطلاب الدوليين", en: "Saudi scholarships guide" } }] },
    { id: "madinah", lat: 24.47, lng: 39.61, region: "me", city: { ar: "المدينة المنورة", en: "Madinah" }, country: { ar: "السعودية", en: "Saudi Arabia" },
      unis: [{ ar: "الجامعة الإسلامية بالمدينة المنورة", en: "Islamic University of Madinah" }],
      links: [{ href: "scholarships/saudi-external.html", label: { ar: "دليل المنح السعودية للطلاب الدوليين", en: "Saudi scholarships guide" } }] },
    { id: "jeddah", lat: 21.49, lng: 39.19, region: "me", city: { ar: "جدة", en: "Jeddah" }, country: { ar: "السعودية", en: "Saudi Arabia" },
      unis: [{ ar: "جامعة الملك عبدالعزيز", en: "King Abdulaziz University" }],
      links: [{ href: "scholarships/saudi-external.html", label: { ar: "دليل المنح السعودية للطلاب الدوليين", en: "Saudi scholarships guide" } }, { href: "scholarships/isdb-isfd.html", label: { ar: "منحة البنك الإسلامي للتنمية", en: "IsDB scholarship" } }] },
    { id: "istanbul", lat: 41.01, lng: 28.98, region: "me", city: { ar: "إسطنبول", en: "Istanbul" }, country: { ar: "تركيا", en: "Türkiye" },
      unis: [{ ar: "جامعة إسطنبول", en: "Istanbul University" }, { ar: "جامعة إسطنبول التقنية", en: "Istanbul Technical University" }, { ar: "جامعة مرمرة", en: "Marmara University" }],
      links: [{ href: "scholarships/turkiye-application.html", label: { ar: "خطوات التقديم للمنح التركية", en: "Türkiye scholarships application" } }, { href: "scholarships/turkiye-faq.html", label: { ar: "أسئلة شائعة — تركيا", en: "Türkiye FAQ" } }] },
    { id: "ankara", lat: 39.93, lng: 32.86, region: "me", city: { ar: "أنقرة", en: "Ankara" }, country: { ar: "تركيا", en: "Türkiye" },
      unis: [{ ar: "جامعة الشرق الأوسط التقنية", en: "Middle East Technical University" }, { ar: "جامعة أنقرة", en: "Ankara University" }, { ar: "جامعة حاجي تبه", en: "Hacettepe University" }],
      links: [{ href: "scholarships/turkiye-application.html", label: { ar: "خطوات التقديم للمنح التركية", en: "Türkiye scholarships application" } }] },
    { id: "budapest", lat: 47.50, lng: 19.04, region: "other", city: { ar: "بودابست", en: "Budapest" }, country: { ar: "المجر", en: "Hungary" },
      unis: [{ ar: "جامعة إيوتفوش لوراند (ELTE)", en: "Eötvös Loránd University (ELTE)" }, { ar: "جامعة بودابست للتكنولوجيا والاقتصاد (BME)", en: "Budapest University of Technology and Economics" }, { ar: "جامعة سيميلفايس", en: "Semmelweis University" }],
      links: [{ href: "opportunities/hungary.html", label: { ar: "المنحة المجرية", en: "Stipendium Hungaricum" } }] },
    { id: "debrecen", lat: 47.53, lng: 21.63, region: "other", city: { ar: "دبرتسن", en: "Debrecen" }, country: { ar: "المجر", en: "Hungary" },
      unis: [{ ar: "جامعة دبرتسن", en: "University of Debrecen" }],
      links: [{ href: "opportunities/hungary.html", label: { ar: "المنحة المجرية", en: "Stipendium Hungaricum" } }] },
    { id: "almaty", lat: 43.24, lng: 76.89, region: "other", city: { ar: "ألماتي", en: "Almaty" }, country: { ar: "كازاخستان", en: "Kazakhstan" },
      unis: [{ ar: "جامعة الفارابي الوطنية الكازاخية", en: "Al-Farabi Kazakh National University" }],
      links: [{ href: "opportunities/kazakhstan.html", label: { ar: "منحة حكومة كازاخستان", en: "Kazakhstan Government Scholarship" } }] },
    { id: "astana", lat: 51.17, lng: 71.45, region: "other", city: { ar: "أستانا", en: "Astana" }, country: { ar: "كازاخستان", en: "Kazakhstan" },
      unis: [{ ar: "جامعة نزارباييف", en: "Nazarbayev University" }, { ar: "جامعة غوميليوف الأوراسية الوطنية", en: "L.N. Gumilyov Eurasian National University" }],
      links: [{ href: "opportunities/kazakhstan.html", label: { ar: "منحة حكومة كازاخستان", en: "Kazakhstan Government Scholarship" } }] },
    { id: "moscow", lat: 55.76, lng: 37.62, region: "other", city: { ar: "موسكو", en: "Moscow" }, country: { ar: "روسيا", en: "Russia" },
      unis: [{ ar: "جامعة موسكو الحكومية", en: "Lomonosov Moscow State University" }, { ar: "جامعة الصداقة بين الشعوب (RUDN)", en: "RUDN University" }],
      links: [{ href: "scholarships/russia-government.html", label: { ar: "منحة الحكومة الروسية", en: "Russian Government Scholarship" } }] }
  ],

  /* ---------- مكتبة النماذج (ملفات Word في مجلد templates/) ---------- */
  templates: [
    { file: "academic-cv.docx", ico: "📄", name: { ar: "السيرة الذاتية الأكاديمية", en: "Academic CV" }, desc: { ar: "نموذج سيرة ذاتية أكاديمية ثنائي اللغة (عربي/إنجليزي) لطلبات المنح والقبول.", en: "Bilingual (Arabic/English) academic CV for scholarship and admission applications." } },
    { file: "study-plan.docx", ico: "🗂️", name: { ar: "الخطة الدراسية / البحثية", en: "Study / Research Plan" }, desc: { ar: "هيكل جاهز للخطة الدراسية المطلوبة في المنحة الصينية وغيرها: الخلفية، الأهداف، الجدول الزمني.", en: "Ready structure for the study plan required by the Chinese Government Scholarship and others: background, goals, timeline." } },
    { file: "motivation-letter.docx", ico: "✍️", name: { ar: "خطاب الدافع", en: "Motivation Letter" }, desc: { ar: "خطاب دافع بفقرات موجّهة: من أنت، لماذا هذا البرنامج، لماذا هذا البلد، خططك بعد التخرج.", en: "Guided motivation letter: who you are, why this program, why this country, your plans after graduation." } },
    { file: "recommendation-letter.docx", ico: "🎓", name: { ar: "خطاب التوصية", en: "Recommendation Letter" }, desc: { ar: "نموذج يُعطى للأستاذ أو المشرف ليكتب توصيته على ورق رسمي.", en: "A template to give your professor or supervisor to write their recommendation on letterhead." } },
    { file: "supervisor-email.docx", ico: "📧", name: { ar: "مراسلة مشرف أكاديمي", en: "Email to a Prospective Supervisor" }, desc: { ar: "صيغة بريد إلكتروني مختصرة ومهنية لطلب خطاب قبول مبدئي من أستاذ (للدراسات العليا).", en: "A short professional email to request a pre-admission letter from a professor (graduate studies)." } }
  ]
};
