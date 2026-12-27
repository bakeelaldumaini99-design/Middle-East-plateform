/* Founder's page: shows the biography, message, photo and signature the founder approved in the control center.
   Nothing appears while they are empty or the server is unreachable. */
(function () {
  var s = document.createElement('script'); s.src = '/csca/js/config.js';
  s.onload = function () {
    var C = window.MEEP_CONFIG || {}; if (!C.supabaseUrl || !C.supabaseAnonKey) return;
    var lg = document.body.dataset.lang, $ = function (q) { return document.querySelector(q); }, pick = function (o) { return !o ? '' : typeof o === 'string' ? o : (o[lg] || ''); };
    fetch(C.supabaseUrl.replace(/\/$/, '') + '/rest/v1/csca_settings?select=key,value&published=is.true&key=like.founder_*', { headers: { apikey: C.supabaseAnonKey, Authorization: 'Bearer ' + C.supabaseAnonKey } })
      .then(function (r) { return r.ok ? r.json() : []; }).then(function (a) {
        var v = {}; a.forEach(function (r) { v[r.key] = r.value || {}; });
        var pg = v.founder_page || {}, img = function (o) { var u = (o || {}).img || ''; return /^data:image\/(png|jpeg|webp);base64,/.test(u) ? u : ''; };
        function show(id, t) { if (!t) return; var e = document.getElementById(id); e.querySelector('[data-x]').textContent = t; e.hidden = false; }
        show('fdBio', pick(pg.bio)); show('fdMsg', pick((v.founder_message || {}).text));
        if (pick(pg.vision)) $('#fdVis').textContent = pick(pg.vision);
        (Array.isArray(pg.links) ? pg.links : []).forEach(function (x) { if (!/^https:\/\//.test(x[1] || '')) return; var l = document.createElement('li'), k = document.createElement('a'); k.href = x[1]; k.textContent = x[0]; k.rel = 'noopener'; k.target = '_blank'; l.appendChild(k); $('#fdLinks').appendChild(l); });
        if (img(v.founder_photo)) { var i = new Image(); i.alt = $('h1').textContent; i.src = img(v.founder_photo); i.onload = function () { var p = $('#fdPic'); p.textContent = ''; p.appendChild(i); }; }
        if (img(v.founder_signature)) { var g = new Image(); g.alt = ''; g.src = img(v.founder_signature); $('[data-sign]').appendChild(g); }
      }).catch(function () {});
  };
  document.head.appendChild(s);
})();
