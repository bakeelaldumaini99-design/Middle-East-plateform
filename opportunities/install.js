/* تثبيت المنصة كتطبيق + إشعارات الجهاز — يُحمَّل من theme.js ومن صفحة أكاديمية CSCA.
   المتصفح لا يسمح بتثبيت ولا بإشعارات دون ضغطة من الطالب، فهذه النافذة تختصر الطريق إلى تلك الضغطة.
   - أول زيارة: نافذة التثبيت حسب الجهاز (أندرويد، آيفون، حاسوب، متصفح داخل تطبيق آخر).
   - بعد التثبيت أو في زيارة لاحقة: طلب تفعيل الإشعارات (لا يظهر إلا إذا كان خادم الإرسال جاهزًا).
   - رابط مباشر للتثبيت: أي صفحة مع ‎?install=1 */
(function () {
  "use strict";
  if (window.MEPInstall) return;
  var ME = document.currentScript && document.currentScript.src, ROOT;
  try { ROOT = new URL("../", ME).href; } catch (e) { ROOT = "/"; }
  var API = "https://pzpybzjuheksnguysnwp.supabase.co", KEY = "sb_publishable_pbRB3Q1EnQWLq32LFZTCDQ_31Btqxk8";
  var UA = navigator.userAgent, DAY = 864e5;
  var IOS = /iphone|ipad|ipod/i.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), AND = /android/i.test(UA);
  var APK = /MiddleEastApp/.test(UA), CR = !IOS && /(Chrome|Chromium)\//.test(UA), MACSAF = !IOS && /Macintosh/.test(UA) && /Safari\//.test(UA) && !CR && !/Firefox/.test(UA);
  // متصفح داخل تطبيق آخر: لا يستطيع التثبيت
  var INAPP = /MicroMessenger/i.test(UA) ? "wechat" : /FBAN|FBAV|Instagram|Snapchat|musical_ly|BytedanceWebview|TikTok|Telegram|Line\/|Twitter|; wv\)/i.test(UA) ? "app" : "";
  if (APK) INAPP = "";
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function app() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
  function T(ar, en, zh) { var l = document.documentElement.lang || "ar"; return /^zh/.test(l) ? zh : /^en/.test(l) ? en : ar; }
  function lang() { return /^(en|zh)/.test(document.documentElement.lang || "") ? document.documentElement.lang.slice(0, 2) : "ar"; }
  function ev() { return window.MEEP_INSTALL || null; }

  /* ---------- الإشعارات ---------- */
  function rpc(fn, body) {
    return fetch(API + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(body || {}) })
      .then(function (r) { if (!r.ok) throw new Error(fn + " " + r.status); return r.status === 204 ? null : r.json(); });
  }
  var can = !APK && window.isSecureContext && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  var pushKey = null;
  function getKey() {
    var c = ls("mep-push-key");
    if (c && Date.now() - c.t < (c.k ? 6 * 36e5 : 6e5)) return Promise.resolve(pushKey = c.k);
    return rpc("push_key").then(function (k) { ls("mep-push-key", { k: k || null, t: Date.now() }); return pushKey = k || null; }).catch(function () { return pushKey = null; });
  }
  function bytes(s) { return Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), function (c) { return c.charCodeAt(0); }); }
  function same(a, k) { if (!a) return false; a = new Uint8Array(a); var b = bytes(k); return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }
  function subscribe() {
    return navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) {
        if (s && !same(s.options && s.options.applicationServerKey, pushKey)) return s.unsubscribe().then(function () { return null; });
        return s;
      }).then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(pushKey) }); });
    }).then(function (s) {
      var j = s.toJSON();
      return rpc("push_subscribe", { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_lang: lang(), p_platform: IOS ? "ios" : AND ? "android" : "desktop" });
    }).then(function () { ls("mep-push", { on: 1, t: Date.now(), l: lang() }); });
  }
  // تُستدعى من ضغطة زر. النتيجة: on | denied | dismissed | failed | off (الخادم غير جاهز) | unsupported
  function enable() {
    if (!can) return Promise.resolve("unsupported");
    return Promise.resolve(Notification.requestPermission()).then(function (p) {
      var q = ls("mep-prefs") || {}; q.push = p === "granted"; ls("mep-prefs", q);
      if (p !== "granted") return p === "denied" ? "denied" : "dismissed";
      return (pushKey ? Promise.resolve(pushKey) : getKey()).then(function (k) {
        if (!k) return "off";
        return subscribe().then(function () { return "on"; }, function (e) { console.warn("push", e); return "failed"; });
      });
    });
  }
  function disable() {
    ls("mep-push", { on: 0, t: Date.now() });
    if (!can) return Promise.resolve();
    return navigator.serviceWorker.getRegistration().then(function (r) { return r && r.pushManager.getSubscription(); }).then(function (s) {
      if (s) return rpc("push_unsubscribe", { p_endpoint: s.endpoint }).catch(function () {}).then(function () { return s.unsubscribe(); });
    }).catch(function () {});
  }
  // تجديد هادئ: العنوان قد يتغير، أو وافق الطالب على التنبيهات قبل أن يجهز الخادم
  function keep() {
    var p = ls("mep-push"), q = ls("mep-prefs") || {};
    if (!can || Notification.permission !== "granted" || (p && !p.on) || (!p && !q.push)) return;
    if (p && p.l === lang() && Date.now() - p.t < 7 * DAY) return;
    getKey().then(function (k) { if (k) return subscribe(); }).catch(function () {});
  }
  window.MEPPush = { supported: can, enable: enable, disable: disable, on: function () { var p = ls("mep-push"); return !!(p && p.on && can && Notification.permission === "granted"); }, ready: getKey };

  /* ---------- النافذة ---------- */
  var P = {
    down: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>', share: '<path d="M12 15V3M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>',
    plus: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>', ok: '<path d="M20 6 9 17l-5-5"/>', dots: '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>', out: '<path d="M15 3h6v6M10 14 21 3M18 13v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h6"/>', link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + "</svg>"; }
  var CSS = ".mpi{--b:#fff;--t:#1F2A3D;--h:#142B59;--m:#5B6880;--l:#E3E8F0;position:fixed;z-index:115;inset-inline:10px;bottom:calc(10px + env(safe-area-inset-bottom));max-width:440px;margin-inline:auto;box-sizing:border-box;padding:16px;border-radius:18px;border:1px solid var(--l);border-top:3px solid #D9B65C;background:var(--b);color:var(--t);box-shadow:0 16px 48px rgba(9,23,46,.32);font:400 .9375rem/1.65 'MEP Sans','IBM Plex Sans Arabic','Segoe UI',Tahoma,sans-serif;animation:mpiIn .28s cubic-bezier(.2,.7,.3,1)}" +
    "html[data-theme=dark] .mpi{--b:#142039;--t:#E4EAF4;--h:#F3F6FB;--m:#A7B4CB;--l:#26365A}.mpi *{box-sizing:border-box}.mpi-h{display:flex;gap:12px;align-items:center;padding-inline-end:36px}.mpi-h img{width:54px;height:54px;border-radius:13px;flex:none}.mpi h2{margin:0;font:700 1.0625rem/1.5 inherit;font-family:inherit;color:var(--h)}.mpi p{margin:2px 0 0;color:var(--m);font-size:.875rem;line-height:1.6}" +
    ".mpi-x{position:absolute;top:8px;inset-inline-end:8px;width:40px;height:40px;display:grid;place-items:center;border:0;border-radius:12px;background:none;color:var(--m);cursor:pointer;padding:0}.mpi svg{width:20px;height:20px;flex:none}.mpi-a{display:flex;gap:8px;margin-top:14px}.mpi-a button,.mpi-a a{min-height:48px;padding:0 16px;border-radius:12px;border:1px solid var(--l);background:none;color:var(--h);font:600 .9375rem/1.3 'MEP Sans','IBM Plex Sans Arabic','Segoe UI',Tahoma,sans-serif;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none}" +
    ".mpi-a .go{flex:1;border:0;background:linear-gradient(180deg,#E9CD84,#D9B65C);color:#142B59}.mpi-a button[disabled]{opacity:.6;cursor:wait}.mpi ol{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:8px;counter-reset:s}.mpi li{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--l);border-radius:12px;font-size:.875rem;line-height:1.5;color:var(--t)}.mpi li>span:first-child{width:32px;height:32px;flex:none;display:grid;place-items:center;border-radius:10px;background:#142B59;color:#D9B65C}.mpi li b{color:var(--h)}" +
    ".mpi :focus-visible{outline:3px solid #087F83;outline-offset:2px}@keyframes mpiIn{from{opacity:0;transform:translateY(24px)}}@media(prefers-reduced-motion:reduce){.mpi{animation:none}}@media(min-width:761px){.mpi{inset-inline:auto 20px;bottom:20px;width:420px}}@media print{.mpi{display:none}}";
  var box = null;
  function close() { if (box) { box.remove(); box = null; } }
  function show(o) {
    close();
    if (!document.getElementById("mpiCss")) { var st = document.createElement("style"); st.id = "mpiCss"; st.textContent = CSS; document.head.appendChild(st); }
    box = document.createElement("section"); box.className = "mpi"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", o.title);
    box.dir = lang() === "ar" ? "rtl" : "ltr";
    box.innerHTML = '<button type="button" class="mpi-x" aria-label="' + T("إغلاق", "Close", "关闭") + '">' + ic("x") + '</button><div class="mpi-h"><img src="' + ROOT + 'icon-192.png?v=2" alt="" width="54" height="54"><div><h2>' + o.title + "</h2>" + (o.text ? "<p>" + o.text + "</p>" : "") + "</div></div>" +
      (o.steps ? "<ol>" + o.steps.map(function (s) { return "<li><span>" + ic(s[0]) + "</span><span>" + s[1] + "</span></li>"; }).join("") + "</ol>" : "") +
      '<div class="mpi-a">' + (o.go ? o.href ? '<a class="go" href="' + o.href + '">' + ic(o.icon) + o.go + "</a>" : '<button type="button" class="go">' + ic(o.icon) + o.go + "</button>" : "") + (o.later === false ? "" : '<button type="button" class="no">' + (o.later || T("لاحقًا", "Later", "以后再说")) + "</button>") + "</div>";
    document.body.appendChild(box);
    var no = function () { close(); if (o.no) o.no(); };
    box.querySelector(".mpi-x").onclick = no; var n = box.querySelector(".no"); if (n) n.onclick = no;
    var g = box.querySelector(".go"); if (g && o.act) g.onclick = function () { o.act(g); };
    return box;
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && box) box.querySelector(".mpi-x").click(); });

  /* ---------- التثبيت ---------- */
  function rest(days) { ls("mep-inst", { until: Date.now() + days * DAY, n: ((ls("mep-inst") || {}).n || 0) + 1 }); }
  function native() {
    var e = ev(); if (!e) return false;
    close(); window.MEEP_INSTALL = null; e.prompt();
    e.userChoice.then(function (c) { rest(c && c.outcome === "accepted" ? 3650 : 7); }).catch(function () {});
    return true;
  }
  function steps() {
    if (INAPP) return null;
    if (IOS) return [["share", T("اضغط زر المشاركة <b>أسفل المتصفح</b> (وقد تجده داخل زر النقاط الثلاث).", "Tap the Share button <b>in the browser bar</b> (it may be inside the ••• button).", "点击浏览器栏中的<b>分享</b>按钮（可能在“•••”里）。")], ["plus", T("اختر <b>«إضافة إلى الشاشة الرئيسية»</b> ثم «إضافة».", "Choose <b>Add to Home Screen</b>, then Add.", "选择<b>添加到主屏幕</b>，再点“添加”。")]];
    if (MACSAF) return [["share", T("من قائمة <b>File (ملف)</b> أعلى الشاشة اختر <b>Add to Dock</b>.", "In the <b>File</b> menu choose <b>Add to Dock</b>.", "在<b>文件</b>菜单中选择<b>添加到程序坞</b>。")]];
    if (AND) return [["dots", T("افتح <b>قائمة المتصفح</b> (النقاط الثلاث).", "Open the <b>browser menu</b> (three dots).", "打开<b>浏览器菜单</b>（三个点）。")], ["plus", T("اختر <b>«تثبيت التطبيق»</b> أو «إضافة إلى الشاشة الرئيسية».", "Choose <b>Install app</b> or Add to Home screen.", "选择<b>安装应用</b>或“添加到主屏幕”。")]];
    if (CR) return [["down", T("اضغط <b>أيقونة التثبيت</b> في شريط العنوان أعلى الصفحة.", "Click the <b>install icon</b> in the address bar.", "点击地址栏中的<b>安装图标</b>。")], ["dots", T("أو من قائمة المتصفح اختر <b>«تثبيت»</b>.", "Or choose <b>Install</b> from the browser menu.", "或在浏览器菜单中选择<b>安装</b>。")]];
    return null;
  }
  var TITLE = function () { return AND || IOS ? T("ثبّت المنصة على جوالك", "Install the platform on your phone", "把平台安装到手机") : T("ثبّت المنصة على سطح المكتب", "Install the platform on your desktop", "把平台安装到桌面"); };
  function how() {
    show({ title: T("خطوتان فقط للتثبيت", "Two short steps to install", "两步完成安装"), steps: steps(), later: T("فهمت", "Got it", "知道了"), no: function () { rest(3); } });
  }
  function sheet() {
    if (app() || APK) return false;
    var here = location.href.split("#")[0], text = pushKey ? T("تفتحها بضغطة واحدة، وتصلك إشعارات المنح والاختبارات.", "Open it in one tap and get scholarship and exam notifications.", "一键打开，并接收奖学金和考试通知。") : T("تفتحها كتطبيق بضغطة واحدة، والصفحات المحفوظة تعمل بدون إنترنت.", "Open it like an app in one tap. Saved pages work offline.", "像应用一样一键打开，已保存页面可离线浏览。");
    if (INAPP) {
      if (AND && INAPP !== "wechat") show({ title: TITLE(), text: T("أنت داخل متصفح تطبيق آخر ولا يمكن التثبيت منه. افتح المنصة في Chrome أولًا.", "You are inside another app's browser, which cannot install. Open the platform in Chrome first.", "您正在其他应用的内置浏览器中，无法安装。请先用 Chrome 打开。"), go: T("افتح في Chrome", "Open in Chrome", "用 Chrome 打开"), icon: "out", href: "intent://" + here.replace(/^https?:\/\//, "").replace(/\?.*$/, "") + "?install=1#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(here) + ";end", no: function () { rest(3); } });
      else show({ title: TITLE(), text: IOS ? T("انسخ الرابط ثم الصقه في Safari لتتمكن من التثبيت.", "Copy the link and paste it in Safari to install.", "复制链接并粘贴到 Safari 中即可安装。") : T("انسخ الرابط ثم افتحه في متصفح جوالك لتتمكن من التثبيت.", "Copy the link and open it in your phone's browser to install.", "复制链接并用手机浏览器打开即可安装。"), go: T("انسخ الرابط", "Copy the link", "复制链接"), icon: "link", act: function (g) {
        var u = ROOT + "?install=1", ok = function () { g.innerHTML = ic("ok") + T("نُسخ الرابط", "Link copied", "已复制"); }, old = function () { var i = document.createElement("textarea"); i.value = u; document.body.appendChild(i); i.select(); try { document.execCommand("copy"); ok(); } catch (e) {} i.remove(); };
        if (navigator.clipboard) navigator.clipboard.writeText(u).then(ok, old); else old();
      }, no: function () { rest(3); } });
      return true;
    }
    if (!ev() && !steps()) return false;
    if (IOS || MACSAF) show({ title: TITLE(), text: text, steps: steps(), no: function () { rest(3); } });
    else show({ title: TITLE(), text: text, go: T("تثبيت التطبيق", "Install app", "安装应用"), icon: "down", act: function () { if (!native()) how(); }, no: function () { rest(3); } });
    return true;
  }
  /* ---------- طلب الإشعارات ---------- */
  function done(r) {
    if (r === "on") {
      navigator.serviceWorker.ready.then(function (reg) { return reg.showNotification(T("تم تفعيل الإشعارات", "Notifications are on", "通知已开启"), { body: T("ستصلك المنح الجديدة ومواعيد اختبار CSCA هنا.", "New scholarships and CSCA dates will arrive here.", "新奖学金和 CSCA 日期将在这里通知您。"), icon: ROOT + "icon-192.png?v=2", badge: ROOT + "assets/brand/badge-96.png", tag: "mep-hello", dir: lang() === "ar" ? "rtl" : "ltr", data: { url: ROOT } }); }).catch(function () {});
      show({ title: T("تم تفعيل الإشعارات", "Notifications are on", "通知已开启"), text: T("تستطيع إيقافها في أي وقت من «حسابي» ثم «إعداداتي».", "Turn them off any time in My account → Settings.", "可随时在“我的账户 → 设置”中关闭。"), later: T("حسنًا", "OK", "好的") });
    } else if (r === "denied") show({ title: T("الإشعارات محظورة في متصفحك", "Notifications are blocked in your browser", "浏览器已屏蔽通知"), text: T("لتفعيلها: اضغط أيقونة القفل بجانب عنوان الموقع، ثم «الأذونات»، ثم اسمح بالإشعارات.", "To allow them: tap the lock icon next to the address, then Permissions, then allow notifications.", "点击网址旁的锁形图标 → 权限 → 允许通知。"), later: T("حسنًا", "OK", "好的") });
    else if (r === "failed") show({ title: T("لم يكتمل التفعيل", "Not switched on yet", "未能开启"), text: T("تعذّر الوصول إلى خدمة الإشعارات من شبكتك الآن. ستبقى الإشعارات متاحة داخل المنصة، ويمكنك المحاولة لاحقًا.", "Your network cannot reach the notification service right now. Notifications stay available inside the platform; try again later.", "当前网络无法连接通知服务。平台内仍可查看通知，请稍后再试。"), later: T("حسنًا", "OK", "好的") });
    else close();
    return r;
  }
  function bell() {
    show({ title: T("فعّل إشعارات المنصة", "Turn on notifications", "开启通知"), text: T("نخبرك عند فتح منحة جديدة أو اقتراب موعد مهم. تستطيع إيقافها متى شئت.", "We tell you when a scholarship opens or a date is near. Turn them off any time.", "新奖学金开放或重要日期临近时通知您，可随时关闭。"), go: T("تفعيل الإشعارات", "Turn on", "开启"), icon: "bell", act: function (g) { g.disabled = true; enable().then(done); }, no: function () { ls("mep-ask", Date.now() + 14 * DAY); } });
  }
  window.MEPInstall = { available: function () { return !app() && !APK && (!!INAPP || !!ev() || !!steps()); }, prompt: function () { return native() || sheet(); }, notify: function () { return enable().then(done); }, ask: bell };

  /* ---------- متى تظهر ---------- */
  var forced = /[?&]install=1\b/.test(location.search);
  // لا نقاطع اختبارًا أو صفحة إدارة أو تسجيل دخول أو نافذة مفتوحة
  function busy() {
    return /\/(admin|verify|visibility|offline|404)(\.html)?$|\/account(\.html)?$|\/exchange-exam\//.test(location.pathname) || (/\/csca\/?(index\.html)?$/.test(location.pathname) && !/^(#\/?(home)?)?$/.test(location.hash)) ||
      !!document.querySelector('dialog[open], [aria-modal="true"]:not([hidden]):not([hidden] *)') || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "");
  }
  function canAsk() { return can && pushKey && Notification.permission === "default" && !(ls("mep-ask") > Date.now()) && (!IOS || app()); }
  var tries = 0;
  function open() {
    if (box) return;
    if (document.hidden || (busy() && !forced)) { if (++tries < 40) setTimeout(open, 3000); return; }
    var st = ls("mep-inst") || {};
    if (!app() && (forced || !(st.until > Date.now())) && sheet()) return;
    if (canAsk()) bell();
  }
  window.addEventListener("appinstalled", function () { rest(3650); window.MEEP_INSTALL = null; if (canAsk()) setTimeout(bell, 1200); });
  function boot() {
    keep();
    // المفتاح يحدد ما نعد به في النافذة، لكن لا ننتظره طويلًا
    var go = function () { setTimeout(open, 1200); }, t = setTimeout(function () { t = 0; go(); }, 2500);
    if (!can) { clearTimeout(t); go(); return; }
    getKey().then(function () { if (t) { clearTimeout(t); go(); } });
  }
  if (document.readyState === "complete") boot(); else window.addEventListener("load", boot);
})();
