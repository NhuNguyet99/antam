// 2 máy mở An Tâm: máy A ghi → máy B thấy sau bao lâu. node test/haimay.js EXP_DIR
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const { load } = require('./gas-sim');
const ROOT = path.join(__dirname, '..'), [EXP] = process.argv.slice(2);
function walk(dir, base = dir, out = {}) { for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); if (fs.statSync(p).isDirectory()) walk(p, base, out); else if (f.endsWith('.json')) out[path.relative(base, p).slice(0, -5).split(path.sep).join('/')] = JSON.parse(fs.readFileSync(p, 'utf8')); } return out; }
const FOLDER = 'FOLDERH2', g = load(path.join(ROOT, 'out', 'Code.gs'), FOLDER);
g.addFile(FOLDER, 'an-tam-page.html', fs.readFileSync(path.join(ROOT, 'out', 'an-tam-page.html')), 'text/html');
g.addFile(FOLDER, 'antam-import.json', JSON.stringify(walk(EXP)), 'application/json');
g.api.caiDat();
const pass = /mật khẩu\s+(\S+)/.exec(g.logs.join('\n'))[1], html = g.api.doGet().getContent();
let polls = 0;
const BRIDGE = `<script>window.google = { script: { run: (function mk(ok, no) { return new Proxy({}, { get: function (t, fn) {
  if (fn === 'withSuccessHandler') return function (f) { return mk(f, no); };
  if (fn === 'withFailureHandler') return function (f) { return mk(ok, f); };
  return function () { var a = Array.prototype.slice.call(arguments); window.__gas(fn, JSON.stringify(a)).then(function (r) { r = JSON.parse(r); setTimeout(function () { if (r.err) no && no(new Error(r.err)); else ok && ok(r.v); }, 30); }); };
} }); })() } };</script>`;
(async () => {
  const b = await chromium.launch(), errs = [];
  const open = async () => {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 800 } });
    await ctx.exposeFunction('__gas', (fn, a) => { if (fn === 'poll') polls++; try { return JSON.stringify({ v: g.api[fn](...JSON.parse(a)) }); } catch (e) { return JSON.stringify({ err: e.message }); } });
    await ctx.route(/^https?:\/\/(?!t\.test\/)/, r => r.abort());
    await ctx.route('https://t.test/**', r => r.fulfill({ body: BRIDGE + html, contentType: 'text/html; charset=utf-8' }));
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
    await p.goto('https://t.test/'); await p.fill('#u', 'chu'); await p.fill('#pw', pass); await p.click('#login button');
    await p.waitForSelector('#app'); return p;
  };
  const A = await open(), B = await open();
  await A.waitForTimeout(4000);
  await B.evaluate(() => claude.use('db').then(db => { window.__seen = 0; db.doc('thu/haimay').onSnapshot(s => { if (s.exists) window.__seen = Date.now(); }); }));
  const res = [];
  for (let i = 0; i < 3; i++) {
    const t = await A.evaluate(i => claude.use('db').then(db => { const t = Date.now(); db.doc('thu/haimay').set({ i, t }); return t; }), i);
    await B.waitForFunction(i => window.__seen && claude && true, i, { timeout: 20000 });
    await B.waitForFunction(() => window.__seen, null, { timeout: 20000 });
    const seen = await B.evaluate(() => window.__seen); res.push(seen - t);
    await B.evaluate(() => { window.__seen = 0; }); await A.waitForTimeout(1500);
  }
  console.log('máy B thấy thay đổi của máy A sau (ms):', res.join(', '), '| số lượt hỏi:', polls, '| lỗi:', JSON.stringify(errs));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
