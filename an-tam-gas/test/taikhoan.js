// thử 1 tài khoản An Tâm + phân hệ được vào: node test/taikhoan.js EXP_DIR OUT_DIR
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const { load } = require('./gas-sim');
const ROOT = path.join(__dirname, '..'), [EXP, OUT] = process.argv.slice(2);
function walk(dir, base = dir, out = {}) {
  for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); if (fs.statSync(p).isDirectory()) walk(p, base, out); else if (f.endsWith('.json')) out[path.relative(base, p).slice(0, -5).split(path.sep).join('/')] = JSON.parse(fs.readFileSync(p, 'utf8')); }
  return out;
}
const FOLDER = 'FOLDERX1';
const g = load(path.join(ROOT, 'out', 'Code.gs'), FOLDER);
g.addFile(FOLDER, 'an-tam-page.html', fs.readFileSync(path.join(ROOT, 'out', 'an-tam-page.html')), 'text/html');
const data = walk(EXP);
// trang có sẵn tài khoản riêng ở Kho / Kế toán (phải không còn hỏi đăng nhập)
data['config/settings'].s.staff_accounts = { k1: { user: 'kho1', name: 'Kho 1', pw: 'x', salt: 'y', active: true } };
data['apps/kt/auth/accounts'] = { a: { n1: { user: 'kt1', name: 'KT 1', pw: 'x', salt: 'y' } } };
g.addFile(FOLDER, 'antam-import.json', JSON.stringify(data), 'application/json');
g.api.caiDat();
const pass = /mật khẩu\s+(\S+)/.exec(g.logs.join('\n'))[1];
const tok = JSON.parse(JSON.stringify(g.api.login('chu', pass))).token;
g.api.accounts(tok, { a: 'add', name: 'nv1', pass: 'abcd', role: 'user', label: 'Nhân viên Một', apps: { dh: 'nv', kt: 'nv' } });
g.api.accounts(tok, { a: 'add', name: 'nv2', pass: 'abcd', role: 'user', label: 'Thủ kho Hai', apps: { kho: 'ql', quy: 'nv', cc: 'nv' } });
g.api.accounts(tok, { a: 'add', name: 'nv3', pass: 'abcd', role: 'user', label: 'Chưa quyền' });
console.log(JSON.stringify(g.api.accounts(tok, { a: 'list' }).map(u => [u.name, u.apps])));
const html = g.api.doGet().getContent();
const BRIDGE = `<script>window.google = { script: { run: (function mk(ok, no) { return new Proxy({}, { get: function (t, fn) {
  if (fn === 'withSuccessHandler') return function (f) { return mk(f, no); };
  if (fn === 'withFailureHandler') return function (f) { return mk(ok, f); };
  return function () { var a = Array.prototype.slice.call(arguments); window.__gas(fn, JSON.stringify(a)).then(function (r) { r = JSON.parse(r); setTimeout(function () { if (r.err) no && no(new Error(r.err)); else ok && ok(r.v); }, 30); }); };
} }); })() } };</script>`;
(async () => {
  const b = await chromium.launch(), errs = [];
  async function open(user, pw, app) {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 760 } });
    await ctx.exposeFunction('__gas', (fn, a) => { try { return JSON.stringify({ v: g.api[fn](...JSON.parse(a)) }); } catch (e) { return JSON.stringify({ err: e.message }); } });
    await ctx.route(/^https?:\/\/(?!t\.test\/)/, r => r.abort());
    await ctx.route('https://t.test/**', r => r.fulfill({ body: BRIDGE + html, contentType: 'text/html; charset=utf-8' }));
    if (app) await ctx.addInitScript(k => { try { localStorage.setItem('antam.app', k); } catch (e) {} }, app);
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(user + ' pe: ' + e.message.slice(0, 160)));
    await p.goto('https://t.test/');
    await p.fill('#u', user); await p.fill('#pw', pw); await p.click('#login button');
    await p.waitForSelector('#app', { timeout: 30000 });
    await p.waitForTimeout(5000);
    return p;
  }
  const shell = p => p.frames().find(f => f.parentFrame() === p.mainFrame());
  const vis = p => shell(p).evaluate(() => Array.from(document.querySelectorAll('#hop-side [data-app]')).filter(b => !b.hidden).map(b => b.dataset.app).join(','));
  async function look(p, k, tag) {
    await shell(p).evaluate(k => window.hopOpen(k), k);
    await p.waitForTimeout(6000);
    const fs2 = p.frames().filter(f => f.parentFrame() === shell(p));
    const t = [];
    for (const f of fs2) { try { const x = await f.evaluate(() => [document.title, !!document.querySelector('#lg-form,#ng-form:not([hidden])') && !(document.getElementById('ng-gate') || {}).hidden, document.body.innerText.slice(0, 80)]); if (x[0] || x[2].trim()) t.push(x); } catch (e) { /* khung ẩn */ } }
    const last = t[t.length - 1] || [];
    console.log(tag, k, '→ tiêu đề:', last[0], '| còn ô đăng nhập riêng:', last[1], '|', String(last[2] || '').replace(/\s+/g, ' ').slice(0, 70));
    await p.screenshot({ path: path.join(OUT, `tk-${tag}-${k}.png`) });
  }
  if (process.env.CHI_CHU) { const p0 = await open('chu', pass); await p0.evaluate(() => window.antamGas.accounts()); await p0.waitForTimeout(800); await p0.evaluate(() => { const b = Array.from(document.querySelectorAll('#tk-list button')).find(x => x.textContent === 'Sửa' && x.closest('tr').textContent.includes('nv2')); b.click(); }); await p0.screenshot({ path: path.join(OUT, 'tk-quanly.png') }); await b.close(); return; }
  const p1 = await open('nv1', 'abcd');
  console.log('nv1 thấy:', await vis(p1));
  await look(p1, 'dh', 'nv1'); await look(p1, 'kt', 'nv1'); await look(p1, 'quy', 'nv1');
  const p2 = await open('nv2', 'abcd');
  console.log('nv2 thấy:', await vis(p2));
  await look(p2, 'kho', 'nv2'); await look(p2, 'quy', 'nv2');
  const p3 = await open('nv3', 'abcd');
  console.log('nv3 thấy:', await vis(p3), '|', (await shell(p3).evaluate(() => document.querySelector('#hop-pick .hint').textContent)).slice(0, 90));
  const p0 = await open('chu', pass);
  console.log('chu thấy:', await vis(p0));
  await p0.evaluate(() => window.antamGas.accounts()); await p0.waitForTimeout(800);
  await p0.evaluate(() => { const b = Array.from(document.querySelectorAll('#tk-list button')).find(x => x.textContent === 'Sửa' && x.closest('tr').textContent.includes('nv2')); b.click(); });
  await p0.screenshot({ path: path.join(OUT, 'tk-quanly.png') }); await p0.evaluate(() => { document.getElementById('tk').hidden = true; });
  // nv1 không ghi được Quỹ (không được vào)
  const den = await p1.evaluate(async () => { const db = await claude.use('db'); await db.doc('apps/quy/x/y').set({ a: 1 }); await new Promise(r => setTimeout(r, 2500)); return 1; });
  console.log('nv1 ghi apps/quy →', JSON.stringify(JSON.parse(g.api.lazyGet(tok, 'apps/quy/x/y'))), JSON.stringify(JSON.parse(g.api.boot(tok)).docs['apps/quy/x/y']));
  console.log('lỗi trang:', JSON.stringify(errs.slice(0, 10), null, 1));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
