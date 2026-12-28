/* CSCA Academic Academy — offline use.
   The service worker (../sw.js) keeps every content file the student opens in the "mep-data-csca" cache.
   This module downloads a whole subject ahead of time, shows what is available offline, removes a subject,
   and deletes files from older versions so the cache does not grow. */
(function () {
  'use strict';
  const NAME = 'mep-data-csca';
  const has = () => typeof caches !== 'undefined' && window.CSCA;
  const abs = f => new URL(f, location.href).href;
  const M = () => window.MEEP;
  const lg = () => (M() && M().prefs().lang) || 'ar';
  const T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e;

  function current() {
    const C = CSCA.M, out = new Set();
    Object.values(C.units || {}).forEach(u => out.add(abs(u.f)));
    Object.values(C.chunks || {}).forEach(f => out.add(abs(f)));
    Object.values(C.units || {}).forEach(u => u.x && out.add(abs(u.x)));
    [C.idx, C.concepts, C.match, C.mocks, C.quality, C.pass].forEach(f => f && out.add(abs(f)));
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
  async function download(s, progress) {
    const files = CSCA.files(s).map(abs), c = await caches.open(NAME); let done = 0, bytes = 0;
    for (const f of files) {
      let hit = await c.match(f, { ignoreSearch: true });
      if (!hit) { const r = await fetch(f, { credentials: 'same-origin' }); if (!r.ok) throw new Error(r.status + ' ' + f); await c.put(f, r.clone()); hit = r; }
      try { bytes += (await hit.clone().blob()).size; } catch (e) { }
      done++; if (progress) progress(done, files.length, bytes);
    }
    return bytes;
  }
  async function remove(s) {
    const c = await caches.open(NAME), shared = new Set(SUBS.filter(x => x !== s).flatMap(x => CSCA.files(x).map(abs)));
    for (const f of CSCA.files(s).map(abs)) if (!shared.has(f)) await c.delete(f);
  }
  const SUBS = ['math', 'physics', 'chemistry', 'chinese'];
  const kb = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB';

  /* the card on the settings page */
  function card(el) {
    if (!el) return;
    if (!has() || !('serviceWorker' in navigator)) { el.innerHTML = '<p class="muted">' + T('متصفحك لا يدعم الحفظ للاستخدام دون اتصال.', 'Your browser does not support offline use.', '浏览器不支持离线使用。') + '</p>'; return; }
    el.innerHTML = '<b>' + T('الاستخدام دون اتصال', 'Use offline', '离线使用') + '</b><p class="muted" style="font-size:13px;margin:4px 0 10px">' + T('نزّل مادة كاملة (الأسئلة والدروس والتجارب) لتعمل دون إنترنت، مفيد في الصين أو على اتصال ضعيف. يُحفظ تقدّمك على جهازك ويُرسل عند عودة الاتصال.', 'Download a whole subject (questions, lessons and simulations) to use it without internet — useful in China or on a weak connection. Your progress is saved on this device and sent when you are back online.', '下载整个科目（题目、课程与实验）以离线使用，适合在中国或网络较差时。进度保存在本机，联网后同步。') + '</p><div class="off-list">' +
      SUBS.map(s => '<div class="off-row" data-s="' + s + '"><span class="subj-dot" style="background:' + M().SUBJ[s].color + '"></span><b>' + M().L(M().SUBJ[s].name) + '</b><span class="muted off-st">…</span><button type="button" class="btn ghost sm off-b"></button></div>').join('') + '</div>';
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

  addEventListener('load', () => setTimeout(prune, 8000));
  window.MEEP_OFFLINE = { status, download, remove, prune, card };
})();
