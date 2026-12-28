from base import *  # noqa: F401,F403
from base import on, Cond, sset, same, witness, T, J, LS, L, m, e, X, R, OO, SIGN, solve, finite, eq, Num, clean, isnt
import re
import itertools
import sympy as sp


def bad(c, v):
    """the condition fails at v: say how"""
    if c.undefined(v):
        return T('عند $x=%s$ يصبح المقام صفرًا، فالعبارة غير معرّفة.' % L(v), 'At $x=%s$ the denominator is zero, so the expression is undefined.' % L(v), '当$x=%s$时分母为零，式子无意义。' % L(v))
    return T('عند $x=%s$ تصبح المتباينة $%s$، وهذا خطأ.' % (L(v), c.says(v)), 'At $x=%s$ the inequality becomes $%s$, which is false.' % (L(v), c.says(v)), '当$x=%s$时，不等式变为$%s$，不成立。' % (L(v), c.says(v)))


def good(c, v):
    return T('عند $x=%s$ نجد $%s$، وهذا صحيح.' % (L(v), c.says(v)), 'At $x=%s$ we get $%s$, which is true.' % (L(v), c.says(v)), '当$x=%s$时，$%s$成立。' % (L(v), c.says(v)))


def solwhy(conds, S, O):
    """why O is not the solution set S of all the conditions"""
    D1, D2 = O - S, S - O
    if finite(D1) and finite(D2):  # only end points differ
        out = []
        if D1 != sp.S.EmptySet:
            v = witness(O, S)
            c = next(c for c in conds if not c.at(v))
            out += [T('يضم الطرف $%s$ خطأً.' % L(v), 'It wrongly includes the end point $%s$.' % L(v), '误含端点$%s$。' % L(v)), bad(c, v)]
        elif D2 != sp.S.EmptySet:
            v = witness(S, O)
            out += [T('يستبعد $%s$ مع أنه حل.' % L(v), 'It leaves out $%s$, which is a solution.' % L(v), '漏掉了解$%s$。' % L(v)), good(conds[0], v) if len(conds) == 1 else None]
        return J(*out)
    head = None
    if O == sp.S.EmptySet:
        v = witness(S, O)
        return J(T('للمتباينة حلول.', 'There are solutions.', '不等式有解。'), good(conds[0], v) if len(conds) == 1 else T('مثلًا $x=%s$ يحقق كل الشروط.' % L(v), 'For example $x=%s$ meets every condition.' % L(v), '例如$x=%s$满足所有条件。' % L(v)))
    comp = R - S
    if len(conds) == 1 and S not in (R, sp.S.EmptySet) and finite((O - comp) | (comp - O)):
        head = T('هذه منطقة عكس المتباينة.', 'This is where the opposite inequality holds.', '这是相反不等式的解集。')
    elif S != sp.S.EmptySet and S != R and not finite(S):
        N = sp.Union(*[sp.Interval(-z.end, -z.start, z.right_open, z.left_open) for z in (S.args if isinstance(S, sp.Union) else [S]) if isinstance(z, sp.Interval)])
        if same(N, O):
            head = T('إشارات الأطراف معكوسة.', 'The signs of the end points are reversed.', '端点符号反了。')
    if len(conds) > 1:
        sets = [c.set() for c in conds]
        for i, z in enumerate(sets):
            if same(z, O):
                head = T('هذا حل المتباينة $%s$ وحدها، ويجب أخذ الجزء المشترك.' % conds[i].s, 'This solves only $%s$; the common part of all conditions is needed.' % conds[i].s, '这只是$%s$的解，应取公共部分。' % conds[i].s)
        if not head and O != R and same(sp.Union(*sets), O):
            head = T('هذا اتحاد الحلول، والنظام يحتاج التقاطع.', 'This is the union of the solutions; a system needs the intersection.', '这是解集的并集，不等式组应取交集。')
    v = witness(O, S)
    if v is not None:
        c = next(c for c in conds if not c.at(v))
        return J(head, bad(c, v) if len(conds) == 1 else J(T('$x=%s$ داخل هذه المجموعة.' % L(v), '$x=%s$ is in this set.' % L(v), '该集合包含$x=%s$。' % L(v)), badc(c, v)))
    v = witness(S, O)
    return J(head, T('يفقد حلولًا مثل $x=%s$.' % L(v), 'It loses solutions such as $x=%s$.' % L(v), '漏掉了$x=%s$等解。' % L(v)), good(conds[0], v) if len(conds) == 1 else None)


def badc(c, v):
    return T('لكن الشرط $%s$ يصبح $%s$، وهذا خطأ.' % (c.s, c.says(v)), 'But the condition $%s$ becomes $%s$, which is false.' % (c.s, c.says(v)), '但条件$%s$变为$%s$，不成立。' % (c.s, c.says(v)))


@on(r'^Solve the (inequality|system) §\.$')
def ineq(q, F, O):
    conds = [Cond(z) for z in F[0].split(',\\ ')]
    S = solve(lambda v: all(c.at(v) for c in conds), sum([c.points() for c in conds], []))
    V = [sset(o) for o in O]
    return [same(S, v) for v in V], lambda i: solwhy(conds, S, V[i])


class Dom:
    def __init__(self, s):
        self.s, self.f = s, e(s)
        self.den, self.rad, self.log = [], [], []
        s2 = clean(s)

        def walk(f):
            if isinstance(f, sp.Pow):
                b, p = f.args
                if p.is_Rational and p.q % 2 == 0:
                    (self.rad if p > 0 else self.log).append(b) if p > 0 else (self.rad.append(b), self.den.append(b))
                elif p.is_negative:
                    self.den.append(b)
            if isinstance(f, sp.log) and f.args[0].has(X):
                self.log.append(f.args[0])
            for a in f.args:
                walk(a)
        # the expression as written, before anything cancels
        walk(self.f)
        for d in re.findall(r'\\frac\{[^{}]*\}\{([^{}]*)\}', s2):
            if 'x' in d and e(d) not in self.den:
                self.den.append(e(d))

    def why(self, v):
        """None when the function is defined at v, else the reason"""
        n = lambda z: sp.simplify(z.subs(X, v))  # noqa: E731
        for z in self.rad:
            if n(z).is_negative:
                return T('عند $x=%s$ يصير ما تحت الجذر $%s$ وهو سالب.' % (L(v), L(n(z))), 'At $x=%s$ the number under the root is $%s$, which is negative.' % (L(v), L(n(z))), '当$x=%s$时根号内为$%s$，是负数。' % (L(v), L(n(z))))
        for z in self.log:
            if n(z) <= 0:
                return T('عند $x=%s$ يصير ما داخل اللوغاريتم $%s$، ويجب أن يكون موجبًا.' % (L(v), L(n(z))), 'At $x=%s$ the number inside the logarithm is $%s$; it must be positive.' % (L(v), L(n(z))), '当$x=%s$时真数为$%s$，真数必须为正。' % (L(v), L(n(z))))
        for z in self.den:
            if n(z) == 0:
                return T('عند $x=%s$ يصير المقام صفرًا.' % L(v), 'At $x=%s$ the denominator is zero.' % L(v), '当$x=%s$时分母为零。' % L(v))
        return None

    def points(self):
        return [r for z in self.rad + self.log + self.den for r in sp.solve(z, X) if r.is_real]


@on(r'^Find the domain of §\.$')
def dom(q, F, O):
    f = Dom(F[0].split('=', 1)[1])
    S, V = solve(lambda v: f.why(v) is None, f.points()), [sset(o) for o in O]

    def why(i):
        v = witness(V[i], S)
        if v is not None:
            a = T('$x=%s$ لا يصلح.' % L(v), '$x=%s$ is not allowed.' % L(v), '$x=%s$不能取。' % L(v)) if finite(V[i] - S) else T('هذه المجموعة تضم قيمًا غير مسموحة.', 'This set contains values that are not allowed.', '该集合含有不能取的值。')
            return J(a, f.why(v))
        v = witness(S, V[i])
        k = ('الطرف', 'the end point', '端点') if finite(S - V[i]) else ('قيمًا مثل', 'values such as', '可取的值如')
        return T('يفقد %s $x=%s$، والدالة معرّفة عنده.' % (k[0], L(v)), 'It loses %s $x=%s$, where the function is defined.' % (k[1], L(v)), '漏掉了%s$x=%s$，函数在此有定义。' % (k[2], L(v)))
    return [same(S, v) for v in V], why


def setex(s, env):
    """A\\cup B, (\\complement_U A)\\cap B …"""
    s = clean(s).replace('\\complement_{U}', '~').replace('\\complement_U', '~').replace('\\complement_{\\mathbb{R}}', '~').replace('\\cup', '|').replace('\\cap', '&').replace(' ', '')
    t = re.findall(r'[A-Z~|&()]', s)
    assert ''.join(t) == s, s

    def ex(i):
        a, i = un(i)
        while i < len(t) and t[i] in '|&':
            b, j = un(i + 1)
            a, i = (a | b if t[i] == '|' else a & b), j
        return a, i

    def un(i):
        if t[i] == '~':
            a, j = un(i + 1)
            return env['U'] - a, j
        if t[i] == '(':
            a, j = ex(i + 1)
            return a, j + 1
        return env[t[i]], i + 1
    return ex(0)[0]


@on(r'^Let §(,| and) §(, §| \(§\))?\. Find §\.$')
def setop(q, F, O):
    env, tx = {}, {}
    for z in F[:-1]:
        k, v = z.split('=', 1)
        env[k.strip()], tx[k.strip()] = sset(v), v
    env.setdefault('U', R)
    S, V, want = setex(F[-1], env), [sset(o) for o in O], clean(F[-1])
    names = ['A\\cap B', 'A\\cup B', 'A', 'B', '\\complement_U A', '\\complement_U B', 'A\\cap\\complement_U B', '(\\complement_U A)\\cap B', '\\complement_U(A\\cap B)', '\\complement_U(A\\cup B)']
    if 'B' not in env:
        names = ['A', '\\complement_U A']
    U = 'U' in tx

    def why(i):
        v = V[i]
        for n in names:
            if not U and 'complement' in n and 'cap' not in n[:6] and not n.startswith('(') or (not U and n.startswith('\\complement')):
                continue
            s2 = setex(n, env)
            if same(s2, v) and n.replace(' ', '') != want.replace('{U}', 'U').replace(' ', '') and not (s2 == sp.S.EmptySet and len(names) > 2 and n in ('A\\cap B',) and False):
                if not U and n == 'A\\cap\\complement_U B':
                    return T('هذه عناصر $A$ التي ليست في $B$، وليست $%s$.' % want, 'These are the elements of $A$ that are not in $B$, not $%s$.' % want, '这是属于$A$而不属于$B$的元素，不是$%s$。' % want)
                if not U and n == '(\\complement_U A)\\cap B':
                    return T('هذه عناصر $B$ التي ليست في $A$، وليست $%s$.' % want, 'These are the elements of $B$ that are not in $A$, not $%s$.' % want, '这是属于$B$而不属于$A$的元素，不是$%s$。' % want)
                return T('هذه $%s$، والمطلوب $%s$.' % (n, want), 'This is $%s$; the question asks for $%s$.' % (n, want), '这是$%s$，所求为$%s$。' % (n, want))

        def where(x):
            r = [('$%s\\in %s$' if env[k].contains(x) == True else '$%s\\notin %s$') % (L(x), k) for k in ('A', 'B') if k in env]  # noqa: E712
            return T(' و'.join(r), ' and '.join(r), '且'.join(r))
        x = witness(v, S)
        if x is not None:
            w = where(x)
            return T('تضم $%s$ خطأً: %s، فلا ينتمي إلى $%s$.' % (L(x), w['ar'], want), 'It wrongly contains $%s$: %s, so it is not in $%s$.' % (L(x), w['en'], want), '误含$%s$：%s，因此它不属于$%s$。' % (L(x), w['zh'], want))
        x = witness(S, v)
        w = where(x)
        return T('تفقد $%s$: %s، فهو ينتمي إلى $%s$.' % (L(x), w['ar'], want), 'It misses $%s$: %s, so it is in $%s$.' % (L(x), w['en'], want), '漏掉$%s$：%s，它属于$%s$。' % (L(x), w['zh'], want))
    return [same(S, v) for v in V], why


@on(r'^Write § by listing its elements\.$')
def listing(q, F, O):
    s = F[0].split('=', 1)[1]
    S, V = sset(s), [sset(o) for o in O]

    def why(i):
        x = witness(V[i], S)
        if x is not None:
            return T('$%s$ لا يحقق شرط المجموعة، فلا يُكتب.' % L(x), '$%s$ does not meet the condition of the set.' % L(x), '$%s$不满足集合的条件。' % L(x))
        x = witness(S, V[i])
        return T('ينقصها $%s$، وهو يحقق الشرط.' % L(x), '$%s$ is missing, and it meets the condition.' % L(x), '缺少$%s$，它满足条件。' % L(x))
    return [same(S, v) for v in V], why


@on(r'^How many (elements|non‑empty proper subsets|proper subsets|subsets) does § have\?$')
def count(q, F, O):
    k = re.search(r'How many (.*) does', q['stem'])[1]
    n = len(sset(F[0].split('=', 1)[1]))
    p = 2 ** n
    ans = {'elements': n, 'subsets': p, 'proper subsets': p - 1, 'non‑empty proper subsets': p - 2}[k]
    calc = '$n=%d$' % n if k == 'elements' else '$2^{%d}%s=%d$' % (n, {'subsets': '', 'proper subsets': '-1'}.get(k, '-2'), ans)
    M = [(2 ** (n + 1), T('حُسب العنصر الواحد زيادة: $2^{%d}$.' % (n + 1), 'One element too many was counted: $2^{%d}$.' % (n + 1), '元素多数了一个：$2^{%d}$。' % (n + 1))), (2 ** (n - 1), T('عُدّ عنصر أقل: $2^{%d}$.' % (n - 1), 'One element too few was counted: $2^{%d}$.' % (n - 1), '元素少数了一个：$2^{%d}$。' % (n - 1)))]
    if k == 'elements':
        M = [(n + 1, T('عُدّ عنصر زائد.', 'One element too many was counted.', '多数了一个元素。')), (n - 1, T('نُسي أحد الطرفين.', 'One end of the range was forgotten.', '漏数了一个端点。')), (n + 2, T('عُدّ عنصران زائدان من خارج المدى.', 'Two numbers outside the range were counted.', '多数了范围外的两个数。')), (n - 2, T('استُبعد الطرفان مع أن المدى يضمهما.', 'Both ends were left out although the range includes them.', '两个端点都被漏掉了。'))]
    else:
        M = [(p, T('هذا عدد كل المجموعات الجزئية، ومنها المجموعة نفسها.', 'That is the number of all subsets, including the set itself.', '这是所有子集的个数，包括集合本身。')), (p - 1, T('هذا عدد المجموعات الجزئية الفعلية، والمجموعة الخالية منها.' if k.startswith('non') else 'استُبعدت مجموعة لا يجب استبعادها: المجموعة نفسها جزئية من نفسها.', 'That counts the proper subsets, with the empty set among them.' if k.startswith('non') else 'One subset was left out: a set is a subset of itself.', '这是真子集的个数，其中含空集。' if k.startswith('non') else '少算了一个：集合是自身的子集。')), (p - 2, T('حُذفت المجموعة الخالية أيضًا، وهي مجموعة جزئية فعلية.', 'The empty set was removed too, but it is a proper subset.', '把空集也去掉了，而空集是真子集。')), (n, T('هذا عدد العناصر.', 'That is the number of elements.', '这是元素个数。')), (2 * n, T('استُعمل $2n$ بدل $2^n$.', '$2n$ was used instead of $2^n$.', '用了$2n$而不是$2^n$。'))] + M
    M = [z for z in M if z[0] != ans]
    return Num(sp.Integer(ans), M, calc=calc)


@on(r'^How many sets § satisfy §\?$')
def between(q, F, O):
    k = re.match(r'(\\\{.*?\\\})(.*?)M(.*?)(\\\{.*\\\})', clean(F[1]))
    a, b = len(sset(k[1])), len(sset(k[4]))
    lo, hi = '\\subsetneqq' in k[2] or 'neq' in k[2] or k[2].strip() == '\\subset', 'neq' in k[3] or k[3].strip() == '\\subset'
    n = 2 ** (b - a) - lo - hi
    calc = '$2^{%d-%d}%s=%d$' % (b, a, '-%d' % (lo + hi) if lo + hi else '', n)
    M = [(2 ** (b - a), T('لم تُستبعد المجموعة التي يمنعها الرمز.', 'The set ruled out by the strict symbol was not removed.', '没有去掉真包含符号排除的集合。')), (2 ** (b - a) - 1, T('استُبعدت مجموعة مع أن الرمز يسمح بالتساوي.', 'One set was removed although equality is allowed.', '符号允许相等，却去掉了一个集合。')), (2 ** (b - a) - 2, T('استُبعدت مجموعتان مع أن الرمز يسمح بالتساوي.', 'Two sets were removed although equality is allowed.', '符号允许相等，却去掉了两个集合。')), (2 ** b, T('عُدّت كل المجموعات الجزئية من المجموعة الكبيرة.', 'All subsets of the larger set were counted.', '数了大集合的全部子集。')), (2 ** (b - a + 1), T('عُدّ عنصر حر زائد.', 'One free element too many was counted.', '多算了一个可选元素。')), (2 ** a, T('حُسبت المجموعات الجزئية من المجموعة الصغيرة.', 'The subsets of the smaller set were counted.', '数的是小集合的子集。')), (2 ** (b - a - 1), T('عُدّ عنصر حر أقل.', 'One free element too few was counted.', '少算了一个可选元素。'))]
    return Num(sp.Integer(n), [z for z in M if z[0] != n], calc=calc)


@on(r'^§, §, §\. How many elements does § have\?$')
def product(q, F, O):
    A, B = sorted(sset(F[0].split('=', 1)[1])), sorted(sset(F[1].split('=', 1)[1]))
    a, b = sp.symbols('a b', real=True)
    f = e(re.search(r'x=(.*?),', clean(F[2]))[1])
    vals = [f.subs({a: i, b: j}) for i in A for j in B]
    P = sorted(set(vals))
    n, t = len(P), len(vals)
    calc = '$P=\\{%s\\}$' % ','.join(L(z) for z in P)
    rep = next((z for z in P if vals.count(z) > 1), None)
    M = [(t, T('هذا عدد الأزواج $%d\\times%d$؛ لكن قيمًا مثل $%s$ تتكرر وتُعد مرة واحدة.' % (len(A), len(B), L(rep) if rep is not None else ''), 'That is the number of pairs $%d\\times%d$; but values such as $%s$ repeat and count once.' % (len(A), len(B), L(rep) if rep is not None else ''), '这是数对个数$%d\\times%d$；但$%s$等值重复，只算一次。' % (len(A), len(B), L(rep) if rep is not None else '')))]

    def chk(v):
        d = v - n
        return T('العدّ %s بمقدار $%s$؛ القيم المختلفة: %s.' % ('زائد' if d > 0 else 'ناقص', L(abs(d)), calc), 'The count is %s by $%s$; the different values are %s.' % ('too high' if d > 0 else 'too low', L(abs(d)), calc), '%s了$%s$个；不同的值为%s。' % ('多数' if d > 0 else '漏数', L(abs(d)), calc))
    return Num(sp.Integer(n), [z for z in M if z[0] != n], chk)
