// Bộ đồng bộ tự động web Giao hàng (Google) ⇄ An Tâm, chạy định kỳ khi không có trang An Tâm nào đang mở.
// Chạy chính trang An Tâm (bản đang đăng) ở chế độ "Máy trực" trong trình duyệt không giao diện, trên bản chụp dữ liệu:
//   - nhận đơn đã chia tuyến từ web Đóng hàng (khoout → bảng Phân tuyến),
//   - nhận kết quả giao / km / vị trí / hành trình / ảnh từ giao-in.json (Drive),
//   - xuất tuyến, đơn, tài khoản giao hàng ra antam-out (để web Google đọc).
// Xong so dữ liệu với bản chụp, ghi phần thay đổi (vá từng trường) ra OUT/writes.json + OUT/w/*.json.
//
// node run.js PAGE.html DATA_DIR DRIVE_DIR OUT_DIR
//   DATA_DIR : tài liệu An Tâm, dạng <đường dẫn collection>/<mã>.json (như ArtifactData out_dir)
//   DRIVE_DIR: giao-in.json, meta.json {modifiedTime}, anh/<mã tệp Drive>.jpg (ảnh người giao chụp)
//   OUT_DIR  : writes.json [{op: 'set', path, file_path, ifVersion}] (dùng thẳng cho db_write_files), antam-out.json (nếu trang xuất), report.json
// node run.js anh DATA_DIR giao-in.json  → in danh sách mã tệp ảnh Drive (g:…) chưa chép về An Tâm (cần tải vào DRIVE_DIR/anh/<mã>.jpg)
'use strict';
const fs = require('fs'), path = require('path');
if (process.argv[2] === 'anh') {
  const pm = (JSON.parse(fs.readFileSync(path.join(process.argv[3], 'config', 'gas.json'), 'utf8')).pm) || {};
  const S = JSON.parse(fs.readFileSync(process.argv[4], 'utf8') || '{}'), need = new Set();
  const add = r => { r = String(r || ''); if (/^g:/.test(r) && !pm[r.slice(2)]) need.add(r.slice(2)); };
  Object.values(S.deliveries || {}).forEach(m => Object.values(m || {}).forEach(rec => rec && rec.status && (rec.photos || []).forEach(add)));
  Object.values(S.km || {}).forEach(rec => rec && ['startPhoto', 'endPhoto'].forEach(k => add(rec[k])));
  console.log(JSON.stringify(Array.from(need)));
  process.exit(0);
}
// node run.js giong MOI.json CU.json → "giong" nếu 2 tệp antam-out cùng nội dung (bỏ qua giờ xuất), không thì "khac"
if (process.argv[2] === 'giong') {
  const rd = f => { try { const j = JSON.parse(fs.readFileSync(f, 'utf8')); delete j.at; return JSON.stringify(j); } catch (e) { return 'x' + Math.random(); } };
  console.log(rd(process.argv[3]) === rd(process.argv[4]) ? 'giong' : 'khac');
  process.exit(0);
}
const { chromium } = require('playwright');
const [PAGE, DATA, DRIVE, OUT] = process.argv.slice(2).map(p => path.resolve(p));
if (!OUT) { console.error('cách dùng: node run.js PAGE.html DATA_DIR DRIVE_DIR OUT_DIR'); process.exit(2); }
const HERE = __dirname;

// chỉ ghi lại các phần đồng bộ giao hàng; tài liệu mới chỉ tạo ở các collection theo ngày / theo mã mới
const WRITE_OK = [/^kho\/TP\/docs\/[^/]+$/, /^kho\/TP\/giao\/[^/]+$/, /^kho\/TP\/km\/[^/]+$/, /^kho\/TP\/hanhtrinh\/[^/]+$/, /^kho\/TP\/anh\/[^/]+$/,
  /^kho\/TP\/meta\/vitri$/, /^config\/gas$/, /^dhdone\/index$/, /^log\/[^/]+$/];
const CREATE_OK = [/^kho\/TP\/docs\/[^/]+$/, /^kho\/TP\/giao\/[^/]+$/, /^kho\/TP\/km\/[^/]+$/, /^kho\/TP\/hanhtrinh\/[^/]+$/, /^kho\/TP\/anh\/[^/]+$/];

function walk(dir, base = dir, out = {}) {
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p, base, out);
    else if (f.endsWith('.json')) out[path.relative(base, p).slice(0, -5).split(path.sep).join('/')] = JSON.parse(fs.readFileSync(p, 'utf8'));
  }
  return out;
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
// vá sâu: chỉ các trường đổi; trường bị xóa → {"__delete__": true}
function diff(a, b) {
  const p = {};
  for (const k of Object.keys(b)) {
    if (!(k in a)) p[k] = b[k];
    else if (isObj(a[k]) && isObj(b[k])) { const d = diff(a[k], b[k]); if (Object.keys(d).length) p[k] = d; }
    else if (!same(a[k], b[k])) p[k] = b[k];
  }
  for (const k of Object.keys(a)) if (!(k in b)) p[k] = { __delete__: true };
  return p;
}

(async () => {
  const seed = walk(DATA);
  // version từng tài liệu (todir.py ghi ra DATA/../versions.json)
  const VER = (() => { try { return JSON.parse(fs.readFileSync(path.join(DATA, '..', 'versions.json'), 'utf8')); } catch (e) { return {}; } })();
  const gas = seed['config/gas'] || {};
  if (!gas.folder || !gas.inFile) throw new Error('config/gas chưa có folder / inFile');
  const inPath = path.join(DRIVE, 'giao-in.json');
  const meta = fs.existsSync(path.join(DRIVE, 'meta.json')) ? JSON.parse(fs.readFileSync(path.join(DRIVE, 'meta.json'), 'utf8')) : {};
  const files = {};
  if (fs.existsSync(inPath)) files[gas.inFile] = { name: 'giao-in.json', parent: gas.folder, content: fs.readFileSync(inPath, 'utf8'), mod: meta.modifiedTime || new Date().toISOString() };
  const anh = path.join(DRIVE, 'anh');
  if (fs.existsSync(anh)) for (const f of fs.readdirSync(anh)) files[f.replace(/\.[^.]+$/, '')] = { name: f, parent: gas.folder, content: fs.readFileSync(path.join(anh, f)).toString('base64'), b64: true, mod: '' };

  // trang đã đăng: bỏ khung <!doctype>…<body> do nơi đăng thêm vào (chỉ lấy nội dung trang)
  let page = fs.readFileSync(PAGE, 'utf8');
  const bi = page.indexOf('<body>');
  if (bi >= 0 && bi < 3000) page = page.slice(bi + 6).replace(/<\/body><\/html>\s*$/, '');
  page = page.replace(/^\s*<!doctype html>/i, '');
  const esc = o => JSON.stringify(o).replace(/</g, '\\u003c');
  const html = '<!doctype html><html lang="vi"><head><meta charset="utf-8"></head><body><script>window.__SEED=' + esc(seed) + ';window.__DRIVE=' + esc({ files }) + ';</script>' +
    '<script>' + fs.readFileSync(path.join(HERE, 'mock-db.js'), 'utf8') + '</script><script>' + fs.readFileSync(path.join(HERE, 'mock-drive.js'), 'utf8') + '</script>' + page;

  const b = await chromium.launch();
  const ctx = await b.newContext({ timezoneId: 'Asia/Ho_Chi_Minh' });
  await ctx.route(/^https?:\/\/(?!t\.test\/)/, r => r.abort());
  await ctx.route('https://t.test/**', r => r.fulfill({ body: html, contentType: 'text/html; charset=utf-8' }));
  await ctx.addInitScript(() => { try { localStorage.setItem('antam.app', 'truc'); } catch (e) { /* bỏ qua */ } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await p.goto('https://t.test/');
  // chờ: trang xuất antam-out xong và dữ liệu đứng yên 15 giây (tối đa 150 giây)
  const t0 = Date.now(); let last = '', still = 0;
  while (Date.now() - t0 < 150000) {
    await p.waitForTimeout(3000);
    const st = await p.evaluate(() => JSON.stringify([window.__mockStore, (window.__calls || []).length]));
    still = st === last ? still + 3000 : 0; last = st;
    const pushed = await p.evaluate(() => (window.__calls || []).some(c => c[0] === 'create_file'));
    if (pushed && still >= 15000) break;
  }
  const res = await p.evaluate(() => ({ store: window.__mockStore, calls: window.__calls || [], miss: Object.keys(window.__miss || {}),
    status: (window.__antamBg && JSON.stringify(window.__antamBg)) || '',
    out: Object.values((window.__drive || {}).files || {}).filter(f => /^antam-out/.test(f.name)).map(f => f.content) }));
  await b.close();

  fs.mkdirSync(path.join(OUT, 'w'), { recursive: true });
  const writes = [], skipped = [];
  for (const [k, v] of Object.entries(res.store)) {
    if (same(seed[k], v)) continue;
    if (!WRITE_OK.some(re => re.test(k))) { skipped.push(k); continue; }
    const i = k.lastIndexOf('/'), collection = k.slice(0, i), doc_id = k.slice(i + 1), file_path = path.join(OUT, 'w', k.replace(/\//g, '__') + '.json');
    // ghi cả tài liệu (op set) kèm ifVersion đã đọc – dùng cho db_write_files; tài liệu mới: không ifVersion
    if (k in seed) { const d = diff(seed[k], v); if (!Object.keys(d).length) continue; fs.writeFileSync(file_path, JSON.stringify(v)); writes.push({ op: 'set', path: k, file_path, ifVersion: VER[k], collection, doc_id }); }
    else if (CREATE_OK.some(re => re.test(k))) { fs.writeFileSync(file_path, JSON.stringify(v)); writes.push({ op: 'set', path: k, file_path, collection, doc_id }); }
    else skipped.push(k + ' (chưa tải về)');
  }
  for (const k of Object.keys(seed)) if (!(k in res.store)) skipped.push(k + ' (trang xóa – bỏ qua)');
  fs.writeFileSync(path.join(OUT, 'writes.json'), JSON.stringify(writes, null, 1));
  if (res.out.length) fs.writeFileSync(path.join(OUT, 'antam-out.json'), res.out[res.out.length - 1]);
  const report = { writes: writes.map(w => w.op + ' ' + w.collection + '/' + w.doc_id), skipped, miss: res.miss, drive: res.calls.map(c => c.slice(0, 2).join(' ')),
    exported: res.out.length > 0, errors: errs.slice(0, 10) };
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
  console.log(JSON.stringify(report, null, 1));
})().catch(e => { console.error('LỖI', e && e.stack || e); process.exit(1); });
