/* CSCA Academy — the graph of a "read the graph" question. g = {p: power, x: [symbol, unit], y: [symbol, unit], at: [x, y, text x, text y]}:
   y = y₁·(x/x₁)^p through the marked point. Always drawn left to right; the same picture in the three languages. */
(function () {
  'use strict';
  const GK = { omega: 'ω', lambda: 'λ', Delta: 'Δ', theta: 'θ', rho: 'ρ', mu: 'μ', nu: 'ν', varepsilon: 'ε', epsilon: 'ε', Phi: 'Φ', phi: 'φ', eta: 'η', alpha: 'α', beta: 'β', pi: 'π', Omega: 'Ω' };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  /* symbols like v_0, E_{km}, \Delta p → SVG text with small letters below or above the line */
  function tx(s) {
    s = String(s).replace(/\\(?:mathrm|text|vec)\s*\{([^}]*)\}/g, '$1').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2').replace(/\\([A-Za-z]+) ?/g, (m, n) => GK[n] || n);
    return s.replace(/([_^])(?:\{([^}]*)\}|(.))|([^_^]+)/g, (m, k, a, b, t) => k ? '<tspan dy="' + (k === '_' ? 4 : -6) + '" font-size="11">' + esc(a || b) + '</tspan><tspan dy="' + (k === '_' ? -4 : 6) + '">\u200b</tspan>' : esc(t));
  }
  const unit = u => u ? ' (' + String(u).replace(/\^-?(\d)/g, (m, d) => (m[1] === '-' ? '⁻' : '') + '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).replace(/\*/g, '·') + ')' : '';
  window.MEEP_GRAPH = function (g, lang) {
    const W = 340, H = 226, L = 52, B = 40, R = 18, U = 26, w = W - L - R, h = H - B - U, p = g.p;
    /* the marked point stands where the curve is easy to read */
    const fx = p > 1 ? 0.72 : p < 0 ? 0.42 : 0.62, fy = p > 1 ? 0.6 : p < 0 ? 0.5 : 0.62, X = t => L + t * w, Y = v => U + h - v * h; let d = '', on = false;
    for (let i = 0; i <= 120; i++) { const t = i / 120 * 0.98; if (p < 0 && t < 0.02) continue; const v = fy * Math.pow(t / fx, p); if (!isFinite(v) || v > 0.98) { if (p > 0) break; continue; } d += (on ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(v).toFixed(1); on = true; }
    const px = X(fx), py = Y(fy), zh = lang === 'zh', ar = lang === 'ar', al = (ar ? 'رسم بياني: ' : zh ? '图像：' : 'Graph: ') + g.y[0] + ' – ' + g.x[0];
    return '<svg class="qgraph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(al.replace(/[\\{}]/g, '')) + '" direction="ltr"><g class="gl"><path d="M' + L + ' ' + Y(0.25) + 'H' + (W - R) + 'M' + L + ' ' + Y(0.5) + 'H' + (W - R) + 'M' + L + ' ' + Y(0.75) + 'H' + (W - R) + 'M' + X(0.25) + ' ' + U + 'V' + Y(0) + 'M' + X(0.5) + ' ' + U + 'V' + Y(0) + 'M' + X(0.75) + ' ' + U + 'V' + Y(0) + '"/></g>' +
      '<path class="ga" d="M' + L + ' ' + (U - 10) + 'V' + Y(0) + 'H' + (W - 6) + 'M' + (L - 4) + ' ' + (U - 4) + 'l4 -7l4 7M' + (W - 12) + ' ' + (Y(0) - 4) + 'l7 4l-7 4"/><path class="gd" d="M' + L + ' ' + py.toFixed(1) + 'H' + px.toFixed(1) + 'V' + Y(0) + '"/><path class="gc" d="' + d + '"/><circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="4.5"/>' +
      '<text x="' + (L - 7) + '" y="' + (py + 4).toFixed(1) + '" text-anchor="end">' + tx(String(g.at[3]).replace(/\$/g, '')) + '</text><text x="' + px.toFixed(1) + '" y="' + (Y(0) + 16) + '" text-anchor="middle">' + tx(String(g.at[2]).replace(/\$/g, '')) + '</text><text x="' + (L - 6) + '" y="' + (Y(0) + 14) + '" text-anchor="end">0</text>' +
      '<text class="gn" x="' + (L + 9) + '" y="' + (U - 8) + '">' + tx(g.y[0]) + esc(unit(g.y[1])) + '</text><text class="gn" x="' + (W - 4) + '" y="' + (Y(0) + 32) + '" text-anchor="end">' + tx(g.x[0]) + esc(unit(g.x[1])) + '</text></svg>';
  };
})();
