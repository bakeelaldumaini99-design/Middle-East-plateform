'use strict';
/* Internal difficulty of a question, 1 easy, 2 medium, 3 hard, 4 challenge. It is the platform's own estimate, not an
   official one. Every question gets a score from: the number of solution steps, expected time, how many ideas meet,
   how the question is asked (direct, reverse, find the mistake, compare, judge statements) and the level its writer
   gave it. Inside each subject the scores are then cut at 30 %, 70 % and 95 %. */
const FORM = { need: 0.6, case: 1.4, rearr: 0.4, law: 0.2, table: 0.8, shape: 0.4, gread: 0.6, geq: 0.8, rank: 1.2, true: 0.9, false: 1.1, err: 1.5, larger: 1.2, result: 1.6, wrongres: 1.7, set: 0.9, count: 1.3, two: 0.8, order: 1, match: 0.7, unmatch: 0.8, cmp: 0.8, pct: 0.9, ratio: 0.5, unit: 0.5 };
const CUT = [0.3, 0.7, 0.95], str = q => q.id.split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 1000;
module.exports = function (all) {
  const by = {}, out = {};
  all.forEach(q => {
    const d0 = q.d || 2, g = q.gen, e = String((q.e && q.e.en) || ''), stem = String((q.q && (q.q.en || q.q.zh)) || '');
    const steps = g ? (g.steps || []).length : Math.min(5, e.split('\n').length + (e.match(/(?<![<>!])=|→|⇒/g) || []).length * 0.25), secs = g ? g.secs || 50 : [45, 75, 130][d0 - 1];
    const ideas = g && g.cs && g.cs.length > 1 ? 1.5 : 0, conv = g && g.o && g.o.unit ? 0.4 : 0;
    const score = d0 * 1.6 + 1.5 * Math.log2(secs / 45) + Math.min(5, steps) * 0.35 + (g ? FORM[g.f] || 0 : 0) + ideas + conv + Math.min(1, stem.length / 400);
    (by[q.s] = by[q.s] || []).push([score, str(q), q]);
  });
  Object.keys(by).forEach(s => { const a = by[s].sort((x, y) => x[0] - y[0] || x[1] - y[1]), n = a.length, c = out[s] = [0, 0, 0, 0]; a.forEach((x, i) => { const p = (i + 0.5) / n, l = p < CUT[0] ? 1 : p < CUT[1] ? 2 : p < CUT[2] ? 3 : 4; x[2].d0 = x[2].d; x[2].d = l; c[l - 1]++; }); });
  return out;
};
