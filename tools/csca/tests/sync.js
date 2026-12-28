// two devices, one e-mail account: progress goes up, comes down, merges; offline, reset, other people, missing table
const { chromium } = require('playwright'), crypto = require('crypto'), { execSync } = require('child_process');
const B = 'http://127.0.0.1:8731', LG = process.env.LG || 'ar', A = '00000000-0000-4000-8000-0000000000a1', Z = '00000000-0000-4000-8000-0000000000a2';
const SECRET = 'local-test-secret-for-postgrest-0123456789abcdef', PG = process.env.PGREST || 'http://127.0.0.1:54332', b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = c => { const h = b64({ alg: 'HS256', typ: 'JWT' }), p = b64(Object.assign({ exp: Math.floor(Date.now() / 1000) + 3600 }, c)); return h + '.' + p + '.' + crypto.createHmac('sha256', SECRET).update(h + '.' + p).digest('base64url'); };
const ANON = jwt({ role: 'anon' }), tok = s => jwt({ role: 'authenticated', sub: s });
const sql = q => execSync((process.env.PSQL || 'psql -U postgres -d csca_test') + ' -X -A -t -c ' + JSON.stringify(q)).toString().trim();
(async () => {
  const ok = [], bad = [], errs = [], chk = (n, c, i) => (c ? ok : bad).push(n + (i != null ? ' [' + i + ']' : ''));
  sql(`insert into auth.users(id) values ('${A}'),('${Z}') on conflict do nothing`); sql(`delete from csca_progress where user_id in ('${A}','${Z}')`);
  const b = await chromium.launch(); let gone = false;
  async function dev(sub, sess) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), t = tok(sess || sub);
    await c.route(/vendor\/supabase-/, r => r.fulfill({ contentType: 'text/javascript', body: `window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:window.__out?null:{access_token:${JSON.stringify(t)},user:{id:${JSON.stringify(sess || sub)}}}}}),getUser:async()=>({data:{user:null}}),signOut:async()=>{window.__out=1;return{}},onAuthStateChange(){}},from(){const q=new Proxy(function(){},{get:(x,k)=>k==='then'?(f=>f({data:null,error:null})):()=>q});return q}})}` }));
    await c.route(/supabase\.co\/rest\/v1\//, async r => { const q = r.request(), url = q.url().replace(/^https:\/\/[^/]+\/rest\/v1\//, PG + '/'), h = Object.assign({}, q.headers());
      if (gone && /csca_progress/.test(url)) return r.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '{}' });
      if (!(h.authorization || '').includes(t)) h.authorization = 'Bearer ' + ANON; delete h.apikey;
      try { const x = await r.fetch({ url, headers: h }); await r.fulfill({ response: x, headers: Object.assign({}, x.headers(), { 'access-control-allow-origin': '*' }) }); } catch (e) { await r.abort().catch(() => { }); } });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept()); p.c = c;
    await p.goto(B + '/csca/?lang=' + LG); await p.waitForTimeout(600); return p;
  }
  const inn = async (p, sub) => { await p.evaluate(s => MEEP_SIGNIN({ sub: s, name: 'Sync Test', email: 's@example.com', picture: '' }), sub); await p.waitForTimeout(300); };
  const now = p => p.evaluate(() => MEEP_SYNC.now()), st = p => p.evaluate(() => MEEP_SYNC.state()), set = (p, f) => p.evaluate(f + ';MEEP.save()');
  const row = s => JSON.parse(sql(`select coalesce((select data::text from csca_progress where user_id='${s}'),'null')`));
  const p1 = await dev(A);
  await p1.evaluate(() => { MEEP.signIn({ sub: 'preview', name: 'x', preview: true }); const d = MEEP.data(); d.prof = { subjects: ['math'], t: 1 }; d.ans['M-2512-03'] = [1, 1000]; MEEP.save(); });
  await inn(p1, A); await now(p1); chk('visitor progress moves to the account and up', row(A) && row(A).d.ans['M-2512-03'], await st(p1));
  const p2 = await dev(A); await inn(p2, A); await now(p2); chk('second device receives it', await p2.evaluate(() => !!MEEP.data().ans['M-2512-03']));
  await set(p1, `MEEP.data().ans['M-2512-04']=[1,Date.now()];MEEP.data().xp=50`); await set(p2, `MEEP.data().ans['M-2512-05']=[0,Date.now()]`);
  await Promise.all([now(p1), now(p2)]); await now(p1); await now(p2); await now(p1);
  const k = Object.keys(row(A).d.ans); chk('both devices merged', k.length === 3, k.join(',')); chk('both show all three', (await p1.evaluate(() => Object.keys(MEEP.data().ans).length)) === 3 && (await p2.evaluate(() => Object.keys(MEEP.data().ans).length)) === 3);
  await p1.c.setOffline(true); await set(p1, `MEEP.data().ans['M-2512-06']=[1,Date.now()]`); await now(p1); chk('offline: waits', (await st(p1)) === 'waiting', await p1.evaluate(() => MEEP_SYNC.text())); await p1.c.setOffline(false); await p1.waitForTimeout(2500); chk('reconnect: sent by itself', !!row(A).d.ans['M-2512-06'], await st(p1));
  await p1.click('#accChip'); await p1.waitForTimeout(400); chk('dialog', await p1.$('#syncT'), await p1.evaluate(() => document.querySelector('.dlg').innerText.replace(/\n+/g, ' | ').slice(0, 260))); await p1.screenshot({ path: 's13/sync-' + LG + '.png' }); await p1.keyboard.press('Escape');
  // the real answer flow marks and sends
  await p1.evaluate(() => { location.hash = '#/practice?s=math&n=5'; }); await p1.waitForSelector('.opt', { timeout: 15000 }).catch(() => { }); const n0 = Object.keys(row(A).d.ans).length; const o = await p1.$('.opt'); if (o) await o.click(); await p1.waitForTimeout(700); const ck = await p1.evaluate(() => { const x = [...document.querySelectorAll('button')].find(b => /تحقق|Check|检查|核对|提交/.test(b.innerText)); if (x) x.click(); return !!x; }); await p1.waitForTimeout(600); await now(p1); chk('a real answer is sent', Object.keys(row(A).d.ans).length === n0 + 1, n0 + '→' + Object.keys(row(A).d.ans).length + ' ' + ck); chk('page not redrawn while answering', /practice/.test(await p1.evaluate(() => location.hash)));
  // plan deleted on one device
  await set(p2, `MEEP.data().plan={v:2,start:'2026-12-20',days:[],n:0,done:{},t:5}`); await now(p2); await now(p1); chk('plan arrives', await p1.evaluate(() => !!MEEP.data().plan)); await set(p1, `MEEP.data().plan=null;MEEP.data().planX=Date.now()`); await now(p1); await now(p2); chk('plan deletion arrives', await p2.evaluate(() => !MEEP.data().plan));
  // reset on one device
  await p2.evaluate(() => { location.hash = '#/settings'; }); await p2.waitForSelector('#rs'); await p2.click('#rs'); await p2.waitForTimeout(1500); await now(p1); chk('reset reaches the other device', (await p1.evaluate(() => Object.keys(MEEP.data().ans).length)) === 0 && Object.keys(row(A).d.ans).length === 0);
  // someone else on the same phone
  await p1.evaluate(() => { const q = [...document.querySelectorAll('button')]; MEEP.signOut(); }); await p1.waitForTimeout(2500); chk('signed out', await p1.evaluate(() => !MEEP.user()));
  await inn(p1, Z); await p1.waitForTimeout(500); chk('another account does not take the visitor progress', await p1.evaluate(() => !MEEP.data().ans['M-2512-03'])); await now(p1); chk('session of another account: nothing sent', !row(Z) && (await st(p1)) === 'signin', await st(p1));
  const p3 = await dev(Z); await inn(p3, Z); await set(p3, `MEEP.data().ans['M-2512-07']=[1,Date.now()]`); await now(p3); chk('accounts are separate', Object.keys(row(Z).d.ans).length === 1 && !row(A).d.ans['M-2512-07']);
  gone = true; const p4 = await dev(A); await inn(p4, A); await now(p4); chk('table missing: honest text', (await st(p4)) === 'off', await p4.evaluate(() => MEEP_SYNC.text())); gone = false;
  const curl = (t, q) => execSync(`curl -s "${PG}/csca_progress${q || ''}" -H "authorization: Bearer ${t}"`).toString();
  chk('visitor cannot read', /permission|42501/.test(curl(ANON)), curl(ANON).slice(0, 80)); chk('owner reads one row', JSON.parse(curl(tok(Z), '?select=user_id')).length === 1); chk('nobody writes for others', /violates|42501/.test(execSync(`curl -s -X POST "${PG}/csca_progress" -H "authorization: Bearer ${tok(Z)}" -H "content-type: application/json" -d '{"user_id":"${A}","data":{}}'`).toString()));
  sql(`delete from auth.users where id='${Z}'`); chk('deleted with the account', !row(Z)); sql(`delete from auth.users where id='${A}'`);
  console.log(LG, 'OK', ok.length, '\n' + ok.join('\n')); console.log('BAD', bad, 'errs', errs); await b.close();
})().catch(e => { console.log('CRASH', e.message); process.exit(1); });
