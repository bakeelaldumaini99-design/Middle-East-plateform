/* A small, safe maths reader: turns "x^2-5x+6>0", "\frac{1}{2}mv^2" or "2sin(3x)" into a tree that can be
   calculated, printed as TeX and printed again with numbers in place of letters. Nothing is ever eval()-ed.
   Used by the question studio (checks every answer against the law shown to the student), the graphing and
   scientific calculators, the photo solver and the smart board. */
(function (g) {
  'use strict';
  const GREEK = ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'theta', 'lambda', 'mu', 'rho', 'sigma', 'tau', 'varphi', 'phi', 'omega', 'eta', 'nu', 'Phi', 'Omega', 'eps'];
  const FN = { sin: 1, cos: 1, tan: 1, cot: 1, sec: 1, csc: 1, arcsin: 1, arccos: 1, arctan: 1, asin: 1, acos: 1, atan: 1, ln: 1, lg: 1, log: 1, exp: 1, sqrt: 1, abs: 1, cbrt: 1, floor: 1 };
  const REL = { '=': '=', '<': '<', '>': '>', '≤': '<=', '≥': '>=', '<=': '<=', '>=': '>=', '≠': '!=', '!=': '!=' };
  function lex(s, multi) {
    s = String(s).replace(/\\left|\\right|\\displaystyle|\\,|\\;|\\!|\\ /g, ' ').replace(/−|–/g, '-').replace(/·|×|∗/g, '*').replace(/÷/g, '/').replace(/π/g, '\\pi ').replace(/²/g, '^2').replace(/³/g, '^3').replace(/√/g, 'sqrt').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/（/g, '(').replace(/）/g, ')');
    const t = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c)) { const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!m) throw new Error('number'); let v = m[0]; i += v.length; const e = /^[eE][-+]?\d+/.exec(s.slice(i)); if (e && !multi) { v += e[0]; i += e[0].length; } t.push({ k: 'n', v: parseFloat(v) }); continue; }
      if (c === '\\') {
        const m = /^\\([A-Za-z]+)/.exec(s.slice(i)); if (!m) { i++; if (s[i] === '|') { t.push({ k: '|' }); i++; } else if (s[i] === '{' || s[i] === '}') { t.push({ k: s[i] === '{' ? '(' : ')' }); i++; } continue; }
        const w = m[1]; i += m[0].length;
        if (w === 'pi') t.push({ k: 'n', v: Math.PI, pi: 1 });
        else if (w === 'times' || w === 'cdot' || w === 'ast') t.push({ k: '*' }); else if (w === 'div') t.push({ k: '/' });
        else if (w === 'le' || w === 'leq') t.push({ k: 'r', v: '<=' }); else if (w === 'ge' || w === 'geq') t.push({ k: 'r', v: '>=' }); else if (w === 'ne' || w === 'neq') t.push({ k: 'r', v: '!=' });
        else if (w === 'frac' || w === 'dfrac' || w === 'tfrac') t.push({ k: 'frac' });
        else if (w === 'infty') t.push({ k: 'n', v: Infinity });
        else if (w === 'circ' || w === 'degree') t.push({ k: 'deg' });
        else if (w === 'Delta') { const n = /^\s*([A-Za-z]|\\[A-Za-z]+)/.exec(s.slice(i)); if (!n) throw new Error('Delta'); i += n[0].length; t.push({ k: 'v', v: 'D' + n[1].replace('\\', ''), tex: '\\Delta ' + n[1] }); }
        else if (FN[w]) t.push({ k: 'f', v: w });
        else if (GREEK.includes(w)) t.push({ k: 'v', v: w, tex: '\\' + w });
        else if (w === 'mathrm' || w === 'text' || w === 'quad') { /* skip */ } else throw new Error('unknown \\' + w);
        continue;
      }
      if (/[A-Za-z]/.test(c)) {
        const w = /^[A-Za-z]+/.exec(s.slice(i))[0]; const f = Object.keys(FN).sort((a, b) => b.length - a.length).find(x => w.startsWith(x));
        if (f) { t.push({ k: 'f', v: f }); i += f.length; continue; }
        if (w.startsWith('pi')) { t.push({ k: 'n', v: Math.PI, pi: 1 }); i += 2; continue; }
        if (c === 'e' && !multi) { t.push({ k: 'n', v: Math.E, e: 1 }); i++; continue; }
        t.push({ k: 'v', v: c, tex: c }); i++; continue;
      }
      const two = s.slice(i, i + 2);
      if (REL[two]) { t.push({ k: 'r', v: REL[two] }); i += 2; continue; }
      if (REL[c]) { t.push({ k: 'r', v: REL[c] }); i++; continue; }
      if (two === '**') { t.push({ k: '^' }); i += 2; continue; }
      if ("+-*/^_(){}[]|',!".includes(c)) { t.push({ k: c }); i++; continue; }
      if (c === '°') { t.push({ k: 'deg' }); i++; continue; }
      throw new Error('character ' + c);
    }
    return t;
  }
  /* o.multi: letters of a physics law, where e is a letter and 2e3 is not a number */
  function parse(src, o) {
    o = o || {}; const t = lex(src, o.multi); let p = 0; const pk = () => t[p] || { k: 'end' };
    const eat = k => { if (pk().k !== k) throw new Error('expected ' + k); return t[p++]; };
    let bars = 0;
    function rel() { let a = sum(); if (pk().k !== 'r') return a; const c = { k: 'rel', a: [a], op: [] }; while (pk().k === 'r') { c.op.push(t[p++].v); c.a.push(sum()); } return c; }
    function sum() { let neg = false; while (pk().k === '-' || pk().k === '+') { if (t[p++].k === '-') neg = !neg; } let a = prod(); if (neg) a = { k: 'neg', a }; while (pk().k === '+' || pk().k === '-') { const op = t[p++].k; let s = 1; while (pk().k === '-' || pk().k === '+') { if (t[p++].k === '-') s = -s; } let b = prod(); if (s < 0) b = { k: 'neg', a: b }; a = { k: op === '+' ? 'add' : 'sub', a, b }; } return a; }
    const starts = () => { const k = pk().k; return k === 'n' || k === 'v' || k === 'f' || k === '(' || k === 'frac' || k === '{' || k === '[' || (k === '|' && !bars); };
    function prod() { let a = pow(); for (;;) { const k = pk().k; if (k === '*') { p++; a = { k: 'mul', a, b: un() }; } else if (k === '/') { p++; a = { k: 'div', a, b: un() }; } else if (starts()) a = { k: 'mul', a, b: pow() }; else return a; } }
    function un() { if (pk().k === '-') { p++; return { k: 'neg', a: un() }; } if (pk().k === '+') { p++; return un(); } return pow(); }
    function pow() { let a = atom(); for (;;) { if (pk().k === '^') { p++; if (pk().k === '{' && t[p + 1] && t[p + 1].k === 'deg') { p += 2; eat('}'); a = { k: 'mul', a, b: { k: 'n', v: Math.PI / 180, deg: 1 } }; continue; } if (pk().k === 'deg') { p++; a = { k: 'mul', a, b: { k: 'n', v: Math.PI / 180, deg: 1 } }; continue; } a = { k: 'pow', a, b: grp() }; } else if (pk().k === 'deg') { p++; a = { k: 'mul', a, b: { k: 'n', v: Math.PI / 180, deg: 1 } }; } else if (pk().k === '!') { p++; a = { k: 'fact', a }; } else return a; } }
    function grp() { if (pk().k === '{') { p++; const b = bars; bars = 0; const a = sum(); bars = b; eat('}'); return a; } if (pk().k === '-') { p++; return { k: 'neg', a: grp() }; } return atom(1); }
    function raw() { if (pk().k === '{') { p++; let s = ''; while (pk().k !== '}' && pk().k !== 'end') { const x = t[p++]; s += x.v != null ? x.v : x.k; } eat('}'); return s; } const x = t[p++]; return String(x.v != null ? x.v : x.k); }
    function atom(one) {
      const x = t[p++]; if (!x) throw new Error('end');
      switch (x.k) {
        case 'n': return { k: 'n', v: x.v, pi: x.pi, e: x.e };
        case 'v': { let v = x.v, tex = x.tex; if (pk().k === '_') { p++; const s = raw(); v += '_' + s; tex += '_' + (s.length > 1 ? '{' + s + '}' : s); } while (pk().k === "'") { p++; v += "'"; tex += "'"; } return { k: 'v', v, tex }; }
        case '(': case '[': { const b = bars; bars = 0; const a = sum(); bars = b; if (pk().k === ')' || pk().k === ']') p++; else throw new Error(')'); return { k: 'par', a }; }
        case '{': { const a = sum(); eat('}'); return a; }
        case '|': { bars++; const a = sum(); bars--; eat('|'); return { k: 'abs', a }; }
        case 'frac': { const a = grp(), b = grp(); return { k: 'div', a, b, fr: 1 }; }
        case 'f': {
          let base = null, sup = null;
          if (x.v === 'log' && pk().k === '_') { p++; base = grp(); }
          if (x.v === 'sqrt' && pk().k === '[') { p++; const n = sum(); eat(']'); return { k: 'root', n, a: grp() }; }
          if (pk().k === '^' && x.v !== 'sqrt') { p++; sup = grp(); }
          let a; if (pk().k === '(' || pk().k === '{' || pk().k === '[') a = atom(); else if (x.v === 'sqrt') a = atom(1); else { a = pow(); while (starts() && pk().k !== 'f' && pk().k !== '(') a = { k: 'mul', a, b: pow() }; }
          if (a.k === 'par') a = a.a;
          let r = x.v === 'sqrt' ? { k: 'sqrt', a } : x.v === 'abs' ? { k: 'abs', a } : { k: 'fn', v: x.v.replace(/^a(sin|cos|tan)$/, 'arc$1'), a, base };
          if (sup) r = { k: 'pow', a: r, b: sup, fnp: 1 }; return r;
        }
      }
      throw new Error('unexpected ' + x.k);
    }
    const r = rel(); if (p < t.length) throw new Error('extra ' + t[p].k); return r;
  }
  function ev(n, e, deg) {
    const f = x => ev(x, e, deg);
    switch (n.k) {
      case 'n': return n.v;
      case 'v': { if (!(n.v in e)) throw new Error('?' + n.v); return e[n.v]; }
      case 'par': return f(n.a); case 'neg': return -f(n.a); case 'add': return f(n.a) + f(n.b); case 'sub': return f(n.a) - f(n.b); case 'mul': return f(n.a) * f(n.b); case 'div': return f(n.a) / f(n.b);
      case 'pow': { const a = f(n.a), b = f(n.b); if (a < 0 && b % 1) { const q = 1 / b; if (Math.abs(q - Math.round(q)) < 1e-9 && Math.round(q) % 2) return -Math.pow(-a, b); } return Math.pow(a, b); }
      case 'sqrt': return Math.sqrt(f(n.a)); case 'root': { const a = f(n.a), k = f(n.n); return a < 0 && k % 2 ? -Math.pow(-a, 1 / k) : Math.pow(a, 1 / k); } case 'abs': return Math.abs(f(n.a));
      case 'fact': { let a = f(n.a), r = 1; if (a < 0 || a % 1) return NaN; for (let i = 2; i <= a; i++) r *= i; return r; }
      case 'fn': { let a = f(n.a); const D = deg ? Math.PI / 180 : 1; switch (n.v) { case 'sin': return Math.sin(a * D); case 'cos': return Math.cos(a * D); case 'tan': return Math.abs(Math.cos(a * D)) < 1e-14 ? NaN : Math.tan(a * D); case 'cot': return 1 / Math.tan(a * D); case 'sec': return 1 / Math.cos(a * D); case 'csc': return 1 / Math.sin(a * D); case 'arcsin': return Math.asin(a) / D; case 'arccos': return Math.acos(a) / D; case 'arctan': return Math.atan(a) / D; case 'ln': return Math.log(a); case 'lg': return Math.log10(a); case 'log': return n.base ? Math.log(a) / Math.log(f(n.base)) : Math.log10(a); case 'exp': return Math.exp(a); case 'cbrt': return Math.cbrt(a); case 'floor': return Math.floor(a); } return NaN; }
      case 'rel': { const v = n.a.map(f); return n.op.every((o, i) => { const a = v[i], b = v[i + 1], s = 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)); if (!isFinite(a) || !isFinite(b)) return false; return o === '=' ? Math.abs(a - b) < s : o === '<' ? a < b - s : o === '>' ? a > b + s : o === '<=' ? a <= b + s : o === '>=' ? a >= b - s : Math.abs(a - b) > s; }); }
    }
    throw new Error(n.k);
  }
  const vars = n => { const s = new Set(); (function w(x) { if (!x || typeof x !== 'object') return; if (x.k === 'v') s.add(x.v); ['a', 'b', 'n', 'base'].forEach(k => { if (Array.isArray(x[k])) x[k].forEach(w); else if (x[k] && typeof x[k] === 'object') w(x[k]); }); })(n); return [...s]; };
  /* print as TeX; with `val` letters are replaced by numbers (val[name] = TeX of the number) */
  function tex(n, val) {
    const P = { rel: 0, add: 1, sub: 1, neg: 1, mul: 2, div: 3, pow: 4 };
    const numy = s => /^[0-9.]/.test(s) || /^\\(times)/.test(s), w = (x, lv) => { const s = t(x); const c = x.k === 'v' && val && val[x.v] != null; const neg = c && /^-/.test(s), sci = c && lv > 2 && /\\times|\\frac|\\pi|\\sqrt/.test(s); return (P[x.k] != null && P[x.k] < lv && !(x.k === 'div' && x.fr)) || (neg && lv > 1) || sci ? '(' + s + ')' : s; };
    function t(x) {
      switch (x.k) {
        case 'n': return x.pi ? '\\pi' : x.e ? 'e' : x.v === Infinity ? '\\infty' : String(+x.v.toPrecision(12));
        case 'v': return val && val[x.v] != null ? val[x.v] : x.tex || x.v;
        case 'par': { const s = t(x.a); return val && /^-?[0-9.]+$/.test(s) ? s : '(' + s + ')'; }
        case 'neg': return '-' + w(x.a, 2); case 'add': return t(x.a) + '+' + w(x.b, 2); case 'sub': return t(x.a) + '-' + w(x.b, 2);
        case 'mul': { if (x.b.k === 'n' && x.b.deg) return w(x.a, 3) + '^\\circ'; const a = w(x.a, 2), b = w(x.b, 2); const dot = numy(b) || (val && /[0-9.]$/.test(a) && /^[0-9.\\]/.test(b) && !/^\\(pi|sqrt|sin|cos|tan)/.test(b)) || (val && x.b.k === 'pow' && numy(b)); return a + (dot ? '\\times ' : (/\\[a-zA-Z]+$/.test(a) && /^[a-zA-Z]/.test(b) ? ' ' : '')) + b; }
        case 'div': return '\\frac{' + t(x.a.k === 'par' ? x.a.a : x.a) + '}{' + t(x.b.k === 'par' ? x.b.a : x.b) + '}';
        case 'pow': { if (x.fnp) { const f = x.a; return '\\' + f.v + '^{' + t(x.b) + '}' + arg(f.a); } const b = w(x.a, 5), e = t(x.b.k === 'par' ? x.b.a : x.b); return (/^\\frac/.test(b) ? '(' + b + ')' : b) + '^' + (e.length > 1 ? '{' + e + '}' : e); }
        case 'sqrt': return '\\sqrt{' + t(x.a) + '}'; case 'root': return '\\sqrt[' + t(x.n) + ']{' + t(x.a) + '}'; case 'abs': return '|' + t(x.a) + '|'; case 'fact': return w(x.a, 5) + '!';
        case 'fn': return x.v === 'exp' ? 'e^{' + t(x.a) + '}' : (['cbrt', 'floor'].includes(x.v) ? '\\text{' + x.v + '}' : '\\' + x.v) + (x.base ? '_{' + t(x.base) + '}' : '') + arg(x.a);
        case 'rel': return x.a.map((a, i) => (i ? { '<=': '\\le ', '>=': '\\ge ', '!=': '\\ne ' }[x.op[i - 1]] || x.op[i - 1] : '') + t(a)).join('');
      }
      return '?';
    }
    const arg = a => { const s = t(a); return a.k === 'n' || a.k === 'v' || (a.k === 'mul' && !/[+(]/.test(s)) || (a.k === 'div' && a.fr) ? ' ' + s : '(' + s + ')'; };
    return t(n);
  }
  const fn = (src, o) => { const n = typeof src === 'string' ? parse(src, o) : src; return e => ev(n, e, o && o.deg); };
  /* exact form of a number: integer, fraction, k·sqrt(n)/d or k·pi/d; null when it is none of these */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  function frac(x, max) { for (let d = 1; d <= (max || 60); d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-9 * Math.max(1, Math.abs(x * d))) return [n, d]; } return null; }
  const ft = (n, d, s) => { const neg = n < 0 ? '-' : '', a = Math.abs(n), top = s ? (a === 1 ? '' : a) + s : '' + a; return neg + (d === 1 ? top : '\\frac{' + top + '}{' + d + '}'); };
  function exact(x) {
    if (!isFinite(x)) return null; if (Math.abs(x) < 1e-12) return '0';
    const near = (n, d, k) => Math.abs(x - n / d * k) <= 1e-11 * Math.abs(x) ? 1 : 0; // a real match, not a chance one
    let f = frac(x) || frac(x, 1000); if (f && near(f[0], f[1], 1)) return ft(f[0], f[1]);
    f = frac(x / Math.PI, 36); if (f && near(f[0], f[1], Math.PI)) return ft(f[0], f[1], '\\pi');
    const q = frac(x * x, 400); if (q && Math.abs(x * x - q[0] / q[1]) <= 1e-11 * x * x) { // sqrt(n/d) = sqrt(n*d)/d
      let n = q[0] * q[1], d = q[1], k = 1; for (let i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; k *= i; } const c = gcd(k, d); return ft((x < 0 ? -1 : 1) * k / c, d / c, '\\sqrt{' + n + '}'); }
    return null;
  }
  const API = { parse, ev, tex, vars, fn, exact, frac, gcd, ft };
  if (typeof module === 'object' && module.exports) module.exports = API; g.MEEP_EXPR = API;
})(typeof window === 'object' ? window : globalThis);
