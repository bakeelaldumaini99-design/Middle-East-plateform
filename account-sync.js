/* حساب الطالب ومزامنة التقدم بين الأجهزة (Supabase)
   يُستخدم في أكاديمية CSCA ومنصة امتحان المفاضلة.
   الجدول المطلوب: public.user_progress — راجع supabase_progress.sql */
(function () {
  "use strict";
  var CFG = window.MEEF_CONFIG || {};
  var URL_OK = /^https:\/\/[^/]+\.supabase\.co\/?$/.test((CFG.supabaseUrl || "").trim()) && (CFG.supabaseAnonKey || "").trim().length > 30;
  var LIB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
  var client = null, user = null, listeners = [], apps = {}, timers = {}, status = "off", lastError = "";
  var lang = function () { var l = (document.documentElement.getAttribute("lang") || "ar").slice(0, 2); return l === "en" || l === "zh" ? l : "ar"; };
  function tx(ar, en, zh) { var l = lang(); return l === "en" ? en : l === "zh" ? (zh || en) : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function emit() { listeners.forEach(function (fn) { try { fn(user, status); } catch (e) {} }); }
  function setStatus(s, err) { status = s; lastError = err || ""; emit(); }

  function loadLib() {
    return new Promise(function (res) {
      if (window.supabase && window.supabase.createClient) return res(true);
      var s = document.createElement("script"); s.src = LIB; s.async = true;
      s.onload = function () { res(!!(window.supabase && window.supabase.createClient)); };
      s.onerror = function () { res(false); };
      document.head.appendChild(s);
    });
  }

  var ready = (URL_OK ? loadLib() : Promise.resolve(false)).then(function (ok) {
    if (!ok) return null;
    try { client = window.supabase.createClient(CFG.supabaseUrl.trim(), CFG.supabaseAnonKey.trim(), { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }); } catch (e) { client = null; return null; }
    client.auth.onAuthStateChange(function (ev, session) {
      var nu = session && session.user ? session.user : null;
      var changed = (nu && nu.id) !== (user && user.id);
      user = nu;
      if (ev === "PASSWORD_RECOVERY") openModal("newpass");
      if (changed) { setStatus(user ? "idle" : "off"); if (user) pullAll(); }
    });
    return client.auth.getSession().then(function (r) {
      user = r && r.data && r.data.session ? r.data.session.user : null;
      setStatus(user ? "idle" : "off");
      if (user) return pullAll().then(function () { return user; });
      return null;
    }).catch(function () { return null; });
  });

  /* ---------- المزامنة ---------- */
  function pull(app) {
    var a = apps[app]; if (!client || !user || !a) return Promise.resolve();
    setStatus("sync");
    return client.from("user_progress").select("data,updated_at").eq("user_id", user.id).eq("app", app).maybeSingle().then(function (r) {
      if (r.error) throw r.error;
      var local = a.get(), remote = r.data ? r.data.data : null;
      var merged = remote ? a.merge(local, remote) : local;
      if (remote) a.set(merged);
      a.synced = true;
      return push(app, true);
    }).catch(function (err) { a.synced = false; setStatus("error", err && err.message); });
  }
  function pullAll() { return Promise.all(Object.keys(apps).map(pull)); }
  function push(app, now) {
    var a = apps[app]; if (!client || !user || !a || !a.synced) return Promise.resolve();
    clearTimeout(timers[app]);
    var go = function () {
      setStatus("sync");
      return client.from("user_progress").upsert({ user_id: user.id, app: app, data: a.get(), updated_at: new Date().toISOString() }, { onConflict: "user_id,app" }).then(function (r) {
        if (r.error) throw r.error; setStatus("saved");
      }).catch(function (err) { setStatus("error", err && err.message); });
    };
    if (now) return go();
    timers[app] = setTimeout(go, 3000);
    return Promise.resolve();
  }
  function flush() { Object.keys(timers).forEach(function (k) { if (timers[k]) { clearTimeout(timers[k]); timers[k] = null; push(k, true); } }); }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(); });
  window.addEventListener("pagehide", flush);

  /* ---------- دمج عام: الخرائط تُدمج، والأرقام بالأكبر، والمصفوفات بالاتحاد ---------- */
  function deepMerge(a, b) {
    if (a == null) return b; if (b == null) return a;
    if (Array.isArray(a) && Array.isArray(b)) {
      var seen = {}, out = [];
      a.concat(b).forEach(function (x) { var k = JSON.stringify(x); if (!seen[k]) { seen[k] = 1; out.push(x); } });
      return out;
    }
    if (typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) {
      var o = {}; Object.keys(b).forEach(function (k) { o[k] = b[k]; });
      Object.keys(a).forEach(function (k) { o[k] = k in b ? deepMerge(a[k], b[k]) : a[k]; });
      return o;
    }
    if (typeof a === "number" && typeof b === "number") return Math.max(a, b);
    return a;
  }

  /* ---------- نافذة الدخول والتسجيل ---------- */
  var modal = null;
  function css() {
    if (document.getElementById("mepAccCss")) return;
    var st = document.createElement("style"); st.id = "mepAccCss";
    st.textContent = ".mep-acc-bg{position:fixed;inset:0;z-index:200;background:rgba(10,8,30,.55);display:grid;place-items:center;padding:16px;font-family:'Tajawal','Cairo',system-ui,sans-serif}" +
      ".mep-acc{width:min(420px,100%);background:#fff;color:#2a2430;border-radius:20px;padding:22px;box-shadow:0 20px 50px rgba(0,0,0,.35);max-height:92vh;overflow:auto}" +
      "html[data-theme=dark] .mep-acc{background:#1c1b26;color:#ebe8f2}" +
      ".mep-acc h3{margin:0 0 4px;font:800 1.25rem 'Cairo','Tajawal',sans-serif}.mep-acc p{margin:4px 0 12px;font-size:.9rem;opacity:.8;line-height:1.6}" +
      ".mep-acc label{display:block;font-weight:700;font-size:.88rem;margin:10px 0 4px}.mep-acc input{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1.5px solid #d9d3e6;font:inherit;background:transparent;color:inherit}" +
      ".mep-acc .row{display:flex;gap:8px;margin-top:16px;flex-wrap:wrap}.mep-acc button{font:700 .95rem 'Tajawal',sans-serif;border-radius:12px;padding:10px 18px;cursor:pointer;border:0}" +
      ".mep-acc .pri{background:linear-gradient(90deg,#7a0d1e,#2b3a8f);color:#fff;flex:1}.mep-acc .sec{background:transparent;border:1.5px solid #b9b0cc;color:inherit}" +
      ".mep-acc .lnk{background:none;border:0;padding:4px 0;color:#2b3a8f;text-decoration:underline;font-size:.88rem}html[data-theme=dark] .mep-acc .lnk{color:#a9b6ff}" +
      ".mep-acc .err{color:#c92a2a;font-size:.88rem;margin-top:10px}.mep-acc .ok{color:#1e9e5a;font-size:.9rem;margin-top:10px}.mep-acc .tabs{display:flex;gap:6px;margin:12px 0 4px}" +
      ".mep-acc .tabs button{flex:1;background:#f1eef7;color:inherit}html[data-theme=dark] .mep-acc .tabs button{background:#2a2838}.mep-acc .tabs button.on{background:#2b3a8f;color:#fff}";
    document.head.appendChild(st);
  }
  function closeModal() { if (modal) { modal.remove(); modal = null; } }
  function openModal(mode) {
    css(); closeModal();
    mode = mode || (user ? "account" : "login");
    modal = document.createElement("div"); modal.className = "mep-acc-bg"; modal.setAttribute("dir", lang() === "ar" ? "rtl" : "ltr");
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    var h = '<div class="mep-acc" role="dialog" aria-modal="true">';
    if (!client) {
      h += "<h3>" + tx("الحساب غير متاح الآن", "Accounts unavailable", "账户暂不可用") + "</h3><p>" + tx("تعذر الاتصال بخدمة الحسابات. تقدمك محفوظ على هذا الجهاز.", "Could not reach the account service. Your progress is saved on this device.", "无法连接账户服务，进度已保存在本设备。") + '</p><div class="row"><button class="sec" data-x>' + tx("إغلاق", "Close", "关闭") + "</button></div>";
    } else if (mode === "account") {
      h += "<h3>☁️ " + tx("حسابي", "My account", "我的账户") + "</h3><p>" + esc(user.email) + "</p><p>" + tx("تقدمك محفوظ في حسابك ويظهر على أي جهاز تدخل منه بنفس البريد.", "Your progress is saved to your account and appears on any device where you sign in.", "进度已保存到账户，在任何设备登录都可继续。") + "</p>" +
        (status === "error" ? '<p class="err">' + tx("تعذرت المزامنة: ", "Sync failed: ", "同步失败：") + esc(lastError) + "</p>" : "") +
        '<div class="row"><button class="pri" data-sync>' + tx("مزامنة الآن", "Sync now", "立即同步") + '</button><button class="sec" data-out>' + tx("تسجيل الخروج", "Sign out", "退出") + '</button></div>';
    } else if (mode === "newpass") {
      h += "<h3>" + tx("كلمة مرور جديدة", "New password", "新密码") + '</h3><form data-f="newpass"><label>' + tx("كلمة المرور الجديدة", "New password", "新密码") + '</label><input name="password" type="password" minlength="8" required autocomplete="new-password"><div class="row"><button class="pri" type="submit">' + tx("حفظ", "Save", "保存") + '</button></div><div class="msg"></div></form>';
    } else {
      var reg = mode === "register", forgot = mode === "forgot";
      h += "<h3>☁️ " + tx("احفظ تقدمك في حسابك", "Save your progress to an account", "将进度保存到账户") + "</h3><p>" + tx("سجّل مرة واحدة، وادخل من أي جهاز لتكمل من حيث توقفت.", "Register once and continue from any device.", "注册一次，在任何设备继续学习。") + "</p>";
      if (!forgot) h += '<div class="tabs"><button type="button" data-m="login" class="' + (reg ? "" : "on") + '">' + tx("دخول", "Sign in", "登录") + '</button><button type="button" data-m="register" class="' + (reg ? "on" : "") + '">' + tx("حساب جديد", "Register", "注册") + "</button></div>";
      h += '<form data-f="' + mode + '">' +
        (reg ? "<label>" + tx("الاسم", "Name", "姓名") + '</label><input name="name" maxlength="80" required autocomplete="name">' : "") +
        "<label>" + tx("البريد الإلكتروني", "Email", "邮箱") + '</label><input name="email" type="email" required autocomplete="email" dir="ltr">' +
        (forgot ? "" : "<label>" + tx("كلمة المرور", "Password", "密码") + '</label><input name="password" type="password" minlength="8" required autocomplete="' + (reg ? "new-password" : "current-password") + '" dir="ltr">') +
        '<div class="row"><button class="pri" type="submit">' + (forgot ? tx("أرسل رابط الاستعادة", "Send reset link", "发送重置链接") : reg ? tx("إنشاء الحساب", "Create account", "创建账户") : tx("دخول", "Sign in", "登录")) + '</button><button class="sec" type="button" data-x>' + tx("إلغاء", "Cancel", "取消") + "</button></div>" +
        (mode === "login" ? '<button type="button" class="lnk" data-m="forgot">' + tx("نسيت كلمة المرور؟", "Forgot password?", "忘记密码？") + "</button>" : "") +
        (forgot ? '<button type="button" class="lnk" data-m="login">' + tx("رجوع للدخول", "Back to sign in", "返回登录") + "</button>" : "") +
        '<div class="msg"></div></form>';
    }
    modal.innerHTML = h + "</div>";
    document.body.appendChild(modal);
    modal.querySelectorAll("[data-x]").forEach(function (b) { b.onclick = closeModal; });
    modal.querySelectorAll("[data-m]").forEach(function (b) { b.onclick = function () { openModal(b.getAttribute("data-m")); }; });
    var sy = modal.querySelector("[data-sync]"); if (sy) sy.onclick = function () { pullAll().then(function () { openModal("account"); }); };
    var so = modal.querySelector("[data-out]"); if (so) so.onclick = function () { signOut(); };
    var f = modal.querySelector("form"); if (f) { f.onsubmit = function (e) { e.preventDefault(); submit(f); }; var first = f.querySelector("input"); if (first) first.focus(); }
  }
  function msg(f, text, ok) { var m = f.querySelector(".msg"); m.className = "msg " + (ok ? "ok" : "err"); m.textContent = text; }
  function niceErr(err) {
    var m = (err && err.message) || "";
    if (/invalid login/i.test(m)) return tx("البريد أو كلمة المرور غير صحيحة.", "Wrong email or password.", "邮箱或密码错误。");
    if (/not confirmed/i.test(m)) return tx("لم يتم تأكيد البريد بعد. افتح الرسالة التي وصلتك واضغط رابط التأكيد.", "Email not confirmed yet. Open the message we sent and click the link.", "邮箱尚未确认，请点击邮件中的链接。");
    if (/already registered|already exists/i.test(m)) return tx("هذا البريد مسجل مسبقاً — استخدم «دخول».", "This email is already registered — use Sign in.", "该邮箱已注册，请登录。");
    if (/password/i.test(m) && /6|8|short|weak/i.test(m)) return tx("كلمة المرور قصيرة أو ضعيفة (8 أحرف على الأقل).", "Password is too short or weak (at least 8 characters).", "密码太短（至少8位）。");
    return m || tx("حدث خطأ، حاول مرة أخرى.", "Something went wrong, try again.", "出错了，请重试。");
  }
  function submit(f) {
    var fd = new FormData(f), mode = f.getAttribute("data-f"), btn = f.querySelector("button[type=submit]");
    var email = String(fd.get("email") || "").trim().toLowerCase(), pw = String(fd.get("password") || "");
    btn.disabled = true;
    var here = location.href.split("#")[0];
    var p;
    if (mode === "login") p = client.auth.signInWithPassword({ email: email, password: pw }).then(function (r) { if (r.error) throw r.error; closeModal(); });
    else if (mode === "register") p = client.auth.signUp({ email: email, password: pw, options: { data: { full_name: String(fd.get("name") || "").trim().slice(0, 80) }, emailRedirectTo: here } }).then(function (r) {
      if (r.error) throw r.error;
      if (r.data && r.data.session) { closeModal(); return; }
      msg(f, tx("تم إنشاء الحساب. افتح بريدك واضغط رابط التأكيد، ثم ادخل.", "Account created. Check your email, click the confirmation link, then sign in.", "账户已创建。请查收邮件并点击确认链接后登录。"), true);
    });
    else if (mode === "forgot") p = client.auth.resetPasswordForEmail(email, { redirectTo: here }).then(function (r) { if (r.error) throw r.error; msg(f, tx("أرسلنا رابط الاستعادة إلى بريدك.", "We sent a reset link to your email.", "重置链接已发送到邮箱。"), true); });
    else if (mode === "newpass") p = client.auth.updateUser({ password: pw }).then(function (r) { if (r.error) throw r.error; msg(f, tx("تم تغيير كلمة المرور.", "Password changed.", "密码已修改。"), true); setTimeout(closeModal, 1200); });
    p.catch(function (err) { msg(f, niceErr(err)); }).then(function () { btn.disabled = false; });
  }
  function signOut() {
    flush();
    var done = function () { user = null; closeModal(); Object.keys(apps).forEach(function (k) { apps[k].synced = false; if (apps[k].onSignOut) apps[k].onSignOut(); }); setStatus("off"); };
    if (!client) return done();
    return client.auth.signOut().then(done, done);
  }

  /* ---------- زر الحساب الجاهز ---------- */
  function button(el) {
    function paint() {
      var s = status, icon = !user ? "👤" : s === "sync" ? "⏳" : s === "error" ? "⚠️" : "☁️";
      el.innerHTML = icon + " <span>" + (user ? (s === "error" ? tx("تعذرت المزامنة", "Sync error", "同步失败") : tx("محفوظ في حسابك", "Saved to account", "已保存到账户")) : tx("احفظ تقدمك", "Save progress", "保存进度")) + "</span>";
      el.title = user ? user.email : tx("دخول أو إنشاء حساب لحفظ التقدم على كل الأجهزة", "Sign in to keep progress on all devices", "登录以在所有设备保存进度");
    }
    el.addEventListener("click", function () { openModal(); });
    listeners.push(paint); paint();
  }

  window.MEPAccount = {
    ready: ready,
    available: function () { return !!client; },
    user: function () { return user; },
    status: function () { return status; },
    onChange: function (fn) { listeners.push(fn); },
    open: openModal,
    signOut: signOut,
    button: button,
    deepMerge: deepMerge,
    // تسجيل تطبيق للمزامنة: {get(), set(obj), merge(local, remote), onSignOut()}
    register: function (app, a) { apps[app] = { get: a.get, set: a.set, merge: a.merge || deepMerge, onSignOut: a.onSignOut, synced: false }; if (user) pull(app); },
    changed: function (app) { push(app, false); },
    pushNow: function (app) { return push(app, true); }
  };
})();
