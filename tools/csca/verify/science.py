"""Independent physics and chemistry solutions, plus chemistry tools (balance, oxidation numbers, molar mass)."""
import collections
import re
import sympy as sp
from tex import parse, value

R = sp.Rational
Z = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr'.split()
MASS = {'H': 1, 'He': 4, 'Li': 7, 'C': 12, 'N': 14, 'O': 16, 'F': 19, 'Na': 23, 'Mg': 24, 'Al': 27, 'Si': 28, 'P': 31, 'S': 32, 'Cl': 35.5, 'K': 39, 'Ca': 40, 'Mn': 55, 'Fe': 56, 'Cu': 64, 'Zn': 65, 'Br': 80, 'Ag': 108, 'I': 127, 'Ba': 137}


def atoms(f):
    """'Ca(OH)2' -> Counter of atoms, charge"""
    f = re.sub(r'\((?:s|l|g|aq)\)|\^$|[↑↓]| v$', '', f.strip())
    q = 0
    m = re.search(r'\^\{?(\d*)([+-])\}?$', f)
    if m:
        q = int(m.group(1) or 1) * (1 if m.group(2) == '+' else -1)
        f = f[:m.start()]
    elif re.search(r'[A-Za-z\d)]([+-])$', f):
        q = 1 if f[-1] == '+' else -1
        f = f[:-1]
    if f in ('e', 'e^'):
        return collections.Counter(), -1
    tot = collections.Counter()
    for part in re.split(r'[·*.]', f.replace('_', '').replace('{', '').replace('}', '').replace('=', '').replace('#', '')):
        k = re.match(r'(\d+)(?=[A-Z])', part)
        mul = int(k.group(1)) if k else 1
        part = part[k.end():] if k else part
        st = [collections.Counter()]
        for a, b, o, c_, d in re.findall(r'([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)|-', part):
            if a:
                st[-1][a] += int(b or 1)
            elif o:
                st.append(collections.Counter())
            elif c_:
                g = st.pop()
                for x, y in g.items():
                    st[-1][x] += y * int(d or 1)
        for x, y in st[0].items():
            tot[x] += y * mul
    return tot, q


def sides(eq):
    a, b = re.split(r'<=>|->(?:\[[^\]]*\])*|=(?=\s)', eq, maxsplit=1)
    out = []
    for s in (a, b):
        L = []
        for t in re.split(r'\s+\+\s+', s.strip()):
            t = re.sub(r'\s+(?:\^|v)$', '', t.strip())
            m = re.match(r'(\d+(?:/\d+)?)?\s*(.+)$', t)
            L.append((sp.Rational(m.group(1)) if m.group(1) else sp.Integer(1), m.group(2)))
        out.append(L)
    return out


def balanced(eq):
    S = []
    for side in sides(eq):
        t = collections.Counter()
        for k, f in side:
            if not re.search(r'[A-Z]|^e', f):
                return None
            a, q = atoms(f)
            for x, y_ in a.items():
                t[x] += k * y_
            t['q'] += k * q
        S.append({x: y_ for x, y_ in t.items() if y_})
    return S[0] == S[1]


FIX = {'F': -1, 'O': -2, 'H': 1, 'Li': 1, 'Na': 1, 'K': 1, 'Ag': 1, 'Mg': 2, 'Ca': 2, 'Ba': 2, 'Zn': 2, 'Al': 3}
IONS = {'SO4': ({'S': 6}, -2), 'SO3': ({'S': 4}, -2), 'NO3': ({'N': 5}, -1), 'CO3': ({'C': 4}, -2), 'NH4': ({'N': -3}, 1), 'PO4': ({'P': 5}, -3)}


def ox(f):
    """oxidation number of every element of one substance"""
    a, q = atoms(f)
    if len(a) == 1:
        return {next(iter(a)): R(q, sum(a.values()))}
    if re.fullmatch(r'H2O2|Na2O2', f):
        return {**{k: 1 for k in a}, 'O': -1}
    r, n, e = {}, dict(a), q
    if len(a) > 2:
        for ion, (o, c) in IONS.items():
            k = re.search(r'\(?' + ion + r'\)?(\d*)$' if ion != 'NH4' else r'\(?NH4\)?(\d*)', f)
            if k and not (ion in ('SO3', 'CO3', 'NO3') and re.search(ion + r'\d', f) and ')' not in k.group(0)):
                mult = int(k.group(1) or 1) if ')' in k.group(0) else 1
                for x, z in o.items():
                    r[x] = z
                e -= c * mult
                for x, z in atoms(ion)[0].items():
                    n[x] -= z * mult
        n = {k: v for k, v in n.items() if v}
    if set(n) <= {'C', 'H', 'O', 'Cl', 'Br', 'N'} and 'C' in n and 'H' in n:
        fx = {'H': 1, 'O': -2, 'Cl': -1, 'Br': -1, 'N': -3}
    else:
        fx = dict(FIX)
        if set(n) & {'Li', 'Na', 'K', 'Ca', 'Mg'} and 'H' in n and len(n) == 2 and 'O' not in n:
            fx['H'] = -1
    un = [k for k in n if k not in fx]
    if len(un) > 1 and 'Cl' in un and 'O' not in n:
        fx['Cl'] = -1
        un.remove('Cl')
    if len(un) > 1:
        raise ValueError('oxidation of ' + f)
    for k in n:
        if k in fx:
            r[k] = fx[k]
            e -= fx[k] * n[k]
    if un:
        r[un[0]] = R(e, n[un[0]])
    elif e != 0:
        raise ValueError('charge of ' + f)
    if 'O' in a and 'O' not in r:
        r['O'] = -2
    return r


def changes(eq):
    """(oxidised element, reduced element) with the substances: {element: {side: {(number, substance)}}}"""
    t = collections.defaultdict(lambda: ([], []))
    for i, side in enumerate(sides(eq)):
        for _, f in side:
            for e, o in ox(f).items():
                t[e][i].append((o, f))
    red, oxi = [], []
    for e, (a, b) in t.items():
        for o, f in a:
            for p, g in b:
                if p < o and not any(p2 == o for p2, _ in b):
                    red.append((f, g))
                if p > o and not any(p2 == o for p2, _ in b):
                    oxi.append((f, g))
                if p < o and any(p2 == o for p2, _ in b) and len(b) > 1:
                    red.append((f, g))
                if p > o and any(p2 == o for p2, _ in b) and len(b) > 1:
                    oxi.append((f, g))
    return oxi, red


CE = lambda s: re.findall(r'\\ce\{((?:[^{}]|\{[^{}]*\})*)\}', s)
SHELL = '1s 2s 2p 3s 3p 4s 3d 4p'.split()


def config(z):
    out = []
    for s in SHELL:
        k = min(z, {'s': 2, 'p': 6, 'd': 10}[s[1]])
        if k:
            out.append((s, k))
        z -= k
        if not z:
            break
    return ''.join('%s^%s' % (s, k if k < 10 else '{%d}' % k) for s, k in out)


def place(z):
    per = 1 if z < 3 else 2 if z < 11 else 3 if z < 19 else 4
    st = {1: 0, 2: 2, 3: 10, 4: 18}[per]
    k = z - st
    g = (1 if z == 1 else 18) if per == 1 else (k if k < 3 else k + 10) if per < 4 else k
    return per, g


BADPAIR = [({'H+'}, {'OH-', 'HCO3-', 'CO3^2-', 'SO3^2-', 'CH3COO-', 'S^2-', 'SiO3^2-', 'F-', 'ClO-', 'HSO3-'}), ({'OH-'}, {'NH4+', 'Cu^2+', 'Fe^3+', 'Fe^2+', 'Mg^2+', 'Al^3+', 'HCO3-', 'Ag+', 'Zn^2+'}), ({'Ba^2+'}, {'SO4^2-', 'CO3^2-', 'SO3^2-'}), ({'Ca^2+'}, {'CO3^2-', 'SO3^2-'}), ({'Ag+'}, {'Cl-', 'Br-', 'I-', 'CO3^2-', 'SO4^2-'}), ({'Cu^2+', 'Fe^3+', 'Fe^2+', 'Mg^2+', 'Al^3+'}, {'CO3^2-'}), ({'Fe^3+'}, {'I-', 'SCN-', 'S^2-'}), ({'Al^3+'}, {'HCO3-'})]


def react(I):
    I = {re.sub(r'\^([+-])$', r'\1', re.sub(r'[{}]', '', z)) for z in I}
    return any(I & a and I & b for a, b in BADPAIR)


def q(T, pat):
    return value('$' + re.search(pat, T).group(1) + '$')[0]


def other(c, T, m, has):
    deg = lambda s: parse(s) * 180 / sp.pi
    if c == 'p-atom.levels':
        k = int(re.search(r'\$n=(\d+)\$', T).group(1))
        return R(k * (k - 1), 2) if has('spectral lines') else R(-136, 10) / k ** 2
    if c == 'p-circ.gravity':
        if has('satellite|orbit'):
            k = q(T, r'radius is \$([^$]*)\$ times')
            return k ** R(3, 2) if has('period') else 1 / sp.sqrt(k)
        k = [parse(z) for z in re.findall(r'\$([^$]*)\$ times as large', T)]
        d = re.search(r'distance between two bodies becomes \$([^$]*)\$', T)
        rr = parse(d.group(1)) if d else 1
        return (sp.Mul(*k) / rr if d else sp.Mul(*k)) / rr ** 2
    if c == 'p-circ.shared':
        a, b = map(int, re.search(r'r_A:r_B=(\d+):(\d+)', T).groups())
        belt = has('belt')
        w = R(b, a) if belt else R(1)
        v = R(1) if belt else R(a, b)
        z = w if has('angular speeds') else v if has('linear speeds|rim speeds') else (v * w)
        return lambda o: R(*map(int, o.strip('$ ').split(':'))) == z
    if c == 'p-energy.theorem':
        return q(T, r'(?:becomes|drops to) \$([^$]*)\$ (?:times|of its)') ** 2
    if c == 'p-energy.work':
        s, F, a = [value('$' + z + '$')[0] for z in re.search(r'pulled \$([^$]*)\$ by a force of \$([^$]*)\$ at \$([^$]*)\$', T).groups()]
        return s * F * sp.cos(a)
    if c == 'p-estat.touch':
        return (q(T, r'Q_1=([^$]*)\$') + q(T, r'Q_2=([^$]*)\$')) / 2
    if c == 'p-force.balance':
        if has('Three forces'):
            v, d = re.search(r'is \$([^$]*)\$ to the (\w+)', T).groups()
            opp = {'east': 'west', 'west': 'east', 'north': 'south', 'south': 'north'}[d]
            return lambda o: value(re.search(r'\$[^$]*\$', o).group(0))[0] == value('$' + v + '$')[0] and o.endswith('to the ' + opp)
        W, F = q(T, r'weight \$([^$]*)\$'), q(T, r'horizontal force of \$([^$]*)\$')
        return F / W if has('coefficient') else sp.Integer(0) if has('resultant') else F
    if c == 'p-force.resultant':
        a, b = [value('$' + z + '$')[0] for z in re.search(r'forces of \$([^$]*)\$ and \$([^$]*)\$', T).groups()]
        if has('possible size'):
            return lambda o: abs(a - b) <= value(o)[0] <= a + b
        return a + b if has('greatest') else abs(a - b)
    if c == 'p-geo.reflect':
        v = parse(re.search(r'\$([^$]*\\circ)\$', T).group(1))
        if has('turns through'):
            return 2 * v
        return sp.pi / 2 - v
    if c == 'p-geo.refract':
        if has('angle of refraction \\$'):
            return sp.simplify(sp.sin(q(T, r'angle of incidence \$([^$]*)\$')) / sp.sin(q(T, r'angle of refraction \$([^$]*)\$')))
        return sp.asin(sp.sin(q(T, r'angle of incidence of \$([^$]*)\$')) / q(T, r'index \$([^$]*)\$'))
    if c == 'p-geo.total':
        if has('meets the air'):
            C, i = q(T, r'critical angle \$([^$]*)\$'), q(T, r'angle of incidence of \$([^$]*)\$')
            return lambda o: ('totally reflected' in o) if i > C else ('part of it passes' in o) if i < C else ('along the boundary' in o)
        k = q(T, r'(?:index|sine of [^$]*) \$([^$]*)\$') if has('index \\$') else None
        return sp.asin(1 / k) if k else 1 / sp.sin(q(T, r'critical angle[^$]*\$([^$]*)\$'))
    if c == 'p-induct.lenz':
        near, N = has('towards|approaches'), has('north pole of')
        if has('Which description'):
            p = ('north' if near else 'south') if N else ('south' if near else 'north')
            return lambda o: 'near face is a ' + p in o and ('repulsive' if near else 'attractive') in o
        return lambda o: ('increases' if near else 'decreases') in o and 'a current is induced' in o and 'no current' not in o
    if c == 'p-kin.graph':
        t1, v1, t2, v2 = [value('$' + z + '$')[0] for z in re.search(r'from \$\(([^,]*),\\ ([^)]*)\)\$ to \$\(([^,]*),\\ ([^)]*)\)\$', T).groups()]
        return (v2 - v1) / (t2 - t1) if has('acceleration') else (v1 + v2) / 2 * (t2 - t1)
    if c == 'p-newton.incline':
        g = q(T, r'\$g=([^$]*)\$')
        if not has(r'\\sin'):
            a = parse(re.search(r'\$(\d+\^\\circ)\$', T).group(1))
            return g * (sp.sin(a) - (parse(re.search(r'\\mu=([^$]*)\$', T).group(1)) * sp.cos(a) if has(r'\\mu') else 0))
        s, k = parse(re.search(r'\\sin [^=]*=([^,$]*)', T).group(1)), parse(re.search(r'\\cos [^=]*=([^,$]*)', T).group(1))
        mu = re.search(r'\\mu=([^$]*)\$', T)
        return g * (s - (parse(mu.group(1)) * k if mu else 0))
    if c == 'p-wave.shm':
        if has('as heavy'):
            return sp.Integer(1)
        return sp.sqrt(q(T, r'length[^$]*\$([^$]*)\$ times'))
    if c == 'p-wave.waveform':
        if has('wavelength \\$'):
            L, d = q(T, r'wavelength \$([^$]*)\$'), q(T, r'are \$([^$]*)\$ apart')
            same = (d / L).is_integer
            opp = (d / L - R(1, 2)).is_integer
            return lambda o: ('always have the same' in o) if same else ('opposite' in o) if opp else False
        L = q(T, r'neighbouring crests are \$([^$]*)\$')
        return L / q(T, r'vibration in \$([^$]*)\$') if has('wave speed') else L / q(T, r'travels at \$([^$]*)\$')
    # ------------------------------------------------------------ chemistry
    if c == 'c-acid.ph':
        if has('A solution has \\$pH'):
            p = parse(re.search(r'pH=(\d+)', T).group(1))
            return 10 ** (-p) if has('hydrogen-ion') else 10 ** (p - 14)
        k = re.search(r'pH=(\d+)\$ is diluted to (ten|a hundred|a thousand)', T)
        if k:
            p, d = int(k.group(1)), {'ten': 1, 'a hundred': 2, 'a thousand': 3}[k.group(2)]
            assert (p < 7 and p + d < 7) or (p > 7 and p - d > 7)
            return sp.Integer(p + d if p < 7 else p - d)
        k = q(T, r'concentration \$([^$]*)\$')
        f = CE(T)[0]
        n = {'HCl': 1, 'HNO3': 1, 'H2SO4': 2, 'NaOH': -1, 'KOH': -1, 'Ba(OH)2': -2, 'Ca(OH)2': -2}[f]
        p = -sp.log(abs(n) * k) / sp.log(10)
        p = p if n > 0 else 14 - p
        return p if has('\\$pH\\$') else p
    if c == 'c-atom.config':
        a = re.search(r'atomic number \$(\d+)\$', T)
        if a:
            return lambda o: re.sub(r'\s', '', o.strip('$ ')) == config(int(a.group(1)))
        s = re.search(r'configuration \$([^$]*)\$', T).group(1)
        z = sum(int(k.strip('{}')) for k in re.findall(r'\d[spd]\^(\{\d+\}|\d)', s))
        return lambda o: CE(o) == [Z[z - 1]]
    if c == 'c-ionic.coexist':
        want = has('(?<!no )two ions react|CANNOT')
        return lambda o: react(CE(o)) == bool(want)
    if c == 'c-mole.mixture':
        if has('Copper oxide'):
            return q(T, r'loses \$([^$]*)\$') / 16
        a, b = [value('$' + z + '$')[0] for z in re.search(r'mixture of \$([^$]*)\$ of magnesium and \$([^$]*)\$ of zinc', T).groups()]
        return a + b
    if c == 'c-org.formula':
        k = re.search(r'\$(\d+)\$ carbon atoms', T)
        if k:
            k = int(k.group(1))
            h = 2 * k + (2 if has('alkane') else 0 if has('alkene') else -2)
            return lambda o: atoms(CE(o)[0])[0] == collections.Counter({'C': k, 'H': h})
        a = atoms(CE(T)[0])[0]
        return a['C'] + R(a['H'], 4) - R(a['O'], 2)
    if c == 'c-period.place':
        a = re.search(r'atomic number \$(\d+)\$', T)
        if a:
            p, g = place(int(a.group(1)))
            return lambda o: re.findall(r'\d+', o) == [str(p), str(g)]
        p, g = map(int, re.search(r'period (\d+), group (\d+)', T).groups())
        w = [s for i, s in enumerate(Z) if place(i + 1) == (p, g)]
        return lambda o: CE(o) == w
    if c == 'c-rate.equil':
        eq = [z for z in CE(T) if '<=>' in z][0]
        a, b = sides(eq)
        C = {k: parse(v.replace('\\u{mol/L}', '')) for k, v in re.findall(r'\[\\ce\{([^}]*)\}\]=([^,$]*)', T)}
        r = sp.Integer(1)
        for k, f in b:
            r *= C[f] ** k
        for k, f in a:
            r /= C[f] ** k
        return r
    if c == 'c-rate.shift':
        eq = [z for z in CE(T) if '<=>' in z][0]
        a, b = [sum(k for k, _ in s) for s in sides(eq)]
        if eq.startswith('C ') or 'CaCO3' in eq:
            a, b = [sum(k for k, f in s if f not in ('C', 'CaCO3', 'CaO')) for s in sides(eq)]
        d = None
        if has('temperature'):
            up, exo = has('temperature is raised|temperature is increased|heated|raising'), has('exothermic')
            d = -1 if up == exo else 1
        elif has('catalyst'):
            d = 0
        elif has('pressure|volume'):
            up = has('pressure is (?:raised|increased)|volume is (?:reduced|decreased|halved)|compress')
            d = 0 if a == b else (1 if (b < a) == up else -1)
        else:
            f = [z for z in CE(T) if z != eq][0]
            add = has('is added|more')
            L = f in [re.sub(r'\((?:s|g|l|aq)\)', '', z) for _, z in sides(eq)[0]]
            d = 1 if L == add else -1
        return lambda o: ('to the right' in o) if d == 1 else ('to the left' in o) if d == -1 else ('not shift' in o or 'no shift' in o or 'does not' in o)
    if c == 'c-redox.agent':
        eq = [z for z in CE(T) if '->' in z][0]
        oxi, red = changes(eq)
        w = {f for f, _ in red} if has('oxidising agent') else {f for f, _ in oxi} if has('reducing agent') else {g for _, g in oxi} if has('oxidation product') else {g for _, g in red}
        return lambda o: CE(o)[0] in w
    if c == 'c-redox.number':
        f = CE(T)
        o_ = ox(f[0])
        return sp.Integer(o_[f[1]])
    raise ValueError('no solver for ' + c)
