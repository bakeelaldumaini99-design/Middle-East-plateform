/* =====================================================================
   MathR — a tiny trilingual math renderer
   Writes math once ($...$ in TeX‑lite) and renders it:
     • en / zh : left‑to‑right, Latin symbols
     • ar      : right‑to‑left, Arabic symbols (س ، ص ، جا ، جتا …),
                 mirrored radical, Eastern‑Arabic digits (optional)
   Middle East Educational Platform — CSCA Academy
   ===================================================================== */
(function (global) {
  'use strict';

  /* ---------- Arabic symbol maps (per context) ---------- */
  const AR_BASE = {
    x: 'س', y: 'ص', z: 'ع', a: 'أ', b: 'ب', c: 'جـ', d: 'ء', k: 'ك', m: 'م', n: 'ن',
    r: 'ر', f: 'د', g: 'هـ', h: 'ل', t: 'ت', p: 'ل', q: 'ك', i: 'ت', j: 'ي', l: 'ل', u: 'ع', v: 'ع', w: 'و', s: 'ف', e: 'هـ',
    A: 'أ', B: 'ب', C: 'جـ', D: 'د', E: 'هـ', F: 'و', G: 'ز', H: 'ح', M: 'م', N: 'ن', O: 'و', P: 'ل',
    Q: 'ك', R: 'ر', S: 'جـ', T: 'ت', K: 'ك', L: 'ل', I: 'ي', U: 'ع', V: 'ع', W: 'و', X: 'س', Y: 'ص', Z: 'ع'
  };
  // Physics — common Arabic school notation
  const AR_PHYS = Object.assign({}, AR_BASE, {
    v: 'ع', u: 'ع', t: 'ز', a: 'ت', m: 'ك', F: 'ق', g: 'جـ', s: 'ف', d: 'ف', h: 'ف', x: 'س',
    E: 'طا', W: 'شغ', P: 'ض', V: 'حـ', T: 'د', n: 'ن', R: 'ر', k: 'ك', f: 'ت', N: 'ن', p: 'خ',
    I: 'ت', q: 'ش', Q: 'كح', r: 'نق', l: 'ل', L: 'ل', c: 'س', i: 'ز', h0: 'هـ', K: 'طح', U: 'جـ', B: 'غ', A: 'م', C: 'س', e: 'هـ', w: 'ω'
  });
  const AR_ELEC = Object.assign({}, AR_PHYS, { V: 'جـ', U: 'جـ', I: 'ت', R: 'م', P: 'قد', E: 'ق', C: 'س', q: 'ش', Q: 'ش', B: 'غ', t: 'ز' });
  const AR_THERMO = Object.assign({}, AR_PHYS, { t: 'ت', P: 'ض', p: 'ض', V: 'حـ', T: 'د', n: 'ن', R: 'ر', Q: 'كح', W: 'شغ', U: 'طد', N: 'ن' });
  const AR_OPTICS = Object.assign({}, AR_PHYS, { f: 'ع', u: 'س', v: 'ص', n: 'ن', c: 'c', d: 'ف', L: 'ل', h: 'هـ', E: 'طا', W: 'شغ', K: 'طح', U: 'جـ', e: 'ش' });
  const AR_CHEM = {}; // chemistry formulas stay Latin (international convention in Arabic textbooks)

  const MAPS = { math: AR_BASE, phys: AR_PHYS, elec: AR_ELEC, thermo: AR_THERMO, optics: AR_OPTICS, chem: AR_CHEM, none: {} };

  const AR_FN = { sin: 'جا', cos: 'جتا', tan: 'ظا', cot: 'ظتا', sec: 'قا', csc: 'قتا', log: 'لو', lg: 'لو', ln: 'لوهـ', lim: 'نها', max: 'عظمى', min: 'صغرى', arcsin: 'جا⁻¹', arccos: 'جتا⁻¹', arctan: 'ظا⁻¹', exp: 'هـ', det: 'محدد' };
  const ZH_FN = {};

  const UNITS_AR = {
    'm': 'م', 's': 'ث', 'kg': 'كجم', 'g': 'جم', 'N': 'نيوتن', 'J': 'جول', 'W': 'واط', 'Pa': 'باسكال', 'K': 'كلفن',
    'V': 'فولت', 'A': 'أمبير', 'Ω': 'أوم', 'Hz': 'هرتز', 'C': 'كولوم', 'eV': 'إلكترون فولت', 'km': 'كم', 'cm': 'سم',
    'mm': 'مم', 'nm': 'نانومتر', 'h': 'ساعة', 'min': 'دقيقة', 'L': 'لتر', 'mL': 'مل', 'mol': 'مول', 'T': 'تسلا', 'F': 'فاراد',
    'kW': 'كيلوواط', 'kJ': 'كيلوجول', 'atm': 'ض.ج', 'rad': 'راديان', 'μm': 'ميكرومتر', 'MeV': 'ميغا إلكترون فولت', 'kPa': 'كيلوباسكال',
    'u': 'و.ك.ذ', 'Wb': 'ويبر', 'H': 'هنري', 'mA': 'مللي أمبير', 'μF': 'ميكروفاراد', '°C': '°س', 'kWh': 'ك.واط.ساعة', 'cal': 'سعر'
  };
  const UNITS_ZH = {};

  const GREEK = {
    Phi: 'Φ', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π',
    rho: 'ρ', sigma: 'σ', Sigma: 'Σ', tau: 'τ', phi: 'φ', varphi: 'φ', omega: 'ω', Omega: 'Ω', eta: 'η', nu: 'ν', omega0: 'ω'
  };
  const AR_GREEK = { pi: 'ط', theta: 'هـ', Delta: 'Δ', Sigma: 'مج', lambda: 'λ', omega: 'ω', alpha: 'α', beta: 'β', rho: 'ρ', mu: 'μ', nu: 'ν', Omega: 'Ω' };

  const OPS = {
    le: '≤', ge: '≥', ne: '≠', neq: '≠', approx: '≈', pm: '±', mp: '∓', times: '×', cdot: '·', div: '÷', infty: '∞',
    in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', supset: '⊃', subsetneq: '⊊', nsubseteq: '⊈', nsubset: '⊄', ll: '≪', gg: '≫', Leftarrow: '⇐', cup: '∪', cap: '∩', emptyset: '∅', varnothing: '∅',
    to: '→', rightarrow: '→', Rightarrow: '⇒', Leftrightarrow: '⇔', leftrightarrow: '↔', iff: '⇔', perp: '⊥', parallel: '∥',
    angle: '∠', triangle: '△', deg: '°', circ: '°', forall: '∀', exists: '∃', therefore: '∴', because: '∵', sim: '∼',
    equiv: '≡', cong: '≅', propto: '∝', partial: '∂', nabla: '∇', ldots: '…', cdots: '⋯', dots: '…', quad: ' ', ',': ' ',
    rightleftharpoons: '⇌', uparrow: '↑', downarrow: '↓', degree: '°', prime: '′', vert: '|', mid: '|', lbrace: '{', rbrace: '}',
    neg: '¬', land: '∧', lor: '∨', sum: '∑', prod: '∏', complement: '∁', int: '∫', star: '*', bullet: '•', square: '□', ell: 'ℓ', hbar: 'ħ', R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ'
  };
  const AR_SETS = { R: 'ح', N: 'ط', Z: 'ص', Q: 'ن', C: 'ك' };
  const FN_NAMES = ['sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'log', 'lg', 'ln', 'lim', 'max', 'min', 'arcsin', 'arccos', 'arctan', 'exp', 'det'];

  const EA_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const toEA = s => s.replace(/[0-9]/g, d => EA_DIGITS[+d]).replace(/\./g, '٫');

  const RAW_CMDS = ['text', 'mathrm', 'u', 'unit', 'ce', 'chem', 'mathbb'];
  const TEXT_AR = { 'or': 'أو', 'and': 'و', 'if': 'إذا', 'for': 'لكل', 'where': 'حيث', 'otherwise': 'غير ذلك' };
  const TEXT_ZH = { 'or': '或', 'and': '且', 'if': '若', 'for': '对', 'where': '其中', 'otherwise': '否则' };
  /* words that stand inside a law */
  const PHR = {}; ('sufficient for|كافٍ لـ|是…的充分条件;(proper)|(الفعلية)|（真子集）;increasing|متزايدة|单调递增;decreasing|متناقصة|单调递减;purely imaginary|تخيلي صرف|纯虚数;two points|نقطتان|两个交点;tangent|تماس|相切;const|ثابت|常数;(same axis)|(المحور نفسه)|（同轴）;(same belt)|(السير نفسه)|（同一皮带）;' +
    'dense|كثيفة|密;sparse|متباعدة|疏;opposes|يعاكس|反向;new substance|مادة جديدة|新物质;chemical|تغير كيميائي|化学变化;one formula|صيغة واحدة|一种化学式;pure|مادة نقية|纯净物;oxidation numbers|أعداد الأكسدة|化合价;oxidation number|عدد الأكسدة|化合价;oxidised|تأكسد|被氧化;loses|يفقد|失去;' +
    'uniform and stable|متجانس وثابت|均一稳定;solution|محلول|溶液;yellow|أصفر|黄色;violet|بنفسجي|紫色;green|أخضر|绿色;phenolphthalein: red when|الفينولفثالين يحمرّ عند|酚酞变红：;upward displacement of air|الجمع بإزاحة الهواء إلى أعلى|向上排空气法;outer electrons|إلكترونات المدار الخارجي|最外层电子数;outer|الخارجية|最外层;group|المجموعة|族;period|الدورة|周期;shells|عدد المدارات|电子层数;larger|أكبر|增大;' +
    'system opposes the change|النظام يقاوم التغيير|体系减弱改变;ionic + covalent|أيونية وتساهمية|离子键＋共价键;negative pole: oxidation|القطب السالب: أكسدة|负极：氧化;broken|المكسورة|断键;formed|المتكونة|成键;acid|الحمض|酸;water|الماء|水;difference in property|اختلاف الخاصية|性质差异;method|طريقة الفصل|分离方法').split(';').forEach(x => { const a = x.split('|'); PHR[a[0]] = { ar: a[1], zh: a[2] }; });
  const phrase = (s, l) => { const p = PHR[s.trim()]; return p && p[l] || null; };
  /* ---------- tokenizer ---------- */
  function tokenize(src) {
    src = src.replace(/\\not\s*\\(subseteq|subset|in|equiv)(?![a-zA-Z])/g, (m, x) => ({ subseteq: '\\nsubseteq', subset: '\\nsubset', 'in': '\\notin', equiv: '\\ne' })[x]);
    const t = []; let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (ch === '\\') {
        let j = i + 1;
        if (/[a-zA-Z]/.test(src[j] || '')) { while (j < src.length && /[a-zA-Z]/.test(src[j])) j++; }
        else j++;
        const name = src.slice(i + 1, j);
        if (RAW_CMDS.includes(name) && src[j] === '{') {
          let depth = 1, k = j + 1;
          while (k < src.length && depth) { if (src[k] === '{') depth++; else if (src[k] === '}') depth--; k++; }
          t.push({ k: 'cmd', v: name, raw: src.slice(j + 1, k - 1) }); i = k; continue;
        }
        t.push({ k: 'cmd', v: name }); i = j; continue;
      }
      if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(src[i + 1] || ''))) {
        let j = i; while (j < src.length && /[0-9.]/.test(src[j])) j++;
        t.push({ k: 'num', v: src.slice(i, j) }); i = j; continue;
      }
      if (/[a-zA-Z]/.test(ch)) {
        // function names written without backslash (sin, cos, log, lg, ln, lim)
        const rest = src.slice(i);
        const fn = FN_NAMES.slice().sort((a, b) => b.length - a.length).find(f => rest.startsWith(f) && !/[a-zA-Z]/.test(rest[f.length] || ''));
        if (fn) { t.push({ k: 'fn', v: fn }); i += fn.length; continue; }
        t.push({ k: 'var', v: ch }); i++; continue;
      }
      if (ch === ' ') { i++; continue; }
      if (ch === '{') { t.push({ k: 'lb' }); i++; continue; }
      if (ch === '}') { t.push({ k: 'rb' }); i++; continue; }
      if (ch === '^') { t.push({ k: 'sup' }); i++; continue; }
      if (ch === '_') { t.push({ k: 'sub' }); i++; continue; }
      if (src.startsWith('<=', i)) { t.push({ k: 'op', v: '≤' }); i += 2; continue; }
      if (src.startsWith('>=', i)) { t.push({ k: 'op', v: '≥' }); i += 2; continue; }
      if (src.startsWith('!=', i)) { t.push({ k: 'op', v: '≠' }); i += 2; continue; }
      if (src.startsWith('->', i)) { t.push({ k: 'op', v: '→' }); i += 2; continue; }
      if (src.startsWith('<=>', i)) { t.push({ k: 'op', v: '⇔' }); i += 3; continue; }
      t.push({ k: 'ch', v: ch }); i++;
    }
    return t;
  }

  /* ---------- parser → tree ---------- */
  function parse(tokens) {
    let p = 0;
    function group() {
      // parse one "atom" argument: {...} or single token
      if (p >= tokens.length) return { k: 'seq', c: [] };
      if (tokens[p].k === 'lb') {
        p++; const s = seq(true); if (tokens[p] && tokens[p].k === 'rb') p++; return s;
      }
      return { k: 'seq', c: [atom()] };
    }
    function atom() {
      const tk = tokens[p++];
      if (!tk) return { k: 'txt', v: '' };
      if (tk.k === 'cmd') {
        const v = tk.v;
        if (v === 'frac' || v === 'dfrac' || v === 'tfrac') { const n = group(); const d = group(); return { k: 'frac', n, d }; }
        if (v === 'sqrt') {
          let idx = null;
          if (tokens[p] && tokens[p].k === 'ch' && tokens[p].v === '[') {
            p++; const c = []; while (p < tokens.length && !(tokens[p].k === 'ch' && tokens[p].v === ']')) c.push(atom()); p++; idx = { k: 'seq', c };
          }
          return { k: 'sqrt', x: group(), idx };
        }
        if (v === 'vec' || v === 'overrightarrow') return { k: 'vec', x: group() };
        if (v === 'overline' || v === 'bar') return { k: 'bar', x: group() };
        const raw = tk.raw != null ? tk.raw : null;
        if (v === 'text' || v === 'mathrm') return { k: 'text', v: raw != null ? raw : rawGroup() };
        if (v === 'u' || v === 'unit') return { k: 'unit', v: raw != null ? raw : rawGroup() };
        if (v === 'ce' || v === 'chem') return { k: 'chem', v: raw != null ? raw : rawGroup() };
        if (v === 'abs') return { k: 'abs', x: group() };
        if (v === 'left' || v === 'right') return { k: 'txt', v: '' };
        if (v === 'mathbb') return { k: 'set', v: raw != null ? raw : rawGroup() };
        if (v === 'begin' || v === 'end') { rawGroup(); return { k: 'txt', v: '' }; }
        if (v === 'cases') return { k: 'txt', v: '' };
        if (FN_NAMES.includes(v)) return { k: 'fn', v };
        if (GREEK[v]) return { k: 'greek', v };
        if (OPS[v] !== undefined) return ['R', 'N', 'Z', 'Q', 'C'].includes(v) ? { k: 'set', v } : { k: 'op', v: OPS[v] };
        if (v === '{' || v === '}' || v === '%' || v === '$' || v === '#' || v === '&') return { k: 'op', v };
        if (v === '\\') return { k: 'br' };
        return { k: 'txt', v };
      }
      if (tk.k === 'lb') { p--; return group(); }
      if (tk.k === 'num') return { k: 'num', v: tk.v };
      if (tk.k === 'var') return { k: 'var', v: tk.v };
      if (tk.k === 'fn') return { k: 'fn', v: tk.v };
      if (tk.k === 'op') return { k: 'op', v: tk.v };
      if (tk.k === 'ch') {
        const v = tk.v;
        if (v === '*') return { k: 'op', v: '×' };
        if (v === '-') return { k: 'op', v: '−' };
        if ('+=<>±×÷'.includes(v)) return { k: 'op', v };
        if (v === ',') return { k: 'comma' };
        if (v === "'") return { k: 'txt', v: '′' };
        if ('()[]|'.includes(v)) return { k: 'paren', v };
        return { k: 'txt', v };
      }
      return { k: 'txt', v: '' };
    }
    function rawGroup() {
      if (!tokens[p] || tokens[p].k !== 'lb') return '';
      p++; let depth = 1, out = '';
      while (p < tokens.length && depth > 0) {
        const tk = tokens[p++];
        if (tk.k === 'lb') { depth++; out += '{'; continue; }
        if (tk.k === 'rb') { depth--; if (depth) out += '}'; continue; }
        if (tk.k === 'sup') { out += '^'; continue; }
        if (tk.k === 'sub') { out += '_'; continue; }
        if (tk.k === 'cmd') { out += (GREEK[tk.v] || OPS[tk.v] || tk.v); continue; }
        out += tk.v;
      }
      return out;
    }
    function seq(inGroup) {
      const c = [];
      while (p < tokens.length) {
        const tk = tokens[p];
        if (tk.k === 'rb') { if (inGroup) break; p++; continue; }
        if (tk.k === 'sup' || tk.k === 'sub') {
          p++; const g = group(); const base = c.pop() || { k: 'txt', v: '' };
          if (tk.k === 'sup') {
            if (base.k === 'subsup' || base.k === 'subn') c.push({ k: 'subsup', b: base.b, sub: base.sub, sup: g });
            else c.push({ k: 'supn', b: base, sup: g });
          } else {
            if (base.k === 'supn') c.push({ k: 'subsup', b: base.b, sub: g, sup: base.sup });
            else c.push({ k: 'subn', b: base, sub: g });
          }
          continue;
        }
        c.push(atom());
      }
      return { k: 'seq', c };
    }
    return seq(false);
  }

  /* ---------- render ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function chemHTML(s, lang) {
    // H2O -> H₂O ; Fe^3+ ; arrows
    let out = esc(s)
      .replace(/<=>|&lt;=&gt;/g, ' ⇌ ').replace(/-&gt;|->/g, ' → ')
      .replace(/\^\{?([0-9]*[+\-−])\}?/g, '<sup>$1</sup>')
      .replace(/([A-Za-z\)\]])([0-9]+)/g, '$1<sub>$2</sub>');
    return '<span class="m-chem" dir="ltr">' + out + '</span>';
  }

  function render(tree, o) {
    const ar = o.lang === 'ar';
    const map = ar ? (MAPS[o.ctx] || AR_BASE) : null;
    const ea = ar && o.digits === 'ea';
    const num = v => ea ? toEA(v) : v;
    function r(n, inSub) {
      switch (n.k) {
        case 'seq': {
          // runs of 3+ Latin letters are words (e.g. v_{forward}, n_{glass}) — keep them as one LTR word
          let out = '', i = 0; const c = n.c;
          while (i < c.length) {
            let j = i; while (j < c.length && c[j].k === 'var') j++;
            if (j - i >= (inSub ? 3 : 4)) { out += '<span class="m-t" dir="ltr">' + c.slice(i, j).map(x => x.v).join('') + '</span>'; i = j; continue; }
            out += r(c[i], inSub); i++;
          }
          return out;
        }
        case 'num': return '<span class="m-n">' + num(n.v) + '</span>';
        case 'var': {
          if (ar && map[n.v] && !(inSub && /[A-Z]/.test(n.v))) return '<span class="m-v ar">' + map[n.v] + '</span>';
          return '<span class="m-v">' + esc(n.v) + '</span>';
        }
        case 'greek': {
          if (ar && o.ctx === 'math' && AR_GREEK[n.v] && (n.v === 'pi' || n.v === 'theta')) return '<span class="m-v ar">' + AR_GREEK[n.v] + '</span>';
          return '<span class="m-g">' + GREEK[n.v] + '</span>';
        }
        case 'fn': return '<span class="m-f">' + (ar ? (AR_FN[n.v] || n.v) : n.v) + '</span>';
        case 'op': return '<span class="m-o">' + esc(n.v) + '</span>';
        case 'comma': return '<span class="m-c">' + (ar ? '،' : ',') + '</span>';
        case 'paren': return '<span class="m-p">' + esc(n.v) + '</span>';
        case 'txt': return n.v ? '<span class="m-t">' + esc(n.v) + '</span>' : '';
        case 'text': {
          let s = phrase(n.v, o.lang) || n.v;
          const dict = o.lang === 'ar' ? TEXT_AR : o.lang === 'zh' ? TEXT_ZH : null;
          if (dict) s = s.replace(/[A-Za-z]+/g, w => dict[w] || w);
          return '<span class="m-t' + (o.lang === 'ar' ? ' ar' : '') + '"> ' + esc(s.trim()) + ' </span>';
        }
        case 'set': return '<span class="m-set">' + (ar && AR_SETS[n.v] ? AR_SETS[n.v] : (OPS[n.v] || n.v)) + '</span>';
        case 'br': return '<span class="m-br"></span>';
        case 'unit': {
          let u = n.v;
          if (ar) {
            const parts = u.split(/([\/·*^0-9\-−⁻²³ ]+)/);
            u = parts.map(s => UNITS_AR[s] !== undefined ? UNITS_AR[s] : s).join('');
            u = u.replace(/\^-?([0-9])/g, (m, d) => '<sup>' + (m.includes('-') ? '−' : '') + num(d) + '</sup>');
            return '<span class="m-u ar">' + u.replace(/\*/g, '·') + '</span>';
          }
          u = esc(u).replace(/\^(-?[0-9])/g, (m, d) => '<sup>' + d.replace('-', '−') + '</sup>').replace(/\*/g, '·');
          return '<span class="m-u">' + u + '</span>';
        }
        case 'chem': return chemHTML(n.v, o.lang);
        case 'frac': return '<span class="m-frac"><span class="m-num">' + r(n.n) + '</span><span class="m-den">' + r(n.d) + '</span></span>';
        case 'sqrt': return '<span class="m-sqrt">' + (n.idx ? '<span class="m-idx">' + r(n.idx) + '</span>' : '') + '<span class="m-rad">√</span><span class="m-rc">' + r(n.x) + '</span></span>';
        case 'vec': return '<span class="m-vec"><span class="m-arrow">' + (ar ? '←' : '→') + '</span><span>' + r(n.x) + '</span></span>';
        case 'bar': return '<span class="m-bar">' + r(n.x) + '</span>';
        case 'abs': return '<span class="m-p">|</span>' + r(n.x) + '<span class="m-p">|</span>';
        case 'supn': return '<span class="m-ss">' + r(n.b) + '<sup class="m-sup">' + r(n.sup) + '</sup></span>';
        case 'subn': return '<span class="m-ss">' + r(n.b) + '<sub class="m-sub">' + r(n.sub, true) + '</sub></span>';
        case 'subsup': return '<span class="m-ss">' + r(n.b) + '<span class="m-sts"><sup class="m-sup">' + r(n.sup) + '</sup><sub class="m-sub">' + r(n.sub, true) + '</sub></span></span>';
      }
      return '';
    }
    return r(tree);
  }

  /* ---------- KaTeX ----------
     Equations are typeset by KaTeX, left to right in every language, the way they appear in the test. The library is
     fetched once, when the first equation is shown; until then (or offline without it) the renderer above draws the same
     equation left to right. o.sym === 'ar' keeps the Arabic school notation (right to left) for students who choose it. */
  const FNX = { cot: 1, sec: 1, csc: 1, sin: 1, cos: 1, tan: 1, log: 1, lg: 1, ln: 1, lim: 1, max: 1, min: 1, arcsin: 1, arccos: 1, arctan: 1, exp: 1, det: 1 };
  const unitTex = u => '\\,\\mathrm{' + u.replace(/°\s?C/g, '^{\\circ}C').replace(/°/g, '^{\\circ}').replace(/Ω|\\Omega/g, '\\Omega{}').replace(/μ|µ|\\mu(?![a-z])/g, '\\mu{}').replace(/\*|·/g, '{\\cdot}').replace(/²/g, '^{2}').replace(/³/g, '^{3}').replace(/⁻¹/g, '^{-1}').replace(/\^(-?\d+)/g, '^{$1}').replace(/%/g, '\\%').replace(/ /g, '\\ ') + '}';
  function braces(s, i) { let d = 1, k = i + 1; while (k < s.length && d) { if (s[k] === '{') d++; else if (s[k] === '}') d--; k++; } return k; }
  function toTex(src, o) {
    const dict = o.lang === 'ar' ? TEXT_AR : o.lang === 'zh' ? TEXT_ZH : null; let s = String(src), out = '', i = 0;
    while (i < s.length) {
      if (s[i] === '\\') {
        const m = /^\\([a-zA-Z]+|[^a-zA-Z])/.exec(s.slice(i)); if (!m) { i++; continue; } const n = m[1], j = i + m[0].length;
        if ((n === 'u' || n === 'unit' || n === 'chem' || n === 'text' || n === 'abs') && s[j] === '{') {
          const k = braces(s, j), x = s.slice(j + 1, k - 1); i = k;
          out += n === 'chem' ? '\\ce{' + x + '}' : n === 'abs' ? '\\left|' + toTex(x, o) + '\\right|' : n === 'text' ? '\\text{ ' + (phrase(x, o.lang) || (dict ? x.replace(/[A-Za-z]+/g, w => dict[w] || w) : x)).trim().replace(/([_%#&])/g, '\\$1') + ' }' : unitTex(x); continue;
        }
        if (n === 'ce' && s[j] === '{') { const k = braces(s, j); out += '\\ce' + s.slice(j, k); i = k; continue; }
        out += n === 'deg' || n === 'degree' ? '^{\\circ}' : n === 'cases' ? '' : m[0]; i = j; continue;
      }
      if (/[a-zA-Z]/.test(s[i])) { let j = i; while (j < s.length && /[a-zA-Z]/.test(s[j])) j++; const w = s.slice(i, j), f = Object.keys(FNX).sort((a, b) => b.length - a.length).find(x => w === x); out += f ? '\\' + f + ' ' : w.length > 3 ? '\\text{' + w + '}' : w; i = j; continue; }
      const c = s[i], two = s.substr(i, 2); if (s.substr(i, 3) === '<=>') { out += '\\Leftrightarrow '; i += 3; continue; }
      if (two === '<=') { out += '\\le '; i += 2; continue; } if (two === '>=') { out += '\\ge '; i += 2; continue; } if (two === '!=') { out += '\\ne '; i += 2; continue; } if (two === '->') { out += '\\to '; i += 2; continue; }
      if (/[\u4e00-\u9fff\u0600-\u06ff]/.test(c)) { let j = i; while (j < s.length && /[\u4e00-\u9fff\u0600-\u06ff\u3000-\u303f\uff00-\uffef ]/.test(s[j])) j++; out += '\\text{' + s.slice(i, j) + '}'; i = j; continue; }
      out += c === '*' ? '\\times ' : c === '%' ? '\\%' : c === '#' ? '\\#' : c === '&' ? '\\&' : c === '°' ? '^{\\circ}' : c; i++;
    }
    return out;
  }
  let kState = 0; const cache = new Map();
  function kLoad() {
    if (kState || typeof document === 'undefined' || !document.head || !document.head.appendChild) return; kState = 1;
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'vendor/katex/katex.css'; document.head.appendChild(css);
    const js = document.createElement('script'); js.src = 'vendor/katex/katex.js'; js.async = true; js.onload = () => { kState = 2; upgrade(document); }; js.onerror = () => { js.remove(); kState = 0; }; document.head.appendChild(js);
  }
  const attr = s => esc(s).replace(/"/g, '&quot;');
  function kHTML(tex) {
    if (cache.has(tex)) return cache.get(tex); let h = null;
    try { h = global.katex.renderToString(tex, { throwOnError: true, strict: false, output: 'htmlAndMathml', trust: false }); } catch (e) { h = null; }
    if (cache.size > 4000) cache.clear(); cache.set(tex, h); return h;
  }
  function upgrade(root) { root.querySelectorAll('.kx[data-t]').forEach(el => { const h = kHTML(el.getAttribute('data-t')); if (h) { el.innerHTML = h; el.removeAttribute('data-t'); } }); }
  function renderMath(src, o) {
    o = Object.assign({ sym: API.sym }, o || {}); const plain = (l, d) => '<span class="m" dir="' + d + '">' + render(parse(tokenize(src)), Object.assign({}, o, { lang: l })) + '</span>';
    if (o.lang === 'ar' && o.sym === 'ar') return plain('ar', 'rtl');
    const tex = toTex(src, o); if (global.katex) { const h = kHTML(tex); return h ? '<span class="kx" dir="ltr">' + h + '</span>' : plain('en', 'ltr'); }
    kLoad(); return '<span class="kx" dir="ltr" data-t="' + attr(tex) + '">' + plain('en', 'ltr') + '</span>';
  }

  /* Renders a string containing $math$ segments and **bold** */
  function renderText(str, o) {
    if (str == null) return '';
    o = o || {};
    const parts = String(str).split(/(\$[^$]+\$)/g);
    return parts.map(seg => {
      if (seg.length > 1 && seg[0] === '$' && seg[seg.length - 1] === '$') return renderMath(seg.slice(1, -1), o);
      let s = esc(seg).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
      if (o.lang === 'ar' && o.digits === 'ea' && (o.sym || API.sym) === 'ar') s = s.replace(/(^|[^A-Za-z#&])([0-9]+(?:\.[0-9]+)?)/g, (m, a, d) => a + toEA(d));
      // Chinese words inside an Arabic sentence keep their own direction and order
      if (o.lang === 'ar' && /[\u4e00-\u9fff]/.test(s)) s = s.replace(/[“《（①-⑳]?[\u4e00-\u9fff](?:[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef①-⑳0-9“”…—_ ]*[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef①-⑳”_])?/g, '<bdi class="zh" lang="zh" dir="ltr">$&</bdi>');
      return s;
    }).join('');
  }

  const API = { renderMath, renderText, toEA, toTex, MAPS, UNITS_AR, sym: 'intl' };
  global.MathR = API;
})(window);
