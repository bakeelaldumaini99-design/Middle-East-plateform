/* Builds csca/js/bank/*_2026_12.js from the authoring sources in src/. Usage (from the repo root): node tools/exams/2026-12/build.js csca
   Edit a question in src/<subject>.js, run this, then run node tools/seo/build.js to refresh the public pages. */
'use strict';
const fs = require('fs'), path = require('path');
const OUT = process.argv[2];
const EXAM = '2026-12';
const L8 = 'ABCD';
const join = x => Array.isArray(x) ? x.join('\n') : x;

for (const name of ['math', 'physics', 'chemistry']) {
  const src = require('./src/' + name + '.js');
  const wrap = src.subj === 'chemistry' ? (s => '$\\ce{' + s + '}$') : (s => '$' + s + '$');
  const seen = new Set();
  const lines = src.qs.map(row => {
    const [n, l, d, q, o, a, e, x] = row;
    if (seen.has(n)) throw new Error(name + ' duplicate ' + n); seen.add(n);
    if (o.length !== 4) throw new Error(name + ' Q' + n + ' needs 4 options');
    const ai = L8.indexOf(a); if (ai < 0) throw new Error(name + ' Q' + n + ' bad answer ' + a);
    const [een, ear, ezh] = e;
    const item = Object.assign({
      id: src.prefix + String(n).padStart(2, '0'), s: src.subj, l, d, src: { k: 'exam', exam: EXAM, n },
      q: { en: q[0], ar: q[1], zh: q[2] },
      o: o.map(v => typeof v === 'string' ? wrap(v) : v), a: ai,
      e: { en: join(een), ar: join(ear), zh: join(ezh) }
    }, x || {});
    for (const [k, v] of Object.entries({ q: item.q, e: item.e })) for (const lg of ['en', 'ar', 'zh'])
      if (!v[lg] || /\$\{/.test(v[lg])) throw new Error(name + ' Q' + n + ' ' + k + '.' + lg + ' missing/bad');
    const dollars = JSON.stringify(item).replace(/\\\\\$/g, '').split('$').length - 1;
    if (dollars % 2) throw new Error(name + ' Q' + n + ' unbalanced $');
    return '  B.push(' + JSON.stringify(item) + ');';
  });
  const figs = src.figs ? '  window.FIGS = window.FIGS || {};\n' + Object.entries(src.figs).map(([k, f]) =>
    '  window.FIGS[' + JSON.stringify(k) + '] = () => ' + JSON.stringify('<img src="/csca/img/exams/2026-12/' + f.file + '" alt="" loading="lazy" decoding="async" style="display:block;width:100%;max-width:' + (f.w || 360) + 'px;height:auto;border-radius:12px;border:1px solid var(--line);background:#fff;padding:6px;box-sizing:border-box">') + ';').join('\n') + '\n' : '';
  const body = '/* ' + src.head + '\n   Each question carries the correct answer and the reason for it (e.ar / e.en / e.zh).\n   Generated from the platform\'s authoring source for the December 2026 papers. */\n(function () {\n  const B = window.BANK;\n' + figs + lines.join('\n') + '\n})();\n';
  fs.writeFileSync(path.join(OUT, 'js/bank', src.file), body);
  console.log(src.file, src.qs.length, 'questions', (body.length / 1024).toFixed(1) + ' KB');
}
