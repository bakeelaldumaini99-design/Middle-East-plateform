/* ضغط الملفات — كل المعالجة داخل متصفح الطالب، لا يُرفع أي ملف إلى خادم.
   PDF: إعادة ضغط الصور داخل الملف مع إبقاء النص (pdf-lib)، أو تحويل الصفحات إلى صور مضغوطة (pdf.js + pdf-lib).
   الصور: إعادة الترميز عبر canvas بجودة وأبعاد محددة.
   Word / PowerPoint / Excel: إعادة ضغط الصور داخل الملف (JSZip).
   أي ملف آخر: أرشيف ZIP بأعلى درجة ضغط. */
(function () {
  "use strict";
  var M = window.MEP, t = M.t, esc = M.esc;
  function tx(ar, en) { return t({ ar: ar, en: en }); }

  var VENDOR = "vendor/";
  var LEVELS = {
    light:  { q: 82, dpi: 150, dim: 2400, ar: "ضغط خفيف",   en: "Light",       sar: "أعلى جودة، تصغير أقل",      sen: "Best quality, smaller saving" },
    normal: { q: 65, dpi: 120, dim: 1800, ar: "ضغط موصى به", en: "Recommended", sar: "جودة جيدة وحجم أصغر بكثير", sen: "Good quality, much smaller" },
    strong: { q: 45, dpi: 96,  dim: 1300, ar: "ضغط قوي",    en: "Strong",      sar: "أصغر حجم، جودة أقل",       sen: "Smallest file, lower quality" }
  };
  var OFFICE = /\.(docx|docm|pptx|ppsx|xlsx|xlsm|odt|odp|ods)$/i;
  var IMG = /\.(jpe?g|png|webp|bmp|gif|heic|heif|avif)$/i;
  var MAX_PIXELS = 16e6;

  var S = { level: "normal", q: 65, target: "", unit: "KB", pdfMode: "smart", imgFmt: "jpeg", items: [], busy: false };

  /* ---------- أدوات عامة ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function iso(s) { return "\u2066" + s + "\u2069"; }
  function sz(b) { return '<bdi dir="ltr">' + fmtSize(b) + "</bdi>"; }
  function fmtSize(b) {
    if (b < 1024) return b + " B";
    if (b < 1048576) return (b / 1024).toFixed(b < 10240 ? 1 : 0) + " KB";
    return (b / 1048576).toFixed(b < 10485760 ? 2 : 1) + " MB";
  }
  function kindOf(f) {
    var n = f.name || "";
    if (f.type === "application/pdf" || /\.pdf$/i.test(n)) return "pdf";
    if (/^image\//.test(f.type) || IMG.test(n)) return "image";
    if (OFFICE.test(n)) return "office";
    return "other";
  }
  function baseName(n) { return n.replace(/\.[^.]+$/, ""); }
  function extOf(n) { var m = /\.([^.]+)$/.exec(n); return m ? m[1].toLowerCase() : ""; }
  function userErr(m) { var e = new Error(m); e.user = true; return e; }
  var ARROW = M.lang === "en" ? " → " : " ← ";
  var loaded = {};
  function loadScript(src) {
    if (!loaded[src]) loaded[src] = new Promise(function (ok, bad) {
      var s = document.createElement("script"); s.src = src; s.onload = ok;
      s.onerror = function () { delete loaded[src]; bad(userErr(tx("تعذّر تحميل أداة الضغط — تحقق من الاتصال وحاول مرة أخرى.", "Could not load the compressor — check your connection and try again."))); };
      document.head.appendChild(s);
    });
    return loaded[src];
  }
  function needPdfLib() { return loadScript(VENDOR + "pdf-lib/pdf-lib.min.js"); }
  function needPdfJs() {
    return loadScript(VENDOR + "pdfjs/pdf.min.js").then(function () {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = VENDOR + "pdfjs/pdf.worker.min.js";
    });
  }
  function needZip() { return loadScript(VENDOR + "jszip/jszip.min.js"); }
  function readBuf(blob) {
    if (blob.arrayBuffer) return blob.arrayBuffer();
    return new Promise(function (ok, bad) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = bad; r.readAsArrayBuffer(blob); });
  }
  function canvasBlob(cv, type, q) {
    return new Promise(function (ok, bad) {
      cv.toBlob(function (b) { b ? ok(b) : bad(new Error("encode")); }, type, q);
    });
  }
  function decodeImage(blob) {
    return new Promise(function (ok, bad) {
      var url = URL.createObjectURL(blob), img = new Image();
      img.onload = function () { ok({ img: img, w: img.naturalWidth, h: img.naturalHeight, url: url }); };
      img.onerror = function () { URL.revokeObjectURL(url); bad(userErr(tx("تعذّرت قراءة الصورة — قد تكون صيغتها غير مدعومة في هذا المتصفح.", "Could not read the image — its format may not be supported by this browser."))); };
      img.src = url;
    });
  }
  /* يرسم الصورة بأبعاد لا تتجاوز maxDim ويرجع canvas */
  function drawScaled(d, maxDim, opaque) {
    var s = Math.min(1, maxDim / Math.max(d.w, d.h));
    if (d.w * d.h * s * s > MAX_PIXELS) s = Math.sqrt(MAX_PIXELS / (d.w * d.h));
    var w = Math.max(1, Math.round(d.w * s)), h = Math.max(1, Math.round(d.h * s));
    var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    var cx = cv.getContext("2d");
    if (opaque) { cx.fillStyle = "#fff"; cx.fillRect(0, 0, w, h); }
    cx.imageSmoothingQuality = "high";
    cx.drawImage(d.img, 0, 0, w, h);
    return cv;
  }
  function targetBytes() {
    var v = parseFloat(String(S.target).replace(",", "."));
    if (!v || v <= 0) return 0;
    return Math.round(v * (S.unit === "MB" ? 1048576 : 1024));
  }
  /* سلم إعدادات تنازلي يبدأ من اختيار الطالب: [جودة 0-1، معامل للأبعاد/الدقة] */
  function ladder(q) {
    var steps = [[q, 1]], qs = [0.8, 0.7, 0.6, 0.5, 0.42, 0.35, 0.28, 0.22], fs = [1, 1, 0.9, 0.85, 0.75, 0.65, 0.55, 0.45];
    for (var i = 0; i < qs.length; i++) if (qs[i] < q - 0.02) steps.push([qs[i], fs[i]]);
    return steps;
  }

  /* ---------- الصور ---------- */
  function compressImage(file, opt, prog) {
    var type = opt.fmt === "png" ? "image/png" : opt.fmt === "webp" ? "image/webp" : "image/jpeg";
    var ext = opt.fmt === "png" ? "png" : opt.fmt === "webp" ? "webp" : "jpg";
    return decodeImage(file).then(function (d) {
      function enc(dim, q) { return canvasBlob(drawScaled(d, dim, type === "image/jpeg"), type, q); }
      var target = opt.target, dim = opt.dim;
      prog(tx("جارٍ ضغط الصورة…", "Compressing image…"));
      return enc(dim, opt.q).then(function (b) {
        if (!target || b.size <= target) return b;
        /* بحث ثنائي على الجودة، ثم تصغير الأبعاد إن لزم */
        function search(dim) {
          if (type === "image/png") return enc(dim, 1);
          var lo = 0.08, hi = opt.q, best = null, n = 0;
          function step() {
            if (n++ >= 7) return Promise.resolve(best);
            var mid = (lo + hi) / 2;
            return enc(dim, mid).then(function (r) {
              if (r.size <= target) { best = r; lo = mid; } else hi = mid;
              return step();
            });
          }
          return step().then(function (r) { return r || enc(dim, 0.08); });
        }
        function shrink(dim, tries) {
          prog(tx("نبحث عن أفضل جودة تناسب الحجم المطلوب…", "Finding the best quality for your target size…"));
          return search(dim).then(function (r) {
            if (r.size <= target || tries >= 6 || dim < 400) return r;
            return shrink(Math.round(dim * 0.78), tries + 1);
          });
        }
        return shrink(Math.min(dim, Math.max(d.w, d.h)), 0);
      }).then(function (b) {
        URL.revokeObjectURL(d.url);
        return { blob: b, name: baseName(file.name) + "-compressed." + ext };
      });
    });
  }

  /* ---------- PDF: إعادة ضغط الصور داخل الملف مع إبقاء النص ---------- */
  function pdfImageCandidates(doc) {
    var P = window.PDFLib, N = P.PDFName, out = [];
    function look(o) { return o instanceof P.PDFRef ? doc.context.lookup(o) : o; }
    doc.context.enumerateIndirectObjects().forEach(function (pair) {
      var ref = pair[0], obj = pair[1];
      if (!(obj instanceof P.PDFRawStream)) return;
      var dict = obj.dict;
      var st = look(dict.get(N.of("Subtype")));
      if (!st || st.toString() !== "/Image") return;
      var f = look(dict.get(N.of("Filter")));
      var a85 = false;
      if (f instanceof P.PDFArray) {
        if (f.size() === 2 && look(f.get(0)).toString() === "/ASCII85Decode") { a85 = true; f = look(f.get(1)); }
        else f = f.size() === 1 ? look(f.get(0)) : null;
      }
      if (!f || f.toString() !== "/DCTDecode") return;
      if (dict.get(N.of("Decode")) || dict.get(N.of("ImageMask"))) return;
      var bpc = look(dict.get(N.of("BitsPerComponent")));
      if (bpc && bpc.asNumber && bpc.asNumber() !== 8) return;
      var cs = look(dict.get(N.of("ColorSpace"))), ok = false;
      if (cs instanceof P.PDFName) ok = cs.toString() === "/DeviceRGB" || cs.toString() === "/DeviceGray";
      else if (cs instanceof P.PDFArray && cs.size() === 2 && look(cs.get(0)).toString() === "/ICCBased") {
        var icc = look(cs.get(1)), n = icc && icc.dict && look(icc.dict.get(N.of("N")));
        ok = !!n && (n.asNumber() === 3 || n.asNumber() === 1);
      }
      if (!ok || obj.contents.length < 12000) return;
      out.push({ ref: ref, obj: obj, a85: a85 });
    });
    return out;
  }
  /* فك ترميز ASCII85 (بعض البرامج تغلّف صور JPEG به داخل PDF) */
  function ascii85(u) {
    var out = new Uint8Array(u.length * 4 + 8), o = 0, grp = [], i = 0;
    function flush(n) {
      while (grp.length < 5) grp.push(84);
      var v = (((grp[0] * 85 + grp[1]) * 85 + grp[2]) * 85 + grp[3]) * 85 + grp[4];
      for (var k = 0; k < n - 1; k++) out[o++] = (v >>> (24 - 8 * k)) & 255;
      grp = [];
    }
    if (u[0] === 60 && u[1] === 126) i = 2;            /* <~ */
    for (; i < u.length; i++) {
      var c = u[i];
      if (c === 126) break;                              /* ~> */
      if (c <= 32) continue;
      if (c === 122 && !grp.length) { out[o++] = 0; out[o++] = 0; out[o++] = 0; out[o++] = 0; continue; }
      if (c < 33 || c > 117) return null;
      grp.push(c - 33);
      if (grp.length === 5) flush(5);
    }
    if (grp.length) flush(grp.length);
    return out.subarray(0, o);
  }
  function pdfSmart(buf, opt, prog) {
    return needPdfLib().then(function () {
      var P = window.PDFLib, N = P.PDFName;
      return P.PDFDocument.load(buf, { updateMetadata: false }).then(function (doc) {
        var imgs = pdfImageCandidates(doc), i = 0, changed = 0;
        function next() {
          if (i >= imgs.length) return Promise.resolve();
          var it = imgs[i++];
          prog(tx("ضغط الصورة " + i + " من " + imgs.length + " داخل الملف…", "Compressing image " + i + " of " + imgs.length + " in the file…"));
          var jpg = it.a85 ? ascii85(it.obj.contents) : it.obj.contents;
          if (!jpg) return next();
          return decodeImage(new Blob([jpg], { type: "image/jpeg" })).then(function (d) {
            var cv = drawScaled(d, opt.dim, true);
            URL.revokeObjectURL(d.url);
            return canvasBlob(cv, "image/jpeg", opt.q).then(readBuf).then(function (ab) {
              if (ab.byteLength >= it.obj.contents.length * 0.95) return;
              var dict = it.obj.dict.clone(doc.context);
              dict.set(N.of("Width"), P.PDFNumber.of(cv.width));
              dict.set(N.of("Height"), P.PDFNumber.of(cv.height));
              dict.set(N.of("ColorSpace"), N.of("DeviceRGB"));
              dict.set(N.of("Filter"), N.of("DCTDecode"));
              dict.set(N.of("Length"), P.PDFNumber.of(ab.byteLength));
              dict.delete(N.of("DecodeParms"));
              doc.context.assign(it.ref, P.PDFRawStream.of(dict, new Uint8Array(ab)));
              changed++;
            });
          }, function () { /* صورة لا يقرؤها المتصفح: نتركها كما هي */ }).then(next);
        }
        return next().then(function () {
          prog(tx("حفظ الملف…", "Saving the file…"));
          return doc.save({ useObjectStreams: true });
        }).then(function (bytes) { return { blob: new Blob([bytes], { type: "application/pdf" }), images: imgs.length, changed: changed }; });
      });
    });
  }

  /* ---------- PDF: تحويل كل صفحة إلى صورة مضغوطة ---------- */
  function pdfRaster(buf, opt, prog) {
    return Promise.all([needPdfJs(), needPdfLib()]).then(function () {
      return window.pdfjsLib.getDocument({ data: new Uint8Array(buf.slice(0)), isEvalSupported: false, disableFontFace: false }).promise;
    }).then(function (src) {
      return window.PDFLib.PDFDocument.create().then(function (out) {
        var n = src.numPages, p = 0;
        function page() {
          if (++p > n) return Promise.resolve();
          prog(tx("تحويل الصفحة " + p + " من " + n + "…", "Rendering page " + p + " of " + n + "…"));
          return src.getPage(p).then(function (pg) {
            var vp1 = pg.getViewport({ scale: 1 });
            var scale = opt.dpi / 72;
            if (vp1.width * vp1.height * scale * scale > MAX_PIXELS) scale = Math.sqrt(MAX_PIXELS / (vp1.width * vp1.height));
            var vp = pg.getViewport({ scale: scale });
            var cv = document.createElement("canvas");
            cv.width = Math.ceil(vp.width); cv.height = Math.ceil(vp.height);
            var cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height);
            return pg.render({ canvasContext: cx, viewport: vp }).promise.then(function () {
              return canvasBlob(cv, "image/jpeg", opt.q);
            }).then(readBuf).then(function (ab) {
              cv.width = cv.height = 0; pg.cleanup();
              return out.embedJpg(ab).then(function (img) {
                var np = out.addPage([vp1.width, vp1.height]);
                np.drawImage(img, { x: 0, y: 0, width: vp1.width, height: vp1.height });
              });
            });
          }).then(page);
        }
        return page().then(function () {
          src.destroy();
          prog(tx("حفظ الملف…", "Saving the file…"));
          return out.save({ useObjectStreams: true });
        }).then(function (bytes) { return new Blob([bytes], { type: "application/pdf" }); });
      });
    });
  }

  function compressPdf(file, opt, prog) {
    return readBuf(file).then(function (buf) {
      var target = opt.target, note = "";
      function raster() {
        var steps = ladder(opt.q), k = 0, best = null;
        function go() {
          var s = steps[k++];
          return pdfRaster(buf, { q: s[0], dpi: Math.max(50, Math.round(opt.dpi * s[1])) }, prog).then(function (b) {
            if (!best || b.size < best.size) best = b;
            if (!target || b.size <= target || k >= steps.length) return best;
            prog(tx("الحجم ما زال أكبر من المطلوب، نجرّب ضغطًا أقوى…", "Still above the target, trying stronger compression…"));
            return go();
          });
        }
        return go();
      }
      function smart() {
        var steps = ladder(opt.q), k = 0, best = null;
        function go() {
          var s = steps[k++];
          return pdfSmart(buf, { q: s[0], dim: Math.round(opt.dim * s[1]) }, prog).then(function (r) {
            if (!best || r.blob.size < best.blob.size) best = r;
            if (!target || r.blob.size <= target || k >= steps.length || !r.images) return best;
            return go();
          });
        }
        return go();
      }
      var p;
      if (opt.pdfMode === "raster") p = raster();
      else p = smart().then(function (r) {
        if (target && r.blob.size > target) {
          note = tx("لم يكفِ الضغط مع إبقاء النص للوصول إلى الحجم المطلوب، فحوّلنا الصفحات إلى صور مضغوطة.", "Keeping the text wasn't enough to reach your target, so the pages were converted to compressed images.");
          return raster().then(function (b) { return b.size < r.blob.size ? b : (note = "", r.blob); });
        }
        if (!r.images) note = tx("هذا الملف لا يحتوي صورًا كبيرة قابلة للضغط مع إبقاء النص. للتصغير أكثر اختر «أقصى ضغط».", "This file has no large images that can be compressed while keeping the text. For more saving choose “Maximum compression”.");
        return r.blob;
      }, function (err) {
        /* ملف محمي أو تالف بالنسبة لـ pdf-lib: نحاول التحويل إلى صور */
        note = tx("تعذّر الضغط مع إبقاء النص لهذا الملف، فحوّلنا الصفحات إلى صور مضغوطة.", "This file couldn't be compressed while keeping the text, so the pages were converted to compressed images.");
        return raster();
      });
      return p.then(function (b) { return { blob: b, name: baseName(file.name) + "-compressed.pdf", note: note }; });
    });
  }

  /* ---------- Word / PowerPoint / Excel ---------- */
  function compressOffice(file, opt, prog) {
    return needZip().then(function () { return window.JSZip.loadAsync(file); }).then(function (zip) {
      var media = [];
      zip.forEach(function (path, entry) { if (!entry.dir && /(^|\/)(media|Pictures)\//.test(path) && /\.(jpe?g|png)$/i.test(path)) media.push(entry); });
      var orig = {};
      return Promise.all(media.map(function (e) { return e.async("uint8array").then(function (u) { orig[e.name] = u; }); })).then(function () {
        function pass(q, dim) {
          var i = 0;
          function next() {
            if (i >= media.length) return Promise.resolve();
            var e = media[i++], src = orig[e.name], isPng = /\.png$/i.test(e.name);
            prog(tx("ضغط الصورة " + i + " من " + media.length + "…", "Compressing image " + i + " of " + media.length + "…"));
            if (src.length < 12000) { zip.file(e.name, src); return next(); }
            return decodeImage(new Blob([src], { type: isPng ? "image/png" : "image/jpeg" })).then(function (d) {
              /* PNG يبقى PNG (قد تكون فيه شفافية) ونكتفي بتصغير أبعاده */
              if (isPng && Math.max(d.w, d.h) <= dim) { URL.revokeObjectURL(d.url); return null; }
              var cv = drawScaled(d, dim, !isPng); URL.revokeObjectURL(d.url);
              return canvasBlob(cv, isPng ? "image/png" : "image/jpeg", q).then(readBuf);
            }, function () { return null; }).then(function (ab) {
              zip.file(e.name, ab && ab.byteLength < src.length ? new Uint8Array(ab) : src);
            }).then(next);
          }
          return next().then(function () {
            prog(tx("حفظ الملف…", "Saving the file…"));
            return zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 9 }, mimeType: file.type || "application/octet-stream" });
          });
        }
        var steps = ladder(opt.q), k = 0, best = null;
        function go() {
          var s = steps[k++];
          return pass(s[0], Math.round(opt.dim * s[1])).then(function (b) {
            if (!best || b.size < best.size) best = b;
            if (!opt.target || b.size <= opt.target || k >= steps.length || !media.length) return best;
            return go();
          });
        }
        return go().then(function (b) {
          return { blob: b, name: baseName(file.name) + "-compressed." + extOf(file.name),
            note: media.length ? "" : tx("لا توجد صور داخل هذا الملف، فالتصغير الممكن محدود.", "There are no images inside this file, so the possible saving is limited.") };
        });
      });
    });
  }

  /* ---------- أي ملف آخر ---------- */
  function compressOther(file, opt, prog) {
    prog(tx("ضغط الملف في أرشيف ZIP…", "Packing the file into a ZIP archive…"));
    return needZip().then(function () {
      var z = new window.JSZip(); z.file(file.name, file);
      return z.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 9 } });
    }).then(function (b) {
      return { blob: b, name: file.name + ".zip",
        note: tx("هذا النوع من الملفات يُضغط في أرشيف ZIP دون تغيير محتواه، لذلك لا يمكن التحكم بالجودة أو الوصول لأي حجم مطلوب.", "This type of file is packed into a ZIP archive without changing its content, so quality and target size can't be controlled.") };
    });
  }

  /* ---------- الواجهة ---------- */
  var KIND_ICO = { pdf: "📕", image: "🖼️", office: "📄", other: "🗂️" };

  function render() {
    var lv = Object.keys(LEVELS).map(function (k) {
      var L = LEVELS[k];
      return '<button type="button" class="cz-level' + (k === S.level ? " on" : "") + '" data-lv="' + k + '"><b>' + esc(tx(L.ar, L.en)) + "</b><small>" + esc(tx(L.sar, L.sen)) + "</small></button>";
    }).join("");
    var html = M.banner({ ar: "ضغط الملفات", en: "Compress files" },
        { ar: "صغّر حجم ملفات PDF والصور وملفات Word لتناسب حد الرفع في بوابات المنح، بالحجم والجودة التي تختارها.", en: "Shrink PDFs, images and Word files to fit scholarship portal upload limits, at the size and quality you choose." }) +
      '<div class="mep-wrap cz" style="margin-top:22px">' +
        '<p class="cz-private">🔒 ' + esc(tx("ملفاتك لا تغادر جهازك: الضغط يتم بالكامل داخل المتصفح ولا نرفع أي ملف إلى خادم.", "Your files never leave your device: compression runs entirely in your browser and nothing is uploaded.")) + "</p>" +
        '<label class="cz-drop" id="czDrop" tabindex="0">' +
          '<input type="file" id="czInput" multiple hidden>' +
          '<span class="cz-drop-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m14 10 7-7"/><path d="M20 10h-6V4"/><path d="m3 21 7-7"/><path d="M4 14h6v6"/></svg></span>' +
          "<b>" + esc(tx("اختر الملفات أو اسحبها هنا", "Choose files or drop them here")) + "</b>" +
          "<small>" + esc(tx("PDF، صور (JPG، PNG، WebP)، Word، PowerPoint، Excel، أو أي ملف آخر", "PDF, images (JPG, PNG, WebP), Word, PowerPoint, Excel, or any other file")) + "</small>" +
        "</label>" +
        '<div id="czList" class="cz-list"></div>' +
        '<section class="mep-section cz-opts" id="czOpts" hidden>' +
          "<h3>" + esc(tx("مستوى الضغط", "Compression level")) + "</h3>" +
          '<div class="cz-levels">' + lv + "</div>" +
          '<div class="cz-row"><label for="czQ">' + esc(tx("الجودة", "Quality")) + ' <output id="czQv">' + S.q + "%</output></label>" +
            '<input type="range" id="czQ" min="10" max="95" step="1" value="' + S.q + '"></div>' +
          '<div class="cz-row"><label for="czT">' + esc(tx("الحجم المطلوب (اختياري)", "Target size (optional)")) + "</label>" +
            '<div class="cz-target"><input type="number" id="czT" min="0" step="any" inputmode="decimal" placeholder="' + esc(tx("مثلًا 500", "e.g. 500")) + '">' +
            '<select id="czU"><option value="KB">KB</option><option value="MB">MB</option></select></div>' +
            "<small>" + esc(tx("اكتب حد الرفع المسموح في البوابة، وسنصغّر الملف حتى يصبح أقل منه قدر الإمكان.", "Enter the portal's upload limit and we'll shrink the file to fit under it where possible.")) + "</small></div>" +
          '<div class="cz-row" data-for="pdf" hidden><label>' + esc(tx("طريقة ضغط PDF", "PDF method")) + "</label>" +
            '<div class="cz-seg" data-k="pdfMode">' +
              '<button type="button" data-v="smart" class="on">' + esc(tx("ذكي (يبقى النص قابلًا للنسخ)", "Smart (text stays selectable)")) + "</button>" +
              '<button type="button" data-v="raster">' + esc(tx("أقصى ضغط (الصفحات كصور)", "Maximum (pages as images)")) + "</button></div></div>" +
          '<div class="cz-row" data-for="image" hidden><label>' + esc(tx("صيغة الصورة الناتجة", "Output image format")) + "</label>" +
            '<div class="cz-seg" data-k="imgFmt">' +
              '<button type="button" data-v="jpeg" class="on">JPG</button><button type="button" data-v="webp">WebP</button><button type="button" data-v="png">PNG</button></div>' +
            "<small>" + esc(tx("JPG هي الأنسب لبوابات التقديم. PNG تحافظ على الشفافية (مثل التوقيع) لكنها أكبر حجمًا.", "JPG suits application portals best. PNG keeps transparency (e.g. a signature) but is larger.")) + "</small></div>" +
          '<button type="button" class="mep-btn cz-go" id="czGo">' + esc(tx("اضغط الملفات", "Compress files")) + "</button>" +
        "</section>" +
        '<div id="czAll" class="cz-all" hidden></div>' +
        '<section class="mep-section"><h3>💡 ' + esc(tx("نصائح سريعة", "Quick tips")) + "</h3><ul>" +
          "<li>" + esc(tx("معظم بوابات المنح تحدد حجم كل ملف بين 500KB و2MB. اكتب الحد في خانة «الحجم المطلوب».", "Most scholarship portals cap each file between 500KB and 2MB. Enter the cap in “Target size”.")) + "</li>" +
          "<li>" + esc(tx("للشهادات وجواز السفر الممسوحة ضوئيًا: «ضغط موصى به» يبقي النص واضحًا ويصغّر الملف كثيرًا.", "For scanned certificates and passports, “Recommended” keeps text legible while shrinking a lot.")) + "</li>" +
          "<li>" + esc(tx("بعد الضغط افتح الملف وتأكد أن الأختام والأرقام مقروءة قبل رفعه.", "After compressing, open the file and check that stamps and numbers are legible before uploading.")) + "</li>" +
          "<li>" + esc(tx("«أقصى ضغط» في PDF يحوّل الصفحات إلى صور، فلا يمكن نسخ النص منها بعد ذلك.", "PDF “Maximum” turns pages into images, so the text can no longer be copied.")) + "</li>" +
        "</ul></section>" +
      "</div>";
    M.mount("compress", html);
    wire();
  }

  function wire() {
    var input = $("#czInput"), drop = $("#czDrop");
    input.addEventListener("change", function () { add(input.files); input.value = ""; });
    drop.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); } });
    ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
    ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("over"); }); });
    drop.addEventListener("drop", function (e) { if (e.dataTransfer && e.dataTransfer.files) add(e.dataTransfer.files); });

    document.querySelectorAll(".cz-level").forEach(function (b) {
      b.addEventListener("click", function () {
        S.level = b.getAttribute("data-lv"); S.q = LEVELS[S.level].q;
        document.querySelectorAll(".cz-level").forEach(function (x) { x.classList.toggle("on", x === b); });
        $("#czQ").value = S.q; $("#czQv").textContent = S.q + "%";
      });
    });
    $("#czQ").addEventListener("input", function (e) {
      S.q = +e.target.value; $("#czQv").textContent = S.q + "%";
    });
    $("#czT").addEventListener("input", function (e) { S.target = e.target.value; });
    $("#czU").addEventListener("change", function (e) { S.unit = e.target.value; });
    document.querySelectorAll(".cz-seg").forEach(function (seg) {
      seg.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        S[seg.getAttribute("data-k")] = b.getAttribute("data-v");
        seg.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      });
    });
    $("#czGo").addEventListener("click", run);
  }

  function add(files) {
    Array.prototype.forEach.call(files || [], function (f) {
      S.items.push({ id: Math.random().toString(36).slice(2), file: f, kind: kindOf(f), status: "ready" });
    });
    paint();
  }

  function paint() {
    var list = $("#czList");
    list.innerHTML = S.items.map(function (it) {
      var r = it.result, body;
      if (it.status === "done") {
        var saved = Math.round((1 - r.blob.size / it.file.size) * 100);
        var tgt = it.target;
        body = '<div class="cz-res"><span class="cz-sizes">' + sz(it.file.size) + ARROW + "<b>" + sz(r.blob.size) + "</b></span>" +
          (saved > 0 ? '<span class="cz-saved"><bdi dir="ltr">−' + saved + "%</bdi></span>" : "") +
          '<a class="mep-btn cz-dl" href="' + r.url + '" download="' + esc(r.name) + '">⬇️ ' + esc(tx("تحميل", "Download")) + "</a></div>" +
          (r.same ? '<p class="cz-msg">' + esc(tx("الملف مضغوط أصلًا ولم نستطع تصغيره أكثر بهذه الإعدادات، فهذه نسخته الأصلية. جرّب «ضغط قوي».", "The file is already compact and couldn't be reduced further with these settings, so this is the original. Try “Strong”.")) + "</p>" : "") +
          (tgt && r.blob.size > tgt ? '<p class="cz-msg warn">' + esc(tx("لم نصل إلى " + iso(fmtSize(tgt)) + "؛ هذا أصغر حجم أمكن مع بقاء الملف مقروءًا.", "Couldn't reach " + iso(fmtSize(tgt)) + "; this is the smallest size that keeps the file readable.")) + "</p>"
            : tgt ? '<p class="cz-msg ok">✓ ' + esc(tx("أقل من الحجم المطلوب (" + iso(fmtSize(tgt)) + ")", "Under your target (" + iso(fmtSize(tgt)) + ")")) + "</p>" : "") +
          (r.note ? '<p class="cz-msg">' + esc(r.note) + "</p>" : "");
      } else if (it.status === "work") {
        body = '<div class="cz-work"><i class="cz-spin"></i><span>' + esc(it.msg || tx("جارٍ الضغط…", "Compressing…")) + "</span></div>";
      } else if (it.status === "error") {
        body = '<p class="cz-msg warn">' + esc(it.msg) + "</p>";
      } else {
        body = '<span class="cz-sizes">' + sz(it.file.size) + "</span>";
      }
      return '<div class="cz-item" data-id="' + it.id + '"><span class="cz-ico">' + KIND_ICO[it.kind] + '</span><div class="cz-main"><div class="cz-name">' + esc(it.file.name) + "</div>" + body + "</div>" +
        (S.busy ? "" : '<button type="button" class="cz-x" aria-label="' + esc(tx("إزالة", "Remove")) + '">×</button>') + "</div>";
    }).join("");
    list.querySelectorAll(".cz-x").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.closest(".cz-item").getAttribute("data-id");
        S.items = S.items.filter(function (x) { if (x.id === id && x.result) URL.revokeObjectURL(x.result.url); return x.id !== id; });
        paint();
      });
    });
    var kinds = {}; S.items.forEach(function (x) { kinds[x.kind] = 1; });
    $("#czOpts").hidden = !S.items.length;
    document.querySelectorAll("[data-for]").forEach(function (r) { r.hidden = !kinds[r.getAttribute("data-for")]; });
    var go = $("#czGo"); go.disabled = S.busy;
    go.textContent = S.busy ? tx("جارٍ الضغط…", "Compressing…") : tx("اضغط الملفات", "Compress files");
    var done = S.items.filter(function (x) { return x.status === "done"; });
    var all = $("#czAll");
    all.hidden = S.busy || done.length < 2;
    if (!all.hidden) {
      var before = 0, after = 0; done.forEach(function (x) { before += x.file.size; after += x.result.blob.size; });
      all.innerHTML = "<span>" + esc(tx("المجموع", "Total")) + ": " + sz(before) + ARROW + "<b>" + sz(after) + "</b></span>" +
        '<button type="button" class="mep-btn" id="czZip">⬇️ ' + esc(tx("تحميل الكل (ZIP)", "Download all (ZIP)")) + "</button>";
      $("#czZip").addEventListener("click", downloadAll);
    }
  }

  function downloadAll() {
    var done = S.items.filter(function (x) { return x.status === "done"; });
    needZip().then(function () {
      var z = new window.JSZip(), used = {};
      done.forEach(function (x) {
        var n = x.result.name, i = 1;
        while (used[n]) n = baseName(x.result.name) + "-" + (++i) + (extOf(x.result.name) ? "." + extOf(x.result.name) : "");
        used[n] = 1; z.file(n, x.result.blob);
      });
      return z.generateAsync({ type: "blob", compression: "STORE" });
    }).then(function (b) {
      var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "compressed-files.zip";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
    });
  }

  function run() {
    if (S.busy) return;
    var todo = S.items.filter(function (x) { return x.status !== "work"; });
    if (!todo.length) return;
    var L = LEVELS[S.level], target = targetBytes();
    var opt = { q: S.q / 100, dpi: L.dpi, dim: L.dim, target: target, pdfMode: S.pdfMode, fmt: S.imgFmt };
    /* الجودة اليدوية تؤثر أيضًا في الدقة والأبعاد */
    var f = Math.max(0.55, Math.min(1.25, 0.55 + S.q / 100 * 0.8)) / Math.max(0.55, Math.min(1.25, 0.55 + L.q / 100 * 0.8));
    opt.dpi = Math.round(L.dpi * f); opt.dim = Math.round(L.dim * f);
    S.busy = true;
    var i = 0;
    function next() {
      if (i >= todo.length) { S.busy = false; paint(); return; }
      var it = todo[i++];
      if (it.result) { URL.revokeObjectURL(it.result.url); it.result = null; }
      it.status = "work"; it.msg = ""; it.target = target; paint();
      var prog = function (m) {
        it.msg = m;
        var el = document.querySelector('.cz-item[data-id="' + it.id + '"] .cz-work span');
        if (el) el.textContent = m;
      };
      var fn = { pdf: compressPdf, image: compressImage, office: compressOffice, other: compressOther }[it.kind];
      /* نمنح المتصفح لحظة ليرسم حالة «جارٍ الضغط» */
      new Promise(function (ok) { setTimeout(ok, 30); }).then(function () { return fn(it.file, opt, prog); }).then(function (r) {
        if (r.blob.size >= it.file.size) {
          /* لا نعطي الطالب ملفًا أكبر من الأصلي */
          r = { blob: it.file, name: it.file.name, same: true, note: it.kind === "other" ? "" : r.note };
        }
        r.url = URL.createObjectURL(r.blob);
        it.result = r; it.status = "done";
      }, function (err) {
        console.error(err);
        it.status = "error";
        it.msg = /password|encrypt/i.test(String(err && (err.name + err.message)))
          ? tx("هذا الملف محمي بكلمة مرور. أزل الحماية أولًا ثم حاول مجددًا.", "This file is password-protected. Remove the protection first, then try again.")
          : (err && err.message && /[؀-ۿ]/.test(err.message) ? err.message : tx("تعذّر ضغط هذا الملف. قد يكون تالفًا أو بصيغة غير مدعومة.", "Couldn't compress this file. It may be damaged or in an unsupported format."));
      }).then(next);
    }
    next();
  }

  window.MEPCOMPRESS = { render: render, _impl: { compressPdf: compressPdf, compressImage: compressImage, compressOffice: compressOffice, compressOther: compressOther } };
})();
