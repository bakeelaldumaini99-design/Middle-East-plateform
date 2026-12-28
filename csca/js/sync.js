/* CSCA Academic Academy — progress of students who signed in with e-mail, kept in their own row on the server
   (csca_progress; only the owner can read it). Google accounts are synced by account-sync.js in the student's own Drive.
   The device copy always comes first: the server copy is merged into it, never put over it. Two devices saving together:
   the server's row number (rev) tells the later one to merge again before saving. */
(function () {
  'use strict';
  const M = () => window.MEEP;
  const lg = () => (M() && M().prefs().lang) || 'ar';
  const T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e;
  const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const uuid = s => /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(s || '');
  const mine = () => { const u = M() && M().user(); return u && !u.cloud && !u.preview && uuid(u.sub) ? u.sub : null; };
  let state = 'idle', at = 0, rev = 0, busy = null, again = false, timer = 0, tried = 0;
  const subs = [];
  const say = (s) => { state = s; if (s === 'saved') { at = Date.now(); LS.set('meep:sync:' + mine(), { at }); } subs.forEach(f => { try { f(s); } catch (e) { } }); };
  const dirty = v => { const k = 'meep:syncDirty:' + mine(); if (v == null) return !!LS.get(k); LS.set(k, v ? 1 : 0); };
  /* the server returns the same document with its keys in another order */
  const flat = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, x) => { a[x] = v[x]; return a; }, {}) : v);

  async function session() {
    const c = window.MEEP_ACADEMY && await MEEP_ACADEMY.client(); if (!c) throw new Error('offline');
    const r = await c.auth.getSession(), s = r && r.data && r.data.session;
    // the browser may hold another account's session (student portal): then nothing is read or written here
    if (!s || !s.user || s.user.id !== mine()) throw Object.assign(new Error('signin'), { code: 'signin' });
    return s.access_token;
  }
  const call = (tk, path, method, body) => MEEP_CLOUD.rest('csca_progress' + path, { soft: true, timeout: 20000, method, body, headers: { Authorization: 'Bearer ' + tk, Prefer: 'return=representation' } });

  async function round(sub) {
    const tk = await session();
    for (let i = 0; i < 4; i++) {
      const row = (await call(tk, '?select=data,rev&user_id=eq.' + sub, 'GET'))[0];
      if (mine() !== sub) return;                                       // signed out meanwhile
      const S = M().state, before = flat(S.get());
      if (row) { const m = S.merge(S.get(), row.data); if (flat(m) !== before) S.set(m, true); }
      const now = S.get(), text = flat(now); dirty(0);
      if (row && text === flat(row.data)) { rev = row.rev; return; }    // nothing new to send
      try {
        const r = row ? await call(tk, '?user_id=eq.' + sub + '&rev=eq.' + row.rev + '&select=rev', 'PATCH', { data: now }) : await call(tk, '?select=rev', 'POST', { user_id: sub, data: now });
        if (r && r.length) { rev = r[0].rev; return; }
      } catch (e) { dirty(1); if (e.message !== 'HTTP 409') throw e; }
      dirty(1);                                                         // another device saved first: merge again
    }
    throw new Error('busy');
  }
  function run() {
    const sub = mine(); if (!sub || !window.MEEP_CLOUD || !MEEP_CLOUD.on) return Promise.resolve(false);
    clearTimeout(timer); timer = 0;
    if (busy) { again = true; return busy; }
    if (!navigator.onLine) { say('waiting'); return Promise.resolve(false); }
    say('sync');
    busy = round(sub).then(() => { tried = 0; say('saved'); return true; }, e => {
      if (e.code === 'signin' || e.message === 'HTTP 401') say('signin');
      else if (e.message === 'HTTP 404' || e.message === 'paused') say('off');         // the table is not on the server yet
      else { say('waiting'); if (tried++ < 5) later(60000 * tried); }
      return false;
    }).then(ok => { busy = null; if (again) { again = false; if (ok) later(3000); } return ok; });
    return busy;
  }
  function later(ms) { if (!timer) timer = setTimeout(run, ms); }
  /* light: only the reading position moved; it is sent with the next save or when the page is left */
  function changed(light) { if (!mine()) return; if (!light || !dirty()) dirty(1); if (light) return; if (state === 'off' || state === 'signin') return; later(20000); }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && mine() && dirty() && state !== 'off' && state !== 'signin') run(); });
  addEventListener('online', () => { if (mine()) run(); });
  function start() { if (!mine()) return; const p = LS.get('meep:sync:' + mine()); at = (p && p.at) || 0; state = 'idle'; setTimeout(run, 1500); }

  function text() {
    const when = at ? new Date(at).toLocaleString(lg() === 'ar' ? 'ar-u-nu-arab' : lg() === 'zh' ? 'zh-CN' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    const last = when ? ' ' + T('آخر حفظ في حسابك: ', 'Last saved to your account: ', '上次保存到账户：') + when + T('.', '.', '。') : '';
    if (state === 'saved') return T('تقدمك محفوظ في حسابك ويظهر على كل أجهزتك.', 'Your progress is saved to your account and appears on all your devices.', '进度已保存到账户，可在所有设备上查看。') + last;
    if (state === 'sync' || state === 'idle') return T('جارٍ حفظ تقدمك في حسابك…', 'Saving your progress to your account…', '正在将进度保存到账户…') + last;
    if (state === 'signin') return T('تقدمك محفوظ على هذا الجهاز. انتهت جلسة الدخول: سجّل الخروج ثم ادخل من جديد ليُحفظ في حسابك.', 'Your progress is saved on this device. Your session has ended: sign out and sign in again to save it to your account.', '进度已保存在本设备。登录已过期：请退出后重新登录，以保存到账户。') + last;
    if (state === 'off') return T('تقدمك محفوظ على هذا الجهاز فقط. حفظه في حسابك غير متاح الآن.', 'Your progress is saved on this device only. Saving it to your account is not available right now.', '进度仅保存在本设备。暂时无法保存到账户。') + last;
    return T('تقدمك محفوظ على هذا الجهاز، وسيُحفظ في حسابك عند عودة الاتصال.', 'Your progress is saved on this device and will be saved to your account when the connection is back.', '进度已保存在本设备，恢复连接后会保存到账户。') + last;
  }
  window.MEEP_SYNC = { start, changed, now: run, text, mine, state: () => state, on: f => { subs.push(f); return () => subs.splice(subs.indexOf(f), 1); } };
})();
