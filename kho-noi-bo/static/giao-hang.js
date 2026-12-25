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
