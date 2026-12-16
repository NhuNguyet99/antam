// thử ảnh giao hàng trong Đóng hàng (bản Apps Script): node test/anhdh.js EXP_DIR OUT_DIR
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const { load } = require('./gas-sim');
const ROOT = path.join(__dirname, '..'), [EXP, OUT] = process.argv.slice(2);
function walk(dir, base = dir, out = {}) { for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); if (fs.statSync(p).isDirectory()) walk(p, base, out); else if (f.endsWith('.json')) out[path.relative(base, p).slice(0, -5).split(path.sep).join('/')] = JSON.parse(fs.readFileSync(p, 'utf8')); } return out; }
const FOLDER = 'FOLDERA1', g = load(path.join(ROOT, 'out', 'Code.gs'), FOLDER);
g.addFile(FOLDER, 'an-tam-page.html', fs.readFileSync(path.join(ROOT, 'out', 'an-tam-page.html')), 'text/html');
g.addFile(FOLDER, 'antam-import.json', JSON.stringify(walk(EXP)), 'application/json');
g.api.caiDat();
const pass = /mật khẩu\s+(\S+)/.exec(g.logs.join('\n'))[1], html = g.api.doGet().getContent();
const BRIDGE = `<script>window.google = { script: { run: (function mk(ok, no) { return new Proxy({}, { get: function (t, fn) {
  if (fn === 'withSuccessHandler') return function (f) { return mk(f, no); };
  if (fn === 'withFailureHandler') return function (f) { return mk(ok, f); };
  return function () { var a = Array.prototype.slice.call(arguments); window.__gas(fn, JSON.stringify(a)).then(function (r) { r = JSON.parse(r); setTimeout(function () { if (r.err) no && no(new Error(r.err)); else ok && ok(r.v); }, 30); }); };
} }); })() } };</script>`;
(async () => {
  const b = await chromium.launch(), errs = [];
  const ctx = await b.newContext({ viewport: { width: 1200, height: 800 } });
  await ctx.exposeFunction('__gas', (fn, a) => { try { return JSON.stringify({ v: g.api[fn](...JSON.parse(a)) }); } catch (e) { return JSON.stringify({ err: e.message }); } });
  await ctx.route(/^https?:\/\/(?!t\.test\/)/, r => r.abort());
  await ctx.route('https://t.test/**', r => r.fulfill({ body: BRIDGE + html, contentType: 'text/html; charset=utf-8' }));
  await ctx.addInitScript(() => { try { localStorage.setItem('antam.app', 'dh'); } catch (e) {} });
  const p = await ctx.newPage();
  p.on('dialog', d => { console.log('hỏi:', d.message()); d.accept(); });
  p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await p.goto('https://t.test/'); await p.fill('#u', 'chu'); await p.fill('#pw', pass); await p.click('#login button');
  await p.waitForSelector('#app'); await p.waitForTimeout(9000);
  let dh = null; for (const f of p.frames()) { try { if (await f.evaluate(() => !!document.querySelector('#tabs button[data-v="gh"]'))) dh = f; } catch (e) {} }
  if (!dh) throw new Error('không thấy khung Đóng hàng');
  await dh.evaluate(() => document.querySelector('#tabs button[data-v="gh"]').click());
  await p.waitForTimeout(1500);
  await dh.evaluate(() => { const g = document.getElementById('g-date'); g.value = '2026-12-09'; g.dispatchEvent(new Event('change')); });
  await p.waitForTimeout(6000); await dh.evaluate(() => { document.querySelectorAll('img.gh-ph').forEach(x => { x.loading = 'eager'; }); const i = document.querySelector('img.gh-ph'); if (i) i.scrollIntoView(); }); await p.waitForTimeout(2000); await dh.evaluate(() => { const i = document.querySelector('img.gh-ph'); if (i) i.scrollIntoView(); document.querySelectorAll('img.gh-ph').forEach(x => x.loading = 'eager'); }); await p.waitForTimeout(2000);
  const r = await dh.evaluate(() => [document.querySelectorAll('img.gh-ph').length, [...document.querySelectorAll('.gh-phs .muted')].map(x => x.textContent).join(' ').slice(0, 120), [...document.querySelectorAll('img.gh-ph')].filter(i => i.complete && i.naturalWidth > 0).length]);
  console.log('ảnh hiện:', r[0], '| ảnh tải xong:', r[2], '| còn chờ:', r[1]);
  await p.screenshot({ path: path.join(OUT, 'anh-dh.png') });
  console.log('lỗi:', JSON.stringify(errs));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
