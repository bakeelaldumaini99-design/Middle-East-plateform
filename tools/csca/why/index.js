/* Per-option reasons for the questions that were written before the bank had them.
   1) templates-*.js: practice questions of csca/js/qgen.js. The answer is recalculated from the numbers in the stem; if it
      does not match the published answer the build stops. Wrong options are replaced by results of real mistakes.
   2) notes/*.txt: questions of papers and of the topic series, read and solved one by one.
   3) mb.json: maths book and homework questions, written by why/mb/run.py.
   Everything here was written and checked by program and by AI review, not by a human examiner. */
'use strict';
const fs = require('fs'), path = require('path');
const T = Object.assign({}, require('./templates-sci.js'), require('./templates-math.js'), fs.existsSync(path.join(__dirname, 'templates-zh.js')) ? require('./templates-zh.js') : {});
const num = x => x === undefined ? undefined : /^-?\d+(\.\d+)?$/.test(x) && !/^-?0\d/.test(x) ? +x : x;
const S = s => { if (s && typeof s === 'object') return s; const p = s.split('|'); if (p.length !== 3 || p.some(x => !x.trim())) throw new Error('three languages needed: ' + s); return { ar: p[0].replace(/¦/g, '|'), en: p[1].replace(/¦/g, '|'), zh: p[2].replace(/¦/g, '|') }; };
const en = o => typeof o === 'string' ? o : o.en, zh = o => typeof o === 'string' ? o : o.zh;
const r2 = v => String(Math.round(v * 100) / 100 + 0), val = s => { const m = /^\$?(-?[\d.]+)/.exec(s); return m ? +m[1] : NaN; };
const bare = s => s.replace(/^\$|\$$/g, '').replace(/\s+/g, '');
/* an option written with one or two significant digits must still differ clearly from the answer */
function templates(list, meta, extra) {
  const why = {}, st = { done: 0, replaced: 0, tpl: {} };
  list.forEach(q => {
    const m = meta[q.id], t = m && T[m.t]; if (!t) { st.tpl[m && m.t] = (st.tpl[m && m.t] || 0) + 1; return; }
    if (t.make) {
      const r = t.make(q, extra), seen = new Set([JSON.stringify(q.o[q.a])]), pick = []; r.w.forEach(x => { const k = JSON.stringify(x[0]); if (pick.length < 3 && !seen.has(k)) { seen.add(k); pick.push(x); } });
      if (pick.length < 3) throw new Error('why/' + m.t + ': three wrong options needed for ' + q.id);
      /* an option that stays keeps its place, so an answer saved by a student still points at the same option */
      const free = [], w = q.o.map(() => null), rest = pick.slice(); q.o.forEach((o, i) => { if (i === q.a) return; const j = rest.findIndex(x => JSON.stringify(x[0]) === JSON.stringify(o)); if (j < 0) free.push(i); else w[i] = rest.splice(j, 1)[0][1]; });
      free.forEach(i => { const x = rest.shift(); q.o[i] = x[0]; w[i] = x[1]; st.replaced++; }); why[q.id] = w; st.done++; return;
    }
    if (t.keep) {
      const w = q.o.map((o, i) => i === q.a ? null : t.fn(q.s === 'chinese' ? zh(o) : en(o), q.s === 'chinese' ? q.q.zh : q.q.en, q, extra));
      if (w.some((x, i) => i !== q.a && !x)) { st.tpl[m.t] = (st.tpl[m.t] || 0) + 1; return; }
      why[q.id] = w; st.done++; return;
    }
    const s = q.q.en, x = t.re.exec(s); if (!x) throw new Error('why/' + m.t + ': pattern does not fit ' + q.id + ': ' + s);
    const R = t.fn(...x.slice(1).map(num), s), cur = en(q.o[q.a]);
    const fmt = R.u === undefined ? v => '$' + v + '$' : v => '$' + r2(v) + (R.u ? '\\u{' + R.u + '}' : '') + '$', isN = R.u !== undefined && typeof R.v === 'number', rv = isN ? R.v : R.u !== undefined ? R.v : R.raw;
    if (isN ? !(Math.abs(val(cur) - R.v) <= 0.0051) : bare(cur) !== bare('$' + rv + '$')) throw new Error('why/' + m.t + ': ' + q.id + ' answer ' + cur + ' but recalculated ' + rv + ' · ' + s);
    const seen = new Set([bare(cur)]), pick = [];
    for (const [v, n] of R.w) {
      if (pick.length === 3) break; if (typeof v === 'number' && (!isFinite(v) || (isN && Math.round(Math.abs(v) * 100) === 0 && v !== 0))) continue;
      const o = typeof v === 'number' ? fmt(v) : '$' + v + '$', k = bare(o); if (seen.has(k)) continue; if (isN && typeof v === 'number' && (Math.abs(v - R.v) < 0.011)) continue;
      seen.add(k); pick.push([o, S(n)]);
    }
    /* fill up with an old option when the list is short: only if it can be explained */
    if (pick.length < 3) { st.tpl[m.t] = (st.tpl[m.t] || 0) + 1; st.short = (st.short || []).concat(q.id + ' ' + pick.length); return; }
    const w = q.o.map(() => null), rest = pick.slice(), free = []; q.o.forEach((o, i) => { if (i === q.a) return; const j = rest.findIndex(x => bare(x[0]) === bare(en(o))); if (j < 0) free.push(i); else w[i] = rest.splice(j, 1)[0][1]; });
    free.forEach(i => { const x = rest.shift(); q.o[i] = x[0]; w[i] = x[1]; st.replaced++; });
    why[q.id] = w; st.done++;
  });
  return { why, st };
}
/* ---- notes/*.txt
   #<question id> <letter found when the question was solved again>
   <letter> <reason>        a reason is "ar|en|zh", or a short code and a formula (the same in the three languages)
   Z|X|R <text>             a full Chinese | English | Arabic explanation, when the old one was only the letter of the answer
   %name ar|en|zh           a code used further down in the files; {} stands for a formula
   =<other id>              the same reasons as that question (same idea and same traps, other numbers)                      */
const CODES = {
  sg: 'الإشارة معكوسة.|The sign is reversed.|符号反了。', rc: 'النسبة مقلوبة.|The ratio is upside down.|比值颠倒了。', x2: 'ضعف الناتج: عامل 2 زائد.|Twice the result: there is an extra factor of 2.|是正确结果的2倍，多乘了2。', h2: 'نصف الناتج: عامل 2 ناقص.|Half the result: a factor of 2 is missing.|是正确结果的一半，少了系数2。',
  sq: 'نُسي أخذ الجذر.|The root was not taken.|忘记开方。', nq: 'نُسي التربيع.|The value was not squared.|忘记平方。', is: 'هذه قيمة {}، وليست المطلوب.|That is {}, not what is asked.|这是{}，不是所求。', fg: 'نُسي {}.|{} was left out.|漏了{}。', ne: 'استُعمل {}، وهو غير صحيح هنا.|{} was used, which is wrong here.|误用了{}。',
  bc: 'غير صحيح، لأن {}.|Wrong, because {}.|不对，因为{}。', cx: 'مثال مضاد: {}.|Counterexample: {}.|反例：{}。', tr: 'هذه العبارة صحيحة: {}؛ والمطلوب هو الخاطئة.|This one is true: {}; the question asks for the false one.|该项正确：{}；题目要选错误的一项。', ok: 'هذه العبارة صحيحة، والمطلوب هو الخاطئة.|This one is true; the question asks for the false one.|该项正确，题目要选错误的一项。', ck: 'بالتعويض: {}، فلا يتحقق الشرط.|Substitute: {}, so the condition fails.|代入得{}，不满足条件。',
  op: '{} لا يحقق الشرط، فيجب استبعاده.|{} does not satisfy the condition, so it must be left out.|{}不满足条件，应排除。', cl: '{} يحقق الشرط، فيجب ضمه.|{} does satisfy the condition, so it must be included.|{}满足条件，应包含。', pt: 'هذا جزء من الحل فقط.|This is only part of the solution.|这只是一部分解。', ou: 'هذا خارج الجذرين؛ والحل بينهما.|This is outside the roots; the solution lies between them.|这是两根之外，解应在两根之间。', in: 'هذا بين الجذرين؛ والحل خارجهما.|This is between the roots; the solution lies outside them.|这是两根之间，解应在两根之外。',
  rg: 'الصحيح {}.|The correct value is {}.|应为{}。', as: 'خطأ حسابي: {}.|A slip in the calculation: {}.|计算错误：{}。', ad: 'جُمعت القيم بدل ضربها.|The values were added instead of multiplied.|把应相乘的量相加了。', ml: 'ضُربت القيم بدل جمعها.|The values were multiplied instead of added.|把应相加的量相乘了。', sb: 'طُرحت القيم بدل جمعها.|The values were subtracted instead of added.|把应相加的量相减了。', dv: 'قُسمت القيم بدل ضربها.|The values were divided instead of multiplied.|把应相乘的量相除了。', md: 'ضُربت القيم بدل قسمتها.|The values were multiplied instead of divided.|把应相除的量相乘了。',
  of: 'خطأ بمقدار 1 في العد: {}.|The count is off by one: {}.|计数差1：{}。', sw: 'بُدّل موضع القيمتين.|The two values were swapped.|两个量的位置写反了。', un: 'لم تُحوَّل الوحدة: {}.|The unit was not converted: {}.|没有换算单位：{}。', p1: 'الفرق قوة للعدد 10: راجع تحويل الوحدات.|Off by a power of 10: check the units.|相差10的幂，检查单位换算。', tn: 'هذا يخص وضعًا آخر: {}.|That belongs to another case: {}.|那是另一种情况：{}。', nt: 'لا ينتج عن القانون: {}.|It does not follow from the law: {}.|由公式得不到该结果：{}。', cm: 'هذه المتممة: {}.|That is the complement: {}.|这是补（对立）的情况：{}。'
};
const code = s => { const m = /^%?([a-z][a-z0-9]*)(?: (.*))?$/.exec(s); if (!m || !CODES[m[1]]) return null; let p = m[2] || ''; if (/\{\}/.test(CODES[m[1]]) !== !!p) throw new Error('note code ' + s); if (p && !/\$/.test(p)) p = '$' + p + '$'; return S(CODES[m[1]].replace(/\{\}/g, () => p.replace(/\|/g, '¦'))); };
function notes(list) {
  const dir = path.join(__dirname, 'notes'), by = {}, N = {}, why = {}, st = { done: 0, exp: 0, part: [] }; list.forEach(q => { by[q.id] = q; });
  fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort().forEach(f => { let c = null; fs.readFileSync(path.join(dir, f), 'utf8').split('\n').forEach((l, i) => {
    const at = f + ':' + (i + 1); if (!l.trim() || l.startsWith('//')) return; const mac = /^%([a-z][a-z0-9]*) (.+\|.+\|.+)$/.exec(l); if (mac) { if (CODES[mac[1]] && CODES[mac[1]] !== mac[2]) throw new Error(at + ' code twice: ' + mac[1]); CODES[mac[1]] = mac[2]; return; } let m = /^#(\S+) ([A-H])$/.exec(l); if (m) { if (N[m[1]]) throw new Error(at + ' twice: ' + m[1]); if (!by[m[1]]) throw new Error(at + ' unknown question ' + m[1]); c = N[m[1]] = { a: 'ABCDEFGH'.indexOf(m[2]), w: {}, e: {}, at }; return; }
    if (l[0] === '=') { c.same = l.slice(1).trim(); return; } m = /^([A-H]|Z|R) (.+)$/.exec(l); const e = /^X (.+)$/.exec(l); if (e) { c.e.en = e[1]; return; } if (!m) throw new Error(at + ' cannot read: ' + l);
    if (m[1] === 'Z') c.e.zh = m[2]; else if (m[1] === 'R') c.e.ar = m[2]; else try { c.w['ABCDEFGH'.indexOf(m[1])] = code(m[2]) || S(m[2].replace(/\$[^$]*\$/g, z => z.replace(/\|/g, '¦'))); } catch (x) { throw new Error(at + ' ' + x.message); }
  }); });
  // an explanation that is only a formula is the same in the three languages
  list.forEach(q => { const f = q.e && q.e.en && q.e.en.replace(/\s*Answer [A-H]\.?\s*$/, '').trim(); if (!f || !/\$/.test(f) || /[A-Za-z]/.test(f.replace(/\$[^$]*\$/g, ''))) return;
    const e = {}; if ((q.e.zh || '').replace(/选\s*[A-H]/, '').trim().length < 8) e.zh = f; if ((q.e.ar || '').replace(/الإجابة\s*[A-H]\.?/, '').trim().length < 8) e.ar = f; if (Object.keys(e).length) { q.e = Object.assign({}, q.e, e); st.auto = (st.auto || 0) + 1; } });
  Object.keys(N).forEach(id => {
    const q = by[id], c = N[id]; if (c.a !== q.a) throw new Error(c.at + ' ' + id + ': solved again as ' + 'ABCDEFGH'[c.a] + ' but the bank says ' + 'ABCDEFGH'[q.a]); if (c.w[q.a]) throw new Error(c.at + ' ' + id + ': reason given for the right option');
    let w = c.same ? N[c.same].w : c.w;
    if (c.same) { const o = by[c.same].o, j = q.o.map(x => o.findIndex(y => bare(en(y)) === bare(en(x)))); if (q.o.every((_, i) => i === q.a || j[i] >= 0)) w = j.map(k => w[k]); } /* the same options in another order */ const L = q.o.map((_, i) => w[i] || null); if (L.some((x, i) => !x && i !== q.a)) { st.part.push(id); } else st.done++; why[id] = L; if (Object.keys(c.e).length) { q.e = Object.assign({}, q.e, c.e); st.exp++; }
  });
  return { why, st, ids: Object.keys(N) };
}
/* mb.json: the maths book and homework questions, solved again by why/mb (Python, SymPy) with a reason for every wrong option */
function solved(list) {
  const f = path.join(__dirname, 'mb.json'), J = JSON.parse(fs.readFileSync(f, 'utf8')), H = require('crypto'), why = {}, tx = J.t.map(([ar, en, zh]) => ({ ar, en, zh }));
  list.forEach(q => {
    const w = J.q[q.id]; if (!w) return;
    if (H.createHash('md5').update([q.q.en].concat(q.o.map(en)).join('|')).digest('hex').slice(0, 8) !== J.h[q.id] || w.length !== q.o.length || w.some((x, i) => (x < 0) !== (i === q.a))) throw new Error('why/mb.json is older than ' + q.id + ': run tools/csca/why/mb/run.py');
    why[q.id] = w.map(x => x < 0 ? null : tx[x]);
  });
  return { why, st: { done: Object.keys(why).length } };
}
module.exports = { templates, notes, solved, S };
