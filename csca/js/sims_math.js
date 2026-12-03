/* ==========================================================================
   Extra interactive labs for the mathematics lessons (one per key idea).
   Uses the shared helpers exposed by sims.js as SIMS._h.
   ========================================================================== */
(function () {
  const S = window.SIMS; if (!S || !S._h) return;
  const { lab, grid, plot, arrow, C, txt, tr, fx, css } = S._h;
  // api.R escapes HTML, so render only the text between the sim's own tags
  const RR = (api, s) => String(s).split(/(<\/?(?:b|br|span|i|small|div|em)\b[^>]*>)/).map((g, i) => i % 2 ? g : api.R(g)).join('');
  const sg = n => (n >= 0 ? '+' : '-') + fx(Math.abs(n));          // signed term
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const nlin = (a, b, c) => { const g = gcd(gcd(a, b), c), s0 = (a < 0 || (a === 0 && b < 0)) ? -1 : 1; return lin(s0 * a / g, s0 * b / g, s0 * c / g); };
  const piF = (n, d) => { if (!n) return '0'; const g = gcd(n, d), N = Math.abs(n) / g, D = d / g; return (n < 0 ? '-' : '') + (D === 1 ? (N === 1 ? '' : N) + '\\pi' : (N === 1 ? '' : N) + '\\frac{\\pi}{' + D + '}'); };
  const lin = (a, b, c) => {                                          // a x + b y + c = 0 as TeX
    let s = ''; const t = (k, v) => { if (!k) return; const m = Math.abs(k) === 1 && v ? '' : fx(Math.abs(k)); s += (s ? (k > 0 ? '+' : '-') : (k < 0 ? '-' : '')) + m + v; };
    t(a, 'x'); t(b, 'y'); t(c, ''); return (s || '0') + '=0';
  };
  const dot = (ctx, x, y, col, r) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r || 6, 0, 7); ctx.fill(); };
  const seg = (ctx, x1, y1, x2, y2, col, w, dash) => { ctx.save(); if (dash) ctx.setLineDash([6, 5]); ctx.strokeStyle = col; ctx.lineWidth = w || 2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore(); };
  const QN = api => [tr(api, 'الربع الأول', 'quadrant I', '第一象限'), tr(api, 'الربع الثاني', 'quadrant II', '第二象限'), tr(api, 'الربع الثالث', 'quadrant III', '第三象限'), tr(api, 'الربع الرابع', 'quadrant IV', '第四象限')];

  /* ---------- sets: interval operations on the number line ---------- */
  S.setops = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'عمليات المجموعات على خط الأعداد', 'Set operations on the number line', '数轴上的集合运算'), h: 300,
    ctrls: [{ id: 'a1', label: 'A: a₁', min: -6, max: 6, val: -2 }, { id: 'a2', label: 'A: a₂', min: -6, max: 6, val: 3 }, { id: 'ac', type: 'select', label: 'A', opts: ['(a₁, a₂)', '[a₁, a₂]', '[a₁, a₂)', '(a₁, a₂]'], val: 3 },
      { id: 'b1', label: 'B: b₁', min: -6, max: 6, val: 1 }, { id: 'b2', label: 'B: b₂', min: -6, max: 6, val: 5 }, { id: 'bc', type: 'select', label: 'B', opts: ['(b₁, b₂)', '[b₁, b₂]', '[b₁, b₂)', '(b₁, b₂]'], val: 2 },
      { id: 'op', type: 'select', label: tr(api, 'العملية', 'Operation', '运算'), opts: ['A ∪ B', 'A ∩ B', '∁ᵣA', 'A ∩ ∁ᵣB'] }],
    draw(ctx, v, t, W, H) {
      const sc = 40, ox = W / 2, X = x => ox + x * sc;
      const iv = (l, r, k) => ({ l: Math.min(l, r), r: Math.max(l, r), cl: k === 1 || k === 2, cr: k === 1 || k === 3 });
      const A = iv(v.a1, v.a2, v.ac), B = iv(v.b1, v.b2, v.bc);
      const inI = (I, x) => (x > I.l || (I.cl && x === I.l)) && (x < I.r || (I.cr && x === I.r));
      const f = [x => inI(A, x) || inI(B, x), x => inI(A, x) && inI(B, x), x => !inI(A, x), x => inI(A, x) && !inI(B, x)][v.op];
      const line = (y, I, col, lab2) => { seg(ctx, 20, y, W - 20, y, css('--line'), 1.5); if (I) { seg(ctx, X(I.l), y, X(I.r), y, col, 6); [[I.l, I.cl], [I.r, I.cr]].forEach(([x, c]) => { ctx.beginPath(); ctx.arc(X(x), y, 6, 0, 7); ctx.fillStyle = c ? col : css('--card'); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke(); }); } txt(ctx, lab2, 24, y - 10, col, 16); };
      line(60, A, C.blue, 'A'); line(120, B, C.green, 'B');
      const y = 210; seg(ctx, 20, y, W - 20, y, css('--ink'), 2);
      for (let i = -7; i <= 7; i++) { seg(ctx, X(i), y - 5, X(i), y + 5, css('--ink'), 1.5); txt(ctx, api.N(i), X(i), y + 24, css('--muted'), 12, 'center'); }
      // result: sample points
      ctx.fillStyle = C.red; for (let px = 22; px < W - 20; px += 1) { const x = (px - ox) / sc; if (f(x)) ctx.fillRect(px, y - 4, 1.2, 8); }
      const pts = [A.l, A.r, B.l, B.r]; pts.forEach(p => { const isIn = f(p); ctx.beginPath(); ctx.arc(X(p), y, 6, 0, 7); ctx.fillStyle = isIn ? C.red : css('--card'); ctx.fill(); ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.stroke(); });
      txt(ctx, ['A ∪ B', 'A ∩ B', '∁A', 'A ∩ ∁B'][v.op], 24, y - 14, C.red, 16);
    },
    out: v => {
      const iv = (l, r, k) => ({ l: Math.min(l, r), r: Math.max(l, r), cl: k === 1 || k === 2, cr: k === 1 || k === 3 });
      const A = iv(v.a1, v.a2, v.ac), B = iv(v.b1, v.b2, v.bc);
      const tx = I => (I.cl ? '[' : '(') + I.l + ',' + I.r + (I.cr ? ']' : ')');
      return RR(api, '$A=' + tx(A) + '$, $B=' + tx(B) + '$<br>' + tr(api, 'الدائرة المظللة = طرف داخل المجموعة، والفارغة = طرف خارجها.', 'Filled dot = endpoint included, open dot = excluded.', '实心点表示包含端点，空心点表示不包含。'));
    }
  }) };

  /* ---------- sets: list all subsets ---------- */
  S.subsets = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'عدد المجموعات الجزئية: كل عنصر إما يُؤخذ أو يُترك', 'Counting subsets: each element is in or out', '子集个数：每个元素选或不选'), h: 330,
    ctrls: [{ id: 'n', label: 'n', min: 0, max: 5, val: 3 }],
    draw(ctx, v, t, W, H) {
      const els = ['a', 'b', 'c', 'd', 'e'].slice(0, v.n), N = 1 << v.n, cols = v.n <= 3 ? 4 : 8, bw = (W - 40) / cols, bh = v.n <= 3 ? 60 : 36;
      for (let m = 0; m < N; m++) {
        const s = els.filter((_, i) => m >> i & 1), x = 20 + (m % cols) * bw, y = 20 + Math.floor(m / cols) * (bh + 8);
        const full = m === N - 1, empty = m === 0;
        ctx.fillStyle = full ? 'rgba(201,162,74,.25)' : empty ? 'rgba(176,38,58,.12)' : 'rgba(47,95,179,.10)'; ctx.fillRect(x, y, bw - 8, bh);
        txt(ctx, s.length ? '{' + s.join(',') + '}' : '∅', x + (bw - 8) / 2, y + bh / 2 + 5, full ? C.gold : empty ? C.red : css('--ink'), v.n <= 3 ? 16 : 12, 'center');
      }
    },
    out: v => RR(api, tr(api, 'عدد المجموعات الجزئية', 'subsets', '子集') + ' $=2^{' + v.n + '}=' + (1 << v.n) + '$<br>' + tr(api, 'الفعلية (بدون المجموعة نفسها)', 'proper (all but the set itself)', '真子集') + ' $=2^{' + v.n + '}-1=' + ((1 << v.n) - 1) + '$<br>' + tr(api, 'الفعلية غير الخالية', 'non‑empty proper', '非空真子集') + ' $=2^{' + v.n + '}-2=' + Math.max(0, (1 << v.n) - 2) + '$')
  }) };

  /* ---------- inequalities: absolute value ---------- */
  S.absineq = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'متباينة القيمة المطلقة بالرسم', 'Absolute‑value inequality on a graph', '绝对值不等式的图像'),
    ctrls: [{ id: 'k', label: 'k', min: 1, max: 4, step: 0.5, val: 2 }, { id: 'c', label: 'c', min: -4, max: 4, step: 0.5, val: 1 }, { id: 'r', label: 'r', min: 0.5, max: 6, step: 0.5, val: 3 }, { id: 's', type: 'select', label: tr(api, 'الإشارة', 'Sign', '符号'), opts: ['<', '>'] }],
    draw(ctx, v, t, W, H) {
      const sc = 34, ox = W / 2, oy = H - 70; grid(ctx, W, H, ox, oy, sc);
      plot(ctx, x => Math.abs(v.k * x - v.c), ox, oy, sc, W, C.blue);
      seg(ctx, 0, oy - v.r * sc, W, oy - v.r * sc, C.gold, 2.5, true);
      const x1 = (v.c - v.r) / v.k, x2 = (v.c + v.r) / v.k, X = x => ox + x * sc;
      ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.beginPath();
      if (v.s === 0) { ctx.moveTo(X(x1), oy); ctx.lineTo(X(x2), oy); } else { ctx.moveTo(0, oy); ctx.lineTo(X(x1), oy); ctx.moveTo(X(x2), oy); ctx.lineTo(W, oy); }
      ctx.stroke(); [x1, x2].forEach(x => { dot(ctx, X(x), oy, C.red); seg(ctx, X(x), oy, X(x), oy - v.r * sc, C.red, 1.5, true); });
      txt(ctx, 'y = r', W - 60, oy - v.r * sc - 8, C.gold, 14);
    },
    out: v => { const x1 = fx((v.c - v.r) / v.k), x2 = fx((v.c + v.r) / v.k), e = '|' + fx(v.k) + 'x' + (v.c ? sg(-v.c) : '') + '|';
      return RR(api, '$' + e + (v.s ? '>' : '<') + fx(v.r) + '$<br>' + (v.s ? '$' + fx(v.k) + 'x' + (v.c ? sg(-v.c) : '') + '<-' + fx(v.r) + '$ ' + tr(api, 'أو', 'or', '或') + ' $' + fx(v.k) + 'x' + (v.c ? sg(-v.c) : '') + '>' + fx(v.r) + '$<br>$x<' + x1 + '$ ' + tr(api, 'أو', 'or', '或') + ' $x>' + x2 + '$' : '$-' + fx(v.r) + '<' + fx(v.k) + 'x' + (v.c ? sg(-v.c) : '') + '<' + fx(v.r) + '$<br>$' + x1 + '<x<' + x2 + '$')); }
  }) };

  /* ---------- inequalities: sign chart for products / quotients ---------- */
  S.signchart = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'جدول الإشارات للمتباينة الكسرية', 'Sign chart for a rational inequality', '分式不等式的符号表（穿根法）'), h: 330,
    ctrls: [{ id: 'p', label: tr(api, 'جذر البسط p', 'numerator root p', '分子根 p'), min: -5, max: 5, val: -2 }, { id: 'q', label: tr(api, 'جذر المقام q', 'denominator root q', '分母根 q'), min: -5, max: 5, val: 3 }, { id: 's', type: 'select', label: tr(api, 'الإشارة', 'Sign', '符号'), opts: ['> 0', '≥ 0', '< 0', '≤ 0'] }],
    draw(ctx, v, t, W, H) {
      const sc = 44, ox = W / 2, X = x => ox + x * sc, f = x => (x - v.p) / (x - v.q);
      const rows = [['x − p', x => x - v.p], ['x − q', x => x - v.q], [tr(api, 'الكسر', 'quotient', '分式'), f]];
      rows.forEach(([nm, g], i) => { const y = 50 + i * 60; txt(ctx, nm, 14, y + 5, css('--ink'), 14); for (let px = 110; px < W - 10; px += 4) { const x = (px - ox) / sc, val = g(x); if (!isFinite(val)) continue; ctx.fillStyle = val > 0 ? C.green : C.red; ctx.fillRect(px, y - 10, 3, 20); } });
      [v.p, v.q].forEach((r, i) => { seg(ctx, X(r), 30, X(r), 230, i ? C.red : C.blue, 1.5, true); txt(ctx, i ? 'q' : 'p', X(r), 26, i ? C.red : C.blue, 14, 'center'); });
      const y = 270; seg(ctx, 110, y, W - 10, y, css('--ink'), 2);
      const pos = v.s < 2, inc = v.s % 2 === 1;
      ctx.fillStyle = C.gold; for (let px = 110; px < W - 10; px += 1) { const x = (px - ox) / sc, val = f(x); if (isFinite(val) && (pos ? val > 0 : val < 0)) ctx.fillRect(px, y - 4, 1.2, 8); }
      [[v.p, inc && v.p !== v.q], [v.q, false]].forEach(([r, closed]) => { ctx.beginPath(); ctx.arc(X(r), y, 6, 0, 7); ctx.fillStyle = closed ? C.gold : css('--card'); ctx.fill(); ctx.strokeStyle = C.gold; ctx.lineWidth = 2.5; ctx.stroke(); txt(ctx, api.N(r), X(r), y + 24, css('--ink'), 13, 'center'); });
      txt(ctx, '+', 14, 120 + 70, C.green, 18); txt(ctx, '−', 34, 120 + 70, C.red, 18);
    },
    out: v => { const op = ['>', '\\ge', '<', '\\le'][v.s]; if (v.p === v.q) return RR(api, tr(api, 'اجعل p ≠ q', 'Make p ≠ q', '令 p≠q'));
      const lo = Math.min(v.p, v.q), hi = Math.max(v.p, v.q), pos = v.s < 2, inc = v.s % 2 === 1;
      const L = lo === v.p && inc ? ']' : ')', Rb = hi === v.p && inc ? '[' : '(', Lb = lo === v.p && inc ? '[' : '(', Rr = hi === v.p && inc ? ']' : ')';
      const ans = pos ? '(-\\infty,' + lo + L + '\\cup' + Rb + hi + ',+\\infty)' : Lb + lo + ',' + hi + Rr;
      return RR(api, '$\\frac{x' + sg(-v.p) + '}{x' + sg(-v.q) + '}' + op + '0$<br>$\\Leftrightarrow (x' + sg(-v.p) + ')(x' + sg(-v.q) + ')' + op + '0,\\ x\\ne ' + v.q + '$<br>$x\\in ' + ans + '$<br>' + tr(api, 'جذر المقام دائمًا دائرة فارغة.', 'The denominator root is always an open dot.', '分母的根永远取不到。')); }
  }) };

  /* ---------- inequalities: AM–GM minimum ---------- */
  S.amgm = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'المتوسط الحسابي ≥ الهندسي: أين تقع القيمة الصغرى؟', 'AM ≥ GM: where is the minimum?', '基本不等式：最小值在哪里？'),
    ctrls: [{ id: 'a', label: 'a', min: 0.5, max: 6, step: 0.5, val: 4 }, { id: 'b', label: 'b', min: 0.5, max: 6, step: 0.5, val: 1 }, { id: 'h', label: 'h', min: 0, max: 3, step: 1, val: 1 }],
    draw(ctx, v, t, W, H) {
      const sc = 28, ox = 60, oy = H - 40; grid(ctx, W, H, ox, oy, sc);
      const f = x => x > v.h ? v.a * (x - v.h) + v.b / (x - v.h) + v.a * v.h : NaN; plot(ctx, f, ox, oy, sc, W, C.blue);
      const xm = v.h + Math.sqrt(v.b / v.a), ym = f(xm); dot(ctx, ox + xm * sc, oy - ym * sc, C.red, 7);
      seg(ctx, ox + v.h * sc, 0, ox + v.h * sc, H, css('--muted'), 1.5, true);
      seg(ctx, 0, oy - ym * sc, W, oy - ym * sc, C.red, 1.5, true);
    },
    out: v => { const xm = v.h + Math.sqrt(v.b / v.a), ym = 2 * Math.sqrt(v.a * v.b) + v.a * v.h;
      return RR(api, '$y=' + fx(v.a) + 'x+\\frac{' + fx(v.b) + '}{x' + sg(-v.h) + '},\\ x>' + v.h + '$<br>$=' + fx(v.a) + '(x' + sg(-v.h) + ')+\\frac{' + fx(v.b) + '}{x' + sg(-v.h) + '}' + sg(v.a * v.h) + '\\ge 2\\sqrt{' + fx(v.a * v.b) + '}' + sg(v.a * v.h) + '$<br>$y_{\\min}=' + fx(ym) + '$ ' + tr(api, 'عند', 'at', '当') + ' $x=' + fx(xm) + '$<br>' + tr(api, 'المساواة عندما يتساوى الحدّان.', 'Equality when the two terms are equal.', '两项相等时取等号。')); }
  }) };

  /* ---------- functions: quadratic on an interval ---------- */
  S.quadint = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'الدالة التربيعية على فترة: القيمة العظمى والصغرى', 'Quadratic on an interval: max & min', '二次函数在区间上的最值'),
    ctrls: [{ id: 'a', label: 'a', min: -2, max: 2, step: 0.5, val: 1 }, { id: 'h', label: tr(api, 'المحور h', 'axis h', '对称轴 h'), min: -4, max: 4, step: 0.5, val: 2 }, { id: 'k', label: 'k', min: -4, max: 4, step: 0.5, val: 1 }, { id: 'm', label: 'm', min: -5, max: 5, step: 0.5, val: 0 }, { id: 'n', label: 'n', min: -5, max: 5, step: 0.5, val: 3 }],
    draw(ctx, v, t, W, H) {
      const sc = 30, ox = W / 2, oy = H / 2 + 40; grid(ctx, W, H, ox, oy, sc); const a = v.a || 0.5;
      const f = x => a * (x - v.h) ** 2 + v.k; plot(ctx, f, ox, oy, sc, W, css('--muted'), 1.5);
      const lo = Math.min(v.m, v.n), hi = Math.max(v.m, v.n); plot(ctx, x => x >= lo && x <= hi ? f(x) : NaN, ox, oy, sc, W, C.blue, 4);
      seg(ctx, ox + v.h * sc, 0, ox + v.h * sc, H, C.gold, 1.5, true);
      const xs = [lo, hi].concat(v.h > lo && v.h < hi ? [v.h] : []), ys = xs.map(f), mx = Math.max(...ys), mn = Math.min(...ys);
      xs.forEach((x, i) => dot(ctx, ox + x * sc, oy - ys[i] * sc, ys[i] === mx ? C.red : ys[i] === mn ? C.green : css('--muted'), 6));
    },
    out: v => { const a = v.a || 0.5, f = x => a * (x - v.h) ** 2 + v.k, lo = Math.min(v.m, v.n), hi = Math.max(v.m, v.n);
      const xs = [lo, hi].concat(v.h > lo && v.h < hi ? [v.h] : []), ys = xs.map(f);
      return RR(api, '$y=' + fx(a) + '(x' + sg(-v.h) + ')^2' + sg(v.k) + ',\\ x\\in[' + lo + ',' + hi + ']$<br>' + tr(api, 'نقارن الطرفين ورأس القطع إن كان داخل الفترة.', 'Compare both endpoints, and the vertex if it lies inside.', '比较两端点及区间内的顶点。') + '<br><span style="color:' + C.red + '">max $=' + fx(Math.max(...ys)) + '$</span>, <span style="color:' + C.green + '">min $=' + fx(Math.min(...ys)) + '$</span><br>' + (a > 0 ? tr(api, 'تتناقص يسار المحور وتتزايد يمينه', 'decreasing left of the axis, increasing right', '对称轴左减右增') : tr(api, 'تتزايد يسار المحور وتتناقص يمينه', 'increasing left of the axis, decreasing right', '对称轴左增右减'))); }
  }) };

  /* ---------- functions: inverse = reflection in y = x ---------- */
  S.inverse = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'الدالة العكسية: انعكاس حول y = x', 'Inverse function: reflection in y = x', '反函数：关于 y=x 对称'),
    ctrls: [{ id: 'a', label: 'a', min: -3, max: 3, step: 0.5, val: 2 }, { id: 'b', label: 'b', min: -4, max: 4, step: 0.5, val: -1 }, { id: 'p', label: 'x₀', min: -3, max: 3, step: 0.5, val: 1 }],
    draw(ctx, v, t, W, H) {
      const sc = 30, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc); const a = v.a || 0.5;
      plot(ctx, x => x, ox, oy, sc, W, css('--muted'), 1.5); plot(ctx, x => a * x + v.b, ox, oy, sc, W, C.blue); plot(ctx, x => (x - v.b) / a, ox, oy, sc, W, C.red);
      const y0 = a * v.p + v.b, P = [ox + v.p * sc, oy - y0 * sc], Q = [ox + y0 * sc, oy - v.p * sc];
      seg(ctx, P[0], P[1], Q[0], Q[1], C.gold, 2, true); dot(ctx, ...P, C.blue); dot(ctx, ...Q, C.red);
      txt(ctx, '(' + fx(v.p) + ', ' + fx(y0) + ')', P[0] + 8, P[1] - 8, C.blue, 13); txt(ctx, '(' + fx(y0) + ', ' + fx(v.p) + ')', Q[0] + 8, Q[1] + 16, C.red, 13);
    },
    out: v => { const a = v.a || 0.5; return RR(api, '<span style="color:' + C.blue + '">$y=' + fx(a) + 'x' + sg(v.b) + '$</span><br>' + tr(api, 'نحلّ لـ x: ', 'solve for x: ', '解出 x：') + '$x=\\frac{y' + sg(-v.b) + '}{' + fx(a) + '}$<br>' + tr(api, 'ثم نبدّل x و y:', 'then swap x and y:', '再交换 x、y：') + '<br><span style="color:' + C.red + '">$y=\\frac{x' + sg(-v.b) + '}{' + fx(a) + '}$</span><br>' + tr(api, 'النقطة (a,b) تصبح (b,a).', 'Point (a,b) becomes (b,a).', '点 (a,b) 变为 (b,a)。')); }
  }) };

  /* ---------- functions: odd / even ---------- */
  S.parity = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'الدوال الزوجية والفردية: قارن f(a) و f(−a)', 'Even & odd functions: compare f(a) and f(−a)', '奇偶性：比较 f(a) 与 f(−a)'),
    ctrls: [{ id: 'f', type: 'select', label: tr(api, 'الدالة', 'Function', '函数'), opts: ['x²−2', 'x³−3x', '|x|+1', 'x³', '1/x', 'x²+x'] }, { id: 'a', label: 'a', min: 0.5, max: 3, step: 0.1, val: 1.5 }],
    draw(ctx, v, t, W, H) {
      const sc = 40, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc);
      const F = [x => x * x - 2, x => x ** 3 - 3 * x, x => Math.abs(x) + 1, x => x ** 3, x => 1 / x, x => x * x + x][v.f];
      plot(ctx, F, ox, oy, sc, W, C.blue);
      const P = [ox + v.a * sc, oy - F(v.a) * sc], Q = [ox - v.a * sc, oy - F(-v.a) * sc];
      if (isFinite(F(v.a))) { seg(ctx, P[0], oy, P[0], P[1], C.red, 2, true); seg(ctx, Q[0], oy, Q[0], Q[1], C.green, 2, true); dot(ctx, ...P, C.red); dot(ctx, ...Q, C.green); }
    },
    out: v => { const F = [x => x * x - 2, x => x ** 3 - 3 * x, x => Math.abs(x) + 1, x => x ** 3, x => 1 / x, x => x * x + x][v.f];
      const kind = [0, 1, 0, 1, 1, 2][v.f], a = v.a;
      return RR(api, '<span style="color:' + C.red + '">$f(' + fx(a) + ')=' + fx(F(a)) + '$</span><br><span style="color:' + C.green + '">$f(-' + fx(a) + ')=' + fx(F(-a)) + '$</span><br><b>' + [tr(api, 'زوجية: f(−x) = f(x) — تماثل حول محور y', 'even: f(−x) = f(x) — symmetric about the y‑axis', '偶函数：关于 y 轴对称'), tr(api, 'فردية: f(−x) = −f(x) — تماثل حول نقطة الأصل', 'odd: f(−x) = −f(x) — symmetric about the origin', '奇函数：关于原点对称'), tr(api, 'ليست زوجية ولا فردية', 'neither even nor odd', '非奇非偶')][kind] + '</b>'); }
  }) };

  /* ---------- functions / coordinates: reflections and quadrants ---------- */
  S.reflect = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'الأرباع والانعكاسات في المستوى الإحداثي', 'Quadrants and reflections in the plane', '象限与对称点'),
    ctrls: [{ id: 'x', label: 'x', min: -6, max: 6, val: -2 }, { id: 'y', label: 'y', min: -4, max: 4, val: 3 }],
    draw(ctx, v, t, W, H) {
      const sc = 30, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc); const P = (x, y) => [ox + x * sc, oy - y * sc];
      plot(ctx, x => x, ox, oy, sc, W, css('--muted'), 1);
      [[v.x, -v.y, C.blue, 'x'], [-v.x, v.y, C.green, 'y'], [-v.x, -v.y, C.violet, 'O'], [v.y, v.x, C.gold, 'y=x']].forEach(([a, b, c, l]) => { seg(ctx, ...P(v.x, v.y), ...P(a, b), c, 1.5, true); dot(ctx, ...P(a, b), c, 5); txt(ctx, l, P(a, b)[0] + 7, P(a, b)[1] - 6, c, 12); });
      dot(ctx, ...P(v.x, v.y), C.red, 7); txt(ctx, 'P', P(v.x, v.y)[0] + 8, P(v.x, v.y)[1] - 8, C.red, 16);
    },
    out: v => { const q = v.x > 0 && v.y > 0 ? 0 : v.x < 0 && v.y > 0 ? 1 : v.x < 0 && v.y < 0 ? 2 : v.x > 0 && v.y < 0 ? 3 : -1;
      return RR(api, '$P(' + v.x + ',' + v.y + ')$: ' + (q < 0 ? tr(api, 'على محور', 'on an axis', '在坐标轴上') : QN(api)[q]) + '<br><span style="color:' + C.blue + '">' + tr(api, 'حول محور x', 'about the x‑axis', '关于 x 轴') + ': $(' + v.x + ',' + (-v.y) + ')$</span><br><span style="color:' + C.green + '">' + tr(api, 'حول محور y', 'about the y‑axis', '关于 y 轴') + ': $(' + (-v.x) + ',' + v.y + ')$</span><br><span style="color:' + C.violet + '">' + tr(api, 'حول الأصل', 'about the origin', '关于原点') + ': $(' + (-v.x) + ',' + (-v.y) + ')$</span><br><span style="color:' + C.gold + '">' + tr(api, 'حول y = x', 'about y = x', '关于 y=x') + ': $(' + v.y + ',' + v.x + ')$</span>'); }
  }) };

  /* ---------- exp / log: compare values, fixed points ---------- */
  S.expcmp = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'المقارنة بالرتابة: أساس أكبر من ١ أم أصغر؟', 'Comparing by monotonicity: base above or below 1?', '利用单调性比较大小'),
    ctrls: [{ id: 'k', type: 'select', label: tr(api, 'الدالة', 'Function', '函数'), opts: ['y = aˣ', 'y = logₐx'] }, { id: 'a', label: 'a', min: 0.2, max: 3, step: 0.1, val: 0.5 }, { id: 'p', label: 'x₁', min: -3, max: 6, step: 0.1, val: 1 }, { id: 'q', label: 'x₂', min: -3, max: 6, step: 0.1, val: 2.5 }],
    draw(ctx, v, t, W, H) {
      const sc = 40, ox = W / 2 - 80, oy = H / 2 + 60; grid(ctx, W, H, ox, oy, sc);
      const a = Math.abs(v.a - 1) < 0.05 ? 1.05 : v.a, f = v.k ? x => x > 0 ? Math.log(x) / Math.log(a) : NaN : x => Math.pow(a, x);
      plot(ctx, f, ox, oy, sc, W, C.blue);
      [[v.p, C.red], [v.q, C.green]].forEach(([x, c]) => { const y = f(x); if (!isFinite(y)) return; seg(ctx, ox + x * sc, oy, ox + x * sc, oy - y * sc, c, 2, true); seg(ctx, ox, oy - y * sc, ox + x * sc, oy - y * sc, c, 2, true); dot(ctx, ox + x * sc, oy - y * sc, c); });
      dot(ctx, v.k ? ox + sc : ox, v.k ? oy : oy - sc, C.gold, 5);
    },
    out: v => { const a = Math.abs(v.a - 1) < 0.05 ? 1.05 : v.a, f = v.k ? x => x > 0 ? Math.log(x) / Math.log(a) : NaN : x => Math.pow(a, x), y1 = f(v.p), y2 = f(v.q);
      const nm = v.k ? '\\log_{' + fx(a, 2) + '}' : fx(a, 2) + '^{';
      return RR(api, (a > 1 ? tr(api, 'a > 1: الدالة متزايدة — المدخل الأكبر يعطي ناتجًا أكبر.', 'a > 1: increasing — the larger input gives the larger value.', 'a>1 递增：自变量大则函数值大。') : tr(api, '0 < a < 1: الدالة متناقصة — المدخل الأكبر يعطي ناتجًا أصغر.', '0 < a < 1: decreasing — the larger input gives the smaller value.', '0<a<1 递减：自变量大则函数值小。')) + '<br>' + (isFinite(y1) && isFinite(y2) ? '<span style="color:' + C.red + '">$' + (v.k ? nm + fx(v.p) : nm + fx(v.p) + '}') + '=' + fx(y1) + '$</span><br><span style="color:' + C.green + '">$' + (v.k ? nm + fx(v.q) : nm + fx(v.q) + '}') + '=' + fx(y2) + '$</span>' : tr(api, 'اللوغاريتم يحتاج x > 0', 'log needs x > 0', '真数须大于 0'))); }
  }) };

  S.fixedpt = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'النقطة الثابتة: غيّر الأساس وراقب النقطة التي لا تتحرك', 'Fixed point: change the base and watch the point that never moves', '定点：改变底数，图像总过的点'),
    ctrls: [{ id: 'k', type: 'select', label: tr(api, 'الدالة', 'Function', '函数'), opts: ['y = aˣ⁻ʰ + c', 'y = logₐ(x − h) + c'] }, { id: 'a', label: 'a', min: 0.2, max: 4, step: 0.1, val: 2 }, { id: 'h', label: 'h', min: -3, max: 3, val: 1 }, { id: 'c', label: 'c', min: -3, max: 3, val: 2 }],
    draw(ctx, v, t, W, H) {
      const sc = 34, ox = W / 2, oy = H / 2 + 20; grid(ctx, W, H, ox, oy, sc);
      const fam = [0.3, 0.6, 1.6, 3]; fam.forEach(b => plot(ctx, v.k ? x => x - v.h > 0 ? Math.log(x - v.h) / Math.log(b) + v.c : NaN : x => Math.pow(b, x - v.h) + v.c, ox, oy, sc, W, css('--line'), 1.5));
      const a = Math.abs(v.a - 1) < 0.05 ? 1.05 : v.a; plot(ctx, v.k ? x => x - v.h > 0 ? Math.log(x - v.h) / Math.log(a) + v.c : NaN : x => Math.pow(a, x - v.h) + v.c, ox, oy, sc, W, C.blue);
      const P = v.k ? [v.h + 1, v.c] : [v.h, v.c + 1]; dot(ctx, ox + P[0] * sc, oy - P[1] * sc, C.red, 8);
    },
    out: v => { const P = v.k ? [v.h + 1, v.c] : [v.h, v.c + 1];
      return RR(api, (v.k ? tr(api, 'نجعل ما داخل اللوغاريتم = 1 لأن ', 'Make the argument 1, because ', '令真数为 1，因为 ') + '$\\log_a 1=0$: $x' + sg(-v.h) + '=1$' : tr(api, 'نجعل الأس = 0 لأن ', 'Make the exponent 0, because ', '令指数为 0，因为 ') + '$a^0=1$: $x' + sg(-v.h) + '=0$') + '<br>' + tr(api, 'النقطة الثابتة', 'fixed point', '定点') + ' <b style="color:' + C.red + '">$(' + P[0] + ',' + P[1] + ')$</b>'); }
  }) };

  /* ---------- trig: any angle -> quadrant, reference angle, exact values ---------- */
  const EX = { 0: ['0', '1', '0'], 30: ['\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}', '\\frac{\\sqrt{3}}{3}'], 45: ['\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{2}}{2}', '1'], 60: ['\\frac{\\sqrt{3}}{2}', '\\frac{1}{2}', '\\sqrt{3}'], 90: ['1', '0', '\\text{—}'] };
  S.angle = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'أي زاوية: الربع، الزاوية المرجعية، الإشارة والقيمة', 'Any angle: quadrant, reference angle, sign and value', '任意角：象限、参考角、符号与数值'),
    ctrls: [{ id: 'd', label: tr(api, 'الزاوية', 'angle', '角'), min: -1080, max: 1080, step: 15, val: 480, unit: '°' }],
    draw(ctx, v, t, W, H) {
      const R = 120, cx = 200, cy = H / 2, d = ((v.d % 360) + 360) % 360, th = d * Math.PI / 180;
      const qs = [[1, -1, 'I'], [-1, -1, 'II'], [-1, 1, 'III'], [1, 1, 'IV']]; qs.forEach(([sx, sy, nm], i) => { ctx.fillStyle = i === Math.floor(d / 90) && d % 90 ? 'rgba(201,162,74,.18)' : 'transparent'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, -i * Math.PI / 2, -(i + 1) * Math.PI / 2, true); ctx.fill(); txt(ctx, nm + ' ' + ['ALL', 'sin', 'tan', 'cos'][i], cx + sx * 95, cy + sy * 95, css('--muted'), 13, 'center'); });
      seg(ctx, cx - R - 20, cy, cx + R + 20, cy, css('--ink'), 1.5); seg(ctx, cx, cy - R - 20, cx, cy + R + 20, css('--ink'), 1.5);
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      // the rotation itself (spiral for several turns)
      ctx.strokeStyle = C.violet; ctx.lineWidth = 2; ctx.beginPath(); const tot = v.d * Math.PI / 180, n = Math.max(2, Math.abs(Math.round(tot * 20)));
      for (let i = 0; i <= n; i++) { const a = tot * i / n, rr = 22 + 10 * Math.abs(a) / (2 * Math.PI); const x = cx + rr * Math.cos(a), y = cy - rr * Math.sin(a); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      const px = cx + R * Math.cos(th), py = cy - R * Math.sin(th);
      seg(ctx, cx, cy, px, py, C.red, 3.5); seg(ctx, px, cy, px, py, C.blue, 2.5); seg(ctx, cx, cy, px, cy, C.green, 2.5); dot(ctx, px, py, C.red, 7);
      // reference angle
      const r0 = d <= 90 ? 0 : d <= 180 ? Math.PI : d <= 270 ? Math.PI : 2 * Math.PI; ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 46, -Math.min(r0, th), -Math.max(r0, th), true); ctx.stroke();
      // sine graph to the right
      const gx = 360, sx = (W - gx - 20) / 360, gy = cy, A = 60; seg(ctx, gx, gy, W - 10, gy, css('--line'), 1);
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 0; x <= 360; x += 2) { const X = gx + x * sx, Y = gy - Math.sin(x * Math.PI / 180) * A; x ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke();
      ctx.strokeStyle = C.green; ctx.setLineDash([4, 4]); ctx.beginPath(); for (let x = 0; x <= 360; x += 2) { const X = gx + x * sx, Y = gy - Math.cos(x * Math.PI / 180) * A; x ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); ctx.setLineDash([]);
      dot(ctx, gx + d * sx, gy - Math.sin(th) * A, C.red, 6); txt(ctx, 'sin', W - 40, gy - A - 6, C.blue, 12); txt(ctx, 'cos', W - 40, gy + A + 16, C.green, 12);
    },
    out: v => { const d = ((v.d % 360) + 360) % 360, k = Math.round((v.d - d) / 360), q = d % 90 === 0 ? -1 : Math.floor(d / 90);
      const ref = d <= 90 ? d : d <= 180 ? 180 - d : d <= 270 ? d - 180 : 360 - d;
      const sS = Math.sign(Math.round(Math.sin(d * Math.PI / 180) * 1e9)), sC = Math.sign(Math.round(Math.cos(d * Math.PI / 180) * 1e9));
      const val = (i, s) => { const e = EX[ref]; if (!e) return fx([Math.sin, Math.cos, Math.tan][i](d * Math.PI / 180), 4); if (e[i] === '\\text{—}' && i === 2) return tr(api, 'غير معرّف', 'undefined', '不存在'); if (e[i] === '0') return '0'; return (s < 0 ? '-' : '') + e[i]; };
      return RR(api, '$' + v.d + '°=' + d + '°' + (k ? (k > 0 ? '+' : '') + k + '\\times 360°' : '') + '$<br>' + (q < 0 ? tr(api, 'على أحد المحاور', 'on an axis', '在坐标轴上') : QN(api)[q]) + ' · ' + tr(api, 'المرجعية', 'reference', '参考角') + ' $' + ref + '°$<br><span style="color:' + C.blue + '">$\\sin=' + val(0, sS) + '$</span><br><span style="color:' + C.green + '">$\\cos=' + val(1, sC) + '$</span><br>$\\tan=' + (sC === 0 ? tr(api, 'غير معرّف', 'undefined', '不存在') : val(2, sS * sC)) + '$'); }
  }) };

  /* ---------- trig: y = A sin(ωx + φ) + B ---------- */
  S.sinus = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'رسم y = A sin(ωx + φ) + B: السعة والدورة والإزاحة', 'y = A sin(ωx + φ) + B: amplitude, period, shift', '函数 y=Asin(ωx+φ)+B 的图像'),
    ctrls: [{ id: 'A', label: 'A', min: -3, max: 3, step: 0.5, val: 2 }, { id: 'w', label: 'ω', min: 0.5, max: 4, step: 0.5, val: 2 }, { id: 'p', label: 'φ (×π/6)', min: -6, max: 6, val: 2 }, { id: 'B', label: 'B', min: -2, max: 2, step: 0.5, val: 0 }, { id: 'f', type: 'select', label: tr(api, 'الدالة', 'Function', '函数'), opts: ['sin', 'cos'] }],
    draw(ctx, v, t, W, H) {
      const sc = 34, ox = 60, oy = H / 2; grid(ctx, W, H, ox, oy, sc, { labels: false });
      const g = v.f ? Math.cos : Math.sin, phi = v.p * Math.PI / 6;
      plot(ctx, x => g(x), ox, oy, sc, W, css('--muted'), 1.5);
      plot(ctx, x => v.A * g(v.w * x + phi) + v.B, ox, oy, sc, W, C.red, 3);
      const T = 2 * Math.PI / v.w, x0 = -phi / v.w; seg(ctx, ox + x0 * sc, oy + 8, ox + (x0 + T) * sc, oy + 8, C.gold, 4);
      seg(ctx, 0, oy - (Math.abs(v.A) + v.B) * sc, W, oy - (Math.abs(v.A) + v.B) * sc, C.green, 1.2, true); seg(ctx, 0, oy - (v.B - Math.abs(v.A)) * sc, W, oy - (v.B - Math.abs(v.A)) * sc, C.green, 1.2, true);
      ['π', '2π', '3π', '4π'].forEach((s, i) => txt(ctx, s, ox + (i + 1) * Math.PI * sc, oy + 22, css('--muted'), 12, 'center'));
    },
    out: v => { const T = piF(4, 2 * v.w); const pf = v.p === 0 ? '' : (v.p > 0 ? '+' : '') + piF(v.p, 6);
      return RR(api, '$y=' + fx(v.A) + '\\' + (v.f ? 'cos' : 'sin') + '(' + fx(v.w) + 'x' + pf + ')' + (v.B ? sg(v.B) : '') + '$<br>' + tr(api, 'الدورة', 'period', '周期') + ' $T=\\frac{2\\pi}{|\\omega|}=' + T + '$<br>' + tr(api, 'العظمى', 'max', '最大值') + ' $|A|+B=' + fx(Math.abs(v.A) + v.B) + '$, ' + tr(api, 'الصغرى', 'min', '最小值') + ' $-|A|+B=' + fx(v.B - Math.abs(v.A)) + '$<br>' + tr(api, 'الإزاحة الأفقية', 'horizontal shift', '水平平移') + ' $\\frac{\\varphi}{\\omega}$ ' + tr(api, '(نحو اليسار إذا φ>0)', '(left when φ > 0)', '（φ>0 向左）') + '<br><span style="color:' + C.gold + '">━</span> ' + tr(api, 'طول دورة كاملة', 'one full period', '一个周期')); }
  }) };

  /* ---------- trig identities: a sin x + b cos x ---------- */
  S.auxangle = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'دمج a sin x + b cos x في جيب واحد', 'Combine a sin x + b cos x into one sine', '辅助角公式 asinx+bcosx'),
    ctrls: [{ id: 'a', label: 'a', min: -4, max: 4, step: 0.5, val: 3 }, { id: 'b', label: 'b', min: -4, max: 4, step: 0.5, val: 4 }],
    draw(ctx, v, t, W, H) {
      const sc = 26, ox = 40, oy = H / 2; grid(ctx, W, H, ox, oy, sc, { labels: false }); const R = Math.hypot(v.a, v.b);
      plot(ctx, x => v.a * Math.sin(x), ox, oy, sc, W, C.blue, 1.5); plot(ctx, x => v.b * Math.cos(x), ox, oy, sc, W, C.green, 1.5);
      plot(ctx, x => v.a * Math.sin(x) + v.b * Math.cos(x), ox, oy, sc, W, C.red, 3.5);
      seg(ctx, 0, oy - R * sc, W, oy - R * sc, C.gold, 1.5, true); seg(ctx, 0, oy + R * sc, W, oy + R * sc, C.gold, 1.5, true);
      // right triangle a, b, R
      const tx0 = W - 130, ty0 = H - 30, s = 16; ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx0, ty0); ctx.lineTo(tx0 + Math.abs(v.a) * s, ty0); ctx.lineTo(tx0 + Math.abs(v.a) * s, ty0 - Math.abs(v.b) * s); ctx.closePath(); ctx.stroke();
      txt(ctx, '|a|', tx0 + Math.abs(v.a) * s / 2 - 8, ty0 + 14, C.blue, 12); txt(ctx, '|b|', tx0 + Math.abs(v.a) * s + 4, ty0 - Math.abs(v.b) * s / 2, C.green, 12); txt(ctx, 'R', tx0 + Math.abs(v.a) * s / 2 - 18, ty0 - Math.abs(v.b) * s / 2 - 4, C.red, 13);
    },
    out: v => { const R = Math.hypot(v.a, v.b), r2 = v.a * v.a + v.b * v.b, rt = Number.isInteger(R) ? '' + R : '\\sqrt{' + fx(r2) + '}';
      return RR(api, '$y=' + fx(v.a) + '\\sin x' + sg(v.b) + '\\cos x$<br>$=R\\sin(x+\\varphi),\\ R=\\sqrt{a^2+b^2}=' + rt + '$<br>$\\tan\\varphi=\\frac{b}{a}$<br>max $=' + rt + '$, min $=-' + rt + '$<br><span style="color:' + C.blue + '">a sin x</span> + <span style="color:' + C.green + '">b cos x</span> = <span style="color:' + C.red + '">R sin(x+φ)</span>'); }
  }) };

  /* ---------- trig identities: difference formula on the unit circle ---------- */
  S.sumangle = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'cos(α − β) على دائرة الوحدة', 'cos(α − β) on the unit circle', '单位圆上的两角差余弦'),
    ctrls: [{ id: 'a', label: 'α', min: 0, max: 360, step: 5, val: 75, unit: '°' }, { id: 'b', label: 'β', min: 0, max: 360, step: 5, val: 30, unit: '°' }],
    draw(ctx, v, t, W, H) {
      const R = 130, cx = W / 2 - 80, cy = H / 2, a = v.a * Math.PI / 180, b = v.b * Math.PI / 180;
      seg(ctx, cx - R - 20, cy, cx + R + 20, cy, css('--line'), 1); seg(ctx, cx, cy - R - 20, cx, cy + R + 20, css('--line'), 1);
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      const A = [cx + R * Math.cos(a), cy - R * Math.sin(a)], B = [cx + R * Math.cos(b), cy - R * Math.sin(b)];
      arrow(ctx, cx, cy, ...A, C.red, 3, 'α'); arrow(ctx, cx, cy, ...B, C.blue, 3, 'β'); seg(ctx, ...A, ...B, C.gold, 2, true);
      ctx.strokeStyle = C.green; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 40, -Math.max(a, b), -Math.min(a, b)); ctx.stroke();
      txt(ctx, '(cos α, sin α)', A[0] + 8, A[1] - 6, C.red, 12); txt(ctx, '(cos β, sin β)', B[0] + 8, B[1] + 14, C.blue, 12);
    },
    out: v => { const a = v.a * Math.PI / 180, b = v.b * Math.PI / 180;
      return RR(api, '$\\cos(\\alpha-\\beta)=\\cos\\alpha\\cos\\beta+\\sin\\alpha\\sin\\beta$<br>' + tr(api, 'وهو الضرب القياسي للمتجهين:', 'It is the dot product of the two unit vectors:', '即两个单位向量的数量积：') + '<br>$' + fx(Math.cos(a), 3) + '\\cdot' + fx(Math.cos(b), 3) + '+' + fx(Math.sin(a), 3) + '\\cdot' + fx(Math.sin(b), 3) + '=' + fx(Math.cos(a - b), 3) + '$<br>$\\cos(' + (v.a - v.b) + '°)=' + fx(Math.cos(a - b), 3) + '$<br>$\\sin 2\\alpha=' + fx(Math.sin(2 * a), 3) + '$, $\\cos 2\\alpha=' + fx(Math.cos(2 * a), 3) + '$'); }
  }) };

  /* ---------- lines: slope, inclination, intercepts ---------- */
  S.slope = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'الميل وزاوية الميل والمقاطع من نقطتين', 'Slope, inclination and intercepts from two points', '两点确定直线：斜率、倾斜角、截距'),
    ctrls: [{ id: 'x1', label: 'x₁', min: -6, max: 6, val: -2 }, { id: 'y1', label: 'y₁', min: -5, max: 5, val: -1 }, { id: 'x2', label: 'x₂', min: -6, max: 6, val: 3 }, { id: 'y2', label: 'y₂', min: -5, max: 5, val: 2 }],
    draw(ctx, v, t, W, H) {
      const sc = 28, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc); const P = (x, y) => [ox + x * sc, oy - y * sc];
      if (v.x1 === v.x2) { seg(ctx, ox + v.x1 * sc, 0, ox + v.x1 * sc, H, C.red, 3); }
      else { const k = (v.y2 - v.y1) / (v.x2 - v.x1); plot(ctx, x => v.y1 + k * (x - v.x1), ox, oy, sc, W, C.red, 3);
        seg(ctx, ...P(v.x1, v.y1), ...P(v.x2, v.y1), C.blue, 2, true); seg(ctx, ...P(v.x2, v.y1), ...P(v.x2, v.y2), C.green, 2, true);
        if (k !== 0) { const xi = v.x1 - v.y1 / k, th = Math.atan(k), ang = th < 0 ? th + Math.PI : th; ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(...P(xi, 0), 26, 0, -ang, true); ctx.stroke(); dot(ctx, ...P(xi, 0), C.gold, 5); }
        dot(ctx, ...P(0, v.y1 - k * v.x1), C.violet, 5); }
      dot(ctx, ...P(v.x1, v.y1), C.red); dot(ctx, ...P(v.x2, v.y2), C.red); txt(ctx, 'A', P(v.x1, v.y1)[0] - 16, P(v.x1, v.y1)[1] - 6, C.red, 15); txt(ctx, 'B', P(v.x2, v.y2)[0] + 8, P(v.x2, v.y2)[1] - 6, C.red, 15);
    },
    out: v => { if (v.x1 === v.x2) return RR(api, tr(api, 'مستقيم رأسي: زاوية الميل 90° والميل غير موجود', 'Vertical line: inclination 90°, slope does not exist', '竖直直线：倾斜角 90°，斜率不存在') + '<br>$x=' + v.x1 + '$');
      const dy = v.y2 - v.y1, dx = v.x2 - v.x1, k = dy / dx, th = Math.atan(k) * 180 / Math.PI, ang = th < 0 ? th + 180 : th, b = v.y1 - k * v.x1;
      // general form: dy x - dx y + (dx*y1 - dy*x1) = 0
      return RR(api, '$k=\\frac{y_2-y_1}{x_2-x_1}=\\frac{' + dy + '}{' + dx + '}=' + fx(k) + '$<br><span style="color:' + C.gold + '">$\\theta=' + fx(ang, 1) + '°$</span> (' + tr(api, 'k = tan θ', 'k = tan θ', 'k=tanθ') + ')<br>$' + nlin(dy, -dx, dx * v.y1 - dy * v.x1) + '$<br><span style="color:' + C.violet + '">' + tr(api, 'المقطع الصادي', 'y‑intercept', 'y 轴截距') + ' $b=' + fx(b) + '$</span>' + (k ? '<br>' + tr(api, 'المقطع السيني', 'x‑intercept', 'x 轴截距') + ' $' + fx(-b / k) + '$' : '')); }
  }) };

  /* ---------- lines: two lines — parallel, perpendicular, intersection ---------- */
  S.twolines = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'مستقيمان: متوازيان أم متعامدان أم متقاطعان؟', 'Two lines: parallel, perpendicular or intersecting?', '两直线：平行、垂直还是相交？'),
    ctrls: [{ id: 'a1', label: 'A₁', min: -4, max: 4, val: 1 }, { id: 'b1', label: 'B₁', min: -4, max: 4, val: 2 }, { id: 'c1', label: 'C₁', min: -6, max: 6, val: -2 }, { id: 'a2', label: 'A₂', min: -4, max: 4, val: 2 }, { id: 'b2', label: 'B₂', min: -4, max: 4, val: -1 }, { id: 'c2', label: 'C₂', min: -6, max: 6, val: 1 }],
    draw(ctx, v, t, W, H) {
      const sc = 30, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc);
      const dr = (a, b, c, col) => { if (!a && !b) return; if (b) plot(ctx, x => -(a * x + c) / b, ox, oy, sc, W, col, 3); else seg(ctx, ox - c / a * sc, 0, ox - c / a * sc, H, col, 3); };
      dr(v.a1, v.b1, v.c1, C.red); dr(v.a2, v.b2, v.c2, C.blue);
      const D = v.a1 * v.b2 - v.a2 * v.b1; if (D) { const x = (v.b1 * v.c2 - v.b2 * v.c1) / D, y = (v.a2 * v.c1 - v.a1 * v.c2) / D; dot(ctx, ox + x * sc, oy - y * sc, C.gold, 7); }
    },
    out: v => { const D = v.a1 * v.b2 - v.a2 * v.b1, P = v.a1 * v.a2 + v.b1 * v.b2;
      let s = '<span style="color:' + C.red + '">$' + lin(v.a1, v.b1, v.c1) + '$</span><br><span style="color:' + C.blue + '">$' + lin(v.a2, v.b2, v.c2) + '$</span><br>$A_1B_2-A_2B_1=' + D + '$<br>$A_1A_2+B_1B_2=' + P + '$<br>';
      if (!D) s += '<b>' + ((v.a1 * v.c2 - v.a2 * v.c1) || (v.b1 * v.c2 - v.b2 * v.c1) ? tr(api, 'متوازيان (لا تقاطع)', 'parallel (no intersection)', '平行') : tr(api, 'منطبقان', 'coincident', '重合')) + '</b>';
      else { const x = (v.b1 * v.c2 - v.b2 * v.c1) / D, y = (v.a2 * v.c1 - v.a1 * v.c2) / D; s += '<b>' + (P === 0 ? tr(api, 'متعامدان', 'perpendicular', '垂直') : tr(api, 'متقاطعان', 'intersecting', '相交')) + '</b> ' + tr(api, 'في', 'at', '交于') + ' $(' + fx(x) + ',' + fx(y) + ')$'; }
      return RR(api, s); }
  }) };

  /* ---------- lines: point-to-line distance, foot, reflection ---------- */
  S.pldist = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'بعد نقطة عن مستقيم، وموقع العمود، والنقطة المنعكسة', 'Point‑to‑line distance, foot of the perpendicular, mirror point', '点到直线的距离、垂足与对称点'),
    ctrls: [{ id: 'A', label: 'A', min: -4, max: 4, val: 3 }, { id: 'B', label: 'B', min: -4, max: 4, val: 4 }, { id: 'C', label: 'C', min: -10, max: 10, val: -5 }, { id: 'x', label: 'x₀', min: -6, max: 6, val: 4 }, { id: 'y', label: 'y₀', min: -5, max: 5, val: 3 }],
    draw(ctx, v, t, W, H) {
      const sc = 28, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc); const P = (x, y) => [ox + x * sc, oy - y * sc];
      if (!v.A && !v.B) return; if (v.B) plot(ctx, x => -(v.A * x + v.C) / v.B, ox, oy, sc, W, C.blue, 3); else seg(ctx, ox - v.C / v.A * sc, 0, ox - v.C / v.A * sc, H, C.blue, 3);
      const n2 = v.A * v.A + v.B * v.B, val = v.A * v.x + v.B * v.y + v.C, fx0 = v.x - v.A * val / n2, fy0 = v.y - v.B * val / n2;
      seg(ctx, ...P(v.x, v.y), ...P(2 * fx0 - v.x, 2 * fy0 - v.y), C.gold, 2, true); dot(ctx, ...P(fx0, fy0), C.green, 5); dot(ctx, ...P(2 * fx0 - v.x, 2 * fy0 - v.y), C.violet, 6); dot(ctx, ...P(v.x, v.y), C.red, 7);
      txt(ctx, 'P', P(v.x, v.y)[0] + 8, P(v.x, v.y)[1] - 8, C.red, 15); txt(ctx, "P'", P(2 * fx0 - v.x, 2 * fy0 - v.y)[0] + 8, P(2 * fx0 - v.x, 2 * fy0 - v.y)[1] - 8, C.violet, 15);
    },
    out: v => { if (!v.A && !v.B) return RR(api, tr(api, 'A و B لا يكونان صفرًا معًا', 'A and B cannot both be 0', 'A、B 不同时为 0'));
      const n2 = v.A * v.A + v.B * v.B, val = v.A * v.x + v.B * v.y + v.C, fx0 = v.x - v.A * val / n2, fy0 = v.y - v.B * val / n2;
      return RR(api, '$' + lin(v.A, v.B, v.C) + '$, $P(' + v.x + ',' + v.y + ')$<br>$d=\\frac{|Ax_0+By_0+C|}{\\sqrt{A^2+B^2}}=\\frac{' + Math.abs(val) + '}{\\sqrt{' + n2 + '}}=' + fx(Math.abs(val) / Math.sqrt(n2)) + '$<br><span style="color:' + C.green + '">' + tr(api, 'موقع العمود', 'foot', '垂足') + ' $(' + fx(fx0) + ',' + fx(fy0) + ')$</span><br><span style="color:' + C.violet + '">' + tr(api, 'المنعكسة', 'mirror', '对称点') + " $P'(" + fx(2 * fx0 - v.x) + ',' + fx(2 * fy0 - v.y) + ')$</span><br>' + tr(api, 'المستقيم هو العمود المنصّف للقطعة PP′.', "The line is the perpendicular bisector of PP′.", '直线是 PP′ 的垂直平分线。')); }
  }) };

  /* ---------- circles: general form -> centre and radius ---------- */
  S.circlegen = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'الصورة العامة للدائرة: أكمل المربع', 'General form of a circle: complete the square', '圆的一般方程：配方'),
    ctrls: [{ id: 'D', label: 'D', min: -8, max: 8, val: -2 }, { id: 'E', label: 'E', min: -8, max: 8, val: 4 }, { id: 'F', label: 'F', min: -12, max: 12, val: -4 }],
    draw(ctx, v, t, W, H) {
      const sc = 28, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc); const a = -v.D / 2, b = -v.E / 2, r2 = (v.D * v.D + v.E * v.E - 4 * v.F) / 4;
      dot(ctx, ox + a * sc, oy - b * sc, C.red, 6);
      if (r2 > 0) { const r = Math.sqrt(r2); ctx.strokeStyle = C.blue; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ox + a * sc, oy - b * sc, r * sc, 0, 7); ctx.stroke(); seg(ctx, ox + a * sc, oy - b * sc, ox + (a + r) * sc, oy - b * sc, C.gold, 2.5); txt(ctx, 'r', ox + (a + r / 2) * sc, oy - b * sc - 6, C.gold, 15); }
    },
    out: v => { const a = -v.D / 2, b = -v.E / 2, q = v.D * v.D + v.E * v.E - 4 * v.F;
      const sq = (n, s) => n ? '(' + s + sg(-n) + ')^2' : s + '^2';
      return RR(api, '$x^2+y^2' + (v.D ? sg(v.D) + 'x' : '') + (v.E ? sg(v.E) + 'y' : '') + (v.F ? sg(v.F) : '') + '=0$<br>$' + sq(a, 'x') + '+' + sq(b, 'y') + '=\\frac{D^2+E^2-4F}{4}=' + fx(q / 4) + '$<br>$D^2+E^2-4F=' + q + '$<br><b>' + (q > 0 ? tr(api, 'دائرة', 'a circle', '表示圆') + '</b>: ' + tr(api, 'المركز', 'centre', '圆心') + ' $(' + fx(a) + ',' + fx(b) + ')$, $r=' + fx(Math.sqrt(q / 4)) + '$' : q === 0 ? tr(api, 'نقطة واحدة فقط', 'a single point', '一个点') + '</b>' : tr(api, 'لا تمثل شيئًا (لا دائرة)', 'nothing (not a circle)', '不表示任何图形') + '</b>')); }
  }) };

  /* ---------- circles: line-circle chord, two circles ---------- */
  S.chord = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'طول الوتر: نصف الوتر² + d² = r²', 'Chord length: (half chord)² + d² = r²', '弦长：半弦² + d² = r²'),
    ctrls: [{ id: 'a', label: tr(api, 'مركز a', 'centre a', '圆心 a'), min: -4, max: 4, val: 1 }, { id: 'b', label: tr(api, 'مركز b', 'centre b', '圆心 b'), min: -4, max: 4, val: 0 }, { id: 'r', label: 'r', min: 1, max: 5, step: 0.5, val: 3 }, { id: 'k', label: 'k', min: -3, max: 3, step: 0.25, val: 1 }, { id: 'm', label: 'm', min: -6, max: 6, step: 0.5, val: 1 }],
    draw(ctx, v, t, W, H) {
      const sc = 30, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc); const P = (x, y) => [ox + x * sc, oy - y * sc];
      ctx.strokeStyle = C.blue; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(...P(v.a, v.b), v.r * sc, 0, 7); ctx.stroke(); dot(ctx, ...P(v.a, v.b), C.blue, 5);
      plot(ctx, x => v.k * x + v.m, ox, oy, sc, W, C.red, 2.5);
      const n2 = v.k * v.k + 1, val = v.k * v.a - v.b + v.m, fx0 = v.a - v.k * val / n2, fy0 = v.b + val / n2, d = Math.abs(val) / Math.sqrt(n2);
      seg(ctx, ...P(v.a, v.b), ...P(fx0, fy0), C.gold, 2.5, true); txt(ctx, 'd', (P(v.a, v.b)[0] + P(fx0, fy0)[0]) / 2 + 6, (P(v.a, v.b)[1] + P(fx0, fy0)[1]) / 2, C.gold, 15);
      if (d < v.r) { const hl = Math.sqrt(v.r * v.r - d * d), ux = 1 / Math.sqrt(n2), uy = v.k / Math.sqrt(n2); const E1 = [fx0 + ux * hl, fy0 + uy * hl], E2 = [fx0 - ux * hl, fy0 - uy * hl];
        seg(ctx, ...P(...E1), ...P(...E2), C.green, 5); dot(ctx, ...P(...E1), C.green, 5); dot(ctx, ...P(...E2), C.green, 5); seg(ctx, ...P(v.a, v.b), ...P(...E1), C.violet, 1.5, true); }
    },
    out: v => { const n2 = v.k * v.k + 1, d = Math.abs(v.k * v.a - v.b + v.m) / Math.sqrt(n2), rel = Math.abs(d - v.r) < 1e-9 ? tr(api, 'مماس', 'tangent', '相切') : d < v.r ? tr(api, 'قاطع', 'secant', '相交') : tr(api, 'لا يلتقيان', 'apart', '相离');
      return RR(api, '$d=' + fx(d) + '$, $r=' + fx(v.r) + '$ → <b>' + rel + '</b>' + (d < v.r ? '<br><span style="color:' + C.green + '">' + tr(api, 'الوتر', 'chord', '弦长') + ' $=2\\sqrt{r^2-d^2}=' + fx(2 * Math.sqrt(v.r * v.r - d * d)) + '$</span>' : '') + '<br>' + tr(api, 'المثلث القائم: نصف الوتر، d، ونصف القطر هو الوتر.', 'Right triangle: half‑chord, d, and r as hypotenuse.', '半弦、d、r 构成直角三角形。')); }
  }) };

  S.circles2 = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'دائرتان: المسافة بين المركزين مقابل r₁ ± r₂', 'Two circles: centre distance vs r₁ ± r₂', '两圆位置关系：圆心距与 r₁±r₂'),
    ctrls: [{ id: 'r1', label: 'r₁', min: 0.5, max: 5, step: 0.5, val: 2 }, { id: 'x', label: tr(api, 'المركز الثاني x', 'second centre x', '第二圆心 x'), min: -6, max: 6, step: 0.5, val: 3 }, { id: 'y', label: tr(api, 'المركز الثاني y', 'second centre y', '第二圆心 y'), min: -4, max: 4, step: 0.5, val: 4 }, { id: 'r2', label: 'r₂', min: 0.5, max: 8, step: 0.5, val: 3 }],
    draw(ctx, v, t, W, H) {
      const sc = 22, ox = W / 2 - 40, oy = H / 2; grid(ctx, W, H, ox, oy, sc, { labels: false }); const P = (x, y) => [ox + x * sc, oy - y * sc];
      ctx.lineWidth = 3; ctx.strokeStyle = C.blue; ctx.beginPath(); ctx.arc(ox, oy, v.r1 * sc, 0, 7); ctx.stroke(); ctx.strokeStyle = C.red; ctx.beginPath(); ctx.arc(...P(v.x, v.y), v.r2 * sc, 0, 7); ctx.stroke();
      seg(ctx, ox, oy, ...P(v.x, v.y), C.gold, 2, true); dot(ctx, ox, oy, C.blue, 5); dot(ctx, ...P(v.x, v.y), C.red, 5);
    },
    out: v => { const d = Math.hypot(v.x, v.y), s = v.r1 + v.r2, df = Math.abs(v.r1 - v.r2), e = 1e-9;
      const rel = Math.abs(d - s) < e ? tr(api, 'تماس خارجي (d = r₁ + r₂)', 'externally tangent (d = r₁ + r₂)', '外切') : d > s ? tr(api, 'متباعدتان (d > r₁ + r₂)', 'separate (d > r₁ + r₂)', '外离') : Math.abs(d - df) < e ? tr(api, 'تماس داخلي (d = |r₁ − r₂|)', 'internally tangent (d = |r₁ − r₂|)', '内切') : d < df ? tr(api, 'إحداهما داخل الأخرى', 'one inside the other', '内含') : tr(api, 'متقاطعتان', 'intersecting', '相交');
      return RR(api, '$d=' + fx(d) + '$<br>$r_1+r_2=' + fx(s) + '$, $|r_1-r_2|=' + fx(df) + '$<br><b>' + rel + '</b>'); }
  }) };

  /* ---------- conics: focal-distance property ---------- */
  S.focal = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'التعريف البؤري: مجموع المسافتين (ناقص) أو فرقهما (زائد)', 'Focal definition: sum of distances (ellipse) or difference (hyperbola)', '定义：到两焦点距离之和（椭圆）或之差（双曲线）'), anim: true,
    ctrls: [{ id: 'k', type: 'select', label: tr(api, 'النوع', 'Type', '类型'), opts: [tr(api, 'قطع ناقص', 'Ellipse', '椭圆'), tr(api, 'قطع زائد', 'Hyperbola', '双曲线')] }, { id: 'a', label: 'a', min: 1, max: 5, step: 0.5, val: 4 }, { id: 'b', label: 'b', min: 1, max: 4, step: 0.5, val: 3 }],
    draw(ctx, v, t, W, H) {
      const sc = 30, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc); const P = (x, y) => [ox + x * sc, oy - y * sc];
      const a = v.k === 0 ? Math.max(v.a, v.b + 0.5) : v.a, b = v.b, c = v.k === 0 ? Math.sqrt(a * a - b * b) : Math.hypot(a, b);
      ctx.strokeStyle = C.blue; ctx.lineWidth = 3;
      if (v.k === 0) { ctx.beginPath(); ctx.ellipse(ox, oy, a * sc, b * sc, 0, 0, 7); ctx.stroke(); }
      else { [1, -1].forEach(s => { ctx.beginPath(); for (let i = -60; i <= 60; i++) { const u = i / 30, X = P(s * a * Math.cosh(u), b * Math.sinh(u)); i === -60 ? ctx.moveTo(...X) : ctx.lineTo(...X); } ctx.stroke(); }); plot(ctx, x => b / a * x, ox, oy, sc, W, css('--muted'), 1); plot(ctx, x => -b / a * x, ox, oy, sc, W, css('--muted'), 1); }
      const u = t * 0.6, Q = v.k === 0 ? [a * Math.cos(u), b * Math.sin(u)] : [a * Math.cosh(Math.sin(u) * 1.6), b * Math.sinh(Math.sin(u) * 1.6)];
      seg(ctx, ...P(-c, 0), ...P(...Q), C.red, 2.5); seg(ctx, ...P(c, 0), ...P(...Q), C.green, 2.5);
      dot(ctx, ...P(-c, 0), C.red, 6); dot(ctx, ...P(c, 0), C.green, 6); dot(ctx, ...P(...Q), C.gold, 7);
      txt(ctx, 'F₁', P(-c, 0)[0] - 8, P(-c, 0)[1] + 20, C.red, 14); txt(ctx, 'F₂', P(c, 0)[0] - 8, P(c, 0)[1] + 20, C.green, 14);
      v._q = Q; v._c = c; v._a = a;
    },
    out: v => { const Q = v._q || [0, 0], c = v._c || 0, a = v._a || v.a, d1 = Math.hypot(Q[0] + c, Q[1]), d2 = Math.hypot(Q[0] - c, Q[1]);
      return RR(api, '<span style="color:' + C.red + '">$|PF_1|=' + fx(d1, 2) + '$</span> <span style="color:' + C.green + '">$|PF_2|=' + fx(d2, 2) + '$</span><br>' + (v.k === 0 ? '$|PF_1|+|PF_2|=' + fx(d1 + d2, 2) + '=2a$<br>$c^2=a^2-b^2$, $c=' + fx(c) + '$, $e=\\frac{c}{a}=' + fx(c / a) + '<1$' : '$||PF_1|-|PF_2||=' + fx(Math.abs(d1 - d2), 2) + '=2a$<br>$c^2=a^2+b^2$, $c=' + fx(c) + '$, $e=\\frac{c}{a}=' + fx(c / a) + '>1$')); }
  }) };

  S.parafocus = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'القطع المكافئ: البعد عن البؤرة = البعد عن الدليل', 'Parabola: distance to focus = distance to directrix', '抛物线：到焦点距离 = 到准线距离'), anim: true,
    ctrls: [{ id: 'f', type: 'select', label: tr(api, 'الصورة', 'Form', '形式'), opts: ['y² = 2px', 'y² = −2px', 'x² = 2py', 'x² = −2py'] }, { id: 'p', label: 'p', min: 0.5, max: 4, step: 0.5, val: 2 }],
    draw(ctx, v, t, W, H) {
      const sc = 30, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc); const p = v.p, s = v.f % 2 ? -1 : 1, hor = v.f < 2;
      const M = (x, y) => hor ? [ox + x * sc, oy - y * sc] : [ox + y * sc, oy - x * sc];      // swap for x² forms
      ctx.strokeStyle = C.blue; ctx.lineWidth = 3; ctx.beginPath(); for (let i = -80; i <= 80; i++) { const y = i / 12, x = s * y * y / (2 * p), Pt = M(x, y); i === -80 ? ctx.moveTo(...Pt) : ctx.lineTo(...Pt); } ctx.stroke();
      const F = M(s * p / 2, 0); dot(ctx, ...F, C.red, 6);
      const d1 = M(-s * p / 2, -20), d2 = M(-s * p / 2, 20); seg(ctx, ...d1, ...d2, C.green, 2.5);
      const y = 3.5 * Math.sin(t * 0.7), x = s * y * y / (2 * p), Q = M(x, y), Dp = M(-s * p / 2, y);
      seg(ctx, ...Q, ...F, C.red, 2); seg(ctx, ...Q, ...Dp, C.green, 2, true); dot(ctx, ...Q, C.gold, 7); v._d = Math.abs(x + s * p / 2);
    },
    out: v => { const p = v.p, s = v.f % 2 ? -1 : 1, hor = v.f < 2, fz = fx(p / 2);
      const F = hor ? '(' + (s < 0 ? '-' : '') + fz + ',0)' : '(0,' + (s < 0 ? '-' : '') + fz + ')', D = (hor ? 'x=' : 'y=') + (s < 0 ? '' : '-') + fz;
      return RR(api, '$' + (hor ? 'y^2=' : 'x^2=') + (s < 0 ? '-' : '') + fx(2 * p) + (hor ? 'x' : 'y') + '$, $2p=' + fx(2 * p) + '$<br><span style="color:' + C.red + '">' + tr(api, 'البؤرة', 'focus', '焦点') + ' $' + F + '$</span><br><span style="color:' + C.green + '">' + tr(api, 'الدليل', 'directrix', '准线') + ' $' + D + '$</span><br>$|PF|=d=' + fx(v._d || 0, 2) + '$<br>' + tr(api, 'البؤرة = ربع معامل x (أو y) من الطرف الآخر.', 'Focus distance = one quarter of the coefficient.', '焦点到顶点的距离 = 一次项系数的 1/4。')); }
  }) };

  /* ---------- sequences: index-sum property ---------- */
  S.seqprop = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'خاصية الأدلة: إذا m + n = p + q فإن aₘ + aₙ = aₚ + a_q', 'Index property: m + n = p + q ⇒ aₘ + aₙ = aₚ + a_q', '下标和性质：m+n=p+q ⇒ aₘ+aₙ=aₚ+a_q'),
    ctrls: [{ id: 'a1', label: 'a₁', min: -5, max: 5, val: 2 }, { id: 'd', label: 'd', min: -2, max: 3, step: 0.5, val: 1.5 }, { id: 'm', label: 'm', min: 1, max: 12, val: 2 }, { id: 'n', label: 'n', min: 1, max: 12, val: 10 }, { id: 'p', label: 'p', min: 1, max: 12, val: 5 }],
    draw(ctx, v, t, W, H) {
      const N = 12, a = i => v.a1 + (i - 1) * v.d, q = v.m + v.n - v.p, bw = (W - 60) / N, mx = Math.max(1, ...Array.from({ length: N }, (_, i) => Math.abs(a(i + 1)))), oy = H / 2 + 30, s2 = (H / 2 - 40) / mx;
      seg(ctx, 30, oy, W - 20, oy, css('--ink'), 1.5);
      for (let i = 1; i <= N; i++) { const x = 34 + (i - 1) * bw, y = a(i), col = i === v.m || i === v.n ? C.red : i === v.p || i === q ? C.blue : css('--line'); ctx.fillStyle = col; ctx.fillRect(x, y >= 0 ? oy - y * s2 : oy, bw * 0.7, Math.abs(y) * s2); txt(ctx, api.N(i), x + bw * 0.35, oy + (y >= 0 ? 16 : -6), css('--muted'), 11, 'center'); }
    },
    out: v => { const a = i => v.a1 + (i - 1) * v.d, q = v.m + v.n - v.p; if (q < 1 || q > 12) return RR(api, tr(api, 'اختر p بحيث q = m + n − p بين 1 و 12', 'Choose p so that q = m + n − p is between 1 and 12', '请选择 p 使 q 在 1~12'));
      return RR(api, '$q=m+n-p=' + q + '$<br><span style="color:' + C.red + '">$a_{' + v.m + '}+a_{' + v.n + '}=' + fx(a(v.m) + a(v.n)) + '$</span><br><span style="color:' + C.blue + '">$a_{' + v.p + '}+a_{' + q + '}=' + fx(a(v.p) + a(q)) + '$</span><br>' + ((v.m + v.n) % 2 === 0 ? '$=2a_{' + (v.m + v.n) / 2 + '}$ (' + tr(api, 'الوسط الحسابي', 'middle term', '等差中项') + ')<br>' : '') + '$S_n=\\frac{n(a_1+a_n)}{2}$ ' + tr(api, 'يعتمد على الفكرة نفسها', 'uses the same idea', '同一思想')); }
  }) };

  /* ---------- sequences: recursion ---------- */
  S.recur = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'المتتابعة المعرّفة بالتكرار: احسب حدًا بعد حد', 'Recursive sequence: compute term after term', '递推数列：逐项计算'),
    ctrls: [{ id: 'a1', label: 'a₁', min: -3, max: 5, step: 0.5, val: 1 }, { id: 'm', label: 'm', min: -2, max: 3, step: 0.5, val: 2 }, { id: 'c', label: 'c', min: -3, max: 3, step: 0.5, val: 1 }],
    draw(ctx, v, t, W, H) {
      const N = 8, a = [v.a1]; for (let i = 1; i < N; i++) a.push(v.m * a[i - 1] + v.c);
      const mx = Math.max(1, ...a.map(Math.abs)), bw = (W - 60) / N, oy = H / 2, s2 = (H / 2 - 40) / mx; seg(ctx, 30, oy, W - 20, oy, css('--ink'), 1.5);
      a.forEach((y, i) => { const x = 34 + i * bw; ctx.fillStyle = i ? C.blue : C.gold; ctx.fillRect(x, y >= 0 ? oy - y * s2 : oy, bw * 0.7, Math.abs(y) * s2); txt(ctx, 'a' + (i + 1), x + bw * 0.35, oy + (y >= 0 ? 16 : -6), css('--muted'), 11, 'center'); if (i < N - 1) arrow(ctx, x + bw * 0.7, oy - 30 - (i % 2) * 14, x + bw, oy - 30 - (i % 2) * 14, css('--muted'), 1); });
    },
    out: v => { const a = [v.a1]; for (let i = 1; i < 6; i++) a.push(v.m * a[i - 1] + v.c);
      return RR(api, '$a_{n+1}=' + fx(v.m) + 'a_n' + sg(v.c) + '$<br>' + a.map((x, i) => '$a_{' + (i + 1) + '}=' + fx(x) + '$').join(', ') + '<br>' + (v.m === 1 ? tr(api, 'm = 1: متتابعة حسابية أساسها c', 'm = 1: arithmetic with d = c', 'm=1：等差数列') : v.c === 0 ? tr(api, 'c = 0: متتابعة هندسية أساسها m', 'c = 0: geometric with q = m', 'c=0：等比数列') : tr(api, 'نعوّض حدًا بعد حد بدءًا من a₁', 'substitute term by term from a₁', '从 a₁ 逐项代入'))); }
  }) };

  /* ---------- complex numbers: plane, conjugate, operations ---------- */
  S.cplxops = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'العدد المركب في المستوى: المرافق والمقياس والضرب', 'Complex plane: conjugate, modulus and product', '复平面：共轭、模与乘法'),
    ctrls: [{ id: 'a', label: 'a', min: -4, max: 4, step: 0.5, val: 2 }, { id: 'b', label: 'b', min: -4, max: 4, step: 0.5, val: 1 }, { id: 'c', label: 'c', min: -4, max: 4, step: 0.5, val: 1 }, { id: 'd', label: 'd', min: -4, max: 4, step: 0.5, val: 2 }],
    draw(ctx, v, t, W, H) {
      const sc = 26, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc); const P = (x, y) => [ox + x * sc, oy - y * sc];
      const pr = [v.a * v.c - v.b * v.d, v.a * v.d + v.b * v.c];
      arrow(ctx, ox, oy, ...P(v.a, v.b), C.blue, 3, 'z'); arrow(ctx, ox, oy, ...P(v.a, -v.b), C.violet, 2, 'z̄'); arrow(ctx, ox, oy, ...P(v.c, v.d), C.green, 2.5, 'w'); arrow(ctx, ox, oy, ...P(...pr), C.red, 3, 'zw');
      seg(ctx, ...P(v.a, v.b), ...P(v.a, -v.b), css('--muted'), 1, true);
    },
    out: v => { const pr = [v.a * v.c - v.b * v.d, v.a * v.d + v.b * v.c], n = v.c * v.c + v.d * v.d, q = v.a > 0 && v.b > 0 ? 0 : v.a < 0 && v.b > 0 ? 1 : v.a < 0 && v.b < 0 ? 2 : v.a > 0 && v.b < 0 ? 3 : -1;
      const Z = (x, y) => fx(x) + (y >= 0 ? '+' : '-') + fx(Math.abs(y)) + 'i';
      return RR(api, '<span style="color:' + C.blue + '">$z=' + Z(v.a, v.b) + '$</span> (' + (q < 0 ? tr(api, 'على محور', 'on an axis', '在坐标轴上') : QN(api)[q]) + ')<br><span style="color:' + C.violet + '">$\\bar z=' + Z(v.a, -v.b) + '$</span>, $|z|=' + fx(Math.hypot(v.a, v.b)) + '$<br><span style="color:' + C.red + '">$zw=' + Z(...pr) + '$</span><br>' + (n ? '$\\frac{z}{w}=\\frac{z\\bar w}{|w|^2}=' + Z((v.a * v.c + v.b * v.d) / n, (v.b * v.c - v.a * v.d) / n) + '$' : '') + '<br>$z\\bar z=|z|^2=' + fx(v.a * v.a + v.b * v.b) + '$'); }
  }) };

  /* ---------- vectors: parallel / perpendicular conditions ---------- */
  S.vecpar = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'شرط التوازي والتعامد: حرّك t', 'Parallel & perpendicular conditions: move t', '平行与垂直的坐标条件：拖动 t'),
    ctrls: [{ id: 'ax', label: 'a₁', min: -4, max: 4, val: 2 }, { id: 'ay', label: 'a₂', min: -4, max: 4, val: 1 }, { id: 'bx', label: tr(api, 'b₁ = t', 'b₁ = t', 'b₁ = t'), min: -6, max: 6, step: 0.5, val: 4 }, { id: 'by', label: 'b₂', min: -4, max: 4, val: 3 }],
    draw(ctx, v, t, W, H) {
      const sc = 30, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc); const P = (x, y) => [ox + x * sc, oy - y * sc];
      const cr = v.ax * v.by - v.ay * v.bx, dt = v.ax * v.bx + v.ay * v.by;
      plot(ctx, x => v.ax ? v.ay / v.ax * x : NaN, ox, oy, sc, W, css('--line'), 1);
      arrow(ctx, ox, oy, ...P(v.ax, v.ay), C.blue, 3.5, 'a'); arrow(ctx, ox, oy, ...P(v.bx, v.by), cr === 0 ? C.gold : dt === 0 ? C.green : C.red, 3.5, 'b');
    },
    out: v => { const cr = v.ax * v.by - v.ay * v.bx, dt = v.ax * v.bx + v.ay * v.by, tp = v.ay ? v.ax * v.by / v.ay : null, tq = v.ax ? -v.ay * v.by / v.ax : null;
      return RR(api, '$x_1y_2-x_2y_1=' + fx(cr) + '$' + (cr === 0 ? ' <b style="color:' + C.gold + '">∥</b>' : '') + '<br>$x_1x_2+y_1y_2=' + fx(dt) + '$' + (dt === 0 ? ' <b style="color:' + C.green + '">⊥</b>' : '') + '<br>' + (tp !== null ? tr(api, 'للتوازي', 'parallel when', '平行时') + ' $t=' + fx(tp) + '$<br>' : '') + (tq !== null ? tr(api, 'للتعامد', 'perpendicular when', '垂直时') + ' $t=' + fx(-v.ay * v.by / v.ax) + '$' : '')); }
  }) };

  /* ---------- vectors: dot product as projection ---------- */
  S.vecproj = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'الضرب القياسي = الطول × الإسقاط', 'Dot product = length × projection', '数量积 = 模 × 投影'),
    ctrls: [{ id: 'la', label: '|a|', min: 1, max: 6, step: 0.5, val: 4 }, { id: 'lb', label: '|b|', min: 1, max: 6, step: 0.5, val: 3 }, { id: 'th', label: 'θ', min: 0, max: 180, step: 15, val: 60, unit: '°' }],
    draw(ctx, v, t, W, H) {
      const sc = 40, ox = 120, oy = H - 90, th = v.th * Math.PI / 180;
      const A = [ox + v.la * sc, oy], B = [ox + v.lb * sc * Math.cos(th), oy - v.lb * sc * Math.sin(th)];
      seg(ctx, 20, oy, W - 20, oy, css('--line'), 1);
      arrow(ctx, ox, oy, ...A, C.blue, 3.5, 'a'); arrow(ctx, ox, oy, ...B, C.green, 3.5, 'b');
      seg(ctx, ...B, B[0], oy, css('--muted'), 1.5, true); seg(ctx, ox, oy + 10, B[0], oy + 10, C.red, 5);
      ctx.strokeStyle = C.gold; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(ox, oy, 30, -th, 0); ctx.stroke(); txt(ctx, 'θ', ox + 36, oy - 10, C.gold, 15);
    },
    out: v => { const c = Math.cos(v.th * Math.PI / 180), dt = v.la * v.lb * c;
      return RR(api, '$\\vec a\\cdot\\vec b=|\\vec a||\\vec b|\\cos\\theta=' + fx(v.la) + '\\cdot' + fx(v.lb) + '\\cdot' + fx(c, 3) + '=' + fx(dt) + '$<br><span style="color:' + C.red + '">' + tr(api, 'إسقاط b على a', 'projection of b on a', 'b 在 a 上的投影') + ' $=|\\vec b|\\cos\\theta=' + fx(v.lb * c) + '$</span><br>' + (v.th < 90 ? tr(api, 'زاوية حادة ⇐ الضرب موجب', 'acute angle ⇒ positive', '锐角 ⇒ 正') : v.th === 90 ? tr(api, 'زاوية قائمة ⇐ الضرب صفر', 'right angle ⇒ zero', '直角 ⇒ 零') : tr(api, 'زاوية منفرجة ⇐ الضرب سالب', 'obtuse angle ⇒ negative', '钝角 ⇒ 负')) + '<br>$\\vec a\\cdot\\vec a=|\\vec a|^2=' + fx(v.la * v.la) + '$'); }
  }) };
})();
