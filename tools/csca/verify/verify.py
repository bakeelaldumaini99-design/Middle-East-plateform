"""Independent verification of the question bank.
Usage: node tools/csca/verify/export.js all.jsonl [old.json] && python3 tools/csca/verify/verify.py all.jsonl [filter]
Writes tools/csca/bank/verify.json (what was checked, how many passed) and adds failures to tools/csca/bank/failed.json:
a question on that list is never published and make.js writes another one in its place.
Levels:  solved  = the answer was worked out again from the question text by code that shares nothing with the generator
         logic   = built from a fact table: its logic was worked out again, the facts themselves were written by the academy
         general = earlier questions: structure, languages, arithmetic in the explanation, balanced equations"""
import collections
import json
import multiprocessing
import os
import re
import sys
import laws
import build_cases
import facts
import general

F = [json.loads(x) for x in open(sys.argv[1], encoding='utf8')]
LAWS = {k: laws.Law(v) for k, v in F[0]['laws'].items()}
FACTS = F[0]['facts']
flt = sys.argv[2] if len(sys.argv) > 2 else ''
LEVEL = {'R': 'solved', 'M': 'solved', 'X': 'solved', 'F': 'logic', 'P': 'logic', 'Z': 'logic', 'O': 'general'}


def one(q):
    """(id, group, level, reason or None, equalities checked)"""
    k, n = q['s'] + ' ' + q['k'] + ' ' + q.get('f', ''), 0
    if q.get('missing') or q.get('same') is False:
        return q['id'], k, None, 'the stored question changed', 0
    key = '%s/%s' % (q.get('c'), q.get('t'))
    try:
        r = laws.check(q, LAWS[key], LAWS) if q['k'] == 'R' else laws.chain(q, [LAWS[c] for c in q['chain']]) if q['k'] == 'M' else build_cases.check(q) if q['k'] == 'X' else facts.check(q, FACTS[key]) if q['k'] in 'FP' else None
    except Exception as e:
        r = 'ERR %s %s' % (type(e).__name__, e)
    n, g = general.run(q)
    r = r or ('; '.join(sorted(set(g))) or None)
    return q['id'], k, LEVEL[q['k']], r, n


if __name__ != '__main__':
    sys.exit()
todo = [q for q in F[1:] if not flt or flt in q['id'] + ' ' + q['k'] + q.get('f', '')]
with multiprocessing.get_context('fork').Pool() as pool:
    out = pool.map(one, todo, chunksize=40)
res = collections.Counter((k, 'ok' if r is None else 'BAD') for _, k, _, r, _ in out)
bad = [(i, r) for i, _, _, r, _ in out if r]
level = {i: v for i, _, v, _, _ in out if v}
eqs = sum(x[4] for x in out)
nt, tb = facts.tables(FACTS)
if not flt:
    HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bank')
    json.dump([i for i, _, v, r, _ in out if v == 'solved' and not r], open(os.path.join(HERE, 'solved.json'), 'w'))
    json.dump({'checked': len(level), 'levels': collections.Counter(level.values()), 'equalities': eqs, 'tableFacts': nt, 'failed': len(bad)}, open(os.path.join(HERE, 'verify.json'), 'w'), indent=1)
    FJ = os.path.join(HERE, 'failed.json')
    old = {x['id']: x for x in (json.load(open(FJ, encoding='utf8')) if os.path.exists(FJ) else [])}
    passed = {i for i, _, v, r, _ in out if v and not r}
    old = {i: x for i, x in old.items() if i not in passed}
    old.update({i: {'id': i, 'why': r} for i, r in bad})
    json.dump(list(old.values()), open(FJ, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print('checked', len(level), collections.Counter(level.values()), 'equalities', eqs, 'table facts', nt, 'failed', len(bad))
for k, v in sorted(res.items()):
    if k[1] != 'ok':
        print(k, v)
print('\n'.join(tb))
seen = collections.Counter()
for i, r in bad:
    g = re.sub(r'\d+', '#', i.rsplit('-', 1)[0].split('-', 3)[-1])[:8] + r[:18]
    seen[g] += 1
    if seen[g] < 400 and len(seen) < 6000:
        print(i, r[:200])
