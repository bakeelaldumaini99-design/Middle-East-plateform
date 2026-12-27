/* Founder's page: shows the biography, message, photo and signature the founder approved in the control center.
   Nothing appears while they are empty or the server is unreachable. */
(function () {
  var s = document.createElement('script'); s.src = '/csca/js/config.js';
  s.onload = function () {
    var C = window.MEEP_CONFIG || {}; if (!C.supabaseUrl || !C.supabaseAnonKey) return;
    var lg = document.body.dataset.lang, pick = function (o) { return !o ? '' : typeof o === 'string' ? o : (o[lg] || ''); };
    fetch(C.supabaseUrl.replace(/\/$/, '') + '/rest/v1/csca_settings?select=key,value&key=eq.founder', { headers: { apikey: C.supabaseAnonKey, Authorization: 'Bearer ' + C.supabaseAnonKey } })
      .then(function (r) { return r.ok ? r.json() : []; }).then(function (a) {
        var v = (a[0] || {}).value || {}, img = function (u) { return /^(https:\/\/|data:image\/(png|jpeg|webp);base64,)/.test(u || ''); };
        function show(id, t) { if (!t) return; var e = document.getElementById(id); e.querySelector('[data-x]').textContent = t; e.hidden = false; }
        show('fdBio', pick(v.bio)); show('fdMsg', pick(v.message));
        if (img(v.photo)) { var i = new Image(); i.alt = document.querySelector('h1').textContent; i.src = v.photo; i.onload = function () { var p = document.getElementById('fdPic'); p.textContent = ''; p.appendChild(i); }; }
        if (img(v.signature)) { var g = new Image(); g.alt = ''; g.src = v.signature; document.querySelector('[data-sign]').appendChild(g); }
      }).catch(function () {});
  };
  document.head.appendChild(s);
})();
