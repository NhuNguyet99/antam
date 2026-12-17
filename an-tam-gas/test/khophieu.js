// Kho trên Apps Script: danh sách phiếu ngày cũ hiện đủ, phiếu mới lập hôm nay hiện ngay.
// node test/khophieu.js EXP_DIR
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
  let K = null;
  for (const f of p.frames()) { try { if (await f.evaluate(() => !!document.querySelector('a[href="#/phieu"]'))) { K = f; break; } } catch (e) {} }
  console.log('khung kho', !!K);
  async function count(d) {
    await K.evaluate(() => document.querySelector('a[href="#/phieu"]').click());
    await K.waitForSelector('#v-from');
    await K.evaluate(d => { for (const id of ['#v-from', '#v-to']) { const e = document.querySelector(id); e.value = d; e.dispatchEvent(new Event('change', { bubbles: true })); } }, d);
    await p.waitForTimeout(1500);
    return K.evaluate(() => [...document.querySelectorAll('#v-list tr[data-id] td:nth-child(3)')].map(t => t.innerText.trim()).concat(document.querySelector('#v-list').innerText.includes('Không có phiếu') ? ['(trống)'] : []));
  }
  // máy còn nhớ khoảng ngày cũ (16/12–16/12, lưu từ hôm trước): mở lại Danh sách phiếu phải về mặc định đến hôm nay
  await K.evaluate(() => localStorage.setItem('voucherFilter', JSON.stringify({ from: '2026-12-16', to: '2026-12-16', type: '', q: '' })));
  await K.evaluate(() => document.querySelector('a[href="#/phieu"]').click());
  await K.waitForSelector('#v-from'); await p.waitForTimeout(800);
  console.log('khoảng ngày khi mở lại:', await K.evaluate(() => [document.querySelector('#v-from').value, document.querySelector('#v-to').value]));
  console.log('15/12:', (await count('2026-12-15')).length);
  console.log('16/12 trước:', await count('2026-12-16'));
  const src = data['kho/TP/days/2026-12-15'].v, k0 = Object.keys(src)[0];
  const v = Object.assign({}, src[k0], { date: '2026-12-16', no: 'PXK-1612-01-HM' });
  await p.evaluate(async v => { const db = await claude.use('db'); await db.doc('kho/TP/days/2026-12-16').set({ date: '2026-12-16', v: { vthu1612: v } }); }, v);
  await p.waitForTimeout(4000);
  console.log('16/12 sau:', await count('2026-12-16'));
  // đơn Đóng hàng gửi lại (dấu mới): máy đang mở kho tự cập nhật phân tuyến → lịch sử ghi là tự động
  const ko = Object.assign({}, data['khoout/2026-12-14'], { stamp: '2026-12-16 09:00 thu' });
  await p.evaluate(async ko => { const db = await claude.use('db'); await db.doc('khoout/2026-12-14').set(ko); }, ko);
  await p.waitForTimeout(40000);
  const tok = await p.evaluate(() => localStorage.getItem('antam.gas.token'));
  const all = {}; let nx = 0; do { const r = JSON.parse(g.api.boot(tok, nx)); Object.assign(all, r.docs); nx = r.next; } while (nx);
  console.log('máy chủ có kho/TP/days/2026-12-16:', !!all['kho/TP/days/2026-12-16']);
  const lg = await p.evaluate(async () => { const db = await claude.use('db'); const s = await db.doc('log/' + new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)).get(); return Object.values((s.exists && s.data().e) || {}).filter(e => /routing/.test(e.target)).map(e => e.who + ' | ' + e.action + ' | ' + e.detail); });
  console.log('dhdone 14/12:', JSON.stringify(((all['dhdone/index'] || {}).s || {})['2026-12-14']));
  console.log('lịch sử phân tuyến:', lg);
  console.log('lỗi', errs);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
