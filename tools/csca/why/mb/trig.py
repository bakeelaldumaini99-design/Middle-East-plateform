"""trigonometry"""
from base import *  # noqa: F401,F403
from base import on, Cond, T, J, L, X, e, SIGN, UPSD, eq, Num, clean, sset
from more import pairs, P, QD, FLIP, quad, sufperp  # noqa: F401
from line import ln, slope
import re
import sympy as sp

A_ = sp.Symbol('\\alpha', real=True)
NM = {'sin': sp.sin, 'cos': sp.cos, 'tan': sp.tan}


def deg(s):
    """angle in degrees"""
    return sp.nsimplify(e(s) * 180 / sp.pi)


def D(v):
    return L(v) + '^{\\circ}'


def SA(v, d):
    """angle written as in the question: degrees or radians"""
    return D(v) if d else L(v * sp.pi / 180)


def q_of(v):
    r = v % 360
    return None if r % 90 == 0 else ['I', 'II', 'III', 'IV'][int(r // 90)]


def turns(v, d):
    r = v % 360
    k = (v - r) / 360
    if d:
        return '$%s=%s%s360^{\\circ}\\cdot %s$' % (D(v), D(r), '+' if k >= 0 else '-', L(abs(k)))
    return '$%s=%s%s2\\pi\\cdot %s$' % (L(v * sp.pi / 180), L(r * sp.pi / 180), '+' if k >= 0 else '-', L(abs(k)))


@on(r'^The terminal side of § lies in$')
def term(q, F, O):
    v, d = deg(F[0]), 'circ' in F[0]
    A = q_of(v)
    r = v % 360
    V = [re.search(r'quadrant (\w+)', o)[1] for o in O]
    rng = {'I': (0, 90), 'II': (90, 180), 'III': (180, 270), 'IV': (270, 360)}

    def why(i):
        a, b = rng[V[i]]
        t = turns(v, d)
        a, b = (D(a), D(b)) if d else (L(a * sp.pi / 180), L(b * sp.pi / 180))
        return T('%s، والزاوية $%s$ ليست بين $%s$ و$%s$.' % (t, SA(r, d), a, b), '%s, and $%s$ is not between $%s$ and $%s$.' % (t, SA(r, d), a, b), '%s，$%s$不在$%s$与$%s$之间。' % (t, SA(r, d), a, b))
    return [z == A for z in V], why


@on(r'^Find the angle in § with the same terminal side as §\.$')
def coterm(q, F, O):
    v, d = deg(F[1]), 'circ' in F[1]
    V = [deg(o) for o in O]
    r = v % 360

    def why(i):
        k = (v - V[i]) / (360)
        t = turns(v, d)
        return T('الفرق $%s$ ليس عددًا صحيحًا من الدورات الكاملة. %s.' % (SA(v - V[i], d), t), 'The difference $%s$ is not a whole number of full turns. %s.' % (SA(v - V[i], d), t), '相差$%s$，不是整数圈。%s。' % (SA(v - V[i], d), t))
    return [z == r for z in V], why


@on(r'^Convert § to (degrees|radians)\.$')
def conv(q, F, O):
    v = deg(F[0])
    dg = 'degrees' in q['stem']
    calc = '$%s\\cdot\\frac{180^{\\circ}}{\\pi}=%s$' % (clean(F[0]), D(v)) if dg else '$%s\\cdot\\frac{\\pi}{180}=%s$' % (L(v), L(v * sp.pi / 180))
    V = [deg(o) for o in O]

    def why(i):
        w = V[i]
        c = T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc)
        if w == -v:
            return J(SIGN, c)
        if w == 2 * v:
            return J(T('استُعمل $360$ بدل $180$.', '$360$ was used instead of $180$.', '用了$360$而不是$180$。') if dg else T('ضعف القيمة: قُسم على $90$ بدل $180$.', 'Twice the value: divided by $90$ instead of $180$.', '是两倍：除以了$90$而不是$180$。'), c)
        if 2 * w == v:
            return J(T('نصف القيمة.', 'Half of the value.', '只有一半。'), c)
        o = '$%s$ → $%s$' % (clean(O[i]).replace('^\\circ', '^{\\circ}'), L(w * sp.pi / 180) if dg else D(w))
        return J(T('هذه الزاوية تقابل $%s$ لا $%s$.' % ((L(w * sp.pi / 180), clean(F[0])) if dg else (D(w), D(v))), 'That angle is $%s$, not $%s$.' % ((L(w * sp.pi / 180), clean(F[0])) if dg else (D(w), D(v))), '该角为$%s$，不是$%s$。' % ((L(w * sp.pi / 180), clean(F[0])) if dg else (D(w), D(v)))), c)
    return [w == v for w in V], why


@on(r'^(A clock is set)')
def clock(q, F, O):
    s = q['q']['en']
    h = re.search(r'(\d+) hour', s)
    mi = int(h[1]) * 60 if h else 0
    mi += int(re.search(r'(\d+) minutes', s)[1])
    r = sp.Integer(-6 * mi if 'forward' in s else 6 * mi)
    calc = '$%d\\cdot 6^{\\circ}=%d^{\\circ}$' % (mi, 6 * mi)
    dr = T('العقرب يدور مع عقارب الساعة، فالزاوية سالبة.', 'The hand turns clockwise, so the angle is negative.', '分针顺时针转，角为负。') if r < 0 else T('العقرب يدور عكس عقارب الساعة، فالزاوية موجبة.', 'The hand turns anticlockwise, so the angle is positive.', '分针逆时针转，角为正。')
    n = Num(r, [], None)
    V = [deg(o) for o in O]

    def why(i):
        w = V[i]
        if w == -r:
            return J(dr, T('والمقدار %s.' % calc, 'The size is %s.' % calc, '大小为%s。' % calc))
        t = T('هذا عدد الدقائق وليس الزاوية.', 'That is the number of minutes, not the angle.', '这是分钟数，不是角度。') if abs(w) == mi else T('الدقيقة الواحدة تساوي $6^{\\circ}$.', 'One minute is $6^{\\circ}$.', '一分钟是$6^{\\circ}$。')
        return J(t, T('الصحيح: %s، والاتجاه %s.' % (calc, 'سالب' if r < 0 else 'موجب'), 'Correct: %s, %s direction.' % (calc, 'negative' if r < 0 else 'positive'), '正确：%s，方向为%s。' % (calc, '负' if r < 0 else '正')))
    return [w == r for w in V], why


@on(r'^A (§ )?central angle')
def arc(q, F, O):
    s = q['q']['en']
    if ' rad ' in s:
        t, l = e(F[0]), e(F[1])
    else:
        t, l = e(F[0]), sp.Integer(re.search(r'length (\d+) m', s)[1])
    r = l / t
    V = [e(clean(o).split('\\ \\text')[0]) for o in O]
    calc = '$r=\\frac{l}{\\theta}=\\frac{%s}{%s}=%s$' % (L(l), L(t), L(r))

    def why(i):
        v = V[i]
        c = T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc)
        if eq(v, t / l):
            return J(UPSD if t / l != t else T('هذه الزاوية بالراديان، وليست نصف القطر؛ الكسر مقلوب.', 'That is the angle in radians, not the radius; the fraction is upside down.', '这是弧度制的角，不是半径；分数颠倒了。'), c)
        if eq(v, t * l):
            return J(T('ضُرب بدل القسمة.', 'It was multiplied instead of divided.', '应除却乘了。'), c)
        if eq(v, l):
            return J(T('هذا طول القوس.', 'That is the arc length.', '这是弧长。'), c)
        if eq(v, l * 180 / (t * 180 / sp.pi)):
            return J(T('الزاوية لم تُحوَّل إلى راديان.', 'The angle was not changed to radians.', '角没有化成弧度。'), c)
        return J(T('الزاوية يجب أن تكون بالراديان: $1^{\\circ}=\\frac{\\pi}{180}$.', 'The angle must be in radians: $1^{\\circ}=\\frac{\\pi}{180}$.', '角必须用弧度：$1^{\\circ}=\\frac{\\pi}{180}$。'), c)
    return [eq(v, r) for v in V], why


# ---------------------------------------------------------------- values
def refer(fn, v, d):
    """how sin/cos/tan of an angle is found: quadrant and reference angle"""
    r = v % 360
    k = q_of(v)
    if k is None:
        return '$%s$ ⇒ $\\%s%s=%s$' % (SA(r, d), fn, SA(r, d), L(NM[fn](r * sp.pi / 180)))
    a = {'I': r, 'II': 180 - r, 'III': r - 180, 'IV': 360 - r}[k]
    sg = {'sin': '++--', 'cos': '+--+', 'tan': '+-+-'}[fn][['I', 'II', 'III', 'IV'].index(k)]
    if a == r:
        return ('$%s=%s%s360^{\\circ}\\cdot %s$, ' % (D(v), D(r), '+' if v > r else '-', L(abs(v - r) / 360)) if v != r and d else '') + '$\\%s%s=%s$' % (fn, SA(r, d), L(NM[fn](r * sp.pi / 180)))
    return '$\\%s%s=%s\\%s%s=%s$' % (fn, SA(r, d), '-' if sg == '-' else '', fn, SA(a, d), L(NM[fn](v * sp.pi / 180)))


@on(r'^Find §\.$', 'm-trig')
def val(q, F, O):
    fn, s = re.match(r'^\\(sin|cos|tan)\((.*)\)$', clean(F[0])).groups()
    v, d = deg(s), 'circ' in s
    r = sp.nsimplify(NM[fn](v * sp.pi / 180))
    k = q_of(v)
    calc = refer(fn, v, d)
    V = [e(o) for o in O]
    co = {'sin': 'cos', 'cos': 'sin'}.get(fn)

    def why(i):
        w = V[i]
        c = T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc)
        if eq(w, -r) and r != 0:
            if k:
                sg = ('موجب', 'positive', '正') if r > 0 else ('سالب', 'negative', '负')
                return J(T('المقدار صحيح والإشارة خاطئة: $\\%s$ %s في الربع %s.' % (fn, sg[0], k), 'The size is right but the sign is wrong: $\\%s$ is %s in quadrant %s.' % (fn, sg[1], k), '大小对，符号错：第%s象限中$\\%s$为%s。' % ({'I': '一', 'II': '二', 'III': '三', 'IV': '四'}[k], fn, sg[2])), c)
            return J(SIGN, c)
        if co:
            z = NM[co](v * sp.pi / 180)
            if eq(w, z) or eq(w, -z):
                return J(T('هذه قيمة $\\%s$%s، لا $\\%s$.' % (co, '' if eq(w, z) else ' بإشارة معكوسة', fn), 'That is the value of $\\%s$%s, not of $\\%s$.' % (co, '' if eq(w, z) else ' with the sign reversed', fn), '这是$\\%s$的值%s，不是$\\%s$。' % (co, '' if eq(w, z) else '（符号反了）', fn)), c)
        elif r != 0 and (eq(w * r, 1) or eq(w * r, -1)):
            return J(T('هذا المقلوب $\\frac{1}{\\tan}$%s.' % ('' if eq(w * r, 1) else ' بإشارة معكوسة'), 'That is the reciprocal $\\frac{1}{\\tan}$%s.' % ('' if eq(w * r, 1) else ' with the sign reversed'), '这是倒数$\\frac{1}{\\tan}$%s。' % ('' if eq(w * r, 1) else '（符号反了）')), c)
        return J(T('هذه قيمة زاوية أخرى من الجدول.', 'That value belongs to another angle of the table.', '这是表中另一个角的值。'), c)
    return [eq(w, r) for w in V], why


@on(r'^Find §\.$', 'm-trigid')
def val2(q, F, O):
    fn, s = re.match(r'^\\(sin|cos)\s*(.*)$', clean(F[0])).groups()
    v = deg(s)
    r = sp.simplify(NM[fn](v * sp.pi / 180))
    a, b = (45, 60) if v % 180 == 105 or True else (0, 0)
    dec = {285: ('\\cos 285^{\\circ}=\\cos 75^{\\circ}=\\cos(45^{\\circ}+30^{\\circ})', None), 105: ('\\sin 105^{\\circ}=\\sin(60^{\\circ}+45^{\\circ})', None)}[int(v)][0]
    calc = '$%s=%s$' % (dec, clean(O[q['a']]))
    V = [e(o) for o in O]
    co = {'sin': sp.cos, 'cos': sp.sin}[fn](v * sp.pi / 180)

    def why(i):
        w = V[i]
        c = T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc)
        sg = T('$\\%s$ موجب في هذا الربع.' % fn, '$\\%s$ is positive in this quadrant.' % fn, '该象限中$\\%s$为正。' % fn)
        if sp.N(w) < 0:
            return J(sg, c)
        return J(T('إشارة الجمع في القانون خاطئة: هذه قيمة $\\%s 15^{\\circ}$ أو $\\%s 75^{\\circ}$ الأخرى.' % (fn, fn), 'The sign inside the formula is wrong; this is the value for the other angle ($15^{\\circ}$ or $75^{\\circ}$).', '公式中间的符号错了，这是另一个角（$15^{\\circ}$或$75^{\\circ}$）的值。'), c)
    return [eq(w, r) for w in V], why


def parts(s):
    """every sin/cos/tan of a fixed angle in the text"""
    out = []
    for fn, p, a in re.findall(r'\\(sin|cos|tan)(\^2)?\s*(\((?:[^()]*)\)|-?\\frac\{[^{}]*\}\{[^{}]*\}|-?[\d.]+\^\\circ|\\pi|\d+)', clean(s)):
        out.append((fn, p, a))
    return out


@on(r'^Evaluate §\.$', 'm-trig')
def evt(q, F, O):
    s = clean(F[0])
    r = sp.nsimplify(sp.simplify(e(s)))
    pp = parts(s)
    vals_ = ',\\ '.join('\\%s%s=%s' % (fn, a.replace('^\\circ', '^{\\circ}') if a[0] in '(\\' else ' ' + a.replace('^\\circ', '^{\\circ}'), L(NM[fn](e(a.strip('()')))) ) for fn, p, a in pp)
    calc = '$%s$ ⇒ $%s$' % (vals_, L(r))
    M = []
    vv = [NM[fn](e(a.strip('()'))) for fn, p, a in pp]
    import itertools
    syms = sp.symbols('u0:%d' % len(pp))
    t, i = s, 0
    body = re.sub(r'\\(sin|cos|tan)(\^2)?\s*(\((?:[^()]*)\)|-?\\frac\{[^{}]*\}\{[^{}]*\}|-?[\d.]+\^\\circ|\\pi|\d+)', lambda k: '(u_%d)' % next(cnt) + (k[2] or ''), s) if False else None
    cnt = itertools.count()
    body = re.sub(r'\\(sin|cos|tan)(\^2)?\s*(\((?:[^()]*)\)|-?\\frac\{[^{}]*\}\{[^{}]*\}|-?[\d.]+\^\\circ|\\pi|\d+)', lambda k: '(u_%d)' % next(cnt) + (k[2] or ''), s)
    f = e(body)
    us = [sp.Symbol('u_%d' % i, real=True) for i in range(len(pp))]
    assert eq(f.subs(dict(zip(us, vv))), r)
    for i in range(len(pp)):
        w = list(vv)
        if w[i] != 0:
            w[i] = -w[i]
            nm = '\\%s%s' % (pp[i][0], pp[i][2].replace('^\\circ', '^{\\circ}') if pp[i][2][0] in '(\\' else ' ' + pp[i][2].replace('^\\circ', '^{\\circ}'))
            M.append((f.subs(dict(zip(us, w))), T('أُخذت $%s$ بإشارة خاطئة.' % nm, '$%s$ was taken with the wrong sign.' % nm, '$%s$的符号取错了。' % nm)))
    for i in range(len(pp)):
        w = list(vv)
        fn, p, a = pp[i]
        if fn in ('sin', 'cos'):
            w[i] = {'sin': sp.cos, 'cos': sp.sin}[fn](e(a.strip('()')))
            for z in (w[i], -w[i]):
                w[i] = z
                M.append((f.subs(dict(zip(us, w))), T('بُدّلت قيمتا $\\sin$ و$\\cos$ في أحد الحدود.', 'The values of sine and cosine were mixed up in one term.', '某一项弄混了正弦和余弦的值。')))
        else:
            w[i] = 1 / w[i]
            M.append((f.subs(dict(zip(us, w))), T('أُخذ مقلوب قيمة $\\tan$.', 'The reciprocal of the tangent was used.', '用了正切值的倒数。')))
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


ID = [
    (r'^\\cos(.+?)\\cos(.+?)\+\\sin(.+?)\\sin(.+?)$', 'cos', -1, '\\cos(A-B)'),
    (r'^\\cos(.+?)\\cos(.+?)-\\sin(.+?)\\sin(.+?)$', 'cos', 1, '\\cos(A+B)'),
    (r'^\\sin(.+?)\\cos(.+?)-\\cos(.+?)\\sin(.+?)$', 'sin', -1, '\\sin(A-B)'),
    (r'^\\sin(.+?)\\cos(.+?)\+\\cos(.+?)\\sin(.+?)$', 'sin', 1, '\\sin(A+B)'),
]


@on(r'^Evaluate §\.$', 'm-trigid')
def ident(q, F, O):
    s = clean(F[0]).replace(' ', '')
    r = sp.simplify(sp.nsimplify(e(re.sub(r'\^2([\d.]+)\^\\circ', r'^2(\1^\\circ)', s))))
    k = None
    M = []
    dd = lambda z: deg(z)  # noqa: E731
    for rx, fn, sg, nm in ID:
        k = re.match(rx, s)
        if k:
            a, b = dd(k[1]), dd(k[2])
            t = a + sg * b
            r2 = NM[fn](t * sp.pi / 180)
            calc = '$%s=\\%s %s=%s$' % (nm, fn, D(t) if t >= 0 else '(' + D(t) + ')', L(r2))
            t2 = a - sg * b
            M = [(NM[fn](t2 * sp.pi / 180), T('استُعمل $%s$ بدل $%s$.' % (nm.replace('+', '#').replace('-', '+').replace('#', '-'), nm), '$%s$ was used instead of $%s$.' % (nm.replace('+', '#').replace('-', '+').replace('#', '-'), nm), '用了$%s$而不是$%s$。' % (nm.replace('+', '#').replace('-', '+').replace('#', '-'), nm)))]
            o = {'sin': 'cos', 'cos': 'sin'}[fn]
            z = NM[o](t * sp.pi / 180)
            M += [(z, T('هذه $\\%s %s$، والقانون يعطي $\\%s$.' % (o, D(t), fn), 'That is $\\%s %s$, but the formula gives $\\%s$.' % (o, D(t), fn), '这是$\\%s %s$，而公式给出$\\%s$。' % (o, D(t), fn))), (-z, T('هذه $\\%s$ بإشارة معكوسة، والقانون يعطي $\\%s$.' % (o, fn), 'That is $\\%s$ with the sign reversed; the formula gives $\\%s$.' % (o, fn), '这是符号反了的$\\%s$，而公式给出$\\%s$。' % (o, fn)))]
            break
    if not k:
        for rx, fn, c, nm in ((r'^2\\sin(.+?)\\cos(.+?)$', 'sin', 1, '2\\sin A\\cos A=\\sin 2A'), (r'^\\sin(.+?)\\cos(.+?)$', 'sin', sp.Rational(1, 2), '\\sin A\\cos A=\\frac{1}{2}\\sin 2A'), (r'^\\cos\^2(.+?)-\\sin\^2(.+?)$', 'cos', 1, '\\cos^2A-\\sin^2A=\\cos 2A'), (r'^1-2\\sin\^2(.+?)$', 'cos', 1, '1-2\\sin^2A=\\cos 2A'), (r'^2\\cos\^2(.+?)-1$', 'cos', 1, '2\\cos^2A-1=\\cos 2A')):
            k = re.match(rx, s)
            if k:
                a = dd(k[1])
                r2 = c * NM[fn](2 * a * sp.pi / 180)
                calc = '$%s$، $2A=%s$ ⇒ $%s$' % (nm, D(2 * a), L(r2))
                o = {'sin': 'cos', 'cos': 'sin'}[fn]
                z = c * NM[o](2 * a * sp.pi / 180)
                if c != 1:
                    M += [(r2 * 2, T('نُسي العامل $\\frac{1}{2}$.', 'The factor $\\frac{1}{2}$ is missing.', '漏了系数$\\frac{1}{2}$。'))]
                    M += [(z, T('استُعمل $\\%s 2A$ بدل $\\%s 2A$.' % (o, fn), '$\\%s 2A$ was used instead of $\\%s 2A$.' % (o, fn), '用了$\\%s 2A$而不是$\\%s 2A$。' % (o, fn))), (sp.sqrt(3) / 2, T('هذه $\\sin 60^{\\circ}$، وهنا $2A=%s$.' % D(2 * a), 'That is $\\sin 60^{\\circ}$, but $2A=%s$.' % D(2 * a), '这是$\\sin 60^{\\circ}$，而$2A=%s$。' % D(2 * a)))]
                else:
                    M += [(z, T('استُعمل $\\%s 2A$ بدل $\\%s 2A$.' % (o, fn), '$\\%s 2A$ was used instead of $\\%s 2A$.' % (o, fn), '用了$\\%s 2A$而不是$\\%s 2A$。' % (o, fn))), (-z, T('استُعمل $\\%s 2A$ وبإشارة معكوسة.' % o, '$\\%s 2A$ was used, with the sign reversed.' % o, '用了$\\%s 2A$且符号反了。' % o))]
                break
    assert k and eq(r2, r), s
    n_ = Num(r, [z for z in M if not eq(z[0], r)], calc=calc)
    if '،' in calc:
        n_.tail = lambda v: T('الصحيح: %s.' % calc, 'Correct: %s.' % calc.replace('،', ','), '正确：%s。' % calc.replace('، ', '，'))
        w0 = n_.why

        def w1(v):
            z = w0(v)
            return {'ar': z['ar'], 'en': z['en'].replace('،', ','), 'zh': z['zh'].replace('، ', '，')}
        n_.why = w1
    return n_


# ---------------------------------------------------------------- given one ratio
RT = {'\\frac{a}{b}': 0}


def ratios(sn, cs):
    return {'sin': sn, 'cos': cs, 'tan': sp.nsimplify(sn / cs) if cs != 0 else None}


def ratwhy(want, R_, w, extra, calc):
    r = R_[want]
    c = T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc)
    if eq(w, -r):
        return J(T('المقدار صحيح والإشارة خاطئة. %s' % extra['ar'], 'The size is right but the sign is wrong. %s' % extra['en'], '大小对，符号错。%s' % extra['zh']), c)
    for k, z in R_.items():
        if k != want and z is not None and (eq(w, z) or eq(w, -z)):
            m_ = eq(w, z)
            return J(T('هذه $\\%s\\alpha$%s، والمطلوب $\\%s\\alpha$.' % (k, '' if m_ else ' بإشارة معكوسة', want), 'That is $\\%s\\alpha$%s; $\\%s\\alpha$ is asked.' % (k, '' if m_ else ' with the sign reversed', want), '这是$\\%s\\alpha$%s，所求为$\\%s\\alpha$。' % (k, '' if m_ else '（符号反了）', want)), c)
        if z is not None and z != 0 and (eq(w * z, 1) or eq(w * z, -1)):
            return J(T('هذا مقلوب $\\%s\\alpha$.' % k, 'That is the reciprocal of $\\%s\\alpha$.' % k, '这是$\\%s\\alpha$的倒数。' % k), c)
    return J(T('النسبة خاطئة.', 'The ratio is wrong.', '比值错了。'), c)


@on(r'^The terminal side of § passes through §\. Find §\.$')
def point(q, F, O):
    x, y = pairs(F[1])
    rr = sp.sqrt(x ** 2 + y ** 2)
    R_ = ratios(y / rr, x / rr)
    w = clean(F[2])
    head = '$r=\\sqrt{(%s)^2+(%s)^2}=%s$' % (L(x), L(y), L(rr))
    V = [e(o) for o in O]
    if '+' in w:
        r = R_['sin'] + R_['cos']
        calc = '%s, $\\sin\\alpha=%s,\\ \\cos\\alpha=%s$ ⇒ $%s$' % (head, L(R_['sin']), L(R_['cos']), L(r))
        M = [(R_['sin'] - R_['cos'], T('إشارة $\\cos\\alpha$ خاطئة.', 'The sign of $\\cos\\alpha$ is wrong.', '$\\cos\\alpha$的符号错了。')), (-R_['sin'] + R_['cos'], T('إشارة $\\sin\\alpha$ خاطئة.', 'The sign of $\\sin\\alpha$ is wrong.', '$\\sin\\alpha$的符号错了。'))]
        return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)
    fn = re.match(r'^\\(\w+)\\alpha$', w)[1]
    r = R_[fn]
    fr = {'sin': '\\frac{y}{r}', 'cos': '\\frac{x}{r}', 'tan': '\\frac{y}{x}'}[fn]
    calc = ('' if fn == 'tan' else head + ', ') + '$\\%s\\alpha=%s=%s$' % (fn, fr, L(r))
    ex = T('النقطة في الربع %s.' % quad(x, y), 'The point is in quadrant %s.' % quad(x, y), '点在第%s象限。' % {'I': '一', 'II': '二', 'III': '三', 'IV': '四'}[quad(x, y)])
    return [eq(v, r) for v in V], lambda i: ratwhy(fn, R_, V[i], ex, calc)


@on(r'^The terminal side of § passes through § and §\. Find §\.$')
def pointm(q, F, O):
    m_ = sp.Symbol('m', real=True)
    x, y = pairs(F[1])
    fn = re.match(r'^\\(\w+)', clean(F[2]))[1]
    v = e(clean(F[2]).split('=')[1])
    c = {'sin': y, 'cos': x}[fn]
    k = x if m_ in sp.sympify(y).free_symbols else y
    f = c / sp.sqrt(x ** 2 + y ** 2)
    r = [z for z in (3, -3, 6, -6, 8, -8, 4, -4, 5, -5, 12, -12, 15, -15) if eq(f.subs(m_, z), v)]
    assert len(r) == 1
    r = sp.Integer(r[0])
    V = [e(o.replace('\\pm', '')) for o in O]
    pm = ['\\pm' in o for o in O]

    def why(i):
        w = V[i] if not pm[i] else (-abs(r))
        w = -r if pm[i] else V[i]
        g = f.subs(m_, w)
        return T('%sعند $m=%s$ نجد $\\%s\\alpha=%s$ لا $%s$.' % ('القيمتان لا تصلحان معًا: ' if pm[i] else '', L(w), fn, L(g), L(v)), '%swith $m=%s$ we get $\\%s\\alpha=%s$, not $%s$.' % ('Only one value works: ' if pm[i] else 'Here, ', L(w), fn, L(g), L(v)), '%s$m=%s$时$\\%s\\alpha=%s$，不是$%s$。' % ('只有一个值成立：' if pm[i] else '', L(w), fn, L(g), L(v)))
    return [not p and eq(w, r) for w, p in zip(V, pm)], why


def given(F):
    """sin or cos or tan of alpha and the interval → sin, cos"""
    k = re.match(r'^\\(sin|cos|tan)\\alpha=(.*)$', clean(F[0]))
    v = e(k[2])
    I = re.match(r'^\\alpha\\in[\[(](.*),(.*)[\])]$', clean(F[1]))
    m_ = (e(I[1]) + e(I[2])) / 2
    sg = lambda f: 1 if sp.N(f(m_)) > 0 else -1  # noqa: E731
    if k[1] == 'sin':
        s, c = v, sg(sp.cos) * sp.sqrt(1 - v ** 2)
    elif k[1] == 'cos':
        c, s = v, sg(sp.sin) * sp.sqrt(1 - v ** 2)
    else:
        c = sg(sp.cos) / sp.sqrt(1 + v ** 2)
        s = v * c
    return k[1], v, s, c, quad(sg(sp.cos), sg(sp.sin))


@on(r'^Given § and §, find §\.$', 'm-trig')
def giv(q, F, O):
    g, v, s, c, k = given(F)
    fn = re.match(r'^\\(\w+)\\alpha$', clean(F[2]))[1]
    R_ = ratios(s, c)
    r = R_[fn]
    if g == 'tan':
        calc = '$\\cos^2\\alpha=\\frac{1}{1+\\tan^2\\alpha}=%s,\\ \\cos\\alpha=%s$' % (L(c ** 2), L(c))
    else:
        o = 'cos' if g == 'sin' else 'sin'
        calc = '$\\%s\\alpha=%s\\sqrt{1-(%s)^2}=%s$' % (o, '-' if R_[o] < 0 else '', L(v), L(R_[o]))
        if fn == 'tan':
            calc += ', $\\tan\\alpha=\\frac{\\sin\\alpha}{\\cos\\alpha}=%s$' % L(r)
    ex = T('$\\alpha$ في الربع %s.' % k, '$\\alpha$ is in quadrant %s.' % k, '$\\alpha$在第%s象限。' % {'I': '一', 'II': '二', 'III': '三', 'IV': '四'}[k])
    V = [e(o) for o in O]
    return [eq(w, r) for w in V], lambda i: ratwhy(fn, R_, V[i], ex, calc)


@on(r'^Given § and §, find §\.$', 'm-trigid')
def giv2(q, F, O):
    g, v, s, c, k = given(F)
    fn = re.match(r'^\\(\w+)\s*2\\alpha$', clean(F[2]))[1]
    if fn == 'sin':
        r = 2 * s * c
        calc = '$\\sin 2\\alpha=2\\sin\\alpha\\cos\\alpha=2\\cdot(%s)\\cdot(%s)=%s$' % (L(s), L(c), L(r))
    else:
        r = c ** 2 - s ** 2
        calc = '$\\cos 2\\alpha=1-2\\sin^2\\alpha=1-2\\cdot(%s)^2=%s$' % (L(s), L(r))
    M = [(s, T('هذه $\\sin\\alpha$ نفسها.', 'That is $\\sin\\alpha$ itself.', '这就是$\\sin\\alpha$。')), (c, T('هذه $\\cos\\alpha$.', 'That is $\\cos\\alpha$.', '这是$\\cos\\alpha$。')), (-c, T('هذه $\\cos\\alpha$ بإشارة معكوسة.', 'That is $\\cos\\alpha$ with the sign reversed.', '这是符号反了的$\\cos\\alpha$。')), (-r, T('إشارة خاطئة: $\\alpha$ في الربع %s، فـ $\\cos\\alpha=%s$.' % (k, L(c)), 'Wrong sign: $\\alpha$ is in quadrant %s, so $\\cos\\alpha=%s$.' % (k, L(c)), '符号错：$\\alpha$在第%s象限，$\\cos\\alpha=%s$。' % ({'I': '一', 'II': '二', 'III': '三', 'IV': '四'}[k], L(c))) if fn == 'sin' else T('طُرح بالترتيب المعكوس: $\\sin^2\\alpha-\\cos^2\\alpha$.', 'Subtracted in the wrong order: $\\sin^2\\alpha-\\cos^2\\alpha$.', '相减顺序反了：$\\sin^2\\alpha-\\cos^2\\alpha$。'))]
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^Given §, find §\.$', 'm-trig')
def tanexp(q, F, O):
    t = e(clean(F[0]).split('=')[1])
    s, c = sp.symbols('S C')
    b = clean(F[1])
    z = e(b)
    z = z.subs({sp.sin(A_): s, sp.cos(A_): c})
    if '\\frac' in b:
        T_ = sp.Symbol('t')
        f = sp.simplify(z.subs(s, T_ * c))
        r = f.subs(T_, t)
        up, dn = sp.fraction(sp.together(f))
        nn, dd = up.subs(T_, t), dn.subs(T_, t)
        N_, D_ = re.match(r'^\\frac\{(.*)\}\{(.*)\}$', b).groups()
        tt = lambda y: y.replace('\\sin\\alpha', '\\tan\\alpha').replace('\\cos\\alpha', '1').replace('+31', '+3').replace('+21', '+2')  # noqa: E731
        calc = '$\\frac{%s}{%s}=%s$' % (tt(N_).replace('31', '3').replace('21', '2'), tt(D_), L(r))
        M = [(1 / r, UPSD), (nn, T('هذا البسط وحده.', 'That is the numerator alone.', '这只是分子。')), (dd, T('هذا المقام وحده.', 'That is the denominator alone.', '这只是分母。'))]
        for w in (1, -1):
            M.append((r + w, T('خطأ حسابي بعد القسمة على $\\cos\\alpha$.', 'An arithmetic slip after dividing by $\\cos\\alpha$.', '同除以$\\cos\\alpha$后计算出错。')))
        return Num(r, [y for y in M if not eq(y[0], r)], calc=calc)
    c2 = 1 / (1 + t ** 2)
    r = sp.expand(z.subs(s, t * c)).subs(c, sp.sqrt(c2))
    k = z.subs(s, t * c).subs(c, 1)
    calc = '$\\frac{2+%s\\tan\\alpha}{1+\\tan^2\\alpha}=\\frac{%s}{%s}=%s$' % (re.search(r'\+(\d)\\sin', b)[1], L(k), L(1 + t ** 2), L(r))
    M = [(k, T('نُسيت القسمة على $1+\\tan^2\\alpha$.', 'The division by $1+\\tan^2\\alpha$ was forgotten.', '忘了除以$1+\\tan^2\\alpha$。')), (-k / (1 - t ** 2) if t ** 2 != 1 else None, T('استُعمل $1-\\tan^2\\alpha$ في المقام.', '$1-\\tan^2\\alpha$ was used in the denominator.', '分母用了$1-\\tan^2\\alpha$。')), (k / (1 - t ** 2), T('استُعمل $1-\\tan^2\\alpha$ في المقام.', '$1-\\tan^2\\alpha$ was used in the denominator.', '分母用了$1-\\tan^2\\alpha$。')), (k / t ** 2, T('قُسم على $\\tan^2\\alpha$ ونُسي $1$.', 'It was divided by $\\tan^2\\alpha$ without the $1$.', '除以了$\\tan^2\\alpha$，漏了$1$。'))]
    return Num(r, [y for y in M if y[0] is not None and not eq(y[0], r)], calc=calc)


@on(r'^If §, then §$', 'm-trig')
def linrat(q, F, O):
    l, r_ = clean(F[0]).split('=')
    s, c = sp.symbols('S C')
    f = (e(l) - e(r_)).subs({sp.sin(A_): s, sp.cos(A_): c})
    r = sp.solve(f, s)[0] / c
    calc = '$%s\\Rightarrow\\tan\\alpha=\\frac{\\sin\\alpha}{\\cos\\alpha}=%s$' % (clean(F[0]), L(r))
    M = [(1 / r, T('هذا $\\frac{\\cos\\alpha}{\\sin\\alpha}$، أي المقلوب.', 'That is $\\frac{\\cos\\alpha}{\\sin\\alpha}$, the reciprocal.', '这是$\\frac{\\cos\\alpha}{\\sin\\alpha}$，即倒数。')), (r / (1 + r ** 2), T('هذه $\\sin\\alpha\\cos\\alpha$.', 'That is $\\sin\\alpha\\cos\\alpha$.', '这是$\\sin\\alpha\\cos\\alpha$。')), (-1 / r, T('الكسر مقلوب والإشارة معكوسة.', 'The fraction is upside down and the sign is reversed.', '分数颠倒且符号反了。'))]
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


SGN = {'I': {'sin': 1, 'cos': 1, 'tan': 1}, 'II': {'sin': 1, 'cos': -1, 'tan': -1}, 'III': {'sin': -1, 'cos': -1, 'tan': 1}, 'IV': {'sin': -1, 'cos': 1, 'tan': -1}}


@on(r'^If §(, §)?, then § lies in$')
def signs(q, F, O):
    C = []
    for z in F[:-1]:
        k = re.match(r'^((?:\\(?:sin|cos|tan)\\alpha)+)(<|>)0$', clean(z))
        C.append((clean(z), re.findall(r'\\(sin|cos|tan)', k[1]), 1 if k[2] == '>' else -1))

    def ok1(k, c):
        p = 1
        for f in c[1]:
            p *= SGN[k][f]
        return p == c[2]
    good = [k for k in SGN if all(ok1(k, c) for c in C)]
    V = [re.findall(r'\b(IV|III|II|I)\b', o) for o in O]

    def why(i):
        k = next(k for k in V[i] if k not in good)
        c = next(c for c in C if not ok1(k, c))
        f = '، '.join('$\\%s\\alpha%s0$' % (z, '>' if SGN[k][z] > 0 else '<') for z in c[1])
        return T('في الربع %s: %s، وهذا يخالف $%s$.' % (k, f, c[0]), 'In quadrant %s: %s, which contradicts $%s$.' % (k, f.replace('،', ','), c[0]), '第%s象限：%s，与$%s$矛盾。' % ({'I': '一', 'II': '二', 'III': '三', 'IV': '四'}[k], f.replace('، ', '，'), c[0]))
    return [sorted(v) == sorted(good) for v in V], why


# ---------------------------------------------------------------- graphs
@on(r'^Find the smallest positive period of §\.$')
def period(q, F, O):
    s = clean(F[0]).split('=', 1)[1]
    M = []
    if 'x+\\cos' in s or '\\cos x)^2' in s or s in ('\\sin x\\cos x',):
        r = sp.pi
        calc = '$%s\\Rightarrow T=\\frac{2\\pi}{2}=\\pi$' % ('\\sin x\\cos x=\\frac{1}{2}\\sin 2x' if s == '\\sin x\\cos x' else '(\\sin x+\\cos x)^2=1+\\sin 2x')
        f = e(s)
        M = [(2 * sp.pi, T('هذه دورة $\\sin x$ وحدها، لكن الدالة تتكرر قبل ذلك.', 'That is the period of $\\sin x$ alone; this function repeats sooner.', '这是$\\sin x$的周期，该函数更早就重复了。')), (4 * sp.pi, T('الدالة تتكرر قبل ذلك بكثير.', 'The function repeats much sooner.', '该函数早就重复了。')), (sp.pi / 2, T('بعد $\\frac{\\pi}{2}$ لا تعود الدالة إلى قيمتها.', 'After $\\frac{\\pi}{2}$ the function does not return to its value.', '经过$\\frac{\\pi}{2}$函数值没有还原。'))]
        assert sp.simplify(f.subs(X, X + sp.pi) - f) == 0 and sp.simplify(f.subs(X, X + sp.pi / 2) - f) != 0
        return Num(r, M, calc=calc)
    k = re.match(r'^(.*?)\\(sin|cos|tan|cot)\s*(.*)$', s)
    fn = k[2]
    arg = k[3]
    arg = arg[1:-1] if arg.startswith('(') and arg.endswith(')') else arg
    w = abs(e(arg).coeff(X))
    base_ = sp.pi if fn in ('tan', 'cot') else 2 * sp.pi
    r = base_ / w
    calc = '$T=\\frac{%s}{|\\omega|}=\\frac{%s}{%s}%s$' % (L(base_), L(base_), L(w), '' if base_ == sp.pi and w.is_integer and w != 1 else '=' + L(r))
    oth = 3 * sp.pi - base_
    M = [(oth / w, T('استُعمل $%s$ بدل $%s$ لدالة $\\%s$.' % (L(oth), L(base_), fn), '$%s$ was used instead of $%s$ for $\\%s$.' % (L(oth), L(base_), fn), '对$\\%s$用了$%s$而不是$%s$。' % (fn, L(oth), L(base_)))), (base_ * w, T('ضُرب في $\\omega$ بدل القسمة عليه.', 'It was multiplied by $\\omega$ instead of divided.', '应除以$\\omega$却乘了。')), (oth * w, T('ضُرب في $\\omega$ واستُعملت دورة خاطئة.', 'It was multiplied by $\\omega$, and the wrong basic period was used.', '乘了$\\omega$，且基本周期用错。')), (base_, T('هذه الدورة الأساسية؛ لم يُقسم على $\\omega$.', 'That is the basic period; it was not divided by $\\omega$.', '这是基本周期，没有除以$\\omega$。'))]
    if w == 1:
        M = [(2 * r, T('الدالة تكرر نفسها قبل ذلك.', 'The function already repeats before that.', '函数在此之前已经重复。')), (4 * r, T('الدالة تكرر نفسها قبل ذلك.', 'The function already repeats before that.', '函数在此之前已经重复。')), (r / 2, T('بعد نصف الدورة لا تعود الدالة إلى قيمتها.', 'After half a period the function does not return to its value.', '半个周期后函数值没有还原。'))]
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^Find the (maximum|minimum) of §\.$', 'm-trig')
def amp(q, F, O):
    k = re.match(r'^(.*?)\\(sin|cos) x([+-].*)?$', clean(F[0]).split('=', 1)[1])
    a, c = abs(e({'': '1', '-': '-1'}.get(k[1], k[1]))), e(k[3]) if k[3] else sp.Integer(0)
    mx = 'max' in q['stem']
    r = a + c if mx else -a + c
    calc = '$%s%s=%s$' % (L(a if mx else -a), '%s' % (k[3] or ''), L(r))
    if not k[3]:
        calc = '$%s\\cdot(%s)=%s$' % (L(a), '1' if mx else '-1', L(r))
    M = [(-a + c if mx else a + c, T('هذه القيمة %s.' % ('الصغرى' if mx else 'العظمى'), 'That is the %s.' % ('minimum' if mx else 'maximum'), '这是最%s值。' % ('小' if mx else '大'))), (a, T('أُهمل الحد الثابت $%s$.' % L(c), 'The constant $%s$ was ignored.' % L(c), '漏了常数$%s$。' % L(c)) if c else None), (a - c, T('إشارة الثابت معكوسة.', 'The sign of the constant is reversed.', '常数的符号反了。') if c else None), (1 + c, T('أُهمل المعامل $%s$: القيمة العظمى لـ $\\%s x$ هي $1$ وليست للدالة كلها.' % (L(a), k[2]), 'The factor $%s$ was ignored: $1$ is the maximum of $\\%s x$ alone.' % (L(a), k[2]), '漏了系数$%s$：$1$只是$\\%s x$的最大值。' % (L(a), k[2])))]
    if not mx:
        M[3] = (-1 + c, T('أُهمل المعامل $%s$.' % L(a), 'The factor $%s$ was ignored.' % L(a), '漏了系数$%s$。' % L(a)))
    return Num(r, [z for z in M if z[1] and not eq(z[0], r)], calc=calc)


@on(r'^Find the (maximum|minimum) of §\.$', 'm-trigid')
def amp2(q, F, O):
    f = e(clean(F[0]).split('=', 1)[1])
    a, b = f.coeff(sp.sin(X)), f.coeff(sp.cos(X))
    c = f.subs({sp.sin(X): 0, sp.cos(X): 0})
    h = sp.sqrt(a ** 2 + b ** 2)
    mx = 'max' in q['stem']
    r = h + c if mx else -h + c
    calc = '$\\sqrt{a^2+b^2}=\\sqrt{%s}=%s$' % (L(a ** 2 + b ** 2), L(h)) + (' ⇒ $%s$' % L(r) if c or not mx else '')
    s = 1 if mx else -1
    M = [(s * (abs(a) + abs(b)) + c, T('جُمع المعاملان، لكن $\\sin x$ و$\\cos x$ لا يبلغان أقصاهما معًا.', 'The two coefficients were added, but $\\sin x$ and $\\cos x$ are never extreme together.', '把两个系数相加，但$\\sin x$与$\\cos x$不会同时取最值。')), (-s * h + c, T('هذه القيمة %s.' % ('الصغرى' if mx else 'العظمى'), 'That is the %s.' % ('minimum' if mx else 'maximum'), '这是最%s值。' % ('小' if mx else '大'))), (h ** 2, T('نُسي أخذ الجذر.', 'The root was not taken.', '忘记开方。')), (abs(a), T('هذا أحد المعاملين فقط.', 'That is only one of the coefficients.', '这只是其中一个系数。')), (abs(b), T('هذا أحد المعاملين فقط.', 'That is only one of the coefficients.', '这只是其中一个系数。')), (s * abs(b), T('هذا أحد المعاملين فقط.', 'That is only one of the coefficients.', '这只是其中一个系数。')), (s * h, T('نُسي الحد الثابت.', 'The constant was left out.', '漏了常数项。')), (abs(a) + abs(b) + c, T('جُمع المعاملان، لكن $\\sin x$ و$\\cos x$ لا يبلغان أقصاهما معًا.', 'The two coefficients were added, but $\\sin x$ and $\\cos x$ are never extreme together.', '把两个系数相加，但$\\sin x$与$\\cos x$不会同时取最值。')), (sp.sqrt(abs(a) + abs(b)), T('لم يُربَّع المعاملان.', 'The coefficients were not squared.', '系数没有平方。')), (sp.sqrt(2), T('$\\sqrt{2}$ تصح عند تساوي المعاملين بالواحد فقط.', '$\\sqrt{2}$ is right only when both coefficients are $1$.', '只有两系数都为$1$时才是$\\sqrt{2}$。')), (abs(a * b) if False else sp.Integer(1), T('الدالة تتجاوز هذه القيمة.', 'The function goes beyond this value.', '函数会超过这个值。') if mx else T('الدالة تأخذ قيمًا أصغر من هذه.', 'The function takes smaller values than this.', '函数能取到更小的值。'))]
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^How is the graph of § obtained from §\?$')
def shift(q, F, O):
    f, g = [clean(z).split('=', 1)[1] for z in F]
    V = []
    for o in O:
        k = re.match(r'^Shift (left|right|up|down)(?: by)? (.*)$', o)
        V.append((k[1], e(k[2])))
    k0 = re.match(r'^(\d+)\+\\sin x$', f)
    if k0:
        A = ('up', e(k0[1]))
        c = T('أُضيف $%s$ خارج $\\sin$، فيرتفع المنحنى كله.' % k0[1], '$%s$ is added outside the sine, so the whole graph moves up.' % k0[1], '$%s$加在正弦外面，整个图象上移。' % k0[1])
        w = 1
    else:
        ar = e(re.match(r'^\\sin\((.*)\)$', f)[1])
        w, p = ar.coeff(X), ar.subs(X, 0)
        d = p / w
        A = ('left' if d > 0 else 'right', abs(d))
        in_ = '%s(x%s%s)' % ('' if w == 1 else L(w), '+' if d > 0 else '-', L(abs(d)))
        c = T('$%s=%s$، فالإزاحة $%s$ نحو %s.' % (clean(f)[5:-1], in_, L(abs(d)), 'اليسار' if d > 0 else 'اليمين'), '$%s=%s$, so the shift is $%s$ to the %s.' % (clean(f)[5:-1], in_, L(abs(d)), A[0]), '$%s=%s$，所以向%s平移$%s$。' % (clean(f)[5:-1], in_, '左' if d > 0 else '右', L(abs(d))))
    op = {'left': 'right', 'right': 'left', 'up': 'down', 'down': 'up'}

    def why(i):
        a, z = V[i]
        out = []
        if a == op[A[0]]:
            out.append(T('الاتجاه معكوس.', 'The direction is reversed.', '方向反了。'))
        elif a != A[0]:
            out.append(T('الإزاحة أفقية هنا، لا رأسية.', 'The shift here is horizontal, not vertical.', '这里是左右平移，不是上下平移。') if a in ('up', 'down') else T('الإزاحة رأسية هنا، لا أفقية.', 'The shift here is vertical, not horizontal.', '这里是上下平移，不是左右平移。'))
        if not eq(z, A[1]):
            out.append(T('لم يُقسم على معامل $x$.', 'It was not divided by the coefficient of $x$.', '没有除以$x$的系数。') if w != 1 and eq(z, A[1] * w) else T('المقدار خاطئ.', 'The amount is wrong.', '平移量错了。'))
        return J(*out, c)
    return [a == A[0] and eq(z, A[1]) for a, z in V], why


@on(r'^Compare § and §\.$', 'm-trig')
def cmpt(q, F, O):
    a, b = [e(z) for z in F]
    s = '>' if sp.N(a - b) > 0 else '<'
    fn = re.match(r'^\\(\w+)', clean(F[0]))[1]
    I, d = (('$[0^{\\circ},180^{\\circ}]$', 'متناقصة', 'decreasing', '递减') if fn == 'cos' else ('$[90^{\\circ},180^{\\circ}]$', 'متناقصة', 'decreasing', '递减'))[0], 0
    c = T('$\\%s$ متناقصة على %s، فالزاوية الأكبر قيمتها أصغر.' % (fn, I), '$\\%s$ is decreasing on %s, so the larger angle has the smaller value.' % (fn, I), '$\\%s$在%s上递减，角越大值越小。' % (fn, I))
    rel_ = ['>' if '>' in o else '<' if '<' in o else '=' if '=' in o else '?' for o in O]
    h = {'?': T('يمكن تحديدها.', 'It can be determined.', '可以比较。'), '=': T('الزاويتان مختلفتان في فترة لا تتكرر فيها القيم.', 'The angles differ and no value repeats on this interval.', '两角不同，且该区间内函数值不重复。')}
    return [r == s for r in rel_], lambda i: J(h.get(rel_[i], T('الاتجاه معكوس.', 'The direction is reversed.', '方向反了。')), c)


@on(r'^If § has a solution, then$|^If §, then the range of § is$')
def rngsin(q, F, O):
    a = sp.Symbol('a', real=True)
    f = e(clean(F[0]).split('=', 1)[1])
    p, r = sorted([sp.solve(f - 1, a)[0], sp.solve(f + 1, a)[0]])
    S = sp.Interval(p, r)
    V = [sset(o) if '[' in o else Cond(clean(o).replace('a', 'x')).set() for o in O]
    from base import same, witness

    def why(i):
        v = witness(V[i], S)
        if v is not None:
            return T('يسمح بـ $a=%s$، وعندها تصير النسبة $%s$ خارج $[-1,1]$.' % (L(v), L(f.subs(a, v))), 'It allows $a=%s$, where the ratio would be $%s$, outside $[-1,1]$.' % (L(v), L(f.subs(a, v))), '它允许$a=%s$，此时比值为$%s$，超出$[-1,1]$。' % (L(v), L(f.subs(a, v))))
        v = witness(S, V[i])
        return T('يستبعد $a=%s$، وعندها النسبة $%s$ مقبولة داخل $[-1,1]$.' % (L(v), L(f.subs(a, v))), 'It leaves out $a=%s$, where the ratio is $%s$, which is allowed.' % (L(v), L(f.subs(a, v))), '漏掉$a=%s$，此时比值$%s$在$[-1,1]$内。' % (L(v), L(f.subs(a, v))))
    return [same(S, v) for v in V], why


@on(r'^On which interval are both § and § (increasing|decreasing)\?$')
def both(q, F, O):
    up = 'increasing' in q['stem']
    V = [[deg(z) for z in clean(o)[1:-1].split(',')] for o in O]

    def st(fn, v):
        m_ = (v[0] + v[1]) / 2 * sp.pi / 180
        return sp.N(sp.diff(NM[fn](X), X).subs(X, m_)) > 0

    def why(i):
        fn = next(z for z in ('sin', 'cos') if st(z, V[i]) != up)
        return T('$\\%s x$ %s على هذه الفترة.' % (fn, 'متناقصة' if up else 'متزايدة'), '$\\%s x$ is %s on this interval.' % (fn, 'decreasing' if up else 'increasing'), '$\\%s x$在该区间上%s。' % (fn, '递减' if up else '递增'))
    return [st('sin', v) == up and st('cos', v) == up for v in V], why


@on(r'^§ reaches its (maximum|minimum) value § when$')
def reach(q, F, O):
    fn = re.match(r'^y=\\(\w+) x$', clean(F[0]))[1]
    v = e(F[1])
    k = sp.Symbol('k', real=True)
    V = [e(clean(o).split('=', 1)[1]) for o in O]
    A = {('sin', 1): (sp.pi / 2), ('cos', -1): sp.pi, ('sin', -1): -sp.pi / 2, ('cos', 1): 0}[(fn, int(v))]

    def ok(z):
        return z.coeff(k) == 2 * sp.pi and sp.simplify((z.subs(k, 0) - A) / (2 * sp.pi)).is_integer

    def why(i):
        for n_ in (0, 1):
            w = V[i].subs(k, n_)
            g = NM[fn](w)
            if not eq(g, v):
                return T('عند $k=%d$ نجد $x=%s$ و$\\%s x=%s$ لا $%s$.' % (n_, L(w), fn, L(g), L(v)), 'With $k=%d$, $x=%s$ and $\\%s x=%s$, not $%s$.' % (n_, L(w), fn, L(g), L(v)), '$k=%d$时$x=%s$，$\\%s x=%s$，不是$%s$。' % (n_, L(w), fn, L(g), L(v)))
    return [ok(z) for z in V], why


@on(r'^Which function has smallest positive period §\?$')
def whichp(q, F, O):
    t = e(F[0])

    def per(o):
        k = re.match(r'^y=\\(sin|cos|tan)\s*(.*)$', clean(o))
        w = abs(e(k[2]).coeff(X))
        b = sp.pi if k[1] == 'tan' else 2 * sp.pi
        return b / w, b, w
    V = [per(o) for o in O]
    return [eq(v[0], t) for v in V], lambda i: T('دورتها $\\frac{%s}{%s}=%s$.' % (L(V[i][1]), L(V[i][2]), L(V[i][0])), 'Its period is $\\frac{%s}{%s}=%s$.' % (L(V[i][1]), L(V[i][2]), L(V[i][0])), '它的周期为$\\frac{%s}{%s}=%s$。' % (L(V[i][1]), L(V[i][2]), L(V[i][0])))


@on(r'^Which equals §\?$|^§$|^Simplify §\.$')
def idn(q, F, O):
    f = e(clean(F[0]).rstrip('='))
    f = f.doit() if hasattr(f, 'doit') else f
    v0 = sp.pi / 6
    if '200^' in F[0]:
        V = [clean(o) for o in O]

        def why(i):
            if V[i].startswith('-') or '200' in V[i]:
                return T('ناتج الجذر لا يكون سالبًا، وهذه القيمة سالبة لأن $\\sin 200^{\\circ}=-\\sin 20^{\\circ}$.', 'A square root is never negative, and this value is negative because $\\sin 200^{\\circ}=-\\sin 20^{\\circ}$.', '算术平方根不为负，而此值为负：$\\sin 200^{\\circ}=-\\sin 20^{\\circ}$。')
            return T('$1-\\cos^2 200^{\\circ}=\\sin^2 200^{\\circ}$، فالناتج $\\sin$ وليس $\\cos$: $|\\sin 200^{\\circ}|=\\sin 20^{\\circ}$.', '$1-\\cos^2 200^{\\circ}=\\sin^2 200^{\\circ}$, so the result is a sine, not a cosine: $|\\sin 200^{\\circ}|=\\sin 20^{\\circ}$.', '$1-\\cos^2 200^{\\circ}=\\sin^2 200^{\\circ}$，结果是正弦而不是余弦：$|\\sin 200^{\\circ}|=\\sin 20^{\\circ}$。')
        t = abs(sp.sin(200 * sp.pi / 180))
        return [eq(e(o), t) for o in V], why
    if '1180' in F[0]:
        V = [clean(o) for o in O]
        k = e('\\cos 80^\\circ')
        g = [None if '\\pm' in o else eq(e(o), sp.Abs(sp.cos(1180 * sp.pi / 180))) for o in V]

        def why(i):
            if '\\pm' in V[i]:
                return T('$\\sqrt{\\ }$ يعطي القيمة الموجبة وحدها.', '$\\sqrt{\\ }$ gives only the positive value.', '$\\sqrt{\\ }$只取正值。')
            if V[i].startswith('-'):
                return T('ناتج الجذر لا يكون سالبًا، و$\\cos 80^{\\circ}>0$.', 'A square root is never negative, and $\\cos 80^{\\circ}>0$.', '算术平方根不为负，且$\\cos 80^{\\circ}>0$。')
            return T('$1-\\sin^2 1180^{\\circ}=\\cos^2 1180^{\\circ}$، و$1180^{\\circ}=100^{\\circ}+3\\cdot 360^{\\circ}$، فالناتج $|\\cos 100^{\\circ}|=\\cos 80^{\\circ}$.', '$1-\\sin^2 1180^{\\circ}=\\cos^2 1180^{\\circ}$ and $1180^{\\circ}=100^{\\circ}+3\\cdot 360^{\\circ}$, so it is $|\\cos 100^{\\circ}|=\\cos 80^{\\circ}$.', '$1-\\sin^2 1180^{\\circ}=\\cos^2 1180^{\\circ}$，$1180^{\\circ}=100^{\\circ}+3\\cdot 360^{\\circ}$，得$|\\cos 100^{\\circ}|=\\cos 80^{\\circ}$。')
        return [bool(z) for z in g], why
    W = [e(o) for o in O]
    same_ = lambda a, b: all(eq(a.subs(A_, z), sp.sympify(b).subs(A_, z)) for z in (sp.pi / 6, sp.pi / 4, 2 * sp.pi / 3, 1))  # noqa: E731
    ok = [same_(sp.sympify(f), w) for w in W]
    lhs = clean(F[0]).rstrip('=')

    def why(i):
        for z in (sp.pi / 6, sp.pi / 4, sp.pi / 3, 2 * sp.pi / 3):
            a, b = sp.simplify(sp.sympify(f).subs(A_, z)), sp.simplify(sp.sympify(W[i]).subs(A_, z))
            if not eq(a, b):
                break
        return T('جرّب $\\alpha=%s$: $%s=%s$، وهذا الخيار يعطي $%s$.' % (L(z), lhs, L(a), L(b)), 'Test $\\alpha=%s$: $%s=%s$, but this option gives $%s$.' % (L(z), lhs, L(a), L(b)), '取$\\alpha=%s$检验：$%s=%s$，而此项得$%s$。' % (L(z), lhs, L(a), L(b)))
    return ok, why


@on(r'^§ and §\. (Then §|Find §\.)$', 'm-trig')
def solveang(q, F, O):
    I, E_ = (F[0], F[1]) if '\\in' in F[0] else (F[1], F[0])
    k = re.match(r'^\\(sin|cos)\\alpha=(.*)$', clean(E_))
    fn, v = k[1], e(k[2])
    lo, hi = [e(z) for z in re.match(r'^\\alpha\\in[\[(](.*),(.*)[\])]$', clean(I)).groups()]
    A = {z * sp.pi / 12 for z in range(-24, 49) if sp.N(lo) <= sp.N(z * sp.pi / 12) <= sp.N(hi) and eq(NM[fn](z * sp.pi / 12), v)}
    V = [{e(z) for z in re.split(r'\\ \\text\{or\}\\ ', clean(o))} for o in O]

    def why(i):
        w = next((z for z in V[i] if z not in A), None)
        if w is None:
            m_ = next(z for z in A if z not in V[i])
            return T('نُسي الحل الآخر $%s$ في هذه الفترة.' % L(m_), 'The other solution $%s$ in this interval is missing.' % L(m_), '漏了该区间内的另一解$%s$。' % L(m_))
        g = NM[fn](w)
        if eq(g, v):
            return T('$\\%s%s=%s$ صحيح، لكن الزاوية خارج الفترة المعطاة.' % (fn, L(w), L(v)), '$\\%s%s=%s$ is right, but the angle is outside the given interval.' % (fn, L(w), L(v)), '$\\%s%s=%s$成立，但该角不在给定区间内。' % (fn, L(w), L(v)))
        return T('$\\%s%s=%s$ لا $%s$.' % (fn, L(w), L(g), L(v)), '$\\%s%s=%s$, not $%s$.' % (fn, L(w), L(g), L(v)), '$\\%s%s=%s$，不是$%s$。' % (fn, L(w), L(g), L(v)))
    return [v_ == A for v_ in V], why


# ---------------------------------------------------------------- identities and triangles
@on(r'^Given §, §, find §\.$', 'm-trigid')
def sumprod(q, F, O):
    p, m_ = [e(clean(z).split('=')[1]) for z in F[:2]]
    w = clean(F[2])
    s = {'\\cos\\alpha\\cos\\beta': 1, '\\sin\\alpha\\sin\\beta': -1, '\\sin\\alpha\\cos\\beta': 1, '\\cos\\alpha\\sin\\beta': -1}[w]
    if w == '\\sin\\alpha\\sin\\beta':
        r = (m_ - p) / 2
        fr = '\\frac{\\cos(\\alpha-\\beta)-\\cos(\\alpha+\\beta)}{2}'
    else:
        r = (p + s * m_) / 2
        f = 'cos' if w == '\\cos\\alpha\\cos\\beta' else 'sin'
        fr = '\\frac{\\%s(\\alpha+\\beta)%s\\%s(\\alpha-\\beta)}{2}' % (f, '+' if s > 0 else '-', f)
    calc = '$%s=%s$' % (fr, L(r))
    M = [((p - s * m_) / 2 if w != '\\sin\\alpha\\sin\\beta' else (p + m_) / 2, T('بُدّل الجمع والطرح بين الصيغتين، فهذا الجداء الآخر.', 'Adding and subtracting were mixed up; this is the other product.', '相加与相减弄反了，这是另一个乘积。')), (2 * r, T('نُسيت القسمة على $2$.', 'The division by $2$ was forgotten.', '忘了除以$2$。')), (p - s * m_, T('بُدّل الجمع والطرح ونُسيت القسمة على $2$.', 'The wrong combination was used, and it was not divided by $2$.', '加减弄反，且没有除以$2$。')), (p * m_, T('ضُربت القيمتان المعطاتان.', 'The two given values were multiplied.', '把两个已知值相乘了。')), ((s * m_ - p) / 2, T('بُدّل الجمع والطرح والإشارة معكوسة.', 'The wrong combination was used and the sign is reversed.', '加减弄反且符号反了。'))]
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


def tri(F):
    d = {}
    for z in F:
        if '=' in z:
            l, v = clean(z).split('=')
            d[l.strip()] = e(v)
    return d


def two_ang(O, A, fn, calc):
    V = [{e(z) for z in re.split(r'\\ \\text\{or\}\\ ', clean(o))} for o in O]

    def why(i):
        w = next((z for z in V[i] if not any(eq(z, a) for a in A)), None)
        c = T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc)
        if w is None:
            m_ = next(z for z in A if not any(eq(z, a) for a in V[i]))
            return J(T('نُسيت الزاوية $%s$، وهي ممكنة أيضًا لأن $b>a$.' % L(m_), 'The angle $%s$ is missing; it is possible too, because $b>a$.' % L(m_), '漏了$%s$，因为$b>a$，它也可能。' % L(m_)), c)
        return w, c
    return V, why


@on(r'^In §, §, §, §\. Find (§|the area)\.$', 'm-trigid')
def triangle(q, F, O):
    d = tri(F[1:4])
    ar = 'area' in q['stem']
    w = None if ar else clean(F[4])
    M = []
    if ar:
        a, b, C = d['a'], d['b'], d['C']
        r = a * b * sp.sin(C) / 2
        calc = '$\\frac{1}{2}\\cdot %s\\cdot %s\\cdot\\sin %s=%s$' % (L(a), L(b), D(C * 180 / sp.pi), L(r))
        M = [(a * b * sp.sin(C), T('نُسي العامل $\\frac{1}{2}$.', 'The factor $\\frac{1}{2}$ is missing.', '漏了系数$\\frac{1}{2}$。')), (a * b, T('ضُرب الضلعان فقط.', 'Only the two sides were multiplied.', '只把两边相乘。')), (a * b / 2, T('نُسي $\\sin C$.', '$\\sin C$ was left out.', '漏了$\\sin C$。')), (r / 2, T('قُسم على $2$ مرتين.', 'It was divided by $2$ twice.', '多除了一次$2$。')), (a * b * sp.sqrt(3) / 2, T('استُعمل $\\sin 60^{\\circ}$، والزاوية $%s$.' % D(C * 180 / sp.pi), '$\\sin 60^{\\circ}$ was used, but the angle is $%s$.' % D(C * 180 / sp.pi), '用了$\\sin 60^{\\circ}$，而角为$%s$。' % D(C * 180 / sp.pi)))]
    elif w == 'c':
        a, b = d['a'], d['b']
        c = sp.cos(d['C']) if 'C' in d else d['\\cos C']
        r2 = a ** 2 + b ** 2 - 2 * a * b * c
        r = sp.sqrt(r2)
        calc = '$c^2=%s^2+%s^2-2\\cdot %s\\cdot %s\\cdot(%s)=%s$' % (L(a), L(b), L(a), L(b), L(c), L(r2))
        M = [(r2, T('هذا $c^2$؛ نُسي أخذ الجذر.', 'That is $c^2$; the root was not taken.', '这是$c^2$，忘记开方。')), (sp.sqrt(a ** 2 + b ** 2 + 2 * a * b * c), T('إشارة الحد $-2ab\\cos C$ خاطئة.', 'The sign of the term $-2ab\\cos C$ is wrong.', '$-2ab\\cos C$这一项符号错了。')), (sp.sqrt(a ** 2 + b ** 2), T('استُعملت نظرية فيثاغورس، والزاوية ليست قائمة.', 'The theorem of Pythagoras was used, but the angle is not a right angle.', '用了勾股定理，但该角不是直角。')), (sp.sqrt(a ** 2 + b ** 2 - a * b * c), T('نُسي العامل $2$ في $2ab\\cos C$.', 'The factor $2$ in $2ab\\cos C$ is missing.', '$2ab\\cos C$漏了$2$。')), (sp.sqrt(a ** 2 + b ** 2 + a * b * c), T('نُسي العامل $2$ في $2ab\\cos C$، والإشارة خاطئة.', 'The factor $2$ in $2ab\\cos C$ is missing and the sign is wrong.', '$2ab\\cos C$漏了$2$，且符号错。'))]
        M += [(a + b, T('جُمع الضلعان، والضلع الثالث أقصر دائمًا.', 'The two sides were added; the third side is always shorter.', '把两边相加，而第三边总小于两边之和。'))]
    elif w == 'A':
        a, b, c = d['a'], d['b'], d['c']
        cs = (b ** 2 + c ** 2 - a ** 2) / (2 * b * c)
        r = sp.acos(cs)
        calc = '$\\cos A=\\frac{%s^2+%s^2-%s^2}{2\\cdot %s\\cdot %s}=%s$' % (L(b), L(c), L(a), L(b), L(c), L(cs))
        return Num(r, [], lambda v: T('جيب تمام هذه الزاوية $%s$، لكن %s.' % (L(sp.cos(v)), calc), 'The cosine of that angle is $%s$, but %s.' % (L(sp.cos(v)), calc), '该角的余弦为$%s$，而%s。' % (L(sp.cos(v)), calc)))
    elif w == 'b':
        a, A, B = d['a'], d['A'], d['B']
        r = sp.simplify(a * sp.sin(B) / sp.sin(A))
        calc = '$b=\\frac{a\\sin B}{\\sin A}=\\frac{%s\\cdot %s}{%s}=%s$' % (L(a), L(sp.sin(B)), L(sp.sin(A)), L(r))
        M = [(a * sp.sin(A) / sp.sin(B), T('بُدّل $\\sin A$ و$\\sin B$.', '$\\sin A$ and $\\sin B$ were swapped.', '$\\sin A$与$\\sin B$弄反了。')), (a * sp.sin(B), T('نُسيت القسمة على $\\sin A$.', 'The division by $\\sin A$ was forgotten.', '忘了除以$\\sin A$。')), (a / sp.sin(A), T('نُسي الضرب في $\\sin B$.', 'The factor $\\sin B$ is missing.', '漏乘了$\\sin B$。'))]
        for z in (30, 45, 60):
            if not eq(sp.rad(z), B):
                M.append((a * sp.sin(sp.rad(z)) / sp.sin(A), T('استُعمل $\\sin %d^{\\circ}$ بدل $\\sin %s$.' % (z, D(B * 180 / sp.pi)), '$\\sin %d^{\\circ}$ was used instead of $\\sin %s$.' % (z, D(B * 180 / sp.pi)), '用了$\\sin %d^{\\circ}$而不是$\\sin %s$。' % (z, D(B * 180 / sp.pi)))))
    elif w == '\\sin B':
        a, b, s = d['a'], d['b'], d['\\sin A']
        r = b * s / a
        calc = '$\\sin B=\\frac{b\\sin A}{a}=\\frac{%s\\cdot %s}{%s}=%s$' % (L(b), L(s), L(a), L(r))
        M = [(a * s / b, T('بُدّل الضلعان $a$ و$b$.', 'The sides $a$ and $b$ were swapped.', '边$a$与$b$弄反了。')), (s, T('هذه $\\sin A$ نفسها.', 'That is $\\sin A$ itself.', '这就是$\\sin A$。')), (sp.Rational(1) / r, UPSD), (b / a, T('نُسي الضرب في $\\sin A$.', 'The factor $\\sin A$ is missing.', '漏乘了$\\sin A$。'))]
    else:  # angle B from the sine rule
        A, a, b = d['A'], d['a'], d['b']
        s = sp.simplify(b * sp.sin(A) / a)
        t = sp.asin(s)
        S = [z for z in (t, sp.pi - t) if sp.N(z + A) < sp.N(sp.pi)]
        calc = '$\\sin B=\\frac{b\\sin A}{a}=%s$' % L(s)
        V = [{e(z) for z in re.split(r'\\ \\text\{or\}\\ ', clean(o))} for o in O]

        def why(i):
            c = T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc)
            z = next((z for z in V[i] if not any(eq(z, k) for k in S)), None)
            if z is None:
                m_ = next(k for k in S if not any(eq(z_, k) for z_ in V[i]))
                return J(T('نُسيت الزاوية $%s$، وهي ممكنة أيضًا لأن $b>a$.' % L(m_), 'The angle $%s$ is missing; it is possible too, because $b>a$.' % L(m_), '漏了$%s$；因为$b>a$，它也可能。' % L(m_)), c)
            if eq(sp.sin(z), s):
                return J(T('الزاوية $%s$ مستحيلة هنا: $b<a$ فيجب أن تكون $B<A$.' % L(z), 'The angle $%s$ is impossible here: $b<a$, so $B<A$.' % L(z), '$%s$不可能：$b<a$，所以$B<A$。' % L(z)), c)
            return J(T('جيب $%s$ هو $%s$.' % (L(z), L(sp.sin(z))), 'The sine of $%s$ is $%s$.' % (L(z), L(sp.sin(z))), '$%s$的正弦为$%s$。' % (L(z), L(sp.sin(z)))), c)
        return [len(v) == len(S) and all(any(eq(z, k) for k in S) for z in v) for v in V], why
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^The function § is$')
def par_(q, F, O):
    f = e(clean(F[0]).split('=', 1)[1])
    odd = sp.simplify(f.subs(X, -X) + f) == 0
    ev = sp.simplify(f.subs(X, -X) - f) == 0
    A = 'odd' if odd else 'even' if ev else 'neither'
    a = f.subs(X, sp.pi / 4)
    b = f.subs(X, -sp.pi / 4)
    c = T('$f(\\frac{\\pi}{4})=%s$ و$f(-\\frac{\\pi}{4})=%s$، أي $f(-x)=%sf(x)$.' % (L(a), L(b), '-' if odd else ''), '$f(\\frac{\\pi}{4})=%s$ and $f(-\\frac{\\pi}{4})=%s$, so $f(-x)=%sf(x)$.' % (L(a), L(b), '-' if odd else ''), '$f(\\frac{\\pi}{4})=%s$，$f(-\\frac{\\pi}{4})=%s$，即$f(-x)=%sf(x)$。' % (L(a), L(b), '-' if odd else ''))
    h = {'both odd and even': T('هذا للدالة الصفرية فقط.', 'That is only for the zero function.', '只有零函数才既奇又偶。')}
    return [o.strip() == A for o in O], lambda i: J(h.get(O[i].strip()), c)


@on(r'^If § and §, then §$', 'm-trigid')
def dbl(q, F, O):
    sg = -1 if '=-' in clean(F[0]) else 1
    r = sp.Rational(sg, 2)
    calc = '$2\\sin\\theta\\cos\\theta=%s\\sin\\theta,\\ \\sin\\theta\\ne0\\Rightarrow\\cos\\theta=%s$' % ('-' if sg < 0 else '', L(r))
    M = [(sp.Integer(1), T('$\\cos\\theta=1$ يعني $\\theta=0$، وهو خارج $(0,\\pi)$.', '$\\cos\\theta=1$ means $\\theta=0$, which is outside $(0,\\pi)$.', '$\\cos\\theta=1$即$\\theta=0$，不在$(0,\\pi)$内。')), (sp.Integer(-1), T('$\\cos\\theta=-1$ يعني $\\theta=\\pi$، وهو خارج $(0,\\pi)$.', '$\\cos\\theta=-1$ means $\\theta=\\pi$, which is outside $(0,\\pi)$.', '$\\cos\\theta=-1$即$\\theta=\\pi$，不在$(0,\\pi)$内。')), (sg * sp.sqrt(3) / 2, T('هذه تجعل $\\theta=%s$، ولا تحقق المعادلة.' % ('\\frac{\\pi}{6}' if sg > 0 else '\\frac{5\\pi}{6}'), 'That gives $\\theta=%s$, which does not satisfy the equation.' % ('\\frac{\\pi}{6}' if sg > 0 else '\\frac{5\\pi}{6}'), '此时$\\theta=%s$，不满足方程。' % ('\\frac{\\pi}{6}' if sg > 0 else '\\frac{5\\pi}{6}')))]
    return Num(r, M, calc=calc)


@on(r'^If §, find §\.$', 'm-trigid')
def tansum(q, F, O):
    t = e(clean(F[0]).split('=')[1])
    k = re.match(r'^\\tan\(\\alpha([+-])(.*)\)$', clean(F[1]))
    b = sp.tan(e(k[2]))
    s = 1 if k[1] == '+' else -1
    r = sp.radsimp(sp.simplify((t + s * b) / (1 - s * t * b)))
    calc = '$\\frac{%s%s%s}{1%s%s\\cdot %s}=%s$' % (L(t), k[1], L(b), '-' if s > 0 else '+', L(t), L(b), L(r))
    o = sp.radsimp(sp.simplify((t - s * b) / (1 + s * t * b)))
    M = [(o, T('استُعمل قانون $\\tan(\\alpha%s\\beta)$.' % ('-' if s > 0 else '+'), 'The formula for $\\tan(\\alpha%s\\beta)$ was used.' % ('-' if s > 0 else '+'), '用了$\\tan(\\alpha%s\\beta)$的公式。' % ('-' if s > 0 else '+'))), (-o, T('استُعمل القانون الآخر وبإشارة معكوسة.', 'The other formula was used, with the sign reversed.', '用了另一个公式且符号反了。')), (1 / r, UPSD)]
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^If §, then §$', 'm-trigid')
def cos2(q, F, O):
    k = re.match(r'^\\(sin|cos)\\alpha=(.*)$', clean(F[0]))
    v = e(k[2])
    r = 2 * v ** 2 - 1 if k[1] == 'cos' else 1 - 2 * v ** 2
    calc = '$\\cos 2\\alpha=%s=%s$' % ('2\\cos^2\\alpha-1' if k[1] == 'cos' else '1-2\\sin^2\\alpha', L(r))
    M = [(sp.sqrt(1 - v ** 2), T('هذه $\\%s\\alpha$.' % ('sin' if k[1] == 'cos' else 'cos'), 'That is $\\%s\\alpha$.' % ('sin' if k[1] == 'cos' else 'cos'), '这是$\\%s\\alpha$。' % ('sin' if k[1] == 'cos' else 'cos'))), (2 * v, T('ضُربت القيمة في $2$، لكن $\\cos 2\\alpha\\ne2\\cos\\alpha$.', 'The value was doubled, but $\\cos 2\\alpha\\ne2\\cos\\alpha$.', '把值乘了$2$，但$\\cos 2\\alpha\\ne2\\cos\\alpha$。')), (v ** 2, T('هذا مربع القيمة فقط.', 'That is only the square of the value.', '这只是平方。')), (-2 * v, T('ضُربت القيمة في $2$، لكن $\\cos 2\\alpha\\ne2\\cos\\alpha$.', 'The value was doubled, but $\\cos 2\\alpha\\ne2\\cos\\alpha$.', '把值乘了$2$，但$\\cos 2\\alpha\\ne2\\cos\\alpha$。')), (sp.Integer(-1), T('نُسي الحد $2\\cos^2\\alpha$.', 'The term $2\\cos^2\\alpha$ is missing.', '漏了$2\\cos^2\\alpha$。')), (v, T('هذه القيمة المعطاة نفسها؛ إشارة الناتج سالبة.', 'That is the given value itself; the result has a different sign.', '这就是已知值，结果的符号不同。'))]
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^If §, then$', 'm-trigid')
def tansign(q, F, O):
    pos = '>' in F[0]
    qs = ('I', 'III') if pos else ('II', 'IV')
    ang = {'I': (sp.pi / 3, sp.pi / 6), 'III': (4 * sp.pi / 3, 7 * sp.pi / 6), 'II': (2 * sp.pi / 3, 5 * sp.pi / 6), 'IV': (5 * sp.pi / 3, 11 * sp.pi / 6)}
    V = []
    for o in O:
        k = re.match(r'^(.*)(<|>)0$', clean(o))
        V.append((e(k[1]), k[2]))
    tests = [z for k in qs for z in ang[k]]
    ok = lambda v, z: (sp.N(v[0].subs(A_, z)) > 0) == (v[1] == '>')  # noqa: E731

    def why(i):
        z = next(z for z in tests if not ok(V[i], z))
        g = V[i][0]
        return T('جرّب $\\alpha=%s$: $\\tan\\alpha=%s$، لكن $%s=%s$.' % (L(z), L(sp.tan(z)), clean(O[i])[:-2], L(g.subs(A_, z))), 'Test $\\alpha=%s$: $\\tan\\alpha=%s$, but $%s=%s$.' % (L(z), L(sp.tan(z)), clean(O[i])[:-2], L(g.subs(A_, z))), '取$\\alpha=%s$：$\\tan\\alpha=%s$，但$%s=%s$。' % (L(z), L(sp.tan(z)), clean(O[i])[:-2], L(g.subs(A_, z))))
    return [all(ok(v, z) for z in tests) for v in V], why


@on(r'^The line § has inclination angle §\. Find §\.$|^The line § is parallel to § and has inclination angle §\. Find §\.$|^§, § and §\. Find §\.$', 'm-trigid')
def tan2(q, F, O):
    if 'parallel to' in q['stem']:
        t = slope(ln(F[1]))
        src = '\\tan\\alpha=%s' % L(t)
    elif 'line' in q['stem']:
        t = slope(ln(F[0]))
        src = '\\tan\\alpha=%s' % L(t)
    else:
        a = pairs(clean(F[0]).split('=', 1)[1])
        t = -a[0] / a[1] if 'perp' in F[2] else a[1] / a[0]
        src = '\\tan\\alpha=%s' % L(t)
    r = 2 * t / (1 - t ** 2)
    calc = '$%s,\\ \\tan 2\\alpha=\\frac{2\\tan\\alpha}{1-\\tan^2\\alpha}=%s$' % (src, L(r))
    M = [(1 / r, UPSD), (-1 / r, T('الكسر مقلوب والإشارة معكوسة.', 'The fraction is upside down and the sign is reversed.', '分数颠倒且符号反了。')), (2 * t, T('ضُرب الميل في $2$ ونُسي المقام.', 'The slope was doubled and the denominator forgotten.', '只把斜率乘$2$，漏了分母。')), (t, T('هذه $\\tan\\alpha$.', 'That is $\\tan\\alpha$.', '这是$\\tan\\alpha$。'))]
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^§, §\. Find §\.$', 'm-trigid')
def half(q, F, O):
    g, v, s, c, k = given(F)
    I = re.match(r'^\\alpha\\in[\[(](.*),(.*)[\])]$', clean(F[1]))
    m_ = (e(I[1]) + e(I[2])) / 4
    fn = re.match(r'^\\(sin|cos)', clean(F[2]))[1]
    s2 = 1 if fn == 'cos' else -1
    a = sp.sqrt((1 + s2 * c) / 2)
    sg = 1 if sp.N(NM[fn](m_)) > 0 else -1
    r = sg * a
    calc = '$\\%s\\frac{\\alpha}{2}=\\sqrt{\\frac{1%s%s}{2}}=%s$' % (fn, '+' if s2 > 0 else '-', L(c), L(r))
    M = [(-r, T('$\\frac{\\alpha}{2}$ في ربع يكون فيه $\\%s$ موجبًا.' % fn, '$\\frac{\\alpha}{2}$ is in a quadrant where $\\%s$ is positive.' % fn, '$\\frac{\\alpha}{2}$所在象限中$\\%s$为正。' % fn)), (sp.sqrt((1 - s2 * c) / 2), T('هذه قيمة الدالة الأخرى: الإشارة داخل الجذر خاطئة.', 'That is the other function: the sign under the root is wrong.', '这是另一个函数的值：根号内符号错了。')), ((1 + s2 * c) / 2, T('نُسي أخذ الجذر.', 'The root was not taken.', '忘记开方。'))]
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)
