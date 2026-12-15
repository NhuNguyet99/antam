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
function users_() { return JSON.parse(PropertiesService.getScriptProperties().getProperty('users') || '{}'); }
function saveUsers_(u) { PropertiesService.getScriptProperties().setProperty('users', JSON.stringify(u)); }
function hash_(salt, pass) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + '|' + pass, Utilities.Charset.UTF_8)); }
function mkUser_(name, pass, role, label) { const salt = Utilities.getUuid(); return { salt, h: hash_(salt, pass), role: role === 'admin' ? 'admin' : 'user', label: String(label || name).slice(0, 60) }; }
function sign_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, PropertiesService.getScriptProperties().getProperty('secret'))); }
function cleanName_(n) { return String(n || '').trim().toLowerCase().replace(/\s+/g, ''); }

function login(name, pass) {
  name = cleanName_(name);
  const u = users_()[name];
  Utilities.sleep(300);
  if (!u || u.h !== hash_(u.salt, String(pass || ''))) throw new Error('Sai tên đăng nhập hoặc mật khẩu');
  const exp = Date.now() + TOKEN_DAYS * 864e5, body = name + '|' + exp + '|' + u.salt.slice(0, 8);
  return { token: body + '|' + sign_(body), user: pub_(name, u) };
}
function pub_(name, u) { return { id: 'g_' + name, name: name, label: u.label || name, role: u.role }; }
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
  const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('sheet'));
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
const rev_ = () => Number(PropertiesService.getScriptProperties().getProperty('rev')) || 1;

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
const dbId_ = () => { const P = PropertiesService.getScriptProperties(); return P.getProperty('sheet') + ':' + (P.getProperty('gen') || '0'); };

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
  P.setProperty('gen', String(Date.now())); P.setProperty('rev', String(rev_() + 1));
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
function write(token, ops) {
  const me = auth_(token);
  ops = typeof ops === 'string' ? JSON.parse(ops) : ops;
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const P = PropertiesService.getScriptProperties();
    let rev = rev_();
    const sheets = {}, idx = {};
    const load = k => {
      if (sheets[k]) return;
      const sh = sheet_(k), n = sh.getLastRow() - 1;
      sheets[k] = sh; idx[k] = {};
      if (n > 0) sh.getRange(2, 1, n, 1).getValues().forEach((r, i) => { idx[k][String(r[0]).slice(1)] = i + 2; });
    };
    const res = ops.map(([op, path, data]) => {
      try {
        if (!/^[A-Za-z0-9_\-.~:@+]+(\/[A-Za-z0-9_\-.~:@+]+)*$/.test(path) || path.split('/').length % 2) throw ce_('invalid_argument', 'Đường dẫn sai: ' + path);
        if (ADMIN_WRITE.test(path) && me.role !== 'admin') throw ce_('permission_denied', 'Chỉ chủ trang được sửa mục này');
        const k = LAZY.test(path) ? 'lazy' : 'main';
        load(k);
        const sh = sheets[k], at = idx[k][path];
        let cur = null;
        if (at) cur = parse_(sh.getRange(at, 1, 1, sh.getLastColumn()).getValues()[0]);
        let next;
        if (op === 'set') next = data;
        else if (op === 'update') { if (cur == null) throw ce_('invalid_argument', 'Tài liệu chưa có: ' + path); next = merge_(cur, data || {}); }
        else if (op === 'delete') { if (cur == null) return { ok: true }; next = null; }
        else throw ce_('invalid_argument', 'Thao tác lạ ' + op);
        rev++;
        const r = row_(path, rev, next);
        const w = Math.max(r.length, sh.getLastColumn());
        while (r.length < w) r.push('');
        if (sh.getMaxColumns() < w) sh.insertColumnsAfter(sh.getMaxColumns(), w - sh.getMaxColumns());
        const row = at || (idx[k][path] = Math.max(sh.getLastRow(), 1) + 1);
        sh.getRange(row, 1, 1, w).setNumberFormat('@').setValues([r]);
        return { ok: true };
      } catch (e) { return { err: e.message, code: e.code || 'error' }; }
    });
    P.setProperty('rev', String(rev));
    SpreadsheetApp.flush();
    return JSON.stringify({ rev, res });
  } finally { lock.releaseLock(); }
}
function ce_(code, msg) { const e = new Error(msg); e.code = code; return e; }

// thay đổi từ người khác kể từ phiên bản `since`: {rev, ch:{đường dẫn: nội dung|null}, lazy:[đường dẫn]}
function poll(token, since) {
  auth_(token);
  const rev = rev_();
  if (rev <= since) return JSON.stringify({ rev, db: dbId_() });
  const out = { rev, db: dbId_(), ch: {}, lazy: [] };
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
function lease(token, path, holder, ttlMs, release) {
  auth_(token);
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
function tool(token, server, name, args) {
  auth_(token);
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
