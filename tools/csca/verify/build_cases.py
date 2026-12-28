"""Questions made of one or several solved cases: base, result, wrong result, case, larger, mistake."""
import re
import sympy as sp
from tex import value
from cases import solve, same
from laws import pick, opts, unit


def test(ans, o):
    """does this option state the answer?"""
    if callable(ans):
        return bool(ans(o))
    t = o.strip()
    m = re.fullmatch(r'\$([^$]*)\$(?:\s*times)?', t)
    if not m:
        return False
    try:
        v, _ = value(re.sub(r'^\$[A-Za-z]\w*=', '$', '$' + m.group(1) + '$'))
    except (ValueError, IndexError, TypeError, AttributeError):
        return False
    return same(v, ans) or (not sp.sympify(ans).is_rational and abs(complex(sp.N(v - ans))) < 0.004 * abs(complex(sp.N(ans))) and '.' in t)


def check(q):
    T, O, f, c = q['q']['en'], opts(q), q['f'], q['c']
    if f == 'base':
        a = solve(c, T)
        return pick(q, [test(a, o) for o in O])
    if f in ('result', 'wrongres'):
        ok = []
        for o in O:
            g, r = o.rsplit(': ', 1)
            ok.append(test(solve(c, g + '?'), r))
        return pick(q, ok if f == 'result' else [not z for z in ok])
    if f == 'case':
        m = re.search(r'In which case is (.*) the answer, when asked for (.*?)\?$', T, re.S)
        return pick(q, [test(solve(c, o + '. What is ' + m.group(2) + '?'), m.group(1)) for o in O])
    if f == 'larger':
        v = [solve(c, z + '?') for z in re.findall(r'^I{1,2}\) (.*)\.$', T, re.M)]
        d = sp.N(v[0] - v[1])
        w = 'The two are equal' if abs(d) < 1e-12 * abs(sp.N(v[0])) or d == 0 else 'Quantity I is larger' if d > 0 else 'Quantity II is larger'
        return pick(q, [o == w for o in O])
    if f == 'err':
        s, z = re.match(r'(.*)\nA student answered: (.*?)\. Which mistake', T, re.S).groups()
        r = test(solve(c, s), z)
        return None if r == ('There is no mistake' in O[q['a']]) else 'the student is %s' % ('right' if r else 'wrong')
    raise ValueError('form ' + f)
