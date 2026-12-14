#!/usr/bin/env node
/* External visibility probe for middleeast.stream — runs on GitHub's network (not the dev container).
   Writes a JSON report (argv[2], default status.json) that the admin Global Visibility Dashboard reads.
   Only real measurements are recorded; failures are recorded as failures. Node 20+, no dependencies. */
'use strict';
const fs = require('fs'), dns = require('dns').promises, tls = require('tls');
const SITE = 'https://middleeast.stream';
const UAS = {
  browser: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  Googlebot: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  Bingbot: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
  'OAI-SearchBot': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot',
  'ChatGPT-User': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot',
  'Claude-SearchBot': 'Mozilla/5.0 (compatible; Claude-SearchBot/1.0; +https://www.anthropic.com)',
  PerplexityBot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)',
  Baiduspider: 'Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)'
};
const KEY = ['/', '/csca/guide/', '/csca/guide/en/', '/csca/guide/zh/', '/csca/guide/en/question-bank/', '/csca/', '/robots.txt', '/sitemap.xml', '/llms.txt'];
async function get(url, ua, redirect) {
  const t = Date.now();
  try {
    const r = await fetch(url, { headers: { 'User-Agent': ua || UAS.browser, Accept: 'text/html,*/*' }, redirect: redirect || 'follow', signal: AbortSignal.timeout(20000) });
    const body = redirect === 'manual' ? '' : await r.text();
    const challenge = r.headers.get('cf-mitigated') === 'challenge' || /Just a moment\.\.\.|cf-chl|challenge-platform/.test(body);
    return { status: r.status, ms: Date.now() - t, challenge, xrobots: r.headers.get('x-robots-tag'), location: r.headers.get('location'), body };
  } catch (e) { return { status: 0, error: String(e.message || e), ms: Date.now() - t }; }
}
function certExpiry(host) {
  return new Promise(res => {
    const s = tls.connect(443, host, { servername: host, timeout: 15000 }, () => { const c = s.getPeerCertificate(); s.end(); res({ validTo: c.valid_to, issuer: c.issuer && (c.issuer.O || c.issuer.CN) }); });
    s.on('error', e => res({ error: e.message })); s.on('timeout', () => { s.destroy(); res({ error: 'timeout' }); });
  });
}
function starBlocksAll(txt) {
  // robots groups: consecutive User-agent lines followed by rules; true only if the * group has "Disallow: /"
  let agents = [], inRules = false, star = false;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim(); if (!line) continue;
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/); if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (k === 'user-agent') { if (inRules) { agents = []; inRules = false; } agents.push(v); continue; }
    inRules = true;
    if (k === 'disallow' && v === '/' && agents.includes('*')) star = true;
  }
  return star;
}
const textSize = b => { const t = b.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' '); return t.split(/\s+/).filter(Boolean).length + Math.round((t.match(/[\u4e00-\u9fff]/g) || []).length / 2); };
async function psi(url, strategy) {
  try {
    const r = await fetch('https://www.googleapis.com/pagespeedonline/v5/runPagespeed?category=performance&strategy=' + strategy + '&url=' + encodeURIComponent(url) + (process.env.PSI_KEY ? '&key=' + process.env.PSI_KEY : ''), { signal: AbortSignal.timeout(90000) });
    const j = await r.json(); if (!r.ok) return { error: (j.error && j.error.message || r.status + '').slice(0, 160) };
    const a = j.lighthouseResult.audits, f = j.loadingExperience && j.loadingExperience.metrics;
    return { score: Math.round(j.lighthouseResult.categories.performance.score * 100), lcp: a['largest-contentful-paint'].numericValue, cls: a['cumulative-layout-shift'].numericValue, tbt: a['total-blocking-time'].numericValue,
      field: f ? { lcp: f.LARGEST_CONTENTFUL_PAINT_MS && f.LARGEST_CONTENTFUL_PAINT_MS.percentile, inp: f.INTERACTION_TO_NEXT_PAINT && f.INTERACTION_TO_NEXT_PAINT.percentile, cls: f.CUMULATIVE_LAYOUT_SHIFT_SCORE && f.CUMULATIVE_LAYOUT_SHIFT_SCORE.percentile } : null };
  } catch (e) { return { error: String(e.message || e) }; }
}
(async () => {
  const out = { checkedAt: new Date().toISOString(), runner: 'GitHub Actions (' + (process.env.RUNNER_OS || 'local') + ')', note: 'Bot rows use the bot User-Agent from a GitHub IP; they detect UA-based blocking, not IP-verified bot handling.' };
  out.dns = {}; for (const h of ['middleeast.stream', 'www.middleeast.stream']) { out.dns[h] = {}; for (const t of ['A', 'AAAA']) { try { out.dns[h][t] = await dns.resolve(h, t); } catch (e) { out.dns[h][t] = { error: e.code }; } } }
  out.tls = await certExpiry('middleeast.stream');
  const www = await get('https://www.middleeast.stream/', null, 'manual'), http = await get('http://middleeast.stream/', null, 'manual');
  out.redirects = { www: { status: www.status, location: www.location || null, error: www.error }, http: { status: http.status, location: http.location || null, error: http.error } };
  out.bots = {};
  for (const [name, ua] of Object.entries(UAS)) { out.bots[name] = {}; for (const p of KEY.slice(0, 4)) { const r = await get(SITE + p, ua); out.bots[name][p] = { status: r.status, challenge: !!r.challenge, ms: r.ms, error: r.error }; } }
  const sm = await get(SITE + '/sitemap.xml');
  const locs = [...(sm.body || '').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  out.sitemap = { status: sm.status, urls: locs.length };
  const pages = []; for (const u of locs) { const r = await get(u); const noindex = /<meta[^>]+name="robots"[^>]+noindex/i.test(r.body || '') || /noindex/i.test(r.xrobots || ''); const words = textSize(r.body || ''); pages.push({ url: u, status: r.status, noindex, challenge: !!r.challenge, words, ms: r.ms }); }
  out.pages = { total: pages.length, ok: pages.filter(p => p.status === 200 && !p.noindex && !p.challenge).length, problems: pages.filter(p => p.status !== 200 || p.noindex || p.challenge), thin: pages.filter(p => p.status === 200 && p.words < 150).map(p => p.url) };
  const rb = await get(SITE + '/robots.txt'); out.robots = { status: rb.status, sitemap: /Sitemap:\s*https:\/\/middleeast\.stream\/sitemap\.xml/i.test(rb.body || ''), blocksAll: starBlocksAll(rb.body || '') };
  out.speed = {}; for (const u of [SITE + '/', SITE + '/csca/guide/']) for (const s of ['mobile', 'desktop']) out.speed[u.replace(SITE, '') + ' ' + s] = await psi(u, s);
  fs.writeFileSync(process.argv[2] || 'status.json', JSON.stringify(out, null, 1));
  console.log('pages ok', out.pages.ok, '/', out.pages.total, 'problems', out.pages.problems.length);
})();
