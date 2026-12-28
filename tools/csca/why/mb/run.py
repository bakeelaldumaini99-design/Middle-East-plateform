import hashlib
import json
import os
import re
import sys
import traceback
import base
import sets  # noqa: F401
for extra in ('more', 'line', 'seq', 'trig', 'rest'):
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), extra + '.py')):
        __import__(extra)

Q = [q for q in json.load(open(sys.argv[1], encoding='utf8')) if q['id'].startswith('MB')]
flt = sys.argv[2] if len(sys.argv) > 2 else ''
out, miss, bad, none = {}, {}, [], []


def en(o):
    return o['en'] if isinstance(o, dict) else o


for q in Q:
    s = q['q']['en']
    F, stem = [z[1:-1] for z in re.findall(r'\$[^$]*\$', s)], re.sub(r'\s+', ' ', re.sub(r'\$[^$]*\$', '§', s)).strip()
    if flt and not re.search(flt, q['l'] + ' ' + stem):
        continue
    h = next((f for rx, les, f in base.H if (not les or les == q['l']) and rx.search(stem)), None)
    if not h:
        miss[q['l'] + ' ' + stem] = miss.get(q['l'] + ' ' + stem, 0) + 1
        continue
    q['stem'] = stem
    O = [en(o) for o in q['o']]
    try:
        r = h(q, F, O)
        if isinstance(r, base.Num):
            V = [base.e(o) for o in O]
            ok, why = [base.eq(v, r.ans) for v in V], (lambda i, r=r, V=V: r.why(V[i]))
        else:
            ok, why = r
        if [i for i, z in enumerate(ok) if z] != [q['a']]:
            bad.append((q['id'], s, O, 'bank ' + 'ABCD'[q['a']], 'solver ' + str(ok), getattr(r, 'ans', '')))
            continue
        w = [None if i == q['a'] else why(i) for i in range(len(O))]
        if any(z is None for i, z in enumerate(w) if i != q['a']):
            none.append((q['id'], s, O, [i for i, z in enumerate(w) if z is None and i != q['a']]))
            continue
        out[q['id']] = w
    except Exception as ex:
        bad.append((q['id'], s, O, 'ERR', type(ex).__name__, str(ex)[:200], traceback.format_exc().splitlines()[-3].strip()[:160]))
print('done', len(out), 'of', len(Q), '· no handler', sum(miss.values()), '· wrong or error', len(bad), '· no reason', len(none))
for z in bad[:12]:
    print('BAD', z)
for z in none[:12]:
    print('NONE', z)
if '-m' in sys.argv:
    for k, v in sorted(miss.items()):
        print(v, k)
if '-s' in sys.argv:
    import random
    random.seed(len(out))
    for k in random.sample(sorted(out), min(14, len(out))):
        q = next(q for q in Q if q['id'] == k)
        print('\n' + k, q['q']['en'])
        for i, w in enumerate(out[k]):
            print('  ', '*' if w is None else ' ', en(q['o'][i]), '→', w and (w['en'] + '  ‖ ' + w['ar']))
if not flt and not miss and not bad and not none:
    # one list of texts, because the same reason is used by many questions
    tx, ix = [], {}

    def put(w):
        if w is None:
            return -1
        k = (w['ar'], w['en'], w['zh'])
        if k not in ix:
            ix[k] = len(tx)
            tx.append(list(k))
        return ix[k]
    js = {'q': {k: [put(z) for z in v] for k, v in out.items()}}
    js['t'] = tx
    # the build stops when a question was edited after its reasons were written
    js['h'] = {q['id']: hashlib.md5('|'.join([q['q']['en']] + [en(o) for o in q['o']]).encode()).hexdigest()[:8] for q in Q}
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'mb.json')
    json.dump(js, open(p, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    print('written', len(tx), 'texts', os.path.getsize(p))
