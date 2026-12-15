// thử in phiếu Quỹ tiền mặt: node test/inquy.js EXP_DIR OUT_DIR
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const { load } = require('./gas-sim');
const ROOT = path.join(__dirname, '..'), [EXP, OUT] = process.argv.slice(2);
function walk(dir, base = dir, out = {}) { for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); if (fs.statSync(p).isDirectory()) walk(p, base, out); else if (f.endsWith('.json')) out[path.relative(base, p).slice(0, -5).split(path.sep).join('/')] = JSON.parse(fs.readFileSync(p, 'utf8')); } return out; }
const FOLDER = 'FOLDERQ1', g = load(path.join(ROOT, 'out', 'Code.gs'), FOLDER);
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
  await ctx.addInitScript(() => { try { localStorage.setItem('antam.app', 'quy'); } catch (e) {} });
  const p = await ctx.newPage();
  p.on('dialog', d => { console.log('hỏi:', d.message()); d.accept(); });
  p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await p.goto('https://t.test/'); await p.fill('#u', 'chu'); await p.fill('#pw', pass); await p.click('#login button');
  await p.waitForSelector('#app'); await p.waitForTimeout(9000);
  const shell = p.frames().find(f => f.parentFrame() === p.mainFrame());
  const q = p.frames().find(f => f.parentFrame() === shell && f.url() === 'about:srcdoc' && 0) || null;
  let quy = null; for (const f of p.frames()) { try { if (await f.evaluate(() => !!document.getElementById('f-in') || !!document.querySelector('#tabs'))) { if (await f.evaluate(() => typeof printVouchers === 'function' || !!document.querySelector('.brand'))) quy = f; } } catch (e) {} }
  // tới sổ quỹ, tìm khoảng có phiếu
  await quy.evaluate(() => { location.hash = '#so-quy'; });
  await p.waitForTimeout(2500);
  await quy.evaluate(() => { const a = document.getElementById('f-from'); if (a) { a.value = '2026-01-01'; a.dispatchEvent(new Event('change')); } });
  await p.waitForTimeout(2500);
  await quy.evaluate(() => { window.__printed = 0; window.print = () => { window.__printed++; dispatchEvent(new Event('beforeprint')); window.__pa = document.getElementById('print-area').innerText; setTimeout(() => dispatchEvent(new Event('afterprint')), 300); }; });
  const n = await quy.evaluate(() => { const b = document.getElementById('f-in'); if (!b) return 'không có nút'; b.click(); const sel = document.getElementById('pr-kho'); const o = sel ? [...sel.options].map(x => x.textContent).join(' / ') : 'không có hộp chọn'; document.getElementById('pr-go').click(); return o; });
  await p.waitForTimeout(800);
  const r = await quy.evaluate(() => [window.__printed, (window.__pa || '').slice(0, 300), (window.__pa || '').split('PHIẾU').length - 1, document.body.classList.contains('printing')]);
  console.log('nút In các phiếu:', n, '| gọi in:', r[0], '| số phiếu:', r[2], '| còn chế độ in:', r[3]);
  console.log(r[1].replace(/\s+/g, ' '));
  // xem 1 phiếu → In phiếu (trình duyệt chặn in: còn bản in chờ Ctrl+P)
  await quy.evaluate(() => { window.print = () => {}; const row = document.querySelector('tbody tr[data-id], tbody tr.clickable, tbody tr[data-p]'); if (row) row.click(); });
  await p.waitForTimeout(800);
  const one = await quy.evaluate(() => { const b = document.getElementById('pv-in'); if (!b) return 'không có nút In phiếu'; b.click(); return 'ok'; });
  await p.waitForTimeout(600);
  console.log('hộp xem trước:', await quy.evaluate(() => { const d = document.querySelector('.dlg'); return d ? d.querySelector('h2').textContent + ' | tải file: ' + !!document.getElementById('pr-file') + ' | phiếu trong xem trước: ' + d.querySelectorAll('.paper .vc').length : 'không có'; }));
  await p.screenshot({ path: path.join(OUT, 'in-quy-xemtruoc.png') });
  console.log('xem phiếu › In phiếu:', one, '| bản in chờ Ctrl+P:', await quy.evaluate(() => document.body.classList.contains('printing') && (document.getElementById('print-area').innerText.match(/PHIẾU (THU|CHI)/g) || []).join(',')));
  // Ctrl+P ở trang gộp: vùng in được chép ra
  await shell.evaluate(() => dispatchEvent(new Event('beforeprint')));
  console.log('trang gộp chép bản in:', await shell.evaluate(() => !!document.getElementById('hop-print') && (document.getElementById('hop-print').textContent.match(/PHIẾU (THU|CHI)/g) || []).join(',')));
  await shell.emulateMedia ? 0 : 0;
  await quy.evaluate(() => document.querySelector('.dlg [data-x]').click());
  console.log('đóng hộp → xoá bản in:', await quy.evaluate(() => !document.body.classList.contains('printing')));
  await p.emulateMedia({ media: 'print' }); await p.screenshot({ path: path.join(OUT, 'in-quy.png') });
  console.log('lỗi:', JSON.stringify(errs));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
