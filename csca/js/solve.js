/* CSCA Academy — reads a typed or scanned question and solves it only when the solution can be checked:
   the student's numbers go into a law of the syllabus (or an equation is solved) and the result is put back into it.
   When nothing can be checked it says so; it never guesses an answer. */
(function (g) {
  'use strict';
  const S = g.MEEP_STUDIO || require('./studio-core.js'), X = S.X, MT = g.MEEP_MATCH || require('./match.js'), LG = ['ar', 'en', 'zh'];
  const T3 = (ar, en, zh) => ({ ar, en, zh });
  /* unit → [dimension, factor to the base unit] */
  const UN = {}; const u = (dim, s) => s.split(' ').forEach(x => { const [n, f] = x.split('='); UN[n] = [dim, +f]; });
  u('length', 'm=1 cm=0.01 mm=0.001 km=1000 nm=1e-9 μm=1e-6 dm=0.1'); u('time', 's=1 min=60 h=3600 ms=0.001 μs=1e-6'); u('speed', 'm/s=1 km/h=0.2777777777777778 cm/s=0.01 km/s=1000'); u('acceleration', 'm/s^2=1 cm/s^2=0.01');
  u('mass', 'kg=1 g=0.001 mg=1e-6 t=1000'); u('force', 'N=1 kN=1000 mN=0.001'); u('energy', 'J=1 kJ=1000 MJ=1e6 eV=1.602176634e-19 MeV=1.602176634e-13 cal=4.184 kcal=4184 kWh=3.6e6'); u('power', 'W=1 kW=1000 mW=0.001 MW=1e6'); u('pressure', 'Pa=1 kPa=1000 MPa=1e6 atm=101325 bar=1e5 mmHg=133.322');
  u('voltage', 'V=1 kV=1000 mV=0.001'); u('current', 'A=1 mA=0.001 μA=1e-6'); u('resistance', 'Ω=1 kΩ=1000 MΩ=1e6'); u('charge', 'C=1 mC=0.001 μC=1e-6 nC=1e-9 pC=1e-12'); u('magnetic field', 'T=1 mT=0.001'); u('flux', 'Wb=1 mWb=0.001'); u('frequency', 'Hz=1 kHz=1000 MHz=1e6'); u('temperature', 'K=1');
  u('amount', 'mol=1 mmol=0.001'); u('molar mass', 'g/mol=1 kg/mol=1000'); u('volume', 'L=0.001 mL=1e-6 m^3=1 cm^3=1e-6 dm^3=0.001'); u('concentration', 'mol/L=1 mmol/L=0.001 mol/m^3=0.001'); u('density', 'g/cm^3=1000 kg/m^3=1 g/L=1 g/mL=1000'); u('angular speed', 'rad/s=1'); u('stiffness', 'N/m=1 N/cm=100'); u('electric field', 'N/C=1 V/m=1 kV/m=1000'); u('momentum', 'kg·m/s=1 N·s=1'); u('area', 'm^2=1 cm^2=1e-4 mm^2=1e-6 km^2=1e6'); u('rate', 'mol/(L·min)=1 mol/(L·s)=60');
  const conv = (x, a, b) => { const p = UN[a], q = UN[b]; return p && q && p[0] === q[0] ? x * p[1] / q[1] : null; };

  const D = { '٠': 0, '١': 1, '٢': 2, '٣': 3, '٤': 4, '٥': 5, '٦': 6, '٧': 7, '٨': 8, '٩': 9 };
  const ARU = [['م/ث²', 'm/s^2'], ['م/ث2', 'm/s^2'], ['م/ث^2', 'm/s^2'], ['كم/ساعة', 'km/h'], ['كم/س', 'km/h'], ['م/ث', 'm/s'], ['متر/ثانية', 'm/s'], ['مول/لتر', 'mol/L'], ['غ/مول', 'g/mol'], ['جم/مول', 'g/mol'], ['كيلوغرام', 'kg'], ['كيلوجرام', 'kg'], ['كجم', 'kg'], ['كغم', 'kg'], ['كغ', 'kg'], ['غرام', 'g'], ['جرام', 'g'], ['نيوتن', 'N'], ['كيلوجول', 'kJ'], ['جول', 'J'], ['واط', 'W'], ['فولت', 'V'], ['أمبير', 'A'], ['امبير', 'A'], ['أوم', 'Ω'], ['اوم', 'Ω'], ['كولوم', 'C'], ['تسلا', 'T'], ['هرتز', 'Hz'], ['باسكال', 'Pa'], ['مول', 'mol'], ['لتر', 'L'], ['كيلومتر', 'km'], ['سنتيمتر', 'cm'], ['متر', 'm'], ['أمتار', 'm'], ['ثانية', 's'], ['ثوانٍ', 's'], ['ثوان', 's'], ['دقيقة', 'min'], ['دقائق', 'min'], ['ساعة', 'h'], ['كم', 'km'], ['سم', 'cm'], ['م', 'm'], ['ث', 's']];
  const ZHU = [['米每二次方秒', 'm/s^2'], ['米/秒²', 'm/s^2'], ['千米/小时', 'km/h'], ['千米每小时', 'km/h'], ['米/秒', 'm/s'], ['米每秒', 'm/s'], ['千克', 'kg'], ['克', 'g'], ['牛顿', 'N'], ['牛', 'N'], ['千焦', 'kJ'], ['焦耳', 'J'], ['焦', 'J'], ['瓦特', 'W'], ['瓦', 'W'], ['伏特', 'V'], ['伏', 'V'], ['安培', 'A'], ['安', 'A'], ['欧姆', 'Ω'], ['欧', 'Ω'], ['库仑', 'C'], ['摩尔/升', 'mol/L'], ['摩尔', 'mol'], ['毫升', 'mL'], ['升', 'L'], ['千米', 'km'], ['厘米', 'cm'], ['米', 'm'], ['秒', 's'], ['分钟', 'min'], ['小时', 'h']];
  /* TeX and typed text → one plain line that both the reader of numbers and the equation solver understand */
  function plain(s) {
    s = String(s || '').replace(/[٠-٩]/g, d => D[d]).replace(/٫/g, '.').replace(/−|–|—/g, '-').replace(/[？]/g, '?').replace(/，/g, ', ').replace(/：/g, ':').replace(/（/g, '(').replace(/）/g, ')').replace(/＝/g, '=');
    s = s.replace(/\$/g, ' ').replace(/\\u\{([^}]*)\}/g, ' $1 ').replace(/\\(?:text|mathrm)\{([^}]*)\}/g, ' $1 ').replace(/\\[,;! ]/g, ' ').replace(/\\cdot(?=\s*[a-zA-Z]*\/)/g, '·').replace(/\\Omega/g, 'Ω').replace(/\\mu\s*/g, 'μ');
    s = s.replace(/m\s*\/\s*s\s*(?:\^\s*\{?2\}?|²|2)/g, 'm/s^2').replace(/m\s*·\s*s\s*(?:\^\s*\{?-2\}?|⁻²)/g, 'm/s^2').replace(/m\s*·?\s*s\s*(?:\^\s*\{?-1\}?|⁻¹)/g, 'm/s').replace(/\b(c|k|m|d)?m²/g, '$1m^2').replace(/\b(c|k|m|d)?m³/g, '$1m^3').replace(/\bohms?\b/gi, 'Ω').replace(/\bmol\s*·\s*L\s*(?:\^\s*\{?-1\}?|⁻¹)/g, 'mol/L').replace(/\bg\s*·\s*mol\s*(?:\^\s*\{?-1\}?|⁻¹)/g, 'g/mol');
    return s;
  }
  const NUM = '(-?\\d+(?:\\.\\d+)?)(?:\\s*(?:\\\\times|×|x|\\*|·)\\s*10\\s*\\^?\\s*\\{?\\s*([-+]?\\d+)\\s*\\}?)?';
  const UKEYS = Object.keys(UN).sort((a, b) => b.length - a.length), esc = x => x.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  const UALL = UKEYS.map(k => [k, k]).concat(ARU, ZHU), URE = UALL.map(x => x[0]).sort((a, b) => b.length - a.length).map(esc).join('|'), UMAP = {}; UALL.forEach(x => { UMAP[x[0]] = x[1]; });
  const Q1 = () => new RegExp('(?:((?:\\\\Delta\\s*)?(?:\\\\[a-zA-Z]+|[A-Za-zα-ωΦ])(?:_\\{?[A-Za-z0-9]+\\}?|[0-9₀₁₂]?))\\s*=\\s*)?' + NUM + '\\s*(' + URE + ')?(?![A-Za-z\\u0621-\\u064a])', 'g');
  const SUB = { '₀': '0', '₁': '1', '₂': '2' };
  /* 0.25\\pi, \\frac{\\sqrt{3}}{2}, 2\\sqrt{3} → a number */
  const EXV = /(?:\d+(?:\.\d+)?)?\s*(?:\\pi(?![a-z])|π|\\sqrt\s*\{[\d.]+\}|√\d+|\\d?frac\s*\{(?:[\d.]|\\pi|\\sqrt\{\d+\}|\s)+\}\s*\{[\d.]+\})+/g;
  const flat = s => s.replace(EXV, m => { try { const v = X.ev(X.parse(m), {}); return isFinite(v) ? ' ' + String(+v.toPrecision(12)).replace(/e([+-]?\d+)/, '\\times 10^{$1}') : m; } catch (e) { return m; } });
  function quantities(text) {
    const s = flat(plain(text)).replace(/((?:\\times|[\d.×x*·])\s*)?10\s*\^\s*\{?\s*([-+]?\d+)\s*\}?/g, (m, p, e) => p ? m : '1\\times 10^{' + e + '}'), out = []; let m; const re = Q1();
    while ((m = re.exec(s))) { if (!m[0]) { re.lastIndex++; continue; } if (/\d$/.test(s.slice(0, m.index)) && !m[1]) continue; const x = +m[2] * Math.pow(10, +(m[3] || 0)), un = m[4] ? UMAP[m[4]] : ''; let sym = (m[1] || '').replace(/[\\{}\s]/g, '').replace(/[₀₁₂]/, c => '_' + SUB[c]).replace(/^([A-Za-z])(\d)$/, '$1_$2'); if (!un && !sym) continue; if (out.some(q => q.x === x && q.u === un && q.sym === sym && sym)) continue; out.push({ x, u: un, sym, raw: m[0].trim(), at: m.index }); }
    if (/من السكون|من وضع السكون|كان ساكن|from rest|starts? at rest|initially at rest|静止开始|由静止|从静止/.test(s) && !out.some(q => /^v_?0$/.test(q.sym))) out.push({ x: 0, u: 'm/s', sym: 'v_0', raw: 'v_0=0', rest: 1, at: -1 });
    return out;
  }
  /* "… A. … B. … C. … D. …" (also A) A、 (A) أ) ب)) */
  function split(text) {
    const s = String(text || '').replace(/\r/g, ''), sets = [['A', 'B', 'C', 'D', 'E'], ['أ', 'ب', 'ج', 'د', 'هـ'], ['ا', 'ب', 'ج', 'د']]; let best = null;
    for (const set of sets) {
      const at = []; let from = 0; for (const c of set) { const re = new RegExp('(^|[\\s\\n(（:.。;；?？)）،,_])[(（]?' + c + '\\s*[.)）、．:：-]\\s*', 'g'); re.lastIndex = from; const m = re.exec(s); if (!m) break; at.push([m.index + m[1].length, re.lastIndex]); from = re.lastIndex; }
      if (at.length >= 3 && (!best || at.length > best.length)) best = at;
    }
    let ans = null; const am = /(?:الإجابة(?: الصحيحة)?|الجواب|answer(?: key)?|答案)\s*(?:is|هي|هو|是)?\s*[:：]?\s*[(（]?([A-Eabcde]|أ|ب|ج|د)(?![A-Za-z\u0621-\u064a])/i.exec(s);
    if (am) ans = { 'أ': 0, 'ب': 1, 'ج': 2, 'د': 3 }[am[1]]; if (am && ans == null) ans = 'ABCDE'.indexOf(am[1].toUpperCase());
    if (!best) return { stem: (am ? s.slice(0, am.index) : s).trim(), opts: [], ans };
    const end = am && am.index > best[best.length - 1][1] ? am.index : s.length;
    return { stem: s.slice(0, best[0][0]).trim(), opts: best.map((p, i) => s.slice(p[1], i + 1 < best.length ? best[i + 1][0] : end).trim().replace(/[;；،]$/, '').trim()), ans };
  }

  /* put the numbers of the question in the places of one law */
  const symEq = (a, b) => { a = a.replace(/[\\{}\s]/g, ''); b = b.replace(/[\\{}\s]/g, ''); return a === b || a.toLowerCase() === b.toLowerCase() && a.length > 1; };
  function dimOf(v) { return UN[v.u] ? UN[v.u][0] : v.u ? '?' : ''; }
  const askWord = (text, v) => { const s = plain(text), i = Math.max(...['احسب', 'أوجد', 'اوجد', 'ما ', 'كم', 'find', 'Find', 'calculate', 'Calculate', 'what', 'What', 'determine', 'how ', 'How ', '求', '多少', '多大', '则', '为('].map(w => s.lastIndexOf(w))), tail = i >= 0 ? s.slice(Math.max(0, i - 12)) : s; let n = 0; LG.forEach(l => { const w = v.n[l]; if (w && w.length > 1 && tail.toLowerCase().includes(w.toLowerCase())) n = 2; }); if (!n && new RegExp('(?:^|[^A-Za-z\\\\])' + esc(v.sym.replace(/[\\{}]/g, '')) + '\\s*(?:=\\s*\\?|\\?|$)').test(tail.trim())) n = 1.5; return n; };
  function fit(t, qs, text) {
    const R = t.R; if (!R) return null; const keys = R.keys.filter(k => !R.v[k].const), can = {};
    keys.forEach(k => { const v = R.v[k], d = dimOf(v); can[k] = qs.map((q, i) => { const sm = q.sym && symEq(q.sym, v.sym); if (q.sym && !sm && (d === '' || q.u === '')) return null; if (q.u ? (UN[q.u] || [])[0] !== d : d !== '' && !sm) return null; if (!q.u && !sm) return null; let sc = 1 + (sm ? 3 : 0) - (q.sym && !sm ? 1.5 : 0); if (q.rest) sc = k === 'v_0' ? 2.5 : -1; return [i, sc]; }).filter(x => x && x[1] > 0); });
    let best = null;
    for (const ask of R.asks) { // the one quantity left without a number is the unknown
      const need = keys.filter(k => k !== ask); if (need.length > 6) continue; const aw = askWord(text, R.v[ask]);
      (function go(i, used, sc, map) { if (i === need.length) { const s = sc + aw * 1.5 - (qs.length - Object.keys(map).length) * 0.4; if (!best || s > best.s) best = { s, ask, map: Object.assign({}, map), n: need.length }; return; } for (const [j, w] of can[need[i]]) { if (used & (1 << j)) continue; map[need[i]] = j; go(i + 1, used | (1 << j), sc + w, map); delete map[need[i]]; } })(0, 0, 0, {});
    }
    if (!best) { // partly filled: the student completes the form
      const map = {}, used = new Set(); let sc = 0; keys.forEach(k => { const c = can[k].filter(x => !used.has(x[0])).sort((a, b) => b[1] - a[1])[0]; if (c) { map[k] = c[0]; used.add(c[0]); sc += c[1]; } }); const left = keys.filter(k => !(k in map)); if (!left.length) return null; const ask = left.filter(k => R.asks.includes(k)).sort((a, b) => askWord(text, R.v[b]) - askWord(text, R.v[a]))[0]; if (!ask) return null; return { part: 1, s: sc - 3 * left.length, ask, map, t };
    }
    best.t = t; return best;
  }
  const toKind = (v, q) => { if (!q.u || !v.u || q.u === v.u) return q.x; return conv(q.x, q.u, v.u); };
  const near4 = (x, mode) => { const s = S.show(x, mode); if (s != null) return ['=', s]; const v = +x.toPrecision(4); return ['\\approx ', S.dec(v, 4) || String(v)]; };
  /* vals: {key: {x, u}} in the units the student wrote */
  function solveLaw(t, vals, ask) {
    const R = t.R, E = Object.assign({}, R.consts), cv = [], miss = [];
    R.keys.forEach(k => { const v = R.v[k]; if (v.const) { if (vals[k] && isFinite(vals[k].x)) E[k] = vals[k].x; return; } if (k === ask) return; const q = vals[k]; if (!q || q.x == null || !isFinite(q.x)) return miss.push(k); E[k] = toKind(v, q); if (E[k] == null) miss.push(k); else if (q.u && v.u && q.u !== v.u) cv.push([k, q]); });
    if (miss.length) return { miss }; let x; try { x = R.f[ask](E); } catch (e) { return { bad: 1 }; } if (!isFinite(x) || (R.v[ask].kind !== 'num' && x < 0 && !R.v[ask].any)) return { bad: 1 }; E[ask] = x;
    if (!S.X.ev(R.law, E)) return { bad: 1 };
    const U = S.U, v = R.v[ask], [eq, sx] = near4(x, v.mode), subst = tex => { const m = {}; R.keys.forEach(k => { m[k] = near4(E[k], R.v[k].mode)[1]; }); return X.tex(X.parse(tex, { multi: 1 }), m); };
    const st = []; if (cv.length) st.push(S.map(l => (l === 'ar' ? 'نحوّل الوحدات: ' : l === 'zh' ? '换算单位：' : 'Convert the units: ') + cv.map(([k, q]) => '$' + R.v[k].sym + '=' + (S.dec(q.x, 6) || q.x) + U(q.u) + near4(E[k])[0] + near4(E[k])[1] + U(R.v[k].u) + '$').join(l === 'zh' ? '，' : l === 'ar' ? '، ' : ', ') + (l === 'zh' ? '。' : '.')));
    st.push(S.map(l => (l === 'ar' ? 'القانون: ' : l === 'zh' ? '公式：' : 'The law: ') + '$' + R.tex + '$' + (ask !== R.lhs ? (l === 'ar' ? '، ومنه ' : l === 'zh' ? '，得 ' : ', so ') + '$' + v.sym + '=' + R.re[ask] + '$' : '') + (l === 'zh' ? '。' : '.')));
    st.push(S.map(l => (l === 'ar' ? 'نعوّض: ' : l === 'zh' ? '代入：' : 'Substitute: ') + '$' + v.sym + '=' + subst(R.re[ask]) + eq + sx + U(v.u) + '$' + (l === 'zh' ? '。' : '.')));
    st.push(S.map(l => l === 'ar' ? 'التحقق: وضعنا الناتج مع المعطيات في القانون فتحققت المساواة.' : l === 'zh' ? '检验：把结果与已知量代回公式，等式成立。' : 'Check: with this result and the givens the law holds.'));
    return { x, tex: v.sym + eq + sx + U(v.u), steps: st, E, u: v.u };
  }
  /* the situation of the law (a lift going down, a horizontal throw …) compared with the words of the question */
  const cw = {}; function ctxSim(t, text) { if (!t.R.ctx && !t.R.names) return 0; const id = t.c + '/' + t.i, c = cw[id] = cw[id] || S.map(l => MT.bag((t.R.ctx ? S.tr(t.R.ctx)[l] : '') + ' ' + t.R.keys.map(k => t.R.v[k].n[l]).join(' '))), b = MT.bag(text); let m = 0; LG.forEach(l => { let n = 0; c[l].forEach(w => { if (b.has(w)) n++; }); if (c[l].size) m = Math.max(m, n / c[l].size); }); return m; }
  /* best law for this text among the laws of some concepts */
  function bestLaw(text, cids) { const qs = quantities(text); let b = null; cids.forEach((c, i) => (S.TPL[c] || []).forEach(t => { const f = t.R && qs.length ? fit(t, qs, text) : null; if (f) { f.s += ctxSim(t, text) * 6 - i * 0.8; if (!b || f.s > b.s) b = f; } })); if (b) { b.qs = qs; b.vals = {}; Object.keys(b.map).forEach(k => { b.vals[k] = qs[b.map[k]]; }); } return b; }
  function pickOpt(opts, r) { if (!r) return -1; const at = opts.map((o, i) => { const q = quantities('x=' + o.replace(/^.*?=/, ''))[0]; if (!q) return null; const y = q.u && r.u ? conv(q.x, q.u, r.u) : q.x; const e = y == null ? 9 : Math.abs(y - r.x) / Math.max(1e-30, Math.abs(r.x)); return e <= 0.011 ? [e, i] : null; }).filter(Boolean).sort((a, b) => a[0] - b[0]); return at.length && (at.length < 2 || at[1][0] > at[0][0] + 0.002) ? at[0][1] : -1; }

  /* ------------------------------------------------ equations and expressions */
  const num = x => X.exact(x) || S.dec(x, 6) || S.dec(+x.toPrecision(4), 4);
  const sx = x => x === Infinity ? '+\\infty' : x === -Infinity ? '-\\infty' : num(x);
  /* finds the mathematical line in a text */
  function findEq(text) {
    const s = plain(text).replace(/≤/g, ' <= ').replace(/≥/g, ' >= ').replace(/\\left|\\right/g, ''), out = [];
    const parts = s.split(/[\n;؛。?؟]|,(?!\d)|[\u0600-\u06ff\u4e00-\u9fff]+|\b(?:solve|the|equation|inequality|find|value|of|for|if|then|given|roots?|solutions?|set|is|are|calculate|simplify|evaluate|and|what|real|numbers?|in|function|has)\b/i);
    parts.forEach(p => { p = p.trim().replace(/^[:.،\s)]+|[:.،\s(]+$/g, ''); if (p.length < 3 || !/\d|\\sqrt|√/.test(p) || /∈|∩|∪|\{x|\|\s*x/.test(p) && !/=|</.test(p)) return; try { const n = X.parse(p); out.push({ src: p, n, vars: X.vars(n) }); } catch (e) { } });
    return out;
  }
  function poly(f) { // coefficients of a polynomial of degree ≤ 4, or null
    const pts = [0, 1, -1, 2, -2], y = pts.map(f); if (!y.every(isFinite)) return null; const A = pts.map((p, i) => [1, p, p * p, p ** 3, p ** 4, y[i]]);
    for (let i = 0; i < 5; i++) { let k = i; for (let j = i; j < 5; j++) if (Math.abs(A[j][i]) > Math.abs(A[k][i])) k = j;[A[i], A[k]] = [A[k], A[i]]; for (let j = 0; j < 5; j++) if (j !== i) { const q = A[j][i] / A[i][i]; for (let z = i; z < 6; z++) A[j][z] -= q * A[i][z]; } }
    const c = A.map((r, i) => { const v = r[5] / r[i], q = Math.round(v * 5040) / 5040; return Math.abs(v - q) < 1e-9 ? q : v; }).map(v => Math.abs(v) < 1e-10 ? 0 : v); const at = x => c.reduce((s, a, i) => s + a * x ** i, 0);
    for (const x of [3, -3, 0.5, 4.7, -6.3]) { const v = f(x); if (!isFinite(v) || Math.abs(v - at(x)) > 1e-6 * Math.max(1, Math.abs(v))) return null; } while (c.length > 1 && c[c.length - 1] === 0) c.pop(); return c;
  }
  /* (-b ± √d) / 2a in simplest form, or null when the numbers are not whole */
  function surd(a, b, d, sg) { if (![a, b, d].every(x => Math.abs(x - Math.round(x)) < 1e-9)) return null; if (a < 0) { a = -a; b = -b; sg = -sg; } let o = 1, r = Math.round(d); for (let k = 2; k * k <= r; k++) while (r % (k * k) === 0) { r /= k * k; o *= k; } if (r === 1) return null; let p = -b, q = 2 * a; const h = X.gcd(X.gcd(Math.abs(p) || o, o), q); p /= h; o /= h; q /= h; const rt = (o === 1 ? '' : o) + '\\sqrt{' + r + '}', t = p ? p + (sg < 0 ? '-' : '+') + rt : (sg < 0 ? '-' : '') + rt; return q === 1 ? t : '\\frac{' + t + '}{' + q + '}'; }
  const polyTex = (c, v) => { let s = ''; for (let i = c.length - 1; i >= 0; i--) { if (!c[i]) continue; const a = Math.abs(c[i]), t = i ? v + (i > 1 ? '^' + i : '') : ''; s += (s ? (c[i] < 0 ? '-' : '+') : (c[i] < 0 ? '-' : '')) + (a === 1 && i ? '' : num(a)) + t; } return s || '0'; };
  /* zeros of f: sign changes on a fine grid near 0 and a coarse one far out, and places where f only touches zero */
  function scanRoots(f) {
    const xs = [], r = []; for (let i = 0; i <= 24000; i++) xs.push(-60 + i * 0.005); for (let i = 1; i <= 900; i++) { const x = 60 * Math.pow(10, i / 180); xs.push(x); xs.unshift(-x); }
    const ys = xs.map(x => { const y = f(x); return isFinite(y) ? y : NaN; });
    for (let i = 0; i < xs.length; i++) {
      const y = ys[i]; if (isNaN(y)) continue; if (y === 0) { r.push(xs[i]); continue; } const p = ys[i - 1], n = ys[i + 1];
      if (i && p * y < 0) { let a = xs[i - 1], b = xs[i], fa = p; for (let k = 0; k < 90; k++) { const m = (a + b) / 2, fm = f(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } } const z = (a + b) / 2; if (Math.abs(f(z)) < 1e-6 * Math.max(1, Math.abs(p))) r.push(z); }
      else if (i && p * y > 0 && n * y > 0 && Math.abs(y) <= Math.abs(p) && Math.abs(y) <= Math.abs(n) && Math.abs(y) < 0.05) { let a = xs[i - 1], b = xs[i + 1]; for (let k = 0; k < 80; k++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (Math.abs(f(c)) < Math.abs(f(d))) b = d; else a = c; } const z = (a + b) / 2, q = Math.round(z * 1e6) / 1e6; if (Math.abs(f(q)) < 1e-11) r.push(q); else if (Math.abs(f(z)) < 1e-11) r.push(z); }
    }
    const o = []; r.forEach(x => { const q = Math.round(x * 1e6) / 1e6, w = Math.abs(f(q)) <= Math.abs(f(x)) + 1e-9 ? q : x; if (!o.some(z => Math.abs(z - w) < 1e-5 * Math.max(1, Math.abs(w)))) o.push(w); }); return o.sort((a, b) => a - b).slice(0, 12);
  }
  /* places where the expression may stop existing: zeros of denominators, of what is inside a root or a logarithm */
  function breaks(n, v) { const out = []; (function w(x) { if (!x || typeof x !== 'object') return; const g = x.k === 'div' ? x.b : x.k === 'sqrt' || x.k === 'root' || (x.k === 'fn' && /^(ln|lg|log)$/.test(x.v)) ? x.a : null; if (g && X.vars(g).includes(v)) { const f = t => X.ev(g, { [v]: t }), c = poly(f); if (c && c.length === 2) out.push(-c[0] / c[1]); else out.push(...scanRoots(f)); } ['a', 'b', 'n', 'base'].forEach(k => { if (Array.isArray(x[k])) x[k].forEach(w); else w(x[k]); }); })(n); return out; }
  function solveEq(e) {
    const n = e.n, v = e.vars[0], sd = {}, nm = x => sd[x] || num(x), eqs = x => sd[x] || X.exact(x) || S.dec(x, 6) ? '=' : '\\approx '; if (e.vars.length > 1) return null; const st = [], step = (a, b, c) => st.push(T3(a, b, c)), OP = { '<': '<', '>': '>', '<=': '\\le ', '>=': '\\ge ', '=': '=' };
    if (!e.vars.length) { if (n.k === 'rel') return null; const x = X.ev(n, {}); if (!isFinite(x)) return null; const ex = X.exact(x), t = ex || S.dec(x, 6) || '\\approx ' + S.dec(+x.toPrecision(5), 5); step('نحسب قيمة التعبير: $' + X.tex(n) + (/approx/.test(t) ? '' : '=') + t + '$.', 'Work out the value: $' + X.tex(n) + (/approx/.test(t) ? '' : '=') + t + '$.', '计算：$' + X.tex(n) + (/approx/.test(t) ? '' : '=') + t + '$。'); return { kind: 'value', tex: X.tex(n) + (/approx/.test(t) ? '' : '=') + t, x, steps: st }; }
    if (n.k !== 'rel' || n.a.length !== 2) return null; const op = n.op[0], f = x => X.ev(n.a[0], { [v]: x }) - X.ev(n.a[1], { [v]: x }); if (op === '!=') return null; const c = poly(f), V = v.length > 1 ? '\\' + v : v; let roots, exact = true;
    if (c && c.length <= 3) {
      if (c.length === 1) return null; const mv = polyTex(c, V); step('ننقل كل الحدود إلى طرف واحد: $' + mv + OP[op] + '0$.', 'Move everything to one side: $' + mv + OP[op] + '0$.', '移项：$' + mv + OP[op] + '0$。');
      if (c.length === 2) { roots = [-c[0] / c[1]]; const rt = '$' + V + '=' + num(roots[0]) + '$'; step(op === '=' ? 'نعزل المجهول: ' + rt + '.' : 'المساواة تتحقق عند ' + rt + '.', op === '=' ? 'Isolate the unknown: ' + rt + '.' : 'Equality holds at ' + rt + '.', op === '=' ? '解得 ' + rt + '。' : '等号在 ' + rt + ' 处成立。'); }
      else { const [c0, b, a] = c, d = b * b - 4 * a * c0, dt = '$\\Delta=b^2-4ac=' + (b < 0 ? '(' + num(b) + ')' : num(b)) + '^2-4\\times ' + (a < 0 ? '(' + num(a) + ')' : num(a)) + '\\times ' + (c0 < 0 ? '(' + num(c0) + ')' : num(c0)) + '=' + num(d) + '$'; const s = Math.sqrt(Math.max(0, d)); roots = Math.abs(d) < 1e-12 ? [-b / 2 / a] : d < 0 ? [] : [(-b - s) / 2 / a, (-b + s) / 2 / a]; if (roots.length === 2) { [-1, 1].forEach((g2, i) => { const z = surd(a, b, d, g2); if (z) sd[roots[i]] = z; }); roots.sort((x, y) => x - y); }
        step('نحسب المميز: ' + dt + '.', 'Discriminant: ' + dt + '.', '判别式：' + dt + '。'); const rs = roots.map((r, i) => V + (roots.length > 1 ? '_' + (i + 1) : '') + eqs(r) + nm(r)).join(',\\ '); if (roots.length) step('الجذور: $' + rs + '$.', 'Roots: $' + rs + '$.', '根：$' + rs + '$。'); else step('$\\Delta<0$ فلا جذور حقيقية.', '$\\Delta<0$, so there are no real roots.', '$\\Delta<0$，无实根。'); }
    } else { roots = scanRoots(f); exact = false; if (!roots.length && op === '=') return null; const per = /sin|cos|tan/.test(JSON.stringify(n)); if (per && op !== '=') return null; const rs = roots.slice(0, per ? 4 : 8).map(r => V + (X.exact(r) && Math.abs(f(+r)) < 1e-9 ? '=' : '\\approx ') + num(r)).join(',\\ '); step('حل عددي: بحثنا عن القيم التي تجعل الطرفين متساويين بين $-60$ و $60$: $' + rs + '$.', 'Numerical solution: values between $-60$ and $60$ that make both sides equal: $' + rs + '$.', '数值解：在 $-60$ 到 $60$ 之间使两边相等的值：$' + rs + '$。'); if (per) step('الدالة دورية، فقد توجد حلول أخرى غير المذكورة.', 'The function is periodic, so there are more solutions than those listed.', '函数有周期性，还有其他解。'); }
    let tex;
    if (op === '=') { tex = roots.length ? roots.map((r, i) => V + (roots.length > 1 ? '_' + (i + 1) : '') + (exact ? eqs(r) : X.exact(r) ? '=' : '\\approx ') + nm(r)).join(',\\ ') : '\\emptyset'; roots.forEach(r => { if (Math.abs(f(r)) > 1e-5) throw new Error('root'); }); if (roots.length) step('التحقق: عوّضنا كل حل في المعادلة الأصلية فتحققت.', 'Check: each solution put back into the original equation satisfies it.', '检验：各解代回原方程均成立。'); }
    else { // inequality: the zeros and the breaks cut the line; test each piece, and each cut point on its own
      const ok = x => { const y = f(x); if (isNaN(y) || !isFinite(y)) return false; const s = 1e-9 * Math.max(1, Math.abs(X.ev(n.a[1], { [v]: x }) || 0)); return Math.abs(y) <= s ? op.length > 1 : op[0] === '<' ? y < 0 : y > 0; }, br = c ? [] : breaks(n, v), ps = []; roots.concat(br).sort((a, b) => a - b).forEach(x => { if (!ps.length || Math.abs(ps[ps.length - 1] - x) > 1e-6 * Math.max(1, Math.abs(x))) ps.push(x); });
      const cut = ps.map(x => roots.some(r => Math.abs(r - x) < 1e-6 * Math.max(1, Math.abs(x))) ? op.length > 1 && !br.some(b => Math.abs(b - x) < 1e-9 && !isFinite(f(b))) : ok(x)), iv = []; let cur = null; // interval: [from, to, from included, to included]
      for (let i = 0; i <= ps.length; i++) { const a = i ? ps[i - 1] : -Infinity, b = i < ps.length ? ps[i] : Infinity, m = a === -Infinity ? (b === Infinity ? 0 : b - 1) : b === Infinity ? a + 1 : (a + b) / 2, inA = i > 0 && cut[i - 1], inn = ok(m);
        if (inn) { if (!cur) cur = [a, b, inA, false]; cur[1] = b; cur[3] = i < ps.length && cut[i]; if (!cur[3]) { iv.push(cur); cur = null; } } else { if (cur) { iv.push(cur); cur = null; } else if (inA && !iv.some(z => z[1] === a && z[3])) iv.push([a, a, true, true]); if (i < ps.length && cut[i] && !ok(ps[i + 1] == null ? ps[i] + 1 : (ps[i] + ps[i + 1]) / 2)) iv.push([ps[i], ps[i], true, true]); } } if (cur) iv.push(cur);
      const uq = iv.filter((z, i) => !iv.some((w, k) => k < i && w[0] === z[0] && w[1] === z[1])); if (br.length) { const bx = br.filter(b => !isFinite(f(b))); if (bx.length) step('نستبعد القيم التي لا يكون عندها المقدار معرّفًا: $' + bx.map(b => V + '=' + num(b)).join(',\\ ') + '$.', 'Leave out the values where the expression is not defined: $' + bx.map(b => V + '=' + num(b)).join(',\\ ') + '$.', '去掉使式子无意义的值：$' + bx.map(b => V + '=' + num(b)).join(',\\ ') + '$。'); }
      tex = uq.length ? V + '\\in ' + uq.map(([a, b, ia, ib]) => a === b ? '\\{' + nm(a) + '\\}' : (ia ? '[' : '(') + (isFinite(a) ? nm(a) : sx(a)) + ',\\ ' + (isFinite(b) ? nm(b) : sx(b)) + (ib ? ']' : ')')).join('\\cup ') : '\\emptyset'; step('نختبر الإشارة في كل فترة فنحصل على: $' + tex + '$.', 'Test the sign in each interval: $' + tex + '$.', '在各区间判断符号，得：$' + tex + '$。');
    }
    return { kind: op === '=' ? 'eq' : 'ineq', tex, roots, steps: st, src: X.tex(n), exact };
  }
  const API = { UN, conv, plain, quantities, split, fit, bestLaw, solveLaw, pickOpt, findEq, solveEq, toKind, poly, scanRoots, near4, match: MT };
  if (typeof module === 'object' && module.exports) module.exports = API; g.MEEP_SOLVE = API;
})(typeof window === 'object' ? window : globalThis);
