// Máy chủ từng từ chối ghi: phiếu còn trên máy được tự gửi lại.
// node test/cuudl.js EXP_DIR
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
  // máy chủ từ chối ghi ngày 17/12 (giống lỗi Google Sheets) → máy L vẫn giữ phiếu trên máy
  const ow = g.api.write; let chan = true;
  g.api.write = (tok, ops) => { if (!chan) return ow(tok, ops); const o = JSON.parse(ops); const res = o.map(x => /days\/2026-12-17|log\//.test(x[1]) ? { err: 'Service Spreadsheets timed out (giả lập)', code: 'error' } : null);
    const ok = o.filter((x, i) => !res[i]); const r = ok.length ? JSON.parse(ow(tok, JSON.stringify(ok))) : { rev: 0, res: [] }; let j = 0; return JSON.stringify({ rev: r.rev, res: res.map(x => x || r.res[j++]) }); };
  const L = await open('kho');
  L.on('console', m => { if (/Cứu|cứu/.test(m.text())) console.log('L console:', m.text().slice(0, 300)); });
  const src = data['kho/TP/days/2026-12-15'].v, ids = Object.keys(src).slice(0, 3);
  const day = { date: '2026-12-17', v: Object.fromEntries(ids.map((k, i) => [k + 'x', Object.assign({}, src[k], { date: '2026-12-17', no: 'PXK-1712-0' + (i + 1) })])) };
  await L.evaluate(async d => { const db = await claude.use('db'); await db.doc('kho/TP/days/2026-12-17').set(d); }, day);
  await L.waitForTimeout(15000);
  const tok = await L.evaluate(() => localStorage.getItem('antam.gas.token'));
  const srv = () => { const all = {}; let nx = 0; do { const r = JSON.parse(g.api.boot(tok, nx)); Object.assign(all, r.docs); nx = r.next; } while (nx); return all['kho/TP/days/2026-12-17']; };
  console.log('máy chủ có 17/12 (đang lỗi):', !!srv());
  console.log('IDB trước F5 có 17/12:', await L.evaluate(() => new Promise(ok => { const rq = indexedDB.open('antam-gas', 1); rq.onsuccess = () => { const g = rq.result.transaction('c').objectStore('c').get('data'); g.onsuccess = () => ok(g.result ? [!!g.result.docs['kho/TP/days/2026-12-17'], g.result.rev, Object.keys(g.result.docs).length] : null); }; })));
  chan = false;
  // chị Loan F5: bản trên máy (IndexedDB) vẫn còn phiếu; sau 20 giây tự gửi lại
  // KY=1: hôm nay đã so đủ 1 lần → lượt này là lượt định kỳ (chỉ phiếu kho)
  if (process.env.KY) await L.evaluate(() => localStorage.setItem('antam.cuu.ngay', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)));
  await L.reload(); await L.waitForTimeout(3000);
  console.log('sau F5 đăng nhập sẵn:', await L.evaluate(() => !!document.getElementById('app')));
  console.log('IDB có 17/12:', await L.evaluate(() => new Promise(ok => { const rq = indexedDB.open('antam-gas', 1); rq.onsuccess = () => { const g = rq.result.transaction('c').objectStore('c').get('data'); g.onsuccess = () => ok(!!(g.result && g.result.docs['kho/TP/days/2026-12-17'])); }; })));
  console.log('khung:', await L.evaluate(() => [...document.querySelectorAll('iframe')].map(f => f.id)));
  await L.waitForTimeout(26000);
  const s = srv();
  console.log('máy chủ sau khi tự cứu:', s ? Object.values(s.v).map(x => x.no) : null);
  console.log('thông báo:', await L.evaluate(() => { for (const f of [window, ...[...document.querySelectorAll('iframe')].map(x => x.contentWindow)]) { try { const b = f.document.getElementById('cuu-bao'); if (b) return b.innerText; } catch (e) {} } return ''; }));
  // chạy lại lần nữa (bấm tay): không còn gì
  console.log('lỗi', errs);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
