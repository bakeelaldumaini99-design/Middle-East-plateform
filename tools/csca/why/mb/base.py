"""Second, independent solution of the preparatory mathematics series (ids MB-…) and the reason every wrong option is wrong.
A handler gets one question, works the answer out again from the text with SymPy, and explains each wrong option by what
really happens with it: a value of x that breaks it, the step that produces it, or the condition it does not meet.
If the answer found here is not the published one the run stops. Usage: python3 run.py all.json   → ../mb.json"""
import os
import re
import sys
import sympy as sp

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'verify'))
import tex  # noqa: E402  the small LaTeX reader of the verifier

X = sp.Symbol('x', real=True)
R = sp.S.Reals
OO = sp.oo
H = []  # (regex on the stem without formulas, lesson or None, function)


def on(rx, les=None):
    def d(f):
        H.append((re.compile(rx), les, f))
        return f
    return d


def clean(s):
    s = s.replace('$', '').replace('\\left|', '|').replace('\\right|', '|').replace('\\left', '').replace('\\right', '').replace('^{\\circ}', '^\\circ').replace('\\quad', ' ')
    return s.strip()


def e(s):
    """LaTeX → SymPy"""
    return sp.nsimplify(tex.parse(tex.bars(clean(s)) if '|' in s else clean(s), []), rational=False) if s.strip() else None


def L(v):
    """SymPy → LaTeX in the bank's own style"""
    v = sp.nsimplify(v) if isinstance(v, (int, float)) else v
    if v == OO:
        return '+\\infty'
    v = sp.simplify(v) if not isinstance(v, (sp.Integer, sp.Rational)) else v
    return re.sub(r'- (?=\\|\d)', '-', sp.latex(v).replace('\\left(', '(').replace('\\right)', ')')) if not str(v).count(' ') else sp.latex(v).replace('\\left(', '(').replace('\\right)', ')')


def m(s):
    return '$' + (s if isinstance(s, str) else L(s)) + '$'


def eq(a, b):
    try:
        d = a - b
        if d == 0:
            return True
        return abs(complex(sp.N(d, 30))) < 1e-15 if not getattr(d, 'free_symbols', None) else sp.simplify(d) == 0
    except Exception:
        return False


OPS = {'\\le': sp.Le, '\\ge': sp.Ge, '<': sp.Lt, '>': sp.Gt, '\\ne': sp.Ne, '=': sp.Eq}
SHOW = {'\\le': '\\le', '\\ge': '\\ge', '<': '<', '>': '>', '\\ne': '\\ne', '=': '='}


class Cond:
    """one relation, or a chain such as -1<x\\le 5"""

    def __init__(self, s):
        self.s = clean(s)
        p = re.split(r'(\\leq?(?![a-z])|\\geq?(?![a-z])|\\ne(?![a-z])|<|>|=)', self.s)
        self.p = [e(z) for z in p[::2]]
        self.o = [z.replace('\\leq', '\\le').replace('\\geq', '\\ge') for z in p[1::2]]
        self.raw = [z.strip() for z in p[::2]]

    def at(self, v):
        """does it hold at x=v? (False also when it is undefined)"""
        for a, o, b in zip(self.p, self.o, self.p[1:]):
            l, r = [sp.simplify(z.subs(X, v)) if hasattr(z, 'subs') else z for z in (a, b)]
            if any(z.has(sp.zoo, sp.nan, sp.oo, -sp.oo) or z.is_real is False for z in (l, r)):
                return False
            d = sp.N(l - r, 30)
            t = 0 if abs(d) < 1e-20 else (1 if d > 0 else -1)
            if not {'\\le': t <= 0, '\\ge': t >= 0, '<': t < 0, '>': t > 0, '\\ne': t != 0, '=': t == 0}[o]:
                return False
        return True

    def says(self, v):
        """what the relation becomes at x=v, as a formula"""
        out = L(self.p[0].subs(X, v))
        for o, b in zip(self.o, self.p[1:]):
            out += o + ' ' + L(b.subs(X, v))
        return out

    def undefined(self, v):
        for z in self.p:
            w = sp.simplify(z.subs(X, v))
            if w.has(sp.zoo, sp.nan) or (w.is_real is False):
                return True
        return False

    def points(self):
        """places where the truth can change"""
        out = set()
        for a, b in zip(self.p, self.p[1:]):
            d = sp.together(a - b)
            for g in [d] + list(d.atoms(sp.Abs, sp.log)):
                g = g if g is d else g.args[0]
                n, q = sp.fraction(sp.together(g))
                for w in (n, q):
                    if not w.has(X):
                        continue
                    if w.has(sp.Abs):
                        for sg in (1, -1):
                            out |= {r for r in sp.solve(w.replace(sp.Abs, lambda t: sg * t), X)}
                    else:
                        out |= set(sp.solve(w, X))
        return sorted([r for r in out if r.is_real], key=lambda r: sp.N(r))

    def set(self):
        return solve(self.at, self.points())


def solve(test, pts):
    """the solution set, found by testing between and at the places where the truth can change"""
    pts = sorted({sp.nsimplify(p) for p in pts}, key=lambda r: sp.N(r))
    S = sp.S.EmptySet
    if not pts:
        return R if test(sp.Integer(0)) else S
    e_ = [-OO] + pts + [OO]
    for a, b in zip(e_, e_[1:]):
        mid = b - 1 if a == -OO else a + 1 if b == OO else (a + b) / 2
        if test(mid):
            S = S | sp.Interval.open(a, b)
    for p in pts:
        if test(p):
            S = S | sp.FiniteSet(p)
    return S


def sset(s):
    """a set written as an interval, union, list, condition, ℝ or ∅"""
    s = clean(s)
    if '\\cup' in s:
        r = sp.S.EmptySet
        for z in s.split('\\cup'):
            r = r | sset(z)
        return r
    if s in ('\\mathbb{R}', '(-\\infty,+\\infty)'):
        return R
    if s == '\\varnothing':
        return sp.S.EmptySet
    s = re.sub(r'^\\\{\s*x\s*\\mid\s*x\s*(\\in\s*\\mathbb\{[A-Z]\}(?:\^\*)?)\s*,', lambda k: '\\{x' + k[1] + '\\mid ', s)
    k = re.match(r'\\\{\s*x\s*(\\in\s*\\?[A-Za-z]*\{?[A-Z]*\}?(?:\^\*)?)?\s*\\mid(.*)\\\}$', s)
    if k:
        S = Cond(k[2]).set()
        if k[1]:
            d = {'Z': sp.S.Integers, 'N': sp.S.Naturals0}['Z' if 'Z' in k[1] else 'N']
            d = sp.S.Naturals if '^*' in k[1] else d
            S = sp.FiniteSet(*[i for i in range(-60, 61) if i in d and S.contains(i) == True])  # noqa: E712
        return S
    k = re.match(r'\\\{(.*)\\\}$', s)
    if k:
        return sp.FiniteSet(*[e(z) for z in k[1].split(',')]) if k[1].strip() else sp.S.EmptySet
    k = re.match(r'([\[(])(.*),(.*)([\])])$', s)
    if k:
        f = lambda z: -OO if '-\\infty' in z else OO if '\\infty' in z else e(z)  # noqa: E731
        return sp.Interval(f(k[2]), f(k[3]), k[1] == '(', k[4] == ')')
    raise ValueError('set ' + s)


def same(A, B):
    return A == B or (A.symmetric_difference(B) == sp.S.EmptySet)


def witness(A, B):
    """a simple number that is in A and not in B"""
    D = A - B
    if D == sp.S.EmptySet:
        return None
    for v in [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 9, -9, 10, -10] + [sp.Rational(k, 2) for k in range(-21, 22, 2)] + list(range(11, 60)) + list(range(-59, -10)) + [100, -100]:
        if D.contains(v) == True:  # noqa: E712
            return sp.nsimplify(v)
    if isinstance(D, sp.FiniteSet):
        return sorted(D, key=lambda r: sp.N(r))[0]
    for p in (D.args if isinstance(D, sp.Union) else [D]):
        if isinstance(p, sp.FiniteSet):
            return list(p)[0]
        if isinstance(p, sp.Interval):
            return sp.nsimplify((p.start + p.end) / 2)
    return None


def T(ar, en, zh):
    return {'ar': ar, 'en': en, 'zh': zh}


def J(*a):
    a = [z for z in a if z]
    return {l: (' ' if l != 'zh' else '').join(z[l] for z in a) for l in ('ar', 'en', 'zh')}


def finite(S):
    return isinstance(S, sp.FiniteSet) or S == sp.S.EmptySet


def LS(S):
    """a set in LaTeX"""
    if S == sp.S.EmptySet:
        return '\\varnothing'
    if S == R:
        return '\\mathbb{R}'
    if isinstance(S, sp.Union):
        return '\\cup'.join(LS(z) for z in S.args)
    if isinstance(S, sp.FiniteSet):
        return '\\{' + ','.join(L(z) for z in sorted(S, key=lambda r: sp.N(r))) + '\\}'
    return ('(' if S.left_open else '[') + ('-\\infty' if S.start == -OO else L(S.start)) + ',' + ('+\\infty' if S.end == OO else L(S.end)) + (')' if S.right_open else ']')


SIGN = T('الإشارة معكوسة.', 'The sign is reversed.', '符号反了。')
UPSD = T('الكسر مقلوب.', 'The fraction is upside down.', '分数颠倒了。')


def isnt(what, v=None):
    return T('هذا %s، وليس المطلوب.' % what[0], 'That is %s, not what is asked.' % what[1], '这是%s，不是所求。' % what[2])


class Num:
    """a question whose answer is a value: known mistakes first, then a proof that the option fails"""

    def __init__(self, ans, mist=(), chk=None, calc=None):
        self.ans, self.mist, self.chk, self.calc = ans, list(mist), chk, calc

    def why(self, v):
        for w, t in self.mist:
            if w is not None and eq(v, w):
                return J(t, self.tail(v))
        a = self.ans
        try:
            if a != 0 and eq(v, -a):
                return J(SIGN, self.tail(v))
            if self.chk:
                return self.chk(v)
            if a != 0 and v != 0 and eq(v * a, 1):
                return J(UPSD, self.tail(v))
            if eq(v, 2 * a):
                return J(T('ضعف الناتج: عامل $2$ زائد.', 'Twice the result: there is an extra factor $2$.', '多乘了$2$。'), self.tail(v))
            if eq(2 * v, a):
                return J(T('نصف الناتج: نُسي العامل $2$.', 'Half of the result: a factor $2$ is missing.', '漏乘了$2$。'), self.tail(v))
        except TypeError:
            pass
        if self.calc:
            return T('لا يطابق الحساب: %s.' % self.calc, 'It does not match the calculation: %s.' % self.calc, '与计算不符：%s。' % self.calc)
        return None

    def tail(self, v):
        return T('الصحيح: %s.' % self.calc, 'Correct: %s.' % self.calc, '正确：%s。' % self.calc) if self.calc else None
