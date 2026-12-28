"""lines, circles and conics"""
from base import *  # noqa: F401,F403
from base import on, Cond, same, witness, T, J, L, e, SIGN, UPSD, eq, Num, clean
from more import pairs, P, P1
import re
import sympy as sp

x, y = sp.symbols('x y', real=True)
SW = T('بُدّل موضعا الإحداثيين.', 'The two coordinates were swapped.', '两个坐标的位置换了。')


def ln(s):
    """equation → expression that is zero"""
    l, r = clean(s).split('=')
    return sp.expand(e(l) - e(r))


def abc(f):
    return f.coeff(x), f.coeff(y), f.subs({x: 0, y: 0})


def prop(f, g):
    a, b = abc(f), abc(g)
    return all(sp.simplify(a[i] * b[j] - a[j] * b[i]) == 0 for i in range(3) for j in range(3))


def dist(p, f):
    a, b, c = abc(f)
    return sp.sqrtdenest(sp.simplify(sp.Abs(a * p[0] + b * p[1] + c) / sp.sqrt(a ** 2 + b ** 2)))


def circ(s):
    f = sp.expand(ln(s))
    p = (-f.coeff(x, 1).subs(y, 0) / 2, -f.coeff(y, 1).subs(x, 0) / 2)
    return p, sp.expand(p[0] ** 2 + p[1] ** 2 - f.subs({x: 0, y: 0}))


def at(f, p):
    return f.subs({x: p[0], y: p[1]})


def slope(f):
    a, b, _ = abc(f)
    return None if b == 0 else -a / b


def SL(k):
    return T('عمودي بلا ميل', 'vertical, with no slope', '竖直，无斜率') if k is None else T(*['$%s$' % L(k)] * 3)


def linewhy(f, p=None, k='any', s=''):
    """why this line is not the one: wrong slope or it misses the point"""
    out = []
    m_ = slope(f)
    if k != 'any' and m_ != k:
        a, b = SL(m_), SL(k)
        out.append(T('ميله %s، والمطلوب %s.' % (a['ar'], b['ar']), 'Its slope is %s; it should be %s.' % (a['en'], b['en']), '它的斜率%s，应为%s。' % (a['zh'], b['zh'])))
    if p is not None and at(f, p) != 0:
        out.append(T('لا يمر بالنقطة $%s$: يعطي التعويض $%s\\ne0$.' % (P(p), L(at(f, p))), 'It misses the point $%s$: substituting gives $%s\\ne0$.' % (P(p), L(at(f, p))), '不过点$%s$：代入得$%s\\ne0$。' % (P(p), L(at(f, p)))))
    return J(*out)


@on(r'^Find the line through § with slope §\.$|^Find the line through § (parallel|perpendicular) to §\.$')
def through(q, F, O):
    p = pairs(F[0])
    if 'slope' in q['stem']:
        k = e(F[1])
    else:
        k = slope(ln(F[1]))
        if 'perp' in q['stem']:
            k = sp.Integer(0) if k is None else None if k == 0 else -1 / k
    V = [ln(o) for o in O]
    return [slope(v) == k and at(v, p) == 0 for v in V], lambda i: linewhy(V[i], p, k)


@on(r'^Find the line through the intersection of § and §, perpendicular to §\.$')
def thr2(q, F, O):
    f, g = ln(F[0]), ln(F[1])
    s = sp.solve([f, g], [x, y])
    p, k = (s[x], s[y]), -1 / slope(ln(F[2]))
    V = [ln(o) for o in O]
    h = T('نقطة التقاطع $%s$.' % P(p), 'The intersection is $%s$.' % P(p), '交点为$%s$。' % P(p))
    return [slope(v) == k and at(v, p) == 0 for v in V], lambda i: J(h, linewhy(V[i], p, k))


@on(r'^Find the line with §-intercept § and §-intercept §\.$')
def icp(q, F, O):
    d = {F[0].strip(): e(F[1]), F[2].strip(): e(F[3])}
    A, B = (d['x'], sp.Integer(0)), (sp.Integer(0), d['y'])
    V = [ln(o) for o in O]

    def why(i):
        a, b, c = abc(V[i])
        return T('يقطع المحورين عند $x=%s$ و$y=%s$، لا عند $%s$ و$%s$.' % (L(-c / a), L(-c / b), L(d['x']), L(d['y'])), 'It cuts the axes at $x=%s$ and $y=%s$, not at $%s$ and $%s$.' % (L(-c / a), L(-c / b), L(d['x']), L(d['y'])), '它与坐标轴交于$x=%s$、$y=%s$，而不是$%s$、$%s$。' % (L(-c / a), L(-c / b), L(d['x']), L(d['y'])))
    return [at(v, A) == 0 and at(v, B) == 0 for v in V], why


def two(o):
    return [ln(z) for z in re.split(r'\\ \\text\{or\}\\ ', clean(o))]


@on(r'^Find the lines through § with equal intercepts on the two axes\.$')
def equalc(q, F, O):
    p = pairs(F[0])
    A = [p[1] * x - p[0] * y, x + y - p[0] - p[1]]
    V = [two(o) for o in O]
    has = lambda v, f: any(prop(z, f) for z in v)  # noqa: E731

    def why(i):
        out = []
        for z in V[i]:
            if not any(prop(z, f) for f in A):
                a, b, c = abc(z)
                out.append(T('المستقيم $%s=0$ مقطعاه $%s$ و$%s$، وهما غير متساويين.' % (L(z), L(-c / a), L(-c / b)), 'The line $%s=0$ has intercepts $%s$ and $%s$, which are not equal.' % (L(z), L(-c / a), L(-c / b)), '直线$%s=0$的截距为$%s$和$%s$，不相等。' % (L(z), L(-c / a), L(-c / b))))
        if not has(V[i], A[0]):
            out.append(T('نُسي المستقيم المار بالأصل (المقطعان صفر).', 'The line through the origin (both intercepts zero) is missing.', '漏了过原点的直线（两截距都为零）。'))
        if not has(V[i], A[1]):
            out.append(T('نُسي المستقيم ذو الميل $-1$.', 'The line with slope $-1$ is missing.', '漏了斜率为$-1$的直线。'))
        return J(*out)
    return [len(v) == 2 and has(v, A[0]) and has(v, A[1]) for v in V], why


@on(r'^Find the lines parallel to § and tangent to §\.$')
def tang(q, F, O):
    f = ln(F[0])
    c, r2 = circ(F[1])
    V = [[ln(o.replace('$', '').replace('\\pm', z)) for z in '+-'] if '\\pm' in o else [ln(o)] for o in O]
    r = sp.sqrt(r2)
    ok = [slope(v[0]) == slope(f) and all(eq(dist(c, z), r) for z in v) and len(v) == 2 for v in V]

    def why(i):
        v = V[i]
        if slope(v[0]) != slope(f):
            return linewhy(v[0], None, slope(f))
        d = dist(c, v[0])
        if not eq(d, r):
            return T('بُعده عن المركز $%s$، ونصف القطر $%s$؛ المماس يحتاج تساويهما.' % (L(d), L(r)), 'Its distance from the centre is $%s$ and the radius is $%s$; a tangent needs them equal.' % (L(d), L(r)), '到圆心的距离为$%s$，半径为$%s$；相切要求相等。' % (L(d), L(r)))
        return T('هذا مماس واحد، ويوجد مماس ثانٍ في الجهة الأخرى.', 'This is one tangent; there is a second one on the other side.', '这只是一条切线，另一侧还有一条。')
    return ok, why


@on(r'^Find the (inclination angle|slope) of the line through §( and §)\.$|^The inclination angle of a line is §\. Its slope is$|^Find the inclination angle of the line §\.$|^Find the slope of §\.$')
def slp(q, F, O):
    s = q['stem']
    ang = s.startswith('Find the inclination')
    M = []
    if s.startswith('The inclination'):
        k = sp.tan(e(F[0]))
        calc = '$k=\\tan%s=%s$' % (clean(F[0]).replace('^\\circ', '^{\\circ}'), L(k))
        M = [(sp.Integer(0), T('الميل $0$ للمستقيم الأفقي (زاوية $0^{\\circ}$).', 'Slope $0$ is for a horizontal line (angle $0^{\\circ}$).', '斜率$0$是水平线（倾斜角$0^{\\circ}$）。'))]
    elif len(F) == 2:
        a, b = pairs(F[0]), pairs(F[1])
        k = sp.simplify((b[1] - a[1]) / (b[0] - a[0]))
        calc = '$k=\\frac{%s-%s}{%s-%s}=%s$' % (L(b[1]), L(a[1]) if a[1] >= 0 else P1(a[1]), L(b[0]), L(a[0]) if a[0] >= 0 else P1(a[0]), L(k))
        if k:
            M = [(-1 / k, T('الكسر مقلوب والإشارة معكوسة.', 'The fraction is upside down and the sign is reversed.', '分数颠倒且符号反了。')), ]
        M += [(sp.Integer(0), T('الميل $0$ يعني أن النقطتين على ارتفاع واحد، وهما ليستا كذلك.', 'Slope $0$ would mean the two points are at the same height, which they are not.', '斜率$0$意味着两点等高，但它们不等高。'))]
    else:
        f = ln(F[0])
        a, b, c = abc(f)
        k = slope(f)
        calc = '$k=-\\frac{A}{B}=%s$' % L(k)
        M = [(-1 / k, T('الكسر مقلوب والإشارة معكوسة.', 'The fraction is upside down and the sign is reversed.', '分数颠倒且符号反了。'))]
    if ang:
        deg = sp.atan(k) * 180 / sp.pi
        deg = deg + 180 if deg < 0 else deg
        V = [e(o) * 180 / sp.pi for o in O]

        def why(i):
            t = sp.tan(V[i] * sp.pi / 180)
            h = SIGN if eq(t, -k) else None
            return J(h, T('ميل هذه الزاوية $\\tan%s^{\\circ}=%s$، لكن %s.' % (L(V[i]), L(t), calc), 'This angle has slope $\\tan%s^{\\circ}=%s$, but %s.' % (L(V[i]), L(t), calc), '此角对应的斜率$\\tan%s^{\\circ}=%s$，而%s。' % (L(V[i]), L(t), calc)))
        return [eq(v, deg) for v in V], why
    return Num(k, [z for z in M if not eq(z[0], k)], calc=calc)


@on(r'^Find the §- and §-intercepts of §\.$|^For the line §, the slope § and §-intercept § are$')
def pairline(q, F, O):
    f = ln(F[-1] if q['stem'].startswith('Find') else F[0])
    a, b, c = abc(f)
    ic = q['stem'].startswith('Find')
    A = (-c / a, -c / b) if ic else (-a / b, -c / b)
    n = ('x', 'y') if ic else ('k', 'b')
    V = [tuple(e(re.sub(r'^.*=', '', z)) for z in clean(o).split(',\\ ')) for o in O]
    how = ('ضع $y=0$: $x=%s$، وضع $x=0$: $y=%s$.' % (L(A[0]), L(A[1])), 'Put $y=0$: $x=%s$; put $x=0$: $y=%s$.' % (L(A[0]), L(A[1])), '令$y=0$得$x=%s$；令$x=0$得$y=%s$。' % (L(A[0]), L(A[1]))) if ic else ('بعزل $y$: $k=%s,\\ b=%s$.' % (L(A[0]), L(A[1])), 'Solving for $y$: $k=%s,\\ b=%s$.' % (L(A[0]), L(A[1])), '解出$y$：$k=%s,\\ b=%s$。' % (L(A[0]), L(A[1])))

    def why(i):
        v = V[i]
        if v == (A[1], A[0]):
            t = T('بُدّل المقطعان.', 'The two intercepts were swapped.', '两个截距弄反了。')
        elif v == (-A[0], -A[1]):
            t = T('الإشارتان معكوستان.', 'Both signs are reversed.', '两个符号都反了。')
        elif v == (-A[1], -A[0]):
            t = T('بُدّل المقطعان وعُكست الإشارتان.', 'The intercepts were swapped and both signs reversed.', '两截距弄反且符号反了。')
        else:
            j = 0 if v[0] != A[0] else 1
            t = T('إشارة $%s$ خاطئة.' % n[j], 'The sign of $%s$ is wrong.' % n[j], '$%s$的符号错了。' % n[j])
        return J(t, T(*how))
    return [v == A for v in V], why


@on(r'^Find the §-intercept of §\.$')
def onei(q, F, O):
    f = ln(F[1])
    a, b, c = abc(f)
    yy = F[0].strip() == 'y'
    r = -c / b if yy else -c / a
    M = [(-c / a if yy else -c / b, T('هذا المقطع مع المحور الآخر.', 'That is the intercept on the other axis.', '这是在另一坐标轴上的截距。'))]
    return Num(r, [z for z in M if not eq(z[0], r)], calc='$%s=0\\Rightarrow %s=%s$' % ('x' if yy else 'y', 'y' if yy else 'x', L(r)))


@on(r'^Find the distance between § and §\.$')
def d2(q, F, O):
    a, b = pairs(F[0]), pairs(F[1])
    u, v = abs(b[0] - a[0]), abs(b[1] - a[1])
    r = sp.sqrt(u ** 2 + v ** 2)
    calc = '$\\sqrt{%s^2+%s^2}=%s$' % (L(u), L(v), L(r))
    M = [(u + v, T('جُمع الفرقان بدل أخذ جذر مجموع مربعيهما.', 'The two differences were added instead of taking the root of the sum of squares.', '把两个差直接相加，没有取平方和的根。')), (u ** 2 + v ** 2, T('نُسي أخذ الجذر.', 'The root was not taken.', '忘记开方。')), (sp.sqrt(u + v), T('لم يُربَّع الفرقان.', 'The differences were not squared.', '差没有平方。')), (sp.sqrt((a[0] + b[0]) ** 2 + (a[1] + b[1]) ** 2), T('جُمعت الإحداثيات بدل طرحها.', 'The coordinates were added instead of subtracted.', '坐标应相减却相加了。')), (sp.sqrt(abs(u ** 2 - v ** 2)), T('طُرح المربعان بدل جمعهما.', 'The squares were subtracted instead of added.', '平方应相加却相减了。'))]
    for z in ((a[0] + b[0], b[1] - a[1]), (b[0] - a[0], a[1] + b[1])):
        M.append((sp.sqrt(z[0] ** 2 + z[1] ** 2), T('خطأ في إشارة أحد الفرقين.', 'One of the differences has a sign error.', '其中一个差的符号错了。')))
    return Num(r, [z for z in M if not eq(z[0], r)], calc=calc)


@on(r'^Find the midpoint of § and §\.$')
def mid(q, F, O):
    a, b = pairs(F[0]), pairs(F[1])
    A = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    V = [tuple(pairs(o)) for o in O]
    calc = '$(\\frac{%s+%s}{2},\\frac{%s+%s}{2})=%s$' % (L(a[0]), L(b[0]) if b[0] >= 0 else P1(b[0]), L(a[1]), L(b[1]) if b[1] >= 0 else P1(b[1]), P(A))

    def why(i):
        v = V[i]
        D = ((b[0] - a[0]) / 2, (b[1] - a[1]) / 2)
        t = None
        if v == (2 * A[0], 2 * A[1]):
            t = T('جُمع الإحداثيان ونُسيت القسمة على $2$.', 'The coordinates were added but not divided by $2$.', '相加后忘了除以$2$。')
        elif v in (D, (-D[0], -D[1])):
            t = T('طُرحت الإحداثيات بدل جمعها.', 'The coordinates were subtracted instead of added.', '坐标应相加却相减了。')
        elif v == (A[1], A[0]):
            t = SW
        elif v == (-A[0], -A[1]):
            t = T('الإشارتان معكوستان.', 'Both signs are reversed.', '两个符号都反了。')
        return J(t, T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc))
    return [v == A for v in V], why


@on(r'^Find the distance from § to the line §\.$|^Find the distance from the center of § to the line §\.$|^Find the distance between the parallel lines § and §\.$')
def dl(q, F, O):
    f = ln(F[1])
    if 'parallel' in q['stem']:
        g, h = ln(F[0]), f
        a, b, c = abc(g)
        a2, b2, c2 = abc(h)
        k = a2 / a if a else b2 / b
        N, D = abs(c - c2 / k), sp.sqrt(a ** 2 + b ** 2)
        bad = abs(c - c2)
        r = N / D
        calc = '$\\frac{|%s-%s|}{\\sqrt{%s^2+%s^2}}=%s$' % (L(c), L(c2 / k) if c2 / k >= 0 else P1(c2 / k), L(a), L(b) if b >= 0 else P1(b), L(r))
        M = [(bad / sp.sqrt(a2 ** 2 + b2 ** 2), T('لم تُوحَّد معاملات المستقيمين قبل الطرح.', 'The coefficients of the two lines were not made equal first.', '没有先把两直线的系数化成相同。')), (bad / D, T('لم تُوحَّد معاملات المستقيمين قبل الطرح.', 'The coefficients of the two lines were not made equal first.', '没有先把两直线的系数化成相同。')), (N, T('نُسيت القسمة على $\\sqrt{A^2+B^2}$.', 'The division by $\\sqrt{A^2+B^2}$ was forgotten.', '忘了除以$\\sqrt{A^2+B^2}$。'))]
        if (c - c2 / k) and (abs(c + c2 / k)):
            M.append((abs(c + c2 / k) / D, T('جُمع الثابتان بدل طرحهما.', 'The constants were added instead of subtracted.', '常数应相减却相加了。')))
    else:
        cen = 'center' in q['stem']
        p = circ(F[0])[0] if cen else pairs(F[0])
        a, b, c = abc(f)
        N, D = abs(a * p[0] + b * p[1] + c), sp.sqrt(a ** 2 + b ** 2)
        r = N / D
        if 0 in (a, b):
            nm, v0, pv = ('x', -c / a, p[0]) if b == 0 else ('y', -c / b, p[1])
            calc = '$|%s-%s|=%s$' % (L(pv), L(v0) if v0 >= 0 else P1(v0), L(r))
        else:
            calc = '$\\frac{|%s|}{\\sqrt{%s^2+%s^2}}=%s$' % (L(a * p[0] + b * p[1] + c), L(a), L(b) if b >= 0 else P1(b), L(r))
        if cen:
            calc = '$C%s$: ' % P(p) + calc
        M = [(N, T('نُسيت القسمة على $\\sqrt{A^2+B^2}$.', 'The division by $\\sqrt{A^2+B^2}$ was forgotten.', '忘了除以$\\sqrt{A^2+B^2}$。')), (N / D ** 2, T('قُسم على $A^2+B^2$ دون جذر.', 'It was divided by $A^2+B^2$ without the root.', '除以了$A^2+B^2$，没有开方。')), (abs(a * p[0] + b * p[1]) / D, T('نُسي الثابت $C$ في معادلة المستقيم.', 'The constant $C$ of the line was left out.', '漏了直线方程中的常数$C$。'))]
        for s1, s2, s3 in ((-1, 1, 1), (1, -1, 1), (1, 1, -1)):
            z = abs(s1 * a * p[0] + s2 * b * p[1] + s3 * c) / D
            M.append((z, T('خطأ في إشارة أحد الحدود داخل القيمة المطلقة.', 'One term inside the absolute value has a sign error.', '绝对值内有一项符号错了。')))
        if cen:
            r2 = circ(F[0])[1]
            M += [(sp.sqrt(r2), T('هذا نصف قطر الدائرة.', 'That is the radius of the circle.', '这是圆的半径。')), (r2, T('هذا مربع نصف القطر.', 'That is the square of the radius.', '这是半径的平方。'))]
        M.append((r + 1, None))
        M = [z for z in M if z[1]]
    return Num(r, [z for z in M if not eq(z[0], r)], None, calc)


@on(r'^Find the intersection point of § and §\.$')
def inter(q, F, O):
    f, g = ln(F[0]), ln(F[1])
    s = sp.solve([f, g], [x, y])
    A = (s[x], s[y])
    V = [tuple(pairs(o)) for o in O]

    def why(i):
        k = F[0] if at(f, V[i]) != 0 else F[1]
        h = ln(k)
        t = SW if V[i] == (A[1], A[0]) else None
        return J(t, T('لا تحقق $%s$: يعطي التعويض $%s=0$.' % (clean(k), L(at(h, V[i]))), 'It does not satisfy $%s$: substituting gives $%s=0$.' % (clean(k), L(at(h, V[i]))), '不满足$%s$：代入得$%s=0$。' % (clean(k), L(at(h, V[i])))))
    return [v == A for v in V], why


@on(r'^§, §, § are collinear\. Find §\.$')
def coll(q, F, O):
    k = sp.Symbol('k', real=True)
    a, b, c = [pairs(z) for z in F[:3]]
    m0 = (c[1] - a[1]) / (c[0] - a[0])
    r = sp.solve((b[1] - a[1]) - m0 * (b[0] - a[0]), k)[0]

    def chk(v):
        return J(SIGN if eq(v, -r) and r != 0 else None, T('عندها ميل $AB$ هو $%s$ وميل $AC$ هو $%s$، وهما مختلفان.' % (L((v - a[1]) / (b[0] - a[0])), L(m0)), 'Then the slope of $AB$ is $%s$ and that of $AC$ is $%s$, which differ.' % (L((v - a[1]) / (b[0] - a[0])), L(m0)), '此时$AB$斜率为$%s$，$AC$斜率为$%s$，不相等。' % (L((v - a[1]) / (b[0] - a[0])), L(m0))))
    n = Num(r, [], chk)
    n.why = chk
    return n


@on(r'^§, § and §\. Find §\.$', 'm-line')
def pl(q, F, O):
    s = sp.Symbol(F[3].strip(), real=True)
    f, g = [ln(z.split(':', 1)[1]) for z in F[:2]]
    a, b, a2, b2 = f.coeff(x), f.coeff(y), g.coeff(x), g.coeff(y)
    par = 'parallel' in F[2]
    ex = sp.expand(a * b2 - a2 * b if par else a * a2 + b * b2)
    A = set(sp.solve(ex, s))
    V = [set(e(re.sub(r'^.*=', '', z)) for z in re.split(r'\\ \\text\{or\}\\ ', clean(o))) for o in O]
    ot = set(sp.solve(a * a2 + b * b2 if par else a * b2 - a2 * b, s))
    n = ('التوازي', 'parallel lines', '平行') if par else ('التعامد', 'perpendicular lines', '垂直')
    n2 = ('التعامد', 'perpendicular lines', '垂直') if par else ('التوازي', 'parallel lines', '平行')
    c = '$%s=0$' % L(ex)

    def why(i):
        w = next((v for v in V[i] if v not in A), None)
        if w is None:
            m_ = next(v for v in A if v not in V[i])
            return T('نُسي الحل $%s=%s$؛ شرط %s: %s.' % (s, L(m_), n[0], c), 'The solution $%s=%s$ is missing; the condition for %s is %s.' % (s, L(m_), n[1], c), '漏了解$%s=%s$；%s条件为%s。' % (s, L(m_), n[2], c))
        t = T('هذا من شرط %s.' % n2[0], 'That comes from the condition for %s.' % n2[1], '用了%s的条件。' % n2[2]) if w in ot else SIGN if -w in A else None
        return J(t, T('شرط %s: %s، وعند $%s=%s$ يعطي $%s$.' % (n[0], c, s, L(w), L(ex.subs(s, w))), 'The condition for %s is %s; with $%s=%s$ it gives $%s$.' % (n[1], c, s, L(w), L(ex.subs(s, w))), '%s条件：%s；$%s=%s$时得$%s$。' % (n[2], c, s, L(w), L(ex.subs(s, w)))))
    return [v == A for v in V], why


@on(r'^The lines §, §, § pass through one point\. Find §\.$')
def conc(q, F, O):
    s = sp.Symbol(F[3].strip(), real=True)
    f = [ln(z) for z in F[:3]]
    k = [z for z in f if s in z.free_symbols][0]
    o = [z for z in f if s not in z.free_symbols]
    p = sp.solve(o, [x, y])
    p = (p[x], p[y])
    ex = at(k, p)
    r = sp.solve(ex, s)[0]

    def chk(v):
        return J(SIGN if eq(v, -r) else None, T('الآخران يتقاطعان في $%s$، وعند $%s=%s$ يعطي المستقيم الأول $%s\\ne0$.' % (P(p), s, L(v), L(ex.subs(s, v))), 'The other two meet at $%s$; with $%s=%s$ the remaining line gives $%s\\ne0$ there.' % (P(p), s, L(v), L(ex.subs(s, v))), '另两条直线交于$%s$；$%s=%s$时代入得$%s\\ne0$。' % (P(p), s, L(v), L(ex.subs(s, v)))))
    n = Num(r, [], chk)
    n.why = chk
    return n


@on(r'^§, § and the (inclination angle|slope|perpendicular bisector) of § is §\. Find §\.$')
def ab(q, F, O):
    s = sp.Symbol(F[4].strip(), real=True)
    a, b = pairs(F[0]), pairs(F[1])
    if 'bisector' in q['stem']:
        f = ln(F[3])
        M_ = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        ex = sp.expand(at(f, M_) * 2)
        r = sp.solve(ex, s)[0]

        def chk(v):
            w = (M_[0].subs(s, v) if hasattr(M_[0], 'subs') else M_[0], M_[1].subs(s, v) if hasattr(M_[1], 'subs') else M_[1])
            return J(SIGN if eq(v, -r) else None, T('عندها منتصف $AB$ هو $%s$، ولا يقع على $%s$.' % (P(w), clean(F[3])), 'Then the midpoint of $AB$ is $%s$, which is not on $%s$.' % (P(w), clean(F[3])), '此时$AB$中点为$%s$，不在$%s$上。' % (P(w), clean(F[3]))))
    else:
        k = sp.tan(e(F[3])) if 'incl' in q['stem'] else e(F[3])
        sl = (b[1] - a[1]) / (b[0] - a[0])
        r = sp.solve(sp.Eq(sl, k), s)[0]

        def chk(v):
            return J(SIGN if eq(v, -r) else None, T('عند $%s=%s$ يكون ميل $AB$ هو $%s$ لا $%s$.' % (s, L(v), L(sl.subs(s, v)), L(k)), 'With $%s=%s$ the slope of $AB$ is $%s$, not $%s$.' % (s, L(v), L(sl.subs(s, v)), L(k)), '$%s=%s$时$AB$斜率为$%s$，不是$%s$。' % (s, L(v), L(sl.subs(s, v)), L(k))))
    n = Num(r, [], chk)
    n.why = chk
    return n


@on(r'^Find the perpendicular bisector of §, §\.$')
def pbis(q, F, O):
    a, b = pairs(F[0]), pairs(F[1])
    k = -(b[0] - a[0]) / (b[1] - a[1])
    M_ = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    V = [ln(o) for o in O]
    h = T('منتصف $AB$ هو $%s$ وميل العمود $%s$.' % (P(M_), L(k)), 'The midpoint of $AB$ is $%s$ and the perpendicular slope is $%s$.' % (P(M_), L(k)), '$AB$中点为$%s$，垂线斜率为$%s$。' % (P(M_), L(k)))
    return [slope(v) == k and at(v, M_) == 0 for v in V], lambda i: J(h, linewhy(V[i], M_, k))


@on(r'^Find the reflection of § in the line §\.$')
def refl(q, F, O):
    p, f = pairs(F[0]), ln(F[1])
    a, b, c = abc(f)
    t = 2 * at(f, p) / (a ** 2 + b ** 2)
    A = (p[0] - a * t, p[1] - b * t)
    H = ((A[0] + p[0]) / 2, (A[1] + p[1]) / 2)
    V = [tuple(pairs(o)) for o in O]

    def why(i):
        v = V[i]
        if v == H:
            return T('هذه قدم العمود على المستقيم، والصورة تبعد المسافة نفسها خلفه.', 'That is the foot of the perpendicular; the image is the same distance beyond it.', '这是垂足；对称点在直线另一侧等距处。')
        w = ((v[0] + p[0]) / 2, (v[1] + p[1]) / 2)
        if at(f, w) != 0:
            return T('منتصف الوصلة $%s$ لا يقع على المستقيم.' % P(w), 'The midpoint $%s$ of the segment is not on the line.' % P(w), '连线中点$%s$不在直线上。' % P(w))
        return T('المنتصف على المستقيم، لكن الوصلة ليست عمودية عليه.', 'The midpoint is on the line, but the segment is not perpendicular to it.', '中点在直线上，但连线与直线不垂直。')
    return [v == A for v in V], why


# ---------------------------------------------------------------- circles
def CS(p, r2):
    g = lambda n, v: n if v == 0 else '(%s%s%s)' % (n, '-' if v > 0 else '+', L(abs(v)))  # noqa: E731
    return '%s^2+%s^2=%s' % (g('x', p[0]), g('y', p[1]), L(r2))


def circwhy(v, c, r2, calc=None):
    p, w = circ(v)
    out = []
    if p != tuple(c):
        out.append(T('مركزه $%s$ لا $%s$.' % (P(p), P(c)), 'Its centre is $%s$, not $%s$.' % (P(p), P(c)), '圆心是$%s$，不是$%s$。' % (P(p), P(c))))
    if w != r2:
        t = None
        if w ** 2 == r2:
            t = T('كُتب $r$ بدل $r^2$.', '$r$ was written instead of $r^2$.', '写了$r$而不是$r^2$。')
        out.append(J(t, T('فيه $r^2=%s$، والصحيح $r^2=%s$.' % (L(w), L(r2)), 'It has $r^2=%s$; it should be $r^2=%s$.' % (L(w), L(r2)), '其中$r^2=%s$，应为$r^2=%s$。' % (L(w), L(r2)))))
    return J(*out)


@on(r'^Find the circle with (center § passing through §|center § tangent to the §-axis|diameter §, §, §)\.$')
def ceq(q, F, O):
    if 'diameter' in q['stem']:
        a, b = pairs(F[1]), pairs(F[2])
        c = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        r2 = (a[0] - c[0]) ** 2 + (a[1] - c[1]) ** 2
    else:
        c = tuple(pairs(F[0]))
        if 'tangent' in q['stem']:
            r2 = (c[0] if F[1].strip() == 'y' else c[1]) ** 2
        else:
            p = pairs(F[1])
            r2 = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2
    return [circ(o) == (tuple(c), r2) for o in O], lambda i: circwhy(O[i], c, r2)


@on(r'^Find the center and radius of §\.$|^Find the center of the circle §\.$|^Find the radius of the circle §\.$')
def cr(q, F, O):
    c, r2 = circ(F[0])
    r = sp.sqrt(r2)
    std = '$%s$' % CS(c, r2)
    if 'radius of the' in q['stem'] and 'center' not in q['stem']:
        f = ln(F[0])
        M = [(r2, T('هذا $r^2$؛ نُسي أخذ الجذر.', 'That is $r^2$; the root was not taken.', '这是$r^2$，忘记开方。')), (2 * r, T('هذا القطر، والمطلوب نصف القطر.', 'That is the diameter; the radius is asked.', '这是直径，所求为半径。')), (sp.sqrt(abs(f.subs({x: 0, y: 0}))), T('أُخذ جذر الحد الثابت دون إكمال المربع.', 'The root of the constant was taken without completing the square.', '没有配方就取了常数项的根。'))]
        return Num(r, [z for z in M if not eq(z[0], r)], None, std)
    V = []
    for o in O:
        k = clean(o).split(',\\ r=')
        V.append((tuple(pairs(k[0])), e(k[1]) if len(k) > 1 else r))

    def why(i):
        p, w = V[i]
        out = []
        if p != c:
            if p == (-c[0], -c[1]):
                out.append(T('إشارتا المركز معكوستان.', 'The signs of the centre are reversed.', '圆心坐标的符号反了。'))
            elif p == (2 * c[0], 2 * c[1]):
                out.append(T('نُسيت القسمة على $2$ في إحداثيات المركز.', 'The centre was not divided by $2$.', '圆心坐标忘了除以$2$。'))
            elif p == (-2 * c[0], -2 * c[1]):
                out.append(T('أُخذت المعاملات نفسها دون القسمة على $-2$.', 'The coefficients were taken without dividing by $-2$.', '直接取了系数，没有除以$-2$。'))
            else:
                out.append(T('المركز خاطئ.', 'The centre is wrong.', '圆心错了。'))
        if not eq(w, r):
            out.append(T('كُتب $r^2$ بدل $r$.', '$r^2$ was written instead of $r$.', '把$r^2$写成了$r$。') if eq(w, r2) else T('نصف القطر خاطئ.', 'The radius is wrong.', '半径错了。'))
        return J(*out, T('بإكمال المربع: %s.' % std, 'Completing the square: %s.' % std, '配方得：%s。' % std))
    return [p == c and eq(w, r) for p, w in V], why


@on(r'^Find the length of the chord cut by the circle § on the line §\.$')
def chord(q, F, O):
    c, r2 = circ(F[0])
    d = dist(c, ln(F[1]))
    r = 2 * sp.sqrt(sp.nsimplify(sp.simplify(r2 - d ** 2)))
    calc = '$2\\sqrt{r^2-d^2}=2\\sqrt{%s-%s}=%s$' % (L(r2), L(sp.simplify(d ** 2)), L(r))
    M = [(r / 2, T('هذا نصف الوتر؛ نُسي الضرب في $2$.', 'That is half the chord; the factor $2$ is missing.', '这是半弦长，忘了乘$2$。')), (2 * sp.sqrt(sp.simplify(r2 + d ** 2)), T('جُمع $d^2$ بدل طرحه.', '$d^2$ was added instead of subtracted.', '$d^2$应减却加了。'))]
    return Num(r, [z for z in M if not eq(z[0], r)], None, calc)


POS = {'intersecting': ('التقاطع', 'crossing', '相交'), 'tangent': ('التماس', 'touching', '相切'), 'separate': ('الانفصال', 'being separate', '相离'), 'passes': ('المرور بالمركز', 'passing through the centre', '过圆心'), 'externally tangent': ('التماس الخارجي', 'external tangency', '外切'), 'internally tangent': ('التماس الداخلي', 'internal tangency', '内切'), 'externally separate': ('الانفصال', 'being separate', '外离')}


@on(r'^The position of the line § relative to the circle § is$')
def posl(q, F, O):
    c, r2 = circ(F[1])
    d, r = dist(c, ln(F[0])), sp.sqrt(r2)
    k = 'passes' if d == 0 else 'tangent' if eq(d, r) else 'intersecting' if sp.N(d - r) < 0 else 'separate'
    V = [o.split(' ')[0] for o in O]
    nd = {'passes': 'd=0', 'tangent': 'd=r', 'intersecting': 'd<r', 'separate': 'd>r'}
    return [v == k for v in V], lambda i: T('%s يعني $%s$، لكن $d=%s$ و$r=%s$.' % (POS[V[i]][0], nd[V[i]], L(d), L(r)), '%s needs $%s$, but $d=%s$ and $r=%s$.' % (POS[V[i]][1].capitalize(), nd[V[i]], L(d), L(r)), '%s要求$%s$，而$d=%s$，$r=%s$。' % (POS[V[i]][2], nd[V[i]], L(d), L(r)))


@on(r'^The position of circles § and § is$')
def posc(q, F, O):
    (c, a), (p, b) = circ(F[0]), circ(F[1])
    d, r, s = sp.sqrt((c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2), sp.sqrt(a), sp.sqrt(b)
    k = 'externally tangent' if eq(d, r + s) else 'internally tangent' if eq(d, abs(r - s)) else 'externally separate' if sp.N(d - r - s) > 0 else 'intersecting' if sp.N(d - abs(r - s)) > 0 else 'inside'
    nd = {'externally tangent': 'd=r_1+r_2', 'internally tangent': 'd=|r_1-r_2|', 'externally separate': 'd>r_1+r_2', 'intersecting': '|r_1-r_2|<d<r_1+r_2'}
    h = '$d=%s,\\ r_1+r_2=%s,\\ |r_1-r_2|=%s$' % (L(d), L(r + s), L(abs(r - s)))
    return [o.strip() == k for o in O], lambda i: T('%s يحتاج $%s$، وهنا %s.' % (POS[O[i].strip()][0], nd[O[i].strip()], h), '%s needs $%s$; here %s.' % (POS[O[i].strip()][1].capitalize(), nd[O[i].strip()], h), '%s要求$%s$，这里%s。' % (POS[O[i].strip()][2], nd[O[i].strip()], h))


@on(r'^The circle § is (externally|internally) tangent to §( \(§\)| with §)\. Find §\.$')
def ctang(q, F, O):
    c, a = circ(F[0])
    p = circ(clean(F[1]).replace('=r^2', '=1'))[0]
    d, r1 = sp.sqrt((c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2), sp.sqrt(a)
    ex = 'externally' in q['stem']
    r = d - r1 if ex else d + r1
    calc = '$%s\\Rightarrow r=%s$' % ('d=r+%s=%s' % (L(r1), L(d)) if ex else 'd=r-%s=%s' % (L(r1), L(d)), L(r))
    M = [(d, T('هذه المسافة بين المركزين.', 'That is the distance between the centres.', '这是圆心距。')), (r1, T('هذا نصف قطر الدائرة المعطاة.', 'That is the radius of the given circle.', '这是已知圆的半径。')), (d + r1 if ex else d - r1, T('هذا للتماس %s.' % ('الداخلي' if ex else 'الخارجي'), 'That is for %s tangency.' % ('internal' if ex else 'external'), '那是%s的情形。' % ('内切' if ex else '外切')))]
    return Num(r, [z for z in M if not eq(z[0], r)], None, calc)


def vals(o):
    o = clean(o)
    out = []
    for z in re.split(r'\\ \\text\{or\}\\ ', o):
        z = re.sub(r'^.*=', '', z)
        out += [e(z.replace('\\pm', '')), -e(z.replace('\\pm', ''))] if '\\pm' in z else [e(z)]
    return out


@on(r'^The line § cuts a chord of length § from the circle §\. Find §\.$|^The distance from the center of § to the line § is §\. Find §\.$')
def param(q, F, O):
    s = sp.Symbol(F[3].strip(), real=True)
    if 'chord' in q['stem']:
        f, (c, r2) = ln(F[0]), circ(F[2])
        d2_ = r2 - (e(F[1]) / 2) ** 2
    else:
        f, (c, r2) = ln(F[1]), circ(F[0])
        d2_ = e(F[2]) ** 2
    a, b, k = f.coeff(x), f.coeff(y), f.subs({x: 0, y: 0})
    ex = sp.expand((a * c[0] + b * c[1] + k) ** 2 - d2_ * (a ** 2 + b ** 2))
    A = sorted(sp.solve(ex, s), key=lambda v: sp.N(v))
    V = [vals(o) for o in O]
    isin = lambda v, B: any(eq(v, w) for w in B)  # noqa: E731

    def why(i):
        w = next((v for v in V[i] if not isin(v, A)), None)
        if w is None:
            m_ = next(v for v in A if not isin(v, V[i]))
            return T('نُسي الحل $%s=%s$، وبُعد المركز فيه صحيح أيضًا.' % (s, L(m_)), 'The solution $%s=%s$ is missing; the distance from the centre is right there too.' % (s, L(m_)), '漏了解$%s=%s$，此时圆心到直线的距离同样符合。' % (s, L(m_)))
        d = sp.sqrt(sp.nsimplify(sp.simplify(((a * c[0] + b * c[1] + k) ** 2 / (a ** 2 + b ** 2)).subs(s, w))))
        return T('عند $%s=%s$ يكون بُعد المركز عن المستقيم $%s$ لا $%s$.' % (s, L(w), L(d), L(sp.sqrt(d2_))), 'With $%s=%s$ the distance from the centre to the line is $%s$, not $%s$.' % (s, L(w), L(d), L(sp.sqrt(d2_))), '$%s=%s$时圆心到直线的距离为$%s$，不是$%s$。' % (s, L(w), L(d), L(sp.sqrt(d2_))))
    return [len(v) == len(A) and all(isin(w, A) for w in v) for v in V], why


@on(r'^§ represents a circle\. Find the range of §\.$')
def rep(q, F, O):
    s = sp.Symbol('m', real=True)
    c, r2 = circ(F[0])
    b = sp.solve(r2, s)[0]
    S = sp.Interval.open(-sp.oo, b)
    V = [Cond(clean(o).replace('m', 'x')).set() for o in O]

    def why(i):
        v = b if V[i].contains(b) == True and witness(V[i], S) == b else witness(V[i], S)  # noqa: E712
        if v is None:
            v = witness(S, V[i])
            return T('يفقد $m=%s$، وعندها $r^2=%s>0$.' % (L(v), L(r2.subs(s, v))), 'It loses $m=%s$, where $r^2=%s>0$.' % (L(v), L(r2.subs(s, v))), '漏掉$m=%s$，此时$r^2=%s>0$。' % (L(v), L(r2.subs(s, v))))
        z = r2.subs(s, v)
        w = ('نقطة واحدة وليست دائرة', 'a single point, not a circle', '只是一个点，不是圆') if z == 0 else ('مجموعة خالية', 'nothing at all', '不表示任何图形')
        return T('عند $m=%s$ يصير $r^2=%s$: %s.' % (L(v), L(z), w[0]), 'With $m=%s$, $r^2=%s$: %s.' % (L(v), L(z), w[1]), '$m=%s$时$r^2=%s$，%s。' % (L(v), L(z), w[2]))
    return [same(S, v) for v in V], why


# ---------------------------------------------------------------- conics
def par(s):
    l, r = clean(s).split('=')
    k = re.match(r'^([xy])\^2$', l)
    v = k[1]
    f = e(r)
    o = 'y' if v == 'x' else 'x'
    return o, f.coeff(y if o == 'y' else x) / 4  # axis, p/2 with sign


@on(r'^Find the focus of the parabola §\.$')
def pfoc(q, F, O):
    ax, h = par(F[0])
    A = (h, 0) if ax == 'x' else (0, h)
    V = [tuple(pairs(o)) for o in O]
    calc = T('$2p=%s$، والمحور هو $%s$، فالبؤرة $%s$.' % (L(abs(4 * h)), ax, P(A)), '$2p=%s$ and the axis is $%s$, so the focus is $%s$.' % (L(abs(4 * h)), ax, P(A)), '$2p=%s$，对称轴为$%s$轴，焦点为$%s$。' % (L(abs(4 * h)), ax, P(A)))

    def why(i):
        a, b = V[i]
        n = a if a != 0 else b
        out = []
        if (a != 0) != (ax == 'x'):
            out.append(T('البؤرة على محور الحد غير المربع، أي $%s$.' % ax, 'The focus is on the axis of the letter that is not squared, $%s$.' % ax, '焦点在不带平方的$%s$轴上。' % ax))
        if n * h < 0:
            out.append(T('الاتجاه معكوس.', 'The direction is reversed.', '方向反了。'))
        if abs(n) == 2 * abs(h):
            out.append(T('أُخذ $p$ بدل $\\frac{p}{2}$.', '$p$ was used instead of $\\frac{p}{2}$.', '用了$p$而不是$\\frac{p}{2}$。'))
        elif abs(n) == 4 * abs(h):
            out.append(T('أُخذ المعامل نفسه دون القسمة على $4$.', 'The coefficient was not divided by $4$.', '系数没有除以$4$。'))
        return J(*out, calc)
    return [v == A for v in V], why


@on(r'^Find the directrix of the parabola §\.$')
def pdir(q, F, O):
    ax, h = par(F[0])
    A = (ax, -h)
    V = [(clean(o).split('=')[0].strip(), e(clean(o).split('=')[1])) for o in O]
    calc = T('البؤرة $%s=%s$، والدليل على الجهة الأخرى: $%s=%s$.' % (ax, L(h), ax, L(-h)), 'The focus is at $%s=%s$ and the directrix is on the other side: $%s=%s$.' % (ax, L(h), ax, L(-h)), '焦点在$%s=%s$，准线在另一侧：$%s=%s$。' % (ax, L(h), ax, L(-h)))

    def why(i):
        a, n = V[i]
        out = []
        if a != ax:
            out.append(T('الدليل عمودي على محور القطع $%s$.' % ax, 'The directrix is perpendicular to the axis $%s$ of the parabola.' % ax, '准线垂直于抛物线的对称轴$%s$。' % ax))
        if n * h > 0:
            out.append(T('هذه جهة البؤرة.', 'That is the side of the focus.', '那是焦点一侧。'))
        if abs(n) != abs(h):
            out.append(T('القيمة ليست $\\frac{p}{2}=%s$.' % L(abs(h)), 'The value is not $\\frac{p}{2}=%s$.' % L(abs(h)), '数值不是$\\frac{p}{2}=%s$。' % L(abs(h))))
        return J(*out, calc)
    return [v == A for v in V], why


def conic(s):
    """(kind, axis of the foci, a², b², c²)"""
    f = ln(s)
    X2, Y2, k = f.coeff(x, 2), f.coeff(y, 2), -f.subs({x: 0, y: 0})
    A, B = k / X2, k / Y2
    if A > 0 and B > 0:
        return ('E', 'x', A, B, A - B) if A > B else ('E', 'y', B, A, B - A)
    return ('H', 'x', A, -B, A - B) if A > 0 else ('H', 'y', B, -A, B - A)


def abch(K):
    k, ax, a, b, c = K
    t = 'c^2=a^2-b^2' if k == 'E' else 'c^2=a^2+b^2'
    return '$a^2=%s,\\ b^2=%s,\\ %s=%s$' % (L(a), L(b), t, L(c))


@on(r'^Find the foci of the (ellipse|hyperbola) §\.$')
def foci(q, F, O):
    K = conic(F[0])
    k, ax, a2, b2, c2 = K
    c = sp.sqrt(c2)
    V = []
    for o in O:
        p = [z.replace('\\pm', '').strip() for z in re.match(r'^\((.*),(.*)\)$', clean(o)).groups()]
        V.append(('x', e(p[0])) if '\\pm' in clean(o).split(',')[0] else ('y', e(p[1])))
    w = sp.sqrt(a2 + b2) if k == 'E' else sp.sqrt(abs(a2 - b2))

    def why(i):
        g, n = V[i]
        out = []
        if g != ax:
            out.append(T('البؤرتان على محور $%s$%s.' % (ax, ' لأن المقام الأكبر تحت $%s^2$' % ax if k == 'E' else ' لأن حد $%s^2$ هو الموجب' % ax), 'The foci are on the $%s$-axis%s.' % (ax, ' because the larger denominator is under $%s^2$' % ax if k == 'E' else ' because the $%s^2$ term is the positive one' % ax), '焦点在$%s$轴上，因为%s。' % (ax, '$%s^2$的分母较大' % ax if k == 'E' else '$%s^2$项为正' % ax)))
        if eq(n, w) and not eq(n, c):
            out.append(T('جُمع المربعان، وهذا للقطع الزائد.', 'The squares were added; that is for a hyperbola.', '把平方相加了，那是双曲线的关系。') if k == 'E' else T('طُرح المربعان، وهذا للقطع الناقص.', 'The squares were subtracted; that is for an ellipse.', '把平方相减了，那是椭圆的关系。'))
        elif eq(n, sp.sqrt(a2)):
            out.append(T('هذه $a$ (الرأسان)، وليست $c$.', 'That is $a$ (the vertices), not $c$.', '这是$a$（顶点），不是$c$。'))
        elif eq(n, sp.sqrt(b2)) and not eq(n, c):
            out.append(T('هذه $b$، وليست $c$.', 'That is $b$, not $c$.', '这是$b$，不是$c$。'))
        return J(*out, T('الصحيح: %s.' % abch(K), 'Correct: %s.' % abch(K), '正确：%s。' % abch(K)))
    return [g == ax and eq(n, c) for g, n in V], why


@on(r'^Find the eccentricity of the (ellipse|hyperbola) §\.$')
def ecc(q, F, O):
    K = conic(F[0])
    k, ax, a2, b2, c2 = K
    a, b, c = [sp.sqrt(z) for z in (a2, b2, c2)]
    r = c / a
    calc = abch(K) + ', $e=\\frac{c}{a}=%s$' % L(r)
    lim = lambda v: T('اللامركزية للقطع %s.' % ('الناقص أصغر من $1$' if k == 'E' else 'الزائد أكبر من $1$'), 'The eccentricity of %s.' % ('an ellipse is less than $1$' if k == 'E' else 'a hyperbola is greater than $1$'), '%s。' % ('椭圆的离心率小于$1$' if k == 'E' else '双曲线的离心率大于$1$')) if (sp.N(v) >= 1) == (k == 'E') else None  # noqa: E731
    w = sp.sqrt(a2 + b2) if k == 'E' else sp.sqrt(abs(a2 - b2))
    M = [(a / c, T('الكسر مقلوب: كُتب $\\frac{a}{c}$.', 'Upside down: $\\frac{a}{c}$ was written.', '颠倒了，写成$\\frac{a}{c}$。')), (c / b, T('قُسم على $b$ بدل $a$.', 'It was divided by $b$ instead of $a$.', '除以了$b$而不是$a$。')), (b / a, T('هذه $\\frac{b}{a}$.', 'That is $\\frac{b}{a}$.', '这是$\\frac{b}{a}$。')), (a / b, T('هذه $\\frac{a}{b}$.', 'That is $\\frac{a}{b}$.', '这是$\\frac{a}{b}$。')), (c, T('هذه $c$ وحدها.', 'That is $c$ alone.', '这只是$c$。')), (w / a, T('حُسبت $c$ بقانون القطع الآخر.', '$c$ was found with the rule of the other conic.', '用另一种曲线的公式求了$c$。')), (w / b, T('حُسبت $c$ بقانون القطع الآخر وقُسمت على $b$.', '$c$ was found with the rule of the other conic and divided by $b$.', '用另一种曲线的公式求$c$，又除以了$b$。')), (b / c, T('هذه $\\frac{b}{c}$.', 'That is $\\frac{b}{c}$.', '这是$\\frac{b}{c}$。')), (a2 / c2, T('استُعملت المربعات دون جذر، والكسر مقلوب.', 'Squares were used without the root, and upside down.', '用了平方且颠倒了。')), (c2 / a2, T('هذه $e^2$؛ نُسي أخذ الجذر.', 'That is $e^2$; the root was not taken.', '这是$e^2$，忘记开方。'))]
    n = Num(r, [z for z in M if not eq(z[0], r)], None, calc)
    old = n.why
    n.why = lambda v: J(lim(v), old(v))
    return n


@on(r'^Find the asymptotes of the hyperbola §\.$')
def asy(q, F, O):
    K = conic(F[0])
    k, ax, a2, b2, c2 = K
    a, b = sp.sqrt(a2), sp.sqrt(b2)
    r = b / a if ax == 'x' else a / b
    V = [e(re.match(r'^y=\\pm\s*(.*?)x$', clean(o))[1] or '1') for o in O]
    nm = 'y=\\pm\\frac{b}{a}x' if ax == 'x' else 'y=\\pm\\frac{a}{b}x'
    calc = '$a^2=%s,\\ b^2=%s,\\ %s=\\pm %sx$' % (L(a2), L(b2), nm, L(r) if r != 1 else '')

    def why(i):
        v = V[i]
        t = T('الكسر مقلوب.', 'The fraction is upside down.', '分数颠倒了。') if eq(v * r, 1) else T('استُعملت المربعات؛ نُسي أخذ الجذر.', 'The squares were used; the root was not taken.', '用了平方，忘记开方。') if eq(v, r ** 2) else T('استُعملت المربعات والكسر مقلوب.', 'The squares were used and the fraction is upside down.', '用了平方且分数颠倒了。') if eq(v * r ** 2, 1) else None
        return J(t, T('الصحيح: %s.' % calc, 'Correct: %s.' % calc, '正确：%s。' % calc))
    return [eq(v, r) for v in V], why


@on(r'^§ is on the ellipse § and §\. Find §\.$')
def onell(q, F, O):
    K = conic(F[1])
    a, g = sp.sqrt(K[2]), e(clean(F[2]).split('=')[1])
    r = 2 * a - g
    calc = '$|PF_1|+|PF_2|=2a=%s$' % L(2 * a)
    b = sp.sqrt(K[3])
    M = [(a - g, T('استُعمل $a$ بدل $2a$.', '$a$ was used instead of $2a$.', '用了$a$而不是$2a$。')), (g, T('المسافتان غير متساويتين إلا عند طرفي المحور الأصغر.', 'The two distances are equal only at the ends of the minor axis.', '只有在短轴端点处两距离才相等。')), (2 * a + g, T('جُمعت المسافة بدل طرحها.', 'The distance was added instead of subtracted.', '应减却加了。')), (2 * b - g, T('استُعمل $2b$ بدل $2a$.', '$2b$ was used instead of $2a$.', '用了$2b$而不是$2a$。')), (2 * a, T('هذا المجموع $2a$ نفسه.', 'That is the whole sum $2a$.', '这是总和$2a$。'))]
    return Num(r, [z for z in M if not eq(z[0], r)], None, calc)


@on(r'^(A hyperbola has|An ellipse has) .* Its equation is$')
def coneq(q, F, O):
    s = q['stem']
    kind = 'H' if 'hyperbola' in s else 'E'
    f0 = clean(F[0])
    want, given = {}, []
    ax = None
    if 'foci' in s and 'foci on' not in s or 'focus' in s:
        p = [z.replace('\\pm', '').strip() for z in re.match(r'^F?\((.*),(.*)\)$', f0).groups()]
        ax, c = ('x', e(p[0])) if p[0] != '0' else ('y', e(p[1]))
        want['c'] = c
    if 'eccentricity' in s:
        want['e'] = e(F[1])
    if 'PF_1' in s or 'PF_1' in ''.join(F):
        want['2a'] = e(clean(F[-1]).split('=')[1])
    if 'major' in s:
        want['2a'] = e(F[0])
    if 'minor' in s:
        want['2b'] = e(F[0])
        ax = F[2].strip()

    def tests(K):
        k, g, a2, b2, c2 = K
        a = {'c': sp.sqrt(c2), 'e': sp.sqrt(c2 / a2), '2a': 2 * sp.sqrt(a2), '2b': 2 * sp.sqrt(b2)}
        if k != kind:
            return T('هذه معادلة قطع %s.' % ('ناقص' if k == 'E' else 'زائد'), 'That is the equation of %s.' % ('an ellipse' if k == 'E' else 'a hyperbola'), '这是%s的方程。' % ('椭圆' if k == 'E' else '双曲线'))
        out = []
        if ax and g != ax:
            out.append(T('بؤرتاه على محور $%s$ لا $%s$.' % (g, ax), 'Its foci are on the $%s$-axis, not the $%s$-axis.' % (g, ax), '它的焦点在$%s$轴上，不在$%s$轴上。' % (g, ax)))
        for n, v in want.items():
            if not eq(a[n], v):
                out.append(T('فيه $%s=%s$، والمعطى $%s=%s$.' % (n, L(a[n]), n, L(v)), 'It has $%s=%s$, but $%s=%s$ is given.' % (n, L(a[n]), n, L(v)), '其中$%s=%s$，而已知$%s=%s$。' % (n, L(a[n]), n, L(v))))
        return J(*out) if out else None
    V = [[conic(z) for z in re.split(r'\\ \\text\{or\}\\ ', clean(o))] for o in O]
    good = [all(tests(K) is None for K in v) for v in V]
    full = max(len(v) for v, g in zip(V, good) if g)
    ok = [g and len(v) == full for v, g in zip(V, good)]

    def why(i):
        if good[i]:
            return T('يحقق المعطيات، لكن موضع البؤرتين غير محدد، فتوجد معادلة ثانية على المحور الآخر.', 'It fits the data, but the axis of the foci is not given, so there is a second equation for the other axis.', '它符合条件，但没有说明焦点在哪条轴上，所以另一条轴还有一个方程。')
        return next(tests(K) for K in V[i] if tests(K))
    return ok, why
