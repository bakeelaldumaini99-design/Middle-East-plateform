/* الدخول بحساب Google وحفظ تقدم الطالب في حسابه (مجلد خاص بالتطبيق في Google Drive الخاص بالطالب)
   يُستخدم في أكاديمية CSCA ومنصة امتحان المفاضلة.
   المطلوب فقط: googleClientId في config.js */
(function () {
  "use strict";
  var CFG = window.MEEF_CONFIG || {};
  var CLIENT_ID = (CFG.googleClientId || (window.MEEP_CONFIG || {}).googleClientId || "").trim();
  var SCOPE = "openid email profile https://www.googleapis.com/auth/drive.appdata";
  var DRIVE = "https://www.googleapis.com/drive/v3/files", UPLOAD = "https://www.googleapis.com/upload/drive/v3/files";
  var TK = "mep-gtoken", UK = "mep-guser";
  var tokenClient = null, token = null, user = null, listeners = [], apps = {}, timers = {}, fileIds = {}, status = "off", lastError = "", pendingCb = null;

  function lang() { var l = (document.documentElement.getAttribute("lang") || "ar").slice(0, 2); return l === "en" || l === "zh" ? l : "ar"; }
  function tx(ar, en, zh) { var l = lang(); return l === "en" ? en : l === "zh" ? (zh || en) : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function emit() { listeners.forEach(function (fn) { try { fn(user, status); } catch (e) {} }); }
  function setStatus(s, err) { status = s; lastError = err || ""; emit(); }

  // الطالب يبقى مسجلاً على جهازه؛ رمز Google صالح ساعة ويُجدَّد بنقرة واحدة دون إعادة الموافقة
  user = get(UK);
  var t0 = get(TK); if (t0 && t0.exp > Date.now() + 60000) token = t0.v;

  function loadGis() {
    return new Promise(function (res) {
      if (!CLIENT_ID) return res(false);
      if (window.google && google.accounts && google.accounts.oauth2) return res(true);
      var s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true;
      s.onload = function () { res(!!(window.google && google.accounts && google.accounts.oauth2)); };
      s.onerror = function () { res(false); };
      document.head.appendChild(s);
    });
  }
  // Google's script stays off the first paint: it loads after the page has finished loading (sooner for a signed-in
  // student), or at once when someone asks to sign in. Where accounts.google.com is unreachable, nothing waits on it.
  var gisStart, gisGo = new Promise(function (r) { gisStart = r; });
  function startGis() { if (gisStart) { var r = gisStart; gisStart = null; r(); } }
  function whenLoaded(fn) { if (document.readyState === "complete") fn(); else addEventListener("load", fn); }
  whenLoaded(function () { setTimeout(startGis, user ? 400 : 3000); });
  var gisDone = false;
  var ready = gisGo.then(loadGis).then(function (ok) {
    gisDone = true;
    if (ok) {
      try {
        tokenClient = google.accounts.oauth2.initTokenClient({ client_id: CLIENT_ID, scope: SCOPE, callback: onToken, error_callback: function (e) { setStatus(user ? "needs" : "off", e && e.type); if (pendingCb) { pendingCb(false); pendingCb = null; } } });
      } catch (e) { tokenClient = null; }
    }
    if (user) { if (token) { setStatus("idle"); pullAll(); } else { setStatus("needs"); armRenew(); } }
    return user;
  });

  // انتهت صلاحية الرمز (ساعة): يُجدَّد تلقائياً مع أول لمسة للطالب ويجلب آخر تقدمه من حسابه، دون أن يُطلب منه شيء
  var armed = false;
  function armRenew() {
    if (armed || !tokenClient) return; armed = true;
    var go = function (e) {
      if (e && e.target && e.target.closest && e.target.closest("[data-mep-acc]")) return; // زر الحساب له تصرفه الخاص
      document.removeEventListener("pointerup", go, true); document.removeEventListener("keydown", go, true);
      armed = false;
      if (user && !token && tokenClient) { try { tokenClient.requestAccessToken({ prompt: "", login_hint: user.email || "" }); } catch (er) {} }
    };
    document.addEventListener("pointerup", go, true); document.addEventListener("keydown", go, true);
  }

  function onToken(r) {
    if (!r || r.error || !r.access_token) { setStatus(user ? "needs" : "off", r && r.error); if (pendingCb) { pendingCb(false); pendingCb = null; } return; }
    token = r.access_token; put(TK, { v: token, exp: Date.now() + (r.expires_in || 3600) * 1000 });
    fetch("https://www.googleapis.com/oauth2/v3/userinfo", { headers: { Authorization: "Bearer " + token } }).then(function (x) { return x.json(); }).then(function (p) {
      var prev = user && user.id;
      user = { id: p.sub, email: p.email || "", picture: p.picture || "", user_metadata: { full_name: p.name || (p.email || "").split("@")[0] } };
      put(UK, user);
      if (prev && prev !== user.id) fileIds = {};
      setStatus("idle"); closeModal();
      if (pendingCb) { pendingCb(true); pendingCb = null; }
      pullAll();
    }).catch(function (e) { setStatus("error", e && e.message); });
  }
  function signIn(cb) {
    if (!tokenClient && !gisDone) { startGis(); ready.then(function () { if (tokenClient) signIn(cb); else { if (cb) cb(false); openModal(); } }); return; }
    if (!tokenClient) { if (cb) cb(false); return openModal(); }
    pendingCb = cb || null;
    var opts = user && user.email ? { prompt: "", login_hint: user.email } : { prompt: "select_account" };
    tokenClient.requestAccessToken(opts);
  }

  /* ---------- Google Drive (مجلد التطبيق المخفي) ---------- */
  function api(url, opt) {
    opt = opt || {}; opt.headers = opt.headers || {}; opt.headers.Authorization = "Bearer " + token;
    return fetch(url, opt).then(function (r) {
      if (r.status === 401) { token = null; put(TK, null); var e = new Error("auth"); e.auth = true; throw e; }
      if (!r.ok) return r.text().then(function (t) { throw new Error(r.status + " " + t.slice(0, 120)); });
      return r;
    });
  }
  function fname(app) { return "mep-" + app + ".json"; }
  function findFile(app) {
    if (fileIds[app]) return Promise.resolve(fileIds[app]);
    var q = encodeURIComponent("name='" + fname(app) + "' and trashed=false");
    return api(DRIVE + "?spaces=appDataFolder&fields=files(id)&q=" + q).then(function (r) { return r.json(); }).then(function (j) {
      var f = j.files && j.files[0]; if (f) fileIds[app] = f.id; return f ? f.id : null;
    });
  }
  function readRemote(app) { return findFile(app).then(function (id) { return id ? api(DRIVE + "/" + id + "?alt=media").then(function (r) { return r.json(); }) : null; }); }
  function writeRemote(app, data) {
    var body = JSON.stringify(data);
    return findFile(app).then(function (id) {
      if (id) return api(UPLOAD + "/" + id + "?uploadType=media", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: body });
      var b = "mepboundary" + Date.now();
      var multi = "--" + b + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" + JSON.stringify({ name: fname(app), parents: ["appDataFolder"] }) +
        "\r\n--" + b + "\r\nContent-Type: application/json\r\n\r\n" + body + "\r\n--" + b + "--";
      return api(UPLOAD + "?uploadType=multipart&fields=id", { method: "POST", headers: { "Content-Type": "multipart/related; boundary=" + b }, body: multi })
        .then(function (r) { return r.json(); }).then(function (j) { fileIds[app] = j.id; });
    });
  }
  function fail(err) { if (err && err.auth) { setStatus("needs"); armRenew(); } else setStatus("error", err && err.message); }

  function pull(app) {
    var a = apps[app]; if (!user || !token || !a) return Promise.resolve();
    setStatus("sync");
    return readRemote(app).then(function (remote) {
      if (remote) a.set(a.merge(a.get(), remote));
      a.synced = true;
      return push(app, true);
    }).catch(function (e) { a.synced = false; fail(e); });
  }
  function pullAll() { return Promise.all(Object.keys(apps).map(pull)); }
  function push(app, now) {
    var a = apps[app]; if (!user || !a) return Promise.resolve();
    if (!token || !a.synced) { if (user && !token) setStatus("needs"); return Promise.resolve(); }
    clearTimeout(timers[app]); timers[app] = null;
    var go = function () { setStatus("sync"); return writeRemote(app, a.get()).then(function () { setStatus("saved"); }).catch(fail); };
    if (now) return go();
    timers[app] = setTimeout(function () { timers[app] = null; go(); }, 3000);
    return Promise.resolve();
  }
  function flush() { Object.keys(timers).forEach(function (k) { if (timers[k]) { clearTimeout(timers[k]); timers[k] = null; push(k, true); } }); }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(); });
  window.addEventListener("pagehide", flush);

  function deepMerge(a, b) {
    if (a == null) return b; if (b == null) return a;
    if (Array.isArray(a) && Array.isArray(b)) { var seen = {}, out = []; a.concat(b).forEach(function (x) { var k = JSON.stringify(x); if (!seen[k]) { seen[k] = 1; out.push(x); } }); return out; }
    if (typeof a === "object" && typeof b === "object") { var o = {}; Object.keys(b).forEach(function (k) { o[k] = b[k]; }); Object.keys(a).forEach(function (k) { o[k] = k in b ? deepMerge(a[k], b[k]) : a[k]; }); return o; }
    if (typeof a === "number" && typeof b === "number") return Math.max(a, b);
    return a;
  }

  /* ---------- النافذة ---------- */
  var modal = null;
  var GLOGO = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  function css() {
    if (document.getElementById("mepAccCss")) return;
    var st = document.createElement("style"); st.id = "mepAccCss";
    st.textContent = ".mep-acc-bg{position:fixed;inset:0;z-index:200;background:rgba(9,23,46,.55);display:grid;place-items:center;padding:16px;font-family:var(--ds-font,'IBM Plex Sans Arabic',system-ui,sans-serif)}" +
      ".mep-acc{width:min(400px,100%);background:#fff;color:#2a2430;border-radius:20px;padding:24px;box-shadow:0 20px 50px rgba(0,0,0,.35);text-align:center}" +
      "html[data-theme=dark] .mep-acc{background:#1c1b26;color:#ebe8f2}.mep-acc h3{margin:0 0 6px;font:800 1.25rem 'Cairo','Tajawal',sans-serif}.mep-acc p{margin:6px 0 14px;font-size:.92rem;opacity:.82;line-height:1.7}" +
      ".mep-acc button{font:700 1rem 'Tajawal',sans-serif;border-radius:12px;padding:11px 18px;cursor:pointer;border:0;width:100%;margin-top:8px;display:flex;align-items:center;justify-content:center;gap:10px}" +
      ".mep-acc .g{background:#fff;color:#1f1f1f;border:1.5px solid #dadce0}.mep-acc .g:hover{background:#f6f8fc}.mep-acc .pri{background:linear-gradient(145deg,#1E4079,#142B59);color:#fff}" +
      ".mep-acc .sec{background:transparent;border:1.5px solid #b9b0cc;color:inherit}.mep-acc .err{color:#c92a2a;font-size:.88rem}.mep-acc img{width:56px;height:56px;border-radius:50%}";
    document.head.appendChild(st);
  }
  function closeModal() { if (modal) { modal.remove(); modal = null; } }
  function openModal() {
    if (!tokenClient && !gisDone) { startGis(); ready.then(openModal); return; }
    css(); closeModal();
    modal = document.createElement("div"); modal.className = "mep-acc-bg"; modal.setAttribute("data-mep-acc", ""); modal.setAttribute("dir", lang() === "ar" ? "rtl" : "ltr");
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    var h = '<div class="mep-acc" role="dialog" aria-modal="true">';
    if (!tokenClient) {
      h += "<h3>" + tx("الدخول غير متاح الآن", "Sign-in unavailable", "暂时无法登录") + "</h3><p>" + tx("تعذر الاتصال بخدمة Google الآن. تقدمك محفوظ وتكمل من حيث توقفت، وحاول الدخول لاحقاً.", "Could not reach Google right now. Your progress is saved — keep going and try again later.", "暂时无法连接 Google。进度已保存，可继续学习，稍后再试。") + '</p><button class="sec" data-x>' + tx("إغلاق", "Close", "关闭") + "</button>";
    } else if (user) {
      h += (user.picture ? '<img src="' + esc(user.picture) + '" alt="" referrerpolicy="no-referrer">' : "") + "<h3>" + esc(user.user_metadata.full_name) + "</h3><p>" + esc(user.email) + "<br>" +
        (status === "needs" ? tx("تقدمك محفوظ وتكمل من حيث توقفت. «مزامنة» تجلب أيضاً آخر ما حللته على أجهزتك الأخرى.", "Your progress is saved — continue where you left off. Sync also brings in what you did on other devices.", "进度已保存，可从上次停下处继续。同步会带来其他设备上的进度。") : tx("تقدمك محفوظ في حساب Google ويظهر على أي جهاز تدخل منه.", "Your progress is saved to your Google account and appears on any device.", "进度已保存到 Google 账户，任何设备都可继续。")) + "</p>" +
        (status === "error" ? '<p class="err">' + tx("لم تكتمل المزامنة الآن، وتقدمك محفوظ على هذا الجهاز. ستُعاد تلقائياً.", "Sync didn't finish; your progress is safe on this device and will sync again.", "同步未完成，进度已保存在本设备，稍后自动重试。") + "</p>" : "") +
        '<button class="pri" data-sync>☁️ ' + tx("مزامنة الآن", "Sync now", "立即同步") + '</button><button class="sec" data-out>' + tx("تسجيل الخروج", "Sign out", "退出") + "</button>";
    } else {
      h += "<h3>" + tx("احفظ تقدمك في حسابك", "Save your progress", "保存你的进度") + "</h3><p>" + tx("ادخل بحساب Google، وكمّل من أي جهاز من حيث توقفت.", "Sign in with Google and continue on any device.", "用 Google 登录，在任何设备继续学习。") + '</p><button class="g" data-g>' + GLOGO + tx("الدخول بحساب Google", "Continue with Google", "使用 Google 登录") + '</button><button class="sec" data-x>' + tx("لاحقاً", "Later", "稍后") + "</button>";
    }
    modal.innerHTML = h + "</div>";
    document.body.appendChild(modal);
    modal.querySelectorAll("[data-x]").forEach(function (b) { b.onclick = closeModal; });
    var g = modal.querySelector("[data-g]"); if (g) g.onclick = function () { signIn(); };
    var sy = modal.querySelector("[data-sync]"); if (sy) sy.onclick = function () { if (!token) signIn(); else pullAll().then(closeModal); };
    var so = modal.querySelector("[data-out]"); if (so) so.onclick = signOut;
  }
  function signOut() {
    flush();
    try { if (token && window.google && google.accounts) google.accounts.oauth2.revoke(token, function () {}); } catch (e) {}
    token = null; user = null; fileIds = {}; put(TK, null); put(UK, null); closeModal();
    Object.keys(apps).forEach(function (k) { apps[k].synced = false; if (apps[k].onSignOut) apps[k].onSignOut(); });
    setStatus("off");
  }

  function button(el) {
    el.setAttribute("data-mep-acc", "");
    if (!CLIENT_ID) { el.style.display = "none"; return; }
    ready.then(function () { if (!tokenClient) el.style.display = "none"; });
    function paint() {
      var s = status, icon = !user ? GLOGO : s === "sync" ? "⏳" : "☁️";
      el.innerHTML = icon + " <span>" + (!user ? tx("دخول بحساب Google", "Sign in with Google", "Google 登录") : s === "needs" ? tx("محفوظ · مزامنة", "Saved · Sync", "已保存 · 同步") : s === "error" ? tx("محفوظ · أعد المزامنة", "Saved · Retry sync", "已保存 · 重试") : tx("محفوظ في حسابك", "Saved to account", "已保存")) + "</span>";
      el.title = user ? user.email : tx("ادخل بحساب Google ليُحفظ تقدمك على كل الأجهزة", "Sign in with Google to keep progress on all devices", "登录以在所有设备保存进度");
    }
    el.addEventListener("click", function () { if (user && status === "needs" && tokenClient) signIn(); else openModal(); });
    listeners.push(paint); paint();
  }

  window.MEPAccount = {
    ready: ready,
    available: function () { return !!tokenClient; },
    configured: function () { return !!CLIENT_ID; },
    user: function () { return user; },
    status: function () { return status; },
    onChange: function (fn) { listeners.push(fn); },
    open: function () { openModal(); },
    signIn: signIn,
    signOut: signOut,
    button: button,
    deepMerge: deepMerge,
    register: function (app, a) { apps[app] = { get: a.get, set: a.set, merge: a.merge || deepMerge, onSignOut: a.onSignOut, synced: false }; if (user && token) pull(app); },
    changed: function (app) { push(app, false); },
    pushNow: function (app) { return push(app, true); }
  };
})();
