"""A small LaTeX reader for the question bank. Written only for the verifier: it shares no code with the question studio.
parse(text, vars) -> SymPy expression.  value(text) -> (SymPy number, unit string)."""
import re
import sympy as sp

FUN = {'\\sin': sp.sin, '\\cos': sp.cos, '\\tan': sp.tan, '\\ln': sp.log}
GREEK = {'\\pi': sp.pi, '\\infty': sp.oo, 'e': sp.E, 'i': sp.I}


class P:
    def __init__(self, s, names):
        self.v = {}
        s = s.replace('\\left', '').replace('\\right', '').replace('\\,', ' ').replace('\\ ', ' ').replace('\\dfrac', '\\frac').replace('\\displaystyle', '').replace('^\\circ', '\\deg ')
        for i, n in enumerate(sorted(names, key=len, reverse=True)):  # every quantity becomes one letter
            ch = chr(0xE000 + i)
            self.v[ch] = sp.Symbol(n, positive=True)
            if n.startswith('\\'):
                s = re.sub(re.escape(n).replace('\\ ', '\\s*') + ('' if ' ' in n else r'(?![A-Za-z])'), ch, s)
            else:  # letters inside LaTeX commands are not quantities
                s = re.sub(r'(\\[A-Za-z]+)|' + re.escape(n) + r'(?!_)', lambda m: m.group(1) or ch, s)
        self.t = re.findall(r'\\[A-Za-z]+|\d+(?:\.\d+)?|\S', s)
        self.i = 0

    def pk(self):
        return self.t[self.i] if self.i < len(self.t) else None

    def nx(self):
        self.i += 1
        return self.t[self.i - 1]

    def eat(self, x):
        if self.pk() != x:
            raise ValueError('expected ' + x + ' got ' + str(self.pk()))
        self.i += 1

    def expr(self):
        s = 1
        if self.pk() in '+-':
            s = -1 if self.nx() == '-' else 1
        r = s * self.term()
        while self.pk() in ('+', '-'):
            r = r + self.term() if self.nx() == '+' else r - self.term()
        return r

    def term(self):
        r = self.power()
        while True:
            c = self.pk()
            if c in ('\\times', '\\cdot'):
                self.nx()
                r = r * self.signed()
            elif c in ('/', '\\div'):
                self.nx()
                r = r / self.signed()
            elif c is None or c in '+-)]},=|<>' or c in ('\\le', '\\ge', '\\approx', '\\ne', '\\to', '\\cup'):
                return r
            else:
                r = r * self.power()

    def signed(self):
        if self.pk() == '-':
            self.nx()
            return -self.power()
        return self.power()

    def group(self):
        if self.pk() == '{':
            self.nx()
            r = self.expr()
            self.eat('}')
            return r
        c = self.nx()
        return self.atom(c)

    def power(self):
        c = self.nx()
        if c in FUN or c in ('\\log', '\\lg'):
            base = 10 if c == '\\lg' else None
            p = None
            while self.pk() in ('_', '^'):
                if self.nx() == '_':
                    base = self.group()
                else:
                    p = self.group()
            x = self.arg()
            r = FUN[c](x) if c in FUN else sp.log(x) / sp.log(base or 10)
            return r ** p if p is not None else r
        r = self.atom(c)
        while self.pk() in ('^', '\\deg', '%', '\\%'):
            k = self.nx()
            if k == '^':
                r = r ** self.group()
            elif k == '\\deg':
                r = r * sp.pi / 180
            else:
                r = r / 100
        return r

    def arg(self):
        r = self.power()
        while self.pk() is not None and self.pk() not in FUN and self.pk() not in ('+', '-', ')', ']', '}', ',', '=', '|', '\\times', '\\cdot', '<', '>', '\\log', '\\lg', '\\le', '\\ge', '/', '\\approx'):
            r = r * self.power()
        return r

    def atom(self, c):
        if re.match(r'\d', c):
            return sp.Rational(c)
        if c in self.v:
            return self.v[c]
        if c == '\\frac':
            a = self.group()
            return a / self.group()
        if c == '\\sqrt':
            n = 2
            if self.pk() == '[':
                self.nx()
                n = self.expr()
                self.eat(']')
            x = self.group()
            return sp.real_root(x, n) if n != 2 else sp.sqrt(x)
        if c in '([{':
            r = self.expr()
            self.nx()
            return r
        if c == '|':
            r = self.expr()
            self.eat('|')
            return sp.Abs(r)
        if c in GREEK:
            return GREEK[c]
        if re.match(r'[A-Za-z]$', c) or c in ('\\alpha', '\\theta', '\\mu', '\\sigma', '\\lambda'):
            if self.pk() == '_':
                self.nx()
                sub = self.nx()
                if sub == '{':
                    sub = ''
                    while self.pk() != '}':
                        sub += self.nx()
                    self.nx()
                return sp.Symbol(c + '_' + sub, real=True)
            return sp.Symbol(c, real=True)
        raise ValueError('unknown ' + c)


def bars(s):
    """x|x| means x times |x|"""
    out, op = '', False
    for ch in s:
        if ch == '|':
            if not op and re.search(r'[A-Za-z0-9)}]\s*$', out):
                out += '\\cdot '
            op = not op
        out += ch
    return out


def parse(s, names=()):
    s = bars(s)
    p = P(s, names)
    r = p.expr()
    if p.pk() is not None:
        raise ValueError('left over ' + str(p.t[p.i:]))
    return r


def equation(s, names=()):
    a, b = s.split('=')
    return parse(a, names) - parse(b, names)


def value(s):
    """'$5\\u{m/s}$' -> (5, 'm/s')"""
    s = s.strip().strip('$')
    u = ''.join(re.findall(r'\\u\{([^}]*)\}', s))
    return parse(re.sub(r'\\u\{[^}]*\}', '', s)), u
