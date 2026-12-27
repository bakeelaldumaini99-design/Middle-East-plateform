/* CSCA Academy — small SVG graph paper used by the smart board and the graphing calculator. */
(function (g) {
  'use strict';
  const nice = r => { const p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
  const fmt = x => { const v = +x.toPrecision(6); return Math.abs(v) >= 1e5 || (v && Math.abs(v) < 1e-4) ? v.toExponential(1).replace('e+', 'e') : String(+v.toFixed(6)); };
  /* o: {w, h, x0, x1, y0, y1, fs: [{f, c, dash}], pts: [{x, y, t, c}], bands: [[a, b, c]], vl: [{x, c, t}], ink, grid, bg, xl, yl} */
  function range(fs, x0, x1) { // a y-range that shows the interesting part, not the poles
    const ys = []; fs.forEach(o => { for (let i = 0; i <= 240; i++) { let y; try { y = o.f(x0 + (x1 - x0) * i / 240); } catch (e) { continue; } if (isFinite(y)) ys.push(y); } }); if (!ys.length) return [-5, 5]; ys.sort((a, b) => a - b);
    let a = ys[Math.floor(ys.length * 0.04)], b = ys[Math.ceil(ys.length * 0.96) - 1]; if (ys[ys.length - 1] - ys[0] < (b - a) * 3) { a = ys[0]; b = ys[ys.length - 1]; } if (a > 0 && a < (b - a)) a = 0; if (b < 0 && -b < (b - a)) b = 0; if (b - a < 1e-9) { a -= 1; b += 1; } const m = (b - a) * 0.12; return [a - m, b + m];
  }
  function path(f, X, Y, x0, x1, y0, y1, n) {
    let d = '', on = false, py = null; const H = y1 - y0; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; let y; try { y = f(x); } catch (e) { y = NaN; } if (!isFinite(y) || y > y1 + H * 2 || y < y0 - H * 2 || (py != null && Math.abs(y - py) > H * 1.5 && (y - (y0 + y1) / 2) * (py - (y0 + y1) / 2) < 0)) { on = false; py = isFinite(y) ? y : null; continue; } d += (on ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(Math.max(y0 - H, Math.min(y1 + H, y))).toFixed(1); on = true; py = y; } return d;
  }
  let uid = 0;
  function svg(o) {
    const w = o.w || 560, h = o.h || 340, ink = o.ink || 'currentColor', grid = o.grid || 'currentColor', id = 'pl' + (++uid); let { x0, x1, y0, y1 } = o; if (x0 == null) { x0 = -6; x1 = 6; } if (y0 == null) [y0, y1] = range(o.fs || [], x0, x1);
    const X = x => (x - x0) / (x1 - x0) * w, Y = y => h - (y - y0) / (y1 - y0) * h, sx = nice((x1 - x0) / 8), sy = nice((y1 - y0) / 6), ax = Math.max(0, Math.min(w, X(0))), ay = Math.max(0, Math.min(h, Y(0))); let s = '';
    for (let x = Math.ceil(x0 / sx) * sx; x <= x1 + 1e-9; x += sx) { s += '<path d="M' + X(x).toFixed(1) + ' 0V' + h + '" class="pg"/>'; if (Math.abs(x) > sx / 1e3) s += '<text x="' + X(x).toFixed(1) + '" y="' + Math.min(h - 4, Math.max(12, ay + 15)).toFixed(1) + '" text-anchor="middle">' + fmt(x) + '</text>'; }
    for (let y = Math.ceil(y0 / sy) * sy; y <= y1 + 1e-9; y += sy) { s += '<path d="M0 ' + Y(y).toFixed(1) + 'H' + w + '" class="pg"/>'; if (Math.abs(y) > sy / 1e3) s += '<text x="' + Math.min(w - 4, Math.max(4, ax - 6)).toFixed(1) + '" y="' + (Y(y) + 4).toFixed(1) + '" text-anchor="' + (ax < 34 ? 'start' : 'end') + '">' + fmt(y) + '</text>'; }
    (o.bands || []).forEach(([a, b, c]) => { const p = Math.max(0, X(Math.max(x0, a))), q = Math.min(w, X(Math.min(x1, b))); if (q > p) s += '<rect x="' + p.toFixed(1) + '" y="0" width="' + (q - p).toFixed(1) + '" height="' + h + '" fill="' + c + '" opacity=".16"/>'; });
    s += '<path d="M0 ' + ay.toFixed(1) + 'H' + w + 'M' + ax.toFixed(1) + ' 0V' + h + '" class="pa"/>';
    (o.vl || []).forEach(v => { s += '<path d="M' + X(v.x).toFixed(1) + ' 0V' + h + '" stroke="' + v.c + '" stroke-width="1.6" stroke-dasharray="6 5" fill="none"/>'; });
    (o.fs || []).forEach(f => { s += '<path d="' + path(f.f, X, Y, x0, x1, y0, y1, Math.max(240, Math.round(w))) + '" fill="none" stroke="' + f.c + '" stroke-width="' + (f.sw || 3) + '" stroke-linejoin="round" stroke-linecap="round"' + (f.dash ? ' stroke-dasharray="' + f.dash + '"' : '') + ' class="pc"/>'; });
    (o.raw || []).forEach(r => { s += r(X, Y); });
    (o.pts || []).forEach(p => { if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) return; s += '<circle cx="' + X(p.x).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="' + (p.r || 5.5) + '" fill="' + (p.open ? 'var(--pl-bg,#fff)' : p.c) + '" stroke="' + p.c + '" stroke-width="2.4"/>'; if (p.t) { const r = X(p.x) > w - 80; s += '<text x="' + (X(p.x) + (r ? -10 : 10)).toFixed(1) + '" y="' + (Y(p.y) - 10 < 14 ? Y(p.y) + 22 : Y(p.y) - 10).toFixed(1) + '" text-anchor="' + (r ? 'end' : 'start') + '" class="pt">' + p.t + '</text>'; } });
    if (o.xl) s += '<text x="' + (w - 6) + '" y="' + Math.max(14, ay - 8).toFixed(1) + '" text-anchor="end" class="pt">' + o.xl + '</text>'; if (o.yl) s += '<text x="' + Math.min(w - 40, ax + 8).toFixed(1) + '" y="14" class="pt">' + o.yl + '</text>';
    return '<svg class="plot" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + (o.label || '') + '" direction="ltr" style="direction:ltr"><defs><clipPath id="' + id + '"><rect width="' + w + '" height="' + h + '"/></clipPath></defs><style>.plot .pg{stroke:' + grid + ';opacity:.16;stroke-width:1;fill:none}.plot .pa{stroke:' + ink + ';opacity:.75;stroke-width:1.6;fill:none}.plot text{fill:' + ink + ';font:12px var(--font-en,sans-serif);opacity:.85}.plot .pt{font-size:14px;font-weight:600;opacity:1}</style><g clip-path="url(#' + id + ')">' + s + '</g></svg>';
  }
  const API = { svg, range, nice, fmt }; if (typeof module === 'object' && module.exports) module.exports = API; g.MEEP_PLOT = API;
})(typeof window === 'object' ? window : globalThis);
