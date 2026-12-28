"""Independent check of every question built on a law: the law is read from its LaTeX, the numbers from the question text."""
import math
import random
import re
import sympy as sp
from tex import parse, equation, value

B = {'m': (1, 'm'), 'kg': (1, 'kg'), 's': (1, 's'), 'A': (1, 'A'), 'K': (1, 'K'), 'mol': (1, 'mol'), 'N': (1, 'kg m s-2'), 'J': (1, 'kg m2 s-2'), 'W': (1, 'kg m2 s-3'), 'Pa': (1, 'kg m-1 s-2'), 'V': (1, 'kg m2 s-3 A-1'), 'C': (1, 'A s'), 'Ω': (1, 'kg m2 s-3 A-2'), 'T': (1, 'kg s-2 A-1'), 'Wb': (1, 'kg m2 s-2 A-1'), 'Hz': (1, 's-1'), 'rad': (1, ''), 'eV': (1.6e-19, 'kg m2 s-2'), 'g': (1e-3, 'kg'), 'L': (1e-3, 'm3'), 'min': (60, 's'), 'h': (3600, 's'), 't': (1e3, 'kg'), 'F': (1, 'kg-1 m-2 s4 A2')}
PRE = {'k': 1e3, 'M': 1e6, 'c': 1e-2, 'd': 1e-1, 'm': 1e-3, 'μ': 1e-6, 'n': 1e-9, 'p': 1e-12, 'G': 1e9}


def base(d):
    r = {}
    for x in d.split():
        m = re.match(r'([A-Za-z]+)(-?\d+)?$', x)
        r[m.group(1)] = int(m.group(2) or 1)
    return r


def unit(u):
    """'kg·m/s^2' -> (factor to SI, {base: power})"""
    if not u:
        return 1.0, {}
    if u == '%':
        return 0.01, {}
    f, dim, sign = 1.0, {}, 1
    parts = re.findall(r'[^·/()]+|[/()·]', u)
    depth_sign = 1
    for i, p in enumerate(parts):
        if p == '/':
            sign = -1
        elif p == '(':
            depth_sign = sign
        elif p == ')':
            depth_sign = 1
            sign = 1
        elif p == '·':
            pass
        else:
            if p == '1':
                continue
            m = re.match(r'([A-Za-zΩμ°]+)(?:\^\{?(-?\d+)\}?)?$', p)
            n, e = m.group(1), int(m.group(2) or 1)
            if n in B:
                k, d = B[n]
            elif n[0] in PRE and n[1:] in B:
                k, d = B[n[1:]][0] * PRE[n[0]], B[n[1:]][1]
            else:
                raise ValueError('unit ' + n)
            sg = sign if '(' not in parts[:i] or ')' in parts[:i] else depth_sign
            f *= k ** (e * sg)
            for b, z in base(d).items():
                dim[b] = dim.get(b, 0) + z * e * sg
            if sg == -1 and '(' not in parts[:i]:
                sign = 1 if i + 1 < len(parts) and parts[i + 1] == '·' else sign
    return f, {k: v for k, v in dim.items() if v}


NEAR = lambda a, b, t=0.006: abs(a - b) <= t * max(abs(a), abs(b), 1e-300)


class Law:
    def __init__(self, d):
        self.d = d
        self.v = d['vars']
        self.names = [x['sym'] for x in self.v]
        self.eq = equation(d['tex'], self.names)
        self.s = {n: sp.Symbol(n, positive=True) for n in self.names}
        self.const = {x['sym']: x['c'] for x in self.v if x['c'] is not None}
        self.free = [n for n in self.names if n not in self.const]
        self.unit = {x['sym']: x['u'] for x in self.v}
        self.f = sp.lambdify([self.s[n] for n in self.names], self.eq, 'math')
        self.parts = [sp.lambdify([self.s[n] for n in self.names], t, 'math') for t in sp.Add.make_args(sp.expand(self.eq))]
        self.sol = {}

    def holds(self, V, tol=0.006):
        """does the law hold for these values? compares the two sides after solving for the most sensitive quantity"""
        a = [V.get(n, self.const.get(n)) for n in self.names]
        try:
            r = self.f(*a)
            size = max(abs(p(*a)) for p in self.parts)
        except (ValueError, ZeroDivisionError, OverflowError):
            return False
        return abs(r) <= tol * size

    def solve(self, y, V):
        if y not in self.sol:
            sols = sp.solve(self.eq, self.s[y])
            self.sol[y] = [sp.lambdify([self.s[n] for n in self.names if n != y], x, 'math') for x in sols]
        a = [V.get(n, self.const.get(n)) for n in self.names if n != y]
        out = []
        for f in self.sol[y]:
            try:
                z = f(*a)
                if isinstance(z, (int, float)):
                    out.append(z)
            except (ValueError, ZeroDivisionError):
                pass
        return out

    def rnd(self, y, r):
        """random values that satisfy the law"""
        for _ in range(200):
            V = {n: r.uniform(1, 9) for n in self.free if n != y}
            z = [x for x in self.solve(y, V) if x > 0]
            if len(z) == 1:
                V[y] = z[0]
                return V
        raise ValueError('no sample')

    def power(self, y, x):
        """y ~ x^p with everything else fixed (None if it is not a power law)"""
        r = random.Random(7)
        ps = []
        for _ in range(4):
            V = self.rnd(y, r)
            for k in (2, 3):
                W = dict(V)
                W[x] = V[x] * k
                z = [q for q in self.solve(y, W) if q > 0]
                if not z:
                    return None
                ps.append(math.log(z[0] / V[y]) / math.log(k))
        return round(ps[0], 9) if max(ps) - min(ps) < 1e-6 else None


def num(s):
    v, u = value(s)
    return float(v), u


def conv(x, u, to):
    """a value written in unit u, in the unit the law uses"""
    if u == to:
        return x
    if u == '°C' and to == 'K':
        return x + 273
    a, d = unit(u)
    b, e = unit(to)
    if d != e:
        raise ValueError('unit %s for %s' % (u, to))
    return x * a / b


def opts(q):
    return [o['en'] if isinstance(o, dict) else o for o in q['o']]


def pick(q, ok):
    """exactly one option may pass, and it must be the marked one"""
    hit = [i for i, z in enumerate(ok) if z]
    return None if hit == [q['a']] else 'options that fit: %s, marked: %s' % (hit, q['a'])


NUM = r'\$([^$]*)\$'


def check(q, L, LAWS):
    T, O, f = q['q']['en'], opts(q), q['f']
    name = {x['n']: x['sym'] for x in L.v}
    find = lambda t: name.get(t) or name.get(re.sub(r' \$.*\$$', '', t))
    if f in ('base', 'err'):
        V, un = {}, {}
        for g in q['given']:
            if g['sym'] in L.const and g['sym'] not in L.free:
                pass
            t = g['t']
            x, u = num('$' + t + '$')
            if '$' + t + '$' not in T and '=' + t not in T:
                return 'given ' + t + ' is not in the question'
            if g['sym'] in L.free:
                V[g['sym']] = conv(x, u, L.unit[g['sym']])
            elif not NEAR(x, L.const[g['sym']]):
                return 'constant ' + g['sym']
        miss = [n for n in L.free if n not in V]
        if len(miss) != 1:
            return 'unknowns: %s' % miss
        y = miss[0]

        def ok(s):
            x, u = num(s)
            return L.holds({**V, y: conv(x, u, L.unit[y])}, 0.0075)
        if f == 'base':
            return pick(q, [ok(o) for o in O])
        stud = re.search(r'A student answered: (.*?)\. Which mistake', T).group(1)
        return mistake(q, L, V, y, conv(*num(stud), L.unit[y]), O[q['a']], ok(stud))
    if f in ('ratio', 'need', 'pct', 'cmp', 'table', 'shape', 'rank'):
        r = random.Random(3)
        if f == 'ratio':
            m = re.search(r'If the (.*?) \$[^$]*\$ is multiplied by ' + NUM + r'.*by what factor is the (.*?) \$', T)
            x, k, y = name[m.group(1)], float(parse(m.group(2))), name[m.group(3)]
            p = L.power(y, x)
            return pick(q, [NEAR(num(o)[0], k ** p, 1e-6) for o in O])
        if f == 'need':
            m = re.search(r'By what factor must the (.*?) \$.*so that the (.*?) \$[^$]*\$ is multiplied by ' + NUM, T)
            x, y, k = name[m.group(1)], name[m.group(2)], float(parse(m.group(3)))
            p = L.power(y, x)
            return pick(q, [NEAR(num(o)[0] ** p, k, 1e-6) for o in O])
        if f == 'pct':
            m = re.search(r'The ((?:(?!\bThe\b).)*?) \$[^$]*\$ (increases|decreases) by \$(\d+)\\%\$.*What happens to the (.*?) \$', T)
            x, c, y = name[m.group(1)], (1 if m.group(2) == 'increases' else -1) * float(m.group(3)), name[m.group(4)]
            z = ((1 + c / 100) ** L.power(y, x) - 1) * 100

            def rd(o):
                n = re.search(r'\$([\d.]+)\\%', o)
                return 0 if not n else (1 if 'increases' in o else -1) * float(n.group(1))
            return pick(q, [abs(rd(o) - z) < 0.02 for o in O])
        if f == 'cmp':
            m = re.search(r'ratio \(1 to 2\) of the (.*?) \$[^$]*\$ is \$(\d+):(\d+)\$ and of the (.*?) \$[^$]*\$ is \$(\d+):(\d+)\$\. What is the ratio of the (.*?) \$', T)
            a, b, y = name[m.group(1)], name[m.group(4)], name[m.group(7)]
            z = (int(m.group(2)) / int(m.group(3))) ** L.power(y, a) * (int(m.group(5)) / int(m.group(6))) ** L.power(y, b)
            return pick(q, [NEAR(eval(o.strip('$').replace(':', '/')), z, 1e-6) for o in O])
        if f == 'shape':
            m = re.search(r'the graph of the (.*?) \$.*against the (.*?) \$', T)
            p = L.power(name[m.group(1)], name[m.group(2)])
            w = 'a straight line through the origin' if p == 1 else 'a curve from the origin that gets steeper' if p > 1 else 'a curve from the origin that gets flatter' if p > 0 else 'a falling curve that approaches the axis without touching it'
            return pick(q, [o == w for o in O])
        if f == 'table':
            rd = lambda s: {a.strip(): num('$' + b.strip() + '$') for a, b in (z.split('=') for z in s.strip('$').split(',\\ '))}
            one = rd(re.search(r'first reading is ' + NUM, T).group(1))
            (x, y) = list(one)
            p = L.power(y, x)
            ok = []
            for o in O:
                z = rd(o)
                ok.append(NEAR(z[y][0] / one[y][0], (z[x][0] / one[x][0]) ** p, 0.006))
            return pick(q, ok)
        if f == 'rank':
            y = name[re.search(r'order of the (.*?) \$', T).group(1)]
            C = []
            for m in re.finditer(r'\((\d)\) ' + NUM, T):
                C.append((m.group(1), {a.strip(): num('$' + b.strip() + '$')[0] for a, b in (z.split('=') for z in m.group(2).split(',\\ '))}))
            base_ = L.rnd(y, r)
            val = []
            for n, V in C:
                W = {k: v for k, v in base_.items() if k != y}
                W.update(V)
                val.append((L.solve(y, W)[0], n))
            val.sort()
            if min(NEAR(a[0], b[0], 1e-6) for a, b in zip(val, val[1:])) and False:
                return 'equal values'
            w = '$' + '<'.join('(' + n + ')' for _, n in val) + '$'
            return pick(q, [o == w for o in O])
    if f == 'rearr':
        a = re.search(r'gives the (.*?) \$', T).group(1)
        y, r = name[a], random.Random(5)
        S = [L.rnd(L.d['out'], r) for _ in range(3)]
        res = []
        for o in O:
            e = sp.lambdify([L.s[n] for n in L.names], equation(o.strip('$'), L.names), 'math')
            ok = True
            for V in S:
                try:
                    z = e(*[V.get(n, L.const.get(n)) for n in L.names])
                    ok = ok and abs(z) < 1e-6 * max(1, abs(V[y]))
                except (ValueError, ZeroDivisionError, TypeError):
                    ok = False
            res.append(ok)
        return pick(q, res)
    if f in ('gread', 'geq'):
        g = q['g']
        x, y = g['x'][0], g['y'][0]
        p = L.power(y, x)
        if p != g['p']:
            return 'graph power'
        if f == 'geq':
            ok = []
            for o in O:
                e = parse(o.strip('$').split('=')[1], L.names)
                F = sp.lambdify(L.s[x], e, 'math')
                X = g['at'][0]
                ok.append(NEAR(F(X), g['at'][1], 0.006) and NEAR(F(2 * X) / F(X), 2 ** p, 1e-6))
            return pick(q, ok)
        V = {x: g['at'][0], y: g['at'][1]}
        for s in re.findall(NUM, T):
            for z in s.split(',\\ '):
                m = re.match(r'(.+?)=(.+)$', z)
                if m and m.group(1).strip() in L.free:
                    n, u = num('$' + m.group(2) + '$')
                    V[m.group(1).strip()] = conv(n, u, L.unit[m.group(1).strip()])
        miss = [n for n in L.free if n not in V]
        if len(miss) != 1:
            return 'graph unknowns %s' % miss
        z = miss[0]
        return pick(q, [L.holds({**V, z: conv(*num(o), L.unit[z])}, 0.0075) for o in O])
    if f == 'unit':
        me = re.search(r'equivalent to \$\\u\{([^}]*)\}', T).group(1)
        _, d = unit(me)
        ok = []
        for o in O:
            u = re.sub(r'\\u\{([^}]*)\}', r'\1', o.strip('$'))
            ok.append(unit(u)[1] == d)
        return pick(q, ok)
    if f == 'law':
        m = re.search(r'Known: (.*)\. Wanted: (.*?)\. Which', T)
        want, kn = m.group(2), m.group(1)
        kn = re.split(r'\$, | and |, (?=[a-z])', re.sub(NUM, '$', kn))
        known = [re.sub(r'\s*\$', '', z).strip() for z in kn if z.strip(' $')]
        ok = []
        for o in O:
            t = o.strip('$')
            c = [z for z in LAWS.values() if z.d['tex'] == t]
            fits = []
            for z in c:
                fits.append(z.d is L.d or {v['n'] for v in z.v if v['c'] is None} == {want, *known})
            ok.append(any(fits))
        if L.d['tex'] != O[q['a']].strip('$'):
            return 'marked law is another law'
        if {want, *known} != {v['n'] for v in L.v if v['c'] is None}:
            return 'known quantities %s' % known
        return pick(q, ok)
    if f in ('true', 'false'):
        ok = [statement(o, L, name) for o in O]
        return pick(q, ok if f == 'true' else [not z for z in ok])
    raise ValueError('form ' + f)


def statement(s, L, name):
    s = s.replace(' with the other quantities unchanged', '')
    m = re.match(r'multiplying the (.*?) by ' + NUM + r' multiplies the (.*?) by ' + NUM + '$', s)
    if m:
        p = L.power(name[m.group(3)], name[m.group(1)])
        return NEAR(float(parse(m.group(2))) ** p, float(parse(m.group(4))), 1e-6)
    m = re.match(r'the (.*?) is (directly|inversely) proportional to (the square of |the square root of )?the (.*)$', s)
    if m:
        p = L.power(name[m.group(1)], name[m.group(4)])
        w = (1 if m.group(2) == 'directly' else -1) * ({None: 1, 'the square of ': 2, 'the square root of ': 0.5}[m.group(3)])
        return p == w
    m = re.match(r'the (.*?) does not depend on the (.*)$', s)
    if m:
        return L.power(name[m.group(1)], name[m.group(2)]) == 0
    m = re.match(r'(?:the )?(?:larger|greater) the (.*)$', s)
    raise ValueError('statement: ' + s)


def mistake(q, L, V, y, x, why, right):
    """the student's answer must be wrong, and it must be what the named mistake gives (when that can be computed)"""
    if 'There is no mistake' in why:
        return None if right else 'the student is not right'
    if right:
        return 'the student is right'
    true = [z for z in L.solve(y, V) if z > 0 or 'Delta' in y or y in ('W', 'Q')]
    if len(true) != 1:
        true = L.solve(y, V)
    t = true[0]
    c = []
    V = {**L.const, **V}
    if re.search(r'square root|root in the last', why):
        c = [t * t]
    elif re.search(r'reversed|inverted|upside', why):
        c = [1 / t] + [V[a] ** 2 / t for a in V]
    elif why.startswith('Multiplied by a quantity that should divide'):
        c = [t * V[k] ** z for k in V for z in (1, 2, 4)]
    elif why.startswith('Divided by a quantity that should multiply'):
        c = [t / V[k] ** z for k in V for z in (1, 2, 4)]
    elif re.search(r'not converted', why):
        return None
    else:
        return None
    c += [z * s for z in list(c) for s in (0.5, 2)] if L.const else []
    return None if any(NEAR(abs(z), abs(x), 0.01) for z in c) else 'NOTE mistake not reproduced: ' + why


def chain(q, C):
    """two or three laws in a row, worked out from the data in the question: each law may lack one quantity only, and what it
    gives is the one quantity the next law still lacks. The mark is not used until the options are compared."""
    T, O = q['q']['en'], opts(q)
    G = {}
    for g in q['given']:
        if '$' + g['t'] + '$' not in T and '=' + g['t'] not in T:
            return 'given ' + g['t'] + ' is not in the question'
        if (g['sym'], g['n']['en']) in G:
            return 'given twice: ' + g['sym']
        G[(g['sym'], g['n']['en'])] = num('$' + g['t'] + '$')
    if len(re.findall(r'=', re.sub(r'\\times', '', T))) != len(G):
        return 'the question shows other numbers than the data list'
    used, got, story = set(), None, {}  # story: what the laws before this one already settled, by symbol and unit
    for i, L in enumerate(C):
        name, V, miss = {x['sym']: x['n']['en'] if isinstance(x['n'], dict) else x['n'] for x in L.v}, {}, []
        for y in L.names:
            k = (y, name[y])
            if k in G:
                x, u = G[k]
                used.add(k)
                if y in L.const:
                    if not NEAR(x, L.const[y]):
                        return 'constant ' + y
                else:
                    V[y] = conv(x, u, L.unit[y])
            elif y not in L.const:
                miss.append(y)
        if got:
            fit = [y for y in miss if L.unit[y] == got[1] and y != L.d['out'] and (y, L.unit[y]) not in story]
            if len(fit) != 1:
                return 'law %d: the linking quantity is not clear %s' % (i + 1, miss)
            V[fit[0]] = got[0]
            miss.remove(fit[0])
        for y in [y for y in miss if (y, L.unit[y]) in story]:
            V[y] = story[(y, L.unit[y])]
            miss.remove(y)
        if len(miss) != 1:
            return 'law %d: unknowns %s' % (i + 1, miss)
        y = miss[0]
        z = [x for x in L.solve(y, V) if x > 0]
        if len(z) != 1:
            return 'law %d: %d solutions' % (i + 1, len(z))
        got = (z[0], L.unit[y])
        story.update({(n, L.unit[n]): x for n, x in V.items()})
        if i == len(C) - 1 and name[y] not in T:
            return 'asked quantity not named: ' + name[y]
    if used != set(G):
        return 'data that no law uses: %s' % (set(G) - used)

    def ok(s):
        x, u = num(s)
        return NEAR(conv(x, u, got[1]), got[0], 0.0075)
    return pick(q, [ok(o) for o in O])
