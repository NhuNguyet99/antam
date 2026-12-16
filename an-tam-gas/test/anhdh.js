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
// gói ảnh cũ (cùng mã tệp như trên Drive thật)
const ANH = process.env.ANH_DIR, IDS = ['1ZlJQfxb2HdVHJVXlCTQr81gHyCQQpUxk', '1EbU8guW7SlFxV9UFHoZl9Go45FBjhKqd', '1tUIMVCNBNs9xMV6_qz1QeZ01OimZ6uSF', '1BS7U-gK9UDlg5KkyQIsh5pWrTWWvEBHt', '11yL7hlnMHvNsS01P3jWsj5f7-yGUtBWQ'];
if (ANH) IDS.forEach((fid, i) => { const k = g.addFile(FOLDER, 'antam-anh-cu-' + (i + 1) + '.json', fs.readFileSync(path.join(ANH, 'antam-anh-cu-' + (i + 1) + '.json')), 'application/json'); g.files[fid] = g.files[k]; delete g.files[k]; });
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
  p.on('console', m => { if (/ảnh giao hàng cũ|chép ảnh cũ/.test(m.text())) console.log('trang:', m.text()); });
  p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await p.goto('https://t.test/'); await p.fill('#u', 'chu'); await p.fill('#pw', pass); await p.click('#login button');
  await p.waitForSelector('#app'); await p.waitForTimeout(9000);
  let dh = null; for (const f of p.frames()) { try { if (await f.evaluate(() => !!document.querySelector('#tabs button[data-v="gh"]'))) dh = f; } catch (e) {} }
  if (!dh) throw new Error('không thấy khung Đóng hàng');
  const DAY = process.env.DAY || '2026-12-09';
  if (ANH) await p.waitForTimeout(45000);
  await dh.evaluate(() => document.querySelector('#tabs button[data-v="gh"]').click());
  await p.waitForTimeout(1500);
  await dh.evaluate(DAY_ => { const g = document.getElementById('g-date'); g.value = DAY_; g.dispatchEvent(new Event('change')); }, DAY);
  await p.waitForTimeout(6000); await dh.evaluate(() => { document.querySelectorAll('img.gh-ph').forEach(x => { x.loading = 'eager'; }); const i = document.querySelector('img.gh-ph'); if (i) i.scrollIntoView(); }); await p.waitForTimeout(2000); await dh.evaluate(() => { const i = document.querySelector('img.gh-ph'); if (i) i.scrollIntoView(); document.querySelectorAll('img.gh-ph').forEach(x => x.loading = 'eager'); }); await p.waitForTimeout(2000);
  const r = await dh.evaluate(() => [document.querySelectorAll('img.gh-ph').length, [...document.querySelectorAll('.gh-phs .muted')].reduce((a, x) => a + (+(/(\d+) ảnh/.exec(x.textContent) || [0, 0])[1]), 0), [...document.querySelectorAll('img.gh-ph')].filter(i => i.complete && i.naturalWidth > 0).length]);
  for (let t = 0; t < 12; t++) { await p.waitForTimeout(5000); console.log('sau', (t + 1) * 5, 'giây: ảnh', await dh.evaluate(() => document.querySelectorAll('img.gh-ph').length)); }
  const dbg = await dh.evaluate(async DAY_ => { const db = await claude.use('db'); const g = (await db.doc('kho/TP/giao/' + DAY_).get()).data().d || {}; const out = [];
    for (const [k, x] of Object.entries(g)) for (const r of (x && x.photos) || []) { if (!r.startsWith('a:')) continue; const s = await db.doc('kho/TP/anh/c' + r.slice(2)).get(); out.push(k + ':' + (s.exists ? 'có' : 'THIẾU')); }
    return out.join(' '); }, DAY);
  console.log('ảnh a: trong dữ liệu:', dbg);
  console.log('ảnh hiện:', r[0], '| ảnh tải xong:', r[2], '| còn chờ:', r[1]);
  await p.screenshot({ path: path.join(OUT, 'anh-dh.png') });
  console.log('lỗi:', JSON.stringify(errs));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
