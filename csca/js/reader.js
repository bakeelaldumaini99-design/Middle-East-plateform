/* CSCA Academy — reads images and PDF files on the student's own device. The OCR engine (Tesseract, Apache-2.0) and the
   PDF reader (pdf.js, Apache-2.0) are hosted here and load only when needed; no file is ever sent anywhere. */
(function () {
  'use strict';
  const base = new URL('vendor/', location.href.split('#')[0]).href, MB = { core: 3.9, eng: 2.9, ara: 1.7, chi_sim: 1.7 };
  const LANG = { ar: ['ara', 'eng'], zh: ['chi_sim', 'eng'], en: ['eng'] };
  let tj = null, wk = null, wkL = '', pdfP = null;
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('load ' + src)); document.head.appendChild(s); });
  const size = l => Math.round(LANG[l].reduce((a, x) => a + MB[x], MB.core));
  async function worker(l, on) {
    const ls = LANG[l].join('+'); if (wk && wkL === ls) return wk; if (wk) { try { await wk.terminate(); } catch (e) { } wk = null; }
    if (!window.Tesseract) await (tj = tj || script(base + 'ocr/tesseract.min.js').catch(e => { tj = null; throw e; }));
    wk = await Tesseract.createWorker(LANG[l], 1, { workerPath: base + 'ocr/worker.min.js', corePath: base + 'ocr/tesseract-core-simd-lstm.wasm.js', langPath: base + 'ocr', gzip: true, workerBlobURL: false, logger: m => on && on(m) });
    await wk.setParameters({ preserve_interword_spaces: '1' }); wkL = ls; return wk;
  }
  async function ocr(canvas, l, on) { const w = await worker(l, m => on && on(m.status, m.progress)); const r = await w.recognize(canvas); return { text: clean(r.data.text, l), conf: r.data.confidence }; }
  function stop() { if (wk) { const w = wk; wk = null; wkL = ''; w.terminate().catch(() => { }); } }
  function clean(s, l) {
    s = String(s || '').replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    // units the reader confuses with digits: "2 11/52" is 2 m/s²
s = s.replace(/\$/g, ' ').replace(/ {2,}/g, ' ').replace(/(\d)\s*mis\b/g, '$1 m/s').replace(/(\d)[\]|]?\s*j\b/g, '$1 J').replace(/(\d)\s+(?:11|nn|rn|ni|nl|m|n1|1n)\s*\/\s*(?:5|s|S|8)\s*(?:2|²|z|Z|\?)(?!\d)/g, '$1 m/s²').replace(/(\d)\s*(?:11|nn|rn|ni|nl|m|n1|1n)\s*\/\s*(?:s|S)(?![A-Za-z])/g, '$1 m/s').replace(/(\d)\s*(?:kq|K9|k9|Kg|KG)\b/g, '$1 kg');
    if (l === 'zh') s = s.replace(/([\u4e00-\u9fff，。；：？！（）、]) (?=[\u4e00-\u9fff，。；：？！（）、])/g, '$1').replace(/([\u4e00-\u9fff]) (?=[\u4e00-\u9fff])/g, '$1');
    return s;
  }
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  async function image(blob) { // file → canvas, at most 2400 px on the long side, upright
    const url = URL.createObjectURL(blob); try { const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('image')); i.src = url; }); const k = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight)), c = canvas(im.naturalWidth * k, im.naturalHeight * k), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); return c; } finally { URL.revokeObjectURL(url); }
  }
  function rotate(c, q) { const t = q % 2, o = canvas(t ? c.height : c.width, t ? c.width : c.height), x = o.getContext('2d'); x.translate(o.width / 2, o.height / 2); x.rotate(q * Math.PI / 2); x.drawImage(c, -c.width / 2, -c.height / 2); return o; }
  function crop(c, r) { const o = canvas(r.w * c.width, r.h * c.height); o.getContext('2d').drawImage(c, -r.x * c.width, -r.y * c.height); return o; }
  /* grey, even lighting (each pixel against the mean around it), more contrast; small pictures are enlarged for the reader */
  function enhance(c) {
    const k = Math.min(2.5, Math.max(1, 1500 / c.width)), o = canvas(c.width * k, c.height * k), x = o.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height);
    const w = o.width, h = o.height, d = x.getImageData(0, 0, w, h), p = d.data, g = new Float32Array(w * h), S = new Float64Array((w + 1) * (h + 1));
    for (let i = 0; i < g.length; i++) g[i] = p[i * 4] * .299 + p[i * 4 + 1] * .587 + p[i * 4 + 2] * .114;
    for (let y = 0; y < h; y++) { let r = 0; for (let z = 0; z < w; z++) { r += g[y * w + z]; S[(y + 1) * (w + 1) + z + 1] = S[y * (w + 1) + z + 1] + r; } }
    const R = Math.max(12, Math.round(w / 24)); let dark = 0; for (let i = 0; i < g.length; i += 97) dark += g[i] < 110 ? 1 : 0; const inv = dark > g.length / 97 * 0.6; // white writing on a dark board
    for (let y = 0; y < h; y++) for (let z = 0; z < w; z++) { const a = Math.max(0, z - R), b = Math.min(w, z + R), e = Math.max(0, y - R), f = Math.min(h, y + R), m = (S[f * (w + 1) + b] - S[e * (w + 1) + b] - S[f * (w + 1) + a] + S[e * (w + 1) + a]) / ((b - a) * (f - e)); let v = g[y * w + z] / Math.max(24, m); if (inv) v = 2 - v; v = (v - 0.62) / 0.3; v = v < 0 ? 0 : v > 1 ? 255 : v * 255; const i = (y * w + z) * 4; p[i] = p[i + 1] = p[i + 2] = v; }
    x.putImageData(d, 0, 0); return o;
  }
  function pdfjs() { return pdfP = pdfP || import(base + 'pdf/pdf.min.js').then(m => { m.GlobalWorkerOptions.workerSrc = base + 'pdf/pdf.worker.min.js'; return m; }).catch(e => { pdfP = null; throw e; }); }
  async function pdf(blob) {
    const m = await pdfjs(), data = new Uint8Array(await blob.arrayBuffer()), doc = await m.getDocument({ data, cMapUrl: base + 'pdf/cmaps/', cMapPacked: true, isEvalSupported: false }).promise;
    return {
      n: doc.numPages, close: () => doc.destroy(),
      async text(i) { const p = await doc.getPage(i), t = await p.getTextContent(); let out = '', y = null, xe = null; t.items.forEach(it => { if (it.str == null) return; const yy = it.transform[5], h = it.height || Math.abs(it.transform[3]) || 10; if (y != null && Math.abs(yy - y) > h * 0.6) out += '\n'; else if (xe != null && it.str.trim() && Math.abs(it.transform[4] - xe) > h * 0.9 && !/\s$/.test(out)) out += ' '; out += it.str; if (it.hasEOL) { out += '\n'; y = null; xe = null; } else { y = yy; xe = it.transform[4] + it.width; } }); return out.replace(/[ \t]+/g, ' ').replace(/ *\n+ */g, '\n').trim(); },
      async canvas(i, px) { const p = await doc.getPage(i), v0 = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: Math.min(3, (px || 1800) / v0.width) }), c = canvas(v.width, v.height); await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; return c; }
    };
  }
  window.MEEP_READ = { ocr, stop, image, rotate, crop, enhance, pdf, size, clean, canvas, script, base };
})();
