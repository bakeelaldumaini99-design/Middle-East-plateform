/* CSCA Academic Academy — offline use.
   The service worker (../sw.js) keeps every content file the student opens in the "mep-data-csca" cache.
   This module downloads a whole subject ahead of time, shows what is available offline, removes a subject,
   and deletes files from older versions so the cache does not grow. */
(function () {
  'use strict';
  const NAME = 'mep-data-csca';
  const has = () => typeof caches !== 'undefined' && window.CSCA;
  const abs = f => new URL(f, location.href).href;
  const SUBS = ['math', 'physics', 'chemistry', 'chinese'];
  const M = () => window.MEEP;
  const lg = () => (M() && M().prefs().lang) || 'ar';
  const T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e;

  function current() {
    const C = CSCA.M, out = new Set();
    Object.values(C.units || {}).forEach(u => out.add(abs(u.f)));
    Object.values(C.chunks || {}).forEach(f => out.add(abs(f)));
    Object.values(C.units || {}).forEach(u => u.x && out.add(abs(u.x)));
    [C.idx, C.concepts, C.match, C.mocks, C.quality, C.pass, C.deep, C.sizes].forEach(f => f && out.add(abs(f)));
    document.querySelectorAll('script[src*="dist/"], link[href*="dist/"], script[src*="vendor/"]').forEach(x => out.add(x.src || x.href));
    return out;
  }
  /* files of older versions: removed once the new version is running */
  async function prune() {
    if (!has()) return 0;
    try {
      const c = await caches.open(NAME), keep = current(); let n = 0;
      for (const r of await c.keys()) { const u = r.url.split('?')[0]; if (/\/csca\/(dist|data)\//.test(u) && !keep.has(u)) { await c.delete(r); n++; } }
      return n;
    } catch (e) { return 0; }
  }
  async function status(s) {
    if (!has()) return { have: 0, total: 0 };
    const files = CSCA.files(s).map(abs), c = await caches.open(NAME);
    let have = 0; for (const f of files) if (await c.match(f, { ignoreSearch: true })) have++;
    return { have, total: files.length };
  }
  async function download(s, progress) { const b = await getAll(s, progress); setReg(reg().concat('s:' + s)); return b; }
  async function getAll(s, progress) {
    const files = CSCA.files(s).map(abs), c = await caches.open(NAME); let done = 0, bytes = 0;
    for (const f of files) {
      let hit = await c.match(f, { ignoreSearch: true });
      if (!hit) { const r = await fetch(f, { credentials: 'same-origin' }); if (!r.ok) throw new Error(r.status + ' ' + f); await c.put(f, r.clone()); hit = r; }
      try { bytes += (await hit.clone().blob()).size; } catch (e) { }
      done++; if (progress) progress(done, files.length, bytes);
    }
    return bytes;
  }
  /* what the student asked to keep on this device: s:<subject> whole subject · u:<chapter> one chapter (its lessons, questions and
     experiments) · t:<subject> the tests of a subject · mine: the chapters of saved questions and of the mistake notebook */
  const REG = 'meep:dl', reg = () => { try { const x = JSON.parse(localStorage.getItem(REG)); return Array.isArray(x) ? x : []; } catch (e) { return []; } }, setReg = a => { try { localStorage.setItem(REG, JSON.stringify([...new Set(a)])); } catch (e) { } };
  function keyFiles(k) {
    const [t, x] = k.split(':'), U = CSCA.M.units; let f = [];
    if (t === 's') f = CSCA.files(x); else if (t === 't') f = CSCA.parts(CSCA.unitsOf(x), x); else if (t === 'u') f = U[x] ? CSCA.parts([x], U[x].s, ['les-' + U[x].s, 'sims']) : [];
    else if (t === 'mine') { const us = (M() && M().unitsFor && M().unitsFor(mineIds())) || []; f = [].concat(...[...new Set(us.map(u => U[u].s))].map(s => CSCA.parts(us.filter(u => U[u].s === s), s, ['les-' + s, 'sims']))); }
    return [...new Set(f.map(abs))];
  }
  const mineIds = () => { const D = (M() && M().data()) || {}; return Object.keys(D.nb || {}).concat(Object.keys(D.sv || {})); };
  async function missing(k) { const c = await caches.open(NAME), out = []; for (const f of keyFiles(k)) if (!(await c.match(f, { ignoreSearch: true }))) out.push(f); return out; }
  async function fetchAll(list, progress) { const c = await caches.open(NAME); let d = 0; for (const f of list) { if (!(await c.match(f, { ignoreSearch: true }))) { const r = await fetch(f, { credentials: 'same-origin' }); if (!r.ok) throw new Error(r.status + ' ' + f); await c.put(f, r); } d++; if (progress) progress(d, list.length); } }
  async function add(k, progress) { await fetchAll(keyFiles(k), progress); setReg(reg().concat(k)); try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { } }
  /* removes the files of one download that no other download needs */
  async function drop(k) {
    const c = await caches.open(NAME), rest = reg().filter(x => x !== k), keep = new Set([].concat(...rest.map(keyFiles))); document.querySelectorAll('script[src*="dist/"], link[href*="dist/"]').forEach(x => keep.add(x.src || x.href)); keep.add(abs(CSCA.M.idx)); let n = 0;
    for (const f of keyFiles(k)) if (!keep.has(f) && await c.delete(f)) n++; setReg(rest); return n;
  }
  async function clear() { const c = await caches.open(NAME); let n = 0; for (const r of await c.keys()) if (await c.delete(r)) n++; setReg([]); return n; }
  /* a new version of the platform changes only some files: fetch those, then let the old ones go */
  async function refresh() {
    if (!has()) return 0; let n = 0; try { const need = new Set(); for (const k of reg()) (await missing(k)).forEach(f => need.add(f)); if (need.size) { if (!navigator.onLine || (navigator.connection || {}).saveData) return -need.size; await fetchAll([...need]); n = need.size; } } catch (e) { return -1; } await prune(); return n;
  }
  const remove = s => drop('s:' + s);
  const kb = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB';

  /* the card on the settings page */
  function card(el) {
    if (!el) return;
    if (!has() || !('serviceWorker' in navigator)) { el.innerHTML = '<p class="muted">' + T('متصفحك لا يدعم الحفظ للاستخدام دون اتصال.', 'Your browser does not support offline use.', '浏览器不支持离线使用。') + '</p>'; return; }
    el.innerHTML = '<b>' + T('الاستخدام دون اتصال', 'Use offline', '离线使用') + '</b><p class="muted" style="font-size:13px;margin:4px 0 10px">' + T('نزّل مادة كاملة (الأسئلة والدروس والتجارب) لتعمل دون إنترنت، مفيد في الصين أو على اتصال ضعيف. يُحفظ تقدّمك على جهازك ويُرسل عند عودة الاتصال.', 'Download a whole subject (questions, lessons and simulations) to use it without internet — useful in China or on a weak connection. Your progress is saved on this device and sent when you are back online.', '下载整个科目（题目、课程与实验）以离线使用，适合在中国或网络较差时。进度保存在本机，联网后同步。') + '</p><div class="off-list">' +
      SUBS.map(s => '<div class="off-row" data-s="' + s + '"><span class="subj-dot" style="background:' + M().SUBJ[s].color + '"></span><b>' + M().L(M().SUBJ[s].name) + '</b><span class="muted off-st">…</span><button type="button" class="btn ghost sm off-b"></button></div>').join('') + '</div><p style="margin:10px 0 0"><a href="#/offline">' + T('إدارة التنزيلات: درس واحد أو الاختبارات أو أسئلتي', 'Manage downloads: one chapter, the tests, or my questions', '管理下载：单章、试卷或我的题目') + '</a></p>';
    el.querySelectorAll('.off-row').forEach(row => {
      const s = row.dataset.s, st = row.querySelector('.off-st'), b = row.querySelector('.off-b');
      const show = async () => { const x = await status(s); const full = x.total && x.have === x.total; st.textContent = full ? '✓ ' + T('متاحة دون اتصال', 'available offline', '可离线使用') : x.have ? T('محفوظ جزئيًا ', 'partly saved ', '部分已存 ') + M().N(x.have) + '/' + M().N(x.total) : T('غير محفوظة', 'not saved', '未保存'); b.textContent = full ? T('احذف', 'Remove', '删除') : T('نزّل', 'Download', '下载'); b.dataset.full = full ? 1 : ''; };
      b.onclick = async () => {
        b.disabled = true;
        try {
          if (b.dataset.full) await remove(s);
          else { const bytes = await download(s, (d, n) => { st.textContent = M().N(d) + ' / ' + M().N(n); }); M().toast('✓ ' + M().L(M().SUBJ[s].name) + ' · ' + kb(bytes)); }
        } catch (e) { M().toast(T('تعذّر التنزيل، تحقّق من الاتصال.', 'Download failed — check your connection.', '下载失败，请检查网络。')); }
        b.disabled = false; show();
      };
      show();
    });
  }

  addEventListener('load', () => setTimeout(refresh, 8000));
  window.MEEP_OFFLINE = { status, download, remove, prune, card, reg, add, drop, clear, missing, refresh, keyFiles, mineIds, has, NAME };
})();
