"""Independent solutions of the constructions (questions that are not a single law). Each solver reads the English text of
the case and the quantity asked, solves it again with SymPy, and returns either a value or a test for an option."""
import itertools
import math
import re
import sympy as sp
from tex import parse, value

x, y, n, h = sp.Symbol('x', real=True), sp.Symbol('y', real=True), sp.Symbol('n', real=True), sp.Symbol('h', real=True)
R = sp.Rational
M = lambda t: re.findall(r'\$([^$]*)\$', t)
ev = lambda s: parse(s)
NUMS = lambda s: [parse(z) for z in re.findall(r'-?\d+(?:\.\d+)?', s)]


def same(a, b):
    try:
        d = sp.N(a - b)
        return abs(complex(d)) < 1e-9 * max(1, abs(complex(sp.N(a))))
    except TypeError:
        return a == b


def split(s):
    """'(3,-6)' -> list of expressions"""
    s = s.strip()[1:-1]
    out, d, c = [], 0, ''
    for ch in s:
        if ch in '({':
            d += 1
        if ch in ')}':
            d -= 1
        if ch == ',' and d == 0:
            out.append(c)
            c = ''
        else:
            c += ch
    return [parse(z) for z in out + [c]]


def pt(o):
    return split(o.strip('$ '))


def ivs(o):
    """interval notation (or a sentence with several intervals) -> SymPy set"""
    if '\\emptyset' in o:
        return sp.S.EmptySet
    if o.strip('$ ') in ('\\mathbb{R}', 'R', '\\mathbf{R}'):
        return sp.S.Reals
    r = sp.S.EmptySet
    for m in re.finditer(r'([\[(])((?:[^,()\[\]]|\\frac\{[^}]*\}\{[^}]*\})+),((?:[^,()\[\]])+)([\])])|\\\{([^}]*)\\\}', o):
        if m.group(5) is not None:
            r = r | sp.FiniteSet(*[parse(z) for z in m.group(5).split(',')])
            continue
        a, b = [(-sp.oo if '-\\infty' in z else sp.oo if '\\infty' in z else parse(z)) for z in (m.group(2), m.group(3))]
        r = r | sp.Interval(a, b, m.group(1) == '(', m.group(4) == ')')
    return r


def fexpr(s, v='x'):
    return parse(s).subs({sp.Symbol(v, real=True): sp.Symbol(v, real=True)})


def ineq(s):
    m = re.match(r'(.*?)(<|>|\\le|\\ge)(.*)$', s)
    a, op, b = parse(m.group(1)), m.group(2), parse(m.group(3))
    f = {'<': sp.Lt, '>': sp.Gt, '\\le': sp.Le, '\\ge': sp.Ge}[op]
    g = sp.lambdify(x, a - b, 'math')
    pts = []
    if (a - b).has(sp.log) or (a - b).has(sp.Abs):
        crit = sp.solveset(sp.Eq(a, b), x, sp.S.Reals)
        crit = crit if isinstance(crit, sp.FiniteSet) else sp.FiniteSet(*sp.solve(sp.Eq(a, b), x))
    else:  # b^(x+c) > d
        crit = sp.FiniteSet(*[sp.nsimplify(sp.N(z), rational=True, tolerance=1e-9) for z in sp.solve(sp.Eq(a, b), x)])
    logs = [z.args[0] for z in (a - b).atoms(sp.log) if z.has(x)]
    lo = max([sp.solve(z, x)[0] for z in logs if sp.diff(z, x) > 0], default=-sp.oo)
    hi = min([sp.solve(z, x)[0] for z in logs if sp.diff(z, x) < 0], default=sp.oo)
    pts = sorted([c for c in set(crit) if lo < c < hi])
    ed = [lo] + pts + [hi]
    r = sp.S.EmptySet
    for p, q in zip(ed, ed[1:]):
        t = (p + q) / 2 if p.is_finite and q.is_finite else p + 1 if p.is_finite else q - 1 if q.is_finite else sp.Integer(0)
        if bool(f(sp.N((a - b).subs(x, t)), 0)):
            r = r | sp.Interval.open(p, q)
    if op in ('\\le', '\\ge'):
        r = r | sp.FiniteSet(*pts)
    return r


def line_eq(o):
    a, b = o.strip('$ ').split('=')
    return parse(a) - parse(b)


def prop(a, b):
    r = sp.simplify(a / b)
    return r.is_number and r != 0


def seqf(o):
    e = parse(o.strip('$ '))
    return e


def solve(c, T):
    m = M(T)
    has = lambda s: re.search(s, T) is not None
    if c == 'm-deriv.def':
        if has('average rate'):
            f = parse(m[0].split('=')[1])
            a, b = split('(' + m[1].strip('[]') + ')')
            return (f.subs(x, b) - f.subs(x, a)) / (b - a)
        if has('lim'):
            a, v = re.search(r"f'\((-?\d+)\)=(-?\d+)", T).groups()
            q = re.search(r'\\frac\{f\((.*?)\)-f\((.*?)\)\}\{(.*?)\}', T)
            u, w, dn = parse(q.group(1)), parse(q.group(2)), parse(q.group(3))
            return sp.limit(sp.Integer(int(v)) * (u - w) / dn, h, 0)
        f = parse(re.search(r's\(t\)=([^$]*)', T).group(1))
        t = sp.Symbol('t', real=True)
        return sp.diff(f, t).subs(t, parse(re.search(r'\$t=([^$]*)\$', T).group(1)))
    if c == 'm-deriv.mono':
        f = parse(m[0].split('=')[1])
        g = sp.diff(f, x)
        r = sorted(sp.real_roots(sp.Poly(g, x)))
        r = sorted(set(r))
        ch = [z for z in r if sp.sign(g.subs(x, z - R(1, 100))) != sp.sign(g.subs(x, z + R(1, 100)))]
        if has('number of local'):
            return sp.Integer(len(ch))
        if has('local (maximum|minimum)'):
            w = 1 if has('local maximum') else -1
            return f.subs(x, [z for z in ch if sp.sign(g.subs(x, z - R(1, 100))) == w][0])
        up = has('where it increases')
        ed = [-sp.oo] + r + [sp.oo]
        S = []
        for p, q in zip(ed, ed[1:]):
            t = (p + q) / 2 if p.is_finite and q.is_finite else p + 1 if p.is_finite else q - 1 if q.is_finite else 0
            if (g.subs(x, t) > 0) == up:
                S.append(sp.Interval.open(p, q))
        S = sp.Union(*S)
        return lambda o: ivs(o) == S
    if c == 'm-deriv.opt':
        if has('box'):
            s = value('$' + re.search(r'side \$([^$]*)\$', T).group(1) + '$')[0]
            V = x * (s - 2 * x) ** 2
            z = [r for r in sp.solve(sp.diff(V, x), x) if 0 < r < s / 2]
            return V.subs(x, z[0]) if has('greatest (?:possible )?volume') else z[0]
        if has('fence') and has('wall'):
            s = value('$' + re.search(r'fence \$([^$]*)\$', T).group(1) + '$')[0]
            A = x * (s - 2 * x)
            return A.subs(x, sp.solve(sp.diff(A, x), x)[0])
        if has('fence'):
            s = value('$' + re.search(r'fence \$([^$]*)\$', T).group(1) + '$')[0]
            A = x * (s / 2 - x)
            return A.subs(x, sp.solve(sp.diff(A, x), x)[0])
        f = parse(m[0].split('=')[1])
        a, b = split('(' + m[1].strip('[]') + ')')
        P = [a, b] + [z for z in sp.solve(sp.diff(f, x), x) if z.is_real and a < z < b]
        v = [f.subs(x, z) for z in P]
        return max(v) if has('greatest') else min(v)
    if c == 'm-deriv.rules':
        f = parse(m[0].split('=')[1])
        q = re.search(r"f'\((x|-?\d+)\)", T.split('$', 2)[2]).group(1)
        d = sp.diff(f, x)
        if q != 'x':
            return d.subs(x, int(q))
        return lambda o: sp.simplify(parse(o.strip('$ ')) - d) == 0
    if c == 'm-deriv.tangent':
        f = parse(re.search(r'y=([^$]*)', T).group(1))
        d = sp.diff(f, x)
        if has('has slope'):
            k = parse(re.search(r'slope \$([^$]*)\$', T).group(1))
            return sp.solve(d - k, x)[0]
        if has('is on it'):
            a, b = pt(re.search(r'and \$(\([^$]*\))\$', T).group(1))
            assert f.subs(x, a) == b
            L = y - (d.subs(x, a) * (x - a) + b)
            return lambda o: prop(line_eq(o), L)
        return d.subs(x, parse(re.search(r'\$x=([^$]*)\$', T).group(1)))
    if c == 'm-explog.compare':
        v = {k: float(sp.N(parse(re.search(r'\$' + k + r'=([^$]*)\$', T).group(1)))) for k in 'abc'}
        s = '<'.join(sorted(v, key=v.get))
        g = '>'.join(sorted(v, key=v.get, reverse=True))
        return lambda o: o.strip('$ ') in (s, g)
    if c == 'm-explog.graph':
        s = re.search(r'y=([^$]*?)\$', T).group(1)
        a = sp.Symbol('a', real=True)
        f = parse(s)

        def fixed(o):
            u, v = pt(o)
            return all(same(sp.N(f.subs({x: u, a: k})), sp.N(v)) for k in (R(1, 3), 2, 5))
        return fixed
    if c in ('m-explog.ineq', 'm-ineq.abs'):
        S = ineq(re.search(r'\$([^$]*)\$', T).group(1))
        return lambda o: ivs(o) == S
    if c == 'm-explog.rules':
        q = re.search(r'\$(\\l[ogn]+[^$=]*x)=([^$]*)\$', T)
        if q:
            z = sp.solve(parse(q.group(1)) - parse(q.group(2)), x)
            return z[0]
        return parse([z for z in m if len(z) > 1][-1] if not has('value of \\$') else re.search(r'value of \$([^$]*)\$', T).group(1))
    if c == 'm-func.eval':
        f = {z[0]: parse(z[5:]) for z in m if re.match(r'[fg]\(x\)=', z)}
        q = re.search(r'\$([fg])\(([fg])\((-?\d+)\)\)\$', T)
        if q:
            return f[q.group(1)].subs(x, f[q.group(2)].subs(x, int(q.group(3))))
        q = re.search(r'\$f\(m\)=(-?\d+)\$', T)
        if q:
            return sp.solve(f['f'] - int(q.group(1)), x)[0]
        q = re.search(r'\$([fg])\((-?\d+)\)\$', T)
        return f[q.group(1)].subs(x, int(q.group(2)))
    if c == 'm-func.inverse':
        f = parse(m[0].split('=')[1])
        q = re.search(r'f\^\{-1\}\((x|-?\d+)\)', T).group(1)
        inv = sp.solve(f - y, x)[0]
        if q != 'x':
            return inv.subs(y, int(q))
        return lambda o: sp.simplify(parse(o.strip('$ ')) - inv.subs(y, x)) == 0
    if c == 'm-func.mono':
        up = has('increasing')

        def mono(o):
            f = sp.lambdify(x, parse(o.strip('$ ').split('=')[1]), 'math')
            v = [f(k / 40) for k in range(1, 1200)]
            return all((b > a) == up and a != b for a, b in zip(v, v[1:]))
        return mono
    if c == 'm-func.parity':
        s = -1 if has('odd') else 1

        def par(o):
            f = parse(o.strip('$ ').split('=')[1])
            return all(same(f.subs(x, -k), s * f.subs(x, k)) for k in (R(1, 3), 2, R(7, 2)))
        return par
    if c in ('m-func.point', 'm-solid.space') and has('reflection|mirror'):
        P = pt(re.search(r'P(\([^$]*\))', T).group(1))
        if has('y=x'):
            Z = [P[1], P[0]]
        elif has('x-axis'):
            Z = [P[0]] + [-z for z in P[1:]]
        elif has('y-axis'):
            Z = [-P[0], P[1]] + [-z for z in P[2:]]
        elif has('z-axis'):
            Z = [-P[0], -P[1], P[2]]
        elif has('origin'):
            Z = [-z for z in P]
        else:
            pl = re.search(r'plane \$([^$]*)\$', T).group(1)
            Z = [z if k in pl else -z for z, k in zip(P, 'xyz')]
        return lambda o: pt(o) == Z
    if c == 'm-func.quadf':
        b = sp.Symbol('b', real=True)
        f = parse(re.search(r'f\(x\)=([^$]*)\$', T).group(1))
        if has('value of \\$b'):
            ax = parse(re.search(r'\$x=([^$]*)\$', T).group(1))
            return sp.solve(sp.diff(f, x).subs(x, ax), b)[0]
        v = sp.solve(sp.diff(f, x), x)[0]
        if has('vertex'):
            return lambda o: pt(o) == [v, f.subs(x, v)]
        if has('axis of symmetry'):
            return v
        a = sp.diff(f, x, 2)
        assert (a > 0) == has('minimum')
        return f.subs(x, v)
    if c == 'm-func.same':
        return lambda o: raw_same(o)
    if c == 'm-ineq.amgm':
        if has('x\\+y='):
            s = parse(re.search(r'x\+y=(\d+)', T).group(1))
            return s ** 2 / 4
        f = parse(re.search(r'value of \$([^$]*)\$', T).group(1))
        z = [r for r in sp.solve(sp.diff(f, x), x) if r > 0]
        return f.subs(x, z[0])
    if c == 'm-ineq.param':
        a, b = pt(re.search(r'is \$(\([^$]*\))\$', T).group(1))
        p = sp.Poly(sp.expand((x - a) * (x - b)), x).all_coeffs()
        k = re.search(r'value of \$([^$]*)\$', T).group(1)
        return parse(k).subs({sp.Symbol('b', real=True): p[1], sp.Symbol('c', real=True): p[2]})
    if c == 'm-ineq.property':
        cond = [z for z in re.findall(r'\$([^$]*)\$', T) if re.search('[<>]', z)][0]

        def always(o):
            S = [k / 2 for k in range(-7, 8)]
            use = 'c' in o or 'c' in cond
            ok = True
            for a_, b_ in itertools.product(S, S):
                for c_ in (S if use else [1]):
                    E = {'a': a_, 'b': b_, 'c': c_}
                    if holds(cond, E) and not holds(o.strip('$ '), E):
                        return False
            return ok
        return (lambda o: not always(o)) if has('NOT always') else always
    if c == 'm-line.cline':
        L = re.search(r'line \$([^$]*)=0\$', T).group(1)
        ms = sp.Symbol('m', real=True)
        l = parse(L)
        ci = re.search(r'\$([^$]*\^2[^$]*)=(\d+)\$', T)
        q, r2 = parse(ci.group(1)), int(ci.group(2))
        cx = sp.solve(sp.diff(q, x), x)[0]
        cy = sp.solve(sp.diff(q, y), y)[0]
        r2 = r2 - q.subs({x: cx, y: cy})
        d2 = l.subs({x: cx, y: cy}) ** 2 / (l.coeff(x) ** 2 + l.coeff(y) ** 2)
        if has('is tangent to'):
            return [z for z in sp.solve(d2 - r2, ms) if z > 0][0]
        def rel(o):
            return 'tangent' in o if d2 == r2 else 'do not meet' in o if d2 > r2 else 'two points' in o or ('centre' in o and d2 == 0)
        return rel
    if c == 'm-line.quadrant':
        a, b = pt(re.search(r'P(\([^$]*\))', T).group(1))
        w = {(1, 1): 'first', (-1, 1): 'second', (-1, -1): 'third', (1, -1): 'fourth'}[(int(sp.sign(a)), int(sp.sign(b)))]
        return lambda o: w in o
    if c == 'm-line.sym':
        P = {k: pt(v) for k, v in re.findall(r'([A-Z])(\([^()]*\))', T)}
        if has('perpendicular bisector'):
            (a, b), (p, q_) = P['A'], P['B']
            L = (x - a) ** 2 + (y - b) ** 2 - (x - p) ** 2 - (y - q_) ** 2
            return lambda o: '=' in o and prop(sp.expand(line_eq(o)), sp.expand(L))
        if has('midpoint of \\$AB\\$ and'):
            Z = [2 * a - b for a, b in zip(P['M'], P['A'])]
            return lambda o: pt(o) == Z
        if has('midpoint'):
            Z = [(a + b) / 2 for a, b in zip(P['A'], P['B'])]
            return lambda o: pt(o) == Z
        if has('distance|length'):
            return sp.sqrt(sum((a - b) ** 2 for a, b in zip(P['A'], P['B'])))
        if has('slope'):
            return (P['B'][1] - P['A'][1]) / (P['B'][0] - P['A'][0])
    if c == 'm-prob.classic':
        if has('dice'):
            C = [(a, b) for a in range(1, 7) for b in range(1, 7)]
            t = re.search(r'total is (\d+)', T)
            f = (lambda z: sum(z) == int(t.group(1))) if t else None
        elif has('balls'):
            r, b = map(int, re.search(r'(\d+) red and (\d+) (?:blue|white|black|green)', T).groups())
            C = list(itertools.combinations(['r'] * r + ['b'] * b, 2))
            f = (lambda z: z[0] == z[1]) if has('same colour') else (lambda z: z[0] != z[1]) if has('different colour') else None
        else:
            k = int(re.search(r'\\ldots,(\d+)', T).group(1))
            C = list(itertools.combinations(range(1, k + 1), 2))
            f = (lambda z: sum(z) % 2 == 0) if has('sum is even') else (lambda z: sum(z) % 2 == 1) if has('sum is odd') else (lambda z: z[0] * z[1] % 2 == 0) if has('product is even') else None
        return R(sum(map(f, C)), len(C))
    if c == 'm-prob.cond':
        a, b = [R(z) for z in re.findall(r'\$(0\.\d+)\$', T)[:2]]
        return a * b if has('both') else 1 - (1 - a) * (1 - b) if has('at least one') else a * (1 - b) + b * (1 - a) if has('exactly one') else (1 - a) * (1 - b)
    if c == 'm-prob.count':
        q = [int(z) for z in re.findall(r'\d+', T)]
        if has('stand in a row'):
            p = q[0]
            t = sum(1 for z in itertools.permutations(range(p)) if abs(z.index(0) - z.index(1)) == 1) if p < 8 else 2 * math.factorial(p - 1)
            return sp.Integer(t if not has('not (?:to )?stand|not next') else math.factorial(p) - t)
        if has('in a row on a shelf'):
            return sp.Integer(math.perm(q[1], q[0]))
        return sp.Integer(math.comb(q[1], q[0]))
    if c == 'm-prob.normal':
        g = re.search(r'N\((-?\d+),([^)]*)\)', T)
        mu = int(g.group(1))
        if has('Two variables'):
            (a, s), (b, t) = [(float(p), math.sqrt(float(q))) for p, q in re.findall(r'N\((-?\d+),(\d+)\)', T)]
            lo, hi = map(float, re.search(r'of \$\((-?\d+),(-?\d+)\)', T).groups())
            P = lambda m0, s0: 0.5 * (math.erf((hi - m0) / s0 / math.sqrt(2)) - math.erf((lo - m0) / s0 / math.sqrt(2)))
            u, v = P(a, s), P(b, t)
            w = 'P(X)>P(Y)' if u > v + 1e-9 else 'P(X)<P(Y)' if u < v - 1e-9 else 'P(X)=P(Y)'
            return lambda o: o.strip('$ ') == w
        if has('its mean'):
            return sp.Integer(mu)
        if has('standard deviation') and not has('0.6827'):
            return sp.sqrt(int(g.group(2)))
        if has('its variance'):
            return sp.Integer(int(g.group(2)))
        kn = re.search(r'with \$P\(X([<>])(-?\d+)\)=([\d.]+)\$', T)
        rest = T[kn.end():] if kn else T.split('0.9973', 1)[1]
        if kn:
            a, p = int(kn.group(2)), R(kn.group(3))
            d = abs(a - mu)
            tail = p if (kn.group(1) == '<') == (a < mu) else 1 - p
            cdf = {mu - d: tail, mu + d: 1 - tail, mu: R(1, 2)}
        else:
            s = math.isqrt(int(g.group(2)))
            cdf = {mu: R(1, 2)}
            for k, z in ((1, '0.6827'), (2, '0.9545'), (3, '0.9973')):
                cdf[mu - k * s], cdf[mu + k * s] = (1 - R(z)) / 2, (1 + R(z)) / 2
        q = re.search(r'P\((-?\d+)<X<(-?\d+)\)', rest)
        if q:
            return cdf[int(q.group(2))] - cdf[int(q.group(1))]
        q = re.search(r'P\(X([<>])(-?\d+)\)', rest)
        v = cdf[int(q.group(2))]
        return v if q.group(1) == '<' else 1 - v
    if c == 'm-prob.stat':
        d = [parse(z) for z in re.search(r'\$(\d[^$]*,[^$]*)\$', T).group(1).split(',\\ ')]
        mean = sum(d) / R(len(d))
        return mean if has('mean') else sum((z - mean) ** 2 for z in d) / len(d) if has('variance') else sorted(d)[len(d) // 2] if has('median') else sp.Integer(max(set(d), key=d.count))
    if c == 'm-seq.mean':
        q = re.search(r'\$([^$]*),\\ x,\\ ([^$]*)\$', T)
        if q:
            a, b = parse(q.group(1)), parse(q.group(2))
            return (a + b) / 2 if has('arithmetic') else sp.sqrt(a * b)
        q = re.search(r'a_\{?(\d+)\}?\+a_\{?(\d+)\}?=(-?\d+)', T)
        w = re.search(r'\$a_\{?(\d+)\}?(?:\+a_\{?(\d+)\}?)?\$', T[q.end():])
        i, j, s = map(int, q.groups())
        if w.group(2):
            assert int(w.group(1)) + int(w.group(2)) == i + j
            return sp.Integer(s)
        assert 2 * int(w.group(1)) == i + j
        return R(s, 2)
    if c == 'm-seq.pattern':
        t = [parse(z) for z in re.search(r'starts \$([^$]*?),\\ \\ldots', T).group(1).split(',\\ ')]
        return lambda o: all(same(parse(re.sub(r'^a_n=', '', o.strip('$ '))).subs(n, i + 1), v) for i, v in enumerate(t))
    if c == 'm-seq.rec':
        q = re.search(r'a_1=([^,]*),\\ a_\{n\+1\}=([^$]*)\$', T)
        k = int(re.search(r'\$a_\{?(\d+)\}?\$', T[q.end() - 1:]).group(1))
        a, e = parse(q.group(1)), q.group(2)
        an = sp.Symbol('q', real=True)
        e = parse(e.replace('a_n', '(q)') if re.search(r'\da_n', e) else e.replace('a_n', 'q'))
        for i in range(1, k):
            a = e.subs({an: a, n: i})
        return a
    if c == 'm-seq.sn':
        S = parse(re.search(r'S_n=([^$]*)\$', T).group(1))
        q = re.search(r'\$a_\{?(\d+|n)\}?\$', T)
        if q.group(1) == 'n':
            e = sp.expand(S - S.subs(n, n - 1))
            return lambda o: sp.simplify(parse(re.sub(r'^a_n=', '', o.strip('$ '))) - e) == 0
        k = int(q.group(1))
        return S.subs(n, k) - S.subs(n, k - 1) if k > 1 else S.subs(n, 1)
    if c == 'm-sets.subset':
        k = re.search(r'has (\d+) subsets', T)
        if k:
            return sp.log(int(k.group(1)), 2)
        k = len(re.search(r'\\\{(.*?)\\\}', T).group(1).split(','))
        return sp.Integer(2 ** k - (2 if has('non-empty proper') else 1 if has('proper|non-empty') else 0))
    if c == 'm-sets.suff':
        q = re.search(r'\$([^$]*)\$(?:”| is,)? (?:is a ____ condition )?for “?\$([^$]*)\$', T)
        S = [{'x': i / 4, 'a': i / 4, 'b': j / 4} for i in range(-60, 61) for j in ([0] if 'a' not in q.group(1) + q.group(2) else range(-40, 41, 5))]
        A = [(holds(q.group(1), e), holds(q.group(2), e)) for e in S]
        su, ne = all(b for a, b in A if a), all(a for a, b in A if b)
        w = 'necessary and sufficient' if su and ne else 'sufficient but not necessary' if su else 'necessary but not sufficient' if ne else 'neither'
        return lambda o: w in o
    if c == 'm-solid.space':
        if has('perpendicular'):
            v = [pt(z) for z in re.findall(r'=(\([^$]*\))\$', T)]
            ms = sp.Symbol('m', real=True)
            return sp.solve(sum(a * b for a, b in zip(*v)), ms)[0]
        if has('cube'):
            a = parse(re.search(r'edge \$([^$]*)\$', T).group(1))
            V = {'A': (0, 0, 0), 'B': (a, 0, 0), 'C': (a, a, 0), 'D': (0, a, 0)}
            V.update({k + '_1': (p, q, a) for k, (p, q, _) in list(V.items())})
            seg = [re.findall(r'[A-D](?:_1)?', z) for z in M(T.split('cosine')[1]) if re.fullmatch(r'(?:[A-D](?:_1)?){2}', z)] if has('cosine') else [re.findall(r'[A-D](?:_1)?', M(T)[-1])]
            u = [sp.Matrix(V[b]) - sp.Matrix(V[a_]) for a_, b in seg]
            return sp.simplify(abs(u[0].dot(u[1])) / (u[0].norm() * u[1].norm())) if len(u) == 2 else u[0].norm()
        P = [pt(z) for z in re.findall(r'[A-Z](\([^$]*?\))\$', T)]
        if has('midpoint'):
            Z = [(a + b) / 2 for a, b in zip(*P)]
            return lambda o: pt(o) == Z
        return sp.sqrt(sum((a - b) ** 2 for a, b in zip(*P)))
    if c == 'm-trig.given':
        f, v = re.search(r'\\(sin|cos|tan)\\alpha=([^$]*)\$', T).groups()
        v = parse(v)
        w = {'first': (1, 1), 'second': (1, -1), 'third': (-1, -1), 'fourth': (-1, 1)}[re.search(r'(first|second|third|fourth) quadrant', T).group(1)]
        s = v if f == 'sin' else w[0] * sp.sqrt(1 - v ** 2) if f == 'cos' else w[0] * abs(v) / sp.sqrt(1 + v ** 2)
        k = v if f == 'cos' else w[1] * sp.sqrt(1 - s ** 2)
        a = re.findall(r'\$\\(sin|cos|tan)(2?) ?\\alpha\$', T)[-1]
        if a[1]:
            return {'sin': 2 * s * k, 'cos': k * k - s * s, 'tan': 2 * s * k / (k * k - s * s)}[a[0]]
        return {'sin': s, 'cos': k, 'tan': s / k}[a[0]]
    if c == 'm-trigid.triangle':
        V = {k: parse(v.replace('^\\circ', '') if k.isupper() else v) for k, v in re.findall(r'\b([abcAB])=(\d+\^\\circ|\d*\\sqrt\{\d+\}|\d+)', T)}
        if has('the angle \\$A\\$'):
            return sp.acos((V['b'] ** 2 + V['c'] ** 2 - V['a'] ** 2) / (2 * V['b'] * V['c']))
        if 'B' in V:
            return sp.radsimp(V['a'] * sp.sin(V['B'] * sp.pi / 180) / sp.sin(V['A'] * sp.pi / 180))
        return sp.sqrt(V['b'] ** 2 + V['c'] ** 2 - 2 * V['b'] * V['c'] * sp.cos(V['A'] * sp.pi / 180))
    if c == 'm-trigid.aux':
        f = parse(re.search(r'f\(x\)=([^$]*)\$', T).group(1))
        a, b = f.coeff(sp.sin(x)), f.coeff(sp.cos(x))
        k = sp.simplify(f - a * sp.sin(x) - b * sp.cos(x))
        A = sp.sqrt(a * a + b * b)
        return k + A if has('greatest') else k - A if has('least') else 2 * sp.pi
    if c == 'm-trigid.sum':
        return parse(max(m, key=len))
    if c == 'm-vec.coord':
        P = {k: pt(v) for k, v in re.findall(r'([AB])(\([^()]*\))', T)}
        if P:
            Z = [b - a for a, b in zip(P['A'], P['B'])] if has('vec\\{AB\\}') else [a - b for a, b in zip(P['A'], P['B'])]
            return lambda o: pt(o) == Z
        V = {k: pt(v) for k, v in re.findall(r'\\vec ([ab])=(\([^()]*\))', T)}
        q = [z for z in m if 'vec' in z and '=' not in z][-1]
        Z = [parse(q.replace('\\vec a', '(%s)' % ['p', 'r'][i]).replace('\\vec b', '(%s)' % ['s', 't'][i])).subs({sp.Symbol(k, real=True): v for k, v in zip(['p', 'r', 's', 't'], V['a'] + V['b'])}) for i in (0, 1)]
        return lambda o: pt(o) == Z
    if c == 'm-vec.dot':
        V = {k: sp.Matrix(pt(v)) for k, v in re.findall(r'\\vec ([ab])=(\([^()]*\))', T)}
        a, b = V['a'], V['b']
        if has('cosine'):
            return a.dot(b) / (a.norm() * b.norm())
        q = [z for z in m if 'vec' in z and '=' not in z][-1]
        return a.norm() if q == '|\\vec a|' else b.norm() if q == '|\\vec b|' else a.dot(b) if 'cdot' in q else (a + b).norm() if '+' in q else (a - b).norm()
    if c == 'm-vec.par':
        V = {k: pt(v) for k, v in re.findall(r'\\vec ([ab])=(\([^()]*\))', T)}
        ms = sp.Symbol('m', real=True)
        a, b = V['a'], V['b']
        return sp.solve(a[0] * b[1] - a[1] * b[0] if has('parallel') else a[0] * b[0] + a[1] * b[1], ms)[0]
    if c == 'm-cplx.alg':
        q = re.search(r'\$z=([^$]*)\$', T)
        if q:
            z = parse(q.group(1))
            return sp.sqrt(sp.expand(z * sp.conjugate(z))) if has('\\|z\\|') else sp.conjugate(z)
        return sp.expand(sp.simplify(parse(re.search(r'value of \$([^$]*)\$', T).group(1) if has('value of \\$') else m[-1] if len(m) == 1 else m[0])))
    if c == 'm-cplx.eq':
        q = re.search(r'\$\((.*?)\)z=([^$]*)\$', T)
        if q:
            return sp.expand(sp.simplify(parse(q.group(2)) / parse(q.group(1)), rational=True)) if False else sp.nsimplify(sp.expand(parse(q.group(2)) * sp.conjugate(parse(q.group(1))) / sp.expand(parse(q.group(1)) * sp.conjugate(parse(q.group(1))))))
        a, b = re.search(r'\$([^$]*)=([^$]*)\$', T).groups()
        e = sp.expand(parse(a) - parse(b))
        s = sp.solve([sp.re(e), sp.im(e)], [x, y], dict=True)[0]
        return parse([z for z in m if re.search('[xy]', z) and '=' not in z and ',' not in z][-1]).subs(s)
    if c == 'm-cplx.param':
        ms = sp.Symbol('m', real=True)
        a, b = re.search(r'z=\((.*?)\)\+\((.*?)\)i', T).groups()
        a, b = parse(a), parse(b)
        z = sp.solve(a, ms) if has('purely imaginary') else sp.solve(b, ms)
        z = [k for k in z if not has('purely') or b.subs(ms, k) != 0]
        assert len(z) == 1
        return z[0]
    if c.startswith('m-conic'):
        if c == 'm-conic.para':
            q = re.search(r'focus \$(\([^$]*\))\$', T)
            f = pt(q.group(1)) if q else None
            if not f:
                a, b = re.search(r'\$([xy]\^2)=([^$]*)\$', T).groups()
                k = sp.diff(parse(b), y if a[0] == 'x' else x)
                f = [0, k / 4] if a[0] == 'x' else [k / 4, 0]
                if has('directrix'):
                    L = (y if a[0] == 'x' else x) + k / 4
                    return lambda o: prop(line_eq(o), L)
                if has('focus'):
                    return lambda o: pt(o) == f
                return abs(k) / 2
            L = x ** 2 - 4 * f[1] * y if f[0] == 0 else y ** 2 - 4 * f[0] * x
            return lambda o: prop(line_eq(o), L)
        A, B_ = [parse(z) for z in re.search(r'\\frac\{x\^2\}\{(\d+)\}[+-]\\frac\{y\^2\}\{(\d+)\}', T).groups()]
        if c == 'm-conic.ell':
            a, b = sp.sqrt(max(A, B_)), sp.sqrt(min(A, B_))
            cc = sp.sqrt(a * a - b * b)
            return cc / a if has('eccentricity') else 2 * cc if has('between its foci') else 2 * a if has('sum of the distances|major') else 2 * b
        a, b = sp.sqrt(A), sp.sqrt(B_)
        cc = sp.sqrt(A + B_)
        if has('asymptotes'):
            return lambda o: same(parse(o.strip('$ ').replace('y=', '').replace('\\pm', '')).subs(x, 1), b / a)
        return cc / a if has('eccentricity') else 2 * cc
    return other(c, T, m, has)


def holds(s, E):
    s = s.strip('$ ')
    m = re.match(r'(.*?)(<|>|\\le|\\ge|\\ne|=)(.*)$', s)
    if re.search(r'[<>].*[<>]', s):
        a, o1, b, o2, c = re.match(r'(.*?)([<>])(.*?)([<>])(.*)$', s).groups()
        return holds(a + o1 + b, E) and holds(b + o2 + c, E)
    if not hasattr(holds, 'c'):
        holds.c = {}
    if s not in holds.c:
        L = [sp.Symbol(k, real=True) for k in 'xabc']
        holds.c[s] = [sp.lambdify(L, parse(z), 'math') for z in (m.group(1), m.group(3))]
    try:
        v = [E.get(k, 0) for k in 'xabc']
        p, q = [f(*v) for f in holds.c[s]]
    except (ZeroDivisionError, ValueError):
        return False
    t = {'<': p < q - 1e-12, '>': p > q + 1e-12, '\\le': p <= q + 1e-12, '\\ge': p >= q - 1e-12, '=': abs(p - q) < 1e-9, '\\ne': abs(p - q) > 1e-9}
    return t[m.group(2)]


def raw_same(o):
    """same function = same domain and same values; the domain is read before algebra can cancel anything"""
    a, b = [z.split('=', 1)[1] for z in o.strip('$ ').split(',\\ ')]

    def at(s, k):
        for q in re.findall(r'\\frac\{[^{}]*\}\{([^{}]*)\}', s):
            if parse(q).subs(x, k) == 0:
                return None
        for q in re.findall(r'\\sqrt\{([^{}]*)\}', s):
            if parse(q).subs(x, k) < 0:
                return None
        for q in re.findall(r'\\(?:lg|ln) ?((?:\([^()]*\)|x)(?:\^\d)?)', s):
            if parse(q).subs(x, k) <= 0:
                return None
        if re.search(r'x\^0(?!\d)', s) and k == 0:
            return None
        return round(float(sp.N(parse(s).subs(x, k))), 9)
    return all(at(a, k) == at(b, k) for k in (-3, -2, -1, 0, 1, 2, 3, R(1, 2), R(-1, 2)))


from science import other  # noqa: E402  physics and chemistry
