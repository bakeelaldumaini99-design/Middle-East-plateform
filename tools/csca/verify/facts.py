"""Questions built from fact tables. The logic of every question is worked out again from the table (which statements are
true, how many, which pairs belong together). Chemistry classes that can be calculated are calculated here as well."""
import re
from laws import pick, opts
from science import CE, changes, atoms, balanced

DOT = '①②③④⑤⑥'


def cls(F, t):
    k = {c for x, c in F['items'] if x == t}
    if len(k) != 1:
        raise ValueError('item: ' + t)
    return k.pop()


def check(q, F):
    T, O, f = q['q']['en'], opts(q), q['f']
    if 'rows' in F:
        A, B = {}, {}
        for a, b in F['rows']:
            A.setdefault(a, set()).add(b)
            B.setdefault(b, set()).add(a)
        if f in ('match', 'unmatch'):
            ok = []
            for o in O:
                h = [a for a in A if o.startswith(a + ' — ')]
                ok.append(any(o[len(a) + 3:] in A[a] for a in h))
            return pick(q, ok if f == 'match' else [not z for z in ok])
        if f == 'order':
            l1, l2 = T.split('\n')[1:3]
            L = dict(re.findall(r'(\d)\) (.*?)(?:; |$)', re.sub(r'; (?=\d\))', '; ', l1)))
            Rr = dict(re.findall(r'([a-d])\) (.*?)(?=; [a-d]\) |$)', l2))
            L = dict(re.findall(r'(\d)\) (.*?)(?=; \d\) |$)', l1))
            return pick(q, [all(Rr[b] in A[L[a]] for a, b in re.findall(r'(\d)-\\text\{([a-d])\}', o)) for o in O])
        # base: the option must belong to an item named in the question
        s = [a for a in sorted(A, key=len, reverse=True) if a in T]
        t = [b for b in sorted(B, key=len, reverse=True) if b in T]
        ok = [any(o in A[a] for a in s[:1]) or any(o in B[b] for b in t[:1]) for o in O]
        return pick(q, ok)
    C = F['cats']
    sent = not any(C.values())
    if sent or f in ('two', 'count'):
        neg = re.search(r'wrong|incorrect|NOT', T.split('\n')[-1]) is not None
        w = 'T' if sent else None
        if f == 'two':
            a, b = [re.match(r'I{1,2}\. (.*?)\.?$', z).group(1) for z in T.split('\n')[:2]]
            tr = [truth(F, z) for z in (a, b)]
            t = {(1, 1): 'both are correct', (0, 0): 'both are wrong', (1, 0): 'I is correct, II is wrong', (0, 1): 'I is wrong, II is correct'}[tuple(map(int, tr))]
            return pick(q, [o == t for o in O])
        if f == 'count':
            its = re.split(r'; (?=[①②③④⑤⑥])', T.split('\n')[0] if T[0] in DOT else T.split('\n')[1])
            its = [z.strip(DOT + ' ').rstrip('.') for z in its]
            if sent:
                n = sum(truth(F, z) for z in its)
                n = len(its) - n if neg else n
            else:
                k = [x for x, v in C.items() if v and v in T.split('\n')[-1]]
                k = max(k, key=lambda x: len(C[x]))
                n = sum(cls(F, z) == k for z in its)
            return pick(q, [o.strip('$') == str(n) for o in O])
        if f == 'base':
            ok = [cls(F, o) == 'T' for o in O]
            return pick(q, [not z for z in ok] if neg else ok)
    if f in ('match', 'unmatch'):
        ok = []
        for o in O:
            a, b = o.rsplit(' — ', 1)
            ok.append(C[cls(F, a)] == b)
        return pick(q, ok if f == 'match' else [not z for z in ok])
    named = [k for k, v in C.items() if v and re.search(r'(?<![\w-])' + re.escape(v) + r'(?![\w-])', T)]
    named = [k for k in named if not any(j != k and C[k] in C[j] for j in named)]
    if f == 'set':
        k = named[0]
        ok = []
        for o in O:
            its = [x for x in items(F, o)]
            ok.append(len(its) == 3 and all(cls(F, x) == k for x in its))
        return pick(q, ok)
    it = [x for x, _ in F['items'] if x in T]
    if it and not named:  # "X is ____"
        x = max(it, key=len)
        return pick(q, [o == C[cls(F, x)] for o in O])
    k = named[0]
    ok = [cls(F, o) == k for o in O]
    return pick(q, [not z for z in ok] if re.search(r'Three options|NOT|different', T) else ok)


def items(F, o):
    r = []
    for x, _ in sorted(F['items'], key=lambda z: -len(z[0])):
        if x in o:
            r.append(x)
            o = o.replace(x, '', 1)
    return r


def truth(F, z):
    if any(F['cats'].values()):  # "X is <class>"
        for x, k in sorted(F['items'], key=lambda v: -len(v[0])):
            m = re.match(re.escape(x) + r' (?:is|are|belongs to|—|:) ?(.*)$', z)
            if m:
                return m.group(1) == F['cats'][k]
        raise ValueError('statement: ' + z)
    return cls(F, z) == 'T'


SA, WB = {'HCl', 'HBr', 'HI', 'HNO3', 'H2SO4', 'HClO4'}, {'Na', 'K', 'Ba', 'Ca', 'Li'}
GAS = {'CO2', 'SO2', 'NH3', 'H2S'}


def tables(facts):
    """classes of the fact tables that chemistry can calculate"""
    bad, n = [], 0

    def t(key, ok, x, k):
        nonlocal n
        n += 1
        if not ok:
            bad.append('%s: %s is not %s' % (key, x, k))
    for key, F in facts.items():
        for x, k in F.get('items', []):
            e = CE(x)
            if key.startswith('c-redox.identify') and e:
                a, b = changes(e[0])
                t(key, bool(a and b) == (k == 'r'), x, F['cats'][k])
            if key.startswith('c-acid.acid') and e:
                f = e[0]
                acid = f[0] == 'H' and 'OH' not in f and not f.startswith('H2O') or f.endswith('COOH')
                g = ('a strong acid' if f in SA else 'a weak acid') if acid else ('a strong base' if re.match(r'(Na|K|Ba|Ca|Li)\(?OH', f) else 'a weak base')
                t(key, g == F['cats'][k], x, F['cats'][k])
            if key.startswith('c-acid.hydrolysis') and e:
                f = e[0]
                sb = re.match(r'(Na|K|Ba|Ca)', f) is not None
                sa = re.search(r'(Cl|NO3|SO4|Br)\)?\d*$', f) is not None
                sb = sb or f.endswith('Na') or f.endswith('K')
                w = 'neutral' if sb and sa else 'basic' if sb else 'acidic' if sa else '?'
                t(key, w in F['cats'][k], x, F['cats'][k])
            if key.startswith('c-matter.allotrope') and 'isotopes' in F['cats'][k]:
                s = re.findall(r'\^\{(\d+)\}\\text\{(\w+)\}', x)
                t(key, len(s) == 2 and s[0][1] == s[1][1] and s[0][0] != s[1][0], x, 'isotopes')
            if key.startswith(('c-org.homologue', 'c-matter.allotrope')) and len(e) == 2:
                a, b = atoms(e[0])[0], atoms(e[1])[0]
                if F['cats'][k] == 'a pair of isomers':
                    t(key, a == b, x, 'isomers')
                if 'homologous' in F['cats'][k]:
                    d = {z: b[z] - a[z] for z in set(a) | set(b)}
                    t(key, abs(d.get('C', 0)) * 2 == abs(d.get('H', 0)) and all(v == 0 for z, v in d.items() if z not in 'CH'), x, 'homologues')
            if key.startswith('c-matter.oxide') and e and re.search(r'(?<!hydr)oxide$', F['cats'][k]):
                a = atoms(e[0])[0]
                t(key, 'O' in a and len(a) == 2, x, 'an oxide')
            for z in e:
                if '->' in z or '<=>' in z:
                    t(key, balanced(z) is not False, z, 'balanced')
        for r in F.get('rows', []):
            for z in CE(' '.join(r)):
                if '->' in z or '<=>' in z:
                    t(key, balanced(z) is not False, z, 'balanced')
    return n, bad
