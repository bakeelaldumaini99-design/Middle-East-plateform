'use strict';
/* One class for every stored question, worked out at build time from the question itself:
     exact    the same stem and options as an earlier question (kept in the files, never counted)
     numeric  same idea, same way of asking, other numbers, names or order of options
     concept  same idea, asked in another way
     reverse  the result is given and one of the data is asked for
     multi    needs ideas of two topics in one solution
     unique   the first question of its idea in its form
   A question that only changes numbers is a numeric variant even when it is a good drill: it never counts as a new idea.
   The rules are automatic and read the English stem; nobody checked the classes one by one. */
const L3 = s => { const [ar, en, zh] = s.split('|'); return { ar, en, zh }; };
const NAMES = {
  unique: L3('فكرة أصلية|Unique idea|独立思路'), multi: L3('تجمع أكثر من فكرة|Several ideas together|综合题'), reverse: L3('سؤال عكسي|Reverse question|逆向题'),
  concept: L3('صياغة أخرى للفكرة نفسها|Same idea asked differently|同考点变式'), numeric: L3('الفكرة نفسها بأرقام أخرى|Same idea, other numbers|数字变式'), exact: L3('نسخة مكررة|Exact copy|完全重复')
};
/* questions of papers and books that need ideas of two topics: chosen by reading them (the hard ones, difficulty 3 and 4),
   because a search for words finds too many plain questions. A question that is missing here is not wrong, only not listed. */
const MULTI = new Set(('M-2601-46 M-2603-46 M-2606-44 M-2611-45 MB-bank-414 MB-bank-414v MB-bank-444 MB-bank-460 MB-bank-715 MB-bank-715v MB-bank-896 MB-bank-916 ' +
  'P-2512-16 P-2512-45 P-2512-47 P-2601-41 P-2601-43 P-2603-09 P-2603-15 P-2603-38 P-2603-41 P-2603-46 P-2603-47 PO-2604-18 PO-2604-47 P-2606-29 P-2611-44 P-2611-46 P-2611-48 P-2612-24 P-2612-38 P-2612-43 P-2612-44 P-2612-45 P-2612-46 P-2612-47 P-2612-48 PB-E-24 ' +
  'C-2512-47 C-2601-39 C-2601-44 C-2601-46 C-2601-47 C-2603-34 C-2603-44 C-2603-46 C-2603-47 C-2603-48 C-2606-45 C-2606-48 C-2611-47 C-2611-48 C-2612-47 C-2612-48').split(' '));
const multi = q => q.gen ? !!(q.gen.o && q.gen.o.merge) : MULTI.has(q.id);
const REV = new Set(['need', 'case', 'rearr']);
/* written questions: a parameter of the given object is asked for ("… is perpendicular to …, find a") */
const PAR = /(?:[Ff]ind|value of|values of|range of|then)\s+(?:the (?:real )?(?:number|value|values|range|constant|parameter)s?\s*(?:of|for)?\s*)?\$([akmbcpt])\$\s*(?:\?|\.|=|is\b|$)/;
const reverse = q => { if (q.gen) return q.gen.f ? REV.has(q.gen.f) : !!(q.gen.o && q.gen.o.ask && q.gen.R !== 0 && q.gen.rel); if (q.s !== 'math' || /\\triangle/.test(q.q.en)) return false; const s = q.q.en, m = PAR.exec(s); return !!m && new RegExp('\\$[^$]*(?:[xyzin\\d)}\\\\]|^)[^$]*' + m[1] + '[^$]*\\$').test(s.slice(0, m.index)); };
const words = q => new Set(String((q.q && q.q.en) || (q.q && q.q.zh) || '').toLowerCase().replace(/\$[^$]*\$/g, m => ' ' + (m.match(/\\[a-z]+/g) || []).map(x => 'x' + x.slice(1)).join(' ') + ' ').replace(/[^a-z\u4e00-\u9fff]+/g, ' ').split(' ').filter(w => w.length > 1));
const sim = (a, b) => { let h = 0; a.forEach(x => { if (b.has(x)) h++; }); return a.size + b.size ? h / (a.size + b.size - h) : 1; };
module.exports = function (all, IQ, KEY, meta, isRel) {
  const no = [...MULTI].filter(id => !IQ.cid[id]); if (no.length) throw new Error('classes: unknown question ' + no.join(', '));
  const seen = new Set(), fam = new Set(), pat = new Set(), by = {}, out = {};
  /* the first question of a family stands for it: papers and books first, then practice, then the batches */
  all.forEach(q => {
    const c = IQ.cid[q.id], k = KEY[q.id], r = IQ.root[q.id]; if (seen.has(k)) { out[q.id] = 'exact'; return; } seen.add(k);
    if (fam.has(r)) { out[q.id] = 'numeric'; return; }
    const m = meta[q.id]; if (m) { const t = 'T/' + m.t; if (pat.has(t)) { out[q.id] = 'numeric'; return; } pat.add(t); } fam.add(r);
    const g = q.gen; if (g) g.rel = g.f ? 0 : isRel(g);
    const mu = multi(q), re = !mu && reverse(q); if (g) delete g.rel;
    /* a pattern of the studio counts once as an idea; its other forms of asking are variants of that idea */
    if (g) { const p = mu ? 'M/' + r : g.c + '/' + g.t + '/' + (re && !g.f ? 'rev' : g.f || 'base'); if (pat.has(p)) { out[q.id] = 'concept'; return; } pat.add(p); }
    if (mu || re) { out[q.id] = mu ? 'multi' : 'reverse'; return; } if (g) { out[q.id] = 'unique'; return; }
    const w = words(q), L = by[c] = by[c] || []; out[q.id] = L.some(x => sim(x, w) >= 0.4) ? 'concept' : 'unique'; L.push(w);
  });
  return out;
};
module.exports.NAMES = NAMES; module.exports.MULTI = MULTI;
