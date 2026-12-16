// Có bản trang mới trên Drive: trang đang mở hiện thông báo tải lại.
// node test/banmoi.js EXP_DIR
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const { load } = require('./gas-sim');
const EXP = process.argv[2];
function walk(dir, base = dir, out = {}) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p, base, out);
    else if (f.endsWith('.json')) out[path.relative(base, p).slice(0, -5).split(path.sep).join('/')] = JSON.parse(fs.readFileSync(p, 'utf8'));
  }
  return out;
}
const FOLDER = (/const FOLDER_ID = '([^']+)'/.exec(fs.readFileSync(path.join(__dirname, '..', 'out', 'Code.gs'), 'utf8')) || [])[1];
const g = load(path.join(__dirname, '..', 'out', 'Code.gs'), FOLDER);
const data = walk(EXP);
g.addFile(FOLDER, 'antam-import.json', JSON.stringify(data), 'application/json');
g.addFile(FOLDER, 'an-tam-page.html', fs.readFileSync(path.join(__dirname, '..', 'out', 'an-tam-page.html')), 'text/html');
g.api.caiDat();
const pass = /mật khẩu\s+(\S+)/.exec(g.logs.join('\n'))[1];
const html = g.api.doGet().getContent();
const BRIDGE = `<script>window.google = { script: { run: (function mk(ok, no) { return new Proxy({}, { get: function (t, fn) {
  if (fn === 'withSuccessHandler') return function (f) { return mk(f, no); };
  if (fn === 'withFailureHandler') return function (f) { return mk(ok, f); };
  return function () { var a = Array.prototype.slice.call(arguments); window.__gas(fn, JSON.stringify(a)).then(function (r) { r = JSON.parse(r); setTimeout(function () { if (r.err) no && no(new Error(r.err)); else ok && ok(r.v); }, 30); }); };
} }); })() } };</script>`;
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1200, height: 760 } });
  await ctx.exposeFunction('__gas', (fn, a) => { try { return JSON.stringify({ v: g.api[fn](...JSON.parse(a)) }); } catch (e) { return JSON.stringify({ err: e.message }); } });
  await ctx.route(/^https?:\/\/(?!t\.test\/)/, r => r.abort());
  await ctx.route('https://t.test/**', r => r.fulfill({ body: BRIDGE + html, contentType: 'text/html; charset=utf-8' }));
  await ctx.addInitScript(() => { try { localStorage.setItem('antam.app', 'kho'); } catch (e) {} });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('pe: ' + e.message.slice(0, 160)));
  await p.goto('https://t.test/');
  await p.fill('#u', 'chu'); await p.fill('#pw', pass); await p.click('#login button');
  await p.waitForSelector('#app', { timeout: 90000 }).catch(async e => { console.log('login?', (await p.evaluate(() => document.body.innerText.slice(0, 300))).replace(/\s+/g, ' ')); throw e; });
  await p.waitForTimeout(6000);
  await p.waitForTimeout(2000);
  const top = p.frames().find(f => f !== p.mainFrame() && f.parentFrame() === p.mainFrame());
  console.log('trước:', await top.evaluate(() => !!document.getElementById('ban-moi')));
  g.addFile(FOLDER, 'an-tam-page.html', Buffer.concat([fs.readFileSync(path.join(__dirname, '..', 'out', 'an-tam-page.html')), Buffer.from('<!-- moi -->')]), 'text/html');
  try { g.G.CacheService.getScriptCache().remove('pageId'); } catch (e) { console.log('cache', e.message); }
  await top.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await p.waitForTimeout(2500);
  console.log('sau:', await top.evaluate(() => (document.getElementById('ban-moi') || {}).innerText || ''));
  console.log('lỗi', errs);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
