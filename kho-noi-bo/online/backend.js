'use strict';
/* Bản online (trang claude.ai): thay máy chủ Python (server.py) bằng kho dữ liệu dùng chung của trang.
   Giao diện (static/app.js) gọi api(method, path, body) như cũ; ở đây trả lời các API đó từ bộ nhớ,
   đồng bộ trực tiếp với kho dữ liệu chung (ai mở trang cũng thấy cùng dữ liệu).

   Cấu trúc dữ liệu:
     config/settings              {s: cài đặt}
     config/routes                {r: {id: tuyến|null}}
     kho/<TP|NVL>/meta/products   {p: {mã: mặt hàng|null}}
     kho/<kho>/days/<yyyy-mm-dd>  {date, v: {id: phiếu|null}}       – các phiếu của 1 ngày
     kho/<kho>/docs/<id>          biên bản kiểm kê / bàn giao / kebab / kê đơn
     kho/<kho>/plans/<yyyy-mm>    {ym, p: {id: dòng kế hoạch|null}}
     kho/TP/giao/<yyyy-mm-dd>     {date, d: {mã khách: kết quả giao|null}}  – web giao hàng ghi (kèm ảnh, vị trí lúc giao)
     kho/TP/meta/vitri            {v: {mã khách: {lat, lng, acc, name, driver, at}|null}}  – vị trí khách người giao đã lưu
     kho/TP/hanhtrinh/<ngày>-<id người giao>  {date, driver, name, pts: [[giây từ 0h, lat, lng, acc]], live, liveAt, on, at}
                                  – hành trình GPS người giao chia sẻ trong ngày (+ link vị trí trực tiếp Google Maps)
     config/gps                   {url, t: {mã: {id, name, at}|null}, sync: {mod, at}}  – trang GPS An Tâm (Google Apps Script) + mã link
                                  riêng của từng người giao; trang (chủ trang mở, có Google Drive) đọc Google Sheet "GPS An Tâm"
                                  rồi chép điểm GPS vào kho/TP/hanhtrinh
     khovan/kho                   {at, TP: {at, rows, pending}, NVL: {…}}  – gói tồn kho hôm nay cho trang Kho vận An Tâm (tác vụ định kỳ chép sang)
     kho/TP/anh/<id>              {date, key, data}  – ảnh giao hàng khi trang không lưu được vào kho ảnh (assets)
     log/<yyyy-mm-dd>             {date, e: {id: thao tác}}
   Tài khoản giao hàng nằm trong cài đặt: s.drivers {id: {nick, name, phone, routes, active, salt, pin}|null}
   null = đã xóa (ghi gộp từng phần nên mỗi người sửa phiếu riêng không đè lên nhau). */
window.ANTAM_ONLINE = true;

const Backend = (() => {
  // Trang xem công khai (build --view): đọc số liệu chụp sẵn trong trang, không ghi được
  const VIEW = !!window.ANTAM_VIEW;
  // Trang gộp An Tâm (Đóng hàng + Kho + Giao hàng chung 1 kho dữ liệu): đọc thẳng đơn web Đóng hàng để ở "khoout"
  const HOP = !!window.ANTAM_HOP;
  const DH_IN = HOP ? 'khoout' : 'dhin';
  const SKELETON_RESET = (() => { const el = document.head && document.head.querySelector('style'); return el ? el.textContent : ''; })();
  const TYPE_PREFIX = { N: 'PNK', X: 'PXK', D: 'DCK' };
  const TYPE_LABEL = { N: 'Nhập', X: 'Xuất', D: 'Điều chỉnh' };
  const TP_NAME = 'Kho thành phẩm - hàng hóa';
  const NVL_NAME = 'Kho nguyên vật liệu';
  const OLD_TP_NAME = 'Kho tổng';
  const WAREHOUSES = ['TP', 'NVL'];
  const DEFAULT_WAREHOUSES = {
    TP: {
      name: TP_NAME, department: 'Kho Thành phẩm & Hàng hóa – An Tâm', routes: true,
      parties: [TP_NAME, 'Xưởng', 'Văn phòng', 'Nhà cung cấp', 'Đóng đơn- giao hàng', 'Khách trả hàng', NVL_NAME],
      defaults: {
        N: { from_party: 'Xưởng', to_party: TP_NAME, reason: 'Nhập kho từ bộ phận sản xuất' },
        X: { from_party: TP_NAME, to_party: 'Đóng đơn- giao hàng', reason: '' },
        D: { from_party: TP_NAME, to_party: '', reason: 'Điều chỉnh về theo số kiểm kê thực tế' },
      },
      adj_signers: ['Người lập phiếu / kiểm duyệt', 'Thủ kho', 'Kế toán'],
    },
    NVL: {
      name: NVL_NAME, department: 'Kho Nguyên vật liệu – An Tâm', routes: false,
      parties: [NVL_NAME, 'Xưởng', 'Văn phòng', 'Nhà cung cấp', TP_NAME],
      defaults: {
        N: { from_party: 'Nhà cung cấp', to_party: NVL_NAME, reason: 'Nhập mua nguyên vật liệu' },
        X: { from_party: NVL_NAME, to_party: 'Xưởng', reason: 'Xuất nguyên vật liệu cho sản xuất' },
        D: { from_party: NVL_NAME, to_party: '', reason: 'Điều chỉnh về theo số kiểm kê thực tế' },
      },
      adj_signers: ['Người lập phiếu', 'Thủ kho', 'Kế toán', 'Giám đốc duyệt'],
    },
  };
  const DEFAULT_SETTINGS = {
    company: 'Công Ty TNHH SX- TM Ẩm Thực An Tâm',
    warehouses: DEFAULT_WAREHOUSES,
    groups: ['Thành phẩm', 'Bán thành phẩm', 'Hàng hóa', 'Nguyên liệu', 'Vật liệu - Bao bì', 'Công cụ dụng cụ'],
    units: ['Cái', 'Túi', 'Kg', 'Gr', 'Cây', 'Thùng', 'Hộp', 'Gói', 'Lít', 'Cuộn'],
    staff: [], stocktake_threshold: 0.01, kebab_sizes: [50, 45, 40, 35, 30, 25, 20, 15, 10, 5],
    plan_depts: ['Xưởng', 'Văn phòng'], paper: 'A4',
    routing: { rules: [], memory: {} },
    drivers: {},
    admin: {}, // web Giao hàng An Tâm: mật khẩu quản lý {salt, pin}
    staff_accounts: {}, // tài khoản nhân viên web kho {id: {user, name, admin, active, salt, pw}}
    // tự lập lệnh sản xuất theo tổng thành phẩm nhập từ xưởng mỗi ngày; reviewers = tên đăng nhập được kiểm tra / sửa lệnh (cùng Quản lý)
    lsx_auto: { on: true, from: '2026-10-24', reviewers: ['hoaithu'] },
  };

  const st = {
    db: null, user: null, uid: '', wh: 'TP', ready: {},
    settings: {}, routes: {}, products: {}, days: {}, docs: {}, plans: {}, bom: {},
    ver: {}, vcache: {}, globalSubs: [], whSubs: [], lastLocal: 0, onRemote: null, loaded: false,
  };

  class ApiError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
  const clone = o => JSON.parse(JSON.stringify(o));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const z = n => String(n).padStart(2, '0');
  function nowStr() { const d = new Date(); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`; }
  const today = () => nowStr().slice(0, 10);
  const addDays = (d, n) => { const t = new Date(d + 'T00:00:00'); t.setDate(t.getDate() + n); return `${t.getFullYear()}-${z(t.getMonth() + 1)}-${z(t.getDate())}`; };
  const newId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const text = v => (v === null || v === undefined ? '' : String(v).trim());
  function num(v, dflt = 0) {
    if (v === null || v === undefined || v === '') return dflt;
    if (typeof v === 'number') return v;
    let s = String(v).trim().replace(/\s/g, '');
    if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.');
    else if (s.includes(',')) s = s.replace(',', '.');
    const n = Number(s);
    if (isNaN(n)) throw new ApiError(400, 'Giá trị số không hợp lệ: ' + v);
    return n;
  }
  const safeNum = (v, d = 0) => { try { return num(v, d); } catch (e) { return d; } };
  function validDate(v, field = 'Ngày') {
    const s = text(v);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || isNaN(new Date(s + 'T00:00:00'))) throw new ApiError(400, `${field} không hợp lệ: ${s || '(trống)'}`);
    return s;
  }
  const fmtq = x => (Math.round((x + 0) * 1e6) / 1e6).toString();
  const live = obj => Object.entries(obj || {}).filter(([, v]) => v !== null && v !== undefined);
  function deepMerge(target, patch) {
    for (const [k, v] of Object.entries(patch)) {
      if (v && typeof v === 'object' && !Array.isArray(v) && target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) deepMerge(target[k], v);
      else target[k] = clone(v === undefined ? null : v);
    }
    return target;
  }

  /* ---------------------------------------------------------- kho dữ liệu */
  const READONLY_MSG = 'Đây là trang chỉ xem. Muốn nhập hoặc sửa phiếu, hãy dùng web chính (cần được mời).';
  const dbx = () => { if (VIEW || !st.db) throw new ApiError(403, VIEW ? READONLY_MSG : 'Chưa kết nối dữ liệu.'); return st.db; };
  const ref = {
    settings: () => dbx().doc('config/settings'),
    routes: () => dbx().doc('config/routes'),
    products: wh => dbx().doc(`kho/${wh}/meta/products`),
    bom: () => dbx().doc('kho/NVL/meta/bom'),
    days: wh => dbx().collection(`kho/${wh}/days`),
    day: (wh, d) => dbx().doc(`kho/${wh}/days/${d}`),
    docs: wh => dbx().collection(`kho/${wh}/docs`),
    doc: (wh, id) => dbx().doc(`kho/${wh}/docs/${id}`),
    plans: wh => dbx().collection(`kho/${wh}/plans`),
    planMonth: (wh, ym) => dbx().doc(`kho/${wh}/plans/${ym}`),
    giao: d => dbx().doc(`kho/TP/giao/${d}`),
    giaoAll: () => dbx().collection('kho/TP/giao'),
    vitri: () => dbx().doc('kho/TP/meta/vitri'),
    track: (d, id) => dbx().doc(`kho/TP/hanhtrinh/${d}-${id}`),
    anh: id => dbx().doc(`kho/TP/anh/${id}`),
    gps: () => dbx().doc('config/gps'),
    gas: () => dbx().doc('config/gas'),
    km: d => dbx().doc(`kho/TP/km/${d}`), // số km đầu / cuối ca người giao {d: {mã người giao: {start, end, startAt, endAt}}}
    logs: () => dbx().collection('log'),
    logDay: d => dbx().doc('log/' + d),
    notice: sid => dbx().doc('notice/' + sid), // thông báo cho từng tài khoản nhân viên
  };
  function dbError(e) {
    const code = e && e.code;
    if (code === 'invalid_argument') return new ApiError(403, 'Không lưu được: bạn đang chỉ có quyền xem trang này. Nhờ chủ trang mời bằng email với quyền Contributor (nhập liệu, không sửa code; không có Contributor thì Editor); nếu đã được mời, nhờ chủ trang tắt chia sẻ "Anyone with the link" rồi tải lại trang.');
    if (code === 'quota_exceeded') return new ApiError(507, 'Kho dữ liệu đã đầy: ' + (e.message || ''));
    if (code === 'resource_exhausted') return new ApiError(429, 'Thao tác quá nhanh, hãy thử lại sau vài giây.');
    return new ApiError(503, 'Mất kết nối dữ liệu, hãy thử lại. ' + (e && e.message ? '(' + e.message + ')' : ''));
  }
  async function write(fn) {
    if (VIEW) throw new ApiError(403, READONLY_MSG);
    st.lastLocal = Date.now();
    try { return await fn(); } catch (e) {
      if (e && e.code === 'unavailable') { await sleep(400 + Math.random() * 600); try { return await fn(); } catch (e2) { throw dbError(e2); } }
      throw dbError(e);
    } finally { st.lastLocal = Date.now(); }
  }
  // Gộp một phần vào tài liệu (tạo mới nếu chưa có, có khóa ngắn để 2 người tạo cùng lúc không đè nhau)
  /* Bản Apps Script: ghi gộp thẳng lên máy chủ và chờ máy chủ xác nhận (không ghi lạc quan trên máy).
     Tránh lỗi 2 máy cùng tạo tài liệu ngày mới (phiếu đầu ngày): máy sau ghi đè mất phiếu của máy trước. */
  function gasRun() {
    if (!window.ANTAM_GAS) return null;
    let w = window;
    for (let i = 0; i < 5 && w; i++) {
      try { if (w.google && w.google.script && w.google.script.run) return w.google.script.run; } catch (e) { return null; }
      if (w === w.parent) break; w = w.parent;
    }
    return null;
  }
  function gasWrite(ops) {
    const run = gasRun(); let tok = '';
    try { tok = localStorage.getItem('antam.gas.token') || ''; } catch (e) { tok = ''; }
    if (!run || !tok) return null;
    return new Promise((ok, no) => run.withSuccessHandler(s => { try { ok((JSON.parse(s).res || [])[0] || {}); } catch (e) { no(e); } })
      .withFailureHandler(e => no(Object.assign(new Error((e && e.message) || String(e)), { code: 'unavailable' }))).write(tok, JSON.stringify(ops)));
  }
  async function gasMerge(r, patch, base) {
    const p = r.path;
    let x = await gasWrite([['update', p, patch]]);
    if (x.err && /chưa có/.test(x.err)) {
      x = await gasWrite([['set', p, deepMerge(clone(base || {}), patch), 0.5]]); // chỉ tạo khi máy chủ chưa có
      if (x.err && x.code === 'conflict') x = await gasWrite([['update', p, patch]]); // máy khác vừa tạo: gộp vào
    }
    if (x.err) throw Object.assign(new Error('Máy chủ chưa lưu được: ' + x.err), { code: x.code === 'retry' ? 'unavailable' : x.code });
  }
  async function mergeInto(r, patch, base) {
    if (r && r.path && !/^(kho\/TP\/anh|giaoanh|kho\/TP\/hanhtrinh|log|errlog|apps\/[a-z]+\/errlog)\//.test(r.path) && gasRun()) {
      await write(() => gasMerge(r, patch, base)); return;
    }
    await write(async () => {
      try { await r.update(patch); return; } catch (e) { if (!e || e.code !== 'invalid_argument') throw e; }
      const snap = await r.get();
      if (snap.exists) { await r.update(patch); return; }
      const lease = await r.acquire({ holder: st.uid || newId('h'), ttlMs: 3000 });
      if (!lease.acquired) { await sleep(800); await r.update(patch); return; }
      const again = await r.get();
      if (again.exists) await r.update(patch);
      else await r.set(deepMerge(clone(base || {}), patch));
    });
  }

  function bump(wh) { st.ver[wh] = (st.ver[wh] || 0) + 1; }
  function remote() {
    if (st.loaded && Date.now() - st.lastLocal > 4000 && st.onRemote) st.onRemote();
  }
  function snapKey(snap) {
    if (snap.docs) return JSON.stringify(snap.docs.map(d => [d.id, d.data()]));
    return JSON.stringify(snap.exists ? snap.data() : null);
  }
  function subscribe(list, query, onData, key) {
    return new Promise(resolve => {
      let first = true, last = null, timer = 0, stopped = false;
      const got = snap => {
        const k = snapKey(snap);
        if (k === last) return; // lần giao lại không đổi gì (bản nháp từ bộ nhớ đệm → bản chính thức)
        last = k;
        onData(snap);
        if (first) { first = false; resolve(); } else if (!(snap.metadata && snap.metadata.hasPendingWrites)) remote();
      };
      // không theo dõi được (vd. quá nhiều kết nối đang mở: resource_exhausted) → tự đọc lại mỗi 20 giây, dữ liệu không bị trống
      const poll = async () => {
        if (stopped) return;
        try { got(await query.get()); } catch (e) { console.warn('db poll', key, e); if (first) { first = false; resolve(); } }
        if (!stopped) timer = setTimeout(poll, 20000);
      };
      const unsub = query.onSnapshot(got, err => {
        console.warn('db subscription', key, err);
        if (!timer && !stopped) poll();
      });
      list.push(() => { stopped = true; clearTimeout(timer); try { unsub(); } catch (e) { /* đã dừng */ } });
      setTimeout(() => { if (first) { first = false; resolve(); } }, 15000);
    });
  }
  function docData(snap) { return snap.exists ? snap.data() : null; }

  function loadSnapshot(snap) {
    st.settings = snap.settings || {}; st.routes = snap.routes || {}; st.bom = snap.bom || {};
    for (const w of WAREHOUSES) {
      const d = (snap.warehouses || {})[w] || {};
      st.products[w] = d.products || {}; st.days[w] = d.days || {}; st.docs[w] = d.docs || {}; st.plans[w] = d.plans || {};
      bump(w);
    }
    st.snapshotAt = snap.at || '';
  }
  // gọi nhiều lần được (web giao hàng → web kho): chỉ kết nối 1 lần
  function init() {
    if (!st.initP) st.initP = doInit().then(() => { st.ready = true; }, e => { st.initP = null; throw e; });
    return st.initP;
  }
  async function doInit() {
    if (VIEW) {
      const el = document.getElementById('antam-snapshot');
      loadSnapshot(JSON.parse(el ? el.textContent : '{}'));
      st.user = window.claude && window.claude.use ? await window.claude.use('user') : null;
      return;
    }
    if (!window.claude || !window.claude.use) throw new Error('Trang này cần mở trên claude.ai để dùng dữ liệu chung.');
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db) throw new Error('Không mở được kho dữ liệu chung. Hãy đăng nhập claude.ai rồi tải lại trang.');
    st.db = db; st.user = user;
    if (user) {
      try { st.uid = (await user.id()) || ''; } catch (e) { st.uid = ''; }
      try { const me = await user.me(); st.myName = (me && me.name) || ''; } catch (e) { st.myName = ''; }
      try { st.canWrite = await user.can('data.write'); } catch (e) { st.canWrite = null; }
    }
    await Promise.all([
      subscribe(st.globalSubs, ref.settings(), s => { st.settings = (docData(s) || {}).s || {}; }, 'settings'),
      subscribe(st.globalSubs, ref.routes(), s => { st.routes = (docData(s) || {}).r || {}; }, 'routes'),
      subscribe(st.globalSubs, ref.bom(), s => { st.bom = (docData(s) || {}).b || {}; }, 'bom'),
    ]);
  }
  async function setWh(wh) {
    if (VIEW) { st.wh = wh; st.loaded = true; return; }
    st.wh = wh;
    st.loaded = false;
    await liveWh(wh);
    st.loaded = true;
  }
  // Dữ liệu từng kho: theo dõi trực tiếp, mở 1 lần và giữ (lệnh sản xuất tự lập cần cả phiếu kho TP lẫn kho NVL)
  function liveWh(wh) {
    st.whLive = st.whLive || {};
    if (VIEW) return Promise.resolve();
    if (!st.whLive[wh]) st.whLive[wh] = Promise.all([
      subscribe(st.whSubs, ref.products(wh), s => { st.products[wh] = (docData(s) || {}).p || {}; }, 'products'),
      subscribe(st.whSubs, ref.days(wh).orderBy('date', 'desc').limit(1000), s => {
        const m = {}; s.docs.forEach(d => { m[d.id] = d.data(); }); st.days[wh] = m; bump(wh);
      }, 'days'),
      subscribe(st.whSubs, ref.docs(wh).orderBy('date', 'desc').limit(500), s => {
        const m = {}; s.docs.forEach(d => { m[d.id] = d.data(); }); st.docs[wh] = m;
      }, 'docs'),
      subscribe(st.whSubs, ref.plans(wh).orderBy('ym', 'desc').limit(240), s => {
        const m = {}; s.docs.forEach(d => { m[d.id] = d.data(); }); st.plans[wh] = m;
      }, 'plans'),
    ]).catch(e => { st.whLive[wh] = null; throw e; });
    return st.whLive[wh];
  }

  /* ---------------------------------------------------------- cài đặt */
  function settings() {
    const s = Object.assign(clone(DEFAULT_SETTINGS), clone(st.settings || {}));
    const whs = s.warehouses || {};
    for (const code of WAREHOUSES) whs[code] = Object.assign(clone(DEFAULT_WAREHOUSES[code]), whs[code] || {});
    s.warehouses = whs;
    return s;
  }
  async function log(action, target, detail, wh) {
    const d = today();
    const id = newId('l');
    const entry = { at: nowStr(), who: st.who || '', action, target: wh ? `[${wh}] ${target}` : target,
      detail: typeof detail === 'string' ? detail : JSON.stringify(detail || '') };
    try { await mergeInto(ref.logDay(d), { e: { [id]: entry } }, { date: d }); } catch (e) { console.warn('log', e); }
  }

  /* ---------------------------------------------------------- dữ liệu đọc */
  function products(wh) {
    return live(st.products[wh]).map(([code, p]) => Object.assign({ unit: '', grp: '', price: 0, supplier: '', note: '', opening_qty: 0, min_qty: null, active: 1, sort: 0 }, p, { code }))
      .sort((a, b) => (a.sort || 0) - (b.sort || 0) || a.code.localeCompare(b.code));
  }
  const productMap = wh => Object.fromEntries(products(wh).map(p => [p.code, p]));
  function vouchers(wh) {
    const c = st.vcache[wh];
    if (c && c.ver === st.ver[wh]) return c.list;
    const list = [];
    for (const [day, doc] of Object.entries(st.days[wh] || {})) {
      for (const [id, v] of live(doc && doc.v)) {
        list.push(Object.assign({}, v, { id, wh, date: v.date || day,
          lines: (v.lines || []).map((l, i) => ({ line_no: i + 1, product_code: l.c, qty: l.q || 0, price: l.p || 0, note: l.n || '' })) }));
      }
    }
    list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.created_at || '') < (b.created_at || '') ? -1 : (a.created_at || '') > (b.created_at || '') ? 1 : a.id < b.id ? -1 : 1));
    st.vcache[wh] = { ver: st.ver[wh], list, byId: Object.fromEntries(list.map(v => [v.id, v])) };
    return list;
  }
  const voucherById = (wh, id) => { vouchers(wh); return st.vcache[wh].byId[id]; };

  function nextNumber(wh, type, d, routeCode, excludeId) {
    const prefix = TYPE_PREFIX[type];
    const ddmm = d.slice(8, 10) + d.slice(5, 7);
    const head = `${prefix}-${ddmm}-`;
    let seq = 0;
    for (const v of vouchers(wh)) {
      if (v.type !== type || v.date.slice(0, 4) !== d.slice(0, 4) || v.id === excludeId) continue;
      const s = String(v.no).replace(/\s/g, '').toUpperCase();
      if (!s.startsWith(head)) continue;
      const m = s.slice(head.length).match(/^(\d+)/);
      if (m) seq = Math.max(seq, parseInt(m[1], 10));
    }
    let no = `${prefix}-${ddmm}-${z(seq + 1)}`;
    if (type === 'X') { const c = String(routeCode || '').replace(/\s/g, ''); if (c) no += '-' + c; }
    return no;
  }
  const sign = v => (v.type === 'X' ? -1 : 1);
  // phiếu điều chỉnh chờ duyệt / bị từ chối chưa tính vào tồn kho
  const posted = wh => vouchers(wh).filter(v => !v.status);
  function stockMap(wh, { until, before, exclude } = {}) {
    const res = {};
    products(wh).forEach(p => { res[p.code] = p.opening_qty || 0; });
    for (const v of posted(wh)) {
      if (until && v.date > until) continue;
      if (before && v.date >= before) continue;
      if (exclude && v.id === exclude) continue;
      for (const l of v.lines) res[l.product_code] = (res[l.product_code] || 0) + sign(v) * l.qty;
    }
    return res;
  }
  function reportNxt(wh, from, to) {
    const opening = stockMap(wh, { before: from });
    const per = {};
    for (const v of posted(wh)) {
      if (v.date < from || v.date > to) continue;
      for (const l of v.lines) {
        const p = per[l.product_code] = per[l.product_code] || { N: 0, X: 0, D: 0, n: 0 };
        p[v.type] += l.qty; p.n++;
      }
    }
    const list = products(wh);
    const known = new Set(list.map(p => p.code));
    Object.keys(per).filter(c => !known.has(c)).sort().forEach(code => list.push({ code, name: '(không có trong danh mục)', unit: '', grp: '', price: 0, opening_qty: 0, min_qty: null }));
    return list.map(p => {
      const m = per[p.code] || { N: 0, X: 0, D: 0, n: 0 };
      const op = opening[p.code] || 0;
      const close = op + m.N - m.X + m.D;
      let warn = '';
      if (close < -1e-9) warn = 'Tồn âm';
      else if (p.min_qty !== null && p.min_qty !== undefined && close < p.min_qty) warn = 'Dưới tồn tối thiểu';
      return { code: p.code, name: p.name, unit: p.unit, grp: p.grp, opening_qty: p.opening_qty || 0, min_qty: p.min_qty === undefined ? null : p.min_qty,
        open: op, in: m.N, out: m.X, adj: m.D, close, price: p.price || 0, value: close * (p.price || 0), warn, moved: m.n > 0 };
    });
  }
  // Gói tồn kho cho Kho vận An Tâm: Nhập – Xuất – Tồn hôm nay của cả 2 kho (TP và NVL; kho chưa mở thì tải ngầm), mã đang dùng hoặc còn tồn / có phát sinh
  // rows: [mã, tên, ĐVT, nhóm, tồn đầu ngày, nhập, xuất, điều chỉnh, tồn cuối, tồn tối thiểu, cảnh báo]
  async function khovanPush() {
    if (VIEW || !st.db || st.canWrite === false) return null;
    const d = today(), r6_ = x => Math.round(x * 1e6) / 1e6, at = nowStr(), patch = { at }, out = {};
    for (const wh of WAREHOUSES) {
      try { await liveWh(wh); } catch (e) { continue; }
      if (!st.days[wh]) continue;
      const active = new Set(products(wh).filter(p => p.active !== 0).map(p => p.code));
      const rows = reportNxt(wh, d, d).filter(r => active.has(r.code) || Math.abs(r.close) > 1e-9 || r.moved)
        .map(r => [r.code, r.name, r.unit, r.grp, r6_(r.open), r6_(r.in), r6_(r.out), r6_(r.adj), r6_(r.close), r.min_qty, r.warn]);
      patch[wh] = { at, date: d, name: (settings().warehouses[wh] || {}).name || wh, rows, pending: vouchers(wh).filter(v => v.status === 'pending').length };
      out[wh] = rows.length;
    }
    await mergeInto(dbx().doc('khovan/kho'), patch, {});
    return out;
  }
  function stockCard(wh, code, from, to) {
    const opening = stockMap(wh, { before: from })[code] || 0;
    let bal = opening;
    const lines = [];
    for (const v of posted(wh)) {
      if (v.date < from || v.date > to) continue;
      for (const l of v.lines) {
        if (l.product_code !== code) continue;
        bal += sign(v) * l.qty;
        lines.push({ voucher_id: v.id, no: v.no, date: v.date, type: v.type, from_party: v.from_party, to_party: v.to_party, reason: v.reason, qty: l.qty, note: l.note, balance: bal });
      }
    }
    return { opening, lines, closing: bal };
  }
  function voucherFull(id) {
    let v = null;
    for (const wh of WAREHOUSES) { if (st.days[wh]) { v = voucherById(wh, id); if (v) break; } }
    if (!v) throw new ApiError(404, 'Không tìm thấy phiếu (có thể phiếu thuộc kho kia hoặc đã bị xóa)');
    const pm = productMap(v.wh);
    const out = clone(v);
    out.lines.forEach(l => { const p = pm[l.product_code]; l.name = p ? p.name : null; l.unit = p ? p.unit : null; });
    if (v.type === 'D') {
      const book = stockMap(v.wh, { until: v.date, exclude: v.id });
      out.lines.forEach(l => { l.book_qty = book[l.product_code] || 0; });
    }
    return out;
  }
  function voucherSummaryRow(v) {
    return Object.assign({}, v, { line_count: v.lines.length, total_qty: v.lines.reduce((a, l) => a + l.qty, 0),
      total_amount: v.lines.reduce((a, l) => a + l.qty * l.price, 0) });
  }
  const like = (q, ...vals) => vals.some(x => String(x || '').toLowerCase().includes(q));

  /* ---------------------------------------------------------- phiếu (ghi) */
  function storeVoucher(v) {
    return { no: v.no, type: v.type, date: v.date, route: v.route || '', from_party: v.from_party || '', to_party: v.to_party || '',
      giver: v.giver || '', receiver: v.receiver || '', reason: v.reason || '', bill_count: v.bill_count || '', doc_ref: v.doc_ref || '',
      note: v.note || '', created_at: v.created_at || nowStr(), updated_at: nowStr(),
      ...Object.fromEntries(APPROVAL_COLS.map(k => [k, v[k] || ''])),
      lines: v.lines.map(l => ({ c: l.product_code, q: l.qty, p: l.price || 0, n: l.note || '' })) };
  }
  function applyLocalVoucher(wh, date, id, stored) {
    st.days[wh] = st.days[wh] || {};
    const doc = st.days[wh][date] = Object.assign({ date, v: {} }, st.days[wh][date] || {});
    doc.v = Object.assign({}, doc.v, { [id]: stored });
    bump(wh);
  }
  // Duyệt phiếu điều chỉnh (giống server.py): me = [id, tài khoản] đang đăng nhập; null khi chưa dùng tài khoản nhân viên
  const APPROVAL_COLS = ['status', 'created_by', 'approved_by', 'approved_at', 'review_note', 'created_by_id'];
  // Phân quyền tài khoản nhân viên kho: perm = danh sách quyền; chưa có thì theo vai trò cũ
  // (Quản lý = tất cả; nhân viên = tất cả trừ duyệt phiếu điều chỉnh và quản lý tài khoản)
  const STAFF_PERMS = ['khoTP', 'khoNVL', 'pN', 'pX', 'pD', 'xoa', 'duyet', 'phieu', 'baocao', 'kiemke', 'bangiao', 'kehoach', 'sanxuat', 'phantuyen', 'taixe', 'hang', 'tuyen', 'caidat', 'lichsu', 'taikhoan'];
  const STAFF_NV = STAFF_PERMS.filter(k => k !== 'duyet' && k !== 'taikhoan');
  const staffPerms = a => new Set(Array.isArray(a && a.perm) ? a.perm.filter(k => STAFF_PERMS.includes(k)) : a && a.admin ? STAFF_PERMS : STAFF_NV);
  const may = (me, k) => !me || staffPerms(me[1]).has(k);
  // trang An Tâm trên Google (Apps Script): tài khoản An Tâm thay tài khoản nhân viên kho (không đăng nhập riêng);
  // Quản lý phân hệ = mọi quyền kho, Nhân viên = như nhân viên kho; tài khoản quản lý ở An Tâm (không có mục tài khoản kho)
  const ACC = window.ANTAM_ACC || null;
  const ACC_ME = ACC ? ['g_' + ACC.name, { user: ACC.name, name: ACC.label || ACC.name, active: true,
    perm: (ACC.lv === 'ql' ? STAFF_PERMS : STAFF_NV).filter(k => k !== 'taikhoan') }] : null;
  function must(me, k, what) { if (!may(me, k)) throw new ApiError(403, `Tài khoản của bạn chưa được cấp quyền ${what} – nhờ Quản lý phân quyền ở mục Tài khoản nhân viên.`); }
  const DOC_PERM = { stocktake: ['kiemke', 'lưu biên bản kiểm kê'], handover: ['bangiao', 'lưu biên bản bàn giao'], routing: ['phantuyen', 'lưu phân tuyến giao hàng'] };
  // Phiếu điều chỉnh có lý do chứa một trong các cụm này được duyệt tự động (không cần chờ Quản lý duyệt)
  const AUTO_DUYET = ['khách trả hàng', 'chuột cắn', 'khách không thanh toán'];
  const foldTxt = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ');
  const autoDuyet = reason => AUTO_DUYET.find(k => foldTxt(reason).includes(foldTxt(k))) || '';
  const lockedFor = (v, me) => v.type === 'D' && !v.status && me && !may(me, 'duyet');
  function approvalOf(old, type, me, reason) {
    const cur = Object.fromEntries(APPROVAL_COLS.map(k => [k, (old && old[k]) || '']));
    if (old && lockedFor(old, me)) throw new ApiError(403, `Phiếu điều chỉnh ${old.no} đã được duyệt – chỉ người có quyền duyệt phiếu sửa / xóa được`);
    if (!old) Object.assign(cur, { created_by: st.who || '', created_by_id: me ? me[0] : '' });
    if (type !== 'D' || !me) return Object.assign(cur, { status: '', review_note: '' });
    if (may(me, 'duyet')) {
      if (!old) Object.assign(cur, { approved_by: st.who || '', approved_at: nowStr() }); // người có quyền duyệt tự lập: duyệt luôn
      return cur;
    }
    const auto = autoDuyet(reason);
    if (auto) return Object.assign(cur, { status: '', review_note: '', approved_by: 'Tự động (lý do: ' + auto + ')', approved_at: nowStr() });
    return Object.assign(cur, { status: 'pending', approved_by: '', approved_at: '' }); // nhân viên lập / sửa: gửi (lại) Quản lý duyệt
  }
  async function reviewVoucher(id, ok, note, me) {
    if (!me || !may(me, 'duyet')) throw new ApiError(403, 'Tài khoản của bạn chưa được cấp quyền duyệt phiếu điều chỉnh');
    const v = voucherFull(id);
    if (v.type !== 'D') throw new ApiError(400, 'Chỉ phiếu điều chỉnh cần duyệt');
    if (ok && !v.status) throw new ApiError(400, `Phiếu ${v.no} đã được duyệt`);
    note = text(note).slice(0, 300);
    if (!ok && !note) throw new ApiError(400, 'Hãy ghi lý do từ chối để người lập phiếu sửa lại');
    const stored = storeVoucher(Object.assign({}, v, { status: ok ? '' : 'rejected', approved_by: st.who || '', approved_at: nowStr(), review_note: note }));
    stored.updated_at = v.updated_at || stored.updated_at;
    await mergeInto(ref.day(v.wh, v.date), { v: { [id]: stored } }, { date: v.date });
    applyLocalVoucher(v.wh, v.date, id, stored);
    await log(ok ? 'Duyệt phiếu điều chỉnh' : 'Từ chối phiếu điều chỉnh', v.no, note, v.wh);
    // báo cho người lập phiếu (phiếu lập trước khi có created_by_id: tìm theo tên)
    const to = v.created_by_id || (live(settings().staff_accounts).find(([, a]) => v.created_by && a.name === v.created_by) || [''])[0];
    if (to && to !== me[0]) {
      const msg = ok ? `✔ Phiếu điều chỉnh ${v.no} đã được ${st.who || 'Quản lý'} duyệt – đã tính vào tồn kho.`
        : `✖ Phiếu điều chỉnh ${v.no} bị ${st.who || 'Quản lý'} từ chối: ${note}. Hãy sửa lại rồi Lưu & gửi duyệt lại.`;
      try { await addNotice(to, { at: nowStr(), text: msg, link: '#/phieu/' + id, wh: v.wh, ok, read: false }); } catch (e) { console.warn('notice', e); }
    }
    return voucherFull(id);
  }
  async function addNotice(to, rec) {
    const old = docData(await ref.notice(to).get()) || {};
    const keep = live(old.n).sort((a, b) => (a[1].at < b[1].at ? 1 : -1)).slice(49).map(([k]) => [k, null]); // giữ 50 thông báo gần nhất
    await mergeInto(ref.notice(to), { n: Object.assign(Object.fromEntries(keep), { [newId('n')]: rec }) }, {});
  }
  async function noticesApi(method, action, body, me) {
    if (!me || !me[0]) return { unread: 0, list: [] };
    const all = live((docData(await ref.notice(me[0]).get()) || {}).n);
    if (method === 'POST' && action === 'read') {
      const ids = (body.ids || []).map(String);
      const patch = Object.fromEntries(all.filter(([k, n]) => !n.read && (!ids.length || ids.includes(k))).map(([k, n]) => [k, Object.assign({}, n, { read: true })]));
      if (Object.keys(patch).length) await mergeInto(ref.notice(me[0]), { n: patch }, {});
      return { ok: true };
    }
    const list = all.map(([id, n]) => Object.assign({ id }, n)).sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 50);
    return { unread: list.filter(n => !n.read).length, list };
  }
  async function saveVoucher(wh, data, vid, me) {
    const type = text(data.type);
    if (!TYPE_PREFIX[type]) throw new ApiError(400, 'Loại phiếu không hợp lệ');
    let old = null;
    if (vid) {
      for (const w of WAREHOUSES) { if (st.days[w]) { old = voucherById(w, vid); if (old) { wh = w; break; } } }
      if (!old) throw new ApiError(404, 'Không tìm thấy phiếu');
    }
    const ap = approvalOf(old, type, me, data.reason);
    const d = validDate(data.date);
    const pm = productMap(wh);
    const clean = [];
    (data.lines || []).forEach((ln, i) => {
      const code = text(ln.product_code);
      if (!code) return;
      if (!pm[code]) throw new ApiError(400, `Dòng ${i + 1}: mã hàng ${code} chưa có trong danh mục kho này`);
      const qty = num(ln.qty);
      if (type !== 'D' && qty < 0) throw new ApiError(400, `Dòng ${i + 1}: số lượng không được âm (dùng phiếu điều chỉnh)`);
      clean.push({ product_code: code, qty, price: num(ln.price), note: text(ln.note) });
    });
    if (!clean.length) throw new ApiError(400, 'Phiếu chưa có mặt hàng nào');
    const no = text(data.no) || nextNumber(wh, type, d, data.route_code, vid);
    if (vouchers(wh).some(v => v.no === no && v.date.slice(0, 4) === d.slice(0, 4) && v.id !== vid)) {
      throw new ApiError(409, `Số phiếu ${no} đã tồn tại – hãy bấm 'Cấp số mới' hoặc sửa số`);
    }
    const id = vid || newId('v');
    const v = Object.assign({ no, type, date: d, lines: clean, created_at: old ? old.created_at : nowStr() }, ap);
    ['route', 'from_party', 'to_party', 'giver', 'receiver', 'reason', 'bill_count', 'doc_ref', 'note'].forEach(k => { v[k] = text(data[k]); });
    const stored = storeVoucher(v);
    if (old && old.date !== d) {
      await mergeInto(ref.day(wh, old.date), { v: { [id]: null } }, { date: old.date });
      applyLocalVoucher(wh, old.date, id, null);
    }
    await mergeInto(ref.day(wh, d), { v: { [id]: stored } }, { date: d });
    applyLocalVoucher(wh, d, id, stored);
    // lịch sử: lưu đủ nội dung phiếu trước / sau khi sửa để xem lại chi tiết
    await log(old ? 'Sửa phiếu' : 'Lập phiếu' + (ap.status === 'pending' ? ' (chờ duyệt)' : /^Tự động/.test(ap.approved_by) && type === 'D' ? ' (duyệt tự động)' : ''), no,
      old ? { 'trước': logSnap(old), 'sau': logSnap(v), id } : { 'sau': logSnap(v), id }, wh);
    return id;
  }
  // nội dung phiếu ghi vào lịch sử thao tác: ngày, các dòng (đọc nhanh) + đủ thông tin phiếu (xem chi tiết)
  const LOG_FIELDS = ['type', 'route', 'from_party', 'to_party', 'giver', 'receiver', 'reason', 'bill_count', 'doc_ref', 'note'];
  function logSnap(v) {
    const h = {}; LOG_FIELDS.forEach(k => { if (v[k] != null && v[k] !== '') h[k] = v[k]; });
    return { 'ngày': v.date, 'dòng': (v.lines || []).map(l => `${l.product_code} x ${fmtq(l.qty)}`), v: Object.assign(h, { no: v.no,
      lines: (v.lines || []).map(l => [l.product_code, num(l.qty), num(l.price), text(l.note)]) }) };
  }
  async function deleteVoucher(id, me) {
    const v = voucherFull(id);
    if (lockedFor(v, me)) throw new ApiError(403, `Phiếu điều chỉnh ${v.no} đã được duyệt – chỉ người có quyền duyệt phiếu sửa / xóa được`);
    await mergeInto(ref.day(v.wh, v.date), { v: { [id]: null } }, { date: v.date });
    applyLocalVoucher(v.wh, v.date, id, null);
    await log('Xóa phiếu', v.no, { 'trước': logSnap(v), id }, v.wh);
  }

  /* ---------------------------------------------------------- nhập Excel (SheetJS) */
  class DateVal { constructor(iso) { this.iso = iso; } }
  function readWorkbook(buf) {
    if (!window.XLSX) throw new ApiError(500, 'Chưa tải được thư viện đọc Excel, hãy tải lại trang.');
    let wb;
    try { wb = window.XLSX.read(new Uint8Array(buf), { type: 'array', cellNF: true, cellDates: false, cellFormula: false }); } catch (e) {
      throw new ApiError(400, 'File không phải định dạng .xlsx (hãy lưu lại file bằng Excel dạng .xlsx)');
    }
    const out = {};
    wb.SheetNames.forEach(name => {
      const ws = wb.Sheets[name];
      const range = ws['!ref'] ? window.XLSX.utils.decode_range(ws['!ref']) : { e: { r: 0 } };
      out[name] = {
        maxRow: range.e.r + 1,
        get(a) {
          const c = ws[a];
          if (!c || c.t === 'e' || c.t === 'z') return null;
          if (c.t === 'n' && c.z && window.XLSX.SSF.is_date(c.z)) {
            const dt = new Date(Date.UTC(1899, 11, 30) + Math.round(c.v * 86400000));
            return new DateVal(dt.toISOString().slice(0, 10));
          }
          if (c.t === 'd') return new DateVal(new Date(c.v).toISOString().slice(0, 10));
          return c.v === '' ? null : c.v;
        },
      };
    });
    return out;
  }
  function detectWarehouse(wb) {
    for (const [name, cell] of [['Sổ Nhập Xuất', 'A1'], ['Phiếu Nhập Xuất', 'A2'], ['Phiếu Điều chỉnh', 'A2']]) {
      const sh = wb[name];
      if (!sh) continue;
      const hay = text(sh.get(cell)).toUpperCase();
      if (hay.includes('NGUYÊN VẬT LIỆU')) return 'NVL';
      if (hay.includes('THÀNH PHẨM')) return 'TP';
    }
    return null;
  }
  async function importExcel(wh, buf, opts) {
    const wb = readWorkbook(buf);
    const detected = detectWarehouse(wb);
    const names = { TP: TP_NAME, NVL: NVL_NAME };
    if (detected && detected !== wh && !opts.force) {
      throw new ApiError(409, `File này có vẻ là của ${names[detected]}, nhưng bạn đang nhập vào ${names[wh]}. Hãy chuyển kho ở góc trên bên trái rồi nhập lại.`);
    }
    const sheet = n => { const k = Object.keys(wb).find(x => x.trim().toLowerCase() === n.toLowerCase()); return k ? wb[k] : null; };
    const party = v => { const s = text(v); return wh === 'TP' && s === OLD_TP_NAME ? TP_NAME : s; };
    const summary = {};
    const prods = clone(st.products[wh] || {});
    let prodChanged = false;
    const ensureProduct = (code, name, unit) => {
      if (!prods[code]) { prods[code] = { name: name || code, unit: unit || '', grp: '', price: 0, supplier: '', note: '', opening_qty: 0, min_qty: null, active: 1, sort: 9000 + Object.keys(prods).length }; prodChanged = true; }
    };
    const cat = sheet('Danh mục hàng'), nxt = sheet('Nhập Xuất Tồn');
    const opening = {};
    if (nxt) for (let r = 6; r < 2000; r++) { const c = text(nxt.get('B' + r)); if (c) opening[c] = [nxt.get('F' + r), nxt.get('G' + r)]; }
    if (cat && opts.products) {
      let n = 0;
      for (let r = 5; r < 5000; r++) {
        const code = text(cat.get('A' + r));
        if (!code) continue;
        const [op, mn] = opening[code] || [null, null];
        prods[code] = Object.assign({ active: 1 }, prods[code] || {}, {
          name: text(cat.get('B' + r)) || code, unit: text(cat.get('C' + r)), grp: text(cat.get('D' + r)), price: safeNum(cat.get('E' + r)),
          supplier: text(cat.get('F' + r)), note: text(cat.get('G' + r)), opening_qty: safeNum(op), min_qty: safeNum(mn, null), sort: r });
        n++;
      }
      prodChanged = true;
      summary['Mặt hàng'] = n;
    }
    const rt = sheet('Danh mục tuyến');
    if (rt && opts.routes) {
      const routes = clone(st.routes || {});
      const byName = Object.fromEntries(live(routes).map(([id, r]) => [r.name, id]));
      let n = 0;
      for (let r = 5; r < 1000; r++) {
        const name = text(rt.get('B' + r)), code = text(rt.get('C' + r));
        if (!name) continue;
        const id = byName[name] || newId('r');
        routes[id] = { name, code, note: text(rt.get('D' + r)), sort: r };
        n++;
      }
      await write(() => ref.routes().set({ r: routes }));
      st.routes = routes;
      summary['Tuyến'] = n;
    }
    const ledger = sheet('Sổ Nhập Xuất');
    let newDays = null;
    if (ledger && opts.ledger) {
      const groups = new Map();
      let skipped = 0;
      for (let r = 5; r <= ledger.maxRow; r++) {
        const no = text(ledger.get('A' + r)), item = text(ledger.get('F' + r));
        if (!no && !item) continue;
        let code = text(ledger.get('G' + r));
        if ((!code || code === 'Không có mã') && item) code = item.split('|')[0].trim();
        const d = ledger.get('B' + r);
        if (!no || !code || !(d instanceof DateVal)) { skipped++; continue; }
        let type = { 'Nhập': 'N', 'Xuất': 'X', 'Điều chỉnh': 'D' }[text(ledger.get('C' + r))];
        if (!type) { const h = no.replace(/\s/g, '').toUpperCase(); type = h.startsWith('PN') ? 'N' : h.startsWith('PX') ? 'X' : h.startsWith('DC') ? 'D' : null; }
        if (!type) { skipped++; continue; }
        const key = `${no}\u0001${d.iso}\u0001${type}`;
        if (!groups.has(key)) groups.set(key, { no, date: d.iso, type, hdr: {}, lines: [] });
        const g = groups.get(key);
        for (const [f, col] of [['from_party', 'D'], ['to_party', 'E'], ['reason', 'N'], ['giver', 'O'], ['receiver', 'P']]) {
          const val = f.endsWith('party') ? party(ledger.get(col + r)) : text(ledger.get(col + r));
          if (val && !g.hdr[f]) g.hdr[f] = val;
        }
        ensureProduct(code, text(ledger.get('H' + r)) || item, text(ledger.get('J' + r)));
        g.lines.push({ product_code: code, qty: safeNum(ledger.get('K' + r)), price: safeNum(ledger.get('L' + r)), note: text(ledger.get('I' + r)) });
      }
      const routeByCode = Object.fromEntries(live(st.routes).map(([, r]) => [String(r.code).replace(/\s/g, ''), r.name]));
      newDays = {};
      let i = 0;
      const ts = nowStr();
      for (const g of groups.values()) {
        let route = '';
        if (g.type === 'X' && wh === 'TP') { const m = g.no.replace(/\s/g, '').match(/^PXK-\d{4}-\d+-(.+)$/i); if (m) route = routeByCode[m[1]] || ''; }
        const id = 'x' + (i++).toString(36).padStart(4, '0') + Math.random().toString(36).slice(2, 6);
        const v = Object.assign({ no: g.no, type: g.type, date: g.date, route, lines: g.lines, created_at: ts }, g.hdr);
        (newDays[g.date] = newDays[g.date] || { date: g.date, v: {} }).v[id] = storeVoucher(v);
      }
      summary['Phiếu'] = groups.size;
      summary['Dòng hàng'] = [...groups.values()].reduce((a, g) => a + g.lines.length, 0);
      if (skipped) summary['Dòng bỏ qua (thiếu số phiếu/ngày/mã)'] = skipped;
    }
    const kh = sheet('KH Ngày');
    let newPlans = null;
    if (kh && opts.plans) {
      newPlans = {};
      let n = 0;
      const ts = nowStr();
      for (let r = 5; r <= kh.maxRow; r++) {
        const item = text(kh.get('C' + r)), d = kh.get('A' + r);
        if (!item || !(d instanceof DateVal)) continue;
        let code = text(kh.get('D' + r));
        if (!code || code === 'Không có mã') code = item.split('|')[0].trim();
        ensureProduct(code, text(kh.get('E' + r)) || item, text(kh.get('F' + r)));
        const nd = kh.get('J' + r);
        const ym = d.iso.slice(0, 7);
        (newPlans[ym] = newPlans[ym] || { ym, p: {} }).p[newId('p') + n] = {
          date: d.iso, dept: text(kh.get('B' + r)), product_code: code, qty: safeNum(kh.get('G' + r)), price: safeNum(kh.get('H' + r)),
          need_date: nd instanceof DateVal ? nd.iso : '', proposer: text(kh.get('K' + r)), note: text(kh.get('L' + r)), created_at: ts, updated_at: ts };
        n++;
      }
      summary['Dòng kế hoạch mua hàng'] = n;
    }
    if (!Object.keys(summary).length) throw new ApiError(400, 'Không tìm thấy sheet phù hợp (Danh mục hàng, Danh mục tuyến, Sổ Nhập Xuất, KH Ngày)');
    if (prodChanged) { await write(() => ref.products(wh).set({ p: prods })); st.products[wh] = prods; }
    if (newDays) {
      for (const d of Object.keys(st.days[wh] || {})) if (!newDays[d]) await write(() => ref.day(wh, d).delete());
      for (const [d, doc] of Object.entries(newDays)) await write(() => ref.day(wh, d).set(doc));
      st.days[wh] = clone(newDays); bump(wh);
    }
    if (newPlans) {
      for (const ym of Object.keys(st.plans[wh] || {})) if (!newPlans[ym]) await write(() => ref.planMonth(wh, ym).delete());
      for (const [ym, doc] of Object.entries(newPlans)) await write(() => ref.planMonth(wh, ym).set(doc));
      st.plans[wh] = clone(newPlans);
    }
    await log('Nhập Excel', '', summary, wh);
    return summary;
  }

  /* ---------------------------------------------------------- kế hoạch mua */
  function planRows(wh, from, to) {
    const pm = productMap(wh);
    const rows = [];
    for (const [ym, doc] of Object.entries(st.plans[wh] || {})) {
      for (const [id, r] of live(doc && doc.p)) {
        if ((from && r.date < from) || (to && r.date > to)) continue;
        const p = pm[r.product_code] || {};
        rows.push(Object.assign({ id, ym, wh }, r, { name: p.name || null, unit: p.unit || null, grp: p.grp || null, supplier: p.supplier || null }));
      }
    }
    return rows.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1));
  }
  function findPlan(wh, id) {
    for (const [ym, doc] of Object.entries(st.plans[wh] || {})) if (doc && doc.p && doc.p[id]) return { ym, row: doc.p[id] };
    return null;
  }
  function applyLocalPlan(wh, ym, id, row) {
    st.plans[wh] = st.plans[wh] || {};
    const doc = st.plans[wh][ym] = Object.assign({ ym, p: {} }, st.plans[wh][ym] || {});
    doc.p = Object.assign({}, doc.p, { [id]: row });
  }

  /* ---------------------------------------------------------- xuất file */
  function csvCell(v) { const s = String(v === null || v === undefined ? '' : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function exportCsv(wh, from, to) {
    const pm = productMap(wh);
    const out = [['Số phiếu', 'Ngày', 'Loại', 'Bên giao', 'Bên nhận', 'Mã hàng', 'Tên hàng', 'Ghi chú', 'ĐVT', 'Số lượng', 'Đơn giá', 'Thành tiền', 'Lý do / Diễn giải', 'Người giao', 'Người nhận']];
    for (const v of posted(wh)) {
      if ((from && v.date < from) || (to && v.date > to)) continue;
      const d = `${v.date.slice(8, 10)}/${v.date.slice(5, 7)}/${v.date.slice(0, 4)}`;
      for (const l of v.lines) {
        const p = pm[l.product_code] || {};
        out.push([v.no, d, TYPE_LABEL[v.type], v.from_party, v.to_party, l.product_code, p.name || '', l.note, p.unit || '', fmtq(l.qty), fmtq(l.price), fmtq(l.qty * l.price), v.reason, v.giver, v.receiver]);
      }
    }
    return '﻿' + out.map(r => r.map(csvCell).join(',')).join('\r\n');
  }
  // Toàn bộ dữ liệu 2 kho (đọc mới từ kho dữ liệu): dùng để sao lưu và để cập nhật trang xem công khai
  async function exportBackup() {
    const out = { format: 'kho-antam-backup', version: 1, at: nowStr(), settings: st.settings, routes: st.routes, bom: st.bom || {}, warehouses: {}, deliveries: {} };
    const asMap = snap => Object.fromEntries(snap.docs.map(d => [d.id, d.data()]));
    if (!VIEW) {
      out.deliveries = asMap(await ref.giaoAll().orderBy('date', 'desc').limit(400).get());
      out.locations = { v: await locationsAll() };
    }
    for (const w of WAREHOUSES) {
      if (VIEW) { out.warehouses[w] = { products: st.products[w], days: st.days[w], docs: st.docs[w], plans: st.plans[w] }; continue; }
      const [p, days, docs, plans] = await Promise.all([ref.products(w).get(), ref.days(w).orderBy('date', 'desc').limit(1000).get(),
        ref.docs(w).orderBy('date', 'desc').limit(500).get(), ref.plans(w).orderBy('ym', 'desc').limit(240).get()]);
      out.warehouses[w] = { products: (docData(p) || {}).p || {}, days: asMap(days), docs: asMap(docs), plans: asMap(plans) };
    }
    return JSON.stringify(out);
  }

  /* ---------------------------------------------------------- web giao hàng (mỗi người giao 1 nick + mã PIN) */
  // Giống server.py: pin = sha256("salt:PIN"), người giao của tuyến = chọn ở phân tuyến ngày đó, không thì người có tuyến thường chạy
  async function pinHash(salt, pin) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${pin}`));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  const randHex = n => Array.from(crypto.getRandomValues(new Uint8Array(n))).map(b => b.toString(16).padStart(2, '0')).join('');
  const normNick = v => text(v).replace(/\s+/g, '').toLowerCase();
  const drivers = () => Object.fromEntries(live(settings().drivers));
  const publicDriver = (id, d) => ({ id, nick: d.nick || '', name: d.name || '', phone: d.phone || '', routes: d.routes || [],
    active: d.active !== false, has_pin: !!d.pin });
  // mã dòng khách (ghi kết quả giao): mã CRM / mã khách / tên; khách có nhiều dòng trong ngày thì thêm #2, #3… (key gán ở mergeRouting)
  const custKey = r => text(r.key) || text(r.crm) || text(r.code) || text(r.cust);
  // Một ngày có thể có nhiều bảng phân tuyến (tuyến lẻ, khách tuyến 1-2-3…): gộp lại, cột sản phẩm trùng tên thì cộng chung
  function mergeRouting(list) {
    const cols = [], idx = {}, rows = [], assign = {}, seen = {};
    for (const data of list) {
      const map = (data.cols || []).map(c => { const k = String(c).toLowerCase().replace(/\s+/g, ''); if (!(k in idx)) { idx[k] = cols.length; cols.push(c); } return idx[k]; });
      Object.assign(assign, data.assign || {});
      for (const r of data.rows || []) {
        const qty = {};
        Object.entries(r.qty || {}).forEach(([k, n]) => { const j = map[+k]; if (j !== undefined) qty[j] = (qty[j] || 0) + Number(n || 0); });
        const base = text(r.crm) || text(r.code) || text(r.cust);
        seen[base] = (seen[base] || 0) + 1;
        rows.push(Object.assign({}, r, { qty, key: seen[base] > 1 ? `${base}#${seen[base]}` : base }));
      }
    }
    return { cols, rows, assign };
  }
  function routingDoc(d) {
    const list = Object.values(st.docs.TP || {}).filter(doc => doc && doc.kind === 'routing' && doc.date === d)
      .sort((a, b) => ((a.created_at || '') < (b.created_at || '') ? -1 : (a.created_at || '') > (b.created_at || '') ? 1 : 0));
    return list.length ? mergeRouting(list.map(x => x.data || {})) : null;
  }
  function routeDriver(data, code, drv) {
    const a = (data && data.assign) || {};
    if (code in a) return a[code] || '';
    const hit = Object.entries(drv).find(([, d]) => d.active !== false && (d.routes || []).some(c => text(c).toLowerCase() === code.toLowerCase()));
    return hit ? hit[0] : '';
  }
  function myRoutes(id, d, drv) {
    const data = routingDoc(d);
    if (!data) return { data: null, routes: [] };
    const names = {}, order = [];
    live(st.routes).map(([, r]) => r).sort((a, b) => (a.sort || 0) - (b.sort || 0)).forEach(r => {
      const c = text(r.code).replace(/\s+/g, '').toLowerCase();
      if (c && !(c in names)) { names[c] = r.name || ''; order.push(c); }
    });
    const groups = new Map();
    for (const row of data.rows || []) {
      const code = text(row.route);
      if (code && routeDriver(data, code, drv) === id) { if (!groups.has(code)) groups.set(code, []); groups.get(code).push(row); }
    }
    const pos = c => { const i = order.indexOf(c.toLowerCase()); return i < 0 ? 999 : i; };
    const routes = Array.from(groups, ([code, rows]) => ({ code, name: names[code.toLowerCase()] || '', rows }))
      .sort((a, b) => pos(a.code) - pos(b.code) || a.code.localeCompare(b.code));
    return { data, routes };
  }
  async function deliveriesOf(d) {
    if (VIEW) return {};
    try { return Object.fromEntries(live((docData(await ref.giao(d).get()) || {}).d)); } catch (e) { throw dbError(e); }
  }
  function cleanGps(v) {
    if (!v || typeof v !== 'object') return null;
    const lat = Number(v.lat), lng = Number(v.lng);
    if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) return null;
    const acc = typeof v.acc === 'number' && isFinite(v.acc) ? Math.round(v.acc * 10) / 10 : null;
    return { lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6, acc };
  }
  const MAPS_URL = /^https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps|(?:www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)[^\s"'<>]*$/i;
  async function locationsAll() {
    if (VIEW) return {};
    try { return Object.fromEntries(live((docData(await ref.vitri().get()) || {}).v)); } catch (e) { throw dbError(e); }
  }
  // Ảnh giao hàng: ưu tiên kho ảnh của trang (assets), không được thì lưu ảnh (đã thu nhỏ) vào dữ liệu chung
  async function savePhoto(d, key, dataUrl) {
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(text(dataUrl));
    if (!m) throw new ApiError(400, 'Ảnh không hợp lệ (cần ảnh JPEG)');
    let assets = null;
    try { assets = await window.claude.use('assets'); } catch (e) { assets = null; }
    if (assets) {
      try {
        const bin = atob(m[1]);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const res = await assets.upload(new Blob([bytes], { type: 'image/jpeg' }), { type: 'image/jpeg' });
        return 'a:' + res.id;
      } catch (e) {
        if (e && e.code === 'rate_limited') throw new ApiError(429, 'Gửi ảnh quá nhanh, hãy thử lại sau vài giây.');
        if (e && e.code === 'quota_or_state') throw new ApiError(507, 'Kho ảnh của trang đã đầy – báo kho xóa bớt ảnh cũ.');
        console.warn('assets.upload', e);
      }
    }
    if (dataUrl.length > 900000) throw new ApiError(413, 'Ảnh quá lớn để lưu');
    const id = newId('a');
    await write(() => ref.anh(id).set({ date: d, key, data: dataUrl, at: nowStr() }));
    return 'd:' + id;
  }
  const photoCache = {};
  async function photoUrl(ref_) {
    const r = text(ref_);
    // bản Apps Script: ảnh cũ "a:<mã>" (kho ảnh claude.ai) đã chép vào kho/TP/anh/c<mã>
    const old = /^a:[0-9a-f]{32}$/.test(r) && window.ANTAM_GAS;
    if (r.startsWith('a:') && !old) return '/_blob/' + r.slice(2);
    if ((!r.startsWith('d:') && !old) || VIEW) return '';
    if (!photoCache[r]) photoCache[r] = ref.anh(old ? 'c' + r.slice(2) : r.slice(2)).get().then(s => { const u = (docData(s) || {}).data || ''; if (!u) delete photoCache[r]; return u; }, () => { delete photoCache[r]; return ''; });
    return photoCache[r];
  }
  const PHOTO_REF = /^[ad]:[A-Za-z0-9_-]{4,64}$/;
  // Hành trình giao hàng: điện thoại người giao gửi từng đợt điểm GPS [giây tính từ 0h, lat, lng, độ chính xác m]
  const TRACK_MAX = 4000;
  function cleanPts(a) {
    return (Array.isArray(a) ? a : []).slice(0, 600).map(p => {
      if (!Array.isArray(p)) return null;
      const t = Math.round(Number(p[0])), g = cleanGps({ lat: p[1], lng: p[2] }), acc = Number(p[3]);
      return g && t >= 0 && t < 172800 ? [t, Math.round(g.lat * 1e5) / 1e5, Math.round(g.lng * 1e5) / 1e5, isFinite(acc) ? Math.min(9999, Math.max(0, Math.round(acc))) : 0] : null;
    }).filter(Boolean);
  }
  function mergeTrack(old, body, d, id, me) {
    const m = new Map((old.pts || []).map(p => [p[0], p]));
    cleanPts(body.pts).forEach(p => m.set(p[0], p));
    let pts = Array.from(m.values()).sort((a, b) => a[0] - b[0]);
    while (pts.length > TRACK_MAX) pts = pts.filter((p, i) => i % 2 === 0 || i === pts.length - 1); // quá dài: bỏ bớt 1/2 điểm
    const rec = { date: d, driver: id, name: me.name || me.nick || '', pts, live: old.live || '', liveAt: old.liveAt || '', on: !!old.on, at: nowStr() };
    if (body.live !== undefined) {
      const url = text(body.live);
      if (url && !(MAPS_URL.test(url) && url.length < 500)) throw new ApiError(400, 'Link không phải link chia sẻ vị trí của Google Maps');
      rec.live = url; rec.liveAt = url ? nowStr() : '';
    }
    if (body.on !== undefined) rec.on = !!body.on;
    return rec;
  }
  // GPS An Tâm: trang claude.ai không được đọc định vị điện thoại, nên người giao mở trang GPS riêng (Google Apps Script, có https)
  // bằng link có mã ngẫu nhiên của mình; trang đó ghi điểm GPS vào Google Sheet; trang này đọc Sheet qua Google Drive của người xem
  // (static/app.js gpsPull) rồi gửi các dòng vào đây: đổi mã → người giao và gộp vào hành trình.
  // Cột diem: các lần gửi cách nhau "|", mỗi lần R<giây nhận>:<giây unix>,<vĩ×1e5>,<kinh×1e5>,<±m>;<+giây>,<+vĩ>,<+kinh>,<±m>… (gps-an-tam/Code.gs)
  function gpsDecode(cell) {
    const out = [];
    text(cell).split('|').forEach(batch => {
      const m = /^R\d+:(.*)$/.exec(batch);
      if (!m) return;
      let prev = null;
      m[1].split(';').forEach(part => {
        const v = part.split(',').map(Number);
        if (v.length !== 4 || v.some(x => !Number.isInteger(x))) { prev = null; return; }
        const p = prev ? [prev[0] + v[0], prev[1] + v[1], prev[2] + v[2], v[3]] : v;
        prev = p; out.push(p);
      });
    });
    return out;
  }
  const VN_SEC = 7 * 3600;
  const vnDay = sec => new Date((sec + VN_SEC) * 1000).toISOString().slice(0, 10);
  async function gpsCfg() { try { return docData(await ref.gps().get()) || {}; } catch (e) { throw dbError(e); } }
  const gpsLink = (url, tok, name) => (url && tok ? `${url}${url.includes('?') ? '&' : '?'}t=${tok}&n=${encodeURIComponent(name || '')}` : '');
  const gpsTokOf = (g, id) => (live(g.t).find(([, x]) => x.id === id) || [''])[0];
  async function gpsApi(method, action, body) {
    const g = await gpsCfg();
    const drv = drivers();
    if (method === 'GET') {
      const links = {};
      live(g.t).forEach(([tok, x]) => { if (drv[x.id]) links[x.id] = { link: gpsLink(g.url, tok, (drv[x.id] || {}).name || x.name), at: x.at || '' }; });
      return { url: g.url || '', links, sync: g.sync || null };
    }
    if (method !== 'POST') throw new ApiError(405, 'Sai phương thức');
    // các dòng của Sheet "GPS An Tâm" [{tok, upd, on, diem}] → gộp vào hành trình từng người giao, từng ngày
    if (action === 'sync') {
      const toks = Object.fromEntries(live(g.t)), now = Math.floor(Date.now() / 1000), docs = {};
      const slot = (d, id) => (docs[d + '|' + id] = docs[d + '|' + id] || { d, id, pts: [], on: false });
      (Array.isArray(body.rows) ? body.rows : []).forEach(r => {
        const x = toks[text(r.tok)];
        if (!x || !drv[x.id]) return;
        gpsDecode(r.diem).forEach(([sec, lat, lng, acc]) => {
          if (Math.abs(lat) > 9e6 || Math.abs(lng) > 18e6 || sec < now - 3 * 86400 || sec > now + 600) return;
          slot(vnDay(sec), x.id).pts.push([(sec + VN_SEC) % 86400, lat / 1e5, lng / 1e5, Math.max(0, acc)]);
        });
        const on = text(r.on) === '1' && now - (Date.parse(text(r.upd)) / 1000 || 0) < 20 * 60;
        if (on || docs[vnDay(now) + '|' + x.id]) slot(vnDay(now), x.id).on = on;
      });
      let added = 0;
      for (const { d, id, pts: fresh, on } of Object.values(docs)) {
        const r = ref.track(d, id);
        let old;
        try { old = docData(await r.get()) || {}; } catch (e) { throw dbError(e); }
        const m = new Map((old.pts || []).map(p => [p[0], p]));
        const before = m.size;
        fresh.forEach(p => m.set(p[0], p));
        if (m.size === before && !!old.on === on) continue;
        added += m.size - before;
        let pts = Array.from(m.values()).sort((a, b) => a[0] - b[0]);
        while (pts.length > TRACK_MAX) pts = pts.filter((p, i) => i % 2 === 0 || i === pts.length - 1);
        const dv = drv[id];
        await write(() => r.set({ date: d, driver: id, name: dv.name || dv.nick || '', pts, live: old.live || '', liveAt: old.liveAt || '', on, at: nowStr(), gps: 'gps-an-tam' }));
      }
      await mergeInto(ref.gps(), { sync: { mod: text(body.mod), at: nowStr() } }, { url: '', t: {} });
      return { ok: true, added, docs: Object.keys(docs).length };
    }
    if (action === 'url') {
      const url = text(body.url);
      if (url && !(/^https:\/\/[^\s"'<>?#]+$/.test(url) && url.length < 400)) throw new ApiError(400, 'Link trang GPS phải bắt đầu bằng https:// (link "Ứng dụng web" …/exec của Apps Script, không kèm dấu ?)');
      await mergeInto(ref.gps(), { url }, { t: {} });
      await log('Đặt link trang GPS An Tâm', url, '', 'TP');
      return { ok: true };
    }
    const id = text(body.id), d = drv[id];
    if (!d) throw new ApiError(404, 'Không tìm thấy tài khoản giao hàng');
    const patch = {};
    live(g.t).forEach(([tok, x]) => { if (x.id === id) patch[tok] = null; }); // mỗi người 1 link: link cũ hết hiệu lực
    if (action === 'link') {
      if (!g.url) throw new ApiError(400, 'Chưa có link trang GPS – dán link "Ứng dụng web" của Apps Script ở ô phía trên trước');
      const tok = randHex(12);
      patch[tok] = { id, name: d.name || d.nick, at: nowStr() };
      await mergeInto(ref.gps(), { t: patch }, { url: '', t: {} });
      await log('Tạo link GPS cho người giao', d.nick, '', 'TP');
      return { ok: true, link: gpsLink(g.url, tok, d.name || d.nick) };
    }
    if (action === 'unlink') {
      if (Object.keys(patch).length) await mergeInto(ref.gps(), { t: patch }, { url: '', t: {} });
      await log('Bỏ link GPS của người giao', d.nick, '', 'TP');
      return { ok: true };
    }
    throw new ApiError(404, 'Không có chức năng này');
  }
  /* ---------------------------------------------------------- Giao hàng trên Google (Apps Script, không cần claude.ai)
     Trang Giao hàng chạy bằng Google Apps Script (thư mục kho-noi-bo/giao-gas). Trang An Tâm này (máy có kết nối Google Drive, đang mở)
     mỗi phút: xuất tuyến, đơn, tài khoản giao hàng ra tệp antam-out-<giờ>.json trong thư mục Drive "Giao hàng An Tâm" (static/app.js gasSync);
     đọc tệp giao-in.json (trang Google ghi: đã giao / không giao, vị trí khách, hành trình, ảnh) rồi gộp vào dữ liệu ở đây.
     config/gas {url: link …/exec, folder, inFile, pm: {mã ảnh Drive: ref ảnh ở đây}, push: {at, n}, pull: {at, mod, n}} */
  async function gasCfg() { try { return docData(await ref.gas().get()) || {}; } catch (e) { throw dbError(e); } }
  const GAS_ID = /^[A-Za-z0-9_-]{10,80}$/;
  async function gasExport() {
    if (!Object.values(drivers()).some(d => d && d.pin)) { try { st.settings = (docData(await ref.settings().get()) || {}).s || st.settings; } catch (e) { console.warn('đọc cài đặt', e); } }
    const drv = drivers(), out = { v: 1, at: nowStr(), drivers: {}, days: {}, deliveries: {}, km: {}, locations: await locationsAll(), purge: Object.keys((await gasCfg()).skip || {}).slice(-500) };
    Object.entries(drv).forEach(([id, d]) => { if (d && d.pin) out.drivers[id] = { nick: d.nick || '', name: d.name || '', phone: d.phone || '', active: d.active !== false, pin: d.pin, salt: d.salt || '' }; });
    const t = today(), from = vnDay(Date.now() / 1000 - 3 * 86400), to = vnDay(Date.now() / 1000 + 2 * 86400);
    const dates = Array.from(new Set(Object.values(st.docs.TP || {}).filter(x => x && x.kind === 'routing' && x.date >= from && x.date <= to).map(x => x.date))).sort();
    for (const d of dates) {
      const per = {};
      let cols = [];
      Object.keys(out.drivers).forEach(id => { const { data, routes } = myRoutes(id, d, drv); if (data) cols = data.cols || cols; if (routes.length) per[id] = routes; });
      if (Object.keys(per).length) { out.days[d] = { cols, per, val: await colValues(cols).catch(() => null) }; out.deliveries[d] = await deliveriesOf(d); try { out.km[d] = (docData(await ref.km(d).get()) || {}).d || {}; } catch (e) { out.km[d] = {}; } }
    }
    void t;
    return out;
  }
  async function gasApi(method, action, body) {
    const g = await gasCfg();
    if (method === 'GET' && !action) return { url: g.url || '', folder: g.folder || '', inFile: g.inFile || '', push: g.push || null, pull: g.pull || null };
    if (method === 'GET' && action === 'export') { await ensureGiaoData(); return gasExport(); }
    if (method !== 'POST') throw new ApiError(405, 'Sai phương thức');
    if (action === 'cfg') {
      const url = text(body.url).replace(/[?#].*$/, ''), code = text(body.code);
      if (url && !(/^https:\/\/script\.google\.com\/[^\s"'<>?#]+$/.test(url) && url.length < 400)) throw new ApiError(400, 'Link phải là link "Ứng dụng web" của Apps Script: https://script.google.com/macros/s/…/exec');
      const [folder, inFile] = code.split('.');
      if (code && !(GAS_ID.test(folder || '') && GAS_ID.test(inFile || ''))) throw new ApiError(400, 'Mã kết nối không đúng – sao chép lại dòng "Mã kết nối" trong Apps Script (chạy hàm caiDat)');
      await mergeInto(ref.gas(), { url, folder: folder || '', inFile: inFile || '' }, { pm: {} });
      await log('Cài đặt Giao hàng trên Google', url, '', 'TP');
      return { ok: true };
    }
    if (action === 'mark') {
      const patch = {};
      if (body.push) patch.push = { at: nowStr(), n: Number(body.push.n) || 0 };
      if (body.pull) patch.pull = { at: nowStr(), mod: text(body.pull.mod), n: Number(body.pull.n) || 0 };
      if (Object.keys(patch).length) await mergeInto(ref.gas(), patch, { pm: {} });
      return { ok: true };
    }
    if (action === 'photo') { // ảnh người giao chụp trên trang Google (tệp Drive) → lưu vào kho ảnh của trang này
      const gid = text(body.gid);
      if (!GAS_ID.test(gid)) throw new ApiError(400, 'Mã ảnh không đúng');
      if ((g.pm || {})[gid]) return { ref: g.pm[gid] };
      const r = await savePhoto(text(body.date) || today(), text(body.key), text(body.data));
      await mergeInto(ref.gas(), { pm: { [gid]: r } }, { pm: {} });
      return { ref: r };
    }
    if (action === 'import') { // nội dung giao-in.json của trang Google
      const S = body.state || {}, pm = g.pm || {}, drv = drivers(), need = new Set(), skip = g.skip || {};
      let n = 0;
      const mapPhotos = list => { const outp = []; for (const x of list || []) { const r = text(x); if (PHOTO_REF.test(r)) outp.push(r); else if (/^g:/.test(r)) { if (pm[r.slice(2)]) outp.push(pm[r.slice(2)]); else { need.add(r.slice(2)); return null; } } } return outp; };
      for (const [d, m] of Object.entries(S.deliveries || {})) {
        try { validDate(d); } catch (e) { continue; }
        const cur = await deliveriesOf(d), patch = {};
        for (const [key, rec] of Object.entries(m || {})) {
          if (!rec || !rec.at || !drv[rec.driver]) continue;
          if (skip['g|' + d + '|' + key + '|' + rec.at]) continue; // mục đã xóa ở An Tâm
          const old = cur[key];
          if (old && text(old.at) >= text(rec.at)) continue;
          if (!rec.status) { if (old) patch[key] = null; continue; }
          const photos = mapPhotos(rec.photos);
          if (!photos) continue; // chờ chép ảnh xong lần sau
          patch[key] = { status: rec.status === 'ok' ? 'ok' : 'fail', note: text(rec.note).slice(0, 300), at: text(rec.at), driver: rec.driver, route: text(rec.route),
            name: text(rec.name), photos: photos.slice(0, 6), gps: cleanGps(rec.gps), qua: 'google' };
        }
        if (Object.keys(patch).length) { await mergeInto(ref.giao(d), { d: patch }, { date: d }); n += Object.keys(patch).length; }
      }
      const locs = await locationsAll(), lp = {};
      for (const [key, rec] of Object.entries(S.locations || {})) {
        if (!rec || !rec.at || !drv[rec.driver]) continue;
        const old = locs[key];
        if (old && text(old.at) >= text(rec.at)) continue;
        if (rec.clear) { if (old) lp[key] = null; continue; }
        const gg = cleanGps(rec) || (MAPS_URL.test(text(rec.url)) ? { lat: null, lng: null, acc: null, url: text(rec.url) } : null);
        if (gg) lp[key] = Object.assign(gg, { name: text(rec.name), driver: rec.driver, at: text(rec.at) });
      }
      if (Object.keys(lp).length) { await mergeInto(ref.vitri(), { v: lp }, { v: {} }); n += Object.keys(lp).length; }
      for (const [k, rec] of Object.entries(S.tracks || {})) {
        const d = text(rec && rec.date), id = text(rec && rec.driver);
        if (!d || !drv[id]) continue;
        try { validDate(d); } catch (e) { continue; }
        const r = ref.track(d, id);
        let old;
        try { old = docData(await r.get()) || {}; } catch (e) { throw dbError(e); }
        if (text(old.at) >= text(rec.at)) continue;
        const m = new Map((old.pts || []).map(p => [p[0], p]));
        cleanPts(rec.pts).forEach(p => m.set(p[0], p));
        let pts = Array.from(m.values()).sort((a, b) => a[0] - b[0]);
        while (pts.length > TRACK_MAX) pts = pts.filter((p, i) => i % 2 === 0 || i === pts.length - 1);
        const live_ = MAPS_URL.test(text(rec.live)) ? text(rec.live) : '';
        await write(() => r.set({ date: d, driver: id, name: (drv[id] || {}).name || (drv[id] || {}).nick || '', pts, live: live_, liveAt: live_ ? text(rec.liveAt) : '', on: !!rec.on, at: text(rec.at), gps: 'google' }));
        n++;
        void k;
      }
      for (const rec of Object.values(S.km || {})) {
        const d = text(rec && rec.date), id = text(rec && rec.driver);
        if (!d || !drv[id]) continue;
        try { validDate(d); } catch (e) { continue; }
        let old;
        try { old = (((docData(await ref.km(d).get()) || {}).d) || {})[id] || {}; } catch (e) { throw dbError(e); }
        const patch = {};
        for (const k of ['start', 'end']) {
          const v = Number(rec[k]);
          if (rec[k] === '' || rec[k] == null || !isFinite(v) || v < 0 || v > 9999999) continue;
          if (skip['k|' + d + '|' + id + '|' + k + '|' + rec[k + 'At']]) continue; // mục đã xóa ở An Tâm
          const newer = !(text(old[k + 'At']) >= text(rec[k + 'At']) && old[k] !== undefined);
          if (newer) { patch[k] = Math.round(v * 10) / 10; patch[k + 'At'] = text(rec[k + 'At']); }
          const ph = mapPhotos(rec[k + 'Photo'] ? [rec[k + 'Photo']] : []);
          if (ph && ph[0] && (newer || !old[k + 'Photo'])) patch[k + 'Photo'] = ph[0];
        }
        if (Object.keys(patch).length) { await mergeInto(ref.km(d), { d: { [id]: patch } }, { date: d, d: {} }); n++; }
      }
      return { ok: true, n, need: Array.from(need).slice(0, 20) };
    }
    throw new ApiError(404, 'Không có chức năng này');
  }
  async function tracksOf(d) {
    if (VIEW) return [];
    const ids = Object.keys(drivers());
    try {
      const snaps = await Promise.all(ids.map(id => ref.track(d, id).get()));
      return snaps.map(docData).filter(x => x && (x.pts || []).length + (x.live ? 1 : 0));
    } catch (e) { throw dbError(e); }
  }
  // dữ liệu phân tuyến kho TP (điện thoại người giao chỉ tải phần này)
  async function ensureGiaoData() {
    if (VIEW || st.giaoLive || (st.wh === 'TP' && st.loaded)) return;
    st.giaoLive = true;
    await subscribe(st.globalSubs, ref.docs('TP').orderBy('date', 'desc').limit(500), s => {
      const m = {}; s.docs.forEach(d => { m[d.id] = d.data(); }); st.docs.TP = m;
    }, 'giao-docs');
    st.loaded = true;
  }
  function ghAuth(token) {
    const [id, sig] = text(token).split('.');
    const d = drivers()[id];
    if (!d || d.active === false || !sig || sig !== String(d.pin || '').slice(0, 24)) throw new ApiError(401, 'Phiên đăng nhập đã hết hạn hoặc tài khoản bị khóa – hãy đăng nhập lại');
    return [id, d];
  }
  // Giá bán / kg 1 đơn vị của từng cột sản phẩm trong bảng phân tuyến – lấy từ web Đóng hàng (cfg/main: products[].gia / .kg,
  // chưa nhập thì nhận diện theo bảng giá sỉ An Tâm), dòng tuyến kebab 123 (có grp) theo giá Tuyến 123 (cfg/main.t123.price).
  // Trả {gia: [], kg: [], gia123: []} cùng thứ tự với cols.
  const BANG_GIA = [
    [/\bsot\b.*(sumu?rai|sumuria|samurai)/, 162000, 1], [/\bsot\b.*a?l?g[ei]rian/, 162000, 1], [/\bsot\b.*pho ?mai/, 178200, 1],
    [/\bsot\b.*mayo/, 162000, 1], [/\bsot\b.*toi/, 162000, 1],
    [/kebab.*than tre/, 4320, 0], [/kebab.*me ?den/, 2860, 0], [/kebab.*me ?trang/, 2860, 0], [/banh m[iy] kebab|kebab vang/, 2640, 0],
    [/cay thit.*\b5 ?kg/, 675000, 5], [/cay thit.*\b8 ?kg/, 1080000, 8], [/cay thit.*\b12 ?kg/, 1620000, 12], [/cay thit.*\b15 ?kg/, 2025000, 15], [/cay thit.*\b18 ?kg/, 2430000, 18],
  ];
  const GIA_SIZE = { 22: 41250, 25: 49500, 28: 59400, 31: 66000 };
  const KG_SIZE = { 22: 0.67, 25: 0.94, 31: 1.4 }; // kg / bịch 15 cái (size 28 chưa có)
  const vnNorm = v => text(v).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim();
  function giaGoiY(name) {
    const n = vnNorm(name);
    for (const [re, gia, kg] of BANG_GIA) if (re.test(n)) return { gia, kg };
    const m = /\b(22|25|28|31) ?cm\b/.exec(n);
    return m && !/kebab|sot|thit/.test(n) ? { gia: GIA_SIZE[m[1]], kg: KG_SIZE[m[1]] || 0 } : { gia: 0, kg: 0 };
  }
  let giaCache = null;
  async function colValues(cols) {
    if (!giaCache || Date.now() - giaCache.at > 60000) {
      let cfg = {};
      try { cfg = docData(await dbx().doc('cfg/main').get()) || {}; } catch (e) { cfg = {}; }
      giaCache = { at: Date.now(), products: Array.isArray(cfg.products) ? cfg.products : [], t1: Object.assign({ p22: 37500, p25: 45000, p28: 0, p31: 0, vang: 2640, den: 0, thit: 125000 }, (cfg.t123 || {}).price || {}) };
    }
    const key = v => vnNorm(v).replace(/[^a-z0-9]/g, '');
    const out = { gia: [], kg: [], gia123: [] };
    for (const c of cols || []) {
      const p = giaCache.products.find(x => key(x.name) === key(c)) || {}, g = giaGoiY(p.name || c);
      const gia = Number(p.gia) || g.gia, kg = Number(p.kg) || g.kg, n = vnNorm(c), t = giaCache.t1;
      const m = /\b(22|25|28|31) ?cm\b/.exec(n);
      const k1 = m && !/kebab/.test(n) ? 'p' + m[1] : /^vang$|kebab vang/.test(n) ? 'vang' : /^den$|me ?den/.test(n) ? 'den' : /thit/.test(n) && /kg/.test(n) && !/\d ?kg/.test(n) ? 'thit' : '';
      out.gia.push(gia); out.kg.push(kg); out.gia123.push(k1 && Number(t[k1]) ? Number(t[k1]) : gia);
      if (k1 === 'thit') out.kg[out.kg.length - 1] = 1; // cột "CÂY THỊT (KG)" của tuyến 123 ghi số kg
    }
    return out;
  }
  // {start} hoặc {end}: số km trên đồng hồ xe (0 – 9.999.999), kèm giờ nhập
  function kmPatch(body) {
    const out = {};
    for (const k of ['start', 'end']) {
      if (body[k] === undefined || body[k] === null || body[k] === '') continue;
      const v = Number(body[k]);
      if (!isFinite(v) || v < 0 || v > 9999999) return null;
      out[k] = Math.round(v * 10) / 10; out[k + 'At'] = text(body[k + 'At']) || nowStr();
      const ph = text(body[k + 'Photo']);
      if (PHOTO_REF.test(ph)) out[k + 'Photo'] = ph;
    }
    return Object.keys(out).length ? out : null;
  }
  async function ghApi(method, action, q, body, token) {
    if (action === 'login' && method === 'POST') {
      const nick = normNick(body.nick), pin = text(body.pin);
      const hit = Object.entries(drivers()).find(([, d]) => normNick(d.nick) === nick && d.active !== false && d.pin);
      if (!hit || (await pinHash(hit[1].salt || '', pin)) !== hit[1].pin) { await sleep(500); throw new ApiError(401, 'Sai nick hoặc mã PIN'); }
      return { token: `${hit[0]}.${hit[1].pin.slice(0, 24)}`, driver: publicDriver(hit[0], hit[1]) };
    }
    // trang An Tâm: tài khoản An Tâm trùng nick người giao → vào thẳng, không nhập PIN
    if (action === 'acc' && method === 'POST') {
      const hit = ACC && Object.entries(drivers()).find(([, d]) => normNick(d.nick) === normNick(ACC.name) && d.active !== false && d.pin);
      if (!hit) throw new ApiError(404, 'Tài khoản An Tâm này chưa gắn với người giao');
      return { token: `${hit[0]}.${hit[1].pin.slice(0, 24)}`, driver: publicDriver(hit[0], hit[1]) };
    }
    const [id, me] = ghAuth(token);
    await ensureGiaoData();
    const drv = drivers();
    if (action === 'day' && method === 'GET') {
      const d = validDate(q.date || today());
      const { data, routes } = myRoutes(id, d, drv);
      const [done, locs] = routes.length ? await Promise.all([deliveriesOf(d), locationsAll()]) : [{}, {}];
      const keys = new Set(routes.flatMap(g => g.rows.map(custKey)));
      const mine = m => Object.fromEntries(Object.entries(m).filter(([k]) => keys.has(k)));
      let km = null;
      try { km = ((docData(await ref.km(d).get()) || {}).d || {})[id] || null; } catch (e) { km = null; }
      const val = routes.length ? await colValues((data && data.cols) || []).catch(() => null) : null;
      return { date: d, driver: publicDriver(id, me), planned: !!data, cols: (data && data.cols) || [], routes,
        deliveries: mine(done), locations: mine(locs), km, val };
    }
    if (action === 'days' && method === 'GET') {
      const dates = Array.from(new Set(Object.values(st.docs.TP || {}).filter(x => x && x.kind === 'routing').map(x => x.date))).sort().reverse().slice(0, 45);
      const mine = dates.map(d => [d, myRoutes(id, d, drv).routes]).filter(([, r]) => r.length);
      let done = {};
      if (mine.length && !VIEW) {
        try { (await ref.giaoAll().orderBy('date', 'desc').limit(60).get()).docs.forEach(x => { done[x.id] = Object.fromEntries(live((x.data() || {}).d)); }); }
        catch (e) { done = {}; }
      }
      return mine.map(([d, routes]) => {
        const keys = routes.flatMap(g => g.rows.map(custKey));
        return { date: d, routes: routes.map(g => g.code), count: keys.length, done: keys.filter(k => ((done[d] || {})[k] || {}).status === 'ok').length };
      });
    }
    const myRow = (d, key) => {
      for (const g of myRoutes(id, d, drv).routes) { const r = g.rows.find(x => custKey(x) === key); if (key && r) return [g, r]; }
      throw new ApiError(403, `Khách này không thuộc tuyến của bạn ngày ${d}`);
    };
    const asDriver = async (action_, target, detail) => { const who = st.who; st.who = '🚚 ' + (me.name || me.nick); await log(action_, target, detail, 'TP'); st.who = who; };
    if (action === 'photo' && method === 'POST') {
      const d = validDate(body.date), key = text(body.key);
      myRow(d, key);
      return { ref: await savePhoto(d, key, body.data) };
    }
    if (action === 'location' && method === 'POST') {
      const d = validDate(body.date), key = text(body.key);
      const [, row] = myRow(d, key);
      if (body.clear) {
        await mergeInto(ref.vitri(), { v: { [key]: null } }, { v: {} });
        await asDriver('Xóa vị trí khách', key, '');
        return { ok: true };
      }
      // tọa độ, hoặc link chia sẻ Google Maps (maps.app.goo.gl…) khi không có tọa độ
      const url = text(body.url);
      const g = cleanGps(body) || (MAPS_URL.test(url) && url.length < 500 ? { lat: null, lng: null, acc: null, url } : null);
      if (!g) throw new ApiError(400, 'Vị trí không hợp lệ – dán link Google Maps hoặc tọa độ');
      const rec = Object.assign(g, { name: text(row.name) || text(row.cust), driver: id, at: nowStr() });
      await mergeInto(ref.vitri(), { v: { [key]: rec } }, { v: {} });
      await asDriver('Lưu vị trí khách', key, g.url || `${g.lat},${g.lng}`);
      return { ok: true, location: rec };
    }
    if (action === 'deliver' && method === 'POST') {
      const d = validDate(body.date), key = text(body.key), status = text(body.status), note = text(body.note).slice(0, 300);
      const [g, row] = myRow(d, key);
      if (!['ok', 'fail', ''].includes(status)) throw new ApiError(400, 'Trạng thái không hợp lệ');
      const rec = status ? { status, note, at: nowStr(), driver: id, route: g.code, name: text(row.name) || text(row.cust),
        photos: (body.photos || []).map(text).filter(x => PHOTO_REF.test(x)).slice(0, 6), gps: cleanGps(body.gps) } : null;
      await mergeInto(ref.giao(d), { d: { [key]: rec } }, { date: d });
      const who = st.who; st.who = '🚚 ' + (me.name || me.nick);
      await log({ ok: 'Đã giao', fail: 'Không giao được', '': 'Bỏ đánh dấu giao' }[status], `${key} ${d}`, note, 'TP');
      st.who = who;
      return { ok: true };
    }
    if (action === 'kmphoto' && method === 'POST') { // ảnh đồng hồ km đầu / cuối ca
      const d = validDate(body.date), which = text(body.which) === 'end' ? 'end' : 'start';
      return { ref: await savePhoto(d, `km-${which}-${id}`, body.data) };
    }
    if (action === 'km' && method === 'POST') {
      const d = validDate(body.date), rec = kmPatch(body);
      if (!rec) throw new ApiError(400, 'Số km không hợp lệ');
      await mergeInto(ref.km(d), { d: { [id]: rec } }, { date: d, d: {} });
      await asDriver(rec.end !== undefined ? 'Nhập km cuối ca' : 'Nhập km đầu ca', d, String(rec.end !== undefined ? rec.end : rec.start));
      let km = null;
      try { km = ((docData(await ref.km(d).get()) || {}).d || {})[id] || null; } catch (e) { km = null; }
      return { ok: true, km };
    }
    if (action === 'track') {
      const d = validDate(method === 'GET' ? q.date || today() : body.date), r = ref.track(d, id);
      let old;
      try { old = docData(await r.get()) || {}; } catch (e) { throw dbError(e); }
      if (method === 'GET') {
        const g = await gpsCfg().catch(() => ({}));
        return { n: (old.pts || []).length, last: (old.pts || []).slice(-1)[0] || null, live: old.live || '', on: !!old.on, gps: gpsLink(g.url, gpsTokOf(g, id), me.name || me.nick) };
      }
      if (method !== 'POST') throw new ApiError(405, 'Sai phương thức');
      const rec = mergeTrack(old, body, d, id, me);
      await write(() => r.set(rec));
      if (body.live !== undefined || (body.on !== undefined && !!body.on !== !!old.on)) {
        await asDriver(body.live !== undefined ? (rec.live ? 'Gửi link vị trí trực tiếp' : 'Bỏ link vị trí trực tiếp') : rec.on ? 'Bật chia sẻ hành trình' : 'Tắt chia sẻ hành trình', d, rec.live || '');
      }
      return { ok: true, n: rec.pts.length, live: rec.live, on: rec.on };
    }
    throw new ApiError(404, 'Không có chức năng này');
  }
  // Chuyển dữ liệu Phân tuyến (web kho) sang trang Giao hàng An Tâm: 2 trang claude.ai không đọc dữ liệu của nhau được,
  // nên web kho đóng gói (GET) để người dùng dán vào trang giao hàng (POST).
  const SYNC_FORMAT = 'antam-giao-sync';
  // Tự chuyển phân tuyến: web kho để gói dữ liệu ở "giaoout" (dữ liệu của trang kho); tác vụ định kỳ chép sang "giaoin"
  // của trang Giao hàng An Tâm; trang giao hàng tự nhận khi có người mở (ghi đã nhận vào "giaodone/index").
  const srcOf = v => text(v).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40) || 'x';
  async function giaoOutbox(q) {
    const pkg = await giaoSync('GET', q, {});
    const src = srcOf(pkg.src);
    const stamp = nowStr() + ' ' + randHex(3);
    await write(() => dbx().doc('giaoout/' + src).set({ stamp, date: pkg.date, pkg }));
    const idx = docData(await dbx().doc('giaoout/index').get()) || { s: {} };
    const s_ = Object.assign({}, idx.s || {});
    const old = addDays(today(), -7);
    for (const [k, e] of Object.entries(s_)) if (e && e.date < old) { s_[k] = null; await write(() => dbx().doc('giaoout/' + k).delete()).catch(() => {}); }
    s_[src] = { stamp, date: pkg.date, rows: (pkg.doc.data.rows || []).length, at: nowStr() };
    await mergeInto(dbx().doc('giaoout/index'), { s: s_ }, { s: {} });
    return { ok: true, stamp, src };
  }
  async function giaoInbox() {
    await ensureGiaoData();
    const snap = await dbx().collection('giaoin').limit(100).get();
    const done = (docData(await dbx().doc('giaodone/index').get()) || {}).s || {};
    const got = [];
    for (const d of snap.docs) {
      const x = d.data() || {};
      if (!x.pkg || !x.stamp || done[d.id] === x.stamp) continue;
      try {
        const r = await giaoSync('POST', {}, x.pkg);
        await mergeInto(dbx().doc('giaodone/index'), { s: { [d.id]: x.stamp } }, { s: {} });
        got.push(r);
      } catch (e) { console.warn('giaoin', d.id, e); }
    }
    return { got };
  }
  // Nhận đơn hàng từ web Đóng hàng An Tâm: tác vụ định kỳ chép "khoout" của trang đóng hàng vào "dhin" của trang này
  // ({stamp, date, kind: 'don' | 't123', title, tsv}); web kho (app.js) tự lập bảng Phân tuyến rồi ghi đã nhận vào
  // "dhdone/index" {mã: {stamp, doc: mã bảng phân tuyến}}
  async function dhInbox(method, body) {
    const done = (docData(await dbx().doc('dhdone/index').get()) || {}).s || {};
    if (method === 'GET') {
      // danh sách người giao (không có mã PIN) để web Đóng hàng chọn người giao cho từng tuyến; tác vụ định kỳ chép sang
      try {
        const pub = Object.entries(drivers()).filter(([, d]) => d).map(([id, d]) => { const x = publicDriver(id, d); delete x.has_pin; return x; });
        const cur = docData(await dbx().doc('nvpub/list').get());
        if (!cur || JSON.stringify(cur.list) !== JSON.stringify(pub)) await write(() => dbx().doc('nvpub/list').set({ list: pub, at: nowStr() }));
      } catch (e) { console.warn('nvpub', e); }
      const snap = await dbx().collection(DH_IN).limit(60).get();
      return snap.docs.map(d => Object.assign({}, d.data() || {}, { id: d.id }))
        .filter(x => x.stamp && typeof x.tsv === 'string' && validDateOk(x.date) && (done[x.id] || {}).stamp !== x.stamp)
        .map(x => Object.assign(x, { doc: (done[x.id] || {}).doc || '' }))
        .sort((a, b) => (a.date < b.date ? -1 : 1));
    }
    if (method === 'POST') {
      const id = text(body.id);
      if (!id) throw new ApiError(400, 'Thiếu mã');
      await mergeInto(dbx().doc('dhdone/index'), { s: { [id]: { stamp: text(body.stamp), doc: text(body.doc), at: nowStr() } } }, { s: {} });
      return { ok: true };
    }
    throw new ApiError(404, 'Không có chức năng này');
  }
  const validDateOk = d => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ''));
  async function giaoSync(method, q, body, arg) {
    if (arg === 'out' && method === 'POST') return giaoOutbox(q);
    if (arg === 'inbox' && method === 'POST') return giaoInbox();
    if (method === 'GET') {
      const doc = (st.docs.TP || {})[q.id];
      if (!doc || doc.kind !== 'routing') throw new ApiError(404, 'Không tìm thấy bảng phân tuyến (hãy Lưu trước).');
      const routes = live(st.routes).map(([, r]) => r).sort((a, b) => (a.sort || 0) - (b.sort || 0))
        .map(r => ({ code: text(r.code), name: text(r.name) })).filter(r => r.code);
      return { format: SYNC_FORMAT, version: 1, at: nowStr(), date: doc.date, src: text(q.id),
        doc: { date: doc.date, title: doc.title || '', data: Object.assign({ cols: doc.data.cols || [], rows: doc.data.rows || [], assign: doc.data.assign || {} },
          doc.data.from ? { from: text(doc.data.from), dhStamp: text(doc.data.dhStamp) } : {}) },
        routes, drivers: drivers() };
    }
    if (method === 'POST') {
      if (body.format !== SYNC_FORMAT || !body.doc || !Array.isArray((body.doc.data || {}).rows)) throw new ApiError(400, 'Dữ liệu không đúng. Hãy bấm "📤 Gửi sang Giao hàng An Tâm" ở web kho rồi dán lại.');
      const d = validDate(body.doc.date);
      // gói không kèm tài khoản / danh mục tuyến (đơn web Đóng hàng chuyển thẳng sang) thì giữ nguyên của trang này
      const patch = {};
      if (body.drivers) {
        // tài khoản người giao: thay bằng danh sách của web kho (tài khoản đã xóa bên kho thì xóa ở đây)
        Object.keys(drivers()).forEach(k => { patch[k] = null; });
        for (const [k, v] of Object.entries(body.drivers || {})) if (v && typeof v === 'object' && v.nick && v.pin) {
          patch[k] = { nick: text(v.nick), name: text(v.name), phone: text(v.phone), routes: (v.routes || []).map(text), active: v.active !== false, salt: text(v.salt), pin: text(v.pin) };
        }
        await mergeInto(ref.settings(), { s: { drivers: patch } }, { s: {} });
        st.settings = deepMerge(clone(st.settings || {}), { drivers: patch });
      }
      if (body.routes) {
        const routes = Object.fromEntries((body.routes || []).map((r, i) => ['r' + i, { name: text(r.name), code: text(r.code), note: '', sort: i + 1 }]));
        await write(() => ref.routes().set({ r: routes }));
        st.routes = routes;
      }
      // mỗi bảng phân tuyến của web kho (tuyến lẻ, tuyến 1-2-3…) là 1 bảng ở đây; gửi lại cùng bảng thì thay bản cũ.
      // Bảng lập từ đơn web Đóng hàng (data.from): đến thẳng từ Đóng hàng hay qua kho đều vào cùng 1 bảng; bản cũ hơn thì bỏ qua
      const from = text((body.doc.data || {}).from);
      const src = from ? srcOf(from) : srcOf(body.src);
      const id = `rt-${d}-${src}`;
      const old = (st.docs.TP || {})[id];
      if (old && from && text((old.data || {}).dhStamp) > text(body.doc.data.dhStamp)) return { date: d, rows: 0, routes: 0, drivers: 0, skipped: true };
      const rec = { kind: 'routing', date: d, src, title: text(body.doc.title), data: body.doc.data, created_at: old ? old.created_at : nowStr(), updated_at: nowStr() };
      if (JSON.stringify(rec).length > 240000) throw new ApiError(413, 'Bảng phân tuyến quá lớn để lưu');
      await write(() => ref.doc('TP', id).set(rec));
      // bảng cũ của chính bảng này (nhận trước khi có mã nguồn) thì bỏ
      const stale = ([k, x]) => k !== id && x && x.kind === 'routing' && x.date === d && (!x.src || x.src === src || (from && x.data && x.data.from === from));
      for (const e of Object.entries(st.docs.TP || {})) if (stale(e)) await write(() => ref.doc('TP', e[0]).delete());
      st.docs.TP = Object.fromEntries(Object.entries(Object.assign({}, st.docs.TP, { [id]: rec })).filter(e => !stale(e)));
      const n = body.doc.data.rows.length;
      // đơn web Đóng hàng tự chuyển sang (không ai thao tác): không ghi vào lịch sử thao tác
      if (!/^dong-hang:/.test(from)) await log('Nhận phân tuyến từ web kho', d, `${n} khách`, 'TP');
      return { date: d, rows: n, routes: new Set(body.doc.data.rows.map(r => r.route).filter(Boolean)).size, drivers: Object.values(patch).filter(Boolean).length };
    }
    throw new ApiError(404, 'Không có chức năng này');
  }
  // Tài khoản nhân viên web kho (giống staff_api của server.py). Bản online kiểm tra ở trình duyệt: để biết ai làm gì,
  // không thay được phân quyền của claude.ai.
  const tokenOf = (id, a) => `${id}.${String(a.pw || '').slice(0, 24)}`;
  function staffMe(token, accounts = Object.fromEntries(live(settings().staff_accounts))) {
    if (ACC_ME) return ACC_ME;
    const [id] = text(token).split('.'); const a = accounts[id];
    return a && a.active !== false && a.pw && text(token) === tokenOf(id, a) ? [id, a] : null;
  }
  async function staffApi(method, action, body, token) {
    const accounts = Object.fromEntries(live(settings().staff_accounts));
    const me = staffMe(token, accounts);
    const pub = (id, a) => ({ id, user: a.user || '', name: a.name || '', admin: staffPerms(a).has('taikhoan'), active: a.active !== false, perm: [...staffPerms(a)], custom: Array.isArray(a.perm) });
    const put = async (id, rec) => {
      await mergeInto(ref.settings(), { s: { staff_accounts: { [id]: rec } } }, { s: {} });
      st.settings = deepMerge(clone(st.settings || {}), { staff_accounts: { [id]: rec } });
    };
    if (action === 'status' && method === 'GET') return { count: ACC_ME ? 1 : Object.keys(accounts).length, me: me ? pub(...me) : null };
    if (ACC_ME && method !== 'GET') throw new ApiError(400, 'Tài khoản đăng nhập quản lý ở An Tâm (thanh phân hệ › Tài khoản đăng nhập).');
    if (action === 'login' && method === 'POST') {
      const user = normNick(body.user);
      const hit = Object.entries(accounts).find(([, a]) => normNick(a.user) === user && a.active !== false);
      if (!hit || (await pinHash(hit[1].salt || '', text(body.password))) !== hit[1].pw) { await sleep(500); throw new ApiError(401, 'Sai tên đăng nhập hoặc mật khẩu'); }
      st.who = hit[1].name; await log('Đăng nhập', user, '');
      return { token: tokenOf(...hit), account: pub(...hit) };
    }
    if (method === 'GET' && !action) {
      if (Object.keys(accounts).length && !me) throw new ApiError(401, 'Hãy đăng nhập');
      return Object.entries(accounts).map(([k, a]) => pub(k, a));
    }
    if (action === 'password' && method === 'POST') {
      if (!me) throw new ApiError(401, 'Hãy đăng nhập');
      const [id, a] = me;
      if ((await pinHash(a.salt || '', text(body.old))) !== a.pw) throw new ApiError(400, 'Mật khẩu cũ không đúng');
      const pw = text(body.password);
      if (pw.length < 4 || pw.length > 40) throw new ApiError(400, 'Mật khẩu 4–40 ký tự');
      const rec = Object.assign({}, a, { salt: randHex(8) });
      rec.pw = await pinHash(rec.salt, pw);
      await put(id, rec);
      await log('Đổi mật khẩu', a.user, '');
      return { token: tokenOf(id, rec) };
    }
    // tạo / sửa / xóa: tài khoản Quản lý; lần đầu (chưa có tài khoản nào) ai cũng tạo được tài khoản Quản lý đầu tiên
    const n = Object.keys(accounts).length;
    if (n && !(me && may(me, 'taikhoan'))) throw new ApiError(403, 'Chỉ tài khoản có quyền quản lý tài khoản mới tạo / sửa / xóa / phân quyền tài khoản');
    if (method === 'POST') {
      const id = text(body.id) || newId('s');
      const user = normNick(body.user);
      if (!/^[a-z0-9._-]{2,30}$/.test(user)) throw new ApiError(400, 'Tên đăng nhập 2–30 ký tự, chỉ gồm chữ không dấu, số, dấu chấm, gạch');
      if (Object.entries(accounts).some(([k, a]) => normNick(a.user) === user && k !== id)) throw new ApiError(409, `Tên đăng nhập ${user} đã có người dùng`);
      const old = accounts[id] || {};
      const rec = { user, name: text(body.name) || user, admin: !!body.admin || !n, active: body.active !== false, salt: old.salt || '', pw: old.pw || '' };
      // phân quyền: danh sách quyền tích chọn; tài khoản đầu tiên có tất cả
      if (Array.isArray(body.perm)) rec.perm = body.perm.map(text).filter(k => STAFF_PERMS.includes(k));
      else if (Array.isArray(old.perm)) rec.perm = old.perm;
      if (!n) rec.perm = STAFF_PERMS.slice();
      if (rec.perm) rec.admin = rec.perm.includes('taikhoan');
      const pw = text(body.password);
      if (pw) {
        if (pw.length < 4 || pw.length > 40) throw new ApiError(400, 'Mật khẩu 4–40 ký tự');
        rec.salt = randHex(8); rec.pw = await pinHash(rec.salt, pw);
      }
      if (!rec.pw) throw new ApiError(400, 'Cần đặt mật khẩu cho tài khoản mới');
      if (me && id === me[0] && (!staffPerms(rec).has('taikhoan') || !rec.active)) throw new ApiError(400, 'Không tự bỏ quyền quản lý tài khoản hoặc tự khóa tài khoản đang đăng nhập');
      await put(id, rec);
      if (!n) st.who = rec.name; // tài khoản đầu tiên: người tạo chính là người này
      await log('Lưu tài khoản nhân viên', user, [pw && old.pw ? 'đổi mật khẩu' : '', 'quyền: ' + [...staffPerms(rec)].join(', ')].filter(Boolean).join(' · '));
      const out = { account: pub(id, rec) };
      if (!n) out.token = tokenOf(id, rec); // tài khoản đầu tiên: đăng nhập luôn
      return out;
    }
    if (method === 'DELETE' && action) {
      if (me && action === me[0]) throw new ApiError(400, 'Không tự xóa tài khoản đang đăng nhập');
      const a = accounts[action];
      await mergeInto(ref.settings(), { s: { staff_accounts: { [action]: null } } }, { s: {} });
      st.settings = deepMerge(clone(st.settings || {}), { staff_accounts: { [action]: null } });
      await log('Xóa tài khoản nhân viên', (a && a.user) || action, '');
      return { ok: true };
    }
    throw new ApiError(404, 'Không có chức năng này');
  }
  // Mật khẩu quản lý của web Giao hàng An Tâm: người giao (Contributor của trang) không vào được phần quản lý.
  // Kiểm tra ở trình duyệt – là khóa giao diện, không thay được phân quyền của claude.ai.
  async function adminApi(method, action, body) {
    const a = settings().admin || {};
    const tok = () => (a.pin ? 'adm.' + a.pin.slice(0, 24) : '');
    const isOwner = async () => { try { return !!(st.user && await st.user.isOwner()); } catch (e) { return false; } };
    if (method === 'GET') return { set: !!a.pin, owner: await isOwner() };
    if (action === 'check') return { ok: !!a.pin && text(body.token) === tok() };
    if (action === 'login') {
      if (!a.pin) throw new ApiError(400, 'Chưa đặt mật khẩu quản lý – chủ trang mở trang này để đặt.');
      if ((await pinHash(a.salt || '', text(body.pin))) !== a.pin) { await sleep(500); throw new ApiError(401, 'Sai mật khẩu quản lý'); }
      return { token: tok() };
    }
    if (action === 'set') {
      if (!(a.pin ? text(body.token) === tok() : await isOwner())) throw new ApiError(403, 'Chỉ chủ trang (lần đầu) hoặc người đang quản lý mới đặt được mật khẩu quản lý.');
      const pin = text(body.pin);
      if (pin.length < 4 || pin.length > 40) throw new ApiError(400, 'Mật khẩu quản lý 4–40 ký tự');
      const rec = { salt: randHex(8) };
      rec.pin = await pinHash(rec.salt, pin);
      await mergeInto(ref.settings(), { s: { admin: rec } }, { s: {} });
      st.settings = deepMerge(clone(st.settings || {}), { admin: rec });
      await log('Đặt mật khẩu quản lý web giao hàng', '', '');
      return { token: 'adm.' + rec.pin.slice(0, 24) };
    }
    throw new ApiError(404, 'Không có chức năng này');
  }
  async function saveDriver(data) {
    const all = drivers();
    const id = text(data.id) || newId('g');
    const nick = normNick(data.nick);
    if (!/^[a-z0-9._-]{2,30}$/.test(nick)) throw new ApiError(400, 'Tên đăng nhập (nick) 2–30 ký tự, chỉ gồm chữ không dấu, số, dấu chấm, gạch');
    if (Object.entries(all).some(([k, d]) => normNick(d.nick) === nick && k !== id)) throw new ApiError(409, `Nick ${nick} đã có người dùng`);
    const old = all[id] || {};
    const rec = { nick, name: text(data.name) || nick, phone: text(data.phone), routes: (data.routes || []).map(c => text(c).replace(/\s+/g, '')).filter(Boolean),
      active: data.active !== false, salt: old.salt || '', pin: old.pin || '' };
    const pin = text(data.pin);
    if (pin) {
      if (!/^\d{4,8}$/.test(pin)) throw new ApiError(400, 'Mã PIN gồm 4–8 chữ số');
      rec.salt = randHex(8); rec.pin = await pinHash(rec.salt, pin);
    }
    if (!rec.pin) throw new ApiError(400, 'Cần đặt mã PIN cho tài khoản mới');
    await mergeInto(ref.settings(), { s: { drivers: { [id]: rec } } }, { s: {} });
    st.settings = deepMerge(clone(st.settings || {}), { drivers: { [id]: rec } });
    await log('Lưu tài khoản giao hàng', nick, pin && old.pin ? 'đổi PIN' : '', 'TP');
    return publicDriver(id, rec);
  }

  /* ---------------------------------------------------------- định mức NVL & lệnh sản xuất (kho NVL) */
  // Định mức: kho/NVL/meta/bom {b: {mã thành phẩm (kho TP): {name, unit, lines: [{c: mã NVL, q: lượng cho 1 ĐVT thành phẩm}], note, src, updated_at}|null}}
  // Lệnh sản xuất: kho/NVL/docs/<id> {kind: 'lsx', date, title, data: {no, tp, tp_name, tp_unit, qty, mode, lines: [{c, per, need}], voucher_id, voucher_no, extra: [mã phiếu xuất bổ sung]}}
  // Lập lệnh = tự lập phiếu xuất NVL (PXK) theo định mức × số lượng; NVL thiếu tồn thì chỉ xuất phần còn tồn (hoặc xuất đủ nếu chọn).
  const r6 = x => Math.round(x * 1e6) / 1e6;
  // Định mức có hiệu lực theo ngày: next = {from, lines} dùng từ ngày from; prev = {until, lines} dùng cho ngày đến hết until
  const bomLines = (b, d) => (!b ? [] : b.prev && d <= b.prev.until ? b.prev.lines : b.next && d >= b.next.from ? b.next.lines : b.lines) || [];
  const bomList = () => live(st.bom).map(([code, b]) => Object.assign({ code }, b, { lines: bomLines(b, today()),
    pending: b.next && today() < b.next.from ? `Từ ${b.next.from.split('-').reverse().join('/')} áp dụng định mức mới${b.next.note ? ': ' + b.next.note : ''}` : '' })).sort((a, b) => a.code.localeCompare(b.code));
  async function tpProducts() {
    let p = st.products.TP;
    if (!p || !Object.keys(p).length) {
      if (!st.tpCache) { try { st.tpCache = (docData(await ref.products('TP').get()) || {}).p || {}; } catch (e) { throw dbError(e); } }
      p = st.tpCache;
    }
    return live(p).map(([code, x]) => ({ code, name: x.name || code, unit: x.unit || '', grp: x.grp || '', active: x.active !== 0 }))
      .sort((a, b) => a.code.localeCompare(b.code));
  }
  async function bomApi(method, arg, body) {
    if (method === 'GET') return bomList();
    if (method === 'POST') {
      const code = text(body.code);
      if (!code) throw new ApiError(400, 'Chọn thành phẩm');
      const lines = [];
      (body.lines || []).forEach((l, i) => {
        const c = text(l.c);
        if (!c) return;
        const q = num(l.q);
        if (!(q > 0)) throw new ApiError(400, `Dòng ${i + 1}: định mức phải lớn hơn 0`);
        if (lines.some(x => x.c === c)) throw new ApiError(400, `NVL ${c} bị lặp – gộp thành 1 dòng`);
        lines.push({ c, q: r6(q) });
      });
      if (!lines.length) throw new ApiError(400, 'Định mức chưa có NVL nào');
      const rec = { name: text(body.name) || code, unit: text(body.unit), lines, note: text(body.note), src: text(body.src) || 'Sửa trên web', updated_at: nowStr() };
      const old = (st.bom || {})[code], t = today();
      // giữ định mức theo ngày: sửa trước ngày hiệu lực thì chỉ sửa định mức hiện tại; sau ngày hiệu lực thì định mức cũ chuyển thành prev
      if (old && old.next && t < old.next.from) rec.next = old.next;
      else if (old && old.next) rec.prev = { until: addDays(old.next.from, -1), lines: old.lines };
      else if (old && old.prev) rec.prev = old.prev;
      await mergeInto(ref.bom(), { b: { [code]: rec } }, { b: {} });
      st.bom = Object.assign({}, st.bom, { [code]: rec });
      await log('Lưu định mức NVL', code, `${lines.length} NVL`, 'NVL');
      return { ok: true };
    }
    if (method === 'DELETE' && arg) {
      await mergeInto(ref.bom(), { b: { [arg]: null } }, { b: {} });
      st.bom = Object.assign({}, st.bom, { [arg]: null });
      await log('Xóa định mức NVL', arg, '', 'NVL');
      return { ok: true };
    }
    throw new ApiError(404, 'Không có chức năng này');
  }
  // NVL cần cho qty thành phẩm, so với tồn kho NVL đến hết ngày d
  function lsxPlan(code, qty, d, exclude) {
    const b = (st.bom || {})[code];
    if (!b) throw new ApiError(400, `Thành phẩm ${code} chưa có định mức NVL – khai báo ở Sản xuất › Định mức NVL`);
    const pm = productMap('NVL'), stock = stockMap('NVL', { until: d, exclude });
    const rows = bomLines(b, d).map(l => {
      const p = pm[l.c] || null, per = num(l.q), need = r6(per * qty), have = r6(stock[l.c] || 0), after = r6(have - need);
      const min = p && p.min_qty !== null && p.min_qty !== undefined ? p.min_qty : null;
      const warn = !p ? 'Chưa có mã trong kho NVL' : after < -1e-9 ? 'Thiếu' : min !== null && after < min - 1e-9 ? 'Dưới tồn tối thiểu' : '';
      return { c: l.c, name: p ? p.name : '(không có trong danh mục NVL)', unit: p ? p.unit : '', per, need, have, after, min, price: p ? p.price || 0 : 0,
        warn, missing: !p, short: r6(Math.max(0, need - Math.max(0, have))) };
    });
    return { code, name: b.name || code, unit: b.unit || '', note: b.note || '', qty, rows };
  }
  const lsxDocs = () => live(st.docs.NVL).filter(([, x]) => x.kind === 'lsx');
  function lsxNextNo(d) {
    const head = `LSX-${d.slice(8, 10)}${d.slice(5, 7)}-`;
    let seq = 0;
    for (const [, x] of lsxDocs()) {
      const s = text((x.data || {}).no);
      if ((x.date || '').slice(0, 4) === d.slice(0, 4) && s.startsWith(head)) seq = Math.max(seq, parseInt(s.slice(head.length), 10) || 0);
    }
    return head + z(seq + 1);
  }
  // các phiếu xuất NVL của lệnh (phiếu đã xóa tay thì bỏ qua) và lượng đã xuất theo mã
  function lsxIssued(x) {
    const ids = [x.voucher_id].concat(x.extra || []).filter(Boolean);
    const vs = ids.map(id => voucherById('NVL', id)).filter(Boolean);
    const got = {};
    vs.forEach(v => v.lines.forEach(l => { got[l.product_code] = r6((got[l.product_code] || 0) + l.qty); }));
    return { vs: vs.map(v => ({ id: v.id, no: v.no, date: v.date })), got };
  }
  async function lsxIssue(no, plan, d, body, me, wantOf) {
    const lines = plan.rows.filter(r => !r.missing).map(r => {
      const want = wantOf(r);
      return { product_code: r.c, qty: body.mode === 'full' ? want : r6(Math.min(want, Math.max(0, r.have))), price: r.price, note: '' };
    }).filter(l => l.qty > 1e-9);
    if (!lines.length) return null;
    const wd = settings().warehouses.NVL;
    const vid = await saveVoucher('NVL', { type: 'X', date: d, from_party: wd.name, to_party: text(body.to_party) || 'Xưởng', giver: text(body.giver), receiver: text(body.receiver),
      reason: text(body.reason) || `Xuất NVL sản xuất theo ${no}: ${plan.name} × ${fmtq(plan.qty)} ${plan.unit}`, doc_ref: no, note: text(body.note), lines }, null, me);
    return voucherById('NVL', vid);
  }
  async function lsxCreate(id, d, plan, body, me, auto) {
    const no = lsxNextNo(d);
    if (auto) body = Object.assign({}, body, { mode: 'full', reason: `Xuất NVL sản xuất theo ${no} (tự lập theo phiếu nhập TP ${auto.src.join(', ')}): ${plan.name} × ${fmtq(plan.qty)} ${plan.unit}` });
    const v = await lsxIssue(no, plan, d, body, me, r => r.need);
    const rec = { kind: 'lsx', date: d, title: `${no} · ${plan.name} × ${fmtq(plan.qty)} ${plan.unit}`, created_at: nowStr(), updated_at: nowStr(),
      data: { no, tp: plan.code, tp_name: plan.name, tp_unit: plan.unit, qty: plan.qty, mode: body.mode === 'full' ? 'full' : 'part', giver: text(body.giver), receiver: text(body.receiver),
        note: text(body.note), lines: plan.rows.map(r => ({ c: r.c, per: r.per, need: r.need })), voucher_id: v ? v.id : '', voucher_no: v ? v.no : '', extra: [],
        auto: auto ? { src: auto.src } : null, adj: {}, check: null } };
    await write(() => ref.doc('NVL', id).set(rec));
    st.docs.NVL = Object.assign({}, st.docs.NVL, { [id]: rec });
    const short = plan.rows.filter(r => r.warn === 'Thiếu').length;
    await log(auto ? 'Tự lập lệnh sản xuất' : 'Lập lệnh sản xuất', no, `${plan.name} × ${fmtq(plan.qty)} ${plan.unit}${auto ? ' (theo phiếu nhập TP ' + auto.src.join(', ') + ')' : ''} – ${v ? 'xuất NVL ' + v.no : 'chưa xuất được NVL'}${short ? ` – ${short} NVL thiếu tồn` : ''}`, 'NVL');
    return { id, no, voucher_no: v ? v.no : '' };
  }
  // Ghi lại phiếu xuất NVL chính của lệnh theo các dòng [{c, qty}] (sửa tay / số lượng thành phẩm đổi) rồi lưu lệnh
  async function lsxSaveLines(id, cur, nd, lines, me, reason) {
    const pm = productMap('NVL');
    const vl = lines.filter(l => l.qty > 1e-9 && pm[l.c]).map(l => ({ product_code: l.c, qty: r6(l.qty), price: pm[l.c].price || 0, note: '' }));
    const old = nd.voucher_id && voucherById('NVL', nd.voucher_id);
    if (old && !vl.length) { await deleteVoucher(old.id, me); nd.voucher_id = ''; nd.voucher_no = ''; }
    else if (old) {
      const full = voucherFull(old.id);
      await saveVoucher('NVL', Object.assign({}, full, { date: cur.date, reason: reason || full.reason, lines: vl }), old.id, me);
    } else if (vl.length) {
      const wd = settings().warehouses.NVL;
      const vid = await saveVoucher('NVL', { type: 'X', date: cur.date, from_party: wd.name, to_party: 'Xưởng', reason: reason || `Xuất NVL sản xuất theo ${nd.no}`, doc_ref: nd.no, lines: vl }, null, me);
      nd.voucher_id = vid; nd.voucher_no = voucherById('NVL', vid).no;
    }
    const rec = Object.assign({}, cur, { title: `${nd.no} · ${nd.tp_name} × ${fmtq(nd.qty)} ${nd.tp_unit}`, data: nd, updated_at: nowStr() });
    await write(() => ref.doc('NVL', id).set(rec));
    st.docs.NVL = Object.assign({}, st.docs.NVL, { [id]: rec });
    return rec;
  }
  async function lsxRemove(id, me) {
    const x = (st.docs.NVL || {})[id];
    if (!x || x.kind !== 'lsx') throw new ApiError(404, 'Không tìm thấy lệnh sản xuất');
    const D = x.data || {};
    for (const vid of [D.voucher_id].concat(D.extra || []).filter(Boolean)) if (voucherById('NVL', vid)) await deleteVoucher(vid, me);
    await write(() => ref.doc('NVL', id).delete());
    const m = Object.assign({}, st.docs.NVL); delete m[id]; st.docs.NVL = m;
    return D;
  }
  /* ---- lệnh sản xuất tự lập: mỗi ngày, mỗi thành phẩm có định mức = tổng số lượng các phiếu nhập kho TP từ Xưởng (bên giao "Xưởng"
     hoặc lý do có "sản xuất"); phiếu nhập theo lệnh lập tay (Chứng từ = số lệnh) không tính. Sửa / xóa phiếu nhập TP thì lệnh tự cập nhật. */
  const lsxCfg = () => Object.assign({ on: true, from: '2026-10-24', reviewers: [] }, settings().lsx_auto || {});
  const canReview = me => !me || !me[0] || !!(staffPerms(me[1]).has('duyet') || (lsxCfg().reviewers || []).map(normNick).includes(normNick(me[1].user)));
  const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const isProdIn = v => v.type === 'N' && (/xuong/.test(fold(v.from_party)) || /san xuat/.test(fold(v.reason)));
  const autoId = (d, code) => `lsxa-${d}-${String(code).replace(/[^A-Za-z0-9_-]/g, '_')}`;
  function tpReceipts(d) {
    const manual = new Set(lsxDocs().filter(([, x]) => !(x.data || {}).auto).map(([, x]) => text((x.data || {}).no)));
    const sum = {}, src = {}, nobom = {};
    for (const v of posted('TP')) {
      if (v.date !== d || !isProdIn(v) || (v.doc_ref && manual.has(text(v.doc_ref)))) continue;
      for (const l of v.lines) {
        const c = l.product_code;
        if (!(l.qty > 0)) continue;
        if (!(st.bom || {})[c]) { nobom[c] = r6((nobom[c] || 0) + l.qty); continue; }
        sum[c] = r6((sum[c] || 0) + l.qty);
        src[c] = src[c] || [];
        if (!src[c].includes(v.no)) src[c].push(v.no);
      }
    }
    return { sum, src, nobom };
  }
  const autoReason = (no, src, plan) => `Xuất NVL sản xuất theo ${no} (tự lập theo phiếu nhập TP ${src.join(', ')}): ${plan.name} × ${fmtq(plan.qty)} ${plan.unit}`;
  async function lsxAutoSync(dates, me) {
    const cfg = lsxCfg();
    const out = { created: [], updated: [], removed: [], nobom: {}, errors: [] };
    if (!cfg.on || VIEW) return out;
    await Promise.all([liveWh('TP'), liveWh('NVL')]);
    for (const d of [...new Set(dates)].filter(x => validDateOk(x) && x >= cfg.from).sort()) {
      const { sum, src, nobom } = tpReceipts(d);
      Object.entries(nobom).forEach(([c, q]) => { out.nobom[c] = r6((out.nobom[c] || 0) + q); });
      const codes = new Set(Object.keys(sum));
      lsxDocs().forEach(([, x]) => { if (x.date === d && (x.data || {}).auto) codes.add(x.data.tp); });
      for (const code of codes) {
        try {
          const id = autoId(d, code), cur = (st.docs.NVL || {})[id], qty = r6(sum[code] || 0), srcs = (src[code] || []).slice().sort();
          if (!cur) {
            if (qty > 0) out.created.push((await lsxCreate(id, d, lsxPlan(code, qty, d), {}, me, { src: srcs })).no);
            continue;
          }
          const D = clone(cur.data || {});
          if (qty <= 0) { await lsxRemove(id, me); out.removed.push(D.no); continue; }
          if (r6(D.qty) === qty) {
            if (JSON.stringify((D.auto || {}).src || []) !== JSON.stringify(srcs)) {
              D.auto = { src: srcs };
              const rec = Object.assign({}, cur, { data: D, updated_at: nowStr() });
              await write(() => ref.doc('NVL', id).set(rec));
              st.docs.NVL = Object.assign({}, st.docs.NVL, { [id]: rec });
            }
            continue;
          }
          // số lượng thành phẩm đổi: tính lại NVL theo định mức hiện tại, bỏ phần đã sửa tay, chờ kiểm tra lại
          const plan = lsxPlan(code, qty, d, D.voucher_id);
          Object.assign(D, { qty, tp_name: plan.name, tp_unit: plan.unit, lines: plan.rows.map(r => ({ c: r.c, per: r.per, need: r.need })), auto: { src: srcs }, adj: {},
            recheck: D.check || Object.keys(D.adj || {}).length ? `Số lượng thành phẩm đổi ${fmtq(cur.data.qty)} → ${fmtq(qty)} sau khi đã kiểm tra / sửa – NVL đã tính lại theo định mức` : (D.recheck || ''), check: null });
          await lsxSaveLines(id, cur, D, plan.rows.filter(r => !r.missing).map(r => ({ c: r.c, qty: r.need })), me, autoReason(D.no, srcs, plan));
          out.updated.push(D.no);
        } catch (e) { out.errors.push(`${d} ${code}: ${e.message}`); }
      }
    }
    if (out.created.length + out.updated.length + out.removed.length) {
      await log('Tự cập nhật lệnh sản xuất theo phiếu nhập TP', '', [out.created.length ? 'lập ' + out.created.join(', ') : '', out.updated.length ? 'sửa ' + out.updated.join(', ') : '',
        out.removed.length ? 'xóa ' + out.removed.join(', ') : ''].filter(Boolean).join(' · '), 'NVL');
    }
    return out;
  }
  const lsxAutoSafe = async (dates, me) => { try { return await lsxAutoSync(dates, me); } catch (e) { console.warn('lsx auto', e); return { created: [], updated: [], removed: [], nobom: {}, errors: [e.message] }; } };
  async function lsxAutoApi(method, q, body, me) {
    const cfg = lsxCfg();
    if (method === 'GET') return Object.assign({}, cfg, { can_review: canReview(me) });
    await Promise.all([liveWh('TP'), liveWh('NVL')]);
    const from = [cfg.from, validDateOk(body.from) ? body.from : addDays(today(), -31)].sort().pop(), to = validDateOk(body.to) ? body.to : today();
    const dates = Object.keys(st.days.TP || {}).concat(lsxDocs().filter(([, x]) => (x.data || {}).auto).map(([, x]) => x.date)).filter(d => d >= from && d <= to);
    const out = await lsxAutoSync(dates, me);
    // phiếu xuất NVL cho xưởng lập tay (không theo lệnh) từ ngày áp dụng: có thể bị trừ NVL 2 lần
    out.manualX = cfg.on ? posted('NVL').filter(v => v.type === 'X' && v.date >= cfg.from && /xuong/.test(fold(v.to_party)) && !/^LSX-/.test(text(v.doc_ref)))
      .map(v => ({ id: v.id, no: v.no, date: v.date })) : [];
    return out;
  }
  async function lsxApi(method, arg, q, body, me) {
    if (method === 'GET' && q.plan) return lsxPlan(text(q.code), num(q.qty), validDate(q.date || today()));
    if (method === 'GET' && !arg) {
      return lsxDocs().map(([id, x]) => {
        const D = x.data || {}, iss = lsxIssued(D), adj = D.adj || {};
        const left = (D.lines || []).filter(l => !(l.c in adj) && r6(l.need - (iss.got[l.c] || 0)) > 1e-9).length;
        return { id, date: x.date, no: D.no, tp: D.tp, tp_name: D.tp_name, tp_unit: D.tp_unit, qty: D.qty, vouchers: iss.vs, left, created_at: x.created_at,
          auto: D.auto || null, check: D.check || null, recheck: D.recheck || '', edited: Object.keys(adj).length };
      }).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (a.created_at || '') < (b.created_at || '') ? 1 : -1));
    }
    if (method === 'GET' && arg) {
      const x = (st.docs.NVL || {})[arg];
      if (!x || x.kind !== 'lsx') throw new ApiError(404, 'Không tìm thấy lệnh sản xuất');
      const D = x.data || {}, iss = lsxIssued(D), adj = D.adj || {};
      let plan = null;
      try { plan = lsxPlan(D.tp, D.qty, x.date || today()); } catch (e) { plan = null; }
      const pm = productMap('NVL'), stock = stockMap('NVL', {});
      const rows = (D.lines || []).map(l => {
        const p = pm[l.c] || {}, got = iss.got[l.c] || 0, target = l.c in adj ? adj[l.c] : l.need, left = r6(Math.max(0, target - got)), have = r6(stock[l.c] || 0);
        const min = p.min_qty !== null && p.min_qty !== undefined ? p.min_qty : null;
        return { c: l.c, name: p.name || l.c, unit: p.unit || '', per: l.per, need: l.need, got, left, have, min, edited: l.c in adj,
          warn: left > 1e-9 ? (have >= left - 1e-9 ? 'Còn thiếu – đủ tồn để xuất bổ sung' : 'Còn thiếu') : have < -1e-9 ? 'Tồn âm' : min !== null && have < min - 1e-9 ? 'Dưới tồn tối thiểu' : '' };
      });
      return Object.assign({ id: arg }, clone(x), { vouchers: iss.vs, rows, can_review: canReview(me), reviewers: lsxCfg().reviewers || [],
        bomChanged: !!(plan && JSON.stringify(plan.rows.map(r => [r.c, r.per])) !== JSON.stringify((D.lines || []).map(l => [l.c, l.per]))) });
    }
    // Kiểm tra / sửa lệnh: Quản lý hoặc người được giao (cài đặt lsx_auto.reviewers) sửa lượng NVL thực tế (ghi lại phiếu xuất NVL) và xác nhận đã kiểm tra
    if (method === 'POST' && arg && q.act === 'review') {
      if (!canReview(me)) throw new ApiError(403, 'Chỉ Quản lý hoặc người được giao kiểm tra lệnh sản xuất mới sửa / xác nhận được');
      const x = (st.docs.NVL || {})[arg];
      if (!x || x.kind !== 'lsx') throw new ApiError(404, 'Không tìm thấy lệnh sản xuất');
      const D = clone(x.data || {});
      const who = st.who || (me && me[1] && me[1].name) || '';
      let lines = null;
      if (Array.isArray(body.lines)) {
        if ((D.extra || []).length) throw new ApiError(400, 'Lệnh có phiếu xuất bổ sung – sửa trực tiếp ở các phiếu xuất NVL của lệnh');
        const pm = productMap('NVL');
        lines = [];
        body.lines.forEach(l => {
          const c = text(l.c), qty = num(l.qty);
          if (!c) return;
          if (!pm[c]) throw new ApiError(400, `Mã ${c} không có trong danh mục kho NVL`);
          if (qty < 0) throw new ApiError(400, `Số lượng ${c} không được âm`);
          if (lines.some(y => y.c === c)) throw new ApiError(400, `NVL ${c} bị lặp`);
          lines.push({ c, qty: r6(qty) });
        });
        D.adj = {};
        lines.forEach(l => {
          const ln = (D.lines || []).find(y => y.c === l.c);
          if (!ln) D.lines = (D.lines || []).concat([{ c: l.c, per: 0, need: 0 }]);
          if (!ln || Math.abs(r6(ln.need) - l.qty) > 1e-9) D.adj[l.c] = l.qty;
        });
        (D.lines || []).forEach(ln => { if (!lines.some(l => l.c === ln.c) && ln.need > 0) D.adj[ln.c] = 0; });
        D.edit = { by: who, at: nowStr() };
      }
      if (body.note !== undefined) D.review_note = text(body.note).slice(0, 500);
      if (body.check !== undefined) { D.check = body.check ? { by: who, at: nowStr() } : null; if (body.check) D.recheck = ''; }
      if (lines) await lsxSaveLines(arg, x, D, lines, me, null);
      else {
        const rec = Object.assign({}, x, { data: D, updated_at: nowStr() });
        await write(() => ref.doc('NVL', arg).set(rec));
        st.docs.NVL = Object.assign({}, st.docs.NVL, { [arg]: rec });
      }
      await log(lines ? 'Sửa NVL lệnh sản xuất' : body.check ? 'Xác nhận đã kiểm tra lệnh sản xuất' : 'Bỏ xác nhận kiểm tra lệnh sản xuất', D.no,
        lines ? Object.entries(D.adj).map(([c, qv]) => `${c}: ${fmtq(qv)}`).join(', ') || 'về đúng định mức' : text(body.note), 'NVL');
      return { ok: true };
    }
    if (method === 'POST' && !arg) {
      const d = validDate(body.date), code = text(body.code), qty = num(body.qty);
      if (!(qty > 0)) throw new ApiError(400, 'Nhập số lượng thành phẩm lớn hơn 0');
      const plan = lsxPlan(code, qty, d);
      const miss = plan.rows.filter(r => r.missing);
      if (miss.length) throw new ApiError(400, 'Định mức có NVL chưa có trong danh mục kho NVL: ' + miss.map(r => r.c).join(', ') + ' – sửa định mức hoặc thêm mã ở Mặt hàng');
      return lsxCreate(newId('lsx'), d, plan, body, me);
    }
    if (method === 'POST' && arg && q.act === 'more') {
      const x = (st.docs.NVL || {})[arg];
      if (!x || x.kind !== 'lsx') throw new ApiError(404, 'Không tìm thấy lệnh sản xuất');
      const D = clone(x.data || {}), d = validDate(body.date || today()), iss = lsxIssued(D);
      const stock = stockMap('NVL', { until: d }), pm = productMap('NVL');
      const plan = { name: D.tp_name, unit: D.tp_unit, qty: D.qty,
        rows: (D.lines || []).map(l => ({ c: l.c, need: l.need, left: r6(Math.max(0, l.need - (iss.got[l.c] || 0))), have: r6(stock[l.c] || 0), price: (pm[l.c] || {}).price || 0 })) };
      const v = await lsxIssue(D.no, plan, d, Object.assign({ giver: D.giver, receiver: D.receiver, note: 'Xuất bổ sung NVL còn thiếu' }, body), me, r => r.left);
      if (!v) throw new ApiError(400, 'Không có NVL nào còn thiếu mà kho đang có tồn để xuất bổ sung');
      D.extra = (D.extra || []).concat([v.id]);
      const rec = Object.assign({}, x, { data: D, updated_at: nowStr() });
      await write(() => ref.doc('NVL', arg).set(rec));
      st.docs.NVL = Object.assign({}, st.docs.NVL, { [arg]: rec });
      await log('Xuất bổ sung NVL cho lệnh sản xuất', D.no, v.no, 'NVL');
      return { ok: true, voucher_no: v.no };
    }
    if (method === 'DELETE' && arg) {
      const x = (st.docs.NVL || {})[arg];
      if (x && (x.data || {}).auto && lsxCfg().on) throw new ApiError(400, 'Lệnh tự lập theo phiếu nhập thành phẩm – sửa / xóa phiếu nhập TP thì lệnh tự cập nhật; sửa NVL dùng nút Kiểm tra / sửa NVL');
      const D = await lsxRemove(arg, me);
      await log('Xóa lệnh sản xuất', D.no, 'đã xóa cả phiếu xuất NVL của lệnh', 'NVL');
      return { ok: true };
    }
    throw new ApiError(404, 'Không có chức năng này');
  }

  /* ---------------------------------------------------------- bộ định tuyến API (giống server.py) */
  async function handle(method, fullPath, body, opts = {}) {
    const [pathPart, qs] = fullPath.split('?');
    const q = Object.fromEntries(new URLSearchParams(qs || ''));
    const parts = pathPart.replace(/^\/+|\/+$/g, '').split('/');
    const res = parts[0], arg = parts[1] ? decodeURIComponent(parts[1]) : null;
    const wh = q.wh || st.wh;
    if (!WAREHOUSES.includes(wh)) throw new ApiError(400, 'Kho không hợp lệ: ' + wh);
    if (res === 'gh') return ghApi(method, arg, q, body || {}, opts.token || '');
    if (res === 'admin') return adminApi(method, arg, body || {});
    if (res === 'staff') return staffApi(method, arg, body || {}, opts.token || '');
    // đã có tài khoản nhân viên: người chưa đăng nhập được coi như nhân viên thường (phiếu điều chỉnh phải chờ duyệt)
    const hasStaff = !!ACC_ME || live(settings().staff_accounts).length > 0;
    const me = hasStaff ? (staffMe(opts.token || '') || ['', {}]) : null;
    // phân quyền (khi web kho dùng tài khoản nhân viên): ghi vào kho nào cần quyền kho đó
    if (me && method !== 'GET' && q.auto !== '1' && ['vouchers', 'products', 'routes', 'plans', 'docs', 'review'].includes(res)) must(me, 'kho' + wh, 'làm việc với ' + (wh === 'TP' ? 'kho thành phẩm' : 'kho nguyên vật liệu'));
    if (res === 'giao-sync') return giaoSync(method, q, body || {}, arg);
    if (res === 'dh-inbox') return dhInbox(method, body || {});
    if (res === 'drivers') {
      if (method === 'GET') return Object.entries(drivers()).map(([k, d]) => publicDriver(k, d));
      must(me, 'taixe', 'quản lý tài khoản giao hàng');
      if (method === 'POST') return saveDriver(body || {});
      if (method === 'DELETE' && arg) {
        const d = drivers()[arg];
        await mergeInto(ref.settings(), { s: { drivers: { [arg]: null } } }, { s: {} });
        st.settings = deepMerge(clone(st.settings || {}), { drivers: { [arg]: null } });
        await log('Xóa tài khoản giao hàng', (d && d.nick) || arg, '', 'TP');
        return { ok: true };
      }
    }
    if (res === 'gps') { if (method !== 'GET') must(me, 'taixe', 'quản lý tài khoản giao hàng'); return gpsApi(method, arg, body || {}); }
    if (res === 'gas') { if (method === 'POST' && arg === 'cfg') must(me, 'taixe', 'quản lý tài khoản giao hàng'); return gasApi(method, arg, body || {}); } // đồng bộ tự động: không cần đăng nhập nhân viên
    if (res === 'deliveries' && method === 'GET') return deliveriesOf(validDate(q.date));
    if (res === 'locations' && method === 'GET') return locationsAll();
    if (res === 'tracks' && method === 'GET') return tracksOf(validDate(q.date));
    if (res === 'bom') { if (method !== 'GET') must(me, 'sanxuat', 'sửa định mức NVL'); return bomApi(method, arg, body || {}); }
    if (res === 'tp-products' && method === 'GET') return tpProducts();
    if (res === 'lsx-auto') return lsxAutoApi(method, q, body || {}, me);
    if (!st.days[wh] && !VIEW && res !== 'meta' && res !== 'settings' && res !== 'routes') throw new ApiError(400, 'Chưa tải dữ liệu kho ' + wh);
    if (res === 'lsx') {
      if (method !== 'GET' && !canReview(me)) must(me, 'sanxuat', 'lập / sửa lệnh sản xuất');
      if (!st.days.NVL) throw new ApiError(400, 'Hãy chuyển sang Kho nguyên vật liệu để làm lệnh sản xuất');
      return lsxApi(method, arg, q, body || {}, me);
    }

    if (res === 'meta' && method === 'GET') {
      const s = settings();
      const people = new Set(s.staff || []), parties = new Set(s.warehouses[wh].parties || []);
      for (const v of vouchers(wh)) {
        [v.giver, v.receiver].forEach(x => { if (x && x.trim()) people.add(x.trim()); });
        [v.from_party, v.to_party].forEach(x => { if (x && x.trim()) parties.add(x.trim()); });
      }
      planRows(wh).forEach(r => { if (r.proposer) people.add(r.proposer.trim()); });
      const sortVi = a => [...a].sort((x, y) => x.toLowerCase().localeCompare(y.toLowerCase(), 'vi'));
      const drv = drivers();
      delete s.drivers; delete s.admin; delete s.staff_accounts;
      return {
        wh, settings: s, warehouse: s.warehouses[wh], products: products(wh),
        drivers: Object.entries(drv).map(([k, d]) => publicDriver(k, d)),
        routes: live(st.routes).map(([id, r]) => Object.assign({ id }, r)).sort((a, b) => (a.sort || 0) - (b.sort || 0)),
        people: sortVi(people), parties: sortVi(parties),
        counts: Object.fromEntries(WAREHOUSES.map(w => [w, st.days[w] ? vouchers(w).length : 0])),
        online: { canWrite: st.canWrite, myName: st.myName || '' },
      };
    }
    if (res === 'settings' && method === 'PUT') {
      must(me, 'caidat', 'sửa cài đặt');
      const cur = settings();
      const next = clone(st.settings || {});
      for (const [k, v] of Object.entries(body || {})) {
        if (k === 'warehouses') {
          const whs = cur.warehouses;
          for (const [code, d] of Object.entries(v || {})) if (whs[code]) ['name', 'department', 'parties'].forEach(f => { if (d[f] !== undefined) whs[code][f] = d[f]; });
          next.warehouses = Object.fromEntries(WAREHOUSES.map(c => [c, { name: whs[c].name, department: whs[c].department, parties: whs[c].parties }]));
        } else if (k in DEFAULT_SETTINGS && !['drivers', 'admin', 'staff_accounts'].includes(k)) next[k] = v; // tài khoản giao hàng / mật khẩu quản lý sửa ở API riêng
      }
      await write(() => ref.settings().set({ s: next }));
      st.settings = next;
      await log('Sửa cài đặt', '', Object.keys(body || {}));
      return { ok: true };
    }

    if (res === 'products') {
      if (method !== 'GET') must(me, 'hang', 'sửa danh mục mặt hàng');
      if (method === 'POST') {
        const d = body || {};
        const code = text(d.code).toUpperCase().replace(/\s/g, '');
        if (!code || !text(d.name)) throw new ApiError(400, 'Cần nhập Mã hàng và Tên hàng');
        if (!/^[A-Za-z0-9_\-.~:@+]+$/.test(code)) throw new ApiError(400, 'Mã hàng chỉ dùng chữ không dấu, số và các ký tự _ - .');
        const orig = text(d.original_code);
        const cur = st.products[wh] || {};
        const exists = c => !!cur[c];
        const rec = { name: text(d.name), unit: text(d.unit), grp: text(d.grp), price: num(d.price), supplier: text(d.supplier), note: text(d.note),
          opening_qty: num(d.opening_qty), min_qty: text(d.min_qty) === '' ? null : num(d.min_qty), active: d.active === false ? 0 : 1 };
        if (orig) {
          if (orig !== code && exists(code)) throw new ApiError(409, `Mã ${code} đã tồn tại`);
          rec.sort = (cur[orig] || {}).sort || 0;
          const patch = { [code]: rec };
          if (orig !== code) patch[orig] = null;
          await mergeInto(ref.products(wh), { p: patch }, {});
          st.products[wh] = Object.assign({}, cur, patch);
          if (orig !== code) {
            for (const [date, doc] of Object.entries(st.days[wh] || {})) {
              const ch = {};
              for (const [id, v] of live(doc.v)) if ((v.lines || []).some(l => l.c === orig)) ch[id] = Object.assign({}, v, { lines: v.lines.map(l => (l.c === orig ? Object.assign({}, l, { c: code }) : l)) });
              if (Object.keys(ch).length) { await mergeInto(ref.day(wh, date), { v: ch }, { date }); Object.entries(ch).forEach(([id, v]) => applyLocalVoucher(wh, date, id, v)); }
            }
            for (const [ym, doc] of Object.entries(st.plans[wh] || {})) {
              const ch = {};
              for (const [id, r] of live(doc.p)) if (r.product_code === orig) ch[id] = Object.assign({}, r, { product_code: code });
              if (Object.keys(ch).length) { await mergeInto(ref.planMonth(wh, ym), { p: ch }, { ym }); Object.entries(ch).forEach(([id, r]) => applyLocalPlan(wh, ym, id, r)); }
            }
          }
          await log('Sửa mặt hàng', code, '', wh);
        } else {
          if (exists(code)) throw new ApiError(409, `Mã ${code} đã tồn tại`);
          rec.sort = Math.max(0, ...live(cur).map(([, p]) => p.sort || 0)) + 1;
          await mergeInto(ref.products(wh), { p: { [code]: rec } }, {});
          st.products[wh] = Object.assign({}, cur, { [code]: rec });
          await log('Thêm mặt hàng', code, '', wh);
        }
        return { ok: true, code };
      }
      if (method === 'DELETE' && arg) {
        let used = 0;
        vouchers(wh).forEach(v => v.lines.forEach(l => { if (l.product_code === arg) used++; }));
        used += planRows(wh).filter(r => r.product_code === arg).length;
        if (used) throw new ApiError(409, `Mã ${arg} đã có ${used} dòng trong sổ/kế hoạch – không xóa được (có thể bỏ chọn 'Đang dùng')`);
        await mergeInto(ref.products(wh), { p: { [arg]: null } }, {});
        st.products[wh] = Object.assign({}, st.products[wh], { [arg]: null });
        await log('Xóa mặt hàng', arg, '', wh);
        return { ok: true };
      }
    }

    if (res === 'routes') {
      if (method !== 'GET') must(me, 'tuyen', 'sửa tuyến / nơi nhận');
      if (method === 'POST') {
        const d = body || {};
        const name = text(d.name), code = text(d.code).replace(/\s/g, '');
        if (!name || !code) throw new ApiError(400, 'Cần nhập Tên tuyến và Mã tuyến');
        const id = d.id || newId('r');
        const sort = d.id && st.routes[id] ? st.routes[id].sort : Math.max(0, ...live(st.routes).map(([, r]) => r.sort || 0)) + 1;
        const rec = { name, code, note: text(d.note), sort };
        await mergeInto(ref.routes(), { r: { [id]: rec } }, {});
        st.routes = Object.assign({}, st.routes, { [id]: rec });
        await log('Lưu tuyến', name);
        return { ok: true };
      }
      if (method === 'DELETE' && arg) {
        await mergeInto(ref.routes(), { r: { [arg]: null } }, {});
        st.routes = Object.assign({}, st.routes, { [arg]: null });
        await log('Xóa tuyến', arg);
        return { ok: true };
      }
    }

    if (res === 'next-number' && method === 'GET') {
      if (!TYPE_PREFIX[q.type || 'N']) throw new ApiError(400, 'Loại phiếu không hợp lệ');
      return { no: nextNumber(wh, q.type || 'N', validDate(q.date), q.route_code || '', q.exclude || null) };
    }
    if (res === 'vouchers') {
      if (method === 'POST' || method === 'PUT') must(me, 'p' + text((body || {}).type), 'lập / sửa phiếu ' + (TYPE_LABEL[text((body || {}).type)] || '').toLowerCase());
      if (method === 'DELETE') must(me, 'xoa', 'xóa phiếu');
      if (method === 'GET' && arg === 'full') {
        let ids;
        if (q.ids) ids = q.ids.split(',').filter(Boolean);
        else {
          const d = validDate(q.date);
          ids = vouchers(wh).filter(v => v.date === d && (!TYPE_PREFIX[q.type] || v.type === q.type))
            .sort((a, b) => (a.type + a.no).localeCompare(b.type + b.no)).map(v => v.id);
        }
        return ids.map(voucherFull);
      }
      if (method === 'GET' && arg) return voucherFull(arg);
      if (method === 'GET') {
        const qq = (q.q || '').trim().toLowerCase();
        const pm = productMap(wh);
        const st_ = ['pending', 'rejected'].includes(q.status) ? q.status : ''; // việc cần duyệt: mọi ngày
        const list = vouchers(wh).filter(v => (st_ ? v.status === st_ : (!q.from || v.date >= q.from) && (!q.to || v.date <= q.to)) && (!TYPE_PREFIX[q.type] || v.type === q.type) &&
          (!qq || like(qq, v.no, v.reason, v.route, v.giver, v.receiver, v.to_party) || v.lines.some(l => like(qq, l.product_code, (pm[l.product_code] || {}).name, l.note))));
        list.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.type < b.type ? -1 : a.type > b.type ? 1 : a.no < b.no ? 1 : a.no > b.no ? -1 : 0));
        return list.slice(0, parseInt(q.limit || '1000', 10)).map(voucherSummaryRow);
      }
      // phiếu kho TP thay đổi → lệnh sản xuất tự lập của ngày đó tự cập nhật
      if (method === 'POST') {
        const out = voucherFull(await saveVoucher(wh, body || {}, null, me));
        if (out.wh === 'TP') out.lsx_auto = await lsxAutoSafe([out.date], me);
        return out;
      }
      if (method === 'PUT' && arg) {
        const old = voucherFull(arg);
        const out = voucherFull(await saveVoucher(wh, body || {}, arg, me));
        if (out.wh === 'TP') out.lsx_auto = await lsxAutoSafe([old.date, out.date], me);
        return out;
      }
      if (method === 'DELETE' && arg) {
        const old = voucherFull(arg);
        await deleteVoucher(arg, me);
        return { ok: true, lsx_auto: old.wh === 'TP' ? await lsxAutoSafe([old.date], me) : null };
      }
    }
    if (res === 'notices') return noticesApi(method, arg, body || {}, me);
    if (res === 'review' && method === 'POST' && arg) return reviewVoucher(arg, !!(body || {}).ok, (body || {}).note, me);
    if (res === 'pending' && method === 'GET') {
      const n = s_ => vouchers(wh).filter(v => v.status === s_).length;
      return { count: n('pending'), rejected: n('rejected') };
    }

    if (res === 'lines' && method === 'GET') {
      const pm = productMap(wh);
      const out = [];
      const list = posted(wh).filter(v => (!q.from || v.date >= q.from) && (!q.to || v.date <= q.to) && (!TYPE_PREFIX[q.type] || v.type === q.type));
      for (let i = list.length - 1; i >= 0 && out.length < 5000; i--) {
        const v = list[i];
        for (const l of v.lines) {
          if (q.code && l.product_code !== q.code) continue;
          const p = pm[l.product_code] || {};
          out.push({ voucher_id: v.id, no: v.no, date: v.date, type: v.type, from_party: v.from_party, to_party: v.to_party, giver: v.giver,
            receiver: v.receiver, reason: v.reason, product_code: l.product_code, name: p.name || null, unit: p.unit || null, qty: l.qty, price: l.price, note: l.note });
        }
      }
      return out;
    }

    if (res === 'report') {
      if (arg === 'nxt') return reportNxt(wh, validDate(q.from, 'Từ ngày'), validDate(q.to, 'Đến ngày'));
      if (arg === 'stock') return stockMap(wh, { until: q.date ? validDate(q.date) : null, exclude: q.exclude || null });
      if (arg === 'card') return stockCard(wh, q.code || '', validDate(q.from, 'Từ ngày'), validDate(q.to, 'Đến ngày'));
    }

    if (res === 'plans') {
      if (method !== 'GET') must(me, 'kehoach', 'sửa kế hoạch mua');
      if (method === 'GET') return planRows(wh, q.from, q.to);
      if (method === 'POST') {
        const d = body || {};
        const code = text(d.product_code);
        if (!(st.products[wh] || {})[code]) throw new ApiError(400, 'Chưa chọn mặt hàng (hoặc mã không có trong danh mục kho này)');
        const row = { date: validDate(d.date, 'Ngày đặt'), dept: text(d.dept), product_code: code, qty: num(d.qty), price: num(d.price),
          need_date: text(d.need_date) ? validDate(d.need_date, 'Ngày cần hàng') : '', proposer: text(d.proposer), note: text(d.note), updated_at: nowStr() };
        const ym = row.date.slice(0, 7);
        const old = d.id ? findPlan(wh, d.id) : null;
        const id = d.id || newId('p');
        row.created_at = old ? old.row.created_at : row.updated_at;
        if (old && old.ym !== ym) { await mergeInto(ref.planMonth(wh, old.ym), { p: { [id]: null } }, { ym: old.ym }); applyLocalPlan(wh, old.ym, id, null); }
        await mergeInto(ref.planMonth(wh, ym), { p: { [id]: row } }, { ym });
        applyLocalPlan(wh, ym, id, row);
        await log(old ? 'Sửa kế hoạch mua' : 'Thêm kế hoạch mua', `${code} x ${fmtq(row.qty)}`, '', wh);
        return { ok: true };
      }
      if (method === 'DELETE' && arg) {
        const old = findPlan(wh, arg);
        if (old) { await mergeInto(ref.planMonth(wh, old.ym), { p: { [arg]: null } }, { ym: old.ym }); applyLocalPlan(wh, old.ym, arg, null); }
        await log('Xóa kế hoạch mua', arg, '', wh);
        return { ok: true };
      }
    }

    if (res === 'docs') {
      if (method !== 'GET') {
        let kind = text((body || {}).kind);
        if (!kind && arg) for (const w of WAREHOUSES) { const d = (st.docs[w] || {})[arg]; if (d) kind = d.kind; }
        const dp = DOC_PERM[kind]; if (dp && !(q.auto === '1' && kind === 'routing')) must(me, dp[0], dp[1]);
      }
      if (method === 'GET' && arg) {
        for (const w of WAREHOUSES) { const d = (st.docs[w] || {})[arg]; if (d) return Object.assign({ id: arg, wh: w }, clone(d)); }
        throw new ApiError(404, 'Không tìm thấy');
      }
      if (method === 'GET') {
        return Object.entries(st.docs[wh] || {}).filter(([, d]) => d.kind === q.kind)
          .map(([id, d]) => ({ id, wh, kind: d.kind, date: d.date, title: d.title, created_at: d.created_at, updated_at: d.updated_at }))
          .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (a.created_at || '') < (b.created_at || '') ? 1 : -1));
      }
      if (method === 'POST' || method === 'PUT') {
        const d = body || {};
        if (!['stocktake', 'handover', 'kebab', 'routeorders', 'routing'].includes(text(d.kind))) throw new ApiError(400, 'Loại biên bản không hợp lệ');
        const id = method === 'PUT' && arg ? arg : newId('d');
        const old = (st.docs[wh] || {})[id];
        const rec = { kind: d.kind, date: validDate(d.date), title: text(d.title), data: d.data || {}, created_at: old ? old.created_at : nowStr(), updated_at: nowStr() };
        if (JSON.stringify(rec).length > 240000) throw new ApiError(413, 'Biên bản quá lớn để lưu');
        await write(() => ref.doc(wh, id).set(rec));
        st.docs[wh] = Object.assign({}, st.docs[wh], { [id]: rec });
        // đơn web Đóng hàng tự chuyển sang Giao hàng (bảng phân tuyến dùng chung, máy nào đang mở An Tâm cũng tự làm):
        // việc của Giao hàng, không ghi vào lịch sử thao tác của Kho
        if (!(q.auto === '1' && d.kind === 'routing')) await log(old ? 'Sửa biên bản' : 'Lưu biên bản', `${d.kind} ${rec.date}`, '', wh);
        return { ok: true, id };
      }
      if (method === 'DELETE' && arg) {
        await write(() => ref.doc(wh, arg).delete());
        const m = Object.assign({}, st.docs[wh]); delete m[arg]; st.docs[wh] = m;
        await log('Xóa biên bản', arg, '', wh);
        return { ok: true };
      }
    }

    if (res === 'log' && method === 'GET') {
      must(me, 'lichsu', 'xem lịch sử thao tác');
      if (VIEW) return [];
      // đọc từng ngày (mới nhất trước) – mỗi ngày ~100 KB, đọc gộp 31 ngày một lần quá lớn nên bị trả rỗng
      const out = [], day = new Date(today() + 'T12:00:00');
      for (let i = 0; i < 31 && out.length < 500; i += 4) {
        const ds = [0, 1, 2, 3].map(k => { const x = new Date(day); x.setDate(x.getDate() - i - k); return x.toISOString().slice(0, 10); });
        const snaps = await Promise.all(ds.map(d => ref.logDay(d).get().catch(() => null)));
        snaps.forEach(sn => { if (sn && sn.exists) live((sn.data() || {}).e).forEach(([id, e]) => out.push(Object.assign({ id }, e))); });
      }
      return out.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0)).slice(0, 500);
    }

    if (res === 'import-backup' && method === 'POST') {
      must(me, 'caidat', 'nhập dữ liệu');
      const snap = body || {};
      if (snap.format !== 'kho-antam-backup' || !snap.warehouses) throw new ApiError(400, "File không đúng: hãy dùng file 'Tải dữ liệu' (.json) của web Kho An Tâm");
      const summary = {};
      if (snap.settings && Object.keys(snap.settings).length) { await write(() => ref.settings().set({ s: snap.settings })); st.settings = snap.settings; }
      await write(() => ref.routes().set({ r: snap.routes || {} })); st.routes = snap.routes || {};
      if (snap.bom) { await write(() => ref.bom().set({ b: snap.bom })); st.bom = snap.bom; }
      if (snap.deliveries) {
        const oldG = (await ref.giaoAll().limit(1000).get()).docs.map(x => x.id);
        for (const id of oldG) if (!snap.deliveries[id]) await write(() => ref.giao(id).delete());
        for (const [id, doc] of Object.entries(snap.deliveries)) if (doc) await write(() => ref.giao(id).set(doc));
      }
      if (snap.locations) await write(() => ref.vitri().set({ v: snap.locations.v || {} }));
      for (const w of WAREHOUSES) {
        const d = snap.warehouses[w];
        if (!d) continue;
        // đọc mới danh sách tài liệu hiện có để xóa cả những ngày/tháng chưa tải vào bộ nhớ
        const asIds = s => s.docs.map(x => x.id);
        const [oldDays, oldDocs, oldPlans] = await Promise.all([ref.days(w).limit(1000).get(), ref.docs(w).limit(1000).get(), ref.plans(w).limit(1000).get()]).then(r => r.map(asIds));
        await write(() => ref.products(w).set({ p: d.products || {} }));
        for (const id of oldDays) if (!(d.days || {})[id]) await write(() => ref.day(w, id).delete());
        for (const [id, doc] of Object.entries(d.days || {})) await write(() => ref.day(w, id).set(doc));
        for (const id of oldDocs) if (!(d.docs || {})[id]) await write(() => ref.doc(w, id).delete());
        for (const [id, doc] of Object.entries(d.docs || {})) await write(() => ref.doc(w, id).set(doc));
        for (const id of oldPlans) if (!(d.plans || {})[id]) await write(() => ref.planMonth(w, id).delete());
        for (const [id, doc] of Object.entries(d.plans || {})) await write(() => ref.planMonth(w, id).set(doc));
        st.products[w] = d.products || {}; st.days[w] = clone(d.days || {}); st.docs[w] = clone(d.docs || {}); st.plans[w] = clone(d.plans || {}); bump(w);
        summary[w] = { 'Phiếu': vouchers(w).length };
      }
      await log('Nhập file dữ liệu .json', '', summary);
      return summary;
    }

    // đọc 1 sheet của file Excel (Phân tuyến: danh sách khách theo ngày)
    if (res === 'sheet-rows' && method === 'POST') {
      if (!body || !body.byteLength) throw new ApiError(400, 'Chưa chọn file');
      if (!window.XLSX) throw new ApiError(500, 'Chưa tải được thư viện đọc Excel, hãy tải lại trang.');
      const data = new Uint8Array(body);
      let names;
      try { names = window.XLSX.read(data, { type: 'array', bookSheets: true }).SheetNames; } catch (e) {
        throw new ApiError(400, 'File không phải định dạng .xlsx (hãy lưu lại file bằng Excel dạng .xlsx)');
      }
      const name = names.includes(q.sheet) ? q.sheet : names[names.length - 1];
      if (!name) return { sheets: [], sheet: null, rows: [] };
      const ws = window.XLSX.read(data, { type: 'array', sheets: name, cellDates: true }).Sheets[name];
      const rows = ws ? window.XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '', blankrows: true }) : [];
      const z = n => String(n).padStart(2, '0');
      return { sheets: names, sheet: name, rows: rows.map(r => r.map(v => (v instanceof Date ? `${z(v.getDate())}/${z(v.getMonth() + 1)}/${v.getFullYear()}` : v))) };
    }

    if (res === 'import' && method === 'POST') {
      if (!body || !body.byteLength) throw new ApiError(400, 'Chưa chọn file');
      const opts = {};
      ['products', 'routes', 'ledger', 'plans'].forEach(k => { opts[k] = (q[k] || '1') === '1'; });
      opts.force = q.force === '1';
      return importExcel(wh, body, opts);
    }

    if (res === 'export' && method === 'GET') {
      if (arg === 'lines.csv') return exportCsv(wh, q.from, q.to);
      if (arg === 'backup') return await exportBackup();
    }
    throw new ApiError(404, 'Không có chức năng này');
  }

  return {
    init, setWh, handle,
    get ready() { return !!st.ready; },
    photoUrl,
    set who(v) { st.who = v; },
    get myName() { return st.myName || ''; },
    get canWrite() { return VIEW ? false : st.canWrite; },
    get isView() { return VIEW; },
    get snapshotAt() { return st.snapshotAt || ''; },
    get skeletonReset() { return SKELETON_RESET; },
    khovanPush,
    async canEditPage() { try { return !!(st.user && await st.user.canEdit()); } catch (e) { return false; } },
    checkSnapshot(text) {
      let snap;
      try { snap = JSON.parse(text); } catch (e) { throw new Error('File không đọc được (không phải file dữ liệu tải từ web chính).'); }
      if (!snap || snap.format !== 'kho-antam-backup' || !snap.warehouses || !snap.warehouses.TP || !snap.warehouses.NVL) {
        throw new Error('File không đúng: hãy dùng file "Tải dữ liệu" ở mục Cài đặt & dữ liệu của web chính.');
      }
      return snap;
    },
    onRemote(fn) { st.onRemote = fn; },
    // trang gộp: báo ngay khi web Đóng hàng gửi đơn mới (khoout/index đổi)
    watchDh(fn) { if (!HOP || VIEW || !st.db) return; let first = true; st.globalSubs.push(st.db.doc('khoout/index').onSnapshot(() => { if (first) { first = false; return; } fn(); }, () => {})); },
    // chế độ người giao: tải sẵn các bảng phân tuyến (để tự nhận đơn web Đóng hàng cũng chạy được ở điện thoại người giao)
    prepGiao() { return ensureGiaoData(); },
    get hop() { return HOP; },
  };
})();
