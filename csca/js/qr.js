/* مولّد رمز QR صغير (بايت، تصحيح أخطاء M، الإصدارات 1–6) — بلا مكتبات خارجية.
   window.MEEP_QR.matrix(text) ← مصفوفة من الصفوف (true = وحدة داكنة). يُستعمل لرسم رمز التحقق على الشهادة. */
(function () {
  "use strict";
  /* لكل إصدار (مستوى M): [عدد بايتات التصحيح للكتلة، [[عدد الكتل، بايتات البيانات]]] */
  var EC = { 1: [10, [[1, 16]]], 2: [16, [[1, 28]]], 3: [26, [[1, 44]]], 4: [18, [[2, 32]]], 5: [24, [[2, 43]]], 6: [16, [[4, 27]]] };
  var ALIGN = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34] };

  /* حقل غالوا GF(256) بالمتعدد 0x11D */
  var EXP = [], LOG = [], i, x = 1;
  for (i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  function gmul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }
  function rsGen(n) {
    var g = [1], k, j;
    for (k = 0; k < n; k++) {
      var ng = new Array(g.length + 1).fill(0);
      for (j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= gmul(g[j], EXP[k]); }
      g = ng;
    }
    return g;
  }
  function rsEncode(data, n) {
    var g = rsGen(n), res = new Array(n).fill(0), k, j;
    for (k = 0; k < data.length; k++) {
      var f = data[k] ^ res[0];
      res.shift(); res.push(0);
      if (f) for (j = 0; j < n; j++) res[j] ^= gmul(g[j + 1], f);
    }
    return res;
  }
  function utf8(s) {
    var out = [], k, c;
    s = unescape(encodeURIComponent(String(s)));
    for (k = 0; k < s.length; k++) { c = s.charCodeAt(k); out.push(c); }
    return out;
  }

  function build(text) {
    var bytes = utf8(text), ver, dataCw, ec, groups, blocks = 0, g;
    for (ver = 1; ver <= 6; ver++) {
      groups = EC[ver][1]; dataCw = 0;
      for (g = 0; g < groups.length; g++) dataCw += groups[g][0] * groups[g][1];
      if (bytes.length <= dataCw - 2) break;
    }
    if (ver > 6) throw new Error("QR text too long");
    ec = EC[ver][0];
    /* بتّات البيانات */
    var bits = [];
    function put(v, n) { for (var b = n - 1; b >= 0; b--) bits.push((v >>> b) & 1); }
    put(4, 4); put(bytes.length, 8);
    bytes.forEach(function (b) { put(b, 8); });
    var cap = dataCw * 8, t = 0;
    while (bits.length < cap && t < 4) { bits.push(0); t++; }
    while (bits.length % 8) bits.push(0);
    var pad = [0xec, 0x11], pi = 0, cw = [];
    for (i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(""), 2));
    while (cw.length < dataCw) cw.push(pad[pi++ % 2]);
    /* الكتل والتصحيح والدمج */
    var dblocks = [], eblocks = [], pos = 0;
    groups.forEach(function (gr) { for (var b = 0; b < gr[0]; b++) { var d = cw.slice(pos, pos + gr[1]); pos += gr[1]; dblocks.push(d); eblocks.push(rsEncode(d, ec)); } });
    var out = [], maxD = Math.max.apply(null, dblocks.map(function (d) { return d.length; })), j;
    for (j = 0; j < maxD; j++) dblocks.forEach(function (d) { if (j < d.length) out.push(d[j]); });
    for (j = 0; j < ec; j++) eblocks.forEach(function (e) { out.push(e[j]); });

    var size = ver * 4 + 17, M = [], F = [], r, c;
    for (r = 0; r < size; r++) { M.push(new Array(size).fill(false)); F.push(new Array(size).fill(false)); }
    function setF(cx, cy, v) { M[cy][cx] = !!v; F[cy][cx] = true; }
    /* أنماط الزوايا والمحاذاة والتوقيت */
    function finder(cx, cy) {
      var dx, dy;
      for (dy = -4; dy <= 4; dy++) for (dx = -4; dx <= 4; dx++) {
        var xx = cx + dx, yy = cy + dy;
        if (xx >= 0 && xx < size && yy >= 0 && yy < size) { var d = Math.max(Math.abs(dx), Math.abs(dy)); setF(xx, yy, d !== 2 && d !== 4); }
      }
    }
    for (i = 0; i < size; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    var ap = ALIGN[ver];
    ap.forEach(function (ay, a) { ap.forEach(function (ax, b) {
      if ((a === 0 && b === 0) || (a === 0 && b === ap.length - 1) || (a === ap.length - 1 && b === 0)) return;
      for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) setF(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }); });
    /* حجز مناطق المعلومات (تُملأ لاحقًا) */
    function formatBits(mask) {
      var data = (0 << 3) | mask, rem = data, k;
      for (k = 0; k < 10; k++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      return ((data << 10) | rem) ^ 0x5412;
    }
    function drawFormat(mask) {
      var bitsF = formatBits(mask), k;
      function gb(n) { return ((bitsF >>> n) & 1) === 1; }
      for (k = 0; k <= 5; k++) setF(8, k, gb(k));
      setF(8, 7, gb(6)); setF(8, 8, gb(7)); setF(7, 8, gb(8));
      for (k = 9; k < 15; k++) setF(14 - k, 8, gb(k));
      for (k = 0; k < 8; k++) setF(size - 1 - k, 8, gb(k));
      for (k = 8; k < 15; k++) setF(8, size - 15 + k, gb(k));
      setF(8, size - 8, true);
    }
    drawFormat(0);
    /* وضع البيانات بالتعرّج */
    var bi = 0, right, vert, jj, upward, yy2, xx2, total = out.length * 8;
    for (right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (vert = 0; vert < size; vert++) for (jj = 0; jj < 2; jj++) {
        xx2 = right - jj; upward = ((right + 1) & 2) === 0; yy2 = upward ? size - 1 - vert : vert;
        if (!F[yy2][xx2] && bi < total) { M[yy2][xx2] = ((out[bi >>> 3] >>> (7 - (bi & 7))) & 1) === 1; bi++; }
      }
    }
    /* الأقنعة والغرامات */
    function cond(m, cx, cy) {
      switch (m) {
        case 0: return (cx + cy) % 2 === 0; case 1: return cy % 2 === 0; case 2: return cx % 3 === 0; case 3: return (cx + cy) % 3 === 0;
        case 4: return (Math.floor(cx / 3) + Math.floor(cy / 2)) % 2 === 0; case 5: return cx * cy % 2 + cx * cy % 3 === 0;
        case 6: return (cx * cy % 2 + cx * cy % 3) % 2 === 0; default: return ((cx + cy) % 2 + cx * cy % 3) % 2 === 0;
      }
    }
    function applyMask(m) { for (var yy = 0; yy < size; yy++) for (var xx = 0; xx < size; xx++) if (!F[yy][xx] && cond(m, xx, yy)) M[yy][xx] = !M[yy][xx]; }
    function penalty() {
      var p = 0, y, xx, run, k;
      function line(get) {
        var s = 0, a, b, runv = 1, prev = get(0), str = "";
        for (a = 0; a < size; a++) { b = get(a); str += b ? "1" : "0"; if (a > 0) { if (b === prev) runv++; else { if (runv >= 5) s += 3 + runv - 5; runv = 1; prev = b; } } }
        if (runv >= 5) s += 3 + runv - 5;
        s += 40 * (str.match(/(?=(?:00001011101|10111010000))/g) || []).length;
        return s;
      }
      for (y = 0; y < size; y++) p += line(function (a) { return M[y][a]; });
      for (xx = 0; xx < size; xx++) p += line(function (a) { return M[a][xx]; });
      for (y = 0; y < size - 1; y++) for (xx = 0; xx < size - 1; xx++) { var v = M[y][xx]; if (v === M[y][xx + 1] && v === M[y + 1][xx] && v === M[y + 1][xx + 1]) p += 3; }
      var dark = 0; for (y = 0; y < size; y++) for (xx = 0; xx < size; xx++) if (M[y][xx]) dark++;
      k = Math.ceil(Math.abs(dark * 20 - size * size * 10) / (size * size)) - 1; p += k * 10;
      return p;
    }
    var best = 0, bestP = Infinity, m;
    for (m = 0; m < 8; m++) { applyMask(m); drawFormat(m); var pe = penalty(); if (pe < bestP) { bestP = pe; best = m; } applyMask(m); }
    applyMask(best); drawFormat(best);
    return M;
  }
  window.MEEP_QR = { matrix: build };
})();
