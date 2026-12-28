/* Bakeel Question Studio — engine.
   A question is built from a template: a law between quantities (studio-rel.js), a table of facts (studio-facts.js)
   or a maths construction (studio-math.js). Nothing leaves make() before verify() has proved that the marked answer
   satisfies the law or the condition written in the question, that no other option does, and that the options differ.
   A question id holds everything needed to build it again: S-<concept>-<template>-<seed>-<flags>. */
(function (g) {
  'use strict';
  const X = g.MEEP_EXPR || require('./expr.js'), FD = g.MEEP_FOUNDER || require('./founder.js');
  const LG = ['ar', 'en', 'zh'], T = (ar, en, zh) => ({ ar, en, zh: zh || en });
  const tr = a => Array.isArray(a) ? { ar: a[0], en: a[1], zh: a[2] || a[1] } : a;
  const map = f => { const o = {}; LG.forEach((l, i) => { o[l] = f(l, i); }); return o; };
  function RNG(seed) { let s = (seed >>> 0) || 7; const r = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; for (let i = 0; i < 6; i++) r(); r.int = (a, b) => a + Math.floor(r() * (b - a + 1)); r.pick = a => a[Math.floor(r() * a.length)]; r.nz = (a, b) => { let x = 0; while (!x) x = r.int(a, b); return x; }; r.shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }; return r; }
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  /* ---------------------------------------------------------------- people in the stories (all fictional except the founder's first name, used with permission) */
  const PEOPLE = [['سارة', 'Sara', '萨拉', 1], ['يوسف', 'Yusuf', '优素福', 0], ['ليلى', 'Layla', '莱拉', 1], ['عمر', 'Omar', '奥马尔', 0], ['أمينة', 'Amina', '阿米娜', 1], ['لي مينغ', 'Li Ming', '李明', 0], ['وانغ فانغ', 'Wang Fang', '王芳', 1], ['خالد', 'Khaled', '哈立德', 0]];
  const BAKEEL = [FD.short.ar, FD.short.en, FD.short.zh, 0];
  const cfg = { share: 0.4, people: PEOPLE };
  const who = (r, force) => force || r() < cfg.share ? BAKEEL : r.pick(cfg.people.length ? cfg.people : [BAKEEL]);
  /* {who} name, [[masculine|feminine]] Arabic verbs, {school} {center} {lab} fictional places */
  const tell = (s, w) => map((l, i) => String(tr(s)[l]).replace(/\{who\}/g, w[i]).replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, (m, a, b) => w[3] ? b : a).replace(/\{(school|center|lab)\}/g, (m, k) => FD.places[k][l]));

  /* ---------------------------------------------------------------- numbers */
  const near = (a, b) => Math.abs(a - b) <= 1e-7 * Math.max(1e-30, Math.abs(a), Math.abs(b));
  function dec(x, sig) { // at most `sig` significant digits, else null
    if (!isFinite(x)) return null; if (x === 0) return '0';
    const v = +x.toPrecision(sig || 4); if (Math.abs(v - x) > 1e-9 * Math.abs(x)) return null;
    const a = Math.abs(v); if (a >= 1e5 || a < 1e-3) { let [m, e] = v.toExponential().split('e'); e = +e; return m === '1' ? '10^{' + e + '}' : m === '-1' ? '-10^{' + e + '}' : m + '\\times 10^{' + e + '}'; }
    return String(v);
  }
  function show(x, mode) { // mode: '' decimal, 'pi' multiple of pi, 'ex' exact form
    if (mode === 'ex') return X.exact(x) || dec(x);
    if (mode === 'pi') { const k = x / Math.PI, d = dec(k); if (!d) return null; return d === '1' ? '\\pi' : /\\/.test(d) ? null : d + '\\pi'; }
    return dec(x);
  }
  const U = u => u ? '\\u{' + u + '}' : '';

  /* ---------------------------------------------------------------- quantities: names and units */
  const K = {}; // filled by studio-rel.js: kind → {n:[ar,en,zh], u:unit, alt:[[unit, factor]]}
  const REL = {}, TPL = {}; // concept id → templates
  const addTpl = (c, t) => { (TPL[c] = TPL[c] || []).push(t); t.c = c; t.i = TPL[c].length - 1; };

  /* why a wrong option is wrong */
  const WHY = {
    k: ['نُسي المعامل الثابت في القانون.', 'The constant factor in the law was left out.', '漏掉了公式中的常数系数。'], sq: ['نُسي التربيع في القانون.', 'The square in the law was left out.', '忘了平方。'],
    root: ['نُسي أخذ الجذر في آخر خطوة.', 'The square root in the last step was forgotten.', '最后忘了开方。'], mul: ['ضُرب بمقدار كان يجب القسمة عليه.', 'Multiplied by a quantity that should divide.', '该除却乘了。'],
    div: ['قُسم على مقدار كان يجب الضرب فيه.', 'Divided by a quantity that should multiply.', '该乘却除了。'], unit: ['لم تُحوَّل الوحدة قبل التعويض.', 'The unit was not converted before substituting.', '代入前没有换算单位。'],
    sign: ['خطأ في الإشارة.', 'A sign error.', '符号错误。'], add: ['جُمع بدل أن يُطرح.', 'Added instead of subtracted.', '该减却加了。'], sub: ['طُرح بدل أن يُجمع.', 'Subtracted instead of added.', '该加却减了。'],
    miss: ['أُهمل أحد حدود القانون.', 'One term of the law was ignored.', '漏掉了公式中的一项。'], calc: ['خطأ حسابي: عند التعويض بهذه القيمة لا يتحقق القانون.', 'A calculation slip: with this value the law does not hold.', '计算错误：代回公式不成立。'],
    step: ['هذه نتيجة خطوة وسطى وليست المطلوب.', 'This is the result of an intermediate step, not what is asked.', '这是中间结果，不是所求。'], inv: ['قُلب الكسر.', 'The fraction was inverted.', '分式颠倒了。']
  };
  const why = k => tr(WHY[k] || k);

  /* ---------------------------------------------------------------- building one relation question */
  const list = (a, l) => l === 'zh' ? a.join('，') : l === 'ar' ? a.join('، ') : a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  function givenTxt(R, S, sh, keys) { return map(l => list(keys.map(k => { const v = R.v[k]; return (v.const ? '' : (l === 'en' ? 'the ' : '') + v.n[l] + (l === 'zh' ? '' : ' ')) + '$' + v.sym + '=' + sh[k].t + U(sh[k].u) + '$'; }), l)); }
  const WORD = [
    { ar: (g, a) => 'احسب ' + a + ' إذا علمت أن: ' + g + '.', en: (g, a) => 'Calculate the ' + a + ' when ' + g + '.', zh: (g, a) => '已知' + g + '，求' + a + '。' },
    { ar: (g, a) => 'المعطيات: ' + g + '. ما مقدار ' + a + '؟', en: (g, a) => 'Given: ' + g + '. What is the ' + a + '?', zh: (g, a) => g + '，则' + a + '是多少？' },
    { ar: (g, a) => 'علمنا أن ' + g + '. اختر المقدار الصحيح لـ: ' + a + '.', en: (g, a) => 'It is known that ' + g + '. Choose the correct value of the ' + a + '.', zh: (g, a) => '若' + g + '，下列哪一项是' + a + '的正确值？' },
    { ar: (g, a) => a + ' = ____ ، علمًا أن: ' + g + '.', en: (g, a) => 'If ' + g + ', then the ' + a + ' is ____.', zh: (g, a) => '若' + g + '，则' + a + '为____。' }
  ];
  const join = (a, b, l) => a ? a + (l === 'zh' ? '' : ' ') + b : b;

  /* values that satisfy the law with every quantity a readable number */
  function sample(R, r, fix) {
    for (let n = 0; n < 400; n++) {
      const S = Object.assign({}, R.consts, fix || {}); let ok = true;
      const free = R.keys.filter(k => !(k in S) && k !== R.out);
      free.forEach(k => { S[k] = r.pick(R.v[k].dom); });
      if (fix && R.out in fix) return null;
      let v; try { v = R.f[R.out](S); } catch (e) { return null; } S[R.out] = v;
      for (const k of R.keys) if (!(S[k] > 0 || R.v[k].any) || show(S[k], R.v[k].mode) == null || (R.v[k].int && Math.abs(S[k] - Math.round(S[k])) > 1e-9) || (R.v[k].max && S[k] > R.v[k].max * (1 + 1e-9))) { ok = false; break; }
      if (ok && R.ok && !R.ok(S)) ok = false;
      if (ok && fix && !R.keys.every(k => sane(R.v[k], S[k]))) ok = false;
      if (ok) return S;
    }
    return null;
  }
  const sane = (v, x) => v.const || !v.dom || !v.dom.length || (x >= Math.min(...v.dom) * 0.05 && x <= Math.max(...v.dom) * 20);
  const holds = (R, S) => { try { return X.ev(R.law, S); } catch (e) { return false; } };

  function shown(R, S, r, conv, ask) { // how each given is written; conv: put some givens in another unit
    const o = {}; let done = 0;
    R.keys.forEach(k => {
      const v = R.v[k]; o[k] = { t: show(S[k], v.mode), u: v.u, x: S[k] };
      if (conv && k !== ask && !v.const && v.alt.length && (!done || conv > 1)) { const al = r.pick(v.alt), x = S[k] / al[1], t = show(x, v.mode); if (t != null && !/10\^/.test(t)) { o[k] = { t, u: al[0], x, conv: 1 }; done++; } }
    });
    o.$n = done; return o;
  }
  const subst = (tex, S, R) => { const m = {}; R.keys.forEach(k => { m[k] = show(S[k], R.v[k].mode) || String(+S[k].toPrecision(6)); }); return X.tex(X.parse(tex, { multi: 1 }), m); };

  /* wrong answers a student really gets, each with its reason */
  function wrongs(R, S, ask, sh, r) {
    const right = S[ask], out = [], put = (x, w) => { if (x == null || !isFinite(x) || (x <= 0 && !R.v[ask].any) || near(x, right)) return; const t = show(x, R.v[ask].mode); if (t == null || out.some(o => near(o.x, x) || o.t === t)) return; const test = Object.assign({}, S); test[ask] = x; if (holds(R, test)) return; out.push({ x, t, w: why(w) }); };
    if (sh.$n) { const S2 = Object.assign({}, S); R.keys.forEach(k => { if (sh[k].conv) S2[k] = sh[k].x; }); try { put(R.f[ask](S2), 'unit'); } catch (e) { } }
    ((R.err && R.err[ask]) || []).forEach(([tex, w]) => { try { put(X.ev(X.parse(tex, { multi: 1 }), S), w); } catch (e) { } });
    if (R.pow) { // law of the form out = k · product of powers
      const pa = ask === R.out ? null : R.pow[ask], oth = R.keys.filter(k => k !== R.out && k !== ask && !(R.v[k].const && 0));
      const cal = (k0, ch) => { // recompute with one mistake
        if (!pa) { let y = k0; oth.forEach(k => { y *= Math.pow(S[k], ch[k] != null ? ch[k] : R.pow[k]); }); return y; }
        let y = S[R.out] / k0; oth.forEach(k => { y /= Math.pow(S[k], ch[k] != null ? ch[k] : R.pow[k]); }); return ch.$ ? y : Math.pow(y, 1 / pa); };
      if (Math.abs(R.k - 1) > 1e-9) put(cal(1, {}), 'k');
      oth.forEach(k => { if (Math.abs(R.pow[k]) === 2) put(cal(R.k, { [k]: R.pow[k] / 2 }), 'sq'); });
      if (pa && Math.abs(pa) === 2) put(cal(R.k, { $: 1 }), 'root');
      r.shuf(oth).forEach(k => { const up = (pa ? -R.pow[k] * Math.sign(pa) : R.pow[k]) > 0; put(cal(R.k, { [k]: -R.pow[k] }), up ? 'div' : 'mul'); });
    }
    if (R.pow || R.v[ask].any !== 1) [2, 0.5, 10, 0.1, 3, 1.5, 4, 0.25].forEach(m => { if (out.length < 3) put(right * m, 'calc'); });
    [1, -1, 2, -2, 5].forEach(m => { if (out.length < 3) put(right + m, 'calc'); });
    return out.slice(0, 3);
  }
  function stepsOf(R, S, ask, sh, l0) {
    const st = [], conv = R.keys.filter(k => sh[k].conv);
    if (conv.length) st.push(map(l => (l === 'ar' ? 'نحوّل الوحدات: ' : l === 'zh' ? '换算单位：' : 'Convert the units: ') + conv.map(k => '$' + R.v[k].sym + '=' + sh[k].t + U(sh[k].u) + '=' + show(S[k], R.v[k].mode) + U(R.v[k].u) + '$').join(l === 'zh' ? '，' : l === 'ar' ? '، ' : ', ') + (l === 'zh' ? '。' : '.')));
    st.push(map(l => (l === 'ar' ? 'القانون: ' : l === 'zh' ? '公式：' : 'The law: ') + '$' + R.tex + '$' + (ask !== R.lhs ? (l === 'ar' ? '، ومنه ' : l === 'zh' ? '，得 ' : ', so ') + '$' + R.v[ask].sym + '=' + R.re[ask] + '$' : '') + (l === 'zh' ? '。' : '.')));
    st.push(map(l => (l === 'ar' ? 'نعوّض: ' : l === 'zh' ? '代入：' : 'Substitute: ') + '$' + R.v[ask].sym + '=' + subst(R.re[ask], S, R) + '=' + show(S[ask], R.v[ask].mode) + U(R.v[ask].u) + '$' + (l === 'zh' ? '。' : '.')));
    return st;
  }

  function buildRel(t, o) {
    const R = t.R, r = RNG(hash(t.c + '/' + t.i + '/' + o.seed)), S = sample(R, r); if (!S) return null;
    const asks = R.asks, ask = asks[(o.ask || 0) % asks.length], sh = shown(R, S, r, o.unit ? 2 : 0, ask);
    if (o.unit && !sh.$n) return null;
    const gv = givenTxt(R, S, sh, R.keys.filter(k => k !== ask)), w = who(RNG(hash('w' + o.seed)), o.story === 2);
    const sc = o.story && R.scene ? tell(R.scene[o.seed % R.scene.length], w) : R.ctx ? tr(R.ctx) : null, W = WORD[(o.word || 0) % WORD.length];
    const stem = map(l => join(sc ? sc[l] : '', W[l](gv[l], R.v[ask].n[l]), l));
    const wr = wrongs(R, S, ask, sh, r); if (wr.length < 3) return null;
    const u = U(R.v[ask].u), right = show(S[ask], R.v[ask].mode);
    return { stem, right: '$' + right + u + '$', wrong: wr.map(x => ['$' + x.t + u + '$', x.w]), law: [R.tex], steps: stepsOf(R, S, ask, sh), ask: R.v[ask].n,
      quick: map(l => '$' + R.v[ask].sym + '=' + R.re[ask] + '=' + right + u + '$'), d: Math.min(3, (ask === R.out ? 1 : 2) + (sh.$n ? 1 : 0)), secs: 45 + (ask === R.out ? 0 : 15) + sh.$n * 15, story: !!(o.story && R.scene),
      given: R.keys.filter(k => k !== ask).map(k => ({ n: R.v[k].n, sym: R.v[k].sym, t: sh[k].t + U(sh[k].u), x: S[k] })), S, R, askKey: ask,
      check: () => holds(R, S) && near(X.ev(X.parse(R.re[ask], { multi: 1 }), S), S[ask]) && wr.every(x => { const s2 = Object.assign({}, S); s2[ask] = x.x; return !holds(R, s2); }) };
  }

  /* two or three laws one after another: what one gives, the next needs */
  /* only the pairs listed by hand in studio-rel.js: [first law, second law, the quantity that connects them, the sentence that says how] */
  const LINKS = []; let PAIRS = null;
  function links(a) { LINKS.push(...a); PAIRS = null; }
  function pairs() { if (PAIRS) return PAIRS; const T0 = x => { const [c, i] = x.split('/'); const t = (TPL[c] || [])[+i]; if (!t || !t.R) throw new Error('link ' + x); return t; }; PAIRS = LINKS.map(([a, b, k, s]) => { const A = T0(a), B = T0(b), v = B.R.v[k], w = A.R.v[A.R.out]; if (!v || v.kind !== w.kind || v.u !== w.u) throw new Error('link ' + a + ' ' + b); return [A, B, k, tr(s)]; }); return PAIRS; }
  function buildMerge(t, o) {
    const n = o.merge, r = RNG(hash('m' + t.c + '/' + t.i + '/' + o.seed + '/' + n)), P = pairs();
    for (let tries = 0; tries < 60; tries++) {
      let ch = null; const says = []; const f = P.filter(p => p[0] === t || p[1] === t); if (!f.length) return null;
      ch = r.pick(f).slice(0, 2);
      if (n === 3) { const a = P.filter(p => p[1] === ch[0] && !ch.includes(p[0])), b = P.filter(p => p[0] === ch[1] && !ch.includes(p[1])); const c = a.concat(b); if (!c.length) continue; const x = r.pick(c); if (a.includes(x)) ch.unshift(x[0]); else ch.push(x[1]); }
      const known = {}, parts = []; let ok = true, givens = [], prev = null; const G = {}; // G: value of each quantity already in the story, by kind+symbol
      for (const c of ch) {
        const R = c.R, fix = {}, ln = prev && P.find(p => p[0] === prev.t && p[1] === c), via = ln ? ln[2] : null; if (ln && !says.includes(ln[3])) says.push(ln[3]);
        R.keys.forEach(k => { const v = R.v[k]; if (v.const || k === R.out) return; if (k === via) fix[k] = prev.x; else if (G[v.kind + v.sym] != null) fix[k] = G[v.kind + v.sym]; });
        if (prev && !via) { ok = false; break; } if (G[R.v[R.out].kind + R.v[R.out].sym] != null) { ok = false; break; }
        const S = sample(R, r, fix); if (!S) { ok = false; break; }
        R.keys.forEach(k => { const v = R.v[k]; if (k === R.out || k === via || (v.const ? G['c' + v.sym] : (v.kind + v.sym) in fix || G[v.kind + v.sym] != null)) return; givens.push([R, k, S]); if (v.const) G['c' + v.sym] = 1; });
        // two different quantities written with the same letter would confuse the reader
        for (const k of R.keys) { const v = R.v[k]; if (v.const) continue; const other = Object.keys(G).find(q => q.slice(-v.sym.length) === v.sym && q !== v.kind + v.sym && G['s' + v.sym] && G['s' + v.sym] !== v.kind); if (other) ok = false; G[v.kind + v.sym] = S[k]; G['s' + v.sym] = v.kind; }
        parts.push({ R, S, via }); prev = { t: c, x: S[R.out] }; if (!ok) break;
      }
      if (!ok) continue;
      const L = parts[parts.length - 1], R = L.R, ask = R.out;
      const gv = map(l => list(givens.map(([Q, k, S]) => (Q.v[k].const ? '' : (l === 'en' ? 'the ' : '') + Q.v[k].n[l] + (l === 'zh' ? '' : ' ')) + '$' + Q.v[k].sym + '=' + show(S[k], Q.v[k].mode) + U(Q.v[k].u) + '$'), l)), W = WORD[(o.word || 0) % WORD.length];
      const sc = map(l => says.map(x => x[l]).join(l === 'zh' ? '' : ' '));
      const sh = {}; R.keys.forEach(k => { sh[k] = {}; }); const wr = []; const u = U(R.v[ask].u);
      const mid = parts.length > 1 ? parts[parts.length - 2] : null; const w0 = wrongs(R, L.S, ask, sh, r); w0.forEach(x => wr.push(x)); if (wr.length < 3) continue;
      const steps = []; parts.forEach((p, i) => { const Q = p.R, s = stepsOf(Q, p.S, Q.out, (() => { const z = {}; Q.keys.forEach(k => { z[k] = {}; }); return z; })()); steps.push(map(l => (l === 'ar' ? 'الفكرة ' : l === 'zh' ? '考点 ' : 'Idea ') + (i + 1) + (l === 'zh' ? '：' : ': ') + s[0][l].replace(/^[^$]*/, '') + ' ' + '$' + Q.v[Q.out].sym + '=' + subst(Q.re[Q.out], p.S, Q) + '=' + show(p.S[Q.out], Q.v[Q.out].mode) + U(Q.v[Q.out].u) + '$')); });
      return { stem: map(l => join(sc[l], W[l](gv[l], R.v[ask].n[l]), l)), right: '$' + show(L.S[ask], R.v[ask].mode) + u + '$', wrong: wr.slice(0, 3).map(x => ['$' + x.t + u + '$', x.w]), law: parts.map(p => p.R.tex), steps, ask: R.v[ask].n,
        quick: map(l => parts.map(p => '$' + p.R.tex + '$').join(l === 'ar' ? ' ثم ' : l === 'zh' ? '，再用 ' : ' then ')), d: 3, secs: 60 + 35 * (parts.length - 1), concepts: ch.map(c => c.c), fam: 'merge/' + ch.map(c => c.c + '/' + c.i).join('>'), given: givens.map(([Q, k, S]) => ({ n: Q.v[k].n, sym: Q.v[k].sym, t: show(S[k], Q.v[k].mode) + U(Q.v[k].u), x: S[k] })),
        check: () => parts.every(p => holds(p.R, p.S)) && parts.every((p, i) => !i || near(p.S[p.via], parts[i - 1].S[parts[i - 1].R.out])) && wr.every(x => { const s2 = Object.assign({}, L.S); s2[ask] = x.x; return !holds(R, s2); }) };
    }
    return null;
  }

  /* ---------------------------------------------------------------- public: make, change, rebuild */
  const LES = { m: 'math', p: 'physics', c: 'chemistry', z: 'chinese' };
  const enc = o => [(o.lv || 0), (o.ask || 0), (o.word || 0), (o.unit ? 1 : 0), (o.story || 0), (o.merge || 0)].map(x => Number(x).toString(36)).join('');
  const dec2 = s => { const a = [...s].map(x => parseInt(x, 36)); return { lv: a[0], ask: a[1], word: a[2], unit: a[3], story: a[4], merge: a[5] }; };
  const stat = { made: 0, rejected: 0 };
  function build(cid, ti, o) {
    const t = (TPL[cid] || [])[ti]; if (!t) return null;
    let named = 0; const raw = o.merge ? (t.R ? buildMerge(t, o) : null) : t.R ? buildRel(t, o) : t.make(RNG(hash(cid + '/' + ti + '/' + o.seed)), o, { who: () => { named = 1; return who(RNG(hash('w' + o.seed)), o.story === 2); }, tell });
    if (!raw) return null;
    let pass = false; try { pass = raw.wrong.length === 3 && new Set([raw.right].concat(raw.wrong.map(x => x[0])).map(x => JSON.stringify(x))).size === 4 && raw.check() === true; } catch (e) { pass = false; }
    if (pass && /undefined|\bNaN\b|\[object|Infinity|\bnull\b|\{\{|\+-|--/.test(JSON.stringify([raw.stem, raw.right, raw.wrong.map(x => [x[0], x[1]]), raw.steps, raw.quick, raw.law]))) { pass = false; stat.text = (stat.text || 0) + 1; API.badText = cid + '/' + ti + ' ' + JSON.stringify([raw.stem.en, raw.right, raw.wrong.map(x => x[0]), raw.steps.map(x => x.en), raw.quick.en]).match(/.{0,60}(undefined|NaN|\[object|Infinity|\bnull\b|\{\{|\+-|--).{0,40}/); }
    if (!pass) { stat.rejected++; return null; } stat.made++;
    const r = RNG(hash('o' + cid + ti + o.seed + enc(o))), opts = r.shuf([[raw.right, null]].concat(raw.wrong)), a = opts.findIndex(x => !x[1]), l = cid.split('.')[0];
    const e = map(lg => raw.steps.map(s => s[lg]).join('\n'));
    return { id: 'S-' + cid + '-' + ti.toString(36) + '-' + o.seed.toString(36) + '-' + enc(o), s: LES[cid[0]], l, d: raw.d, src: { k: 'trial', by: 'studio' }, q: raw.stem, o: opts.map(x => x[0]), a, e, ctx: t.ctx, v2: raw.o2,
      gen: Object.assign({ c: cid, cs: raw.concepts || [cid], t: ti, o, law: raw.law, why: opts.map(x => x[1] ? tr(x[1]) : null), quick: raw.quick, secs: raw.secs || 60, given: raw.given || null, ask: raw.ask || null, story: !!raw.story && (!!t.R || named > 0), steps: raw.steps, name: tr(t.name || T('', '', '')) }, raw.fam ? { fam: raw.fam } : {}) };
  }
  /* tries different numbers until a question passes; o.seed fixed → exactly that one */
  function make(cid, o) {
    o = Object.assign({}, o || {}); const list = TPL[cid]; if (!list) return null; let base = o.seed != null ? o.seed : Math.floor(Math.random() * 2e9);
    for (let i = 0; i < 80; i++) { const ti = o.t != null ? o.t : (base + i) % list.length; const q = build(cid, ti, Object.assign({}, o, { seed: (base + i * 7919) % 2147483647, t: undefined })); if (q) return q; }
    return null;
  }
  function byId(id) { const m = /^S-([a-z]-[a-z]+\.[a-z0-9-]+?)-([0-9a-z]+)-([0-9a-z]+)-([0-9a-z]{6})$/.exec(id); if (!m) return null; return build(m[1], parseInt(m[2], 36), Object.assign(dec2(m[4]), { seed: parseInt(m[3], 36) })); }
  const nAsks = t => t.R ? t.R.asks.length : (t.asks || 1), nWords = t => t.R ? WORD.length : (t.words || 1);
  /* what each button can do for this question */
  function can(q) { const t = TPL[q.gen.c][q.gen.t]; const P = t.R ? pairs() : []; return { sim: 1, num: 1, ask: nAsks(t) > 1, rev: (t.R ? nAsks(t) > 1 : !!t.rev) && !q.gen.o.merge, word: nWords(t) > 1, unit: !!(t.R && !q.gen.o.merge && t.R.keys.some(k => t.R.v[k].alt.length && !t.R.v[k].const)), easier: 1, harder: 1, merge2: P.some(p => p[0] === t || p[1] === t), merge3: P.some(p => (p[0] === t || p[1] === t) && P.some(z => (z[1] === p[0] && z[0] !== p[1]) || (z[0] === p[1] && z[1] !== p[0]))), story: !!(t.R ? t.R.scene : t.story), zh: q.s !== 'chinese' }; }
  function change(q, op) {
    const g0 = q.gen, o = Object.assign({}, g0.o), t = TPL[g0.c][g0.t], fresh = () => Math.floor(Math.random() * 2e9), seq = (f, n) => { for (let i = 0; i < (n || 60); i++) { const x = f(i); if (x && x.id !== q.id && JSON.stringify(x.q) !== JSON.stringify(q.q)) return x; } return null; };
    const B = (oo, ti) => build(g0.c, ti != null ? ti : g0.t, oo);
    switch (op) {
      case 'sim': return seq(() => B(Object.assign({}, o, { seed: fresh(), word: Math.floor(Math.random() * nWords(t)) }), Math.random() < 0.5 ? g0.t : Math.floor(Math.random() * TPL[g0.c].length)));
      case 'num': return seq(() => B(Object.assign({}, o, { seed: fresh() })));
      case 'ask': return seq(i => B(Object.assign({}, o, { seed: fresh(), merge: 0, ask: (o.ask + 1 + i % Math.max(1, nAsks(t) - 1)) % nAsks(t) })));
      case 'rev': return t.R ? seq(i => B(Object.assign({}, o, { ask: o.ask ? 0 : 1 + i % (nAsks(t) - 1) })), nAsks(t) * 2) : seq(i => B(Object.assign({}, o, { seed: i ? fresh() : o.seed, ask: t.rev(o.ask || 0) })));
      case 'word': return seq(i => B(Object.assign({}, o, { word: ((o.word || 0) + 1 + i) % nWords(t) })), nWords(t));
      case 'unit': return seq(i => B(Object.assign({}, o, { unit: 1, seed: i ? fresh() : o.seed })));
      case 'easier': return seq(() => { const x = B(Object.assign({}, o, { seed: fresh(), lv: Math.max(0, (o.lv || 0) - 1), ask: t.R ? 0 : Math.floor(Math.random() * nAsks(t)), unit: 0, merge: 0 }), Math.floor(Math.random() * TPL[g0.c].length)); return x && (x.d < q.d || q.d === 1) ? x : null; }, 120) || seq(() => B(Object.assign({}, o, { seed: fresh(), lv: 0, ask: 0, unit: 0, merge: 0 })));
      case 'harder': return seq(i => { const x = B(Object.assign({}, o, { seed: fresh(), lv: Math.min(2, (o.lv || 0) + 1), ask: Math.floor(Math.random() * nAsks(t)), unit: Math.random() < 0.7 ? 1 : 0, merge: t.R && i > 25 ? 2 : 0 }), Math.floor(Math.random() * TPL[g0.c].length)); return x && x.d > q.d ? x : null; }, 160) || seq(() => B(Object.assign({}, o, { seed: fresh(), lv: 2, merge: t.R ? 2 : 0 })));
      case 'merge2': return seq(() => B(Object.assign({}, o, { seed: fresh(), merge: 2, unit: 0, ask: 0, story: 0 })));
      case 'merge3': return seq(() => B(Object.assign({}, o, { seed: fresh(), merge: 3, unit: 0, ask: 0, story: 0 })), 120);
      case 'story': return seq(i => B(Object.assign({}, o, { story: 2, merge: 0, seed: i ? fresh() : o.seed })));
    }
    return null;
  }
  function many(cid, n, o) { const out = [], seen = new Set(), ts = TPL[cid]; if (!ts) return out; for (let i = 0; i < n * 12 && out.length < n; i++) { const t = i % ts.length, q = build(cid, t, Object.assign({ lv: 0, ask: Math.floor(Math.random() * nAsks(ts[t])), word: Math.floor(Math.random() * nWords(ts[t])), unit: ts[t].R && Math.random() < 0.25 ? 1 : 0, story: Math.random() < 0.45 ? 1 : 0, merge: 0, seed: Math.floor(Math.random() * 2e9) }, o || {})); if (q && !seen.has(JSON.stringify(q.q))) { seen.add(JSON.stringify(q.q)); out.push(q); } } return out; }
  function story(cid) { if (!TPL[cid]) return null; const k = TPL[cid].findIndex(t => t.R ? t.R.scene : t.story); if (k < 0) return null; for (let i = 0; i < 40; i++) { const q = build(cid, k, { seed: hash(cid) % 1e6 + i, ask: 0, word: 0, unit: 0, story: 2, merge: 0, lv: 0 }); if (q) return q; } return null; }

  /* ---------------------------------------------------------------- relation compiler */
  const range = s => { const out = []; s.split(',').forEach(p => { const m = /^(-?[\d.e+-]+)\.\.(-?[\d.e+-]+)(?:\/([\d.]+))?$/.exec(p); if (m) { const st = +(m[3] || 1); for (let x = +m[1]; x <= +m[2] + 1e-9; x += st) out.push(+x.toPrecision(10)); } else if (p) out.push(+p); }); return out; };
  /* rel(concept, law, "key:kind:domain[:flags]; …", options) — the quantity alone on the left is computed; flags: pi ex (exact) any (may be ≤0) int link nolink, unit=.. name comes from opts.names */
  function rel(cid, tex, spec, o) {
    o = o || {}; const law = X.parse(tex, { multi: 1 }), R = { tex, law, v: {}, keys: [], consts: {}, f: {}, re: Object.assign({}, o.re || {}), err: o.err, scene: o.scene, ctx: o.scenario || o.ctx, ok: o.ok, dom: o.dom || '' };
    const syms = {}; (function w(x) { if (!x || typeof x !== 'object') return; if (x.k === 'v') syms[x.v] = x.tex; Object.values(x).forEach(y => Array.isArray(y) ? y.forEach(w) : w(y)); })(law);
    spec.split(';').map(s => s.trim()).filter(Boolean).forEach(s => {
      const [k, kind, dom, fl] = s.split(':'), Q = K[kind]; if (!Q) throw new Error('kind ' + kind); if (!syms[k]) throw new Error(cid + ' symbol ' + k + ' in ' + tex); const F = (fl || '').split(' ');
      const v = R.v[k] = { sym: syms[k], kind, n: tr((o.names && o.names[k]) || Q.n), u: Q.u, alt: F.includes('noalt') ? [] : (Q.alt || []), dom: range(dom || ''), mode: F.includes('pi') ? 'pi' : F.includes('ex') ? 'ex' : '', any: F.includes('any') ? 1 : 0, int: F.includes('int'), link: !F.includes('nolink') && !!Q.link, max: (F.find(x => /^max/.test(x)) || '').slice(3) * 1 || 0, noask: F.includes('noask') };
      if (kind === 'const' || F.includes('const')) { v.const = kind === 'const' ? 1 : 0; v.u = o.cu && o.cu[k] || (kind === 'const' ? '' : Q.u); if (v.const) R.consts[k] = v.dom[0]; }
      R.keys.push(k);
    });
    const missing = Object.keys(syms).filter(k => !R.v[k]); if (missing.length) throw new Error(cid + ' ' + tex + ' missing ' + missing);
    R.out = o.out || (law.k === 'rel' && law.a[0].k === 'v' ? law.a[0].v : null); R.lhs = law.a[0].k === 'v' ? law.a[0].v : null; if (!R.out) throw new Error('no out ' + tex);
    if (!R.re[R.out]) R.re[R.out] = X.tex(law.a[1]);
    // is it a product of powers? then every rearrangement and typical mistake follows
    const ins = R.keys.filter(k => k !== R.out), base = X.parse(R.re[R.out], { multi: 1 }), at = (m, k, f) => { const S = {}; ins.forEach((z, i) => { S[z] = m + i * 0.37; }); if (k) S[k] *= f; return X.ev(base, S); };
    const pw = {}; let mono = true; ins.forEach(k => { const a = Math.log2(at(1.3, k, 2) / at(1.3)), b = Math.log(at(2.1, k, 3) / at(2.1)) / Math.log(3); if (!(Math.abs(a - b) < 1e-9)) mono = false; pw[k] = Math.round(a * 1e6) / 1e6; });
    if (mono) {
      let k0 = at(1.3); ins.forEach((k, i) => { k0 /= Math.pow(1.3 + i * 0.37, pw[k]); }); R.pow = pw; R.k = k0;
      let j = 0, q = X.frac(k0, 60); if (!q) for (const z of [1, 2, -1]) { q = X.frac(k0 / Math.pow(Math.PI, z), 60); if (q) { j = z; break; } }
      if (q) ins.forEach(k => { if (R.re[k]) return; const p = pw[k], top = [], bot = [], put = (sy, e) => { const a = Math.abs(e); (e > 0 ? top : bot).push(a === 1 ? sy : a === 0.5 ? '\\sqrt{' + sy + '}' : sy + '^' + a); };
        const sgn = p > 0 ? 1 : -1; let n = sgn > 0 ? q[1] : q[0], d = sgn > 0 ? q[0] : q[1]; if (n !== 1) top.push('' + n); if (d !== 1) bot.push('' + d); if (j) put('\\pi ', -j * sgn); put(R.v[R.out].sym, sgn); ins.forEach(z => { if (z !== k && pw[z]) put(R.v[z].sym, -pw[z] * sgn); });
        const cat = a => a.reduce((s, x) => s + (/\\[a-zA-Z]+$/.test(s) && /^[A-Za-z]/.test(x) ? ' ' : '') + x, '') || '1'; let s = bot.length ? '\\frac{' + cat(top) + '}{' + cat(bot) + '}' : cat(top); const a = Math.abs(p); if (a === 2) s = '\\sqrt{' + s + '}'; else if (a === 3) s = '\\sqrt[3]{' + s + '}'; else if (a === 0.5) s = '(' + s + ')^2'; else if (a !== 1) return; R.re[k] = s; });
    }
    R.keys.forEach(k => { if (R.re[k]) { const n = X.parse(R.re[k], { multi: 1 }); R.f[k] = S => X.ev(n, S); } });
    R.asks = [R.out].concat(ins.filter(k => R.re[k] && !R.v[k].const && !R.v[k].noask));
    addTpl(cid, { R, name: o.name, ctx: o.sym }); return R;
  }
  /* table of facts: which item has a property (studio-facts.js) and free constructions (studio-math.js) register themselves with tpl() */
  /* the founder's choices from the control center; anything malformed is ignored */
  const off = new Set();
  function configure(v) { if (!v) return; if (typeof v.share === 'number' && v.share >= 0 && v.share <= 1) cfg.share = v.share; if (Array.isArray(v.people)) { const p = PEOPLE.filter(x => v.people.includes(x[1])); cfg.people = p; } off.clear(); (Array.isArray(v.off) ? v.off : []).forEach(c => off.add(c)); }
  const API = { K, rel, links, tpl: addTpl, TPL, make, build, change, can, many, story, byId, tell, T, tr, map, WHY, why, RNG, hash, cfg, stat, dec, show, U, pairs, X, near, BAKEEL, PEOPLE, has: c => !!TPL[c] && !off.has(c), concepts: () => Object.keys(TPL).filter(c => !off.has(c)), configure, templates: () => Object.values(TPL).reduce((a, t) => a + t.length, 0) };
  if (typeof module === 'object' && module.exports) module.exports = API; g.MEEP_STUDIO = API;
})(typeof window === 'object' ? window : globalThis);
