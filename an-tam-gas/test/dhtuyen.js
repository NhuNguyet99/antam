// Đổi tuyến ở Đóng hàng → bảng Phân tuyến của Kho tự cập nhật.
// node test/dhtuyen.js EXP_DIR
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
  async function open(app) {
    const ctx = await b.newContext({ viewport: { width: 1400, height: 800 } });
    await ctx.exposeFunction('__gas', (fn, a) => { try { return JSON.stringify({ v: g.api[fn](...JSON.parse(a)) }); } catch (e) { return JSON.stringify({ err: e.message }); } });
    await ctx.route(/^https?:\/\/(?!t\.test\/)/, r => r.abort());
    await ctx.route('https://t.test/**', r => r.fulfill({ body: BRIDGE + html, contentType: 'text/html; charset=utf-8' }));
    await ctx.addInitScript(k => { try { localStorage.setItem('antam.app', k); } catch (e) {} }, app);
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(app + ' pe: ' + e.message.slice(0, 160)));
    await p.goto('https://t.test/');
    await p.fill('#u', 'chu'); await p.fill('#pw', pass); await p.click('#login button');
    await p.waitForSelector('#app', { timeout: 90000 });
    await p.waitForTimeout(6000);
    return p;
  }
  const DAY = '2026-12-14', DOC = 'rt-2026-12-14-dong-hang2026-12-14';
  const A = await open('kho');
  const B = await open('dh');
  let dh = null; for (const f of B.frames()) { try { if (await f.evaluate(() => !!document.querySelector('#tabs button[data-v="don"]'))) dh = f; } catch (e) {} }
  await dh.evaluate(() => document.querySelector('#tabs button[data-v="don"]').click());
  await B.waitForTimeout(1500);
  await dh.evaluate(d => { const g = document.getElementById('d-date'); g.value = d; g.dispatchEvent(new Event('change')); }, DAY);
  await B.waitForTimeout(5000);
  const pick = await dh.evaluate(() => {
    const sel = [...document.querySelectorAll('select.rt-sel')].find(s => !s.disabled && s.closest('tr'));
    if (!sel) return null;
    const tr = sel.closest('tr'), cur = sel.value || '', opt = [...sel.options].map(o => o.value).find(v => v && v !== cur);
    sel.value = opt; sel.dispatchEvent(new Event('change'));
    return { crm: (tr.querySelector('.s-crm') || {}).innerText || '', from: cur, to: opt };
  });
  console.log('đổi tuyến ở Đóng hàng:', pick);
  const rowOf = async () => A.evaluate(async ([id, crm]) => { const db = await claude.use('db'); const s = await db.doc('kho/TP/docs/' + id).get(); const r = (s.data().data.rows || []).find(x => String(x.crm).trim() === String(crm).trim()); return r ? r.route + ' (' + r.src + ')' : 'không thấy'; }, [DOC, pick.crm]);
  console.log('Kho trước:', await rowOf());
  for (let t = 1; t <= 8; t++) { await A.waitForTimeout(5000); const r = await rowOf(); console.log('sau', t * 5, 'giây:', r); if (r.startsWith(pick.to + ' ')) break; }
  const lg = await A.evaluate(async () => { const db = await claude.use('db'); const d = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); const s = await db.doc('log/' + d).get(); return Object.values((s.exists && s.data().e) || {}).filter(e => /routing 2026-12-14/.test(e.target)).map(e => e.who + ' | ' + e.action); });
  console.log('lịch sử:', lg);
  console.log('lỗi', errs);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
