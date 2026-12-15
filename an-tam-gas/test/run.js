// Chạy thử bản Apps Script: node test/run.js [import.json] [OUT_DIR]
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const { load } = require('./gas-sim');
const ROOT = path.join(__dirname, '..'), OUT = process.argv[3] || '/tmp';
const FOLDER = (/const FOLDER_ID = '([^']+)'/.exec(fs.readFileSync(path.join(ROOT, 'out', 'Code.gs'), 'utf8')) || [])[1];
const g = load(path.join(ROOT, 'out', 'Code.gs'), FOLDER);
g.addFile(FOLDER, 'an-tam-page.html', fs.readFileSync(path.join(ROOT, 'out', 'an-tam-page.html')), 'text/html');
const imp = process.argv[2] && !fs.statSync(process.argv[2]).isDirectory() ? fs.readFileSync(process.argv[2]) : JSON.stringify({ 'khoout/index': { s: {} }, 'config/settings': { a: 1 }, 'kho/TP/anh/a1': { data: 'x'.repeat(120000) } });
// một tệp, hoặc một thư mục chứa các phần antam-import-<đợt>-<k>of<n>.json.gz (thêm một tệp cũ để kiểm tra chọn đúng đợt)
if (process.argv[2] && fs.statSync(process.argv[2]).isDirectory()) {
  g.addFile(FOLDER, 'antam-import.json', JSON.stringify({ 'cu/x': { cu: 1 } }), 'application/json');
  fs.readdirSync(process.argv[2]).sort().forEach(f => g.addFile(FOLDER, f, fs.readFileSync(path.join(process.argv[2], f)), 'application/gzip'));
} else g.addFile(FOLDER, 'antam-import.json', imp, 'application/json');
g.api.caiDat();
console.log(g.logs.join('\n'));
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
  async function open(user, pw, app, w) {
    const ctx = await b.newContext({ viewport: { width: w || 1200, height: 760 } });
    await ctx.exposeFunction('__gas', (fn, a) => { try { return JSON.stringify({ v: g.api[fn](...JSON.parse(a)) }); } catch (e) { return JSON.stringify({ err: e.message }); } });
    await ctx.route(/^https?:\/\/(?!t\.test\/)/, r => r.abort());
    await ctx.route('https://t.test/**', r => r.fulfill({ body: BRIDGE + html, contentType: 'text/html; charset=utf-8' }));
    if (app) await ctx.addInitScript(k => { try { localStorage.setItem('antam.app', k); } catch (e) {} }, app);
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(user + ' pe: ' + e.message.slice(0, 160)));
    p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|net::|Failed to load/.test(m.text())) errs.push(user + ' ce: ' + m.text().slice(0, 160)); });
    await p.goto('https://t.test/');
    await p.fill('#u', user); await p.fill('#pw', pw); await p.click('#login button');
    await p.waitForSelector('#app', { timeout: 20000 });
    await p.waitForTimeout(4500);
    return { ctx, p };
  }
  // 1) chủ trang đăng nhập, mở Kho
  const A = await open('chu', pass, 'kho');
  const fr = A.p.frames();
  console.log('frames', fr.length, await A.p.title());
  const kho = fr.find(f => /Kho An Tâm/.test(f.url() + '') || false) || fr[fr.length - 1];
  console.log('kho text:', (await kho.evaluate(() => document.body.innerText.slice(0, 90))).replace(/\s+/g, ' '));
  await A.p.screenshot({ path: OUT + '/gas-kho.png' });
  // 2) ghi qua kho dữ liệu, xem máy chủ
  await A.p.evaluate(async () => { const db = await claude.use('db'); await db.doc('notice/t1').set({ msg: 'xin chào', date: '2026-12-07' }); await db.doc('config/settings').update({ b: { c: 2 } }); });
  await A.p.waitForTimeout(1500);
  const tok0 = await A.p.evaluate(() => localStorage.getItem('antam.gas.token'));
  const all = {}; let nx = 0, nparts = 0; do { const r = JSON.parse(g.api.boot(tok0, nx)); Object.assign(all, r.docs); nx = r.next; nparts++; } while (nx);
  console.log('server: docs', Object.keys(all).length, 'parts', nparts, 'notice/t1', JSON.stringify(all['notice/t1']), 'config.b', JSON.stringify((all['config/settings'] || {}).b));
  const lz = await A.p.evaluate(async () => { const db = await claude.use('db'); await db.doc('kho/TP/anh/zz').set({ data: 'x'.repeat(120000) }); await new Promise(r => setTimeout(r, 1200)); const s = await db.doc('kho/TP/anh/zz').get();
    const lg = await db.collection('log').where('date', '>=', '2026-12-06').get(); let e = ''; try { await db.doc('nope/x').update({ a: 1 }); } catch (x) { e = x.code; } return [s.exists, (s.data().data || '').length, lg.size, e]; });
  console.log('lazy anh/log', lz);
  // 2b) tải lại trang: dùng bản sao trong trình duyệt + phần thay đổi
  let t0 = Date.now(); let calls = 0; const orig = g.api.boot; g.api.boot = (...a) => { calls++; return orig(...a); };
  await A.p.reload(); await A.p.waitForSelector('#app', { timeout: 30000 });
  console.log('reload', Date.now() - t0, 'ms, boot calls', calls, 'notice/t1 còn:', await A.p.evaluate(async () => !!(await (await claude.use('db')).doc('notice/t1').get()).exists));
  g.api.boot = orig; await A.p.waitForTimeout(3000);
  // 3) tạo tài khoản nhân viên, đăng nhập máy khác, thấy thay đổi của nhau
  const tok = await A.p.evaluate(() => localStorage.getItem('antam.gas.token'));
  g.api.accounts(tok, { a: 'add', name: 'nv1', pass: 'abcd', role: 'user', label: 'Nhân viên 1' });
  const B = await open('nv1', 'abcd', 'dh');
  console.log('B title', await B.p.title());
  const seen = await B.p.evaluate(async () => { const db = await claude.use('db'); return (await db.doc('notice/t1').get()).data(); });
  console.log('B thấy notice', JSON.stringify(seen));
  await B.p.evaluate(async () => { const db = await claude.use('db'); window.__got = []; db.doc('notice/t2').onSnapshot(s => window.__got.push(s.exists && s.data().msg)); });
  await A.p.evaluate(async () => { const db = await claude.use('db'); await db.doc('notice/t2').set({ msg: 'từ A' }); });
  await B.p.waitForTimeout(9000);
  console.log('B nhận realtime', await B.p.evaluate(() => JSON.stringify(window.__got)));
  // nhân viên không ghi được mục chỉ chủ trang
  const den = await B.p.evaluate(async () => { const db = await claude.use('db'); try { await db.doc('apps/kt/settings/app').set({ x: 1 }); return 'ok?'; } catch (e) { return e.code; } });
  await B.p.waitForTimeout(1200);
  console.log('nv ghi apps/kt/settings →', den, 'server:', JSON.stringify(JSON.parse(g.api.boot(tok)).docs['apps/kt/settings/app']));
  // 4) tất cả phân hệ mở được
  for (const k of ['dh', 'kt', 'quy', 'giao', 'truc']) {
    await A.p.evaluate(k => { const f = document.getElementById('app').contentWindow; f.hopOpen(k); }, k);
    await A.p.waitForTimeout(3500);
    const t = await A.p.evaluate(() => document.getElementById('app').contentDocument.title);
    console.log('mở', k, '→', t);
  }
  await A.p.evaluate(() => { document.getElementById('app').contentWindow.document.getElementById('hop-gas-tk').click(); });
  await A.p.waitForTimeout(800);
  await A.p.screenshot({ path: OUT + '/gas-tk.png' });
  console.log('errors', JSON.stringify(errs.slice(0, 12), null, 1));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
