'use strict';
/* 200 full mock exams made by the platform in the published format: 48 questions in 60 minutes for mathematics, physics
   and chemistry, 80 questions in 90 minutes for each Chinese test. They are not official or past papers.
   Every paper follows one plan: the share of each syllabus point comes from the dated past papers of the bank, limited
   by how many approved questions the point has; the difficulty levels follow 30/40/25/5; two questions of one family,
   or two copies of one question, never meet in a paper. A question that was used least is taken first, so papers
   share as few questions as possible; the shared part is measured below and shown as it is. */
const PLAN = [['math', null, 60, 48, 60], ['physics', null, 45, 48, 60], ['chemistry', null, 45, 48, 60], ['chinese', 's', 25, 80, 90], ['chinese', 'h', 25, 80, 90]];
const MIX = [0.3, 0.4, 0.25, 0.05];
const h32 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const TYPE = ['1.1', '1.2', '1.3', '1.5', '1.4', '1.6']; // order of the question types in a Chinese paper
module.exports = function (all, info) { // info(q) → { ref, key, fam, dated, ok }
  const out = [], stat = {};
  PLAN.forEach(([s, tk, n, size, min]) => {
    const pool = [], seen = new Set();
    all.forEach(q => { if (q.s !== s || (tk && q.tk !== tk)) return; const f = info(q); if (!f.ok || seen.has(f.key) || q.o.length !== 4 || q.multi) return; seen.add(f.key); pool.push({ q, f, u: 0, at: [], r: h32('mock' + q.id) }); });
    pool.sort((a, b) => a.r - b.r);
    /* a reading passage goes into a paper with all its questions */
    const pas = {}, single = []; pool.forEach(x => { if (x.q.passage) (pas[x.q.passage] = pas[x.q.passage] || []).push(x); else single.push(x); });
    const groups = {}; Object.keys(pas).forEach(p => { const g = pas[p], ref = g[0].f.ref; (groups[ref] = groups[ref] || []).push({ x: g, u: 0, r: h32('p' + p) }); });
    const nPas = Object.values(pas).reduce((a, g) => a + g.length, 0), perPas = Math.round(size * Math.min(0.4, nPas / pool.length)), need = size * n / pool.length;
    /* share of each point */
    const by = {}; single.forEach(x => { (by[x.f.ref] = by[x.f.ref] || []).push(x); });
    const refs = Object.keys(by).sort(), cap = {}, w = {}, slots = size - perPas, lim = Math.max(1, slots * n / single.length * 1.06);
    const dated = {}; let nd = 0; all.forEach(q => { if (q.s === s && (!tk || q.tk === tk)) { const f = info(q); if (f.dated && f.ok && by[f.ref] && !q.passage) { dated[f.ref] = (dated[f.ref] || 0) + 1; nd++; } } });
    refs.forEach(r => { cap[r] = by[r].length * lim / n; w[r] = slots * (0.8 * (nd ? (dated[r] || 0) / nd : 0) + (nd ? 0.2 : 1) * by[r].length / single.length); });
    for (let k = 0; k < 60; k++) { let extra = 0; refs.forEach(r => { if (w[r] > cap[r]) { extra += w[r] - cap[r]; w[r] = cap[r]; } }); const free = refs.filter(r => w[r] < cap[r] - 1e-9), room = free.reduce((a, r) => a + cap[r] - w[r], 0); if (extra < 1e-6 || !room) break; free.forEach(r => { w[r] += Math.min(1, extra / room) * (cap[r] - w[r]); }); }
    const acc = {}; refs.forEach(r => { acc[r] = (h32(r) % 100) / 100; });
    const papers = [];
    for (let e = 0; e < n; e++) {
      const ov = new Array(n).fill(0); // questions shared with each earlier paper so far
      /* cost of a question already used: grows with what this paper shares with the papers it was in */
      const again = x => x.at.reduce((a, p) => a + (ov[p] + 1) * (ov[p] + 1), 0), mark = x => { x.u++; x.at.forEach(p => { ov[p]++; }); x.at.push(e); }, jit = x => h32(e + '|' + x.q.id) % 1000 / 1000;
      const P = [], fam = new Set(), lv = [0, 0, 0, 0], key = new Set(); let plen = 0;
      if (perPas) { const G = [].concat(...Object.values(groups)).map(g => [g, g.u * 1e4 + h32(e + 'p' + g.r) % 1000]).sort((a, b) => a[1] - b[1]).map(g => g[0]); while (G.length) { if (plen >= perPas) break; let bi = 0, bc = Infinity; G.forEach((g, i) => { const c = g.u * 1e4 + again(g.x[0]) * g.x.length * 10 + i / 100; if (c < bc) { bc = c; bi = i; } }); const g = G.splice(bi, 1)[0]; const x = g.x.slice(0, size - P.length); g.u++; x.forEach(z => { P.push(z); mark(z); lv[z.q.d - 1]++; key.add(z.f.key); fam.add(z.f.fam); }); plen += x.length; } }
      const left = size - P.length, cnt = {}, sum = refs.reduce((a, r) => a + w[r], 0); let got = 0;
      refs.forEach(r => { acc[r] += w[r] * left / sum; cnt[r] = Math.floor(acc[r]); got += cnt[r]; });
      refs.slice().sort((a, b) => (acc[b] - cnt[b]) - (acc[a] - cnt[a])).forEach(r => { if (got < left) { cnt[r]++; got++; } }); // round up where the debt is largest
      refs.slice().sort((a, b) => (acc[a] - cnt[a]) - (acc[b] - cnt[b])).forEach(r => { if (got > left && cnt[r] > 0) { cnt[r]--; got--; } });
      refs.forEach(r => { acc[r] -= cnt[r]; });
      const take = (r, strict) => {
        const need = MIX.map((m, i) => m * size - lv[i]); let best = null, bs = Infinity;
        for (const x of by[r]) { if (key.has(x.f.key) || (strict && fam.has(x.f.fam))) continue; const nd = need[x.q.d - 1], c = x.u * 260 + again(x) * 6 + (nd > 0.5 ? -nd / MIX[x.q.d - 1] / size * 40 : (1 - nd) * 90) + jit(x); if (c < bs) { bs = c; best = x; } }
        if (!best) return false; mark(best); P.push(best); lv[best.q.d - 1]++; key.add(best.f.key); fam.add(best.f.fam); return true;
      };
      let miss = 0; refs.forEach(r => { for (let i = 0; i < cnt[r]; i++) if (!take(r, true)) miss++; });
      while (miss > 0) { const r = refs.slice().sort((a, b) => Math.min(...by[a].map(x => x.u)) - Math.min(...by[b].map(x => x.u)) || by[b].length - by[a].length).find(x => take(x, true)) || refs.find(x => take(x, false)); if (!r) break; miss--; }
      /* order: Chinese by question type, the science papers from easier to harder inside the paper */
      P.sort(s === 'chinese' ? (a, b) => TYPE.indexOf(a.f.type) - TYPE.indexOf(b.f.type) || String(a.q.passage || '').localeCompare(String(b.q.passage || '')) || a.q._i - b.q._i : (a, b) => (a.q.d + (a.r % 100) / 60) - (b.q.d + (b.r % 100) / 60));
      papers.push(P); out.push({ id: (tk ? (tk === 's' ? 'zs' : 'zh') : s[0]) + '-' + String(e + 1).padStart(2, '0'), s, tk: tk || undefined, n: e + 1, min, q: P.map(x => x.q._i), lv });
    }
    const sets = papers.map(P => new Set(P.map(x => x.f.key))); let sum = 0, max = 0, pairs = 0, any = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { let c = 0; sets[i].forEach(k => { if (sets[j].has(k)) c++; }); sum += c; max = Math.max(max, c); pairs++; if (c) any++; }
    const used = pool.filter(x => x.u).length;
    stat[tk ? s + '-' + tk : s] = { papers: n, size, min, pool: pool.length, used, slots: n * size, once: pool.filter(x => x.u === 1).length, maxUse: Math.max(...pool.map(x => x.u)), avg: +(sum / pairs / size * 100).toFixed(2), max: +(max / size * 100).toFixed(1), pairsShared: any, pairs, short: papers.filter(P => P.length !== size).length, points: refs.length, minPoints: Math.min(...papers.map(P => new Set(P.map(x => x.f.ref)).size)) };
  });
  return { papers: out, stat };
};
