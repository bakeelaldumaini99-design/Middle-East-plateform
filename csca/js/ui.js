/* CSCA Academic Academy — public landing, account dialog, navigation, onboarding, student dashboard, learning paths.
   Uses the app API (window.MEEP) and the learning engine (window.MEEP_ENGINE). */
(function () {
  'use strict';
  const M = () => window.MEEP, E = () => window.MEEP_ENGINE;
  const ic = (n, c) => window.ICO ? ICO(n, c) : '';
  const lg = () => M().prefs().lang;
  const T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e;
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const N = n => M().N(n);
  const pct = x => x == null ? '—' : N(Math.round(x * 100)) + '%';
  const DAY = 86400000;
  const SUBS = ['math', 'physics', 'chemistry', 'chinese'];

  /* ================================================================ profile */
  function prof() { const d = M().data(); return d && d.prof; }
  function mySubjects() { const p = prof(); return p && p.subjects && p.subjects.length ? p.subjects : SUBS; }
  function daysLeft() {
    const p = prof(); let date = p && p.examDate;
    if (!date) { try { date = localStorage.getItem('meep:examDate') || ''; } catch (e) { } }
    if (!date) return null;
    return Math.round((new Date(date + 'T00:00:00') - new Date(new Date().toDateString())) / DAY);
  }

  /* ================================================================ landing (no session) */
  function guest() {
    const name = T('طالب', 'Student', '同学');
    M().signIn({ sub: 'preview', name, email: '', picture: '', preview: true });
  }
  function hasPreviousGuest() { try { return Object.keys(localStorage).some(k => /^meep:resume:last:/.test(k)); } catch (e) { return false; } }
  function landing() {
    const root = document.getElementById('root'); const L = window.MEEP_LANDING; if (!L) return false;
    const lang = lg(); let el = document.getElementById('landing');
    if (!el || el.dataset.lang !== lang) {
      const n = Object.assign({}, M().DATA.n), lessonsBy = {};
      SUBS.forEach(s => { lessonsBy[s] = M().SUBJ[s].units.reduce((a, u) => a + u.lessons.length, 0); });
      n.total = n.uniq || n.total; n.exam = n.uexam || n.exam; // unique approved questions, not stored rows
      root.innerHTML = L.html(lang, n, { lessonsBy, official: (window.MEEP_CONFIG || {}).officialSite });
      el = document.getElementById('landing');
    }
    document.documentElement.classList.remove('has-ses', 'lp-x');
    const sp = document.getElementById('lp-ico'); if (sp && document.getElementById('meep-ico')) sp.remove();
    document.title = MEEP_FOUNDER.academy[lang] + ' | ' + MEEP_FOUNDER.motto[lang];
    const y = el.querySelector('[data-year]'); if (y) y.textContent = new Date().getFullYear();
    // countdown
    const inp = el.querySelector('[data-cd-in]'), nb = el.querySelector('[data-cd-n]'), nl = el.querySelector('[data-cd-l]');
    let date = ''; try { date = localStorage.getItem('meep:examDate') || ''; } catch (e) { }
    const draw = () => { const r = L.cdText(lang, date); nb.textContent = r.n; nl.textContent = r.l; };
    if (inp) { inp.value = date; inp.min = new Date().toISOString().slice(0, 10); inp.onchange = () => { date = inp.value; try { localStorage.setItem('meep:examDate', date); } catch (e) { } draw(); }; }
    draw();
    if (hasPreviousGuest()) { const c = el.querySelector('.lp-cont'); if (c) c.hidden = false; }
    el.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { const p = M().prefs(); p.lang = b.dataset.lang; M().savePrefs(); M().applyPrefs(); landing(); });
    el.querySelectorAll('.lp-nav a, .lp-foot a[href^="#"]').forEach(a => { if (!/^#[a-z]/.test(a.getAttribute('href'))) return; a.onclick = e => { e.preventDefault(); const t = document.querySelector(a.getAttribute('href')); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
    const go = h => { guest(); setTimeout(() => { location.hash = h; }, 0); };
    el.querySelectorAll('[data-act]').forEach(b => b.onclick = e => {
      const a = b.dataset.act; e.preventDefault();
      if (a === 'signin') return accountDialog(true);
      if (a === 'start') return go('#/start');
      if (a === 'place') return go('#/placement');
      if (a === 'mock') return go('#/mocks');
      if (a === 'cont') { guest(); return; }
      if (a === 'subject') return go('#/subject/' + b.dataset.s);
      if (a === 'lab') return go('#/lab?sim=' + b.dataset.sim);
      if (a === 'labs') return go('#/lab');
      if (a === 'explore' || a === 'learn') return go('#/learn');
      if (a === 'mocks') return go('#/mocks');
      if (a === 'upload') return go('#/scan');
    });
    return true;
  }

  /* ================================================================ account dialog */
  function dialog(html) {
    const back = document.createElement('div'); back.className = 'dlg-back';
    back.innerHTML = '<div class="dlg" role="dialog" aria-modal="true"><button type="button" class="x" aria-label="' + T('إغلاق', 'Close', '关闭') + '">' + ic('x') + '</button>' + html + '</div>';
    const close = () => { back.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    back.addEventListener('click', e => { if (e.target === back) close(); });
    back.querySelector('.x').onclick = close; document.addEventListener('keydown', onKey);
    document.body.appendChild(back);
    const f = back.querySelector('input,button.btn'); if (f) setTimeout(() => f.focus(), 30);
    return { el: back.querySelector('.dlg'), close };
  }
  function guestFree(sub, old) { const k = 'meep:guestTo', v = localStorage.getItem(k); if (v && v.split('|')[0] !== sub && v.split('|')[1] === String(old.length)) return false; localStorage.setItem(k, sub + '|' + old.length); return true; }
  function copyGuestTo(sub) {
    try {
      if (localStorage.getItem('meep:u:' + sub)) return;
      const old = localStorage.getItem('meep:u:preview'); if (old && !guestFree(sub, old)) return;            // a shared device: one account takes the visitor's progress, not every account
      if (old) localStorage.setItem('meep:u:' + sub, old);
      ['last', 'prac', 'mock', 'pracEnd', 'mockEnd'].forEach(k => { const v = localStorage.getItem('meep:resume:' + k + ':preview'); if (v != null) localStorage.setItem('meep:resume:' + k + ':' + sub, v); });
    } catch (e) { }
  }
  function accountDialog(fromLanding) {
    const u = M().user();
    const signedReal = u && !u.preview;
    let html = '<h2>' + (signedReal ? T('حسابك', 'Your account', '你的账户') : T('ادخل إلى حسابك', 'Sign in to your account', '登录账户')) + '</h2>';
    if (signedReal) {
      html += '<p class="dlg-note">' + esc(u.name || '') + (u.email ? ' · <span dir="ltr">' + esc(u.email) + '</span>' : '') + '</p>' +
        (window.MEEP_SYNC && MEEP_SYNC.mine() ? '<p class="dlg-note" id="syncT" role="status">' + esc(MEEP_SYNC.text()) + '</p><button type="button" class="btn" data-a="sync">' + ic('cloud') + ' ' + T('احفظ في حسابي الآن', 'Save to my account now', '立即保存到账户') + '</button> ' :
        '<p class="dlg-note">' + T('تقدمك محفوظ على هذا الجهاز', 'Your progress is saved on this device', '进度保存在本设备') + (u.cloud ? T('، ويُنسخ إلى مجلد التطبيق في Google Drive الخاص بك.', ' and copied to the app folder in your own Google Drive.', '，并同步到你自己的 Google Drive 应用文件夹。') : T('.', '.', '。')) + '</p>') +
        '<button type="button" class="btn ghost" data-a="out">' + ic('logout') + ' ' + T('تسجيل الخروج', 'Sign out', '退出登录') + '</button>';
    } else {
      html += '<p class="dlg-note">' + T('الحساب يحفظ تقدمك على كل أجهزتك. البريد الإلكتروني يعمل في كل الدول، ومنها الصين.', 'An account keeps your progress on all your devices. Email works everywhere, including China.', '账户可在所有设备保存进度。邮箱登录在各国（包括中国）均可使用。') + '</p>' +
        '<div id="dlgEmail"><div class="ld" style="min-height:80px"><span class="ld-ring"></span></div></div>' +
        (window.MEPAccount && MEPAccount.configured && MEPAccount.configured() ? '<div class="dlg-sep">' + T('أو', 'or', '或') + '</div><button type="button" class="btn ghost" data-a="google">' + ic('globe') + ' ' + T('المتابعة بحساب Google', 'Continue with Google', '使用 Google 继续') + '</button><p class="dlg-note">' + T('قد لا يعمل Google داخل الصين؛ استخدم البريد الإلكتروني هناك.', 'Google may not work inside China; use email there.', '在中国境内 Google 可能无法使用，请使用邮箱。') + '</p>' : '') +
        (fromLanding ? '<div class="dlg-sep">' + T('أو', 'or', '或') + '</div><button type="button" class="btn ghost" data-a="guest">' + T('ابدأ بدون حساب', 'Start without an account', '不注册直接开始') + '</button>' : '');
    }
    html += '<p class="fd-foot">' + MEEP_FOUNDER.svg(24) + '<span>' + esc(MEEP_FOUNDER.academy[lg()]) + '<br>' + esc(MEEP_FOUNDER.say('founded', lg())) + '</span></p>';
    const d = dialog(html);
    const q = s => d.el.querySelector(s);
    if (q('#syncT')) { const off = MEEP_SYNC.on(() => { const t = q('#syncT'); if (!t.isConnected) return off(); t.textContent = MEEP_SYNC.text(); }); q('[data-a="sync"]').onclick = () => MEEP_SYNC.now(); }
    if (q('[data-a="out"]')) q('[data-a="out"]').onclick = () => { d.close(); M().signOut(); };
    if (q('[data-a="guest"]')) q('[data-a="guest"]').onclick = () => { d.close(); guest(); };
    if (q('[data-a="google"]')) q('[data-a="google"]').onclick = () => { d.close(); MEPAccount.available() ? MEPAccount.signIn() : MEPAccount.ready.then(() => MEPAccount.available() ? MEPAccount.signIn() : MEPAccount.open()); };
    const box = q('#dlgEmail');
    if (box) {
      const A = window.MEEP_ACADEMY;
      if (!A || !A.emailForm) { box.innerHTML = '<p class="dlg-note">' + T('الدخول بالبريد غير متاح الآن.', 'Email sign-in is not available right now.', '邮箱登录暂不可用。') + '</p>'; }
      else A.ready().then(() => A.client()).then(sb => {
        if (!sb) { box.innerHTML = '<p class="dlg-note">' + T('تعذّر الاتصال بخدمة الحسابات الآن. يمكنك البدء بدون حساب وسيُنقل تقدمك إلى حسابك لاحقًا.', 'The account service cannot be reached right now. Start without an account; your progress moves to your account later.', '暂时无法连接账户服务。可先不注册开始，之后进度会转入账户。') + '</p>'; return; }
        const form = A.emailForm(u2 => { copyGuestTo(u2.sub); d.close(); M().signIn(Object.assign({}, u2, { sb: true })); }, '');
        box.innerHTML = ''; box.appendChild(form);
      });
    }
  }

  /* ================================================================ navigation */
  function nav() {
    const due = E() ? E().dueCount() : 0;
    const sec = (cap, items) => '<div class="nav-cap">' + cap + '</div>' + items.map(it => item(...it)).join('');
    const item = (r, i, label, badge) => '<a href="#/' + r + '" data-r="' + r.split('?')[0] + '"><span class="ico">' + ic(i) + '</span><span class="nl">' + label + '</span>' + (badge ? '<span class="cnt' + (badge.hot ? ' hot' : '') + '">' + N(badge.n) + '</span>' : '') + '</a>';
    const cnt = s => ({ n: (x => x.u || x.t || 0)((M().DATA.n.subj || {})[s] || {}) });
    return item('home', 'grid', T('لوحتي', 'My dashboard', '我的主页')) +
      sec(T('تعلّم', 'Learn', '学习'), [['learn', 'route', T('مسارات التعلم', 'Learning paths', '学习路径')], ['subject/math', 'sigma', M().L(M().SUBJ.math.name), cnt('math')], ['subject/physics', 'atom', M().L(M().SUBJ.physics.name), cnt('physics')], ['subject/chemistry', 'flask', M().L(M().SUBJ.chemistry.name), cnt('chemistry')], ['subject/chinese', 'hanzi', M().L(M().SUBJ.chinese.name), cnt('chinese')], ['syllabus', 'landmark', T('خريطة المنهج', 'Syllabus map', '大纲地图')], ['concepts', 'network', T('خريطة الأفكار', 'Concept map', '考点地图')], ['insights', 'chart', T('تحليل أفكار الامتحانات', 'Exam insights', '考点分析')], ['freq', 'flameq', T('الأفكار الأكثر تكرارًا', 'Most repeated concepts', '高频考点')]]) +
      sec(T('تدرّب', 'Practise', '练习'), [['adaptive', 'bolt', T('التدريب الذكي', 'Smart practice', '智能练习')], ['notebook', 'notebook', T('دفتر الأخطاء', 'Mistake notebook', '错题本'), due ? { n: due, hot: 1 } : null], ['bank', 'layers', T('بنك الأسئلة', 'Question bank', '题库')], ['mastery', 'target', T('مختبر إتقان الأفكار', 'Concept Mastery Lab', '考点精通实验室'), (x => x ? { n: x, hot: 1 } : null)(Object.values((M().data() || {}).lab || {}).filter(z => z.due && z.due <= Date.now()).length)], ['question-studio', 'shuffle', MEEP_FOUNDER.sec('studio', lg())], ['scan', 'camera', T('صوّر وتعلّم', 'Scan and learn', '拍照学习')], ['mocks', 'timer', T('الاختبارات التجريبية', 'Mock exams', '模拟考试')], ['series', 'layers', T('النماذج الكاملة', 'Full papers', '完整模拟卷'), { n: (M().DATA.n || {}).mocks || 0 }], ['weekly', 'trophy', T('تحدّي الأسبوع', 'Weekly challenge', '每周挑战')]]) +
      sec(MEEP_FOUNDER.sec('series', lg()), [['bakeel-week', 'trophy', MEEP_FOUNDER.sec('weekly', lg())], ['excellence', 'medal', MEEP_FOUNDER.sec('excel', lg())], ['guide', 'book', MEEP_FOUNDER.sec('guide', lg())], ['final', 'flag', MEEP_FOUNDER.sec('final', lg())], ['award', 'award', MEEP_FOUNDER.sec('award', lg())]]) +
      sec(T('خطّط وتابع', 'Plan & track', '计划与进度'), [['plan', 'calendar', T('خطة الدراسة', 'Study plan', '学习计划')], ['my-uni', 'landmark', T('جامعتي وتخصصي', 'My university and major', '我的院校与专业')], ['placement', 'target', T('تحديد المستوى', 'Placement test', '水平测试')], ['progress', 'chart', T('تقدّمي', 'My progress', '我的进度')], ['remedy', 'target', T('تحليل أخطائي', 'Mistake analysis', '错因分析')], ['week', 'trend', T('تقريري الأسبوعي', 'Weekly report', '每周报告')]]) +
      sec(T('أدوات', 'Tools', '工具'), [['science-lab', 'flask', T('مختبر بكيل العلمي', 'Bakeel Science Lab', 'Bakeel 科学实验室')], ['lab', 'lab', T('التجارب التفاعلية', 'Interactive experiments', '互动实验')], ['words', 'cards', T('المصطلحات الصينية', 'Chinese terms', '中文术语')], ['zh-phrases', 'hanzi', T('صياغة الأسئلة الصينية', 'Chinese question patterns', '中文题目问法')], ['review', 'moon', T('مراجعة ليلة الاختبار', 'Exam-night review', '考前复习')], ['tri', 'globe', T('عربي + English', 'Arabic + English', '阿英对照')], ['certs', 'award', T('شهاداتي', 'Certificates', '我的证书')], ['courses', 'cap', T('الدورات المسجّلة', 'Video courses', '视频课程')]]) +
      sec(T('الأكاديمية', 'Academy', '学院'), [['offline', 'download', T('التنزيل والعمل دون إنترنت', 'Downloads and offline', '下载与离线')], ['settings', 'gear', T('الإعدادات', 'Settings', '设置')], ['about', 'info', T('عن الأكاديمية', 'About', '关于')]].concat(isAdmin() ? [['admin', 'shield', T('لوحة الإدارة', 'Admin', '管理')]] : []));
  }
  function isAdmin() { const u = M().user(); return !!(u && (u.admin || u.is_admin)) || !!M().safeGet('meep:admin'); }
  function tabbar() { return MEEP_FOUNDER.bar(lg(), ic); }
  /* the academy's own daily shortcuts, one row under the header (phones and tablets) */
  function quick() {
    const due = E() ? E().dueCount() : 0, t = (r, i, l, x) => '<a href="#/' + r + '" data-r="' + r + '">' + ic(i) + '<span>' + l + '</span>' + (x || '') + '</a>';
    return '<nav class="acad-nav" aria-label="' + T('أقسام الأكاديمية', 'Academy sections', '学院栏目') + '">' + t('home', 'grid', T('لوحتي', 'Dashboard', '主页')) + t('learn', 'route', T('تعلّم', 'Learn', '学习')) + t('adaptive', 'bolt', T('تدرّب', 'Practise', '练习')) + t('notebook', 'notebook', T('أخطائي', 'Mistakes', '错题'), due ? '<i class="dot">' + N(due) + '</i>' : '') + t('mocks', 'timer', T('اختبار', 'Exams', '模考')) + t('bank', 'layers', T('بنك الأسئلة', 'Bank', '题库')) + '</nav>';
  }
  /* one floating button: assistant, WhatsApp, Telegram */
  function fab() {
    return '<div class="cs-fab"><div class="cs-fab-m" hidden><button type="button" data-f="asst">' + ic('spark') + T('المساعد الذكي', 'Study assistant', '学习助手') + '</button><a href="https://wa.me/967716621214" target="_blank" rel="noopener">' + ic('chat') + T('واتساب', 'WhatsApp', 'WhatsApp') + '</a><a href="https://t.me/mideast99" target="_blank" rel="noopener">' + ic('send') + T('تيليجرام', 'Telegram', 'Telegram') + '</a></div><button type="button" class="cs-fab-b" aria-expanded="false" aria-label="' + T('المساعدة والتواصل', 'Help and contact', '帮助与联系') + '">' + ic('chat') + '</button></div>';
  }
  function bindFab(root) {
    const f = root.querySelector('.cs-fab'); if (!f) return;
    const m = f.querySelector('.cs-fab-m'), b = f.querySelector('.cs-fab-b'), set = o => { m.hidden = !o; b.setAttribute('aria-expanded', String(o)); };
    b.onclick = e => { e.stopPropagation(); set(m.hidden); };
    f.querySelector('[data-f]').onclick = () => { set(false); if (window.Assistant && Assistant.toggle) Assistant.toggle(); };
    if (bindFab.on) return; bindFab.on = 1; let y = 0;
    document.addEventListener('click', e => { const x = document.querySelector('.cs-fab'); if (x && !x.contains(e.target)) { x.querySelector('.cs-fab-m').hidden = true; x.querySelector('.cs-fab-b').setAttribute('aria-expanded', 'false'); } });
    addEventListener('scroll', () => { const x = document.querySelector('.cs-fab'), n = scrollY; if (x && Math.abs(n - y) > 8) { x.classList.toggle('off', n > y && n > 200); y = n; } }, { passive: true });
  }

  /* ================================================================ helpers */
  function loading(v) { v.innerHTML = '<div class="ld" role="status"><span class="ld-ring" aria-hidden="true"></span><span>' + T('جارٍ التحميل…', 'Loading…', '加载中…') + '</span></div>'; }
  function withIndex(v, fn) {
    const go = () => { if (window.MEEP_ENGINE) MEEP_ENGINE.carryOver(); return fn(); };
    if (M().idx()) return go(); loading(v); M().loadIndex().then(go);
  }
  function greet() { const h = new Date().getHours(); return h < 5 ? T('مساء الخير', 'Good evening', '晚上好') : h < 12 ? T('صباح الخير', 'Good morning', '早上好') : h < 18 ? T('نهارك سعيد', 'Good afternoon', '下午好') : T('مساء الخير', 'Good evening', '晚上好'); }
  function levelChip(k) { return '<span class="lvl lvl-' + k + '">' + esc(E().levelName(k)) + '</span>'; }
  function gauge(v, label, sub, color) {
    const r = 42, c = 2 * Math.PI * r, x = v == null ? 0 : Math.max(0, Math.min(1, v));
    return '<div class="gauge"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="' + r + '" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="8"/><circle cx="50" cy="50" r="' + r + '" fill="none" stroke="' + (color || 'var(--gold-a)') + '" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - x)).toFixed(1) + '" transform="rotate(-90 50 50)"/></svg><div class="gauge-tx"><b class="num">' + (v == null ? '—' : N(Math.round(x * 100))) + '</b>' + (label ? '<small>' + label + '</small>' : '') + '</div>' + (sub ? '<span class="gauge-sub">' + sub + '</span>' : '') + '</div>';
  }

  /* ================================================================ onboarding */
  function vStart(v) {
    const d = M().data(); const p = Object.assign({ subjects: ['math', 'chinese'], examLang: 'zh', examDate: '', target: 75, daily: 60, self: {} }, d.prof || {});
    if (!p.examDate) { try { p.examDate = localStorage.getItem('meep:examDate') || ''; } catch (e) { } }
    let step = 0; const steps = 6;
    function draw() {
      const body = [
        () => '<h2>' + T('ما المواد المطلوبة لتخصصك؟', 'Which subjects does your major require?', '你的专业需要考哪些科目？') + '</h2><p class="muted">' + T('الرياضيات مطلوبة لكل التخصصات تقريبًا، والتخصصات العلمية تضيف الفيزياء أو الكيمياء أو كليهما، والصينية حسب لغة الدراسة.', 'Mathematics is required for almost every major; science majors add physics, chemistry or both; Chinese depends on your language of study.', '几乎所有专业都考数学；理科专业加考物理或化学；中文视授课语言而定。') + '</p><div class="ob-grid">' +
          SUBS.map(s => '<label class="ob-opt"><input type="checkbox" value="' + s + '"' + (p.subjects.includes(s) ? ' checked' : '') + '><span class="ob-ic" style="background:' + M().SUBJ[s].color + '">' + ic(M().SUBJ[s].ico) + '</span><b>' + esc(M().L(M().SUBJ[s].name)) + '</b></label>').join('') + '</div>',
        () => '<h2>' + T('بأي لغة ستختبر؟', 'In which language will you take the exam?', '你用哪种语言考试？') + '</h2><p class="muted">' + T('اختبارات الرياضيات والفيزياء والكيمياء متاحة بالصينية أو الإنجليزية. سنعرض لك نص الأسئلة الأصلي بهذه اللغة.', 'Mathematics, physics and chemistry are offered in Chinese or English. We show original question text in that language.', '数学、物理、化学可选中文或英文作答。') + '</p><div class="ob-grid two">' +
          [['zh', '中文', T('الصينية', 'Chinese', '中文')], ['en', 'EN', T('الإنجليزية', 'English', '英文')]].map(o => '<label class="ob-opt"><input type="radio" name="el" value="' + o[0] + '"' + (p.examLang === o[0] ? ' checked' : '') + '><span class="ob-ic">' + o[1] + '</span><b>' + o[2] + '</b></label>').join('') + '</div>',
        () => '<h2>' + T('متى موعد اختبارك؟', 'When is your exam?', '你的考试日期是？') + '</h2><p class="muted">' + T('نستخدمه للعدّ التنازلي ولتوزيع خطتك على الأيام المتبقية. يمكنك تغييره لاحقًا.', 'Used for the countdown and to spread your plan over the days left. You can change it later.', '用于倒计时和安排计划，可随时修改。') + '</p><input type="date" id="obDate" value="' + esc(p.examDate) + '" min="' + new Date().toISOString().slice(0, 10) + '" style="max-width:280px"><label class="ob-check"><input type="checkbox" id="obNoDate"' + (p.examDate ? '' : ' checked') + '> ' + T('لم أحدّد موعدًا بعد', 'I do not have a date yet', '还没确定日期') + '</label>',
        () => '<h2>' + T('ما الدرجة التي تستهدفها؟', 'What score are you aiming for?', '你的目标分数？') + '</h2><p class="muted">' + T('من ١٠٠ في كل مادة. الجامعات تختلف في متطلباتها؛ راجع متطلبات جامعتك.', 'Out of 100 per subject. Universities differ; check yours.', '每科满分100，各校要求不同。') + '</p><div class="ob-range"><input type="range" id="obT" min="50" max="100" step="5" value="' + p.target + '"><b class="num" id="obTv">' + N(p.target) + '</b></div>',
        () => '<h2>' + T('كم وقتًا تستطيع أن تدرس يوميًا؟', 'How much time can you study each day?', '你每天能学习多久？') + '</h2><div class="ob-grid six">' + [15, 30, 45, 60, 90, 120].map(m => '<label class="ob-opt sm"><input type="radio" name="dm" value="' + m + '"' + (+p.daily === m ? ' checked' : '') + '><b class="num">' + N(m) + '</b><small>' + T('دقيقة', 'min', '分钟') + '</small></label>').join('') + '</div>',
        () => '<h2>' + T('كيف تقيّم مستواك الحالي؟', 'How would you rate your current level?', '你如何评价自己目前的水平？') + '</h2><p class="muted">' + T('تقدير أوّلي فقط؛ اختبار تحديد المستوى وإجاباتك ستصحّحه تلقائيًا.', 'A first guess only; the placement test and your answers correct it automatically.', '仅为初步估计，水平测试和作答会自动修正。') + '</p>' +
          p.subjects.map(s => '<div class="ob-self"><b>' + esc(M().L(M().SUBJ[s].name)) + '</b><div class="seg" data-s="' + s + '">' + [['beg', T('مبتدئ', 'Beginner', '入门')], ['int', T('متوسط', 'Intermediate', '中级')], ['adv', T('متقدم', 'Advanced', '高级')]].map(o => '<button type="button" data-v="' + o[0] + '" class="' + ((p.self[s] || 'beg') === o[0] ? 'on' : '') + '">' + o[1] + '</button>').join('') + '</div></div>').join('')
      ][step]();
      v.innerHTML = '<div class="ob">' + (step ? '' : '<div class="ob-wel">' + MEEP_FOUNDER.svg(54) + '<div><b>' + esc(T('أهلًا بك في أكاديمية الشرق الأوسط لاختبار CSCA', 'Welcome to the Middle East CSCA Academy', '欢迎来到中东 CSCA 学院')) + '</b><span>' + esc(MEEP_FOUNDER.motto[lg()]) + '</span><small>' + esc(MEEP_FOUNDER.say('initiative', lg())) + '</small></div></div>') + '<div class="ob-head"><span class="lp-eyebrow ob-eb">' + T('خطوة ', 'Step ', '第 ') + N(step + 1) + T(' من ', ' of ', ' / ') + N(steps) + '</span><div class="bar"><i style="width:' + ((step + 1) / steps * 100) + '%"></i></div></div><div class="card ob-card">' + body +
        '<div class="ob-nav"><button type="button" class="btn ghost" id="obB"' + (step ? '' : ' disabled') + '>' + T('السابق', 'Back', '上一步') + '</button><button type="button" class="btn ' + (step === steps - 1 ? 'gold' : '') + '" id="obN">' + (step === steps - 1 ? T('أنشئ خطتي', 'Create my plan', '生成我的计划') : T('التالي', 'Next', '下一步')) + '</button></div></div>' +
        '<p class="muted ob-skip"><a href="#/home" id="obSkip">' + T('تخطَّ الآن وابدأ مباشرة', 'Skip for now', '先跳过') + '</a></p></div>';
      const $ = s => v.querySelector(s);
      if (step === 3) { const r = $('#obT'); r.oninput = () => { $('#obTv').textContent = N(r.value); }; }
      if (step === 5) v.querySelectorAll('.ob-self .seg button').forEach(b => b.onclick = () => { const s = b.parentElement.dataset.s; p.self[s] = b.dataset.v; b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
      if (step === 2) { const nd = $('#obNoDate'), di = $('#obDate'); di.oninput = () => { nd.checked = !di.value; }; }
      $('#obB').onclick = () => { collect(); step--; draw(); };
      $('#obN').onclick = () => { if (!collect()) return; if (step < steps - 1) { step++; draw(); } else finish(); };
      $('#obSkip').onclick = () => { if (!d.prof) { d.prof = Object.assign({}, p, { t: Date.now(), skipped: 1 }); M().save(); } };
    }
    function collect() {
      const $ = s => v.querySelector(s);
      if (step === 0) { const s = [...v.querySelectorAll('.ob-opt input:checked')].map(i => i.value); if (!s.length) { M().toast(T('اختر مادة واحدة على الأقل', 'Choose at least one subject', '至少选择一个科目')); return false; } p.subjects = SUBS.filter(x => s.includes(x)); }
      if (step === 1) { const r = v.querySelector('input[name="el"]:checked'); if (r) p.examLang = r.value; }
      if (step === 2) { p.examDate = $('#obNoDate').checked ? '' : $('#obDate').value; }
      if (step === 3) p.target = +$('#obT').value;
      if (step === 4) { const r = v.querySelector('input[name="dm"]:checked'); if (r) p.daily = +r.value; }
      return true;
    }
    function finish() {
      p.t = Date.now(); delete p.skipped; d.prof = p;
      if (p.examDate) { try { localStorage.setItem('meep:examDate', p.examDate); } catch (e) { } }
      const g = E().goal(); E().setGoal({ min: p.daily, q: Math.max(10, Math.round(p.daily / 3)) });
      if (window.MEEP_PLAN && MEEP_PLAN.create) MEEP_PLAN.create(p);
      M().save();
      M().toast(T('أُنشئت خطتك الشخصية', 'Your personal plan is ready', '你的个人计划已生成'));
      location.hash = '#/home';
    }
    draw();
  }

  /* ================================================================ dashboard */
  function vDash(v) {
    if (!prof()) { location.hash = '#/start'; return; }
    withIndex(v, () => drawDash(v));
  }
  function trendSVG() {
    const d = M().data(), weeks = [];
    for (let w = 7; w >= 0; w--) { const s = E().weekStats(w); weeks.push(s); }
    const mocks = (d.mocks || []).filter(m => m.total >= 10).slice(-8);
    const W = 560, H = 190, pl = 34, pr = 12, pt = 14, pb = 26;
    const x = i => pl + i * (W - pl - pr) / 7, y = v2 => pt + (1 - v2) * (H - pt - pb);
    let path = '', pts = '';
    weeks.forEach((s, i) => { if (s.acc == null) return; path += (path ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(s.acc).toFixed(1); pts += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(s.acc).toFixed(1) + '" r="4" fill="var(--viz-1)" stroke="var(--card)" stroke-width="2"><title>' + Math.round(s.acc * 100) + '% · ' + s.q + ' Q</title></circle>'; });
    const now = Date.now(), mx = m => pl + Math.max(0, Math.min(7, 7 - (now - m.date) / (7 * DAY))) * (W - pl - pr) / 7;
    const mk = mocks.map(m => '<rect x="' + (mx(m) - 4).toFixed(1) + '" y="' + (y(m.score / m.total) - 4).toFixed(1) + '" width="8" height="8" transform="rotate(45 ' + mx(m).toFixed(1) + ' ' + y(m.score / m.total).toFixed(1) + ')" fill="var(--viz-2)"><title>' + Math.round(m.score / m.total * 100) + '%</title></rect>').join('');
    const grid = [0, .25, .5, .75, 1].map(g => '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(g) + '" y2="' + y(g) + '" stroke="currentColor" stroke-opacity=".1"/><text x="' + (pl - 6) + '" y="' + (y(g) + 4) + '" font-size="10" text-anchor="end" fill="currentColor" fill-opacity=".55">' + Math.round(g * 100) + '</text>').join('');
    const lab = weeks.map((s, i) => i % 2 === 1 ? '' : '<text x="' + x(i) + '" y="' + (H - 6) + '" font-size="10" text-anchor="middle" fill="currentColor" fill-opacity=".55">' + (i === 7 ? T('هذا الأسبوع', 'this wk', '本周') : '−' + (7 - i)) + '</text>').join('');
    const empty = !path && !mk;
    return '<svg class="trend" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + T('تطور دقة إجاباتك أسبوعيًا ودرجات الاختبارات التجريبية', 'Weekly accuracy and mock exam scores', '每周正确率与模考成绩') + '" direction="ltr">' + grid + lab +
      (path ? '<path d="' + path + '" fill="none" stroke="var(--viz-1)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' : '') + pts + mk +
      (empty ? '<text x="' + (W / 2) + '" y="' + (H / 2) + '" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity=".6">' + T('سيظهر هنا تطور أدائك بعد أن تحل بعض الأسئلة', 'Your progress will appear here once you answer some questions', '答题后这里会显示你的进步') + '</text>' : '') + '</svg>' +
      '<div class="legend"><span><i style="background:var(--viz-1)"></i>' + T('دقة التدريب الأسبوعية', 'Weekly practice accuracy', '每周练习正确率') + '</span><span><i class="dia"></i>' + T('اختبار تجريبي', 'Mock exam', '模考') + '</span></div>';
  }
  /* where every number of the readiness estimate comes from */
  function readyHow(rd) {
    return '<details class="card dh-how"><summary>' + ic('info') + ' ' + T('كيف حُسبت الجاهزية؟', 'How is the readiness estimate made?', '准备度如何计算？') + '</summary><p>' + T('لكل درس درجة إتقان من إجاباتك فيه، والأحدث والأصعب وزنه أكبر. نجمع الدروس بحسب وزنها في نماذج الاختبار، ثم إن أكملت اختبارًا تجريبيًا في آخر ٤٥ يومًا نحسبه بنسبة ٤٠٪. الدرس الذي لم تجب فيه يُحسب بمستوى التخمين (٢٥٪)، ولذلك تبدأ الدرجة منخفضة. الهامش ± يصغر كلما زادت إجاباتك.', 'Each lesson has a mastery score from your answers, where recent and harder ones count more. Lessons are added up by their weight in the exam papers; a mock exam finished in the last 45 days counts for 40%. A lesson you have not answered counts as guessing (25%), so the score starts low. The ± margin shrinks as you answer more.', '每课的掌握度来自你的作答，近期与较难的题权重更高；再按各课在试卷中的比重汇总。近45天内完成的模考占40%。未作答的课按猜测水平（25%）计，因此起始分较低。作答越多，± 误差越小。') + '</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + [T('المادة', 'Subject', '科目'), T('التقدير', 'Estimate', '估计'), T('إجابات', 'Answers', '作答'), T('دروس أجبت فيها', 'Lessons answered', '已作答课程'), T('اختبارات محسوبة', 'Mocks counted', '计入模考')].join('</th><th>') + '</th></tr></thead><tbody>' + rd.map(({ s, r }) => '<tr><td>' + esc(M().L(M().SUBJ[s].name)) + '</td><td class="num">' + (r.n < 8 ? '—' : N(r.score) + ' ± ' + N(r.margin)) + '</td><td class="num">' + N(r.n) + '</td><td class="num">' + N(r.seen) + ' / ' + N(r.lessons) + '</td><td class="num">' + N(r.mocks) + '</td></tr>').join('') + '</tbody></table></div><p class="muted">' + T('تقدير تعليمي من إجاباتك هنا، وليس درجة متوقعة في الاختبار الرسمي.', 'A study estimate from your answers here, not a predicted score in the official exam.', '仅为根据本站作答的学习估计，并非对正式考试成绩的预测。') + '</p></details>';
  }
  function drawDash(v) {
    const moved = window.MEEP_PLAN && MEEP_PLAN.catchUp ? MEEP_PLAN.catchUp() : 0; if (moved) M().toast(T('نقلنا ' + N(moved) + ' من الدروس التي فاتتك إلى الأيام القادمة في خطتك', moved + ' missed lesson(s) moved into the coming days of your plan', '已把错过的 ' + moved + ' 课移入后续计划'));
    const d = M().data(), u = M().user(), subs = mySubjects(), e = E();
    const left = daysLeft(), st = M().streak(), tday = e.today(), goal = e.goal();
    let solved = 0, correct = 0; Object.values(d.ans).forEach(r => { solved++; correct += r[0]; });
    const mins = Object.values(d.act).reduce((s, a) => s + (a.m || 0), 0);
    const allLessons = subs.flatMap(s => e.lessonsOf(s)), doneL = allLessons.filter(l => d.les[l.id]).length;
    const rd = subs.map(s => ({ s, r: e.readiness(s), lv: e.subjectLevel(s) }));
    const avgR = rd.length ? rd.reduce((a, x) => a + x.r.r, 0) / rd.length : null, n0 = rd.reduce((a, x) => a + x.r.n, 0);
    const due = e.dueCount(), sp = speedRate(d), pr = prof() || {};
    const mast = []; subs.forEach(s => e.lessonsOf(s).forEach(l => { const x = e.mastery(l.id); if (x.n >= 3) mast.push({ l, x }); }));
    const strong = mast.slice().sort((a, b) => b.x.m - a.x.m).slice(0, 3), weak = mast.slice().sort((a, b) => a.x.m - b.x.m).slice(0, 3);
    const unfinished = Object.keys(d.lo || {}).filter(id => !d.les[id] && M().CUR.lessonById[id]).sort((a, b) => d.lo[b].t - d.lo[a].t).slice(0, 4);
    const recs = e.recommendations(subs), lab = Object.values(d.lab || {}), labUp = r => (r.l || []).filter(Boolean).length, labOk = lab.filter(r => labUp(r) >= 5).length, labDue = lab.filter(r => r.due && r.due <= Date.now() + 3600000).length, nb = e.nbList({}).length, sv = e.savedIds().length;
    const badges = e.BADGES.filter(b => d.badges[b.k]);
    const initial = esc((u.name || '؟').trim().charAt(0));
    v.innerHTML = `<div id="annc" class="annc-list"></div>
      <section class="dh">
        <div class="dh-me">${u.picture ? '<img class="dh-av" src="' + esc(u.picture) + '" alt="" referrerpolicy="no-referrer">' : '<span class="dh-av">' + initial + '</span>'}
          <div><span class="dh-hi">${greet()}،</span><h1>${esc(u.name || T('طالب', 'Student', '同学'))}</h1>
          <p>${st ? ic('flame') + ' ' + T('سلسلة إنجاز ' + (st === 1 ? 'يوم واحد' : st === 2 ? 'يومين' : N(st) + (st < 11 ? ' أيام' : ' يومًا')) + ' — حافظ عليها اليوم', N(st) + '-day streak — keep it going today', '连续学习 ' + N(st) + ' 天') : T('ابدأ اليوم أول يوم في سلسلة إنجازك', 'Start your study streak today', '今天开始你的连续学习')}</p></div></div>
        <div class="dh-side">
          <div class="dh-cd">${left == null ? '<a href="#/start">' + ic('calendar') + ' ' + T('حدّد موعد اختبارك', 'Set your exam date', '设置考试日期') + '</a>' : '<b class="num">' + N(Math.max(0, left)) + '</b><span>' + (left > 0 ? T('يومًا على اختبارك', 'days to your exam', '天后考试') : left === 0 ? T('اختبارك اليوم', 'Your exam is today', '今天考试') : T('مرّ موعد الاختبار', 'Exam date passed', '考试日期已过')) + '</span>'}</div>
          ${n0 < 20 ? gauge(null, T('جاهزية تقديرية', 'est. readiness', '预估准备度'), T('تظهر بعد ٢٠ إجابة على الأقل', 'Shown after at least 20 answers', '作答20题后显示')) : gauge(avgR, T('جاهزية تقديرية', 'est. readiness', '预估准备度'), '±' + N(Math.round(rd.reduce((a, x) => a + x.r.margin, 0) / rd.length)) + ' · ' + T('تقدير غير رسمي', 'unofficial estimate', '非官方估算'))}
        </div>
      </section>
      <a class="fd-line dh-fd" href="..${MEEP_FOUNDER.page[lg()]}">${MEEP_FOUNDER.svg(22)}<span>${esc(MEEP_FOUNDER.motto[lg()])}</span><i>${esc(MEEP_FOUNDER.say('founder', lg()))}</i></a>
      ${founderNote()}
      <a class="dh-uni" href="#/my-uni">${ic('landmark')}<span>${pr.uniL ? '<b>' + esc(M().L(pr.uniL)) + '</b><small>' + T('هدفي', 'My goal', '我的目标') + '</small>' : '<b>' + T('ما المواد التي يطلبها تخصصك؟', 'Which subjects does your major need?', '你的专业要考哪些科目？') + '</b><small>' + T('قوائم رسمية من الجامعات', 'Official university lists', '学校官方名单') + '</small>'}</span>${ic('chevron', 'flip')}</a>
      ${M().contHtml()}
      <div class="dg dg-kpi dg-k6">
        ${kpi('check', T('نسبة الإنجاز', 'Completion', '完成度'), pct(allLessons.length ? doneL / allLessons.length : 0), N(doneL) + ' / ' + N(allLessons.length) + ' ' + T('درسًا', 'lessons', '课'))}
        ${kpi('clock', T('ساعات الدراسة', 'Study time', '学习时长'), N(Math.floor(mins / 60)) + T(' س ', 'h ', '小时') + N(mins % 60) + T(' د', 'm', '分'), T('وقت نشاط فعلي', 'active time', '实际学习时间'))}
        ${kpi('layers', T('أسئلة محلولة', 'Questions solved', '已做题数'), N(solved), N(tday.q) + ' ' + T('اليوم', 'today', '今天'))}
        ${kpi('target', T('معدل الإجابات الصحيحة', 'Accuracy', '正确率'), solved ? pct(correct / solved) : '—', T('من كل إجاباتك', 'across all answers', '全部作答'))}
        ${kpi('bolt', T('معدل السرعة', 'Speed', '答题速度'), sp ? pct(1 / sp.r) : '—', sp ? (sp.r <= 1 ? T('أسرع من زمن الاختبار', 'within exam time', '快于考试用时') : T('أبطأ من زمن الاختبار', 'slower than exam time', '慢于考试用时')) : T('يظهر بعد ٥ أسئلة موقوتة', 'after 5 timed questions', '计时作答5题后显示'))}
        ${kpi('refresh', T('مستحقة للمراجعة', 'Due for review', '待复习'), N(due), due ? '<a href="#/review-due">' + T('راجعها الآن', 'Review now', '立即复习') + '</a>' : T('لا شيء الآن', 'nothing now', '暂无'), due ? 'hot' : '')}
      </div>
      <div class="dg dg-2">
        <section class="card dc-today"><div class="dc-h"><h2>${ic('calendar')} ${T('خطة اليوم', 'Today’s plan', '今日计划')}</h2><a href="#/plan">${T('الخطة كاملة', 'Full plan', '完整计划')}</a></div>
          <div class="goals">${goalBar(T('أسئلة', 'Questions', '题目'), tday.q, goal.q)}${goalBar(T('دقائق دراسة', 'Study minutes', '学习分钟'), tday.m, goal.min)}${subs.includes('chinese') || Object.keys(d.vocab || {}).length ? goalBar('<a href="#/words">' + T('كلمات صينية', 'Chinese words', '中文词汇') + '</a>', tday.w, goal.words || 10) : ''}</div>
          <div id="todayTasks"></div></section>
        <section class="card"><div class="dc-h"><h2>${ic('spark')} ${T('توصيات لك', 'Recommended for you', '为你推荐')}</h2></div>
          <div class="recs">${recs.map(r => '<a class="rec" href="' + r.href + '"><span class="rec-i">' + ic(r.ico) + '</span><span><b>' + esc(r.text) + '</b><small>' + esc(r.why) + '</small></span>' + ic('chevron', 'flip') + '</a>').join('') || '<p class="muted">' + T('حلّ بعض الأسئلة لتظهر توصياتك.', 'Answer a few questions to get recommendations.', '先做几道题。') + '</p>'}</div></section>
      </div>
      <div class="dg dh-rec">${[['mastery', 'target', T('أفكار أتقنتها', 'Ideas mastered', '已精通考点'), labOk, labDue ? T(N(labDue) + ' للمراجعة اليوم', labDue + ' due today', '今日复习 ' + labDue) : lab.length - labOk ? T(N(lab.length - labOk) + ' قيد التدريب', lab.length - labOk + ' in training', '训练中 ' + (lab.length - labOk)) : T('ابدأ من المختبر', 'start in the lab', '去训练')], ['notebook', 'notebook', T('دفتر الأخطاء', 'Mistake notebook', '错题本'), nb, due ? T(N(due) + ' حان موعدها', due + ' due', '到期 ' + due) : T('سؤال محفوظ للمراجعة', 'questions kept', '待复习题')], ['saved', 'bookmark', T('أسئلة محفوظة', 'Saved questions', '收藏的题'), sv, T('اخترتها أنت', 'chosen by you', '你收藏的')]].map(x => '<a class="card" href="#/' + x[0] + '">' + ic(x[1]) + '<span><b>' + x[2] + '</b><small>' + x[4] + '</small></span><b class="num">' + N(x[3]) + '</b></a>').join('')}</div>
      <h2 class="dsec">${T('مستواك في كل مادة', 'Your level in each subject', '各科水平')}</h2>
      <div class="dg dg-subj">${rd.map(({ s, r, lv }) => { const S = M().SUBJ[s], ls = e.lessonsOf(s), dn = ls.filter(l => d.les[l.id]).length; return `<a class="card dsj" href="#/subject/${s}" style="--c:${S.color}">
          <div class="dsj-h"><span class="dsj-ic">${ic(S.ico)}</span><b>${esc(M().L(S.name))}</b>${levelChip(lv)}</div>
          <div class="dsj-r"><b class="num">${r.n < 8 ? '—' : N(r.score)}</b><span>${r.n < 8 ? T('أجب عن ٨ أسئلة على الأقل لتقدير جاهزيتك', 'Answer at least 8 questions for an estimate', '至少作答8题后估算') : T('جاهزية تقديرية من ١٠٠ ±', 'est. readiness /100 ±', '预估 /100 ±') + N(r.margin)}</span></div>
          <div class="bar"><i style="width:${ls.length ? dn / ls.length * 100 : 0}%;background:${S.color}"></i></div>
          <small class="muted">${N(dn)} / ${N(ls.length)} ${T('درسًا مكتملًا', 'lessons done', '课已完成')} · ${N(r.n)} ${T('إجابة', 'answers', '次作答')}</small></a>`; }).join('')}</div>
      ${readyHow(rd)}
      <div class="dg dg-2">
        <section class="card"><div class="dc-h"><h2>${ic('trend')} ${T('تطور الأداء', 'Performance trend', '成绩走势')}</h2><a href="#/progress">${T('التفاصيل', 'Details', '详情')}</a></div>${trendSVG()}<p class="muted dh-pace">${ic('clock')} ${paceLine(d, left, allLessons.length, doneL)} ${T('تقدير غير مضمون.', 'An estimate, not a promise.', '仅为估算。')}</p></section>
        <section class="card"><div class="dc-h"><h2>${ic('calendar')} ${T('أيام الدراسة', 'Study days', '学习日历')}</h2><span class="muted">${T('آخر ١٨ أسبوعًا', 'last 18 weeks', '近18周')}</span></div>${M().heatmap()}</section>
      </div>
      <div class="dg dg-3">
        <section class="card"><h2 class="h3">${ic('trophy')} ${T('أقوى المواضيع', 'Strongest topics', '最强主题')}</h2>${topicList(strong)}</section>
        <section class="card"><h2 class="h3">${ic('alert')} ${T('مواضيع تحتاج تدريبًا', 'Topics to work on', '需加强的主题')}</h2>${topicList(weak, true)}</section>
        <section class="card"><h2 class="h3">${ic('book')} ${T('دروس لم تكملها', 'Unfinished lessons', '未完成的课')}</h2>${unfinished.length ? '<div class="ul">' + unfinished.map(id => { const l = M().CUR.lessonById[id]; return '<a href="#/lesson/' + id + '"><span>' + esc(M().L(l.title)) + '</span><small class="num">' + N(Math.round((d.lo[id].p || 0) * 100)) + '%</small></a>'; }).join('') + '</div>' : '<p class="muted">' + T('لا توجد دروس مفتوحة غير مكتملة.', 'No unfinished lessons.', '没有未完成的课。') + '</p>'}</section>
      </div>
      <div class="dg dg-2">
        <section class="card"><div class="dc-h"><h2>${ic('medal')} ${T('أوسمتك', 'Your badges', '你的徽章')}</h2><span class="muted">${N(badges.length)} / ${N(e.BADGES.length)}</span></div>
          <div class="badges">${e.BADGES.map(b => '<span class="badge' + (d.badges[b.k] ? ' on' : '') + '" title="' + esc(b.t()) + '">' + ic(b.ico) + '<small>' + esc(b.t()) + '</small></span>').join('')}</div></section>
        <section class="card"><div class="dc-h"><h2>${ic('trophy')} ${T('تحدّي الأسبوع', 'Weekly challenge', '每周挑战')}</h2><a href="#/week">${T('تقريري الأسبوعي', 'Weekly report', '每周报告')}</a></div>
          <p class="muted">${T('١٢ سؤالًا من اختبارات سابقة، نفسها لكل الطلاب هذا الأسبوع.', '12 past-exam questions, the same for every student this week.', '本周所有学生相同的12道真题。')}</p>
          <div class="row" style="gap:8px;flex-wrap:wrap">${subs.map(s => { const r = (d.wk || {})[e.weekKey() + ':' + s]; return '<a class="btn ' + (r ? 'ghost' : '') + ' sm" href="#/weekly?s=' + s + '">' + esc(M().L(M().SUBJ[s].name)) + (r ? ' · ' + N(r.score) + '/' + N(r.total) : '') + '</a>'; }).join('')}</div>
          <a class="dh-bw" href="#/bakeel-week">${MEEP_FOUNDER.svg(30)}<span><b>${esc(MEEP_FOUNDER.sec('weekly', lg()))}</b><small>${T('عشر مسائل أصلية متدرجة تتجدد كل اثنين', 'Ten original graded problems, new every Monday', '十道原创分级题，每周一更新')}</small></span></a></section>
      </div>`;
    M().renderTodayTasks(v.querySelector('#todayTasks'));
    if (window.MEEP_CLOUD) MEEP_CLOUD.announcements(v.querySelector('#annc'));
  }
  function kpi(i, l, val, sub, cls) { return '<div class="card kpi2 ' + (cls || '') + '"><span class="k-i">' + ic(i) + '</span><span class="k-l">' + l + '</span><b class="k-v num">' + val + '</b><small>' + sub + '</small></div>'; }
  function goalBar(label, v, g) { const x = g ? Math.min(1, v / g) : 0; return '<div class="goal"><div class="row" style="justify-content:space-between"><span>' + label + '</span><b class="num">' + N(v) + ' / ' + N(g) + '</b></div><div class="bar"><i style="width:' + x * 100 + '%;' + (x >= 1 ? 'background:var(--ok)' : '') + '"></i></div></div>'; }
  function topicList(arr, weak) {
    if (!arr.length) return '<p class="muted">' + T('تظهر هنا بعد ٣ إجابات على الأقل في الموضوع.', 'Shown after at least 3 answers in a topic.', '某主题作答3次后显示。') + '</p>';
    return '<div class="tl2">' + arr.map(({ l, x }) => '<a href="' + (weak ? '#/adaptive?l=' + l.id : '#/lesson/' + l.id) + '"><span><b>' + esc(M().L(l.title)) + '</b><small>' + esc(M().L(M().SUBJ[l.s].name)) + ' · ' + esc(E().levelName(x.lv)) + '</small></span><b class="num">' + pct(x.m) + '</b></a>').join('') + '</div>';
  }

  /* ================================================================ learning paths: subject → chapter → lesson → practice → assessment */
  function vLearn(v) {
    withIndex(v, () => {
      const d = M().data(), e = E(), subs = mySubjects().concat(SUBS.filter(s => !mySubjects().includes(s)));
      v.innerHTML = '<div class="crumbs"><a href="#/home">' + T('لوحتي', 'Dashboard', '主页') + '</a> / ' + T('مسارات التعلم', 'Learning paths', '学习路径') + '</div><h1>' + T('مسارات التعلم', 'Learning paths', '学习路径') + '</h1><p class="muted">' + T('كل مادة: فصول ← دروس ← تدريب ← تقييم. مستوى كل درس محسوب من إجاباتك.', 'Each subject: chapters → lessons → practice → assessment. Each lesson’s level comes from your answers.', '每科：章节 → 课程 → 练习 → 测评。') + '</p>' +
        subs.map(s => { const S = M().SUBJ[s], mine = mySubjects().includes(s);
          return '<section class="path' + (mine ? '' : ' other') + '" style="--c:' + S.color + '"><div class="path-h"><span class="dsj-ic">' + ic(S.ico) + '</span><h2>' + esc(M().L(S.name)) + '</h2>' + levelChip(e.subjectLevel(s)) + (mine ? '' : '<span class="pill">' + T('ليست ضمن موادك', 'not in your subjects', '不在你的科目中') + '</span>') +
            '<a class="btn sm ghost" href="#/adaptive?s=' + s + '">' + ic('bolt') + ' ' + T('تدريب ذكي', 'Smart practice', '智能练习') + '</a><a class="btn sm ghost" href="#/mock/' + s + '">' + ic('timer') + ' ' + T('تقييم', 'Assessment', '测评') + '</a></div>' +
            S.units.map((u, ui) => '<details class="chap"' + (mine && ui === 0 ? ' open' : '') + '><summary><span class="chap-n num">' + N(ui + 1) + '</span><b>' + esc(M().L(u.title)) + '</b><small class="muted">' + N(u.lessons.filter(l => d.les[l.id]).length) + ' / ' + N(u.lessons.length) + '</small>' + ic('chevdown') + '</summary><ol class="chap-l">' +
              u.lessons.map((l, li) => { const x = e.mastery(l.id); return '<li class="' + (d.les[l.id] ? 'done' : '') + '"><a href="#/lesson/' + l.id + '"><span class="num">' + N(ui + 1) + '.' + N(li + 1) + '</span><b>' + esc(M().L(l.title)) + '</b>' + levelChip(x.lv) + '</a><a class="chap-p" href="#/adaptive?l=' + l.id + '" title="' + esc(T('تدرّب على هذا الدرس', 'Practise this lesson', '练习本课')) + '">' + ic('bolt') + '</a></li>'; }).join('') + '</ol></details>').join('') + '</section>'; }).join('');
    });
  }

  /* ================================================================ export */
  /* Telegram is optional: links the student opens. Nothing is sent until they press send inside Telegram. */
  const TG = () => (window.MEEP_CONFIG || {}).telegram || {};
  const tgShare = (text, url) => 'https://t.me/share/url?url=' + encodeURIComponent(url || 'https://middleeast.stream/csca/') + '&text=' + encodeURIComponent(text);
  function tgCard() {
    const c = TG(); if (!c.bot && !c.channel) return '';
    return '<div class="tgc"><b>' + ic('send') + ' ' + T('تيليجرام (اختياري)', 'Telegram (optional)', 'Telegram（可选）') + '</b><small class="muted">' + T('لا نرسل شيئًا إلى تيليجرام من تلقاء أنفسنا. أنت من يفتح الرابط ويضغط إرسال.', 'We never send anything to Telegram ourselves. You open the link and press send.', '平台不会自动向 Telegram 发送任何内容，须由你打开链接并点击发送。') + '</small><div class="row" style="gap:8px;flex-wrap:wrap">' +
      (c.bot ? '<a class="btn ghost sm" href="https://t.me/' + c.bot + '" target="_blank" rel="noopener">' + T('افتح البوت', 'Open the bot', '打开机器人') + ' <span dir="ltr">@' + c.bot + '</span></a>' : '') + (c.channel ? '<a class="btn ghost sm" href="https://t.me/' + c.channel + '" target="_blank" rel="noopener">' + T('قناة المنصة', 'Our channel', '平台频道') + '</a>' : '') +
      '<a class="btn ghost sm" href="' + tgShare(T('أكاديمية الشرق الأوسط للتحضير لاختبار CSCA: دروس وأسئلة واختبارات بالعربية والإنجليزية والصينية', 'Middle East CSCA Academy: lessons, questions and mock exams in Arabic, English and Chinese', '中东 CSCA 学院：阿英中三语课程、题库与模考')) + '" target="_blank" rel="noopener">' + T('ادعُ زميلًا', 'Invite a friend', '邀请同学') + '</a></div></div>';
  }
  /* speed: time taken against the time the exam gives, over the questions that were timed */
  function speedRate(d) { let n = 0, t = 0; Object.keys(d.qt || {}).forEach(id => { const s = M().subjOfId(id), x = d.qt[id]; if (s && x && x[0]) { n++; t += x[0] / (E().EXPECT_MS[s] || 75000); } }); return n >= 5 ? { n, r: t / n } : null; }
  /* pace forecast from the last 14 days; an estimate, never a promised result */
  function paceLine(d, left, all, done) {
    const w = (E().weekStats(0).l + E().weekStats(1).l) / 2, rest = all - done;
    if (!rest) return T('أكملت كل دروس موادك. ركّز الآن على الاختبارات والأخطاء.', 'You have finished every lesson in your subjects. Focus on mocks and mistakes now.', '你已学完全部课程，接下来专注模考与错题。');
    if (w < 1) return T('أكمل درسين على الأقل لنقدّر موعد انتهائك من الدروس.', 'Finish at least two lessons and we can estimate when you will finish them all.', '至少学完两课即可估算完成时间。');
    const days = Math.ceil(rest / w * 7), dt = new Date(Date.now() + days * 864e5).toLocaleDateString(lg() === 'zh' ? 'zh-CN' : lg() === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const need = left > 0 ? Math.ceil(rest / left * 7) : 0;
    return T('بوتيرتك في آخر أسبوعين تنهي الدروس المتبقية (' + N(rest) + ') نحو ' + dt + '.', 'At your pace over the last two weeks you will finish the remaining ' + rest + ' lessons around ' + dt + '.', '按最近两周的进度，剩余' + rest + '课约于' + dt + '完成。') + (left > 0 ? ' ' + (days <= left ? T('هذا قبل اختبارك.', 'That is before your exam.', '早于考试日期。') : T('هذا بعد اختبارك. لتلحق أكمل ' + N(need) + ' دروس في الأسبوع.', 'That is after your exam. To catch up, finish ' + need + ' lessons a week.', '晚于考试日期，每周需完成' + need + '课。')) : '');
  }
  /* the founder's message, only after it was written and approved in the control center */
  function founderNote() {
    const c = window.MEEP_CLOUD, F = MEEP_FOUNDER, m = c && c.setting('founder_message'), p = c && c.setting('picks'), t = m && m.text && M().L(m.text);
    return (t ? '<section class="card dh-msg"><small>' + esc(F.sec('message', lg())) + '</small><blockquote>' + esc(t) + '</blockquote><b>' + esc(F.name(lg())) + '</b></section>' : '') + (p && (p.items || []).length ? '<a class="dh-uni" href="#/picks">' + ic('star') + '<span><b>' + esc(F.sec('picks', lg())) + '</b><small>' + N(p.items.length) + ' ' + T('اختيارات', 'picks', '项精选') + '</small></span>' + ic('chevron', 'flip') + '</a>' : '');
  }
  window.MEEP_UI = { guestFree, copyGuestTo, tgCard, tgShare, landing, accountDialog, dialog, nav, tabbar, quick, fab, bindFab, mySubjects, daysLeft, gauge, levelChip, loading, withIndex, kpi, prof };
  window.MEEP_VIEWS = Object.assign(window.MEEP_VIEWS || {}, { home: vDash, start: vStart, learn: vLearn });
})();
