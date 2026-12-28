/* CSCA Academic Academy — admin panel (#/admin). Loaded only when an admin opens it.
   Everything here talks to Supabase with the admin's own session; the server checks the admin role on every
   read and write (row level security in supabase_run_once.sql), so hiding this page is not what protects it.
   Tabs: overview (anonymous counts), question reports, academy questions (form + CSV/Excel import),
   exams, announcements, content inventory. */
(function () {
  'use strict';
  const M = () => window.MEEP;
  const CFG = window.MEEP_CONFIG || {};
  const BASE = (CFG.supabaseUrl || '').replace(/\/$/, '') + '/rest/v1/', KEY = CFG.supabaseAnonKey || '';
  const ic = n => window.ICO ? ICO(n) : '';
  const lg = () => M().prefs().lang;
  const T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e;
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const N = n => M().N(n);
  const L = o => !o ? '' : typeof o === 'string' ? o : o[lg()] || o.en || o.ar || o.zh || '';
  const SUBS = ['math', 'physics', 'chemistry', 'chinese'];
  const LANGS = ['ar', 'en', 'zh'];
  const LN = { ar: 'العربية', en: 'English', zh: '中文' };
  const subjName = s => M().L(M().SUBJ[s].name);
  const fmtD = t => t ? new Date(t).toLocaleString(lg() === 'zh' ? 'zh-CN' : lg(), { dateStyle: 'medium', timeStyle: 'short' }) : '—';

  /* ---------------------------------------------------------------- server */
  async function token() {
    if (typeof window.MEEP_ADMIN_TOKEN === 'function') return window.MEEP_ADMIN_TOKEN();
    if (!window.MEEP_ACADEMY) return null;
    await MEEP_ACADEMY.ready(); const c = MEEP_ACADEMY.client(); if (!c || !c.auth) return null;
    const r = await c.auth.getSession(); return r && r.data && r.data.session ? r.data.session.access_token : null;
  }
  async function api(path, opt) {
    opt = opt || {};
    const tk = await token(); if (!tk) throw Object.assign(new Error('signin'), { code: 'signin' });
    const r = await fetch(BASE + path, { method: opt.method || 'GET', headers: Object.assign({ apikey: KEY, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json', Prefer: 'return=representation' }, opt.prefer ? { Prefer: opt.prefer } : {}), body: opt.body ? JSON.stringify(opt.body) : undefined });
    const txt = await r.text(); let j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) { }
    if (!r.ok) { const m = (j && (j.message || j.hint)) || txt || ('HTTP ' + r.status); throw Object.assign(new Error(m), { status: r.status }); }
    try { localStorage.removeItem('meep:cloudWait'); } catch (e) { }
    return j;
  }
  const errText = e => (e && e.status === 404) || /PGRST20[25]|could not find the (table|function)/i.test(String(e && e.message))
    ? T('جداول لوحة الإدارة غير موجودة بعد. شغّل ملف supabase_run_once.sql مرة واحدة في Supabase (SQL Editor) ثم حدّث الصفحة.', 'The admin tables do not exist yet. Run supabase_run_once.sql once in the Supabase SQL Editor, then reload.', '管理数据表尚未创建。请在 Supabase SQL Editor 中运行一次 supabase_run_once.sql，然后刷新。')
    : /forbidden|permission|row-level|42501|401|403/i.test(String(e && (e.message || e.status))) ? T('هذا الحساب ليس حساب مشرف.', 'This account is not an admin account.', '该账号不是管理员。') : /content policy/i.test(e && e.message) ? T('رُفض المحتوى لأنه يخالف سياسة المحتوى في المنصة.', 'Rejected by the platform\'s content policy.', '内容违反平台政策，已拒绝。') : (e && e.message) || String(e);

  /* ---------------------------------------------------------------- page */
  const NEED = { reports: 'reports', bank: 'questions', questions: 'questions', 'import': 'questions', uploads: 'questions', exams: 'exams', ann: 'announcements' };
  let ME = null; // what the server says about this account; null until it answers, or when only the older tables exist
  const TABS = () => (ME ? window.MEEP_CENTER.tabs(ME) : []).concat([['overview', 'chart', T('نظرة عامة', 'Overview', '概览')], ['reports', 'flag', T('بلاغات الأسئلة', 'Question reports', '题目报告')], ['bank', 'shield', T('جودة البنك', 'Bank quality', '题库质量')], ['questions', 'layers', T('أسئلة الأكاديمية', 'Academy questions', '学院题目')], ['uploads', 'camera', T('أسئلة الطلاب', 'Student questions', '学生提交')], ['import', 'upload', T('استيراد الأسئلة', 'Import centre', '批量导入')], ['exams', 'timer', T('الاختبارات', 'Exams', '考试')], ['ann', 'megaphone', T('الإعلانات', 'Announcements', '公告')], ['content', 'book', T('المحتوى', 'Content', '内容')]].filter(t => !ME || ME.founder || !NEED[t[0]] || ME.perms.includes(NEED[t[0]])));
  async function vAdmin(v, params) {
    if (!ME && CFG.supabaseUrl) { v.innerHTML = '<div class="ld"><span class="ld-ring"></span></div>'; try { if (await token()) { const m = await window.MEEP_CENTER.me(); if (m && m.admin) ME = m; else if (m) { v.innerHTML = '<div class="card ad-err">' + ic('shield') + ' ' + T('هذا الحساب ليس حساب مشرف.', 'This account is not an admin account.', '该账号不是管理员。') + '</div><p><a class="btn" href="#/home">' + T('لوحتي', 'Dashboard', '主页') + '</a></p>'; return; } } } catch (e) { } }
    const tab = params.get('t') || (ME && ME.founder ? 'founder' : 'overview'), CT = window.MEEP_CENTER;
    v.innerHTML = '<div class="crumbs"><a href="#/home">' + T('لوحتي', 'Dashboard', '主页') + '</a> / ' + T('لوحة الإدارة', 'Admin', '管理') + '</div><h1>' + ic('shield') + ' ' + T('لوحة إدارة الأكاديمية', 'Academy admin', '学院管理') + '</h1>' +
      '<div class="seg vc-tabs" role="tablist">' + TABS().map(t => '<a role="tab" href="#/admin?t=' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '" aria-selected="' + (t[0] === tab) + '">' + ic(t[1]) + '<span>' + t[2] + '</span></a>').join('') + '</div><div id="adOut"><div class="ld"><span class="ld-ring"></span></div></div>';
    const out = v.querySelector('#adOut');
    if (!CFG.supabaseUrl || !KEY) { out.innerHTML = '<div class="card">' + T('الخادم غير مضبوط في config.js.', 'The server is not configured in config.js.', '服务器未配置。') + '</div>'; return; }
    try {
      const tk = await token();
      if (!tk) return signin(out, v, params);
      await ({ overview, reports, bank: (o, p) => window.MEEP_QUALITY.page(o, p), questions, uploads: (o, p) => window.MEEP_UPLOADS.page(o, p), 'import': bulk, exams, ann, content, founder: CT.founder, picks: CT.picks, gen: CT.gen, certs: CT.certs, team: CT.team, log: CT.log, backup: CT.backup }[tab] || overview)(out, params, ME || { admin: false, founder: false, perms: [] });
    } catch (e) {
      if (e && e.code === 'signin') return signin(out, v, params);
      out.innerHTML = '<div class="card ad-err">' + ic('alert') + ' ' + esc(errText(e)) + '</div>';
    }
  }
  function signin(out, v, params) {
    out.innerHTML = '<div class="card" style="max-width:480px"><h2 class="h3">' + T('ادخل بحساب المشرف', 'Sign in with the admin account', '用管理员账号登录') + '</h2><p class="muted">' + T('لوحة الإدارة تعمل بحساب البريد الذي يحمل صلاحية المشرف في الخادم.', 'The admin panel works with the email account that has the admin role on the server.', '需使用服务器上具有管理员角色的邮箱账号。') + '</p><div id="adLogin"></div></div>';
    if (window.MEEP_ACADEMY && MEEP_ACADEMY.emailForm) MEEP_ACADEMY.ready().then(() => { const f = MEEP_ACADEMY.emailForm(() => vAdmin(v, params)); if (f) out.querySelector('#adLogin').appendChild(f); });
  }

  /* ---------------------------------------------------------------- overview */
  async function overview(out, params) {
    const days = +(params.get('d') || 30);
    const st = await api('rpc/csca_admin_stats', { method: 'POST', body: { p_days: days } });
    if (!M().safeGet('meep:admin')) { M().safeSet('meep:admin', 1); const nav = document.getElementById('nav'); if (nav && window.MEEP_UI) nav.innerHTML = MEEP_UI.nav(); }
    const n = M().DATA.n;
    const acc = st.answers ? 1 - st.wrong / st.answers : null;
    const k = (i, l, val, sub) => '<div class="kpi2 card"><span class="k-i">' + ic(i) + '</span><span class="k-l">' + l + '</span><b class="k-v num">' + val + '</b>' + (sub ? '<small class="muted">' + sub + '</small>' : '') + '</div>';
    // question texts for the tables: load only the chapters that hold them
    const dq = window.MEEP_CLOUD.qid.dec; ['missed', 'top'].forEach(k => (st[k] || []).forEach(x => { x[0] = dq(x[0]); }));
    const ids = [].concat(st.missed || [], st.top || []).map(x => x[0]);
    const units = [...new Set(ids.map(id => { const q = M().QBY[id]; if (q) return null; const sj = M().subjOfId(id); return sj; }).filter(Boolean))];
    if (units.length) await CSCA.need({ subj: units }).catch(() => { });
    const stem = id => { const q = M().QBY[id]; return q ? esc(String(L(q.q)).replace(/\$[^$]*\$/g, '…').slice(0, 90)) : '<span class="muted">' + T('سؤال غير موجود في البنك', 'not in the bank', '题库中无此题') + '</span>'; };
    const lesson = lid => { const l = M().CUR.lessonById[lid]; return l ? '<a href="#/lesson/' + lid + '">' + esc(M().L(l.title)) + '</a> <small class="muted">' + esc(subjName(l.s)) + '</small>' : esc(lid); };
    const daily = st.daily || [];
    const maxD = Math.max(1, ...daily.map(d => d[1]));
    out.innerHTML = '<div class="row" style="gap:8px;margin-bottom:12px;flex-wrap:wrap">' + [7, 30, 90, 365].map(d => '<a class="chip' + (d === days ? ' on' : '') + '" href="#/admin?t=overview&d=' + d + '">' + N(d) + T(' يومًا', ' days', ' 天') + '</a>').join('') + '</div>' +
      '<div class="dg dg-kpi">' + k('users', T('حسابات مسجّلة', 'Registered accounts', '注册账号'), N(st.accounts)) + k('check', T('إجابات (مجهولة)', 'Answers (anonymous)', '作答（匿名）'), N(st.answers), acc == null ? '' : T('الدقة ', 'accuracy ', '正确率 ') + N(Math.round(acc * 100)) + '%') + k('book', T('فتح الدروس', 'Lesson opens', '课程打开'), N(st.opens)) + k('flag', T('بلاغات مفتوحة', 'Open reports', '待处理报告'), N(st.reports)) + k('layers', T('أسئلة الأكاديمية', 'Academy questions', '学院题目'), N(st.questions.published), N(st.questions.draft) + T(' مسودة', ' drafts', ' 草稿')) + '</div>' +
      '<section class="card"><h2 class="h3">' + ic('chart') + ' ' + T('الإجابات اليومية', 'Answers per day', '每日作答') + '</h2>' + (daily.length ? '<svg class="viz" viewBox="0 0 600 140" role="img" aria-label="' + esc(T('الإجابات اليومية', 'Answers per day', '每日作答')) + '" direction="ltr">' + daily.map((d, i) => { const w = 600 / daily.length, h = Math.max(2, d[1] / maxD * 110); return '<rect x="' + (i * w + 1).toFixed(1) + '" y="' + (120 - h).toFixed(1) + '" width="' + Math.max(1, w - 2).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" fill="var(--viz-1)"><title>' + esc(d[0]) + ': ' + d[1] + '</title></rect>'; }).join('') + '<line x1="0" x2="600" y1="120" y2="120" stroke="currentColor" stroke-opacity=".2"/><text x="0" y="136" font-size="11" fill="currentColor" fill-opacity=".6">' + esc(daily[0][0]) + '</text><text x="600" y="136" font-size="11" text-anchor="end" fill="currentColor" fill-opacity=".6">' + esc(daily[daily.length - 1][0]) + '</text></svg>' : '<p class="muted">' + T('لا توجد إجابات مسجّلة في هذه المدة بعد.', 'No answers recorded in this period yet.', '此期间暂无数据。') + '</p>') + '</section>' +
      '<div class="dg dg-2"><section class="card"><h2 class="h3">' + ic('alert') + ' ' + T('أكثر الأسئلة خطأً', 'Most-missed questions', '错误率最高的题') + '</h2><p class="muted" style="font-size:13px">' + T('من الأسئلة التي أُجيب عنها ٥ مرات على الأقل.', 'Among questions answered at least 5 times.', '至少作答5次的题。') + '</p>' + table([T('السؤال', 'Question', '题目'), T('محاولات', 'Tries', '次数'), T('خطأ', 'Wrong', '错误')], (st.missed || []).slice(0, 15).map(x => ['<a href="#/q/' + esc(x[0]) + '">' + esc(x[0]) + '</a><br><small>' + stem(x[0]) + '</small>', N(x[1]), N(Math.round(x[2] / x[1] * 100)) + '%'])) + '</section>' +
      '<section class="card"><h2 class="h3">' + ic('book') + ' ' + T('أكثر الدروس دراسة', 'Most-studied lessons', '学习最多的课程') + '</h2>' + table([T('الدرس', 'Lesson', '课程'), T('مرات الفتح', 'Opens', '打开')], (st.lessons || []).slice(0, 15).map(x => [lesson(x[0]), N(x[1])])) + '</section></div>' +
      '<section class="card"><h2 class="h3">' + ic('layers') + ' ' + T('أكثر الأسئلة حلًا', 'Most-answered questions', '作答最多的题') + '</h2>' + table([T('السؤال', 'Question', '题目'), T('محاولات', 'Tries', '次数'), T('خطأ', 'Wrong', '错误'), T('متوسط الوقت', 'Avg time', '平均用时')], (st.top || []).slice(0, 15).map(x => ['<a href="#/q/' + esc(x[0]) + '">' + esc(x[0]) + '</a><br><small>' + stem(x[0]) + '</small>', N(x[1]), N(Math.round(x[2] / x[1] * 100)) + '%', N(Math.round(x[3] / x[1])) + T(' ث', ' s', ' 秒')])) + '</section>' +
      '<p class="muted" style="font-size:13px">' + ic('shield') + ' ' + T('هذه الأرقام مجمّعة ومجهولة الهوية: لا يُحفظ مع أي إجابة اسم أو حساب أو جهاز، ويستطيع الطالب إيقافها من الإعدادات. بنك المنصة: ', 'These numbers are aggregated and anonymous: no name, account or device is stored with any answer, and a student can turn them off in Settings. Platform bank: ', '以上数据为匿名汇总，不含姓名、账号或设备，学生可在设置中关闭。平台题库：') + N(n.total) + T(' سؤالًا، ', ' questions, ', ' 题，') + N(n.lessons) + T(' درسًا، ', ' lessons, ', ' 课，') + N(n.sims) + T(' تجربة.', ' simulations.', ' 个实验。') + '</p>';
  }
  function table(head, rows) {
    if (!rows.length) return '<p class="muted">' + T('لا توجد بيانات بعد.', 'No data yet.', '暂无数据。') + '</p>';
    return '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map((c, i) => '<td' + (i ? ' class="num"' : '') + '>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  }

  /* ---------------------------------------------------------------- reports */
  const REASON = () => ({ answer: T('الإجابة الصحيحة خاطئة', 'Marked answer is wrong', '答案有误'), text: T('خطأ في النص أو الترجمة', 'Text or translation error', '题干或翻译有误'), solution: T('الشرح غير واضح أو خاطئ', 'Explanation unclear or wrong', '解析有误'), other: T('أخرى', 'Other', '其他') });
  async function reports(out, params) {
    const st = params.get('s') || 'open';
    const list = await api('csca_reports?select=*&status=eq.' + st + '&order=n.desc,last_at.desc&limit=200'); list.forEach(r => { r.qid = window.MEEP_CLOUD.qid.dec(r.qid); });
    const ids = [...new Set(list.map(r => r.qid))];
    const subs = [...new Set(ids.map(id => M().subjOfId(id)).filter(Boolean))];
    if (subs.length) await CSCA.need({ subj: subs }).catch(() => { });
    out.innerHTML = '<div class="chips" style="margin-bottom:12px">' + [['open', T('مفتوحة', 'Open', '待处理')], ['fixed', T('صُحّحت', 'Fixed', '已修正')], ['rejected', T('مرفوضة', 'Rejected', '已驳回')]].map(x => '<a class="chip' + (x[0] === st ? ' on' : '') + '" href="#/admin?t=reports&s=' + x[0] + '">' + x[1] + '</a>').join('') + '</div>' +
      (list.length ? '<div class="ad-list">' + list.map(r => { const q = M().QBY[r.qid];
        return '<article class="card ad-rep" data-q="' + esc(r.qid) + '" data-r="' + esc(r.reason) + '"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><div><a href="' + (/^SCAN-/.test(r.qid) ? '#/concept/' + esc(r.qid.slice(5)) : '#/q/' + esc(r.qid)) + '"><b>' + esc(r.qid) + '</b></a> · <span class="pill">' + esc(REASON()[r.reason] || r.reason) + '</span> · <b class="num">' + N(r.n) + '</b> ' + T('بلاغ', 'reports', '次') + '</div><small class="muted">' + fmtD(r.first_at) + ' → ' + fmtD(r.last_at) + '</small></div>' +
          (q ? '<p class="ad-stem">' + esc(String(L(q.q)).slice(0, 220)) + '</p>' : '') +
          ((r.notes || []).length ? '<ul class="ad-notes">' + r.notes.map(x => '<li><small class="muted">' + esc((x.lang || '').toUpperCase()) + ' · ' + fmtD((x.t || 0) * 1000) + '</small> ' + esc(x.text) + '</li>').join('') + '</ul>' : '') +
          '<div class="row" style="gap:8px;flex-wrap:wrap">' + (st !== 'fixed' ? '<button type="button" class="btn sm" data-a="fixed">' + ic('check') + ' ' + T('صُحّح', 'Mark fixed', '标记已修正') + '</button>' : '') + (st !== 'rejected' ? '<button type="button" class="btn ghost sm" data-a="rejected">' + T('ارفض', 'Reject', '驳回') + '</button>' : '') + (st !== 'open' ? '<button type="button" class="btn ghost sm" data-a="open">' + T('أعد فتحه', 'Reopen', '重新打开') + '</button>' : '') + '<a class="btn ghost sm" href="#/q/' + esc(r.qid) + '">' + T('افتح السؤال', 'Open question', '打开题目') + '</a></div></article>'; }).join('') + '</div>'
        : '<div class="card empty">' + ic('check') + '<p>' + T('لا توجد بلاغات هنا.', 'No reports here.', '暂无报告。') + '</p></div>');
    out.querySelectorAll('.ad-rep [data-a]').forEach(b => b.onclick = async () => {
      const a = b.closest('.ad-rep'); b.disabled = true;
      try { await api('csca_reports?qid=eq.' + encodeURIComponent(window.MEEP_CLOUD.qid.enc(a.dataset.q)) + '&reason=eq.' + a.dataset.r, { method: 'PATCH', body: { status: b.dataset.a, resolved_at: b.dataset.a === 'open' ? null : new Date().toISOString() } }); a.remove(); M().toast('✓'); }
      catch (e) { b.disabled = false; M().toast(errText(e)); }
    });
  }

  /* ---------------------------------------------------------------- academy questions */
  async function bulk(out) { await CSCA.need({ ch: ['bulk'] }); await window.MEEP_CONCEPTS.load(); await window.MEEP_BULK.page(out); }
  async function questions(out, params) {
    const edit = params.get('e');
    const list = await api('csca_questions?select=*&order=updated_at.desc&limit=500');
    if (edit) return qForm(out, list.find(x => x.id === edit) || null, list);
    const lessonT = lid => { const l = M().CUR.lessonById[lid]; return l ? esc(M().L(l.title)) : esc(lid); };
    out.innerHTML = '<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:12px"><a class="btn" href="#/admin?t=questions&e=new">' + ic('plus') + ' ' + T('سؤال جديد', 'New question', '新题') + '</a><button type="button" class="btn ghost" id="adImp">' + ic('upload') + ' ' + T('استيراد من Excel أو CSV', 'Import from Excel or CSV', '从 Excel/CSV 导入') + '</button><button type="button" class="btn ghost" id="adTpl">' + ic('download') + ' ' + T('نموذج الاستيراد', 'Import template', '导入模板') + '</button><input type="search" id="adQs" placeholder="' + esc(T('ابحث…', 'Search…', '搜索…')) + '" style="flex:1;min-width:160px"></div>' +
      '<div id="adImpBox"></div><p class="muted" style="font-size:13px">' + T('السؤال الذي تضيفه يظهر للطلاب في درسه بعد نشره، بعلامة «من فريق الأكاديمية». لا تعلّمه «اختبار سابق» إلا إذا كان من اختبار حقيقي.', 'A question you add appears to students in its lesson once published, labelled “By the academy team”. Mark it as a past-exam question only if it comes from a real exam.', '发布后题目会出现在对应课程中，标注“学院团队”。仅当来自真实考试时才标记为真题。') + '</p>' +
      '<div id="adQL">' + (list.length ? table([T('الرقم', 'Id', '编号'), T('السؤال', 'Question', '题目'), T('الدرس', 'Lesson', '课程'), T('الحالة', 'Status', '状态'), ''], list.map(q => ['<code>' + esc(q.id) + '</code>', esc(String(L(q.q)).slice(0, 90)), lessonT(q.l), window.MEEP_QUALITY.stage(q.status), '<a href="#/admin?t=questions&e=' + encodeURIComponent(q.id) + '">' + T('تعديل', 'Edit', '编辑') + '</a>'])) : '<div class="card empty">' + ic('layers') + '<p>' + T('لم تُضف أسئلة بعد.', 'No questions added yet.', '暂无题目。') + '</p></div>') + '</div>';
    const qs = out.querySelector('#adQs'); qs.oninput = () => { const k = qs.value.trim().toLowerCase(); out.querySelectorAll('#adQL tbody tr').forEach(tr => { tr.hidden = k && !tr.textContent.toLowerCase().includes(k); }); };
    out.querySelector('#adTpl').onclick = template;
    out.querySelector('#adImp').onclick = () => importer(out.querySelector('#adImpBox'), list);
  }
  function lessonOptions(s, sel) { return M().SUBJ[s].units.map(u => '<optgroup label="' + esc(M().L(u.title)) + '">' + u.lessons.map(l => '<option value="' + l.id + '"' + (l.id === sel ? ' selected' : '') + '>' + esc(M().L(l.title)) + '</option>').join('') + '</optgroup>').join(''); }
  function qForm(out, q, list) {
    const isNew = !q; q = q || { s: 'math', l: M().SUBJ.math.units[0].lessons[0].id, d: 2, q: {}, o: [{}, {}, {}, {}], a: 0, e: {}, status: 'draft' };
    const nO = Math.max(2, (q.o || []).length);
    const oT = (i, l) => { const o = (q.o || [])[i]; return o == null ? '' : typeof o === 'string' ? o : o[l] || ''; };
    out.innerHTML = '<form class="card ad-form" id="adF" novalidate><h2 class="h3">' + (isNew ? T('سؤال جديد', 'New question', '新题') : T('تعديل ', 'Edit ', '编辑 ') + '<code>' + esc(q.id) + '</code>') + '</h2>' +
      '<div class="grid g3"><label>' + T('المادة', 'Subject', '科目') + '<select name="s">' + SUBS.map(s => '<option value="' + s + '"' + (s === q.s ? ' selected' : '') + '>' + esc(subjName(s)) + '</option>').join('') + '</select></label><label>' + T('الدرس', 'Lesson', '课程') + '<select name="l">' + lessonOptions(q.s, q.l) + '</select></label><label>' + T('الصعوبة', 'Difficulty', '难度') + '<select name="d">' + [1, 2, 3, 4].map(d => '<option value="' + d + '"' + (d === q.d ? ' selected' : '') + '>' + [, T('سهل', 'Easy', '简单'), T('متوسط', 'Medium', '中等'), T('صعب', 'Hard', '较难'), T('تحدٍّ', 'Challenge', '挑战')][d] + '</option>').join('') + '</select></label></div>' +
      '<fieldset><legend>' + T('نص السؤال (لغة واحدة على الأقل)', 'Question text (at least one language)', '题干（至少一种语言）') + '</legend>' + LANGS.map(l => '<label>' + LN[l] + '<textarea name="q_' + l + '" rows="2" dir="' + (l === 'ar' ? 'rtl' : 'ltr') + '" lang="' + l + '">' + esc((q.q || {})[l] || '') + '</textarea></label>').join('') + '<small class="muted">' + T('الرياضيات بين علامتي $…$، مثل $x^2+1$', 'Write mathematics between $…$, e.g. $x^2+1$', '数学公式写在 $…$ 之间') + '</small></fieldset>' +
      '<fieldset><legend>' + T('الخيارات والإجابة الصحيحة', 'Options and the correct answer', '选项与正确答案') + '</legend><div id="adOpts">' + Array.from({ length: nO }, (_, i) => optRow(i, q.a === i, oT)).join('') + '</div><div class="row" style="gap:8px"><button type="button" class="btn ghost sm" id="adAddO">' + ic('plus') + ' ' + T('خيار', 'Option', '选项') + '</button><button type="button" class="btn ghost sm" id="adDelO">' + T('احذف آخر خيار', 'Remove last option', '删除最后一个') + '</button></div></fieldset>' +
      '<fieldset><legend>' + T('الشرح', 'Explanation', '解析') + '</legend>' + LANGS.map(l => '<label>' + LN[l] + '<textarea name="e_' + l + '" rows="2" dir="' + (l === 'ar' ? 'rtl' : 'ltr') + '" lang="' + l + '">' + esc((q.e || {})[l] || '') + '</textarea></label>').join('') + '</fieldset>' +
      '<div class="grid g3"><label>' + T('المصدر', 'Source', '来源') + '<input name="source" maxlength="200" value="' + esc(q.source || '') + '" placeholder="' + esc(T('مثال: فريق الأكاديمية', 'e.g. Academy team', '如：学院团队')) + '"></label><label class="ob-check" style="align-self:end"><input type="checkbox" name="past_paper"' + (q.past_paper ? ' checked' : '') + '> ' + T('من اختبار حقيقي سابق', 'From a real past exam', '来自真实考试') + '</label><label>' + T('السنة', 'Year', '年份') + '<input name="year" type="number" min="2000" max="2100" value="' + esc(q.year || '') + '"></label></div>' +
      '<fieldset><legend>' + T('المراجعة والنشر', 'Review and publishing', '审核与发布') + '</legend><div id="adQA"><div class="ld"><span class="ld-ring"></span></div></div></fieldset>' +
      '<div id="adFErr" class="ad-err" hidden></div><div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap"><button type="submit" class="btn gold">' + ic('save') + ' ' + T('احفظ', 'Save', '保存') + '</button><a class="btn ghost" href="#/admin?t=questions">' + T('رجوع', 'Back', '返回') + '</a>' + (isNew ? '' : '<button type="button" class="btn ghost" id="adDel" style="color:var(--bad)">' + T('احذف السؤال', 'Delete question', '删除') + '</button>') + '</div></form><div id="adPrev"></div>';
    const f = out.querySelector('#adF');
    f.s.onchange = () => { f.l.innerHTML = lessonOptions(f.s.value); };
    out.querySelector('#adAddO').onclick = () => { const n = out.querySelectorAll('.ad-opt').length; if (n < 6) out.querySelector('#adOpts').insertAdjacentHTML('beforeend', optRow(n, false, () => '')); };
    out.querySelector('#adDelO').onclick = () => { const o = out.querySelectorAll('.ad-opt'); if (o.length > 2) o[o.length - 1].remove(); };
    f.oninput = () => preview();
    function read() {
      const opts = [...out.querySelectorAll('.ad-opt')].map(r => { const o = {}; LANGS.forEach(l => { const v = r.querySelector('[name="o_' + l + '"]').value.trim(); if (v) o[l] = v; }); return o; });
      const a = +((f.querySelector('input[name="a"]:checked') || {}).value || 0);
      const qq = {}, ee = {}; LANGS.forEach(l => { const x = f['q_' + l].value.trim(); if (x) qq[l] = x; const y = f['e_' + l].value.trim(); if (y) ee[l] = y; });
      return { id: isNew ? newId(f.s.value) : q.id, s: f.s.value, l: f.l.value, d: +f.d.value, q: qq, o: opts, a, e: Object.keys(ee).length ? ee : null, source: f.source.value.trim() || null, past_paper: f.past_paper.checked, year: f.year.value ? +f.year.value : null, status: f.status ? f.status.value : q.status || 'draft', rights: f.rights ? f.rights.value : q.rights || 'own', c: (f.c ? f.c.value : q.c) || null };
    }
    function preview() { const r = read(); const p = out.querySelector('#adPrev'); p.innerHTML = ''; if (!Object.keys(r.q).length) return; const cq = { id: r.id, s: r.s, l: r.l, d: r.d, q: r.q, o: r.o, a: r.a, e: r.e || undefined, src: r.past_paper ? { k: 'past', note: r.source, year: r.year } : { k: 'trial', by: 'academy' } }; try { p.insertAdjacentHTML('beforeend', '<h2 class="h3">' + T('معاينة كما يراها الطالب', 'Preview as students see it', '学生视角预览') + '</h2>'); p.appendChild(M().questionCard(cq, { review: { sel: r.a } })); } catch (e) { } }
    preview(); window.MEEP_QUALITY.form(f, q, isNew, read, list).catch(e => { const b = out.querySelector('#adQA'); if (b) b.innerHTML = '<p class="ad-err">' + esc(errText(e)) + '</p>'; });
    f.onsubmit = async e => {
      e.preventDefault(); let r = read(); const errs = validate(r), box = out.querySelector('#adFErr');
      if (errs.length) { box.hidden = false; box.innerHTML = errs.map(esc).join('<br>'); return; }
      box.hidden = true; const sb = f.querySelector('[type=submit]'); if (sb.disabled || !f.status) return; sb.disabled = true;
      try { const z = await window.MEEP_QUALITY.prepare(r, f, list); if (z.stop) { sb.disabled = false; f.querySelector('#adQA [data-out]').innerHTML = window.MEEP_QUALITY.report(z.c); box.hidden = false; box.textContent = T('لم يُحفظ: السؤال لم يجتز الفحص. أصلحه أو احفظه كمسودة.', 'Not saved: the question failed the check. Fix it or save it as a draft.', '未保存：未通过检查。请修正或存为草稿。'); return; } r = z.r;
        await api('csca_questions' + (isNew ? '' : '?id=eq.' + encodeURIComponent(q.id)), { method: isNew ? 'POST' : 'PATCH', body: isNew ? r : Object.assign({}, r, { id: undefined }) }); M().toast('✓ ' + T('حُفظ', 'Saved', '已保存')); location.hash = '#/admin?t=questions'; }
      catch (x) { sb.disabled = false; box.hidden = false; box.textContent = errText(x); }
    };
    const del = out.querySelector('#adDel'); if (del) del.onclick = async () => { if (!confirm(T('حذف هذا السؤال نهائيًا؟', 'Delete this question permanently?', '确定永久删除？'))) return; try { await api('csca_questions?id=eq.' + encodeURIComponent(q.id), { method: 'DELETE' }); location.hash = '#/admin?t=questions'; } catch (x) { M().toast(errText(x)); } };
  }
  function optRow(i, checked, oT) { return '<div class="ad-opt"><label class="ad-a"><input type="radio" name="a" value="' + i + '"' + (checked ? ' checked' : '') + ' aria-label="' + esc(T('الإجابة الصحيحة', 'Correct answer', '正确答案')) + '"><b>' + 'ABCDEF'[i] + '</b></label>' + LANGS.map(l => '<input name="o_' + l + '" placeholder="' + LN[l] + '" dir="' + (l === 'ar' ? 'rtl' : 'ltr') + '" lang="' + l + '" value="' + esc(oT(i, l)) + '">').join('') + '</div>'; }
  const newId = s => 'A-' + s.slice(0, 1) + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const BANNED = /(إسرائيل|اسرائيل|الكيان الصهيوني|\bisrael(i|is)?\b|以色列|\bisrail\b|İsrail|tel[ -]?aviv|تل[ -]?أبيب|تل[ -]?ابيب|technion|تخنيون|weizmann|وايزمان|hebrew university|الجامعة العبرية|ben[ -]?gurion|بن[ -]?غوريون|bar[ -]?ilan|بار[ -]?إيلان|university of haifa|جامعة حيفا|ariel university|جامعة أرئيل|reichman university|\.(ac|org|gov|co)\.il\b)/i;
  function validate(r) {
    const e = [];
    if (!SUBS.includes(r.s)) e.push(T('المادة غير صحيحة', 'Unknown subject', '科目无效'));
    const l = M().CUR.lessonById[r.l]; if (!l || l.s !== r.s) e.push(T('الدرس لا يتبع هذه المادة', 'The lesson does not belong to this subject', '课程与科目不符'));
    if (![1, 2, 3, 4].includes(r.d)) e.push(T('الصعوبة من ١ إلى ٤', 'Difficulty must be 1–4', '难度应为1–4'));
    if (!Object.keys(r.q).length) e.push(T('اكتب نص السؤال بلغة واحدة على الأقل', 'Write the question in at least one language', '至少用一种语言写题干'));
    if (r.o.length < 2 || r.o.length > 6) e.push(T('من ٢ إلى ٦ خيارات', 'Two to six options', '2–6个选项'));
    if (r.o.some(o => !Object.keys(o).length)) e.push(T('خيار فارغ', 'An option is empty', '有空选项'));
    Object.keys(r.q).forEach(lg2 => { if (r.o.some(o => !o[lg2])) e.push(T('أكمل الخيارات باللغة ', 'Complete the options in ', '请补全选项：') + LN[lg2]); });
    if (!(r.a >= 0 && r.a < r.o.length)) e.push(T('حدّد الإجابة الصحيحة', 'Choose the correct answer', '请选择正确答案'));
    if (r.past_paper && !r.source) e.push(T('اكتب اسم الاختبار في المصدر للسؤال الحقيقي', 'Name the exam in Source for a past-exam question', '真题请填写来源'));
    if (BANNED.test(JSON.stringify(r))) e.push(T('المحتوى يخالف سياسة المحتوى في المنصة', 'The content breaks the platform\'s content policy', '内容违反平台政策'));
    return [...new Set(e)];
  }

  /* ---------- import: CSV, or Excel .xlsx read in the browser without a library ---------- */
  const COLS = ['id', 'subject', 'lesson', 'difficulty', 'question_ar', 'question_en', 'question_zh', 'options_ar', 'options_en', 'options_zh', 'answer', 'explanation_ar', 'explanation_en', 'explanation_zh', 'source', 'past_paper', 'year', 'status'];
  function template() {
    const ex = ['', 'math', 'm-sets', '1', 'كم عنصرًا في المجموعة $\\{1,2,3\\}$؟', 'How many elements are in $\\{1,2,3\\}$?', '集合 $\\{1,2,3\\}$ 有几个元素？', '٢ | ٣ | ٤ | ٥', '2 | 3 | 4 | 5', '2 | 3 | 4 | 5', 'B', 'العناصر هي ١ و٢ و٣.', 'The elements are 1, 2 and 3.', '元素为1、2、3。', 'Academy team', 'no', '', 'draft'];
    const csv = '\ufeff' + [COLS, ex].map(r => r.map(c => /[",\n|]/.test(c) ? '"' + String(c).replace(/"/g, '""') + '"' : c).join(',')).join('\r\n') + '\r\n';
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'csca-questions-template.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function parseCSV(text) {
    text = text.replace(/^\ufeff/, '');
    const first = text.split(/\r?\n/)[0] || '', d = [',', ';', '\t'].sort((x, y) => first.split(y).length - first.split(x).length)[0];
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true; else if (c === d) { row.push(cell); cell = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(r => r.some(c => c.trim()));
  }
  async function unzip(buf) {
    const u8 = new Uint8Array(buf), dv = new DataView(buf);
    let eocd = -1; for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error(T('ملف غير صالح', 'Not a valid file', '无效文件'));
    const cnt = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true); const files = {};
    for (let k = 0; k < cnt; k++) {
      const meth = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl)); files[name] = { meth, csz, off }; p += 46 + nl + xl + cl;
    }
    async function bytes(name) {
      const f = files[name]; if (!f) return null;
      const lo = f.off, start = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), raw = u8.subarray(start, start + f.csz);
      if (f.meth === 0) return raw;
      if (typeof DecompressionStream !== 'function') throw new Error(T('متصفحك لا يقرأ ملفات Office؛ احفظ الملف بصيغة CSV أو PDF.', 'Your browser cannot read Excel files; save the file as CSV.', '浏览器不支持读取 Excel，请另存为 CSV。'));
      const s = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Uint8Array(await new Response(s).arrayBuffer());
    }
    return { files, bytes, text: async n => { const b = await bytes(n); return b ? new TextDecoder().decode(b) : null; } };
  }
  async function readXLSX(buf) {
    const z = await unzip(buf), files = z.files, read = z.text;
    const X = s => new DOMParser().parseFromString(s, 'application/xml');
    const ss = []; const sst = await read('xl/sharedStrings.xml'); if (sst) X(sst).querySelectorAll('si').forEach(si => ss.push([...si.getElementsByTagName('t')].map(t => t.textContent).join('')));
    const sheet = Object.keys(files).filter(n => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort((a, b) => parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]))[0];
    const doc = X(await read(sheet)); const rows = [];
    doc.querySelectorAll('sheetData > row').forEach(r => {
      const row = []; r.querySelectorAll('c').forEach(c => {
        const ref = c.getAttribute('r') || '', col = ref.replace(/\d+/g, '').split('').reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1, t = c.getAttribute('t');
        const v = c.getElementsByTagName('v')[0]; let val = '';
        if (t === 's') val = ss[+(v && v.textContent)] || ''; else if (t === 'inlineStr') val = [...c.getElementsByTagName('t')].map(x => x.textContent).join(''); else val = v ? v.textContent : '';
        row[col >= 0 ? col : row.length] = val;
      });
      rows.push(Array.from(row, x => x == null ? '' : String(x)));
    });
    return rows.filter(r => r.some(c => String(c).trim()));
  }
  function importer(box, existing) {
    box.innerHTML = '<div class="card"><h2 class="h3">' + ic('upload') + ' ' + T('استيراد أسئلة', 'Import questions', '导入题目') + '</h2><p class="muted" style="font-size:13px">' + T('ملف Excel (.xlsx) أو CSV بأعمدة نموذج الاستيراد. الخيارات في خانة واحدة لكل لغة مفصولة بـ « | ». الإجابة حرف (A–F). تُستورد الأسئلة مسودات ما لم يكن status = published.', 'An Excel (.xlsx) or CSV file with the template\'s columns. Options go in one cell per language separated by “ | ”. The answer is a letter (A–F). Questions are imported as drafts unless status = published.', '使用模板列的 Excel 或 CSV 文件。每种语言的选项放在同一单元格，用“ | ”分隔；答案为字母 A–F；默认导入为草稿。') + '</p><input type="file" id="adFile" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"><div id="adImpOut"></div></div>';
    box.querySelector('#adFile').onchange = async e => {
      const file = e.target.files[0], o = box.querySelector('#adImpOut'); if (!file) return;
      o.innerHTML = '<p class="muted">' + T('جارٍ القراءة…', 'Reading…', '读取中…') + '</p>';
      try {
        if (file.size > 5e6) throw new Error(T('الملف أكبر من ٥ ميغابايت', 'The file is larger than 5 MB', '文件超过 5 MB'));
        const rows = /\.xlsx$/i.test(file.name) ? await readXLSX(await file.arrayBuffer()) : parseCSV(await file.text());
        if (rows.length < 2) throw new Error(T('الملف لا يحوي صفوف أسئلة', 'The file has no question rows', '文件中没有题目'));
        const head = rows[0].map(h => String(h).trim().toLowerCase().replace(/\s+/g, '_'));
        const miss = ['subject', 'lesson', 'answer'].filter(c => !head.includes(c)); if (miss.length) throw new Error(T('أعمدة ناقصة: ', 'Missing columns: ', '缺少列：') + miss.join(', '));
        const ids = new Set(existing.map(x => x.id)), seen = new Set();
        const recs = rows.slice(1, 1001).map((r, i) => {
          const g = c => { const k = head.indexOf(c); return k < 0 ? '' : String(r[k] == null ? '' : r[k]).trim(); };
          const s = g('subject').toLowerCase(), split = c => g(c) ? g(c).split(/\s*\|\s*/) : [];
          const opt = { ar: split('options_ar'), en: split('options_en'), zh: split('options_zh') }, n = Math.max(opt.ar.length, opt.en.length, opt.zh.length);
          const o = Array.from({ length: n }, (_, k) => { const x = {}; LANGS.forEach(l => { if (opt[l][k]) x[l] = opt[l][k]; }); return x; });
          const ans = g('answer').toUpperCase(), a = /^[A-F]$/.test(ans) ? ans.charCodeAt(0) - 65 : /^[1-6]$/.test(ans) ? +ans - 1 : -1;
          const qq = {}, ee = {}; LANGS.forEach(l => { if (g('question_' + l)) qq[l] = g('question_' + l); if (g('explanation_' + l)) ee[l] = g('explanation_' + l); });
          let id = g('id'); if (id && !/^A-/.test(id)) id = 'A-' + id; if (!id) id = newId(s || 'x') + i;
          const rec = { id, s, l: g('lesson'), d: +g('difficulty') || 2, q: qq, o, a, e: Object.keys(ee).length ? ee : null, source: g('source') || null, past_paper: /^(1|yes|true|نعم|是)$/i.test(g('past_paper')), year: +g('year') || null, status: /^published$/i.test(g('status')) ? 'published' : 'draft' };
          const errs = validate(rec); if (!/^A-[A-Za-z0-9-]{3,40}$/.test(rec.id)) errs.push(T('رقم السؤال غير صالح', 'Invalid id', '编号无效')); if (seen.has(rec.id)) errs.push(T('رقم مكرر في الملف', 'Duplicate id in the file', '文件中编号重复')); seen.add(rec.id);
          return { row: i + 2, rec, errs, update: ids.has(rec.id) };
        });
        const good = recs.filter(x => !x.errs.length);
        o.innerHTML = '<p><b class="num">' + N(good.length) + '</b> ' + T('صالحة', 'valid', '有效') + ' · <b class="num">' + N(recs.length - good.length) + '</b> ' + T('فيها أخطاء', 'with errors', '有错误') + (rows.length > 1001 ? ' · ' + T('قُرئت أول ١٠٠٠ صف فقط', 'only the first 1000 rows were read', '仅读取前1000行') : '') + '</p>' +
          table([T('الصف', 'Row', '行'), T('السؤال', 'Question', '题目'), T('النتيجة', 'Result', '结果')], recs.slice(0, 200).map(x => [N(x.row), esc(String(L(x.rec.q)).slice(0, 80)), x.errs.length ? '<span style="color:var(--bad)">' + x.errs.map(esc).join('<br>') + '</span>' : '<span style="color:var(--ok)">✓ ' + (x.update ? T('تحديث', 'update', '更新') : T('جديد', 'new', '新增')) + '</span>'])) +
          (good.length ? '<button type="button" class="btn gold" id="adGo">' + T('استورد ', 'Import ', '导入 ') + N(good.length) + T(' سؤالًا', ' questions', ' 题') + '</button>' : '');
        const go = o.querySelector('#adGo'); if (go) go.onclick = async () => {
          go.disabled = true; let done = 0;
          try { for (let i = 0; i < good.length; i += 50) { await api('csca_questions?on_conflict=id', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: good.slice(i, i + 50).map(x => x.rec) }); done += Math.min(50, good.length - i); go.textContent = N(done) + ' / ' + N(good.length); } M().toast('✓ ' + T('تم الاستيراد', 'Imported', '导入完成')); location.hash = '#/admin?t=questions&r=' + Date.now(); }
          catch (x) { go.disabled = false; o.insertAdjacentHTML('beforeend', '<div class="ad-err">' + esc(errText(x)) + ' (' + N(done) + T(' استُورد قبل الخطأ', ' imported before the error', ' 题已导入') + ')</div>'); }
        };
      } catch (x) { o.innerHTML = '<div class="ad-err">' + esc(x.message || x) + '</div>'; }
    };
  }

  /* ---------------------------------------------------------------- exams */
  async function exams(out, params) {
    const list = await api('csca_exams?select=*&order=created_at.desc');
    const ed = params.get('e');
    if (ed) return examForm(out, ed === 'new' ? null : list.find(x => String(x.id) === ed));
    out.innerHTML = '<div class="row" style="margin-bottom:12px"><a class="btn" href="#/admin?t=exams&e=new">' + ic('plus') + ' ' + T('اختبار جديد', 'New exam', '新考试') + '</a></div><p class="muted" style="font-size:13px">' + T('الاختبار المنشور يظهر في صفحة الاختبارات التجريبية للطلاب، ويعمل في المحاكي بالوقت الذي تحدده.', 'A published exam appears on the students\' mock-exams page and runs in the simulator with the time you set.', '已发布的考试显示在模考页面，并按设定时间在模拟器中运行。') + '</p>' +
      (list.length ? table([T('العنوان', 'Title', '标题'), T('المادة', 'Subject', '科目'), T('الأسئلة', 'Questions', '题数'), T('الوقت', 'Time', '时间'), T('الحالة', 'Status', '状态'), ''], list.map(x => [esc(L(x.title)), esc(subjName(x.s)), N(x.qids.length), N(x.minutes) + T(' د', ' min', ' 分'), x.published ? '<span class="pill ok">' + T('منشور', 'Published', '已发布') + '</span>' : '<span class="pill">' + T('مسودة', 'Draft', '草稿') + '</span>', '<a href="#/admin?t=exams&e=' + x.id + '">' + T('تعديل', 'Edit', '编辑') + '</a>'])) : '<div class="card empty">' + ic('timer') + '<p>' + T('لا توجد اختبارات بعد.', 'No exams yet.', '暂无考试。') + '</p></div>');
  }
  function examForm(out, x) {
    const isNew = !x; x = x || { s: 'math', title: {}, note: {}, minutes: 60, qids: [], published: false };
    out.innerHTML = '<form class="card ad-form" id="adX" novalidate><h2 class="h3">' + (isNew ? T('اختبار جديد', 'New exam', '新考试') : T('تعديل الاختبار', 'Edit exam', '编辑考试')) + '</h2>' +
      '<div class="grid g3"><label>' + T('المادة', 'Subject', '科目') + '<select name="s">' + SUBS.map(s => '<option value="' + s + '"' + (s === x.s ? ' selected' : '') + '>' + esc(subjName(s)) + '</option>').join('') + '</select></label><label>' + T('الوقت (دقيقة)', 'Time (minutes)', '时间（分钟）') + '<input name="minutes" type="number" min="5" max="240" value="' + x.minutes + '"></label><label>' + T('عدد الأسئلة للتعبئة التلقائية', 'Questions for auto-fill', '自动组卷题数') + '<input name="n" type="number" min="5" max="120" value="' + (x.qids.length || 48) + '"></label></div>' +
      '<fieldset><legend>' + T('العنوان', 'Title', '标题') + '</legend>' + LANGS.map(l => '<label>' + LN[l] + '<input name="t_' + l + '" dir="' + (l === 'ar' ? 'rtl' : 'ltr') + '" value="' + esc((x.title || {})[l] || '') + '"></label>').join('') + '</fieldset>' +
      '<label>' + T('أرقام الأسئلة (سطر أو فاصلة بين كل رقم)', 'Question ids (one per line or comma-separated)', '题号（每行一个或逗号分隔）') + '<textarea name="qids" rows="5" dir="ltr">' + esc(x.qids.join('\n')) + '</textarea></label>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost sm" id="adAuto">' + ic('dice') + ' ' + T('عبّئ تلقائيًا بتوزيع الاختبار الحقيقي', 'Auto-fill with the real exam\'s spread', '按真题分布自动组卷') + '</button><span class="muted" id="adXInfo"></span></div>' +
      '<label class="ob-check"><input type="checkbox" name="pub"' + (x.published ? ' checked' : '') + '> ' + T('منشور ويظهر للطلاب', 'Published and visible to students', '发布并对学生可见') + '</label><div id="adXErr" class="ad-err" hidden></div>' +
      '<div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap"><button type="submit" class="btn gold">' + ic('save') + ' ' + T('احفظ', 'Save', '保存') + '</button><a class="btn ghost" href="#/admin?t=exams">' + T('رجوع', 'Back', '返回') + '</a>' + (isNew ? '' : '<button type="button" class="btn ghost" id="adXDel" style="color:var(--bad)">' + T('احذف', 'Delete', '删除') + '</button>') + '</div></form>';
    const f = out.querySelector('#adX'), info = out.querySelector('#adXInfo');
    const ids = () => f.qids.value.split(/[\s,،]+/).map(s => s.trim()).filter(Boolean);
    async function check() { await CSCA.need({ subj: [f.s.value] }).catch(() => { }); const a = ids(), bad = a.filter(id => !M().QBY[id] || M().QBY[id].s !== f.s.value); info.textContent = N(a.length) + T(' سؤالًا', ' questions', ' 题') + (bad.length ? ' · ' + T('غير موجودة في هذه المادة: ', 'not in this subject: ', '不属于该科目：') + bad.slice(0, 5).join(', ') : ''); return bad; }
    f.qids.onchange = check; f.s.onchange = check; if (x.qids.length) check();
    out.querySelector('#adAuto').onclick = async () => { await CSCA.need({ subj: [f.s.value] }).catch(() => { }); const n = Math.max(5, Math.min(120, +f.n.value || 48)); const qs = window.MEEP_CBT ? MEEP_CBT.buildPaper(f.s.value, n, {}) : []; f.qids.value = qs.map(q => q.id).join('\n'); const fm = M().MOCK_FMT[f.s.value]; f.minutes.value = Math.max(5, Math.round(fm.min * n / fm.n)); check(); };
    f.onsubmit = async e => {
      e.preventDefault(); const box = out.querySelector('#adXErr'); const title = {}; LANGS.forEach(l => { const v = f['t_' + l].value.trim(); if (v) title[l] = v; });
      const a = [...new Set(ids())], bad = await check(), errs = [];
      if (!Object.keys(title).length) errs.push(T('اكتب العنوان بلغة واحدة على الأقل', 'Write a title in at least one language', '至少填写一种语言的标题'));
      if (a.length < 5 || a.length > 120) errs.push(T('من ٥ إلى ١٢٠ سؤالًا', '5 to 120 questions', '5–120题'));
      if (bad.length) errs.push(T('بعض الأرقام ليست أسئلة في هذه المادة', 'Some ids are not questions of this subject', '部分题号不属于该科目'));
      if (BANNED.test(JSON.stringify(title))) errs.push(T('العنوان يخالف سياسة المحتوى', 'The title breaks the content policy', '标题违反内容政策'));
      if (errs.length) { box.hidden = false; box.innerHTML = errs.map(esc).join('<br>'); return; }
      const body = { s: f.s.value, title, minutes: Math.max(5, Math.min(240, +f.minutes.value || 60)), qids: a, published: f.pub.checked };
      try { await api('csca_exams' + (isNew ? '' : '?id=eq.' + x.id), { method: isNew ? 'POST' : 'PATCH', body }); M().toast('✓'); location.hash = '#/admin?t=exams'; } catch (y) { box.hidden = false; box.textContent = errText(y); }
    };
    const del = out.querySelector('#adXDel'); if (del) del.onclick = async () => { if (!confirm(T('حذف هذا الاختبار؟', 'Delete this exam?', '删除该考试？'))) return; try { await api('csca_exams?id=eq.' + x.id, { method: 'DELETE' }); location.hash = '#/admin?t=exams'; } catch (y) { M().toast(errText(y)); } };
  }

  /* ---------------------------------------------------------------- announcements */
  async function ann(out, params) {
    const list = await api('csca_announcements?select=*&order=created_at.desc&limit=100');
    const ed = params.get('e');
    if (ed) return annForm(out, ed === 'new' ? null : list.find(x => String(x.id) === ed));
    const now = Date.now();
    out.innerHTML = '<div class="row" style="margin-bottom:12px"><a class="btn" href="#/admin?t=ann&e=new">' + ic('plus') + ' ' + T('إعلان جديد', 'New announcement', '新公告') + '</a></div><p class="muted" style="font-size:13px">' + T('الإعلان المنشور يظهر أعلى لوحة كل طالب خلال مدته، ويستطيع الطالب إخفاءه.', 'A published announcement shows at the top of every student\'s dashboard during its dates; students can hide it.', '已发布的公告在有效期内显示在学生主页顶部。') + '</p>' +
      (list.length ? table([T('العنوان', 'Title', '标题'), T('من', 'From', '开始'), T('إلى', 'Until', '结束'), T('الحالة', 'Status', '状态'), ''], list.map(a => [esc(L(a.title)), fmtD(a.starts_at), a.ends_at ? fmtD(a.ends_at) : '—', !a.published ? '<span class="pill">' + T('مسودة', 'Draft', '草稿') + '</span>' : a.ends_at && new Date(a.ends_at) < now ? '<span class="pill">' + T('انتهى', 'Ended', '已结束') + '</span>' : '<span class="pill ok">' + T('منشور', 'Published', '已发布') + '</span>', '<a href="#/admin?t=ann&e=' + a.id + '">' + T('تعديل', 'Edit', '编辑') + '</a>'])) : '<div class="card empty">' + ic('megaphone') + '<p>' + T('لا توجد إعلانات بعد.', 'No announcements yet.', '暂无公告。') + '</p></div>');
  }
  const localDT = t => { if (!t) return ''; const d = new Date(t); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
  function annForm(out, a) {
    const isNew = !a; a = a || { title: {}, body: {}, url: '', level: 'info', starts_at: new Date().toISOString(), ends_at: null, published: false };
    out.innerHTML = '<form class="card ad-form" id="adA" novalidate><h2 class="h3">' + (isNew ? T('إعلان جديد', 'New announcement', '新公告') : T('تعديل الإعلان', 'Edit announcement', '编辑公告')) + '</h2>' +
      '<fieldset><legend>' + T('العنوان', 'Title', '标题') + '</legend>' + LANGS.map(l => '<label>' + LN[l] + '<input name="t_' + l + '" maxlength="140" dir="' + (l === 'ar' ? 'rtl' : 'ltr') + '" value="' + esc((a.title || {})[l] || '') + '"></label>').join('') + '</fieldset>' +
      '<fieldset><legend>' + T('النص', 'Text', '正文') + '</legend>' + LANGS.map(l => '<label>' + LN[l] + '<textarea name="b_' + l + '" rows="2" maxlength="600" dir="' + (l === 'ar' ? 'rtl' : 'ltr') + '">' + esc((a.body || {})[l] || '') + '</textarea></label>').join('') + '</fieldset>' +
      '<div class="grid g3"><label>' + T('رابط (اختياري)', 'Link (optional)', '链接（可选）') + '<input name="url" dir="ltr" placeholder="https://… / #/mocks" value="' + esc(a.url || '') + '"></label><label>' + T('من', 'From', '开始') + '<input name="from" type="datetime-local" value="' + localDT(a.starts_at) + '"></label><label>' + T('إلى (اختياري)', 'Until (optional)', '结束（可选）') + '<input name="to" type="datetime-local" value="' + localDT(a.ends_at) + '"></label></div>' +
      '<label class="ob-check"><input type="checkbox" name="imp"' + (a.level === 'important' ? ' checked' : '') + '> ' + T('مهم (يظهر بلون مميز)', 'Important (highlighted)', '重要（高亮显示）') + '</label><label class="ob-check"><input type="checkbox" name="pub"' + (a.published ? ' checked' : '') + '> ' + T('منشور', 'Published', '发布') + '</label><div id="adAErr" class="ad-err" hidden></div>' +
      '<div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap"><button type="submit" class="btn gold">' + ic('save') + ' ' + T('احفظ', 'Save', '保存') + '</button><a class="btn ghost" href="#/admin?t=ann">' + T('رجوع', 'Back', '返回') + '</a>' + (isNew ? '' : '<button type="button" class="btn ghost" id="adADel" style="color:var(--bad)">' + T('احذف', 'Delete', '删除') + '</button>') + '</div></form>';
    const f = out.querySelector('#adA');
    f.onsubmit = async e => {
      e.preventDefault(); const box = out.querySelector('#adAErr'); const title = {}, body = {}; LANGS.forEach(l => { const v = f['t_' + l].value.trim(); if (v) title[l] = v; const b = f['b_' + l].value.trim(); if (b) body[l] = b; });
      const url = f.url.value.trim(), errs = [];
      if (!Object.keys(title).length) errs.push(T('اكتب العنوان بلغة واحدة على الأقل', 'Write a title in at least one language', '至少填写一种语言的标题'));
      if (url && !/^(https:\/\/|#\/)/.test(url)) errs.push(T('الرابط يبدأ بـ https:// أو #/', 'The link must start with https:// or #/', '链接须以 https:// 或 #/ 开头'));
      if (f.to.value && f.from.value && new Date(f.to.value) <= new Date(f.from.value)) errs.push(T('تاريخ النهاية قبل البداية', 'The end is before the start', '结束时间早于开始时间'));
      if (BANNED.test(JSON.stringify([title, body, url]))) errs.push(T('المحتوى يخالف سياسة المحتوى', 'The content breaks the content policy', '内容违反政策'));
      if (errs.length) { box.hidden = false; box.innerHTML = errs.map(esc).join('<br>'); return; }
      const rec = { title, body: Object.keys(body).length ? body : null, url: url || null, level: f.imp.checked ? 'important' : 'info', starts_at: f.from.value ? new Date(f.from.value).toISOString() : new Date().toISOString(), ends_at: f.to.value ? new Date(f.to.value).toISOString() : null, published: f.pub.checked };
      try { await api('csca_announcements' + (isNew ? '' : '?id=eq.' + a.id), { method: isNew ? 'POST' : 'PATCH', body: rec }); try { localStorage.removeItem('meep:ann'); } catch (y) { } M().toast('✓'); location.hash = '#/admin?t=ann'; } catch (y) { box.hidden = false; box.textContent = errText(y); }
    };
    const del = out.querySelector('#adADel'); if (del) del.onclick = async () => { if (!confirm(T('حذف هذا الإعلان؟', 'Delete this announcement?', '删除该公告？'))) return; try { await api('csca_announcements?id=eq.' + a.id, { method: 'DELETE' }); location.hash = '#/admin?t=ann'; } catch (y) { M().toast(errText(y)); } };
  }

  /* ---------------------------------------------------------------- content inventory */
  async function content(out) {
    const n = M().DATA.n, S = M().SUBJ;
    out.innerHTML = '<div class="dg dg-kpi">' + [['layers', T('أسئلة البنك', 'Bank questions', '题库'), n.uniq, N(n.uexam) + T(' من اختبارات وكتب', ' from exams and books', ' 来自真题与教材')], ['book', T('دروس', 'Lessons', '课程'), n.lessons], ['lab', T('تجارب تفاعلية', 'Simulations', '交互实验'), n.sims], ['hanzi', T('مصطلحات صينية', 'Chinese terms', '中文术语'), n.words], ['file', T('اختبارات سابقة', 'Past papers', '历年试卷'), n.papers]].map(k => '<div class="kpi2 card"><span class="k-i">' + ic(k[0]) + '</span><span class="k-l">' + k[1] + '</span><b class="k-v num">' + N(k[2]) + '</b>' + (k[3] ? '<small class="muted">' + k[3] + '</small>' : '') + '</div>').join('') + '</div>' +
      '<section class="card">' + table([T('المادة', 'Subject', '科目'), T('الفصول', 'Chapters', '章'), T('الدروس', 'Lessons', '课'), T('الأسئلة', 'Questions', '题')], SUBS.map(s => [esc(subjName(s)), N(S[s].units.length), N(S[s].units.reduce((a, u) => a + u.lessons.length, 0)), N(((n.subj || {})[s] || {}).u || 0)])) + '</section>' +
      '<section class="card"><h2 class="h3">' + ic('gear') + ' ' + T('أين يُعدَّل كل محتوى', 'Where each kind of content is edited', '各类内容的编辑位置') + '</h2><ul class="ad-where">' +
      '<li><b>' + T('أسئلة جديدة، اختبارات، إعلانات', 'New questions, exams, announcements', '新题、考试、公告') + '</b> — ' + T('من هذه اللوحة، وتصل للطلاب دون إعادة نشر الموقع.', 'from this panel; they reach students without republishing the site.', '在本面板中编辑，无需重新发布网站。') + '</li>' +
      '<li><b>' + T('الدورات المسجّلة والفيديوهات', 'Video courses', '视频课程') + '</b> — <a href="#/studio">' + T('استوديو الدورات', 'Course studio', '课程工作室') + '</a></li>' +
      '<li><b>' + T('الشهادات', 'Certificates', '证书') + '</b> — ' + T('تُسجَّل عند إصدارها ويتحقق منها أي شخص في ', 'recorded when issued; anyone can check one at ', '颁发时登记，任何人可在此核验：') + '<a href="verify.html" target="_blank" rel="noopener">verify.html</a></li>' +
      '<li><b>' + T('الدروس وبنك الأسئلة الأساسي والتجارب', 'Lessons, the core bank and simulations', '课程、核心题库与实验') + '</b> — ' + T('جزء من شيفرة المنصة في المستودع، وتُعدَّل هناك ثم تُبنى بالأمر node tools/csca/build.js، حتى تبقى سريعة وتعمل دون اتصال.', 'part of the platform\'s code in the repository; they are edited there and built with node tools/csca/build.js, so they stay fast and work offline.', '属于仓库中的平台代码，在仓库中修改后用 node tools/csca/build.js 构建，以保持快速并支持离线。') + '</li></ul></section>';
  }

  window.MEEP_ADMIN = { api, validate, newId, parseCSV, readXLSX, unzip, errText, table, token };
  window.MEEP_VIEWS = Object.assign(window.MEEP_VIEWS || {}, { admin: vAdmin });
})();
