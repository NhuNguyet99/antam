// Google Sheets lỗi tạm: thay đổi được giữ (kể cả khi tải lại trang) và tự lưu khi hết lỗi.
// node test/luulai.js EXP_DIR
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
  // Google Sheets lỗi tạm khi ghi ngày 17/12 → trang giữ thay đổi, tải lại trang giữa chừng vẫn không mất, hết lỗi thì tự lưu
  const ow = g.api.write; let chan = true, lan = 0;
  g.api.write = (tok, ops) => { if (!chan) return ow(tok, ops); const o = JSON.parse(ops); const res = o.map(x => /days\/2026-12-17/.test(x[1]) ? (lan++, { err: 'Service Spreadsheets timed out (giả lập)', code: 'retry' }) : null);
    const ok = o.filter((x, i) => !res[i]); const r = ok.length ? JSON.parse(ow(tok, JSON.stringify(ok))) : { rev: 0, res: [] }; let j = 0; return JSON.stringify({ rev: r.rev, res: res.map(x => x || r.res[j++]) }); };
  const L = await open('kho');
  const src = data['kho/TP/days/2026-12-15'].v, ids = Object.keys(src).slice(0, 3);
  const day = { date: '2026-12-17', v: Object.fromEntries(ids.map((k, i) => [k + 'x', Object.assign({}, src[k], { date: '2026-12-17', no: 'PXK-1712-0' + (i + 1) })])) };
  await L.evaluate(async d => { const db = await claude.use('db'); await db.doc('kho/TP/days/2026-12-17').set(d); }, day);
  await L.waitForTimeout(5000);
  const tok = await L.evaluate(() => localStorage.getItem('antam.gas.token'));
  const srv = () => { const all = {}; let nx = 0; do { const r = JSON.parse(g.api.boot(tok, nx)); Object.assign(all, r.docs); nx = r.next; } while (nx); return all['kho/TP/days/2026-12-17']; };
  console.log('đang lỗi: máy chủ có 17/12:', !!srv(), '· đã thử', lan, 'lần · thanh báo:', await L.evaluate(() => { const b = document.getElementById('bar'); return b && !b.hidden ? b.textContent : ''; }));
  // tải lại trang khi chưa lưu được (bỏ qua hộp hỏi rời trang)
  L.on('dialog', d => d.accept().catch(() => {}));
  await L.reload(); await L.waitForTimeout(8000);
  console.log('sau F5 (vẫn lỗi): máy chủ có 17/12:', !!srv(), '· đã thử', lan, 'lần');
  chan = false;
  await L.waitForTimeout(35000);
  const s2 = srv();
  console.log('hết lỗi: máy chủ có', s2 ? Object.values(s2.v).map(x => x.no) : null, '· thanh báo:', await L.evaluate(() => { const b = document.getElementById('bar'); return b && !b.hidden ? b.textContent : '(ẩn)'; }));
  // máy khác thấy
  const U = await open('kho');
  console.log('máy khác thấy 17/12:', await U.evaluate(async () => { const db = await claude.use('db'); const s = await db.doc('kho/TP/days/2026-12-17').get(); return s.exists ? Object.keys(s.data().v).length : 0; }));
  console.log('lỗi', errs);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
