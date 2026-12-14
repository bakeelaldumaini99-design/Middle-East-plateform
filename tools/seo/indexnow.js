#!/usr/bin/env node
/* Submit changed public URLs to IndexNow (Bing, Yandex, Seznam, Naver…).
   Usage: node tools/seo/indexnow.js <changed files…>   (run after the deploy is live)
   The key file /<key>.txt at the site root is public by design (IndexNow protocol). */
'use strict';
const fs = require('fs'), path = require('path'), https = require('https');
const ROOT = path.resolve(__dirname, '../..'), HOST = 'middleeast.stream';
const key = (fs.readdirSync(ROOT).find(f => /^[0-9a-f]{32}\.txt$/.test(f)) || '').slice(0, 32);
if (!key) { console.error('IndexNow key file missing'); process.exit(1); }
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const all = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const files = process.argv.slice(2);
const toUrl = f => 'https://' + HOST + '/' + f.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
let urls = files.some(f => f === 'sitemap.xml' || f.startsWith('tools/seo/')) ? all : all.filter(u => files.map(toUrl).includes(u));
urls = [...new Set(urls)].slice(0, 10000);
if (!urls.length) { console.log('IndexNow: nothing to submit'); process.exit(0); }
const body = JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${key}.txt`, urlList: urls });
const req = https.request({ host: 'api.indexnow.org', path: '/indexnow', method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body) } }, res => {
  console.log('IndexNow:', res.statusCode, urls.length, 'URLs'); process.exit(res.statusCode < 300 ? 0 : 1);
});
req.on('error', e => { console.error(e.message); process.exit(1); });
req.end(body);
