#!/usr/bin/env python3
"""يبني محتوى الأكاديمية من ملفات المصدر.

الاستعمال:
  python3 academy/tools/build.py                      -> academy/content/<slug>.json + index.json (بلا إجابات)
  python3 academy/tools/build.py --questions DIR --sql OUT.sql
      -> ملف SQL يُدرج الدورات والدروس وبنك الأسئلة في Supabase.
         ملفات الأسئلة (مع الإجابات) تبقى خارج المستودع لأن الموقع منشور بالكامل.
"""
import json, re, sys, os, argparse, random, hashlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(ROOT, "content", "src"), os.path.join(ROOT, "content")


def parse_course(path):
    text = open(path, encoding="utf-8").read()
    head, _, rest = text.partition("\n=== ")
    course = json.loads(head.split("@@course", 1)[1])
    lessons = []
    for i, block in enumerate(("=== " + rest).split("\n=== ")):
        block = block[4:] if block.startswith("=== ") else block
        hdr, body = block.split("\n", 1)
        lid, unit, uar, uen, mins = [x.strip() for x in hdr.split("|")]
        m = re.match(r"# (.+?) \| (.+)\n", body.lstrip("\n"))
        if not m:
            raise SystemExit("missing title in " + lid)
        body = body.lstrip("\n")[m.end():]
        main, _, tail = body.partition("\n--- summary\n")
        summary, _, pts = tail.partition("\n--- points\n")
        lessons.append({
            "lid": lid, "unit": int(unit), "unit_title": {"ar": uar, "en": uen}, "position": i + 1,
            "title": {"ar": m.group(1).strip(), "en": m.group(2).strip()}, "minutes": int(mins),
            "body": main.strip(), "summary": summary.strip(),
            "key_points": [p[2:].strip() for p in pts.strip().splitlines() if p.startswith("- ")],
        })
    course["lessons"] = lessons
    return course


def parse_questions(path):
    out, cur, q = {}, None, None
    for raw in open(path, encoding="utf-8"):
        line = raw.rstrip("\n")
        if line.startswith("=== "):
            cur = line[4:].strip(); out[cur] = []
        elif line.startswith("? "):
            lvl, prompt = line[2:].split("|", 1)
            q = {"level": int(lvl), "prompt": prompt.strip(), "options": [], "answer": None, "explanation": ""}
            out[cur].append(q)
        elif line.startswith("- ") or line.startswith("* "):
            if line.startswith("* "):
                q["answer"] = len(q["options"])
            q["options"].append(line[2:].strip())
        elif line.startswith("> "):
            q["explanation"] = line[2:].strip()
    for lid, qs in out.items():
        for x in qs:
            if x["answer"] is None or len(x["options"]) < 2:
                raise SystemExit("bad question in %s: %s" % (lid, x["prompt"]))
            # ترتيب ثابت ومتوازن للخيارات حتى لا يتكرر موضع الإجابة الصحيحة
            rnd = random.Random(int(hashlib.md5(x["prompt"].encode()).hexdigest(), 16))
            order = list(range(len(x["options"]))); rnd.shuffle(order)
            x["options"] = [x["options"][i] for i in order]; x["answer"] = order.index(x["answer"])
    return out


def lit(s):
    return "'" + str(s).replace("'", "''") + "'"


def jlit(o):
    return lit(json.dumps(o, ensure_ascii=False)) + "::jsonb"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--questions"); ap.add_argument("--sql")
    a = ap.parse_args()
    courses = [parse_course(os.path.join(SRC, f)) for f in sorted(os.listdir(SRC)) if f.endswith(".md")]
    index = []
    for c in courses:
        json.dump(c, open(os.path.join(OUT, c["slug"] + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        mins = sum(l["minutes"] for l in c["lessons"])
        index.append({"slug": c["slug"], "title": c["title"], "position": c.get("position", 0), "meta": {k: v for k, v in c["meta"].items() if k != "project"},
                      "lessons": len(c["lessons"]), "reading_min": mins})
        print("%s: %d lessons, %d reading minutes" % (c["slug"], len(c["lessons"]), mins))
    json.dump(index, open(os.path.join(OUT, "index.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    if not a.sql:
        return
    sql = ["-- بذرة محتوى أكاديمية الشرق الأوسط (مولّدة بـ academy/tools/build.py). آمنة لإعادة التشغيل.", "begin;"]
    for c in courses:
        s = lit(c["slug"])
        sql.append("insert into public.academy_courses (slug, title, meta, published, position) values (%s, %s, %s, true, %d) "
                   "on conflict (slug) do update set title = excluded.title, meta = excluded.meta, position = excluded.position;"
                   % (s, jlit(c["title"]), jlit(c["meta"]), c.get("position", 0)))
        for l in c["lessons"]:
            sql.append("insert into public.academy_lessons (course_id, lid, unit, unit_title, position, title, minutes, body, summary, key_points) "
                       "select id, %s, %d, %s, %d, %s, %d, %s, %s, %s from public.academy_courses where slug = %s "
                       "on conflict (course_id, lid) do update set unit = excluded.unit, unit_title = excluded.unit_title, position = excluded.position, "
                       "title = excluded.title, minutes = excluded.minutes, body = excluded.body, summary = excluded.summary, key_points = excluded.key_points, updated_at = now();"
                       % (lit(l["lid"]), l["unit"], jlit(l["unit_title"]), l["position"], jlit(l["title"]), l["minutes"], lit(l["body"]), lit(l["summary"]), jlit(l["key_points"]), s))
        if a.questions:
            qp = os.path.join(a.questions, c["slug"] + ".txt")
            qs = parse_questions(qp) if os.path.exists(qp) else {}
            n = 0
            for lid, items in qs.items():
                for q in items:
                    n += 1
                    sql.append("insert into public.academy_questions (course_id, lesson_lid, level, prompt, options, answer, explanation) "
                               "select id, %s, %d, %s, %s, %d, %s from public.academy_courses where slug = %s on conflict do nothing;"
                               % (lit(lid), q["level"], lit(q["prompt"]), jlit(q["options"]), q["answer"], lit(q["explanation"]), s))
            print("  questions: %d" % n)
    sql.append("commit;")
    open(a.sql, "w", encoding="utf-8").write("\n".join(sql) + "\n")
    print("SQL ->", a.sql)


if __name__ == "__main__":
    main()
