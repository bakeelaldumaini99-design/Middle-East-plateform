'use strict';
/* A training edition for every paper of a past session that reached the platform with questions missing.
   The paper itself is never touched: this is a separate list that keeps each of its questions at its own number and
   fills the empty numbers with approved questions written by the platform. Every added question keeps its own source
   (src.k = 'trial'), so it can never be shown as part of the past exam.
   What is added comes from the syllabus points the paper covers least, compared with the dated papers of the bank, and
   from the difficulty levels that are missing; no family or question is repeated, inside a paper or between editions. */
const FMT = { math: 48, physics: 48, chemistry: 48, chinese: 80 }, MIN = { math: 60, physics: 60, chemistry: 60, chinese: 90 };
const MIX = [0.3, 0.4, 0.25, 0.05];
const h32 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
module.exports = function (all, info, exams) {
  const by = {}, done = [], used = new Set();
  all.forEach(q => { const k = q.src && q.src.exam; if (!k || !exams[k] || exams[k].kind === 'book') return; (by[k + '|' + q.s] = by[k + '|' + q.s] || []).push(q); });
  Object.keys(by).sort().forEach(key => {
    const [exam, s] = key.split('|'), own = by[key], size = FMT[s], tk = s === 'chinese' ? (/-h$/.test(exam) ? 'h' : 's') : null;
    if (own.length >= size) return;
    const slot = new Array(size).fill(null), rest = [];
    own.slice().sort((a, b) => (a.src.n || 0) - (b.src.n || 0)).forEach(q => { const n = q.src.n; if (n >= 1 && n <= size && !slot[n - 1]) slot[n - 1] = q; else rest.push(q); });
    rest.forEach(q => { slot[slot.indexOf(null)] = q; });
    const fam = new Set(), keys = new Set(), have = {}, lv = [0, 0, 0, 0], share = {}; let nd = 0;
    own.forEach(q => { const f = info(q); fam.add(f.fam); keys.add(f.key); have[f.ref] = (have[f.ref] || 0) + 1; lv[q.d - 1]++; });
    all.forEach(q => { if (q.s !== s || (tk && q.tk !== tk)) return; const f = info(q); if (f.dated && f.ok) { share[f.ref] = (share[f.ref] || 0) + 1; nd++; } });
    const pool = all.filter(q => q.s === s && (!tk || q.tk === tk) && q.src && q.src.k === 'trial' && q.o.length === 4 && !q.multi && !q.passage && !used.has(q.id) && info(q).ok);
    while (slot.includes(null)) {
      let best = null, bs = -Infinity; const i = slot.indexOf(null), near = slot.slice(Math.max(0, i - 3), i + 4).find(q => q && s === 'chinese'), type = near ? info(near).type : null;
      /* a Chinese number is filled with its own kind of question; a blank in a text needs its text, so a sentence blank takes its place */
      for (const want of type ? [type, '1.2', null] : [null]) { if (best) break; for (const q of pool) { const f = info(q); if (keys.has(f.key) || fam.has(f.fam) || used.has(q.id) || (want && f.type !== want)) continue; const c = (nd ? (share[f.ref] || 0) / nd : 0) * size - (have[f.ref] || 0) + 0.5 * (MIX[q.d - 1] * size - lv[q.d - 1]) + (h32(key + q.id) % 1000) / 2000; if (c > bs) { bs = c; best = q; } } }
      if (!best) throw new Error('completed paper ' + key + ': no question for number ' + (i + 1));
      const f = info(best); slot[i] = best; used.add(best.id); keys.add(f.key); fam.add(f.fam); have[f.ref] = (have[f.ref] || 0) + 1; lv[best.d - 1]++;
    }
    done.push({ id: 'cp-' + key.replace('|', '-'), exam, s, min: MIN[s], own: own.length, add: size - own.length, q: slot.map(q => q._i), lv });
  });
  return done;
};
