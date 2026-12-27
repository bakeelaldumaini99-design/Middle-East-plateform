/* CSCA Academy — from the text of a question to its concept. Used twice with the same code:
   tools/csca/build.js learns word weights from the classified bank; the app compares a scanned or typed question with them.
   No network and no AI model: weighted words, symbols and units. */
(function (g) {
  'use strict';
  const STOP = new Set(('the a an of is are in to and for with that this then if its at on by as be it from which what how when following correct find given let all has have value than each one two there was were will can following not or we their into only ' +
    'في من على إلى الى عن ما هو هي أن ان إن كان كانت التي الذي هذا هذه ثم أو او إذا اذا مع كل بين قيمة أي اي مما يأتي ياتي يلي التالية التاليه فإن فان له لها منها فيها قد لا كما عند يكون تكون إذن وهو وهي').split(' '));
  const SUP = { '²': '2', '³': '3', '⁴': '4', '⁻': '-', '¹': '1', 'ⁿ': 'n', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₀': '0', 'ₙ': 'n' };
  const SYM = [[/√|\\sqrt/g, ' sqrt '], [/∩|\\cap/g, ' cap '], [/∪|\\cup/g, ' cup '], [/∈|\\in\b/g, ' elem '], [/⊆|⊂|\\subseteq|\\subset/g, ' subset '], [/∅|\\emptyset/g, ' emptyset '], [/≤|\\leq?\b|≥|\\geq?\b|<|>/g, ' ineqsign '], [/π|\\pi\b/g, ' pi '], [/∠|\\angle/g, ' angle '], [/⊥|\\perp/g, ' perp '], [/\\vec|\\overrightarrow|→a|→b/g, ' vec '], [/→|⇌|\\to\b|->|<=>|=>/g, ' arrow '], [/°|\\circ/g, ' degr '], [/Δ|\\Delta/g, ' delta '], [/λ|\\lambda/g, ' lambda '], [/μ|\\mu/g, ' mu '], [/ω|\\omega/g, ' omega '], [/ρ|\\rho/g, ' rho '], [/θ|α|β|\\theta|\\alpha|\\beta/g, ' greekang '], [/Ω/g, ' ohm '], [/∞|\\infty/g, ' infty ']];
  const UNIT = /(\d)\s*(m\/s\^?2|m\/s²|km\/h|m\/s|rad\/s|mol\/l|g\/mol|g\/cm|n\/m|n\/c|v\/m|kg|cm|mm|nm|km|hz|kpa|pa|ev|mol|kj|kw|ohm|ml|mg|min|m|s|n|j|w|v|a|t|c|k|l|g|h)(?![a-z])/gi;
  const AR = { 'م/ث²': 'm/s2', 'م/ث2': 'm/s2', 'م/ث': 'm/s', 'كم/س': 'km/h', 'كجم': 'kg', 'كغ': 'kg', 'نيوتن': 'n', 'جول': 'j', 'واط': 'w', 'فولت': 'v', 'أمبير': 'a', 'امبير': 'a', 'أوم': 'ohm', 'اوم': 'ohm', 'مول': 'mol', 'لتر': 'l', 'تسلا': 't', 'كولوم': 'c', 'هرتز': 'hz', 'باسكال': 'pa' };
  function tokens(s) {
    s = String(s || ''); const out = [];
    s = s.replace(/[²³⁴⁻¹ⁿ₁₂₃₄₀ₙ]/g, c => SUP[c]).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    s = s.replace(/\\u\{([^}]*)\}/g, (m, u) => { out.push('u:' + u.toLowerCase().replace(/[\^·]/g, '')); return ' '; });
    s = s.replace(/\\ce\{((?:[^{}]|\{[^{}]*\})*)\}/g, (m, c) => { out.push('ce'); return ' ' + c + ' '; });
    s = s.replace(/(^|[^A-Za-z\\])((?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d*){2,}|(?:Na|Fe|Cu|Zn|Mg|Al|Cl|Ag|Ca|Ba)\d*)(?![a-z])/g, (m, p, c) => { if (/^[A-Z]{2,3}$/.test(c) && !/^(CO|NO|KI|HF|HI)$/.test(c)) return m; out.push('chem', 'f:' + c.toLowerCase()); return p + ' '; });
    Object.keys(AR).forEach(k => { if (s.includes(k)) out.push('u:' + AR[k]); });
    s.replace(UNIT, (m, d, u) => { out.push('u:' + u.toLowerCase().replace(/²/, '2').replace('^', '')); return m; });
    SYM.forEach(([re, t]) => { s = s.replace(re, t); });
    s = s.replace(/x\s*\^\s*\{?2\}?|x2/gi, ' xsq ').replace(/x\s*\^\s*\{?3\}?/gi, ' xcube ').replace(/f\s*\(\s*[a-z]/gi, ' fofx ').replace(/[a-z]_\{?n\}?/gi, ' an ').replace(/\^\{?x|[0-9a-z]\^x/gi, ' expx ');
    s = s.replace(/\\(?:left|right|text|mathrm|quad|displaystyle|dfrac|frac|times|cdot)/g, ' ').replace(/\\([a-z]+)/gi, ' $1 ');
    (s.match(/[A-Za-z]{2,}/g) || []).forEach(w => { w = w.toLowerCase(); if (STOP.has(w) || w.length > 18) return; if (w.length > 4) w = w.replace(/(ies)$/, 'y').replace(/([^s])s$/, '$1').replace(/(ing|ed)$/, ''); out.push(w); });
    (s.match(/[\u0621-\u064a\u064b-\u0652]{2,}/g) || []).forEach(w => { w = w.replace(/[\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'); if (STOP.has(w)) return; if (w.length > 4) w = w.replace(/^(?:وال|فال|بال|كال|لل|ال)/, ''); if (w.length > 5) w = w.replace(/(?:ات|ين|ون|ان|ها)$/, ''); if (w.length > 1) out.push(w); });
    (s.match(/[\u4e00-\u9fff]+/g) || []).forEach(r => { if (r.length === 1) out.push(r); for (let i = 0; i + 1 < r.length; i++) out.push(r.slice(i, i + 2)); });
    if (/_{3,}|（\s*）/.test(s)) out.push('gap');
    return out;
  }
  const tf = a => { const m = {}; a.forEach(x => { m[x] = (m[x] || 0) + 1; }); return m; };
  /* docs: [{c: concept index, t: text}] → {w: {token: [concept, weight, …]}} (weights 1–99, centroid of tf·idf per language) */
  function train(docs, nC, keep) {
    const byC = Array.from({ length: nC }, () => ({})), df = {}, cn = new Array(nC).fill(0);
    docs.forEach(d => { const m = tf(tokens(d.t)); cn[d.c]++; for (const k in m) byC[d.c][k] = (byC[d.c][k] || 0) + (1 + Math.log(m[k])) * (d.w || 1); });
    byC.forEach(m => { for (const k in m) df[k] = (df[k] || 0) + 1; });
    const inv = {};
    byC.forEach((m, c) => {
      const v = Object.keys(m).map(k => [k, Math.sqrt(m[k] / Math.max(1, cn[c])) * Math.log(1 + nC / df[k])]); const nrm = Math.sqrt(v.reduce((a, x) => a + x[1] * x[1], 0)) || 1;
      v.sort((a, b) => b[1] - a[1]).slice(0, keep || 160).forEach(([k, x]) => { const y = Math.round(x / nrm * 300); if (y > 0) (inv[k] = inv[k] || []).push(c, Math.min(999, y)); });
    });
    return { n: nC, w: inv };
  }
  /* text → [[concept index, score]…] best first; score is comparable only inside one call */
  function rank(model, text, allow) {
    const m = tf(tokens(text)), sc = new Array(model.n).fill(0); let hit = 0, all = 0;
    for (const k in m) { all++; const a = model.w[k]; if (!a) continue; hit++; const idf = Math.log(1 + model.n / (a.length / 2)); for (let i = 0; i < a.length; i += 2) sc[a[i]] += a[i + 1] * idf * (1 + Math.log(m[k])); }
    const r = sc.map((x, i) => [i, x]).filter(x => x[1] > 0 && (!allow || allow(x[0]))).sort((a, b) => b[1] - a[1]); r.hit = hit; r.all = all; return r;
  }
  /* same question again? numbers masked, words compared */
  const bag = t => new Set(tokens(t)); const sim = (A, B) => { let n = 0; A.forEach(x => { if (B.has(x)) n++; }); return A.size + B.size ? 2 * n / (A.size + B.size) : 0; };
  const nums = t => (String(t).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/\d+(?:\.\d+)?/g) || []).sort().join(' ');
  const API = { tokens, train, rank, bag, sim, nums };
  if (typeof module === 'object' && module.exports) module.exports = API; g.MEEP_MATCH = API;
})(typeof window === 'object' ? window : globalThis);
