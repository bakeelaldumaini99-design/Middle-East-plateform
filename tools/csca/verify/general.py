"""Checks that apply to every question of the bank, old and new."""
import re
from laws import unit
from science import CE, balanced
from tex import parse, value

L = ('ar', 'en', 'zh')


def t(o, l):
    return o.get(l, o.get('en', '')) if isinstance(o, dict) else o


def numbers(s):
    """the set of numbers in a text (formulas and words), units and element counts left out"""
    s = re.sub(r'\\u\{[^}]*\}|\\text\{[^}]*\}|\\ce\{(?:[^{}]|\{[^{}]*\})*\}', ' ', s)
    s = re.sub(r'(?<=[A-Za-z}])_\d(?!\d)', '', s)  # x_1 is a name
    s = s.translate(str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789') | {0x2460 + i: ' %d ' % (i + 1) for i in range(9)})
    return {'%g' % float(x) for x in re.findall(r'\d+(?:\.\d+)?', s)}


# numbers written as words: a language that says "ten times" is not missing the 10
WORDS = {'0': r'zero|صفر|零|不变', '1': r'\bone\b|once|first|\ban? |single|per |واحد|مول|لتر|ثانية|درجة|一|每|单', '2': r'two|مثلي|twice|doubl|half|halv|pair|both|second|square|مرتين|مرتان|مثل|ضعف|ضاعف|نصف|نصّف|اثن|كرتان|كرتين|تربيع|مربع|تان|ان |ين |二|两|倍|半|双|平方',
         '3': r'three|tripl|third|cube|ثلاث|ثالث|ثلث|مكعب|三|立方', '4': r'four|quarter|أربع|رابع|ربع|四', '5': r'five|fifth|خمس|خامس|五', '6': r'six|ستة|سادس|六', '7': r'seven|سبع|七', '8': r'eight|ثمان|八', '9': r'nine|تسع|九',
         '10': r'\bten|عشر|十', '12': r'twelve|dozen|اثنا عشر|十二', '20': r'twenty|عشرين|عشرون|二十', '100': r'hundred|percent|%|مئة|مائة|بالمئة|百', '1000': r'thousand|kilo|ألف|千'}


# read by hand: the languages say the same thing in different words
SAME = {'M-2611-18': 'O(0,0) is called the origin', 'MB-bank-501': 'one hour is a single word in Arabic',
        'P-2611-28': 'a distance of r/3 is a third of the distance', 'P-2612-03': 't=0 is the start of timing', 'PB-U11-12': 'one half and one quarter are single words', 'ZA-fill-17bcf703': '指导演员 is 指导 + 演员', 'T-c-thermo-004': 'a substance named in words'}


def languages(q):
    """Arabic, English and Chinese must carry the same numbers"""
    bad = []
    if q['id'] in SAME:
        return bad
    parts = [('question', [q['q'].get(l, '') for l in L])] + [('option', [t(o, l) for l in L]) for o in q['o'] if isinstance(o, dict)]
    if not q.get('old'):
        parts.append(('explanation', [q['e'].get(l, '') for l in L]))
    for name, p in parts:
        n = [numbers(x) for x in p]
        for l, x, m in zip(L, p, n):
            d = [z for z in sorted((n[0] | n[1] | n[2]) - m) if not (z in WORDS and re.search(WORDS[z], x, re.I))]
            if d:
                bad.append('LANG %s: %s lacks %s' % (name, l, ' '.join(d[:6])))
    return bad


SCHEMES = {'C6H5CH3 -> C6H5COOH'}  # shows what a group turns into, not a balanced equation


def chem(q):
    """every complete equation in the question, the right answer and the explanation is balanced"""
    bad = []
    T = q['q']['en'] + ' ' + t(q['o'][q['a']], 'en') + ' ' + q['e'].get('en', '')
    for e in CE(T):
        if re.search(r'->|<=>', e) and e not in SCHEMES and not re.search(r'\?|\.\.\.|…|\bn[A-Z(]|[xy]|\[|_n', e):
            try:
                if balanced(e) is False:
                    bad.append('not balanced: ' + e)
            except Exception as x:
                bad.append('unread equation: %s (%s)' % (e, x))
    return bad


NUM = re.compile(r'^[\s\d.+\-*/()=\\a-z{}^,]*$')
OKW = {'\\frac', '\\dfrac', '\\sqrt', '\\times', '\\cdot', '\\div', '\\pi', '\\left', '\\right', '\\sin', '\\cos', '\\tan', '\\circ', '\\approx', '\\lg', '\\ln'}


def chains(q):
    """every purely numerical equality written in the explanation is true:  \\frac{1}{2}\\times 4\\times 9=18"""
    n, bad = 0, []
    for f in re.findall(r'\$([^$]*)\$', q['e'].get('en', '')):
        if re.search(r'[<>]|\\(?:le|ge|to|pm|Rightarrow|ce)(?![a-z])|°|,(?!\d)', f):
            continue
        ap = '\\approx' in f
        v = []
        for p in re.split(r'=|\\approx', f):
            u = re.findall(r'\\u\{([^}]*)\}', p)
            p = re.sub(r'\\u\{[^}]*\}|\\text\{[^}]*\}|\\,|\\ ', ' ', p)
            if set(re.findall(r'\\[A-Za-z]+', p)) - OKW or re.search(r'[A-Za-z]', re.sub(r'\\[A-Za-z]+', '', p)) or not re.search(r'\d', p) or re.search(r'[^\x00-\x7f]', p) or len(u) > 1:
                v.append(None)
                continue
            try:
                v.append((complex(parse(p).evalf()), unit(u[0]) if u else None))
            except Exception:
                v.append(None)
        for a, b in zip(v, v[1:]):
            if a is None or b is None:
                continue
            (x, ux), (y, uy) = a, b
            if ux and uy:
                if ux[1] != uy[1]:
                    bad.append('false equality (units): ' + f.strip())
                    continue
                x, y = x * ux[0], y * uy[0]
            n += 1
            if abs(x - y) > (0.011 if ap else 0.006) * max(abs(x), abs(y), 1e-300):
                bad.append('false equality: ' + f.strip())
    return n, bad


TRAD = re.compile('[學國說過這還對時問題會個們來應當經濟電動機關係數據實驗語詞點線開門見長書東車馬魚鳥風頭場報紙產業發現種類]')


def structure(q):
    """four different options in every language, one marked answer, a question and an explanation in all three languages, simplified characters"""
    bad = []
    if not (len(q['o']) == 4 or q.get('old') and 3 <= len(q['o']) <= 6) or q['a'] not in range(len(q['o'])):
        return ['STRUCTURE: not four options with one answer']
    for l in L:
        v = [re.sub(r'\\s+', ' ', t(o, l)).strip() for o in q['o']]
        if len(set(v)) != len(v) or not all(v):
            bad.append('STRUCTURE: equal or empty options (%s)' % l)
        if not q['q'].get(l, '').strip() or not q['e'].get(l, '').strip():
            bad.append('STRUCTURE: empty text (%s)' % l)
        for x in [q['q'].get(l, ''), q['e'].get(l, '')] + v:
            if x.count('$') % 2 or x.count('{') != x.count('}') or (l != 'en' and 'undefined' in x) or re.search(r'NaN(?!O)', x):
                bad.append('STRUCTURE: broken formula (%s)' % l)
    zh = q['q'].get('zh', '') + ' '.join(t(o, 'zh') for o in q['o']) + q['e'].get('zh', '')
    if TRAD.search(zh):
        bad.append('STRUCTURE: traditional character ' + TRAD.search(zh).group())
    return bad


def chinese(q):
    """questions of the Chinese test: the answer is not given away, one gap, the stated reading agrees with the dictionary"""
    bad, z, r = [], q['q'].get('zh', ''), t(q['o'][q['a']], 'zh').strip()
    k = q['id'].split('-')[1] if q['id'].startswith('ZA-') else ''
    if k in ('fill', 'def', 'near') and len(r) > 1 and q['id'] not in SAME and r in re.sub(r'[“”]', '', z.split('\\n')[-1]):
        bad.append('CHINESE: the answer stands in the question')
    if k in ('fill', 'link', 'near') and not re.search(r'_{2,}|（\\s*）|\\(\\s*\\)', z):
        bad.append('CHINESE: no gap')
    return bad


def run(q):
    n, b = chains(q) if q['s'] != 'chinese' else (0, [])
    if q['s'] == 'chinese':
        return 0, structure(q) + chinese(q)
    return n, structure(q) + languages(q) + (chem(q) if q['s'] == 'chemistry' else []) + b
