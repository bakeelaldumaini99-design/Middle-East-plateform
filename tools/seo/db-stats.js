#!/usr/bin/env node
/* Refresh tools/seo/db-stats.json from the database through public_platform_stats()
   (aggregate counts of published content only; callable with the public publishable key). */
'use strict';
const fs = require('fs'), path = require('path');
const cfg = fs.readFileSync(path.resolve(__dirname, '../../config.js'), 'utf8');
const url = (cfg.match(/supabaseUrl:\s*'([^']+)'/) || [])[1], key = (cfg.match(/supabaseAnonKey:\s*'([^']+)'/) || [])[1];
if (!url || !key) { console.error('Supabase config not found'); process.exit(1); }
fetch(url + '/rest/v1/rpc/public_platform_stats', { method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: '{}' })
  .then(r => r.ok ? r.json() : r.text().then(t => { throw new Error(r.status + ' ' + t); }))
  .then(j => {
    if (!j || !j.catalog) throw new Error('unexpected response');
    const f = path.join(__dirname, 'db-stats.json'), old = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
    const same = (a, b) => JSON.stringify(Object.assign({}, a, { generated_at: 0 })) === JSON.stringify(Object.assign({}, b, { generated_at: 0 }));
    if (same(old, j)) { console.log('db-stats unchanged'); return; } // keep the date of the last real change
    fs.writeFileSync(path.join(__dirname, 'db-stats.json'), JSON.stringify(j) + '\n'); console.log('db-stats', JSON.stringify(j)); })
  .catch(e => { console.error('db-stats failed:', e.message); process.exit(1); });
