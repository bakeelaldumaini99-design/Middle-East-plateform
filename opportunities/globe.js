/* MEEP globe: a light interactive 3D globe drawn on canvas (no library).
   Land dots precomputed from Natural Earth 1:50m land (public domain) via world-atlas (ISC).
   3D scholarship explorer: every country with a scholarship, program page or exchange seats on the platform
   (data: scholarships-index.js, refreshed live from the database) is a marker linked to Yemen.
   Tap/click a marker or a country chip to see its scholarships and pages; drag to rotate, pinch or +/- to zoom.
   The canvas is decorative (aria-hidden); the chips and the panel are real HTML buttons and links. */
(function () {
  "use strict";
  var DOTS = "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aAAAAWgAEgFoACQBaAA3AWgASQFoAFsBaABtAWgAgAFoAJIBaACkAWgAtwFoAMkBaADbAWgA7QFoAAADaAASA2gA2wNoACQEegCc/HoAr/x6ADD9egBs/3oAf/96AJH/egCk/3oAtv96AMn/egDb/3oA7v96AAAAegASAHoAJQB6ADcAegBKAHoAXAB6AG8AegCBAHoAlAB6AKYAegC5AHoAywB6AN4AegDwAHoAAgF6ABUBegAnAXoAOgF6AEwBegBfAXoAcQF6AIQBegCWAXoAqQF6APUCegAHA3oAGgN6AOUDegAKBHoAHAR6AC8EegBBBHoAsAR6ANUEjAB8/IwAj/yMAKH8jAC0/IwAYv+MAHX/jACH/4wAmv+MAKz/jAC//4wA0v+MAOT/jAD3/4wACQCMABwAjAAuAIwAQQCMAFQAjABmAIwAeQCMAIsAjACeAIwAsACMAMMAjADVAIwA6ACMAPsAjAANAYwAIAGMADIBjABFAYwAVwGMAGoBjAB8AYwAjwGMALQBjADHAYwA2QGMAPACjAACA4wAFQOMAOEDjADzA4wABgSMABgEjAArBIwAPgSMAL8EjADSBJ4AOvyeAGD8ngBz/J4AhfyeAJj8ngCr/J4AYf+eAHP/ngCG/54Amf+eAKz/ngC+/54A0f+eAOT/ngD3/54ACQCeABwAngAvAJ4AQgCeAFQAngBnAJ4AegCeAI0AngCfAJ4AsgCeAMUAngDYAJ4A6gCeAP0AngAQAZ4AIwGeADUBngBIAZ4AWwGeAG4BngCAAZ4AuQGeAMsBngDeAZ4A8QGeAAQCngDlAp4A9wKeAAoDngAdA54A2AOeAOsDngD+A54AEQSeACMEngA2BJ4AuQSwABn8sAAs/LAAP/ywAFL8sABk/LAAd/ywAIr8sABp/7AAfP+wAI//sACi/7AAtf+wAMf/sADa/7AA7f+wAAAAsAATALAAJgCwADkAsABLALAAXgCwAHEAsACEALAAlwCwAKoAsAC8ALAAzwCwAOIAsAD1ALAACAGwABsBsAAuAbAAQAGwAFMBsABmAbAAeQGwALIBsADEAbAA1wGwAOoBsAD9AbAAEAKwACMCsADfArAA8gKwAAUDsAAYA7AAKgOwAD0DsADBA7AA1AOwAOcDsAD6A7AADQSwAB8EsAC2BMIA6PvCAPv7wgAO/MIAIvzCADX8wgCB/MIAlPzCACz9wgA//cIAaP/CAHv/wgCO/8IAof/CALT/wgDH/8IA2v/CAO3/wgAAAMIAEwDCACYAwgA5AMIATADCAF8AwgByAMIAhQDCAJgAwgCrAMIAvgDCANIAwgDlAMIA+ADCAAsBwgAeAcIAMQHCAEQBwgBXAcIAagHCAKMBwgC2AcIAyQHCANwBwgDvAcIAAgLCABUCwgAoAsIAOwLCAOcCwgD6AsIADQPCACADwgAzA8IARgPCALgDwgDLA8IA3gPCAPIDwgAFBMIAGATCAFEE1AD1+9QACPzUABv81AAv/NQAfPzUAI/81ADw/NQAA/3UAFv/1ABv/9QAgv/UAJb/1ACp/9QAvP/UAND/1ADj/9QA9v/UAAoA1AAdANQAMADUAEQA1ABXANQAagDUAH4A1ACRANQApQDUALgA1ADLANQA3wDUAPIA1AAFAdQAGQHUACwB1AA/AdQAUwHUAGYB1ACNAdQAoAHUALMB1ADHAdQA2gHUAO4B1AABAtQAFALUACgC1AA7AtQAwgLUAOkC1AD9AtQAEAPUACMD1AA3A9QASgPUAF0D1ACrA9QAvgPUANED1ADlA9QA+APUAAsE1AAfBOYA6fvmAP375gAQ/OYAJPzmANT85gBt/+YAgf/mAJT/5gCo/+YAvP/mAM//5gDj/+YA9v/mAAoA5gAdAOYAMQDmAEQA5gBYAOYAbADmAH8A5gCTAOYApgDmALoA5gDNAOYA4QDmAPUA5gAIAeYAHAHmAC8B5gBDAeYAVgHmAJEB5gClAeYAuAHmAMwB5gDfAeYA8wHmAAYC5gAaAuYALgLmAEEC5gC3AuYAygLmAN4C5gDxAuYABQPmABgD5gAsA+YAQAPmAFMD5gBnA+YAegPmAI4D5gChA+YAtQPmAMgD5gDcA+YA8APmAAME5gAXBOYAKgTmAD4E5gBRBOYAZQTmAHkE5gCMBOYAswT4AKL7+ADK+/gA3vv4APL7+AAF/PgAGfz4AC38+ADz/PgAbP/4AH//+ACT//gAp//4ALv/+ADP//gA4v/4APb/+AAKAPgAHgD4ADEA+ABFAPgAWQD4AG0A+ACBAPgAlAD4AKgA+AC8APgA0AD4AOMA+AD3APgACwH4AB8B+AAzAfgARgH4AFoB+ACCAfgAlQH4AKkB+AC9AfgA0QH4AOUB+AD4AfgANAL4AKoC+AC+AvgA0gL4AOYC+AD6AvgADQP4ACED+AA1A/gASQP4AFwD+ABwA/gAhAP4AJgD+ACsA/gAvwP4ANMD+ADnA/gA+wP4AA4E+AAiBPgANgT4AEoE+ABeBPgAcQT4AIUE+ACZBPgAwAQKAZr7CgHC+woB1vsKAer7CgH++woBEvwKASf8CgHc/AoB8PwKAYf/CgGb/woBsP8KAcT/CgHY/woB7P8KAQAACgEUAAoBKAAKATwACgFQAAoBZQAKAXkACgGNAAoBoQAKAbUACgHJAAoB3QAKAfEACgEFAQoBGgEKAS4BCgFCAQoBfgEKAZIBCgGmAQoBugEKAc8BCgHjAQoBRwIKAVsCCgFvAgoBhAIKAZgCCgGsAgoBwAIKAdQCCgHoAgoB/AIKARADCgEkAwoBOQMKAU0DCgFhAwoBdQMKAYkDCgGdAwoBsQMKAcUDCgHZAwoB7gMKAQIECgEWBAoBKgQKAT4ECgFSBAoBZgQKAXoECgGOBAoBowQcAZH7HAGl+xwBuvscAc77HAHj+xwB9/scAQz8HAEg/BwBNPwcAdj8HAGQ/xwBpP8cAbj/HAHN/xwB4f8cAfb/HAEKABwBHwAcATMAHAFIABwBXAAcAXEAHAGFABwBmQAcAa4AHAHCABwB1wAcAesAHAEAARwBFAEcASkBHAE9ARwBUgEcAWYBHAF6ARwBjwEcAaMBHAG4ARwBzAEcAeEBHAEKAhwBHgIcATMCHAFHAhwBWwIcAXACHAGEAhwBmQIcAa0CHAHCAhwB1gIcAesCHAH/AhwBFAMcASgDHAE8AxwBUQMcAWUDHAF6AxwBjgMcAaMDHAG3AxwBzAMcAeADHAH1AxwBCQQcAR0EHAEyBBwBRgQcAVsEHAFvBBwBhAQcAZgEHAGtBC4BnPsuAbH7LgHG+y4B2/suAfD7LgEE/C4BGfwuAS78LgFD/C4BWPwuAWz8LgGr/C4BwPwuAa3/LgHC/y4B1v8uAev/LgEAAC4BFQAuASoALgE+AC4BUwAuAWgALgF9AC4BkgAuAaYALgG7AC4B0AAuAeUALgH6AC4BDwEuASMBLgE4AS4BTQEuAWIBLgF3AS4BiwEuAaABLgG1AS4BygEuAd8BLgHzAS4BCAIuAR0CLgEyAi4BRwIuAVsCLgFwAi4BhQIuAZoCLgGvAi4BxAIuAdgCLgHtAi4BAgMuARcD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";
  var ORIGIN = { lat: 15.37, lon: 44.19, ar: "اليمن", en: "Yemen" };
  var RAD = Math.PI / 180;
  var LV = { "بكالوريوس": { ar: "بكالوريوس", en: "Bachelor" }, "ماجستير": { ar: "ماجستير", en: "Master's" }, "دكتوراه": { ar: "دكتوراه", en: "PhD" } };
  var BASE = (function () { var sc = document.currentScript && document.currentScript.src; try { return new URL("../", sc || location.href).href; } catch (e) { return "/"; } })();

  function en() { return (document.documentElement.lang || "").indexOf("en") === 0; }
  function tx(o) { return o ? (en() ? (o.en || o.ar) : (o.ar || o.en)) || "" : ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function flag(cc) { return /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(0x1F1E6 + cc.charCodeAt(0) - 65, 0x1F1E6 + cc.charCodeAt(1) - 65) : ""; }
  function clip(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s; }

  function decode(b64) {
    var bin = atob(b64), n = bin.length >> 1, out = new Float32Array(n * 3), k = 0;
    for (var i = 0; i < n; i += 2) {
      var la = (bin.charCodeAt(i * 2) | (bin.charCodeAt(i * 2 + 1) << 8)); if (la > 32767) la -= 65536;
      var lo = (bin.charCodeAt(i * 2 + 2) | (bin.charCodeAt(i * 2 + 3) << 8)); if (lo > 32767) lo -= 65536;
      var v = vec(la / 10, lo / 10); out[k++] = v[0]; out[k++] = v[1]; out[k++] = v[2];
    }
    return out.subarray(0, k);
  }
  function vec(lat, lon) { var a = lat * RAD, b = lon * RAD; return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)]; }
  function slerp(p, q, t) {
    var d = Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])), w = Math.acos(d), s = Math.sin(w);
    if (s < 1e-6) return p.slice();
    var a = Math.sin((1 - t) * w) / s, b = Math.sin(t * w) / s;
    return [p[0] * a + q[0] * b, p[1] * a + q[1] * b, p[2] * a + q[2] * b];
  }
  function inME(x, y, z) { var lat = Math.asin(y) / RAD, lon = Math.atan2(x, z) / RAD; return lat > 11 && lat < 42 && lon > 25 && lon < 63; }

  /* ---------- البيانات: الدول + منح الدليل (ملف مولَّد ثم تحديث حيّ من قاعدة البيانات) ---------- */
  function model(rows) {
    var by = {};
    (rows || []).forEach(function (r) { (by[r.country] = by[r.country] || []).push(r); });
    return (window.MEP_SCH_COUNTRIES || []).map(function (c) {
      var sch = (by[c.c] || []).slice().sort(function (a, b) { return (a.position || 0) - (b.position || 0); });
      var lv = {}; c.lv.forEach(function (x) { lv[x] = 1; }); sch.forEach(function (r) { (r.tags || []).forEach(function (x) { if (LV[x]) lv[x] = 1; }); });
      return { c: c.c, n: c.n, lat: c.lat, lon: c.lon, ex: !!c.ex, unis: c.unis, pages: c.pages, sch: sch, lv: lv, v: vec(c.lat, c.lon) };
    });
  }
  function liveRows(done) {
    var C = window.MEEF_CONFIG || {};
    if (!C.supabaseUrl || !C.supabaseAnonKey || !window.fetch) return;
    fetch(C.supabaseUrl + "/rest/v1/catalog_items?select=slug,country,url,tags,title,summary,meta,position&kind=eq.scholarship&published=eq.true&order=position.asc", { headers: { apikey: C.supabaseAnonKey } })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (rows) { rows = (window.MEPPOLICY ? MEPPOLICY.clean(rows) : rows); if (rows && rows.length) done(rows); })
      .catch(function () {});
  }

  function mount(host, ui) {
    if (!host || host._globe) return; host._globe = 1;
    var cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); host.appendChild(cv);
    var ctx = cv.getContext("2d"); if (!ctx) return;
    var pts = decode(DOTS), me = new Uint8Array(pts.length / 3);
    for (var i = 0; i < me.length; i++) me[i] = inME(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2]) ? 1 : 0;
    var o = vec(ORIGIN.lat, ORIGIN.lon);
    var M = model(window.MEP_SCHOLARSHIPS), sel = null, filt = "";
    function arcsFor() {
      M.forEach(function (c, j) {
        var path = [];
        for (var t = 0; t <= 1.0001; t += 1 / 48) { var p = slerp(o, c.v, t), h = 1 + Math.sin(t * Math.PI) * (0.1 + 0.08 * Math.min(1, Math.acos(Math.max(-1, Math.min(1, o[0] * c.v[0] + o[1] * c.v[1] + o[2] * c.v[2]))) / 1.5)); path.push([p[0] * h, p[1] * h, p[2] * h]); }
        c.path = path; c.ph = j / M.length;
      });
    }
    arcsFor();
    function on(c) { return !filt || (filt === "ex" ? c.ex : !!c.lv[filt]); }

    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var weak = (navigator.connection && navigator.connection.saveData) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
    var still = reduce || weak;
    var lon0 = 50, lat0 = 24, vlon = 0, vlat = 0, zoom = 1, zt = 1, tgt = null, idleAt = 0, W = 0, H = 0, R = 0, dpr = 1, raf = 0, visible = true, t0 = performance.now();
    var ptrs = {}, drag = null, pinch = null, marks = [];

    function size() {
      var w = host.clientWidth || 300; dpr = Math.min(2, window.devicePixelRatio || 1);
      W = w; H = w;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    /* المشهد كحلي في الوضعين: قارات بنقاط ذهبية ومسارات ضوئية ذهبية */
    function pal() {
      return { s0: "#2d5596", s1: "#07122a", rim: "rgba(244,219,165,.7)", glow: "rgba(212,175,103,.34)", dot: "236,192,108", me: "255,238,186", arc: "244,219,165", arc2: "255,214,130",
        off: "120,130,150", lab: "#FFF6E2", labBg: "rgba(11,20,40,.82)", selB: "#F4DBA5" };
    }
    var P = pal();
    function proj(v, cl, sl, cp, sp) {
      var x = v[0] * cl - v[2] * sl, z1 = v[0] * sl + v[2] * cl;
      var y = v[1] * cp - z1 * sp, z = v[1] * sp + z1 * cp;
      return [W / 2 + x * R, H / 2 - y * R, z];
    }
    function draw(now) {
      R = W * 0.4 * zoom;
      var cl = Math.cos(lon0 * RAD), sl = Math.sin(lon0 * RAD), cp = Math.cos(lat0 * RAD), sp = Math.sin(lat0 * RAD);
      ctx.clearRect(0, 0, W, H);
      var cx = W / 2, cy = H / 2;
      var g = ctx.createRadialGradient(cx, cy, R * 0.8, cx, cy, R * 1.25); g.addColorStop(0, P.glow); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, 7); ctx.fill();
      var s = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R); s.addColorStop(0, P.s0); s.addColorStop(1, P.s1);
      ctx.fillStyle = s; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      ctx.strokeStyle = P.rim; ctx.lineWidth = 1.2; ctx.stroke();
      var ds = Math.max(1, R / 150);
      for (var i = 0, n = pts.length; i < n; i += 3) {
        var p = proj([pts[i], pts[i + 1], pts[i + 2]], cl, sl, cp, sp);
        if (p[2] < 0.02 || p[0] < -4 || p[0] > W + 4 || p[1] < -4 || p[1] > H + 4) continue;
        var a = 0.32 + p[2] * 0.68, m = me[i / 3];
        ctx.fillStyle = "rgba(" + (m ? P.me : P.dot) + "," + (m ? 1 : a * 0.92).toFixed(2) + ")";
        var r = (m ? 1.12 : 1) * Math.min(2.4, ds) * (0.62 + p[2] * 0.5);
        ctx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
      }
      var hl = ctx.createRadialGradient(cx - R * 0.45, cy - R * 0.55, 0, cx - R * 0.45, cy - R * 0.55, R * 1.1); hl.addColorStop(0, "rgba(255,255,255,.13)"); hl.addColorStop(0.5, "rgba(255,255,255,0)");
      var sh = ctx.createRadialGradient(cx + R * 0.35, cy + R * 0.4, R * 0.2, cx, cy, R * 1.02); sh.addColorStop(0, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,.35)");
      ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.fillStyle = hl; ctx.fill();
      var at = ctx.createRadialGradient(cx, cy, R * 0.86, cx, cy, R * 1.04); at.addColorStop(0, "rgba(120,170,255,0)"); at.addColorStop(0.8, "rgba(140,185,255,.22)"); at.addColorStop(1, "rgba(140,185,255,0)");
      ctx.fillStyle = at; ctx.beginPath(); ctx.arc(cx, cy, R * 1.04, 0, 7); ctx.fill();
      var tt = still ? 0.999 : Math.max(0, (now - t0) / 2800) % 1;
      marks = [];
      M.forEach(function (c) {
        var act = on(c), pr = c.path.map(function (v) { return proj(v, cl, sl, cp, sp); });
        if (act) {
          ctx.lineWidth = sel === c ? 2.2 : 1.3; ctx.lineCap = "round";
          for (var k = 1; k < pr.length; k++) {
            var a = pr[k - 1], b = pr[k]; if (a[2] < -0.05 || b[2] < -0.05) continue;
            ctx.strokeStyle = "rgba(" + P.arc + "," + ((sel && sel !== c ? 0.12 : 0.25) + Math.max(0, b[2]) * (sel && sel !== c ? 0.15 : 0.45)).toFixed(2) + ")";
            ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          }
          if (!still && (!sel || sel === c)) {
            var ph = (tt + c.ph) % 1, hp = pr[Math.floor(ph * (pr.length - 1))];
            if (hp && hp[2] > 0) { ctx.fillStyle = "rgba(" + P.arc2 + ",.95)"; ctx.shadowColor = "rgba(" + P.arc2 + ",.9)"; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(hp[0], hp[1], 2.4, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
          }
        }
        var e = proj(c.v, cl, sl, cp, sp);
        if (e[2] > 0.02) {
          if (act) {
            var pulse = still ? 0.5 : ((Math.max(0, now) / 1400 + c.ph) % 1);
            ctx.strokeStyle = "rgba(" + P.arc2 + "," + (0.8 * (1 - pulse)).toFixed(2) + ")"; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(e[0], e[1], 3 + pulse * 9, 0, 7); ctx.stroke();
            ctx.fillStyle = "rgba(" + P.arc2 + ",1)"; ctx.beginPath(); ctx.arc(e[0], e[1], sel === c ? 4.2 : 3, 0, 7); ctx.fill();
            if (sel === c) { ctx.strokeStyle = P.selB; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(e[0], e[1], 8, 0, 7); ctx.stroke(); }
          } else { ctx.fillStyle = "rgba(" + P.off + ",.55)"; ctx.beginPath(); ctx.arc(e[0], e[1], 2.2, 0, 7); ctx.fill(); }
          marks.push({ c: c, x: e[0], y: e[1], z: e[2], act: act });
        }
      });
      var op = proj(o, cl, sl, cp, sp), boxes = [];
      if (op[2] > 0) {
        ctx.fillStyle = "rgba(" + P.arc + ",1)"; ctx.beginPath(); ctx.arc(op[0], op[1], 4, 0, 7); ctx.fill();
        ctx.strokeStyle = "rgba(" + P.arc2 + ",.9)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(op[0], op[1], 7, 0, 7); ctx.stroke();
        if (W >= 420 || sel) label(en() ? ORIGIN.en : ORIGIN.ar, op[0], op[1] + 18, 1, boxes, true);
      }
      /* الأسماء: المختارة أولًا ثم الأقرب للناظر، دون تداخل */
      marks.slice().sort(function (a, b) { return (b.c === sel) - (a.c === sel) || b.z - a.z; }).forEach(function (m) {
        if (m.z > 0.25 && (m.c === sel || (m.act && W >= 420))) label(en() ? m.c.n[1] : m.c.n[0], m.x, m.y - 12, m.z, boxes, m.c === sel);
      });
    }
    function label(txt, x, y, z, boxes, force) {
      ctx.font = "700 " + (W > 380 ? 12 : 10.5) + "px 'MEP Sans', Tajawal, sans-serif";
      var w = ctx.measureText(txt).width + 12, b = [x - w / 2, y - 9, x + w / 2, y + 9];
      if (!force && boxes.some(function (q) { return b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]; })) return;
      boxes.push(b);
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.globalAlpha = Math.min(1, z * 1.3);
      ctx.fillStyle = P.labBg; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(b[0], b[1], w, 18, 9); else ctx.rect(b[0], b[1], w, 18); ctx.fill();
      ctx.fillStyle = P.lab; ctx.fillText(txt, x, y + 0.5); ctx.globalAlpha = 1;
    }
    function clampLat(v) { return Math.max(-50, Math.min(65, v)); }
    function frame(now) {
      raf = 0;
      var moving = false;
      if (Math.abs(zt - zoom) > 0.002) { zoom += (zt - zoom) * 0.18; moving = true; } else zoom = zt;
      if (!drag && !pinch) {
        if (tgt) {
          var dl = ((tgt[0] - lon0 + 540) % 360) - 180, dp = tgt[1] - lat0;
          lon0 += dl * 0.12; lat0 += dp * 0.12; moving = true;
          if (Math.abs(dl) < 0.05 && Math.abs(dp) < 0.05) { lon0 = tgt[0]; lat0 = tgt[1]; tgt = null; }
        } else if (Math.abs(vlon) > 0.01 || Math.abs(vlat) > 0.01) { lon0 += vlon; lat0 = clampLat(lat0 + vlat); vlon *= 0.94; vlat *= 0.94; moving = true; }
        else if (!sel && now - idleAt > 2500) { var target = 48 + Math.sin(now / 9000) * 42; lon0 += (target - lon0) * 0.02; lat0 += (24 - lat0) * 0.02; }
      }
      draw(now);
      if (visible && !document.hidden && (!still || moving)) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }
    function setZoom(z) { zt = Math.max(0.85, Math.min(2.6, z)); if (still) zoom = zt; kick(); if (ui) ui.zoomed(zt); }

    /* ---------- المؤشر: سحب للتدوير، قرصة للتكبير، نقرة لاختيار دولة ---------- */
    function rel(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    cv.addEventListener("pointerdown", function (e) {
      ptrs[e.pointerId] = rel(e); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      var ids = Object.keys(ptrs);
      if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: zt }; drag = null; return; }
      drag = { x: e.clientX, y: e.clientY, l: lon0, p: lat0, lx: e.clientX, ly: e.clientY, t: performance.now(), moved: 0 }; vlon = vlat = 0; tgt = null;
      host.classList.add("grab");
    });
    cv.addEventListener("pointermove", function (e) {
      if (!(e.pointerId in ptrs)) { hover(e); return; }
      ptrs[e.pointerId] = rel(e);
      if (pinch) { var ids = Object.keys(ptrs); if (ids.length < 2) return; var a = ptrs[ids[0]], b = ptrs[ids[1]]; setZoom(pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d); return; }
      if (!drag) return;
      var k = 180 / (Math.PI * R);
      drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y));
      lon0 = drag.l - (e.clientX - drag.x) * k; lat0 = clampLat(drag.p + (e.clientY - drag.y) * k);
      vlon = -(e.clientX - drag.lx) * k * 0.6; vlat = (e.clientY - drag.ly) * k * 0.6; drag.lx = e.clientX; drag.ly = e.clientY;
      if (still) draw(performance.now()); else kick();
    });
    function up(e) {
      var wasTap = drag && drag.moved < 7 && performance.now() - drag.t < 600, at = e && rel(e);
      delete ptrs[e.pointerId]; if (Object.keys(ptrs).length < 2) pinch = null;
      if (!drag) return; drag = null; idleAt = performance.now(); host.classList.remove("grab");
      if (still) { vlon = vlat = 0; }
      if (wasTap && at) { var m = hit(at[0], at[1]); if (m) select(m.c.c, true); else if (sel) select(null); vlon = vlat = 0; }
      kick();
    }
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    function hit(x, y) { var best = null, bd = 22; marks.forEach(function (m) { var d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; best = m; } }); return best; }
    function hover(e) { if (e.pointerType !== "mouse") return; var a = rel(e); cv.style.cursor = hit(a[0], a[1]) ? "pointer" : ""; }
    cv.addEventListener("dblclick", function () { setZoom(zt * 1.4); });

    function select(code, fromGlobe) {
      sel = null; idleAt = performance.now() + 2000; M.forEach(function (c) { if (c.c === code) sel = c; });
      if (sel) { tgt = [sel.lon, Math.max(-40, Math.min(60, sel.lat))]; if (still) { lon0 = tgt[0]; lat0 = tgt[1]; tgt = null; } }
      if (ui) ui.show(sel, fromGlobe);
      if (still) draw(performance.now()); else kick();
    }

    size(); draw(performance.now()); host.classList.add("on");
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) kick(); }).observe(host);
    document.addEventListener("visibilitychange", kick);
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { size(); draw(performance.now()); }, 150); });
    new MutationObserver(function () { P = pal(); if (ui) ui.render(); draw(performance.now()); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "lang"] });
    kick();
    var api = {
      countries: function () { return M; }, select: select, selected: function () { return sel; },
      filter: function (f) { filt = f || ""; if (sel && !on(sel)) select(null); if (still) draw(performance.now()); else kick(); },
      isOn: on, zoom: function (d) { setZoom(d ? zt * d : 1); }, zoomLevel: function () { return zt; },
      update: function (rows) { var code = sel && sel.c; M = model(rows); arcsFor(); sel = null; if (code) M.forEach(function (c) { if (c.c === code) sel = c; }); if (ui) ui.render(); kick(); }
    };
    return api;
  }

  /* أيقونات المراحل وصور المعالم (Wikimedia Commons، انظر assets/scholar/land/CREDITS.md) */
  var SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">';
  var LVIC = {
    all: SV + '<path d="m12 3 9 4.5-9 4.5-9-4.5z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>',
    "بكالوريوس": SV + '<path d="M2 9.5 12 5l10 4.5-10 4.5z"/><path d="M6 11.3v4.2c0 1.4 2.7 2.8 6 2.8s6-1.4 6-2.8v-4.2"/><path d="M21 10v5"/></svg>',
    "ماجستير": SV + '<path d="M2 5.5c3.3-1 6.7-1 10 1.2 3.3-2.2 6.7-2.2 10-1.2v13c-3.3-1-6.7-1-10 1.2-3.3-2.2-6.7-2.2-10-1.2z"/><path d="M12 6.7v13.2"/></svg>',
    "دكتوراه": SV + '<path d="M6 20h12"/><path d="M8 20a6 6 0 0 1 8.5-8.5"/><path d="m10.5 4 4 4-3.2 3.2-4-4z"/><path d="m13.6 6.9 1.6-1.6"/><path d="M9 14.5h4"/></svg>',
    ex: SV + '<circle cx="12" cy="12" r="6.5"/><path d="M5.5 12h13M12 5.5c2 2 2 11 0 13M12 5.5c-2 2-2 11 0 13"/><path d="M3 8.5A9.5 9.5 0 0 1 17 3.6"/><path d="m17.5 1.8-.4 1.9 1.9.4"/><path d="M21 15.5A9.5 9.5 0 0 1 7 20.4"/><path d="m6.5 22.2.4-1.9-1.9-.4"/></svg>'
  };
  var LAND = {"CN": "Daniel Case · CC BY-SA 3.0", "TR": "Constantin Barbu · CC BY 2.0", "MY": "cloud.shepherd · CC BY 2.0", "RU": "Юрий Д.К. · CC BY 4.0", "DE": "Leonhard Lenz · CC BY-SA 4.0", "DZ": "Abderrahmane boudjenane · CC BY-SA 4.0", "CU": "Kate Perez · CC BY-SA 4.0", "TN": "Skiki · CC BY-SA 3.0", "KZ": "Matti Blume · CC BY-SA 4.0", "SA": "Sammy Six · CC BY 2.0", "HU": "David Spigiel · CC BY-SA 4.0", "MA": "Milamber's portfolio · CC BY 2.0"};
  function count(n) {
    if (en()) return n + (n === 1 ? " scholarship" : " scholarships");
    return n + (n === 1 || n > 10 ? " منحة" : " منح");
  }
  /* ---------- الواجهة النصية: مرشحات المرحلة، أزرار الدول، لوحة التفاصيل ---------- */
  function explorer(box, wrap, listOnly) {
    var G = null;
    var L = {
      title: { ar: "الدول المانحة على المنصة", en: "Scholarship countries on the platform" },
      hint: listOnly ? { ar: "اضغط دولة لترى منحها", en: "Tap a country to see its scholarships" } : { ar: "اضغط دولة على الكرة أو من القائمة لترى منحها", en: "Tap a country on the globe or in the list to see its scholarships" },
      all: { ar: "الكل", en: "All" }, ex: { ar: "التبادل الثقافي", en: "Cultural exchange" }, exs: { ar: "تبادل ثقافي", en: "Exchange" },
      sch: { ar: "منحة في الدليل", en: "scholarships in the directory" }, unis: { ar: "جامعة", en: "universities" },
      pages: { ar: "أدلة وصفحات المنصة", en: "Platform guides and pages" }, allSch: { ar: "كل منح الدولة", en: "All scholarships here" },
      country: { ar: "صفحة الدولة", en: "Country page" }, close: { ar: "إغلاق", en: "Close" }, dl: { ar: "الموعد", en: "Deadline" },
      zin: { ar: "تكبير", en: "Zoom in" }, zout: { ar: "تصغير", en: "Zoom out" }, zreset: { ar: "إعادة الضبط", en: "Reset view" },
      none: { ar: "لا توجد منح مفصّلة لهذه الدولة في الدليل بعد؛ راجع الصفحات أدناه.", en: "No detailed scholarships for this country in the directory yet; see the pages below." },
      region: { ar: "مستكشف المنح", en: "Scholarship explorer" },
      photo: { ar: "الصورة", en: "Photo" }, credits: { ar: "صور المعالم من Wikimedia Commons بتراخيص CC — المصادر والمؤلفون", en: "Landmark photos from Wikimedia Commons under CC licences — sources and authors" }
    };
    var filt = "";
    var panel = document.createElement("div"); panel.className = "mh-gp"; panel.id = "mhGp"; panel.hidden = true; panel.setAttribute("role", "region"); panel.setAttribute("aria-live", "polite");
    wrap.appendChild(panel);
    var zb = document.createElement("div"); zb.className = "mh-gz"; if (!listOnly) wrap.appendChild(zb);
    function zoomBtns() {
      zb.innerHTML = '<button type="button" data-z="1.35" aria-label="' + esc(tx(L.zin)) + '">+</button><button type="button" data-z="0.74" aria-label="' + esc(tx(L.zout)) + '">−</button><button type="button" data-z="0" aria-label="' + esc(tx(L.zreset)) + '">⟲</button>';
    }
    zb.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b || !G) return; var z = +b.getAttribute("data-z"); if (z) G.zoom(z); else { G.zoom(0); G.select(null); } });
    function render() {
      zoomBtns();
      var M = G ? G.countries() : [];
      var lvs = [["", L.all], ["بكالوريوس", LV["بكالوريوس"]], ["ماجستير", LV["ماجستير"]], ["دكتوراه", LV["دكتوراه"]], ["ex", L.ex]];
      box.setAttribute("aria-label", tx(L.region));
      box.innerHTML = '<div class="mh-gh"><b>' + esc(tx(L.title)) + " <span>(" + M.length + ")</span></b><small>" + esc(tx(L.hint)) + "</small></div>" +
        '<div class="mh-gf gx-lvs" role="group">' + lvs.map(function (l) { return '<button type="button" class="gx-lv" data-f="' + l[0] + '" aria-pressed="' + (filt === l[0]) + '"><span class="gx-ic" aria-hidden="true">' + LVIC[l[0] || "all"] + "</span><span>" + esc(tx(l[1])) + "</span></button>"; }).join("") + "</div>" +
        '<div class="mh-gc gx-ccs">' + M.map(function (c) {
          var off = G && !G.isOn(c), s = G && G.selected() === c, n = c.sch.length;
          var pill = n ? count(n) : c.ex ? tx(L.exs) : c.unis ? c.unis + " " + tx(L.unis) : "";
          return '<button type="button" class="gx-cc' + (LAND[c.c] ? "" : " noimg") + (off ? " off" : "") + '" data-c="' + c.c + '" aria-pressed="' + !!s + '"' +
            (LAND[c.c] ? ' style="--gx-img:url(\'' + BASE + "assets/scholar/land/" + c.c.toLowerCase() + '.webp\')" title="' + esc(tx(L.photo) + ": " + LAND[c.c] + " — Wikimedia Commons") + '"' : "") + ">" +
            '<span class="gx-ph" aria-hidden="true"></span><span class="gx-tx"><img class="gx-fl" src="' + BASE + "assets/flags/" + c.c.toLowerCase() + '.svg" alt="" width="32" height="24" loading="lazy" decoding="async">' +
            "<b>" + esc(en() ? c.n[1] : c.n[0]) + "</b>" + (pill ? "<em>" + esc(pill) + "</em>" : "") + "</span></button>";
        }).join("") + "</div>" +
        '<p class="gx-cred"><a href="' + BASE + 'assets/scholar/land/CREDITS.md" target="_blank" rel="noopener">' + esc(tx(L.credits)) + "</a></p>";
      var s = G && G.selected(); if (s) show(s); else panel.hidden = true;
    }
    function show(c, fromGlobe) {
      $$c(); if (!c) { panel.hidden = true; return; }
      var name = en() ? c.n[1] : c.n[0];
      var sch = c.sch.filter(function (r) { return !filt || filt === "ex" || (r.tags || []).indexOf(filt) > -1; });
      var lv = Object.keys(c.lv).map(function (x) { return "<i>" + esc(tx(LV[x])) + "</i>"; }).join("") + (c.ex ? "<i>" + esc(tx(L.ex)) + "</i>" : "");
      panel.innerHTML = '<div class="mh-gp-h"><span class="f">' + flag(c.c) + "</span><div><b>" + esc(name) + "</b><small>" +
        (c.sch.length ? c.sch.length + " " + esc(tx(L.sch)) + " · " : "") + (c.unis ? c.unis + " " + esc(tx(L.unis)) : "") + '</small></div><button type="button" class="x" aria-label="' + esc(tx(L.close)) + '">×</button></div>' +
        (lv ? '<div class="mh-gp-lv">' + lv + "</div>" : "") +
        (sch.length ? '<ul class="mh-gp-s">' + sch.slice(0, 5).map(function (r) {
          var d = r.meta && r.meta.deadline ? clip(tx(r.meta.deadline), 70) : "";
          return '<li><a href="' + BASE + "explore/#/scholarships/" + encodeURIComponent(r.slug) + '"><b>' + esc(tx(r.title)) + "</b>" +
            '<span class="lv">' + (r.tags || []).filter(function (x) { return LV[x]; }).map(function (x) { return esc(tx(LV[x])); }).join(" · ") + "</span>" +
            (d ? '<span class="dl">' + esc(tx(L.dl)) + ": " + esc(d) + "</span>" : "") + "</a></li>";
        }).join("") + "</ul>" : (c.pages.length ? "" : '<p class="mh-gp-n">' + esc(tx(L.none)) + "</p>")) +
        (c.pages.length ? '<div class="mh-gp-p"><small>' + esc(tx(L.pages)) + "</small>" + c.pages.map(function (p) { return '<a href="' + BASE + p.u + '">' + esc(tx(p.t)) + " ←</a>"; }).join("") + "</div>" : "") +
        '<div class="mh-gp-a">' + (c.sch.length ? '<a class="mep-btn" href="' + BASE + "explore/#/scholarships?c=" + c.c + '">' + esc(tx(L.allSch)) + "</a>" : "") +
        (c.unis ? '<a class="mep-btn ghost" href="' + BASE + "explore/#/country/" + c.c + '">' + esc(tx(L.country)) + "</a>" : "") + "</div>";
      panel.hidden = false;
      panel.querySelector(".x").addEventListener("click", function () { G.select(null); var b = box.querySelector('[data-c="' + c.c + '"]'); if (b) b.focus(); });
      if (!fromGlobe && panel.scrollIntoView && innerWidth <= 960) panel.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
    function $$c() { [].forEach.call(box.querySelectorAll("[data-c]"), function (b) { var s = G && G.selected(), on = !!(s && s.c === b.getAttribute("data-c")); b.setAttribute("aria-pressed", on);
      var row = b.parentNode; if (on && row && row.scrollWidth > row.clientWidth + 4) { var r = b.getBoundingClientRect(), q = row.getBoundingClientRect(); if (r.left < q.left || r.right > q.right) row.scrollBy({ left: r.left < q.left ? r.left - q.left - 14 : r.right - q.right + 14, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); } }); }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || !G) return;
      if (b.hasAttribute("data-f")) { filt = b.getAttribute("data-f"); G.filter(filt); render(); return; }
      if (b.hasAttribute("data-c")) { var c = b.getAttribute("data-c"), s = G.selected(); G.select(s && s.c === c ? null : c); }
    });
    /* جذب مغناطيسي وبارالاكس خفيف لبطاقات الدول (مؤشر دقيق فقط، ويتوقف مع تقليل الحركة) */
    if (window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var raf = 0;
      box.addEventListener("pointermove", function (e) {
        var b = e.target.closest && e.target.closest(".gx-cc"); if (!b || raf) return;
        raf = requestAnimationFrame(function () { raf = 0; var r = b.getBoundingClientRect();
          b.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3)); b.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3)); });
      });
      box.addEventListener("pointerout", function (e) { var b = e.target.closest && e.target.closest(".gx-cc"); if (b && !b.contains(e.relatedTarget)) { b.style.setProperty("--mx", 0); b.style.setProperty("--my", 0); } });
    }
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && G && G.selected()) G.select(null); });
    return { bind: function (g) { G = g; render(); }, render: render, show: show, zoomed: function () {} };
  }

  /* قائمة الدول وحدها (دون كرة تفاعلية): نفس الواجهة والبيانات */
  function listApi(ui) {
    var M = model(window.MEP_SCHOLARSHIPS), sel = null, filt = "";
    function on(c) { return !filt || (filt === "ex" ? c.ex : !!c.lv[filt]); }
    function select(code) { sel = null; M.forEach(function (c) { if (c.c === code) sel = c; }); ui.show(sel); }
    return { countries: function () { return M; }, select: select, selected: function () { return sel; },
      filter: function (f) { filt = f || ""; if (sel && !on(sel)) select(null); }, isOn: on, zoom: function () {}, zoomLevel: function () { return 1; },
      update: function (rows) { var code = sel && sel.c; M = model(rows); sel = null; if (code) M.forEach(function (c) { if (c.c === code) sel = c; }); ui.render(); } };
  }
  function boot() {
    var h = document.getElementById("mhGlobe"), box = document.getElementById("mhGx");
    if (!h) {
      if (!box) return;
      var lu = explorer(box, box.parentNode, true), lg = listApi(lu); lu.bind(lg);
      new MutationObserver(function () { lu.render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
      liveRows(function (rows) { lg.update(rows); });
      return;
    }
    var wrap = h.parentNode;
    var ui = box ? explorer(box, wrap) : null;
    var g = mount(h, ui); if (!g) return;
    if (ui) ui.bind(g);
    liveRows(function (rows) { g.update(rows); });
    window.MEEP_GLOBE = g;
  }
  function need() {
    if (window.MEP_SCH_COUNTRIES) return boot();
    var s = document.createElement("script"); s.src = BASE + "opportunities/scholarships-index.js?v=20261226a"; s.onload = boot; s.onerror = boot; document.head.appendChild(s);
  }
  need();
})();
