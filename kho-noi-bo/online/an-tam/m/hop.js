window.ANTAM_HOP=true;

// web gộp (Kế toán, Quỹ, Kho vận): claude riêng, kho dữ liệu đặt dưới apps/<khóa>/
function hopDay(t) { var d = new Date(t), p = function (n) { return ('0' + n).slice(-2); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
function hopClaude(k) {
  var P = 'apps/' + k + '/';
  function wrap(x) {
    return new Proxy({}, { get: function (t, m) {
      if (m === 'doc') return function (p) { return x.doc(P + p); };
      if (m === 'collection') return function (p) { return k === 'kv' && p === 'goi' ? { get: function () { return hopKvGoi(x); } } : x.collection(P + p); };
      var v = x[m]; return typeof v === 'function' ? v.bind(x) : v;
    } });
  }
  return { use: function (n) {
    if (!window.claude || !window.claude.use) return Promise.resolve(null);
    return window.claude.use(n).then(function (x) { return n === 'db' && x ? wrap(x) : x; });
  } };
}
// claude cho các khung phân hệ: dữ liệu ghi (set/update/add/where…) được chép lại thành JSON thuần ngay ở trang chính
// (đối tượng tạo trong khung con, NaN, undefined… làm kho báo "arguments must be plain JSON data")
var hopPlainMemo = null;
function hopPlain(c) {
  if (!c || !c.use) return c;
  if (hopPlainMemo && hopPlainMemo[0] === c) return hopPlainMemo[1];
  function cl(a) { return a && typeof a === 'object' ? JSON.parse(JSON.stringify(a)) : (typeof a === 'number' && !isFinite(a) ? null : a); }
  function isRef(v) { return !!v && typeof v === 'object' && (typeof v.doc === 'function' || typeof v.onSnapshot === 'function'); }
  function wrap(x) {
    var o = {}, seen = { constructor: 1 };
    for (var p = x; p && p !== Object.prototype; p = Object.getPrototypeOf(p)) Object.getOwnPropertyNames(p).forEach(function (m) {
      if (seen[m]) return; seen[m] = 1;
      var v; try { v = x[m]; } catch (e) { return; }
      if (typeof v !== 'function') { Object.defineProperty(o, m, { get: function () { return x[m]; }, enumerable: true }); return; }
      o[m] = function () {
        var a = Array.prototype.map.call(arguments, function (y) { return typeof y === 'function' ? y : cl(y); });
        var r = v.apply(x, a);
        if (r && typeof r.then === 'function') return r.then(function (z) { return isRef(z) ? wrap(z) : z; });
        return isRef(r) ? wrap(r) : r;
      };
    });
    return o;
  }
  var w = {}; Object.keys(c).forEach(function (k) { w[k] = c[k]; });
  w.use = function (n) { return c.use(n).then(function (x) { return n === 'db' && x ? wrap(x) : x; }); };
  hopPlainMemo = [c, w];
  return w;
}
// Kho vận đọc thẳng dữ liệu An Tâm (trước đây tác vụ định kỳ chép sang gói goi/…)
async function hopKvGoi(x) {
  var m = {}, now = Date.now(), from = hopDay(now - 8 * 864e5);
  var ix = await x.doc('khoout/index').get(), s = (ix.exists && ix.data().s) || {};
  await Promise.all(Object.keys(s).filter(function (id) { return s[id] && String(s[id].date || id).slice(0, 10) >= from; }).map(function (id) {
    return x.doc('khoout/' + id).get().then(function (d) { if (d.exists) m['dh-' + id] = d.data(); });
  }));
  var g = await x.collection('kho/TP/giao').orderBy('date', 'desc').limit(3).get();
  g.docs.forEach(function (d) {
    var v = d.data(), a = {}; m['giao-' + d.id] = v;
    Object.keys(v.d || {}).forEach(function (r) { ((v.d[r] || {}).photos || []).forEach(function (p) { if (/^a:[0-9a-f]{32}$/.test(p)) a[p.slice(2)] = '/_blob/' + p.slice(2); }); });
    m['anh-' + d.id] = { m: a };
  });
  var kh = await x.doc('khovan/kho').get(); if (kh.exists) m.kho = kh.data();
  var nv = await x.doc('nvpub/list').get(); if (nv.exists) m.nv = nv.data();
  m.index = { at: hopDay(now) + ' ' + new Date(now).toTimeString().slice(0, 5) };
  return { docs: Object.keys(m).map(function (id) { return { id: id, exists: true, data: function () { return m[id]; } }; }) };
}


// Trang gộp An Tâm: thanh phân hệ bên trái, phân hệ đang chọn chạy ngay bên phải (mỗi phân hệ 1 khung riêng, dùng chung
// claude và kho dữ liệu của trang). Khung đã mở được giữ lại: chuyển qua lại không mất phần đang làm.
(function () {
  var KEY = 'antam.app', shell = document.getElementById('hop-shell'), main = document.getElementById('hop-main'), side = document.getElementById('hop-side');
  var pick = document.getElementById('hop-pick'), dot = document.getElementById('hop-bg');
  var APPS = { dh: ['Đóng hàng', 'hop-dh', hopAppDh], kho: ['Kho', 'hop-kho', hopAppKho], giao: ['Giao hàng', 'hop-kho', hopAppKho], cc: ['Chấm công', 'hop-cc', hopAppCc],
    kt: ['Kế toán bán hàng', 'hop-kt', hopApp_kt], quy: ['Quỹ tiền mặt', 'hop-quy', hopApp_quy] };
  var frames = {}, cur = '', pageStart = Date.now();
  // bản Google Apps Script: 1 tài khoản An Tâm cho mọi phân hệ – chỉ mở các phân hệ chủ trang cho tài khoản này vào
  var ACC = null; try { if (window.ANTAM_GAS && parent.antamGas) ACC = parent.antamGas.me() || null; } catch (e) { ACC = null; }
  if (ACC && !ACC.apps) ACC = null; // máy chủ (Code.gs) bản cũ chưa có phân hệ theo tài khoản: giữ như trước
  function allowed(k) { if (k === 'home' || !ACC) return true; var a = ACC.apps || {}; return k === 'truc' ? !!(a.kho || a.giao) : !!a[k]; }
  function accJs(k) {
    if (!ACC) return '';
    var lv = (ACC.apps || {})[k] || '';
    // phân hệ dùng tài khoản An Tâm (không đăng nhập riêng); Quản lý phân hệ = quyền chủ trang trong phân hệ đó
    return 'window.ANTAM_ACC = ' + JSON.stringify({ name: ACC.name, label: ACC.label || ACC.name, role: ACC.role, lv: lv }).replace(/</g, '\\u003c') + ';' +
      'window.claude = (function (c, ql) { return Object.freeze({ use: function (n) { return Promise.resolve(c.use(n)).then(function (x) { if (n !== "user" || !x) return x;' +
      ' return Object.freeze(Object.assign({}, x, { isOwner: function () { return Promise.resolve(ql); }, canEdit: function () { return Promise.resolve(ql); } })); }); } }); })(window.claude, ' + (lv === 'ql') + ');';
  }
  var errLog = (document.getElementById('antam-errlog') || {}).textContent || '';
  var helpers = [hopDay, hopClaude, hopKvGoi].map(String).join('\n');
  function get() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function put(v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) { /* trình duyệt chặn lưu */ } }
  function js(s) { return '<script>' + s + '<\/script>'; }
  // in (Ctrl+P): bản in của phân hệ đang mở (Đóng hàng #print-area, Kho #print-root, Chấm công #printDlg) được chép ra
  // trang chính kèm CSS của khung → trình duyệt chia trang bình thường, in đủ mọi phần đã chọn (trước đây in qua khung
  // với chiều cao ước lượng → phần cuối / các nhóm "mỗi nhóm 1 trang" bị cắt). Không có bản in: in cả khung như cũ.
  function printSrc(d) {
    var b = d.body, el;
    if (b.classList.contains('printing') && (el = d.getElementById('print-area')) && el.innerHTML.trim()) return el;
    if (b.classList.contains('has-print') && (el = d.getElementById('print-root')) && el.innerHTML.trim()) return el;
    if ((el = d.getElementById('printDlg')) && !el.hidden && el.innerHTML.trim()) return el;
    return null;
  }
  // CSS của khung, đổi :root / html / body thành 2 lớp bọc, chỉ áp dụng khi in
  function printCss(d) {
    var out = [];
    Array.prototype.forEach.call(d.styleSheets, function (sh) {
      try { Array.prototype.forEach.call(sh.cssRules, function (r) { if (r.type !== 3 && r.type !== 2 && r.type !== 10) out.push(r.cssText); }); } catch (e) { /* CSS ngoài (phông chữ) */ }
    });
    return '@media print {\n' + out.join('\n').replace(/:root\b/g, '.hop-phtml')
      .replace(/(^|[\s,{}>+~(])(html|body)(?=[\s.#:\[>{,+~)])/g, function (m, a, t) { return a + '.hop-p' + t; }) + '\n}';
  }
  function printDone() { var o = document.getElementById('hop-print'); if (o) o.remove(); document.body.classList.remove('hop-printing'); }
  function printCopy() {
    printDone();
    var f = cur && frames[cur], d, src;
    try { d = f.contentDocument; src = d && d.body && printSrc(d); } catch (e) { src = null; }
    if (!src) return false;
    var root = document.createElement('div'), body = document.createElement('div'), st = document.createElement('style'), c = src.cloneNode(true);
    Array.prototype.forEach.call(d.documentElement.attributes, function (a) { if (a.name !== 'id' && a.name !== 'style' && a.name !== 'class') root.setAttribute(a.name, a.value); });
    root.id = 'hop-print'; root.className = (d.documentElement.className + ' hop-phtml').trim();
    body.className = (d.body.className + ' hop-pbody').trim();
    st.textContent = printCss(d);
    c.hidden = false; c.style.setProperty('display', 'block', 'important');
    body.appendChild(c); root.appendChild(st); root.appendChild(body);
    document.body.appendChild(root); document.body.classList.add('hop-printing');
    return true;
  }
  function printFit() {
    if (printCopy()) return;
    var f = cur && frames[cur], h = 0;
    try { var d = f.contentDocument; h = Math.max(d.documentElement.scrollHeight, d.body.scrollHeight); } catch (e) { /* khung chưa mở */ }
    document.documentElement.style.setProperty('--hop-print-h', h ? h + 'px' : '100vh');
  }
  addEventListener('beforeprint', printFit);
  addEventListener('afterprint', printDone);
  try { var pm = matchMedia('print'); (pm.addEventListener ? pm.addEventListener.bind(pm, 'change') : pm.addListener.bind(pm))(function (e) { if (e.matches) { if (!document.getElementById('hop-print')) printFit(); } else printDone(); }); } catch (e) { /* trình duyệt cũ */ }
  // giao diện phân hệ: trong <template> (trang 1 tệp) hoặc HOP_TPL (trang tách tệp)
  function hopTpl(id) { var t = window.HOP_TPL && window.HOP_TPL[id]; return t != null ? t : document.getElementById(id).innerHTML; }
  // khung của 1 phân hệ: giao diện (template) + mã phân hệ; claude của khung = claude của trang
  function frameDoc(k) {
    var a = APPS[k];
    // link "#…" trong khung: đổi hash của chính khung (không để trình duyệt mở lại cả trang An Tâm trong khung)
    var pre = 'window.claude = parent.hopPlain ? parent.hopPlain(parent.claude) : parent.claude; window.ANTAM_HOP = true; window.ANTAM_GAS = !!parent.ANTAM_GAS; window.ANTAM_ERRLOG = { web: "An Tâm" };' +
      'addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a[href^=\\"#\\"]"); if (!a || e.defaultPrevented || (a.target && a.target !== "_self")) return;' +
      ' e.preventDefault(); var h = a.getAttribute("href"); if (h.length > 1) location.hash = h; });' +
      (a[1] === 'hop-kho' ? 'try { localStorage.setItem("mode", JSON.stringify(' + (k === 'giao' ? '"giao"' : '""') + ')); } catch (e) {}' : '') + accJs(k);
    return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style></head><body>' + hopTpl(a[1]) +
      js(pre) + js(errLog) + '<script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"><\/script>' + js(helpers + '\n(' + a[2].toString() + ')();') + '</body></html>';
  }
  function open(k) {
    if ((k !== 'home' && k !== 'truc' && !APPS[k]) || !allowed(k)) k = 'home';
    cur = k; put(k === 'home' ? '' : k);
    pick.hidden = k !== 'home';
    var t = document.getElementById('hop-truc'); if (t) t.hidden = k !== 'truc';
    Object.keys(frames).forEach(function (x) { frames[x].hidden = x !== k; });
    if (k === 'truc') showTruc();
    else if (k !== 'home' && !frames[k]) {
      var f = document.createElement('iframe');
      f.title = APPS[k][0]; f.setAttribute('allow', 'clipboard-read; clipboard-write; camera; microphone; geolocation; fullscreen; screen-wake-lock');
      f.srcdoc = frameDoc(k); main.appendChild(f); frames[k] = f;
    }
    // đồng bộ nền (web Kho chạy ẩn) chạy liên tục ngay từ lúc mở trang: đơn Đóng hàng tự sang Kho → Giao hàng, kết quả giao về
    if (k !== 'giao' && !bgFrame) setTimeout(function () { if (cur !== 'giao') startBg(); }, 2500); // để phân hệ đang mở vẽ xong trước
    document.title = k === 'home' ? 'An Tâm' : k === 'truc' ? 'Máy trực đồng bộ An Tâm' : APPS[k][0] + ' – An Tâm';
    var on = k;
    Array.prototype.forEach.call(side.querySelectorAll('[data-app]'), function (b) { if (b.dataset.app === on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (frames[k]) setTimeout(function () { try { frames[k].contentWindow.focus(); } catch (e) { /* bỏ qua */ } }, 50);
  }
  window.hopOpen = open;
  // ---- đồng bộ nền + Máy trực
  var bgFrame = null, bgStart = 0, watching = false;
  function hm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function bgState() {
    var b = window.__antamBg || null, now = Date.now();
    if (!b || !b.alive) return { cls: 'wait', text: now - bgStart < 90000 ? 'Đang khởi động đồng bộ…' : 'Đồng bộ chưa chạy', b: b };
    if (b.ro) return { cls: 'ro', text: 'Máy chỉ xem – không đồng bộ', b: b };
    if (now - b.alive > 120000) return { cls: 'bad', text: 'Đồng bộ bị treo – đang khởi động lại', b: b };
    if (b.err) return { cls: b.wait ? 'wait' : 'bad', text: b.err, b: b };
    return { cls: 'ok', text: b.at ? 'Đồng bộ lúc ' + hm(b.at) : 'Đang đồng bộ…', b: b };
  }
  function startBg() {
    if (bgFrame) return;
    bg();
    dot.hidden = false;
    // bấm đèn: đồng bộ ngay (lần đầu claude.ai hỏi cho phép dùng Google Drive)
    dot.onclick = function () { var w = bgFrame && bgFrame.contentWindow; if (w && w.__bgSync) { dot.lastChild.textContent = 'Đang đồng bộ…'; w.__bgSync(true).catch(function () {}); } };
    if (watching) return; watching = true;
    setInterval(function () {
      var s = bgState();
      dot.className = s.cls; dot.lastChild.textContent = s.text.length > 70 ? s.text.slice(0, 68) + '…' : s.text; dot.title = s.text + ' (bấm để đồng bộ ngay)';
      drawTruc(s);
      // treo quá 2 phút (hoặc khung ẩn chưa chạy sau 3 phút): tạo lại khung đồng bộ
      if (bgFrame && ((s.b && s.b.alive && Date.now() - s.b.alive > 120000) || (!s.b && Date.now() - bgStart > 180000))) { bgFrame.remove(); bgFrame = null; window.__antamBg = null; bg(); }
      // tải lại cả trang lúc 3 giờ sáng (giữ trang nhẹ, nhận bản mới) – chỉ khi đã mở hơn 2 giờ
      if (new Date().getHours() === 3 && Date.now() - pageStart > 7200000) location.reload();
    }, 5000);
  }
  function drawTruc(s) {
    var el = document.getElementById('hop-truc');
    if (!el) return;
    el.classList.remove('ok', 'bad', 'wait', 'ro'); el.classList.add(s.cls);
    el.querySelector('.st').textContent = s.text;
    var b = s.b || {};
    el.querySelector('.info').textContent = (b.dh ? 'Đơn Đóng hàng nhận gần nhất: ' + hm(b.dh) + ' · ' : '') + (b.total ? 'Đã nhận ' + b.total + ' kết quả giao từ lúc mở · ' : '') + 'Mở từ ' + hm(pageStart);
  }
  function showTruc() {
    if (!document.getElementById('hop-truc')) {
      var d = document.createElement('div'); d.id = 'hop-truc'; d.className = 'wait';
      d.innerHTML = '<div class="box"><h1>🔄 Máy trực đồng bộ An Tâm</h1>' +
        '<div class="card"><div class="big"><i></i><span class="st">Đang khởi động…</span></div><small class="info"></small></div>' +
        '<div class="card"><b>Máy này đang tự làm (liên tục, vài giây một lần):</b><ul><li>Nhận đơn web Đóng hàng → lập Phân tuyến kho</li>' +
        '<li>Gửi tuyến, đơn, tài khoản giao hàng sang web Giao hàng trên Google</li><li>Nhận kết quả giao, ảnh, vị trí, hành trình về An Tâm</li></ul></div>' +
        '<div class="card"><b>Để chạy liên tục:</b><ul><li>Giữ tab này mở, không tắt máy; tắt chế độ ngủ của máy (Cài đặt › Nguồn › Không bao giờ ngủ)</li>' +
        '<li>Tài khoản claude.ai trên máy này phải có kết nối Google Drive (tài khoản Google giữ thư mục "Giao hàng An Tâm")</li>' +
        '<li>Lần đầu bấm nút dưới để cho phép dùng Google Drive</li><li>Trang tự khởi động lại khi bị treo và tự tải lại lúc 3 giờ sáng</li></ul></div>' +
        '<button type="button" id="truc-now">↻ Đồng bộ ngay / Cho phép Google Drive</button></div>';
      main.appendChild(d);
      d.querySelector('#truc-now').onclick = function () {
        var w = bgFrame && bgFrame.contentWindow;
        if (w && w.__bgSync) { d.querySelector('.st').textContent = 'Đang đồng bộ…'; w.__bgSync(true).catch(function () {}); }
        else d.querySelector('.st').textContent = 'Phần đồng bộ đang khởi động – bấm lại sau vài giây';
      };
      // giữ màn hình sáng nếu trình duyệt cho phép
      try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () {}); } catch (e) { /* bỏ qua */ }
    }
    startBg();
  }
  function bg() {
    bgStart = Date.now();
    try {
      var f = document.createElement('iframe'); bgFrame = f;
      f.hidden = true; f.title = 'Đồng bộ nền An Tâm'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
      f.style.cssText = 'display:none;width:0;height:0;border:0';
      f.srcdoc = '<!doctype html><html><head><meta charset="utf-8"></head><body>' + hopTpl('hop-kho') +
        '<script>window.claude = parent.hopPlain ? parent.hopPlain(parent.claude) : parent.claude; window.ANTAM_HOP = true; window.ANTAM_BG = true;<\/script>' +
        '<script>(' + hopAppKho.toString() + ')();<\/script></body></html>';
      document.body.appendChild(f);
    } catch (e) { console.warn('đồng bộ nền', e); }
  }
  // thanh phân hệ: trỏ chuột vào mép trái → hiện; rời khỏi thanh → ẩn (máy cảm ứng: bấm nút › để hiện / ẩn)
  var edge = document.getElementById('hop-edge'), hideT = 0;
  function sideOpen(on) { clearTimeout(hideT); document.body.classList.toggle('hop-side-open', on); edge.setAttribute('aria-expanded', on ? 'true' : 'false'); }
  var enterAt = 0;
  edge.onmouseenter = function () { enterAt = Date.now(); sideOpen(true); };
  // máy cảm ứng: chạm cũng phát mouseenter ngay trước click → không đóng lại liền
  edge.onclick = function () { sideOpen(Date.now() - enterAt < 600 || !document.body.classList.contains('hop-side-open')); };
  var tab = document.getElementById('hop-tab');
  tab.onclick = function () { sideOpen(!document.body.classList.contains('hop-side-open')); };
  document.getElementById('hop-back').onclick = function () { sideOpen(false); };
  side.onmouseenter = function () { clearTimeout(hideT); };
  side.onmouseleave = function () { hideT = setTimeout(function () { sideOpen(false); }, 250); };
  side.addEventListener('focusin', function () { sideOpen(true); });
  side.addEventListener('keydown', function (e) { if (e.key === 'Escape') { sideOpen(false); edge.focus(); } });
  // claude.ai: 1 tài khoản An Tâm cho mọi phân hệ, chủ trang chọn phân hệ được vào (như bản Google Apps Script).
  // Tài khoản ở cfg/antam {u: {tên: {label, role, apps, salt, k, pw, at, by} | null}, ep}. Chưa có tài khoản nào: dùng như cũ.
  // Chủ trang claude.ai không cần đăng nhập (vào tất cả); tài khoản 'Chủ trang' quản lý tài khoản như chủ trang.
  function hopTk(btn) {
    var KS = 'antam.tk', D = 'cfg/antam', APPK = ['dh', 'kho', 'giao', 'cc', 'kt', 'quy'];
    var APPN = [['dh', 'Đóng hàng'], ['kho', 'Kho'], ['giao', 'Giao hàng'], ['cc', 'Chấm công'], ['kt', 'Kế toán bán hàng'], ['quy', 'Quỹ tiền mặt']];
    var db = null, owner = false, T = { u: {}, ep: 0 }, me = null, box = null;
    function ls(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(KS) || 'null'); if (v) localStorage.setItem(KS, JSON.stringify(v)); else localStorage.removeItem(KS); } catch (e) { return null; } return null; }
    function clean(n) { return String(n || '').trim().toLowerCase().replace(/\s+/g, ''); }
    function live() { return Object.keys(T.u).filter(function (n) { return T.u[n] && T.u[n].pw; }).sort(); }
    function apps(u) { var o = {}; APPK.forEach(function (k) { var v = (u.apps || {})[k]; if (u.role === 'admin') o[k] = 'ql'; else if (v === 'nv' || v === 'ql' || (k === 'dh' && v === 'dp')) o[k] = v; }); return o; }
    function pub(n, u) { return { id: 'g_' + n, name: n, label: u.label || n, role: u.role === 'admin' ? 'admin' : 'user', apps: apps(u) }; }
    function hex(b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
    async function hash(k, salt, pw) {
      var te = new TextEncoder();
      if (k === 's') { var d = await crypto.subtle.digest('SHA-256', te.encode(salt + '|' + pw)); return btoa(String.fromCharCode.apply(null, new Uint8Array(d))); } // tài khoản chép từ Apps Script
      var key = await crypto.subtle.importKey('raw', te.encode(String(pw)), 'PBKDF2', false, ['deriveBits']);
      return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: te.encode(salt), iterations: 120000, hash: 'SHA-256' }, key, 256));
    }
    function fullApps(role, a) { var o = {}; APPK.forEach(function (k) { o[k] = role === 'admin' ? '' : (apps({ apps: a })[k] || ''); }); return o; }
    async function mk(n, pw, role, label, a) {
      var r = new Uint8Array(12); crypto.getRandomValues(r); var s = hex(r);
      return { label: String(label || n).slice(0, 60), role: role === 'admin' ? 'admin' : 'user', apps: fullApps(role, a), salt: s, k: 'p', pw: await hash('p', s, pw),
        at: new Date().toISOString(), by: me ? me.name : 'chủ trang' };
    }
    function sess(n, u) { ls({ n: n, sig: String(u.pw).slice(0, 16), exp: Date.now() + 30 * 864e5, iat: Date.now() }); }
    function cur() { var s = ls(), u = s && T.u[s.n]; return u && u.pw && s.sig === String(u.pw).slice(0, 16) && s.exp > Date.now() && (s.iat || 0) >= (T.ep || 0) ? pub(s.n, u) : null; }
    function save(patch) { return db.doc(D).update(patch).catch(function (e) { if (e && e.code === 'invalid_argument') return db.doc(D).set(Object.assign({ ep: 0 }, patch)); throw e; }); }
    function isAdm() { return owner || !!(me && me.role === 'admin'); }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function appsText(u) {
      if (u.role === 'admin') return 'Chủ trang (tất cả)';
      var a = apps(u), t = APPN.filter(function (x) { return a[x[0]]; }).map(function (x) { return x[1] + (a[x[0]] === 'ql' ? ' (QL)' : a[x[0]] === 'dp' ? ' (ĐP)' : ''); });
      return t.length ? t.join(', ') : 'Chưa được vào phân hệ nào';
    }
    // thay đổi tài khoản đang dùng (đổi mật khẩu / quyền / bị xóa): mở lại trang
    function check() { if (me && JSON.stringify(cur()) !== JSON.stringify(me)) { if (!cur()) ls(null); location.reload(); } }
    function loginForm(done) {
      var o = document.createElement('div'); o.id = 'hop-login';
      o.innerHTML = '<form autocomplete="on"><b>AN TÂM</b><p>Đăng nhập tài khoản An Tâm</p>' +
        '<label>Tên đăng nhập<input name="username" autocomplete="username" autocapitalize="none" required></label>' +
        '<label>Mật khẩu<input name="password" type="password" autocomplete="current-password" required></label>' +
        '<button type="submit">Đăng nhập</button><div class="err" role="alert"></div>' +
        '<small>Chưa có tài khoản: nhờ chủ trang tạo (thanh phân hệ › Tài khoản đăng nhập).</small></form>';
      document.body.appendChild(o);
      var f = o.querySelector('form'), er = o.querySelector('.err');
      f.username.value = (ls() || {}).last || ''; (f.username.value ? f.password : f.username).focus();
      f.onsubmit = async function (e) {
        e.preventDefault(); er.textContent = 'Đang kiểm tra…';
        try {
          var n = clean(f.username.value), u = T.u[n], pw = f.password.value;
          if (!u || !u.pw || (await hash(u.k || 'p', u.salt, pw)) !== u.pw) { er.textContent = 'Sai tên đăng nhập hoặc mật khẩu'; return; }
          if (u.k !== 'p') { var nu = await mk(n, pw, u.role, u.label, u.apps); nu.by = u.by || ''; sess(n, nu); T.u[n] = nu; u = nu; save({ u: (function (x) { x[n] = nu; return x; })({}) }).catch(function (x) { console.warn('nâng cấp mã băm', x); }); } // nâng cấp mã băm (lỗi: vẫn đăng nhập, lần sau thử lại)
          sess(n, u); o.remove(); done(pub(n, u));
        } catch (x) { er.textContent = 'Không đăng nhập được: ' + ((x && x.message) || x); }
      };
    }
    function out() { ls(me ? { last: me.name } : null); location.reload(); }
    window.antamLogout = function () { out(); };
    function panel() {
      if (!box) {
        box = document.createElement('div'); box.id = 'hop-tk'; box.hidden = true;
        box.innerHTML = '<div class="box"><div class="top"><h2>Tài khoản đăng nhập</h2><button type="button" data-x>Đóng</button></div><p class="me"></p>' +
          '<div class="mine"><h3>Đổi mật khẩu của tôi</h3><div class="row"><input type="password" data-old placeholder="Mật khẩu cũ" autocomplete="current-password">' +
          '<input type="password" data-new placeholder="Mật khẩu mới" autocomplete="new-password"><button type="button" data-pw>Đổi</button></div></div>' +
          '<div class="adm"><h3>Tài khoản trong trang</h3><table><thead><tr><th>Tên đăng nhập</th><th>Tên hiển thị</th><th>Quyền · phân hệ được vào</th><th></th></tr></thead><tbody></tbody></table>' +
          '<h3>Thêm / sửa tài khoản</h3><div class="row"><input data-n placeholder="Tên đăng nhập (không dấu)" autocapitalize="none"><input data-l placeholder="Tên hiển thị">' +
          '<input type="password" data-p placeholder="Mật khẩu (để trống: giữ nguyên)" autocomplete="new-password"><select data-r><option value="user">Nhân viên</option><option value="admin">Chủ trang</option></select>' +
          '<button type="button" class="pri" data-add>Lưu</button></div><p class="hint">Phân hệ được vào (chủ trang vào tất cả; <b>Quản lý</b>: cài đặt, duyệt, phân quyền trong phân hệ):</p><div class="row apps">' +
          APPN.map(function (a) { return '<label>' + a[1] + '<select data-a="' + a[0] + '">' + (a[0] === 'dh' ? [['', 'Không vào'], ['nv', 'Nhập liệu'], ['dp', 'Điều phối'], ['ql', 'Quản lý']] : [['', 'Không vào'], ['nv', 'Nhân viên'], ['ql', 'Quản lý']])
            .map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select></label>'; }).join('') + '</div></div>' +
          '<div class="err" role="status"></div><p><button type="button" data-out>Đăng xuất</button></p></div>';
        document.body.appendChild(box);
        var q = function (s) { return box.querySelector(s); }, msg = function (t) { q('.err').textContent = t; };
        var lock = function () { var ad = q('[data-r]').value === 'admin'; box.querySelectorAll('[data-a]').forEach(function (x) { x.disabled = ad; if (ad) x.value = 'ql'; }); };
        var setApps = function (a) { box.querySelectorAll('[data-a]').forEach(function (x) { x.value = (a || {})[x.dataset.a] || ''; }); lock(); };
        box.setApps = setApps;
        q('[data-r]').onchange = lock;
        q('[data-x]').onclick = function () { box.hidden = true; };
        q('[data-out]').onclick = function () { if (me) return out(); box.hidden = true; loginForm(function () { location.reload(); }); };
        q('[data-pw]').onclick = async function () {
          if (!me) return; var u = T.u[me.name], nw = q('[data-new]').value;
          try {
            if ((await hash(u.k || 'p', u.salt, q('[data-old]').value)) !== u.pw) return msg('Mật khẩu cũ không đúng');
            if (nw.length < 4) return msg('Mật khẩu cần ít nhất 4 ký tự');
            msg('Đang lưu…'); var nu = await mk(me.name, nw, u.role, u.label, u.apps); nu.by = u.by || ''; sess(me.name, nu); T.u[me.name] = nu;
            await save({ u: (function (x) { x[me.name] = nu; return x; })({}) }); q('[data-old]').value = q('[data-new]').value = ''; msg('Đã đổi mật khẩu.');
          } catch (e) { msg('Chưa lưu được: ' + ((e && e.message) || e)); }
        };
        q('[data-add]').onclick = async function () {
          var n = clean(q('[data-n]').value), pw = q('[data-p]').value, role = q('[data-r]').value, label = q('[data-l]').value.trim() || n, old = T.u[n], a = {};
          box.querySelectorAll('[data-a]').forEach(function (x) { if (x.value) a[x.dataset.a] = x.value; });
          if (!/^[a-z0-9._-]{2,30}$/.test(n)) return msg('Tên đăng nhập 2–30 ký tự: chữ không dấu, số, . _ -');
          if ((!old || !old.pw || pw) && pw.length < 4) return msg('Mật khẩu cần ít nhất 4 ký tự');
          if (me && n === me.name) role = me.role === 'admin' ? 'admin' : role;
          try {
            msg('Đang lưu…');
            var nu = old && old.pw && !pw ? { label: label.slice(0, 60), role: role === 'admin' ? 'admin' : 'user', apps: fullApps(role, a), at: new Date().toISOString(), by: me ? me.name : 'chủ trang' } : await mk(n, pw, role, label, a);
            await save({ u: (function (x) { x[n] = nu; return x; })({}) });
            q('[data-n]').value = q('[data-l]').value = q('[data-p]').value = ''; q('[data-r]').value = 'user'; setApps({}); msg('Đã lưu tài khoản ' + n + '.');
          } catch (e) { msg('Chưa lưu được: ' + ((e && e.message) || e)); }
        };
      }
      fill(); box.hidden = false;
    }
    function fill() {
      if (!box) return;
      var q = function (s) { return box.querySelector(s); };
      q('.me').textContent = me ? 'Đang đăng nhập: ' + me.label + ' (' + me.name + ') · ' + appsText(me) : owner ? 'Bạn là chủ trang claude.ai (vào tất cả phân hệ, không cần đăng nhập).' : 'Chưa đăng nhập.';
      q('.mine').hidden = !me; q('.adm').hidden = !isAdm(); q('[data-out]').hidden = !me && !owner; q('[data-out]').textContent = me ? 'Đăng xuất (' + me.name + ')' : 'Đăng nhập bằng tài khoản nhân viên';
      if (!isAdm()) return;
      var tb = q('tbody'); tb.innerHTML = '';
      var all = Object.keys(T.u).filter(function (n) { return T.u[n]; }).sort();
      all.forEach(function (n) {
        var u = T.u[n], tr = document.createElement('tr');
        tr.innerHTML = '<td>' + esc(n) + '</td><td>' + esc(u.label || n) + '</td><td>' + esc(appsText(u)) + (u.pw ? '' : ' · <b>chưa đặt mật khẩu</b> (bấm Sửa)') + '</td><td><button type="button" data-e>Sửa</button> <button type="button" data-d>Xóa</button></td>';
        tr.querySelector('[data-e]').onclick = function () { q('[data-n]').value = n; q('[data-l]').value = u.label || n; q('[data-r]').value = u.role === 'admin' ? 'admin' : 'user'; box.setApps(apps(u)); q('[data-p]').value = ''; q('[data-p]').focus(); };
        tr.querySelector('[data-d]').onclick = function () {
          if (me && n === me.name) { q('.err').textContent = 'Không tự xóa tài khoản đang dùng'; return; }
          if (confirm('Xóa tài khoản ' + n + '?')) save({ u: (function (x) { x[n] = null; return x; })({}) }).catch(function (e) { q('.err').textContent = 'Chưa xóa được: ' + ((e && e.message) || e); });
        };
        tb.appendChild(tr);
      });
      if (!all.length) tb.innerHTML = '<tr><td colspan="4">Chưa có tài khoản – trang đang dùng như cũ (mỗi phân hệ đăng nhập riêng). Tạo tài khoản đầu tiên ở dưới.</td></tr>';
    }
    return (async function () {
      if (!window.claude || !window.claude.use) return null;
      db = await window.claude.use('db'); if (!db) return null;
      try { var us = await window.claude.use('user'); owner = !!(us && await us.isOwner()); } catch (e) { owner = false; }
      await new Promise(function (ok) {
        var got = false;
        db.doc(D).onSnapshot(function (sn) {
          var d = (sn.exists && sn.data()) || {}; T = { u: d.u || {}, ep: d.ep || 0 };
          if (!got) { got = true; ok(); } else { check(); fill(); }
        }, function (e) { console.warn('tài khoản An Tâm', e); if (!got) { got = true; ok(); } });
      });
      me = cur(); if (!me && ls() && ls().n) ls({ last: ls().n });
      if (me || owner || live().length) { btn.hidden = false; btn.onclick = function () { sideOpen(false); panel(); }; }
      if (me || owner || !live().length) return me;
      return new Promise(function (ok) { loginForm(function (a) { me = a; btn.hidden = false; btn.onclick = function () { sideOpen(false); panel(); }; ok(a); }); });
    })();
  }
  // tài khoản đăng nhập của trang: bản Google Apps Script (máy chủ) hoặc claude.ai (cfg/antam)
  var gasTk = document.getElementById('hop-gas-tk');
  function startShell() {
  if (ACC) {
    Array.prototype.forEach.call(document.querySelectorAll('#hop-side [data-app], #hop-pick [data-app]'), function (b) { if (!allowed(b.dataset.app)) b.hidden = true; });
    // nhóm không còn phân hệ nào: ẩn tiêu đề nhóm
    Array.prototype.forEach.call(side.querySelectorAll('.grp'), function (g) {
      var n = g.nextElementSibling, any = false;
      while (n && !n.classList.contains('grp')) { if (n.dataset.app && !n.hidden) any = true; n = n.nextElementSibling; }
      if (!any && g.textContent.indexOf('Hệ thống') < 0) g.hidden = true;
    });
    Array.prototype.forEach.call(pick.querySelectorAll('section'), function (sc) { if (!sc.querySelector('[data-app]:not([hidden])')) sc.hidden = true; });
    if (!Object.keys(ACC.apps || {}).length) {
      var w = pick.querySelector('.wrap'), msg = document.createElement('p');
      msg.className = 'hint'; msg.textContent = 'Tài khoản ' + (ACC.label || ACC.name) + ' chưa được vào phân hệ nào – nhờ chủ trang mở quyền (thanh bên › Tài khoản đăng nhập).';
      if (w) w.insertBefore(msg, w.firstChild);
    }
  }
  Array.prototype.forEach.call(document.querySelectorAll('#hop-side [data-app], #hop-pick [data-app]'), function (b) { b.onclick = function () { open(b.dataset.app); sideOpen(false); }; });
  document.body.classList.add('hop-on'); shell.hidden = false;
  open(get() || 'home');
  }
  if (window.ANTAM_GAS) {
    try { if (parent.antamGas) { gasTk.hidden = false; gasTk.onclick = function () { sideOpen(false); parent.antamGas.accounts(); }; } } catch (e) { /* bỏ qua */ }
    startShell();
  } else hopTk(gasTk).then(function (a) { ACC = a && a.apps ? a : null; startShell(); }, function (e) { console.warn('tài khoản An Tâm', e); startShell(); });
  // ảnh giao hàng cũ (kho ảnh trang claude.ai, mã "a:<mã>") đã chép thành tệp antam-anh-cu-*.json trong thư mục Apps Script:
  // máy của chủ trang tự nhập 1 lần vào dữ liệu An Tâm (kho/TP/anh/c<mã>), các trang tự đọc ảnh theo mã cũ
  var ANH_CU = ['1ZlJQfxb2HdVHJVXlCTQr81gHyCQQpUxk', '1EbU8guW7SlFxV9UFHoZl9Go45FBjhKqd', '1tUIMVCNBNs9xMV6_qz1QeZ01OimZ6uSF', '1BS7U-gK9UDlg5KkyQIsh5pWrTWWvEBHt', '11yL7hlnMHvNsS01P3jWsj5f7-yGUtBWQ'];
  function anhCu() {
    if (!window.ANTAM_GAS || !ACC || ACC.role !== 'admin' || !window.claude) return;
    var db, mcp, n = 0;
    Promise.all([window.claude.use('db'), window.claude.use('mcp')]).then(function (x) {
      db = x[0]; mcp = x[1]; if (!db || !mcp) return;
      return db.doc('config/anhcu').get().then(function (s) {
        var done = ((s.exists && s.data()) || {}).done || [];
        return ANH_CU.filter(function (f) { return done.indexOf(f) < 0; }).reduce(function (p, f) {
          return p.then(function () {
            return mcp.callTool('Google Drive', 'download_file_content', { fileId: f }).then(function (r) {
              var m = JSON.parse(atob(String((r && r.payload && r.payload.content) || ''))) || {};
              return Object.keys(m).reduce(function (q, k) {
                return q.then(function () {
                  if (!/^c[0-9a-f]{32}$/.test(k) || !/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(String(m[k]))) return;
                  n++; return db.doc('kho/TP/anh/' + k).set({ data: m[k], at: new Date().toISOString(), from: 'claude.ai' });
                });
              }, Promise.resolve());
            }).then(function () { done.push(f); return db.doc('config/anhcu').set({ done: done, at: new Date().toISOString(), n: n }); });
          });
        }, Promise.resolve());
      });
    }).then(function () { if (n) console.log('Đã chép ' + n + ' ảnh giao hàng cũ vào An Tâm'); }, function (e) { console.warn('chép ảnh cũ', e); });
  }
  setTimeout(anhCu, 15000);
  // có bản An Tâm mới (tệp an-tam-page.html mới trên Drive): báo để tải lại – máy để mở lâu không chạy mã cũ mãi
  var banN = 0, banBao = false;
  function banMoi() {
    var run = null;
    try { run = window.ANTAM_GAS && parent.google && parent.google.script && parent.google.script.run; } catch (e) { run = null; }
    if (!run || banBao) return;
    run.withSuccessHandler(function (r) {
      var n = (r && r.n) || 0;
      if (!n) return;
      if (!banN) { banN = n; return; }
      if (n === banN || banBao) return;
      banBao = true;
      var b = document.createElement('div');
      b.id = 'ban-moi';
      b.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99999;background:#1d4ed8;color:#fff;padding:10px 14px;border-radius:10px;box-shadow:0 4px 16px rgba(0,0,0,.3);font:600 15px system-ui,sans-serif;display:flex;gap:10px;align-items:center;max-width:calc(100vw - 32px)';
      b.innerHTML = '<span>Có bản An Tâm mới – lưu việc đang làm rồi tải lại</span><button type="button" style="font:inherit;padding:6px 12px;border:0;border-radius:8px;background:#fff;color:#1d4ed8;cursor:pointer">Tải lại</button>';
      b.querySelector('button').onclick = function () { try { parent.location.reload(); } catch (e) { location.reload(); } };
      document.body.appendChild(b);
    }).withFailureHandler(function () {}).page(0, 1);
  }
  setTimeout(banMoi, 3000);
  setInterval(banMoi, 5 * 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) banMoi(); });

  // CỨU DỮ LIỆU CHƯA LƯU: máy chủ từng từ chối ghi (lỗi Google Sheets) nhưng bản trên máy vẫn giữ → người lập tưởng đã lưu,
  // máy khác không thấy. Mỗi máy (1 lần / ngày, hoặc bấm tay) so bản sao trên máy với máy chủ:
  //  - tài liệu có trên máy mà máy chủ không có → gửi lên;
  //  - phiếu kho (kho/<kho>/days/<ngày>) máy chủ thiếu phiếu nào → thêm đúng phiếu đó (không sửa phiếu đã có).
  // Không ghi đè tài liệu máy chủ đang có; máy chủ vẫn từ chối thì hiện nguyên văn lý do.
  var CUU_BO = /^(config|nvpub|khoout|dhdone|giaoout|meta|notice|cfg)\/|^apps\/[a-z]+\/(auth|errlog)\/|^(kho\/TP\/anh|giaoanh|kho\/TP\/hanhtrinh|log|errlog)\//;
  var cuuChay = false;
  function cuuBao(html, mau) {
    var b = document.getElementById('cuu-bao');
    if (!b) {
      b = document.createElement('div'); b.id = 'cuu-bao';
      b.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:99999;color:#fff;padding:10px 14px;border-radius:10px;box-shadow:0 4px 16px rgba(0,0,0,.3);font:600 14px system-ui,sans-serif;max-width:calc(100vw - 32px);display:flex;gap:10px;align-items:flex-start';
      document.body.appendChild(b);
    }
    b.style.background = mau || '#166534';
    b.innerHTML = '<div style="flex:1">' + html + '</div><button type="button" style="font:inherit;border:0;background:transparent;color:#fff;cursor:pointer">✕</button>';
    b.querySelector('button').onclick = function () { b.remove(); };
  }
  function cuuGoi(fn) {
    var args = Array.prototype.slice.call(arguments, 1);
    return new Promise(function (ok, no) {
      var r = parent.google.script.run.withSuccessHandler(ok).withFailureHandler(function (e) { no(new Error((e && e.message) || String(e))); });
      r[fn].apply(r, args);
    });
  }
  function cuuMay() {
    return new Promise(function (ok) {
      try {
        var rq = indexedDB.open('antam-gas', 1);
        rq.onupgradeneeded = function () { rq.result.createObjectStore('c'); };
        rq.onerror = function () { ok(null); };
        rq.onsuccess = function () {
          try { var g = rq.result.transaction('c', 'readonly').objectStore('c').get('data'); g.onsuccess = function () { ok(g.result || null); }; g.onerror = function () { ok(null); }; }
          catch (e) { ok(null); }
        };
      } catch (e) { ok(null); }
    });
  }
  function cuuDuLieu(tay, ky) {
    var run = null, tok = '';
    try { run = window.ANTAM_GAS && parent.google && parent.google.script && parent.google.script.run; tok = localStorage.getItem('antam.gas.token') || ''; } catch (e) { run = null; }
    if (!run || !tok || cuuChay) return Promise.resolve();
    var hom = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
    // lượt định kỳ (15 phút): chỉ so phiếu kho; lượt lúc mở / F5 trang: so mọi dữ liệu
    cuuChay = true;
    if (tay) cuuBao('Đang so dữ liệu trên máy với máy chủ…', '#1d4ed8');
    var may, chu = {};
    return cuuMay().then(function (c) {
      may = (c && c.docs) || {};
      var tu = 0;
      function phan() {
        return cuuGoi('boot', tok, tu).then(function (s) {
          var r = JSON.parse(s); Object.keys(r.docs || {}).forEach(function (k) { chu[k] = r.docs[k]; });
          if (r.next) { tu = r.next; return phan(); }
        });
      }
      return phan();
    }).then(function () {
      var ops = [], phieu = 0, tl = [];
      Object.keys(may).forEach(function (p) {
        var v = may[p];
        if (!v || CUU_BO.test(p) || (ky && !/^kho\/[A-Z]+\/days\//.test(p))) return;
        if (!(p in chu)) { ops.push(['set', p, v]); tl.push(p); if (/^kho\/[A-Z]+\/days\//.test(p)) phieu += Object.keys(v.v || {}).length; return; }
        var m = /^kho\/[A-Z]+\/days\//.test(p) && v.v && chu[p] && chu[p].v ? chu[p].v : null;
        if (!m) return;
        var them = {};
        Object.keys(v.v).forEach(function (id) { if (v.v[id] && !(id in m)) { them[id] = v.v[id]; phieu++; } });
        if (Object.keys(them).length) { ops.push(['update', p, { v: them }]); tl.push(p); }
      });
      if (!ops.length) {
        try { localStorage.setItem('antam.cuu.ngay', hom); } catch (e) { /* bỏ qua */ }
        if (tay) cuuBao('✓ Máy này không còn dữ liệu nào chưa lưu lên máy chủ.'); return; }
      var loi = [], xong = 0, i = 0;
      function lo() {
        if (i >= ops.length) return Promise.resolve();
        var b = ops.slice(i, i + 20); i += 20;
        return cuuGoi('write', tok, JSON.stringify(b)).then(function (s) {
          var r = JSON.parse(s);
          b.forEach(function (o, k) { var x = (r.res || [])[k] || {}; if (x.err) loi.push(o[1] + ': ' + x.err); else xong++; });
          return lo();
        });
      }
      return lo().then(function () {
        var esc = function (t) { return String(t).replace(/[<&>]/g, function (c) { return { '<': '&lt;', '&': '&amp;', '>': '&gt;' }[c]; }); };
        console.log('Cứu dữ liệu chưa lưu', { gui: tl, loi: loi });
        if (!loi.length && !ky) { try { localStorage.setItem('antam.cuu.ngay', hom); } catch (e) { /* bỏ qua */ } }
        if (loi.length) cuuBao('⚠ Máy chủ vẫn từ chối ' + loi.length + ' mục dữ liệu chưa lưu trên máy này (đừng tắt / xóa dữ liệu trình duyệt máy này). Lý do: ' + esc(loi.slice(0, 3).join(' | ')), '#b91c1c');
        else cuuBao('✓ Đã gửi lên máy chủ ' + xong + ' mục dữ liệu trước đây chưa lưu được' + (phieu ? ' (gồm ' + phieu + ' phiếu kho)' : '') + ' – các máy khác sẽ thấy ngay.');
      });
    }).catch(function (e) {
      console.warn('cứu dữ liệu', e);
      if (tay) cuuBao('⚠ Chưa so được với máy chủ: ' + String(e && e.message || e).replace(/[<&]/g, '') + ' – thử lại sau.', '#b91c1c');
    }).then(function () { cuuChay = false; });
  }
  window.antamCuuDuLieu = function () { return cuuDuLieu(true); };
  // chuyển về An Tâm claude.ai: máy chủ trang xuất 1 lần toàn bộ dữ liệu (trừ ảnh / nhật ký) ra Drive: antam-ve-claude-*.json
  function xuatClaude() {
    var tok = '';
    try { tok = localStorage.getItem('antam.gas.token') || ''; if (localStorage.getItem('antam.xuatclaude') === '1') return; } catch (e) { return; }
    if (!window.ANTAM_GAS || !ACC || ACC.role !== 'admin' || !tok || !window.claude) return;
    var docs = {}, tu = 0, mcp = null, stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/[-:T]/g, '');
    function phan() {
      return cuuGoi('boot', tok, tu).then(function (s) {
        var r = JSON.parse(s); Object.keys(r.docs || {}).forEach(function (k) { docs[k] = r.docs[k]; });
        if (r.next) { tu = r.next; return phan(); }
      });
    }
    window.claude.use('mcp').then(function (m) { mcp = m; if (!mcp) throw new Error('không dùng được Drive'); return phan(); })
      .then(function () {
        var keys = Object.keys(docs), part = {}, size = 0, n = 0, jobs = [];
        keys.forEach(function (k, i) {
          var j = JSON.stringify(docs[k]); part[k] = docs[k]; size += j.length;
          if (size > 4e6 || i === keys.length - 1) { jobs.push(JSON.stringify(part)); part = {}; size = 0; }
        });
        return jobs.reduce(function (pr, txt) {
          return pr.then(function () {
            return mcp.callTool('Google Drive', 'create_file', { title: 'antam-ve-claude-' + stamp + '-' + (n++) + '.json', parentId: '1FykNngJglz6Sl4Suvc25EI_ZfF-_dx_j', textContent: txt, contentMimeType: 'application/json', disableConversionToGoogleType: true });
          });
        }, Promise.resolve()).then(function () {
          try { localStorage.setItem('antam.xuatclaude', '1'); } catch (e) { /* bỏ qua */ }
          cuuBao('✓ Đã xuất ' + keys.length + ' mục dữ liệu An Tâm ra Drive (' + n + ' tệp antam-ve-claude) để chuyển về claude.ai.');
        });
      }).catch(function (e) { console.warn('xuất về claude', e); });
  }
  setTimeout(xuatClaude, 8000);
  setTimeout(function () { cuuDuLieu(false); }, 20000);
  // mỗi 15 phút: phiếu kho lập trên máy này mà máy chủ chưa có (mất mạng / máy chủ bận) → tự gửi lại
  setInterval(function () { cuuDuLieu(false, true); }, 15 * 60000);
})();
