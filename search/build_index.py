#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Builds search/site-index.js — the static part of the platform-wide search (pages, guide chapters, scholarship library,
opportunity data, FAQ, templates, CSCA routes). The catalog (universities, scholarships, tests, AI tools…) is read live from the
database by search.js, so it is NOT part of this file.

Run from anywhere:   python3 search/build_index.py
Needs: python3 and node (node only loads opportunities/data.js). Re-run after editing guide.html, scholarships/*.html or data.js."""
import json, os, re, subprocess, sys
from html.parser import HTMLParser

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "search", "site-index.js")
SUFFIX = re.compile(r"\s*[|｜—-]\s*منصة الشرق الأوسط التعليمية\s*$")

GROUPS = {
    "opp": ["الفرص والمنح", "Opportunities"], "guide": ["الدليل الشامل", "Comprehensive guide"], "lib": ["مكتبة المنح", "Scholarship library"],
    "faq": ["أسئلة شائعة", "FAQ"], "tool": ["أدوات المنصة", "Platform tools"], "csca": ["أكاديمية CSCA", "CSCA Academy"],
    "tmpl": ["نماذج جاهزة", "Templates"], "page": ["صفحات المنصة", "Platform pages"], "story": ["قصص النجاح", "Success stories"],
}

def clean(s):
    return re.sub(r"\s+", " ", (s or "")).strip()

class Page(HTMLParser):
    """Collects the title, description, headings (with ids) and the text that follows each heading."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = ""; self.desc = ""; self.heads = []; self.qa = []
        self._skip = 0; self._intitle = False; self._cur = None; self._buf = []; self._sum = None; self._sumtxt = []; self._indet = False; self._anstxt = []
        self._inanswer = False; self._lastid = ""
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("script", "style", "noscript", "template"): self._skip += 1
        if tag == "title": self._intitle = True
        if tag == "meta" and a.get("name") == "description": self.desc = a.get("content", "")
        if self._skip: return
        if tag in ("section", "div", "article") and a.get("id"): self._lastid = a["id"]
        if tag in ("h1", "h2", "h3"):
            self._flush(); self._cur = {"tag": tag, "id": a.get("id", "") or self._lastid, "t": [], "x": []}
        if tag == "summary": self._sum = []
        if tag == "details": self._indet = True; self._anstxt = []
    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript", "template"): self._skip = max(0, self._skip - 1)
        if tag == "title": self._intitle = False
        if self._skip: return
        if tag in ("h1", "h2", "h3") and self._cur is not None:
            self._cur["title"] = clean("".join(self._cur["t"])); self._cur["open"] = True
        if tag == "summary" and self._sum is not None:
            self._sumtxt = clean("".join(self._sum)); self._sum = None; self._inanswer = True
        if tag == "details" and self._indet:
            if self._sumtxt: self.qa.append((self._sumtxt, clean(" ".join(self._anstxt))))
            self._indet = False; self._inanswer = False; self._sumtxt = ""
    def handle_data(self, d):
        if self._intitle: self.title += d; return
        if self._skip: return
        if self._sum is not None: self._sum.append(d); return
        if self._inanswer: self._anstxt.append(d)
        if self._cur is not None:
            if "open" in self._cur and self._cur.get("title") is not None: self._cur["x"].append(d)
            else: self._cur["t"].append(d)
    def _flush(self):
        if self._cur is not None and self._cur.get("title"):
            self._cur["text"] = clean(" ".join(self._cur["x"]))[:360]
            self.heads.append(self._cur)
        self._cur = None
    def close(self):
        super().close(); self._flush()

def parse(rel):
    p = Page(); p.feed(open(os.path.join(ROOT, rel), encoding="utf-8").read()); p.close(); p.title = SUFFIX.sub("", clean(p.title)); return p

D = []
def add(g, url, ar, en="", xar="", xen="", kw=""):
    ar, en = clean(ar), clean(en)
    if not ar and not en: return
    D.append([g, url, ar, en, clean(xar)[:420], clean(xen)[:420], clean(kw)])

def bil(o, k="ar"):
    if isinstance(o, dict): return o.get(k) or o.get("ar") or o.get("en") or ""
    return o or ""
def flat(o, k="ar"):
    if isinstance(o, dict) and ("ar" in o or "en" in o): return bil(o, k)
    if isinstance(o, list): return " ".join(flat(x, k) for x in o)
    if isinstance(o, dict): return " ".join(flat(v, k) for v in o.values())
    return str(o) if o is not None else ""

# ---- 1) opportunities/data.js ----
js = "global.window={};require(%s);process.stdout.write(JSON.stringify(window.MEP_DATA));" % json.dumps(os.path.join(ROOT, "opportunities", "data.js"))
data = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)
CATPAGE = {"china-language": "china-language.html", "bachelor": "bachelor.html", "graduate": "graduate.html"}
for o in data.get("opportunities", []):
    pg = "opportunities/" + CATPAGE.get(o.get("category"), "index.html") + "#" + o.get("id", "")
    xa = " ".join(flat(o.get(k), "ar") for k in ("program", "city", "duration", "tuition", "eligibility", "deadlineNote"))
    xe = " ".join(flat(o.get(k), "en") for k in ("program", "city", "duration", "tuition", "eligibility", "deadlineNote"))
    add("opp", pg, bil(o["name"], "ar"), bil(o["name"], "en"), xa, xe, "منحة برنامج لغة")
for key, d in data.get("details", {}).items():
    xa = " ".join(flat(d.get(k), "ar") for k in ("badge", "about", "coverage", "requirements", "howToApply", "notes"))
    xe = " ".join(flat(d.get(k), "en") for k in ("badge", "about", "coverage", "requirements", "howToApply", "notes"))
    add("opp", "opportunities/%s.html" % key, bil(d["title"], "ar"), bil(d["title"], "en"), xa, xe, "منحة تقديم شروط")
for c in data.get("compare", []):
    page = c.get("page", "compare.html")
    add("opp", "opportunities/" + page if not page.startswith("opportunities/") else page, bil(c["name"], "ar"), bil(c["name"], "en"),
        flat([c.get("country"), c.get("type")], "ar"), flat([c.get("country"), c.get("type")], "en"), "مقارنة")
for it in data.get("featured", {}).get("items", []):
    page = it.get("page", "")
    add("opp", page, bil(it["name"], "ar"), bil(it["name"], "en"), flat([it.get("tag"), it.get("perks")], "ar"), flat([it.get("tag"), it.get("perks")], "en"), "منحة مميزة")
for c in data.get("mapCities", []):
    unis = c.get("unis", [])
    add("tool", "opportunities/map.html", "مدينة " + bil(c["city"], "ar") + " — خريطة الجامعات", "City of " + bil(c["city"], "en") + " — universities map",
        flat(unis, "ar") + " " + bil(c.get("country"), "ar"), flat(unis, "en") + " " + bil(c.get("country"), "en"), "خريطة مدينة جامعات")
for f in data.get("faq", []):
    add("faq", "index.html#faq", bil(f["q"], "ar"), bil(f["q"], "en"), bil(f["a"], "ar"), bil(f["a"], "en"), "سؤال شائع")
for t in data.get("templates", []):
    add("tmpl", "opportunities/templates.html", bil(t["name"], "ar"), bil(t["name"], "en"), bil(t.get("desc"), "ar"), bil(t.get("desc"), "en"), "نموذج وورد docx")
fp = data.get("filePrep", {})
for k, v in fp.items():
    if isinstance(v, dict) and v.get("title"):
        add("tool", "opportunities/file-prep.html", "ملف المنحة — " + bil(v["title"], "ar"), "Scholarship file — " + bil(v["title"], "en"), flat(v.get("items"), "ar")[:400], flat(v.get("items"), "en")[:400], "وثائق قائمة تحقق")

# ---- 2) opportunity pages (their titles) with curated keywords ----
KW = {
    "index.html": "الفرص والمنح مساعد اختيار المنحة", "bachelor.html": "بكالوريوس منح جامعية", "graduate.html": "ماجستير دكتوراه دراسات عليا",
    "china-language.html": "الصينية لغة سنة تحضيرية", "hungary.html": "المجر stipendium hungaricum", "kazakhstan.html": "كازاخستان",
    "exchange.html": "التبادل الثقافي اليمن", "file-prep.html": "ملف المنحة وثائق قائمة", "compare.html": "مقارنة منح", "calendar.html": "مواعيد رزنامة تذكير",
    "map.html": "خريطة جامعات مدن", "templates.html": "نماذج سيرة ذاتية خطاب دافع توصية", "about.html": "من نحن تواصل", "account.html": "حساب تسجيل دخول",
}
for fn, kw in KW.items():
    p = parse("opportunities/" + fn)
    add("tool" if fn in ("file-prep.html", "compare.html", "calendar.html", "map.html", "templates.html") else "opp", "opportunities/" + (fn if fn != "index.html" else ""), p.title, "", p.desc, "", kw)
p = parse("exchange-exam/index.html")
add("tool", "exchange-exam/", p.title, "Practice for the cultural-exchange selection exam", p.desc, "Solved past papers and practice exams", "امتحان المفاضلة التبادل الثقافي أسئلة سابقة")

# ---- 3) guide.html chapters ----
p = parse("guide.html")
add("guide", "guide.html", p.title, "Comprehensive guide", p.desc, "", "دليل شامل")
for h in p.heads:
    if h["id"] and h["title"] and not h["title"].startswith("📖") and h["title"] != "تواصل معنا":
        add("guide", "guide.html#" + h["id"], re.sub(r"^\d+\s*", "", h["title"]), "", h.get("text", ""), "", "دليل فصل")

# ---- 4) scholarship library ----
for fn in sorted(os.listdir(os.path.join(ROOT, "scholarships"))):
    if not fn.endswith(".html"): continue
    rel = "scholarships/" + fn; p = parse(rel)
    url = "scholarships/" + ("" if fn == "index.html" else fn)
    add("lib", url, p.title, "", p.desc, "", "مكتبة المنح")
    for q, a in p.qa:
        add("lib", url, q, "", a, "", p.title)
    for h in p.heads:
        if h["tag"] != "h1" and h["title"] and h.get("text"):
            add("lib", url + ("#" + h["id"] if h["id"] else ""), h["title"], "", h["text"], "", p.title)

# ---- 5) home sections ----
p = parse("index.html")
for h in p.heads:
    if h["tag"] == "h2" and h["id"] and h.get("text") and not h["title"].startswith("منح حكومية"):
        add("page", "index.html#" + h["id"], h["title"], "", h.get("text", ""), "", "الرئيسية")

# ---- 6) CSCA routes (curated; the CSCA app itself is separate and untouched) ----
CS = [
    ("#/mocks", "اختبارات المحاكاة CSCA", "CSCA mock exams", "اختبارات بزمن حقيقي مع تصحيح فوري", "Timed exams with instant marking", "csca محاكاة امتحان تجريبي"),
    ("#/bank", "بنك أسئلة CSCA", "CSCA question bank", "رياضيات وفيزياء وكيمياء ولغة صينية مع الحل", "Maths, physics, chemistry and Chinese with solutions", "csca اسئلة تمارين"),
    ("#/subject/math", "الرياضيات — أكاديمية CSCA", "Mathematics — CSCA Academy", "دروس وتمارين تفاعلية", "Interactive lessons and exercises", "رياضيات math"),
    ("#/subject/physics", "الفيزياء — أكاديمية CSCA", "Physics — CSCA Academy", "دروس وتمارين تفاعلية", "Interactive lessons and exercises", "فيزياء physics"),
    ("#/subject/chemistry", "الكيمياء — أكاديمية CSCA", "Chemistry — CSCA Academy", "دروس وتمارين تفاعلية", "Interactive lessons and exercises", "كيمياء chemistry"),
    ("#/subject/chinese", "اللغة الصينية — أكاديمية CSCA", "Chinese — CSCA Academy", "دروس ومفردات وبينيين", "Lessons, vocabulary and pinyin", "صينية chinese hsk pinyin"),
    ("#/courses", "الدورات المسجّلة — أكاديمية CSCA", "Recorded courses — CSCA Academy", "دورات بالفيديو مع شروحات وملفات ونقاش", "Video courses with explanations, files and discussion", "دورات فيديو"),
    ("#/certs", "شهادات المنصة", "Platform certificates", "اختبار شهادة لكل مادة بقالب المنصة", "A certificate exam per subject in the platform's template", "شهادة certificate"),
    ("", "أكاديمية CSCA", "CSCA Academy", "التحضير لاختبار الكفاءة الأكاديمية للطلاب الدوليين بالصين", "Preparation for China's academic proficiency test for international students", "csca سيسكا اكاديمية"),
]
for h, ar, en, xa, xe, kw in CS:
    add("csca", "csca/" + h, ar, en, xa, xe, kw)

# ---- 6b) language lab (interactive lessons with sound; own original lessons) ----
LAB = [
    ("explore/#/learn", "مختبر اللغات التفاعلي", "Interactive language lab",
     "دروس بالصوت: التركية والصينية والإنجليزية — حروف ونطق ومفردات وحوارات وقواعد واختبارات وبطاقات.",
     "Lessons with sound: Turkish, Chinese and English — letters, pronunciation, vocabulary, dialogues, grammar, quizzes and flashcards.",
     "تعلم لغة تعلم اللغات دروس لغة تفاعلي بالصوت نطق استماع إملاء بطاقات اختبار language lab learn languages lessons audio pronunciation listening dictation flashcards"),
    ("explore/#/learn/tr", "تعلّم التركية: دروس تفاعلية بالصوت (A1)", "Learn Turkish: interactive lessons with sound (A1)",
     "الحروف التركية والأرقام والتحيات والكلمات اليومية وحوار وقواعد التصريف المنسجم والجمع والمكان.",
     "Turkish letters, numbers, greetings, daily words, a dialogue and grammar: vowel harmony, plurals, locative.",
     "تعلم اللغة التركية تركي تركية حروف تركية ابجدية نطق ارقام تحيات مفردات قواعد اللغة التركية ايستنبول تومر turkish alphabet pronunciation numbers greetings vocabulary grammar vowel harmony a1 turkce"),
    ("explore/#/learn/zh", "تعلّم الصينية: بينيين ونغمات وأحرف (HSK 1)", "Learn Chinese: pinyin, tones and characters (HSK 1)",
     "الأصوات الأولى والأخيرة والنغمات الأربع والتحيات والأرقام وكلمات HSK 1 وكتابة الأحرف على الشاشة.",
     "Initials, finals, the four tones, greetings, numbers, HSK 1 words and character writing on screen.",
     "تعلم اللغة الصينية صيني صينية بينيين نغمات حروف صينية كتابة الاحرف هي اس كي hsk hsk1 hsk 1 pinyin tones characters mandarin chinese strokes vocabulary numbers greetings"),
    ("explore/#/learn/en", "تعلّم الإنجليزية: أصوات ومفردات وقواعد وتوفل", "Learn English: sounds, vocabulary, grammar and TOEFL tips",
     "الحروف والأصوات الصعبة على العرب، كلمات أساسية وأكاديمية، حوارات القبول، القواعد، وإملاء واستراتيجيات التوفل.",
     "Letters and tricky sounds, core and academic words, admissions dialogues, grammar, dictation and TOEFL strategies.",
     "تعلم اللغة الانجليزية انجليزي الانجليزية نطق حروف مفردات قواعد اللغة الانجليزية توفل toefl ielts english pronunciation alphabet vocabulary grammar dictation listening academic words"),
]
for h, ar, en, xa, xe, kw in LAB:
    add("language", h, ar, en, xa, xe, kw)

add("tool", "study-timer/", "مؤقت المذاكرة", "Study timer",
    "ساعة وتايمر للمذاكرة مع تشجيع، وموسيقى التركيز من اليوتيوب.",
    "A study timer with a clock, encouragement and focus music from YouTube.",
    "مؤقت تايمر مذاكرة ساعة تركيز بومودورو pomodoro timer study focus")
add("tool", "opportunities/compress.html", "ضغط الملفات", "Compress files",
    "صغّر حجم ملفات PDF والصور وملفات Word لتناسب حد الرفع في بوابات المنح، بالحجم والجودة التي تختارها. يعمل داخل جهازك.",
    "Shrink PDFs, images and Word files to fit scholarship portal upload limits, at the size and quality you choose. Runs on your device.",
    "ضغط تصغير حجم ملف pdf صورة صور word وورد jpg png رفع compress reduce size shrink")

# ---- 6c) majors guide + success stories (majors/data.js, stories/data.js) ----
def load(rel, var):
    js = "global.window={};require(%s);process.stdout.write(JSON.stringify(window.%s));" % (json.dumps(os.path.join(ROOT, rel)), var)
    return json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)
MJ = load("majors/data.js", "MEP_MAJORS")
add("major", "majors/", "دليل التخصصات", "Majors guide",
    "%d تخصصًا جامعيًا: ماذا تدرس، ومدة الدراسة، والمهارات، وأين تعمل بعد التخرج." % len(MJ["list"]),
    "%d university majors: what you study, duration, skills and careers." % len(MJ["list"]),
    "دليل التخصصات تخصص تخصصات اختيار التخصص ماذا ادرس مجالات الدراسة majors guide choose a major what to study")
for c in MJ["cats"] + [MJ["future"]]:
    add("major", "majors/#/c/" + c["id"], c["ar"], c["en"], c["sub"], c["sube"], "تخصصات مجال")
for m in MJ["list"]:
    add("major", "majors/#/m/" + m["id"], m["ar"], m["en"], m["s"], m["se"],
        " ".join(m["sub"] + m["jb"] + m["sk"]) + " تخصص " + m["y"])
ST = load("stories/data.js", "MEP_STORIES")
add("story", "stories/", "قصص النجاح", "Success stories",
    "قصص حقيقية ملهمة لعلماء ورواد أعمال ونساء ملهمات، مع محطات الرحلة والدروس للطلاب.",
    "Inspiring true stories of scientists, entrepreneurs and pioneering women, with milestones and lessons.",
    "قصص نجاح قصة نجاح ملهمة الهام تحفيز success stories inspiration motivation")
for s_ in ST["list"]:
    add("story", "stories/#/s/" + s_["id"], s_["ar"] + " — " + s_["role"], s_["en"] + " — " + s_["roleEn"], s_["tz"], s_["tzEn"],
        "قصة نجاح " + s_["from"] + " " + " ".join(s_["ls"]))

# ---- 7) hidden pages: reachable only through search (not linked from any menu or footer) ----
add("page", "opportunities/founder.html", "مؤسس المنصة — بكيل شاجع شاجع الدميني", "Platform founder — Bakeel Shajea Shajea Aldumaini",
    "نبذة عن مؤسس منصة الشرق الأوسط التعليمية: التعليم والإنجازات واللغات والدورات والمهارات والعمل التطوعي.",
    "About the founder of the Middle East Educational Platform: education, achievements, languages, courses, skills and volunteering.",
    "المؤسس مؤسس المنصة صاحب المنصة من أسس المنصة منشئ بكيل بكيل شاجع الدميني شاجع الدميني شجاع شجاع سيرة ذاتية السيرة نبذة عن المؤسس من هو مؤسس المنصة المطور مدير المنصة founder platform founder creator owner who made this platform bakeel baqeel bakil shajea aldumaini al-dumaini dumaini cv about the founder")

# ---- write ----
out = {"v": "2026-12", "g": GROUPS, "d": D}
with open(OUT, "w", encoding="utf-8") as f:
    f.write("/* Generated by search/build_index.py — do not edit by hand. Static part of the platform-wide search. */\n")
    f.write("window.MEEP_SITE_INDEX=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("entries:", len(D), "bytes:", os.path.getsize(OUT))
from collections import Counter
print(Counter(d[0] for d in D))
