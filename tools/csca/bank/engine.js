/* The question studio in Node: rebuilds any studio question from its id. Same files the site uses. */
'use strict';
const path = require('path'), crypto = require('crypto'), J = path.join(__dirname, '../../../csca/js/');
const S = require(J + 'studio-core.js'); ['rel', 'facts', 'math', 'zh', 'more', 'facts2'].forEach(f => require(J + 'studio-' + f + '.js'));
const F = require(J + 'forms.js');
const LANG = ['ar', 'en', 'zh'];
/* the content of a question (what a student reads), so a stored question that changes is noticed */
const content = q => JSON.stringify([q.q, q.o, q.a, q.e, q.g || null]);
const hash = q => crypto.createHash('sha256').update(content(q)).digest('hex').slice(0, 12);
let ZH = null; const zh = id => { if (!ZH) { ZH = {}; require('./zh.js').questions.forEach(q => { ZH[q.id] = q; }); } return ZH[id] || null; };
const byId = id => id[0] === 'F' ? F.byId(id) : id[0] === 'S' ? S.byId(id) : id.startsWith('ZA-') ? zh(id) : null;
const family = q => q.gen.fam || q.gen.c + '/' + q.gen.t + '/base/' + (q.gen.o.ask || 0);
const optText = (o, l) => typeof o === 'object' ? o[l] : o;
const norm = s => String(s || '').toLowerCase().replace(/\\(?:text|mathrm|u|ce|frac|dfrac|sqrt|left|right|quad|,|;)/g, '').replace(/[\s$.,;:?!'"“”‘’()\[\]{}\\_،؟。，？！（）-]+/g, '');
const key = q => norm(q.q.en || q.q.zh) + '|' + (q.o || []).map(o => norm(typeof o === 'string' ? o : (o.en || o.zh))).sort().join('~') + JSON.stringify(q.g || '') + (q.fig || '') + (q.passage || '');
/* structure of a question: returns a list of problems (empty = passed) */
function structure(q) {
  const bad = [], H = /[\u4e00-\u9fff]/, A = /[\u0600-\u06ff]/, noMath = s => String(s).replace(/\$[^$]*\$/g, ' ');
  if (!Array.isArray(q.o) || q.o.length !== 4) bad.push('options');
  if (!(q.a >= 0 && q.a < 4)) bad.push('answer');
  LANG.forEach(l => {
    const s = q.q[l], e = q.e && q.e[l]; if (!s) { bad.push('stem ' + l); return; } if (!e || e.length < 8) bad.push('explanation ' + l);
    const O = q.o.map(o => optText(o, l)); if (new Set(O.map(norm)).size !== 4 && new Set(O.map(x => String(x).replace(/\s/g, ''))).size !== 4) bad.push('equal options ' + l);
    [s, e].concat(O).forEach(x => {
      x = String(x); if ((x.match(/\$/g) || []).length % 2) bad.push('dollar ' + l); let d = 0; for (const ch of x) { if (ch === '{') d++; if (ch === '}') d--; if (d < 0) break; } if (d) bad.push('braces ' + l);
      if (/undefined|\bNaN\b|\[object|Infinity|\bnull\b|\{\{|\]\]/.test(x)) bad.push('text ' + l); const t = noMath(x);
      if (q.s !== 'chinese') { if (l !== 'ar' && A.test(t)) bad.push('Arabic in ' + l); if (l !== 'zh' && H.test(t)) bad.push('Chinese in ' + l); }
    });
    const st = noMath(s); if (q.s !== 'chinese' && ((l === 'ar' && !A.test(st)) || (l === 'zh' && !H.test(st)))) bad.push('language ' + l);
  });
  return [...new Set(bad)];
}
module.exports = { S, F, hash, byId, family, key, norm, structure, optText, LANG };
