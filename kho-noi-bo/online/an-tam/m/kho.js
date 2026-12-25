function hopAppKho() {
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

'use strict';
/* Web giao hàng An Tâm – mỗi người giao hàng 1 tài khoản (nick + mã PIN, tạo ở web kho › Tài khoản giao hàng).
   Sau khi đăng nhập: chọn ngày, thấy các tuyến kho đã sắp cho mình ở mục Phân tuyến giao hàng (khách, địa chỉ,
   SĐT, số lượng từng loại bánh), đánh dấu Đã giao / Không giao được kèm ảnh chụp + vị trí lúc giao,
   lưu vị trí chính xác của khách để lần sau chỉ đường – web kho thấy ngay kết quả.
   Bản chạy máy chủ: trang /giao-hang gọi /api/gh/…; bản online: chạy trong trang Kho An Tâm, gọi Backend.handle. */
const GiaoHang = (() => {
  const ONLINE = !!window.ANTAM_ONLINE;
  // bản Google Apps Script (thư mục giao-gas): người giao vào link Google, không cần tài khoản claude.ai
  const GAS = !!window.ANTAM_GAS && !!(window.google && google.script && google.script.run);
  const WEEKDAY = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const FAIL_REASONS = ['Khách vắng nhà', 'Khách hẹn giao lại', 'Khách không nhận', 'Sai địa chỉ / SĐT', 'Hết hàng trên xe'];
  const st = { token: '', driver: null, date: '', data: null, days: [], filter: 'all', search: '', panel: null, busy: 0, root: null, onExit: null, timer: null };

  /* ---------------------------------------------------------- tiện ích */
  const $ = (sel, root = st.root) => (root || document).querySelector(sel);
  const $$ = (sel, root = st.root) => Array.from((root || document).querySelectorAll(sel));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem('gh.' + key));
      if (val === null) localStorage.removeItem('gh.' + key); else localStorage.setItem('gh.' + key, JSON.stringify(val));
    } catch (e) { return null; }
    return undefined;
  }
  const noAccent = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const matches = (q, hay) => { const h = noAccent(hay); return noAccent(q).split(/\s+/).filter(Boolean).every(t => h.includes(t)); };
  const fmt = n => Number(n).toLocaleString('vi-VN', { maximumFractionDigits: 3 });
  const z = n => String(n).padStart(2, '0');
  const isoDate = (d = new Date()) => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
  const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return isoDate(d); };
  const vnDate = iso => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };
  const dayLabel = iso => {
    const t = isoDate();
    const rel = iso === t ? 'Hôm nay' : iso === addDays(t, 1) ? 'Ngày mai' : iso === addDays(t, -1) ? 'Hôm qua' : WEEKDAY[new Date(iso + 'T00:00:00').getDay()];
    return `${rel}, ${vnDate(iso)}`;
  };
  // Mã khách để ghi kết quả giao (giống server.py cust_key): mã CRM, không có thì mã đầu tên khách, không có nữa thì tên
  const custKey = r => String(r.key || '').trim() || String(r.crm || '').trim() || String(r.code || '').trim() || String(r.cust || '').trim();
  function toast(msg, err) {
    const box = $('#gh-toasts');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'gh-toast' + (err ? ' err' : '');
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), err ? 5000 : 2500);
  }

  async function call(method, path, body) {
    if (GAS) {
      const r = await new Promise((resolve, reject) => google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(e => reject(new Error(/network|mạng|NetworkError/i.test(String(e && e.message || e)) ? 'Mất kết nối – kiểm tra mạng rồi bấm ↻.' : 'Lỗi trang giao hàng: ' + ((e && e.message) || e))))
        .api(method, path, body === undefined ? null : body, st.token || ''));
      const x = JSON.parse(r || '{}');
      if (x.error) { const err = new Error(x.error); err.status = x.status; throw err; }
      return x.data;
    }
    if (ONLINE) {
      try { return await Backend.handle(method, '/gh/' + path, body, { token: st.token }); } catch (e) {
        const err = new Error(e.message || String(e)); err.status = e.status; throw err;
      }
    }
    const opt = { method, headers: { 'X-GH-Token': st.token } };
    if (body !== undefined) { opt.body = JSON.stringify(body); opt.headers['Content-Type'] = 'application/json'; }
    let res;
    try { res = await fetch('/api/gh/' + path, opt); } catch (e) { throw new Error('Mất kết nối tới web kho – kiểm tra wifi/mạng rồi bấm ↻.'); }
    let data = null;
    try { data = await res.json(); } catch (e) { /* trống */ }
    if (!res.ok) { const err = new Error((data && data.error) || ('Lỗi ' + res.status)); err.status = res.status; throw err; }
    return data;
  }
  async function guard(fn) {
    st.busy++;
    try { return await fn(); } catch (e) {
      if (e.status === 401 && st.token) { logout(e.message); return undefined; }
      toast(e.message, true); return undefined;
    } finally { st.busy--; }
  }

  /* ---------------------------------------------------------- đăng nhập */
  function drawLogin(msg) {
    stopTimer();
    st.root.innerHTML = `<div class="gh-login">
      <div class="gh-logo">🚚</div><h1>Giao hàng An Tâm</h1>
      <p class="gh-muted">Đăng nhập bằng nick và mã PIN do quản lý cấp để xem tuyến giao của bạn.</p>
      <form id="gh-login-form" autocomplete="on">
        <label>Nick<input id="gh-nick" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(store('nick') || '')}" required></label>
        <label>Mã PIN<input id="gh-pin" name="password" type="password" inputmode="numeric" autocomplete="current-password" required></label>
        <button class="gh-btn primary big" type="submit">Đăng nhập</button>
        <p class="gh-err" id="gh-login-err">${esc(msg || '')}</p>
      </form>
      ${st.onExit ? `<button class="gh-btn ghost" id="gh-exit">${esc(st.exitLabel)}</button>` : ''}
    </div><div id="gh-toasts" class="gh-toasts"></div>`;
    const nick = $('#gh-nick'), pin = $('#gh-pin');
    (nick.value ? pin : nick).focus();
    $('#gh-login-form').onsubmit = async e => {
      e.preventDefault();
      const btn = $('button[type=submit]');
      btn.disabled = true; btn.textContent = 'Đang đăng nhập…';
      try {
        const res = await call('POST', 'login', { nick: nick.value, pin: pin.value });
        st.token = res.token; st.driver = res.driver;
        store('token', st.token); store('driver', st.driver); store('nick', res.driver.nick);
        st.date = isoDate();
        await showMain();
      } catch (err) {
        $('#gh-login-err').textContent = err.message;
        btn.disabled = false; btn.textContent = 'Đăng nhập';
      }
    };
    if (st.onExit) $('#gh-exit').onclick = () => exit();
  }
  function logout(msg) {
    trkStop();
    st.token = ''; st.driver = null; st.data = null;
    store('token', null); store('driver', null);
    drawLogin(msg);
  }
  function exit() { stopTimer(); trkStop(); if (st.onExit) st.onExit(); }

  /* ---------------------------------------------------------- màn hình chính */
  async function showMain() {
    st.root.innerHTML = `<header class="gh-top">
        <div class="gh-who"><span class="gh-avatar">🚚</span><div><b id="gh-name"></b><div class="gh-sub">Giao hàng An Tâm <span id="gh-ob" class="gh-ob"></span></div></div></div>
        <div class="gh-top-actions"><button class="gh-btn sm" id="gh-reload" title="Tải lại">↻</button>
        <button class="gh-btn sm" id="gh-logout">Đăng xuất</button>${st.onExit && st.exitInHeader ? '<button class="gh-btn sm ghost" id="gh-exit">Web kho</button>' : ''}</div>
      </header>
      <nav class="gh-datebar">
        <button class="gh-btn sm" id="gh-prev" aria-label="Ngày trước">◀</button>
        <label class="gh-date"><span id="gh-day-label"></span><input type="date" id="gh-date"></label>
        <button class="gh-btn sm" id="gh-next" aria-label="Ngày sau">▶</button>
        <button class="gh-btn sm" id="gh-today">Hôm nay</button>
      </nav>
      <main id="gh-main" class="gh-main"><p class="gh-muted">Đang tải…</p></main>
      <div id="gh-toasts" class="gh-toasts"></div>`;
    $('#gh-name').textContent = st.driver ? st.driver.name || st.driver.nick : '';
    $('#gh-logout').onclick = () => { const lo = window.ANTAM_ACC && (() => { try { return parent.antamLogout; } catch (e) { return null; } })(); if (lo) { trkStop(); store('token', null); store('driver', null); return lo(); } logout(); };
    if (st.onExit && st.exitInHeader) $('#gh-exit').onclick = () => exit();
    $('#gh-reload').onclick = () => loadDay();
    $('#gh-prev').onclick = () => setDate(addDays(st.date, -1));
    $('#gh-next').onclick = () => setDate(addDays(st.date, 1));
    $('#gh-today').onclick = () => setDate(isoDate());
    $('#gh-date').onchange = () => { if ($('#gh-date').value) setDate($('#gh-date').value); };
    await setDate(st.date || isoDate());
    startTimer(); flushOutbox();
    const was = store('trk');
    if (was && was.date === isoDate() && !trk.on && !st.gpsBlocked) trkStart(true); // tải lại trang lúc đang chia sẻ: tiếp tục
  }
  async function setDate(d) {
    st.date = d; st.panel = null;
    $('#gh-date').value = d;
    $('#gh-day-label').textContent = dayLabel(d);
    await loadDay();
  }
  async function loadDay(silent) {
    const d = st.date;
    if (!silent) $('#gh-main').innerHTML = '<p class="gh-muted">Đang tải tuyến…</p>';
    const [data, days, info] = await Promise.all([guard(() => call('GET', 'day?date=' + d)), guard(() => call('GET', 'days')),
      d === isoDate() ? call('GET', 'track?date=' + d).catch(() => null) : null]);
    if (d !== st.date || !st.token) return;
    if (days) st.days = days;
    if (info) trk.info = info;
    if (!data) { if (!silent) $('#gh-main').innerHTML = '<p class="gh-muted">Không tải được dữ liệu. Bấm ↻ để thử lại.</p>'; return; }
    st.data = applyPending(data);
    if (data.driver) { st.driver = data.driver; store('driver', st.driver); $('#gh-name').textContent = st.driver.name || st.driver.nick; }
    draw();
  }
  function startTimer() {
    stopTimer();
    // tự cập nhật khi kho sửa phân tuyến (không làm gián đoạn lúc đang nhập lý do)
    st.timer = setInterval(() => {
      if (document.hidden || st.busy || st.panel || !st.token || !$('#gh-main')) return;
      const y = window.scrollY;
      loadDay(true).then(() => window.scrollTo(0, y));
    }, GAS ? 10000 : 90000);
  }
  function stopTimer() { if (st.timer) clearInterval(st.timer); st.timer = null; }

  const statusOf = r => (st.data.deliveries || {})[custKey(r)] || null;
  function sumQty(rows) {
    const s = {};
    rows.forEach(r => Object.entries(r.qty || {}).forEach(([k, n]) => { s[k] = (s[k] || 0) + Number(n || 0); }));
    return s;
  }
  function qtyChips(q, cls = '') {
    const cols = st.data.cols || [];
    const items = Object.entries(q || {}).filter(([, n]) => Number(n)).sort((a, b) => a[0] - b[0]);
    return items.length ? `<div class="gh-qty ${cls}">${items.map(([k, n]) => `<span><small>${esc(cols[k] || 'SP ' + (+k + 1))}</small><b>${fmt(n)}</b></span>`).join('')}</div>` : '';
  }
  function phoneLinks(s) {
    const parts = String(s || '').split(/[\/,;|]|\s[-–]\s|\s{2,}/).map(x => x.trim()).filter(Boolean);
    return parts.map(p => {
      const digits = p.replace(/[^\d+]/g, '');
      return digits.replace(/\D/g, '').length >= 8 ? `<a class="gh-link" href="tel:${esc(digits)}">📞 ${esc(p)}</a>` : `<span>${esc(p)}</span>`;
    }).join(' ');
  }
  const mapUrl = r => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([r.addr || r.name || r.cust, r.q].filter(Boolean).join(', '));

  function draw() {
    const main = $('#gh-main');
    const D = st.data;
    const all = D.routes.flatMap(g => g.rows);
    const done = all.filter(r => (statusOf(r) || {}).status === 'ok').length;
    const fail = all.filter(r => (statusOf(r) || {}).status === 'fail').length;
    const others = st.days.filter(x => x.date !== st.date).slice(0, 10);
    const otherDays = others.length ? `<section class="gh-card"><h3>Các ngày có tuyến của bạn</h3><div class="gh-days">
      ${others.map(x => `<button class="gh-day" data-date="${x.date}"><b>${esc(dayLabel(x.date))}</b><span>${esc(x.routes.join(', '))} · ${x.done}/${x.count} đã giao</span></button>`).join('')}
      </div></section>` : '';
    if (!D.routes.length) {
      main.innerHTML = `<section class="gh-empty"><div class="gh-empty-ico">${D.planned ? '🛵' : '🗓'}</div>
        <p><b>${D.planned ? 'Ngày này bạn chưa được sắp tuyến nào.' : 'Kho chưa phân tuyến cho ngày này.'}</b></p>
        <p class="gh-muted">${D.planned ? 'Nếu cần, nhắn kho chọn bạn ở cột <b>Người giao</b> trong Phân tuyến giao hàng.' : 'Khi kho lưu Phân tuyến giao hàng của ngày này, tuyến của bạn sẽ hiện ở đây.'}</p></section>${trkCard()}${otherDays}`;
      bindDays(); bindTrk();
      return;
    }
    const tabs = [['all', `Tất cả ${all.length}`], ['todo', `Chưa giao ${all.length - done - fail}`], ['ok', `Đã giao ${done}`], ['fail', `Không giao được ${fail}`]];
    main.innerHTML = `<section class="gh-summary">
        <div class="gh-progress"><div style="width:${all.length ? Math.round(done * 100 / all.length) : 0}%"></div></div>
        <div class="gh-sum-line"><b>${done}/${all.length}</b> khách đã giao${fail ? ` · <span class="gh-red">${fail} không giao được</span>` : ''} · ${D.routes.length} tuyến</div>
      </section>${shiftCard()}${kmCard()}${trkCard()}
      <div class="gh-tabs">${tabs.map(([k, l]) => `<button class="gh-tab ${st.filter === k ? 'on' : ''}" data-f="${k}">${esc(l)}</button>`).join('')}</div>
      <input class="gh-search" id="gh-search" placeholder="Tìm khách, mã CRM, địa chỉ, SĐT…" value="${esc(st.search)}">
      <div id="gh-routes"></div>${otherDays}`;
    $$('.gh-tab').forEach(b => b.onclick = () => { st.filter = b.dataset.f; draw(); });
    let t;
    $('#gh-search').oninput = () => { clearTimeout(t); t = setTimeout(() => { st.search = $('#gh-search').value; drawRoutes(); }, 200); };
    bindDays(); bindTrk(); bindKm();
    drawRoutes();
  }
  /* ---------------------------------------------------------- hàng đợi gửi: bấm là hiện ngay, gửi ngầm theo thứ tự;
     mất mạng / máy chủ bận thì tự gửi lại (lưu trong điện thoại, tắt web mở lại vẫn gửi tiếp) */
  const outbox = { list: [], busy: false, timer: null };
  function enqueue(path, body) {
    outbox.list.push({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), drv: (st.driver && st.driver.id) || '', path, body, tries: 0 });
    store('outbox', outbox.list); drawOutbox(); flushOutbox();
  }
  async function flushOutbox() {
    if (outbox.busy || !st.token || !outbox.list.length) return drawOutbox();
    outbox.busy = true; clearTimeout(outbox.timer);
    try {
      while (outbox.list.length) {
        const it = outbox.list[0];
        if (it.drv && st.driver && st.driver.id && it.drv !== st.driver.id) { outbox.list.shift(); store('outbox', outbox.list); continue; } // của nick khác (đã đăng xuất)
        try { await call('POST', it.path, it.body); outbox.list.shift(); store('outbox', outbox.list); drawOutbox(); }
        catch (e) {
          if (e.status === 401) { outbox.busy = false; logout(e.message); return; }
          if (e.status >= 400 && e.status < 500) { // dữ liệu không hợp lệ: bỏ, báo, tải lại số liệu thật
            outbox.list.shift(); store('outbox', outbox.list); toast('Không lưu được: ' + e.message, true); loadDay(true); continue;
          }
          it.tries++; store('outbox', outbox.list);
          outbox.timer = setTimeout(flushOutbox, Math.min(60000, 4000 * it.tries)); break; // mất mạng / máy chủ bận: thử lại sau
        }
      }
    } finally { outbox.busy = false; drawOutbox(); }
  }
  function drawOutbox() {
    const el = $('#gh-ob'); if (!el) return;
    const n = outbox.list.length, fail = n && outbox.list[0].tries;
    el.textContent = !n ? '' : fail ? `⚠ ${n} thao tác chờ gửi (mất mạng?) – tự gửi lại` : `⏳ Đang gửi ${n}…`;
    el.className = 'gh-ob' + (fail ? ' bad' : '');
  }
  // dữ liệu tải từ máy chủ chưa có các thao tác còn trong hàng đợi: áp lại để màn hình không "nhảy" về số cũ
  function applyPending(data) {
    for (const it of outbox.list) {
      const b = it.body || {};
      if (!data || b.date !== data.date) continue;
      if (it.path === 'deliver') { const m = Object.assign({}, data.deliveries); if (b.status) m[b.key] = { status: b.status, note: b.note || '', at: nowStr(), photos: b.photos || [], gps: b.gps || null }; else delete m[b.key]; data.deliveries = m; }
      if (it.path === 'location') { const m = Object.assign({}, data.locations); if (b.clear) delete m[b.key]; else m[b.key] = Object.assign({}, b); data.locations = m; }
      if (it.path === 'km') data.km = Object.assign({}, data.km, ...['start', 'end'].filter(k => b[k] != null).map(k => ({ [k]: b[k], [k + 'Photo']: b[k + 'Photo'] || (data.km || {})[k + 'Photo'] })));
    }
    return data;
  }
  window.addEventListener('online', () => flushOutbox());
  /* ---------------------------------------------------------- tổng kết ca của người đang đăng nhập: km, kg, doanh thu */
  function rowVal(r) {
    const V = st.data.val, out = { kg: 0, dt: 0 };
    if (!V) return out;
    const gia = r.grp ? V.gia123 : V.gia;
    for (const [i, n] of Object.entries(r.qty || {})) { const q = Number(n) || 0; if (q <= 0) continue; out.kg += q * (Number(V.kg[i]) || 0); out.dt += q * (Number(gia[i]) || 0); }
    return out;
  }
  const XANG_KM = 1100; // tiền xăng xe: đồng / km
  function shiftCard() {
    const D = st.data, all = D.routes.flatMap(g => g.rows), K = D.km || {};
    let kg = 0, dt = 0, kgOk = 0, dtOk = 0, ok = 0;
    for (const r of all) { const v = rowVal(r); kg += v.kg; dt += v.dt; if ((statusOf(r) || {}).status === 'ok') { ok++; kgOk += v.kg; dtOk += v.dt; } }
    const km = kmHas(K.start) && kmHas(K.end) && Number(K.end) >= Number(K.start) ? Number(K.end) - Number(K.start) : null;
    const kgT = n => fmt(Math.round(n * 10) / 10), vnd = n => fmt(Math.round(n));
    return `<section class="gh-card gh-shift"><h3>📊 Ca của bạn${st.driver ? ' – ' + esc(st.driver.name || st.driver.nick) : ''}</h3>
      <div class="gh-shift-grid">
        <div><b>${km != null ? esc(fmt(km)) : '—'}</b><small>km đi${km == null ? (kmHas(K.start) ? ' (chưa nhập km cuối ca)' : ' (nhập km đầu / cuối ca bên dưới)') : ''}</small></div>
        <div><b>${km != null ? vnd(km * XANG_KM) + 'đ' : '—'}</b><small>tiền xăng<br>(${esc(fmt(XANG_KM))}đ × km)</small></div>
        <div><b>${ok}/${all.length}</b><small>khách đã giao</small></div>
        <div><b>${kgT(kgOk)}</b><small>kg đã giao<br>/ ${kgT(kg)} kg theo đơn</small></div>
        <div><b>${vnd(dtOk)}đ</b><small>doanh thu đã giao<br>/ ${vnd(dt)}đ theo đơn</small></div>
      </div>${D.val ? '' : '<p class="gh-muted gh-small">Chưa có giá bán / trọng lượng sản phẩm – nhờ quản lý nhập ở web Đóng hàng › Định mức &amp; cài đặt.</p>'}</section>`;
  }
  /* ---------------------------------------------------------- số km đầu ca / cuối ca (đồng hồ xe) */
  const kmNum = v => { const n = Number(String(v == null ? '' : v).replace(/[^\d.,]/g, '').replace(/\./g, '').replace(',', '.')); return isFinite(n) ? n : NaN; };
  const kmHas = v => v !== '' && v != null;
  function kmCard() {
    const K = (st.data && st.data.km) || {};
    const di = kmHas(K.start) && kmHas(K.end) ? Number(K.end) - Number(K.start) : null;
    const P = st.kmPend || {};
    const line = (k, lab) => {
      const pend = P[k] || {}, ph = pend.ref || K[k + 'Photo'];
      return `<div class="gh-km-blk"><div class="gh-km-row"><span>${lab}${K[k + 'At'] ? `<small class="gh-muted"> · đã lưu ${esc(String(K[k + 'At']).slice(11, 16))}</small>` : ''}</span>
        <input class="gh-input" data-km="${k}" inputmode="numeric" placeholder="số km trên đồng hồ" value="${pend.val != null ? esc(fmt(pend.val)) : kmHas(K[k]) ? esc(fmt(K[k])) : ''}">
        <button class="gh-btn ${kmHas(K[k]) && !pend.ref && pend.val == null ? '' : 'primary'}" data-kmsave="${k}" ${pend.busy ? 'disabled' : ''}>${kmHas(K[k]) && !pend.ref && pend.val == null ? 'Sửa' : 'Lưu'}</button></div>
        <div class="gh-km-ph"><label class="gh-btn sm gh-file">📷 ${ph ? 'Chụp lại đồng hồ' : 'Chụp đồng hồ – tự đọc số'}<input type="file" accept="image/*" capture="environment" data-kmpick="${k}"></label>
          ${ph ? `<img class="gh-km-img" data-kmref="${esc(ph)}" alt="Ảnh đồng hồ km ${lab}">` : ''}
          ${pend.msg ? `<span class="gh-small ${pend.err ? 'gh-red' : 'gh-muted'}">${esc(pend.msg)}</span>` : ''}</div>
        ${(pend.alts || []).length && pend.val != null ? `<div class="gh-km-alt"><span class="gh-small gh-muted">Không đúng? Bấm số đúng:</span>${pend.alts.map(n => `<button class="gh-btn sm" data-kmalt="${k}" data-n="${n}">${esc(fmt(n))}</button>`).join('')}</div>` : ''}</div>`;
    };
    return `<section class="gh-card gh-km" id="gh-km"><h3>🚗 Số km ca giao</h3>
      <p class="gh-muted gh-small">Chụp đồng hồ xe lúc <b>bắt đầu</b> và lúc <b>kết thúc</b> ca giao – trang tự đọc số km (kiểm tra lại số rồi bấm <b>Lưu</b>), hoặc gõ tay. Kho tính km đi được trong ca.</p>
      ${line('start', 'Km đầu ca')}${line('end', 'Km cuối ca')}
      ${di != null ? `<p class="gh-km-sum">${di >= 0 ? `Km đi trong ca: <b>${esc(fmt(di))} km</b>` : '<span class="gh-red">⚠ Km cuối ca nhỏ hơn km đầu ca – kiểm tra lại số đã nhập</span>'}</p>` : ''}
    </section>`;
  }
  function bindKm() {
    const box = $('#gh-km');
    if (!box) return;
    $$('[data-kmsave]', box).forEach(b => b.onclick = async () => {
      const k = b.dataset.kmsave, inp = $(`[data-km="${k}"]`, box), v = kmNum(inp.value);
      if (!inp.value.trim() || isNaN(v) || v < 0 || v > 9999999) { toast('Nhập số km trên đồng hồ xe (chỉ số, ví dụ 12345)', true); inp.focus(); return; }
      const K = (st.data && st.data.km) || {};
      if (k === 'end' && kmHas(K.start) && v < Number(K.start) && !confirm(`Km cuối ca (${fmt(v)}) nhỏ hơn km đầu ca (${fmt(K.start)}). Vẫn lưu?`)) return;
      const pend = (st.kmPend || {})[k] || {};
      enqueue('km', Object.assign({ date: st.date, [k]: v }, pend.ref ? { [k + 'Photo']: pend.ref } : {}));
      st.data.km = Object.assign({}, K, { [k]: v, [k + 'At']: nowStr() }, pend.ref ? { [k + 'Photo']: pend.ref } : {});
      if (st.kmPend) delete st.kmPend[k];
      toast(k === 'start' ? 'Đã lưu km đầu ca' : 'Đã lưu km cuối ca');
      const sc = $('.gh-shift'); if (sc) sc.outerHTML = shiftCard();
      const el = $('#gh-km'); if (el) { el.outerHTML = kmCard(); bindKm(); }
    });
    $$('[data-km]', box).forEach(i => i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $(`[data-kmsave="${i.dataset.km}"]`, box).click(); } });
    $$('[data-km]', box).forEach(i => i.oninput = () => { const p = (st.kmPend || {})[i.dataset.km]; if (p) p.val = null; });
    $$('[data-kmalt]', box).forEach(b => b.onclick = () => {
      const k = b.dataset.kmalt, p = (st.kmPend || {})[k]; if (!p) return;
      const n = Number(b.dataset.n); p.alts = [p.val].concat((p.alts || []).filter(x => x !== n)).filter(x => x != null).slice(0, 3); p.val = n;
      p.msg = `Đã chọn ${fmt(n)} km – kiểm tra rồi bấm Lưu`; p.err = false; redrawKm();
    });
    $$('[data-kmpick]', box).forEach(i => i.onchange = () => { const f = i.files && i.files[0]; i.value = ''; if (f) kmPhoto(i.dataset.kmpick, f); });
    $$('[data-kmref]', box).forEach(img => {
      photoSrc(img.dataset.kmref).then(src => { if (src) { img.src = src; img.onclick = () => viewPhoto(src); } else img.remove(); });
    });
  }
  function redrawKm() { const el = $('#gh-km'); if (el) { el.outerHTML = kmCard(); bindKm(); } }
  // chụp đồng hồ: gửi ảnh (lưu kèm số km để kho đối chiếu) và đọc số trên ảnh ngay trên điện thoại
  async function kmPhoto(k, file) {
    st.kmPend = st.kmPend || {};
    const p = st.kmPend[k] = { busy: true, msg: 'Đang đọc số trên ảnh…' };
    redrawKm();
    const K = (st.data && st.data.km) || {};
    const [res, ref] = await Promise.all([
      ocrKm(file, k === 'end' && kmHas(K.start) ? Number(K.start) : null).catch(e => { console.warn('ocr', e); return null; }),
      compress(file, 'Đồng hồ km ' + (k === 'start' ? 'đầu ca' : 'cuối ca')).then(d => call('POST', 'kmphoto', { date: st.date, which: k, data: d })).then(r => r && r.ref).catch(e => { p.upErr = e.message; return null; }),
    ]);
    if (st.kmPend[k] !== p) return;
    p.busy = false; p.ref = ref || null;
    const num = res ? res.best : null;
    p.alts = res ? res.alts : [];
    if (num != null) { p.val = num; p.msg = `Đọc được ${fmt(num)} km – kiểm tra đúng số trên đồng hồ rồi bấm Lưu${ref ? '' : ' (ảnh chưa gửi được: ' + (p.upErr || 'lỗi mạng') + ')'}`; p.err = false; }
    else { p.msg = `Chưa đọc được số – gõ số km vào ô rồi bấm Lưu${ref ? ' (ảnh đã gửi kèm)' : ''}`; p.err = true; }
    redrawKm();
    const inp = $(`[data-km="${k}"]`); if (inp && num == null) inp.focus({ preventScroll: true });
  }
  /* đọc số km trên ảnh đồng hồ: Tesseract.js (cdn.jsdelivr.net) chỉ nhận chữ số; thử ảnh thường và ảnh đảo màu (màn LCD chữ sáng nền tối),
     chọn dãy 3–7 số hợp lý nhất (km cuối ca: lớn hơn km đầu ca, gần nhất) */
  const TESS = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
  let tessP = null;
  function loadTess() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    if (!tessP) tessP = new Promise((res, rej) => { const s = document.createElement('script'); s.src = TESS; s.onload = () => res(window.Tesseract); s.onerror = () => { tessP = null; rej(new Error('Không tải được bộ đọc số')); }; document.head.appendChild(s); });
    return tessP;
  }
  // ảnh → canvas xám, giãn tương phản; tùy chọn: cắt giữa ảnh, đảo màu, nhị phân (Otsu) + làm đậm nét (nối các vạch số 7 đoạn)
  async function ocrImage(file) {
    const url = URL.createObjectURL(file);
    try { return await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Không đọc được ảnh')); i.src = url; }); }
    finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
  }
  function ocrPrep(img, o) {
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (o.crop) { sx = sw * 0.12; sy = sh * 0.25; sw *= 0.76; sh *= 0.5; }
    const k = Math.min((o.max || 1400) / Math.max(sw, sh), o.crop ? 2 : 1);
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(sw * k)); c.height = Math.max(1, Math.round(sh * k));
    const x = c.getContext('2d'); x.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    const W = c.width, H = c.height, d = x.getImageData(0, 0, W, H), a = d.data, g = new Uint8ClampedArray(W * H);
    let lo = 255, hi = 0;
    for (let i = 0, j = 0; j < g.length; i += 4, j++) { const v = 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2]; g[j] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
    const sc = 255 / Math.max(1, hi - lo);
    for (let j = 0; j < g.length; j++) { let v = (g[j] - lo) * sc; if (o.inv) v = 255 - v; g[j] = v; }
    if (o.bin) {
      const hist = new Array(256).fill(0); for (let j = 0; j < g.length; j++) hist[g[j]]++;
      let sum = 0; for (let t = 0; t < 256; t++) sum += t * hist[t];
      let sB = 0, wB = 0, best = 0, th = 128;
      for (let t = 0; t < 256; t++) { wB += hist[t]; if (!wB) continue; const wF = g.length - wB; if (!wF) break; sB += t * hist[t]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) * (mB - mF); if (v > best) { best = v; th = t; } }
      for (let j = 0; j < g.length; j++) g[j] = g[j] > th ? 255 : 0;
      // làm đậm nét tối (lọc min theo hàng rồi theo cột): các vạch rời của số điện tử liền thành nét
      const r = Math.max(1, Math.round(Math.min(W, H) / (o.crop ? 140 : 220)));
      const tmp = new Uint8ClampedArray(g.length);
      for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) { let m = 255; for (let q = -r; q <= r; q++) { const z = xx + q; if (z >= 0 && z < W && g[y * W + z] < m) m = g[y * W + z]; } tmp[y * W + xx] = m; }
      for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) { let m = 255; for (let q = -r; q <= r; q++) { const z = y + q; if (z >= 0 && z < H && tmp[z * W + xx] < m) m = tmp[z * W + xx]; } g[y * W + xx] = m; }
      // vùng tối dính mép ảnh (khung đồng hồ, nền ngoài màn hình) → trắng, để bộ đọc chỉ thấy các chữ số
      const st = [];
      for (let xx = 0; xx < W; xx++) { st.push(xx, (H - 1) * W + xx); }
      for (let y = 0; y < H; y++) { st.push(y * W, y * W + W - 1); }
      while (st.length) { const q = st.pop(); if (g[q]) continue; g[q] = 255; const y = (q / W) | 0, xx = q - y * W; if (xx > 0) st.push(q - 1); if (xx < W - 1) st.push(q + 1); if (y > 0) st.push(q - W); if (y < H - 1) st.push(q + W); }
    }
    for (let i = 0, j = 0; j < g.length; i += 4, j++) a[i] = a[i + 1] = a[i + 2] = g[j];
    x.putImageData(d, 0, 0);
    return c;
  }
  /* Đọc số km: đồng hồ cơ (số in trên trống) và đồng hồ điện tử (số 7 đoạn trên màn LCD, chữ tối nền sáng hoặc chữ sáng nền tối).
     Nhiều lượt: ảnh gốc / đảo màu / nhị phân + làm đậm nét (cho số 7 đoạn), cả ảnh và vùng giữa ảnh; mỗi dãy số được chấm điểm
     theo độ tin cậy của bộ đọc, độ dài (km thường 4–6 số) và khoảng hợp lý (km cuối ca ≥ km đầu ca, chênh < 2000).
     Đồng hồ cơ có ô số lẻ (0,1 km) ở cuối: thêm phương án bỏ số cuối. Trả về {best, alts} (alts: các số khác để người giao bấm chọn). */
  async function ocrKm(file, after) {
    const T = await loadTess();
    const img = await ocrImage(file);
    const w = await T.createWorker('eng');
    const best = {}, seen = {};
    const add = (n, sc, pass) => {
      if (!(n >= 100) || n > 9999999) return;
      if (after != null) { if (n >= after && n - after < 2000) sc += 60; else if (n < after) sc -= 40; }
      best[n] = Math.max(best[n] == null ? -1e9 : best[n], sc); seen[n] = seen[n] || new Set(); if (pass >= 0) seen[n].add(pass);
    };
    const total = n => best[n] + 18 * Math.max(0, seen[n].size - 1); // đọc ra ở nhiều lượt thì chắc hơn
    try {
      // thứ tự lượt đọc (đã thử với đồng hồ cơ và điện tử): đọc cả dòng (psm 7) ảnh nhỏ thường / đảo màu / vùng giữa;
      // vùng giữa nhị phân + đảo màu (đồng hồ cơ chữ trắng trên ô đen); rồi các cách khác và ảnh lớn
      const passes = [{ psm: '7' }, { psm: '7', inv: true }, { psm: '7', crop: true }, { psm: '7', crop: true, bin: true, inv: true }, { psm: '7', bin: true, inv: true },
        { psm: '7', crop: true, bin: true }, { psm: '11' }, { psm: '6', crop: true }, { psm: '11', crop: true, bin: true, inv: true }, { psm: '7', max: 1100 }, { psm: '7', max: 1100, crop: true }];
      for (let pi = 0; pi < passes.length; pi++) {
        const o = Object.assign({ max: 640 }, passes[pi]);
        await w.setParameters({ tessedit_char_whitelist: '0123456789', tessedit_pageseg_mode: o.psm });
        const { data } = await w.recognize(ocrPrep(img, o));
        for (const wd of data.words || []) {
          const t = String(wd.text || '').replace(/\D/g, '');
          if (t.length < 3 || t.length > 8) continue;
          const conf = Number(wd.confidence) || 0, len = t.length;
          add(Number(t), conf + (len === 3 ? -45 : len === 4 ? 5 : len <= 6 ? 30 : len === 7 ? 10 : -10), pi);
          if (len >= 6) add(Number(t.slice(0, -1)), conf - 10, -1); // ô số lẻ 0,1 km của đồng hồ cơ (không tính là đọc trùng)
        }
        if (pi >= 3 && Object.keys(best).some(n => seen[n].size >= 3 && total(n) >= (after != null ? 170 : 120))) break;
      }
      // km thường ≥ 4 chữ số: có số ≥ 1000 thì bỏ các số 3 chữ số (vạch tốc độ 100, 120 trên mặt đồng hồ)
      if (Object.keys(best).some(n => n >= 1000)) Object.keys(best).forEach(n => { if (n < 1000) delete best[n]; });
      const list = Object.keys(best).sort((p, q) => total(q) - total(p)).map(Number);
      return list.length ? { best: list[0], alts: list.slice(1, 4) } : null;
    } finally { w.terminate(); }
  }

  function bindDays() { $$('.gh-day').forEach(b => b.onclick = () => { setDate(b.dataset.date); window.scrollTo(0, 0); }); }
  function visible(r) {
    const s = (statusOf(r) || {}).status || '';
    if (st.filter === 'todo' && s) return false;
    if (st.filter === 'ok' && s !== 'ok') return false;
    if (st.filter === 'fail' && s !== 'fail') return false;
    return !st.search || matches(st.search, [r.crm, r.cust, r.q, r.addr, r.phone, r.note].join(' '));
  }
  function drawRoutes() {
    const box = $('#gh-routes');
    box.innerHTML = st.data.routes.map(g => {
      const rows = g.rows.map((r, i) => [r, i]).filter(([r]) => visible(r));
      const done = g.rows.filter(r => (statusOf(r) || {}).status === 'ok').length;
      return `<section class="gh-route">
        <div class="gh-route-head"><div><div class="gh-route-code">${esc(g.code)}</div><div class="gh-route-name">${esc(g.name || 'Tuyến ' + g.code)}</div></div>
          <div class="gh-route-count"><b>${done}/${g.rows.length}</b><small>đã giao</small></div></div>
        ${routeDir(g) ? `<a class="gh-btn sm gh-dir-all" href="${esc(routeDir(g))}" target="_blank" rel="noopener">🧭 Chỉ đường cả tuyến (Google Maps, ${Math.min(10, g.rows.filter(r => !statusOf(r)).length)} khách chưa giao)</a>` : ''}
        <details class="gh-load"><summary>Hàng cần mang theo tuyến</summary>${qtyChips(sumQty(g.rows), 'big') || '<p class="gh-muted">Không có số lượng.</p>'}</details>
        ${rows.map(([r, i]) => stopCard(g, r, i)).join('') || '<p class="gh-muted gh-pad">Không có khách nào ở mục đang xem.</p>'}
      </section>`;
    }).join('');
    bindStops(box);
  }
  const locOf = r => (st.data.locations || {})[custKey(r)] || null;
  // Google Maps chỉ đường lần lượt các khách chưa giao của tuyến (tối đa 10 điểm: 9 điểm dừng + điểm cuối), xuất phát từ vị trí hiện tại
  function routeDir(g) {
    const pts = g.rows.filter(r => !statusOf(r)).map(r => { const l = locOf(r); return l && l.lat != null ? coordText(l) : [r.addr || r.q, r.name || r.cust].filter(Boolean).join(', '); }).filter(Boolean).slice(0, 10);
    if (!pts.length) return '';
    const dest = pts.pop();
    return 'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=' + encodeURIComponent(dest) + (pts.length ? '&waypoints=' + encodeURIComponent(pts.join('|')) : '');
  }
  const coordText = g => `${g.lat},${g.lng}`;
  // vị trí: tọa độ {lat, lng} hoặc link chia sẻ Google Maps {url} (maps.app.goo.gl/…)
  const gpsLink = g => (g.lat != null ? 'https://www.google.com/maps/search/?api=1&query=' + coordText(g) : g.url);
  const dirLink = g => (g.lat != null ? 'https://www.google.com/maps/dir/?api=1&destination=' + coordText(g) : g.url);
  const accText = g => (g && g.acc ? ` ±${Math.round(g.acc)}m` : '');
  function photoStrip(refs, removable) {
    return refs && refs.length ? `<div class="gh-photos">${refs.map((p, n) => `<span class="gh-ph"><img data-ref="${esc(p)}" alt="Ảnh giao hàng ${n + 1}">${removable ? `<button class="gh-ph-x" data-rm="${n}" aria-label="Bỏ ảnh">✕</button>` : ''}</span>`).join('')}</div>` : '';
  }
  function stopCard(g, r, i) {
    const key = custKey(r), s = statusOf(r), loc = locOf(r);
    const status = s ? (s.status === 'ok' ? `<span class="gh-badge ok">✓ Đã giao ${esc((s.at || '').slice(11, 16))}</span>`
      : `<span class="gh-badge bad">✗ Không giao được${s.note ? ': ' + esc(s.note) : ''}</span>`) : '';
    const pay = r.pay ? `<span class="gh-badge ${/chua|no/.test(noAccent(r.pay)) ? 'warn' : 'info'}">${esc(r.pay)}</span>` : '';
    const addr = r.addr || r.q;
    const panel = st.panel && st.panel.key === key ? st.panel : null;
    let actions;
    if (panel && panel.mode === 'loc') actions = locPanel(key, loc);
    else if (panel) actions = confirmPanel(key, panel, loc);
    else if (s) actions = `${photoStrip(s.photos)}${s.gps ? `<a class="gh-link gh-small" href="${gpsLink(s.gps)}" target="_blank" rel="noopener">📍 Vị trí lúc giao${accText(s.gps)}</a>` : ''}
      <div class="gh-actions"><label class="gh-btn gh-file">📷 Thêm ảnh<input type="file" accept="image/*" capture="environment" multiple data-add="${esc(key)}"></label>
      <button class="gh-btn" data-act="undo" data-key="${esc(key)}">↺ Hoàn tác</button></div>`;
    else actions = `<div class="gh-actions"><button class="gh-btn ok" data-act="ok" data-key="${esc(key)}">✓ Đã giao</button><button class="gh-btn" data-act="fail" data-key="${esc(key)}">✗ Không giao được</button></div>`;
    return `<article class="gh-stop ${s ? 'is-' + s.status : ''}" data-stop="${esc(key)}">
      <div class="gh-stop-top"><span class="gh-stt">${i + 1}</span><div class="gh-stop-name"><b>${esc(r.name || r.cust)}</b>
        <div class="gh-codes">${r.crm ? `CRM <b>${esc(r.crm)}</b>` : ''}${r.code ? ` · ${esc(r.code)}` : ''}${r.q ? ` · ${esc(r.q)}` : ''}</div></div></div>
      ${addr ? `<a class="gh-link gh-addr" href="${esc(loc ? gpsLink(loc) : mapUrl(r))}" target="_blank" rel="noopener">📍 ${esc(addr)}</a>` : ''}
      <div class="gh-locline">${loc ? `<span class="gh-badge info">📌 Đã lưu vị trí khách</span>
        <a class="gh-link" href="${esc(dirLink(loc))}" target="_blank" rel="noopener">🧭 Chỉ đường</a>` : ''}
        ${panel ? '' : `<button class="gh-linkbtn" data-act="loc" data-key="${esc(key)}">${loc ? 'Sửa vị trí' : '📌 Lưu vị trí khách'}</button>`}</div>
      ${r.phone ? `<div class="gh-phones">${phoneLinks(r.phone)}</div>` : ''}
      ${r.note ? `<div class="gh-note">📝 ${esc(r.note)}</div>` : ''}
      ${qtyChips(r.qty)}
      ${status || pay ? `<div class="gh-badges">${status}${pay}</div>` : ''}
      ${actions}
    </article>`;
  }
  function gpsLine(p) {
    if (p.gpsState === 'wait') return '<span class="gh-muted">📍 Đang lấy vị trí…</span>';
    if (p.gps) return `<span>📍 Đã có vị trí${accText(p.gps)} · <a class="gh-link" href="${gpsLink(p.gps)}" target="_blank" rel="noopener">xem</a></span>`;
    return `<span class="gh-red">📍 ${esc(p.gpsErr || 'Chưa có vị trí')}</span>`;
  }
  // Trang trên claude.ai không được đọc định vị điện thoại: mở Google Maps tại địa chỉ khách → Chia sẻ → Sao chép đường liên kết
  // → quay lại dán (nhận cả link maps.app.goo.gl lẫn tọa độ) – web tự lưu
  // vị trí vừa lấy (GPS điện thoại): xem trên bản đồ Google Maps trước khi lưu
  function pickBox(key, g) {
    const far = g.acc && g.acc > 50;
    return `<div class="gh-mapbox">
      ${GAS ? `<iframe class="gh-map" src="https://maps.google.com/maps?q=${esc(coordText(g))}&z=18&output=embed" loading="lazy" title="Bản đồ vị trí khách"></iframe>` : ''}
      <div class="gh-small">📍 ${esc(coordText(g))}${accText(g)} · <a class="gh-link" href="${esc(gpsLink(g))}" target="_blank" rel="noopener">xem / chỉnh trên Google Maps</a></div>
      ${far ? `<div class="gh-red gh-small">Sai số lớn (±${Math.round(g.acc)}m) – ra chỗ thoáng, đợi vài giây rồi bấm Lấy lại; hoặc mở Google Maps chạm đúng cửa hàng rồi sao chép link.</div>` : ''}
      <div class="gh-actions"><button class="gh-btn ok" data-act="loc-pick-save" data-key="${esc(key)}">✓ Lưu vị trí này</button></div>
    </div>`;
  }
  function coordBox(p, r) {
    const href = p.pick ? gpsLink(p.pick) : mapUrl(r || {});
    return `<div class="gh-coordbox">
      <div class="gh-panel-sub">Hoặc chọn trên Google Maps:</div>
      <a class="gh-btn" href="${esc(href)}" target="_blank" rel="noopener">🗺 Mở Google Maps${p.pick ? ' tại vị trí vừa lấy' : ' tìm địa chỉ khách'}</a>
      <ol class="gh-steps"><li>Chạm giữ vào đúng cửa hàng của khách (thả ghim đỏ)</li><li>Bấm <b>Chia sẻ</b> → <b>Sao chép</b> (Sao chép đường liên kết)</li><li>Quay lại đây – web tự nhận vị trí vừa sao chép, hoặc bấm <b>📋 Dán</b></li></ol>
      <div class="gh-paste"><input class="gh-input" data-coords autocomplete="off" placeholder="Dán link / tọa độ Google Maps" value="${esc(p.coords || '')}">
        <button class="gh-btn" data-act="loc-paste" data-key="${esc(r ? custKey(r) : p.key)}">📋 Dán</button></div>
      ${p.clip ? `<div class="gh-small gh-ok-text">Đã nhận vị trí vừa sao chép từ Google Maps – bấm <b>Lưu</b> bên dưới.</div>` : ''}
    </div>`;
  }
  function confirmPanel(key, p, loc) {
    const ok = p.mode === 'ok';
    return `<div class="gh-panel ${ok ? 'ok' : 'bad'}">
      <div class="gh-panel-title">${ok ? 'Xác nhận đã giao' : 'Không giao được'}</div>
      ${photoStrip(p.photos, true)}
      <label class="gh-btn gh-file">📷 ${p.photos.length ? 'Chụp thêm ảnh' : (ok ? 'Chụp ảnh giao hàng' : 'Chụp ảnh (nếu có)')}<input type="file" accept="image/*" capture="environment" multiple data-pick="${esc(key)}"></label>
      ${p.uploading ? '<div class="gh-muted">Đang gửi ảnh…</div>' : ''}
      ${st.gpsBlocked && !p.gps ? '' : `<div class="gh-gps">${gpsLine(p)} <button class="gh-linkbtn" data-act="gps" data-key="${esc(key)}">↻ Lấy lại</button></div>`}
      ${ok && p.gps && !loc ? `<label class="gh-check"><input type="checkbox" data-savloc ${p.saveLoc ? 'checked' : ''}> Lưu vị trí này làm vị trí của khách (lần sau chỉ đường thẳng tới đây)</label>` : ''}
      ${ok ? '' : `<div class="gh-reasons">${FAIL_REASONS.map(x => `<button class="gh-chip ${p.note === x ? 'on' : ''}" data-reason="${esc(x)}">${esc(x)}</button>`).join('')}</div>`}
      <input class="gh-input" data-note placeholder="${ok ? 'Ghi chú (không bắt buộc)…' : 'Lý do khác / ghi chú…'}" maxlength="200" value="${esc(p.note)}">
      <div class="gh-actions"><button class="gh-btn ${ok ? 'ok' : 'danger'}" data-act="save" data-key="${esc(key)}" ${p.uploading ? 'disabled' : ''}>${ok ? '✓ Xác nhận đã giao' : 'Xác nhận không giao được'}</button>
      <button class="gh-btn" data-act="cancel" data-key="${esc(key)}">Hủy</button></div>
    </div>`;
  }
  function locPanel(key, loc) {
    const p = st.panel;
    return `<div class="gh-panel">
      <div class="gh-panel-title">📌 Vị trí của khách</div>
      <p class="gh-muted gh-small">Làm 1 lần cho mỗi khách – lần sau bấm địa chỉ hoặc 🧭 Chỉ đường là tới đúng chỗ.</p>
      ${st.gpsBlocked ? '' : `<button class="gh-btn primary big" data-act="loc-gps" data-key="${esc(key)}">📍 ${p.pick ? 'Lấy lại vị trí hiện tại' : 'Lấy vị trí hiện tại (đang đứng tại khách)'}</button>`}
      ${p.gpsState === 'wait' ? '<div class="gh-muted">Đang lấy vị trí… (đứng yên vài giây, ra chỗ thoáng để chính xác hơn)</div>' : p.gpsErr ? `<div class="gh-red gh-small">${esc(p.gpsErr)}</div>` : ''}
      ${p.pick ? pickBox(key, p.pick) : ''}
      ${coordBox(p, rowByKey(key))}
      <div class="gh-actions"><button class="gh-btn ok" data-act="loc-save" data-key="${esc(key)}">Lưu</button>
      ${loc ? `<button class="gh-btn" data-act="loc-clear" data-key="${esc(key)}">Xóa vị trí</button>` : ''}
      <button class="gh-btn" data-act="cancel" data-key="${esc(key)}">Hủy</button></div>
    </div>`;
  }
  function bindStops(box) {
    $$('[data-act]', box).forEach(b => b.onclick = () => act(b.dataset.key, b.dataset.act, b));
    $$('[data-reason]', box).forEach(b => b.onclick = () => { if (!st.panel) return; st.panel.note = b.dataset.reason; redraw(); });
    $$('[data-note]', box).forEach(inp => inp.oninput = () => { if (st.panel) st.panel.note = inp.value; });
    $$('[data-coords]', box).forEach(inp => inp.oninput = e => {
      const p = st.panel;
      if (!p) return;
      p.coords = inp.value;
      const g = parseLoc(inp.value);
      // tự nhận khi dán (hoặc đã có link / tọa độ đầy đủ), không nhận khi đang gõ dở
      if (!g || !(e.inputType === 'insertFromPaste' || g.url || /\d\.\d{4,}\D+-?\d{1,3}\.\d{4,}/.test(inp.value))) return;
      if (p.mode === 'loc') saveLocation(p.key, g); // dán xong là lưu luôn
      else { p.gps = g; p.gpsErr = ''; toast('Đã nhận tọa độ'); redraw(); }
    });
    $$('[data-savloc]', box).forEach(cb => cb.onchange = () => { if (st.panel) st.panel.saveLoc = cb.checked; });
    $$('[data-rm]', box).forEach(b => b.onclick = () => { if (!st.panel) return; st.panel.photos.splice(+b.dataset.rm, 1); redraw(); });
    $$('input[data-pick]', box).forEach(inp => inp.onchange = () => pickPhotos(inp.dataset.pick, inp.files));
    $$('input[data-add]', box).forEach(inp => inp.onchange = () => addPhotos(inp.dataset.add, inp.files));
    $$('img[data-ref]', box).forEach(img => {
      photoSrc(img.dataset.ref).then(src => { if (src) img.src = src; else img.alt = GAS && !/^g:/.test(img.dataset.ref) ? '(ảnh xem ở web kho)' : '(không tải được ảnh)'; });
      img.onclick = () => { if (img.src) viewPhoto(img.src); };
    });
  }
  function redraw() { const y = window.scrollY; drawRoutes(); window.scrollTo(0, y); }
  // đang sửa vị trí khách, quay lại từ Google Maps: thử đọc link vừa sao chép (trình duyệt cho phép thì tự điền, chờ bấm Lưu)
  document.addEventListener('visibilitychange', async () => {
    const p = st.panel;
    if (document.hidden || !p || p.mode !== 'loc' || !navigator.clipboard || !navigator.clipboard.readText) return;
    let t = '';
    try { t = (await navigator.clipboard.readText()).trim(); } catch (e) { return; }
    if (!t || t === p.coords || t === p.clipSeen || !parseLoc(t) || st.panel !== p) return;
    p.clipSeen = t; p.coords = t; p.clip = true; redraw();
  });
  function rowByKey(key) { for (const g of st.data.routes) { const r = g.rows.find(x => custKey(x) === key); if (r) return r; } return null; }

  async function act(key, action, btn) {
    const p = st.panel && st.panel.key === key ? st.panel : null;
    if (action === 'ok' || action === 'fail') {
      st.panel = { key, mode: action, photos: [], note: '', gps: null, gpsState: '', gpsErr: '', saveLoc: true };
      const fix = trk.on && trk.fix && Date.now() - trk.fix.ts < 120000 ? trk.fix : null; // đang chia sẻ hành trình: dùng vị trí vừa nhận
      if (fix) st.panel.gps = { lat: fix.lat, lng: fix.lng, acc: fix.acc };
      redraw(); if (!fix && !st.gpsBlocked) fetchGps(st.panel); // định vị lúc giao: chỉ lấy khi điện thoại cho phép, không bắt buộc
      return;
    }
    if (action === 'loc') {
      st.panel = { key, mode: 'loc', coords: '', gpsState: '', gpsErr: '' }; redraw();
      const inp = $(`[data-stop="${CSS.escape(key)}"] [data-coords]`); if (inp) inp.focus({ preventScroll: true });
      return;
    }
    if (action === 'cancel') { st.panel = null; redraw(); return; }
    if (action === 'gps' && p) { fetchGps(p); return; }
    if (action === 'loc-gps' && p) {
      p.gpsState = 'wait'; p.gpsErr = ''; redraw();
      try { p.pick = await getGps(); } catch (e) { p.gpsErr = e.message; }
      p.gpsState = '';
      if (st.panel === p) redraw();
      return;
    }
    if (action === 'loc-pick-save' && p && p.pick) { await saveLocation(key, p.pick); return; }
    if (action === 'loc-paste' && p) {
      let t = '';
      try { t = await navigator.clipboard.readText(); } catch (e) { t = ''; }
      const g = parseLoc(t);
      if (!g) { toast('Chưa có link Google Maps trong bộ nhớ. Trong Google Maps bấm Chia sẻ → Sao chép, hoặc chạm giữ vào ô rồi chọn Dán.', true); const inp = $(`[data-stop="${CSS.escape(key)}"] [data-coords]`); if (inp) inp.focus(); return; }
      p.coords = t.trim(); await saveLocation(key, g); return;
    }
    if (action === 'loc-save' && p) {
      const g = parseLoc(p.coords);
      if (!g) { toast('Chưa nhận ra vị trí. Trong Google Maps bấm Chia sẻ → Sao chép đường liên kết rồi dán vào ô.', true); return; }
      await saveLocation(key, g); return;
    }
    if (action === 'loc-clear' && p) {
      enqueue('location', { date: st.date, key, clear: true });
      const m = Object.assign({}, st.data.locations); delete m[key]; st.data.locations = m; st.panel = null; toast('Đã xóa vị trí khách'); redraw();
      return;
    }
    if (action === 'save' && p) {
      if (p.mode === 'fail' && !p.note.trim()) { toast('Chọn hoặc ghi lý do không giao được', true); return; }
      if (p.mode === 'ok' && !p.photos.length && !(await confirmNoPhoto())) return;
      btn.disabled = true;
      const ok = await submit(key, { status: p.mode, note: p.note.trim(), photos: p.photos, gps: p.gps });
      if (!ok) { btn.disabled = false; return; }
      if (p.mode === 'ok' && p.saveLoc && p.gps && !locOf(rowByKey(key) || {}) && (!p.gps.acc || p.gps.acc <= 150)) await saveLocation(key, p.gps, true);
      st.panel = null;
      toast(p.mode === 'ok' ? 'Đã ghi: đã giao' : 'Đã ghi: không giao được');
      keepDraw();
      return;
    }
    if (action === 'undo') {
      btn.disabled = true;
      if (await submit(key, { status: '' })) { toast('Đã hoàn tác'); keepDraw(); } else btn.disabled = false;
    }
  }
  function keepDraw() { const y = window.scrollY; draw(); window.scrollTo(0, y); }
  // Không có nút confirm() trong trang online: hỏi bằng ô nhỏ ngay trong trang
  function confirmNoPhoto() {
    return new Promise(resolve => {
      const el = document.createElement('div');
      el.className = 'gh-dialog';
      el.innerHTML = `<div class="gh-dialog-box"><p>Chưa có ảnh giao hàng. Vẫn xác nhận đã giao?</p>
        <div class="gh-actions"><button class="gh-btn" data-no>Quay lại chụp ảnh</button><button class="gh-btn ok" data-yes>Vẫn xác nhận</button></div></div>`;
      st.root.appendChild(el);
      const done = v => { el.remove(); resolve(v); };
      el.querySelector('[data-no]').onclick = () => done(false);
      el.querySelector('[data-yes]').onclick = () => done(true);
    });
  }
  async function submit(key, rec) {
    const date = st.date;
    enqueue('deliver', Object.assign({ date, key }, rec)); // hiện ngay trên màn hình, gửi ngầm (mất mạng tự gửi lại)
    const m = Object.assign({}, st.data.deliveries);
    if (rec.status) m[key] = { status: rec.status, note: rec.note || '', at: nowStr(), photos: rec.photos || [], gps: rec.gps || null }; else delete m[key];
    st.data.deliveries = m;
    const day = st.days.find(x => x.date === date);
    if (day) day.done = Object.values(m).filter(x => x.status === 'ok').length;
    return true;
  }
  async function saveLocation(key, g, quiet) {
    enqueue('location', Object.assign({ date: st.date, key }, g));
    st.data.locations = Object.assign({}, st.data.locations, { [key]: Object.assign({ at: nowStr() }, g) });
    if (st.panel && st.panel.mode === 'loc' && st.panel.key === key) st.panel = null;
    toast('Đã lưu vị trí khách' + (quiet ? '' : accText(g)));
    if (!quiet) redraw();
  }
  async function fetchGps(p) {
    p.gpsState = 'wait'; p.gpsErr = ''; redraw();
    try { p.gps = await getGps(); } catch (e) { p.gpsErr = e.message; }
    p.gpsState = '';
    if (st.panel === p) redraw();
  }
  // Định vị tự động: chỉ chạy được khi trình duyệt cho phép (bản chạy máy qua https). Trang trên claude.ai bị chặn –
  // lần đầu bị từ chối thì nhớ lại (st.gpsBlocked) để hiện ngay cách dán tọa độ từ Google Maps.
  function getGps() {
    const blocked = msg => { st.gpsBlocked = true; store('gpsBlocked', true); return new Error(msg); };
    return new Promise((resolve, reject) => {
      if (!window.isSecureContext) return reject(blocked('Trang này không đọc được định vị – lấy tọa độ ở Google Maps rồi dán vào'));
      if (!navigator.geolocation) return reject(blocked('Điện thoại / trình duyệt không hỗ trợ định vị – lấy tọa độ ở Google Maps rồi dán vào'));
      navigator.geolocation.getCurrentPosition(
        pos => { st.gpsBlocked = false; store('gpsBlocked', null); resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy }); },
        e => reject(e.code === 1 ? blocked(ONLINE ? 'Trang trên claude.ai không được đọc định vị điện thoại – lấy tọa độ ở Google Maps rồi dán vào'
          : 'Chưa cho phép định vị – bật quyền Vị trí cho trình duyệt, hoặc lấy tọa độ ở Google Maps rồi dán vào')
          : new Error(e.code === 3 ? 'Lấy vị trí quá lâu – thử lại, hoặc dán tọa độ từ Google Maps' : 'Không lấy được vị trí – dán tọa độ từ Google Maps')),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
    });
  }
  // vị trí dán vào: tọa độ (kể cả trong link dài) hoặc link chia sẻ Google Maps (maps.app.goo.gl, goo.gl/maps, google.com/maps)
  const mapsLink = s => (String(s || '').match(/https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps|(?:www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)[^\s"'<>]*/i) || [''])[0];
  function parseLoc(s) {
    const g = parseCoords(s);
    if (g) return g;
    const url = mapsLink(s);
    return url ? { url } : null;
  }
  // "10.88, 106.59", link Google Maps (…!3d10.88!4d106.59…, …@10.88,106.59…, …?q=10.88,106.59)
  function parseCoords(s) {
    const t = String(s || '');
    const pats = [/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/, /[?&](?:q|query|destination|ll)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i, /@(-?\d+\.\d+),(-?\d+\.\d+)/, /(-?\d{1,2}\.\d{2,})\s*[,; ]\s*(-?\d{1,3}\.\d{2,})/];
    for (const re of pats) {
      const m = t.match(re);
      if (m) { const lat = +m[1], lng = +m[2]; if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng, acc: null }; }
    }
    return null;
  }

  /* ---------------------------------------------------------- chia sẻ hành trình */
  // Bật chia sẻ: trong lúc web mở, điện thoại gửi vị trí theo thời gian thực (watchPosition) – kho xem đường đi ở mục Hành trình.
  // Ghi 1 điểm khi đi được ≥ 25 m (cách điểm trước ≥ 20 giây) hoặc đứng yên mỗi 5 phút; gửi về mỗi phút.
  // Trang trên claude.ai không đọc được định vị: gửi link "Chia sẻ vị trí" của Google Maps – kho bấm là thấy xe đang ở đâu.
  const trk = { on: false, date: '', watch: null, buf: [], last: null, fix: null, err: '', wait: false, timer: null, lock: null, sending: false, live: false, info: null };
  const secOf = (date, ts) => Math.round((ts - new Date(date + 'T00:00:00').getTime()) / 1000);
  const hm = sec => `${z(Math.floor(sec / 3600) % 24)}:${z(Math.floor(sec / 60) % 60)}`;
  function meters(a, b) {
    const R = 6371000, r = x => x * Math.PI / 180;
    const dLat = r(b[1] - a[1]), dLng = r(b[2] - a[2]);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a[1])) * Math.cos(r(b[1])) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function trkStart(resume) {
    trk.err = '';
    if (!window.isSecureContext || !navigator.geolocation) {
      st.gpsBlocked = true; store('gpsBlocked', true);
      return drawTrk(); // thẻ đã hướng dẫn gửi link Chia sẻ vị trí của Google Maps
    }
    trk.on = true; trk.date = isoDate(); trk.last = null; trk.wait = true;
    store('trk', { date: trk.date });
    trk.watch = navigator.geolocation.watchPosition(onFix, onFixErr, { enableHighAccuracy: true, maximumAge: 15000, timeout: 60000 });
    clearInterval(trk.timer);
    trk.timer = setInterval(trkFlush, 60000);
    keepAwake();
    if (!resume || !(trk.info && trk.info.on)) call('POST', 'track', { date: trk.date, on: true }).then(r => { trk.info = Object.assign({}, trk.info, r); }).catch(() => {});
    drawTrk();
  }
  function onFix(pos) {
    if (!trk.on) return;
    const c = pos.coords, now = isoDate();
    if (now !== trk.date) { trkFlush(); trk.date = now; trk.last = null; store('trk', { date: now }); } // qua ngày mới
    const p = [secOf(trk.date, pos.timestamp || Date.now()), Math.round(c.latitude * 1e5) / 1e5, Math.round(c.longitude * 1e5) / 1e5, Math.round(c.accuracy || 0)];
    trk.fix = { lat: c.latitude, lng: c.longitude, acc: c.accuracy, ts: Date.now() };
    trk.wait = false; trk.err = '';
    const L = trk.last;
    if (L && c.accuracy > 150) return drawTrkStatus(); // tín hiệu yếu: bỏ qua
    if (!L || (p[0] - L[0] >= 20 && meters(L, p) >= Math.max(25, c.accuracy || 0)) || p[0] - L[0] >= 300 || p[0] < L[0]) {
      trk.buf.push(p); trk.last = p;
      if (trk.buf.length >= 30) trkFlush();
    }
    drawTrkStatus();
  }
  function onFixErr(e) {
    if (e.code === 1) {
      trkStop(true);
      st.gpsBlocked = true; store('gpsBlocked', true);
      trk.err = ONLINE ? '' : 'Chưa cho phép định vị – bật quyền Vị trí cho trình duyệt rồi bấm Thử bật GPS lại, hoặc gửi link Chia sẻ vị trí của Google Maps.';
      return drawTrk();
    }
    trk.wait = true; drawTrkStatus(); // mất tín hiệu GPS tạm thời: vẫn chờ
  }
  async function trkFlush(extra) {
    if (trk.sending || !st.token || (!trk.buf.length && !extra)) return;
    const pts = trk.buf.splice(0), date = trk.date || isoDate();
    trk.sending = true;
    try {
      const r = await call('POST', 'track', Object.assign({ date, pts }, extra));
      trk.info = Object.assign({}, trk.info, r, { last: pts[pts.length - 1] || (trk.info || {}).last });
      trk.err = '';
    } catch (e) {
      if (pts.length) trk.buf = pts.concat(trk.buf).slice(-1500); // giữ lại gửi lần sau
      if (e.status === 401) { trk.sending = false; return logout(e.message); }
      trk.err = 'Chưa gửi được vị trí (mất mạng?) – web sẽ tự gửi lại.';
    } finally { trk.sending = false; }
    drawTrkStatus();
  }
  // tắt chia sẻ (đăng xuất / thoát / bấm Dừng): gửi nốt các điểm còn lại
  function trkStop(keepFlag) {
    if (!trk.on) return;
    trk.on = false;
    if (trk.watch != null) navigator.geolocation.clearWatch(trk.watch);
    trk.watch = null; clearInterval(trk.timer); trk.timer = null;
    if (trk.lock) { trk.lock.release().catch(() => {}); trk.lock = null; }
    if (!keepFlag) store('trk', null);
    const pts = trk.buf.splice(0);
    if (st.token) call('POST', 'track', { date: trk.date, pts, on: false }).then(r => { trk.info = Object.assign({}, trk.info, r); drawTrkStatus(); }).catch(() => {});
  }
  // giữ màn hình sáng khi đang chia sẻ (trình duyệt cho phép thì mới được)
  async function keepAwake() {
    if (!trk.on || trk.lock || document.hidden || !('wakeLock' in navigator)) return;
    try { trk.lock = await navigator.wakeLock.request('screen'); trk.lock.addEventListener('release', () => { trk.lock = null; }); } catch (e) { trk.lock = null; }
  }
  // ẩn web (mở Google Maps, nghe gọi…): điện thoại ngừng cho web đọc GPS – gửi nốt điểm đã có; mở lại: bật lại GPS, lấy vị trí ngay
  document.addEventListener('visibilitychange', () => {
    if (!trk.on) return;
    if (document.hidden) { trk.hiddenAt = Date.now(); trkFlush(); return; }
    keepAwake();
    const gap = trk.hiddenAt ? Date.now() - trk.hiddenAt : 0; trk.hiddenAt = 0;
    if (trk.watch != null) navigator.geolocation.clearWatch(trk.watch);
    trk.watch = navigator.geolocation.watchPosition(onFix, onFixErr, { enableHighAccuracy: true, maximumAge: 15000, timeout: 60000 });
    navigator.geolocation.getCurrentPosition(pos => { trk.last = null; onFix(pos); trkFlush(); }, () => {}, { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 });
    if (gap > 60000) { trk.gapMin = Math.round(gap / 60000); drawTrk(); }
  });
  window.addEventListener('pagehide', () => { if (trk.on) trkFlush(); });

  function trkStatusText() {
    const I = trk.info || {}, n = Math.max(I.n || 0, 0) + trk.buf.length;
    if (trk.on) {
      if (trk.wait && !trk.fix) return 'Đang bật GPS, chờ vị trí…';
      const at = trk.fix ? `${z(new Date(trk.fix.ts).getHours())}:${z(new Date(trk.fix.ts).getMinutes())}` : '';
      return `Đang chia sẻ · ${n} điểm${at ? ' · vị trí lúc ' + at : ''}${trk.buf.length ? ` · ${trk.buf.length} điểm chờ gửi` : ''}${trk.wait ? ' · đang chờ tín hiệu GPS' : ''}`;
    }
    return n ? `Đang tắt · hôm nay đã ghi ${n} điểm${I.last ? ', lần cuối ' + hm(I.last[0]) : ''}` : 'Đang tắt';
  }
  function trkCard() {
    if (st.date !== isoDate()) return '';
    const I = trk.info || {};
    const steps = `<ol class="gh-steps"><li>Mở app <b>Google Maps</b> → bấm <b>ảnh đại diện</b> (góc trên bên phải) → <b>Chia sẻ vị trí</b></li>
      <li>Chọn thời gian <b>Cho đến khi bạn tắt</b> → chọn <b>Sao chép</b> (hoặc Chia sẻ qua đường liên kết)</li><li>Quay lại đây, dán link vào ô dưới – web tự gửi cho kho</li></ol>`;
    return `<section class="gh-card gh-trk ${trk.on ? 'on' : ''}" id="gh-trk">
      <div class="gh-trk-head"><h3>🛰 Chia sẻ hành trình</h3><span class="gh-trk-st" id="gh-trk-st">${esc(trkStatusText())}</span></div>
      ${I.gps && !trk.on ? `<a class="gh-btn primary big" href="${esc(I.gps)}" target="_blank" rel="noopener">🛰 Mở GPS An Tâm (đọc GPS điện thoại)</a>
        <p class="gh-muted gh-small">Trang GPS riêng của bạn: bấm <b>▶ Bật GPS</b>, điện thoại hỏi quyền <b>Vị trí</b> → <b>Cho phép</b>. Để trang đó mở trong lúc đi giao
        (màn hình sáng) – kho thấy đường đi của bạn. Vẫn bấm <b>Đã giao</b> ở trang này như bình thường.</p>` : ''}
      ${trk.on ? `<button class="gh-btn danger" data-trk="stop">■ Dừng chia sẻ</button>
        <p class="gh-muted gh-small">Ẩn web để dùng <b>Google Maps</b> chỉ đường vẫn được. Lúc web bị ẩn, điện thoại không cho web đọc GPS; mở lại web là hành trình <b>tự nối tiếp</b>.
        ${I.live ? 'Kho vẫn thấy bạn liên tục qua link Chia sẻ vị trí Google Maps đã gửi.' : 'Để kho <b>thấy bạn liên tục cả lúc ẩn web</b>: gửi link <b>Chia sẻ vị trí</b> của Google Maps (làm 1 lần mỗi ngày, bấm dòng 🔗 bên dưới).'}</p>
        ${trk.gapMin ? `<p class="gh-small gh-muted">↻ Đã nối lại hành trình sau ${trk.gapMin} phút ẩn web.</p>` : ''}`
      : st.gpsBlocked && I.gps ? ''
      : st.gpsBlocked ? `<p class="gh-muted gh-small">Trang này chưa đọc được định vị điện thoại. Gửi <b>link Chia sẻ vị trí</b> của Google Maps để kho thấy bạn đang ở đâu;
        đường đi trong ngày ghi theo thứ tự các khách bạn bấm <b>Đã giao</b>. <button class="gh-linkbtn" data-trk="start">Thử bật GPS lại</button></p>`
      : `<button class="gh-btn primary" data-trk="start">▶ Bật chia sẻ hành trình</button>
        <p class="gh-muted gh-small">Bật lúc bắt đầu đi giao, tắt khi xong – điện thoại sẽ hỏi quyền <b>Vị trí</b>, bấm <b>Cho phép</b>.</p>`}
      ${trk.err ? `<p class="gh-red gh-small" id="gh-trk-err">${esc(trk.err)}</p>` : ''}
      <div class="gh-locline">${I.live ? `<span class="gh-badge ok">🔗 Đã gửi link vị trí trực tiếp</span>
        <a class="gh-link" href="${esc(I.live)}" target="_blank" rel="noopener">xem</a>
        <button class="gh-linkbtn" data-trk="live">Đổi link</button><button class="gh-linkbtn" data-trk="unlive">Bỏ link</button>`
      : trk.live ? '' : `<button class="${trk.on ? 'gh-btn primary' : 'gh-linkbtn'}" data-trk="live">🔗 Gửi link vị trí trực tiếp Google Maps${trk.on ? ' (để kho thấy bạn cả lúc ẩn web)' : ''}</button>`}</div>
      ${trk.live ? `<div class="gh-panel"><div class="gh-panel-title">🔗 Link vị trí trực tiếp (Google Maps)</div>${steps}
        <input class="gh-input" data-live autocomplete="off" placeholder="Dán link chia sẻ vị trí (maps.app.goo.gl/…)">
        <div class="gh-actions"><button class="gh-btn ok" data-trk="live-save">Gửi cho kho</button><button class="gh-btn" data-trk="live-cancel">Hủy</button></div></div>` : ''}
    </section>`;
  }
  function drawTrk() {
    const el = $('#gh-trk');
    if (!el) return;
    el.outerHTML = trkCard();
    bindTrk();
  }
  function drawTrkStatus() {
    const el = $('#gh-trk-st');
    if (el) el.textContent = trkStatusText();
    const er = $('#gh-trk-err');
    if (er && !trk.err) er.remove(); else if (trk.err && !er && $('#gh-trk')) drawTrk();
  }
  async function sendLive(url) {
    const r = await guard(() => call('POST', 'track', { date: isoDate(), live: url }));
    if (!r) return;
    trk.info = Object.assign({}, trk.info, r); trk.live = false;
    toast(url ? 'Đã gửi link vị trí trực tiếp cho kho' : 'Đã bỏ link vị trí trực tiếp');
    drawTrk();
  }
  function bindTrk() {
    const box = $('#gh-trk');
    if (!box) return;
    $$('[data-trk]', box).forEach(b => b.onclick = () => {
      const a = b.dataset.trk;
      if (a === 'start') { st.gpsBlocked = false; store('gpsBlocked', null); trkStart(); }
      else if (a === 'stop') { trkStop(); drawTrk(); toast('Đã tắt chia sẻ hành trình'); }
      else if (a === 'live') { trk.live = true; drawTrk(); const i = $('[data-live]'); if (i) i.focus({ preventScroll: true }); }
      else if (a === 'live-cancel') { trk.live = false; drawTrk(); }
      else if (a === 'unlive') sendLive('');
      else if (a === 'live-save') {
        const url = mapsLink(($('[data-live]') || {}).value);
        if (!url) { toast('Chưa nhận ra link. Trong Google Maps bấm Chia sẻ vị trí → Sao chép rồi dán vào ô.', true); return; }
        sendLive(url);
      }
    });
    const inp = $('[data-live]', box);
    if (inp) inp.oninput = e => { const url = mapsLink(inp.value); if (url && e.inputType === 'insertFromPaste') sendLive(url); };
  }

  /* ---------------------------------------------------------- ảnh giao hàng */
  async function photoSrc(ref) {
    if (GAS) {
      if (!/^g:/.test(ref)) return '';
      if (!photoSrc.c) photoSrc.c = {};
      if (!photoSrc.c[ref]) photoSrc.c[ref] = call('GET', 'photo?ref=' + encodeURIComponent(ref)).then(r => (r && r.src) || '', () => { delete photoSrc.c[ref]; return ''; });
      return photoSrc.c[ref];
    }
    if (ONLINE) { try { return await Backend.photoUrl(ref); } catch (e) { return ''; } }
    return '/api/gh/photo?ref=' + encodeURIComponent(ref) + '&t=' + encodeURIComponent(st.token);
  }
  function viewPhoto(src) {
    const el = document.createElement('div');
    el.className = 'gh-dialog gh-viewer';
    el.innerHTML = `<img src="${esc(src)}" alt="Ảnh giao hàng"><button class="gh-btn">Đóng</button>`;
    el.onclick = () => el.remove();
    st.root.appendChild(el);
  }
  // Thu nhỏ ảnh chụp (≤1280px, JPEG) và ghi giờ chụp + khách lên góc ảnh
  async function compress(file, label) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Không đọc được ảnh ' + (file.name || ''))); i.src = url; });
      const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const fs = Math.max(14, Math.round(c.width / 40));
      ctx.font = `bold ${fs}px sans-serif`;
      const text = `${nowStr().slice(0, 16)} · ${label}`.slice(0, 80);
      const w = ctx.measureText(text).width;
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, c.height - fs * 1.8, w + fs, fs * 1.8);
      ctx.fillStyle = '#fff'; ctx.fillText(text, fs / 2, c.height - fs * 0.55);
      let q = 0.72, out = c.toDataURL('image/jpeg', q);
      while (out.length > 600000 && q > 0.35) { q -= 0.1; out = c.toDataURL('image/jpeg', q); }
      return out;
    } finally { URL.revokeObjectURL(url); }
  }
  async function uploadPhotos(key, files) {
    const r = rowByKey(key) || {};
    const label = [r.crm || r.code, r.name || r.cust].filter(Boolean).join(' ');
    const refs = [];
    for (const f of Array.from(files || []).slice(0, 6)) {
      const ref = await guard(async () => (await call('POST', 'photo', { date: st.date, key, data: await compress(f, label) })).ref);
      if (ref) refs.push(ref);
    }
    return refs;
  }
  async function pickPhotos(key, files) {
    const p = st.panel;
    if (!p || p.key !== key || !files || !files.length) return;
    p.uploading = true; redraw();
    const refs = await uploadPhotos(key, files);
    p.uploading = false;
    p.photos = p.photos.concat(refs).slice(0, 6);
    if (st.panel === p) redraw();
  }
  async function addPhotos(key, files) {
    const s = (st.data.deliveries || {})[key];
    if (!s || !files || !files.length) return;
    toast('Đang gửi ảnh…');
    const refs = await uploadPhotos(key, files);
    if (!refs.length) return;
    if (await submit(key, { status: s.status, note: s.note, photos: (s.photos || []).concat(refs).slice(0, 6), gps: s.gps })) { toast('Đã thêm ảnh'); keepDraw(); }
  }
  function nowStr() { const d = new Date(); return `${isoDate(d)} ${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`; }

  /* ---------------------------------------------------------- khởi động */
  // root: phần tử chứa web giao hàng; onExit: (bản online) quay về web kho
  async function start(root, opts = {}) {
    st.root = root; st.onExit = opts.onExit || null;
    st.gpsBlocked = !!store('gpsBlocked');
    st.exitLabel = opts.exitLabel || '← Về web kho'; st.exitInHeader = opts.exitInHeader !== false;
    document.body.classList.add('gh-mode');
    document.title = 'Giao hàng An Tâm';
    st.token = store('token') || ''; st.driver = store('driver') || null;
    outbox.list = Array.isArray(store('outbox')) ? store('outbox') : [];
    st.date = isoDate();
    if (!st.token && window.ANTAM_ACC) {
      // trang An Tâm: đã đăng nhập tài khoản chung → không đăng nhập lại
      const r = await call('POST', 'acc').catch(() => null);
      if (r) { st.token = r.token; st.driver = r.driver; store('token', st.token); store('driver', st.driver); store('nick', r.driver.nick); }
      else if (window.ANTAM_ACC.lv === 'ql' && st.onExit) return exit(); // quản lý (không phải người giao): vào phần quản lý giao hàng
    }
    if (st.token) await showMain(); else drawLogin(window.ANTAM_ACC ? 'Tài khoản ' + (window.ANTAM_ACC.label || window.ANTAM_ACC.name) + ' chưa gắn với người giao: nhập nick và PIN người giao (hoặc nhờ quản lý đặt nick người giao trùng tên đăng nhập An Tâm).' : '');
  }
  function onRemoteChange() { if (st.root && st.token && $('#gh-main') && !st.busy && !st.panel) loadDay(true); }
  return { start, onRemoteChange, stop: () => { stopTimer(); trkStop(); } };
})();

'use strict';
/* Web làm việc nội bộ – Kho Thành phẩm & Hàng hóa An Tâm.
   Mô phỏng quy trình của file Excel: Danh mục hàng, Danh mục tuyến, Sổ Nhập Xuất,
   Phiếu Nhập Xuất, Phiếu Điều chỉnh, Nhập Xuất Tồn, Thẻ kho, Kiểm kê, Bàn giao kho,
   kho NVL có thêm Kế hoạch mua hàng (KH Ngày/Tuần/Tháng).
   Web chứa 2 kho: TP (Thành phẩm - Hàng hóa) và NVL (Nguyên vật liệu), dữ liệu tách riêng từng kho. */

const S = { meta: null, dirty: false, skipDirty: false, user: '', wh: 'TP', account: null, staffToken: '', notices: [], popped: new Set() };
// Bản online (trang claude.ai, online/backend.js) không có máy chủ: không in trực tiếp, không mở link tải, không dùng #url.
const ONLINE = !!window.ANTAM_ONLINE;
// Trang xem công khai: chỉ xem số liệu chụp sẵn (online/build.py --view)
const VIEW = !!window.ANTAM_VIEW;
// Web Giao hàng An Tâm (online/build.py --giao): trang riêng cho người giao + quản lý phân tuyến, dữ liệu riêng, không có phần kho
const GIAO_APP = !!window.ANTAM_GIAO_APP;
// Bản online của web kho: link trang Giao hàng An Tâm – phân tuyến làm ở web kho rồi "Gửi sang" trang đó cho người giao
const GIAO_URL = window.ANTAM_GIAO_URL || '';
const GIAO_LINKED = ONLINE && !VIEW && !GIAO_APP && !!GIAO_URL;
// trang chung An Tâm: tài khoản giao hàng tạo / sửa ở web Đóng hàng, web Kho chỉ xem (cùng kho dữ liệu)
const DRV_RO = GIAO_APP || !!window.ANTAM_HOP;
// Trang GPS An Tâm (đọc GPS điện thoại ngoài claude.ai): quản lý link ở trang có hành trình – Giao hàng An Tâm (hoặc web kho chưa tách trang giao)
const GPS_HERE = ONLINE && !VIEW && !GIAO_LINKED;
// Google Sheet "GPS An Tâm" (trang GPS ghi vào) – trang đọc qua kết nối Google Drive của người xem (chủ trang)
const GPS_SHEET = '1icIATdG_hZxIv3MCkEJh1Gv3Bk0Uv_mCMiAO90OOF80';
const GPS_DRIVE = 'Google Drive';
const GPS_ERR = {
  server_not_connected: 'Tài khoản đang xem chưa kết nối Google Drive (claude.ai › Cài đặt › Kết nối) – GPS chỉ đọc được khi chủ trang mở mục này.',
  selection_required: 'Có nhiều kết nối Google Drive – chọn một ở hộp thoại claude.ai rồi bấm Đọc GPS ngay.',
  needs_reauth: 'Kết nối Google Drive đã hết hạn – kết nối lại ở claude.ai › Cài đặt › Kết nối.',
  not_in_manifest: 'Chưa cho phép trang dùng Google Drive – bấm Đọc GPS ngay để cho phép.',
  approval_required: 'Chưa cho phép trang dùng Google Drive – bấm Đọc GPS ngay để cho phép.',
  blocked_by_policy: 'Tổ chức đang chặn trang dùng Google Drive.',
  tool_error: 'Google Drive không mở được Sheet "GPS An Tâm" (tài khoản Google này không có quyền xem Sheet?).',
};
// Đọc Sheet GPS An Tâm (chỉ khi Sheet đổi) rồi gộp vào hành trình. ask: người dùng bấm nút → được hỏi quyền Google Drive
async function gpsPull(ask) {
  if (!GPS_HERE || gpsPull.busy) return null;
  gpsPull.busy = true;
  try {
    const mcp = await claude.use('mcp');
    if (!mcp) return (gpsPull.last = { err: 'Trang này chưa dùng được Google Drive.' });
    if (!ask) {
      const perm = await claude.use('permissions');
      const stt = perm ? await perm.state('mcp:' + GPS_DRIVE).catch(() => 'unavailable') : 'unavailable';
      if (stt !== 'granted') return (gpsPull.last = { err: stt === 'denied' ? GPS_ERR.not_in_manifest : 'Bấm Đọc GPS ngay (lần đầu claude.ai hỏi cho phép dùng Google Drive).', wait: true });
    }
    const meta = (await mcp.callTool(GPS_DRIVE, 'get_file_metadata', { fileId: GPS_SHEET, excludeContentSnippets: true }, { cache: false })).payload || {};
    if (!ask && meta.modifiedTime && meta.modifiedTime === gpsPull.mod) return (gpsPull.last = Object.assign({}, gpsPull.last, { err: '', at: Date.now() }));
    const dl = (await mcp.callTool(GPS_DRIVE, 'download_file_content', { fileId: GPS_SHEET, exportMimeType: 'text/csv' }, { cache: false })).payload || {};
    const csv = new TextDecoder().decode(Uint8Array.from(atob(String(dl.content || '')), c => c.charCodeAt(0)));
    const [head, ...rows] = tableFromText(csv.replace(/^\ufeff/, ''));
    const col = k => (head || []).indexOf(k);
    const out = rows.filter(r => r[col('ma')]).map(r => ({ tok: r[col('ma')], upd: r[col('cap_nhat')], on: r[col('bat')], diem: r[col('diem')] }));
    const res = await api('POST', '/gps/sync', { mod: meta.modifiedTime || '', rows: out });
    gpsPull.mod = meta.modifiedTime;
    return (gpsPull.last = { err: '', at: Date.now(), added: res.added, total: (gpsPull.last && gpsPull.last.total || 0) + res.added });
  } catch (e) {
    return (gpsPull.last = { err: GPS_ERR[e && e.code] || ('Chưa đọc được GPS: ' + ((e && (e.code || e.message)) || e) + ' – thử lại sau.') });
  } finally { gpsPull.busy = false; }
}
/* ---- Giao hàng trên Google (Apps Script, thư mục giao-gas): người giao vào link Google, không cần tài khoản claude.ai.
   Trang này (đang mở, kết nối Google Drive của người xem) mỗi phút: đọc giao-in.json (kết quả giao) → gộp vào dữ liệu;
   xuất tuyến / đơn / tài khoản giao hàng ra antam-out-<giờ>.json trong thư mục Drive "Giao hàng An Tâm" (chỉ khi có thay đổi). */
const GAS_HERE = GPS_HERE;
const b64text = b64 => new TextDecoder().decode(Uint8Array.from(atob(String(b64 || '')), c => c.charCodeAt(0)));
function strHash(t) { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + ':' + t.length; }
async function gasSync(ask) {
  if (!GAS_HERE || gasSync.busy) return gasSync.last;
  gasSync.busy = true;
  try {
    const cfg = await api('GET', '/gas');
    if (!cfg.folder || !cfg.inFile) return (gasSync.last = { err: 'Chưa nhập mã kết nối của trang Giao hàng trên Google.', wait: true });
    const mcp = await claude.use('mcp');
    if (!mcp) return (gasSync.last = { err: 'Trang này chưa dùng được Google Drive.' });
    if (!ask) {
      const perm = await claude.use('permissions');
      const stt = perm ? await perm.state('mcp:' + GPS_DRIVE).catch(() => 'unavailable') : 'unavailable';
      if (stt !== 'granted') return (gasSync.last = { err: stt === 'denied' ? GPS_ERR.not_in_manifest : 'Bấm "Đồng bộ ngay" (lần đầu claude.ai hỏi cho phép dùng Google Drive).', wait: true });
    }
    const tool = (name, args) => mcp.callTool(GPS_DRIVE, name, args, { cache: false }).then(r => r.payload || {});
    let n = 0, pushed = 0, pullErr = '';
    // 1) kết quả giao từ trang Google (lỗi ở bước này không chặn bước 2 gửi tuyến)
    try {
    const meta = await tool('get_file_metadata', { fileId: cfg.inFile, excludeContentSnippets: true });
    if (ask || gasSync.need || !meta.modifiedTime || meta.modifiedTime !== gasSync.mod) {
      const state = JSON.parse(b64text((await tool('download_file_content', { fileId: cfg.inFile })).content) || '{}');
      let r = await api('POST', '/gas/import', { state });
      n += r.n || 0;
      if ((r.need || []).length) {
        const bad = gasSync.bad = gasSync.bad || {};
        for (const gid of r.need.filter(g => !bad[g]).slice(0, 6)) {
          // ảnh tải không được (đã xóa / không có quyền): bỏ qua ảnh đó, không chặn cả lượt đồng bộ
          try {
            const info = (state.photos || {})[gid] || {};
            const dl = await tool('download_file_content', { fileId: gid });
            if (!dl.content) throw new Error('tệp trống');
            await api('POST', '/gas/photo', { gid, date: info.date || '', key: info.key || '', data: 'data:image/jpeg;base64,' + String(dl.content || '') });
          } catch (e) { bad[gid] = 1; console.warn('ảnh giao hàng', gid, e); }
        }
        r = await api('POST', '/gas/import', { state });
        n += r.n || 0;
      }
      gasSync.need = (r.need || []).some(g => !(gasSync.bad || {})[g]);
      gasSync.mod = meta.modifiedTime;
      if (n) await api('POST', '/gas/mark', { pull: { mod: meta.modifiedTime || '', n } });
    }
    } catch (e) { pullErr = (e && (e.message || e.code)) || String(e); console.warn('nhận kết quả giao', e); }
    // 2) tuyến, đơn, tài khoản giao hàng cho trang Google (chỉ ghi khi có thay đổi)
    const ex = await api('GET', '/gas/export');
    if (!Object.keys(ex.drivers || {}).length) throw new Error('chưa đọc được danh sách người giao – không gửi tệp trống sang Giao hàng');
    const h = strHash(JSON.stringify(Object.assign({}, ex, { at: '' })));
    if (h !== gasSync.hash) {
      const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..*/, '');
      const f = await tool('create_file', { title: 'antam-out-' + stamp + '.json', parentId: cfg.folder, textContent: JSON.stringify(ex), contentMimeType: 'application/json', disableConversionToGoogleType: true });
      // bỏ tệp cũ do trang này tạo (trang Google luôn đọc tệp mới nhất)
      if (gasSync.prev) tool('trash_file', { fileId: gasSync.prev }).catch(() => {});
      gasSync.prev = f.id || ''; gasSync.hash = h; pushed = 1;
      await api('POST', '/gas/mark', { push: { n: Object.keys(ex.days || {}).length } });
    }
    return (gasSync.last = { err: pullErr ? 'Đã gửi tuyến; chưa nhận được kết quả giao: ' + pullErr : '', at: Date.now(), n, pushed, total: ((gasSync.last && gasSync.last.total) || 0) + n });
  } catch (e) {
    return (gasSync.last = { err: GPS_ERR[e && e.code] ? GPS_ERR[e.code].replace(/GPS An Tâm|GPS/g, 'Giao hàng trên Google') : ('Chưa đồng bộ được: ' + ((e && (e.message || e.code)) || e) + ' – tự thử lại sau 1 phút.') });
  } finally { gasSync.busy = false; }
}
// có thay đổi (đơn mới, sửa phân tuyến…): đồng bộ sau vài giây
function gasSoon() {
  if (!GAS_HERE || !gasStart.on) return;
  clearTimeout(gasSoon.t);
  // đang đồng bộ dở: đợi lượt đó xong rồi đẩy tiếp ngay (không chờ lượt 8 giây sau)
  gasSoon.t = setTimeout(() => (gasSync.busy ? gasSoon() : gasSync(false).then(gasStatus)), 300);
}
function gasStart() {
  if (!GAS_HERE || gasStart.on) return;
  gasStart.on = true;
  gasSync(false).then(gasStatus);
  setInterval(() => gasSync(false).then(gasStatus), 3000); // kết quả giao trên web Google về An Tâm trong vài giây
}
function gasStatus() {
  const el = $('#gas-st'); if (!el) return;
  const L = gasSync.last;
  el.className = 'small ' + (L && L.err && !L.wait ? 'neg' : 'muted');
  el.textContent = !L ? 'Chưa đồng bộ lần nào trong lúc mở trang.' : L.err ? L.err
    : `Đồng bộ lúc ${new Date(L.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}${L.total ? ` · đã nhận ${L.total} kết quả từ lúc mở trang` : ''} – tự đồng bộ liên tục (3 giây một lần) và ngay khi có thay đổi.`;
}
async function drawGas() {
  const box = $('#g-gas'); if (!box) return;
  const g = await guard(() => api('GET', '/gas'));
  if (!g || !document.body.contains(box)) return;
  const t = s => (s ? esc(s.at || '') : 'chưa có');
  box.innerHTML = `<h3>🌐 Giao hàng trên Google – người giao không cần tài khoản claude.ai</h3>
    <p class="small" style="margin-top:0">Người giao mở <b>link trang Giao hàng trên Google</b>, đăng nhập bằng <b>nick + mã PIN</b> như cũ (tài khoản giao hàng), xem tuyến của mình,
    báo đã giao / không giao kèm ảnh, lưu vị trí khách và bật GPS hành trình ngay trên trang đó. Trang này (khi đang mở trên máy có kết nối Google Drive)
    tự đồng bộ 2 chiều mỗi phút qua thư mục Drive <b>Giao hàng An Tâm</b>: gửi tuyến, đơn cho trang Google và nhận kết quả giao về.
</p>
    <details><summary><b>Cài đặt lần đầu (chủ tài khoản Google, ~5 phút)</b></summary><ol class="small">
      <li>Vào <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">script.google.com › Dự án mới</a>, xóa code mẫu, dán toàn bộ tệp <b>Giao-Hang-An-Tam.gs</b> (Claude gửi), bấm 💾 Lưu.</li>
      <li>Chọn hàm <b>caiDat</b> › ▶ <b>Chạy</b> › cho phép quyền Google Drive. Ở <b>Nhật ký thực thi</b> sao chép dòng <b>Mã kết nối</b>.</li>
      <li><b>Triển khai › Tùy chọn triển khai mới › Ứng dụng web</b>: Thực thi dưới dạng <b>Tôi</b>, Người có quyền truy cập <b>Bất kỳ ai</b> › Triển khai › sao chép URL …/exec.</li>
      <li>Dán link và mã kết nối vào 2 ô trên › <b>Lưu</b> › <b>Đồng bộ ngay</b> (claude.ai hỏi cho dùng Google Drive › Cho phép).</li>
      <li>Gửi link cho người giao qua Zalo. Mỗi người đăng nhập bằng nick + mã PIN ở <b>Tài khoản giao hàng</b>.</li></ol></details>
    <div class="toolbar"><label class="field grow">Link trang Giao hàng trên Google (Ứng dụng web …/exec)<input id="gas-url" value="${esc(g.url)}" placeholder="https://script.google.com/macros/s/…/exec"></label>
      <label class="field grow">Mã kết nối (Apps Script › chạy hàm caiDat › dòng "Mã kết nối")<input id="gas-code" value="${esc(g.folder && g.inFile ? g.folder + '.' + g.inFile : '')}" placeholder="mãThưMục.mãTệp"></label>
      <button class="btn" id="gas-save">Lưu</button></div>
    ${g.url ? `<div class="toolbar" style="align-items:center"><code style="word-break:break-all">${esc(g.url)}</code><button class="btn sm" id="gas-copy">Sao chép link gửi người giao</button></div>` : ''}
    <div class="toolbar" style="align-items:center"><button class="btn primary" id="gas-sync">↻ Đồng bộ ngay</button><span class="small" id="gas-st"></span></div>
    <p class="hint">Lần gửi tuyến gần nhất: ${t(g.push)} · lần nhận kết quả gần nhất: ${t(g.pull)}. Chỉ đồng bộ khi có ít nhất 1 máy đang mở web Kho (tài khoản có kết nối Google Drive
    vào được thư mục Giao hàng An Tâm). Nên để web Kho mở trên máy tính ở kho trong giờ giao hàng.</p>`;
  gasStatus();
  $('#gas-save', box).onclick = () => guard(async () => {
    await api('POST', '/gas/cfg', { url: $('#gas-url', box).value.trim(), code: $('#gas-code', box).value.trim() });
    toast('Đã lưu cài đặt Giao hàng trên Google'); drawGas();
  });
  const cp = $('#gas-copy', box);
  if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(g.url); toast('Đã sao chép link – gửi cho người giao qua Zalo'); } catch (e) { toast('Hãy tự bôi đen và sao chép link'); } };
  $('#gas-sync', box).onclick = async () => {
    const b = $('#gas-sync', box); b.disabled = true; $('#gas-st', box).textContent = 'Đang đồng bộ…';
    const r = await gasSync(true); b.disabled = false; gasStatus();
    if (r && !r.err) { toast(`Đã đồng bộ${r.n ? ` – nhận ${r.n} kết quả giao` : ''}${r.pushed ? ' – đã gửi tuyến mới' : ''}`); drawGas(); }
  };
}
const WH_LABEL = { TP: 'Kho thành phẩm - hàng hóa', NVL: 'Kho nguyên vật liệu' };
const TYPE_LABEL = { N: 'Nhập', X: 'Xuất', D: 'Điều chỉnh' };
const TYPE_PREFIX = { N: 'PNK', X: 'PXK', D: 'DCK' };
// PHÂN QUYỀN tài khoản nhân viên kho (giống online/backend.js): mỗi tài khoản 1 danh sách quyền; chưa phân quyền thì theo vai trò cũ
const KHO_PERMS = [
  ['Kho được làm việc', [['khoTP', 'Kho thành phẩm – hàng hóa'], ['khoNVL', 'Kho nguyên vật liệu']]],
  ['Phiếu nhập – xuất', [['pN', 'Lập / sửa phiếu nhập'], ['pX', 'Lập / sửa phiếu xuất'], ['pD', 'Lập / sửa phiếu điều chỉnh'], ['xoa', 'Xóa phiếu'], ['duyet', 'Duyệt phiếu điều chỉnh']]],
  ['Xem & báo cáo', [['phieu', 'Danh sách phiếu, sổ nhập – xuất'], ['baocao', 'Nhập – Xuất – Tồn, thẻ kho']]],
  ['Biên bản & kế hoạch', [['kiemke', 'Kiểm kê kho'], ['bangiao', 'Bàn giao kho'], ['kehoach', 'Kế hoạch mua (kho NVL)'], ['sanxuat', 'Lệnh sản xuất & định mức NVL']]],
  ['Giao hàng', [['phantuyen', 'Phân tuyến giao hàng'], ['taixe', 'Tài khoản giao hàng']]],
  ['Danh mục & hệ thống', [['hang', 'Mặt hàng'], ['tuyen', 'Tuyến / nơi nhận'], ['caidat', 'Cài đặt & dữ liệu'], ['lichsu', 'Lịch sử thao tác'], ['taikhoan', 'Quản lý tài khoản & phân quyền']]],
];
const KHO_PERM_KEYS = KHO_PERMS.flatMap(([, l]) => l.map(x => x[0]));
const KHO_PERM_LAB = Object.fromEntries(KHO_PERMS.flatMap(([, l]) => l));
const KHO_ROLES = [['ql', 'Quản lý', KHO_PERM_KEYS], ['nv', 'Nhân viên kho', KHO_PERM_KEYS.filter(k => k !== 'duyet' && k !== 'taikhoan')],
  ['tk', 'Thủ kho', ['khoTP', 'khoNVL', 'pN', 'pX', 'pD', 'xoa', 'phieu', 'baocao', 'kiemke', 'bangiao', 'kehoach', 'sanxuat', 'hang']], ['xem', 'Chỉ xem', ['khoTP', 'khoNVL', 'phieu', 'baocao']]];
const permsOf = a => new Set(Array.isArray(a && a.perm) ? a.perm : a && a.admin ? KHO_PERM_KEYS : KHO_ROLES[1][2]);
const can = k => !S.account || permsOf(S.account).has(k);
const roleOfPerms = set => { const r = KHO_ROLES.find(([, , l]) => l.length === set.size && l.every(k => set.has(k))); return r ? r[1] : 'Tùy chỉnh'; };
// mục trên menu → quyền cần có (một trong các quyền)
const ROUTE_PERM = { 'phieu/moi': ['pN', 'pX', 'pD'], phieu: ['phieu', 'pN', 'pX', 'pD'], 'so-nx': ['phieu'], 'phan-tuyen': ['phantuyen'], 'kh-ngay': ['kehoach'], 'kh-tuan': ['kehoach'],
  'kh-thang': ['kehoach'], nxt: ['baocao'], 'the-kho': ['baocao'], 'kiem-ke': ['kiemke'], 'ban-giao': ['bangiao'], hang: ['hang'], tuyen: ['tuyen'], 'giao-hang-tk': ['taixe'],
  'cai-dat': ['caidat'], 'lich-su': ['lichsu'], lsx: ['sanxuat'], 'dinh-muc': ['sanxuat'] };
// trang chung An Tâm: tuyến / nơi nhận, người giao & kết quả giao, phân tuyến giao hàng không còn ở Kho (làm bên Đóng hàng)
const HOP_OFF = window.ANTAM_HOP && !GIAO_APP ? ['tuyen', 'giao-hang-tk', 'phan-tuyen'] : [];
const routeKey = path => /^phieu\/moi/.test(path) ? 'phieu/moi' : path.split('/')[0];
const routeOk = path => { const key = routeKey(path); if (HOP_OFF.includes(key)) return false; const need = ROUTE_PERM[key]; return !need || need.some(can); };
function applyPerms() {
  $$('#nav a[data-route]').forEach(a => { a.hidden = !routeOk(a.dataset.route); });
  const nd = $('#nav-duyet'); if (nd) nd.hidden = !(S.account && can('duyet'));
  $$('#wh-switch button').forEach(b => { b.hidden = !can('kho' + b.dataset.wh); });
}
const HANDOVER_REASONS = ['Bàn giao ca', 'Bàn giao thủ kho (nghỉ phép/nghỉ việc)', 'Bàn giao cuối ngày', 'Chuyển kho', 'Khác'];
const ITEM_STATUS = ['Tốt', 'Hư hỏng', 'Móp/rách bao bì', 'Cận hạn sử dụng', 'Hết hạn'];

/* ============================================================ tiện ích */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function store(key, val) {
  try {
    if (val === undefined) return JSON.parse(localStorage.getItem(key));
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) { return null; }
}
function noAccent(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}
function matches(query, hay) {
  const h = noAccent(hay);
  return noAccent(query).split(/\s+/).filter(Boolean).every(t => h.includes(t));
}
function fmt(n, dec = 3) {
  if (n === null || n === undefined || n === '' || isNaN(n)) return '';
  return Number(n).toLocaleString('vi-VN', { maximumFractionDigits: dec });
}
const money = n => fmt(Math.round(Number(n) || 0), 0);
const fmtBlank0 = n => (Number(n) ? fmt(n) : '');
function parseNum(v) {
  if (v === null || v === undefined) return null;
  let s = String(v).trim().replace(/\s/g, '');
  if (s === '') return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const n = Number(s);
  return isNaN(n) ? NaN : n;
}
function isoDate(d = new Date()) {
  const z = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
}
function addDays(iso, n) { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return isoDate(d); }
function vnDate(iso) { if (!iso) return ''; const [y, m, d] = iso.slice(0, 10).split('-'); return `${d}/${m}/${y}`; }
function longDate(iso) {
  if (!iso) return 'Ngày ..... tháng ..... năm .....';
  const [y, m, d] = iso.split('-');
  return `Ngày ${d} tháng ${m} năm ${y}`;
}
function firstOfMonth() { const d = new Date(); return isoDate(new Date(d.getFullYear(), d.getMonth(), 1)); }
function debounce(fn, ms = 250) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

async function api(method, path, body) {
  if (ONLINE) {
    Backend.who = S.user || '';
    try { return await Backend.handle(method, path, body, { token: S.staffToken }); } catch (e) { throw new Error(e.message || String(e)); }
  }
  const opt = { method, headers: { 'X-User': encodeURIComponent(S.user || ''), 'X-Wh': S.wh, 'X-Staff-Token': S.staffToken || '' } };
  if (body !== undefined) {
    if (body instanceof ArrayBuffer) { opt.body = body; opt.headers['Content-Type'] = 'application/octet-stream'; }
    else { opt.body = JSON.stringify(body); opt.headers['Content-Type'] = 'application/json'; }
  }
  const res = await fetch('/api' + path, opt);
  let data = null;
  try { data = await res.json(); } catch (e) { /* trống */ }
  if (res.status === 401 && S.account && !path.startsWith('/staff')) { showStaffLogin('Phiên đăng nhập đã hết hạn – hãy đăng nhập lại.'); }
  if (!res.ok) throw new Error((data && data.error) || ('Lỗi ' + res.status));
  return data;
}
// Link tải file của bản chạy máy (không gửi được tiêu đề đăng nhập) kèm mã đăng nhập
const withToken = url => (S.staffToken ? url + (url.includes('?') ? '&' : '?') + 'st=' + encodeURIComponent(S.staffToken) : url);
function toast(msg, err) {
  const el = document.createElement('div');
  el.className = 'toast' + (err ? ' err' : '');
  el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), err ? 6000 : 3000);
}
async function guard(fn) {
  try { return await fn(); } catch (e) {
    if (ONLINE && e && /chỉ có quyền xem/.test(e.message)) showReadOnlyBanner();
    toast(e.message, true); return undefined;
  }
}
function setTitle(t) { $('#page-title').textContent = t; document.title = t + ' – Kho An Tâm'; }
function markDirty() { S.dirty = true; }

function datalist(id, items) {
  return `<datalist id="${id}">${items.map(x => `<option value="${esc(x)}">`).join('')}</datalist>`;
}
function options(items, selected, blank) {
  return (blank !== undefined ? `<option value="">${esc(blank)}</option>` : '') +
    items.map(x => {
      const [v, l] = Array.isArray(x) ? x : [x, x];
      return `<option value="${esc(v)}"${String(v) === String(selected) ? ' selected' : ''}>${esc(l)}</option>`;
    }).join('');
}
function productByCode(code) { return S.meta.products.find(p => p.code === code); }
function activeProducts() { return S.meta.products.filter(p => p.active); }

/* Đọc số tiền bằng chữ */
const CS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
function read3(n, full) {
  const tr = Math.floor(n / 100), ch = Math.floor((n % 100) / 10), dv = n % 10, s = [];
  if (full || tr > 0) s.push(CS[tr] + ' trăm');
  if (ch > 1) {
    s.push(CS[ch] + ' mươi');
    if (dv === 1) s.push('mốt'); else if (dv === 5) s.push('lăm'); else if (dv > 0) s.push(CS[dv]);
  } else if (ch === 1) {
    s.push('mười');
    if (dv === 5) s.push('lăm'); else if (dv > 0) s.push(CS[dv]);
  } else if (dv > 0) {
    if (full || tr > 0) s.push('lẻ');
    s.push(CS[dv]);
  }
  return s.join(' ');
}
function docSo(num) {
  let n = Math.round(Math.abs(Number(num) || 0));
  if (n === 0) return 'Không đồng';
  const units = ['', ' nghìn', ' triệu', ' tỷ', ' nghìn tỷ', ' triệu tỷ'];
  const groups = [];
  while (n > 0) { groups.push(n % 1000); n = Math.floor(n / 1000); }
  const parts = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    if (groups[i] === 0) continue;
    parts.push(read3(groups[i], i < groups.length - 1) + units[i]);
  }
  const s = parts.join(' ') + ' đồng';
  return (num < 0 ? 'Âm ' : '') + s.charAt(0).toUpperCase() + s.slice(1);
}

/* ============================================================ modal */
function openModal({ title, body, saveText = 'Lưu', onSave, wide, onClose }) {
  const back = document.createElement('div');
  back.className = 'modal-back';
  back.innerHTML = `<div class="modal" ${wide ? 'style="width:min(960px,100%)"' : ''}><h3>${esc(title)}</h3><div class="m-body">${body}</div>
    <div class="actions"><button class="btn" data-x>Đóng</button>${onSave ? `<button class="btn primary" data-save>${esc(saveText)}</button>` : ''}</div></div>`;
  document.body.appendChild(back);
  const close = () => { back.remove(); if (onClose) onClose(); };
  back.addEventListener('click', e => { if (e.target === back) close(); });
  $('[data-x]', back).onclick = close;
  if (onSave) $('[data-save]', back).onclick = async () => { if (await guard(() => onSave(back))) close(); };
  const first = $('input, select, textarea', back);
  if (first) first.focus();
  return { root: back, close };
}

// Chọn sản phẩm để in / xem báo cáo: danh sách ô đánh dấu (tìm, lọc nhóm, chọn / bỏ tất cả), nhớ lần chọn trước theo từng báo cáo và từng kho.
// items: [{code, name, unit, grp}] (trùng mã thì lấy 1). Trả về Set mã đã chọn, null khi bấm Đóng.
function pickProducts({ title, items, key, okText = '🖨 In', note = '' }) {
  const seen = new Set(), list = [];
  for (const it of items || []) { const c = String((it && it.code) || ''); if (c && !seen.has(c)) { seen.add(c); list.push({ code: c, name: it.name || '', unit: it.unit || '', grp: it.grp || '' }); } }
  const memo = 'pick_' + key + '_' + S.wh, prev = store(memo);
  let sel = new Set(Array.isArray(prev) ? prev.filter(c => seen.has(c)) : []);
  if (!sel.size) sel = new Set(seen); // chưa chọn lần nào (hoặc mã cũ không còn): chọn tất cả
  const groups = Array.from(new Set(list.map(x => x.grp).filter(Boolean))).sort();
  const v = { q: '', grp: '' };
  return new Promise(resolve => {
    let done = false;
    const m = openModal({
      title, wide: true, saveText: okText,
      onClose: () => { if (!done) resolve(null); },
      body: `${note ? `<p class="hint" style="margin:0 0 8px">${note}</p>` : ''}
        <div class="toolbar" style="margin-bottom:8px">
          <label class="field grow">Tìm (mã, tên không dấu)<input id="pk-q" autocomplete="off"></label>
          ${groups.length ? `<label class="field">Nhóm hàng<select id="pk-grp">${options(groups, '', 'Tất cả')}</select></label>` : ''}
          <button class="btn sm" type="button" id="pk-all">Chọn tất cả đang hiện</button><button class="btn sm" type="button" id="pk-none">Bỏ chọn tất cả đang hiện</button>
        </div>
        <p class="small" id="pk-n" style="margin:0 0 6px"></p>
        <div id="pk-list" style="max-height:min(56vh,520px);overflow:auto;border:1px solid var(--line);border-radius:8px;padding:4px 8px"></div>`,
      onSave: () => {
        if (!sel.size) throw new Error('Chọn ít nhất 1 sản phẩm');
        store(memo, sel.size === seen.size ? null : [...sel]); done = true; resolve(new Set(sel)); return true;
      },
    });
    const root = m.root, shown = () => list.filter(x => (!v.grp || x.grp === v.grp) && (!v.q || matches(v.q, x.code + ' ' + x.name)));
    const count = () => {
      $('#pk-n', root).innerHTML = `Đã chọn <b>${sel.size}</b> / ${list.length} sản phẩm${sel.size === list.length ? ' (tất cả)' : ''}`;
      const b = $('[data-save]', root); if (b) b.textContent = `${okText} (${sel.size} mã)`;
    };
    const draw = () => {
      const rows = shown();
      $('#pk-list', root).innerHTML = rows.length ? rows.map(x => `<label class="check" style="display:flex;gap:8px;padding:5px 2px;border-bottom:1px solid var(--line)">
          <input type="checkbox" data-c="${esc(x.code)}"${sel.has(x.code) ? ' checked' : ''}><span><b>${esc(x.code)}</b> ${esc(x.name)}${x.unit ? ` <span class="muted small">· ${esc(x.unit)}</span>` : ''}${x.grp ? ` <span class="muted small">· ${esc(x.grp)}</span>` : ''}</span></label>`).join('')
        : '<p class="muted">Không có sản phẩm nào khớp.</p>';
      $$('#pk-list input[data-c]', root).forEach(i => i.onchange = () => { if (i.checked) sel.add(i.dataset.c); else sel.delete(i.dataset.c); count(); });
      count();
    };
    $('#pk-q', root).oninput = debounce(() => { v.q = $('#pk-q', root).value; draw(); }, 150);
    const g = $('#pk-grp', root); if (g) g.onchange = () => { v.grp = g.value; draw(); };
    $('#pk-all', root).onclick = () => { shown().forEach(x => sel.add(x.code)); draw(); };
    $('#pk-none', root).onclick = () => { shown().forEach(x => sel.delete(x.code)); draw(); };
    draw();
  });
}
const pickNote = sel => sel ? ` · ${sel.size} sản phẩm đã chọn` : '';
// Ô tích chọn sản phẩm ở đầu dòng (trước STT): có mã đã tích thì nút In in đúng các mã đó, chưa tích thì hỏi chọn sản phẩm
const TICK_TH = '<th class="tick"><input type="checkbox" data-tick-all title="Chọn / bỏ tất cả dòng đang hiện" aria-label="Chọn tất cả dòng đang hiện"></th>';
const tickTd = (set, code) => `<td class="tick"><input type="checkbox" data-tick="${esc(code)}"${set.has(code) ? ' checked' : ''} aria-label="Chọn ${esc(code)}"></td>`;
// Nút "Chỉ xem mã đã tích": hiện khi có mã đã tích; bấm để lọc bảng chỉ còn các mã đó / xem lại tất cả
function tickOnlyBtn(btn, set, on) {
  if (!btn) return;
  btn.hidden = !set.size && !on;
  btn.classList.toggle('primary', !!on); btn.setAttribute('aria-pressed', String(!!on));
  btn.textContent = on ? `👁 Đang xem ${set.size} mã đã tích – Xem tất cả` : `👁 Chỉ xem ${set.size} mã đã tích`;
}
function bindTicks(root, set, onChange) {
  const boxes = $$('input[data-tick]', root), all = $('input[data-tick-all]', root);
  const sync = () => { const n = boxes.filter(b => b.checked).length; if (all) { all.checked = boxes.length > 0 && n === boxes.length; all.indeterminate = n > 0 && n < boxes.length; } if (onChange) onChange(); };
  boxes.forEach(b => {
    b.onchange = () => { if (b.checked) set.add(b.dataset.tick); else set.delete(b.dataset.tick); sync(); };
    b.closest('td').onclick = e => { e.stopPropagation(); if (e.target !== b) { b.checked = !b.checked; b.onchange(); } }; // bấm ô tích không mở thẻ kho
  });
  if (all) all.onchange = () => { boxes.forEach(b => { b.checked = all.checked; if (all.checked) set.add(b.dataset.tick); else set.delete(b.dataset.tick); }); sync(); };
  sync();
}
const pickOrTicks = (set, opts) => set.size ? Promise.resolve(new Set(set)) : pickProducts(opts);

// Hộp xác nhận ngay trong trang (trang online không cho dùng confirm() của trình duyệt)
function ask(message, okText = 'Đồng ý') {
  return new Promise(resolve => {
    const back = document.createElement('div');
    back.className = 'modal-back';
    back.innerHTML = `<div class="modal" style="width:min(480px,100%)" role="dialog" aria-modal="true"><p style="margin:0 0 4px;font-size:15px">${esc(message)}</p>
      <div class="actions"><button class="btn" data-no>Hủy</button><button class="btn primary" data-yes>${esc(okText)}</button></div></div>`;
    document.body.appendChild(back);
    const done = v => { back.remove(); document.removeEventListener('keydown', onKey, true); resolve(v); };
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); done(false); } };
    document.addEventListener('keydown', onKey, true);
    $('[data-no]', back).onclick = () => done(false);
    $('[data-yes]', back).onclick = () => done(true);
    back.addEventListener('click', e => { if (e.target === back) done(false); });
    $('[data-yes]', back).focus();
  });
}

/* ============================================================ combobox mặt hàng */
function productCombo(code, onPick, { placeholder = 'Gõ mã hoặc tên hàng (không dấu cũng được)…', includeInactive = false } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'combo';
  const input = document.createElement('input');
  input.placeholder = placeholder;
  input.autocomplete = 'off';
  const label = c => { const p = productByCode(c); return p ? `${p.code} | ${p.name}` : (c || ''); };
  input.value = label(code);
  wrap.appendChild(input);
  let list = null, items = [], idx = 0, current = code || '';
  const pool = () => (includeInactive ? S.meta.products : activeProducts());
  function close() { if (list) { list.remove(); list = null; } }
  function open() {
    const q = input.value.includes(' | ') && input.value === label(current) ? '' : input.value;
    items = pool().filter(p => !q || matches(q, p.code + ' ' + p.name)).slice(0, 60);
    idx = 0;
    if (!list) { list = document.createElement('div'); list.className = 'combo-list'; wrap.appendChild(list); }
    list.innerHTML = items.length
      ? items.map((p, i) => `<div class="combo-item${i === idx ? ' on' : ''}" data-i="${i}"><span class="c-code">${esc(p.code)}</span><span>${esc(p.name)}</span><span class="c-unit">${esc(p.unit)}</span></div>`).join('')
      : '<div class="combo-empty">Không tìm thấy – thêm mã mới ở Danh mục › Mặt hàng</div>';
    $$('.combo-item', list).forEach(el => el.addEventListener('mousedown', e => { e.preventDefault(); pick(items[+el.dataset.i]); }));
  }
  function highlight() {
    if (!list) return;
    $$('.combo-item', list).forEach((el, i) => el.classList.toggle('on', i === idx));
    const on = $('.combo-item.on', list); if (on) on.scrollIntoView({ block: 'nearest' });
  }
  function pick(p) {
    close();
    current = p ? p.code : '';
    input.value = label(current);
    onPick(p || null);
  }
  input.addEventListener('focus', () => { input.select(); open(); });
  input.addEventListener('input', open);
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!list) open(); idx = Math.min(idx + 1, items.length - 1); highlight(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); idx = Math.max(idx - 1, 0); highlight(); }
    else if (e.key === 'Enter') { if (list && items[idx]) { e.preventDefault(); pick(items[idx]); } }
    else if (e.key === 'Escape') { close(); input.value = label(current); }
  });
  input.addEventListener('blur', () => {
    setTimeout(() => {
      if (!list) return;
      const exact = pool().find(p => p.code.toLowerCase() === input.value.trim().toLowerCase());
      if (exact) pick(exact); else { close(); input.value = label(current); }
    }, 120);
  });
  wrap.focusInput = () => input.focus();
  return wrap;
}

/* ============================================================ in ấn */
function pageCss(orientation) {
  return `@page { size: ${(S.meta.settings.paper || 'A4')} ${orientation}; margin: 4mm; }`; // in tỉ lệ 100%, lề tối thiểu
}
function allCss() {
  let css = '';
  for (const sh of Array.from(document.styleSheets)) {
    try { css += Array.from(sh.cssRules).map(r => r.cssText).join('\n') + '\n'; } catch (e) { /* bỏ qua */ }
  }
  return css;
}
// File HTML độc lập: mở bằng trình duyệt là hiện hộp thoại In (dùng cho bản online)
function printableFile(html, orientation, title) {
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${allCss()}
${pageCss(orientation)}
html, body { background: #fff; } body { margin: 0; padding: 12mm; } #print-root { display: block; }
@media print { body { padding: 0; } }</style></head><body><div id="print-root">${html}</div>
<script>window.addEventListener('load', function () { setTimeout(function () { window.print(); }, 400); });<\/script></body></html>`;
}
function setPrintContent(html, orientation) {
  $('#page-style').textContent = html ? pageCss(orientation) : '';
  $('#print-root').innerHTML = html || '';
  document.body.classList.toggle('has-print', !!html);
}
const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
// Ctrl+P trên claude.ai: Chrome in nguyên trang claude.ai (khung phân hệ bị cắt theo chiều cao màn hình), trừ khi khung
// đang được chọn chữ – khi đó chỉ in khung này, chia trang đủ. Nên chọn sẵn (không tô màu) bản xem trước khi hộp in đang mở.
function holdPrintSel(el) {
  if (!el) return () => {};
  const pick = () => { try { if (!el.isConnected) return; const s = getSelection(); if (s.isCollapsed || !el.contains(s.anchorNode)) s.selectAllChildren(el); } catch (e) { /* bỏ qua */ } };
  const onKey = e => { if (e.key === 'Control' || e.key === 'Meta' || ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'p')) pick(); };
  el.classList.add('psel'); pick();
  document.addEventListener('keydown', onKey, true);
  return () => { document.removeEventListener('keydown', onKey, true); try { const s = getSelection(); if (s.anchorNode && el.contains(s.anchorNode)) s.removeAllRanges(); } catch (e) { /* bỏ qua */ } };
}
function printHtml(html, orientation = 'portrait', filename = 'ban-in-kho') {
  if (!ONLINE) {
    setPrintContent(html, orientation);
    setTimeout(() => window.print(), 60);
    return;
  }
  // Trang trên claude.ai không được tự mở hộp thoại In: chuẩn bị sẵn bản in, người dùng bấm Ctrl+P / ⌘+P
  setPrintContent(html, orientation);
  const safe = String(filename).replace(/[^\w.\- ]+/g, '-').replace(/-+/g, '-') || 'ban-in-kho';
  let stopSel = () => {};
  const m = openModal({
    title: 'Xem trước bản in', wide: true, saveText: '⬇ Tải file để in',
    onClose: () => { stopSel(); setPrintContent(''); },
    body: `<div class="callout" style="margin:0 0 12px">Để in ngay: bấm <kbd>${IS_MAC ? '⌘' : 'Ctrl'}</kbd> + <kbd>P</kbd> trên bàn phím
      (điện thoại: menu trình duyệt → In / Chia sẻ → In). Hộp thoại In chỉ in phiếu bên dưới.
      <span class="small muted">Nếu máy không in được theo cách này, bấm <b>Tải file để in</b>.</span></div>
      <div class="print-preview ${orientation}">${html}</div>`,
    onSave: async () => {
      const dl = await claude.use('downloads');
      if (!dl) throw new Error('Trang này chưa được phép tải file xuống. Hãy mở trang trên claude.ai.');
      try { await dl.save({ filename: safe + '.html', data: printableFile(html, orientation, safe) }); }
      catch (e) { if (e && e.code === 'declined') return false; throw new Error('Không tải được file: ' + (e && e.message ? e.message : e)); }
      toast('Đã tải file ' + safe + '.html – mở file để in');
      return true;
    },
  });
  stopSel = holdPrintSel($('.print-preview', m.root));
  return m;
}
async function saveTextFile(filename, data) {
  if (!ONLINE) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'text/plain;charset=utf-8' }));
    a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    return;
  }
  const dl = ONLINE ? await claude.use('downloads') : null;
  if (!dl) throw new Error('Không tải file được trong trang này.');
  try { await dl.save({ filename, data }); toast('Đã tải ' + filename); }
  catch (e) { if (!(e && e.code === 'declined')) throw new Error('Không tải được file: ' + (e && e.message ? e.message : e)); }
}
window.addEventListener('afterprint', () => { if (!ONLINE) setPrintContent(''); });

function docHead(rightTop, rightSub) {
  const s = S.meta.settings;
  return `<div class="d-head"><div>Đơn vị: <b>${esc(s.company)}</b><br>Bộ phận: ${esc(S.meta.warehouse.department)}</div>
    <div class="r"><b>${esc(rightTop)}</b><br><i>${esc(rightSub)}</i></div></div>`;
}
function signBlock(people) {
  return `<div class="sign">${people.map(([role, name]) => `<div><div class="role">${esc(role)}</div><p class="hint">(Ký, ghi rõ họ tên)</p><div class="name">${esc(name || '')}</div></div>`).join('')}</div>`;
}
const dots = '..........................................................';

function voucherDoc(v) {
  const lines = v.lines || [];
  if (v.type === 'D') {
    let up = 0, down = 0, val = 0;
    const body = lines.map((l, i) => {
      const q = Number(l.qty) || 0;
      const book = Number(l.book_qty) || 0;
      up += q > 0 ? q : 0; down += q < 0 ? -q : 0; val += q * (l.price || 0);
      return `<tr><td class="c">${i + 1}</td><td>${esc(l.product_code)}</td><td>${esc(l.name || '')}</td><td class="c">${esc(l.unit || '')}</td>
        <td class="n">${fmt(book)}</td><td class="n">${fmt(book + q)}</td><td class="n">${q > 0 ? fmt(q) : ''}</td><td class="n">${q < 0 ? fmt(-q) : ''}</td>
        <td class="n">${l.price ? money(q * l.price) : ''}</td><td>${esc(l.note || '')}</td></tr>`;
    }).join('');
    return `<div class="doc">${docHead('Phiếu nội bộ', '(Căn cứ biên bản kiểm kê)')}
      <div class="d-title">Phiếu điều chỉnh kho</div><div class="d-sub">${longDate(v.date)}</div><div class="d-no">Số: <b>${esc(v.no)}</b></div>
      ${v.status ? `<div class="d-sub"><b>${v.status === 'pending' ? 'CHỜ DUYỆT – chưa ghi sổ' : 'BỊ TỪ CHỐI – không ghi sổ'}</b></div>` : ''}
      <div class="d-info"><div>Kho điều chỉnh: <b>${esc(v.from_party)}</b></div><div>Căn cứ / Lý do: ${esc(v.reason)}</div>
      <div>Người thực hiện: ${esc(v.giver)}${v.created_by ? ` &nbsp; · &nbsp; Người lập phiếu: ${esc(v.created_by)}` : ''}${v.approved_by && !v.status ? ` &nbsp; · &nbsp; Quản lý duyệt: <b>${esc(v.approved_by)}</b> (${esc(vnDate(String(v.approved_at || '').slice(0, 10)))})` : ''}</div></div>
      <table class="t"><thead><tr><th>STT</th><th>Mã hàng</th><th>Tên hàng hóa, vật tư</th><th>ĐVT</th><th>Tồn sổ sách</th><th>Tồn thực tế</th>
      <th>Điều chỉnh tăng (+)</th><th>Điều chỉnh giảm (−)</th><th>Giá trị điều chỉnh (đ)</th><th>Nguyên nhân / Ghi chú</th></tr></thead>
      <tbody>${body}<tr class="sum"><td colspan="6" class="c">CỘNG</td><td class="n">${fmt(up)}</td><td class="n">${fmt(down)}</td><td class="n">${money(val)}</td><td></td></tr></tbody></table>
      <div class="d-foot">Kèm theo: ${esc(v.doc_ref || 'Biên bản kiểm kê ngày ' + vnDate(v.date))} &nbsp; Số chứng từ kèm theo: ..........</div>
      ${signBlock((S.meta.warehouse.adj_signers || ['Người lập phiếu', 'Thủ kho', 'Kế toán']).map((r, i) => [r, i === 0 ? v.giver : r === 'Thủ kho' ? v.receiver : '']))}</div>`;
  }
  let tq = 0, tm = 0;
  const body = lines.map((l, i) => {
    const amt = (Number(l.qty) || 0) * (Number(l.price) || 0);
    tq += Number(l.qty) || 0; tm += amt;
    return `<tr><td class="c">${i + 1}</td><td>${esc(l.product_code)}</td><td>${esc(l.name || '')}</td><td class="c">${esc(l.unit || '')}</td>
      <td class="n">${fmt(l.qty)}</td><td class="n">${l.price ? money(l.price) : ''}</td><td class="n">${amt ? money(amt) : ''}</td><td>${esc(l.note || '')}</td></tr>`;
  }).join('');
  const isOut = v.type === 'X';
  return `<div class="doc">${docHead(isOut ? 'Mẫu số 02 - VT' : 'Mẫu số 01 - VT', '(Phiếu nội bộ)')}
    <div class="d-title">${isOut ? 'Phiếu xuất kho nội bộ' : 'Phiếu nhập kho nội bộ'}</div>
    <div class="d-sub">${longDate(v.date)}</div><div class="d-no">Số: <b>${esc(v.no)}</b></div>
    <div class="d-info">
      <div>Bên giao (kho/bộ phận): <b>${esc(v.from_party)}</b></div>
      <div>Bên nhận (kho/bộ phận): <b>${esc(v.to_party)}</b></div>
      <div>Người giao: ${esc(v.giver)}</div>
      <div>Người nhận: ${esc(v.receiver)}</div>
      ${isOut && v.route ? `<div>Tuyến giao hàng: ${esc(v.route)}</div>` : ''}
      <div>Lý do / Diễn giải: ${esc(v.reason)}</div>
      ${isOut ? `<div>Số lượng bill/ phiếu xuất: ${v.bill_count ? esc(v.bill_count) : '…….'} bill</div>` : ''}
    </div>
    <table class="t"><thead><tr><th style="width:34px">STT</th><th>Mã hàng</th><th>Tên hàng hóa, vật tư</th><th>ĐVT</th><th>Số lượng</th><th>Đơn giá (đ)</th><th>Thành tiền (đ)</th><th>Ghi chú</th></tr></thead>
    <tbody>${body}<tr class="sum"><td colspan="4" class="c">CỘNG</td><td class="n">${fmt(tq)}</td><td></td><td class="n">${tm ? money(tm) : ''}</td><td></td></tr></tbody></table>
    <div class="d-foot"><div>Tổng số tiền (viết bằng chữ): ${tm ? '<i>' + esc(docSo(tm)) + '</i>' : dots}</div>
    <div>Số chứng từ gốc kèm theo: ${v.doc_ref ? esc(v.doc_ref) : dots}</div></div>
    ${signBlock([['Người giao hàng', v.giver], ['Người nhận hàng', v.receiver]])}</div>`;
}
async function printVouchers(query) {
  const list = await guard(() => api('GET', '/vouchers/full?' + query));
  if (!list) return;
  if (!list.length) return toast('Không có phiếu nào để in', true);
  printHtml(list.map(voucherDoc).join(''), 'portrait', list.length === 1 ? list[0].no : 'phieu-' + list.length + '-to');
}

/* ============================================================ router */
const ROUTES = [
  [/^$/, (main, m, q) => (GIAO_APP ? viewGiaoImport(main) : viewDashboard(main, m, q))],
  [/^nhan$/, viewGiaoImport],
  [/^phieu\/moi$/, viewVoucherForm],
  [/^phieu\/([\w-]+)$/, viewVoucherForm],
  [/^phieu$/, viewVoucherList],
  [/^so-nx$/, viewLedger],
  [/^nxt$/, viewNXT],
  [/^the-kho$/, viewStockCard],
  [/^kiem-ke$/, () => viewDocList('stocktake')],
  [/^kiem-ke\/(moi|[\w-]+)$/, viewStocktake],
  [/^ban-giao$/, () => viewDocList('handover')],
  [/^ban-giao\/(moi|[\w-]+)$/, viewHandover],
  [/^kh-ngay$/, viewPlanDaily],
  [/^kh-tuan$/, viewPlanWeekly],
  [/^kh-thang$/, viewPlanMonthly],
  [/^lsx$/, viewLsxList],
  [/^lsx\/(moi|[\w-]+)$/, viewLsx],
  [/^dinh-muc$/, viewBom],
  [/^hang$/, viewProducts],
  [/^tuyen$/, viewRoutes],
  [/^phan-tuyen$/, viewRoutingList],
  [/^phan-tuyen\/(moi|[\w-]+)$/, viewRouting],
  [/^giao-hang-tk$/, viewDrivers],
  [/^cai-dat$/, viewSettings],
  [/^lich-su$/, viewLog],
  [/^tai-khoan$/, viewStaff],
];
// Điều hướng: bản chạy máy chủ dùng #/đường-dẫn trên thanh địa chỉ; bản online giữ đường dẫn trong trang.
let currentHash = ONLINE ? '#/' : location.hash;
const getHash = () => (ONLINE ? currentHash : location.hash);
function setHashSilently(h) {
  if (ONLINE) currentHash = h;
  else { history.replaceState(null, '', h); currentHash = location.hash; }
}
function parseHash() {
  const h = getHash().replace(/^#\/?/, '');
  const [path, qs] = h.split('?');
  return { path: path.replace(/\/$/, ''), q: Object.fromEntries(new URLSearchParams(qs || '')) };
}
let pendTimer = null; const pendLast = {}; // số phiếu chờ duyệt lần trước của từng kho
async function refreshPend() {
  const n = $('#nav-duyet-n'); if (!n) return;
  if (!S.account || !can('duyet') || !S.meta) { n.hidden = true; return; }
  if (!pendTimer && ONLINE) pendTimer = setInterval(refreshPend, 10000);
  const r = await api('GET', '/pending').catch(() => null); if (!r) return;
  n.textContent = r.count; n.hidden = !r.count;
  const wh = S.wh, before = pendLast[wh];
  if (before !== undefined && r.count > before) toast(`Có ${r.count - before} phiếu điều chỉnh mới chờ bạn duyệt (mục Duyệt phiếu).`);
  pendLast[wh] = r.count;
}
// Máy khác vừa đổi dữ liệu → tự tải lại; nếu đang sửa dở / đang mở hộp thoại / đang gõ thì chỉ hiện nút ↻ và thử lại sau.
let kAutoT = 0;
function kAutoRefresh() {
  clearTimeout(kAutoT);
  kAutoT = setTimeout(async () => {
    const b = $('#refresh-btn');
    const ae = document.activeElement;
    const busy = S.dirty || $('.modal') || document.hidden || (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName));
    if (busy) { if (b) b.hidden = false; kAutoT = setTimeout(kAutoRefresh, 5000); return; }
    if (b) b.hidden = true;
    const y = window.scrollY;
    try { await loadMeta(); await render(); window.scrollTo(0, y); } catch (e) { console.warn('tự tải lại', e); if (b) b.hidden = false; }
  }, 800);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('#refresh-btn')?.hidden) kAutoRefresh(); });
async function render() {
  const { path, q } = parseHash();
  document.body.classList.remove('nav-open');
  applyPerms();
  if (S.account && !can('kho' + S.wh)) { const other = S.wh === 'TP' ? 'NVL' : 'TP'; if (can('kho' + other)) return switchWh(other); }
  $$('#nav a').forEach(a => {
    const r = a.dataset.route;
    const pend = path === 'phieu' && q.status === 'pending';
    a.classList.toggle('active', r === 'duyet' ? pend : r === '' ? path === '' : ((path === r && !(r === 'phieu' && pend)) || (path.startsWith(r + '/') && r !== 'phieu') || (r === 'phieu' && /^phieu\/(?!moi$)[\w-]+$/.test(path))));
  });
  refreshPend();
  const main = $('#main');
  if (HOP_OFF.includes(routeKey(path))) { main.innerHTML = '<div class="callout">Mục này không còn ở Kho – tuyến, người giao và phân tuyến giao hàng làm ở web <b>Đóng hàng</b>. <a href="#/">← Về Tổng quan kho</a></div>'; return; }
  if (!routeOk(path)) { main.innerHTML = '<div class="callout warn">Tài khoản của bạn chưa được cấp quyền vào mục này – nhờ Quản lý phân quyền ở mục <b>Tài khoản nhân viên</b>.</div>'; return; }
  main.innerHTML = '<p class="muted">Đang tải…</p>';
  for (const [re, fn] of ROUTES) {
    const m = path.match(re);
    if (m) {
      try { await fn(main, m, q); } catch (e) { main.innerHTML = `<div class="callout warn">${esc(e.message)}</div>`; }
      return;
    }
  }
  main.innerHTML = '<p>Không có trang này.</p>';
}
if (ONLINE) {
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#/"]');
    if (!a || e.defaultPrevented || e.button !== 0) return;
    e.preventDefault();
    go(a.getAttribute('href'));
  });
} else {
  window.addEventListener('hashchange', async () => {
    if (S.skipDirty) { S.skipDirty = false; return; }
    if (S.dirty) {
      const target = location.hash;
      S.skipDirty = true; location.hash = currentHash;
      if (!(await ask('Có thay đổi chưa lưu. Vẫn rời trang này?'))) return;
      S.dirty = false; location.hash = target; return;
    }
    currentHash = location.hash; render();
  });
  window.addEventListener('beforeunload', e => { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });
}
async function go(hash, opts = {}) {
  if (!ONLINE) { if (opts.force) S.dirty = false; if (location.hash === hash) render(); else location.hash = hash; return; }
  if (S.dirty && !opts.force && !(await ask('Có thay đổi chưa lưu. Vẫn rời trang này?'))) return;
  S.dirty = false; currentHash = hash;
  window.scrollTo(0, 0);
  render();
}

async function loadMeta() {
  S.meta = await api('GET', '/meta');
  document.body.dataset.wh = S.wh;
  $$('#wh-switch button').forEach(b => b.classList.toggle('on', b.dataset.wh === S.wh));
  $('#wh-badge').textContent = S.meta.warehouse.name;
  if (ONLINE && !VIEW && !GIAO_APP) khovanSoon();
}
// Gói tồn kho cho Kho vận An Tâm: cập nhật sau mỗi lần tải lại số liệu (gộp nhiều lần lưu liên tiếp thành 1 lần ghi)
// (gửi cả kho TP lẫn kho NVL; trang đang mở thì gửi lại mỗi 10 phút để số tồn theo kịp phiếu người khác lập)
function khovanSoon() {
  clearTimeout(khovanSoon.t);
  khovanSoon.t = setTimeout(() => Backend.khovanPush().catch(e => console.warn('khovan', e)), 15000);
  if (!khovanSoon.iv) khovanSoon.iv = setInterval(() => { if (!document.hidden) khovanSoon(); }, 600000);
}
async function switchWh(wh, keepPage) {
  if (wh === S.wh) return;
  if (S.dirty && !(await ask('Có thay đổi chưa lưu. Vẫn chuyển kho?'))) return;
  S.dirty = false;
  S.wh = wh; store('wh', wh);
  if (ONLINE) { $('#main').innerHTML = '<p class="muted">Đang tải dữ liệu kho…</p>'; await Backend.setWh(wh); }
  await loadMeta();
  toast('Đang làm việc: ' + S.meta.warehouse.name);
  if (keepPage) return;
  const { path } = parseHash();
  const only = { 'tuyen': 'TP', 'phan-tuyen': 'TP', 'giao-hang-tk': 'TP', 'kh-ngay': 'NVL', 'kh-tuan': 'NVL', 'kh-thang': 'NVL', 'lsx': 'NVL', 'dinh-muc': 'NVL' }[path.split('/')[0]];
  if (/\/(?!moi$)[\w-]+$/.test(path) || (only && only !== wh)) go('#/', { force: true }); else render();
}

/* ============================================================ Tổng quan */
async function viewDashboard(main) {
  setTitle('Tổng quan – ' + S.meta.warehouse.name);
  const t = isoDate();
  const [today, nxt, recent] = await Promise.all([
    api('GET', `/vouchers?from=${t}&to=${t}`), api('GET', `/report/nxt?from=${t}&to=${t}`), api('GET', '/vouchers?limit=12')]);
  const cnt = { N: 0, X: 0, D: 0 };
  today.forEach(v => cnt[v.type]++);
  const neg = nxt.filter(r => r.warn === 'Tồn âm');
  const low = nxt.filter(r => r.warn === 'Dưới tồn tối thiểu');
  const value = nxt.reduce((a, r) => a + (r.value || 0), 0);
  const empty = !S.meta.products.length;
  const pend = S.account ? (await guard(() => api('GET', '/pending'))) || {} : {};
  main.innerHTML = `
    ${pend.count ? `<div class="callout warn">⏳ <b>${pend.count} phiếu điều chỉnh ${can('duyet') ? 'chờ bạn duyệt' : 'đang chờ Quản lý duyệt'}</b> – chưa tính vào tồn kho.
      <a class="btn sm ${can('duyet') ? 'primary' : ''}" href="#/phieu?status=pending">${can('duyet') ? 'Xem và duyệt' : 'Xem'}</a></div>` : ''}
    ${pend.rejected ? `<div class="callout warn">✖ <b>${pend.rejected} phiếu điều chỉnh bị từ chối</b> – người lập sửa lại rồi Lưu để gửi duyệt lại, hoặc xóa phiếu.
      <a class="btn sm" href="#/phieu?status=rejected">Xem</a></div>` : ''}
    ${empty ? `<div class="callout"><b>Bắt đầu với ${esc(S.meta.warehouse.name)}:</b> chưa có danh mục hàng. Vào <a href="#/cai-dat">Cài đặt &amp; dữ liệu</a> để
      <b>nhập dữ liệu từ file Excel</b> của kho này (Danh mục hàng, Sổ Nhập Xuất${S.wh === 'NVL' ? ', KH Ngày' : ', Danh mục tuyến'}), hoặc thêm tay ở <a href="#/hang">Danh mục › Mặt hàng</a>.</div>` : ''}
    <div class="quick">
      <a class="btn primary" href="#/phieu/moi?type=N">+ Phiếu nhập kho</a>
      <a class="btn primary" href="#/phieu/moi?type=X">+ Phiếu xuất kho</a>
      <a class="btn" href="#/phieu/moi?type=D">+ Phiếu điều chỉnh</a>
      <button class="btn" id="print-today">🖨 In tất cả phiếu hôm nay</button>
      <a class="btn" href="#/kiem-ke/moi">Kiểm kê</a>
      <a class="btn" href="#/ban-giao/moi">Bàn giao kho</a>
      ${S.wh === 'NVL' ? '<a class="btn primary" href="#/lsx/moi">+ Lệnh sản xuất (tự xuất NVL)</a><a class="btn" href="#/kh-ngay">Kế hoạch mua hàng</a>' : ''}
    </div>
    <div class="kpis">
      <div class="kpi"><div class="k-label">Phiếu nhập hôm nay</div><div class="k-val">${cnt.N}</div></div>
      <div class="kpi"><div class="k-label">Phiếu xuất hôm nay</div><div class="k-val">${cnt.X}</div></div>
      <div class="kpi"><div class="k-label">Phiếu điều chỉnh hôm nay</div><div class="k-val">${cnt.D}</div></div>
      <div class="kpi ${neg.length ? 'bad' : ''}"><div class="k-label">Mã tồn âm</div><div class="k-val">${neg.length}</div></div>
      <div class="kpi ${low.length ? 'warn' : ''}"><div class="k-label">Mã dưới tồn tối thiểu</div><div class="k-val">${low.length}</div></div>
      <div class="kpi"><div class="k-label">Giá trị tồn kho (đ)</div><div class="k-val">${money(value)}</div></div>
    </div>
    <div class="grid c2">
      <div class="card"><h3>Cần chú ý</h3>${neg.length + low.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Mã</th><th>Tên hàng</th><th class="num">Tồn</th><th>Cảnh báo</th></tr></thead><tbody>
        ${neg.concat(low).slice(0, 15).map(r => `<tr class="clickable" data-code="${esc(r.code)}"><td>${esc(r.code)}</td><td>${esc(r.name)}</td><td class="num ${r.close < 0 ? 'neg' : ''}">${fmt(r.close)}</td>
        <td><span class="badge ${r.warn === 'Tồn âm' ? 'bad' : 'warn'}">${esc(r.warn)}</span></td></tr>`).join('')}</tbody></table></div>
        <p class="hint">Tồn âm = thiếu phiếu nhập hoặc xuất không phiếu. Bấm dòng để xem thẻ kho.</p>` : '<p class="muted">Không có cảnh báo tồn kho.</p>'}</div>
      <div class="card"><h3>Phiếu gần đây</h3>${recent.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Ngày</th><th>Số phiếu</th><th>Loại</th><th class="num">SL</th></tr></thead><tbody>
        ${recent.map(v => `<tr class="clickable" data-id="${v.id}"><td>${vnDate(v.date)}</td><td>${esc(v.no)}</td><td><span class="badge ${v.type}">${TYPE_LABEL[v.type]}</span></td><td class="num">${fmt(v.total_qty)}</td></tr>`).join('')}
        </tbody></table></div>` : '<p class="muted">Chưa có phiếu.</p>'}</div>
    </div>`;
  $('#print-today').onclick = () => printVouchers('date=' + t);
  $$('tr[data-code]', main).forEach(tr => tr.onclick = () => go(`#/the-kho?code=${encodeURIComponent(tr.dataset.code)}`));
  $$('tr[data-id]', main).forEach(tr => tr.onclick = () => go('#/phieu/' + tr.dataset.id));
}

/* ============================================================ Lập / sửa phiếu */
function newVoucher(type) {
  const base = { id: null, wh: S.wh, type, date: isoDate(), no: '', route: '', from_party: '', to_party: '', giver: '', receiver: '',
    reason: '', bill_count: '', doc_ref: '', note: '', lines: [] };
  const last = store('lastVoucher_' + S.wh + '_' + type) || {};
  Object.assign(base, (S.meta.warehouse.defaults || {})[type] || {});
  base.giver = last.giver || ''; base.receiver = last.receiver || '';
  return base;
}

async function viewVoucherForm(main, m, q) {
  const editing = m[1] ? m[1] : null;
  let v;
  if (editing) {
    v = await api('GET', '/vouchers/' + editing);
    if (v.wh !== S.wh) await switchWh(v.wh, true);
    const seen = S.notices.filter(n => !n.read && n.link === '#/phieu/' + editing).map(n => n.id); // đã mở phiếu = đã xem thông báo
    if (seen.length) { readNotices(seen); $$('#toasts .toast.notice').forEach(el => { if (seen.includes(el.dataset.id)) el.remove(); }); }
  } else {
    v = newVoucher(TYPE_PREFIX[q.type] ? q.type : 'N');
    if (q.draft) {
      const d = store('voucherDraft');
      if (d && (!d.wh || d.wh === S.wh)) Object.assign(v, d);
      localStorage.removeItem('voucherDraft');
    }
  }
  v.lines = (v.lines || []).map(l => ({ product_code: l.product_code, qty: l.qty, price: l.price, note: l.note || '' }));
  if (!v.lines.length) v.lines.push({ product_code: '', qty: null, price: null, note: '' });
  let autoNo = !editing;
  let routeAutoReason = !editing;
  let stock = {};
  const useRoutes = !!S.meta.warehouse.routes;
  const routes = useRoutes ? S.meta.routes : [];

  function labels() {
    return v.type === 'D'
      ? { from: 'Kho điều chỉnh', to: 'Bên liên quan', giver: 'Người thực hiện / lập phiếu', receiver: 'Thủ kho' }
      : { from: 'Bên giao (kho/bộ phận)', to: 'Bên nhận (kho/bộ phận)', giver: 'Người giao', receiver: 'Người nhận' };
  }
  // Duyệt phiếu điều chỉnh: chỉ khi web kho dùng tài khoản nhân viên
  const isAdmin = !!(S.account && can('duyet')); // người có quyền duyệt phiếu điều chỉnh
  const locked = () => !!(editing && S.account && !isAdmin && v.type === 'D' && v.saved_type === 'D' && !v.status);
  v.saved_type = v.type;
  function approvalBox() {
    if (!S.account || v.type !== 'D') return '';
    const by = (name, at) => `${esc(name || '—')}${at ? ' lúc ' + esc(at) : ''}`;
    if (!editing || v.saved_type !== 'D') return isAdmin ? '' : '<div class="callout">Phiếu điều chỉnh nhân viên lập sẽ <b>chờ Quản lý duyệt</b> – chỉ tính vào tồn kho sau khi được duyệt. Lý do có <b>“khách trả hàng”</b>, <b>“chuột cắn”</b> hoặc <b>“khách không thanh toán”</b> thì phiếu được <b>duyệt tự động</b>.</div>';
    if (v.status === 'pending') return `<div class="callout warn">⏳ <b>Chờ Quản lý duyệt</b> – chưa tính vào tồn kho. Người lập: ${by(v.created_by)}.
      ${isAdmin ? '<div style="margin-top:8px"><button class="btn primary" id="btn-approve">✔ Duyệt phiếu</button> <button class="btn danger" id="btn-reject">✖ Từ chối</button></div>' : ''}</div>`;
    if (v.status === 'rejected') return `<div class="callout warn">✖ <b>Bị từ chối</b> bởi ${by(v.approved_by, v.approved_at)}: <b>${esc(v.review_note)}</b>
      <br>${isAdmin ? '<button class="btn primary sm" id="btn-approve" style="margin-top:6px">✔ Duyệt phiếu</button>' : 'Sửa lại rồi bấm Lưu để gửi Quản lý duyệt lại (hoặc xóa phiếu).'}</div>`;
    return `<div class="callout">✔ ${v.approved_by ? `Đã duyệt bởi <b>${by(v.approved_by, v.approved_at)}</b>` : 'Đã ghi sổ'}${v.created_by ? ` · Người lập: ${esc(v.created_by)}` : ''}${locked() ? ' – chỉ Quản lý sửa / xóa được.' : ''}</div>`;
  }
  async function review(ok) {
    if (S.dirty) return toast('Phiếu đang sửa dở – hãy Lưu trước khi duyệt', true);
    let note = '';
    if (!ok) {
      note = await new Promise(resolve => {
        openModal({ title: 'Từ chối phiếu ' + v.no, saveText: 'Từ chối',
          body: '<label class="field">Lý do (người lập phiếu sẽ thấy để sửa lại)<input id="rv-note" maxlength="300"></label>',
          onSave: root => { const t = $('#rv-note', root).value.trim(); if (!t) throw new Error('Hãy ghi lý do từ chối'); resolve(t); return true; },
          onClose: () => resolve(null) });
      });
      if (!note) return;
    }
    const res = await guard(() => api('POST', '/review/' + editing, { ok, note }));
    if (!res) return;
    toast(ok ? `Đã duyệt phiếu ${v.no} – đã tính vào tồn kho` : `Đã từ chối phiếu ${v.no}`);
    Object.assign(v, { status: res.status, approved_by: res.approved_by, approved_at: res.approved_at, review_note: res.review_note });
    draw(); refreshStock();
  }
  function draw() {
    setTitle(editing ? `${VIEW ? 'Phiếu' : 'Sửa phiếu'} ${v.no}` : `Lập phiếu ${TYPE_LABEL[v.type].toLowerCase()} kho`);
    const L = labels();
    if (!editing && !can('p' + v.type)) { const t = ['N', 'X', 'D'].find(x => can('p' + x)); if (t) v.type = t; }
    const canSave = can('p' + v.type);
    main.innerHTML = `${approvalBox()}${canSave ? '' : `<div class="callout">Chế độ xem – tài khoản của bạn chưa được cấp quyền lập / sửa phiếu ${TYPE_LABEL[v.type].toLowerCase()}.</div>`}
      <div class="toolbar"><div class="tabs" id="type-tabs">${['N', 'X', 'D'].filter(t => can('p' + t) || t === v.type).map(t => `<button data-t="${t}" class="${v.type === t ? 'on' : ''}">${TYPE_PREFIX[t]} · ${TYPE_LABEL[t]}</button>`).join('')}</div>
        <div class="grow"></div>${editing ? `<span class="muted small">Tạo: ${esc(v.created_at || '')} · Sửa: ${esc(v.updated_at || '')}</span>` : ''}</div>
      <div class="card"><div class="grid c4">
        <label class="field">Ngày<input type="date" id="f-date" value="${esc(v.date)}"></label>
        ${v.type === 'X' && useRoutes ? `<label class="field">Tuyến giao hàng<select id="f-route">${options(routes.map(r => [r.name, `${r.name} (${r.code})`]), v.route, '— Chọn tuyến —')}</select></label>` : ''}
        <label class="field">Số phiếu<div style="display:flex;gap:6px"><input id="f-no" value="${esc(v.no)}" style="flex:1"><button class="btn sm" id="btn-renum" title="Cấp số tiếp theo theo ngày/tuyến">Cấp số mới</button></div></label>
        ${v.type === 'X' ? `<label class="field">Số lượng bill / phiếu xuất<input id="f-bill" value="${esc(v.bill_count)}"></label>` : ''}
        <label class="field">${L.from}<input id="f-from" list="dl-parties" value="${esc(v.from_party)}"></label>
        <label class="field">${L.to}<input id="f-to" list="dl-parties" value="${esc(v.to_party)}"></label>
        <label class="field">${L.giver}<input id="f-giver" list="dl-people" value="${esc(v.giver)}"></label>
        <label class="field">${L.receiver}<input id="f-receiver" list="dl-people" value="${esc(v.receiver)}"></label>
        <label class="field span2">Lý do / Diễn giải<input id="f-reason" value="${esc(v.reason)}"></label>
        <label class="field span2">Chứng từ gốc kèm theo<input id="f-docref" value="${esc(v.doc_ref)}" placeholder="${v.type === 'D' ? 'VD: Biên bản kiểm kê ngày …' : 'VD: đơn hàng, hóa đơn…'}"></label>
      </div>
      ${datalist('dl-parties', S.meta.parties)}${datalist('dl-people', S.meta.people)}
      <p class="hint">${esc(S.meta.warehouse.name)} · Số phiếu tự cấp: ${TYPE_PREFIX[v.type]}-ngàytháng-STT${v.type === 'X' && useRoutes ? '-mã tuyến' : ''}. STT đánh liên tục trong ngày, riêng cho từng loại phiếu và từng kho.</p></div>
      <div class="card"><h3>Mặt hàng</h3>
        <div class="table-wrap"><table class="data lines-table"><thead>${v.type === 'D'
          ? '<tr><th style="width:34px">#</th><th style="min-width:280px">Mặt hàng</th><th>ĐVT</th><th class="num">Tồn sổ</th><th class="num" style="width:110px">Tồn thực tế</th><th class="num" style="width:120px">SL điều chỉnh (+/−)</th><th class="num" style="width:110px">Đơn giá</th><th class="num">Giá trị</th><th style="min-width:160px">Nguyên nhân / Ghi chú</th><th></th></tr>'
          : '<tr><th style="width:34px">#</th><th style="min-width:280px">Mặt hàng</th><th>ĐVT</th><th class="num">Tồn</th><th class="num" style="width:110px">Số lượng</th><th class="num" style="width:120px">Đơn giá (đ)</th><th class="num">Thành tiền</th><th style="min-width:160px">Ghi chú</th><th></th></tr>'}
        </thead><tbody id="lines"></tbody><tfoot id="lines-foot"></tfoot></table></div>
        <div style="margin-top:8px"><button class="btn" id="btn-add">+ Thêm dòng</button>
        <span class="hint">&nbsp;Mẹo: gõ vài chữ của tên hàng (không dấu) rồi Enter; bấm Enter ở ô số lượng dòng cuối để thêm dòng mới.</span></div>
      </div>
      <div class="form-actions">
        ${locked() || !canSave ? '' : `<button class="btn primary" id="btn-save">💾 ${S.account && !isAdmin && v.type === 'D' ? 'Lưu &amp; gửi duyệt' : 'Lưu phiếu'}</button>
        <button class="btn primary" id="btn-save-print">💾 Lưu &amp; In</button>`}
        ${editing ? '<button class="btn" id="btn-print">🖨 In phiếu</button>' : ''}
        <a class="btn" href="#/phieu/moi?type=${v.type}">+ Phiếu mới</a>
        ${editing ? `${canSave ? '<button class="btn" id="btn-copy">Sao chép thành phiếu mới</button>' : ''}${locked() || !can('xoa') ? '' : '<button class="btn danger" id="btn-del">Xóa phiếu</button>'}` : ''}
        <a class="btn ghost" href="#/phieu">← Danh sách phiếu</a>
      </div>`;
    bindHeader();
    drawLines();
  }

  async function refreshNo() {
    if (!autoNo) return;
    const r = routes.find(x => x.name === v.route);
    const res = await guard(() => api('GET', `/next-number?type=${v.type}&date=${v.date}&route_code=${encodeURIComponent(r ? r.code : '')}${editing ? '&exclude=' + editing : ''}`));
    if (res) { v.no = res.no; $('#f-no').value = v.no; }
  }
  async function refreshStock() {
    stock = (await guard(() => api('GET', `/report/stock?date=${v.date}${editing ? '&exclude=' + editing : ''}`))) || {};
    drawLines();
  }

  function bindHeader() {
    $$('#type-tabs button').forEach(b => b.onclick = async () => {
      if (b.dataset.t === v.type) return;
      if (editing && !(await ask('Đổi loại phiếu sẽ đổi cả số phiếu. Tiếp tục?'))) return;
      const nv = newVoucher(b.dataset.t);
      if (!editing) { v.from_party = nv.from_party; v.to_party = nv.to_party; v.reason = nv.reason; }
      v.type = b.dataset.t; autoNo = true; markDirty(); draw(); refreshNo();
    });
    const bind = (id, key, after) => { const el = $(id); if (el) el.addEventListener('input', () => { v[key] = el.value; markDirty(); if (after) after(); }); };
    bind('#f-from', 'from_party'); bind('#f-to', 'to_party'); bind('#f-giver', 'giver'); bind('#f-receiver', 'receiver');
    bind('#f-reason', 'reason', () => { routeAutoReason = false; }); bind('#f-bill', 'bill_count'); bind('#f-docref', 'doc_ref');
    bind('#f-no', 'no', () => { autoNo = false; });
    $('#f-date').addEventListener('change', () => { v.date = $('#f-date').value; markDirty(); refreshNo(); refreshStock(); });
    const rs = $('#f-route');
    if (rs) rs.addEventListener('change', () => {
      v.route = rs.value; markDirty();
      if (routeAutoReason || !v.reason) { v.reason = v.route ? 'Xuất tuyến ' + v.route : ''; $('#f-reason').value = v.reason; routeAutoReason = true; }
      refreshNo();
    });
    $('#btn-renum').onclick = () => { autoNo = true; markDirty(); refreshNo(); };
    $('#btn-add').onclick = () => addLine(true);
    if ($('#btn-save')) { $('#btn-save').onclick = () => save(false); $('#btn-save-print').onclick = () => save(true); }
    if ($('#btn-approve')) $('#btn-approve').onclick = () => review(true);
    if ($('#btn-reject')) $('#btn-reject').onclick = () => review(false);
    if (editing) {
      $('#btn-print').onclick = () => {
        if (S.dirty) return toast('Hãy lưu phiếu trước khi in', true);
        printVouchers('ids=' + editing);
      };
      if ($('#btn-del')) $('#btn-del').onclick = async () => {
        if (!(await ask(`Xóa phiếu ${v.no}? Thao tác này không hoàn tác được (vẫn ghi trong Lịch sử).`))) return;
        const r = await guard(() => api('DELETE', '/vouchers/' + editing));
        if (r) { S.dirty = false; toast('Đã xóa phiếu ' + v.no); lsxAutoToast(r.lsx_auto); go('#/phieu'); }
      };
      $('#btn-copy').onclick = () => {
        store('voucherDraft', { wh: S.wh, type: v.type, route: v.route, from_party: v.from_party, to_party: v.to_party, giver: v.giver,
          receiver: v.receiver, reason: v.reason, lines: v.lines });
        S.dirty = false; go(`#/phieu/moi?type=${v.type}&draft=1`);
      };
    }
  }

  function addLine(focus) {
    v.lines.push({ product_code: '', qty: null, price: null, note: '' });
    markDirty(); drawLines();
    if (focus) { const rows = $$('#lines tr'); const c = rows[rows.length - 1].querySelector('.combo'); if (c) c.focusInput(); }
  }

  function drawLines() {
    const tb = $('#lines');
    if (!tb) return;
    tb.innerHTML = '';
    v.lines.forEach((l, i) => {
      const p = productByCode(l.product_code);
      const tr = document.createElement('tr');
      const book = stock[l.product_code] || 0;
      if (v.type === 'D') {
        tr.innerHTML = `<td class="muted">${i + 1}</td><td class="c-prod"></td><td>${esc(p ? p.unit : '')}</td>
          <td class="num">${l.product_code ? fmt(book) : ''}</td>
          <td><input class="num" data-k="actual" inputmode="decimal" value="${l.product_code && l.qty !== null && l.qty !== '' ? esc(fmt(book + Number(l.qty))) : ''}"></td>
          <td><input class="num" data-k="qty" inputmode="decimal" value="${l.qty === null ? '' : esc(fmt(l.qty))}"></td>
          <td><input class="num" data-k="price" inputmode="decimal" value="${l.price === null ? '' : esc(fmt(l.price))}"></td>
          <td class="num" data-out="amt"></td>
          <td><input data-k="note" value="${esc(l.note)}"></td><td><button class="btn sm ghost danger" data-del title="Xóa dòng">✕</button></td>`;
      } else {
        tr.innerHTML = `<td class="muted">${i + 1}</td><td class="c-prod"></td><td>${esc(p ? p.unit : '')}</td>
          <td class="num"><span class="stock-hint" data-out="stock"></span></td>
          <td><input class="num" data-k="qty" inputmode="decimal" value="${l.qty === null ? '' : esc(fmt(l.qty))}"></td>
          <td><input class="num" data-k="price" inputmode="decimal" value="${l.price === null ? '' : esc(fmt(l.price))}"></td>
          <td class="num" data-out="amt"></td>
          <td><input data-k="note" value="${esc(l.note)}"></td><td><button class="btn sm ghost danger" data-del title="Xóa dòng">✕</button></td>`;
      }
      const combo = productCombo(l.product_code, prod => {
        l.product_code = prod ? prod.code : '';
        if (prod && (l.price === null || l.price === '' || l.price === 0)) l.price = prod.price || 0;
        markDirty(); drawLines();
        const qi = $$('#lines tr')[i].querySelector(v.type === 'D' ? 'input[data-k=actual]' : 'input[data-k=qty]');
        if (qi) qi.focus();
      });
      tr.querySelector('.c-prod').appendChild(combo);
      $$('input[data-k]', tr).forEach(inp => {
        inp.addEventListener('input', () => {
          markDirty();
          const k = inp.dataset.k;
          if (k === 'note') { l.note = inp.value; return; }
          const n = parseNum(inp.value);
          if (k === 'actual') {
            l.qty = n === null || isNaN(n) ? null : +(n - book).toFixed(6);
            $('input[data-k=qty]', tr).value = l.qty === null ? '' : fmt(l.qty);
          } else {
            l[k] = n === null || isNaN(n) ? null : n;
            if (k === 'qty' && v.type === 'D') $('input[data-k=actual]', tr).value = l.qty === null ? '' : fmt(book + l.qty);
          }
          inp.style.borderColor = isNaN(n) ? 'var(--danger)' : '';
          updateRow(tr, l);
          updateFoot();
        });
        inp.addEventListener('keydown', e => {
          if (e.key === 'Enter' && (inp.dataset.k === 'qty' || inp.dataset.k === 'actual' || inp.dataset.k === 'note')) {
            e.preventDefault();
            if (i === v.lines.length - 1) addLine(true);
            else { const c = $$('#lines tr')[i + 1].querySelector('.combo'); if (c) c.focusInput(); }
          }
        });
      });
      $('[data-del]', tr).onclick = () => { v.lines.splice(i, 1); if (!v.lines.length) v.lines.push({ product_code: '', qty: null, price: null, note: '' }); markDirty(); drawLines(); };
      tb.appendChild(tr);
      updateRow(tr, l);
    });
    updateFoot();
  }
  function updateRow(tr, l) {
    const amt = (Number(l.qty) || 0) * (Number(l.price) || 0);
    $('[data-out=amt]', tr).textContent = amt ? money(amt) : '';
    const sh = $('[data-out=stock]', tr);
    if (sh) {
      if (!l.product_code) { sh.textContent = ''; return; }
      const book = stock[l.product_code] || 0;
      const after = v.type === 'X' ? book - (Number(l.qty) || 0) : book + (Number(l.qty) || 0);
      sh.textContent = fmt(book) + ' → ' + fmt(after);
      sh.className = 'stock-hint' + (after < 0 ? ' neg' : '');
      sh.title = after < 0 ? 'Xuất vượt tồn sổ sách – kiểm tra lại phiếu nhập' : 'Tồn sổ trước → sau phiếu này (tính đến hết ngày phiếu)';
    }
  }
  function updateFoot() {
    const tq = v.lines.reduce((a, l) => a + (Number(l.qty) || 0), 0);
    const tm = v.lines.reduce((a, l) => a + (Number(l.qty) || 0) * (Number(l.price) || 0), 0);
    const n = v.lines.filter(l => l.product_code).length;
    $('#lines-foot').innerHTML = v.type === 'D'
      ? `<tr><td></td><td>${n} mặt hàng</td><td colspan="3"></td><td class="num">${fmt(tq)}</td><td></td><td class="num">${money(tm)}</td><td colspan="2"></td></tr>`
      : `<tr><td></td><td>${n} mặt hàng</td><td colspan="2"></td><td class="num">${fmt(tq)}</td><td></td><td class="num">${tm ? money(tm) : ''}</td><td colspan="2"></td></tr>`;
  }

  async function save(andPrint) {
    if (v.lines.some(l => l.product_code && (l.qty === null || isNaN(l.qty)))) return toast('Có dòng chưa nhập số lượng', true);
    if (v.lines.some(l => !l.product_code && l.qty)) return toast('Có dòng có số lượng nhưng chưa chọn mặt hàng', true);
    if (v.type === 'X' && useRoutes && !v.route && !(await ask('Phiếu xuất chưa chọn tuyến. Vẫn lưu?'))) return;
    if (v.type !== 'D') {
      const over = v.lines.filter(l => l.product_code && v.type === 'X' && (stock[l.product_code] || 0) - (Number(l.qty) || 0) < 0);
      if (over.length && !(await ask(`${over.length} mặt hàng xuất vượt tồn sổ sách (sẽ bị tồn âm). Vẫn lưu?`))) return;
    }
    const body = Object.assign({}, v, { lines: v.lines.filter(l => l.product_code) });
    if (autoNo && !editing) body.no = '';
    if (!body.no && v.type === 'X') { const r = routes.find(x => x.name === v.route); body.route_code = r ? r.code : ''; }
    const res = await guard(() => editing ? api('PUT', '/vouchers/' + editing, body) : api('POST', '/vouchers', body));
    if (!res) return;
    S.dirty = false;
    store('lastVoucher_' + S.wh + '_' + v.type, { giver: v.giver, receiver: v.receiver });
    toast(res.status === 'pending' ? `Đã lưu phiếu ${res.no} – đang chờ Quản lý duyệt` : /^Tự động/.test(res.approved_by || '') && v.type === 'D' && !isAdmin ? `Đã lưu phiếu ${res.no} – ${res.approved_by.toLowerCase().replace('tự động', 'duyệt tự động')}` : `Đã lưu phiếu ${res.no}`);
    lsxAutoToast(res.lsx_auto);
    loadMeta();
    if (andPrint) printHtml(voucherDoc(res), 'portrait', res.no);
    if (!editing) go('#/phieu/' + res.id, { force: true });
    else {
      Object.assign(v, { no: res.no, status: res.status, created_by: res.created_by, approved_by: res.approved_by, approved_at: res.approved_at,
        review_note: res.review_note, saved_type: res.type });
      draw(); refreshStock();
    }
  }

  draw();
  if (autoNo) refreshNo();
  refreshStock();
}

/* ============================================================ Danh sách phiếu */
async function viewVoucherList(main, m, q = {}) {
  setTitle('Danh sách phiếu');
  // khoảng ngày chọn tay chỉ giữ trong ngày đó; sang ngày mới thì về mặc định 7 ngày gần nhất đến hôm nay (không sót phiếu mới)
  const sf = Object.assign({}, store('voucherFilter') || {});
  if (sf.day !== isoDate()) { delete sf.from; delete sf.to; }
  const f = Object.assign({ from: addDays(isoDate(), -6), to: isoDate(), type: '', q: '' }, sf);
  f.status = ['pending', 'rejected'].includes(q.status) ? q.status : ''; // lọc phiếu điều chỉnh chờ duyệt / bị từ chối (mọi ngày)
  const STATUS = { pending: ['warn', '⏳ Chờ duyệt'], rejected: ['bad', '✖ Từ chối'] };
  main.innerHTML = `
    <div class="toolbar">
      <label class="field">Từ ngày<input type="date" id="v-from" value="${f.from}"></label>
      <label class="field">Đến ngày<input type="date" id="v-to" value="${f.to}"></label>
      <label class="field">Loại<select id="v-type">${options([['N', 'Nhập'], ['X', 'Xuất'], ['D', 'Điều chỉnh']], f.type, 'Tất cả')}</select></label>
      <label class="field grow">Tìm (số phiếu, mặt hàng, tuyến, người…)<input id="v-q" value="${esc(f.q)}"></label>
      <button class="btn" id="v-today">Hôm nay</button>
    </div>
    <div class="toolbar">
      <a class="btn primary" href="#/phieu/moi?type=N">+ Phiếu nhập</a>
      <a class="btn primary" href="#/phieu/moi?type=X">+ Phiếu xuất</a>
      <a class="btn" href="#/phieu/moi?type=D">+ Phiếu điều chỉnh</a>
      ${S.account ? `<button class="btn ${f.status === 'pending' ? 'primary' : ''}" id="v-pending">⏳ Phiếu chờ duyệt</button>` : ''}
      <div class="grow"></div>
      <button class="btn" id="v-print-sel" disabled>🖨 In phiếu đã chọn</button>
      <button class="btn" id="v-print-all">🖨 In tất cả phiếu trong danh sách</button>
    </div>
    <div id="v-list"></div>`;
  let list = [];
  const sel = new Set();
  async function load() {
    const p = new URLSearchParams({ from: f.from, to: f.to, type: f.type, q: f.q, status: f.status });
    list = await guard(() => api('GET', '/vouchers?' + p)) || [];
    sel.clear();
    draw();
  }
  function draw() {
    $('#v-print-sel').disabled = !sel.size;
    $('#v-print-sel').textContent = `🖨 In phiếu đã chọn${sel.size ? ' (' + sel.size + ')' : ''}`;
    $('#v-list').innerHTML = list.length ? `<div class="table-wrap"><table class="data"><thead><tr>
      <th><input type="checkbox" id="v-all"></th><th>Ngày</th><th>Số phiếu</th><th>Loại</th><th>Tuyến / Bên nhận</th><th>Lý do / Diễn giải</th>
      <th class="num">Dòng</th><th class="num">Tổng SL</th><th>Người giao → nhận</th><th></th></tr></thead><tbody>
      ${list.map(v => `<tr class="clickable" data-id="${v.id}"><td><input type="checkbox" data-sel="${v.id}" ${sel.has(String(v.id)) ? 'checked' : ''}></td>
        <td class="nowrap">${vnDate(v.date)}</td><td class="nowrap"><b>${esc(v.no)}</b></td><td class="nowrap"><span class="badge ${v.type}">${TYPE_LABEL[v.type]}</span>${STATUS[v.status] ? ` <span class="badge ${STATUS[v.status][0]}">${STATUS[v.status][1]}</span>` : ''}</td>
        <td>${esc(v.route || v.to_party)}</td><td class="txt-long">${esc(v.reason)}</td><td class="num">${v.line_count}</td><td class="num">${fmt(v.total_qty)}</td>
        <td class="small">${esc(v.giver)}${v.receiver ? ' → ' + esc(v.receiver) : ''}</td>
        <td class="nowrap"><button class="btn sm" data-print="${v.id}">In</button></td></tr>`).join('')}
      </tbody></table></div><p class="hint">${list.length} phiếu${f.status ? (f.status === 'pending' ? ' chờ duyệt (mọi ngày)' : ' bị từ chối (mọi ngày)') : ''}. Bấm vào dòng để xem${f.status === 'pending' && S.account && can('duyet') ? ' và duyệt' : ' / sửa'}.${S.account ? ' Phiếu chờ duyệt / bị từ chối chưa tính vào tồn kho.' : ''}</p>`
      : `<p class="muted">${f.status === 'pending' ? 'Không có phiếu điều chỉnh nào chờ duyệt.' : f.status === 'rejected' ? 'Không có phiếu bị từ chối.' : 'Không có phiếu nào trong khoảng này.'}</p>`;
    $$('#v-list tr[data-id]').forEach(tr => tr.onclick = e => {
      if (e.target.closest('input,button')) return;
      go('#/phieu/' + tr.dataset.id);
    });
    $$('#v-list [data-sel]').forEach(cb => cb.onchange = () => { cb.checked ? sel.add(cb.dataset.sel) : sel.delete(cb.dataset.sel); draw(); });
    $$('#v-list [data-print]').forEach(b => b.onclick = () => printVouchers('ids=' + b.dataset.print));
    const all = $('#v-all');
    if (all) { all.checked = sel.size && sel.size === list.length; all.onchange = () => { list.forEach(v => all.checked ? sel.add(String(v.id)) : sel.delete(String(v.id))); draw(); }; }
  }
  const upd = () => {
    f.from = $('#v-from').value; f.to = $('#v-to').value; f.type = $('#v-type').value; f.q = $('#v-q').value;
    if (f.status) { f.status = ''; setHashSilently('#/phieu'); const b = $('#v-pending'); if (b) b.classList.remove('primary'); } // đổi bộ lọc: về xem theo ngày
    store('voucherFilter', { from: f.from, to: f.to, type: f.type, q: f.q, day: isoDate() }); load();
  };
  if ($('#v-pending')) $('#v-pending').onclick = () => go(f.status === 'pending' ? '#/phieu' : '#/phieu?status=pending');
  ['#v-from', '#v-to', '#v-type'].forEach(id => $(id).addEventListener('change', upd));
  $('#v-q').addEventListener('input', debounce(upd, 350));
  $('#v-today').onclick = () => { $('#v-from').value = $('#v-to').value = isoDate(); upd(); };
  $('#v-print-sel').onclick = () => printVouchers('ids=' + Array.from(sel).join(','));
  $('#v-print-all').onclick = () => { if (!list.length) return toast('Danh sách trống', true); printVouchers('ids=' + list.slice().reverse().map(v => v.id).join(',')); };
  await load();
}

/* ============================================================ Sổ nhập xuất */
async function viewLedger(main) {
  setTitle('Sổ nhập – xuất kho');
  const f = Object.assign({ from: firstOfMonth(), to: isoDate(), type: '', q: '' }, store('ledgerFilter') || {});
  main.innerHTML = `<div class="toolbar">
      <label class="field">Từ ngày<input type="date" id="l-from" value="${f.from}"></label>
      <label class="field">Đến ngày<input type="date" id="l-to" value="${f.to}"></label>
      <label class="field">Loại<select id="l-type">${options([['N', 'Nhập'], ['X', 'Xuất'], ['D', 'Điều chỉnh']], f.type, 'Tất cả')}</select></label>
      <label class="field grow">Tìm nhanh (mã, tên hàng không dấu, số phiếu, ghi chú…)<input id="l-q" value="${esc(f.q)}"></label>
      ${ONLINE ? '<button class="btn" id="l-csv">⬇ Xuất Excel (CSV)</button>' : '<a class="btn" id="l-csv">⬇ Xuất Excel (CSV)</a>'}
    </div><div class="toolbar"><button class="btn" id="l-pick">Sản phẩm: <b id="l-pick-l">Tất cả</b></button><button class="btn sm ghost" id="l-pick-x" hidden>✕ Bỏ chọn</button>
      <div class="grow"></div><button class="btn" id="l-print">🖨 In sổ nhập – xuất</button></div>
    <div id="l-sum" class="kpis"></div><div id="l-list"></div>`;
  const codesKey = 'ledgerCodes_' + S.wh; let codes = Array.isArray(store(codesKey)) ? new Set(store(codesKey)) : null, shownRows = [];
  async function load() {
    const p = new URLSearchParams({ from: f.from, to: f.to, type: f.type });
    let rows = await guard(() => api('GET', '/lines?' + p)) || [];
    if (f.q) rows = rows.filter(r => matches(f.q, [r.no, r.product_code, r.name, r.note, r.reason, r.giver, r.receiver, r.to_party].join(' ')));
    if (codes) rows = rows.filter(r => codes.has(r.product_code));
    shownRows = rows; $('#l-pick-l').textContent = codes ? codes.size + ' sản phẩm' : 'Tất cả'; $('#l-pick-x').hidden = !codes;
    if (ONLINE) $('#l-csv').onclick = () => guard(async () => saveTextFile(`so-nhap-xuat-${S.wh.toLowerCase()}-${f.from}-${f.to}.csv`, await api('GET', '/export/lines.csv?' + new URLSearchParams({ from: f.from, to: f.to }))));
    else $('#l-csv').href = withToken('/api/export/lines.csv?' + new URLSearchParams({ wh: S.wh, from: f.from, to: f.to }));
    const sum = { N: 0, X: 0, D: 0 };
    rows.forEach(r => { sum[r.type] += 1; });
    $('#l-sum').innerHTML = `<div class="kpi"><div class="k-label">Số dòng</div><div class="k-val">${rows.length}</div></div>
      <div class="kpi"><div class="k-label">Dòng nhập</div><div class="k-val">${sum.N}</div></div>
      <div class="kpi"><div class="k-label">Dòng xuất</div><div class="k-val">${sum.X}</div></div>
      <div class="kpi"><div class="k-label">Dòng điều chỉnh</div><div class="k-val">${sum.D}</div></div>`;
    $('#l-list').innerHTML = rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Ngày</th><th>Số phiếu</th><th>Loại</th><th>Bên giao → nhận</th>
      <th>Mã hàng</th><th>Tên hàng</th><th>Ghi chú</th><th>ĐVT</th><th class="num">Số lượng</th><th class="num">Đơn giá</th><th class="num">Thành tiền</th>
      <th>Lý do / Diễn giải</th><th>Người giao</th><th>Người nhận</th></tr></thead><tbody>
      ${rows.map(r => `<tr class="clickable" data-id="${r.voucher_id}"><td class="nowrap">${vnDate(r.date)}</td><td class="nowrap">${esc(r.no)}</td>
        <td><span class="badge ${r.type}">${TYPE_LABEL[r.type]}</span></td><td class="small">${esc(r.from_party)} → ${esc(r.to_party)}</td>
        <td>${esc(r.product_code)}</td><td>${esc(r.name)}</td><td class="small">${esc(r.note)}</td><td>${esc(r.unit)}</td>
        <td class="num ${r.qty < 0 ? 'neg' : ''}">${fmt(r.qty)}</td><td class="num">${fmtBlank0(r.price)}</td><td class="num">${r.price ? money(r.qty * r.price) : ''}</td>
        <td class="small">${esc(r.reason)}</td><td class="small">${esc(r.giver)}</td><td class="small">${esc(r.receiver)}</td></tr>`).join('')}
      </tbody></table></div>` : '<p class="muted">Không có dòng nào.</p>';
    $$('#l-list tr[data-id]').forEach(tr => tr.onclick = () => go('#/phieu/' + tr.dataset.id));
  }
  const upd = () => { f.from = $('#l-from').value; f.to = $('#l-to').value; f.type = $('#l-type').value; f.q = $('#l-q').value; store('ledgerFilter', f); load(); };
  $('#l-pick').onclick = async () => {
    const s_ = await pickProducts({ title: 'Chọn sản phẩm xem sổ nhập – xuất', items: S.meta.products, key: 'ledgerview', okText: 'Áp dụng' });
    if (!s_) return; codes = s_.size === new Set(S.meta.products.map(p => p.code)).size ? null : s_; store(codesKey, codes ? [...codes] : null); load();
  };
  $('#l-pick-x').onclick = () => { codes = null; store(codesKey, null); load(); };
  $('#l-print').onclick = async () => {
    const all = shownRows; if (!all.length) return toast('Không có dòng nào để in', true);
    const sel = await pickProducts({ title: 'Chọn sản phẩm in sổ nhập – xuất', items: all.map(r => ({ code: r.product_code, name: r.name, unit: r.unit, grp: (productByCode(r.product_code) || {}).grp })), key: 'ledger', note: 'Danh sách theo bộ lọc đang xem.' });
    if (!sel) return;
    const rows = all.filter(r => sel.has(r.product_code)), part = sel.size < new Set(all.map(r => r.product_code)).size ? sel : null;
    printHtml(`<div class="doc landscape">${docHead('', '')}<div class="d-title">Sổ nhập – xuất kho</div>
      <div class="d-sub">Từ ngày ${vnDate(f.from)} đến ngày ${vnDate(f.to)}${f.type ? ' · ' + TYPE_LABEL[f.type] : ''}${pickNote(part)}</div>
      <table class="t" style="font-size:9.5pt"><thead><tr><th>STT</th><th>Ngày</th><th>Số phiếu</th><th>Loại</th><th>Mã hàng</th><th>Tên hàng</th><th>ĐVT</th><th>Số lượng</th><th>Đơn giá</th><th>Thành tiền</th><th>Bên giao → nhận</th><th>Lý do / Diễn giải</th></tr></thead>
      <tbody>${rows.map((r, i) => `<tr><td class="c">${i + 1}</td><td class="c">${vnDate(r.date)}</td><td>${esc(r.no)}</td><td class="c">${TYPE_LABEL[r.type]}</td><td>${esc(r.product_code)}</td><td>${esc(r.name)}</td>
        <td class="c">${esc(r.unit)}</td><td class="n">${fmt(r.qty)}</td><td class="n">${fmtBlank0(r.price)}</td><td class="n">${r.price ? money(r.qty * r.price) : ''}</td><td>${esc(r.from_party)} → ${esc(r.to_party)}</td><td>${esc(r.reason)}</td></tr>`).join('')}
      ${['N', 'X', 'D'].map(t => { const l = rows.filter(r => r.type === t); return l.length ? `<tr class="sum"><td colspan="7" class="c">CỘNG ${TYPE_LABEL[t].toUpperCase()} (${l.length} dòng)</td><td class="n">${fmt(l.reduce((a, r) => a + r.qty, 0))}</td><td></td><td class="n">${money(l.reduce((a, r) => a + r.qty * (r.price || 0), 0))}</td><td colspan="2"></td></tr>` : ''; }).join('')}
      </tbody></table>${signBlock([['Người lập', S.user], ['Thủ kho', ''], ['Kế toán', '']])}</div>`, 'landscape', `so-nhap-xuat-${S.wh}-${f.from}-${f.to}`);
  };
  ['#l-from', '#l-to', '#l-type'].forEach(id => $(id).addEventListener('change', upd));
  $('#l-q').addEventListener('input', debounce(upd, 300));
  await load();
}

/* ============================================================ Nhập – Xuất – Tồn */
async function viewNXT(main, m, q) {
  setTitle('Báo cáo Nhập – Xuất – Tồn');
  const STOCK_FILTERS = [['', 'Tất cả mã'], ['in', 'Còn tồn trong kho (tồn > 0)'], ['zero', 'Hết hàng (tồn = 0)'], ['neg', 'Tồn âm (< 0)']];
  const f = { from: q.from || isoDate(), to: q.to || isoDate(), grp: '', moved: false, warn: false, q: '', stock: store('nxtStock') || '' };
  const codesKey = 'nxtCodes_' + S.wh; let codes = Array.isArray(store(codesKey)) ? new Set(store(codesKey)) : null; // sản phẩm chọn để xem (null = tất cả)
  const tickKey = 'nxtTick_' + S.wh, tick = new Set(store(tickKey) || []); // mã đã tích ở đầu dòng
  const groups = Array.from(new Set(S.meta.products.map(p => p.grp).filter(Boolean)));
  const EPS = 1e-9;
  const stockOk = r => !f.stock || (f.stock === 'in' ? r.close > EPS : f.stock === 'zero' ? Math.abs(r.close) <= EPS : r.close < -EPS);
  main.innerHTML = `<div class="toolbar">
      <label class="field">Từ ngày<input type="date" id="n-from" value="${f.from}"></label>
      <label class="field">Đến ngày<input type="date" id="n-to" value="${f.to}"></label>
      <button class="btn" data-range="today">Hôm nay</button><button class="btn" data-range="week">7 ngày</button><button class="btn" data-range="month">Tháng này</button>
      <label class="field">Nhóm hàng<select id="n-grp">${options(groups, '', 'Tất cả')}</select></label>
      <label class="field">Tồn cuối kỳ<select id="n-stock">${options(STOCK_FILTERS, f.stock)}</select></label>
      <label class="field grow">Tìm<input id="n-q"></label>
    </div>
    <div class="toolbar"><label class="check"><input type="checkbox" id="n-moved"> Chỉ mã có phát sinh</label>
      <label class="check"><input type="checkbox" id="n-warn"> Chỉ mã có cảnh báo</label>
      <button class="btn" id="n-pick">Sản phẩm: <b id="n-pick-l">Tất cả</b></button><button class="btn sm ghost" id="n-pick-x" hidden>✕ Bỏ chọn</button><div class="grow"></div>
      <button class="btn sm" id="n-tick-only" hidden></button><button class="btn sm ghost" id="n-tick-x" hidden></button><button class="btn" id="n-print">🖨 In báo cáo</button></div>
    <div id="n-kpi" class="kpis"></div><div id="n-list"></div>
    <p class="hint">Tồn đầu kỳ = Số dư ban đầu (nhập ở Danh mục hàng) + nhập − xuất + điều chỉnh trước "Từ ngày". Bấm dòng để mở thẻ kho.</p>`;
  let data = [];
  async function load() {
    data = await guard(() => api('GET', `/report/nxt?from=${f.from}&to=${f.to}`)) || [];
    draw();
  }
  function filtered() {
    return data.filter(r => (!f.onlyTick || tick.has(r.code)) && (!codes || codes.has(r.code)) && (!f.grp || r.grp === f.grp) && stockOk(r) && (!f.moved || r.moved) && (!f.warn || r.warn) && (!f.q || matches(f.q, r.code + ' ' + r.name)));
  }
  function draw() {
    const rows = filtered();
    $('#n-pick-l').textContent = codes ? codes.size + ' sản phẩm' : 'Tất cả'; $('#n-pick-x').hidden = !codes;
    const neg = data.filter(r => r.warn === 'Tồn âm').length, low = data.filter(r => r.warn === 'Dưới tồn tối thiểu').length;
    const inStock = data.filter(r => r.close > EPS).length;
    $('#n-kpi').innerHTML = `<div class="kpi"><div class="k-label">${f.from === f.to ? 'Xem ngày ' + vnDate(f.from) : 'Kỳ ' + vnDate(f.from) + ' – ' + vnDate(f.to)}</div><div class="k-val">${rows.length} mã</div></div>
      <div class="kpi"><div class="k-label">Mã còn tồn trong kho</div><div class="k-val">${inStock}<span class="small muted"> / ${data.length}</span></div></div>
      <div class="kpi ${neg ? 'bad' : ''}"><div class="k-label">Số mã tồn âm</div><div class="k-val">${neg}</div></div>
      <div class="kpi ${low ? 'warn' : ''}"><div class="k-label">Mã dưới tồn tối thiểu</div><div class="k-val">${low}</div></div>
      <div class="kpi"><div class="k-label">Tổng giá trị tồn cuối kỳ (đ)</div><div class="k-val">${money(rows.reduce((a, r) => a + r.value, 0))}</div></div>`;
    $('#n-list').innerHTML = `<div class="table-wrap"><table class="data"><thead><tr>${TICK_TH}<th>STT</th><th>Mã hàng</th><th>Tên hàng</th><th>ĐVT</th><th>Nhóm</th>
      <th class="num">Tồn tối thiểu</th><th class="num">Tồn đầu kỳ</th><th class="num">Nhập trong kỳ</th><th class="num">Xuất trong kỳ</th><th class="num">Điều chỉnh</th>
      <th class="num">Tồn cuối kỳ</th><th class="num">Đơn giá</th><th class="num">Giá trị tồn</th><th>Cảnh báo</th></tr></thead><tbody>
      ${rows.map((r, i) => `<tr class="clickable ${r.warn === 'Tồn âm' ? 'row-bad' : r.warn ? 'row-warn' : ''}" data-code="${esc(r.code)}">${tickTd(tick, r.code)}<td>${i + 1}</td><td>${esc(r.code)}</td><td class="nm">${esc(r.name)}</td><td>${esc(r.unit)}</td><td class="small">${esc(r.grp)}</td>
        <td class="num">${r.min_qty === null ? '' : fmt(r.min_qty)}</td><td class="num">${fmt(r.open)}</td><td class="num">${fmtBlank0(r.in)}</td><td class="num">${fmtBlank0(r.out)}</td>
        <td class="num">${fmtBlank0(r.adj)}</td><td class="num"><b class="${r.close < 0 ? 'neg' : ''}">${fmt(r.close)}</b></td><td class="num">${fmtBlank0(r.price)}</td>
        <td class="num">${fmtBlank0(Math.round(r.value))}</td><td>${r.warn ? `<span class="badge ${r.warn === 'Tồn âm' ? 'bad' : 'warn'}">${esc(r.warn)}</span>` : ''}</td></tr>`).join('')}
      </tbody><tfoot><tr><td colspan="8">Cộng</td><td class="num">${fmt(rows.reduce((a, r) => a + r.in, 0))}</td><td class="num">${fmt(rows.reduce((a, r) => a + r.out, 0))}</td>
      <td class="num">${fmt(rows.reduce((a, r) => a + r.adj, 0))}</td><td class="num">${fmt(rows.reduce((a, r) => a + r.close, 0))}</td><td></td><td class="num">${money(rows.reduce((a, r) => a + r.value, 0))}</td><td></td></tr></tfoot></table></div>`;
    $$('#n-list tr[data-code]').forEach(tr => tr.onclick = () => go(`#/the-kho?code=${encodeURIComponent(tr.dataset.code)}&from=${f.from}&to=${f.to}`));
    bindTicks($('#n-list'), tick, tickLabel);
  }
  function tickLabel() {
    store(tickKey, tick.size ? [...tick] : null);
    $('#n-print').textContent = tick.size ? `🖨 In ${tick.size} mã đã tích` : '🖨 In báo cáo';
    const x = $('#n-tick-x'); x.hidden = !tick.size; x.textContent = `✕ Bỏ tích (${tick.size})`;
    if (f.onlyTick && !tick.size) { f.onlyTick = false; setTimeout(draw); }
    else if (f.onlyTick && $$('#n-list input[data-tick]').some(b => !b.checked)) setTimeout(draw); // bỏ tích khi đang lọc: dòng đó ẩn đi
    tickOnlyBtn($('#n-tick-only'), tick, f.onlyTick);
  }
  $('#n-tick-x').onclick = () => { tick.clear(); f.onlyTick = false; draw(); };
  $('#n-tick-only').onclick = () => { f.onlyTick = !f.onlyTick; draw(); };
  const upd = () => { f.from = $('#n-from').value; f.to = $('#n-to').value; load(); };
  $('#n-from').onchange = upd; $('#n-to').onchange = upd;
  $$('[data-range]').forEach(b => b.onclick = () => {
    const t = isoDate();
    $('#n-to').value = t;
    $('#n-from').value = b.dataset.range === 'today' ? t : b.dataset.range === 'week' ? addDays(t, -6) : firstOfMonth();
    upd();
  });
  $('#n-grp').onchange = () => { f.grp = $('#n-grp').value; draw(); };
  $('#n-moved').onchange = () => { f.moved = $('#n-moved').checked; draw(); };
  $('#n-warn').onchange = () => { f.warn = $('#n-warn').checked; draw(); };
  $('#n-stock').onchange = () => { f.stock = $('#n-stock').value; store('nxtStock', f.stock); draw(); };
  $('#n-q').oninput = debounce(() => { f.q = $('#n-q').value; draw(); }, 200);
  $('#n-pick').onclick = async () => {
    const s_ = await pickProducts({ title: 'Chọn sản phẩm xem báo cáo Nhập – Xuất – Tồn', items: data, key: 'nxtview', okText: 'Áp dụng' });
    if (!s_) return; codes = s_.size === new Set(data.map(r => r.code)).size ? null : s_; store(codesKey, codes ? [...codes] : null); draw();
  };
  $('#n-pick-x').onclick = () => { codes = null; store(codesKey, null); draw(); };
  $('#n-print').onclick = async () => {
    const all = tick.size ? data.filter(r => tick.has(r.code)) : filtered(), sel = await pickOrTicks(tick, { title: 'Chọn sản phẩm in báo cáo Nhập – Xuất – Tồn', items: all, key: 'nxt', note: 'Danh sách theo bộ lọc đang xem. Bỏ chọn sản phẩm không cần in. (Muốn khỏi hỏi: tích ô đầu dòng trong bảng.)' });
    if (!sel) return;
    const rows = all.filter(r => sel.has(r.code)), part = sel.size < data.length ? sel : null;
    printHtml(`<div class="doc landscape">${docHead('', '')}
      <div class="d-title">Báo cáo nhập – xuất – tồn kho</div><div class="d-sub">${f.from === f.to ? 'Ngày ' + vnDate(f.from) : 'Từ ngày ' + vnDate(f.from) + ' đến ngày ' + vnDate(f.to)}${f.stock ? ' · ' + esc(STOCK_FILTERS.find(x => x[0] === f.stock)[1]) : ''}${f.grp ? ' · Nhóm: ' + esc(f.grp) : ''}${pickNote(part)}</div>
      <table class="t"><thead><tr><th>STT</th><th>Mã hàng</th><th>Tên hàng</th><th>ĐVT</th><th>Tồn đầu kỳ</th><th>Nhập</th><th>Xuất</th><th>Điều chỉnh</th><th>Tồn cuối kỳ</th><th>Đơn giá</th><th>Giá trị tồn</th><th>Cảnh báo</th></tr></thead>
      <tbody>${rows.map((r, i) => `<tr><td class="c">${i + 1}</td><td>${esc(r.code)}</td><td>${esc(r.name)}</td><td class="c">${esc(r.unit)}</td><td class="n">${fmt(r.open)}</td>
        <td class="n">${fmtBlank0(r.in)}</td><td class="n">${fmtBlank0(r.out)}</td><td class="n">${fmtBlank0(r.adj)}</td><td class="n"><b>${fmt(r.close)}</b></td>
        <td class="n">${fmtBlank0(r.price)}</td><td class="n">${fmtBlank0(Math.round(r.value))}</td><td>${esc(r.warn)}</td></tr>`).join('')}
      <tr class="sum"><td colspan="10" class="c">TỔNG GIÁ TRỊ TỒN KHO CUỐI KỲ</td><td class="n">${money(rows.reduce((a, r) => a + r.value, 0))}</td><td></td></tr></tbody></table>
      ${signBlock([['Người lập', S.user], ['Thủ kho', ''], ['Kế toán', '']])}</div>`, 'landscape', `NXT-${S.wh}-${f.from}-${f.to}`);
  };
  await load();
}

/* ============================================================ Thẻ kho */
async function viewStockCard(main, m, q) {
  setTitle('Thẻ kho');
  const f = { code: q.code || store('cardCode_' + S.wh) || '', from: q.from || firstOfMonth(), to: q.to || isoDate() };
  main.innerHTML = `<div class="toolbar">
      <label class="field grow" style="min-width:320px">Mặt hàng<div id="c-prod"></div></label>
      <label class="field">Từ ngày<input type="date" id="c-from" value="${f.from}"></label>
      <label class="field">Đến ngày<input type="date" id="c-to" value="${f.to}"></label>
      <button class="btn" id="c-print">🖨 In thẻ kho</button><button class="btn" id="c-print-many">🖨 In nhiều thẻ kho…</button></div><div id="c-body"></div>`;
  $('#c-prod').appendChild(productCombo(f.code, p => { f.code = p ? p.code : ''; store('cardCode_' + S.wh, f.code); load(); }, { includeInactive: true }));
  let data = null;
  async function load() {
    if (!f.code) { $('#c-body').innerHTML = '<p class="muted">Chọn một mặt hàng để xem thẻ kho.</p>'; return; }
    data = await guard(() => api('GET', `/report/card?code=${encodeURIComponent(f.code)}&from=${f.from}&to=${f.to}`));
    if (!data) return;
    const p = productByCode(f.code) || {};
    const minq = p.min_qty;
    const tin = data.lines.filter(l => l.type === 'N').reduce((a, l) => a + l.qty, 0);
    const tout = data.lines.filter(l => l.type === 'X').reduce((a, l) => a + l.qty, 0);
    const tadj = data.lines.filter(l => l.type === 'D').reduce((a, l) => a + l.qty, 0);
    let prevDate = '';
    $('#c-body').innerHTML = `<div class="kpis"><div class="kpi"><div class="k-label">Mã hàng</div><div class="k-val" style="font-size:18px">${esc(f.code)}</div><div class="small">${esc(p.name || '')} · ĐVT: ${esc(p.unit || '')}</div></div>
      <div class="kpi"><div class="k-label">Tồn tối thiểu</div><div class="k-val">${minq === null || minq === undefined ? '—' : fmt(minq)}</div></div>
      <div class="kpi"><div class="k-label">Tồn đầu kỳ</div><div class="k-val">${fmt(data.opening)}</div></div>
      <div class="kpi ${data.closing < 0 ? 'bad' : ''}"><div class="k-label">Tồn cuối kỳ</div><div class="k-val">${fmt(data.closing)}</div></div></div>
      <div class="table-wrap"><table class="data"><thead><tr><th>STT</th><th>Ngày</th><th>Số phiếu</th><th>Loại</th><th>Bên giao → Bên nhận</th><th>Diễn giải</th>
      <th class="num">Nhập</th><th class="num">Xuất</th><th class="num">Điều chỉnh</th><th class="num">Tồn</th></tr></thead><tbody>
      <tr><td colspan="9"><b>TỒN ĐẦU KỲ</b></td><td class="num"><b>${fmt(data.opening)}</b></td></tr>
      ${data.lines.map((l, i) => { const bad = l.balance < 0, low = !bad && minq !== null && minq !== undefined && l.balance < minq; const r = `<tr class="clickable ${bad ? 'row-bad' : low ? 'row-warn' : ''}" data-id="${l.voucher_id}"><td>${i + 1}</td>
        <td class="nowrap" ${prevDate > l.date ? 'style="background:var(--warn-bg)"' : ''}>${vnDate(l.date)}</td><td class="nowrap">${esc(l.no)}</td><td><span class="badge ${l.type}">${TYPE_LABEL[l.type]}</span></td>
        <td class="small">${esc(l.from_party)} → ${esc(l.to_party)}</td><td class="small">${esc(l.reason)}${l.note ? ' · ' + esc(l.note) : ''}</td>
        <td class="num">${l.type === 'N' ? fmt(l.qty) : ''}</td><td class="num">${l.type === 'X' ? fmt(l.qty) : ''}</td><td class="num">${l.type === 'D' ? fmt(l.qty) : ''}</td>
        <td class="num"><b class="${bad ? 'neg' : ''}">${fmt(l.balance)}</b></td></tr>`; prevDate = l.date; return r; }).join('')}
      </tbody><tfoot><tr><td colspan="6">CỘNG PHÁT SINH / TỒN CUỐI KỲ</td><td class="num">${fmt(tin)}</td><td class="num">${fmt(tout)}</td><td class="num">${fmt(tadj)}</td><td class="num">${fmt(data.closing)}</td></tr></tfoot></table></div>
      <p class="hint">Tồn đỏ = âm (thiếu phiếu nhập hoặc xuất không phiếu); tồn vàng = dưới tối thiểu.</p>`;
    $$('#c-body tr[data-id]').forEach(tr => tr.onclick = () => go('#/phieu/' + tr.dataset.id));
  }
  $('#c-from').onchange = () => { f.from = $('#c-from').value; load(); };
  $('#c-to').onchange = () => { f.to = $('#c-to').value; load(); };
  const cardDoc = (code, dt) => {
    const p = productByCode(code) || {};
    return `<div class="doc">${docHead('', '')}<div class="d-title">Thẻ kho</div>
      <div class="d-sub">Từ ngày ${vnDate(f.from)} đến ngày ${vnDate(f.to)}</div>
      <div class="d-info"><div>Mặt hàng: <b>${esc(code)} – ${esc(p.name || '')}</b> &nbsp; ĐVT: ${esc(p.unit || '')}</div></div>
      <table class="t"><thead><tr><th>STT</th><th>Ngày</th><th>Số phiếu</th><th>Diễn giải</th><th>Nhập</th><th>Xuất</th><th>Điều chỉnh</th><th>Tồn</th></tr></thead><tbody>
      <tr><td colspan="7"><b>TỒN ĐẦU KỲ</b></td><td class="n"><b>${fmt(dt.opening)}</b></td></tr>
      ${dt.lines.map((l, i) => `<tr><td class="c">${i + 1}</td><td class="c">${vnDate(l.date)}</td><td>${esc(l.no)}</td><td>${esc(l.reason || (l.from_party + ' → ' + l.to_party))}</td>
        <td class="n">${l.type === 'N' ? fmt(l.qty) : ''}</td><td class="n">${l.type === 'X' ? fmt(l.qty) : ''}</td><td class="n">${l.type === 'D' ? fmt(l.qty) : ''}</td><td class="n">${fmt(l.balance)}</td></tr>`).join('')}
      <tr class="sum"><td colspan="7" class="c">TỒN CUỐI KỲ</td><td class="n">${fmt(dt.closing)}</td></tr></tbody></table>
      ${signBlock([['Người lập thẻ', S.user], ['Thủ kho', ''], ['Kế toán', '']])}</div>`;
  };
  $('#c-print').onclick = () => { if (data) printHtml(cardDoc(f.code, data), 'portrait', `the-kho-${f.code}`); };
  // in nhiều thẻ kho: mỗi sản phẩm một trang
  $('#c-print-many').onclick = async () => {
    const sel = await pickProducts({ title: 'Chọn sản phẩm in thẻ kho', items: S.meta.products, key: 'card', note: `Mỗi sản phẩm in một thẻ kho (một trang), kỳ ${vnDate(f.from)} – ${vnDate(f.to)}.` });
    if (!sel) return;
    const codesSel = S.meta.products.map(p => p.code).filter(c => sel.has(c)), docs = [];
    for (const c of codesSel) { const dt = await guard(() => api('GET', `/report/card?code=${encodeURIComponent(c)}&from=${f.from}&to=${f.to}`)); if (dt) docs.push(cardDoc(c, dt)); }
    if (docs.length) printHtml(docs.join(''), 'portrait', `the-kho-${S.wh}-${f.from}-${f.to}`);
  };
  await load();
}

/* ============================================================ Biên bản – danh sách chung */
const DOC_KINDS = {
  stocktake: { title: 'Kiểm kê kho', path: 'kiem-ke', add: '+ Biên bản kiểm kê mới' },
  handover: { title: 'Bàn giao kho', path: 'ban-giao', add: '+ Biên bản bàn giao mới' },
  routing: { title: 'Phân tuyến giao hàng', path: 'phan-tuyen', add: '+ Phân tuyến ngày mới' },
};
async function viewDocList(kind) {
  const K = DOC_KINDS[kind];
  setTitle(K.title);
  const main = $('#main');
  const list = await api('GET', '/docs?kind=' + kind);
  main.innerHTML = `<div class="toolbar"><a class="btn primary" href="#/${K.path}/moi">${K.add}</a></div>
    ${list.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Ngày</th><th>Nội dung</th><th>Cập nhật</th></tr></thead><tbody>
    ${list.map(d => `<tr class="clickable" data-id="${d.id}"><td>${vnDate(d.date)}</td><td>${esc(d.title)}</td><td class="small muted">${esc(d.updated_at)}</td></tr>`).join('')}
    </tbody></table></div>` : '<p class="muted">Chưa có biên bản nào.</p>'}`;
  $$('tr[data-id]', main).forEach(tr => tr.onclick = () => go(`#/${K.path}/${tr.dataset.id}`));
}
async function loadDoc(kind, idPart) {
  if (idPart === 'moi') return { id: null, kind, date: isoDate(), title: '', data: {} };
  const doc = await api('GET', '/docs/' + idPart);
  if (doc.wh && doc.wh !== S.wh) await switchWh(doc.wh, true);
  return doc;
}
async function saveDoc(doc) {
  const body = { kind: doc.kind, date: doc.date, title: doc.title, data: doc.data };
  const res = doc.id ? await api('PUT', '/docs/' + doc.id, body) : await api('POST', '/docs', body);
  S.dirty = false;
  toast('Đã lưu');
  if (!doc.id) { doc.id = res.id; setHashSilently(`#/${DOC_KINDS[doc.kind].path}/${res.id}`); }
  return true;
}
async function deleteDoc(doc) {
  if (!doc.id || !(await ask('Xóa biên bản này?'))) return;
  if (await guard(() => api('DELETE', '/docs/' + doc.id))) { S.dirty = false; go('#/' + DOC_KINDS[doc.kind].path); }
}

/* ============================================================ Kiểm kê */
async function viewStocktake(main, m) {
  const doc = await loadDoc('stocktake', m[1]);
  const ktick = new Set(); // mã đã tích ở đầu dòng (để in)
  const s = S.meta.settings;
  const d = doc.data;
  d.counter = d.counter || S.user || ''; d.keeper = d.keeper || '';
  d.threshold = d.threshold === undefined ? (s.stocktake_threshold || 0.01) : d.threshold;
  d.rows = d.rows || [];
  const view = { grp: '', onlyDiff: false, q: '' };
  setTitle('Biên bản kiểm kê kho');

  async function fetchBook(keepActual) {
    const stock = await api('GET', '/report/stock?date=' + doc.date);
    const old = Object.fromEntries(d.rows.map(r => [r.code, r]));
    d.rows = activeProducts().map(p => ({
      code: p.code, name: p.name, unit: p.unit, grp: p.grp, price: p.price || 0, book: stock[p.code] || 0,
      actual: keepActual && old[p.code] ? old[p.code].actual : null, cause: keepActual && old[p.code] ? old[p.code].cause : '',
    }));
    d.snapshot_at = new Date().toLocaleString('vi-VN');
  }
  if (!doc.id) await fetchBook(false);

  function calc(r) {
    if (r.actual === null || r.actual === undefined || r.actual === '') return { diff: null };
    const diff = +(r.actual - r.book).toFixed(6);
    const pct = r.book === 0 ? (r.actual === 0 ? 0 : 1) : diff / r.book;
    const val = diff * (r.price || 0);
    let ev = 'Khớp';
    if (diff !== 0) ev = Math.abs(pct) > d.threshold ? (diff > 0 ? 'Thừa - vượt ngưỡng' : 'Thiếu - vượt ngưỡng') : (diff > 0 ? 'Thừa (trong ngưỡng)' : 'Thiếu (trong ngưỡng)');
    return { diff, pct, val, ev };
  }
  function draw() {
    const groups = Array.from(new Set(d.rows.map(r => r.grp).filter(Boolean)));
    main.innerHTML = `<div class="card"><div class="grid c4">
        <label class="field">Ngày kiểm kê<input type="date" id="k-date" value="${doc.date}"></label>
        <label class="field">Người kiểm kê<input id="k-counter" list="dl-people" value="${esc(d.counter)}"></label>
        <label class="field">Thủ kho<input id="k-keeper" list="dl-people" value="${esc(d.keeper)}"></label>
        <label class="field">Ngưỡng lệch cho phép (%)<input id="k-thr" class="num" value="${fmt(d.threshold * 100)}"></label>
      </div>${datalist('dl-people', S.meta.people)}
      <p class="hint">Tồn sổ sách lấy theo sổ đến hết ngày kiểm kê${d.snapshot_at ? ' (chốt lúc ' + esc(d.snapshot_at) + ')' : ''}. Nếu sau đó có thêm phiếu trong ngày, bấm "Cập nhật tồn sổ".</p></div>
      <div id="k-kpi" class="kpis"></div>
      <div class="toolbar"><label class="field">Nhóm<select id="k-grp">${options(groups, view.grp, 'Tất cả')}</select></label>
        <label class="field grow">Tìm<input id="k-q" value="${esc(view.q)}"></label>
        <label class="check"><input type="checkbox" id="k-diff" ${view.onlyDiff ? 'checked' : ''}> Chỉ dòng lệch</label>
        <button class="btn sm" id="k-tick-only" hidden></button></div>
      <div class="table-wrap"><table class="data" id="k-table"><thead><tr>${TICK_TH}<th>STT</th><th>Mã hàng</th><th>Tên hàng</th><th>ĐVT</th><th>Nhóm</th><th class="num">Tồn sổ sách</th>
        <th class="num" style="width:120px">Tồn thực tế (đếm/cân)</th><th class="num">Chênh lệch</th><th class="num">% lệch</th><th class="num">Giá trị lệch</th><th>Đánh giá</th><th style="min-width:180px">Nguyên nhân / Hướng xử lý</th></tr></thead>
        <tbody id="k-rows"></tbody></table></div>
      <div class="form-actions">
        <button class="btn primary" id="k-save">💾 Lưu biên bản</button>
        <button class="btn" id="k-print">🖨 In biên bản</button>
        <button class="btn" id="k-print-blank">🖨 In phiếu đếm (ẩn tồn sổ)</button>
        <button class="btn" id="k-refresh">↻ Cập nhật tồn sổ</button>
        <button class="btn" id="k-adj">→ Tạo phiếu điều chỉnh (DCK) từ chênh lệch</button>
        ${doc.id ? '<button class="btn danger" id="k-del">Xóa</button>' : ''}
        <a class="btn ghost" href="#/kiem-ke">← Danh sách</a></div>`;
    drawRows();
    $('#k-date').onchange = async () => { doc.date = $('#k-date').value; markDirty(); if ((await ask('Đổi ngày: lấy lại tồn sổ theo ngày mới? (giữ số đã đếm)'))) { await fetchBook(true); drawRows(); } };
    $('#k-counter').oninput = () => { d.counter = $('#k-counter').value; markDirty(); };
    $('#k-keeper').oninput = () => { d.keeper = $('#k-keeper').value; markDirty(); };
    $('#k-thr').oninput = () => { const n = parseNum($('#k-thr').value); if (n !== null && !isNaN(n)) { d.threshold = n / 100; markDirty(); drawRows(); } };
    $('#k-grp').onchange = () => { view.grp = $('#k-grp').value; drawRows(); };
    $('#k-q').oninput = debounce(() => { view.q = $('#k-q').value; drawRows(); }, 200);
    $('#k-diff').onchange = () => { view.onlyDiff = $('#k-diff').checked; drawRows(); };
    $('#k-tick-only').onclick = () => { view.onlyTick = !view.onlyTick; drawRows(); };
    $('#k-save').onclick = () => guard(() => { doc.title = summaryTitle(); return saveDoc(doc).then(() => draw()); });
    $('#k-print').onclick = () => printStocktake(false);
    $('#k-print-blank').onclick = () => printStocktake(true);
    $('#k-refresh').onclick = async () => { if (!(await ask('Lấy lại tồn sổ sách theo sổ hiện tại? Số đã đếm được giữ nguyên.'))) return; await guard(() => fetchBook(true)); markDirty(); drawRows(); };
    $('#k-adj').onclick = makeAdjustment;
    if (doc.id) $('#k-del').onclick = () => deleteDoc(doc);
  }
  function summaryTitle() {
    const counted = d.rows.filter(r => calc(r).diff !== null);
    const off = counted.filter(r => calc(r).diff !== 0).length;
    return `Đã đếm ${counted.length} mã · ${off} mã lệch · Người kiểm kê: ${d.counter || '—'}`;
  }
  function drawKpi() {
    let counted = 0, ok = 0, over = 0, plus = 0, minus = 0;
    d.rows.forEach(r => { const c = calc(r); if (c.diff === null) return; counted++; if (c.diff === 0) ok++; if (c.ev.includes('vượt')) over++; if (c.val > 0) plus += c.val; else minus += c.val; });
    $('#k-kpi').innerHTML = `<div class="kpi"><div class="k-label">Số mã đã đếm</div><div class="k-val">${counted}/${d.rows.length}</div></div>
      <div class="kpi"><div class="k-label">Khớp</div><div class="k-val">${ok}</div></div>
      <div class="kpi ${over ? 'bad' : ''}"><div class="k-label">Lệch vượt ngưỡng</div><div class="k-val">${over}</div></div>
      <div class="kpi"><div class="k-label">Giá trị thừa (đ)</div><div class="k-val">${money(plus)}</div></div>
      <div class="kpi"><div class="k-label">Giá trị thiếu (đ)</div><div class="k-val">${money(minus)}</div></div>`;
  }
  function drawRows() {
    const tb = $('#k-rows');
    tb.innerHTML = '';
    d.rows.forEach((r, i) => {
      if (view.grp && r.grp !== view.grp) return;
      if (view.q && !matches(view.q, r.code + ' ' + r.name)) return;
      if (view.onlyDiff) { const c = calc(r); if (c.diff === null || c.diff === 0) return; }
      if (view.onlyTick && !ktick.has(r.code)) return;
      const tr = document.createElement('tr');
      tr.innerHTML = `${tickTd(ktick, r.code)}<td>${i + 1}</td><td>${esc(r.code)}</td><td class="nm">${esc(r.name)}</td><td>${esc(r.unit)}</td><td class="small">${esc(r.grp)}</td>
        <td class="num">${fmt(r.book)}</td><td><input class="num" inputmode="decimal" data-k="actual" value="${r.actual === null || r.actual === undefined ? '' : esc(fmt(r.actual))}"></td>
        <td class="num" data-o="diff"></td><td class="num" data-o="pct"></td><td class="num" data-o="val"></td><td data-o="ev"></td>
        <td><input data-k="cause" value="${esc(r.cause || '')}"></td>`;
      const upd = () => {
        const c = calc(r);
        $('[data-o=diff]', tr).innerHTML = c.diff === null ? '' : `<span class="${c.diff < 0 ? 'neg' : c.diff > 0 ? 'pos' : ''}">${fmt(c.diff)}</span>`;
        $('[data-o=pct]', tr).textContent = c.diff === null ? '' : fmt(c.pct * 100, 1) + '%';
        $('[data-o=val]', tr).textContent = c.diff === null || !c.val ? '' : money(c.val);
        $('[data-o=ev]', tr).innerHTML = c.diff === null ? '' : `<span class="badge ${c.ev === 'Khớp' ? 'ok' : c.ev.includes('vượt') ? 'bad' : 'warn'}">${esc(c.ev)}</span>`;
        drawKpi();
      };
      $('[data-k=actual]', tr).oninput = e => { const n = parseNum(e.target.value); r.actual = n === null || isNaN(n) ? null : n; markDirty(); upd(); };
      $('[data-k=actual]', tr).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const nx = tr.nextElementSibling; if (nx) $('[data-k=actual]', nx).focus(); } };
      $('[data-k=cause]', tr).oninput = e => { r.cause = e.target.value; markDirty(); };
      tb.appendChild(tr);
      upd();
    });
    drawKpi();
    bindTicks($('#k-table'), ktick, () => {
      $('#k-print').textContent = ktick.size ? `🖨 In biên bản (${ktick.size} mã đã tích)` : '🖨 In biên bản';
      $('#k-print-blank').textContent = ktick.size ? `🖨 In phiếu đếm (${ktick.size} mã đã tích)` : '🖨 In phiếu đếm (ẩn tồn sổ)';
      if (view.onlyTick && (!ktick.size || $$('#k-rows input[data-tick]').some(b => !b.checked))) { if (!ktick.size) view.onlyTick = false; setTimeout(drawRows); }
      tickOnlyBtn($('#k-tick-only'), ktick, view.onlyTick);
    });
  }
  async function printStocktake(blind) {
    const all = ktick.size ? d.rows.filter(r => ktick.has(r.code)) : d.rows.filter(r => !view.grp || r.grp === view.grp);
    const sel = await pickOrTicks(ktick, { title: blind ? 'Chọn sản phẩm in phiếu đếm' : 'Chọn sản phẩm in biên bản kiểm kê', items: all, key: blind ? 'kkdem' : 'kk' });
    if (!sel) return;
    const rows = all.filter(r => sel.has(r.code));
    const body = rows.map((r, i) => {
      const c = calc(r);
      return blind
        ? `<tr><td class="c">${i + 1}</td><td>${esc(r.code)}</td><td>${esc(r.name)}</td><td class="c">${esc(r.unit)}</td><td style="height:22px"></td><td></td></tr>`
        : `<tr><td class="c">${i + 1}</td><td>${esc(r.code)}</td><td>${esc(r.name)}</td><td class="c">${esc(r.unit)}</td><td class="n">${fmt(r.book)}</td>
          <td class="n">${c.diff === null ? '' : fmt(r.actual)}</td><td class="n">${c.diff === null ? '' : fmt(c.diff)}</td><td class="n">${c.diff === null ? '' : fmt(c.pct * 100, 1) + '%'}</td>
          <td class="n">${c.val ? money(c.val) : ''}</td><td>${c.diff === null ? '' : esc(c.ev)}</td><td>${esc(r.cause || '')}</td></tr>`;
    }).join('');
    printHtml(`<div class="doc ${blind ? '' : 'landscape'}">${docHead('', '')}<div class="d-title">${blind ? 'Phiếu đếm kiểm kê kho' : 'Biên bản kiểm kê kho'}</div>
      <div class="d-sub">Thời điểm kiểm kê: ngày ${vnDate(doc.date)}${pickNote(rows.length < d.rows.length ? sel : null)}</div>
      <div class="d-info"><div>Người kiểm kê: <b>${esc(d.counter)}</b> &nbsp;&nbsp; Thủ kho: <b>${esc(d.keeper)}</b>${blind ? '' : ` &nbsp;&nbsp; Ngưỡng lệch cho phép: ${fmt(d.threshold * 100)}%`}</div></div>
      <table class="t"><thead><tr>${blind ? '<th>STT</th><th>Mã hàng</th><th>Tên hàng</th><th>ĐVT</th><th style="width:22%">Tồn thực tế (đếm/cân)</th><th style="width:20%">Ghi chú</th>'
        : '<th>STT</th><th>Mã hàng</th><th>Tên hàng</th><th>ĐVT</th><th>Tồn sổ sách</th><th>Tồn thực tế</th><th>Chênh lệch</th><th>% lệch</th><th>Giá trị lệch (đ)</th><th>Đánh giá</th><th>Nguyên nhân / Hướng xử lý</th>'}</tr></thead>
      <tbody>${body}</tbody></table>
      ${signBlock([['Người kiểm kê', d.counter], ['Thủ kho', d.keeper], ['Kế toán', '']])}</div>`, blind ? 'portrait' : 'landscape', (blind ? 'phieu-dem-' : 'kiem-ke-') + doc.date);
  }
  async function makeAdjustment() {
    const rows = d.rows.filter(r => { const c = calc(r); return c.diff !== null && c.diff !== 0; });
    if (!rows.length) return toast('Không có dòng chênh lệch để điều chỉnh', true);
    if (S.dirty && !(await ask('Biên bản chưa lưu. Vẫn tạo phiếu điều chỉnh? (nên Lưu trước)'))) return;
    store('voucherDraft', {
      wh: S.wh, type: 'D', date: doc.date, from_party: S.meta.warehouse.name, giver: d.counter, receiver: d.keeper,
      reason: 'Điều chỉnh về theo số kiểm kê thực tế', doc_ref: 'Biên bản kiểm kê ngày ' + vnDate(doc.date),
      lines: rows.map(r => ({ product_code: r.code, qty: calc(r).diff, price: r.price || 0, note: r.cause || '' })),
    });
    S.dirty = false;
    go('#/phieu/moi?type=D&draft=1');
  }
  draw();
}

/* ============================================================ Bàn giao kho */
async function viewHandover(main, m) {
  const doc = await loadDoc('handover', m[1]);
  const htick = new Set(); // mã đã tích ở đầu dòng (để in)
  let hOnly = false; // chỉ xem mã đã tích
  const d = doc.data;
  Object.assign(d, Object.assign({ warehouse: S.meta.warehouse.name, giver_name: S.user, giver_title: '', receiver_name: '', receiver_title: '', witness: '',
    reason: 'Bàn giao ca', scope: 'Tất cả', conclusion: '', rows: [] }, d));
  setTitle('Biên bản bàn giao hàng tồn kho');
  const groups = Array.from(new Set(S.meta.products.map(p => p.grp).filter(Boolean)));

  async function fetchRows() {
    const stock = await api('GET', '/report/stock?date=' + doc.date);
    const old = Object.fromEntries(d.rows.map(r => [r.code, r]));
    d.rows = activeProducts().filter(p => Math.abs(stock[p.code] || 0) > 1e-9 && (d.scope === 'Tất cả' || !d.scope || p.grp === d.scope)).map(p => {
      const o = old[p.code] || {};
      return { code: p.code, name: p.name, unit: p.unit, grp: p.grp, price: p.price || 0, book: stock[p.code] || 0,
        actual: o.actual === undefined ? null : o.actual, status: o.status || 'Tốt', note: o.note || '' };
    });
  }
  if (!doc.id) await fetchRows();
  const val = r => ((r.actual === null || r.actual === undefined) ? r.book : r.actual) * (r.price || 0);

  function draw() {
    main.innerHTML = `<div class="card"><div class="grid c4">
      <label class="field">Ngày bàn giao<input type="date" id="h-date" value="${doc.date}"></label>
      <label class="field">Kho<input id="h-wh" value="${esc(d.warehouse)}"></label>
      <label class="field">Lý do bàn giao<select id="h-reason">${options(HANDOVER_REASONS, d.reason)}</select></label>
      <label class="field">Phạm vi hàng<select id="h-scope">${options(['Tất cả'].concat(groups), d.scope)}</select></label>
      <label class="field">Bên giao – Họ tên<input id="h-gn" list="dl-people" value="${esc(d.giver_name)}"></label>
      <label class="field">Bên giao – Chức vụ<input id="h-gt" value="${esc(d.giver_title)}"></label>
      <label class="field">Bên nhận – Họ tên<input id="h-rn" list="dl-people" value="${esc(d.receiver_name)}"></label>
      <label class="field">Bên nhận – Chức vụ<input id="h-rt" value="${esc(d.receiver_title)}"></label>
      <label class="field span2">Người chứng kiến (họ tên / chức vụ)<input id="h-w" value="${esc(d.witness)}"></label>
      <label class="field span2">Ý kiến / kết luận<input id="h-c" value="${esc(d.conclusion)}"></label>
      </div>${datalist('dl-people', S.meta.people)}
      <p class="hint">Danh sách gồm các mã có tồn sổ ≠ 0 tính đến hết ngày bàn giao. Đổi ngày / phạm vi rồi bấm "Lấy lại danh sách tồn".</p></div>
      <div id="h-kpi" class="kpis"></div>
      <div class="table-wrap"><table class="data" id="h-table"><thead><tr>${TICK_TH}<th>STT</th><th>Mã hàng</th><th>Tên hàng hóa</th><th>ĐVT</th><th class="num">Tồn sổ sách</th>
      <th class="num" style="width:120px">SL thực tế bàn giao</th><th class="num">Chênh lệch</th><th class="num">Giá trị tồn</th><th>Tình trạng hàng</th><th>Ghi chú</th></tr></thead><tbody id="h-rows"></tbody></table></div>
      <div class="form-actions"><button class="btn primary" id="h-save">💾 Lưu biên bản</button><button class="btn primary" id="h-saveprint">💾🖨 Lưu &amp; in</button><button class="btn" id="h-print">🖨 In biên bản</button>
      <button class="btn" id="h-refresh">↻ Lấy lại danh sách tồn</button><button class="btn sm" id="h-tick-only" hidden></button>${doc.id ? '<button class="btn danger" id="h-del">Xóa</button>' : ''}<a class="btn ghost" href="#/ban-giao">← Danh sách</a></div>`;
    const b = (id, k) => { $(id).oninput = $(id).onchange = () => { d[k] = $(id).value; markDirty(); }; };
    b('#h-wh', 'warehouse'); b('#h-reason', 'reason'); b('#h-gn', 'giver_name'); b('#h-gt', 'giver_title'); b('#h-rn', 'receiver_name');
    b('#h-rt', 'receiver_title'); b('#h-w', 'witness'); b('#h-c', 'conclusion');
    $('#h-date').onchange = () => { doc.date = $('#h-date').value; markDirty(); };
    $('#h-scope').onchange = () => { d.scope = $('#h-scope').value; markDirty(); };
    $('#h-refresh').onclick = async () => { await guard(fetchRows); markDirty(); drawRows(); };
    const save = () => guard(async () => { doc.title = `${d.reason}: ${d.giver_name || '—'} → ${d.receiver_name || '—'} (${d.rows.length} mã)`; await saveDoc(doc); draw(); return true; });
    $('#h-save').onclick = save;
    $('#h-saveprint').onclick = async () => { if (await save()) printIt(); }; // lưu xong mở bản in luôn
    $('#h-print').onclick = printIt;
    $('#h-tick-only').onclick = () => { hOnly = !hOnly; drawRows(); };
    if (doc.id) $('#h-del').onclick = () => deleteDoc(doc);
    drawRows();
  }
  function stats() {
    const counted = d.rows.filter(r => r.actual !== null && r.actual !== undefined);
    return { n: d.rows.length, counted: counted.length, off: counted.filter(r => Math.abs(r.actual - r.book) > 1e-9).length,
      bad: d.rows.filter(r => r.status && r.status !== 'Tốt').length, value: d.rows.reduce((a, r) => a + val(r), 0) };
  }
  function drawKpi() {
    const st = stats();
    $('#h-kpi').innerHTML = `<div class="kpi"><div class="k-label">Số mã bàn giao</div><div class="k-val">${st.n}</div></div>
      <div class="kpi"><div class="k-label">Đã đếm</div><div class="k-val">${st.counted}</div></div>
      <div class="kpi ${st.off ? 'bad' : ''}"><div class="k-label">Mã lệch</div><div class="k-val">${st.off}</div></div>
      <div class="kpi ${st.bad ? 'warn' : ''}"><div class="k-label">Mã có vấn đề</div><div class="k-val">${st.bad}</div></div>
      <div class="kpi"><div class="k-label">Giá trị tồn (đ)</div><div class="k-val">${money(st.value)}</div></div>`;
  }
  function drawRows() {
    const tb = $('#h-rows');
    tb.innerHTML = '';
    d.rows.forEach((r, i) => {
      if (hOnly && !htick.has(r.code)) return;
      const tr = document.createElement('tr');
      tr.innerHTML = `${tickTd(htick, r.code)}<td>${i + 1}</td><td>${esc(r.code)}</td><td class="nm">${esc(r.name)}</td><td>${esc(r.unit)}</td><td class="num">${fmt(r.book)}</td>
        <td><input class="num" inputmode="decimal" data-k="actual" value="${r.actual === null || r.actual === undefined ? '' : esc(fmt(r.actual))}"></td>
        <td class="num" data-o="diff"></td><td class="num" data-o="val"></td><td><select data-k="status">${options(ITEM_STATUS, r.status)}</select></td>
        <td><input data-k="note" value="${esc(r.note)}"></td>`;
      const upd = () => {
        const has = r.actual !== null && r.actual !== undefined;
        const df = has ? +(r.actual - r.book).toFixed(6) : null;
        $('[data-o=diff]', tr).innerHTML = df === null ? '' : `<span class="${df < 0 ? 'neg' : df > 0 ? 'pos' : ''}">${fmt(df)}</span>`;
        $('[data-o=val]', tr).textContent = fmtBlank0(Math.round(val(r)));
        drawKpi();
      };
      $('[data-k=actual]', tr).oninput = e => { const n = parseNum(e.target.value); r.actual = n === null || isNaN(n) ? null : n; markDirty(); upd(); };
      $('[data-k=actual]', tr).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const nx = tr.nextElementSibling; if (nx) $('[data-k=actual]', nx).focus(); } };
      $('[data-k=status]', tr).onchange = e => { r.status = e.target.value; markDirty(); drawKpi(); };
      $('[data-k=note]', tr).oninput = e => { r.note = e.target.value; markDirty(); };
      tb.appendChild(tr);
      upd();
    });
    if (!d.rows.length) tb.innerHTML = '<tr><td colspan="11" class="muted">Không có mã nào còn tồn trong phạm vi này.</td></tr>';
    drawKpi();
    bindTicks($('#h-table'), htick, () => {
      $('#h-print').textContent = htick.size ? `🖨 In biên bản (${htick.size} mã đã tích)` : '🖨 In biên bản';
      if (hOnly && (!htick.size || $$('#h-rows input[data-tick]').some(b => !b.checked))) { if (!htick.size) hOnly = false; setTimeout(drawRows); }
      tickOnlyBtn($('#h-tick-only'), htick, hOnly);
    });
  }
  async function printIt() {
    const sel = await pickOrTicks(htick, { title: 'Chọn sản phẩm in biên bản bàn giao', items: d.rows, key: 'bg' });
    if (!sel) return;
    const rows = d.rows.filter(r => sel.has(r.code)), counted = rows.filter(r => r.actual !== null && r.actual !== undefined);
    const st = { n: rows.length, counted: counted.length, off: counted.filter(r => Math.abs(r.actual - r.book) > 1e-9).length,
      bad: rows.filter(r => r.status && r.status !== 'Tốt').length, value: rows.reduce((a, r) => a + val(r), 0) };
    const no = 'BG-' + doc.date.replace(/-/g, '');
    printHtml(`<div class="doc landscape">${docHead('Biên bản nội bộ', 'Số: ' + no)}<div class="d-title">Biên bản bàn giao hàng tồn kho</div>
      <div class="d-info"><div>Ngày: <b>${vnDate(doc.date)}</b> &nbsp;&nbsp; Kho: <b>${esc(d.warehouse)}</b></div>
      <div>BÊN GIAO: Họ tên: <b>${esc(d.giver_name)}</b> &nbsp; Chức vụ: ${esc(d.giver_title)}</div>
      <div>BÊN NHẬN: Họ tên: <b>${esc(d.receiver_name)}</b> &nbsp; Chức vụ: ${esc(d.receiver_title)}</div>
      <div>CHỨNG KIẾN: ${esc(d.witness)}</div><div>Lý do bàn giao: ${esc(d.reason)} &nbsp;&nbsp; Phạm vi hàng: ${esc(d.scope)}</div>
      <div>→ Hai bên cùng kiểm đếm và bàn giao ${st.n} mã hàng có tồn như sau:</div></div>
      <table class="t"><thead><tr><th>STT</th><th>Mã hàng</th><th>Tên hàng hóa</th><th>ĐVT</th><th>Tồn sổ sách</th><th>SL thực tế bàn giao</th><th>Chênh lệch</th><th>Giá trị tồn (đ)</th><th>Tình trạng hàng</th><th>Ghi chú</th></tr></thead>
      <tbody>${rows.map((r, i) => { const has = r.actual !== null && r.actual !== undefined; return `<tr><td class="c">${i + 1}</td><td>${esc(r.code)}</td><td>${esc(r.name)}</td><td class="c">${esc(r.unit)}</td>
        <td class="n">${fmt(r.book)}</td><td class="n">${has ? fmt(r.actual) : ''}</td><td class="n">${has ? fmt(+(r.actual - r.book).toFixed(6)) : ''}</td><td class="n">${fmtBlank0(Math.round(val(r)))}</td>
        <td>${esc(r.status)}</td><td>${esc(r.note)}</td></tr>`; }).join('')}
      <tr class="sum"><td colspan="4" class="c">CỘNG</td><td class="n">${st.n} mã</td><td class="n">Đã đếm ${st.counted}</td><td class="n">${st.off} mã lệch</td><td class="n">${money(st.value)}</td><td>${st.bad} mã có vấn đề</td><td></td></tr></tbody></table>
      <div class="d-foot"><div>Ý kiến / kết luận: ${esc(d.conclusion) || dots}</div>
      <div>Bên nhận đã kiểm đếm và nhận đủ số lượng hàng tồn theo cột "SL thực tế bàn giao" và chịu trách nhiệm quản lý kể từ thời điểm bàn giao.</div></div>
      ${signBlock([['Bên giao', d.giver_name], ['Bên nhận', d.receiver_name], ['Người chứng kiến', d.witness], ['Quản lý / Kế toán', '']])}</div>`, 'landscape', no);
  }
  draw();
}

/* ============================================================ Phân tuyến giao hàng (kho TP) */
// Danh sách khách đặt hàng mỗi ngày (sheet "14.10"… của file báo cáo tuyến lẻ): lấy khách TRẠNG THÁI = HOẠT ĐỘNG,
// tự gán tuyến theo cột QUẬN / địa chỉ (quy tắc từ khóa sửa được), tuyến chọn tay được nhớ theo mã khách.
const DEFAULT_ROUTE_RULES = [
  { code: 'HM', kw: 'hóc môn, củ chi' },
  { code: 'TBTP', kw: 'tân bình, tân phú' },
  { code: 'BTBC', kw: 'bình tân, bình chánh' },
  { code: 'TD', kw: 'thủ đức, quận 2, quận 9' },
  { code: 'BTH', kw: 'bình thạnh' },
  { code: 'GV', kw: 'gò vấp' },
  { code: 'BD', kw: 'bình dương, thủ dầu một, dĩ an, thuận an, bến cát, tân uyên' },
  { code: 'Q12', kw: 'quận 12' },
  { code: 'Q1PN', kw: 'quận 1, phú nhuận, quận 3, quận 8' },
  { code: 'Qle', kw: 'quận 4, quận 5, quận 6, quận 7, quận 10, quận 11, nhà bè, cần giờ' },
  { code: 'AS', kw: 'chành xe' },
];
// Cột không lấy vào số lượng giao (vd "SỐ TÚI 50" – kho không cần cập nhật)
const SKIP_COL = h => /(^| )tui( |$)/.test(h);
const RT_META = ['quan', 'tuyen', 'crm', 'khach', 'sdt', 'ghi chu', 'bill', 'nguoi', 'trang thai', 'tinh trang', 'cong no', 'tai xe'];
function normPlace(s) {
  return ' ' + noAccent(s).replace(/[^a-z0-9]+/g, ' ').replace(/\b(?:q|quan)\s*(\d{1,2})\b/g, 'quan $1').replace(/\s+/g, ' ').trim() + ' ';
}
function routingCfg() {
  const r = S.meta.settings.routing || {};
  return { rules: (r.rules && r.rules.length ? r.rules : DEFAULT_ROUTE_RULES).map(x => ({ code: x.code, kw: x.kw || '' })), memory: Object.assign({}, r.memory) };
}
function routeList() {
  const seen = new Set();
  return S.meta.routes.filter(r => { const c = r.code.trim(); if (!c || seen.has(c.toLowerCase())) return false; seen.add(c.toLowerCase()); return true; })
    .map(r => ({ code: r.code.trim(), name: r.name.trim() }));
}
// Tìm tuyến theo từ khóa; cột Quận lấy từ khóa đứng trước nhất, địa chỉ lấy từ khóa đứng sau cùng (quận thường ở cuối địa chỉ)
function matchRule(textIn, rules, fromEnd) {
  const hay = normPlace(textIn);
  if (hay.trim() === '') return '';
  let best = null;
  for (const r of rules) {
    for (const k of String(r.kw).split(/[,;\n]/)) {
      const kw = normPlace(k);
      if (kw.trim() === '') continue;
      const pos = fromEnd ? hay.lastIndexOf(kw) : hay.indexOf(kw);
      if (pos < 0) continue;
      const better = !best || (fromEnd ? pos > best.pos : pos < best.pos) || (pos === best.pos && kw.length > best.len);
      if (better) best = { pos, len: kw.length, code: r.code };
    }
  }
  return best ? best.code : '';
}
// Mã CRM (cột CRM) dùng làm mã khách chính; dòng chưa có mã CRM thì dùng mã đầu tên khách (K1326, KH0306…)
const crmCode = s => String(s || '').replace(/\s+/g, '').toUpperCase();
const custKeys = row => [row.crm, row.code].map(crmCode).filter(Boolean);
// Sheet "khách tuyến 1-2-3": tuyến ghi sẵn ở cột A (T1, T 3, "chiều … giao") -> mã tuyến trong danh mục (trùng mã, hoặc từ khóa
// trong Quy tắc chia tuyến, vd ghi "t1, t2" cho tuyến kebab đêm); không khớp thì dùng chính nhãn trong sheet làm mã tuyến
// Mặc định của kho: T1, T2 = tuyến kebab đêm; T3 = khách qua lấy (tuyến 3 kebab); "chiều … giao" = tuyến kebab chiều (Cương)
const SHEET_ROUTE_DEFAULTS = [
  [/^t\s*[12]$/, ['kebabdem', 'tuyen1+2']],
  [/^t\s*3$/, ['tuyen3']],
  [/^chieu/, ['kebabchieu']],
];
function sheetRouteCode(label, cfg) {
  const lb = String(label || '').replace(/\s+/g, ' ').trim();
  const tn = lb.match(/^t\s*(\d+)$/i);
  const code = tn ? 'T' + tn[1] : lb;
  const flat = x => noAccent(x).replace(/\s+/g, '');
  const routes = routeList();
  const hit = routes.find(r => flat(r.code) === flat(code));
  if (hit) return hit.code;
  const byRule = matchRule(code, cfg.rules, false);
  if (byRule) return byRule;
  for (const [re, keys] of SHEET_ROUTE_DEFAULTS) {
    if (!re.test(noAccent(lb))) continue;
    const r = routes.find(x => keys.some(k => flat(x.code).includes(k) || flat(x.name).includes(k)));
    if (r) return r.code;
  }
  return code;
}
function autoRoute(row, cfg) {
  if (row.grp) return [sheetRouteCode(row.grp, cfg), 'cột tuyến của sheet'];
  if (row.rt) return [sheetRouteCode(row.rt, cfg), 'web đóng hàng'];
  const key = custKeys(row).find(k => cfg.memory[k]);
  if (key) return [cfg.memory[key], 'nhớ'];
  let c = matchRule(row.q, cfg.rules, false);
  if (c) return [c, 'quận'];
  c = matchRule(row.addr || row.cust, cfg.rules, true);
  return c ? [c, 'địa chỉ'] : ['', ''];
}
// Bảng dán từ Google Sheet / Excel: ưu tiên dạng HTML (giữ đúng ô có xuống dòng), không có thì đọc dạng chữ (tab / dấu phẩy)
function tableFromHtml(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const t = doc.querySelector('table');
  if (!t) return null;
  // ô gộp nhiều dòng (rowspan, vd cột Tuyến của sheet tuyến 1-2-3) được chép xuống từng dòng để cột không bị lệch
  const rows = [], carry = [];
  t.querySelectorAll('tr').forEach((tr, ri) => {
    const r = [];
    let ci = 0;
    const fill = () => { while (carry[ci] && carry[ci].until > ri) { r.push(carry[ci].text); ci++; } };
    for (const td of tr.querySelectorAll('td,th')) {
      fill();
      const text = (td.innerText || td.textContent || '').trim();
      const cs = +td.getAttribute('colspan') || 1, rs = +td.getAttribute('rowspan') || 1;
      for (let i = 0; i < cs; i++) {
        r.push(i ? '' : text);
        carry[ci] = rs > 1 ? { until: ri + rs, text: i ? '' : text } : null;
        ci++;
      }
    }
    fill();
    rows.push(r);
  });
  return rows;
}
function tableFromText(txt) {
  const first = (txt.split('\n')[0] || '');
  const sep = first.includes('\t') ? '\t' : (first.split(';').length > first.split(',').length ? ';' : ',');
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    if (q) {
      if (ch === '"') { if (txt[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch;
    } else if (ch === '"' && cell === '') q = true;
    else if (ch === sep) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && txt[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
function splitCustomer(s) {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  const m = t.match(/^(k\s?h?\s?\d+[a-z]?)\s*[-–:]\s*(.*)$/i);
  let code = '', rest = t;
  if (m) { code = m[1].replace(/\s/g, '').toUpperCase(); rest = m[2]; }
  const i = rest.search(/\s[-–]\s/);
  return i < 0 ? { code, name: rest, addr: '' } : { code, name: rest.slice(0, i).trim(), addr: rest.slice(i).replace(/^\s*[-–]\s*/, '').trim() };
}
// Đọc bảng của 1 sheet ngày -> { cols: tên cột sản phẩm, rows: khách đang HOẠT ĐỘNG, total, skipped }
function parseOrderSheet(table) {
  const H = c => noAccent(c).replace(/\s+/g, ' ').trim();
  const t123 = parseRouteGroupSheet(table, H);
  if (t123) return t123;
  let hi = table.findIndex((r, i) => i < 15 && r.some(c => H(c) === 'quan') && r.some(c => H(c).startsWith('trang thai')));
  let col, cols = [], pcols = [];
  if (hi >= 0) {
    const h = table[hi].map(H);
    const find = f => h.findIndex(f);
    col = { q: find(x => x === 'quan'), crm: find(x => x === 'crm'), cust: find(x => x.startsWith('khach')), phone: find(x => x.includes('sdt') || x.includes('dien thoai')),
      note: find(x => x.startsWith('ghi chu')), status: find(x => x.startsWith('trang thai')), pay: find(x => x.startsWith('tinh trang')),
      rt: find(x => x === 'tuyen') }; // cột TUYẾN: tuyến web Đóng hàng An Tâm đã chia sẵn
    const lastMeta = h.reduce((a, x, i) => (RT_META.some(k => x.startsWith(k)) ? i : a), -1);
    h.forEach((x, i) => { if (i > lastMeta && x && !SKIP_COL(x)) { pcols.push(i); cols.push(String(table[hi][i]).replace(/\s+/g, ' ').trim()); } });
  } else {
    // dán không kèm dòng tiêu đề: dùng vị trí cột của mẫu báo cáo (A Quận, B CRM, C Khách, D SĐT, E Ghi chú, I Trạng thái, J Tình trạng, P→AE sản phẩm)
    col = { q: 0, crm: 1, cust: 2, phone: 3, note: 4, status: 8, pay: 9, rt: -1 };
    cols = ['22 CM', '25 CM', '28 CM', '31 CM', '34 CM', 'BÁNH TƯƠI 1', 'BÁNH TƯƠI 2', 'BÁNH TƯƠI 3', 'BÁNH TƯƠI 4', 'VÀNG', 'MÈ ĐEN', 'MÈ TRẮNG', 'THAN TRE', 'CÂY THỊT 5KG', 'CÂY THỊT 18KG', 'SẢN PHẨM KHÁC'];
    pcols = cols.map((_, i) => 15 + i);
  }
  const g = (r, i) => (i >= 0 && r[i] != null ? String(r[i]).replace(/\s+/g, ' ').trim() : '');
  const rows = []; let total = 0;
  for (const r of table.slice(hi + 1)) {
    const cust = g(r, col.cust);
    if (!cust || H(cust).startsWith('khach dat hang')) continue;
    total++;
    if (!H(g(r, col.status)).includes('hoat dong')) continue;
    const qty = {};
    pcols.forEach((ci, k) => { const n = parseNum(r[ci]); if (n && !isNaN(n)) qty[k] = n; });
    const c = splitCustomer(cust);
    rows.push({ q: g(r, col.q), crm: crmCode(g(r, col.crm)), cust, code: c.code, name: c.name, addr: c.addr, phone: g(r, col.phone), note: g(r, col.note),
      pay: g(r, col.pay), qty, route: '', src: '', rt: g(r, col.rt) });
  }
  return { cols, rows, total, header: hi >= 0 };
}
// Mẫu "2-KHÁCH TUYẾN 123": A = tuyến (ô gộp), B CRM, C Tên khách hàng (địa chỉ), D SĐT, E trạng thái (không tiêu đề),
// các cột sản phẩm (22CM, 25 CM, …, VÀNG, ĐEN, CÂY THỊT (KG)), GHI CHÚ; bỏ dòng TỔNG BÁNH / DOANH THU
function parseRouteGroupSheet(table, H) {
  const hi = table.findIndex((r, i) => i < 15 && r.some(c => H(c) === 'crm') && r.some(c => H(c).startsWith('ten khach')) && !r.some(c => H(c) === 'quan'));
  if (hi < 0) return null;
  const h = table[hi].map(H);
  const find = f => h.findIndex(f);
  const col = { crm: find(x => x === 'crm'), cust: find(x => x.startsWith('ten khach')), phone: find(x => x.includes('sdt') || x.includes('dien thoai')),
    note: find(x => x.startsWith('ghi chu')) };
  const body = table.slice(hi + 1);
  // cột trạng thái: cột có nhiều ô "HOẠT ĐỘNG" / "NGHỈ" nhất
  let status = -1, best = 0;
  for (let c = 0; c < h.length; c++) {
    const n = body.filter(r => /^(hoat dong|nghi)$/.test(H(r[c] || ''))).length;
    if (n > best) { best = n; status = c; }
  }
  const pcols = [], cols = [];
  h.forEach((x, i) => { if (i > Math.max(col.phone, status) && x && !SKIP_COL(x) && (col.note < 0 || i < col.note)) { pcols.push(i); cols.push(String(table[hi][i]).replace(/\s+/g, ' ').trim()); } });
  const g = (r, i) => (i >= 0 && r[i] != null ? String(r[i]).replace(/\s+/g, ' ').trim() : '');
  const rows = []; let total = 0, grp = '';
  for (const r of body) {
    if (g(r, 0)) grp = g(r, 0);
    const cust = g(r, col.cust);
    const hc = H(cust);
    if (!cust || hc.startsWith('tong banh') || hc.startsWith('doanh thu')) continue;
    total++;
    if (status >= 0 && H(g(r, status)) !== 'hoat dong') continue;
    const qty = {};
    pcols.forEach((ci, k) => { const n = parseNum(String(r[ci] == null ? '' : r[ci]).replace(/\s*kg\s*$/i, '')); if (n && !isNaN(n)) qty[k] = n; });
    const c = splitCustomer(cust);
    rows.push({ q: '', crm: crmCode(g(r, col.crm)), cust, code: c.code, name: c.name, addr: c.addr || c.name, phone: g(r, col.phone), note: g(r, col.note),
      pay: '', qty, route: '', src: '', grp });
  }
  return { cols, rows, total, header: true };
}
function sheetNameFor(iso) {
  const [, m, d] = iso.split('-');
  return [`${+d}.${+m}`, `${d}.${m}`, `${+d}.${m}`, `${d}.${+m}`, `${+d}/${+m}`, `${d}-${m}`];
}

async function viewRoutingList(main) {
  setTitle('Phân tuyến giao hàng');
  const list = await api('GET', '/docs?kind=routing');
  main.innerHTML = `<div class="toolbar"><a class="btn primary" href="#/phan-tuyen/moi">+ Phân tuyến ngày mới</a>
    <button class="btn" id="rt-rules">⚙ Quy tắc chia tuyến</button></div>
    <div class="callout">Mỗi ngày: mở file báo cáo tuyến lẻ trên Google Sheet, chọn sheet của ngày (vd <b>14.10</b>), bấm <kbd>Ctrl</kbd>+<kbd>A</kbd> rồi
    <kbd>Ctrl</kbd>+<kbd>C</kbd>, vào <b>Phân tuyến ngày mới</b> và dán vào ô. Web lấy các khách có <b>TRẠNG THÁI = HOẠT ĐỘNG</b>, tự chia vào tuyến theo cột QUẬN /
    địa chỉ, rồi in danh sách giao từng tuyến.<br>File <b>"2-KHÁCH TUYẾN 123"</b> (tuyến đã sắp sẵn ở cột A) làm một <b>Phân tuyến ngày mới</b> riêng cùng ngày:
    T1, T2 → tuyến kebab đêm, T3 → tuyến 3 khách qua lấy, "chiều … giao" → kebab chiều (Cương). Người giao thấy gộp cả hai bảng của ngày.</div>
    ${list.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Ngày</th><th>Nội dung</th><th>Cập nhật</th></tr></thead><tbody>
    ${list.map(d => `<tr class="clickable" data-id="${d.id}"><td>${vnDate(d.date)}</td><td>${esc(d.title)}</td><td class="small muted">${esc(d.updated_at)}</td></tr>`).join('')}
    </tbody></table></div>` : '<p class="muted">Chưa có ngày nào được phân tuyến.</p>'}`;
  $$('tr[data-id]', main).forEach(tr => tr.onclick = () => go(`#/phan-tuyen/${tr.dataset.id}`));
  $('#rt-rules').onclick = () => editRouteRules();
}
function editRouteRules(onDone) {
  if (VIEW) return;
  const cfg = routingCfg();
  const routes = routeList();
  const byCode = Object.fromEntries(cfg.rules.map(r => [r.code.toLowerCase(), r.kw]));
  const nMem = Object.keys(cfg.memory).length;
  const { root } = openModal({
    title: 'Quy tắc chia tuyến tự động', wide: true,
    body: `<p class="hint" style="margin-top:0">Mỗi tuyến ghi các <b>quận / huyện / tỉnh</b> thuộc tuyến, cách nhau bằng dấu phẩy (gõ có dấu hay không dấu đều được;
      "Q.7", "Q7" hiểu là "quận 7"). Web so với cột <b>QUẬN</b> trước, nếu không khớp thì so với <b>địa chỉ</b> của khách.
      Khách đã được chọn tuyến bằng tay sẽ luôn vào tuyến đó (đang nhớ ${nMem} khách).</p>
      <div class="table-wrap"><table class="data"><thead><tr><th>Mã</th><th>Tuyến</th><th>Quận / khu vực thuộc tuyến</th></tr></thead><tbody>
      ${routes.map(r => `<tr><td><b>${esc(r.code)}</b></td><td class="nm">${esc(r.name)}</td><td><input data-code="${esc(r.code)}" value="${esc(byCode[r.code.toLowerCase()] || '')}" style="width:100%"></td></tr>`).join('')}
      </tbody></table></div>
      <div class="toolbar" style="margin-top:10px"><button class="btn sm" id="rr-default">Dùng lại quy tắc mặc định</button>
      ${nMem ? '<button class="btn sm danger" id="rr-forget">Quên tuyến đã chọn tay của mọi khách</button>' : ''}</div>`,
    onSave: async () => {
      const rules = $$('input[data-code]', root).map(i => ({ code: i.dataset.code, kw: i.value.trim() })).filter(r => r.kw);
      const memory = root.dataset.forget ? {} : cfg.memory;
      await api('PUT', '/settings', { routing: { rules, memory } });
      await loadMeta();
      toast('Đã lưu quy tắc chia tuyến');
      if (onDone) onDone();
      return true;
    },
  });
  const def = $('#rr-default', root);
  if (def) def.onclick = () => {
    const d = Object.fromEntries(DEFAULT_ROUTE_RULES.map(r => [r.code.toLowerCase(), r.kw]));
    $$('input[data-code]', root).forEach(i => { i.value = d[i.dataset.code.toLowerCase()] || ''; });
  };
  const fg = $('#rr-forget', root);
  if (fg) fg.onclick = () => { root.dataset.forget = '1'; fg.disabled = true; fg.textContent = 'Sẽ quên khi bấm Lưu'; };
}

async function viewRouting(main, m) {
  const doc = await loadDoc('routing', m[1]);
  const d = doc.data;
  Object.assign(d, Object.assign({ sheet: '', cols: [], rows: [], total: 0 }, d));
  setTitle('Phân tuyến giao hàng ' + vnDate(doc.date));
  const routes = routeList();
  const rName = c => { const r = routes.find(x => x.code.toLowerCase() === String(c).toLowerCase()); return r ? r.name : ''; };
  const ui = { filter: '', search: '', file: null, sheets: [], paste: null };
  const changedMemory = {};
  // Người giao từng tuyến (chọn ở bảng tổng hợp; chưa chọn thì lấy người có tuyến thường chạy) + kết quả giao từ web giao hàng
  d.assign = Object.assign({}, d.assign);
  const drivers = (S.meta.drivers || []).filter(x => x.active);
  const driverName = id => { const x = (S.meta.drivers || []).find(v => v.id === id); return x ? x.name || x.nick : ''; };
  const routeDriver = code => routeDriverOf(d, code, S.meta.drivers || []);
  let deliv = {}, locs = {};
  async function loadDeliveries() {
    if (GIAO_LINKED) return; // kết quả giao nằm ở trang Giao hàng An Tâm
    [deliv, locs] = await Promise.all([guard(() => api('GET', '/deliveries?date=' + doc.date)), guard(() => api('GET', '/locations'))]);
    deliv = deliv || {}; locs = locs || {};
    if ($('#rt-body') && d.rows.length) { const y = window.scrollY; drawBody(); window.scrollTo(0, y); }
  }
  const delivOf = r => deliv[custKeyOf(r)] || null;

  function assignAll(keepManual) {
    const cfg = routingCfg();
    d.rows.forEach(r => { if (keepManual && r.src === 'tay') return; [r.route, r.src] = autoRoute(r, cfg); });
  }
  function load(table, sheet) {
    const p = parseOrderSheet(table);
    if (!p.rows.length) throw new Error(p.total ? `Có ${p.total} khách nhưng không ai ở trạng thái HOẠT ĐỘNG.` : 'Không đọc được danh sách khách. Hãy dán cả sheet (Ctrl+A rồi Ctrl+C trên Google Sheet).');
    const old = Object.fromEntries(d.rows.filter(r => r.src === 'tay').map(r => [r.cust, r.route]));
    Object.assign(d, { sheet: sheet || d.sheet, cols: p.cols, rows: p.rows, total: p.total });
    assignAll(false);
    d.rows.forEach(r => { if (old[r.cust] !== undefined) { r.route = old[r.cust]; r.src = 'tay'; } });
    markDirty();
    toast(`Đã lấy ${p.rows.length} khách hoạt động / ${p.total} khách trong sheet`);
  }
  function groups() {
    const g = new Map();
    for (const r of d.rows) { const k = r.route || ''; if (!g.has(k)) g.set(k, []); g.get(k).push(r); }
    const order = routes.map(r => r.code);
    return Array.from(g.entries()).sort((a, b) => {
      if (!a[0]) return 1; if (!b[0]) return -1;
      const ia = order.indexOf(a[0]), ib = order.indexOf(b[0]);
      return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || a[0].localeCompare(b[0]);
    });
  }
  const sumQty = rows => { const s = {}; rows.forEach(r => Object.entries(r.qty || {}).forEach(([k, n]) => { s[k] = (s[k] || 0) + n; })); return s; };
  const qtyText = r => Object.entries(r.qty || {}).map(([k, n]) => `${esc(d.cols[k] || '?')}: <b>${fmt(n)}</b>`).join(' · ');

  function draw() {
    const sheetGuess = sheetNameFor(doc.date)[0];
    main.innerHTML = `<div class="card"><div class="grid c4">
      <label class="field">Ngày giao<input type="date" id="rt-date" value="${doc.date}"></label>
      <label class="field span2">Chọn file Excel / CSV đã tải về (nếu không dán)<input type="file" id="rt-file" accept=".xlsx,.csv,.tsv,.txt"></label>
      <label class="field" id="rt-sheet-wrap" ${ui.sheets.length ? '' : 'hidden'}>Sheet<select id="rt-sheet">${options(ui.sheets, d.sheet)}</select></label>
      </div>
      <div style="margin-top:10px"><div class="small muted" style="margin-bottom:4px">Dán danh sách khách của sheet ngày: trên Google Sheet chọn sheet <b>${esc(sheetGuess)}</b> →
        <kbd>Ctrl</kbd>+<kbd>A</kbd> → <kbd>Ctrl</kbd>+<kbd>C</kbd> → bấm vào ô dưới → <kbd>Ctrl</kbd>+<kbd>V</kbd></div>
        <textarea id="rt-paste" rows="2" placeholder="Dán vào đây…" style="width:100%;font:inherit;padding:8px;border:1px solid var(--line);border-radius:8px"></textarea></div>
      <div class="form-actions" style="margin-top:6px"><button class="btn primary" id="rt-go">⚡ Lấy khách &amp; chia tuyến</button>
      <button class="btn" id="rt-rules">⚙ Quy tắc chia tuyến</button>
      ${d.rows.length ? '<button class="btn" id="rt-reauto">↻ Chia lại tự động (giữ tuyến chọn tay)</button>' : ''}</div>
      ${d.sheet ? `<p class="hint">Đang dùng: sheet <b>${esc(d.sheet)}</b> – ${d.rows.length} khách hoạt động / ${d.total} khách.</p>` : ''}</div>
      <div id="rt-body"></div>`;
    $('#rt-date').onchange = () => { doc.date = $('#rt-date').value; setTitle('Phân tuyến giao hàng ' + vnDate(doc.date)); markDirty(); loadDeliveries(); };
    const ta = $('#rt-paste');
    ta.onpaste = e => {
      const html = e.clipboardData && e.clipboardData.getData('text/html');
      const t = html ? tableFromHtml(html) : null;
      if (t) { e.preventDefault(); ui.paste = t; ta.value = `(Đã dán ${t.length} dòng – bấm "Lấy khách & chia tuyến")`; }
      else ui.paste = null;
    };
    ta.oninput = () => { if (!ta.value.startsWith('(Đã dán')) ui.paste = null; };
    $('#rt-file').onchange = () => guard(async () => {
      const f = $('#rt-file').files[0];
      ui.file = f || null; ui.sheets = [];
      if (f && /\.xlsx$/i.test(f.name)) await readFile();
      else if (f) toast('Đã chọn ' + f.name + ' – bấm "Lấy khách & chia tuyến"');
    });
    $('#rt-sheet').onchange = () => guard(() => readFile($('#rt-sheet').value));
    $('#rt-go').onclick = () => guard(async () => {
      if (ui.paste) load(ui.paste, '(dán)');
      else if (ta.value.trim() && !ta.value.startsWith('(Đã dán')) load(tableFromText(ta.value), '(dán)');
      else if (ui.file && !/\.xlsx$/i.test(ui.file.name)) load(tableFromText(await ui.file.text()), ui.file.name);
      else if (ui.file) await readFile(d.sheet);
      else throw new Error('Hãy dán danh sách khách hoặc chọn file trước.');
      draw();
    });
    $('#rt-rules').onclick = () => editRouteRules(() => { if (d.rows.length) { assignAll(true); markDirty(); } draw(); });
    if ($('#rt-reauto')) $('#rt-reauto').onclick = () => { assignAll(true); markDirty(); draw(); toast('Đã chia lại theo quy tắc'); };
    drawBody();
  }
  async function readFile(sheet) {
    const f = ui.file;
    if (!f) return;
    const want = sheet || sheetNameFor(doc.date);
    const tryNames = Array.isArray(want) ? want : [want];
    let res = await api('POST', '/sheet-rows?sheet=' + encodeURIComponent(tryNames[0]), await f.arrayBuffer());
    const hit = tryNames.find(n => res.sheets.includes(n));
    if (hit && hit !== res.sheet) res = await api('POST', '/sheet-rows?sheet=' + encodeURIComponent(hit), await f.arrayBuffer());
    ui.sheets = res.sheets.slice().reverse();
    load(res.rows, res.sheet);
    draw();
  }

  function drawBody() {
    const box = $('#rt-body');
    if (!d.rows.length) { box.innerHTML = '<p class="muted">Chưa có danh sách khách.</p>'; return; }
    const gs = groups();
    const none = d.rows.filter(r => !r.route).length;
    const usedCols = Object.keys(sumQty(d.rows)).map(Number).sort((a, b) => a - b);
    box.innerHTML = `<div class="kpis">
      <div class="kpi"><div class="k-label">Khách hoạt động</div><div class="k-val">${d.rows.length}</div></div>
      <div class="kpi"><div class="k-label">Số tuyến</div><div class="k-val">${gs.filter(g => g[0]).length}</div></div>
      <div class="kpi ${none ? 'bad' : ''}"><div class="k-label">Chưa có tuyến</div><div class="k-val">${none}</div></div>
      <div class="kpi"><div class="k-label">Khách trong sheet</div><div class="k-val">${d.total}</div></div></div>
      <h3 style="margin:14px 0 6px">Tổng hợp theo tuyến</h3>
      <div class="table-wrap"><table class="data"><thead><tr><th>Tuyến</th><th style="width:190px">Người giao</th><th class="num">Số khách</th>${GIAO_LINKED ? '' : '<th class="num">Đã giao</th>'}${usedCols.map(k => `<th class="num">${esc(d.cols[k])}</th>`).join('')}</tr></thead><tbody>
      ${gs.map(([code, rows]) => { const s = sumQty(rows); const ok = rows.filter(r => (delivOf(r) || {}).status === 'ok').length; const bad = rows.filter(r => (delivOf(r) || {}).status === 'fail').length;
        return `<tr class="clickable ${code ? '' : 'row-bad'}" data-g="${esc(code)}"><td>${code ? `<b>${esc(code)}</b> ${esc(rName(code))}` : '<span class="badge bad">Chưa có tuyến</span>'}</td>
        <td>${code ? `<select data-assign="${esc(code)}">${options([['', '— chưa có —']].concat(drivers.map(x => [x.id, x.name || x.nick])).concat(routeDriver(code) && !drivers.some(x => x.id === routeDriver(code)) ? [[routeDriver(code), driverName(routeDriver(code)) || '(đã xóa)']] : []), routeDriver(code))}</select>
          <div class="small muted">${code in d.assign ? 'chọn cho ngày này' : routeDriver(code) ? 'tuyến thường chạy' : ''}</div>` : ''}</td>
        <td class="num">${rows.length}</td>${GIAO_LINKED ? '' : `<td class="num">${ok || bad ? `<b>${ok}</b>/${rows.length}${bad ? ` <span class="badge bad">${bad} không giao được</span>` : ''}` : ''}</td>`}${usedCols.map(k => `<td class="num">${fmtBlank0(s[k])}</td>`).join('')}</tr>`; }).join('')}
      <tr class="sum"><td>Cộng</td><td></td><td class="num">${d.rows.length}</td>${GIAO_LINKED ? '' : `<td class="num">${fmtBlank0(d.rows.filter(r => (delivOf(r) || {}).status === 'ok').length)}</td>`}${usedCols.map(k => `<td class="num">${fmtBlank0(sumQty(d.rows)[k])}</td>`).join('')}</tr></tbody></table></div>
      ${GIAO_LINKED ? '<p class="hint">Bấm <b>💾 Lưu</b> là phân tuyến <b>tự chuyển sang Giao hàng An Tâm</b> (trong khoảng 1 giờ, không cần làm gì thêm); sửa phân tuyến thì Lưu lại là tự gửi lại. Cần gấp: bấm <b>📤 Gửi ngay</b> rồi Ctrl+V ở tab Giao hàng An Tâm. Kết quả giao (ảnh, vị trí) xem ở trang Giao hàng An Tâm.</p>'
        : drivers.length ? '<p class="hint">Người giao xem tuyến của mình trên <b>web giao hàng</b> sau khi bấm <b>Lưu</b>, và bấm "Đã giao" – cột Đã giao cập nhật khi mở lại trang này (hoặc bấm ↻ Kết quả giao).</p>'
        : '<p class="hint">Chưa có tài khoản giao hàng – tạo ở <a href="#/giao-hang-tk">Danh mục › Tài khoản giao hàng</a> để mỗi người giao xem tuyến của mình trên điện thoại.</p>'}
      <div class="toolbar" style="margin-top:14px"><label class="field">Xem<select id="rt-filter">${options([['', 'Tất cả khách'], ['-', 'Chưa có tuyến']].concat(gs.filter(g => g[0]).map(g => [g[0], `${g[0]} – ${rName(g[0])} (${g[1].length})`])), ui.filter)}</select></label>
      <label class="field">Tìm khách<input id="rt-search" value="${esc(ui.search)}" placeholder="mã, tên, địa chỉ…"></label></div>
      <div class="table-wrap"><table class="data"><thead><tr><th>STT</th><th>Quận</th><th>Mã CRM</th><th>Khách hàng</th><th>Địa chỉ</th><th>SĐT</th><th>Ghi chú</th><th>Số lượng</th><th style="width:170px">Tuyến</th></tr></thead><tbody id="rt-rows"></tbody></table></div>
      <div class="form-actions"><button class="btn primary" id="rt-save">💾 Lưu</button><button class="btn" id="rt-print">🖨 In danh sách giao theo tuyến</button>
      <button class="btn" id="rt-print-sum">🖨 In tổng hợp tuyến</button><button class="btn" id="rt-csv">⬇ Tải danh sách mã CRM (Excel)</button>${doc.id ? (GIAO_LINKED ? '<button class="btn" id="rt-send" title="Không chờ tự chuyển: sao chép rồi dán ở tab Giao hàng An Tâm">📤 Gửi ngay sang Giao hàng An Tâm</button>' : '<button class="btn" id="rt-deliv">↻ Kết quả giao</button>') : ''}${doc.id ? '<button class="btn danger" id="rt-del">Xóa</button>' : ''}<a class="btn ghost" href="#/phan-tuyen">← Danh sách</a></div>`;
    $$('tr[data-g]', box).forEach(tr => tr.onclick = e => { if (e.target.closest('select')) return; ui.filter = tr.dataset.g || '-'; $('#rt-filter').value = ui.filter; drawRows(); });
    $$('select[data-assign]', box).forEach(sel => sel.onchange = () => { d.assign[sel.dataset.assign] = sel.value; markDirty(); const y = window.scrollY; drawBody(); window.scrollTo(0, y); });
    $('#rt-filter').onchange = () => { ui.filter = $('#rt-filter').value; drawRows(); };
    $('#rt-search').oninput = debounce(() => { ui.search = $('#rt-search').value; drawRows(); }, 200);
    $('#rt-save').onclick = () => guard(save);
    $('#rt-print').onclick = () => printRoutes(ui.filter && ui.filter !== '-' ? ui.filter : null);
    $('#rt-print-sum').onclick = printSummary;
    $('#rt-csv').onclick = () => guard(exportCsv);
    if (doc.id) $('#rt-del').onclick = () => deleteDoc(doc);
    if ($('#rt-deliv')) $('#rt-deliv').onclick = () => loadDeliveries().then(() => toast('Đã cập nhật kết quả giao'));
    if ($('#rt-send')) $('#rt-send').onclick = () => sendToGiao();
    drawRows();
  }
  function drawRows() {
    const tb = $('#rt-rows');
    const rows = d.rows.map((r, i) => [r, i]).filter(([r]) => (!ui.filter || (ui.filter === '-' ? !r.route : r.route === ui.filter))
      && (!ui.search || matches(ui.search, [r.crm, r.cust, r.q, r.phone, r.note].join(' '))));
    const opts = [['', '— chưa có —']].concat(routes.map(r => [r.code, `${r.code} – ${r.name}`]));
    tb.innerHTML = rows.map(([r, i], n) => `<tr class="${r.route ? '' : 'row-bad'}" data-i="${i}"><td>${n + 1}</td><td>${esc(r.q)}</td>
      <td>${r.crm ? `<b>${esc(r.crm)}</b>` : '<span class="small muted">—</span>'}</td><td class="nm"><b>${esc(r.code)}</b> ${esc(r.name)}</td><td class="small">${esc(r.addr)}${locLink(locs[custKeyOf(r)], '📌 vị trí đã lưu')}</td>
      <td class="small">${esc(r.phone)}</td><td class="small">${esc(r.note)}${r.pay ? `<br><span class="badge ${/chua/.test(noAccent(r.pay)) ? 'warn' : 'ok'}">${esc(r.pay)}</span>` : ''}</td>
      <td class="small">${qtyText(r)}</td>
      <td><select data-k="route">${options(opts.some(o => o[0] === r.route) ? opts : opts.concat([[r.route, r.route]]), r.route)}</select>
      <div class="small muted">${r.src === 'tay' ? 'chọn tay' : r.src === 'nhớ' ? 'như lần chọn tay trước' : r.src ? 'theo ' + esc(r.src) : ''}${r.grp ? ` (${esc(r.grp)})` : ''}</div>${delivBadge(delivOf(r))}</td></tr>`).join('')
      || '<tr><td colspan="9" class="muted">Không có khách nào.</td></tr>';
    fillPhotos(tb);
    $$('select[data-k=route]', tb).forEach(sel => sel.onchange = () => {
      const r = d.rows[+sel.closest('tr').dataset.i];
      r.route = sel.value; r.src = 'tay';
      custKeys(r).forEach(k => { changedMemory[k] = sel.value; });
      markDirty();
      const y = window.scrollY; drawBody(); window.scrollTo(0, y);
    });
  }
  async function save() {
    const gs = groups();
    // chỉ giữ lựa chọn người giao của các tuyến đang có khách
    Object.keys(d.assign).forEach(c => { if (!gs.some(g => g[0] === c)) delete d.assign[c]; });
    doc.title = `${d.rows.length} khách – ${gs.filter(g => g[0]).map(([c, r]) => `${c}: ${r.length}`).join(', ')}${gs.some(g => !g[0]) ? ` – chưa có tuyến: ${d.rows.filter(r => !r.route).length}` : ''}`;
    if (Object.keys(changedMemory).length) {
      const cfg = routingCfg();
      for (const [k, v] of Object.entries(changedMemory)) { if (v) cfg.memory[k] = v; else delete cfg.memory[k]; }
      await api('PUT', '/settings', { routing: { rules: (S.meta.settings.routing || {}).rules || [], memory: cfg.memory } });
      for (const k of Object.keys(changedMemory)) delete changedMemory[k];
      await loadMeta();
    }
    await saveDoc(doc);
    toast('Đã lưu phân tuyến');
    draw();
    loadDeliveries();
    if (GIAO_LINKED) await sendToGiao(true); // lưu xong tự gửi (sao chép) sang Giao hàng An Tâm
  }
  // Gửi bảng phân tuyến (đã lưu) + tài khoản người giao + danh mục tuyến sang trang Giao hàng An Tâm: sao chép rồi dán bên đó
  async function sendToGiao(afterSave) {
    if (S.dirty) return toast('Bấm 💾 Lưu trước rồi mới gửi', true);
    // để sẵn gói dữ liệu cho tác vụ tự chuyển sang Giao hàng An Tâm
    const out = await guard(() => api('POST', '/giao-sync/out?id=' + encodeURIComponent(doc.id)));
    if (afterSave) {
      if (out) toast('Đã lưu – phân tuyến sẽ tự chuyển sang Giao hàng An Tâm (trong khoảng 1 giờ). Cần gấp: bấm 📤 Gửi ngay.');
      return;
    }
    const pkg = await guard(() => api('GET', '/giao-sync?id=' + encodeURIComponent(doc.id)));
    if (!pkg) return;
    const text = JSON.stringify(pkg);
    let copied = false;
    try { await navigator.clipboard.writeText(text); copied = true; } catch (e) { copied = false; }
    const n = (pkg.doc.data.rows || []).length;
    const { root } = openModal({
      title: afterSave ? 'Đã lưu – gửi sang Giao hàng An Tâm' : 'Gửi sang Giao hàng An Tâm', wide: true,
      body: `<div class="callout" style="margin-top:0">${copied ? '✅ <b>Đã sao chép</b>' : 'Bấm vào ô dưới, <kbd>Ctrl</kbd>+<kbd>A</kbd> rồi <kbd>Ctrl</kbd>+<kbd>C</kbd> để sao chép'}
        dữ liệu phân tuyến ngày <b>${vnDate(doc.date)}</b> (${n} khách, ${Object.keys(pkg.drivers || {}).length} tài khoản người giao).</div>
        <ol style="margin:0 0 12px;padding-left:20px;line-height:1.7"><li>Sang tab <a href="${esc(GIAO_URL)}" target="_blank" rel="noopener"><b>Giao hàng An Tâm ↗</b></a> (đang ở phần quản lý).</li>
        <li>Bấm <kbd>Ctrl</kbd>+<kbd>V</kbd> – trang tự nhận và báo "Đã nhận phân tuyến".</li>
        <li>Người giao bấm ↻ trên điện thoại (hoặc mở lại trang) là thấy tuyến mới.</li></ol>
        <p class="hint" style="margin:0 0 8px">Không dán cũng được: phân tuyến đã lưu sẽ tự chuyển sang Giao hàng An Tâm trong khoảng 1 giờ. Dán chỉ khi cần người giao thấy ngay.</p>
        <textarea id="gs-text" rows="4" readonly style="width:100%;font:12px ui-monospace,monospace">${esc(text)}</textarea>
        <div class="toolbar" style="margin-top:8px"><button class="btn sm" id="gs-copy">Sao chép lại</button><button class="btn sm" id="gs-file">⬇ Tải file (.json)</button></div>`,
    });
    const ta = $('#gs-text', root);
    ta.onfocus = () => ta.select();
    $('#gs-copy', root).onclick = async () => { ta.select(); try { await navigator.clipboard.writeText(text); toast('Đã sao chép'); } catch (e) { toast('Hãy bấm Ctrl+C để sao chép phần đã chọn'); } };
    $('#gs-file', root).onclick = () => guard(() => saveTextFile(`phan-tuyen-${doc.date}.json`, text));
  }
  function routeDoc(code, rows) {
    const s = sumQty(rows);
    const used = Object.keys(s).map(Number).sort((a, b) => a - b);
    return `<div class="doc landscape">${docHead('Danh sách giao hàng', 'Ngày ' + vnDate(doc.date))}
      <div class="d-title">Danh sách giao hàng – tuyến ${esc(code || 'chưa có')}</div>
      <div class="d-sub">${esc(rName(code))} · ${rows.length} khách · ${longDate(doc.date)}</div>
      ${code && routeDriver(code) ? `<div class="d-sub">Người giao: <b>${esc(driverName(routeDriver(code)))}</b></div>` : ''}
      <table class="t"><thead><tr><th>STT</th><th>Mã CRM</th><th>Khách hàng</th><th>Địa chỉ</th><th>SĐT</th><th>Ghi chú</th>${used.map(k => `<th>${esc(d.cols[k])}</th>`).join('')}<th>Thanh toán</th><th>Ký nhận</th></tr></thead>
      <tbody>${rows.map((r, i) => `<tr><td class="c">${i + 1}</td><td class="c"><b>${esc(r.crm)}</b></td><td>${esc(r.code)} ${esc(r.name)}</td><td>${esc(r.addr || r.q)}</td><td>${esc(r.phone)}</td><td>${esc(r.note)}</td>
        ${used.map(k => `<td class="n">${fmtBlank0((r.qty || {})[k])}</td>`).join('')}<td>${esc(r.pay)}</td><td style="min-width:70px"></td></tr>`).join('')}
      <tr class="sum"><td colspan="6" class="c">CỘNG ${rows.length} khách</td>${used.map(k => `<td class="n">${fmt(s[k])}</td>`).join('')}<td></td><td></td></tr></tbody></table>
      ${signBlock([['Người lập', S.user], ['Thủ kho', ''], ['Tài xế / người giao', code ? driverName(routeDriver(code)) : '']])}</div>`;
  }
  // File CSV (mở bằng Excel): mã CRM, mã khách, tên, tuyến… theo bộ lọc đang xem
  function exportCsv() {
    const rows = d.rows.filter(r => !ui.filter || (ui.filter === '-' ? !r.route : r.route === ui.filter));
    const q = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const lines = [['STT', 'Mã CRM', 'Mã khách', 'Tên khách', 'Địa chỉ', 'Quận', 'SĐT', 'Ghi chú', 'Thanh toán', 'Mã tuyến', 'Tuyến'].concat(d.cols)]
      .concat(rows.map((r, i) => [i + 1, r.crm, r.code, r.name, r.addr, r.q, r.phone, r.note, r.pay, r.route, rName(r.route)].concat(d.cols.map((_, k) => (r.qty || {})[k] || ''))));
    return saveTextFile(`ma-crm-tuyen-${doc.date}${ui.filter && ui.filter !== '-' ? '-' + ui.filter : ''}.csv`, '\ufeff' + lines.map(l => l.map(q).join(',')).join('\r\n'));
  }
  function printRoutes(only) {
    const gs = groups().filter(([c]) => (only ? c === only : true));
    if (!gs.length) return toast('Không có khách để in', true);
    printHtml(gs.map(([c, rows]) => routeDoc(c, rows)).join(''), 'landscape', 'tuyen-' + doc.date + (only ? '-' + only : ''));
  }
  function printSummary() {
    const gs = groups();
    const all = sumQty(d.rows);
    const used = Object.keys(all).map(Number).sort((a, b) => a - b);
    printHtml(`<div class="doc landscape">${docHead('Tổng hợp phân tuyến', 'Ngày ' + vnDate(doc.date))}<div class="d-title">Tổng hợp hàng giao theo tuyến</div>
      <div class="d-sub">${longDate(doc.date)} · ${d.rows.length} khách hoạt động</div>
      <table class="t"><thead><tr><th>STT</th><th>Mã</th><th>Tuyến</th><th>Số khách</th>${used.map(k => `<th>${esc(d.cols[k])}</th>`).join('')}</tr></thead><tbody>
      ${gs.map(([c, rows], i) => { const s = sumQty(rows); return `<tr><td class="c">${i + 1}</td><td><b>${esc(c || '—')}</b></td><td>${esc(c ? rName(c) : 'Chưa có tuyến')}</td><td class="n">${rows.length}</td>${used.map(k => `<td class="n">${fmtBlank0(s[k])}</td>`).join('')}</tr>`; }).join('')}
      <tr class="sum"><td colspan="3" class="c">CỘNG</td><td class="n">${d.rows.length}</td>${used.map(k => `<td class="n">${fmt(all[k])}</td>`).join('')}</tr></tbody></table>
      ${signBlock([['Người lập', S.user], ['Thủ kho', ''], ['Quản lý', '']])}</div>`, 'landscape', 'tong-hop-tuyen-' + doc.date);
  }
  draw();
  if (doc.id) loadDeliveries();
}
// Giống server.py route_driver / cust_key (web giao hàng dùng cùng cách tính)
function routeDriverOf(data, code, drivers) {
  const a = (data && data.assign) || {};
  if (code in a) return a[code] || '';
  const x = drivers.find(v => v.active && (v.routes || []).some(c => String(c).toLowerCase() === String(code).toLowerCase()));
  return x ? x.id : '';
}
const custKeyOf = r => String(r.crm || '').trim() || String(r.code || '').trim() || String(r.cust || '').trim();
function delivBadge(x, full) {
  if (!x) return '';
  const b = x.status === 'ok' ? `<span class="badge ok">✓ Đã giao ${esc((x.at || '').slice(11, 16))}</span>`
    : `<span class="badge bad" title="${esc(x.note)}">✗ Không giao được${x.note ? ': ' + esc(x.note) : ''}</span>`;
  return b + (full === false ? '' : (x.status === 'ok' && x.note ? `<div class="small muted">${esc(x.note)}</div>` : '') + photoThumbs(x.photos) + locLink(x.gps, '📍 vị trí lúc giao'));
}
// Ảnh giao hàng: bản chạy máy lấy từ /api/photo, bản online từ kho ảnh của trang
function photoSrc(ref) { return ONLINE ? Backend.photoUrl(ref) : Promise.resolve(withToken('/api/photo?ref=' + encodeURIComponent(ref))); }
function photoThumbs(refs) {
  return refs && refs.length ? `<div class="ph-row">${refs.map((r, i) => `<img class="ph-thumb" data-ref="${esc(r)}" alt="Ảnh giao hàng ${i + 1}">`).join('')}</div>` : '';
}
function fillPhotos(root) {
  $$('img[data-ref]', root).forEach(img => {
    if (img.dataset.done) return;
    img.dataset.done = '1';
    photoSrc(img.dataset.ref).then(src => { if (src) img.src = src; else img.alt = '(không tải được ảnh)'; }, () => {});
    img.onclick = e => { e.stopPropagation(); if (img.src) openModal({ title: 'Ảnh giao hàng', wide: true, body: `<img src="${esc(img.src)}" style="max-width:100%;display:block;margin:auto" alt="Ảnh giao hàng">` }); };
  });
}
function locLink(g, label) {
  const href = g && (g.lat != null ? `https://www.google.com/maps/search/?api=1&query=${g.lat},${g.lng}` : g.url);
  return href ? `<div><a class="small" href="${esc(href)}" target="_blank" rel="noopener">${label}${g.acc ? ' ±' + Math.round(g.acc) + 'm' : ''}</a></div>` : '';
}

/* ---------- Hành trình giao hàng: điểm GPS người giao chia sẻ (web giao hàng › Chia sẻ hành trình) + các khách đã giao */
// tr: {pts: [[giây từ 0h, lat, lng, acc]], live, on}; stops: [[mã khách, kết quả giao]] của 1 người; locs: vị trí khách đã lưu
function geoMeters(a, b) {
  const R = 6371000, r = x => x * Math.PI / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const secHm = sec => `${String(Math.floor(sec / 3600) % 24).padStart(2, '0')}:${String(Math.floor(sec / 60) % 60).padStart(2, '0')}`;
const atSec = at => { const m = /(\d\d):(\d\d)(?::(\d\d))?$/.exec(String(at || '')); return m ? +m[1] * 3600 + +m[2] * 60 + +(m[3] || 0) : null; };
function journeyOf(tr, stops, locs) {
  const pts = ((tr && tr.pts) || []).map(p => ({ t: p[0], lat: p[1], lng: p[2], acc: p[3] }));
  const st = stops.map(([k, x]) => {
    const g = x.gps && x.gps.lat != null ? x.gps : locs[k] && locs[k].lat != null ? locs[k] : null;
    return { k, x, t: atSec(x.at), g, saved: !(x.gps && x.gps.lat != null) && !!g };
  }).sort((a, b) => (a.t || 0) - (b.t || 0));
  let km = 0, est = false;
  if (pts.length > 1) {
    for (let i = 1; i < pts.length; i++) { const m = geoMeters(pts[i - 1], pts[i]); if (m < 20000) km += m; } // bỏ cú nhảy GPS bất thường
  } else {
    const g = st.filter(s => s.g).map(s => s.g);
    for (let i = 1; i < g.length; i++) km += geoMeters(g[i - 1], g[i]);
    est = g.length > 1;
  }
  // chỗ dừng lâu: các điểm liên tiếp trong vòng 80 m suốt ≥ 10 phút
  const pauses = [];
  for (let i = 0; i < pts.length;) {
    let j = i;
    while (j + 1 < pts.length && geoMeters(pts[i], pts[j + 1]) <= 80) j++;
    if (pts[j].t - pts[i].t >= 600) pauses.push({ t: pts[i].t, end: pts[j].t, g: pts[i] });
    i = j + 1;
  }
  const times = pts.map(p => p.t).concat(st.map(s => s.t).filter(t => t != null));
  return { pts, st, km: km / 1000, est, pauses, from: times.length ? Math.min(...times) : null, to: times.length ? Math.max(...times) : null };
}
// sơ đồ đường đi (không cần bản đồ nền): đường GPS + các khách đánh số theo thứ tự giao
function journeySvg(J) {
  const all = J.pts.concat(J.st.filter(s => s.g).map(s => s.g));
  if (!all.length) return '';
  const lat0 = all.reduce((a, p) => a + p.lat, 0) / all.length, kx = Math.cos(lat0 * Math.PI / 180);
  const xs = all.map(p => p.lng * kx), ys = all.map(p => -p.lat);
  const minX = Math.min(...xs), minY = Math.min(...ys), w = Math.max(Math.max(...xs) - minX, 1e-4), h = Math.max(Math.max(...ys) - minY, 1e-4);
  const W = 640, H = 300, pad = 18, k = Math.min((W - 2 * pad) / w, (H - 2 * pad) / h);
  const ox = (W - w * k) / 2, oy = (H - h * k) / 2;
  const P = p => [(p.lng * kx - minX) * k + ox, (-p.lat - minY) * k + oy].map(v => Math.round(v * 10) / 10);
  const line = J.pts.length > 1 ? `<polyline points="${J.pts.map(p => P(p).join(',')).join(' ')}" fill="none" stroke="var(--brand)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" opacity=".75"/>` : '';
  const ends = J.pts.length ? [[J.pts[0], 'Bắt đầu ' + secHm(J.pts[0].t), '#667085'], [J.pts[J.pts.length - 1], 'Vị trí cuối ' + secHm(J.pts[J.pts.length - 1].t), '#2459a8']]
    .map(([p, t, c]) => { const [x, y] = P(p); return `<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="#fff" stroke-width="2"><title>${esc(t)}</title></circle>`; }).join('') : '';
  let n = 0;
  const dots = J.st.map(s => {
    n++;
    if (!s.g) return '';
    const [x, y] = P(s.g), c = s.x.status === 'ok' ? '#13804b' : '#c4320a';
    return `<g><circle cx="${x}" cy="${y}" r="9" fill="${c}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y + 3.5}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${n}</text>
      <title>${esc(`${n}. ${s.k} ${s.x.name || ''} – ${(s.x.at || '').slice(11, 16)}`)}</title></g>`;
  }).join('');
  return `<svg class="jr-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sơ đồ đường đi">${line}${ends}${dots}</svg>`;
}
function journeyRouteUrl(J) {
  let g = J.st.filter(s => s.g).map(s => s.g);
  if (J.pts.length > 1) g = [J.pts[0]].concat(g, [J.pts[J.pts.length - 1]]);
  if (g.length < 2) return '';
  if (g.length > 10) g = Array.from({ length: 10 }, (_, i) => g[Math.round(i * (g.length - 1) / 9)]); // Google Maps nhận tối đa ~10 điểm
  return 'https://www.google.com/maps/dir/' + g.map(p => `${p.lat},${p.lng}`).join('/');
}
function journeyCard(name, tr, stops, locs, date) {
  const J = journeyOf(tr, stops, locs);
  const last = J.pts[J.pts.length - 1];
  const nowSec = (() => { const d = new Date(); return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds(); })();
  const liveNow = tr && tr.on && last && date === isoDate() && nowSec - last.t < 600 && nowSec - last.t > -300;
  const ok = J.st.filter(s => s.x.status === 'ok').length;
  const url = journeyRouteUrl(J);
  const ev = J.st.map((s, i) => ({ t: s.t, html: `<td><b>${i + 1}</b></td><td>${delivBadge(s.x, false)} <b>${esc(s.k)}</b> ${esc(s.x.name || '')}
      ${s.x.status !== 'ok' && s.x.note ? '' : s.x.note ? `<div class="small muted">${esc(s.x.note)}</div>` : ''}</td>
      <td>${s.g ? `<a class="small" href="https://www.google.com/maps/search/?api=1&query=${s.g.lat},${s.g.lng}" target="_blank" rel="noopener">📍 ${s.saved ? 'vị trí khách' : 'lúc giao'}</a>` : '<span class="small muted">—</span>'}</td>` }))
    .concat(J.pauses.map(p => ({ t: p.t, html: `<td>⏸</td><td class="muted">Dừng ${Math.round((p.end - p.t) / 60)} phút (${secHm(p.t)}–${secHm(p.end)})</td>
      <td><a class="small" href="https://www.google.com/maps/search/?api=1&query=${p.g.lat},${p.g.lng}" target="_blank" rel="noopener">📍 xem</a></td>` })))
    .sort((a, b) => (a.t || 0) - (b.t || 0));
  return `<div class="jr-card">
    <div class="jr-head"><b>🚚 ${esc(name)}</b>
      ${liveNow ? '<span class="badge ok">● Đang chia sẻ</span>' : tr && tr.on ? '<span class="badge warn">Đang bật – chưa có vị trí mới</span>' : J.pts.length ? '<span class="badge">Đã tắt chia sẻ</span>' : ''}
      <span class="small muted">${J.from != null ? `${secHm(J.from)} → ${secHm(J.to)} · ` : ''}${ok}/${J.st.length} khách đã giao${J.km ? ` · ${J.est ? '≈ ' : ''}${fmt(Math.round(J.km * 10) / 10)} km${J.est ? ' (đường chim bay giữa các khách)' : ''}` : ''}${J.pts.length ? ` · ${J.pts.length} điểm GPS` : ''}</span></div>
    <div class="toolbar" style="margin:6px 0">
      ${last ? `<a class="btn sm" href="https://www.google.com/maps/search/?api=1&query=${last.lat},${last.lng}" target="_blank" rel="noopener">📍 Vị trí mới nhất ${secHm(last.t)}</a>` : ''}
      ${tr && tr.live ? `<a class="btn sm primary" href="${esc(tr.live)}" target="_blank" rel="noopener">🔗 Vị trí trực tiếp (Google Maps)</a>` : ''}
      ${url ? `<a class="btn sm" href="${esc(url)}" target="_blank" rel="noopener">🗺 Xem đường đi trên Google Maps</a>` : ''}</div>
    ${journeySvg(J)}
    ${ev.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Giờ</th><th>#</th><th>Sự kiện</th><th>Vị trí</th></tr></thead><tbody>
      ${ev.map(e => `<tr><td class="nowrap">${e.t != null ? secHm(e.t) : ''}</td>${e.html}</tr>`).join('')}</tbody></table></div>` : ''}
  </div>`;
}

/* ============================================================ Tài khoản giao hàng (web giao hàng) */
function giaoHangLinks() {
  if (ONLINE) return [];
  const urls = (S.meta.access && S.meta.access.urls.length ? S.meta.access.urls : [location.origin]);
  return urls.map(u => u.replace(/\/$/, '') + '/giao-hang');
}
function openGiaoHang() {
  if (GIAO_LINKED) return window.open(GIAO_URL, '_blank', 'noopener');
  if (ONLINE) return enterGiaoMode();
  window.open('/giao-hang', '_blank');
}
async function viewDrivers(main) {
  setTitle(window.ANTAM_HOP ? 'Người giao & kết quả giao hàng' : 'Tài khoản giao hàng');
  const routes = routeList();
  const rName = c => { const r = routes.find(x => x.code.toLowerCase() === String(c).toLowerCase()); return r ? r.name : ''; };
  const res = { date: isoDate(), who: '', list: {}, tracks: [], locs: {} };
  const dName = id => { const x = (S.meta.drivers || []).find(v => v.id === id); return x ? x.name || x.nick : '(đã xóa)'; };
  async function loadRes(quiet) {
    const want = res.date;
    const g = quiet ? (fn => fn().catch(() => null)) : guard;
    const [list, tracks, locs] = await Promise.all([g(() => api('GET', '/deliveries?date=' + want)), g(() => api('GET', '/tracks?date=' + want)), g(() => api('GET', '/locations'))]);
    if (want !== res.date || !$('#g-res')) return;
    if (quiet && !list) return;
    res.list = list || {}; res.tracks = tracks || []; res.locs = locs || {};
    drawRes(); drawJourney();
  }
  function drawJourney() {
    const box = $('#g-jr');
    if (!box) return;
    const ids = new Set(res.tracks.map(t => t.driver));
    Object.values(res.list).forEach(x => { if (x.driver) ids.add(x.driver); });
    const list = Array.from(ids).filter(id => !res.who || id === res.who).sort((a, b) => dName(a).localeCompare(dName(b)));
    box.innerHTML = list.length ? list.map(id => journeyCard(dName(id), res.tracks.find(t => t.driver === id),
      Object.entries(res.list).filter(([, x]) => x.driver === id), res.locs, res.date)).join('')
      : '<p class="muted">Ngày này chưa có hành trình nào (người giao chưa bật chia sẻ và chưa giao khách nào).</p>';
  }
  function drawRes() {
    const rows = Object.entries(res.list).filter(([, x]) => !res.who || x.driver === res.who)
      .sort((a, b) => (a[1].route || '').localeCompare(b[1].route || '') || (a[1].at || '').localeCompare(b[1].at || ''));
    const ok = rows.filter(([, x]) => x.status === 'ok').length;
    $('#g-res').innerHTML = rows.length ? `<p class="small" style="margin:0 0 8px"><b>${ok}</b> khách đã giao · <b>${rows.length - ok}</b> không giao được ·
      ${rows.filter(([, x]) => (x.photos || []).length).length} khách có ảnh</p>
      <div class="table-wrap"><table class="data"><thead><tr><th>Giờ</th><th>Người giao</th><th>Tuyến</th><th>Khách</th><th>Kết quả</th><th>Ảnh giao hàng</th><th>Vị trí lúc giao</th></tr></thead><tbody>
      ${rows.map(([k, x]) => `<tr><td class="nowrap">${esc((x.at || '').slice(11, 16))}</td><td>${esc(dName(x.driver))}</td><td><b>${esc(x.route)}</b></td>
        <td><b>${esc(k)}</b> ${esc(x.name || '')}</td><td>${delivBadge(x, false)}${x.status === 'ok' && x.note ? `<div class="small muted">${esc(x.note)}</div>` : ''}</td>
        <td>${photoThumbs(x.photos) || '<span class="small muted">—</span>'}</td><td>${locLink(x.gps, '📍 Xem bản đồ') || '<span class="small muted">—</span>'}</td></tr>`).join('')}
      </tbody></table></div>` : '<p class="muted">Chưa có kết quả giao hàng ngày này.</p>';
    fillPhotos($('#g-res'));
  }
  function draw() {
    const list = (S.meta.drivers || []).slice().sort((a, b) => (b.active - a.active) || a.nick.localeCompare(b.nick));
    const links = giaoHangLinks();
    main.innerHTML = `<div class="toolbar">${DRV_RO ? '' : '<button class="btn primary" id="g-add">+ Thêm người giao hàng</button>'}<button class="btn" id="g-open">🚚 ${GIAO_LINKED ? 'Mở Giao hàng An Tâm ↗' : 'Mở web giao hàng'}</button></div>
      <div class="callout">Mỗi người giao hàng có <b>1 nick + mã PIN</b>. Đăng nhập web giao hàng trên điện thoại sẽ thấy <b>tuyến đã sắp của từng ngày</b>
      (lấy từ <a href="#/phan-tuyen">Phân tuyến giao hàng</a>): khách, địa chỉ (bấm để mở bản đồ), SĐT (bấm để gọi), số lượng từng loại; bấm <b>Đã giao</b> /
      <b>Không giao được</b> và kho thấy kết quả ở bảng phân tuyến.<br>Tuyến của mỗi người = <b>tuyến thường chạy</b> dưới đây; ngày nào đổi người thì chọn lại ở cột
      <b>Người giao</b> trong phân tuyến của ngày đó.</div>
      ${GIAO_APP ? `<div class="callout small">Tài khoản người giao được <b>tạo / sửa / khóa ở web Kho An Tâm › Tài khoản giao hàng</b> và cập nhật sang đây mỗi lần kho
        <b>Lưu phân tuyến</b> (tự chuyển sang, trong khoảng 1 giờ). Người giao chỉ được mời vào trang Giao hàng An Tâm này (email, quyền <b>Contributor</b> – nhập liệu được, không sửa được code trang (menu Share không có Contributor thì chọn Editor), tắt "Anyone with the link") – không mời họ vào web Kho An Tâm.</div>`
      : GIAO_LINKED ? `<div class="callout small">Người giao dùng trang riêng <a href="${esc(GIAO_URL)}" target="_blank" rel="noopener"><b>Giao hàng An Tâm ↗</b></a> – mời họ vào trang đó
        (email, quyền <b>Contributor</b> – nhập liệu được, không sửa được code trang (menu Share không có Contributor thì chọn Editor), tắt "Anyone with the link"), <b>không mời vào web Kho An Tâm</b>. Tài khoản tạo / sửa ở đây tự chuyển sang mỗi lần
        <b>Lưu</b> bảng Phân tuyến giao hàng (trong khoảng 1 giờ); kết quả giao, ảnh và vị trí xem ở trang Giao hàng An Tâm.</div>`
      : window.ANTAM_HOP ? `<div class="callout small">Tài khoản giao hàng (nick, PIN, tuyến thường chạy) <b>tạo / sửa / khóa ở web Đóng hàng › Tài khoản giao hàng</b>; ở đây chỉ xem.
        Người giao dùng <b>chung trang An Tâm này</b> (Đóng hàng + Kho + Giao hàng): mời họ bằng <b>email</b> ở nút <i>Share</i>, quyền <b>Contributor</b>
        (menu Share không có Contributor thì chọn Editor), để <i>General access</i> ở chế độ <b>chỉ người được mời</b>.
        Trên điện thoại: mở link → chọn <b>🚚 Giao hàng</b> → đăng nhập nick + PIN. Lần sau mở link sẽ vào thẳng tuyến của mình; kết quả giao và ảnh hiện ngay ở Phân tuyến và web Đóng hàng.</div>`
      : ONLINE ? `<div class="callout small">Người giao hàng chỉ được mời vào <b>trang Giao hàng An Tâm này</b> – <b>không mời họ vào web Kho An Tâm</b>.
        Mời bằng <b>email</b> ở nút <i>Share</i> của trang, chọn <b>Contributor</b> (nhập liệu được, không sửa được code trang; menu Share không có Contributor thì chọn Editor; Viewer/Commenter không bấm được "Đã giao" hay gửi ảnh), và để
        <i>General access</i> ở chế độ <b>chỉ người được mời</b> (tắt "Anyone with the link").
        Trên điện thoại: mở link → bấm <b>🚚 Tôi là người giao hàng</b> → đăng nhập nick + PIN. Lần sau mở link sẽ vào thẳng tuyến của mình.</div>`
      : `<div class="card"><h3>Link web giao hàng</h3><div class="toolbar">${links.map(u => `<code class="access-url">${esc(u)}</code><button class="btn sm" data-copy="${esc(u)}">Sao chép</button>`).join('')}</div>
        <p class="hint">Điện thoại phải dùng <b>cùng wifi / mạng công ty</b> với máy chạy web. Web giao hàng không hỏi mật khẩu chung của web kho – mỗi người đăng nhập bằng nick + PIN của mình.</p></div>`}
      ${list.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Nick</th><th>Họ tên</th><th>SĐT</th><th>Tuyến thường chạy</th><th>Trạng thái</th><th></th></tr></thead><tbody>
      ${list.map(x => `<tr class="clickable" data-id="${esc(x.id)}" ${x.active ? '' : 'style="opacity:.55"'}><td><b>${esc(x.nick)}</b></td><td>${esc(x.name)}</td><td>${esc(x.phone)}</td>
        <td>${x.routes.length ? x.routes.map(c => `<span class="badge" title="${esc(rName(c))}">${esc(c)}</span>`).join(' ') : '<span class="muted small">— chọn theo ngày —</span>'}</td>
        <td>${x.active ? '<span class="badge ok">Đang dùng</span>' : '<span class="badge warn">Đã khóa</span>'}</td>
        <td>${DRV_RO ? '' : `<button class="btn sm danger" data-del="${esc(x.id)}">Xóa</button>`}</td></tr>`).join('')}</tbody></table></div>`
      : '<p class="muted">Chưa có tài khoản giao hàng nào.</p>'}
      ${GPS_HERE ? '<div class="card" style="margin-top:16px" id="g-gps"><h3>🛰 GPS An Tâm – đọc GPS điện thoại người giao</h3><p class="muted">Đang tải…</p></div>' : ''}
      ${GIAO_LINKED ? '' : `<div class="card" style="margin-top:16px"><h3>Kết quả giao hàng theo ngày</h3>
        <div class="toolbar"><label class="field">Ngày<input type="date" id="g-date" value="${res.date}"></label>
        <label class="field">Người giao<select id="g-who">${options([['', 'Tất cả']].concat((S.meta.drivers || []).map(x => [x.id, x.name || x.nick])), res.who)}</select></label>
        <button class="btn" id="g-reload">↻ Tải lại</button></div>
        <div id="g-res"><p class="muted">Đang tải…</p></div>
        <p class="hint">Ảnh do người giao chụp lúc giao (có ghi giờ, mã khách trên ảnh); "vị trí lúc giao" là định vị điện thoại khi bấm Đã giao. Bấm ảnh để xem lớn.</p></div>
        <div class="card" style="margin-top:16px"><h3>🛰 Hành trình giao hàng</h3>
        <div id="g-jr"><p class="muted">Đang tải…</p></div>
        <p class="hint">${GPS_HERE ? 'Người giao mở <b>trang GPS An Tâm</b> (link riêng ở mục 🛰 GPS An Tâm phía trên) và bấm Bật GPS – đường đi GPS hiện ở đây khi chủ trang mở mục này (đọc lại mỗi phút).'
          : 'Người giao bấm <b>🛰 Bật chia sẻ hành trình</b> trên web giao hàng (giữ web mở trong lúc đi giao) – đường đi GPS hiện ở đây, tự cập nhật mỗi phút.'}
        Điện thoại không cho trang đọc định vị thì người giao gửi <b>link Chia sẻ vị trí của Google Maps</b> (nút 🔗 Vị trí trực tiếp), và đường đi được vẽ theo thứ tự các khách đã giao
        (vị trí lúc giao, hoặc vị trí khách đã lưu). Số trong vòng tròn = thứ tự giao: xanh đã giao, đỏ không giao được.</p></div>`}`;
    if (!GIAO_LINKED) {
      $('#g-date').onchange = () => { res.date = $('#g-date').value; loadRes(); };
      $('#g-who').onchange = () => { res.who = $('#g-who').value; drawRes(); drawJourney(); };
      $('#g-reload').onclick = () => loadRes();
      const tick = async () => { if (GPS_HERE) { await gpsPull(); gpsStatus(); } loadRes(true); };
      loadRes(); if (GPS_HERE) gpsPull().then(r => { gpsStatus(); if (r && r.added) loadRes(true); });
      clearInterval(viewDrivers.timer);
      viewDrivers.timer = setInterval(() => { if (!$('#g-jr')) return clearInterval(viewDrivers.timer); if (!document.hidden && !$('.modal')) tick(); }, 60000);
    }
    if (!DRV_RO) $('#g-add').onclick = () => edit(null);
    if (GPS_HERE) drawGps();
    $('#g-open').onclick = () => openGiaoHang();
    if (!DRV_RO) $$('tr[data-id]', main).forEach(tr => tr.onclick = e => { if (!e.target.closest('button')) edit(S.meta.drivers.find(x => x.id === tr.dataset.id)); });
    $$('[data-del]', main).forEach(b => b.onclick = async () => {
      const x = S.meta.drivers.find(v => v.id === b.dataset.del);
      if (!(await ask(`Xóa tài khoản giao hàng "${x.nick}"? Người này sẽ không đăng nhập được nữa (kết quả giao cũ vẫn giữ).`))) return;
      if (await guard(() => api('DELETE', '/drivers/' + encodeURIComponent(x.id)))) { toast('Đã xóa'); await loadMeta(); draw(); }
    });
    $$('[data-copy]', main).forEach(btn => btn.onclick = async () => {
      try { await navigator.clipboard.writeText(btn.dataset.copy); toast('Đã sao chép ' + btn.dataset.copy); }
      catch (e) { toast('Hãy tự bôi đen và sao chép: ' + btn.dataset.copy); }
    });
  }
  function gpsStatus() {
    const el = $('#gps-st'); if (!el) return;
    const L = gpsPull.last;
    el.className = 'small ' + (L && L.err && !L.wait ? 'neg' : 'muted');
    el.textContent = !L ? 'Chưa đọc GPS lần nào trong lúc mở trang.' : L.err ? L.err
      : `Đọc GPS lúc ${new Date(L.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}${L.total ? ` · đã thêm ${L.total} điểm từ lúc mở trang` : ''} – tự đọc lại mỗi phút.`;
  }
  // GPS An Tâm: trang claude.ai không đọc được GPS điện thoại → người giao mở trang GPS riêng (Google Apps Script) bằng link có mã của mình
  async function drawGps() {
    const box = $('#g-gps');
    const g = await guard(() => api('GET', '/gps'));
    if (!box || !document.body.contains(box) || !g) return;
    const list = (S.meta.drivers || []).filter(x => x.active).sort((a, b) => a.nick.localeCompare(b.nick));
    box.innerHTML = `<h3>🛰 GPS An Tâm – đọc GPS điện thoại người giao</h3>
      <p class="small" style="margin-top:0">Trang trên claude.ai không được đọc GPS điện thoại, nên mỗi người giao mở thêm <b>trang GPS An Tâm</b> bằng link riêng của mình,
      bấm <b>▶ Bật GPS</b> và để trang mở trong lúc đi giao. Điểm GPS ghi vào Google Sheet "GPS An Tâm"; khi <b>chủ trang</b> mở mục này, trang đọc Sheet qua
      Google Drive mỗi phút và vẽ vào <b>🛰 Hành trình giao hàng</b> bên dưới (Sheet giữ điểm GPS 24 giờ, nên mở trang lúc nào cũng đủ đường đi).
      Người giao cũng thấy nút <b>🛰 Mở GPS An Tâm</b> ngay trên web giao hàng sau khi đăng nhập.</p>
      <div class="toolbar" style="align-items:center"><button class="btn" id="gps-pull">↻ Đọc GPS ngay</button><span class="small" id="gps-st"></span></div>
      <div class="toolbar"><label class="field grow">Link trang GPS (link "Ứng dụng web" …/exec của Apps Script)<input id="gps-url" value="${esc(g.url)}" placeholder="https://script.google.com/macros/s/…/exec"></label>
      <button class="btn" id="gps-url-save">Lưu link</button></div>
      ${g.url ? `<div class="table-wrap"><table class="data"><thead><tr><th>Người giao</th><th>Link GPS riêng</th><th></th></tr></thead><tbody>
        ${list.map(x => { const L = g.links[x.id]; return `<tr><td><b>${esc(x.nick)}</b> ${esc(x.name)}</td>
          <td class="small">${L ? `<code style="word-break:break-all">${esc(L.link)}</code><div class="muted">tạo lúc ${esc(L.at)}</div>` : '<span class="muted">chưa có</span>'}</td>
          <td class="nowrap">${L ? `<button class="btn sm" data-gcopy="${esc(L.link)}">Sao chép</button> ` : ''}<button class="btn sm ${L ? '' : 'primary'}" data-glink="${esc(x.id)}">${L ? 'Đổi link' : 'Tạo link'}</button>
          ${L ? ` <button class="btn sm danger" data-gunlink="${esc(x.id)}">Bỏ link</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="3" class="muted">Chưa có tài khoản giao hàng đang dùng.</td></tr>'}
        </tbody></table></div><p class="hint">Mỗi người 1 link; bấm <b>Đổi link</b> khi lỡ gửi nhầm người – link cũ hết hiệu lực. Gửi link qua Zalo cho đúng người giao.</p>`
      : '<div class="callout small">Chưa có link trang GPS. Làm theo hướng dẫn cài trang GPS An Tâm (Google Sheet "GPS An Tâm" → Apps Script → Triển khai ứng dụng web) rồi dán link …/exec vào ô trên.</div>'}`;
    gpsStatus();
    $('#gps-pull', box).onclick = async () => {
      const b = $('#gps-pull', box); b.disabled = true; $('#gps-st', box).textContent = 'Đang đọc Sheet GPS…';
      const r = await gpsPull(true); b.disabled = false; gpsStatus();
      if (r && !r.err) { toast(r.added ? `Đã thêm ${r.added} điểm GPS vào hành trình` : 'Đã đọc GPS – không có điểm mới'); loadRes(true); }
    };
    $('#gps-url-save', box).onclick = () => guard(async () => {
      const url = $('#gps-url', box).value.trim().replace(/[?#].*$/, '');
      await api('POST', '/gps/url', { url }); toast('Đã lưu link trang GPS'); drawGps();
    });
    $$('[data-glink]', box).forEach(b => b.onclick = async () => {
      const r = await guard(() => api('POST', '/gps/link', { id: b.dataset.glink }));
      if (!r) return;
      try { await navigator.clipboard.writeText(r.link); toast('Đã tạo và sao chép link GPS'); } catch (e) { toast('Đã tạo link GPS'); }
      drawGps();
    });
    $$('[data-gunlink]', box).forEach(b => b.onclick = async () => {
      if (!(await ask('Bỏ link GPS của người này? Trang GPS đang mở trên điện thoại họ sẽ không còn được ghi vào hành trình.'))) return;
      if (await guard(() => api('POST', '/gps/unlink', { id: b.dataset.gunlink }))) { toast('Đã bỏ link'); drawGps(); }
    });
    $$('[data-gcopy]', box).forEach(b => b.onclick = async () => {
      try { await navigator.clipboard.writeText(b.dataset.gcopy); toast('Đã sao chép link GPS'); } catch (e) { toast('Hãy tự bôi đen và sao chép link'); }
    });
  }
  function edit(x) {
    if (VIEW) return;
    const v = x || { id: '', nick: '', name: '', phone: '', routes: [], active: true };
    const mine = new Set(v.routes.map(c => c.toLowerCase()));
    const taken = {};
    (S.meta.drivers || []).forEach(o => { if (o.id !== v.id && o.active) o.routes.forEach(c => { taken[c.toLowerCase()] = o.name || o.nick; }); });
    openModal({
      title: x ? 'Sửa tài khoản ' + x.nick : 'Thêm người giao hàng', wide: true,
      body: `<div class="grid c2">
        <label class="field">Nick đăng nhập (không dấu, viết liền, vd <i>tuan.hm</i>)<input id="g-nick" value="${esc(v.nick)}" autocapitalize="none"></label>
        <label class="field">Họ tên<input id="g-name" value="${esc(v.name)}"></label>
        <label class="field">SĐT<input id="g-phone" value="${esc(v.phone)}"></label>
        <label class="field">${x ? 'Mã PIN mới (để trống = giữ PIN cũ)' : 'Mã PIN (4–8 chữ số)'}<input id="g-pin" inputmode="numeric" autocomplete="new-password" placeholder="${x ? '••••' : 'vd 2468'}"></label>
        <label class="check span2"><input type="checkbox" id="g-active" ${v.active ? 'checked' : ''}> Đang dùng (bỏ chọn để khóa, không đăng nhập được)</label></div>
        <div class="field" style="margin-top:12px">Tuyến thường chạy (mặc định cho mọi ngày – ngày nào khác thì chọn lại ở Phân tuyến)</div>
        <div class="toolbar">${routes.map(r => `<label class="check"><input type="checkbox" data-route="${esc(r.code)}" ${mine.has(r.code.toLowerCase()) ? 'checked' : ''}>
          <b>${esc(r.code)}</b> ${esc(r.name)}${taken[r.code.toLowerCase()] ? ` <span class="small muted">(${esc(taken[r.code.toLowerCase()])})</span>` : ''}</label>`).join('') || '<span class="muted small">Chưa có tuyến – thêm ở Danh mục › Tuyến / nơi nhận.</span>'}</div>`,
      onSave: async root => {
        await api('POST', '/drivers', { id: v.id, nick: $('#g-nick', root).value, name: $('#g-name', root).value, phone: $('#g-phone', root).value,
          pin: $('#g-pin', root).value.trim(), active: $('#g-active', root).checked, routes: $$('input[data-route]', root).filter(i => i.checked).map(i => i.dataset.route) });
        toast('Đã lưu tài khoản giao hàng'); await loadMeta(); draw(); return true;
      },
    });
  }
  draw();
}

/* ============================================================ Danh mục mặt hàng */
async function viewProducts(main) {
  setTitle('Danh mục mặt hàng');
  const f = { q: '', grp: '', inactive: false };
  main.innerHTML = `<div class="toolbar"><button class="btn primary" id="p-add">+ Thêm mặt hàng</button>
    <label class="field">Nhóm<select id="p-grp"></select></label><label class="field grow">Tìm (không dấu cũng được)<input id="p-q"></label>
    <label class="check"><input type="checkbox" id="p-inactive"> Hiện cả mã ngừng dùng</label></div><div id="p-list"></div>
    <p class="hint">Số dư ban đầu = tồn đầu tiên trước khi bắt đầu ghi sổ trên web. Tồn tối thiểu dùng để cảnh báo ở báo cáo NXT và Thẻ kho.</p>`;
  function draw() {
    const groups = Array.from(new Set(S.meta.products.map(p => p.grp).filter(Boolean)));
    $('#p-grp').innerHTML = options(groups, f.grp, 'Tất cả');
    const rows = S.meta.products.filter(p => (f.inactive || p.active) && (!f.grp || p.grp === f.grp) && (!f.q || matches(f.q, p.code + ' ' + p.name + ' ' + (p.supplier || ''))));
    $('#p-list').innerHTML = `<div class="table-wrap"><table class="data"><thead><tr><th>Mã hàng</th><th>Tên hàng</th><th>ĐVT</th><th>Nhóm hàng</th><th class="num">Đơn giá mua gần nhất</th>
      <th>Nhà cung cấp</th><th class="num">Số dư ban đầu</th><th class="num">Tồn tối thiểu</th><th>Ghi chú</th><th></th></tr></thead><tbody>
      ${rows.map(p => `<tr class="clickable" data-code="${esc(p.code)}" ${p.active ? '' : 'style="opacity:.55"'}><td><b>${esc(p.code)}</b></td><td>${esc(p.name)}</td><td>${esc(p.unit)}</td><td>${esc(p.grp)}</td>
        <td class="num">${fmtBlank0(p.price)}</td><td>${esc(p.supplier)}</td><td class="num">${fmtBlank0(p.opening_qty)}</td><td class="num">${p.min_qty === null ? '' : fmt(p.min_qty)}</td>
        <td class="small">${esc(p.note)}${p.active ? '' : ' <span class="badge warn">Ngừng dùng</span>'}</td><td><button class="btn sm danger" data-del="${esc(p.code)}">Xóa</button></td></tr>`).join('')}
      </tbody></table></div><p class="hint">${rows.length} mã hàng.</p>`;
    $$('#p-list tr[data-code]').forEach(tr => tr.onclick = e => { if (!e.target.closest('button')) edit(productByCode(tr.dataset.code)); });
    $$('#p-list [data-del]').forEach(b => b.onclick = async () => {
      if (!(await ask('Xóa mã ' + b.dataset.del + '?'))) return;
      if (await guard(() => api('DELETE', '/products/' + encodeURIComponent(b.dataset.del)))) { toast('Đã xóa'); await loadMeta(); draw(); }
    });
  }
  function edit(p) {
    if (VIEW) return;
    const s = S.meta.settings;
    const x = p || { code: '', name: '', unit: '', grp: '', price: 0, supplier: '', note: '', opening_qty: 0, min_qty: null, active: 1 };
    openModal({
      title: p ? 'Sửa mặt hàng ' + p.code : 'Thêm mặt hàng',
      body: `<div class="grid c2">
        <label class="field">Mã hàng (viết HOA, không dấu, không khoảng trắng)<input id="m-code" value="${esc(x.code)}"></label>
        <label class="field">Tên hàng<input id="m-name" value="${esc(x.name)}"></label>
        <label class="field">ĐVT<input id="m-unit" list="dl-units" value="${esc(x.unit)}"></label>
        <label class="field">Nhóm hàng<input id="m-grp" list="dl-groups" value="${esc(x.grp)}"></label>
        <label class="field">Đơn giá mua gần nhất (đ)<input id="m-price" class="num" value="${x.price ? fmt(x.price) : ''}"></label>
        <label class="field">Nhà cung cấp<input id="m-sup" value="${esc(x.supplier)}"></label>
        <label class="field">Số dư ban đầu<input id="m-open" class="num" value="${x.opening_qty ? fmt(x.opening_qty) : ''}"></label>
        <label class="field">Tồn tối thiểu<input id="m-min" class="num" value="${x.min_qty === null ? '' : fmt(x.min_qty)}"></label>
        <label class="field span2">Ghi chú<input id="m-note" value="${esc(x.note)}"></label>
        <label class="check"><input type="checkbox" id="m-active" ${x.active ? 'checked' : ''}> Đang dùng (hiện trong ô chọn mặt hàng)</label>
        </div>${datalist('dl-units', s.units || [])}${datalist('dl-groups', s.groups || [])}
        ${p ? '<p class="hint">Đổi mã hàng sẽ tự cập nhật mã trong tất cả phiếu đã lập.</p>' : ''}`,
      onSave: async root => {
        const g = id => $(id, root).value;
        const n = id => { const v = parseNum(g(id)); if (v !== null && isNaN(v)) throw new Error('Số không hợp lệ: ' + g(id)); return v; };
        await api('POST', '/products', { original_code: p ? p.code : '', code: g('#m-code'), name: g('#m-name'), unit: g('#m-unit'), grp: g('#m-grp'),
          price: n('#m-price') || 0, supplier: g('#m-sup'), note: g('#m-note'), opening_qty: n('#m-open') || 0, min_qty: n('#m-min') === null ? '' : n('#m-min'),
          active: $('#m-active', root).checked });
        toast('Đã lưu mặt hàng'); await loadMeta(); draw(); return true;
      },
    });
  }
  $('#p-add').onclick = () => edit(null);
  $('#p-grp').onchange = () => { f.grp = $('#p-grp').value; draw(); };
  $('#p-q').oninput = debounce(() => { f.q = $('#p-q').value; draw(); }, 150);
  $('#p-inactive').onchange = () => { f.inactive = $('#p-inactive').checked; draw(); };
  draw();
}

/* ============================================================ Danh mục tuyến */
async function viewRoutes(main) {
  setTitle('Danh mục tuyến / nơi nhận');
  function draw() {
    main.innerHTML = `<div class="toolbar"><button class="btn primary" id="r-add">+ Thêm tuyến</button></div>
      <div class="callout">Mã tuyến viết HOA, không dấu, không khoảng trắng, không dấu gạch — dùng để tạo số phiếu xuất (vd <b>PXK-0810-01-HM</b>).</div>
      <div class="table-wrap"><table class="data"><thead><tr><th>STT</th><th>Tuyến giao hàng</th><th>Mã</th><th>Ghi chú</th><th></th></tr></thead><tbody>
      ${S.meta.routes.map((r, i) => `<tr class="clickable" data-id="${r.id}"><td>${i + 1}</td><td>${esc(r.name)}</td><td><b>${esc(r.code)}</b></td><td>${esc(r.note)}</td>
        <td><button class="btn sm danger" data-del="${r.id}">Xóa</button></td></tr>`).join('')}</tbody></table></div>`;
    $('#r-add').onclick = () => edit(null);
    $$('tr[data-id]', main).forEach(tr => tr.onclick = e => { if (!e.target.closest('button')) edit(S.meta.routes.find(r => String(r.id) === tr.dataset.id)); });
    $$('[data-del]', main).forEach(b => b.onclick = async () => {
      if (!(await ask('Xóa tuyến này? (phiếu cũ vẫn giữ tên tuyến)'))) return;
      if (await guard(() => api('DELETE', '/routes/' + b.dataset.del))) { await loadMeta(); draw(); }
    });
  }
  function edit(r) {
    if (VIEW) return;
    const x = r || { name: '', code: '', note: '' };
    openModal({
      title: r ? 'Sửa tuyến' : 'Thêm tuyến',
      body: `<div class="grid c2"><label class="field">Tuyến giao hàng<input id="m-name" value="${esc(x.name)}"></label>
        <label class="field">Mã (vd HM, TBTP)<input id="m-code" value="${esc(x.code)}"></label>
        <label class="field span2">Ghi chú<input id="m-note" value="${esc(x.note)}"></label></div>`,
      onSave: async root => {
        await api('POST', '/routes', { id: r ? r.id : null, name: $('#m-name', root).value, code: $('#m-code', root).value, note: $('#m-note', root).value });
        await loadMeta(); draw(); return true;
      },
    });
  }
  draw();
}

/* ============================================================ Cài đặt & dữ liệu */
async function viewSettings(main) {
  if (GIAO_APP) return viewGiaoSettings(main);
  setTimeout(drawGas, 0);
  setTitle('Cài đặt & dữ liệu');
  const s = S.meta.settings;
  const W = S.meta.warehouse;
  const lines = a => (a || []).join('\n');
  const cnt = S.meta.counts[S.wh] || 0;
  main.innerHTML = (GAS_HERE && S.wh === 'TP' && can('taixe') ? '<div class="card" id="g-gas"><h3>🌐 Giao hàng trên Google</h3><p class="muted">Đang tải…</p></div>' : '') + `
    <div class="card"><h3>Nhập dữ liệu từ file Excel vào <span class="wh-badge">${esc(W.name)}</span></h3>
      <p class="small">Chọn file Excel quản lý <b>${esc(W.name)}</b> (.xlsx). Web lấy: <b>Danh mục hàng</b>, số dư ban đầu / tồn tối thiểu (sheet Nhập Xuất Tồn),
      toàn bộ <b>Sổ Nhập Xuất</b> (gom theo Số phiếu)${S.wh === 'NVL' ? ' và <b>KH Ngày</b> (kế hoạch mua hàng)' : ' và <b>Danh mục tuyến</b>'}.
      Muốn nhập file của kho kia, bấm chuyển kho ở góc trên bên trái trước.</p>
      <div class="toolbar"><input type="file" id="imp-file" accept=".xlsx">
        <label class="check"><input type="checkbox" id="imp-p" checked> Danh mục hàng</label>
        ${S.wh === 'TP' ? '<label class="check"><input type="checkbox" id="imp-r" checked> Danh mục tuyến</label>' : ''}
        ${S.wh === 'NVL' ? '<label class="check"><input type="checkbox" id="imp-k" checked> KH Ngày (thay toàn bộ kế hoạch)</label>' : ''}
        <label class="check"><input type="checkbox" id="imp-l" checked> Sổ nhập xuất (thay toàn bộ phiếu của kho này)</label>
        <button class="btn primary" id="imp-go">Nhập dữ liệu</button></div>
      <div id="imp-result"></div>
      ${cnt ? `<div class="callout warn small">${esc(W.name)} đã có ${cnt} phiếu trên web. Nếu chọn "Sổ nhập xuất", các phiếu này sẽ bị thay bằng dữ liệu trong file (kho kia không bị ảnh hưởng). Nên tải bản sao lưu trước.</div>` : ''}
    </div>
    ${!ONLINE && S.meta.access ? `<div class="card"><h3>Cho nhân viên dùng web</h3>
      <p class="small" style="margin-top:0">Nhân viên dùng máy tính hoặc điện thoại <b>cùng wifi / mạng công ty</b> mở link:</p>
      <div class="toolbar">${(S.meta.access.urls.length ? S.meta.access.urls : ['http://<IP-máy-này>:8000']).map(u => `<code class="access-url">${esc(u)}</code>
        <button class="btn sm" data-copy="${esc(u)}">Sao chép</button>`).join('')}</div>
      <p class="hint">Máy đang chạy web phải <b>bật và để mở cửa sổ đen</b> thì nhân viên mới vào được. Mỗi người bấm nút tên ở góc trên phải để ghi tên mình (hiện trong Lịch sử thao tác).<br>
      Mật khẩu: ${S.meta.access.password ? '<b>đang bật</b> – trình duyệt sẽ hỏi; tên đăng nhập gõ gì cũng được.' : '<b>chưa đặt</b> – để đặt, tạo file <code>mat-khau.txt</code> cạnh <code>server.py</code>, gõ mật khẩu ở dòng đầu, rồi tắt và mở lại web.'}</p></div>` : ''}
    <div class="card"><h3>Sao lưu / xuất dữ liệu</h3><div class="toolbar">
      ${ONLINE ? `<button class="btn" id="ex-backup">⬇ Tải dữ liệu (.json) để sao lưu</button>
      <button class="btn" id="ex-csv">⬇ Xuất sổ nhập xuất ${esc(W.name)} (CSV mở bằng Excel)</button></div>
      <p class="hint">Dữ liệu được lưu trực tuyến, dùng chung cho mọi người được chia sẻ trang. Nên tải dữ liệu định kỳ để sao lưu.
      File này cũng dùng để chuyển dữ liệu sang bản chạy trên máy (nút Nhập file dữ liệu .json ở bản đó).</p>
      <div class="toolbar" style="margin-top:12px"><label class="field">Chuyển dữ liệu từ bản chạy trên máy (file .json "Tải dữ liệu")<input type="file" id="bk-file" accept=".json,application/json"></label>
      <button class="btn" id="bk-go">Nhập file dữ liệu .json (thay toàn bộ dữ liệu 2 kho)</button></div></div>`
      : `<a class="btn" href="${esc(withToken('/api/export/backup'))}">⬇ Tải bản sao lưu cả 2 kho (.db)</a>
      <a class="btn" href="${esc(withToken('/api/export/backup.json'))}">⬇ Tải dữ liệu (.json)</a>
      <a class="btn" href="${esc(withToken('/api/export/lines.csv?wh=' + S.wh))}">⬇ Xuất sổ nhập xuất ${esc(W.name)} (CSV mở bằng Excel)</a></div>
      <p class="hint">Nên sao lưu mỗi cuối ngày. Để khôi phục: tắt web, chép file .db đè vào <code>kho-noi-bo/data/kho.db</code>, chạy lại.
      File <b>.json</b> dùng để chuyển dữ liệu lên web online (nút Nhập file dữ liệu .json ở web online).</p>
      <div class="toolbar" style="margin-top:12px"><label class="field">Chuyển dữ liệu từ bản online (file .json "Tải dữ liệu")<input type="file" id="bk-file" accept=".json,application/json"></label>
      <button class="btn" id="bk-go">Nhập file dữ liệu .json (thay toàn bộ dữ liệu 2 kho)</button></div></div>`}
    <div class="card"><h3>Thông tin ${esc(W.name)}</h3><div class="grid c3">
      <label class="field">Tên kho (ghi trên phiếu, bàn giao, điều chỉnh)<input id="w-name" value="${esc(W.name)}"></label>
      <label class="field">Bộ phận (dòng "Bộ phận:" trên phiếu in)<input id="w-dept" value="${esc(W.department)}"></label>
      <label class="field">Bên giao / bên nhận gợi ý (mỗi dòng một mục)<textarea id="w-parties" rows="6">${esc(lines(W.parties))}</textarea></label>
    </div></div>
    <div class="card"><h3>Chung cho cả 2 kho</h3><div class="grid c3">
      <label class="field">Đơn vị<input id="s-company" value="${esc(s.company)}"></label>
      <label class="field">Khổ giấy in<select id="s-paper">${options(['A4', 'A5'], s.paper)}</select></label>
      <label class="field">Ngưỡng lệch kiểm kê mặc định (%)<input id="s-thr" class="num" value="${fmt((s.stocktake_threshold || 0) * 100)}"></label>
      <label class="field">Bộ phận đặt hàng (kế hoạch mua, cách nhau dấu phẩy)<input id="s-depts" value="${esc((s.plan_depts || []).join(', '))}"></label>
    </div><div class="grid c3" style="margin-top:12px">
      <label class="field">Nhân viên<textarea id="s-staff" rows="7">${esc(lines(s.staff))}</textarea></label>
      <label class="field">Nhóm hàng<textarea id="s-groups" rows="7">${esc(lines(s.groups))}</textarea></label>
      <label class="field">Đơn vị tính<textarea id="s-units" rows="7">${esc(lines(s.units))}</textarea></label>
    </div><div style="margin-top:12px"><button class="btn primary" id="s-save">💾 Lưu cài đặt</button></div></div>`;
  if (ONLINE) {
    $('#ex-backup').onclick = () => guard(async () => saveTextFile(`kho-antam-sao-luu-${isoDate()}.json`, await api('GET', '/export/backup')));
    $('#ex-csv').onclick = () => guard(async () => saveTextFile(`so-nhap-xuat-${S.wh.toLowerCase()}.csv`, await api('GET', '/export/lines.csv')));
  }
  $$('[data-copy]', main).forEach(btn => btn.onclick = async () => {
    try { await navigator.clipboard.writeText(btn.dataset.copy); toast('Đã sao chép ' + btn.dataset.copy); }
    catch (e) { toast('Hãy tự bôi đen và sao chép: ' + btn.dataset.copy); }
  });
  $('#bk-go').onclick = async () => {
    const file = $('#bk-file').files[0];
    if (!file) return toast('Chọn file .json trước', true);
    if (!(await ask(ONLINE ? 'Thay TOÀN BỘ dữ liệu 2 kho trên web này (mọi người dùng chung) bằng dữ liệu trong file? Nên tải dữ liệu hiện tại để sao lưu trước.'
      : 'Thay TOÀN BỘ dữ liệu 2 kho trên máy này bằng dữ liệu trong file? Nên tải bản sao lưu .db trước.'))) return;
    $('#bk-go').disabled = true;
    let snap;
    try { snap = JSON.parse(await file.text()); } catch (e) { return toast('File không đọc được', true); }
    const res = await guard(() => api('POST', '/import-backup', snap));
    $('#bk-go').disabled = false;
    if (!res) return;
    toast('Đã nhập: ' + Object.entries(res).map(([w, r]) => `${w}: ${r['Phiếu']} phiếu`).join(', '));
    await loadMeta(); render();
  };
  $('#imp-go').onclick = async () => {
    const file = $('#imp-file').files[0];
    if (!file) return toast('Chọn file .xlsx trước', true);
    const ledger = $('#imp-l').checked;
    if (ledger && cnt && !(await ask(`Thay toàn bộ ${cnt} phiếu của ${W.name} bằng dữ liệu trong file?`))) return;
    $('#imp-go').disabled = true; $('#imp-result').innerHTML = '<p class="muted">Đang nhập…</p>';
    const buf = await file.arrayBuffer();
    const chk = id => ($(id) && $(id).checked ? 1 : 0);
    const p = new URLSearchParams({ products: chk('#imp-p'), routes: chk('#imp-r'), plans: chk('#imp-k'), ledger: ledger ? 1 : 0, replace_ledger: 1 });
    const res = await guard(() => api('POST', '/import?' + p, buf));
    $('#imp-go').disabled = false;
    if (!res) { $('#imp-result').innerHTML = ''; return; }
    $('#imp-result').innerHTML = `<div class="callout">Đã nhập vào ${esc(W.name)}: ${Object.entries(res).map(([k, v]) => `<b>${esc(k)}</b>: ${fmt(v)}`).join(' · ')}</div>`;
    await loadMeta();
  };
  $('#s-save').onclick = async () => {
    const arr = id => $(id).value.split('\n').map(x => x.trim()).filter(Boolean);
    const thr = parseNum($('#s-thr').value);
    const body = { company: $('#s-company').value, paper: $('#s-paper').value,
      stocktake_threshold: thr && !isNaN(thr) ? thr / 100 : 0,
      plan_depts: $('#s-depts').value.split(',').map(x => x.trim()).filter(Boolean),
      staff: arr('#s-staff'), groups: arr('#s-groups'), units: arr('#s-units'),
      warehouses: { [S.wh]: { name: $('#w-name').value.trim() || W.name, department: $('#w-dept').value, parties: arr('#w-parties') } } };
    if (await guard(() => api('PUT', '/settings', body))) { toast('Đã lưu cài đặt'); await loadMeta(); }
  };
}

/* ============================================================ Kế hoạch mua hàng (kho NVL) */
// Tuần trong tháng: tính từ Thứ 2 đến Chủ nhật, cắt theo tháng (giống công thức sheet KH Ngày)
function weekOfMonth(iso) {
  const d = new Date(iso + 'T00:00:00');
  const first = new Date(d.getFullYear(), d.getMonth(), 1);
  const wd = (first.getDay() + 6) % 7; // Thứ 2 = 0
  return Math.floor((d.getDate() - 1 + wd) / 7) + 1;
}
function monthWeeks(year, month) {
  const first = new Date(year, month - 1, 1), last = new Date(year, month, 0);
  const wd = (first.getDay() + 6) % 7;
  const out = [];
  for (let w = 1; w <= 6; w++) {
    const start = new Date(year, month - 1, 1 - wd + 7 * (w - 1));
    if (start > last) break;
    const s = start < first ? first : start;
    const e0 = new Date(start); e0.setDate(e0.getDate() + 6);
    const e = e0 > last ? last : e0;
    const z = n => String(n).padStart(2, '0');
    out.push({ w, label: `Tuần ${w}: ${z(s.getDate())}/${z(s.getMonth() + 1)} - ${z(e.getDate())}/${z(e.getMonth() + 1)}` });
  }
  return out;
}
function monthPicker(state) {
  const y0 = new Date().getFullYear();
  return `<label class="field">Tháng<select id="pm-m">${options(Array.from({ length: 12 }, (_, i) => [i + 1, 'Tháng ' + (i + 1)]), state.month)}</select></label>
    <label class="field">Năm<select id="pm-y">${options([y0 - 1, y0, y0 + 1], state.year)}</select></label>`;
}
function monthRange(y, m) { const z = n => String(n).padStart(2, '0'); return [`${y}-${z(m)}-01`, `${y}-${z(m)}-${z(new Date(y, m, 0).getDate())}`]; }
function planState() {
  const t = new Date();
  return Object.assign({ year: t.getFullYear(), month: t.getMonth() + 1 }, store('planMonth') || {});
}

async function viewPlanDaily(main) {
  setTitle('Kế hoạch mua hàng theo ngày');
  const st = Object.assign(planState(), { q: '' });
  const depts = S.meta.settings.plan_depts || ['Xưởng', 'Văn phòng'];
  let rows = [];
  let form = { id: null, date: isoDate(), dept: depts[0], product_code: '', qty: null, price: null, need_date: isoDate(), proposer: S.user, note: '' };
  main.innerHTML = `<div class="card" id="pf-card"><h3 id="pf-title">Thêm dòng kế hoạch</h3><div class="grid c4">
      <label class="field">Ngày đặt<input type="date" id="pf-date"></label>
      <label class="field">Bộ phận<select id="pf-dept">${options(depts, form.dept)}</select></label>
      <label class="field span2">Mặt hàng<div id="pf-prod"></div></label>
      <label class="field">Số lượng<input id="pf-qty" class="num" inputmode="decimal"></label>
      <label class="field">Đơn giá (đ) – tự lấy theo danh mục, gõ đè được<input id="pf-price" class="num" inputmode="decimal"></label>
      <label class="field">Ngày cần hàng<input type="date" id="pf-need"></label>
      <label class="field">Người đề xuất<input id="pf-prop" list="dl-people"></label>
      <label class="field span2">Ghi chú<input id="pf-note"></label>
      <div class="field span2" style="justify-content:flex-end;flex-direction:row;gap:8px;align-items:flex-end">
        <button class="btn primary" id="pf-save">+ Thêm vào kế hoạch</button><button class="btn" id="pf-cancel" style="display:none">Hủy sửa</button></div>
    </div>${datalist('dl-people', S.meta.people)}<p class="hint" id="pf-amt"></p></div>
    <div class="toolbar">${monthPicker(st)}<label class="field grow">Tìm<input id="pm-q"></label>
      <button class="btn" id="pm-print">🖨 In danh sách</button></div>
    <div id="pm-list"></div>`;
  const combo = productCombo('', p => { form.product_code = p ? p.code : ''; if (p) { form.price = p.price || 0; $('#pf-price').value = fmt(form.price); } amt(); });
  $('#pf-prod').appendChild(combo);
  function fill() {
    $('#pf-date').value = form.date; $('#pf-dept').value = form.dept; $('#pf-qty').value = form.qty === null ? '' : fmt(form.qty);
    $('#pf-price').value = form.price === null ? '' : fmt(form.price); $('#pf-need').value = form.need_date || ''; $('#pf-prop').value = form.proposer || '';
    $('#pf-note').value = form.note || '';
    const p = productByCode(form.product_code);
    $('input', combo).value = p ? `${p.code} | ${p.name}` : '';
    $('#pf-title').textContent = form.id ? 'Sửa dòng kế hoạch' : 'Thêm dòng kế hoạch';
    $('#pf-save').textContent = form.id ? '💾 Lưu thay đổi' : '+ Thêm vào kế hoạch';
    $('#pf-cancel').style.display = form.id ? '' : 'none';
    amt();
  }
  function amt() {
    const q = parseNum($('#pf-qty').value), pr = parseNum($('#pf-price').value);
    $('#pf-amt').textContent = q && pr ? 'Thành tiền: ' + money(q * pr) + ' đ' : '';
  }
  $('#pf-qty').oninput = amt; $('#pf-price').oninput = amt;
  $('#pf-cancel').onclick = () => { form = Object.assign(form, { id: null, product_code: '', qty: null, price: null, note: '' }); fill(); };
  $('#pf-save').onclick = async () => {
    const qty = parseNum($('#pf-qty').value), price = parseNum($('#pf-price').value);
    if (!form.product_code) return toast('Chọn mặt hàng', true);
    if (!qty || isNaN(qty)) return toast('Nhập số lượng', true);
    const body = { id: form.id, date: $('#pf-date').value, dept: $('#pf-dept').value, product_code: form.product_code, qty, price: isNaN(price) ? 0 : (price || 0),
      need_date: $('#pf-need').value, proposer: $('#pf-prop').value, note: $('#pf-note').value };
    if (!(await guard(() => api('POST', '/plans', body)))) return;
    toast(form.id ? 'Đã lưu' : 'Đã thêm vào kế hoạch');
    form = Object.assign(form, { id: null, date: body.date, dept: body.dept, need_date: body.need_date, proposer: body.proposer, product_code: '', qty: null, price: null, note: '' });
    fill(); combo.focusInput(); load();
  };
  async function load() {
    const [f, t] = monthRange(st.year, st.month);
    rows = await guard(() => api('GET', `/plans?from=${f}&to=${t}`)) || [];
    draw();
  }
  function filtered() { return rows.filter(r => !st.q || matches(st.q, [r.product_code, r.name, r.dept, r.proposer, r.note].join(' '))); }
  function draw() {
    const list = filtered();
    const total = list.reduce((a, r) => a + r.qty * r.price, 0);
    $('#pm-list').innerHTML = list.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Ngày đặt</th><th>Bộ phận</th><th>Mã hàng</th><th>Tên hàng</th><th>ĐVT</th>
      <th class="num">Số lượng</th><th class="num">Đơn giá</th><th class="num">Thành tiền</th><th>Ngày cần hàng</th><th>Người đề xuất</th><th>Ghi chú</th><th>Tuần</th><th></th></tr></thead><tbody>
      ${list.map(r => `<tr class="clickable" data-id="${r.id}"><td class="nowrap">${vnDate(r.date)}</td><td>${esc(r.dept)}</td><td>${esc(r.product_code)}</td><td class="nm">${esc(r.name)}</td><td>${esc(r.unit)}</td>
        <td class="num">${fmt(r.qty)}</td><td class="num">${fmtBlank0(r.price)}</td><td class="num">${fmtBlank0(Math.round(r.qty * r.price))}</td>
        <td class="nowrap">${vnDate(r.need_date)}</td><td class="small">${esc(r.proposer)}</td><td class="small">${esc(r.note)}</td><td class="center">${weekOfMonth(r.date)}</td>
        <td><button class="btn sm danger" data-del="${r.id}">Xóa</button></td></tr>`).join('')}
      </tbody><tfoot><tr><td colspan="7">Cộng ${list.length} dòng</td><td class="num">${money(total)}</td><td colspan="5"></td></tr></tfoot></table></div>
      <p class="hint">Bấm vào dòng để sửa. Tổng hợp theo tuần/tháng ở mục KH mua theo tuần / tháng.</p>` : '<p class="muted">Chưa có kế hoạch trong tháng này.</p>';
    $$('#pm-list tr[data-id]').forEach(tr => tr.onclick = e => {
      if (e.target.closest('button')) return;
      const r = rows.find(x => String(x.id) === tr.dataset.id);
      form = { id: r.id, date: r.date, dept: r.dept, product_code: r.product_code, qty: r.qty, price: r.price, need_date: r.need_date, proposer: r.proposer, note: r.note };
      fill(); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    $$('#pm-list [data-del]').forEach(b => b.onclick = async () => {
      if (!(await ask('Xóa dòng kế hoạch này?'))) return;
      if (await guard(() => api('DELETE', '/plans/' + b.dataset.del))) load();
    });
  }
  const upd = () => { st.month = +$('#pm-m').value; st.year = +$('#pm-y').value; store('planMonth', { year: st.year, month: st.month }); load(); };
  $('#pm-m').onchange = upd; $('#pm-y').onchange = upd;
  $('#pm-q').oninput = debounce(() => { st.q = $('#pm-q').value; draw(); }, 200);
  $('#pm-print').onclick = async () => {
    const all = filtered().slice().reverse();
    const sel = await pickProducts({ title: 'Chọn sản phẩm in kế hoạch mua theo ngày', items: all.map(r => ({ code: r.product_code, name: r.name, unit: r.unit, grp: (productByCode(r.product_code) || {}).grp })), key: 'pm' });
    if (!sel) return;
    const list = all.filter(r => sel.has(r.product_code));
    printHtml(`<div class="doc landscape">${docHead('', '')}<div class="d-title">Kế hoạch mua hàng theo ngày</div><div class="d-sub">Tháng ${st.month}/${st.year}</div>
      <table class="t"><thead><tr><th>STT</th><th>Ngày đặt</th><th>Bộ phận</th><th>Mã hàng</th><th>Tên hàng</th><th>ĐVT</th><th>Số lượng</th><th>Đơn giá (đ)</th><th>Thành tiền (đ)</th><th>Ngày cần hàng</th><th>Người đề xuất</th><th>Ghi chú</th></tr></thead>
      <tbody>${list.map((r, i) => `<tr><td class="c">${i + 1}</td><td class="c">${vnDate(r.date)}</td><td>${esc(r.dept)}</td><td>${esc(r.product_code)}</td><td>${esc(r.name)}</td><td class="c">${esc(r.unit)}</td>
        <td class="n">${fmt(r.qty)}</td><td class="n">${fmtBlank0(r.price)}</td><td class="n">${fmtBlank0(Math.round(r.qty * r.price))}</td><td class="c">${vnDate(r.need_date)}</td><td>${esc(r.proposer)}</td><td>${esc(r.note)}</td></tr>`).join('')}
      <tr class="sum"><td colspan="8" class="c">TỔNG CỘNG</td><td class="n">${money(list.reduce((a, r) => a + r.qty * r.price, 0))}</td><td colspan="3"></td></tr></tbody></table>
      ${signBlock([['Người lập (Thủ kho)', S.user], ['Kế toán', ''], ['Giám đốc duyệt', '']])}</div>`, 'landscape');
  };
  fill();
  await load();
}

async function viewPlanWeekly(main) {
  setTitle('Kế hoạch mua hàng theo tuần');
  const st = Object.assign(planState(), { all: false });
  main.innerHTML = `<div class="toolbar">${monthPicker(st)}<label class="check"><input type="checkbox" id="pw-all"> Hiện cả mã không có kế hoạch</label>
    <div class="grow"></div><button class="btn" id="pw-print">🖨 In</button></div>
    <p class="hint">Tự tổng hợp từ KH mua theo ngày. Tuần tính từ Thứ 2 đến Chủ nhật, cắt theo tháng.</p><div id="pw-list"></div>`;
  let data = null;
  async function load() {
    const [f, t] = monthRange(st.year, st.month);
    const rows = await guard(() => api('GET', `/plans?from=${f}&to=${t}`)) || [];
    const weeks = monthWeeks(st.year, st.month);
    const per = {};
    rows.forEach(r => {
      const p = per[r.product_code] = per[r.product_code] || { qty: {}, amt: {}, tq: 0, ta: 0 };
      const w = weekOfMonth(r.date);
      p.qty[w] = (p.qty[w] || 0) + r.qty; p.amt[w] = (p.amt[w] || 0) + r.qty * r.price;
      p.tq += r.qty; p.ta += r.qty * r.price;
    });
    data = { weeks, per };
    draw();
  }
  function list() {
    return S.meta.products.map(p => Object.assign({ p }, data.per[p.code] || { qty: {}, amt: {}, tq: 0, ta: 0 })).filter(r => st.all || r.tq);
  }
  function draw() {
    const { weeks } = data;
    const items = list();
    const wt = w => items.reduce((a, r) => a + (r.amt[w] || 0), 0);
    $('#pw-list').innerHTML = `<div class="table-wrap"><table class="data"><thead>
      <tr><th rowspan="2">Mã hàng</th><th rowspan="2">Tên hàng</th><th rowspan="2">ĐVT</th><th rowspan="2">Nhóm hàng</th>${weeks.map(w => `<th colspan="2" class="center">${esc(w.label)}</th>`).join('')}<th colspan="2" class="center">TỔNG THÁNG</th></tr>
      <tr>${weeks.map(() => '<th class="num">Số lượng</th><th class="num">Thành tiền</th>').join('')}<th class="num">Số lượng</th><th class="num">Thành tiền</th></tr></thead><tbody>
      <tr><td colspan="4"><b>TỔNG TIỀN THEO TUẦN</b></td>${weeks.map(w => `<td></td><td class="num"><b>${money(wt(w.w))}</b></td>`).join('')}<td></td><td class="num"><b>${money(items.reduce((a, r) => a + r.ta, 0))}</b></td></tr>
      ${items.map(r => `<tr><td>${esc(r.p.code)}</td><td class="nm">${esc(r.p.name)}</td><td>${esc(r.p.unit)}</td><td class="small">${esc(r.p.grp)}</td>
        ${weeks.map(w => `<td class="num">${fmtBlank0(r.qty[w.w])}</td><td class="num">${fmtBlank0(Math.round(r.amt[w.w] || 0))}</td>`).join('')}
        <td class="num"><b>${fmtBlank0(r.tq)}</b></td><td class="num"><b>${fmtBlank0(Math.round(r.ta))}</b></td></tr>`).join('')}
      </tbody></table></div>${items.length ? '' : '<p class="muted">Chưa có kế hoạch trong tháng này.</p>'}`;
  }
  const upd = () => { st.month = +$('#pm-m').value; st.year = +$('#pm-y').value; store('planMonth', { year: st.year, month: st.month }); load(); };
  $('#pm-m').onchange = upd; $('#pm-y').onchange = upd;
  $('#pw-all').onchange = () => { st.all = $('#pw-all').checked; draw(); };
  $('#pw-print').onclick = async () => {
    const { weeks } = data;
    const sel = await pickProducts({ title: 'Chọn sản phẩm in kế hoạch mua theo tuần', items: list().map(r => r.p), key: 'pw' });
    if (!sel) return;
    const items = list().filter(r => sel.has(r.p.code));
    printHtml(`<div class="doc landscape">${docHead('', '')}<div class="d-title">Kế hoạch mua hàng theo tuần</div><div class="d-sub">Tháng ${st.month}/${st.year}</div>
      <table class="t" style="font-size:9.5pt"><thead><tr><th rowspan="2">Mã hàng</th><th rowspan="2">Tên hàng</th><th rowspan="2">ĐVT</th>${weeks.map(w => `<th colspan="2">${esc(w.label)}</th>`).join('')}<th colspan="2">TỔNG THÁNG</th></tr>
      <tr>${weeks.map(() => '<th>SL</th><th>Thành tiền</th>').join('')}<th>SL</th><th>Thành tiền</th></tr></thead><tbody>
      ${items.map(r => `<tr><td>${esc(r.p.code)}</td><td>${esc(r.p.name)}</td><td class="c">${esc(r.p.unit)}</td>${weeks.map(w => `<td class="n">${fmtBlank0(r.qty[w.w])}</td><td class="n">${fmtBlank0(Math.round(r.amt[w.w] || 0))}</td>`).join('')}
        <td class="n">${fmtBlank0(r.tq)}</td><td class="n">${fmtBlank0(Math.round(r.ta))}</td></tr>`).join('')}
      <tr class="sum"><td colspan="3" class="c">TỔNG TIỀN</td>${weeks.map(w => `<td></td><td class="n">${money(items.reduce((a, r) => a + (r.amt[w.w] || 0), 0))}</td>`).join('')}<td></td><td class="n">${money(items.reduce((a, r) => a + r.ta, 0))}</td></tr>
      </tbody></table>${signBlock([['Người lập (Thủ kho)', S.user], ['Kế toán', ''], ['Giám đốc duyệt', '']])}</div>`, 'landscape');
  };
  await load();
}

async function viewPlanMonthly(main) {
  setTitle('Kế hoạch mua hàng tháng');
  const st = Object.assign(planState(), { all: false });
  const depts = S.meta.settings.plan_depts || ['Xưởng', 'Văn phòng'];
  main.innerHTML = `<div class="toolbar">${monthPicker(st)}<label class="check"><input type="checkbox" id="pt-all"> Hiện cả mã không có kế hoạch</label>
    <div class="grow"></div><button class="btn primary" id="pt-print">🖨 In kế hoạch tháng (gửi Kế toán)</button></div>
    <div id="pt-kpi" class="kpis"></div><div id="pt-list"></div>`;
  let items = [], deptAmt = {};
  async function load() {
    const [f, t] = monthRange(st.year, st.month);
    const rows = await guard(() => api('GET', `/plans?from=${f}&to=${t}`)) || [];
    const per = {};
    rows.forEach(r => {
      const p = per[r.product_code] = per[r.product_code] || { dept: {}, damt: {}, tq: 0, ta: 0 };
      p.dept[r.dept] = (p.dept[r.dept] || 0) + r.qty; p.damt[r.dept] = (p.damt[r.dept] || 0) + r.qty * r.price;
      p.tq += r.qty; p.ta += r.qty * r.price;
    });
    deptAmt = {};
    rows.forEach(r => { deptAmt[r.dept] = (deptAmt[r.dept] || 0) + r.qty * r.price; });
    items = S.meta.products.map(p => Object.assign({ p }, per[p.code] || { dept: {}, tq: 0, ta: 0 }));
    $('#pt-kpi').innerHTML = depts.map(d => `<div class="kpi"><div class="k-label">Tổng tiền ${esc(d)}</div><div class="k-val">${money(deptAmt[d] || 0)}</div></div>`).join('') +
      `<div class="kpi"><div class="k-label">Tổng cộng tháng ${st.month}/${st.year}</div><div class="k-val">${money(rows.reduce((a, r) => a + r.qty * r.price, 0))}</div></div>`;
    draw();
  }
  const shown = () => items.filter(r => st.all || r.tq);
  const avg = r => (r.tq ? r.ta / r.tq : (r.p.price || 0));
  function draw() {
    const list = shown();
    $('#pt-list').innerHTML = `<div class="table-wrap"><table class="data"><thead><tr><th>STT</th><th>Mã hàng</th><th>Tên hàng</th><th>ĐVT</th><th>Nhóm hàng</th>
      ${depts.map(d => `<th class="num">SL ${esc(d)}</th>`).join('')}<th class="num">Tổng số lượng</th><th class="num">Đơn giá BQ</th><th class="num">Thành tiền</th><th>Nhà cung cấp</th></tr></thead><tbody>
      ${list.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.p.code)}</td><td>${esc(r.p.name)}</td><td>${esc(r.p.unit)}</td><td class="small">${esc(r.p.grp)}</td>
        ${depts.map(d => `<td class="num">${fmtBlank0(r.dept[d])}</td>`).join('')}<td class="num"><b>${fmtBlank0(r.tq)}</b></td><td class="num">${fmtBlank0(Math.round(avg(r)))}</td>
        <td class="num">${fmtBlank0(Math.round(r.ta))}</td><td class="small">${esc(r.p.supplier)}</td></tr>`).join('')}
      </tbody><tfoot><tr><td colspan="${7 + depts.length}">TỔNG CỘNG</td><td class="num">${money(list.reduce((a, r) => a + r.ta, 0))}</td><td></td></tr></tfoot></table></div>
      ${list.length ? '' : '<p class="muted">Chưa có kế hoạch trong tháng này.</p>'}`;
  }
  const upd = () => { st.month = +$('#pm-m').value; st.year = +$('#pm-y').value; store('planMonth', { year: st.year, month: st.month }); load(); };
  $('#pm-m').onchange = upd; $('#pm-y').onchange = upd;
  $('#pt-all').onchange = () => { st.all = $('#pt-all').checked; draw(); };
  $('#pt-print').onclick = async () => {
    const sel = await pickProducts({ title: 'Chọn sản phẩm in kế hoạch mua tháng', items: shown().map(r => r.p), key: 'pt' });
    if (!sel) return;
    const list = shown().filter(r => sel.has(r.p.code)), da = {};
    list.forEach(r => Object.entries(r.damt || {}).forEach(([k, v]) => { da[k] = (da[k] || 0) + v; }));
    const z = n => String(n).padStart(2, '0');
    printHtml(`<div class="doc landscape">${docHead('', '')}<div class="d-title">Kế hoạch mua hàng tháng</div><div class="d-sub">Tháng ${z(st.month)}/${st.year}</div>
      <div class="d-info" style="display:flex;justify-content:space-between"><div>Bộ phận lập: <b>Kho</b></div><div>Gửi: <b>Phòng Kế toán</b></div></div>
      <table class="t"><thead><tr><th>STT</th><th>Mã hàng</th><th>Tên hàng</th><th>ĐVT</th><th>Nhóm hàng</th>${depts.map(d => `<th>SL ${esc(d)}</th>`).join('')}<th>Tổng số lượng</th><th>Đơn giá BQ (đ)</th><th>Thành tiền (đ)</th><th>Nhà cung cấp</th><th>Ghi chú</th></tr></thead>
      <tbody>${list.map((r, i) => `<tr><td class="c">${i + 1}</td><td>${esc(r.p.code)}</td><td>${esc(r.p.name)}</td><td class="c">${esc(r.p.unit)}</td><td>${esc(r.p.grp)}</td>
        ${depts.map(d => `<td class="n">${fmtBlank0(r.dept[d])}</td>`).join('')}<td class="n">${fmtBlank0(r.tq)}</td><td class="n">${fmtBlank0(Math.round(avg(r)))}</td><td class="n">${fmtBlank0(Math.round(r.ta))}</td><td>${esc(r.p.supplier)}</td><td></td></tr>`).join('')}
      <tr class="sum"><td colspan="${7 + depts.length}" class="c">TỔNG CỘNG</td><td class="n">${money(list.reduce((a, r) => a + r.ta, 0))}</td><td colspan="2"></td></tr></tbody></table>
      <div class="d-foot">${depts.map(d => `Tổng tiền ${esc(d)}: <b>${money(da[d] || 0)}</b>`).join(' &nbsp;·&nbsp; ')}</div>
      <div class="d-date-right">Ngày ..... tháng ${st.month} năm ${st.year}</div>
      ${signBlock([['Người lập (Thủ kho)', S.user], ['Kế toán', ''], ['Giám đốc duyệt', '']])}</div>`, 'landscape');
  };
  await load();
}

/* ============================================================ Sản xuất: định mức NVL & lệnh sản xuất (kho NVL) */
const LSX_WARN = { 'Thiếu': 'bad', 'Chưa có mã trong kho NVL': 'bad', 'Tồn âm': 'bad', 'Còn thiếu': 'bad', 'Còn thiếu – đủ tồn để xuất bổ sung': 'warn', 'Dưới tồn tối thiểu': 'warn' };
const warnBadge = w => (w ? `<span class="badge ${LSX_WARN[w] || 'warn'}">${esc(w)}</span>` : '<span class="badge ok">Đủ</span>');
function needNvlWh(main) {
  if (S.wh === 'NVL') return false;
  main.innerHTML = '<div class="callout">Định mức và lệnh sản xuất làm ở <b>Kho nguyên vật liệu</b>. <button class="btn primary sm" id="to-nvl">Chuyển sang kho NVL</button></div>';
  $('#to-nvl').onclick = () => switchWh('NVL');
  return true;
}
const bomCost = b => (b.lines || []).reduce((a, l) => a + (Number(l.q) || 0) * ((productByCode(l.c) || {}).price || 0), 0);

async function viewBom(main) {
  setTitle('Định mức nguyên vật liệu');
  if (needNvlWh(main)) return;
  let list = await api('GET', '/bom');
  const tps = (await guard(() => api('GET', '/tp-products'))) || [];
  const f = { q: '' };
  main.innerHTML = `<div class="toolbar"><button class="btn primary" id="b-add">+ Thêm định mức</button><a class="btn" href="#/lsx/moi">+ Lệnh sản xuất</a>
    <label class="field grow">Tìm thành phẩm / NVL<input id="b-q"></label></div>
    <div class="callout small">Định mức = lượng nguyên vật liệu (theo <b>ĐVT trong kho NVL</b>) cho <b>1 đơn vị thành phẩm</b> (1 túi tacos, 1 cái bánh kebab, 1 kg nhân / sốt).
    Lập <a href="#/lsx/moi">Lệnh sản xuất</a> thì web nhân định mức với số lượng, <b>tự lập phiếu xuất NVL</b> và cảnh báo NVL thiếu / dưới tồn tối thiểu.</div>
    <div id="b-list"></div>`;
  function draw() {
    const rows = list.filter(b => !f.q || matches(f.q, [b.code, b.name].concat((b.lines || []).map(l => l.c + ' ' + ((productByCode(l.c) || {}).name || ''))).join(' ')));
    const has = new Set(list.map(b => b.code));
    const none = tps.filter(t => t.active && !has.has(t.code));
    $('#b-list').innerHTML = `<div class="table-wrap"><table class="data"><thead><tr><th>Mã thành phẩm</th><th>Tên thành phẩm</th><th>ĐVT</th><th>Định mức cho 1 ĐVT thành phẩm</th>
      <th class="num">Giá NVL / ĐVT (đ)</th><th>Ghi chú</th><th></th></tr></thead><tbody>
      ${rows.map(b => `<tr class="clickable" data-code="${esc(b.code)}"><td class="nowrap"><b>${esc(b.code)}</b>${VIEW ? '' : '<div style="margin-top:6px"><button class="btn sm" data-edit>✏ Sửa định mức</button></div>'}</td><td>${esc(b.name)}</td><td>${esc(b.unit)}</td>
        <td class="small">${(b.lines || []).map(l => { const p = productByCode(l.c); return `${p ? esc(p.name) : `<span class="neg">${esc(l.c)} (không có mã)</span>`}: <b>${fmt(l.q, 6)}</b> ${esc(p ? p.unit : '')}`; }).join('<br>')}</td>
        <td class="num">${money(bomCost(b))}</td><td class="small">${esc(b.note || '')}${b.pending ? `<div class="warn-text"><b>${esc(b.pending)}</b></div>` : ''}</td>
        <td class="nowrap"><a class="btn sm primary" href="#/lsx/moi?code=${encodeURIComponent(b.code)}">Lập lệnh SX</a></td></tr>`).join('')}
      </tbody></table></div><p class="hint">${rows.length} thành phẩm có định mức. Bấm <b>✏ Sửa định mức</b> (hoặc bấm vào dòng) để đổi lượng NVL, thêm / bớt NVL; lệnh sản xuất lập sau đó dùng định mức mới (lệnh đã lập giữ nguyên).${none.length ? ` Chưa có định mức: ${none.map(t => esc(t.code)).join(', ')}.` : ''}</p>`;
    $$('#b-list tr[data-code]').forEach(tr => tr.onclick = e => { if (!e.target.closest('a') && (!e.target.closest('button') || e.target.closest('[data-edit]'))) edit(list.find(b => b.code === tr.dataset.code)); });
  }
  async function reload() { list = await api('GET', '/bom'); draw(); }
  function edit(b) {
    if (VIEW) return;
    const x = b ? JSON.parse(JSON.stringify(b)) : { code: '', name: '', unit: '', lines: [], note: '' };
    if (!x.lines.length) x.lines.push({ c: '', q: null });
    const opts = tps.filter(t => t.active || t.code === x.code).map(t => [t.code, `${t.code} – ${t.name} (${t.unit})`]);
    const { root, close } = openModal({
      title: b ? 'Sửa định mức ' + b.code : 'Thêm định mức NVL', wide: true, saveText: '💾 Lưu định mức',
      body: `<div class="grid c2"><label class="field">Thành phẩm (kho thành phẩm)<select id="bm-tp" ${b ? 'disabled' : ''}>${options(opts, x.code, '— Chọn thành phẩm —')}</select></label>
        <label class="field">Ghi chú<input id="bm-note" value="${esc(x.note || '')}"></label></div>
        <p class="hint" id="bm-unit"></p>
        <div class="table-wrap" style="margin-top:8px;overflow:visible"><table class="data lines-table"><thead><tr><th>#</th><th style="min-width:280px">Nguyên vật liệu</th><th>ĐVT</th><th class="num" style="width:150px">Lượng cho 1 ĐVT TP</th><th class="num">Đơn giá</th><th class="num">Thành tiền</th><th></th></tr></thead>
        <tbody id="bm-lines"></tbody><tfoot><tr><td></td><td colspan="4">Giá NVL cho 1 đơn vị thành phẩm</td><td class="num" id="bm-sum"></td><td></td></tr></tfoot></table></div>
        <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" id="bm-add">+ Thêm NVL</button>${b ? '<button class="btn sm danger" id="bm-del">Xóa định mức này</button>' : ''}</div>`,
      onSave: async () => {
        const code = b ? b.code : $('#bm-tp', root).value;
        if (!code) throw new Error('Chọn thành phẩm');
        const tp = tps.find(t => t.code === code) || {};
        if (x.lines.some(l => l.c && !(Number(l.q) > 0))) throw new Error('Có dòng NVL chưa nhập lượng');
        const src = !b ? 'Thêm trên web' : b.src && !/sửa trên web/i.test(b.src) ? b.src + ' · đã sửa trên web' : b.src || 'Sửa trên web';
        await api('POST', '/bom', { code, name: tp.name || x.name, unit: tp.unit || x.unit, note: $('#bm-note', root).value, src, lines: x.lines.filter(l => l.c).map(l => ({ c: l.c, q: l.q })) });
        toast('Đã lưu định mức ' + code); await reload(); return true;
      },
    });
    const showUnit = () => { const t = tps.find(y => y.code === (b ? b.code : $('#bm-tp', root).value)); $('#bm-unit', root).textContent = t ? `Định mức tính cho 1 ${t.unit || 'ĐVT'} ${t.name}.` : ''; };
    $('#bm-tp', root).onchange = showUnit; showUnit();
    const sum = () => { $('#bm-sum', root).textContent = money(x.lines.reduce((a, l) => a + (Number(l.q) || 0) * ((productByCode(l.c) || {}).price || 0), 0)); };
    function lines() {
      const tb = $('#bm-lines', root); tb.innerHTML = '';
      x.lines.forEach((l, i) => {
        const p = productByCode(l.c);
        const tr = document.createElement('tr');
        tr.innerHTML = `<td class="muted">${i + 1}</td><td class="c-prod"></td><td>${esc(p ? p.unit : '')}</td>
          <td><input class="num" inputmode="decimal" value="${l.q === null || l.q === undefined ? '' : esc(fmt(l.q, 6))}"></td>
          <td class="num">${p ? fmtBlank0(p.price) : ''}</td><td class="num" data-o="amt"></td><td><button class="btn sm ghost danger" title="Xóa dòng">✕</button></td>`;
        tr.querySelector('.c-prod').appendChild(productCombo(l.c, prod => {
          l.c = prod ? prod.code : ''; lines();
          const qi = $$('#bm-lines tr', root)[i].querySelector('input.num'); if (qi) qi.focus();
        }));
        const qi = $('input.num', tr);
        const upd = () => { const p2 = productByCode(l.c); $('[data-o=amt]', tr).textContent = p2 && l.q ? money(l.q * (p2.price || 0)) : ''; sum(); };
        qi.oninput = () => { const n = parseNum(qi.value); l.q = n === null || isNaN(n) ? null : n; qi.style.borderColor = isNaN(n) ? 'var(--danger)' : ''; upd(); };
        $('button', tr).onclick = () => { x.lines.splice(i, 1); if (!x.lines.length) x.lines.push({ c: '', q: null }); lines(); };
        tb.appendChild(tr); upd();
      });
    }
    $('#bm-add', root).onclick = () => { x.lines.push({ c: '', q: null }); lines(); };
    const del = $('#bm-del', root);
    if (del) del.onclick = async () => {
      if (!(await ask(`Xóa định mức của ${b.code}? (lệnh sản xuất đã lập vẫn giữ)`))) return;
      if (await guard(() => api('DELETE', '/bom/' + encodeURIComponent(b.code)))) { close(); toast('Đã xóa định mức'); reload(); }
    };
    lines();
  }
  $('#b-add').onclick = () => edit(null);
  $('#b-q').oninput = debounce(() => { f.q = $('#b-q').value; draw(); }, 150);
  draw();
}

// Kết quả tự lập lệnh sản xuất sau khi lưu / xóa phiếu nhập kho TP
function lsxAutoToast(r) {
  if (!r) return;
  const p = [];
  if ((r.created || []).length) p.push('tự lập ' + r.created.join(', '));
  if ((r.updated || []).length) p.push('cập nhật ' + r.updated.join(', '));
  if ((r.removed || []).length) p.push('xóa ' + r.removed.join(', '));
  if (p.length) toast('Lệnh sản xuất: ' + p.join(' · ') + ' – đã trừ NVL theo định mức');
  if ((r.errors || []).length) toast('Lệnh sản xuất tự lập bị lỗi: ' + r.errors.join('; '), true);
}
const checkBadge = x => (x.check ? `<span class="badge ok" title="${esc(x.check.at || '')}">✔ ${esc(x.check.by || 'Đã kiểm tra')}</span>`
  : x.recheck ? '<span class="badge bad">Cần kiểm tra lại</span>' : '<span class="badge warn">Chờ kiểm tra</span>');

async function viewLsxList(main) {
  setTitle('Lệnh sản xuất');
  if (needNvlWh(main)) return;
  main.innerHTML = '<p class="muted">Đang đối chiếu phiếu nhập thành phẩm và cập nhật lệnh sản xuất tự lập…</p>';
  const cfg = await api('GET', '/lsx-auto');
  const sync = cfg.on ? await guard(() => api('POST', '/lsx-auto', {})) : null;
  if (sync) lsxAutoToast(sync);
  const list = await api('GET', '/lsx');
  const f = Object.assign({ only: '' }, store('lsxFilter') || {});
  const isAdmin = !S.account || can('duyet'); // người có quyền duyệt (Quản lý)
  const nobom = sync ? Object.entries(sync.nobom || {}) : [];
  main.innerHTML = `<div class="toolbar"><a class="btn primary" href="#/lsx/moi">+ Lệnh sản xuất lập tay</a><a class="btn" href="#/dinh-muc">Định mức NVL</a>
      <label class="field">Xem<select id="lx-only">${options([['', 'Tất cả lệnh'], ['wait', 'Chờ kiểm tra / cần kiểm tra lại'], ['auto', 'Lệnh tự lập'], ['tay', 'Lệnh lập tay']], f.only)}</select></label>
      <div class="grow"></div><button class="btn" id="lx-sync">↻ Đối chiếu lại phiếu nhập TP</button></div>
    <div class="callout small">${cfg.on ? `<b>Tự lập lệnh sản xuất</b> từ ngày <b>${vnDate(cfg.from)}</b>: mỗi ngày, mỗi thành phẩm = tổng số lượng các <b>phiếu nhập kho thành phẩm từ Xưởng</b>
      → web tự lập phiếu xuất NVL theo định mức (kho NVL <b>không lập tay</b> phiếu xuất NVL cho sản xuất nữa). Sửa / xóa phiếu nhập TP thì lệnh tự cập nhật.
      <br>Người kiểm tra: <b>Quản lý</b>${(cfg.reviewers || []).length ? ' và <b>' + cfg.reviewers.map(esc).join(', ') + '</b>' : ''} – mở lệnh để <b>sửa NVL thực tế</b> nếu có sai sót và bấm <b>Xác nhận đã kiểm tra</b>.`
      : 'Tự lập lệnh sản xuất theo phiếu nhập thành phẩm đang <b>tắt</b>.'}
      ${isAdmin ? ' <button class="btn sm" id="lx-cfg">⚙ Cài đặt</button>' : ''}</div>
    ${sync && sync.manualX && sync.manualX.length ? `<div class="callout warn">⚠ Có ${sync.manualX.length} phiếu xuất NVL cho Xưởng lập tay từ ${vnDate(cfg.from)} (không theo lệnh):
      ${sync.manualX.map(v => `<a href="#/phieu/${esc(v.id)}">${esc(v.no)}</a>`).join(', ')} – NVL có thể bị trừ 2 lần (lệnh tự lập đã trừ theo định mức). Kiểm tra và xóa nếu trùng.</div>` : ''}
    ${nobom.length ? `<div class="callout warn">Thành phẩm nhập từ xưởng nhưng <b>chưa có định mức NVL</b> (chưa trừ NVL): ${nobom.map(([c, n]) => `<b>${esc(c)}</b> (${fmt(n)})`).join(', ')} –
      khai báo ở <a href="#/dinh-muc">Định mức NVL</a> rồi bấm Đối chiếu lại.</div>` : ''}
    <div id="lx-list"></div>`;
  function draw() {
    const rows = list.filter(x => !f.only || (f.only === 'auto' ? x.auto : f.only === 'tay' ? !x.auto : !x.check));
    $('#lx-list').innerHTML = rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Ngày</th><th>Số lệnh</th><th>Thành phẩm</th><th class="num">Số lượng</th><th>Nguồn</th>
      <th>Phiếu xuất NVL</th><th>Tình trạng NVL</th><th>Kiểm tra</th></tr></thead><tbody>
      ${rows.map(x => `<tr class="clickable" data-id="${esc(x.id)}"><td class="nowrap">${vnDate(x.date)}</td><td class="nowrap"><b>${esc(x.no)}</b></td><td>${esc(x.tp)} – ${esc(x.tp_name)}</td>
        <td class="num">${fmt(x.qty)} ${esc(x.tp_unit)}</td><td class="small">${x.auto ? 'Tự lập: ' + esc((x.auto.src || []).join(', ')) : 'Lập tay'}</td>
        <td class="small">${x.vouchers.map(v => esc(v.no)).join('<br>') || '<span class="muted">—</span>'}</td>
        <td>${x.left ? `<span class="badge bad">Còn thiếu ${x.left} NVL</span>` : x.edited ? `<span class="badge warn">Đã sửa ${x.edited} NVL</span>` : '<span class="badge ok">Theo định mức</span>'}</td>
        <td>${checkBadge(x)}</td></tr>`).join('')}
      </tbody></table></div><p class="hint">${rows.length} lệnh. Bấm dòng để xem / kiểm tra.</p>` : '<p class="muted">Không có lệnh sản xuất nào.</p>';
    $$('#lx-list tr[data-id]').forEach(tr => tr.onclick = () => go('#/lsx/' + tr.dataset.id));
  }
  $('#lx-only').onchange = () => { f.only = $('#lx-only').value; store('lsxFilter', f); draw(); };
  $('#lx-sync').onclick = () => render();
  if ($('#lx-cfg')) $('#lx-cfg').onclick = () => {
    openModal({ title: 'Cài đặt lệnh sản xuất tự lập',
      body: `<div class="grid c2"><label class="check span2"><input type="checkbox" id="cf-on" ${cfg.on ? 'checked' : ''}> Tự lập lệnh sản xuất theo tổng phiếu nhập thành phẩm từ Xưởng mỗi ngày</label>
        <label class="field">Áp dụng từ ngày<input type="date" id="cf-from" value="${esc(cfg.from)}"></label>
        <label class="field">Người được kiểm tra / sửa lệnh (tên đăng nhập, cách nhau dấu phẩy)<input id="cf-rv" value="${esc((cfg.reviewers || []).join(', '))}"></label></div>
        <p class="hint">Quản lý luôn được kiểm tra / sửa. Không áp dụng cho ngày trước "từ ngày" (tránh trừ NVL 2 lần với phiếu xuất tay cũ).</p>`,
      onSave: async root => {
        const rv = $('#cf-rv', root).value.split(',').map(y => y.trim().toLowerCase()).filter(Boolean);
        await api('PUT', '/settings', { lsx_auto: { on: $('#cf-on', root).checked, from: $('#cf-from', root).value || cfg.from, reviewers: rv } });
        toast('Đã lưu cài đặt'); await loadMeta(); render(); return true;
      } });
  };
  draw();
}

async function viewLsx(main, m, q) {
  if (needNvlWh(main)) return;
  if (m[1] === 'moi') return lsxNew(main, q || {});
  const x = await api('GET', '/lsx/' + m[1]);
  const D = x.data;
  const auto = !!D.auto;
  setTitle('Lệnh sản xuất ' + D.no);
  const left = x.rows.filter(r => r.left > 1e-9);
  const canMore = !auto && left.some(r => r.have > 1e-9);
  const warnN = x.rows.filter(r => r.warn).length;
  const edited = x.rows.filter(r => r.edited).length;
  main.innerHTML = `<div class="kpis">
      <div class="kpi"><div class="k-label">Thành phẩm</div><div class="k-val" style="font-size:17px">${esc(D.tp_name)}</div><div class="small">${esc(D.tp)}</div></div>
      <div class="kpi"><div class="k-label">Số lượng sản xuất</div><div class="k-val">${fmt(D.qty)} <span class="small">${esc(D.tp_unit)}</span></div></div>
      <div class="kpi"><div class="k-label">Phiếu xuất NVL</div><div class="k-val" style="font-size:16px">${x.vouchers.map(v => `<a href="#/phieu/${esc(v.id)}">${esc(v.no)}</a>`).join('<br>') || '—'}</div></div>
      <div class="kpi"><div class="k-label">Kiểm tra</div><div class="k-val" style="font-size:16px">${checkBadge(D)}</div><div class="small">${D.check ? esc(D.check.at || '') : ''}</div></div></div>
    <div class="callout small">${auto ? `🤖 <b>Lệnh tự lập</b> theo phiếu nhập kho thành phẩm từ Xưởng ngày ${vnDate(x.date)}: <b>${esc((D.auto.src || []).join(', '))}</b>.
      Số lượng thành phẩm lấy từ các phiếu nhập này – sai số lượng thì sửa phiếu nhập TP, lệnh và phiếu xuất NVL tự cập nhật.` : 'Lệnh lập tay.'}
      ${x.can_review ? ' Bạn được <b>kiểm tra / sửa</b> lệnh này.' : ` Chỉ Quản lý${(x.reviewers || []).length ? ' và ' + x.reviewers.map(esc).join(', ') : ''} được sửa / xác nhận kiểm tra.`}</div>
    ${D.recheck ? `<div class="callout warn">⚠ ${esc(D.recheck)} – cần kiểm tra lại.</div>` : ''}
    ${D.edit ? `<p class="hint">NVL thực tế đã sửa bởi <b>${esc(D.edit.by || '')}</b> lúc ${esc(D.edit.at || '')}${D.review_note ? ' – ' + esc(D.review_note) : ''}.</p>` : D.review_note ? `<p class="hint">Ghi chú kiểm tra: ${esc(D.review_note)}</p>` : ''}
    ${left.length ? `<div class="callout warn">⚠ <b>${left.length} NVL chưa xuất đủ</b> theo định mức vì kho không đủ tồn.
      ${canMore ? 'Kho đã có tồn cho một số NVL này – bấm <b>Xuất bổ sung NVL còn thiếu</b>.' : auto ? '' : 'Nhập hàng (phiếu nhập) xong quay lại bấm <b>Xuất bổ sung NVL còn thiếu</b>.'}</div>`
      : warnN ? `<div class="callout warn">⚠ ${warnN} NVL đang dưới tồn tối thiểu / tồn âm – kiểm tra phiếu nhập NVL hoặc lên kế hoạch mua hàng.</div>` : ''}
    ${x.bomChanged ? '<p class="hint">Định mức của thành phẩm này đã được sửa sau khi lập lệnh – lệnh giữ định mức lúc lập (tự tính lại khi số lượng thành phẩm đổi).</p>' : ''}
    ${auto ? '' : `<div class="card"><div class="small">Ngày lệnh: <b>${vnDate(x.date)}</b> · Người giao NVL (kho): ${esc(D.giver || '—')} · Người nhận (xưởng): ${esc(D.receiver || '—')}${D.note ? ' · Ghi chú: ' + esc(D.note) : ''} · Lập lúc ${esc(x.created_at || '')}</div></div>`}
    <div class="table-wrap"><table class="data"><thead><tr><th>Mã NVL</th><th>Tên NVL</th><th>ĐVT</th><th class="num">Định mức / 1 ${esc(D.tp_unit)}</th><th class="num">Theo định mức</th>
      <th class="num">Đã xuất (thực tế)</th><th class="num">Chênh lệch</th><th class="num">Còn thiếu</th><th class="num">Tồn kho hiện tại</th><th class="num">Tồn tối thiểu</th><th>Cảnh báo</th></tr></thead><tbody>
      ${x.rows.map(r => { const df = Math.round((r.got - r.need) * 1e6) / 1e6; return `<tr class="${r.left > 1e-9 || r.have < 0 ? 'row-bad' : r.warn ? 'row-warn' : ''}"><td>${esc(r.c)}</td><td class="nm">${esc(r.name)}</td><td>${esc(r.unit)}</td>
        <td class="num">${r.per ? fmt(r.per, 6) : '<span class="muted">ngoài ĐM</span>'}</td><td class="num">${fmt(r.need)}</td><td class="num">${fmt(r.got)}${r.edited ? ' <span class="badge warn">sửa</span>' : ''}</td>
        <td class="num">${df ? `<span class="${df > 0 ? 'neg' : 'pos'}">${df > 0 ? '+' : ''}${fmt(df)}</span>` : ''}</td><td class="num">${r.left > 1e-9 ? `<b class="neg">${fmt(r.left)}</b>` : ''}</td>
        <td class="num ${r.have < 0 ? 'neg' : ''}">${fmt(r.have)}</td><td class="num">${r.min === null ? '' : fmt(r.min)}</td><td>${warnBadge(r.warn)}</td></tr>`; }).join('')}
    </tbody></table></div>${edited ? `<p class="hint">${edited} NVL xuất khác định mức (đã sửa theo thực tế).</p>` : ''}
    <div class="form-actions">
      ${x.can_review && !(D.extra || []).length ? '<button class="btn primary" id="ls-edit">✏ Kiểm tra / sửa NVL thực tế</button>' : ''}
      ${x.can_review ? (D.check ? '<button class="btn" id="ls-uncheck">Bỏ xác nhận kiểm tra</button>' : '<button class="btn primary" id="ls-check">✔ Xác nhận đã kiểm tra</button>') : ''}
      ${left.length && !auto ? `<button class="btn primary" id="ls-more" ${canMore ? '' : 'disabled title="Kho chưa có tồn các NVL còn thiếu"'}>⤴ Xuất bổ sung NVL còn thiếu</button>` : ''}
      ${auto ? '' : '<button class="btn" id="ls-tp">→ Nhập thành phẩm vào kho TP</button>'}
      <button class="btn" id="ls-print">🖨 In lệnh sản xuất</button>
      ${auto ? '' : `<a class="btn" href="#/lsx/moi?code=${encodeURIComponent(D.tp)}">+ Lệnh mới cùng thành phẩm</a><button class="btn danger" id="ls-del">Xóa lệnh</button>`}
      <a class="btn ghost" href="#/lsx">← Danh sách lệnh</a></div>`;
  const review = async body => {
    if (await guard(() => api('POST', `/lsx/${encodeURIComponent(x.id)}?act=review`, body))) { await loadMeta(); render(); return true; }
    return false;
  };
  if ($('#ls-check')) $('#ls-check').onclick = async () => { if (await review({ check: true })) toast('Đã xác nhận kiểm tra ' + D.no); };
  if ($('#ls-uncheck')) $('#ls-uncheck').onclick = async () => { if (await review({ check: false })) toast('Đã bỏ xác nhận kiểm tra ' + D.no); };
  if ($('#ls-edit')) $('#ls-edit').onclick = () => lsxEditLines(x, review);
  if ($('#ls-more')) $('#ls-more').onclick = async () => {
    const r = await guard(() => api('POST', `/lsx/${encodeURIComponent(x.id)}?act=more`, { date: isoDate() }));
    if (r) { toast('Đã xuất bổ sung – phiếu ' + r.voucher_no); await loadMeta(); render(); }
  };
  if ($('#ls-tp')) $('#ls-tp').onclick = async () => {
    store('voucherDraft', { wh: 'TP', type: 'N', date: isoDate(), from_party: 'Xưởng', reason: `Nhập kho thành phẩm theo ${D.no}`, doc_ref: D.no,
      lines: [{ product_code: D.tp, qty: D.qty, price: 0, note: '' }] });
    await switchWh('TP', true);
    go('#/phieu/moi?type=N&draft=1', { force: true });
  };
  $('#ls-print').onclick = () => printLsx(x);
  if ($('#ls-del')) $('#ls-del').onclick = async () => {
    if (!(await ask(`Xóa lệnh ${D.no}? Các phiếu xuất NVL của lệnh (${x.vouchers.map(v => v.no).join(', ') || 'không có'}) cũng bị xóa – NVL được cộng lại vào tồn kho.`))) return;
    if (await guard(() => api('DELETE', '/lsx/' + encodeURIComponent(x.id)))) { toast('Đã xóa lệnh ' + D.no); await loadMeta(); go('#/lsx', { force: true }); }
  };
}
// Sửa lượng NVL thực tế đã dùng cho lệnh (ghi lại phiếu xuất NVL của lệnh)
function lsxEditLines(x, review) {
  const D = x.data;
  const lines = x.rows.map(r => ({ c: r.c, qty: r.got, need: r.need }));
  const { root } = openModal({
    title: 'Kiểm tra / sửa NVL thực tế – ' + D.no, wide: true, saveText: '💾 Lưu & ghi lại phiếu xuất NVL',
    body: `<p class="small" style="margin-top:0">${esc(D.tp_name)} × <b>${fmt(D.qty)} ${esc(D.tp_unit)}</b>. Sửa cột <b>Thực tế dùng</b> theo số liệu đúng (cân / đếm ở xưởng);
      phiếu xuất NVL ${esc(D.voucher_no || '')} được ghi lại theo các số này. Bấm "Về định mức" để lấy lại số theo định mức.</p>
      <div class="table-wrap" style="overflow:visible"><table class="data lines-table"><thead><tr><th style="min-width:260px">Nguyên vật liệu</th><th>ĐVT</th><th class="num">Theo định mức</th>
      <th class="num" style="width:150px">Thực tế dùng</th><th class="num">Chênh lệch</th><th></th></tr></thead><tbody id="ed-lines"></tbody></table></div>
      <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" id="ed-add">+ Thêm NVL ngoài định mức</button><button class="btn sm" id="ed-reset">Về định mức</button></div>
      <label class="field" style="margin-top:10px">Ghi chú kiểm tra (lý do sửa)<input id="ed-note" value="${esc(D.review_note || '')}" maxlength="500"></label>
      <label class="check" style="margin-top:8px"><input type="checkbox" id="ed-check" checked> Xác nhận đã kiểm tra lệnh này</label>`,
    onSave: async () => {
      if (lines.some(l => l.c && (l.qty === null || isNaN(l.qty)))) throw new Error('Có dòng chưa nhập số lượng thực tế');
      return review({ lines: lines.filter(l => l.c).map(l => ({ c: l.c, qty: l.qty })), note: $('#ed-note', root).value, check: $('#ed-check', root).checked });
    },
  });
  function draw() {
    const tb = $('#ed-lines', root); tb.innerHTML = '';
    lines.forEach((l, i) => {
      const p = productByCode(l.c);
      const tr = document.createElement('tr');
      tr.innerHTML = `<td class="c-prod">${l.need !== undefined ? `<b>${esc(l.c)}</b> ${esc(p ? p.name : '')}` : ''}</td><td>${esc(p ? p.unit : '')}</td><td class="num">${l.need !== undefined ? fmt(l.need) : ''}</td>
        <td><input class="num" inputmode="decimal" value="${l.qty === null || l.qty === undefined ? '' : esc(fmt(l.qty, 6))}"></td><td class="num" data-o="df"></td>
        <td>${l.need === undefined ? '<button class="btn sm ghost danger" title="Bỏ dòng">✕</button>' : ''}</td>`;
      if (l.need === undefined) tr.querySelector('.c-prod').appendChild(productCombo(l.c, prod => { l.c = prod ? prod.code : ''; draw(); }));
      const qi = $('input.num', tr);
      const upd = () => { const df = Math.round(((Number(l.qty) || 0) - (l.need || 0)) * 1e6) / 1e6; $('[data-o=df]', tr).innerHTML = df ? `<span class="${df > 0 ? 'neg' : 'pos'}">${df > 0 ? '+' : ''}${fmt(df)}</span>` : ''; };
      qi.oninput = () => { const n = parseNum(qi.value); l.qty = n === null ? 0 : n; qi.style.borderColor = isNaN(n) ? 'var(--danger)' : ''; upd(); };
      const b = $('button', tr); if (b) b.onclick = () => { lines.splice(i, 1); draw(); };
      tb.appendChild(tr); upd();
    });
  }
  $('#ed-add', root).onclick = () => { lines.push({ c: '', qty: null }); draw(); };
  $('#ed-reset', root).onclick = () => { for (let i = lines.length - 1; i >= 0; i--) { if (lines[i].need === undefined) lines.splice(i, 1); else lines[i].qty = lines[i].need; } draw(); };
  draw();
}
function printLsx(x) {
  const D = x.data;
  printHtml(`<div class="doc">${docHead('Phiếu nội bộ', '')}<div class="d-title">Lệnh sản xuất</div><div class="d-sub">${longDate(x.date)}</div><div class="d-no">Số: <b>${esc(D.no)}</b></div>
    <div class="d-info"><div>Thành phẩm: <b>${esc(D.tp)} – ${esc(D.tp_name)}</b></div><div>Số lượng sản xuất: <b>${fmt(D.qty)} ${esc(D.tp_unit)}</b></div>
    <div>Phiếu xuất NVL kèm theo: ${x.vouchers.map(v => esc(v.no)).join(', ') || '—'}</div>${D.note ? `<div>Ghi chú: ${esc(D.note)}</div>` : ''}</div>
    <table class="t"><thead><tr><th>STT</th><th>Mã NVL</th><th>Tên nguyên vật liệu</th><th>ĐVT</th><th>Định mức / 1 ${esc(D.tp_unit)}</th><th>Cần theo lệnh</th><th>Đã xuất</th><th>Còn thiếu</th></tr></thead>
    <tbody>${x.rows.map((r, i) => `<tr><td class="c">${i + 1}</td><td>${esc(r.c)}</td><td>${esc(r.name)}</td><td class="c">${esc(r.unit)}</td><td class="n">${fmt(r.per, 6)}</td>
      <td class="n">${fmt(r.need)}</td><td class="n">${fmt(r.got)}</td><td class="n">${r.left > 1e-9 ? fmt(r.left) : ''}</td></tr>`).join('')}</tbody></table>
    ${signBlock([['Người lập lệnh', S.user], ['Thủ kho', D.giver], ['Tổ trưởng sản xuất', D.receiver]])}</div>`, 'portrait', D.no);
}
async function lsxNew(main, q) {
  setTitle('Lệnh sản xuất mới');
  const boms = await api('GET', '/bom');
  if (!boms.length) { main.innerHTML = '<div class="callout warn">Chưa có định mức NVL nào – khai báo ở <a href="#/dinh-muc">Sản xuất › Định mức NVL</a> trước.</div>'; return; }
  const last = store('lsxLast') || {};
  const q0 = q.qty ? parseNum(q.qty) : null;
  const f = { date: isoDate(), code: q.code || '', qty: q0 && !isNaN(q0) ? q0 : null, mode: 'part' };
  let plan = null, seq = 0;
  main.innerHTML = `<div class="card"><div class="grid c4">
      <label class="field">Ngày<input type="date" id="lx-date" value="${f.date}"></label>
      <label class="field span2">Thành phẩm<select id="lx-tp">${options(boms.map(b => [b.code, `${b.code} – ${b.name} (${b.unit})`]), f.code, '— Chọn thành phẩm —')}</select></label>
      <label class="field">Số lượng sản xuất <span id="lx-unit"></span><input id="lx-qty" class="num" inputmode="decimal" value="${f.qty ? esc(fmt(f.qty)) : ''}"></label>
      <label class="field">Người giao NVL (kho)<input id="lx-giver" list="dl-people" value="${esc(last.giver || S.user || '')}"></label>
      <label class="field">Người nhận (xưởng)<input id="lx-recv" list="dl-people" value="${esc(last.receiver || '')}"></label>
      <label class="field span2">Ghi chú (ca, tổ…)<input id="lx-note"></label></div>${datalist('dl-people', S.meta.people)}</div>
    <div id="lx-plan"></div>
    <div class="form-actions"><button class="btn primary" id="lx-save">✔ Lập lệnh &amp; tự xuất NVL</button><a class="btn ghost" href="#/lsx">← Danh sách lệnh</a></div>`;
  const unit = () => { const b = boms.find(y => y.code === f.code); $('#lx-unit').textContent = b ? `(${b.unit})` : ''; };
  async function load() {
    unit();
    const box = $('#lx-plan');
    if (!f.code || !(f.qty > 0)) { plan = null; box.innerHTML = '<p class="muted">Chọn thành phẩm và nhập số lượng – web tính NVL cần xuất theo định mức và so với tồn kho.</p>'; return; }
    const my = ++seq;
    const p = await guard(() => api('GET', `/lsx?plan=1&code=${encodeURIComponent(f.code)}&qty=${f.qty}&date=${f.date}`));
    if (my !== seq || !p) return;
    plan = p; draw();
  }
  function draw() {
    const short = plan.rows.filter(r => r.warn === 'Thiếu'), low = plan.rows.filter(r => r.warn === 'Dưới tồn tối thiểu'), miss = plan.rows.filter(r => r.missing);
    const val = plan.rows.reduce((a, r) => a + r.need * r.price, 0);
    $('#lx-plan').innerHTML = `${miss.length ? `<div class="callout warn">⛔ Định mức có ${miss.length} mã NVL không có trong danh mục kho NVL (${miss.map(r => esc(r.c)).join(', ')}) – sửa ở <a href="#/dinh-muc">Định mức NVL</a>.</div>` : ''}
      ${short.length ? `<div class="callout warn">⚠ <b>${short.length} NVL không đủ tồn</b>: ${short.map(r => `${esc(r.name)} (cần ${fmt(r.need)}, tồn ${fmt(r.have)} ${esc(r.unit)})`).join('; ')}.
        <div style="margin-top:8px;display:grid;gap:4px"><label class="check"><input type="radio" name="lx-mode" value="part" ${f.mode === 'part' ? 'checked' : ''}> Chỉ xuất phần NVL đang còn tồn – phần thiếu xuất bổ sung sau khi nhập hàng (khuyên dùng)</label>
        <label class="check"><input type="radio" name="lx-mode" value="full" ${f.mode === 'full' ? 'checked' : ''}> Vẫn xuất đủ theo định mức (tồn kho NVL sẽ bị âm)</label></div></div>` : ''}
      ${low.length ? `<div class="callout warn">⚠ ${low.length} NVL sẽ <b>xuống dưới tồn tối thiểu</b> sau lệnh này: ${low.map(r => esc(r.name)).join(', ')} – nên lên kế hoạch mua hàng.</div>` : ''}
      ${!short.length && !low.length && !miss.length ? '<div class="callout">✔ Đủ nguyên vật liệu cho lệnh này.</div>' : ''}
      <div class="table-wrap"><table class="data"><thead><tr><th>Mã NVL</th><th>Tên NVL</th><th>ĐVT</th><th class="num">Định mức / 1 ${esc(plan.unit)}</th><th class="num">Cần xuất</th>
        <th class="num">Tồn kho</th><th class="num">Tồn sau khi xuất</th><th class="num">Tồn tối thiểu</th><th class="num">Thành tiền (đ)</th><th>Cảnh báo</th></tr></thead><tbody>
        ${plan.rows.map(r => `<tr class="${r.warn === 'Thiếu' || r.missing ? 'row-bad' : r.warn ? 'row-warn' : ''}"><td>${esc(r.c)}</td><td class="nm">${esc(r.name)}</td><td>${esc(r.unit)}</td>
          <td class="num">${fmt(r.per, 6)}</td><td class="num"><b>${fmt(r.need)}</b></td><td class="num">${fmt(r.have)}</td><td class="num ${r.after < 0 ? 'neg' : ''}">${fmt(r.after)}</td>
          <td class="num">${r.min === null ? '' : fmt(r.min)}</td><td class="num">${fmtBlank0(Math.round(r.need * r.price))}</td><td>${warnBadge(r.warn)}</td></tr>`).join('')}
        </tbody><tfoot><tr><td colspan="8">Giá trị NVL theo định mức (đơn giá mua gần nhất)</td><td class="num">${money(val)}</td><td></td></tr></tfoot></table></div>
      ${plan.note ? `<p class="hint">Ghi chú định mức: ${esc(plan.note)}</p>` : ''}`;
    $$('input[name=lx-mode]').forEach(r => r.onchange = () => { f.mode = r.value; });
  }
  const reload = debounce(load, 300);
  $('#lx-date').onchange = () => { f.date = $('#lx-date').value; load(); };
  $('#lx-tp').onchange = () => { f.code = $('#lx-tp').value; load(); };
  $('#lx-qty').oninput = () => { const n = parseNum($('#lx-qty').value); f.qty = n === null || isNaN(n) ? null : n; reload(); };
  $('#lx-save').onclick = async () => {
    if (!f.code) return toast('Chọn thành phẩm', true);
    if (!(f.qty > 0)) return toast('Nhập số lượng sản xuất', true);
    await load();
    if (!plan) return;
    if (plan.rows.some(r => r.missing)) return toast('Định mức có NVL chưa có trong danh mục kho NVL', true);
    const short = plan.rows.filter(r => r.warn === 'Thiếu').length;
    if (short && f.mode === 'full' && !(await ask(`${short} NVL không đủ tồn – xuất đủ sẽ làm tồn kho âm. Vẫn lập lệnh?`))) return;
    const body = { date: f.date, code: f.code, qty: f.qty, mode: f.mode, giver: $('#lx-giver').value, receiver: $('#lx-recv').value, note: $('#lx-note').value };
    $('#lx-save').disabled = true;
    const r = await guard(() => api('POST', '/lsx', body));
    $('#lx-save').disabled = false;
    if (!r) return;
    store('lsxLast', { giver: body.giver, receiver: body.receiver });
    toast(`Đã lập ${r.no}` + (r.voucher_no ? ` và xuất NVL – phiếu ${r.voucher_no}` : ' – kho chưa có NVL để xuất'));
    await loadMeta();
    go('#/lsx/' + r.id, { force: true });
  };
  load();
}

/* ============================================================ Lịch sử */
// Chi tiết phiếu trong lịch sử: detail = {trước?, sau?, id?} (mỗi bên {ngày, dòng: ["MÃ x SL"], v?: đủ thông tin phiếu});
// bản cũ: Lập phiếu = ["MÃ x SL"], Xóa phiếu = {ngày, dòng}
function logVoucher(r) {
  if (!/phiếu/i.test(r.action) || /biên bản|kế hoạch/i.test(r.action)) return null;
  let d; try { d = JSON.parse(r.detail); } catch (e) { return null; }
  if (Array.isArray(d)) d = { sau: { 'dòng': d } };
  else if (d && d['dòng'] && !d['trước'] && !d['sau']) d = { 'trước': d };
  if (!d || (!d['trước'] && !d['sau'])) return null;
  const side = x => {
    if (!x) return null;
    if (Array.isArray(x)) x = { 'dòng': x }; // bản cũ: "sau" chỉ là danh sách "MÃ x SL"
    const lines = x.v && Array.isArray(x.v.lines) ? x.v.lines.map(([c, q, p, n]) => ({ c, q: Number(q) || 0, p: Number(p) || 0, n: n || '' }))
      : (x['dòng'] || []).map(s => { const m = /^(.*)\s+x\s+(-?[\d.,]+)$/.exec(String(s)); return m ? { c: m[1], q: Number(m[2].replace(/,/g, '')) || 0, p: null, n: '' } : { c: String(s), q: 0, p: null, n: '' }; });
    return { date: x['ngày'] || '', h: x.v || null, lines };
  };
  return { before: side(d['trước']), after: side(d['sau']), id: d.id || '' };
}
const LOG_H = [['type', 'Loại phiếu', v => TYPE_LABEL[v] || v], ['no', 'Số phiếu'], ['route', 'Tuyến'], ['from_party', 'Bên giao'], ['to_party', 'Bên nhận'], ['giver', 'Người giao'],
  ['receiver', 'Người nhận'], ['reason', 'Lý do'], ['bill_count', 'Số bill'], ['doc_ref', 'Chứng từ kèm'], ['note', 'Ghi chú']];
function logVoucherHtml(r, x) {
  const pn = c => { const p = ((S.meta && S.meta.products) || []).find(y => y.code === c); return p ? p.name : ''; };
  const B = x.before, A = x.after, both = B && A;
  // thông tin phiếu
  const hrows = [['date', 'Ngày phiếu']].concat(LOG_H).map(([k, lab, f]) => {
    const g = s => (!s ? '' : k === 'date' ? (s.date ? vnDate(s.date) : '') : s.h ? (f ? f(s.h[k] || '') : s.h[k] || '') : '');
    const b = g(B), a = g(A);
    if (!b && !a) return '';
    const ch = both && b !== a;
    return `<tr${ch ? ' class="lg-ch"' : ''}><td>${esc(lab)}</td>${B ? `<td>${esc(b) || '<span class="muted">—</span>'}</td>` : ''}${A ? `<td>${esc(a) || '<span class="muted">—</span>'}</td>` : ''}</tr>`;
  }).join('');
  // các dòng hàng: ghép theo mã hàng
  const codes = []; [B, A].forEach(s => s && s.lines.forEach(l => { if (!codes.includes(l.c)) codes.push(l.c); }));
  const sum = (s, c) => s ? s.lines.filter(l => l.c === c).reduce((t, l) => t + l.q, 0) : 0;
  const has = (s, c) => !!s && s.lines.some(l => l.c === c);
  let nCh = 0;
  const lrows = codes.map(c => {
    const qb = sum(B, c), qa = sum(A, c), inB = has(B, c), inA = has(A, c);
    let st = '';
    if (both) { st = !inB ? 'Thêm' : !inA ? 'Bỏ' : qb !== qa ? 'Đổi' : ''; if (st) nCh++; }
    const nb = B ? (B.lines.find(l => l.c === c) || {}).n || '' : '', na = A ? (A.lines.find(l => l.c === c) || {}).n || '' : '';
    return `<tr class="${st ? 'lg-ch' : ''}"><td class="nowrap"><b>${esc(c)}</b></td><td>${esc(pn(c))}</td>
      ${B ? `<td class="num">${inB ? fmt(qb) : '<span class="muted">—</span>'}</td>` : ''}${A ? `<td class="num">${inA ? fmt(qa) : '<span class="muted">—</span>'}</td>` : ''}
      ${both ? `<td class="num">${inA && inB && qa !== qb ? (qa > qb ? '+' : '') + fmt(qa - qb) : ''}</td><td>${st ? `<span class="badge ${st === 'Thêm' ? 'ok' : st === 'Bỏ' ? 'bad' : 'warn'}">${st}</span>` : ''}</td>` : ''}
      <td class="small">${esc(both && inA && inB && nb !== na ? `${nb || '—'} → ${na || '—'}` : na || nb)}</td></tr>`;
  }).join('');
  const tb = (s, t) => (s ? `<th class="num">${t}</th>` : '');
  return `<p style="margin:0 0 10px"><b>${esc(r.action)}</b> ${esc(r.target)} · ${esc(r.who || '')} · ${esc(r.at)}${both ? ` · <b>${nCh}</b> dòng hàng thay đổi` : ''}</p>
    ${hrows ? `<h4 style="margin:6px 0">Thông tin phiếu</h4><div class="table-wrap"><table class="data"><thead><tr><th></th>${B ? `<th>${both ? 'Trước khi sửa' : 'Lúc xóa'}</th>` : ''}${A ? `<th>${both ? 'Sau khi sửa' : 'Nội dung'}</th>` : ''}</tr></thead><tbody>${hrows}</tbody></table></div>` : ''}
    <h4 style="margin:12px 0 6px">Mặt hàng</h4><div class="table-wrap"><table class="data"><thead><tr><th>Mã</th><th>Tên hàng</th>${tb(B, both ? 'SL trước' : 'Số lượng')}${tb(A, both ? 'SL sau' : 'Số lượng')}${both ? '<th class="num">Chênh lệch</th><th>Thay đổi</th>' : ''}<th>Ghi chú</th></tr></thead>
    <tbody>${lrows || '<tr><td colspan="6" class="muted">Không có dòng hàng</td></tr>'}</tbody></table></div>
    ${both && !nCh ? '<p class="hint">Số lượng các mặt hàng không đổi (chỉ sửa thông tin phiếu hoặc ngày).</p>' : ''}
    ${!(B && B.h) && !(A && A.h) ? '<p class="hint">Thao tác ghi trước khi có bản lưu đầy đủ: chỉ xem được ngày và số lượng từng mã hàng.</p>' : ''}`;
}
async function viewLog(main) {
  setTitle('Lịch sử thao tác');
  const rows = await api('GET', '/log');
  const f = Object.assign({ q: '', only: '' }, store('logF') || {});
  const short = (r, x) => {
    if (!x) return esc(r.detail);
    const n = s => (s ? s.lines.length : 0);
    return x.before && x.after ? `Sửa ${n(x.before)} → ${n(x.after)} dòng hàng${x.before.date !== x.after.date ? ` · ngày ${vnDate(x.before.date)} → ${vnDate(x.after.date)}` : ''}`
      : x.after ? `${n(x.after)} dòng hàng${x.after.date ? ' · ngày ' + vnDate(x.after.date) : ''}` : `${n(x.before)} dòng hàng${x.before.date ? ' · ngày ' + vnDate(x.before.date) : ''}`;
  };
  const list = rows.map(r => Object.assign({ x: logVoucher(r) }, r));
  function draw() {
    const qn = noAccent(f.q);
    const show = list.filter(r => (!f.only || (f.only === 'sua' ? r.action === 'Sửa phiếu' : !!r.x)) && (!qn || noAccent([r.who, r.action, r.target, r.detail].join(' ')).includes(qn)));
    $('#lg-body').innerHTML = show.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Thời gian</th><th>Người dùng</th><th>Thao tác</th><th>Đối tượng</th><th>Chi tiết</th><th></th></tr></thead><tbody>
      ${show.map(r => `<tr${r.x ? ` class="clickable" data-lg="${esc(r.id)}"` : ''}><td class="nowrap">${esc(r.at)}</td><td>${esc(r.who)}</td><td>${esc(r.action)}</td><td>${esc(r.target)}</td>
        <td class="small" style="max-width:520px;word-break:break-word">${short(r, r.x)}</td><td>${r.x ? '<button class="btn sm">🔍 Xem</button>' : ''}</td></tr>`).join('')}
      </tbody></table></div>` : '<p class="muted">Không có thao tác nào khớp.</p>';
    $$('#lg-body tr[data-lg]').forEach(tr => tr.onclick = () => {
      const r = list.find(y => y.id === tr.dataset.lg); if (!r) return;
      const m = openModal({ title: `${r.action} ${r.target}`, wide: true, body: logVoucherHtml(r, r.x) + (r.x.id && !/Xóa/.test(r.action) ? '<div class="form-actions" style="margin-top:12px"><button class="btn" id="lg-open">Mở phiếu hiện tại</button></div>' : '') });
      const b = $('#lg-open', m.root); if (b) b.onclick = () => { m.close(); location.hash = '#/phieu/' + r.x.id; };
    });
  }
  main.innerHTML = rows.length ? `<div class="toolbar"><label class="field">Tìm (người, thao tác, số phiếu…)<input id="lg-q" value="${esc(f.q)}"></label>
      <label class="field">Hiện<select id="lg-only"><option value="">Tất cả thao tác</option><option value="phieu" ${f.only === 'phieu' ? 'selected' : ''}>Chỉ thao tác phiếu</option><option value="sua" ${f.only === 'sua' ? 'selected' : ''}>Chỉ phiếu sửa</option></select></label></div>
    <div id="lg-body"></div><p class="hint">500 thao tác gần nhất. Bấm dòng phiếu (🔍 Xem) để xem chi tiết: phiếu sửa hiện trước / sau và các dòng hàng thay đổi.</p>` : '<p class="muted">Chưa có thao tác nào.</p>';
  if (!rows.length) return;
  let t; $('#lg-q').oninput = e => { clearTimeout(t); t = setTimeout(() => { f.q = e.target.value; store('logF', f); draw(); }, 200); };
  $('#lg-only').onchange = e => { f.only = e.target.value; store('logF', f); draw(); };
  draw();
}

/* ============================================================ trang xem công khai */
// Trang xem tự đăng lại chính nó với số liệu mới: dựng lại mã nguồn từ các khối gốc (không lấy DOM đang chạy).
function viewPageSource(snapshotText) {
  const t = id => document.getElementById(id).textContent;
  const reset = Backend.skeletonReset || ':root{color-scheme:light}body{margin:0}img{max-width:100%}[hidden]{display:none!important}';
  const content = [
    `<title>${esc(window.ANTAM_TITLE)}</title>`,
    `<meta name="description" content="${esc(window.ANTAM_DESC)}">`,
    `<style id="app-style">${t('app-style')}</style>`,
    window.ANTAM_MARKUP,
    `<script type="application/json" id="antam-snapshot">${snapshotText.replace(/</g, '\\u003c')}<\/script>`,
    `<script id="antam-boot">${t('antam-boot')}<\/script>`,
    `<script src="${window.ANTAM_SHEETJS}"><\/script>`,
    `<script id="antam-backend">${t('antam-backend')}<\/script>`,
    `<script id="antam-app">${t('antam-app')}<\/script>`,
  ].join('\n');
  return '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>' +
    reset + '</style></head><body>' + content + '</body></html>';
}
function openSnapshotUpdate() {
  openModal({
    title: 'Cập nhật số liệu cho trang xem',
    saveText: 'Đăng số liệu mới',
    body: `<ol class="small" style="margin:0 0 12px;padding-left:18px">
        <li>Mở <b>web chính</b> → <b>Cài đặt &amp; dữ liệu</b> → <b>Tải dữ liệu</b> (file .json).</li>
        <li>Chọn file đó ở đây rồi bấm <b>Đăng số liệu mới</b>. Mọi người mở link sẽ thấy số liệu mới.</li></ol>
      <label class="field">File dữ liệu (.json)<input type="file" id="snap-file" accept=".json,application/json"></label>
      <p class="hint" id="snap-info">Số liệu đang hiển thị: ${esc(Backend.snapshotAt || '—')}</p>`,
    onSave: async root => {
      const f = $('#snap-file', root).files[0];
      if (!f) throw new Error('Chọn file dữ liệu trước');
      const text = await f.text();
      const snap = Backend.checkSnapshot(text);
      const artifact = await claude.use('artifact');
      if (!artifact) throw new Error('Trang này chưa được phép tự cập nhật.');
      $('#snap-info', root).textContent = 'Đang đăng số liệu lúc ' + (snap.at || '') + '…';
      try { await artifact.publish(viewPageSource(text)); }
      catch (e) {
        const code = e && e.code;
        if (code === 'conflict') return true; // trang đang tải lại bản mới nhất
        if (code === 'not_writer' || code === 'not_granted' || code === 'capability_disabled') throw new Error('Bạn không có quyền cập nhật trang này (chỉ chủ trang).');
        if (code === 'too_large') throw new Error('Số liệu quá lớn để đăng trong một trang.');
        throw new Error('Không đăng được: ' + (e && e.message ? e.message : e));
      }
      toast('Đã đăng số liệu mới – trang sẽ tải lại');
      return true;
    },
  });
}

// Người được mời nhưng trang đang bật link công khai (hoặc chỉ được quyền Viewer): giải thích rõ vì sao không lưu được
function showReadOnlyBanner() {
  const el = $('#ro-banner');
  el.innerHTML = 'Bạn đang có quyền <b>CHỈ XEM</b> trên trang này nên <b>không lưu, không nhập phiếu, không tải file lên được</b>. Nếu bạn đã được mời làm <b>Contributor</b> (hoặc Editor): nhờ chủ trang mở <b>Share</b> → ở mục <i>General access</i> tắt <b>“Anyone with the link”</b> (chuyển về chỉ người được mời) → rồi bạn tải lại trang. Khi trang đang bật link công khai, claude.ai chỉ cho người được mời qua email quyền xem.';
  el.hidden = false;
}

/* ============================================================ khởi động */
function askUser(force) {
  if (S.user && !force) return;
  const { root, close } = openModal({
    title: 'Bạn là ai?',
    body: `<label class="field">Họ tên (ghi vào lịch sử thao tác và gợi ý người lập phiếu)<input id="u-name" list="dl-u" value="${esc(S.user)}"></label>${datalist('dl-u', S.meta.people)}
      ${GIAO_APP ? '' : `<div class="callout small" style="margin-top:12px">Người giao hàng: <button class="btn sm primary" id="u-giao">🚚 Tôi là người giao hàng</button> – ${GIAO_LINKED ? 'mở web Giao hàng An Tâm.' : 'đăng nhập bằng nick + mã PIN để xem tuyến của mình.'}</div>`}`,
    saveText: 'Xác nhận',
    onSave: async root => { S.user = $('#u-name', root).value.trim(); store('user', S.user); $('#user-btn').textContent = '👤 ' + (S.user || 'Khách'); return true; },
  });
  const ug = $('#u-giao', root);
  if (ug) ug.onclick = () => { close(); openGiaoHang(); };
}
// Web giao hàng: bản chạy máy chủ mở trang /giao-hang; bản online chạy ngay trong trang này (dùng chung dữ liệu)
function giaoRoot() {
  let el = document.getElementById('gh-root');
  if (!el) { el = document.createElement('div'); el.id = 'gh-root'; document.body.appendChild(el); }
  el.hidden = false;
  return el;
}
async function enterGiaoMode() {
  if (S.dirty && !(await ask('Có thay đổi chưa lưu. Vẫn chuyển sang web giao hàng?'))) return;
  S.dirty = false;
  store('mode', 'giao');
  window.scrollTo(0, 0);
  Backend.onRemote(() => GiaoHang.onRemoteChange());
  await GiaoHang.start(giaoRoot(), { onExit: exitGiaoMode });
}
async function exitGiaoMode() {
  if (GIAO_APP && !S.meta) { GiaoHang.stop(); return showGiaoStart(); } // người giao bấm "Quản lý" ở màn đăng nhập
  store('mode', '');
  GiaoHang.stop();
  document.body.classList.remove('gh-mode');
  const el = document.getElementById('gh-root');
  if (el) { el.hidden = true; el.innerHTML = ''; }
  Backend.onRemote(kAutoRefresh);
  if (!S.meta) return bootKho();
  await loadMeta();
  document.title = 'Kho An Tâm';
  render();
}
/* ---------- web Giao hàng An Tâm: màn hình chọn "Người giao hàng" / "Quản lý" */
const ADMIN_KEY = 'giaoAdminToken';
function applyGiaoApp() {
  document.title = 'Giao hàng An Tâm';
  $('.brand-mark').textContent = '🚚';
  $('.brand-name').textContent = 'Giao hàng An Tâm';
  $('.brand-sub').textContent = 'Quản lý phân tuyến & giao hàng';
  $('#wh-switch').hidden = true;
  $('#wh-badge').hidden = true;
  $('#nav').innerHTML = `<a href="#/nhan" data-route="nhan">Nhận phân tuyến từ kho</a>
    <a href="#/giao-hang-tk" data-route="giao-hang-tk">Người giao & kết quả giao</a>
    <div class="nav-group">Hệ thống</div>
    <a href="#/cai-dat" data-route="cai-dat">Cài đặt & mật khẩu</a>
    <a href="#/lich-su" data-route="lich-su">Lịch sử thao tác</a>
    <a href="#" id="nav-admin-out">↩ Thoát quản lý</a>`;
  $('#nav-admin-out').onclick = e => { e.preventDefault(); store(ADMIN_KEY, ''); location.reload(); };
}
async function bootGiaoApp() {
  document.title = 'Giao hàng An Tâm';
  document.body.classList.add('gh-mode');
  giaoRoot().innerHTML = '<p style="padding:20px;font-family:sans-serif">Đang kết nối dữ liệu…</p>';
  try { await Backend.init(); } catch (e) { giaoRoot().innerHTML = `<p style="padding:20px">Không kết nối được dữ liệu: ${esc(e.message)}</p>`; return; }
  await pullGiaoInbox();
  setInterval(pullGiaoInbox, 120000);
  pullDhInbox();
  if (store('mode') === 'giao') return startDriverMode();
  const tok = store(ADMIN_KEY);
  if (tok && (await api('POST', '/admin/check', { token: tok }).catch(() => ({}))).ok) return enterAdmin();
  return showGiaoStart();
}
// Nhận phân tuyến web kho gửi tự động (tác vụ định kỳ chép vào "giaoin" của trang này)
async function pullGiaoInbox() {
  const r = await api('POST', '/giao-sync/inbox').catch(e => { console.warn('giaoin', e); return null; });
  if (!r || !r.got.length) return;
  const days = [...new Set(r.got.map(g => vnDate(g.date)))].join(', ');
  if (store('mode') === 'giao' && window.GiaoHang) GiaoHang.onRemoteChange();
  else { toast(`Đã tự nhận phân tuyến từ web kho: ngày ${days}`); if (S.meta) { await loadMeta(); render(); } }
}
function startDriverMode() {
  store('mode', 'giao');
  document.body.classList.add('gh-mode');
  Backend.onRemote(() => GiaoHang.onRemoteChange());
  return GiaoHang.start(giaoRoot(), { onExit: exitGiaoMode, exitLabel: 'Quản lý (dành cho kho)', exitInHeader: false });
}
async function showGiaoStart(msg) {
  store('mode', '');
  document.body.classList.add('gh-mode');
  document.title = 'Giao hàng An Tâm';
  const st = await api('GET', '/admin').catch(() => ({ set: true, owner: false }));
  const root = giaoRoot();
  root.innerHTML = `<div class="gh-login"><div class="gh-logo">🚚</div><h1>Giao hàng An Tâm</h1>
    <p class="gh-muted">Web dành cho nhân viên giao hàng và bộ phận phân tuyến.</p>
    <button class="gh-btn primary big" id="gs-driver" style="margin-top:18px">🚚 Tôi là người giao hàng</button>
    <form id="gs-admin" class="gh-admin-form">
      <div class="gh-panel-title">🗂 Quản lý phân tuyến (kho)</div>
      ${st.set ? `<label>Mật khẩu quản lý<input id="gs-pin" type="password" autocomplete="current-password" required></label>
        <button class="gh-btn big" type="submit">Vào quản lý</button>`
      : st.owner ? `<p class="gh-muted gh-small">Lần đầu: đặt mật khẩu quản lý (4–40 ký tự). Chỉ người phân tuyến biết mật khẩu này; người giao hàng không vào được phần quản lý.</p>
        <label>Mật khẩu quản lý mới<input id="gs-pin" type="password" autocomplete="new-password" minlength="4" required></label>
        <button class="gh-btn big" type="submit">Đặt mật khẩu và vào quản lý</button>`
      : '<p class="gh-muted gh-small">Chủ trang chưa đặt mật khẩu quản lý.</p>'}
      <p class="gh-err" id="gs-err">${esc(msg || '')}</p>
    </form></div>`;
  $('#gs-driver', root).onclick = () => startDriverMode();
  $('#gs-admin', root).onsubmit = async e => {
    e.preventDefault();
    const pin = $('#gs-pin', root);
    if (!pin) return;
    try {
      const res = await api('POST', st.set ? '/admin/login' : '/admin/set', { pin: pin.value });
      store(ADMIN_KEY, res.token);
      enterAdmin();
    } catch (err) { $('#gs-err', root).textContent = err.message; }
  };
}
function enterAdmin() {
  store('mode', '');
  document.body.classList.remove('gh-mode');
  const el = giaoRoot(); el.hidden = true; el.innerHTML = '';
  store('wh', 'TP');
  applyGiaoApp();
  return bootKho();
}
// Trang Giao hàng An Tâm: dán dữ liệu "Gửi sang Giao hàng An Tâm" của web kho
async function viewGiaoImport(main) {
  setTitle('Nhận phân tuyến từ kho');
  const list = await api('GET', '/docs?kind=routing');
  let pasted = '';
  main.innerHTML = `<div class="card"><h3>Dán dữ liệu phân tuyến</h3>
      <p class="small" style="margin-top:0"><b>Tự động:</b> phân tuyến lưu ở web <b>Kho An Tâm › Phân tuyến giao hàng</b> tự chuyển sang trang này trong khoảng 1 giờ – không cần làm gì.
      <br><b>Cần ngay:</b> ở web kho bấm <b>📤 Gửi ngay</b>, rồi sang trang này bấm <kbd>Ctrl</kbd>+<kbd>V</kbd> – trang tự nhận. Gửi lại cùng ngày sẽ thay bảng cũ của ngày đó (kết quả đã giao vẫn giữ).</p>
      <textarea id="im-text" rows="3" placeholder="Bấm vào đây rồi Ctrl+V…" style="width:100%"></textarea>
      <div class="toolbar" style="margin-top:8px"><button class="btn primary" id="im-go">📥 Nhận dữ liệu</button>
      <label class="field">hoặc chọn file .json đã tải<input type="file" id="im-file" accept=".json,application/json"></label></div>
      <div id="im-res"></div></div>
    <div class="card"><h3>Các ngày đã nhận</h3>${list.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Ngày giao</th><th>Nội dung</th><th>Nhận lúc</th></tr></thead><tbody>
      ${list.map(d => `<tr><td class="nowrap">${vnDate(d.date)}</td><td>${esc(d.title)}</td><td class="small muted">${esc(d.updated_at)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Chưa nhận ngày nào.</p>'}</div>`;
  const ta = $('#im-text');
  // Ctrl+V ở bất kỳ đâu trên trang này: dữ liệu "Gửi sang Giao hàng An Tâm" được nhận ngay, không cần bấm nút
  const onPaste = e => {
    if (!document.body.contains(ta)) { document.removeEventListener('paste', onPaste); return; }
    const t = e.clipboardData && e.clipboardData.getData('text/plain');
    if (!t || t.indexOf('"antam-giao-sync"') < 0) return;
    e.preventDefault();
    pasted = t; ta.value = `(Đã dán ${Math.round(t.length / 1024)} KB dữ liệu – đang nhận…)`;
    guard(() => take(t));
  };
  document.addEventListener('paste', onPaste);
  ta.focus();
  ta.oninput = () => { if (!ta.value.startsWith('(Đã dán')) pasted = ''; };
  async function take(text) {
    let pkg;
    try { pkg = JSON.parse(text); } catch (e) { throw new Error('Dữ liệu không đúng. Hãy bấm "📤 Gửi sang Giao hàng An Tâm" ở web kho rồi dán lại.'); }
    const r = await api('POST', '/giao-sync', pkg);
    $('#im-res').innerHTML = `<div class="callout" style="margin:12px 0 0">✅ Đã nhận phân tuyến ngày <b>${vnDate(r.date)}</b>: ${r.rows} khách, ${r.routes} tuyến, ${r.drivers} tài khoản người giao.
      Người giao bấm ↻ trên điện thoại là thấy tuyến mới.</div>`;
    toast('Đã nhận phân tuyến ngày ' + vnDate(r.date));
    await loadMeta();
    setTimeout(() => render(), 1500);
  }
  $('#im-go').onclick = () => guard(async () => {
    const text = pasted || ta.value.trim();
    if (!text) throw new Error('Chưa dán dữ liệu.');
    await take(text);
  });
  $('#im-file').onchange = () => guard(async () => { const f = $('#im-file').files[0]; if (f) await take(await f.text()); });
}
async function viewGiaoSettings(main) {
  setTitle('Cài đặt & mật khẩu');
  main.innerHTML = `<div class="card"><h3>Mật khẩu quản lý</h3>
      <p class="small" style="margin-top:0">Mật khẩu để vào phần quản lý (phân tuyến, tài khoản người giao, kết quả giao). Người giao hàng chỉ dùng nick + PIN của mình.</p>
      <div class="toolbar"><label class="field">Mật khẩu mới<input id="ad-pin" type="password" autocomplete="new-password"></label>
      <button class="btn primary" id="ad-save">Đổi mật khẩu quản lý</button></div></div>
    <div class="card"><h3>Sao lưu</h3><div class="toolbar"><button class="btn" id="ex-backup">⬇ Tải dữ liệu (.json)</button></div>
      <p class="hint">Gồm danh mục tuyến, quy tắc chia tuyến, tài khoản người giao, các bảng phân tuyến, kết quả giao và vị trí khách (không gồm file ảnh).</p></div>`;
  $('#ad-save').onclick = () => guard(async () => {
    const res = await api('POST', '/admin/set', { pin: $('#ad-pin').value, token: store(ADMIN_KEY) });
    store(ADMIN_KEY, res.token); $('#ad-pin').value = ''; toast('Đã đổi mật khẩu quản lý');
  });
  $('#ex-backup').onclick = () => guard(async () => saveTextFile(`giao-hang-antam-sao-luu-${isoDate()}.json`, await api('GET', '/export/backup')));
}
// Web kho online: người giao đã chuyển sang trang riêng
function showMovedNotice() {
  store('mode', '');
  document.body.classList.add('gh-mode');
  giaoRoot().innerHTML = `<div class="gh-login"><div class="gh-logo">🚚</div><h1>Web giao hàng đã chuyển</h1>
    <p>Người giao hàng dùng trang riêng <b>Giao hàng An Tâm</b>:</p><p><a class="gh-link" href="${esc(GIAO_URL)}" target="_blank" rel="noopener">${esc(GIAO_URL)}</a></p>
    <button class="gh-btn" id="mv-kho">Tôi là nhân viên kho – vào web kho</button></div>`;
  $('#mv-kho').onclick = () => { document.body.classList.remove('gh-mode'); const el = giaoRoot(); el.hidden = true; el.innerHTML = ''; bootKho(); };
}
// Trang gộp An Tâm mở ở Đóng hàng / Chấm công: chạy ẩn web Kho (khung ẩn) chỉ để nhận đơn Đóng hàng → phân tuyến
// và đồng bộ với Giao hàng trên Google, không cần ai mở web Kho
async function bootBg() {
  try { await Backend.init(); await Backend.prepGiao(); } catch (e) { console.warn('đồng bộ nền', e); return; }
  if (Backend.canWrite === false) { // tài khoản chỉ xem: không ghi được dữ liệu – không đồng bộ, không báo lỗi
    const ro = () => { try { parent.__antamBg = { alive: Date.now(), ro: true, err: 'Máy này chỉ có quyền xem An Tâm – không đồng bộ (cần 1 máy của chủ trang mở An Tâm)', wait: true }; } catch (e) { /* bỏ qua */ } };
    ro(); setInterval(ro, 5000); return;
  }
  pullDhInbox(); Backend.watchDh(pullDhInbox);
  Backend.onRemote(() => gasSoon());
  gasStart();
  // báo trạng thái cho trang chứa (đèn báo / màn hình Máy trực) và cho phép bấm "Đồng bộ ngay" từ đó
  window.__bgSync = ask => gasSync(!!ask).then(r => { gasStatus(); return r; });
  const report = () => { try { parent.__antamBg = Object.assign({ alive: Date.now(), dh: pullDhInbox.lastAt || 0 }, gasSync.last || {}); } catch (e) { /* bỏ qua */ } };
  report(); setInterval(report, 5000);
}
async function boot() {
  if (window.ANTAM_BG) return bootBg();
  if (GIAO_APP) return bootGiaoApp();
  if (GIAO_LINKED && store('mode') === 'giao') return showMovedNotice();
  if (ONLINE && !VIEW && store('mode') === 'giao') {
    // điện thoại người giao hàng: vào thẳng web giao hàng, chỉ tải dữ liệu phân tuyến
    giaoRoot().innerHTML = '<p style="padding:20px;font-family:sans-serif">Đang kết nối dữ liệu…</p>';
    document.body.classList.add('gh-mode');
    try { await Backend.init(); } catch (e) { giaoRoot().innerHTML = `<p style="padding:20px">Không kết nối được dữ liệu: ${esc(e.message)}</p>`; return; }
    Backend.onRemote(() => GiaoHang.onRemoteChange());
    const started = GiaoHang.start(giaoRoot(), { onExit: exitGiaoMode });
    // trang gộp: điện thoại người giao cũng tự nhận đơn web Đóng hàng vừa gửi (không cần chờ web kho mở)
    if (window.ANTAM_HOP) Backend.prepGiao().then(() => { pullDhInbox(); Backend.watchDh(pullDhInbox); }).catch(e => console.warn('dhin', e));
    return started;
  }
  return bootKho();
}
async function bootKho() {
  S.user = store('user') || '';
  S.staffToken = (!GIAO_APP && !VIEW && store('staffToken')) || '';
  S.wh = !GIAO_APP && store('wh') === 'NVL' ? 'NVL' : 'TP';
  if (GIAO_LINKED && !HOP_OFF.length && !$('#nav-giao-link')) {
    // người giao dùng trang riêng Giao hàng An Tâm (nhận dữ liệu từ Phân tuyến của web kho)
    const a = document.createElement('a');
    a.href = GIAO_URL; a.target = '_blank'; a.rel = 'noopener'; a.dataset.only = 'TP'; a.id = 'nav-giao-link';
    a.textContent = '🚚 Giao hàng An Tâm ↗';
    $('#nav a[data-route="phan-tuyen"]').after(a);
  }
  $$('#wh-switch button').forEach(b => b.onclick = () => switchWh(b.dataset.wh));
  $('#menu-btn').onclick = () => document.body.classList.toggle('nav-open');
  $('#user-btn').onclick = () => (S.account ? accountMenu() : askUser(true));
  $('#refresh-btn').onclick = async () => {
    if (S.dirty && !(await ask('Có thay đổi chưa lưu. Tải lại dữ liệu mới sẽ bỏ thay đổi đó?'))) return;
    S.dirty = false; $('#refresh-btn').hidden = true; await loadMeta(); render();
  };
  try {
    if (ONLINE) {
      $('#main').innerHTML = '<div class="callout">Đang kết nối dữ liệu dùng chung…</div>';
      await Backend.init();
      if (!(await staffGate())) return;
      if (!S.user && Backend.myName) { S.user = Backend.myName; store('user', S.user); }
      await Backend.setWh(S.wh);
      Backend.onRemote(kAutoRefresh);
      if (VIEW) {
        document.body.classList.add('readonly');
        const vb = $('#view-badge');
        vb.textContent = 'Chỉ xem · số liệu lúc ' + (Backend.snapshotAt ? Backend.snapshotAt.slice(11, 16) + ' ' + vnDate(Backend.snapshotAt.slice(0, 10)) : '—');
        vb.hidden = false;
        Backend.canEditPage().then(ok => { if (ok) { const b = $('#snap-btn'); b.hidden = false; b.onclick = openSnapshotUpdate; } });
      } else if (Backend.canWrite === false) showReadOnlyBanner();
    } else if (!(await staffGate())) return;
    await loadMeta();
  } catch (e) { $('#main').innerHTML = `<div class="callout warn">Không kết nối được dữ liệu: ${esc(e.message)}</div>`; return; }
  $('#user-btn').textContent = '👤 ' + (S.user || 'Khách');
  await render();
  if (!S.user && !VIEW && !S.account) askUser();
  checkNotices();
  pullDhInbox();
  Backend.watchDh(pullDhInbox);
  if (!VIEW && Backend.canWrite !== false && can('taixe')) gasStart();
}

/* ============================================================ nhận đơn hàng từ web Đóng hàng An Tâm */
// Web Đóng hàng chia tuyến sẵn cho đơn hàng ngày và tuyến kebab 123; tác vụ định kỳ chép vào "dhin" của trang này.
// Web kho tự lập (hoặc cập nhật) bảng Phân tuyến giao hàng của ngày, giữ tuyến kho đã chọn tay, lưu, rồi để sẵn gói
// chuyển tiếp sang Giao hàng An Tâm – không cần dán sheet.
const DH_EVERY = window.ANTAM_HOP ? 30000 : 120000; // trang gộp: 30 giây (và nhận ngay khi web Đóng hàng gửi)
let dhTimer = null, dhBusy = false;
// Trang Giao hàng An Tâm cũng nhận thẳng (tác vụ chép cùng gói vào "dhin" của trang giao hàng): tự lập bảng phân tuyến
// kèm người giao từng tuyến, không cần chờ web kho mở – mỗi người giao thấy ngay tuyến của mình.
const dhSrc = id => ('dong-hang:' + id).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40) || 'x';
async function pullDhInbox() {
  try { await pullDhInbox1(); } catch (e) { console.warn('dhin', e); dhBusy = false; }
}
async function pullDhInbox1() {
  if (dhBusy) { pullDhInbox.again = true; return; } // đơn mới đến lúc đang nhận: nhận tiếp ngay sau lượt này
  if (!ONLINE || VIEW) return;
  if (!dhTimer) dhTimer = setInterval(pullDhInbox, DH_EVERY);
  dhBusy = true;
  const got = [];
  try {
    const list = await api('GET', '/dh-inbox').catch(() => []);
    if ((list || []).length && !S.meta) S.meta = await api('GET', '/meta').catch(() => null);
    if (!S.meta) return;
    for (const x of list || []) {
      try {
        if (!GIAO_APP && S.dirty && x.doc && location.hash.includes(x.doc)) continue; // đang sửa chính bảng này: để lần sau
        const p = parseOrderSheet(String(x.tsv).split('\n').map(l => l.split('\t')));
        // trang gộp: nhiều máy (kho + người giao) cùng nhận một lúc → mã bảng cố định theo đơn để không sinh bảng trùng
        let docId = GIAO_APP ? `rt-${x.date}-${dhSrc(x.id)}` : x.doc || (window.ANTAM_HOP ? `rt-${x.date}-${dhSrc(x.id)}` : '');
        const old = docId ? await api('GET', '/docs/' + encodeURIComponent(docId)).catch(() => null) : null;
        if (!old && !GIAO_APP && !window.ANTAM_HOP) docId = '';
        if (old && text0((old.data || {}).dhStamp) > text0(x.stamp)) { await api('POST', '/dh-inbox', { id: x.id, stamp: x.stamp, doc: docId }); continue; }
        if (!p.rows.length && !old) { await api('POST', '/dh-inbox', { id: x.id, stamp: x.stamp, doc: '' }); continue; }
        const od = (old && old.data) || {};
        const manual = Object.fromEntries((od.rows || []).filter(r => r.src === 'tay').map(r => [r.cust, r.route]));
        const cfg = routingCfg();
        p.rows.forEach(r => { [r.route, r.src] = autoRoute(r, cfg); if (manual[r.cust] !== undefined) { r.route = manual[r.cust]; r.src = 'tay'; } });
        const assign = Object.assign({}, od.assign || {}, dhAssign(x.assign));
        // tuyến kebab 123: người giao chọn theo nhóm T1 / T2 / chiều / T3; 2 nhóm cùng 1 tuyến kho (T1, T2 → kebab đêm) mà khác người thì tách riêng
        const ag = dhAssign(x.assignG);
        if (Object.keys(ag).length) {
          const codeOf = {}, byCode = {};
          p.rows.forEach(r => { if (r.grp && r.src !== 'tay' && !(r.grp in codeOf)) codeOf[r.grp] = r.route; });
          for (const [lb, code] of Object.entries(codeOf)) if (lb in ag) (byCode[code] = byCode[code] || new Set()).add(ag[lb]);
          const split = lb => byCode[codeOf[lb]] && byCode[codeOf[lb]].size > 1;
          p.rows.forEach(r => { if (r.grp && r.src !== 'tay' && r.grp in ag && split(r.grp)) { r.route = r.grp; r.src = 'web đóng hàng'; } });
          for (const [lb, id] of Object.entries(ag)) if (codeOf[lb]) assign[split(lb) ? lb : codeOf[lb]] = id;
        }
        const body = { kind: 'routing', date: x.date, title: text0(x.title) || 'Web Đóng hàng An Tâm',
          data: { sheet: text0(x.title) || 'Web Đóng hàng An Tâm', cols: p.cols, rows: p.rows, total: p.total, assign, from: 'dong-hang:' + x.id, dhStamp: text0(x.stamp) } };
        if (GIAO_APP) {
          // trang giao hàng: lưu như một bảng phân tuyến nhận từ kho (giữ tài khoản người giao, danh mục tuyến của trang)
          await api('POST', '/giao-sync', { format: 'antam-giao-sync', version: 1, at: text0(x.stamp), date: x.date, src: 'dong-hang:' + x.id, doc: { date: x.date, title: body.title, data: body.data } });
        } else {
          // tự nhận đơn từ web Đóng hàng: không phụ thuộc quyền của người đang mở trang
          const res = docId ? await api('PUT', '/docs/' + encodeURIComponent(docId) + '?wh=TP&auto=1', body) : await api('POST', '/docs?wh=TP&auto=1', body);
          docId = res.id;
        }
        if (GIAO_LINKED) await api('POST', '/giao-sync/out?id=' + encodeURIComponent(docId)).catch(e => console.warn('giaoout', e));
        await api('POST', '/dh-inbox', { id: x.id, stamp: x.stamp, doc: docId });
        got.push(`${vnDate(x.date)} – ${x.kind === 't123' ? 'tuyến kebab 123' : 'đơn hàng ngày'} (${p.rows.length} khách)`);
      } catch (e) { console.warn('dhin', x.id, e); }
    }
  } finally { dhBusy = false; if (pullDhInbox.again) { pullDhInbox.again = false; setTimeout(pullDhInbox, 200); } }
  if (!got.length) return;
  pullDhInbox.lastAt = Date.now();
  gasSoon();
  if (GIAO_APP) {
    // trang giao hàng: chỉ báo cho màn hình đang mở cập nhật, không vẽ lại trang kho (đang ẩn ở màn hình đăng nhập / người giao)
    try {
      if (store('mode') === 'giao' && window.GiaoHang) GiaoHang.onRemoteChange();
      else if (!document.body.classList.contains('gh-mode')) { toast('Đã tự nhận đơn đã chia tuyến từ web Đóng hàng: ' + got.join('; ')); await loadMeta(); render(); }
    } catch (e) { console.warn('dhin render', e); }
    return;
  }
  // trang gộp, điện thoại người giao: chỉ vẽ lại danh sách giao
  if (document.body.classList.contains('gh-mode')) { GiaoHang.onRemoteChange(); return; }
  toast('Đã tự nhận từ web Đóng hàng: ' + got.join('; ') + (GIAO_LINKED ? ' – sẽ tự chuyển sang Giao hàng An Tâm' : ''));
  if (!S.dirty && location.hash.startsWith('#/phan-tuyen')) render();
}
const text0 = v => String(v == null ? '' : v).trim();
// người giao từng tuyến do web Đóng hàng chọn: {mã tuyến: mã người giao ('' = không ai)}; ưu tiên hơn bảng cũ của kho
const dhAssign = a => Object.fromEntries(Object.entries(a && typeof a === 'object' ? a : {}).filter(([k, v]) => k && typeof v === 'string').map(([k, v]) => [k, v]));

/* ============================================================ thông báo cho nhân viên (kết quả duyệt phiếu) */
const NOTICE_EVERY = 60000;
let noticeTimer = null;
async function checkNotices() {
  const b = $('#notice-btn');
  if (!S.account) { if (b) b.hidden = true; return; }
  if (!noticeTimer) noticeTimer = setInterval(checkNotices, NOTICE_EVERY);
  let r;
  try { r = await api('GET', '/notices'); } catch (e) { return; }
  S.notices = r.list || [];
  const unread = S.notices.filter(n => !n.read);
  b.hidden = false;
  b.innerHTML = '🔔' + (unread.length ? ` <span class="nb">${unread.length}</span>` : '');
  b.title = unread.length ? `${unread.length} thông báo mới` : 'Thông báo';
  b.onclick = openNotices;
  unread.filter(n => !S.popped.has(n.id)).slice(0, 3).forEach(n => { S.popped.add(n.id); noticePop(n); });
}
async function readNotices(ids) {
  await guard(() => api('POST', '/notices/read', { ids: ids || [] }));
  S.notices.forEach(n => { if (!ids || ids.includes(n.id)) n.read = true; });
  const left = S.notices.filter(n => !n.read).length;
  $('#notice-btn').innerHTML = '🔔' + (left ? ` <span class="nb">${left}</span>` : '');
}
const openNoticeLink = n => go(n.link); // trang phiếu tự chuyển sang đúng kho
// Hiện ngay ở góc màn hình, giữ đến khi bấm Xem / Đóng
function noticePop(n) {
  const el = document.createElement('div');
  el.className = 'toast notice' + (n.ok ? '' : ' bad');
  el.dataset.id = n.id;
  el.innerHTML = `<div><b>🔔 Thông báo</b> <span class="small muted">${esc(n.at || '')}</span></div><div>${esc(n.text)}</div>
    <div class="actions">${n.link ? '<button class="btn sm primary" data-go>Xem phiếu</button>' : ''}<button class="btn sm" data-ok>Đã biết</button></div>`;
  $('#toasts').appendChild(el);
  const go_ = $('[data-go]', el);
  if (go_) go_.onclick = () => { el.remove(); readNotices([n.id]); openNoticeLink(n); };
  $('[data-ok]', el).onclick = () => { el.remove(); readNotices([n.id]); };
}
function openNotices() {
  const unread = S.notices.filter(n => !n.read).map(n => n.id);
  const { root, close } = openModal({
    title: '🔔 Thông báo',
    body: S.notices.length ? `<ul class="notice-list">${S.notices.map((n, i) => `<li data-i="${i}" class="${n.read ? '' : 'unread'}">${esc(n.text)}<div class="at">${esc(n.at || '')}${n.wh ? ' · ' + esc(n.wh === 'NVL' ? 'Kho nguyên vật liệu' : 'Kho thành phẩm') : ''}</div></li>`).join('')}</ul>`
      : '<p class="muted">Chưa có thông báo nào. Khi Quản lý duyệt hoặc từ chối phiếu điều chỉnh bạn lập, thông báo sẽ hiện ở đây.</p>',
  });
  $$('#toasts .toast.notice').forEach(el => el.remove());
  $$('li[data-i]', root).forEach(li => li.onclick = () => { const n = S.notices[li.dataset.i]; close(); if (n.link) openNoticeLink(n); });
  if (unread.length) readNotices(unread);
}

/* ============================================================ tài khoản nhân viên */
// Đã có tài khoản: phải đăng nhập, tên người làm (phiếu, lịch sử) lấy từ tài khoản. Chưa có: dùng ô "Bạn là ai?" như cũ.
async function staffGate() {
  if (GIAO_APP || VIEW) return true;
  const st = await api('GET', '/staff/status');
  S.staffCount = st.count;
  if (st.me) { S.account = st.me; S.user = st.me.name || st.me.user; return true; }
  S.account = null;
  if (!st.count) { S.staffToken = ''; return true; }
  showStaffLogin();
  return false;
}
function showStaffLogin(msg) {
  S.account = null; S.staffToken = ''; store('staffToken', '');
  S.notices = []; S.popped = new Set(); $$('#toasts .toast.notice').forEach(el => el.remove());
  if ($('#notice-btn')) $('#notice-btn').hidden = true;
  document.body.classList.add('locked');
  $('#main').innerHTML = `<div class="login-card card"><div class="brand-mark" style="margin:0 auto 10px">AT</div>
    <h2>Đăng nhập Kho An Tâm</h2><p class="muted small">Mỗi nhân viên dùng tài khoản riêng – phiếu và lịch sử thao tác ghi đúng tên người đăng nhập.</p>
    <form id="lg-form" class="grid"><label class="field">Tên đăng nhập<input id="lg-user" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(store('staffUser') || '')}" required></label>
    <label class="field">Mật khẩu<input id="lg-pw" type="password" autocomplete="current-password" required></label>
    <button class="btn primary" type="submit">Đăng nhập</button><p class="small" id="lg-err" style="color:var(--danger);margin:0">${esc(msg || '')}</p></form>
    <p class="hint">Quên mật khẩu: nhờ người có tài khoản <b>Quản lý</b> đặt lại ở Hệ thống › Tài khoản nhân viên.</p></div>`;
  const u = $('#lg-user'), pw = $('#lg-pw');
  (u.value ? pw : u).focus();
  $('#lg-form').onsubmit = async e => {
    e.preventDefault();
    try {
      const res = await api('POST', '/staff/login', { user: u.value, password: pw.value });
      store('staffToken', res.token); store('staffUser', res.account.user);
      document.body.classList.remove('locked');
      bootKho();
    } catch (err) { $('#lg-err').textContent = err.message; }
  };
}
function accountMenu() {
  if (window.ANTAM_ACC) {
    const lo = (() => { try { return parent.antamLogout; } catch (e) { return null; } })();
    const { root, close } = openModal({ title: '👤 ' + (S.account.name || S.account.user),
      body: `<p class="small" style="margin-top:0">Đang dùng tài khoản An Tâm. Đổi mật khẩu / phân quyền ở thanh phân hệ › 🔑 Tài khoản đăng nhập.</p>${lo ? '<div class="toolbar"><button class="btn danger" id="ac-out">Đăng xuất</button></div>' : ''}` });
    const b = $('#ac-out', root);
    if (b) b.onclick = async () => { if (S.dirty && !(await ask('Có thay đổi chưa lưu. Vẫn đăng xuất?'))) return; S.dirty = false; close(); lo(); };
    return;
  }
  const { root, close } = openModal({
    title: '👤 ' + (S.account.name || S.account.user),
    body: `<p class="small" style="margin-top:0">Tên đăng nhập: <b>${esc(S.account.user)}</b> · <span class="badge ${S.account.admin ? 'ok' : ''}">${esc(roleOfPerms(permsOf(S.account)))}</span></p>
      <p class="small muted">Quyền: ${[...permsOf(S.account)].map(k => esc(KHO_PERM_LAB[k] || k)).join(' · ')}</p>
      <div class="grid c2"><label class="field">Mật khẩu hiện tại<input id="ac-old" type="password" autocomplete="current-password"></label>
      <label class="field">Mật khẩu mới (4–40 ký tự)<input id="ac-new" type="password" autocomplete="new-password"></label></div>
      <div class="toolbar" style="margin-top:12px"><button class="btn" id="ac-pw">Đổi mật khẩu</button><button class="btn danger" id="ac-out">Đăng xuất</button></div>`,
  });
  $('#ac-pw', root).onclick = () => guard(async () => {
    const res = await api('POST', '/staff/password', { old: $('#ac-old', root).value, password: $('#ac-new', root).value });
    S.staffToken = res.token; store('staffToken', res.token); toast('Đã đổi mật khẩu'); close();
  });
  $('#ac-out', root).onclick = async () => {
    if (S.dirty && !(await ask('Có thay đổi chưa lưu. Vẫn đăng xuất?'))) return;
    S.dirty = false; close(); showStaffLogin();
  };
}
async function viewStaff(main) {
  setTitle('Tài khoản nhân viên');
  let list = (await api('GET', '/staff')) || [];
  const canEdit = !list.length || (S.account && can('taikhoan'));
  function draw() {
    list.sort((a, b) => (b.active - a.active) || (b.admin - a.admin) || a.user.localeCompare(b.user));
    main.innerHTML = `${canEdit ? '<div class="toolbar"><button class="btn primary" id="sa-add">+ Thêm tài khoản</button></div>' : ''}
      <div class="callout">Mỗi nhân viên kho đăng nhập bằng <b>tên đăng nhập + mật khẩu</b> riêng; phiếu, phân tuyến và <b>Lịch sử thao tác</b> ghi đúng tên người đăng nhập.
      ${list.length ? '' : '<br><b>Chưa có tài khoản nào</b> – tạo tài khoản đầu tiên (tự là <b>Quản lý</b>). Từ lúc đó mọi người vào web kho đều phải đăng nhập.'}
      Bấm vào tài khoản để <b>phân quyền</b>: chọn vai trò làm mẫu (Quản lý, Nhân viên kho, Thủ kho, Chỉ xem) rồi tích thêm / bỏ từng quyền – mục và nút không được cấp sẽ ẩn với người đó.
      Chỉ tài khoản có quyền <b>Quản lý tài khoản</b> được thêm / sửa / khóa / xóa / phân quyền; ai cũng tự đổi được mật khẩu của mình (bấm tên ở góc trên phải).
      ${ONLINE ? '<br><span class="small">Bản online: đăng nhập giữ đúng tên người làm trên web; quyền xem / sửa trang vẫn do nút <i>Share</i> của claude.ai quyết định.</span>' : ''}</div>
      ${list.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Tên đăng nhập</th><th>Họ tên</th><th>Vai trò</th><th>Quyền được cấp</th><th>Trạng thái</th><th></th></tr></thead><tbody>
      ${list.map(a => `<tr class="${canEdit ? 'clickable' : ''}" data-id="${esc(a.id)}" ${a.active ? '' : 'style="opacity:.55"'}><td><b>${esc(a.user)}</b>${S.account && S.account.id === a.id ? ' <span class="small muted">(bạn)</span>' : ''}</td><td>${esc(a.name)}</td>
        <td><span class="badge ${a.admin ? 'ok' : ''}">${esc(roleOfPerms(permsOf(a)))}</span></td>
        <td class="small" style="max-width:420px">${permsOf(a).size === KHO_PERM_KEYS.length ? 'Tất cả' : [...permsOf(a)].map(k => esc(KHO_PERM_LAB[k] || k)).join(' · ') || '<span class="muted">(chưa có quyền nào)</span>'}</td><td>${a.active ? '<span class="badge ok">Đang dùng</span>' : '<span class="badge warn">Đã khóa</span>'}</td>
        <td>${canEdit && !(S.account && S.account.id === a.id) ? `<button class="btn sm danger" data-del="${esc(a.id)}">Xóa</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
    if (!canEdit) return;
    $('#sa-add').onclick = () => edit(null);
    $$('tr[data-id]', main).forEach(tr => tr.onclick = e => { if (!e.target.closest('button')) edit(list.find(a => a.id === tr.dataset.id)); });
    $$('[data-del]', main).forEach(b => b.onclick = async () => {
      const a = list.find(x => x.id === b.dataset.del);
      if (!(await ask(`Xóa tài khoản "${a.user}"? Người này sẽ không đăng nhập được nữa (lịch sử cũ vẫn giữ).`))) return;
      if (await guard(() => api('DELETE', '/staff/' + encodeURIComponent(a.id)))) { toast('Đã xóa'); list = await api('GET', '/staff'); draw(); }
    });
  }
  function edit(a) {
    const v = a || { id: '', user: '', name: '', admin: !list.length, active: true, perm: !list.length ? KHO_PERM_KEYS : KHO_ROLES[1][2] };
    const first = !list.length, P = permsOf(v);
    const m = openModal({
      title: a ? 'Sửa tài khoản ' + a.user : (first ? 'Tạo tài khoản Quản lý đầu tiên' : 'Thêm tài khoản'), wide: true,
      body: `<div class="grid c2">
        <label class="field">Tên đăng nhập (không dấu, viết liền, vd <i>thukho.lan</i>)<input id="sa-user" value="${esc(v.user)}" autocapitalize="none"></label>
        <label class="field">Họ tên (ghi trên phiếu, lịch sử)<input id="sa-name" value="${esc(v.name)}"></label>
        <label class="field">${a ? 'Mật khẩu mới (để trống = giữ mật khẩu cũ)' : 'Mật khẩu (4–40 ký tự)'}<input id="sa-pw" type="password" autocomplete="new-password"></label>
        <div class="field" style="justify-content:flex-end;gap:8px">
          <label class="check"><input type="checkbox" id="sa-active" ${v.active ? 'checked' : ''} ${first ? 'disabled' : ''}> Đang dùng (bỏ chọn để khóa)</label></div></div>
        <div style="margin-top:12px"><div class="toolbar" style="align-items:center"><b>Phân quyền</b>
          <label class="field" style="flex-direction:row;align-items:center;gap:6px">Mẫu<select id="sa-role" ${first ? 'disabled' : ''}><option value="">— chọn mẫu —</option>${KHO_ROLES.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
          <span class="small muted" id="sa-pst"></span></div>
          <div class="perm-grid">${KHO_PERMS.map(([g, l]) => `<fieldset><legend>${esc(g)}</legend>${l.map(([k, t]) => `<label class="check"><input type="checkbox" data-perm="${k}" ${P.has(k) ? 'checked' : ''} ${first ? 'disabled' : ''}> ${esc(t)}</label>`).join('')}</fieldset>`).join('')}</div></div>
        ${first ? '<p class="hint">Sau khi tạo, bạn được đăng nhập luôn bằng tài khoản này; những người khác phải đăng nhập.</p>' : ''}`,
      onSave: async root => {
        const perm = $$('[data-perm]', root).filter(i => i.checked).map(i => i.dataset.perm);
        if (!first && !perm.some(k => k.startsWith('kho'))) throw new Error('Cần cấp ít nhất 1 kho (thành phẩm hoặc nguyên vật liệu) cho tài khoản');
        const res = await api('POST', '/staff', { id: v.id, user: $('#sa-user', root).value, name: $('#sa-name', root).value, password: $('#sa-pw', root).value,
          admin: perm.includes('taikhoan'), perm, active: $('#sa-active', root).checked });
        if (res.token) {
          S.staffToken = res.token; store('staffToken', res.token); store('staffUser', res.account.user);
          S.account = res.account; S.user = res.account.name; $('#user-btn').textContent = '👤 ' + S.user;
        }
        if (S.account && res.account.id === S.account.id) { S.account = res.account; S.user = res.account.name; $('#user-btn').textContent = '👤 ' + S.user; }
        toast('Đã lưu tài khoản & phân quyền'); list = await api('GET', '/staff'); draw(); applyPerms(); return true;
      },
    });
    const root = m.root, boxes = () => $$('[data-perm]', root);
    const st = () => { $('#sa-pst', root).textContent = '(' + roleOfPerms(new Set(boxes().filter(i => i.checked).map(i => i.dataset.perm))) + ')'; };
    $('#sa-role', root).onchange = e => { const r = KHO_ROLES.find(x => x[0] === e.target.value); if (r) boxes().forEach(i => { i.checked = r[2].includes(i.dataset.perm); }); st(); };
    boxes().forEach(i => i.onchange = st); st();
  }
  draw();
}
boot();

}
