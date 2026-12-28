"""sequences"""
from base import *  # noqa: F401,F403
from base import on, T, J, L, e, SIGN, eq, Num, clean
import re
import sympy as sp

n = sp.Symbol('n', real=True)


def idx(s):
    """a_{10} → ('a',10), S_9 → ('S',9), d, q, n"""
    k = re.match(r'^([aS])_\{?(\d+|n)\}?$', clean(s))
    return (k[1], sp.Integer(k[2]) if k[2] != 'n' else n) if k else (clean(s), None)


def data(F):
    D = {}
    for z in F:
        l, r = clean(z).split('=')
        D[idx(l)] = e(r)
    return D


def par(v):
    return '(' + L(v) + ')' if v < 0 or '\\frac' in L(v) else L(v)


@on(r'^In an arithmetic sequence,? §, §(, §)?\. Find §\.$')
def arith(q, F, O):
    *g, w = F
    if '+' in g[0] or 'S' in g[0]:
        return asum(q, F, O)
    a, d = sp.symbols('a d')
    f = lambda k: a + (k[1] - 1) * d if k[0] == 'a' else k[1] * (2 * a + (k[1] - 1) * d) / 2  # noqa: E731
    D = data(g)
    E_ = []
    last = None
    for k, v in D.items():
        if k[0] == 'd':
            E_.append(d - v)
        elif k[1] == n:
            last = v
        else:
            E_.append(f(k) - v)
    s = sp.solve(E_, [a, d], dict=True)[0]
    A, B = s[a], s[d]
    kw = idx(w)
    base_ = '$a_1=%s,\\ d=%s$' % (L(A), L(B))
    M = []
    if kw[0] == 'd':
        r = B
        (k1, v1), (k2, v2) = list(D.items())[:2]
        calc = '$d=\\frac{%s-%s}{%s-%s}=%s$' % (L(v2), par(v1), L(k2[1]), L(k1[1]), L(r))
        for z, t in ((v2 - v1, T('نُسيت القسمة على فرق الرتبتين.', 'The division by the difference of positions was forgotten.', '忘了除以项数之差。')), ((v2 - v1) / (k2[1] - k1[1] + 1), T('قُسم على عدد الحدود بدل عدد الفروق.', 'It was divided by the number of terms, not the number of steps.', '除以了项数而不是间隔数。')), ((v2 - v1) / (k2[1] - k1[1] - 1), T('عدد الفروق ناقص واحدًا.', 'One step too few was counted.', '间隔数少算了一个。'))):
            M.append((z, t))
        M += [(r + z, T('مع $d=%s$ يصير $a_{%s}=%s$ لا $%s$.' % (L(r + z), L(k2[1]), L(v1 + (r + z) * (k2[1] - k1[1])), L(v2)), 'With $d=%s$, $a_{%s}=%s$, not $%s$.' % (L(r + z), L(k2[1]), L(v1 + (r + z) * (k2[1] - k1[1])), L(v2)), '若$d=%s$，则$a_{%s}=%s$，不是$%s$。' % (L(r + z), L(k2[1]), L(v1 + (r + z) * (k2[1] - k1[1])), L(v2)))) for z in (1, -1, 2, -2)]
        r_ = Num(r, [z for z in M if not eq(z[0], r)], calc=calc)
        r_.tail = lambda v: T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc)
        return r_
    if kw[0] == 'n':
        r = (last - A) / B + 1
        calc = '$n=\\frac{%s-%s}{%s}+1=%s$' % (L(last), par(A), L(B), L(r))
        M = [(r - 1, T('هذا عدد الفروق؛ نُسي جمع $1$.', 'That is the number of steps; $1$ was not added.', '这是间隔数，忘了加$1$。')), (r + 1, T('أُضيف $1$ مرتين.', '$1$ was added twice.', '多加了一次$1$。'))]
    elif kw[0] == 'a':
        r = A + (kw[1] - 1) * B
        calc = base_ + ', $a_{%s}=%s+%s\\cdot %s=%s$' % (L(kw[1]), L(A), L(kw[1] - 1), par(B), L(r))
        if kw[1] == 1:
            (k1, v1) = next((k, v) for k, v in D.items() if k[0] == 'a')
            calc = '$d=%s,\\ a_1=%s-%s\\cdot %s=%s$' % (L(B), L(v1), L(k1[1] - 1), par(B), L(r))
            M = [(r - B, T('عُدّ فرق زائد (قبل الحد الأول).', 'One step too many was taken back.', '多退了一步。')), (r + B, T('عُدّ فرق ناقص.', 'One step too few was taken back.', '少退了一步。'))]
        else:
            M = [(A + kw[1] * B, T('استُعمل $nd$ بدل $(n-1)d$.', '$nd$ was used instead of $(n-1)d$.', '用了$nd$而不是$(n-1)d$。')), (A + (kw[1] - 2) * B, T('عدد الفروق ناقص واحدًا.', 'One step too few was counted.', '间隔数少算了一个。')), (A - (kw[1] - 1) * B, T('طُرحت الفروق بدل جمعها.', 'The steps were subtracted instead of added.', '公差应加却减了。'))]
    else:
        N = kw[1]
        r = N * (2 * A + (N - 1) * B) / 2
        an = A + (N - 1) * B
        calc = base_ + ', $S_{%s}=\\frac{%s(%s+%s)}{2}=%s$' % (L(N), L(N), L(A), par(an), L(r))
        M = [(N * (A + an), T('نُسيت القسمة على $2$.', 'The division by $2$ was forgotten.', '忘了除以$2$。')), (an, T('هذا الحد $a_{%s}$ وحده وليس المجموع.' % L(N), 'That is the term $a_{%s}$, not the sum.' % L(N), '这是$a_{%s}$，不是前$%s$项和。' % (L(N), L(N)))), (N * (2 * A + N * B) / 2, T('استُعمل $n$ بدل $n-1$.', '$n$ was used instead of $n-1$.', '用了$n$而不是$n-1$。'))]
    for z in (1, -1, 2, -2):
        M.append((r + z, T('قريب من الناتج: خطأ حسابي بمقدار $%s$.' % L(abs(z)), 'Close: an arithmetic slip of $%s$.' % L(abs(z)), '很接近：计算误差为$%s$。' % L(abs(z)))))
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^In an arithmetic sequence §\. Find §\.$')
def asum(q, F, O):
    g = {}
    for z in F[:-1]:
        l, r = clean(z).split('=')
        g[l.strip()] = e(r)
    a, d = sp.symbols('a d')

    def ex(s):
        t = 0
        for z in s.split('+'):
            k, i = idx(z)
            t += a + (i - 1) * d if k == 'a' else i * (2 * a + (i - 1) * d) / 2
        return sp.expand(t)
    w = ex(clean(F[-1]))
    s = sp.solve([ex(l) - v for l, v in g.items()], [a, d], dict=True)[0]
    r = sp.simplify(w.subs(s))
    assert not r.free_symbols
    k = list(g.items())
    M = []
    if len(k) == 1:
        l, v = k[0]
        cnt = l.count('+') + 1
        tgt = clean(F[-1])
        if l.startswith('S'):
            N = idx(l)[1]
            calc = '$S_{%s}=\\frac{%s}{2}(%s)\\Rightarrow %s=%s$' % (L(N), L(N), tgt, tgt, L(r))
            M = [(v / N, T('هذا متوسط الحد الواحد.', 'That is the mean of one term.', '这是每项的平均值。')), (v / 2, T('قُسم على $2$ بدل $\\frac{n}{2}$.', 'It was divided by $2$ instead of $\\frac{n}{2}$.', '除以了$2$而不是$\\frac{n}{2}$。')), (2 * v, T('ضُرب في $2$ ولم يُقسم على عدد الحدود.', 'It was multiplied by $2$ but not divided by the number of terms.', '乘了$2$却没除以项数。'))]
        elif tgt.startswith('S'):
            N = idx(tgt)[1]
            calc = '$S_{%s}=\\frac{%s(%s)}{2}=\\frac{%s\\cdot %s}{2}=%s$' % (L(N), L(N), l, L(N), L(v), L(r))
            M = [(N * v, T('نُسيت القسمة على $2$.', 'The division by $2$ was forgotten.', '忘了除以$2$。')), ((N + 1) * v / 2, T('استُعمل $n=%s$ بدل $%s$.' % (L(N + 1), L(N)), '$n=%s$ was used instead of $%s$.' % (L(N + 1), L(N)), '用了$n=%s$而不是$%s$。' % (L(N + 1), L(N)))), ((N - 1) * v / 2, T('استُعمل $n=%s$ بدل $%s$.' % (L(N - 1), L(N)), '$n=%s$ was used instead of $%s$.' % (L(N - 1), L(N)), '用了$n=%s$而不是$%s$。' % (L(N - 1), L(N))))]
        else:
            m_ = tgt.count('+') + 1
            calc = '$%s=%s=%s\\Rightarrow %s=%s$' % (l, ('%d%s' % (cnt, tgt)) if m_ == 1 else '%d(%s)' % (cnt // m_, tgt), L(v), tgt, L(r))
            M = [(v, T('هذا المجموع كله.', 'That is the whole sum.', '这是全部的和。')), (v / cnt, T('هذا متوسط حد واحد، والمطلوب مجموع حدين.', 'That is the mean of one term; the sum of two is asked.', '这是一项的平均值，所求是两项之和。'))]
            for z in (2, 3, 4, 5, 6, 9, sp.Rational(11, 2)):
                if z != cnt / sp.Integer(m_):
                    M.append((v / z, T('قُسم على $%s$، والمجموع يساوي $%s$ أمثال المطلوب.' % (L(z), L(sp.Integer(cnt) / m_)), 'It was divided by $%s$, but the sum is $%s$ times what is asked.' % (L(z), L(sp.Integer(cnt) / m_)), '除以了$%s$，而总和是所求的$%s$倍。' % (L(z), L(sp.Integer(cnt) / m_)))))
    else:
        calc = '$a_1=%s,\\ d=%s,\\ %s=%s$' % (L(s[a]), L(s[d]), clean(F[-1]), L(r))
        D = s[d]
        for z in (1, 2, 3, -1, -2, -3):
            M.append((r + z * D, T('عدد الفروق خاطئ بمقدار $%d$.' % abs(z), 'The number of steps is off by $%d$.' % abs(z), '间隔数差了$%d$个。' % abs(z))))
        for l, v in k:
            M.append((v, T('هذه قيمة $%s$ المعطاة.' % l, 'That is the given $%s$.' % l, '这是已知的$%s$。' % l)))
            if l.startswith('S'):
                M.append((v / idx(l)[1], T('هذا متوسط الحدود، أي $a_{%s}$.' % L((idx(l)[1] + 1) / 2), 'That is the mean of the terms, $a_{%s}$.' % L((idx(l)[1] + 1) / 2), '这是各项的平均值，即$a_{%s}$。' % L((idx(l)[1] + 1) / 2))))
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


def vals(o):
    o = clean(o)
    return [e(o.replace('\\pm', '')), -e(o.replace('\\pm', ''))] if '\\pm' in o else [e(o)]


def multi(O, A, one, calc):
    """answers that may have two signs"""
    V = [vals(o) for o in O]
    has = lambda v, B: any(eq(v, z) for z in B)  # noqa: E731

    def why(i):
        v = V[i]
        c = T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc)
        if all(has(z, A) for z in v):
            return J(T('نُسي الحل الآخر $%s$.' % L(next(z for z in A if not has(z, v))), 'The other value $%s$ is missing.' % L(next(z for z in A if not has(z, v))), '漏了另一个值$%s$。' % L(next(z for z in A if not has(z, v)))), c)
        if len(v) == 2 and has(v[0], A) or len(v) == 2 and has(v[1], A):
            return J(one, c)
        return J(SIGN if len(v) == 1 and len(A) == 1 and eq(v[0], -A[0]) else None, c)
    return [len(v) == len(A) and all(has(z, A) for z in v) for v in V], why


@on(r'^In a geometric sequence,? §, §(, §)?\. Find §\.$')
def geom(q, F, O):
    *g, w = F
    pos = any('>0' in clean(z) for z in g)
    D = data([z for z in g if '>' not in z])
    Q0 = [D[('q', None)]] if ('q', None) in D else None
    T_ = sorted([(k[1], v) for k, v in D.items() if k[0] == 'a'])
    i0, v0 = T_[0]
    root = None
    if Q0 is None:
        i1, v1 = T_[1]
        p = i1 - i0
        ra = v1 / v0
        z = sp.real_root(ra, p)
        z = sp.nsimplify(sp.simplify(z))
        Q0 = [z] if p % 2 or pos else [z, -z]
        root = '$q^{%s}=\\frac{%s}{%s}=%s$' % (L(p), L(v1), L(v0), L(ra)) if p != 1 else '$q=\\frac{%s}{%s}$' % (L(v1), L(v0))
    kw = idx(w)

    def get(q_):
        if kw[0] == 'q':
            return q_
        if kw[0] == 'a':
            return v0 * q_ ** (kw[1] - i0)
        a1 = v0 / q_ ** (i0 - 1)
        return sp.simplify(a1 * (1 - q_ ** kw[1]) / (1 - q_))
    A = []
    for q_ in Q0:
        z = sp.nsimplify(sp.simplify(get(q_)))
        if not any(eq(z, y) for y in A):
            A.append(z)
    q0 = Q0[0]
    head = (root + ', $q=%s$' % (L(q0) if len(Q0) == 1 else '\\pm %s' % L(abs(q0)))) if root else '$q=%s$' % L(q0)
    a1 = v0 / q0 ** (i0 - 1)
    if kw[0] == 'q':
        calc = head
    elif kw[0] == 'a':
        calc = (head + ', ' if root else '') + '$a_{%s}=%s\\cdot %s^{%s}=%s$' % (L(kw[1]), L(v0), par(q0) if len(Q0) == 1 else '(\\pm %s)' % L(abs(q0)), L(kw[1] - i0), L(A[0]))
        if len(Q0) == 2 and len(A) == 1:
            calc = '$q^{%s}=%s,\\ a_{%s}=%s$' % (L(i1 - i0), L(ra), L(kw[1]), L(A[0]))
    else:
        calc = (head + ', ' if root else '') + '$a_1=%s,\\ S_{%s}=\\frac{%s(1-%s^{%s})}{1-%s}=%s$' % (L(a1), L(kw[1]), L(a1) if a1 >= 0 else L(a1), par(q0), L(kw[1]), par(q0), L(A[0]))
    if any('\\pm' in o for o in O):
        return multi(O, A, T('الحد $a_{%s}$ له إشارة الحدود الأخرى نفسها لأن الأس زوجي.' % (L(kw[1]) if kw[1] is not None else 'n'), 'The term keeps the sign of the others, because the power is even.', '指数为偶数，该项与其他项同号。') if len(A) == 1 else None, calc)
    r = A[0]
    M = []
    if kw[0] == 'a':
        M = [(v0 * q0 ** (kw[1] - i0 + 1), T('استُعمل أس زائد بواحد: $q^n$ بدل $q^{n-1}$.', 'The power is one too high: $q^n$ instead of $q^{n-1}$.', '指数多了一：用了$q^n$而不是$q^{n-1}$。')), (v0 * q0 ** (kw[1] - i0 - 1), T('الأس ناقص بواحد.', 'The power is one too low.', '指数少了一。')), (v0 * (kw[1] - i0) * q0, T('ضُرب في الأس بدل الرفع إليه.', 'It was multiplied by the exponent instead of raised to it.', '乘了指数而不是乘方。'))]
    elif kw[0] == 'S':
        N = kw[1]
        s = lambda k: a1 * (1 - q0 ** k) / (1 - q0)  # noqa: E731
        M = [(s(N - 1), T('هذا مجموع $%s$ حدود فقط.' % L(N - 1), 'That is the sum of only $%s$ terms.' % L(N - 1), '这只是前$%s$项和。' % L(N - 1))), (s(N + 1), T('هذا مجموع $%s$ حدود.' % L(N + 1), 'That is the sum of $%s$ terms.' % L(N + 1), '这是前$%s$项和。' % L(N + 1))), (a1 * q0 ** (N - 1), T('هذا الحد $a_{%s}$ وليس المجموع.' % L(N), 'That is the term $a_{%s}$, not the sum.' % L(N), '这是$a_{%s}$，不是和。' % L(N))), (r * q0, T('ضُرب المجموع في $q$ مرة زائدة.', 'The sum was multiplied by $q$ once too often.', '多乘了一次$q$。')), (r / q0, T('الحد الأول مأخوذ خطأً: قُسم على $q$ مرة زائدة.', 'The first term is wrong: divided by $q$ once too often.', '首项取错：多除了一次$q$。')), (r * (1 - q0) / (1 + q0), T('المقام $1+q$ بدل $1-q$.', 'The denominator is $1+q$ instead of $1-q$.', '分母写成了$1+q$而不是$1-q$。')), (r * (1 - q0), T('نُسيت القسمة على $1-q$.', 'The division by $1-q$ was forgotten.', '忘了除以$1-q$。'))]
    else:
        i1, v1 = T_[1]
        p = i1 - i0
        def bad(z):
            return T('عندها $a_{%s}=%s\\cdot %s^{%s}=%s$ لا $%s$.' % (L(i1), L(v0), par(z), L(p), L(v0 * z ** p), L(v1)), 'Then $a_{%s}=%s\\cdot %s^{%s}=%s$, not $%s$.' % (L(i1), L(v0), par(z), L(p), L(v0 * z ** p), L(v1)), '此时$a_{%s}=%s\\cdot %s^{%s}=%s$，不是$%s$。' % (L(i1), L(v0), par(z), L(p), L(v0 * z ** p), L(v1)))
        n_ = Num(r, [], bad)
        n_.why = bad
        return n_
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^In a geometric sequence §\. Find §\.$')
def gprod(q, F, O):
    l, v = clean(F[0]).split('=')
    v = e(v)
    I = [int(z) for z in re.findall(r'a_\{?(\d+)\}?', l)]
    J_ = [int(z) for z in re.findall(r'a_\{?(\d+)\}?', clean(F[1]))]
    if len(J_) == 1:
        r = sp.real_root(v, len(I))
        calc = '$a_{%d}^{%d}=%s\\Rightarrow a_{%d}=%s$' % (J_[0], len(I), L(v), J_[0], L(r))
        return multi(O, [r], T('الأس فردي، فلا توجد إلا قيمة موجبة واحدة.', 'The power is odd, so there is only one real value.', '指数为奇数，只有一个实数值。'), calc)
    p = len(J_) // len(I)
    r = v ** p
    calc = '$%s=(%s)^{%d}=%s$' % (clean(F[1]), l, p, L(r))
    M = [(p * v, T('ضُرب في عدد الأزواج بدل الرفع إليه.', 'It was multiplied by the number of pairs instead of raised to it.', '乘了对数而不是乘方。')), (v, T('هذا ناتج زوج واحد؛ يوجد زوجان.', 'That is one pair; there are two.', '这只是一对的积，共有两对。')), (v ** (p + 1), T('الأس زائد: لا يوجد إلا $%d$ أزواج.' % p, 'The power is too high: there are only $%d$ pairs.' % p, '指数大了：只有$%d$对。' % p))]
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^Find the (geometric|arithmetic) mean of § and §\.$')
def mean(q, F, O):
    a, b = e(F[0]), e(F[1])
    if 'geometric' in q['stem']:
        p = sp.expand(a * b)
        r = sp.sqrt(p)
        return multi(O, [r, -r], T('الوسط الهندسي له قيمتان.', 'A geometric mean has two values.', '等比中项有两个值。'), '$G^2=%s\\cdot %s=%s\\Rightarrow G=\\pm %s$' % (par(a) if not a.free_symbols and a.is_Integer else '(' + clean(F[0]) + ')', par(b) if b.is_Integer else '(' + clean(F[1]) + ')', L(p), L(r)))
    r = sp.simplify((a + b) / 2)
    return multi(O, [r], T('الوسط الحسابي له قيمة واحدة.', 'An arithmetic mean has one value.', '等差中项只有一个值。'), '$\\frac{(%s)+(%s)}{2}=%s$' % (clean(F[0]), clean(F[1]), L(r)))


@on(r'^§\. Find §\.$', 'm-seq')
def nth(q, F, O):
    f, N = e(clean(F[0]).split('=', 1)[1]), idx(F[1])[1]
    r = f.subs(n, N)
    s = clean(F[0]).split('=', 1)[1]
    calc = '$a_{%s}=%s=%s$' % (L(N), re.sub(r'(\d)?n', lambda k: (k[1] + '\\cdot ' if k[1] else '') + L(N), s), L(r))
    M = [(f.subs(n, N + z), T('هذا $a_{%s}$، والمطلوب $a_{%s}$.' % (L(N + z), L(N)), 'That is $a_{%s}$; $a_{%s}$ is asked.' % (L(N + z), L(N)), '这是$a_{%s}$，所求为$a_{%s}$。' % (L(N + z), L(N)))) for z in (-1, 1)]
    for z in (1, -1, 2, -2, 3, -3):
        M.append((r + z, T('خطأ حسابي بمقدار $%d$.' % abs(z), 'An arithmetic slip of $%d$.' % abs(z), '计算误差为$%d$。' % abs(z))))
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^The sum of the first § terms is §\. Find §\.$')
def sn(q, F, O):
    s, N = e(clean(F[1]).split('=', 1)[1]), idx(F[2])[1]
    S = lambda k: s.subs(n, k)  # noqa: E731
    r = S(N) - (S(N - 1) if N > 1 else 0)
    calc = '$a_{%s}=S_{%s}-S_{%s}=%s-%s=%s$' % (L(N), L(N), L(N - 1), L(S(N)), L(S(N - 1)), L(r)) if N > 1 else '$a_1=S_1=%s$' % L(r)
    M = [(S(N), T('هذا المجموع $S_{%s}$ وليس الحد.' % L(N), 'That is the sum $S_{%s}$, not the term.' % L(N), '这是$S_{%s}$，不是该项。' % L(N))), (S(N + 1) - S(N), T('هذا $a_{%s}$.' % L(N + 1), 'That is $a_{%s}$.' % L(N + 1), '这是$a_{%s}$。' % L(N + 1))), (S(N) + S(N - 1), T('جُمع المجموعان بدل طرحهما.', 'The two sums were added instead of subtracted.', '两个和应相减却相加了。')), (S(N - 1), T('هذا $S_{%s}$.' % L(N - 1), 'That is $S_{%s}$.' % L(N - 1), '这是$S_{%s}$。' % L(N - 1)))]
    for z in (1, -1, 2, -2):
        M.append((r + z, T('خطأ حسابي بمقدار $%d$.' % abs(z), 'An arithmetic slip of $%d$.' % abs(z), '计算误差为$%d$。' % abs(z))))
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^§, §\. Find §\.$', 'm-seq')
def rec(q, F, O):
    a, N = e(clean(F[0]).split('=')[1]), idx(F[2])[1]
    A = sp.Symbol('A')
    g = e(clean(F[1]).split('=', 1)[1].replace('a_n', 'z')).subs(sp.Symbol('z', real=True), A)
    v = [a]
    for _ in range(int(N) + 1):
        v.append(g.subs(A, v[-1]))
    r = v[int(N) - 1]
    calc = '$' + ',\\ '.join('a_{%d}=%s' % (i + 1, L(z)) for i, z in enumerate(v[:int(N)])) + '$'
    M = [(z, T('هذا $a_{%d}$، والمطلوب $a_{%s}$.' % (i + 1, L(N)), 'That is $a_{%d}$; $a_{%s}$ is asked.' % (i + 1, L(N)), '这是$a_{%d}$，所求为$a_{%s}$。' % (i + 1, L(N)))) for i, z in enumerate(v)]
    for z in (1, -1, 2, -2):
        M.append((r + z, T('خطأ حسابي بمقدار $%d$ في إحدى الخطوات.' % abs(z), 'An arithmetic slip of $%d$ in one step.' % abs(z), '某一步计算误差为$%d$。' % abs(z))))
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^(§\. )?Find the general term( of)? §\.?$', 'm-seq')
def gen(q, F, O):
    V = [e(clean(o).split('=', 1)[1].replace('(-1)^n', '(-1)^{n}')) for o in O]
    if clean(F[0]).startswith('S_n'):
        s = e(clean(F[0]).split('=', 1)[1])
        t = [s.subs(n, 1)] + [s.subs(n, k) - s.subs(n, k - 1) for k in range(2, 6)]
        src = lambda i: T('من $S_n$: $a_{%d}=%s$' % (i + 1, L(t[i])), 'From $S_n$: $a_{%d}=%s$' % (i + 1, L(t[i])), '由$S_n$得$a_{%d}=%s$' % (i + 1, L(t[i])))  # noqa: E731
    else:
        t = [e(z) for z in clean(F[0]).replace(',\\dots', '').split(',')]
        src = lambda i: T('في المتتالية $a_{%d}=%s$' % (i + 1, L(t[i])), 'In the sequence $a_{%d}=%s$' % (i + 1, L(t[i])), '数列中$a_{%d}=%s$' % (i + 1, L(t[i])))  # noqa: E731
    at = lambda v, i: v.subs(n, i + 1) if hasattr(v, 'subs') else v  # noqa: E731

    def why(i):
        j = next(j for j in range(len(t)) if not eq(at(V[i], j), t[j]))
        a, b = src(j), L(at(V[i], j))
        return T('%s، وهذه الصيغة تعطي $%s$.' % (a['ar'], b), '%s, but this formula gives $%s$.' % (a['en'], b), '%s，而此式得$%s$。' % (a['zh'], b))
    return [all(eq(at(v, j), t[j]) for j in range(len(t))) for v in V], why


@on(r'^Which sequence is (geometric|arithmetic)\?$')
def which(q, F, O):
    g = 'geometric' in q['stem']
    V = [[e(z) for z in clean(o).split(',')] for o in O]

    def st(v):
        if g and any(eq(z, 0) for z in v):
            return None
        return [sp.simplify(b / a) if g else sp.simplify(sp.logcombine(b - a, force=True)) for a, b in zip(v, v[1:])]

    def why(i):
        s = st(V[i])
        if s is None:
            return T('لا يجوز أن يكون حد المتتالية الهندسية صفرًا.', 'A term of a geometric sequence cannot be zero.', '等比数列的项不能为零。')
        w = clean(O[i]).split(',')
        k = '\\frac{%s}{%s}' if g else '%s-%s'
        a, b = k % (w[1], w[0]), k % (w[2], w[1])
        if g and '\\frac' in w[0] or g and '\\lg' in w[0]:
            a, b = '\\frac{%s}{%s}' % (w[1], w[0]), '\\frac{%s}{%s}' % (w[2], w[1])
        z = ('النسبة غير ثابتة', 'The ratio is not constant', '比值不恒定') if g else ('الفرق غير ثابت', 'The difference is not constant', '差不恒定')
        v1, v2 = sp.N(s[0], 4), sp.N(s[1], 4)
        f = lambda z_, v: '=' + L(z_) if z_.is_Rational else '\\approx %.3g' % v  # noqa: E731
        return T('%s: $%s%s$ لكن $%s%s$.' % (z[0], a, f(s[0], v1), b, f(s[1], v2)), '%s: $%s%s$ but $%s%s$.' % (z[1], a, f(s[0], v1), b, f(s[1], v2)), '%s：$%s%s$，而$%s%s$。' % (z[2], a, f(s[0], v1), b, f(s[1], v2)))
    return [st(v) is not None and all(eq(z, st(v)[0]) for z in st(v)) for v in V], why


@on(r'^(A price drops to|A population doubles)')
def grow(q, F, O):
    s = q['q']['en']
    if 'price' in s:
        k, per, a, t = e(F[0]), 3, 640, 9
    else:
        k, per, a, t = sp.Integer(2), 5, 300, 20
    m_ = [int(z) for z in re.findall(r'(\d+) years|(?:is|it is) (\d+)', s) for z in z if z]
    assert set(m_) == {per, a, t}, m_
    p = t // per
    r = a * k ** p
    calc = '$%d\\cdot %s^{%d}=%s$' % (a, par(k), p, L(r))
    M = [(a * k ** z, T('طُبّق التغيير $%d$ مرات بدل $%d$.' % (z, p), 'The change was applied $%d$ times instead of $%d$.' % (z, p), '变化了$%d$次，应为$%d$次。' % (z, p))) for z in range(0, 8) if z != p] + [(a * k * p, T('ضُرب في عدد المرات بدل الرفع إلى قوة.', 'It was multiplied by the number of periods instead of raised to a power.', '乘了次数而不是乘方。')), (a * (1 - k) ** p, T('استُعمل $1-%s$ بدل $%s$.' % (L(k), L(k)), '$1-%s$ was used instead of $%s$.' % (L(k), L(k)), '用了$1-%s$而不是$%s$。' % (L(k), L(k)))), (a * (1 - (1 - k) * p), T('طُرح المقدار نفسه كل مرة بدل الضرب.', 'The same amount was subtracted each time instead of multiplying.', '每次减去同样的量，而不是相乘。')), (a * p * (k + 3), T('ضُرب في مدة الزمن بدل عدد الفترات.', 'The number of years was used instead of the number of periods.', '用了年数而不是周期数。'))]
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)
