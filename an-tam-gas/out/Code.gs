/* An Tâm – Google Apps Script (trang chính An Tâm chạy trên Google, KHÔNG cần claude.ai).
   Gồm: Đóng hàng · Kế toán bán hàng · Kho – Kho vận · Giao hàng · Quỹ tiền mặt · Máy trực.
   Dữ liệu: Google Sheet "An Tâm – dữ liệu" (mỗi dòng 1 tài liệu: đường dẫn, số phiên bản, nội dung JSON chia ô).
   Trang (an-tam-page.html) nằm trong thư mục Drive của An Tâm; đăng trang mới là mọi máy thấy sau khi tải lại.
   Cài đặt: xem HUONG-DAN.md (dán tệp này vào Apps Script › chạy caiDat 1 lần › Triển khai › Ứng dụng web:
   Thực thi dưới dạng Tôi, Ai có quyền truy cập: Bất kỳ ai). Đăng nhập bằng tài khoản tạo trong trang (không dùng tài khoản Google). */

const FOLDER_ID = '__FOLDER_ID__';      // thư mục Drive "An Tâm (Apps Script)"
const TZ = 'Asia/Ho_Chi_Minh';
const CHUNK = 40000;                     // ký tự mỗi ô (giới hạn ô Google Sheets 50 000)
// tài liệu nặng (ảnh, hành trình GPS, nhật ký lỗi): không nạp sẵn lúc mở trang, đọc khi cần
const LAZY = /^(kho\/TP\/anh|giaoanh|kho\/TP\/hanhtrinh|log|errlog|apps\/[a-z]+\/errlog)\//;
// chỉ chủ trang (quản trị) được ghi – như quy tắc trên claude.ai
const ADMIN_WRITE = /^(apps\/kt\/(settings|auth)|apps\/quy\/(cfg|duyet))\//;
const TOKEN_DAYS = 30;
// phân hệ của trang An Tâm; mỗi tài khoản nhân viên được vào các phân hệ chủ trang chọn: 'nv' (nhân viên) | 'ql' (quản lý phân hệ)
const APPS_ = ['dh', 'kho', 'giao', 'cc', 'kt', 'quy'];
function apps_(u) {
  if (u.role === 'admin') return APPS_.reduce((o, k) => (o[k] = 'ql', o), {});
  const a = u.apps || {}, o = {};
  APPS_.forEach(k => { if (a[k] === 'nv' || a[k] === 'ql' || (k === 'dh' && a[k] === 'dp')) o[k] = a[k]; });
  return o;
}

/* ======================================================= trang */
function doGet() {
  return HtmlService.createHtmlOutput(LOADER_HTML).setTitle('An Tâm')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// nội dung trang An Tâm (tệp an-tam-page.html mới nhất trong thư mục), trả từng đoạn
function page(from, len) {
  const c = CacheService.getScriptCache();
  let id = c.get('pageId');
  if (!id) {
    const it = folder_().searchFiles("title = 'an-tam-page.html' and trashed = false");
    let f = null;
    while (it.hasNext()) { const x = it.next(); if (!f || x.getDateCreated() > f.getDateCreated()) f = x; }
    if (!f) throw new Error('Chưa có tệp an-tam-page.html trong thư mục An Tâm');
    id = f.getId(); c.put('pageId', id, 60);
  }
  const s = DriveApp.getFileById(id).getBlob().getDataAsString('UTF-8');
  return { n: s.length, s: s.substr(from || 0, len || s.length) };
}

/* ======================================================= cài đặt */
// Chạy 1 lần (chạy lại không tạo trùng): tạo bảng dữ liệu, chép dữ liệu cũ (antam-import.json nếu có), tạo tài khoản chủ trang.
function caiDat() {
  propsDoi_();
  const P = PropertiesService.getScriptProperties();
  if (!P.getProperty('secret')) P.setProperty('secret', Utilities.getUuid() + Utilities.getUuid());
  let ss = null;
  try { ss = P.getProperty('sheet') ? SpreadsheetApp.openById(P.getProperty('sheet')) : null; } catch (e) { ss = null; }
  if (!ss) {
    ss = SpreadsheetApp.create('An Tâm – dữ liệu');
    DriveApp.getFileById(ss.getId()).moveTo(folder_());
    P.setProperty('sheet', ss.getId());
  }
  [['main', 'Dữ liệu'], ['lazy', 'Ảnh – hành trình']].forEach(([k, name]) => {
    let sh = ss.getSheetByName(name);
    if (!sh) { sh = ss.insertSheet(name); sh.getRange(1, 1, 1, 3).setValues([['đường dẫn', 'phiên bản', 'nội dung (JSON, nối các ô)']]); sh.setFrozenRows(1); }
  });
  const def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Trang tính1');
  if (def && ss.getSheets().length > 2) ss.deleteSheet(def);
  if (!P.getProperty('rev')) P.setProperty('rev', '1');
  propsDoi_();
  const imp = nhapDuLieu_();
  const users = users_();
  let pass = '';
  if (!Object.keys(users).length) {
    pass = Math.random().toString(36).slice(2, 8) + Math.floor(100 + Math.random() * 900);
    users['chu'] = mkUser_('chu', pass, 'admin', 'Chủ trang');
    saveUsers_(users);
  }
  console.log('XONG. Bảng dữ liệu: ' + ss.getUrl());
  if (imp) console.log('Đã chép ' + imp + ' tài liệu từ antam-import.json.');
  if (pass) console.log('Tài khoản chủ trang: tên đăng nhập  chu   mật khẩu  ' + pass + '   (đăng nhập rồi đổi mật khẩu, thêm tài khoản cho nhân viên)');
}

// chép dữ liệu xuất từ An Tâm claude.ai (tệp antam-import.json hoặc .json.gz: {"đường/dẫn/tài-liệu": {…}}) – chỉ chạy khi bảng còn trống
function nhapDuLieu_() {
  // tệp lớn được chia phần: antam-import-<đợt>-<k>of<n>.json.gz → chép đủ n phần của đợt mới nhất
  const it = folder_().searchFiles("title contains 'antam-import' and trashed = false");
  const all = [];
  while (it.hasNext()) all.push(it.next());
  if (!all.length) return 0;
  all.sort((a, b) => b.getDateCreated() - a.getDateCreated());
  const m = /-([A-Za-z0-9]+)-(\d+)of(\d+)\.json/.exec(all[0].getName());
  let files = [all[0]];
  if (m) {
    const byK = {};
    all.forEach(x => { const q = /-([A-Za-z0-9]+)-(\d+)of(\d+)\.json/.exec(x.getName()); if (q && q[1] === m[1] && !byK[q[2]]) byK[q[2]] = x; });
    files = [];
    for (let k = 1; k <= Number(m[3]); k++) { if (!byK[k]) throw new Error('Thiếu phần ' + k + '/' + m[3] + ' của dữ liệu đợt ' + m[1]); files.push(byK[k]); }
  }
  const main = sheet_('main'), lazy = sheet_('lazy');
  if (main.getLastRow() > 1 || lazy.getLastRow() > 1) return 0;
  const data = {};
  files.forEach(f => {
    const blob = f.getBlob();
    Object.assign(data, JSON.parse(/\.gz$/.test(f.getName()) ? Utilities.ungzip(blob.setContentType('application/x-gzip')).getDataAsString('UTF-8') : blob.getDataAsString('UTF-8')));
  });
  const rev = Number(PropertiesService.getScriptProperties().getProperty('rev')) || 1;
  const rows = { main: [], lazy: [] };
  Object.keys(data).sort().forEach(p => rows[LAZY.test(p) ? 'lazy' : 'main'].push(row_(p, rev, data[p])));
  ['main', 'lazy'].forEach(k => {
    const r = rows[k]; if (!r.length) return;
    const w = Math.max.apply(null, r.map(x => x.length));
    r.forEach(x => { while (x.length < w) x.push(''); });
    const sh = sheet_(k);
    if (sh.getMaxColumns() < w) sh.insertColumnsAfter(sh.getMaxColumns(), w - sh.getMaxColumns());
    for (let i = 0; i < r.length; i += 100) sh.getRange(2 + i, 1, Math.min(100, r.length - i), w).setNumberFormat('@').setValues(r.slice(i, i + 100));
  });
  return rows.main.length + rows.lazy.length;
}

/* ======================================================= tài khoản đăng nhập */
// lượt hỏi thay đổi (poll) đọc mọi thuộc tính 1 lần (nhanh, ít tốn hạn mức)
// Google giới hạn số lần đọc / ghi thuộc tính mỗi ngày: đọc 1 lần mỗi lượt gọi, giữ bản sao 2 phút trong bộ nhớ đệm
let PM_ = null;
function pm_() {
  if (PM_) return PM_;
  const C = CacheService.getScriptCache();
  try { const s = C.get('props'); if (s) return (PM_ = JSON.parse(s)); } catch (e) { /* bỏ qua */ }
  PM_ = PropertiesService.getScriptProperties().getProperties();
  try { C.put('props', JSON.stringify(PM_), 120); } catch (e) { /* bỏ qua */ }
  return PM_;
}
function propsDoi_() { PM_ = null; try { CacheService.getScriptCache().remove('props'); } catch (e) { /* bỏ qua */ } }
const pv_ = k => {
  if (k !== 'rev') return pm_()[k];
  let c = null; try { c = CacheService.getScriptCache().get('rev'); } catch (e) { c = null; }
  // bộ nhớ đệm mất số phiên bản: đọc thẳng (hiếm)
  if (c === null) {
    let sv = 0; try { sv = Number(revCell_().getValue()) || 0; } catch (e) { sv = 0; }
    return String(Math.max(sv, Number(PropertiesService.getScriptProperties().getProperty('rev')) || 0));
  }
  return String(Math.max(Number(c) || 0, Number(pm_().rev) || 0));
};
function users_() { return JSON.parse(pv_('users') || '{}'); }
function saveUsers_(u) { PropertiesService.getScriptProperties().setProperty('users', JSON.stringify(u)); propsDoi_(); }
function hash_(salt, pass) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + '|' + pass, Utilities.Charset.UTF_8)); }
function mkUser_(name, pass, role, label) { const salt = Utilities.getUuid(); return { salt, h: hash_(salt, pass), role: role === 'admin' ? 'admin' : 'user', label: String(label || name).slice(0, 60) }; }
function sign_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, pv_('secret'))); }
function cleanName_(n) { return String(n || '').trim().toLowerCase().replace(/\s+/g, ''); }

function login(name, pass) {
  name = cleanName_(name);
  const u = users_()[name];
  Utilities.sleep(300);
  if (!u || u.h !== hash_(u.salt, String(pass || ''))) throw new Error('Sai tên đăng nhập hoặc mật khẩu');
  const exp = Date.now() + TOKEN_DAYS * 864e5, body = name + '|' + exp + '|' + u.salt.slice(0, 8);
  return { token: body + '|' + sign_(body), user: pub_(name, u) };
}
function pub_(name, u) { return { id: 'g_' + name, name: name, label: u.label || name, role: u.role, apps: apps_(u) }; }
// kiểm tra phiên: đổi mật khẩu / xóa tài khoản là phiên cũ hết hiệu lực
function auth_(token) {
  const p = String(token || '').split('|');
  if (p.length === 4 && sign_(p.slice(0, 3).join('|')) === p[3] && Number(p[1]) > Date.now()) {
    const u = users_()[p[0]];
    if (u && u.salt.slice(0, 8) === p[2]) return pub_(p[0], u);
  }
  const e = new Error('Phiên đăng nhập hết hạn – đăng nhập lại'); e.name = 'auth'; throw e;
}
function whoami(token) { return auth_(token); }

// quản lý tài khoản: {a:'list'} | {a:'add', name, pass, role, label} | {a:'del', name} | {a:'pass', name?, pass, old?}
function accounts(token, q) {
  const me = auth_(token), users = users_();
  q = q || {};
  if (q.a === 'pass') {
    const name = me.role === 'admin' && q.name ? cleanName_(q.name) : me.name, u = users[name];
    if (!u) throw new Error('Không có tài khoản ' + name);
    if (name === me.name && u.h !== hash_(u.salt, String(q.old || ''))) throw new Error('Mật khẩu cũ không đúng');
    if (String(q.pass || '').length < 4) throw new Error('Mật khẩu cần ít nhất 4 ký tự');
    users[name] = mkUser_(name, q.pass, u.role, u.label); saveUsers_(users);
    return { ok: true };
  }
  if (me.role !== 'admin') throw new Error('Chỉ chủ trang quản lý tài khoản');
  if (q.a === 'add') {
    const name = cleanName_(q.name);
    if (!/^[a-z0-9._-]{2,30}$/.test(name)) throw new Error('Tên đăng nhập 2–30 ký tự: chữ không dấu, số, . _ -');
    if (users[name] && !q.edit) throw new Error('Đã có tài khoản ' + name);
    if (!users[name] && String(q.pass || '').length < 4) throw new Error('Mật khẩu cần ít nhất 4 ký tự');
    users[name] = users[name] && !q.pass ? Object.assign(users[name], { role: q.role === 'admin' ? 'admin' : 'user', label: String(q.label || name).slice(0, 60) })
      : mkUser_(name, q.pass, q.role, q.label);
    if (name === me.name) users[name].role = 'admin';
    if (q.apps && typeof q.apps === 'object') users[name].apps = apps_({ apps: q.apps });
    saveUsers_(users);
  }
  if (q.a === 'del') {
    const name = cleanName_(q.name);
    if (name === me.name) throw new Error('Không tự xóa tài khoản đang dùng');
    delete users[name]; saveUsers_(users);
  }
  return Object.keys(users).sort().map(n => pub_(n, users[n]));
}

/* ======================================================= dữ liệu */
function sheet_(k) {
  const ss = SpreadsheetApp.openById(pv_('sheet'));
  return ss.getSheetByName(k === 'lazy' ? 'Ảnh – hành trình' : 'Dữ liệu');
}
function folder_() { return DriveApp.getFolderById(FOLDER_ID); }
function row_(path, rev, data) {
  const s = data == null ? '' : JSON.stringify(data), r = ['~' + path, rev];
  if (!s) r.push('');
  for (let i = 0; i < s.length; i += CHUNK) r.push('~' + s.slice(i, i + CHUNK));
  return r;
}
function parse_(r) {
  let s = '';
  for (let i = 2; i < r.length; i++) { const v = String(r[i] || ''); if (!v) break; s += v.slice(1); }
  return s ? JSON.parse(s) : null;
}
function rows_(k) {
  const sh = sheet_(k), n = sh.getLastRow() - 1;
  return n > 0 ? sh.getRange(2, 1, n, sh.getLastColumn()).getValues() : [];
}
const rev_ = () => Number(pv_('rev')) || 1;
// số phiên bản lưu cả trong bảng (trang 'rev' ô A1): khi Google hết hạn mức ghi thuộc tính vẫn ghi dữ liệu được
function revCell_() {
  const ss = SpreadsheetApp.openById(pv_('sheet'));
  return (ss.getSheetByName('rev') || ss.insertSheet('rev')).getRange('A1');
}
function propSet_(k, v) { try { PropertiesService.getScriptProperties().setProperty(k, v); } catch (e) { console.warn('thuộc tính ' + k + ': ' + e.message); } }
// báo phiên bản mới cho các lượt hỏi đang chờ (bộ nhớ đệm, đọc rất nhanh)
const revPing_ = rev => { try { CacheService.getScriptCache().put('rev', String(rev), 21600); } catch (e) { /* bỏ qua */ } };

// mở trang lần đầu: tài liệu thường (không gồm ảnh / hành trình / nhật ký), trả từng phần ~3 MB; next = dòng tiếp theo (0: hết)
function boot(token, from) {
  const me = auth_(token), docs = {}, rev = rev_(), rows = rows_('main');
  let i = from || 0, size = 0;
  for (; i < rows.length && size < 3e6; i++) {
    const r = rows[i], p = String(r[0]).slice(1);
    if (!p || !r[2]) continue;
    docs[p] = parse_(r); size += String(r[2]).length * (r[3] ? 2 : 1);
  }
  return JSON.stringify({ rev, db: dbId_(), docs, me, next: i < rows.length ? i : 0 });
}
const dbId_ = () => pv_('sheet') + ':' + (pv_('gen') || '0');

// CHỈ dùng trước khi chính thức chuyển sang trang này: xóa dữ liệu trong bảng, chép lại từ tệp antam-import.json mới nhất
// (mọi máy đang mở tự tải lại). Tài khoản đăng nhập giữ nguyên.
// quên mật khẩu chủ trang: chạy hàm này trong trình soạn Apps Script → nhật ký in mật khẩu mới của tài khoản "chu"
function matKhauMoi() {
  const users = users_();
  const pass = Math.random().toString(36).slice(2, 8) + Math.floor(100 + Math.random() * 900);
  users['chu'] = mkUser_('chu', pass, 'admin', 'Chủ trang');
  saveUsers_(users);
  console.log('Mật khẩu mới của tài khoản chu: ' + pass);
}

function nhapLai() {
  ['main', 'lazy'].forEach(k => { const sh = sheet_(k); if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, sh.getMaxColumns()).clearContent(); });
  const P = PropertiesService.getScriptProperties();
  P.setProperty('gen', String(Date.now())); P.setProperty('rev', String(rev_() + 1)); propsDoi_(); revPing_(rev_());
  console.log('Đã chép lại ' + nhapDuLieu_() + ' tài liệu từ antam-import.json mới nhất.');
}

// tài liệu "nặng": 1 tài liệu, hoặc cả bộ sưu tập (lọc đơn giản ở máy chủ)
function lazyGet(token, path) {
  auth_(token);
  const r = rows_('lazy').find(x => String(x[0]).slice(1) === path);
  return JSON.stringify(r && r[2] ? parse_(r) : null);
}
function lazyList(token, coll, q) {
  auth_(token);
  const pre = coll + '/', out = [];
  rows_('lazy').forEach(r => {
    const p = String(r[0]).slice(1);
    if (!p.startsWith(pre) || p.slice(pre.length).includes('/') || !r[2]) return;
    const d = parse_(r);
    if ((q && q.w || []).every(([f, op, v]) => cmp_((d || {})[f], op, v))) out.push([p.slice(pre.length), d]);
  });
  return JSON.stringify(out);
}
function cmp_(x, op, v) {
  return op === '==' ? x === v : op === '>=' ? x >= v : op === '<=' ? x <= v : op === '>' ? x > v : op === '<' ? x < v
    : op === 'in' ? (v || []).indexOf(x) >= 0 : op === '!=' ? x !== v : true;
}

function merge_(t, p) {
  Object.keys(p).forEach(k => {
    const v = p[k];
    if (v && typeof v === 'object' && v.__delete__ === true) delete t[k];
    else if (v && typeof v === 'object' && !Array.isArray(v) && t[k] && typeof t[k] === 'object' && !Array.isArray(t[k])) merge_(t[k], v);
    else t[k] = v;
  });
  return t;
}

// ghi: ops = [[set|update|delete, path, data]] theo thứ tự; trả {rev, res:[{ok}|{err, code}]}
function write(token, ops) { return write_(auth_(token), ops); }
function write_(me, ops) {
  ops = typeof ops === 'string' ? JSON.parse(ops) : ops;
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const P = PropertiesService.getScriptProperties();
    const rc = revCell_();
    let rev = Math.max(Number(P.getProperty('rev')) || 0, Number(rc.getValue()) || 0, rev_()); // trong khóa: đọc thẳng
    const sheets = {}, idx = {};
    const load = k => {
      if (sheets[k]) return;
      const sh = sheet_(k), n = sh.getLastRow() - 1;
      sheets[k] = sh; idx[k] = {};
      if (n > 0) sh.getRange(2, 1, n, 1).getValues().forEach((r, i) => { idx[k][String(r[0]).slice(1)] = i + 2; });
    };
    const res = ops.map(([op, path, data, base]) => {
      let cur;
      try {
        if (!/^[A-Za-z0-9_\-.~:@+]+(\/[A-Za-z0-9_\-.~:@+]+)*$/.test(path) || path.split('/').length % 2) throw ce_('invalid_argument', 'Đường dẫn sai: ' + path);
        // Kế toán / Quỹ: chỉ người được vào phân hệ mới ghi; cài đặt, phân quyền, duyệt: chủ trang hoặc quản lý phân hệ
        const mk = (/^apps\/(kt|quy)\//.exec(path) || [])[1];
        if (mk && me.apps && !me.apps[mk]) throw ce_('permission_denied', 'Tài khoản không được vào phân hệ này');
        if (ADMIN_WRITE.test(path) && me.role !== 'admin' && !(mk && me.apps && me.apps[mk] === 'ql')) throw ce_('permission_denied', 'Chỉ chủ trang / quản lý phân hệ được sửa mục này');
        const k = LAZY.test(path) ? 'lazy' : 'main';
        load(k);
        const sh = sheets[k], at = idx[k][path];
        cur = null;
        if (at) {
          const rr = sh.getRange(at, 1, 1, sh.getLastColumn()).getValues()[0];
          // máy trực: tài liệu đã có người khác sửa sau lúc đọc → không ghi đè (lượt sau làm lại)
          if (base && op !== 'update' && Number(rr[1]) > base) throw ce_('conflict', 'Tài liệu vừa đổi: ' + path);
          cur = parse_(rr);
        }
        let next;
        if (op === 'set') next = data;
        else if (op === 'update') { if (cur == null) throw ce_('invalid_argument', 'Tài liệu chưa có: ' + path); next = merge_(cur, data || {}); }
        else if (op === 'delete') { if (cur == null) return { ok: true }; next = null; }
        else throw ce_('invalid_argument', 'Thao tác lạ ' + op);
        rev++;
        const r = row_(path, rev, next);
        const w = Math.max(r.length, sh.getLastColumn());
        while (r.length < w) r.push('');
        // Google Sheets thỉnh thoảng lỗi tạm (quá tải, hết giờ): thử lại vài lần ngay trên máy chủ
        const row = at || Math.max(sh.getLastRow(), 1) + 1;
        retry_(() => {
          if (sh.getMaxColumns() < w) sh.insertColumnsAfter(sh.getMaxColumns(), w - sh.getMaxColumns());
          sh.getRange(row, 1, 1, w).setNumberFormat('@').setValues([r]);
        });
        if (!at) idx[k][path] = row;
        return { ok: true };
      } catch (e) {
        // lỗi của dữ liệu (đường dẫn sai, chưa có, không có quyền…): báo kèm bản máy chủ đang có để trang trả lại cho đúng;
        // lỗi tạm của Google: mã 'retry' – trang giữ lại thay đổi và gửi lại đến khi được (không mất)
        if (e.code) return cur === undefined ? { err: e.message, code: e.code } : { err: e.message, code: e.code, cur };
        return { err: e.message, code: 'retry' };
      }
    });
    rc.setValue(rev);
    propSet_('rev', String(rev));
    SpreadsheetApp.flush();
    revPing_(rev);
    return JSON.stringify({ rev, res });
  } finally { lock.releaseLock(); }
}
function retry_(fn) {
  for (let i = 0; ; i++) {
    try { return fn(); } catch (e) { if (i >= 3) throw e; Utilities.sleep(400 * (i + 1)); }
  }
}
function ce_(code, msg) { const e = new Error(msg); e.code = code; return e; }

// thay đổi từ người khác kể từ phiên bản `since`: {rev, ch:{đường dẫn: nội dung|null}, lazy:[đường dẫn]}
// wait > 0: chưa có gì mới thì giữ lượt hỏi tới `wait` ms, có người ghi là trả về ngay (các máy thấy thay đổi sau ~1 giây)
function poll(token, since, wait) {
  PM_ = null;
  try { return poll_(token, Number(since) || 0, Math.min(Number(wait) || 0, 20000)); } finally { PM_ = null; }
}
function poll_(token, since, wait) {
  auth_(token);
  let rev = rev_();
  if (rev <= since && wait > 0) {
    const C = CacheService.getScriptCache(), end = Date.now() + wait;
    while (Date.now() < end) {
      Utilities.sleep(300);
      if ((Number(C.get('rev')) || 0) > since) break;
    }
    rev = rev_();
  }
  if (rev <= since) return JSON.stringify({ rev, db: dbId_(), lp: 1 });
  const out = { rev, db: dbId_(), lp: 1, ch: {}, lazy: [] };
  ['main', 'lazy'].forEach(k => {
    const sh = sheet_(k), n = sh.getLastRow() - 1;
    if (n <= 0) return;
    const ab = sh.getRange(2, 1, n, 2).getValues();
    const hit = [];
    ab.forEach((r, i) => { if (Number(r[1]) > since) hit.push(i + 2); });
    if (k === 'lazy') { hit.forEach(i => out.lazy.push(String(ab[i - 2][0]).slice(1))); return; }
    if (hit.length > 40) { rows_('main').forEach(r => { if (Number(r[1]) > since) out.ch[String(r[0]).slice(1)] = r[2] ? parse_(r) : null; }); return; }
    const w = sh.getLastColumn();
    hit.forEach(i => { const r = sh.getRange(i, 1, 1, w).getValues()[0]; out.ch[String(r[0]).slice(1)] = r[2] ? parse_(r) : null; });
  });
  return JSON.stringify(out);
}

// khóa ngắn (acquire / release của kho dữ liệu claude.ai)
function lease(token, path, holder, ttlMs, release) { auth_(token); return lease_(path, holder, ttlMs, release); }
function lease_(path, holder, ttlMs, release) {
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const c = CacheService.getScriptCache(), k = 'lease:' + path, cur = c.get(k);
    if (release) { if (cur === holder) c.remove(k); return { acquired: false }; }
    if (cur && cur !== holder) return { acquired: false };
    c.put(k, holder, Math.max(1, Math.ceil((ttlMs || 3000) / 1000)));
    return { acquired: true };
  } finally { lock.releaseLock(); }
}

/* ======================================================= Google Drive / Lịch (thay kết nối claude.ai) */
function tool(token, server, name, args) { auth_(token); return tool_(server, name, args); }
function tool_(server, name, args) {
  args = args || {};
  if (server === 'Google Calendar' && name === 'create_event') return calEvent_(args);
  if (server !== 'Google Drive') throw ce_('tool_error', 'Không hỗ trợ ' + server);
  if (name === 'get_file_metadata') {
    const f = DriveApp.getFileById(args.fileId);
    return { id: f.getId(), title: f.getName(), mimeType: f.getMimeType(), modifiedTime: f.getLastUpdated().toISOString() };
  }
  if (name === 'download_file_content') {
    const f = DriveApp.getFileById(args.fileId);
    if (f.getMimeType() === MimeType.GOOGLE_SHEETS) {
      const v = SpreadsheetApp.openById(f.getId()).getSheets()[0].getDataRange().getDisplayValues();
      const csv = v.map(r => r.map(c => /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c).join(',')).join('\n');
      return { content: Utilities.base64Encode(csv, Utilities.Charset.UTF_8) };
    }
    return { content: Utilities.base64Encode(f.getBlob().getBytes()) };
  }
  if (name === 'create_file') {
    const parent = args.parentId ? DriveApp.getFolderById(args.parentId) : DriveApp.getRootFolder();
    const blob = args.base64Content ? Utilities.newBlob(Utilities.base64Decode(args.base64Content), args.contentMimeType || 'application/octet-stream', args.title)
      : Utilities.newBlob(String(args.textContent || ''), args.contentMimeType || 'text/plain', args.title);
    const f = parent.createFile(blob);
    return { id: f.getId(), title: f.getName() };
  }
  if (name === 'trash_file') { DriveApp.getFileById(args.fileId).setTrashed(true); return {}; }
  throw ce_('tool_error', 'Không hỗ trợ ' + name);
}
function calEvent_(a) {
  const cal = CalendarApp.getDefaultCalendar();
  const st = new Date(a.startTime + '+07:00'), en = new Date(a.endTime + '+07:00');
  const rule = String((a.recurrenceData || [])[0] || ''), m = {};
  rule.replace(/^RRULE:/, '').split(';').forEach(x => { const p = x.split('='); m[p[0]] = p[1]; });
  const opt = { description: a.description || '' };
  let ev;
  if (m.FREQ) {
    const rec = CalendarApp.newRecurrence();
    if (m.FREQ === 'WEEKLY') {
      const W = { MO: CalendarApp.Weekday.MONDAY, TU: CalendarApp.Weekday.TUESDAY, WE: CalendarApp.Weekday.WEDNESDAY, TH: CalendarApp.Weekday.THURSDAY, FR: CalendarApp.Weekday.FRIDAY, SA: CalendarApp.Weekday.SATURDAY, SU: CalendarApp.Weekday.SUNDAY };
      const r = rec.addWeeklyRule(); if (m.BYDAY) r.onlyOnWeekdays(m.BYDAY.split(',').map(d => W[d]));
    } else if (m.FREQ === 'MONTHLY') { const r = rec.addMonthlyRule(); if (m.BYMONTHDAY) r.onlyOnMonthDay(Number(m.BYMONTHDAY)); }
    else rec.addDailyRule();
    ev = cal.createEventSeries(a.summary || '', st, en, rec, opt);
  } else ev = cal.createEvent(a.summary || '', st, en, opt);
  try { ev.removeAllReminders(); ev.addPopupReminder(0); } catch (e) { /* bỏ qua */ }
  return { id: ev.getId() };
}

/* ======================================================= Máy trực trên máy chủ (không cần mở trang)
   Mỗi 5 phút (trình kích hoạt theo giờ, cài bằng hàm caiDongBo): nếu dữ liệu An Tâm hoặc giao-in.json đổi (hoặc đã 30 phút),
   chạy chính phần "đồng bộ nền" của web Kho (mã lấy từ an-tam-page.html mới nhất) trên máy chủ:
   đơn Đóng hàng → bảng Phân tuyến → antam-out (web Giao hàng Google); kết quả giao, ảnh, vị trí, hành trình ← giao-in.json. */
const MT_ME = { id: 'g_maytruc', name: 'maytruc', label: 'Máy trực (máy chủ)', role: 'user' };

// chạy 1 lần: cài trình kích hoạt mỗi 5 phút rồi đồng bộ ngay
function caiDongBo() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'dongBo').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('dongBo').timeBased().everyMinutes(5).create();
  console.log('Đã cài đồng bộ máy chủ mỗi 5 phút.');
  dongBo(true);
}
function tatDongBo() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'dongBo').forEach(t => ScriptApp.deleteTrigger(t));
  console.log('Đã tắt đồng bộ máy chủ.');
}

function dongBo(force) {
  force = force === true;
  const P = PropertiesService.getScriptProperties(), C = CacheService.getScriptCache();
  if (!force && C.get('mt-run')) return;
  const main = rows_('main'), store = {};
  main.forEach(r => { const p = String(r[0]).slice(1); if (p && r[2]) store[p] = parse_(r); });
  const gas = store['config/gas'] || {};
  if (!gas.folder || !gas.inFile) { console.log('config/gas chưa có thư mục Giao hàng – bỏ qua'); return; }
  let inMod = '';
  try { inMod = DriveApp.getFileById(gas.inFile).getLastUpdated().toISOString(); } catch (e) { inMod = '?'; }
  const rev = rev_(), last = JSON.parse(P.getProperty('mt') || '{}');
  if (!force && last.rev === rev && last.inMod === inMod && Date.now() - (last.at || 0) < 30 * 60000) return;
  C.put('mt-run', '1', 300);
  // Apps Script chạy hết các promise trước khi kết thúc lượt; kết quả in ra nhật ký thực thi
  return mtRun_(store, rev).catch(e => { C.remove('mt-run'); console.error('Máy trực lỗi: ' + (e && e.stack || e)); return { err: String(e && e.message || e) }; });
}

async function mtRun_(store, rev0) {
  const P = PropertiesService.getScriptProperties(), C = CacheService.getScriptCache();
  const t0 = Date.now(), logs = [];
  const clone = o => (o === undefined || o === null ? o : JSON.parse(JSON.stringify(o)));
  /* ---- hàng đợi hẹn giờ (máy chủ không có setTimeout): chạy theo thứ tự giờ ảo */
  let now = Date.now(), seq = 0, act = 0;
  const timers = [];
  const setT = (fn, ms) => { const id = ++seq; if (typeof fn === 'function' && (ms || 0) <= 60000) timers.push({ id, at: now + (ms || 0), fn }); return id; };
  const clrT = id => { const i = timers.findIndex(t => t.id === id); if (i >= 0) timers.splice(i, 1); };
  const settle = async () => {
    for (let round = 0; round < 400 && Date.now() - t0 < 270000; round++) {
      let a0;
      do { a0 = act; for (let i = 0; i < 100000; i++) await null; } while (act !== a0);
      if (!timers.length) return;
      timers.sort((a, b) => a.at - b.at || a.id - b.id);
      const t = timers.shift(); now = Math.max(now, t.at); act++;
      try { t.fn(); } catch (e) { logs.push('timer: ' + e.message); }
    }
  };
  /* ---- kho dữ liệu (như loader.html, đọc / ghi thẳng bảng tính) */
  const lazyIdx = {};
  rows_lazyIdx_(lazyIdx);
  const lazyCache = {}, queue = [], subs = new Set(), touched = {};
  const err = (code, m) => { const e = new Error(m || code); e.code = code; return e; };
  const lazyGet = p => {
    if (!(p in lazyCache)) {
      const at = lazyIdx[p];
      lazyCache[p] = at ? parse_(sheet_('lazy').getRange(at, 1, 1, sheet_('lazy').getLastColumn()).getValues()[0]) : null;
    }
    return clone(lazyCache[p]);
  };
  const snap = (p, v) => ({ id: p.split('/').pop(), exists: v !== undefined && v !== null, ref: { path: p }, data: () => clone(v === null ? undefined : v) });
  let notifyT = 0;
  const notify = () => { clrT(notifyT); notifyT = setT(() => subs.forEach(f => { try { f(); } catch (e) { /* bỏ qua */ } }), 0); };
  const enq = (op, p, data) => { act++; touched[p] = 1; queue.push([op, p, clone(data), rev0]); };
  function doc(p) {
    const lazy = LAZY.test(p);
    return {
      id: p.split('/').pop(), path: p,
      get: () => { act++; return Promise.resolve(snap(p, lazy ? lazyGet(p) : store[p])); },
      set: v => { if (lazy) lazyCache[p] = clone(v); else store[p] = clone(v); enq('set', p, v); notify(); return Promise.resolve(); },
      update: v => {
        const cur = lazy ? lazyGet(p) : store[p];
        if (cur == null) return Promise.reject(err('not_found', 'Tài liệu chưa có: ' + p));
        const nx = merge_(clone(cur), clone(v));
        if (lazy) lazyCache[p] = nx; else store[p] = nx;
        enq('update', p, v); notify(); return Promise.resolve();
      },
      delete: () => { if (lazy) lazyCache[p] = null; else delete store[p]; enq('delete', p); notify(); return Promise.resolve(); },
      acquire: o => Promise.resolve(lease_(p, String((o || {}).holder || 'mt'), (o || {}).ttlMs || 3000, false)),
      release: o => Promise.resolve(lease_(p, String((o || {}).holder || 'mt'), 0, true)),
      onSnapshot: (fn, efn) => {
        let last = '';
        const f = () => { const v = lazy ? lazyGet(p) : store[p], j = JSON.stringify(v) || '~'; if (j === last) return; last = j; fn(snap(p, v)); };
        subs.add(f); setT(f, 0); return () => subs.delete(f);
      },
    };
  }
  function coll(p, q) {
    q = q || { w: [] };
    const lazy = LAZY.test(p + '/x'), pre = p + '/';
    const run = () => {
      act++;
      const keys = lazy ? Object.keys(lazyIdx).concat(Object.keys(lazyCache)) : Object.keys(store);
      let ds = Array.from(new Set(keys)).filter(k => k.indexOf(pre) === 0 && k.slice(pre.length).indexOf('/') < 0)
        .map(k => snap(k, lazy ? lazyGet(k) : store[k])).filter(d => d.exists);
      q.w.forEach(w => { ds = ds.filter(d => cmp_((d.data() || {})[w[0]], w[1], w[2])); });
      if (q.o) ds.sort((a, b) => { const x = (a.data() || {})[q.o[0]], y = (b.data() || {})[q.o[0]]; return (x < y ? -1 : x > y ? 1 : 0) * (q.o[1] === 'desc' ? -1 : 1); });
      else ds.sort((a, b) => (a.id < b.id ? -1 : 1));
      if (q.l) ds = ds.slice(0, q.l);
      return { docs: ds, size: ds.length, empty: !ds.length, forEach: f => ds.forEach(f), docChanges: () => [] };
    };
    const ext = o => coll(p, Object.assign({}, q, o));
    return {
      id: p.split('/').pop(), path: p, get: () => Promise.resolve(run()),
      where: (f, op, v) => ext({ w: q.w.concat([[f, op, v]]) }), orderBy: (f, d) => ext({ o: [f, d || 'asc'] }), limit: n => ext({ l: n }),
      doc: id => doc(pre + (id || Math.random().toString(36).slice(2, 12))),
      add: v => { const d = doc(pre + Math.random().toString(36).slice(2, 12)); return d.set(v).then(() => d); },
      onSnapshot: (fn, efn) => {
        let last = '';
        const f = () => { const r = run(), j = JSON.stringify(r.docs.map(d => [d.id, d.data()])); if (j === last) return; last = j; fn(r); };
        subs.add(f); setT(f, 0); return () => subs.delete(f);
      },
    };
  }
  /* ---- Google Drive (antam-out: chỉ tạo tệp khi nội dung khác lần trước; không bỏ tệp nào ngoài tệp vừa tạo trong lượt này) */
  const made = {}, sum = s => Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8));
  let pushed = 0, pulled = '';
  const mcp = {
    callTool: (server, name, args) => {
      act++;
      try {
        args = clone(args || {});
        if (server === 'Google Drive' && name === 'create_file' && /^antam-out-/.test(args.title || '')) {
          let j = {}; try { j = JSON.parse(args.textContent || '{}'); } catch (e) { /* bỏ qua */ }
          delete j.at;
          const h = sum(JSON.stringify(j)), lastOut = JSON.parse(P.getProperty('mt-out') || '{}');
          if (lastOut.h === h && lastOut.id) return Promise.resolve({ payload: { id: lastOut.id, title: lastOut.title } });
          const r = tool_(server, name, args);
          made[r.id] = 1; pushed++;
          propSet_('mt-out', JSON.stringify({ h, id: r.id, title: r.title }));
          return Promise.resolve({ payload: r });
        }
        if (server === 'Google Drive' && name === 'trash_file') { if (made[args.fileId]) tool_(server, name, args); return Promise.resolve({ payload: {} }); }
        if (name === 'download_file_content') pulled = pulled || 'x';
        return Promise.resolve({ payload: tool_(server, name, args) });
      } catch (e) { return Promise.reject(err('tool_error', e.message)); }
    },
  };
  mcp.server = s => Promise.resolve(new Proxy({}, { get: (t, n) => a => mcp.callTool(s, n, a).then(r => r.payload) }));
  const user = {
    id: () => Promise.resolve(MT_ME.id), me: () => Promise.resolve({ id: MT_ME.id, name: MT_ME.label }),
    isOwner: () => Promise.resolve(false), canEdit: () => Promise.resolve(false), can: () => Promise.resolve(true),
    profiles: ids => Promise.resolve(Object.fromEntries((ids || []).map(i => [i, { id: i, name: String(i).replace(/^g_/, '') }]))),
    search: () => Promise.resolve([]),
  };
  const caps = { db: { doc, collection: coll }, user, mcp, permissions: { state: () => Promise.resolve('granted'), request: () => Promise.resolve({}), manage: () => Promise.resolve() } };
  const claude = Object.freeze({ use: n => Promise.resolve(caps[n] || null) });
  /* ---- môi trường "trình duyệt" tối thiểu cho mã trang */
  const el = () => new Proxy(function () {}, {
    get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'style' || k === 'dataset' || k === 'classList' ? el()
      : k === 'children' || k === 'childNodes' ? [] : k === 'textContent' || k === 'innerHTML' || k === 'value' ? '' : el(),
    set: () => true, apply: () => undefined,
  });
  const mem = {}, storage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; }, clear: () => {} };
  const document = {
    head: null, body: el(), documentElement: el(), hidden: true, visibilityState: 'hidden', title: '', cookie: '',
    getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], getElementsByTagName: () => [], getElementsByClassName: () => [],
    createElement: () => el(), createTextNode: () => el(), createDocumentFragment: () => el(), addEventListener() {}, removeEventListener() {},
  };
  const win = {
    ANTAM_ONLINE: true, ANTAM_HOP: true, ANTAM_BG: true, ANTAM_GAS: true, ANTAM_MT: true,
    claude, document, localStorage: storage, sessionStorage: storage, location: { hash: '', href: 'https://maytruc/', search: '', pathname: '/', reload() {}, replace() {} },
    navigator: { userAgent: 'AnTam-MayTruc', onLine: true, language: 'vi' }, history: { replaceState() {}, pushState() {} }, screen: { width: 1280, height: 800 },
    innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1,
    setTimeout: setT, clearTimeout: clrT, setInterval: () => ++seq, clearInterval: () => {}, requestAnimationFrame: f => setT(f, 16), cancelAnimationFrame: clrT,
    queueMicrotask: f => Promise.resolve().then(f), addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, alert() {}, confirm: () => false, prompt: () => null,
    matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => el(), scrollTo() {}, print() {}, open: () => null, focus() {},
    btoa: s => Utilities.base64Encode(Utilities.newBlob(String(s)).getBytes()),
    TextEncoder: function () { this.encode = s => Uint8Array.from(Utilities.newBlob(String(s)).getBytes(), x => x & 255); },
    performance: { now: () => Date.now() - t0 }, console: { log() {}, info() {}, debug() {}, warn: (...a) => logs.push('warn: ' + a.map(String).join(' ').slice(0, 300)), error: (...a) => logs.push('error: ' + a.map(String).join(' ').slice(0, 300)) },
    crypto: { getRandomValues: a => { for (let i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256); return a; }, randomUUID: () => Utilities.getUuid() },
    structuredClone: clone,
  };
  // atob trả chuỗi byte (mỗi ký tự 1 byte) như trình duyệt
  win.atob = s => Utilities.base64Decode(String(s).replace(/\s/g, '')).map(x => String.fromCharCode(x & 255)).join('');
  win.TextDecoder = function () { this.decode = u => Utilities.newBlob(Array.from(u || [], x => (x > 127 ? x - 256 : x))).getDataAsString('UTF-8'); };
  win.URLSearchParams = mtUSP_();
  win.window = win.self = win.globalThis = win.parent = win.top = win;
  const env = new Proxy(win, {
    has: (t, k) => typeof k === 'string' && k !== 'undefined',
    get: (t, k) => (k in t ? t[k] : k in globalThis_() ? globalThis_()[k] : undefined),
    set: (t, k, v) => { t[k] = v; return true; },
  });
  /* ---- mã đồng bộ nền của web Kho, lấy từ trang An Tâm mới nhất */
  const src = mtSource_();
  const factory = new Function('env', 'with (env) { ' + src + '\n return hopAppKho; }');
  const hopAppKho = factory(env);
  hopAppKho();
  await settle();
  // chờ 1 lượt đồng bộ chạy trọn trong lần này (lượt đang chạy dở thì __bgSync trả kết quả cũ → chờ rồi gọi lại)
  let sy = null;
  for (let k = 0; k < 60 && Date.now() - t0 < 240000; k++) {
    const t1 = Date.now();
    if (win.__bgSync) { sy = await win.__bgSync(false); if (sy && ((sy.at || 0) >= t1 || (sy.err && k > 3))) break; }
    await settle();
  }
  if (!win.__bgSync) logs.push('đồng bộ nền chưa khởi động');
  await settle();
  const st = (win.__antamBg || {});
  /* ---- ghi dữ liệu thay đổi */
  let conflicts = 0, revOut = rev_();
  for (let i = 0; i < queue.length; i += 50) {
    const part = queue.slice(i, i + 50), r = JSON.parse(write_(MT_ME, part));
    revOut = r.rev;
    r.res.forEach((x, k) => { if (x.err) { if (x.code === 'conflict') conflicts++; else logs.push('ghi ' + part[k][1] + ': ' + x.err); } });
  }
  let inMod = '';
  try { inMod = DriveApp.getFileById((store['config/gas'] || {}).inFile).getLastUpdated().toISOString(); } catch (e) { inMod = '?'; }
  propSet_('mt', JSON.stringify({ rev: conflicts ? 0 : revOut, inMod, at: Date.now(), n: queue.length, out: pushed, s: Math.round((Date.now() - t0) / 1000) }));
  C.remove('mt-run');
  const res = { nhan: (sy && sy.n) || 0, gui: (sy && sy.pushed) || 0, ghi: queue.length, docs: Object.keys(touched).slice(0, 12), antamOut: pushed, trungLap: conflicts, giay: Math.round((Date.now() - t0) / 1000), loi: (sy && sy.err) || st.err || '', ghiChu: logs.slice(0, 15) };
  console.log('Máy trực: ' + JSON.stringify(res));
  return res;
}
// URLSearchParams tối thiểu (máy chủ Apps Script không có)
function mtUSP_() {
  const dec = x => decodeURIComponent(String(x).replace(/\+/g, ' ')), enc = x => encodeURIComponent(String(x)).replace(/%20/g, '+');
  return class {
    constructor(q) {
      this.l = [];
      if (typeof q === 'string') q.replace(/^\?/, '').split('&').filter(Boolean).forEach(kv => { const i = kv.indexOf('='); this.l.push(i < 0 ? [dec(kv), ''] : [dec(kv.slice(0, i)), dec(kv.slice(i + 1))]); });
      else if (q && typeof q[Symbol.iterator] === 'function') Array.from(q).forEach(([k, v]) => this.l.push([String(k), String(v)]));
      else if (q && typeof q === 'object') Object.keys(q).forEach(k => this.l.push([k, String(q[k])]));
    }
    get(k) { const x = this.l.find(e => e[0] === k); return x ? x[1] : null; }
    getAll(k) { return this.l.filter(e => e[0] === k).map(e => e[1]); }
    has(k) { return this.l.some(e => e[0] === k); }
    set(k, v) { this.delete(k); this.l.push([k, String(v)]); }
    append(k, v) { this.l.push([k, String(v)]); }
    delete(k) { this.l = this.l.filter(e => e[0] !== k); }
    forEach(f) { this.l.forEach(e => f(e[1], e[0], this)); }
    entries() { return this.l.map(e => e.slice())[Symbol.iterator](); }
    keys() { return this.l.map(e => e[0])[Symbol.iterator](); }
    values() { return this.l.map(e => e[1])[Symbol.iterator](); }
    [Symbol.iterator]() { return this.entries(); }
    toString() { return this.l.map(e => enc(e[0]) + '=' + enc(e[1])).join('&'); }
  };
}
function globalThis_() { return globalThis; }
function rows_lazyIdx_(idx) {
  const sh = sheet_('lazy'), n = sh.getLastRow() - 1;
  if (n > 0) sh.getRange(2, 1, n, 2).getValues().forEach((r, i) => { const p = String(r[0]).slice(1); if (p) idx[p] = i + 2; });
}
// mã phân hệ Kho (hopAppKho) trong an-tam-page.html mới nhất
function mtSource_() {
  const s = page(0).s, a = s.indexOf('\nfunction hopAppKho() {');
  if (a < 0) throw new Error('Không thấy mã web Kho trong an-tam-page.html');
  let b = s.indexOf('\nfunction hopApp', a + 10);
  const c = s.indexOf('</script>', a);
  if (b < 0 || (c >= 0 && c < b)) b = c;
  return s.slice(a, b);
}

// trang đăng nhập + kết nối dữ liệu (tạo từ loader.html)
const LOADER_HTML = "<!doctype html>\n<html lang=\"vi\"><head><meta charset=\"utf-8\">\n<style>\n:root { --brand: #1f4fd8; --ink: #1d2433; --muted: #667085; --line: #e3e6eb; }\n* { box-sizing: border-box; }\nhtml, body { margin: 0; height: 100%; font-family: \"Segoe UI\", Roboto, Arial, sans-serif; color: var(--ink); background: #f4f5f7; }\n[hidden] { display: none !important; }\n#app { position: fixed; inset: 0; width: 100%; height: 100%; border: 0; background: #fff; }\n.card { max-width: 380px; margin: 12vh auto 0; background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 26px 24px; box-shadow: 0 8px 30px rgba(0,0,0,.06); }\n.card h1 { margin: 0 0 4px; font-size: 24px; color: var(--brand); letter-spacing: .02em; }\n.card p { margin: 0 0 18px; color: var(--muted); font-size: 14px; }\nlabel { display: block; font-size: 14px; color: var(--muted); margin: 10px 0 4px; }\ninput, select { width: 100%; font: inherit; font-size: 16px; padding: 9px 10px; border: 1px solid #cfd4dc; border-radius: 8px; }\nbutton { font: inherit; cursor: pointer; border-radius: 8px; border: 1px solid var(--line); background: #fff; padding: 8px 14px; }\nbutton.pri { background: var(--brand); border-color: var(--brand); color: #fff; font-weight: 600; }\n.card button.pri { width: 100%; margin-top: 18px; padding: 11px; font-size: 16px; }\n.err { color: #c4320a; font-size: 14px; min-height: 1.2em; margin-top: 10px; }\n#wait { text-align: center; margin-top: 30vh; color: var(--muted); }\n#wait b { display: block; color: var(--brand); font-size: 22px; margin-bottom: 8px; }\n#bar { position: fixed; left: 50%; bottom: 14px; transform: translateX(-50%); z-index: 99; background: #1d2433; color: #fff; padding: 8px 14px; border-radius: 8px; font-size: 14px; max-width: calc(100vw - 32px); box-shadow: 0 6px 20px rgba(0,0,0,.25); }\n#tk { position: fixed; inset: 0; z-index: 90; background: rgba(15,20,30,.45); display: grid; place-items: start center; overflow: auto; padding: 6vh 12px; }\n#tk .box { background: #fff; border-radius: 12px; width: min(620px, 100%); padding: 20px; }\n#tk h2 { margin: 0 0 10px; font-size: 20px; }\n#tk h3 { margin: 18px 0 6px; font-size: 16px; }\n#tk table { width: 100%; border-collapse: collapse; font-size: 15px; }\n#tk td, #tk th { padding: 6px 4px; border-bottom: 1px solid var(--line); text-align: left; }\n#tk .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: end; }\n#tk .row > * { flex: 1 1 130px; }\n#tk .row > button { flex: 0 0 auto; }\n#tk-apps label { margin: 0; font-size: 13px; }\n#tk-apps select { font-size: 14px; padding: 6px; }\n#tk .top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }\n</style></head><body>\n<div id=\"wait\"><b>AN TÂM</b>Đang mở…</div>\n<form class=\"card\" id=\"login\" hidden autocomplete=\"on\">\n  <h1>AN TÂM</h1><p>Phần mềm quản lý – đăng nhập để dùng</p>\n  <label for=\"u\">Tên đăng nhập</label><input id=\"u\" name=\"username\" autocomplete=\"username\" required autocapitalize=\"none\">\n  <label for=\"pw\">Mật khẩu</label><input id=\"pw\" name=\"password\" type=\"password\" autocomplete=\"current-password\" required>\n  <button class=\"pri\" type=\"submit\">Đăng nhập</button>\n  <div class=\"err\" id=\"lerr\"></div>\n</form>\n<div id=\"bar\" hidden></div>\n<div id=\"tk\" hidden><div class=\"box\">\n  <div class=\"top\"><h2>Tài khoản đăng nhập</h2><button type=\"button\" id=\"tk-x\">Đóng</button></div>\n  <div id=\"tk-me\"></div>\n  <h3>Đổi mật khẩu của tôi</h3>\n  <div class=\"row\"><input id=\"tk-old\" type=\"password\" placeholder=\"Mật khẩu cũ\"><input id=\"tk-new\" type=\"password\" placeholder=\"Mật khẩu mới\"><button type=\"button\" id=\"tk-pw\">Đổi</button></div>\n  <div id=\"tk-adm\" hidden>\n    <h3>Tài khoản trong trang</h3>\n    <table><thead><tr><th>Tên đăng nhập</th><th>Tên hiển thị</th><th>Quyền · phân hệ được vào</th><th></th></tr></thead><tbody id=\"tk-list\"></tbody></table>\n    <h3>Thêm / sửa tài khoản</h3>\n    <div class=\"row\"><input id=\"tk-n\" placeholder=\"Tên đăng nhập (không dấu)\"><input id=\"tk-l\" placeholder=\"Tên hiển thị\"><input id=\"tk-p\" type=\"password\" placeholder=\"Mật khẩu (để trống: giữ nguyên)\">\n      <select id=\"tk-r\"><option value=\"user\">Nhân viên</option><option value=\"admin\">Chủ trang</option></select><button type=\"button\" class=\"pri\" id=\"tk-add\">Lưu</button></div>\n    <p style=\"margin:12px 0 4px;color:var(--muted);font-size:14px\">Phân hệ được vào (chủ trang vào tất cả; <b>Quản lý</b>: cài đặt, duyệt, phân quyền trong phân hệ):</p>\n    <div class=\"row\" id=\"tk-apps\"></div>\n  </div>\n  <div class=\"err\" id=\"tk-err\"></div>\n  <p style=\"margin-top:16px\"><button type=\"button\" id=\"tk-out\">Đăng xuất</button></p>\n</div></div>\n<script>\n(function () {\n  'use strict';\n  var KEY = 'antam.gas.token', token = '', me = null;\n  var $ = function (id) { return document.getElementById(id); };\n  function lsGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }\n  function lsSet(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* bỏ qua */ } }\n  // gọi hàm máy chủ Apps Script → Promise\n  function call(fn) {\n    var args = Array.prototype.slice.call(arguments, 1);\n    return new Promise(function (ok, no) {\n      var r = google.script.run.withSuccessHandler(ok).withFailureHandler(function (e) {\n        var err = new Error((e && e.message) || String(e)); err.code = /hết hạn – đăng nhập lại/.test(err.message) ? 'auth' : 'unavailable'; no(err);\n      });\n      r[fn].apply(r, args);\n    });\n  }\n  var barT = 0;\n  function bar(msg, ms) { var b = $('bar'); b.textContent = msg; b.hidden = !msg; clearTimeout(barT); if (msg && ms) barT = setTimeout(function () { b.hidden = true; }, ms); }\n\n  /* ====================================== kho dữ liệu (cùng cách gọi như kho dữ liệu claude.ai) */\n  var LAZY = /^(kho\\/TP\\/anh|giaoanh|kho\\/TP\\/hanhtrinh|log|errlog|apps\\/[a-z]+\\/errlog)\\//;\n  var store = {}, rev = 0, subs = new Set(), lazyCache = {}, pending = {}, queue = [], flushT = 0, sending = false;\n  var clone = function (o) { return o === undefined || o === null ? o : JSON.parse(JSON.stringify(o)); };\n  function merge(t, p) {\n    Object.keys(p).forEach(function (k) {\n      var v = p[k];\n      if (v && typeof v === 'object' && v.__delete__ === true) delete t[k];\n      else if (v && typeof v === 'object' && !Array.isArray(v) && t[k] && typeof t[k] === 'object' && !Array.isArray(t[k])) merge(t[k], v);\n      else t[k] = clone(v);\n    });\n    return t;\n  }\n  function err(code, m) { var e = new Error(m || code); e.code = code; return e; }\n  var notifyT = 0;\n  function notify() { clearTimeout(notifyT); notifyT = setTimeout(function () { subs.forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); }, 0); if (dbId) saveCache(); }\n  function snap(p, v) { return { id: p.split('/').pop(), exists: v !== undefined && v !== null, ref: { path: p }, data: function () { return clone(v === null ? undefined : v); } }; }\n  function lazyGet(p) {\n    if (!(p in lazyCache)) lazyCache[p] = call('lazyGet', token, p).then(function (s) { return JSON.parse(s); }, function (e) { delete lazyCache[p]; throw e; });\n    return lazyCache[p];\n  }\n  // gửi thay đổi lên máy chủ theo lô (trang không phải chờ). Thay đổi chưa lưu được giữ trong trình duyệt (IndexedDB 'q'):\n  // lỗi tạm / mất mạng / tải lại trang / tắt máy → lần sau gửi tiếp, không mất; máy chủ từ chối hẳn → trả bản máy chủ về trang\n  var failN = 0;\n  function enqueue(op, p, data) {\n    pending[p] = (pending[p] || 0) + 1;\n    var item = { op: [op, p, data === undefined ? null : clone(data)] };\n    item.done = new Promise(function (ok, no) { item.ok = ok; item.no = no; });\n    queue.push(item);\n    qSave();\n    clearTimeout(flushT); flushT = setTimeout(flush, 250);\n    return item.done;\n  }\n  function qSave() { idbKey('put', 'q', queue.map(function (x) { return x.op; })); }\n  function unpend(p) { pending[p]--; if (!pending[p]) delete pending[p]; }\n  function flush() {\n    if (sending || !queue.length || !token) return;\n    sending = true;\n    var batch = queue.splice(0, 60);\n    call('write', token, JSON.stringify(batch.map(function (x) { return x.op; }))).then(function (s) {\n      var r = JSON.parse(s), again = [], hard = '';\n      batch.forEach(function (x, i) {\n        var res = r.res[i] || {}, p = x.op[1];\n        if (!res.err) { unpend(p); x.ok(); return; }\n        if (res.code === 'retry') { again.push(x); return; } // lỗi tạm của Google: gửi lại\n        if (x.op[0] === 'update' && res.code === 'invalid_argument' && /chưa có/.test(res.err) && !LAZY.test(p) && store[p]) {\n          x.op = ['set', p, clone(store[p])]; again.push(x); return; // máy chủ chưa có tài liệu này: gửi nguyên bản trên máy\n        }\n        unpend(p); x.no(err(res.code, res.err)); hard = res.err;\n        // máy chủ từ chối hẳn: trả lại đúng bản máy chủ (không để trang hiện dữ liệu chưa lưu)\n        if (!LAZY.test(p) && 'cur' in res && !pending[p]) { if (res.cur === null) delete store[p]; else store[p] = res.cur; notify(); }\n      });\n      queue = again.concat(queue); qSave();\n      if (again.length) { failN++; bar('⚠ Còn ' + queue.length + ' thay đổi chưa lưu lên máy chủ – đang tự lưu lại, đừng tắt trang…'); return wait(Math.min(30000, 2000 * failN)); }\n      failN = 0;\n      if (hard) bar('Không lưu được: ' + hard, 15000);\n    }, function (e) {\n      // mất kết nối / máy chủ bận: giữ lại, thử lại sau\n      queue = batch.concat(queue); qSave(); failN++;\n      if (e.code === 'auth') { sending = false; relogin(); return 'stop'; }\n      bar('⚠ Mất kết nối – còn ' + queue.length + ' thay đổi chưa lưu, đang thử lưu lại…');\n      return wait(Math.min(30000, 2000 * failN));\n    }).then(function (x) {\n      if (x === 'stop') return;\n      sending = false;\n      if (queue.length) flush(); else if (!failN) bar('');\n    });\n  }\n  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }\n  var resyncT = 0;\n  function resync() { clearTimeout(resyncT); resyncT = setTimeout(function () { pollNow(true); }, 1500); }\n  function local(p) { return LAZY.test(p) ? undefined : store[p]; }\n\n  function doc(p) {\n    var lazy = LAZY.test(p);\n    return {\n      id: p.split('/').pop(), path: p,\n      get: function () { return lazy ? lazyGet(p).then(function (v) { return snap(p, v); }) : Promise.resolve(snap(p, store[p])); },\n      set: function (v) {\n        if (lazy) { lazyCache[p] = Promise.resolve(clone(v)); return enqueue('set', p, v); }\n        store[p] = clone(v); notify(); enqueue('set', p, v).catch(function () {}); return Promise.resolve();\n      },\n      update: function (v) {\n        if (lazy) { delete lazyCache[p]; return enqueue('update', p, v).then(function () { notify(); }); }\n        if (store[p] === undefined || store[p] === null) return Promise.reject(err('invalid_argument', 'Tài liệu chưa có: ' + p));\n        merge(store[p], clone(v)); notify(); enqueue('update', p, v).catch(function () {}); return Promise.resolve();\n      },\n      delete: function () {\n        if (lazy) { lazyCache[p] = Promise.resolve(null); return enqueue('delete', p); }\n        delete store[p]; notify(); enqueue('delete', p).catch(function () {}); return Promise.resolve();\n      },\n      acquire: function (o) { o = o || {}; return call('lease', token, p, String(o.holder || 'x'), o.ttlMs || 3000, false); },\n      release: function (o) { o = o || {}; return call('lease', token, p, String(o.holder || 'x'), 0, true); },\n      onSnapshot: function (fn, efn) {\n        var last = '@';\n        var f = function () {\n          var pr = lazy ? lazyGet(p) : Promise.resolve(store[p]);\n          pr.then(function (v) { var j = JSON.stringify(v) || '~'; if (j === last) return; last = j; fn(snap(p, v)); }, function (e) { if (efn) efn(e); });\n        };\n        subs.add(f); setTimeout(f, 0);\n        return function () { subs.delete(f); };\n      }\n    };\n  }\n  function cmp(x, op, v) {\n    return op === '==' ? x === v : op === '>=' ? x >= v : op === '<=' ? x <= v : op === '>' ? x > v : op === '<' ? x < v\n      : op === 'in' ? (v || []).indexOf(x) >= 0 : op === 'not-in' ? (v || []).indexOf(x) < 0 : op === '!=' ? x !== v\n      : op === 'array-contains' ? Array.isArray(x) && x.indexOf(v) >= 0 : true;\n  }\n  function coll(p, q) {\n    q = q || { w: [], o: null, l: 0 };\n    var lazy = LAZY.test(p + '/x');\n    function rows() {\n      if (lazy) return call('lazyList', token, p, { w: q.w }).then(function (s) { return JSON.parse(s).map(function (x) { return snap(p + '/' + x[0], x[1]); }); });\n      var pre = p + '/';\n      return Promise.resolve(Object.keys(store).filter(function (k) { return k.indexOf(pre) === 0 && k.slice(pre.length).indexOf('/') < 0 && store[k] != null; })\n        .map(function (k) { return snap(k, store[k]); }));\n    }\n    function run() {\n      return rows().then(function (ds) {\n        q.w.forEach(function (w) { ds = ds.filter(function (d) { return cmp((d.data() || {})[w[0]], w[1], w[2]); }); });\n        if (q.o) ds.sort(function (a, b) { var x = (a.data() || {})[q.o[0]], y = (b.data() || {})[q.o[0]]; return (x < y ? -1 : x > y ? 1 : 0) * (q.o[1] === 'desc' ? -1 : 1); });\n        else ds.sort(function (a, b) { return a.id < b.id ? -1 : 1; });\n        if (q.l) ds = ds.slice(0, q.l);\n        return { docs: ds, size: ds.length, empty: !ds.length, forEach: function (f) { ds.forEach(f); }, docChanges: function () { return []; } };\n      });\n    }\n    var ext = function (o) { return coll(p, Object.assign({}, q, o)); };\n    return {\n      path: p, id: p.split('/').pop(),\n      where: function (f, op, v) { return ext({ w: q.w.concat([[f, op, v]]) }); },\n      orderBy: function (f, d) { return ext({ o: [f, d || 'asc'] }); },\n      limit: function (n) { return ext({ l: n }); },\n      get: run,\n      doc: function (id) { return doc(p + '/' + (id || Math.random().toString(36).slice(2, 12))); },\n      add: function (v) { var d = doc(p + '/' + Math.random().toString(36).slice(2, 12)); return d.set(v).then(function () { return d; }); },\n      onSnapshot: function (fn, efn) {\n        var last;\n        var f = function () { run().then(function (r) { var j = JSON.stringify(r.docs.map(function (d) { return [d.id, d.data()]; })); if (j === last) return; last = j; fn(r); }, function (e) { if (efn) efn(e); }); };\n        subs.add(f); setTimeout(f, 0);\n        return function () { subs.delete(f); };\n      }\n    };\n  }\n  // thay đổi của người khác\n  var pollT = 0, polling = false, pollAgain = false, pollErr = 0;\n  function pollNow(force) {\n    if (polling && force) pollAgain = true;\n    if (polling || !token) return;\n    polling = true; clearTimeout(pollT);\n    var t0 = Date.now(), lp = false;\n    // trang đang xem: hỏi kiểu \"chờ\" – máy chủ trả về ngay khi có người ghi (thấy thay đổi của máy khác sau ~1 giây)\n    call('poll', token, force ? 0 : rev, document.hidden || force ? 0 : 15000).then(function (s) {\n      var r = JSON.parse(s), ch = false;\n      lp = !!r.lp; pollErr = 0;\n      if (r.db && dbId && r.db !== dbId) { idb('del').then(function () { location.reload(); }); return; }\n      if (r.ch) Object.keys(r.ch).forEach(function (p) {\n        if (pending[p]) return; // đang chờ lưu: giữ bản trên máy\n        var v = r.ch[p], j = JSON.stringify(v), o = JSON.stringify(store[p] === undefined ? null : store[p]);\n        if (j === o) return;\n        if (v === null) delete store[p]; else store[p] = v;\n        ch = true;\n      });\n      (r.lazy || []).forEach(function (p) { if (!pending[p] && p in lazyCache) { delete lazyCache[p]; ch = true; } });\n      if (force) Object.keys(lazyCache).forEach(function (p) { if (!pending[p]) delete lazyCache[p]; });\n      rev = Math.max(rev, r.rev);\n      if (ch || force) notify();\n    }, function (e) { pollErr++; if (e.code === 'auth') relogin(); }).then(function () {\n      polling = false;\n      if (pollAgain) { pollAgain = false; return pollNow(true); }\n      // máy chủ cũ (chưa hỏi kiểu chờ được): 2 giây/lần; lỗi mạng: thưa dần; tab ẩn: 15 giây\n      pollT = setTimeout(pollNow, document.hidden ? 15000 : pollErr ? Math.min(30000, 2000 * pollErr) : lp ? 150 : 2000);\n    });\n  }\n  document.addEventListener('visibilitychange', function () { if (!document.hidden) pollNow(); });\n\n  var userCap = {\n    id: function () { return Promise.resolve(me.id); },\n    me: function () { return Promise.resolve({ id: me.id, name: me.label || me.name }); },\n    isOwner: function () { return Promise.resolve(me.role === 'admin'); },\n    canEdit: function () { return Promise.resolve(me.role === 'admin'); },\n    can: function () { return Promise.resolve(true); },\n    profiles: function (ids) {\n      var o = {}; (ids || []).forEach(function (i) { var n = String(i).replace(/^g_/, ''); o[i] = { id: i, name: (accCache[n] && accCache[n].label) || n }; }); return Promise.resolve(o);\n    },\n    search: function (q) {\n      return Promise.resolve(Object.keys(accCache).filter(function (n) { return !q || (n + ' ' + accCache[n].label).toLowerCase().indexOf(String(q).toLowerCase()) >= 0; })\n        .map(function (n) { return { id: 'g_' + n, name: accCache[n].label || n }; }));\n    }\n  };\n  var accCache = {};\n  function saveBlob(o) {\n    var data = o.data instanceof Blob ? o.data : new Blob([o.data == null ? '' : o.data], { type: o.mimeType || 'application/octet-stream' });\n    var a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = o.filename || 'tai-ve';\n    document.body.appendChild(a); a.click(); a.remove();\n    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);\n    return Promise.resolve({ status: 'saved' });\n  }\n  var mcp = {\n    callTool: function (server, name, args) {\n      return call('tool', token, server, name, args || {}).then(function (payload) { return { payload: payload }; },\n        function (e) { var x = err('tool_error', e.message); throw x; });\n    },\n    server: function (s) { return Promise.resolve(new Proxy({}, { get: function (t, n) { return function (a) { return mcp.callTool(s, n, a).then(function (r) { return r.payload; }); }; } })); }\n  };\n  var perm = { state: function () { return Promise.resolve('granted'); }, request: function () { return Promise.resolve({}); }, manage: function () { return Promise.resolve(); } };\n  var caps = { db: { doc: doc, collection: coll }, user: userCap, downloads: { save: saveBlob }, mcp: mcp, permissions: perm };\n  window.claude = Object.freeze({ use: function (n) { return Promise.resolve(caps[n] || null); } });\n\n  /* ====================================== đăng nhập + mở trang */\n  function showLogin(msg) {\n    $('wait').hidden = true; $('login').hidden = false; $('lerr').textContent = msg || '';\n    var f = $('app'); if (f) f.remove();\n    setTimeout(function () { $('u').focus(); }, 50);\n  }\n  function relogin() { token = ''; lsSet(KEY, ''); idb('del'); showLogin('Phiên đăng nhập hết hạn – đăng nhập lại.'); }\n  $('login').addEventListener('submit', function (e) {\n    e.preventDefault();\n    $('lerr').textContent = 'Đang đăng nhập…';\n    call('login', $('u').value, $('pw').value).then(function (r) { token = r.token; lsSet(KEY, token); $('pw').value = ''; start(); },\n      function (e) { $('lerr').textContent = e.message; });\n  });\n  var pageHtml = null;\n  function loadPage() {\n    if (pageHtml) return pageHtml;\n    var LEN = 450000;\n    pageHtml = call('page', 0, LEN).then(function (r) {\n      var parts = [Promise.resolve(r.s)];\n      for (var i = LEN; i < r.n; i += LEN) parts.push(call('page', i, LEN).then(function (x) { return x.s; }));\n      return Promise.all(parts).then(function (a) { return a.join(''); });\n    });\n    pageHtml.catch(function () { pageHtml = null; });\n    return pageHtml;\n  }\n  // bản sao dữ liệu trong trình duyệt (IndexedDB): lần sau chỉ tải phần thay đổi\n  var dbId = '', saveT = 0;\n  function idb(mode, val) {\n    return new Promise(function (ok) {\n      try {\n        var rq = indexedDB.open('antam-gas', 1);\n        rq.onupgradeneeded = function () { rq.result.createObjectStore('c'); };\n        rq.onerror = function () { ok(null); };\n        rq.onsuccess = function () {\n          try {\n            var tx = rq.result.transaction('c', mode === 'get' ? 'readonly' : 'readwrite'), st = tx.objectStore('c');\n            var r = mode === 'get' ? st.get('data') : mode === 'del' ? st.delete('data') : st.put(val, 'data');\n            r.onsuccess = function () { ok(mode === 'get' ? r.result || null : true); }; r.onerror = function () { ok(null); };\n          } catch (e) { ok(null); }\n        };\n      } catch (e) { ok(null); }\n    });\n  }\n  function idbKey(mode, key, val) {\n    return new Promise(function (ok) {\n      try {\n        var rq = indexedDB.open('antam-gas', 1);\n        rq.onupgradeneeded = function () { rq.result.createObjectStore('c'); };\n        rq.onerror = function () { ok(null); };\n        rq.onsuccess = function () {\n          try {\n            var tx = rq.result.transaction('c', mode === 'get' ? 'readonly' : 'readwrite'), st = tx.objectStore('c');\n            var r = mode === 'get' ? st.get(key) : st.put(val, key);\n            r.onsuccess = function () { ok(mode === 'get' ? r.result || null : true); }; r.onerror = function () { ok(null); };\n          } catch (e) { ok(null); }\n        };\n      } catch (e) { ok(null); }\n    });\n  }\n  // thay đổi chưa lưu từ lần mở trước (tắt trang / mất mạng / máy chủ lỗi): áp lại vào dữ liệu trên máy rồi gửi tiếp\n  function qRestore() {\n    return idbKey('get', 'q').then(function (ops) {\n      if (!ops || !ops.length || queue.length) return;\n      ops.forEach(function (o) {\n        var p = o[1];\n        if (!LAZY.test(p)) {\n          if (o[0] === 'set') store[p] = clone(o[2]);\n          else if (o[0] === 'update' && store[p]) merge(store[p], clone(o[2]));\n          else if (o[0] === 'delete') delete store[p];\n        }\n        enqueue(o[0], p, o[2]).catch(function () {});\n      });\n      bar('Đang lưu ' + ops.length + ' thay đổi chưa lưu từ lần mở trước…', 8000);\n    });\n  }\n  function saveCache() { clearTimeout(saveT); saveT = setTimeout(function () { if (dbId && rev) idb('put', { db: dbId, rev: rev, docs: store }); }, 4000); }\n  function fullBoot() {\n    var docs = {}, first = null;\n    function part(from) {\n      return call('boot', token, from).then(function (s) {\n        var b = JSON.parse(s);\n        if (!first) first = b;\n        Object.keys(b.docs).forEach(function (k) { docs[k] = b.docs[k]; });\n        $('wait').lastChild.textContent = 'Đang tải dữ liệu… ' + Object.keys(docs).length + ' mục';\n        return b.next ? part(b.next) : null;\n      });\n    }\n    return part(0).then(function () { store = docs; rev = first.rev; dbId = first.db; me = first.me; });\n  }\n  function cachedBoot() {\n    return idb('get').then(function (c) {\n      if (!c || !c.db || !c.rev) return fullBoot();\n      return Promise.all([call('whoami', token), call('poll', token, c.rev)]).then(function (x) {\n        var r = JSON.parse(x[1]);\n        if (r.db !== c.db || r.rev < c.rev) return fullBoot();\n        me = x[0]; store = c.docs; rev = c.rev; dbId = c.db;\n        Object.keys(r.ch || {}).forEach(function (p) { if (r.ch[p] === null) delete store[p]; else store[p] = r.ch[p]; });\n        rev = Math.max(rev, r.rev);\n      });\n    });\n  }\n  function start() {\n    $('login').hidden = true; $('wait').hidden = false;\n    Promise.all([cachedBoot().then(qRestore), loadPage()]).then(function (x) {\n      lazyCache = {}; saveCache();\n      if (me.role === 'admin') call('accounts', token, { a: 'list' }).then(fillAcc, function () {});\n      var f = document.createElement('iframe');\n      f.id = 'app'; f.title = 'An Tâm';\n      f.setAttribute('allow', 'clipboard-read; clipboard-write; camera; microphone; geolocation; fullscreen; screen-wake-lock');\n      f.srcdoc = '<!doctype html><html lang=\"vi\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">' +\n        '<style>html,body{margin:0}</style><script>window.claude = parent.claude; window.ANTAM_GAS = true;<\\/script></head><body>' + x[1] + '</body></html>';\n      document.body.appendChild(f);\n      $('wait').hidden = true;\n      setInterval(function () { try { var t = f.contentDocument && f.contentDocument.title; if (t && document.title !== t) document.title = t; } catch (e) { /* bỏ qua */ } }, 1500);\n      pollT = setTimeout(pollNow, 1000);\n      if (queue.length) flush(); // thay đổi còn chờ (đăng nhập lại / lần mở trước): gửi tiếp\n    }, function (e) {\n      if (e.code === 'auth') return relogin();\n      $('wait').innerHTML = '<b>AN TÂM</b>Không mở được: ' + e.message.replace(/[<&]/g, '') + '<br><br><button onclick=\"location.reload()\">Thử lại</button>';\n    });\n  }\n  // cảnh báo khi còn thay đổi chưa lưu\n  addEventListener('beforeunload', function (e) { if (queue.length || sending) { e.preventDefault(); e.returnValue = ''; } });\n\n  /* ====================================== tài khoản (mở từ thanh phân hệ › Tài khoản đăng nhập) */\n  var APPN = [['dh', 'Đóng hàng'], ['kho', 'Kho'], ['giao', 'Giao hàng'], ['cc', 'Chấm công'], ['kt', 'Kế toán bán hàng'], ['quy', 'Quỹ tiền mặt']];\n  function appsBox() {\n    var box = $('tk-apps'); if (box.firstChild) return;\n    APPN.forEach(function (a) {\n      var l = document.createElement('label'), sel = document.createElement('select');\n      sel.id = 'tk-a-' + a[0];\n      (a[0] === 'dh' ? [['', 'Không vào'], ['nv', 'Nhập liệu'], ['dp', 'Điều phối'], ['ql', 'Quản lý']] : [['', 'Không vào'], ['nv', 'Nhân viên'], ['ql', 'Quản lý']]).forEach(function (o) { var x = document.createElement('option'); x.value = o[0]; x.textContent = o[1]; sel.appendChild(x); });\n      l.appendChild(document.createTextNode(a[1])); l.appendChild(sel); box.appendChild(l);\n    });\n    $('tk-r').onchange = appsLock;\n  }\n  function appsLock() { var ad = $('tk-r').value === 'admin'; APPN.forEach(function (a) { var x = $('tk-a-' + a[0]); x.disabled = ad; if (ad) x.value = 'ql'; }); }\n  function appsSet(o) { appsBox(); APPN.forEach(function (a) { $('tk-a-' + a[0]).value = (o || {})[a[0]] || ''; }); appsLock(); }\n  function appsGet() { var o = {}; APPN.forEach(function (a) { var v = $('tk-a-' + a[0]).value; if (v) o[a[0]] = v; }); return o; }\n  function appsText(u) {\n    if (u.role === 'admin') return 'Chủ trang (tất cả)';\n    var t = APPN.filter(function (a) { return (u.apps || {})[a[0]]; }).map(function (a) { return a[1] + (u.apps[a[0]] === 'ql' ? ' (QL)' : u.apps[a[0]] === 'dp' ? ' (ĐP)' : ''); });\n    return t.length ? t.join(', ') : 'Chưa được vào phân hệ nào';\n  }\n  function fillAcc(list) {\n    appsBox();\n    accCache = {}; list.forEach(function (u) { accCache[u.name] = u; });\n    var tb = $('tk-list'); tb.innerHTML = '';\n    list.forEach(function (u) {\n      var tr = document.createElement('tr');\n      [u.name, u.label, appsText(u)].forEach(function (t) { var td = document.createElement('td'); td.textContent = t; tr.appendChild(td); });\n      var td = document.createElement('td'), ed = document.createElement('button'), del = document.createElement('button');\n      ed.type = del.type = 'button'; ed.textContent = 'Sửa'; del.textContent = 'Xóa';\n      ed.onclick = function () { $('tk-n').value = u.name; $('tk-l').value = u.label; $('tk-r').value = u.role; appsSet(u.apps); $('tk-p').value = ''; $('tk-p').focus(); };\n      del.onclick = function () { if (confirm('Xóa tài khoản ' + u.name + '?')) accDo({ a: 'del', name: u.name }); };\n      td.appendChild(ed); td.appendChild(document.createTextNode(' ')); td.appendChild(del); tr.appendChild(td); tb.appendChild(tr);\n    });\n  }\n  function accDo(q) {\n    $('tk-err').textContent = 'Đang lưu…';\n    return call('accounts', token, q).then(function (r) { $('tk-err').textContent = 'Đã lưu.'; if (Array.isArray(r)) fillAcc(r); return r; },\n      function (e) { $('tk-err').textContent = e.message; if (e.code === 'auth') relogin(); });\n  }\n  window.antamGas = {\n    me: function () { return me; },\n    accounts: function () {\n      $('tk').hidden = false; $('tk-err').textContent = '';\n      $('tk-me').textContent = 'Đang đăng nhập: ' + (me.label || me.name) + ' (' + me.name + ') · ' + appsText(me);\n      $('tk-adm').hidden = me.role !== 'admin';\n      if (me.role === 'admin') call('accounts', token, { a: 'list' }).then(fillAcc, function () {});\n    }\n  };\n  $('tk-x').onclick = function () { $('tk').hidden = true; };\n  $('tk-pw').onclick = function () { accDo({ a: 'pass', old: $('tk-old').value, pass: $('tk-new').value }).then(function (r) { if (r) { bar('Đã đổi mật khẩu – đăng nhập lại.', 4000); relogin(); $('tk').hidden = true; } }); };\n  $('tk-add').onclick = function () {\n    var n = $('tk-n').value.trim();\n    accDo({ a: 'add', edit: !!accCache[n.toLowerCase()], name: n, label: $('tk-l').value.trim() || n, pass: $('tk-p').value, role: $('tk-r').value, apps: appsGet() })\n      .then(function (r) { if (r) { $('tk-n').value = $('tk-l').value = $('tk-p').value = ''; appsSet({}); } });\n  };\n  $('tk-out').onclick = function () { $('tk').hidden = true; relogin(); $('lerr').textContent = ''; };\n\n  token = lsGet(KEY);\n  if (token) call('whoami', token).then(function () { start(); }, function () { relogin(); $('lerr').textContent = ''; });\n  else showLogin('');\n  loadPage();\n})();\n</script>\n</body></html>\n";
