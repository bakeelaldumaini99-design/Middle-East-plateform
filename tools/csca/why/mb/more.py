from base import *  # noqa: F401,F403
from base import on, Cond, sset, same, witness, T, J, LS, L, m, e, X, R, OO, SIGN, UPSD, solve, finite, eq, Num, clean
from sets import solwhy
import re
import math
import sympy as sp

CX = lambda s: sp.expand(tex_c(s), complex=True)  # noqa: E731


def tex_c(s):
    return e(s)


def pairs(s):
    """(a,b) → two values"""
    return [e(z) for z in re.match(r'^[A-Z]?\((.*),(.*)\)$', clean(s)).groups()]


def P(v):
    return '(%s,%s)' % (L(v[0]), L(v[1]))


def sub(f, v):
    """f with x replaced by v, as it is written"""
    v = L(v)
    v = v if re.match(r'^\d+$', v) else '(' + v + ')'
    return re.sub(r'(\d)x', lambda k: k[1] + ('\\cdot ' if v[0].isdigit() else '') + v, clean(f)).replace('x', v)


def elog(s):
    """products of logarithms and bases that are fractions are read one logarithm at a time"""
    p = [z for z in re.split(r'\\cdot(?=\s*\\log)', clean(s))]
    r = sp.Integer(1)
    for z in p:
        k = re.match(r'^\s*\\log_\{((?:[^{}]|\{[^{}]*\})*)\}\s*(\d+|\\frac\{\d+\}\{\d+\})\s*$', z)
        r = r * (sp.log(e(k[2])) / sp.log(e(k[1])) if k else e(z))
    return r


# ---------------------------------------------------------------- functions
@on(r'^Let §\. Find §\.$', 'm-func')
def value(q, F, O):
    rhs, want = clean(F[0]).split('=', 1)[1], clean(F[1])
    br = re.findall(r'(.+?)\\ \((x.*?)\)(?:,\\ )?', rhs)
    parts = [(e(a), a, Cond(b)) for a, b in br] if br else [(e(rhs), rhs, None)]
    log = []

    def f(v, other=False):
        for g, s, c in parts:
            if c is None or c.at(v) != other:
                r = g.subs(X, v) if hasattr(g, 'subs') else g
                log.append('f(%s)=%s=%s' % (L(v), sub(s, v), L(r)))
                return r

    def ev(s, o=False):
        s = s.strip()
        k = re.match(r'^f\((.*)\)$', s)
        if '+f(' in s:
            a, b = s.split('+f(')
            return ev(a, o) + ev('f(' + b, o)
        if k and k[1].startswith('f('):
            return f(ev(k[1], o), o)
        return f(e(k[1]), o)
    a = ev(want)
    calc = '$' + ',\\ '.join(log) + '$'
    if '+f(' in want:
        calc = '$' + ',\\ '.join(log) + '$'
    M = []
    if br:
        w = ev(want, True)
        if w != a:
            M.append((w, T('استُعملت القاعدة الأخرى للدالة، والشرط لا يسمح بها هنا.', 'The other branch of the function was used; the condition does not allow it here.', '用错了分段：条件不允许用另一段。')))
        inner = re.match(r'^f\(f\((.*)\)\)$', want)
        if inner:
            M.append((f(e(inner[1])), T('هذه قيمة الدالة الداخلية فقط.', 'That is only the inner value.', '这只是内层函数值。')))
    if '+f(' in want:
        for z in ('f(' + want.split('+f(')[1], want.split('+f(')[0]):
            M.append((ev(z), T('هذه قيمة $%s$ وحدها.' % z, 'That is $%s$ alone.' % z, '这只是$%s$。' % z)))
    log2 = calc
    return Num(a, [z for z in M if not eq(z[0], a)], calc=log2)


@on(r'^Given §, find §\.$', 'm-func')
def compose(q, F, O):
    k = re.match(r'^f\((.*)\)=(.*)$', clean(F[0]))
    u, g, want = e(k[1]), e(k[2]), re.match(r'^f\((.*)\)$', clean(F[1]))[1]
    t = sp.Symbol('t', real=True)
    inv = sp.solve(sp.Eq(u, t), X)[0]
    f = sp.expand(g.subs(X, inv).subs(t, X))
    if want == 'x':
        V = [sp.expand(e(o.replace('$', '').split('=', 1)[1])) for o in O]

        def why(i):
            v = sp.Integer(1)
            for v in (0, 1, 2, 3):
                a, b = V[i].subs(X, u.subs(X, v)), g.subs(X, v)
                if not eq(a, b):
                    break
            u0 = u.subs(X, v)
            return T('جرّب $x=%s$: من المعطى $f(%s)=%s$، وهذه الصيغة تعطي $%s$.' % (v, L(u0), L(b), L(a)), 'Test $x=%s$: the given rule says $f(%s)=%s$, but this formula gives $%s$.' % (v, L(u0), L(b), L(a)), '取$x=%s$检验：由已知$f(%s)=%s$，而此式得$%s$。' % (v, L(u0), L(b), L(a)))
        return [sp.simplify(v - f) == 0 for v in V], why
    c = e(want)
    x0 = inv.subs(t, c)
    a = f.subs(X, c)
    calc = '$%s=%s\\Rightarrow x=%s,\\ f(%s)=%s=%s$' % (L(u), L(c), L(x0), L(c), sub(k[2], x0), L(a))
    M = [(g.subs(X, c), T('عُوِّض $x=%s$ مباشرة، والصحيح أن $%s=%s$.' % (L(c), L(u), L(c)), '$x=%s$ was put in directly; it is $%s$ that equals $%s$.' % (L(c), L(u), L(c)), '直接代入了$x=%s$，应令$%s=%s$。' % (L(c), L(u), L(c)))), (g.subs(X, u.subs(X, c)), T('أضيف العدد بدل طرحه عند إيجاد $x$.', 'The number was added instead of subtracted when finding $x$.', '求$x$时应减却加了。'))]
    return Num(a, [z for z in M if not eq(z[0], a)], calc=calc)


@on(r'^Find the inverse function of §\.$')
def inverse(q, F, O):
    f = e(clean(F[0]).split('=', 1)[1])
    V = [e(clean(o).split('=', 1)[1]) for o in O]
    y = sp.Symbol('y')
    inv = sp.simplify(sp.solve(sp.Eq(f, y), X)[0].subs(y, X))

    def why(i):
        for v in (0, 1, -1, 2, 3, 4, 5):
            b = f.subs(X, v)
            if b.is_finite and V[i].subs(X, b).is_finite and not eq(V[i].subs(X, b), v):
                break
            if b.is_finite and not V[i].subs(X, b).is_finite:
                break
        g = V[i].subs(X, b)
        g = L(g) if g.is_finite else None
        h = UPSD if sp.simplify(V[i] * f - 1) == 0 else None
        if h:
            h = T('هذا مقلوب الدالة $\\frac{1}{f(x)}$ وليس دالتها العكسية.', 'That is the reciprocal $\\frac{1}{f(x)}$, not the inverse function.', '这是倒数$\\frac{1}{f(x)}$，不是反函数。')
        tail = T('تعطي $%s$' % g, 'it gives $%s$' % g, '得$%s$' % g) if g else T('فهي غير معرّفة هناك', 'it is undefined there', '在此无定义')
        return J(h, T('اختبار: $f(%s)=%s$، فيجب أن تعيد العكسية $%s$ إلى $%s$، لكن هذه %s.' % (v, L(b), L(b), v, tail['ar']), 'Test: $f(%s)=%s$, so the inverse must take $%s$ back to $%s$, but %s.' % (v, L(b), L(b), v, tail['en']), '检验：$f(%s)=%s$，反函数应把$%s$变回$%s$，而此式%s。' % (v, L(b), L(b), v, tail['zh'])))
    return [sp.simplify(v - inv) == 0 for v in V], why


@on(r'^Find the (decreasing|increasing) interval of §\.$')
def mono(q, F, O):
    f = e(clean(F[0]).split('=', 1)[1])
    a, h = sp.expand(f).coeff(X, 2), sp.solve(sp.diff(f, X), X)[0]
    dec = 'decreasing' in q['stem']
    left = (a > 0) == dec
    S = sp.Interval(-OO, h) if left else sp.Interval(h, OO)
    V = [sset(o) for o in O]

    def why(i):
        ax = T('محور التماثل $x=%s$.' % L(h), 'The axis is $x=%s$.' % L(h), '对称轴为$x=%s$。' % L(h))
        if same(V[i] & sp.Interval(-OO, h), V[i]) and left or (same(V[i] & sp.Interval(h, OO), V[i]) and not left):
            return J(ax, T('هذه الفترة جزء من الجواب فقط، فالإشارة أمام $%s$ معكوسة.' % L(h), 'This interval is only part of the answer: the sign of $%s$ was reversed.' % L(h), '这只是答案的一部分：$%s$的符号弄反了。' % L(h)))
        up = a > 0
        if V[i].contains(h) and V[i] not in (sp.Interval(-OO, h), sp.Interval(h, OO)):
            return J(ax, T('هذه الفترة تعبر المحور، فتضم جزءًا متزايدًا وجزءًا متناقصًا؛ إشارة الطرف معكوسة.', 'This interval crosses the axis, so it has an increasing and a decreasing part; the sign of the end point is reversed.', '该区间跨过对称轴，既有递增又有递减部分；端点符号反了。'))
        d = ('مفتوح لأعلى', 'opens upwards', '开口向上') if up else ('مفتوح لأسفل', 'opens downwards', '开口向下')
        w = ('تتزايد', 'increases', '递增') if dec else ('تتناقص', 'decreases', '递减')
        return J(ax, T('القطع %s، والدالة %s في هذه الجهة.' % (d[0], w[0]), 'The parabola %s and the function %s on this side.' % (d[1], w[1]), '抛物线%s，函数在这一侧%s。' % (d[2], w[2])))
    return [same(S, v) for v in V], why


@on(r'^Find the (maximum|minimum) of §( on §)?\.$', 'm-func')
def ext(q, F, O):
    f = e(clean(F[0]).split('=', 1)[1])
    h = sp.solve(sp.diff(f, X), X)[0]
    if len(F) == 1:
        a = f.subs(X, h)
        calc = '$x=%s,\\ f(%s)=%s$' % (L(h), L(h), L(a))
        M = [(h, T('هذا موضع القمة $x$، والمطلوب قيمة الدالة.', 'That is where the vertex is ($x$); the value of the function is asked.', '这是顶点的$x$坐标，所求是函数值。')), (f.subs(X, 0), T('هذه $f(0)$، وليست القمة.', 'That is $f(0)$, not the vertex.', '这是$f(0)$，不是顶点值。'))]
    else:
        lo, hi = [e(z) for z in clean(F[1])[1:-1].split(',')]
        pts = [lo, hi] + ([h] if lo < h < hi else [])
        vals = {p: f.subs(X, p) for p in pts}
        a = max(vals.values()) if 'max' in q['stem'] else min(vals.values())
        calc = '$' + ',\\ '.join('f(%s)=%s' % (L(p), L(v)) for p, v in vals.items()) + '$'
        M = [(v, T('هذه $f(%s)$، وليست الأكبر.' % L(p), 'That is $f(%s)$, which is not the largest.' % L(p), '这是$f(%s)$，不是最大值。' % L(p))) for p, v in vals.items()]
    return Num(a, [z for z in M if not eq(z[0], a)], calc=calc)


@on(r'^Find the point symmetric to § about the (origin|§‑axis)\.$')
def sym(q, F, O):
    p, ax = pairs(F[0]), F[1].strip() if len(F) > 1 else 'o'
    tr = {'x': (p[0], -p[1]), 'y': (-p[0], p[1]), 'o': (-p[0], -p[1])}
    nm = {'x': ('محور $x$', 'the $x$-axis', '$x$轴'), 'y': ('محور $y$', 'the $y$-axis', '$y$轴'), 'o': ('نقطة الأصل', 'the origin', '原点')}
    V = [tuple(pairs(o)) for o in O]
    rule = {'x': T('حول محور $x$ تتغير إشارة $y$ فقط.', 'About the $x$-axis only the sign of $y$ changes.', '关于$x$轴对称只变$y$的符号。'), 'y': T('حول محور $y$ تتغير إشارة $x$ فقط.', 'About the $y$-axis only the sign of $x$ changes.', '关于$y$轴对称只变$x$的符号。'), 'o': T('حول الأصل تتغير الإشارتان.', 'About the origin both signs change.', '关于原点对称两个符号都变。')}[ax]

    def why(i):
        for k in tr:
            if k != ax and V[i] == tr[k]:
                return J(T('هذا الانعكاس حول %s.' % nm[k][0], 'That is the reflection about %s.' % nm[k][1], '这是关于%s的对称点。' % nm[k][2]), rule)
        if V[i] == tuple(p):
            return J(T('هذه النقطة نفسها.', 'That is the point itself.', '这是原来的点。'), rule)
        return J(T('بُدّل موضعا الإحداثيين.', 'The two coordinates were swapped.', '两个坐标的位置换了。'), rule)
    return [v == tr[ax] for v in V], why


QD = {'I': ('+', '+'), 'II': ('-', '+'), 'III': ('-', '-'), 'IV': ('+', '-')}


def quad(a, b):
    return next(k for k, v in QD.items() if v == ('+' if a > 0 else '-', '+' if b > 0 else '-'))


def qwhy(z, a, b, txt=''):
    x, y = QD[z]
    s = lambda k: '>0' if k == '+' else '<0'  # noqa: E731
    return T('في هذا الربع $x%s$ و$y%s$، لكن %sالنقطة $%s$.' % (s(x), s(y), txt and 'هنا ', P((a, b))), 'In that quadrant $x%s$ and $y%s$, but the point is $%s$.' % (s(x), s(y), P((a, b))), '该象限中$x%s$、$y%s$，而点为$%s$。' % (s(x), s(y), P((a, b))))


@on(r'^In which quadrant is the point §\?$')
def quadr(q, F, O):
    a, b = pairs(F[0])
    V = [re.search(r'quadrant (\w+)', o)[1] for o in O]
    return [v == quad(a, b) for v in V], lambda i: qwhy(V[i], a, b)


@on(r'^§ is an (even|odd) function on § and §\. Find §\.$')
def parity(q, F, O):
    k = e(clean(F[2]).split('=')[1])
    ev = 'even' in q['stem']
    a = k if ev else -k
    calc = '$f(-x)=%sf(x)$' % ('' if ev else '-')

    def chk(v):
        if v == 0:
            return T('الصفر يخص $f(0)$ للدالة الفردية، والمطلوب عند قيمة أخرى.' if not ev else 'لا سبب لأن تكون القيمة صفرًا: %s.' % calc, 'Zero belongs to $f(0)$ of an odd function; another value is asked.' if not ev else 'There is no reason for zero: %s.' % calc, '奇函数只有$f(0)=0$，这里求的是另一处的值。' if not ev else '没有理由为零：%s。' % calc)
        if eq(v, -a):
            return T('هذه قاعدة الدالة %s؛ هنا %s.' % ('الفردية' if ev else 'الزوجية', calc), 'That is the rule of an %s function; here %s.' % ('odd' if ev else 'even', calc), '这是%s函数的性质；这里%s。' % ('奇' if ev else '偶', calc))
        return T('القيمة يجب أن تساوي $%s$ تمامًا، لأن %s.' % (L(a), calc), 'The value must be exactly $%s$, because %s.' % (L(a), calc), '函数值必须恰为$%s$，因为%s。' % (L(a), calc))
    return Num(a, [], chk)


@on(r'^§ is odd on § and § for §\. Find §\.$')
def oddx(q, F, O):
    g, c = e(clean(F[2]).split('=', 1)[1]), e(re.match(r'f\((.*)\)', clean(F[4]))[1])
    a = -g.subs(X, -c)
    M = [(g.subs(X, c), T('عُوِّض $x=%s$ في القاعدة، وهي للقيم الموجبة فقط.' % L(c), '$x=%s$ was put in the rule, which is only for positive $x$.' % L(c), '把$x=%s$代入了只适用于正数的式子。' % L(c))), (-a, T('هذه $f(%s)$؛ نُسيت الإشارة السالبة للدالة الفردية.' % L(-c), 'That is $f(%s)$; the minus sign of an odd function was forgotten.' % L(-c), '这是$f(%s)$；漏了奇函数的负号。' % L(-c)))]
    return Num(a, [z for z in M if not eq(z[0], a)], calc='$f(%s)=-f(%s)=-(%s)=%s$' % (L(c), L(-c), sub(clean(F[2]).split('=', 1)[1], -c), L(a)))


# ---------------------------------------------------------------- exponentials and logarithms
@on(r'^Compare § and §\.$', 'm-explog')
def cmpx(q, F, O):
    a, b = [sp.N(elog(z), 30) for z in F]
    s = '>' if a > b else '<' if a < b else '='
    k = re.match(r'^(.*?)(\^.*)$', clean(F[0]))
    lg = 'log' in F[0] or 'lg' in F[0] or 'ln' in F[0]
    base = re.search(r'\\log_\{((?:[^{}]|\{[^{}]*\})*)\}', F[0])
    base = e(base[1]) if base else (sp.Integer(10) if '\\lg' in F[0] else sp.E if '\\ln' in F[0] else e(k[1]) if not lg else None)
    up = base > 1
    r = T('الأساس $%s%s1$، فالدالة %s.' % (L(base), '>' if up else '<', 'متزايدة' if up else 'متناقصة'), 'The base is $%s%s1$, so the function is %s.' % (L(base), '>' if up else '<', 'increasing' if up else 'decreasing'), '底数$%s%s1$，函数%s。' % (L(base), '>' if up else '<', '递增' if up else '递减'))
    mixed = False
    if not lg:
        b2 = re.match(r'^(.*?)(\^.*)$', clean(F[1]))
        mixed = not b2 or not eq(e(b2[1]), base)
    else:
        bb = re.search(r'\\log_\{((?:[^{}]|\{[^{}]*\})*)\}', F[1])
        mixed = bool(bb) and not eq(e(bb[1]), base)
    if mixed:
        r = T('القيمتان تقريبًا $%.3g$ و$%.3g$.' % (a, b), 'The values are about $%.3g$ and $%.3g$.' % (a, b), '两个值约为$%.3g$和$%.3g$。' % (a, b))
    rel = [('>' if clean(F[0]) + '>' in clean(o) else '<' if clean(F[0]) + '<' in clean(o) else '=' if '=' in o else '?') for o in O]

    def why(i):
        if rel[i] == '?':
            return J(T('يمكن تحديدها.', 'It can be determined.', '可以比较。'), r)
        if rel[i] == '=':
            return J(T('المدخلان مختلفان، والدالة لا تكرر قيمها.', 'The two inputs differ, and the function never repeats a value.', '自变量不同，而函数单调，值不会相等。') if not mixed else None, r)
        return J(T('الاتجاه معكوس.', 'The direction is reversed.', '方向反了。'), r)
    return [z == s for z in rel], why


@on(r'^Evaluate §\.$', 'm-explog')
def evlog(q, F, O):
    a = sp.nsimplify(sp.simplify(sp.expand_log(elog(F[0]), force=True)))
    a = sp.nsimplify(sp.N(a, 40), rational=True, tolerance=1e-20)
    s = clean(F[0])
    k = re.match(r'^\\log_\{(.*?)\}\s*(\S+?)([+-])\\log_\{(.*?)\}\s*(\S+)$', s)
    k1 = re.match(r'^\\log_\{([^{}]*|\\frac\{\d+\}\{\d+\})\}\s*(\S+)$', s)
    calc, M = None, []
    if k:
        b, x, y = e(k[1]), e(k[2]), e(k[5])
        z = x * y if k[3] == '+' else x / y
        calc = '$\\log_{%s}%s=%s$' % (L(b), L(z) if z.is_integer else '\\frac{%s}{%s}' % (L(x), L(y)), L(a))
        M = [(sp.log(x, b) , T('هذا الحد الأول وحده.', 'That is the first term alone.', '这只是第一项。')), (sp.log(y, b), T('هذا الحد الثاني وحده.', 'That is the second term alone.', '这只是第二项。'))]
    elif k1:
        calc = '$%s^{%s}=%s$' % (L(e(k1[1])), L(a), k1[2])
    else:
        calc = '$%s=%s$' % (s, L(a))

    def chk(v):
        if k1:
            return T('معناه أن $%s^{%s}=%s$، وهذا غير صحيح؛ الصحيح %s.' % (k1[1], L(v), k1[2], calc), 'It would mean $%s^{%s}=%s$, which is false; in fact %s.' % (k1[1], L(v), k1[2], calc), '那意味着$%s^{%s}=%s$，不对；实际%s。' % (k1[1], L(v), k1[2], calc))
        if k:
            w = e(k[1]) ** v
            return T('معناه أن ناتج %s داخل اللوغاريتم $%s$، لكنه $%s$.' % ('الضرب' if k[3] == '+' else 'القسمة', L(w), L(z)), 'It would need the %s inside the logarithm to be $%s$, but it is $%s$.' % ('product' if k[3] == '+' else 'quotient', L(w), L(z)), '那要求真数的%s为$%s$，实际为$%s$。' % ('积' if k[3] == '+' else '商', L(w), L(z)))
        return T('لا يطابق الحساب: %s.' % calc, 'It does not match the calculation: %s.' % calc, '与计算不符：%s。' % calc)
    return Num(a, [z_ for z_ in M if not eq(z_[0], a)], chk, calc)


@on(r'^For every §, §, the graph of § passes through the fixed point$')
def fixed(q, F, O):
    s = clean(F[2]).split('=', 1)[1]
    lg = 'log' in s
    if lg:
        k = re.match(r'^\\log_a\(?(.*?)\)?([+-]\d+)?$', s)
    else:
        k = re.match(r'^a\^\{?(.*?)\}?([+-]\d+)?$', s)
    u, c = e(k[1]), e(k[2] or '0')
    x0 = sp.solve(u - (1 if lg else 0), X)[0]
    A = (x0, c + (0 if lg else 1))
    V = [tuple(pairs(o)) for o in O]
    f = (lambda v, a: sp.log(u.subs(X, v), a) + c) if lg else (lambda v, a: a ** u.subs(X, v) + c)
    rule = '\\log_a 1=0' if lg else 'a^0=1'

    def why(i):
        x1, y1 = V[i]
        if x1 == x0:
            return T('الإحداثي $x$ صحيح، لكن $y=%s$ لأن $%s$.' % (L(A[1]), rule), '$x$ is right, but $y=%s$ because $%s$.' % (L(A[1]), rule), '$x$对了，但$y=%s$，因为$%s$。' % (L(A[1]), rule))
        z = u.subs(X, x1)
        if lg and z <= 0:
            return T('عند $x=%s$ ما داخل اللوغاريتم $%s$، فالدالة غير معرّفة.' % (L(x1), L(z)), 'At $x=%s$ the logarithm would be of $%s$, so the function is undefined.' % (L(x1), L(z)), '当$x=%s$时真数为$%s$，函数无定义。' % (L(x1), L(z)))
        w = f(x1, sp.Symbol('a', positive=True))
        w = clean(sp.latex(w)) if not lg else '\\log_a %s%s' % (L(z), ('%+d' % c) if c else '')
        return T('عند $x=%s$ نجد $y=%s$، وتتغير مع $a$؛ النقطة الثابتة تحتاج $%s$.' % (L(x1), w, rule), 'At $x=%s$ we get $y=%s$, which changes with $a$; a fixed point needs $%s$.' % (L(x1), w, rule), '当$x=%s$时$y=%s$，随$a$变化；定点要用$%s$。' % (L(x1), w, rule))
    return [v == A for v in V], why


@on(r'^Solve §\.$', 'm-explog')
def expineq(q, F, O):
    s = clean(F[0])
    if 'log' in s:
        k = re.match(r'^\\log_\{(.*?)\}\((.*?)\)(\\le|\\ge|<|>)\s*\\log_\{.*?\}\((.*?)\)$', s)
        b, l, o, r = e(k[1]), k[2], k[3], k[4]
        conds = [Cond(l + '>0'), Cond(r + '>0'), Cond(l + (o if b > 1 else FLIP[o]) + ' ' + r)]
    else:
        k = re.match(r'^(.*?)\^\{(.*?)\}(\\le|\\ge|<|>)\s*(.*?)\^\{(.*?)\}$', s)
        b, l, o, r = e(k[1]), k[2], k[3], k[5]
        conds = [Cond(l + (o if b > 1 else FLIP[o]) + ' ' + r)]
    S = solve(lambda v: all(c.at(v) for c in conds), sum([c.points() for c in conds], []))
    V = [sset(z) for z in O]
    up = b > 1
    head = T('الأساس $%s%s1$، فتصير المتباينة $%s$.' % (L(b), '>' if up else '<', conds[-1].s), 'The base is $%s%s1$, so the inequality becomes $%s$.' % (L(b), '>' if up else '<', conds[-1].s), '底数$%s%s1$，不等式化为$%s$。' % (L(b), '>' if up else '<', conds[-1].s))
    return [same(S, v) for v in V], lambda i: J(head, solwhy(conds, S, V[i]))


FLIP = {'<': '>', '>': '<', '\\le': '\\ge', '\\ge': '\\le'}


@on(r'^The graph of § passes through §\. Find §\.$', 'm-explog')
def through(q, F, O):
    s, (x0, y0), w = clean(F[0]).split('=', 1)[1], pairs(F[1]), e(re.match(r'^f\((.*)\)$', clean(F[2]))[1]) if 'f(' in F[2] else None
    a = sp.Symbol('a', positive=True)
    if 'log' in s:
        b = sp.nsimplify(sp.N(x0 ** (1 / y0), 30), [sp.sqrt(2), sp.sqrt(3)])
        g, eqn = (lambda b_, v: sp.nsimplify(sp.N(sp.log(v, b_), 30), rational=True, tolerance=1e-15)), 'a^{%s}=%s' % (L(y0), L(x0))
    elif re.match(r'^a\^', s):
        b = sp.nsimplify(sp.root(y0, x0))
        g, eqn = (lambda b_, v: b_ ** v), 'a^{%s}=%s' % (L(x0), L(y0))
    else:  # power function x^a
        b = sp.nsimplify(sp.N(sp.log(y0, x0), 30), rational=True, tolerance=1e-15)
        g, eqn = (lambda b_, v: v ** b_), '%s^{a}=%s' % (L(x0), L(y0))
    ans = b if w is None else g(b, w)
    calc = '$%s\\Rightarrow a=%s$' % (eqn, L(b)) + ('' if w is None else ', $f(%s)=%s$' % (L(w), L(ans)))
    M = [(b, T('هذه قيمة $a$، والمطلوب $f(%s)$.' % (L(w) if w is not None else ''), 'That is $a$; the question asks for $f(%s)$.' % (L(w) if w is not None else ''), '这是$a$的值，所求为$f(%s)$。' % (L(w) if w is not None else ''))), (y0, T('هذه قيمة $y$ المعطاة عند $x=%s$.' % L(x0), 'That is the given $y$ at $x=%s$.' % L(x0), '这是$x=%s$时已知的$y$。' % L(x0))), (x0, T('هذا الإحداثي $x$ للنقطة المعطاة.', 'That is the $x$ of the given point.', '这是已知点的$x$坐标。'))]

    def chk(v):
        if w is not None and w == 1 and re.match(r'^a\^', s) and v > 0:
            return T('لو كانت $a=%s$ لكان $%s^{%s}=%s$ لا $%s$.' % (L(v), L(v), L(x0), L(v ** x0), L(y0)), 'With $a=%s$ we would get $%s^{%s}=%s$, not $%s$.' % (L(v), L(v), L(x0), L(v ** x0), L(y0)), '若$a=%s$，则$%s^{%s}=%s$，不等于$%s$。' % (L(v), L(v), L(x0), L(v ** x0), L(y0)))
        if v <= 0 and 'x' in s and re.match(r'^a\^', s):
            return T('$a^x$ موجبة دائمًا، فلا تكون سالبة أو صفرًا.', '$a^x$ is always positive.', '$a^x$恒为正。')
        return T('لا يطابق الحساب: %s.' % calc, 'It does not match the calculation: %s.' % calc, '与计算不符：%s。' % calc)
    return Num(ans, [z for z in M if not eq(z[0], ans)], chk, calc)


# ---------------------------------------------------------------- inequalities: the other forms
def ints(F0):
    conds = [Cond(z) for z in clean(F0).split(',\\ ')]
    S = solve(lambda v: all(c.at(v) for c in conds), sum([c.points() for c in conds], []))
    return conds, S, [sp.Integer(i) for i in range(-80, 81) if S.contains(i) == True]  # noqa: E712


@on(r'^Find all integer solutions of §\.$')
def intsol(q, F, O):
    conds, S, I = ints(F[0])
    V = [list(sset(o)) for o in O]

    def why(i):
        x = next((v for v in sorted(V[i]) if v not in I), None)
        if x is not None:
            c = next(c for c in conds if not c.at(x))
            return T('تضم $%s$ خطأً: الشرط $%s$ يصير $%s$.' % (L(x), c.s, c.says(x)), 'It wrongly includes $%s$: the condition $%s$ becomes $%s$.' % (L(x), c.s, c.says(x)), '误含$%s$：条件$%s$变为$%s$。' % (L(x), c.s, c.says(x)))
        x = next(v for v in I if v not in V[i])
        return T('تنقصها $%s$، وهي تحقق كل الشروط؛ فالحل $%s$.' % (L(x), LS(S)), '$%s$ is missing although it meets every condition; the solution set is $%s$.' % (L(x), LS(S)), '缺少$%s$，它满足所有条件；解集为$%s$。' % (L(x), LS(S)))
    return [sorted(v) == I for v in V], why


@on(r'^(Find the greatest integer solution of|Find the sum of all integer solutions of|How many integer solutions does the system) §( have)?[.?]$')
def intnum(q, F, O):
    conds, S, I = ints(F[0])
    k = 'g' if 'greatest' in q['stem'] else 's' if 'sum' in q['stem'] else 'n'
    a = I[-1] if k == 'g' else sum(I) if k == 's' else sp.Integer(len(I))
    lst = '$%s$: $%s$' % (LS(S), ','.join(L(v) for v in I))
    if k == 'g':
        lst = '$%s$' % LS(S)

    def chk(v):
        if k == 'g' and v.is_integer:
            c = next((c for c in conds if not c.at(v)), None)
            if c:
                return T('$%s$ ليس حلًا: $%s$ يصير $%s$.' % (L(v), c.s, c.says(v)), '$%s$ is not a solution: $%s$ becomes $%s$.' % (L(v), c.s, c.says(v)), '$%s$不是解：$%s$变为$%s$。' % (L(v), c.s, c.says(v)))
            return T('$%s$ حل، لكن $%s$ حل أكبر منه.' % (L(v), L(a)), '$%s$ is a solution, but $%s$ is a larger one.' % (L(v), L(a)), '$%s$是解，但$%s$更大。' % (L(v), L(a)))
        if k == 'n':
            d = v - a
            return T('العدّ %s بمقدار $%s$. الأعداد الصحيحة في %s.' % ('زائد' if d > 0 else 'ناقص', L(abs(d)), lst), 'The count is %s by $%s$. The integers in %s.' % ('too high' if d > 0 else 'too low', L(abs(d)), lst), '%s了$%s$个。整数解：%s。' % ('多数' if d > 0 else '漏数', L(abs(d)), lst))
        for z, t in ((I[-1] + 1, T('جُمع $%s$ أيضًا وهو خارج الحل.' % L(I[-1] + 1), '$%s$ was added too, but it is outside the solution.' % L(I[-1] + 1), '多加了不在解集内的$%s$。' % L(I[-1] + 1))),):
            if v == a + z:
                return J(t, T('الأعداد: %s.' % lst, 'The integers: %s.' % lst, '整数解：%s。' % lst))
        for z in I:
            if z != 0 and v == a - z:
                return J(T('نُسي العدد $%s$.' % L(z), '$%s$ was left out.' % L(z), '漏了$%s$。' % L(z)), T('الأعداد: %s.' % lst, 'The integers: %s.' % lst, '整数解：%s。' % lst))
        if v == len(I):
            return T('هذا عدد الحلول، والمطلوب مجموعها.', 'That is how many there are; their sum is asked.', '这是解的个数，所求是它们的和。')
        return T('المجموع لا يطابق الأعداد %s.' % lst, 'The sum does not match the integers %s.' % lst, '与整数解的和不符：%s。' % lst)
    return Num(a, [], chk)


@on(r'^For §, find the minimum of §\.$')
def amgm(q, F, O):
    f = e(clean(F[1]).split('=', 1)[1])
    k = re.match(r'^(\d*)x\+\\frac\{(\d+)\}\{x-(\d+)\}$', clean(F[1]).split('=', 1)[1])
    p, c, h = sp.Integer(k[1] or 1), sp.Integer(k[2]), sp.Integer(k[3])
    a = 2 * sp.sqrt(p * c) + p * h
    ps = '' if p == 1 else L(p)
    calc = '$%s(x-%s)+\\frac{%s}{x-%s}+%s\\ge 2\\sqrt{%s}+%s=%s$' % (ps, h, c, h, L(p * h), L(p * c), L(p * h), L(a))
    M = [(2 * sp.sqrt(p * c), T('نُسي الحد الثابت $%s$ الذي يبقى بعد كتابة $x$ على صورة $(x-%s)$.' % (L(p * h), h), 'The constant $%s$ left after writing $x$ as $(x-%s)$ was forgotten.' % (L(p * h), h), '漏了把$x$写成$(x-%s)$后剩下的常数$%s$。' % (h, L(p * h)))), (2 * sp.sqrt(p * c) - p * h, T('طُرح الثابت بدل جمعه.', 'The constant was subtracted instead of added.', '常数应加却减了。'))]

    def chk(v):
        if v < a:
            return T('أصغر من أقل قيمة ممكنة: %s.' % calc, 'It is below the smallest possible value: %s.' % calc, '小于最小可能值：%s。' % calc)
        return T('الدالة تصل إلى قيمة أصغر: %s.' % calc, 'The function reaches a smaller value: %s.' % calc, '函数能取到更小的值：%s。' % calc)
    return Num(a, [z for z in M if not eq(z[0], a)], chk, calc)


@on(r'^Given § and §, find the range of §\.$', 'm-ineq')
def rng(q, F, O):
    a, b = sp.symbols('a b', real=True)
    lo, hi = {}, {}
    for z, s in zip(F[:2], (a, b)):
        k = Cond(z)
        lo[s], hi[s] = k.p[0], k.p[2]
    f = e(F[2])
    ca, cb = f.coeff(a), f.coeff(b)
    mn = sum(c * (lo[s] if c > 0 else hi[s]) for c, s in ((ca, a), (cb, b)))
    mx = sum(c * (hi[s] if c > 0 else lo[s]) for c, s in ((ca, a), (cb, b)))
    ll, hh = f.subs(lo), f.subs(hi)
    cs = [Cond(o) for o in O]
    V = [(c.p[0], c.p[2], c.o[0]) for c in cs]
    calc = '$%s<%s<%s$' % (L(mn), clean(F[2]), L(mx))
    at = lambda c, up: L(hi[a] if up == (ca > 0) else lo[a])  # noqa: E731
    ex = '$a\\to %s,\\ b\\to %s$' % (at(0, False), L(lo[b] if cb > 0 else hi[b]))
    ex2 = '$a\\to %s,\\ b\\to %s$' % (at(0, True), L(hi[b] if cb > 0 else lo[b]))

    def why(i):
        x, y, o = V[i]
        if (x, y) == (mn, mx):
            return T('الأطراف غير مشمولة في المعطيات، فلا تُستعمل $\\le$.', 'The ends are not included in the data, so $\\le$ is wrong.', '已知条件不含端点，不能用$\\le$。')
        if (x, y) == (ll, hh) or (x, y) == (hh, ll):
            return T('عُوِّضت القيمتان الصغريان معًا والكبريان معًا؛ عند الطرح تأتي أصغر قيمة من %s.' % ex, 'The two lower ends and the two upper ends were combined; with a subtraction the smallest value comes from %s.' % ex, '把两个下界、两个上界分别代入；相减时最小值来自%s。' % ex)
        if x == mn:
            return T('الحد الأدنى صحيح، أما الأعلى فمن %s: $%s$.' % (ex2, L(mx)), 'The lower end is right; the upper one comes from %s: $%s$.' % (ex2, L(mx)), '下界正确；上界来自%s：$%s$。' % (ex2, L(mx)))
        if y == mx:
            return T('الحد الأعلى صحيح، أما الأدنى فمن %s: $%s$.' % (ex, L(mn)), 'The upper end is right; the lower one comes from %s: $%s$.' % (ex, L(mn)), '上界正确；下界来自%s：$%s$。' % (ex, L(mn)))
        return T('الطرفان من %s و%s: %s.' % (ex, ex2, calc), 'The ends come from %s and %s: %s.' % (ex, ex2, calc), '两端来自%s和%s：%s。' % (ex, ex2, calc))
    return [(x, y) == (mn, mx) and o == '<' for x, y, o in V], why


@on(r'^The equation § has two distinct real roots\. Find the range of §\.$')
def disc(q, F, O):
    s = sp.Symbol(F[1].strip(), real=True)
    f = e(clean(F[0]).split('=')[0])
    D = sp.expand(sp.discriminant(f, X))
    b = sp.solve(D, s)[0]
    S = sp.Interval.open(-OO, b) if D.subs(s, b - 1) > 0 else sp.Interval.open(b, OO)
    V = []
    for o in O:
        k = Cond(clean(o).replace(F[1].strip(), 'x'))
        V.append(k.set())

    def why(i):
        v = witness(V[i], S)
        if v is None:
            v = witness(S, V[i])
            return T('يفقد $%s=%s$، وعندها $\\Delta=%s>0$.' % (F[1], L(v), L(D.subs(s, v))), 'It loses $%s=%s$, where $\\Delta=%s>0$.' % (F[1], L(v), L(D.subs(s, v))), '漏掉$%s=%s$，此时$\\Delta=%s>0$。' % (F[1], L(v), L(D.subs(s, v))))
        d = D.subs(s, v)
        z = T('أي جذران متساويان', 'which means equal roots', '即两根相等') if d == 0 else T('أي لا جذور حقيقية', 'which means no real roots', '即无实根')
        return T('يسمح بـ $%s=%s$، وعندها $\\Delta=%s$، %s.' % (F[1], L(v), L(d), z['ar']), 'It allows $%s=%s$, where $\\Delta=%s$, %s.' % (F[1], L(v), L(d), z['en']), '它允许$%s=%s$，此时$\\Delta=%s$，%s。' % (F[1], L(v), L(d), z['zh']))
    return [same(S, v) for v in V], why


@on(r'^The solution set of § \(in §\) is empty\. Find the range of §\.$')
def empty(q, F, O):
    a = sp.Symbol('a', real=True)
    f = e(clean(F[0]).split('\\le')[0])
    D = sp.expand(f.coeff(X, 1) ** 2 - 4 * f.coeff(X, 2) * f.coeff(X, 0))
    top = max(sp.solve(D, a))
    S = sp.Interval(0, top, False, True)
    V = [Cond(clean(o).replace('a', 'x')).set() for o in O]

    def why(i):
        v = witness(V[i], S)
        if v is None:
            return T('يستبعد $a=0$، وعندها تصير المتباينة $1\\le0$ ولا حل لها، فيجب ضمها.', 'It leaves out $a=0$; then the inequality is $1\\le0$, which has no solution, so $a=0$ belongs.', '漏掉$a=0$：此时不等式为$1\\le0$，无解，应包含。')
        if v == top:
            return T('عند $a=%s$ نجد $\\Delta=0$، فللمتباينة حل واحد.' % L(top), 'At $a=%s$ we get $\\Delta=0$, so there is one solution.' % L(top), '当$a=%s$时$\\Delta=0$，不等式有一个解。' % L(top))
        if v < 0:
            return T('عند $a<0$ يفتح القطع لأسفل، فتوجد حلول.', 'For $a<0$ the parabola opens downwards, so there are solutions.', '当$a<0$时抛物线开口向下，必有解。')
        return T('عند $a=%s$ نجد $\\Delta=%s>0$، فتوجد حلول.' % (L(v), L(D.subs(a, v))), 'At $a=%s$ we get $\\Delta=%s>0$, so there are solutions.' % (L(v), L(D.subs(a, v))), '当$a=%s$时$\\Delta=%s>0$，不等式有解。' % (L(v), L(D.subs(a, v))))
    return [same(S, v) for v in V], why


@on(r'^The solution set of § is §\. Find §\.$')
def coefs(q, F, O):
    a, b = sp.symbols('a b', real=True)
    f = e(re.split(r'\\le|\\ge|<|>', clean(F[0]))[0])
    I = sset(F[1])
    s = sp.solve([f.subs(X, I.start), f.subs(X, I.end)], [a, b], dict=True)[0]
    A, B = s[a], s[b]
    calc = '$a=%s,\\ b=%s,\\ ab=%s$' % (L(A), L(B), L(A * B))
    M = [(A + B, T('هذا $a+b$.', 'That is $a+b$.', '这是$a+b$。')), (B, T('هذه قيمة $b$ وحدها.', 'That is $b$ alone.', '这只是$b$。')), (A, T('هذه قيمة $a$ وحدها.', 'That is $a$ alone.', '这只是$a$。'))]
    return Num(A * B, [z for z in M if not eq(z[0], A * B)], calc=calc)


# ---------------------------------------------------------------- vectors
def vec(s):
    return pairs(clean(s).split('=', 1)[1] if '=' in s else s)


VA, VB = sp.symbols('va vb')


def comb(s):
    s = clean(s).replace('\\vec{a}', 'A').replace('\\vec{b}', 'B')
    r = {'A': 0, 'B': 0}
    for sg, n, k in re.findall(r'([+-]?)(\d*)([AB])', s):
        r[k] += (-1 if sg == '-' else 1) * int(n or 1)
    return r['A'], r['B']


@on(r'^§, §\. Find §\.$', 'm-vec')
def vecop(q, F, O):
    w = clean(F[2])
    if 'overrightarrow{AB}' in w:
        A, B = pairs(F[0]), pairs(F[1])
        d = (B[0] - A[0], B[1] - A[1])
        V = [tuple(pairs(o)) for o in O]
        calc = '$\\overrightarrow{AB}=B-A=%s$' % P(d)

        def why(i):
            if V[i] == (-d[0], -d[1]):
                return T('هذا $\\overrightarrow{BA}$: طُرحت النهاية من البداية.', 'That is $\\overrightarrow{BA}$: the end was subtracted from the start.', '这是$\\overrightarrow{BA}$：用起点减终点了。')
            if V[i] == (A[0] + B[0], A[1] + B[1]):
                return J(T('جُمع الإحداثيان بدل الطرح.', 'The coordinates were added instead of subtracted.', '坐标应相减却相加了。'), T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc))
            if V[i] == (d[1], d[0]) or V[i] == (-d[1], -d[0]):
                return J(T('بُدّل موضعا الإحداثيين.', 'The two coordinates were swapped.', '两个坐标的位置换了。'), T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc))
            return T('لا يطابق %s.' % calc, 'It does not match %s.' % calc, '与%s不符。' % calc)
        return [v == d for v in V], why
    a, b = vec(F[0]), vec(F[1])
    if '\\cdot' in w:
        r = a[0] * b[0] + a[1] * b[1]
        calc = '$%s\\cdot%s+%s\\cdot%s=%s$' % tuple([z if not z.startswith('-') else '(' + z + ')' for z in (L(a[0]), L(b[0]), L(a[1]), L(b[1]))] + [L(r)])
        M = [(a[0] * b[0] - a[1] * b[1], T('طُرح الجزء الثاني بدل جمعه.', 'The second product was subtracted instead of added.', '第二个乘积应加却减了。')), (a[0] * b[1] - a[1] * b[0], T('ضُربت الإحداثيات بالتقاطع.', 'The coordinates were multiplied crosswise.', '坐标交叉相乘了。')), (a[0] * b[1] + a[1] * b[0], T('ضُربت الإحداثيات بالتقاطع.', 'The coordinates were multiplied crosswise.', '坐标交叉相乘了。')), (-a[0] * b[0] + a[1] * b[1], T('أُهملت إشارة $%s$.' % L(a[0] * b[0]), 'The sign of $%s$ was lost.' % L(a[0] * b[0]), '丢了$%s$的符号。' % L(a[0] * b[0]))), (abs(a[0] * b[0]) + abs(a[1] * b[1]), T('أُهملت الإشارات السالبة.', 'The minus signs were ignored.', '忽略了负号。'))]
        return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)
    p, r = comb(w)
    d = (p * a[0] + r * b[0], p * a[1] + r * b[1])
    V = [tuple(pairs(o)) for o in O]
    ex = '$x: %d\\cdot%s%+d\\cdot%s=%s$' % (p, L(a[0]) if a[0] >= 0 else P1(a[0]), r, L(b[0]) if b[0] >= 0 else P1(b[0]), L(d[0]))
    ey = '$y: %d\\cdot%s%+d\\cdot%s=%s$' % (p, L(a[1]) if a[1] >= 0 else P1(a[1]), r, L(b[1]) if b[1] >= 0 else P1(b[1]), L(d[1]))

    def why(i):
        x, y = V[i]
        if (x, y) == (p * a[0] - r * b[0], p * a[1] - r * b[1]):
            t = T('عُكست إشارة الحد الثاني.', 'The sign of the second term was reversed.', '第二项的符号反了。')
        elif (x, y) == ((1 if p > 0 else -1) * a[0] + (1 if r > 0 else -1) * b[0], (1 if p > 0 else -1) * a[1] + (1 if r > 0 else -1) * b[1]):
            t = T('أُهملت المعاملات.', 'The multipliers were ignored.', '忽略了系数。')
        elif (x, y) == (a[0] + r * b[0], a[1] + r * b[1]) or (x, y) == (p * a[0] + (1 if r > 0 else -1) * b[0], p * a[1] + (1 if r > 0 else -1) * b[1]):
            t = T('نُسي أحد المعاملين.', 'One of the multipliers was forgotten.', '漏乘了一个系数。')
        elif x == d[0]:
            return T('الإحداثي الأول صحيح، والثاني خاطئ: %s.' % ey, 'The first coordinate is right, the second is not: %s.' % ey, '第一个坐标对，第二个错：%s。' % ey)
        elif y == d[1]:
            return T('الإحداثي الثاني صحيح، والأول خاطئ: %s.' % ex, 'The second coordinate is right, the first is not: %s.' % ex, '第二个坐标对，第一个错：%s。' % ex)
        elif (x, y) == (d[1], d[0]):
            t = T('بُدّل موضعا الإحداثيين.', 'The two coordinates were swapped.', '两个坐标的位置换了。')
        else:
            t = None
        return J(t, T('الصحيح: %s، %s.' % (ex, ey), 'Correct: %s, %s.' % (ex, ey), '正确：%s，%s。' % (ex, ey)))
    return [v == d for v in V], why


def P1(v):
    return '(' + L(v) + ')'


@on(r'^§, § and §\. Find §\.$', 'm-vec')
def vecpar(q, F, O):
    c = clean(F[2])
    s = sp.Symbol(F[3].strip(), real=True) if 'over' not in F[3] else None
    if s is None:
        A, B, C = pairs(F[0]), pairs(F[1]), pairs(c.split('=')[1])
        AB = (B[0] - A[0], B[1] - A[1])
        D = (C[0] - AB[0], C[1] - AB[1])
        V = [tuple(pairs(o)) for o in O]
        calc = '$\\overrightarrow{BC}=\\overrightarrow{AC}-\\overrightarrow{AB}=%s-%s=%s$' % (P(C), P(AB), P(D))

        def why(i):
            t = None
            if V[i] == (-D[0], -D[1]):
                t = T('الاتجاه معكوس: هذا $\\overrightarrow{CB}$.', 'The direction is reversed: that is $\\overrightarrow{CB}$.', '方向反了：这是$\\overrightarrow{CB}$。')
            elif V[i] == tuple(C):
                t = T('هذا $\\overrightarrow{AC}$ نفسه.', 'That is $\\overrightarrow{AC}$ itself.', '这就是$\\overrightarrow{AC}$。')
            elif V[i] == (C[0] + AB[0], C[1] + AB[1]):
                t = T('جُمع $\\overrightarrow{AB}$ بدل طرحه.', '$\\overrightarrow{AB}$ was added instead of subtracted.', '$\\overrightarrow{AB}$应减却加了。')
            return J(t, T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc))
        return [v == D for v in V], why
    if 'AC' in c:
        A, B = pairs(F[0]), pairs(F[1])
        k = e(re.search(r'=(.*?)\\overrightarrow\{AB\}', c)[1] or '1')
        AB = (B[0] - A[0], B[1] - A[1])
        C = (A[0] + k * AB[0], A[1] + k * AB[1])
        V = [tuple(pairs(o)) for o in O]
        calc = '$C=A+%s\\overrightarrow{AB}=%s+%s%s=%s$' % (L(k), P(A), L(k), P(AB), P(C))

        def why(i):
            t = None
            if V[i] == (k * AB[0], k * AB[1]):
                t = T('هذا المتجه $\\overrightarrow{AC}$، ونُسيت إضافة $A$.', 'That is the vector $\\overrightarrow{AC}$; $A$ was not added.', '这是向量$\\overrightarrow{AC}$，忘了加上$A$。')
            elif V[i] == (B[0] + k * AB[0], B[1] + k * AB[1]):
                t = T('بُدئ من $B$ بدل $A$.', 'It starts from $B$ instead of $A$.', '从$B$而不是$A$出发了。')
            elif V[i] == (k * B[0], k * B[1]):
                t = T('ضُربت إحداثيات $B$ مباشرة.', 'The coordinates of $B$ were multiplied directly.', '直接乘了$B$的坐标。')
            return J(t, T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc))
        return [v == C for v in V], why
    a, b = vec(F[0]), vec(F[1])
    par = 'parallel' in c
    u, v = a, b
    if '+' in c:
        u = (a[0] + b[0], a[1] + b[1])
    elif re.search(r'a\}\s*-', c):
        u = (a[0] - b[0], a[1] - b[1])
    ex = u[0] * v[1] - u[1] * v[0] if par else u[0] * v[0] + u[1] * v[1]
    r = sp.solve(ex, s)[0]
    other = sp.solve(u[0] * v[0] + u[1] * v[1] if par else u[0] * v[1] - u[1] * v[0], s)
    cond = '$%s=0\\Rightarrow %s=%s$' % (L(sp.expand(ex)), s, L(r))
    M = [(z, T('هذا من شرط %s، والمطلوب %s.' % (('التعامد', 'التوازي') if par else ('التوازي', 'التعامد')), 'That comes from the condition for %s vectors; here they are %s.' % (('perpendicular', 'parallel') if par else ('parallel', 'perpendicular')), '用了%s的条件，这里是%s。' % (('垂直', '平行') if par else ('平行', '垂直')))) for z in other]

    def chk(z):
        d = ex.subs(s, z)
        n = ('الضرب التقاطعي', 'the cross difference', '交叉积之差') if par else ('الضرب النقطي', 'the dot product', '数量积')
        h = SIGN if eq(z, -r) else UPSD if z != 0 and r != 0 and eq(z * r, 1) else None
        return J(h, T('عند $%s=%s$ يكون %s $%s$ لا $0$.' % (s, L(z), n[0], L(d)), 'With $%s=%s$ %s is $%s$, not $0$.' % (s, L(z), n[1], L(d)), '当$%s=%s$时，%s为$%s$，不为$0$。' % (s, L(z), n[2], L(d))))
    z = Num(r, [w for w in M if not eq(w[0], r)], chk, cond)
    z.first = chk
    old = z.why
    z.why = lambda v_: next((J(t, T('الصحيح: %s.' % cond, 'Correct: %s.' % cond, '正确：%s。' % cond)) for w, t in z.mist if eq(w, v_)), None) or chk(v_)
    del old
    return z


ANG = {0: 1}


@on(r'^§, §, and the angle between them is §\. Find §\.$')
def dotang(q, F, O):
    n = [clean(z).split('=', 1) for z in F[:2]]
    t = e(F[2])
    d = {k.replace(' ', ''): e(v) for k, v in n}
    if clean(F[3]).replace(' ', '') == '|\\vec{b}|':
        a, dt = d['|\\vec{a}|'], d['\\vec{a}\\cdot\\vec{b}']
        r = dt / (a * sp.cos(t))
        calc = '$|\\vec{b}|=\\frac{%s}{%s\\cdot %s}=%s$' % (L(dt), L(a), L(sp.cos(t)), L(r))
        M = [(dt / a, T('نُسي $\\cos$ الزاوية.', 'The cosine of the angle was left out.', '漏了夹角的余弦。')), (dt * sp.cos(t) / a, T('ضُرب في $\\cos$ بدل القسمة عليه.', 'It was multiplied by the cosine instead of divided.', '应除以余弦却乘了。')), (dt, T('هذا الضرب النقطي نفسه.', 'That is the dot product itself.', '这就是数量积。'))]
    else:
        a, b = d['|\\vec{a}|'], d['|\\vec{b}|']
        r = a * b * sp.cos(t)
        calc = '$%s\\cdot %s\\cdot %s=%s$' % (L(a), L(b), L(sp.cos(t)) if sp.cos(t) >= 0 else P1(sp.cos(t)), L(r))
        M = [(a * b, T('نُسي $\\cos$ الزاوية.', 'The cosine of the angle was left out.', '漏了夹角的余弦。')), (a * b * sp.sin(t), T('استُعمل $\\sin$ بدل $\\cos$.', 'Sine was used instead of cosine.', '用了正弦而不是余弦。'))]
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^The angle between § and § is §, §, §\. Find §\.$')
def dotang2(q, F, O):
    return dotang(q, [F[3], F[4], F[2], F[5]], O)


@on(r'^(§, §, §\. Find the angle between § and §|Find the angle between § and §)\.$')
def angle(q, F, O):
    if len(F) == 5:
        g = [e(clean(z).split('=', 1)[1]) for z in F[:3]]
        c = g[2] / g[0] / g[1]
        calc = '$\\cos\\theta=\\frac{%s}{%s\\cdot %s}=%s$' % (L(g[2]), L(g[0]), L(g[1]), L(c))
    else:
        a, b = vec(F[0]), vec(F[1])
        na, nb = sp.sqrt(a[0] ** 2 + a[1] ** 2), sp.sqrt(b[0] ** 2 + b[1] ** 2)
        c = sp.simplify((a[0] * b[0] + a[1] * b[1]) / na / nb)
        calc = '$\\cos\\theta=\\frac{%s}{%s\\cdot %s}=%s$' % (L(a[0] * b[0] + a[1] * b[1]), L(na), L(nb), L(c))
    r = sp.acos(c)

    def chk(v):
        return T('جيب تمام هذه الزاوية $%s$، والمطلوب %s.' % (L(sp.cos(v)), calc), 'The cosine of that angle is $%s$, but we need %s.' % (L(sp.cos(v)), calc), '该角的余弦为$%s$，而应有%s。' % (L(sp.cos(v)), calc))
    return Num(r, [], chk)


def words(ok, d):
    """options in words: d(option text) → reason"""
    return ok, d


@on(r'^If §, then §$', 'm-vec')
def norm(q, F, O):
    k = e(clean(F[0]).split('=')[1])
    r = sp.sqrt(k)
    V = [o for o in O]

    def why(i):
        if '\\pm' in V[i]:
            return T('طول المتجه لا يكون سالبًا.', 'A length is never negative.', '向量的模不会是负数。')
        v = e(V[i])
        if eq(v, k):
            return T('هذا $|\\vec{a}|^2$؛ نُسي أخذ الجذر.', 'That is $|\\vec{a}|^2$; the root was not taken.', '这是$|\\vec{a}|^2$，忘记开方。')
        if eq(v, k ** 2):
            return T('رُبّع العدد بدل أخذ جذره.', 'The number was squared instead of taking its root.', '应开方却平方了。')
        return T('مربعه $%s$ لا $%s$.' % (L(v ** 2), L(k)), 'Its square is $%s$, not $%s$.' % (L(v ** 2), L(k)), '它的平方是$%s$，不是$%s$。' % (L(v ** 2), L(k)))
    return ['\\pm' not in o and eq(e(o), r) for o in V], why


@on(r'^In §, §, §, §\. Find §\.$', 'm-vec')
def tri3(q, F, O):
    d = {clean(z).split('=')[0].strip(): e(clean(z).split('=')[1]) for z in F[1:4]}
    s = lambda a, b: d.get(a + b, d.get(b + a))  # noqa: E731
    k = re.findall(r'\\overrightarrow\{(\w)(\w)\}', F[4])
    p, x, y = k[0][0], k[0][1], k[1][1]
    r = (s(p, x) ** 2 + s(p, y) ** 2 - s(x, y) ** 2) / 2
    calc = '$\\frac{%s^2+%s^2-%s^2}{2}=%s$' % (L(s(p, x)), L(s(p, y)), L(s(x, y)), L(r))
    M = [(s(p, x) * s(p, y), T('ضُرب الطولان ونُسي $\\cos %s$.' % p, 'The two lengths were multiplied and $\\cos %s$ was forgotten.' % p, '两边长相乘，漏了$\\cos %s$。' % p))]
    g = sorted(d.values())
    if g[0] ** 2 + g[1] ** 2 == g[2] ** 2:
        M.append((g[0] * g[1], T('ضُرب ضلعا القائمة، وليسا ضلعي الزاوية المطلوبة.', 'The two legs were multiplied; they are not the sides of this angle.', '乘的是两条直角边，不是该角的两边。')))
    for o_ in ((s(p, x) * s(x, y), 1), (s(p, y) * s(x, y), 1)):
        M.append((o_[0], T('استُعمل ضلع لا يخرج من $%s$.' % p, 'A side that does not start at $%s$ was used.' % p, '用了不从$%s$出发的边。' % p)))
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^In §, §\. The triangle is$')
def right(q, F, O):
    p = re.findall(r'\\overrightarrow\{(\w)(\w)\}', F[1])[0][0]
    if '<0' in clean(F[1]):
        d = {'eq': ('كل زاوية $60^{\\circ}$ وجيب تمامها موجب، والضرب هنا سالب.', 'Every angle is $60^{\\circ}$ with a positive cosine, but the product is negative.', '每个角为$60^{\\circ}$，余弦为正，而数量积为负。'), 'ri': ('الضرب السالب يعني زاوية $%s$ منفرجة، ولا تكون في المثلث زاوية قائمة معها.' % p, 'A negative product means angle $%s$ is obtuse, and then no angle can be a right angle.' % p, '数量积为负说明角$%s$为钝角，此时不可能再有直角。' % p), 'ac': ('المثلث الحاد جيوب تمام زواياه كلها موجبة، والضرب هنا سالب.', 'In an acute triangle all cosines are positive, but the product is negative.', '锐角三角形各角余弦都为正，而数量积为负。')}
        return [o.startswith('obt') for o in O], lambda i: T(*d[O[i][:2]])

    def why(i):
        o = O[i]
        if 'right' in o:
            z = o.replace('$', '').strip()[-1]
            return T('المتجهان يخرجان من $%s$، فالزاوية القائمة عند $%s$ لا عند $%s$.' % (p, p, z), 'Both vectors start at $%s$, so the right angle is at $%s$, not at $%s$.' % (p, p, z), '两个向量都从$%s$出发，直角在$%s$而不在$%s$。' % (p, p, z))
        k = ('متساوي الأضلاع: كل زاوية $60^{\\circ}$، فيكون الضرب موجبًا.', 'In an equilateral triangle every angle is $60^{\\circ}$, so the product would be positive.', '等边三角形每个角为$60^{\\circ}$，数量积为正。') if 'equi' in o else ('الزاوية المنفرجة تعطي ضربًا سالبًا، وهو هنا صفر.', 'An obtuse angle gives a negative product; here it is zero.', '钝角对应的数量积为负，这里为零。') if 'obt' in o else ('الزاوية الحادة تعطي ضربًا موجبًا، وهو هنا صفر.', 'An acute angle gives a positive product; here it is zero.', '锐角对应的数量积为正，这里为零。')
        return T(*k)
    return [o.replace('$', '').strip().endswith('right-angled at ' + p) for o in O], why


@on(r'^§$', 'm-vec')
def chain(q, F, O):
    s = clean(F[0]).rstrip('=').strip()
    t = [(sg == '-', a, b) for sg, a, b in re.findall(r'([+-]?)\s*\\overrightarrow\{(\w)(\w)\}', s)]
    t = [(b, a) if n else (a, b) for n, a, b in t]
    bal = {}
    for a, b in t:
        bal[a] = bal.get(a, 0) - 1
        bal[b] = bal.get(b, 0) + 1
    st, en_ = next((k for k, v in bal.items() if v < 0), None), next((k for k, v in bal.items() if v > 0), None)
    # follow the arrows
    path, left = [st], list(t)
    while left and any(a == path[-1] for a, b in left):
        z = next(z for z in left if z[0] == path[-1])
        left.remove(z)
        path.append(z[1])
    way = '$%s$' % '\\to '.join(path)

    def why(i):
        k = re.search(r'\\overrightarrow\{(\w)(\w)\}', O[i])
        if not k:
            return T('المسار %s لا يعود إلى بدايته، فالمجموع ليس صفرًا.' % way, 'The path %s does not return to its start, so the sum is not zero.' % way, '路径%s没有回到起点，和不为零向量。' % way)
        if (k[1], k[2]) == (en_, st):
            return T('الاتجاه معكوس؛ المسار %s.' % way, 'The direction is reversed; the path is %s.' % way, '方向反了；路径为%s。' % way)
        return T('المسار %s يبدأ من $%s$ وينتهي عند $%s$، لا $%s\\to %s$.' % (way, st, en_, k[1], k[2]), 'The path %s starts at $%s$ and ends at $%s$, not $%s\\to %s$.' % (way, st, en_, k[1], k[2]), '路径%s从$%s$到$%s$，不是$%s\\to %s$。' % (way, st, en_, k[1], k[2]))
    return [bool(re.search(r'\\overrightarrow\{%s%s\}' % (st, en_), o)) for o in O], why


@on(r'^§ and § are$', 'm-vec')
def rel(q, F, O):
    a, b = vec(F[0]), vec(F[1])
    cr, dt = a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]
    k = 'par' if cr == 0 else 'perp' if dt == 0 else 'neither'
    c1, c2 = '$%s\\cdot %s-%s\\cdot %s=%s$' % (L(a[0]), P1(b[1]), P1(a[1]), P1(b[0]), L(cr)), '$\\vec{a}\\cdot\\vec{b}=%s$' % L(dt)

    def kind(o):
        return 'par' if o.startswith('parallel') else 'perp' if o.startswith('perp') else 'eq' if o.startswith('equal') else 'neither'

    def why(i):
        z = kind(O[i])
        if z == 'perp':
            return T('التعامد يحتاج ضربًا نقطيًا صفرًا، وهنا %s.' % c2, 'Perpendicular vectors need a zero dot product, but %s.' % c2, '垂直要求数量积为零，而%s。' % c2)
        if z == 'par':
            return T('التوازي يحتاج فرق الضرب التقاطعي صفرًا، وهنا %s.' % c1, 'Parallel vectors need a zero cross difference, but %s.' % c1, '平行要求交叉积之差为零，而%s。' % c1)
        if z == 'eq':
            return T('الإحداثيات مختلفة، فالمتجهان غير متساويين.', 'The coordinates differ, so the vectors are not equal.', '坐标不同，两向量不相等。')
        return T('توجد علاقة: %s.' % (c1 if k == 'par' else c2), 'There is a relation: %s.' % (c1 if k == 'par' else c2), '它们有关系：%s。' % (c1 if k == 'par' else c2))
    return [kind(o) == k for o in O], why


@on(r'^§, §, §\. Find §\.$', 'm-vec')
def sumperp(q, F, O):
    a, b = [e(clean(z).split('=')[1]) for z in F[:2]]
    r = sp.sqrt(a ** 2 + b ** 2)
    M = [(a + b, T('جُمع الطولان، وهذا يصح فقط إذا كان المتجهان في الاتجاه نفسه.', 'The lengths were added; that is right only for the same direction.', '直接把模相加，只有同向时才成立。')), (abs(a - b), T('طُرح الطولان، وهذا للاتجاهين المتعاكسين.', 'The lengths were subtracted; that is for opposite directions.', '把模相减，那是反向的情形。')), (a ** 2 + b ** 2, T('نُسي أخذ الجذر.', 'The root was not taken.', '忘记开方。')), (sp.sqrt(abs(a ** 2 - b ** 2)), T('طُرح المربعان بدل جمعهما.', 'The squares were subtracted instead of added.', '平方应相加却相减了。')), (a * b, T('ضُرب الطولان.', 'The lengths were multiplied.', '把模相乘了。')), (sp.sqrt(a + b), T('لم يُربَّع الطولان.', 'The lengths were not squared.', '没有平方。'))]
    return Num(r, [z for z in M if not eq(z[0], r)], calc='$\\sqrt{%s^2+%s^2}=%s$' % (L(a), L(b), L(r)))


# ---------------------------------------------------------------- complex numbers
def c_(s):
    return sp.nsimplify(sp.expand(sp.simplify(e(s)), complex=True))


def LC(z):
    a, b = sp.re(z), sp.im(z)
    if b == 0:
        return L(a)
    t = ('' if abs(b) == 1 else L(abs(b))) + 'i'
    return ('-' if b < 0 else '') + t if a == 0 else L(a) + ('-' if b < 0 else '+') + t


def cwhy(r, v, calc, conj=False):
    a, b, x, y = sp.re(r), sp.im(r), sp.re(v), sp.im(v)
    if (x, y) == (a, -b) and b != 0:
        t = T('إشارة الجزء التخيلي معكوسة.', 'The sign of the imaginary part is reversed.', '虚部的符号反了。')
        if conj:
            t = T('هذا $z$ نفسه؛ المطلوب المرافق $\\bar{z}$.', 'That is $z$ itself; its conjugate $\\bar{z}$ is asked.', '这是$z$本身，所求是共轭$\\bar{z}$。')
    elif (x, y) == (-a, b) and a != 0:
        t = T('إشارة الجزء الحقيقي معكوسة.', 'The sign of the real part is reversed.', '实部的符号反了。')
    elif (x, y) == (-a, -b):
        t = T('الإشارتان معكوستان؛ تذكّر أن $i^2=-1$.', 'Both signs are reversed; remember $i^2=-1$.', '两个符号都反了；注意$i^2=-1$。')
    elif (x, y) in ((b, a), (-b, a), (b, -a), (-b, -a)):
        t = T('بُدّل الجزء الحقيقي والتخيلي.', 'The real and imaginary parts were swapped.', '实部与虚部弄反了。')
    elif x == a:
        t = T('الجزء الحقيقي صحيح، والتخيلي خاطئ.', 'The real part is right, the imaginary part is not.', '实部对，虚部错。')
    elif y == b:
        t = T('الجزء التخيلي صحيح، والحقيقي خاطئ.', 'The imaginary part is right, the real part is not.', '虚部对，实部错。')
    else:
        t = None
    return J(t, T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc))


@on(r'^Compute §\.$', 'm-cplx')
def ccomp(q, F, O):
    r, V = c_(F[0]), [c_(o) for o in O]
    s = clean(F[0])
    k = re.match(r'^\\frac\{([^{}]*)\}\{([^{}]*)\}$', s)
    calc = '$%s=%s$' % (s, LC(r))
    if k:
        n, d = c_(k[1]), c_(k[2])
        calc = '$\\frac{(%s)(%s)}{%s}=\\frac{%s}{%s}=%s$' % (LC(n), LC(sp.conjugate(d)), L(sp.expand(d * sp.conjugate(d))), LC(sp.expand(n * sp.conjugate(d))), L(sp.expand(d * sp.conjugate(d))), LC(r))
    k2 = re.match(r'^\((.*)\)\^2$', s)
    extra = {}
    if k2:
        z = c_(k2[1])
        a, b = sp.re(z), sp.im(z)
        calc = '$(%s)^2=%s%s%s=%s$' % (LC(z), L(a ** 2), ('%+d' % (2 * a * b)) + 'i', '-%s' % L(b ** 2), LC(r))
        extra = {a ** 2 + b ** 2 + 2 * a * b * sp.I: T('حُسب $i^2=1$ بدل $-1$.', '$i^2$ was taken as $1$ instead of $-1$.', '把$i^2$当成$1$而不是$-1$。'), a ** 2 + b ** 2: T('هذا مربع المقياس؛ نُسي الحد الأوسط.', 'That is the square of the modulus; the middle term is missing.', '这是模的平方，漏了中间项。'), a ** 2 - b ** 2: T('نُسي الحد الأوسط $2ab$.', 'The middle term $2ab$ is missing.', '漏了中间项$2ab$。')}

    def why(i):
        for z, t in extra.items():
            if sp.expand(z - V[i]) == 0 and sp.expand(z - r) != 0:
                return J(t, T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc))
        return cwhy(r, V[i], calc)
    return [sp.expand(v - r) == 0 for v in V], why


@on(r'^The point representing § lies in$')
def cquad(q, F, O):
    r = c_(F[0])
    V = [re.search(r'quadrant (\w+)', o)[1] for o in O]
    a, b = sp.re(r), sp.im(r)
    return [v == quad(a, b) for v in V], lambda i: J(T('الناتج $%s$.' % LC(r), 'The number equals $%s$.' % LC(r), '化简得$%s$。' % LC(r)), qwhy(V[i], a, b))


@on(r'^(If )?§[.,] ?([Ff]ind) §\.$', 'm-cplx')
def cfind(q, F, O):
    s, w = clean(F[0]), clean(F[1])
    x, y = sp.symbols('xr yr', real=True)
    z = x + sp.I * y
    l, r_ = s.split('=')

    def sb(t):
        t = t.replace('\\bar{z}', 'w')
        f = e(t)
        return f.subs({sp.Symbol('z', real=True): z, sp.Symbol('w', real=True): x - sp.I * y}) if hasattr(f, 'subs') else f
    d = sp.expand(sp.expand_complex(sb(l) - sb(r_)))
    so = sp.solve([sp.re(d), sp.im(d)], [x, y], dict=True)[0]
    zz = sp.simplify(so[x] + sp.I * so[y])
    if w == '|z|':
        r = sp.sqrt(sp.expand(so[x] ** 2 + so[y] ** 2))
        M = [(so[x] ** 2 + so[y] ** 2, T('نُسي أخذ الجذر.', 'The root was not taken.', '忘记开方。')), (abs(so[x]) + abs(so[y]), T('جُمع الجزآن بدل أخذ جذر مجموع مربعيهما.', 'The parts were added instead of taking the root of the sum of squares.', '把两部分直接相加，没有取平方和的根。'))]
        return Num(r, [k for k in M if not eq(k[0], r)], calc='$z=%s,\\ |z|=\\sqrt{%s}=%s$' % (LC(zz), L(sp.expand(so[x] ** 2 + so[y] ** 2)), L(r)))
    cj = '\\bar' in w
    r = sp.conjugate(zz) if cj else zz
    V = [c_(o) for o in O]
    calc = '$z=%s$' % LC(zz) + (', $\\bar{z}=%s$' % LC(r) if cj else '')
    return [sp.expand(v - r) == 0 for v in V], lambda i: cwhy(r, V[i], calc, cj)


@on(r'^§ and § (has equal real and imaginary parts|is purely imaginary)\. Find §\.$', 'm-cplx')
def cpar(q, F, O):
    a = sp.Symbol('a', real=True)
    z = sp.expand(sp.expand_complex(sp.simplify(e(F[1]))))
    re_, im_ = sp.simplify(sp.re(z)), sp.simplify(sp.im(z))
    im = 'purely' in q['stem']
    r = sp.solve(re_ if im else re_ - im_, a)[0]

    def chk(v):
        x, y = re_.subs(a, v), im_.subs(a, v)
        n = LC(x + sp.I * y)
        if im:
            return T('عند $a=%s$ يصير العدد $%s$، وجزؤه الحقيقي ليس صفرًا.' % (L(v), n), 'With $a=%s$ the number is $%s$; its real part is not zero.' % (L(v), n), '当$a=%s$时该数为$%s$，实部不为零。' % (L(v), n))
        return T('عند $a=%s$ يصير العدد $%s$، وجزآه غير متساويين.' % (L(v), n), 'With $a=%s$ the number is $%s$; its two parts are not equal.' % (L(v), n), '当$a=%s$时该数为$%s$，实部与虚部不相等。' % (L(v), n))
    n = Num(r, [], chk)
    n.why = chk
    return n


@on(r'^§ lies in quadrant (\w+)\. Find the range of §\.$')
def cquadr(q, F, O):
    s = clean(F[0]).split('=', 1)[1]
    k = re.match(r'^\((.*?)\)([+-])\((.*?)\)i$', s)
    a, b = k[1].replace('m', 'x'), k[3].replace('m', 'x')
    b = b if k[2] == '+' else '-(' + b + ')'
    Q_ = QD[re.search(r'quadrant (\w+)', q['stem'])[1]]
    ca, cb = Cond(a + ('>' if Q_[0] == '+' else '<') + '0'), Cond(b + ('>' if Q_[1] == '+' else '<') + '0')
    S = solve(lambda v: ca.at(v) and cb.at(v), ca.points() + cb.points())
    V = [Cond(clean(o).replace('m', 'x')).set() for o in O]
    A, B = e(a), e(b)

    def why(i):
        v = witness(V[i], S)
        if v is None:
            v = witness(S, V[i])
            return T('يفقد $m=%s$، وعندها $z=%s$ في الربع المطلوب.' % (L(v), LC(A.subs(X, v) + sp.I * B.subs(X, v))), 'It loses $m=%s$, where $z=%s$ is in the required quadrant.' % (L(v), LC(A.subs(X, v) + sp.I * B.subs(X, v))), '漏掉$m=%s$，此时$z=%s$在所求象限。' % (L(v), LC(A.subs(X, v) + sp.I * B.subs(X, v))))
        return T('عند $m=%s$ نجد $z=%s$، وليس في الربع المطلوب.' % (L(v), LC(A.subs(X, v) + sp.I * B.subs(X, v))), 'At $m=%s$ we get $z=%s$, which is not in the required quadrant.' % (L(v), LC(A.subs(X, v) + sp.I * B.subs(X, v))), '当$m=%s$时$z=%s$，不在所求象限。' % (L(v), LC(A.subs(X, v) + sp.I * B.subs(X, v))))
    return [same(S, v) for v in V], why


@on(r'^§ and §\. Find §\.$', 'm-cplx')
def cxy(q, F, O):
    x, y = sp.symbols('x y', real=True)
    l, r_ = clean(F[1]).split('=')
    d = sp.expand(e(l) - e(r_))
    s = sp.solve([sp.re(d), sp.im(d)], [x, y], dict=True)[0]
    w = sp.expand(s[x] ** 2 + s[y] ** 2)
    r = sp.sqrt(w)
    calc = '$x=%s,\\ y=%s,\\ \\sqrt{x^2+y^2}=%s$' % (L(s[x]), L(s[y]), L(r))
    M = [(w, T('نُسي أخذ الجذر.', 'The root was not taken.', '忘记开方。')), (s[x], T('هذه قيمة $x$ وحدها.', 'That is $x$ alone.', '这只是$x$。')), (s[y], T('هذه قيمة $y$ وحدها.', 'That is $y$ alone.', '这只是$y$。')), (abs(s[x]) + abs(s[y]), T('جُمعت القيمتان بدل جذر مجموع المربعين.', 'The two values were added instead of taking the root of the sum of squares.', '直接相加，没有取平方和的根。'))]
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^§ is purely imaginary\. Find §\.$')
def ctan(q, F, O):
    k = re.match(r'^z=\(\\sin\\theta-(.*?)\)\+\(\\cos\\theta-(.*?)\)i$', clean(F[0]))
    if k:
        s_, c_1 = e(k[1]), e(k[2])
        assert eq(c_1 ** 2 + s_ ** 2, 1)
        r = -s_ / c_1
        calc = '$\\sin\\theta=%s,\\ \\cos\\theta=%s,\\ \\tan\\theta=%s$' % (L(s_), L(-c_1), L(r))
        M = [(-r, T('أُخذ $\\cos\\theta=%s$، لكنه يجعل الجزء التخيلي صفرًا.' % L(c_1), '$\\cos\\theta=%s$ was used, but it makes the imaginary part zero.' % L(c_1), '取了$\\cos\\theta=%s$，但那会使虚部为零。' % L(c_1))), (1 / r, UPSD), (-1 / r, T('الكسر مقلوب والإشارة معكوسة.', 'The fraction is upside down and the sign is reversed.', '分数颠倒且符号反了。'))]
        return Num(r, M, calc=calc)
    k = re.match(r'^z=\(\\cos\\theta-(.*?)\)\+\(\\sin\\theta-(.*?)\)i$', clean(F[0]))
    c, s0 = e(k[1]), e(k[2])
    s = -s0
    assert eq(c ** 2 + s ** 2, 1)
    t = s / c
    r = (t - 1) / (1 + t)
    calc = '$\\cos\\theta=%s,\\ \\sin\\theta=%s,\\ \\tan\\theta=%s,\\ \\frac{\\tan\\theta-1}{1+\\tan\\theta}=%s$' % (L(c), L(s), L(t), L(r))
    M = [((-t - 1) / (1 - t), T('أُخذ $\\sin\\theta=%s$، لكنه يجعل الجزء التخيلي صفرًا.' % L(s0), '$\\sin\\theta=%s$ was used, but it makes the imaginary part zero.' % L(s0), '取了$\\sin\\theta=%s$，但那会使虚部为零。' % L(s0))), ((t + 1) / (1 - t), T('استُعمل قانون $\\tan(\\theta+\\frac{\\pi}{4})$.', 'The formula for $\\tan(\\theta+\\frac{\\pi}{4})$ was used.', '用了$\\tan(\\theta+\\frac{\\pi}{4})$的公式。')), (-(t + 1) / (1 - t), T('الكسر مقلوب والإشارة معكوسة.', 'The fraction is upside down and the sign is reversed.', '分数颠倒且符号反了。'))]
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


SUF = {'sufficient but not necessary': (1, 0), 'necessary but not sufficient': (0, 1), 'necessary and sufficient': (1, 1), 'neither': (0, 0)}


def suff(O, A, sufT, necT):
    """A=(sufficient?, necessary?) with a proof of each"""
    V = [SUF[o.strip()] for o in O]

    def why(i):
        out = []
        if V[i][0] != A[0]:
            out.append(sufT)
        if V[i][1] != A[1]:
            out.append(necT)
        return J(*out)
    return [v == A for v in V], why


@on(r'^§ is ___ for the lines § and § to be perpendicular\.$')
def sufperp(q, F, O):
    M_ = sp.Symbol('m', real=True)
    x, y = sp.symbols('x y', real=True)
    f, g = [e(clean(z).split('=')[0]) for z in F[1:3]]
    d = sp.expand(f.coeff(x) * g.coeff(x) + f.coeff(y) * g.coeff(y))
    r, m0 = sorted(sp.solve(d, M_)), e(clean(F[0]).split('=')[1])
    ok = m0 in r
    oth = [z for z in r if z != m0]
    eqn = '$%s=0\\Rightarrow m=%s$' % (L(d), '$ / $'.join(L(z) for z in r))
    s1 = T('الشرط كافٍ: عند $m=%s$ يتحقق $%s=0$.' % (L(m0), L(d)), 'It is sufficient: with $m=%s$ the condition $%s=0$ holds.' % (L(m0), L(d)), '它是充分的：$m=%s$时$%s=0$成立。' % (L(m0), L(d))) if ok else T('ليس كافيًا: عند $m=%s$ نجد $%s=%s$.' % (L(m0), L(d), L(d.subs(M_, m0))), 'It is not sufficient: with $m=%s$, $%s=%s$.' % (L(m0), L(d), L(d.subs(M_, m0))), '不充分：$m=%s$时$%s=%s$。' % (L(m0), L(d), L(d.subs(M_, m0))))
    s2 = T('ليس ضروريًا: $m=%s$ يجعلهما متعامدين أيضًا.' % L(oth[0]), 'It is not necessary: $m=%s$ also makes them perpendicular.' % L(oth[0]), '不必要：$m=%s$也使两直线垂直。' % L(oth[0])) if oth else T('ضروري: هذه القيمة الوحيدة، %s.' % eqn, 'It is necessary: this is the only value, %s.' % eqn, '必要：只有这一个值，%s。' % eqn)
    return suff(O, (int(ok), int(ok and not oth)), s1, s2)


@on(r'^§\. "§" is ___ for "§"\.$', 'm-cplx')
def sufab(q, F, O):
    k = re.match(r'^\(a\+bi\)\^2=(.*)$', clean(F[2]))
    w = c_(k[1])
    a, b = sp.symbols('a b', real=True)
    so = [(p[a], p[b]) for p in sp.solve([a ** 2 - b ** 2 - sp.re(w), 2 * a * b - sp.im(w)], [a, b], dict=True) if p[a].is_real and p[b].is_real]
    t = clean(F[1]).split('=')
    v = e(t[-1])
    g = {'a': v, 'b': v}
    ok = (v, v) in so
    oth = [p for p in so if p != (g['a'], g['b'])]
    s1 = T('الشرط كافٍ: $(%s)^2=%s$.' % (LC(v + v * sp.I), LC(w)), 'It is sufficient: $(%s)^2=%s$.' % (LC(v + v * sp.I), LC(w)), '充分：$(%s)^2=%s$。' % (LC(v + v * sp.I), LC(w)))
    s2 = T('ليس ضروريًا: $a=%s,\\ b=%s$ يحققها أيضًا.' % (L(oth[0][0]), L(oth[0][1])), 'It is not necessary: $a=%s,\\ b=%s$ works too.' % (L(oth[0][0]), L(oth[0][1])), '不必要：$a=%s,\\ b=%s$也成立。' % (L(oth[0][0]), L(oth[0][1])))
    return suff(O, (int(ok), int(ok and not oth)), s1, s2)
