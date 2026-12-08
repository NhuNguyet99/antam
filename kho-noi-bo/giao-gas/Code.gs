/* Giao hàng An Tâm – Google Apps Script (trang cho người giao, KHÔNG cần tài khoản claude.ai).
   Người giao mở link Ứng dụng web (…/exec), đăng nhập bằng nick + mã PIN (tài khoản giao hàng tạo ở web Kho An Tâm),
   xem tuyến của mình, báo Đã giao / Không giao kèm ảnh, lưu vị trí khách, bật chia sẻ hành trình (GPS điện thoại).

   Dữ liệu trao đổi với An Tâm (claude.ai) qua thư mục Google Drive "Giao hàng An Tâm" của chủ tài khoản:
     antam-out-<giờ>.json  An Tâm ghi (web Kho đang mở, mỗi phút khi có thay đổi): tài khoản giao hàng (mã PIN đã băm),
                           tuyến từng người các ngày gần đây, kết quả giao, vị trí khách. Trang này đọc tệp mới nhất, xóa tệp cũ.
     giao-in.json          trang này ghi: kết quả giao, vị trí khách, hành trình, ảnh (tệp ảnh trong thư mục con "anh").
                           An Tâm đọc tệp này mỗi phút rồi gộp vào dữ liệu kho.
   Cài đặt: xem README.md (chạy hàm caiDat 1 lần, triển khai Ứng dụng web: Thực thi dưới dạng Tôi, Bất kỳ ai). */
// thư mục Drive "Giao hàng An Tâm" và tệp giao-in.json đã tạo sẵn (caiDat chỉ cần khi muốn tạo thư mục khác)
const FOLDER_ID = '1RFCKFCvZxVnw7rh_nXIUpJkio6_OnNPj';
const IN_FILE_ID = '18-QM5PcdO0On5eNCEjP4LlLMwz3HIZJO';
const TZ = 'Asia/Ho_Chi_Minh';
const KEEP_DAYS = 7;       // giữ kết quả giao / ảnh 7 ngày trong giao-in.json (An Tâm đã chép về)
const TRACK_DAYS = 2;      // hành trình giữ hôm nay + hôm qua
const TRACK_MAX = 4000;
const PHOTO_MAX = 900000;  // ký tự data URL
const MAPS_URL = /^https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps|(?:www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)[^\s"'<>]*$/i;
const PHOTO_REF = /^(?:[ad]:[A-Za-z0-9_-]{4,64}|g:[A-Za-z0-9_-]{10,80})$/;

function doGet() {
  // bản 1 tệp có sẵn GIAO_HTML; bản dán ngắn (Dan-Vao-Apps-Script.gs) đọc trang từ tệp giao.html trong thư mục Drive (PAGE_ID)
  const html = typeof GIAO_HTML === 'string' ? GIAO_HTML
    : typeof PAGE_ID === 'string' && PAGE_ID ? DriveApp.getFileById(pageId_()).getBlob().getDataAsString('UTF-8')
    : HtmlService.createHtmlOutputFromFile('giao').getContent();
  return HtmlService.createHtmlOutput(html).setTitle('Giao hàng An Tâm')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

// tệp giao.html mới nhất trong thư mục (xem lại mỗi 30 giây) – đăng trang mới là người giao thấy ngay, không chờ bộ nhớ đệm 5 phút của bản dán
function pageId_() {
  const c = CacheService.getScriptCache();
  let id = c.get('pageId');
  if (!id) {
    try {
      const it = DriveApp.getFolderById(props_().folder).searchFiles("title = 'giao.html' and trashed = false");
      let f = null;
      while (it.hasNext()) { const x = it.next(); if (!f || x.getDateCreated() > f.getDateCreated()) f = x; }
      id = f ? f.getId() : '';
    } catch (e) { id = ''; }
    id = id || PAGE_ID;
    c.put('pageId', id, 30);
  }
  return id;
}

/* Cài đặt 1 lần: Apps Script › chọn hàm caiDat › ▶ Chạy (cho phép quyền Google Drive). Xem dòng "Mã kết nối" ở Nhật ký thực thi,
   dán vào web Kho An Tâm › Cài đặt & dữ liệu › 🌐 Giao hàng trên Google. Chạy lại không tạo trùng. */
function caiDat() {
  const P = PropertiesService.getScriptProperties();
  let folder = null, inFile = null;
  try { folder = DriveApp.getFolderById(P.getProperty('folder') || FOLDER_ID); if (folder.isTrashed()) folder = null; } catch (e) { folder = null; }
  if (!folder) { folder = DriveApp.createFolder('Giao hàng An Tâm'); P.setProperty('folder', folder.getId()); }
  try { inFile = DriveApp.getFileById(P.getProperty('inFile') || IN_FILE_ID); if (inFile.isTrashed()) inFile = null; } catch (e) { inFile = null; }
  if (!inFile) {
    inFile = folder.createFile('giao-in.json', JSON.stringify(emptyState_()), 'application/json');
    P.setProperty('inFile', inFile.getId());
  }
  const code = folder.getId() + '.' + inFile.getId();
  console.log('Thư mục: ' + folder.getUrl());
  console.log('Mã kết nối: ' + code);
}

/* Trang người giao gọi: google.script.run.api(method, path, body, token) → chuỗi JSON {ok, data} hoặc {error, status} */
function api(method, path, body, token) {
  try {
    const u = String(path || '').split('?'), q = {};
    (u[1] || '').split('&').forEach(kv => { const p = kv.split('='); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); });
    return JSON.stringify({ ok: true, data: route_(String(method || 'GET'), u[0], q, body || {}, String(token || '')) });
  } catch (e) {
    if (e && e.status) return JSON.stringify({ error: e.message, status: e.status });
    console.error(e && e.stack || e);
    return JSON.stringify({ error: 'Lỗi trang giao hàng: ' + ((e && e.message) || e), status: 500 });
  }
}

function err_(status, msg) { const e = new Error(msg); e.status = status; return e; }
function text_(v) { return v == null ? '' : String(v).trim(); }
function nowStr_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'); }
function today_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function addDays_(d, n) { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
function validDate_(d) { d = text_(d); if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) throw err_(400, 'Ngày không hợp lệ'); return d; }
function normNick_(v) { return text_(v).replace(/\s+/g, '').toLowerCase(); }
function custKey_(r) { return text_(r.key) || text_(r.crm) || text_(r.code) || text_(r.cust); }
function pinHash_(salt, pin) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + ':' + pin, Utilities.Charset.UTF_8)
    .map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
}
function publicDriver_(id, d) { return { id: id, nick: d.nick || '', name: d.name || '', phone: d.phone || '', routes: [], active: d.active !== false, has_pin: true }; }
function cleanGps_(v) {
  if (!v || typeof v !== 'object') return null;
  const lat = Number(v.lat), lng = Number(v.lng);
  if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) return null;
  const acc = typeof v.acc === 'number' && isFinite(v.acc) ? Math.round(v.acc * 10) / 10 : null;
  return { lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6, acc: acc };
}
function cleanPts_(a) {
  return (Array.isArray(a) ? a : []).slice(0, 600).map(p => {
    if (!Array.isArray(p)) return null;
    const t = Math.round(Number(p[0])), g = cleanGps_({ lat: p[1], lng: p[2] }), acc = Number(p[3]);
    return g && t >= 0 && t < 172800 ? [t, Math.round(g.lat * 1e5) / 1e5, Math.round(g.lng * 1e5) / 1e5, isFinite(acc) ? Math.min(9999, Math.max(0, Math.round(acc))) : 0] : null;
  }).filter(Boolean);
}

/* ------------------------------------------------ đọc / ghi dữ liệu */
function props_() {
  const P = PropertiesService.getScriptProperties();
  const folder = P.getProperty('folder') || FOLDER_ID, inFile = P.getProperty('inFile') || IN_FILE_ID;
  if (!folder || !inFile) throw err_(503, 'Trang giao hàng chưa cài đặt xong (chủ trang chạy hàm caiDat trong Apps Script).');
  return { folder: folder, inFile: inFile };
}
function emptyState_() { return { v: 1, at: nowStr_(), deliveries: {}, locations: {}, tracks: {}, photos: {}, km: {} }; }
// CacheService giữ tối đa 100KB mỗi khóa: chia nhỏ
function cacheGet_(key) {
  const c = CacheService.getScriptCache(), head = c.get(key);
  if (!head) return null;
  const n = Number(head.split(':')[1] || 0), keys = [];
  for (let i = 0; i < n; i++) keys.push(key + '.' + i);
  const m = c.getAll(keys);
  let s = '';
  for (let i = 0; i < n; i++) { if (m[keys[i]] == null) return null; s += m[keys[i]]; }
  return { tag: head.split(':')[0], text: s };
}
function cachePut_(key, tag, s, sec) {
  const c = CacheService.getScriptCache(), m = {};
  if (s.length > 2000000) { try { c.remove(key); } catch (e) { /* bỏ qua */ } return; } // không giữ bản cũ trong bộ nhớ đệm
  const n = Math.ceil(s.length / 90000);
  for (let i = 0; i < n; i++) m[key + '.' + i] = s.slice(i * 90000, (i + 1) * 90000);
  m[key] = tag + ':' + n;
  try { c.putAll(m, sec); } catch (e) { try { c.remove(key); } catch (e2) { /* bỏ qua */ } }
}
/* Tự dọn dẹp Drive (chạy ngầm, tối đa 1 lần / 10 phút): xóa HẲN các tệp antam-out-*.json cũ trong thư mục Giao hàng
   (kể cả trong thùng rác), giữ 3 tệp mới nhất. Mỗi lần đồng bộ An Tâm tạo 1 tệp mới ~100 KB; để trong thùng rác lâu ngày
   làm đầy Drive → An Tâm không gửi được đơn sang. Chỉ xóa tệp antam-out trong thư mục này, không đụng tệp khác. */
function donDep_(force) {
  const c = CacheService.getScriptCache();
  if (!force && c.get('donDep')) return 0;
  c.put('donDep', '1', 600);
  const folder = props_().folder, tok = ScriptApp.getOAuthToken(), H = { Authorization: 'Bearer ' + tok };
  const q = encodeURIComponent("'" + folder + "' in parents and name contains 'antam-out-'");
  let files = [], page = '';
  do {
    const r = JSON.parse(UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files?pageSize=1000&fields=nextPageToken,files(id,name,trashed)&q=' + q + (page ? '&pageToken=' + encodeURIComponent(page) : ''), { headers: H }).getContentText());
    files = files.concat(r.files || []); page = r.nextPageToken || '';
  } while (page && files.length < 20000);
  files = files.filter(f => /^antam-out-.*\.json$/.test(f.name));
  const live = files.filter(f => !f.trashed).sort((a, b) => (a.name < b.name ? 1 : -1)), keep = {};
  live.slice(0, 3).forEach(f => { keep[f.id] = 1; });
  const del = files.filter(f => !keep[f.id]).slice(0, force ? 2000 : 300);
  // xóa theo lô 50 tệp / lần gọi (fetchAll) cho nhanh
  for (let i = 0; i < del.length; i += 50) {
    UrlFetchApp.fetchAll(del.slice(i, i + 50).map(f => ({ url: 'https://www.googleapis.com/drive/v3/files/' + f.id, method: 'delete', headers: H, muteHttpExceptions: true })));
  }
  if (del.length) console.log('Đã xóa hẳn ' + del.length + ' tệp antam-out cũ');
  return del.length;
}
/* Chạy tay 1 lần khi Drive đầy: Apps Script › chọn hàm donDepNgay › ▶ Chạy (xem số tệp đã xóa ở Nhật ký thực thi) */
function donDepNgay() { let n = 0, k; do { k = donDep_(true); n += k; } while (k >= 2000); console.log('Tổng đã xóa: ' + n + ' tệp'); }
// tệp antam-out mới nhất (An Tâm ghi); xem lại danh sách tệp mỗi 5 giây (đơn mới từ Đóng hàng hiện gần như ngay)
function outData_() {
  const c = CacheService.getScriptCache();
  let id = c.get('outId');
  if (!id) {
    const cfg = props_(), folder = DriveApp.getFolderById(cfg.folder), files = [];
    const it = folder.searchFiles("title contains 'antam-out-' and trashed = false");
    while (it.hasNext()) { const f = it.next(); if (/^antam-out-.*\.json$/.test(f.getName())) files.push(f); }
    files.sort((a, b) => (a.getName() < b.getName() ? 1 : -1));
    if (!files.length) throw err_(503, 'Chưa có dữ liệu tuyến từ An Tâm – nhờ kho mở web Kho An Tâm (máy có kết nối Google Drive) để gửi tuyến.');
    id = files[0].getId();
    // giữ 3 tệp mới nhất, bỏ các tệp cũ (đã có bản mới hơn)
    // tệp cũ: xóa hẳn (không để trong thùng rác chiếm dung lượng Drive) – xem donDep_
    try { donDep_(); } catch (e) { console.warn('dọn dẹp', e); }
    c.put('outId', id, 5);
  }
  const hit = cacheGet_('out');
  if (hit && hit.tag === id) return JSON.parse(hit.text);
  const s = DriveApp.getFileById(id).getBlob().getDataAsString('UTF-8');
  cachePut_('out', id, s, 600);
  return JSON.parse(s);
}
function readState_(fresh) {
  const cfg = props_();
  if (!fresh) { const hit = cacheGet_('state'); if (hit) return JSON.parse(hit.text); }
  let s;
  try { s = JSON.parse(DriveApp.getFileById(cfg.inFile).getBlob().getDataAsString('UTF-8') || '{}'); } catch (e) { s = {}; }
  const st = Object.assign(emptyState_(), s);
  cachePut_('state', 'x', JSON.stringify(st), 3600);
  return st;
}
// ghi giao-in.json: khóa để 2 người giao bấm cùng lúc không mất dữ liệu của nhau
function updateState_(fn) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) throw err_(503, 'Máy chủ đang bận – thử lại sau vài giây');
  try {
    const st = readState_(false); // bộ nhớ đệm luôn là bản mới nhất (chỉ trang này ghi tệp); hết hạn thì đọc lại Drive
    const res = fn(st);
    prune_(st);
    st.at = nowStr_();
    const s = JSON.stringify(st);
    DriveApp.getFileById(props_().inFile).setContent(s);
    cachePut_('state', 'x', s, 3600);
    return res;
  } finally { lock.releaseLock(); }
}
function prune_(st) {
  const old = addDays_(today_(), -KEEP_DAYS), oldT = addDays_(today_(), -TRACK_DAYS + 1);
  Object.keys(st.deliveries).forEach(d => { if (d < old) delete st.deliveries[d]; });
  Object.keys(st.tracks).forEach(k => { if (text_((st.tracks[k] || {}).date) < oldT) delete st.tracks[k]; });
  Object.keys(st.photos).forEach(k => { if (text_((st.photos[k] || {}).date) < old) delete st.photos[k]; });
  Object.keys(st.km || {}).forEach(k => { if (text_((st.km[k] || {}).date) < old) delete st.km[k]; });
  Object.keys(st.locations).forEach(k => { if (text_((st.locations[k] || {}).at).slice(0, 10) < old) delete st.locations[k]; });
}
// bản mới hơn (theo giờ ghi "at") thắng; bằng nhau thì lấy bản của trang này
function newer_(a, b) { return !a ? b : !b ? a : text_(b.at) > text_(a.at) ? b : a; }
function mergedDeliveries_(out, st, d) {
  const m = Object.assign({}, (out.deliveries || {})[d] || {});
  Object.entries((st.deliveries || {})[d] || {}).forEach(([k, r]) => { m[k] = newer_(r, m[k]); });
  Object.keys(m).forEach(k => { if (!m[k] || !m[k].status) delete m[k]; });
  return m;
}
function mergedLocations_(out, st) {
  const m = Object.assign({}, out.locations || {});
  Object.entries(st.locations || {}).forEach(([k, r]) => { m[k] = newer_(r, m[k]); });
  Object.keys(m).forEach(k => { if (!m[k] || m[k].clear) delete m[k]; });
  return m;
}

/* ------------------------------------------------ chức năng (giống ghApi của web Kho An Tâm) */
// km đầu / cuối ca: bản mới hơn (theo giờ nhập) giữa An Tâm (out.km) và trang này (st.km)
function kmOf_(out, st, d, id) {
  const a = ((out.km || {})[d] || {})[id] || {}, b = (st.km || {})[d + '|' + id] || {}, r = {};
  ['start', 'end'].forEach(k => {
    const x = a[k] !== undefined ? a : null, y = b[k] !== undefined ? b : null;
    const w = !x ? y : !y ? x : text_(y[k + 'At']) >= text_(x[k + 'At']) ? y : x;
    if (w) { r[k] = w[k]; r[k + 'At'] = w[k + 'At'] || ''; if (w[k + 'Photo']) r[k + 'Photo'] = w[k + 'Photo']; }
  });
  return Object.keys(r).length ? r : null;
}
function auth_(out, token) {
  const p = text_(token).split('.'), id = p[0], sig = p[1];
  const d = (out.drivers || {})[id];
  if (!d || d.active === false || !sig || sig !== String(d.pin || '').slice(0, 24)) throw err_(401, 'Phiên đăng nhập đã hết hạn hoặc tài khoản bị khóa – hãy đăng nhập lại');
  return [id, d];
}
function routesOf_(out, d, id) { const day = (out.days || {})[d]; return { day: day || null, routes: (day && (day.per || {})[id]) || [] }; }

// An Tâm đã xóa một số mục (out.purge): xóa đúng các bản đó khỏi giao-in.json (bản mới hơn thì giữ)
function purge_(out) {
  const P = out.purge || [];
  if (!P.length) return;
  const match = (s, k) => {
    const a = k.split('|');
    if (a[0] === 'g') { const r = ((s.deliveries || {})[a[1]] || {})[a[2]]; return !!(r && r.at === a[3]); }
    if (a[0] === 'k') { const r = (s.km || {})[a[1] + '|' + a[2]]; return !!(r && r[a[3] + 'At'] === a[4]); }
    return false;
  };
  if (!P.some(k => match(readState_(), k))) return;
  updateState_(s => {
    P.filter(k => match(s, k)).forEach(k => {
      const a = k.split('|');
      if (a[0] === 'g') delete s.deliveries[a[1]][a[2]];
      else { const r = s.km[a[1] + '|' + a[2]]; delete r[a[3]]; delete r[a[3] + 'At']; delete r[a[3] + 'Photo']; }
    });
  });
}
function route_(method, action, q, body, token) {
  const out = outData_();
  try { purge_(out); } catch (e) { console.warn('purge', e); }
  if (action === 'login' && method === 'POST') {
    const nick = normNick_(body.nick), pin = text_(body.pin);
    const hit = Object.entries(out.drivers || {}).find(e => normNick_(e[1].nick) === nick && e[1].active !== false && e[1].pin);
    if (!hit || pinHash_(hit[1].salt || '', pin) !== hit[1].pin) { Utilities.sleep(700); throw err_(401, 'Sai nick hoặc mã PIN'); }
    return { token: hit[0] + '.' + hit[1].pin.slice(0, 24), driver: publicDriver_(hit[0], hit[1]) };
  }
  const a = auth_(out, token), id = a[0], me = a[1];
  if (action === 'day' && method === 'GET') {
    const d = validDate_(q.date || today_());
    const r = routesOf_(out, d, id), st = readState_();
    const keys = {};
    r.routes.forEach(g => (g.rows || []).forEach(x => { keys[custKey_(x)] = 1; }));
    const mine = m => { const o = {}; Object.keys(m).forEach(k => { if (keys[k]) o[k] = m[k]; }); return o; };
    return { date: d, driver: publicDriver_(id, me), planned: !!r.day, cols: (r.day && r.day.cols) || [], routes: r.routes, km: kmOf_(out, st, d, id), val: (r.day && r.day.val) || null,
      deliveries: r.routes.length ? mine(mergedDeliveries_(out, st, d)) : {}, locations: r.routes.length ? mine(mergedLocations_(out, st)) : {} };
  }
  if (action === 'days' && method === 'GET') {
    const st = readState_();
    return Object.keys(out.days || {}).sort().reverse().map(d => [d, routesOf_(out, d, id).routes]).filter(x => x[1].length).map(x => {
      const done = mergedDeliveries_(out, st, x[0]);
      const keys = [].concat.apply([], x[1].map(g => (g.rows || []).map(custKey_)));
      return { date: x[0], routes: x[1].map(g => g.code), count: keys.length, done: keys.filter(k => (done[k] || {}).status === 'ok').length };
    });
  }
  const myRow = (d, key) => {
    const rs = routesOf_(out, d, id).routes;
    for (let i = 0; i < rs.length; i++) { const r = (rs[i].rows || []).find(x => custKey_(x) === key); if (key && r) return [rs[i], r]; }
    throw err_(403, 'Khách này không thuộc tuyến của bạn ngày ' + d);
  };
  if (action === 'photo' && method === 'POST') {
    const d = validDate_(body.date), key = text_(body.key);
    myRow(d, key);
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(text_(body.data));
    if (!m || body.data.length > PHOTO_MAX) throw err_(400, 'Ảnh không hợp lệ (cần ảnh JPEG nhỏ hơn 650KB)');
    const folder = DriveApp.getFolderById(props_().folder);
    const it = folder.getFoldersByName('anh'), sub = it.hasNext() ? it.next() : folder.createFolder('anh');
    const f = sub.createFile(Utilities.newBlob(Utilities.base64Decode(m[1]), 'image/jpeg', d + '-' + key.replace(/[^\w#-]/g, '_') + '-' + Date.now() + '.jpg'));
    updateState_(st => { st.photos[f.getId()] = { date: d, key: key, at: nowStr_() }; });
    return { ref: 'g:' + f.getId() };
  }
  if (action === 'photo' && method === 'GET') {
    const ref = text_(q.ref);
    if (!/^g:[A-Za-z0-9_-]{10,80}$/.test(ref)) return { src: '' }; // ảnh chụp ở web claude.ai: chỉ xem được ở web kho
    if (!readState_().photos[ref.slice(2)]) return { src: '' };
    const c = CacheService.getScriptCache(), hit = c.get('ph.' + ref);
    if (hit) return { src: hit };
    const src = 'data:image/jpeg;base64,' + Utilities.base64Encode(DriveApp.getFileById(ref.slice(2)).getBlob().getBytes());
    if (src.length < 95000) c.put('ph.' + ref, src, 3600);
    return { src: src };
  }
  if (action === 'location' && method === 'POST') {
    const d = validDate_(body.date), key = text_(body.key);
    const row = myRow(d, key)[1];
    if (body.clear) { updateState_(st => { st.locations[key] = { clear: true, driver: id, at: nowStr_() }; }); return { ok: true }; }
    const url = text_(body.url);
    const g = cleanGps_(body) || (MAPS_URL.test(url) && url.length < 500 ? { lat: null, lng: null, acc: null, url: url } : null);
    if (!g) throw err_(400, 'Vị trí không hợp lệ – dán link Google Maps hoặc tọa độ');
    const rec = Object.assign(g, { name: text_(row.name) || text_(row.cust), driver: id, at: nowStr_() });
    updateState_(st => { st.locations[key] = rec; });
    return { ok: true, location: rec };
  }
  if (action === 'deliver' && method === 'POST') {
    const d = validDate_(body.date), key = text_(body.key), status = text_(body.status), note = text_(body.note).slice(0, 300);
    const gr = myRow(d, key), g = gr[0], row = gr[1];
    if (['ok', 'fail', ''].indexOf(status) < 0) throw err_(400, 'Trạng thái không hợp lệ');
    const rec = { status: status, note: status ? note : '', at: nowStr_(), driver: id, route: g.code, name: text_(row.name) || text_(row.cust),
      photos: status ? (body.photos || []).map(text_).filter(x => PHOTO_REF.test(x)).slice(0, 6) : [], gps: status ? cleanGps_(body.gps) : null };
    updateState_(st => { (st.deliveries[d] = st.deliveries[d] || {})[key] = rec; });
    return { ok: true };
  }
  if (action === 'kmphoto' && method === 'POST') { // ảnh đồng hồ km đầu / cuối ca
    const d = validDate_(body.date), which = text_(body.which) === 'end' ? 'end' : 'start';
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(text_(body.data));
    if (!m || body.data.length > PHOTO_MAX) throw err_(400, 'Ảnh không hợp lệ (cần ảnh JPEG nhỏ hơn 650KB)');
    const folder = DriveApp.getFolderById(props_().folder);
    const it = folder.getFoldersByName('anh'), sub = it.hasNext() ? it.next() : folder.createFolder('anh');
    const f = sub.createFile(Utilities.newBlob(Utilities.base64Decode(m[1]), 'image/jpeg', d + '-km-' + which + '-' + id + '-' + Date.now() + '.jpg'));
    updateState_(st => { st.photos[f.getId()] = { date: d, key: 'km-' + which + '-' + id, at: nowStr_() }; });
    return { ref: 'g:' + f.getId() };
  }
  if (action === 'km' && method === 'POST') {
    const d = validDate_(body.date), rec = {};
    ['start', 'end'].forEach(k => {
      if (body[k] === undefined || body[k] === null || body[k] === '') return;
      const v = Number(body[k]);
      if (!isFinite(v) || v < 0 || v > 9999999) throw err_(400, 'Số km không hợp lệ');
      rec[k] = Math.round(v * 10) / 10; rec[k + 'At'] = nowStr_();
      const ph = text_(body[k + 'Photo']);
      rec[k + 'Photo'] = PHOTO_REF.test(ph) ? ph : '';
    });
    if (!Object.keys(rec).length) throw err_(400, 'Số km không hợp lệ');
    const km = updateState_(st => {
      st.km = st.km || {};
      st.km[d + '|' + id] = Object.assign({ date: d, driver: id }, st.km[d + '|' + id] || {}, rec);
      return kmOf_(out, st, d, id);
    });
    return { ok: true, km: km };
  }
  if (action === 'track') {
    const d = validDate_(method === 'GET' ? q.date || today_() : body.date), k = d + '|' + id;
    if (method === 'GET') {
      const old = readState_().tracks[k] || {};
      return { n: (old.pts || []).length, last: (old.pts || []).slice(-1)[0] || null, live: old.live || '', on: !!old.on, gps: '' };
    }
    if (method !== 'POST') throw err_(405, 'Sai phương thức');
    if (body.live !== undefined) { const u = text_(body.live); if (u && !(MAPS_URL.test(u) && u.length < 500)) throw err_(400, 'Link không phải link chia sẻ vị trí của Google Maps'); }
    return updateState_(st => {
      const old = st.tracks[k] || {}, m = {};
      (old.pts || []).forEach(p => { m[p[0]] = p; });
      cleanPts_(body.pts).forEach(p => { m[p[0]] = p; });
      let pts = Object.keys(m).map(t => m[t]).sort((x, y) => x[0] - y[0]);
      while (pts.length > TRACK_MAX) pts = pts.filter((p, i) => i % 2 === 0 || i === pts.length - 1);
      const rec = { date: d, driver: id, name: me.name || me.nick || '', pts: pts, live: old.live || '', liveAt: old.liveAt || '', on: !!old.on, at: nowStr_() };
      if (body.live !== undefined) { rec.live = text_(body.live); rec.liveAt = rec.live ? nowStr_() : ''; }
      if (body.on !== undefined) rec.on = !!body.on;
      st.tracks[k] = rec;
      return { ok: true, n: pts.length, live: rec.live, on: rec.on };
    });
  }
  throw err_(404, 'Không có chức năng này');
}
