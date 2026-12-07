#!/usr/bin/env python3
"""Ghép giao diện (static/) + online/backend.js thành trang HTML cho bản online trên claude.ai.

    python online/build.py                        -> online/kho-antam.html      (web chính, dữ liệu dùng chung)
    python online/build.py --giao                 -> online/giao-hang-antam.html (web Giao hàng An Tâm: trang riêng cho
                                                     người giao + quản lý phân tuyến, dữ liệu riêng, không có phần kho)
    python online/build.py --hop                  -> online/an-tam.html         (trang gộp An Tâm: Đóng hàng + Kho + Giao hàng
                                                     chung 1 kho dữ liệu – đăng lên trang Kho An Tâm)
    python online/build.py --gas                  -> giao-gas/giao.html + giao-gas/Giao-Hang-An-Tam.gs (trang Giao hàng chạy bằng
                                                     Google Apps Script: người giao không cần tài khoản claude.ai)
    python online/build.py --view du-lieu.json    -> online/kho-antam-xem.html  (trang xem công khai, chỉ xem,
                                                     chứa sẵn số liệu – KHÔNG commit file này)
`du-lieu.json` là file "Tải dữ liệu" ở mục Cài đặt & dữ liệu của web chính.
"""
import base64
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SHEETJS = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"
MAIN_TITLE = "Kho An Tâm"
MAIN_DESC = "Web làm việc nội bộ kho Thành phẩm - Hàng hóa và Nguyên vật liệu"
VIEW_TITLE = "Sổ Kho An Tâm"
VIEW_DESC = "Trang xem công khai số liệu kho Thành phẩm - Hàng hóa và Nguyên vật liệu (chỉ xem)"
GIAO_TITLE = "Giao hàng An Tâm"
GIAO_DESC = "Web giao hàng: mỗi người giao 1 nick xem tuyến của mình, báo đã giao kèm ảnh và vị trí; quản lý phân tuyến"
# Link trang Giao hàng An Tâm trên claude.ai: web kho online ẩn Phân tuyến / Tài khoản giao hàng và trỏ sang đó
GIAO_URL = "https://claude.ai/artifact/6bVzsWLxPdkdCKF687Bnky"


def read(*p):
    with open(os.path.join(*p), encoding="utf-8") as f:
        return f.read()


def parts():
    index = read(ROOT, "static", "index.html")
    markup = re.search(r"<body>(.*?)<script src=\"app.js\"></script>", index, re.S).group(1).strip()
    css = read(ROOT, "static", "style.css")
    backend = read(HERE, "backend.js")
    app = read(ROOT, "static", "app.js")
    # web giao hàng chạy ngay trong trang (dùng chung dữ liệu): CSS nối sau, JS đặt trước app.js
    css += "\n" + read(ROOT, "static", "giao-hang.css")
    app = read(ROOT, "static", "giao-hang.js") + "\n" + app
    for name, code, tag in (("backend.js", backend, "</script"), ("app.js", app, "</script"), ("style.css", css, "</style")):
        if tag in code.lower():
            raise SystemExit("%s chứa %s – không nhúng được" % (name, tag))
    return markup, css, backend, app


def build_main(giao=False):
    markup, css, backend, app = parts()
    if giao:
        title, desc, boot = GIAO_TITLE, GIAO_DESC, "window.ANTAM_GIAO_APP=true;"
    else:
        title, desc, boot = MAIN_TITLE, MAIN_DESC, ("window.ANTAM_GIAO_URL=%s;" % json.dumps(GIAO_URL)) if "__" not in GIAO_URL else ""
    return "\n".join([
        "<title>%s</title>" % title,
        '<meta name="description" content="%s">' % desc,
        '<style id="app-style">%s</style>' % css,
        markup,
        '<script id="antam-boot">%s</script>' % boot,
        '<script src="%s"></script>' % SHEETJS,
        '<script id="antam-backend">%s</script>' % backend,
        '<script id="antam-app">%s</script>' % app,
    ])


def build_view(snapshot_path):
    markup, css, backend, app = parts()
    with open(snapshot_path, encoding="utf-8") as f:
        snap = json.load(f)
    if snap.get("format") != "kho-antam-backup":
        raise SystemExit("File số liệu không đúng định dạng kho-antam-backup")
    snap_text = json.dumps(snap, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    boot = "window.ANTAM_VIEW=true;window.ANTAM_TITLE=%s;window.ANTAM_DESC=%s;window.ANTAM_SHEETJS=%s;window.ANTAM_MARKUP=%s;" % (
        json.dumps(VIEW_TITLE, ensure_ascii=False), json.dumps(VIEW_DESC, ensure_ascii=False), json.dumps(SHEETJS),
        json.dumps(markup, ensure_ascii=False).replace("</", "<\\/"))
    # Cùng thứ tự với viewPageSource() trong app.js (trang tự đăng lại chính nó theo đúng khung này)
    return "\n".join([
        "<title>%s</title>" % VIEW_TITLE,
        '<meta name="description" content="%s">' % VIEW_DESC,
        '<style id="app-style">%s</style>' % css,
        markup,
        '<script type="application/json" id="antam-snapshot">%s</script>' % snap_text,
        '<script id="antam-boot">%s</script>' % boot,
        '<script src="%s"></script>' % SHEETJS,
        '<script id="antam-backend">%s</script>' % backend,
        '<script id="antam-app">%s</script>' % app,
    ])


HOP_TITLE = "An Tâm"
HOP_DESC = "Phần mềm An Tâm: Đóng hàng · Kế toán bán hàng · Kho – Kho vận · Giao hàng · Quỹ tiền mặt – một trang, chung một kho dữ liệu"
HOP_CSS = """
:root { --hp-bg: #eef2f7; --hp-panel: #ffffff; --hp-ink: #1b2430; --hp-muted: #5b6676; --hp-line: #d6dde8; --hp-brand: #0b62c4; --hp-brand-soft: #e6f0fb; --hp-bar: #0b62c4; --hp-bar-ink: #ffffff; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --hp-bg: #10151c; --hp-panel: #18202a; --hp-ink: #e4e9f0; --hp-muted: #9aa6b5; --hp-line: #2a3442; --hp-brand: #5aa2f0; --hp-brand-soft: #1a2c42; --hp-bar: #123a66; --hp-bar-ink: #ffffff; } }
:root[data-theme="dark"] { --hp-bg: #10151c; --hp-panel: #18202a; --hp-ink: #e4e9f0; --hp-muted: #9aa6b5; --hp-line: #2a3442; --hp-brand: #5aa2f0; --hp-brand-soft: #1a2c42; --hp-bar: #123a66; --hp-bar-ink: #ffffff; }
body.hop-picking { margin: 0; background: var(--hp-bg); color: var(--hp-ink); }
#hop-pick { min-height: 100vh; font: 15px/1.45 "Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
#hop-pick .bar { background: var(--hp-bar); color: var(--hp-bar-ink); display: flex; align-items: center; gap: 12px; padding: 10px max(16px, env(safe-area-inset-left, 0px)); box-shadow: 0 1px 4px rgba(0,0,0,.18); }
#hop-pick .bar b { font-size: 19px; letter-spacing: .06em; }
#hop-pick .bar span { opacity: .85; font-size: 13.5px; }
#hop-pick .wrap { max-width: 1080px; margin: 0 auto; padding: 18px 16px 40px; display: grid; gap: 18px; }
#hop-pick .hint { margin: 0; color: var(--hp-muted); font-size: 14px; }
#hop-pick section { background: var(--hp-panel); border: 1px solid var(--hp-line); border-radius: 6px; }
#hop-pick h2 { margin: 0; padding: 9px 14px; font-size: 13px; text-transform: uppercase; letter-spacing: .05em; color: var(--hp-brand); border-bottom: 1px solid var(--hp-line); }
#hop-pick section { overflow: hidden; }
#hop-pick .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(230px, 100%), 1fr)); }
#hop-pick button { display: grid; grid-template-columns: 44px 1fr; gap: 2px 12px; align-items: center; text-align: left; font: inherit; color: inherit;
  background: var(--hp-panel); border: 0; box-shadow: 1px 0 var(--hp-line), 0 1px var(--hp-line); padding: 14px; cursor: pointer; min-width: 0; }
#hop-pick button:hover, #hop-pick button:focus-visible { background: var(--hp-brand-soft); outline: 2px solid var(--hp-brand); outline-offset: -2px; }
#hop-pick button i { grid-row: span 2; font-style: normal; font-size: 22px; width: 44px; height: 44px; display: grid; place-items: center; border-radius: 8px; background: var(--hp-brand-soft); }
#hop-pick button b { font-size: 15.5px; color: var(--hp-brand); }
#hop-pick button span { color: var(--hp-muted); font-size: 13px; }
#hop-switch { position: fixed; left: calc(10px + env(safe-area-inset-left, 0px)); bottom: calc(10px + env(safe-area-inset-bottom, 0px)); z-index: 70;
  font: 600 13px/1 system-ui, sans-serif; padding: 7px 11px; border-radius: 999px; border: 1px solid var(--hp-line); background: var(--hp-panel); color: var(--hp-muted);
  opacity: .82; cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,.12); }
#hop-switch:hover { opacity: 1; color: var(--hp-ink); }
#hop-bg { cursor: pointer; position: fixed; right: calc(10px + env(safe-area-inset-right, 0px)); bottom: calc(10px + env(safe-area-inset-bottom, 0px)); z-index: 70;
  font: 600 12px/1 system-ui, sans-serif; padding: 6px 10px; border-radius: 999px; border: 1px solid var(--hp-line); background: var(--hp-panel); color: var(--hp-muted); opacity: .85; }
#hop-bg i { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 6px; background: #9aa9a1; font-style: normal; }
#hop-bg.ok i { background: #12a150; } #hop-bg.ro { opacity: .55; } #hop-bg.bad i { background: #d92d20; } #hop-bg.wait i { background: #f5a524; }
#hop-truc { min-height: 100vh; display: grid; place-items: center; padding: 24px 16px; background: var(--hp-bg); color: var(--hp-ink); font: 17px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
#hop-truc .box { width: min(620px, 100%); display: grid; gap: 14px; }
#hop-truc h1 { margin: 0; font-size: 26px; }
#hop-truc .big { font-size: 22px; font-weight: 700; display: flex; align-items: center; gap: 10px; }
#hop-truc .big i { width: 18px; height: 18px; border-radius: 50%; background: #9aa9a1; }
#hop-truc.ok .big i { background: #12a150; } #hop-truc.bad .big i { background: #d92d20; } #hop-truc.wait .big i { background: #f5a524; }
#hop-truc .card { background: var(--hp-panel); border: 1px solid var(--hp-line); border-radius: 14px; padding: 14px 16px; }
#hop-truc ul { margin: 6px 0 0; padding-left: 20px; color: var(--hp-muted); font-size: 15px; }
#hop-truc button { font: inherit; font-weight: 600; padding: 10px 16px; border-radius: 10px; border: 1px solid var(--hp-brand); background: var(--hp-brand); color: #fff; cursor: pointer; justify-self: start; }
#hop-truc small { color: var(--hp-muted); }
"""
HOP_PICK = """<div id="hop-pick" hidden>
  <header class="bar"><b>AN TÂM</b><span>Phần mềm quản lý</span></header>
  <main class="wrap">
    <p class="hint">Chọn phân hệ làm việc (máy này sẽ nhớ, lần sau vào thẳng; bấm ⌂ Trang chính để quay lại).</p>
    <section><h2>Bán hàng</h2><div class="grid">
      <button type="button" data-app="dh"><i>📦</i><b>Đóng hàng</b><span>Đơn hàng ngày, tuyến, định mức đóng hàng</span></button>
      <button type="button" data-app="kt"><i>🧾</i><b>Kế toán bán hàng</b><span>Doanh thu, công nợ, hóa đơn bán hàng</span></button>
    </div></section>
    <section><h2>Kho – Giao vận</h2><div class="grid">
      <button type="button" data-app="kho"><i>🏭</i><b>Kho – Kho vận</b><span>Phiếu nhập – xuất, tồn kho, phân tuyến; Kho vận: tổng hợp tuyến, kết quả giao</span></button>
      <button type="button" data-app="giao"><i>🚚</i><b>Giao hàng</b><span>Người giao: tuyến của mình, báo đã giao kèm ảnh</span></button>
    </div></section>
    <section><h2>Tài chính</h2><div class="grid">
      <button type="button" data-app="quy"><i>💵</i><b>Quỹ tiền mặt</b><span>Phiếu thu – chi, sổ quỹ, kiểm quỹ</span></button>
    </div></section>
    <section><h2>Hệ thống</h2><div class="grid">
      <button type="button" data-app="truc"><i>🔄</i><b>Máy trực đồng bộ</b><span>1 máy luôn mở: tự chuyển đơn Đóng hàng → Kho → Giao hàng Google</span></button>
    </div></section>
  </main>
</div>
<button type="button" id="hop-switch" hidden title="Về trang chính An Tâm (chọn phân hệ khác)">⌂ Trang chính</button>"""
HOP_CLAUDE = r"""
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
"""
HOP_JS = r"""
// Trang gộp: mỗi lần mở chỉ chạy 1 web (Đóng hàng hoặc Kho; Giao hàng = web Kho ở chế độ người giao) – các web dùng chung kho dữ liệu
(function () {
  var KEY = 'antam.app', pick = document.getElementById('hop-pick'), sw = document.getElementById('hop-switch');
  var APPS = { dh: ['Đóng hàng An Tâm', 'hop-dh', hopAppDh], kho: ['Kho An Tâm', 'hop-kho', hopAppKho], giao: ['Giao hàng An Tâm', 'hop-kho', hopAppKho], cc: ['Chấm công An Tâm', 'hop-cc', hopAppCc],
    kt: ['Kế toán bán hàng An Tâm', 'hop-kt', hopApp_kt], quy: ['Quỹ tiền mặt An Tâm', 'hop-quy', hopApp_quy], kv: ['Kho vận An Tâm', 'hop-kv', hopApp_kv] };
  function get() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function put(v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) { /* trình duyệt chặn lưu */ } }
  function start(k) {
    var a = APPS[k];
    try {
      var m = JSON.parse(localStorage.getItem('mode') || 'null');
      if (k === 'giao' && m !== 'giao') localStorage.setItem('mode', JSON.stringify('giao'));
      if (k === 'kho' && m === 'giao') localStorage.setItem('mode', JSON.stringify(''));
    } catch (e) { /* bỏ qua */ }
    pick.remove(); document.body.classList.remove('hop-picking');
    document.body.appendChild(document.getElementById(a[1]).content.cloneNode(true));
    document.title = a[0];
    a[2]();
    if (k === 'dh' || k === 'cc') { setTimeout(bg, 6000); bgWatch(k); }
    // nút đổi bộ phận: web Kho thêm vào cuối menu trái, web Đóng hàng thêm vào hàng mục, Giao hàng để nút nổi nhỏ ở góc
    setTimeout(function () {
      var nav = k === 'kho' && document.getElementById('nav'), tabs = k === 'dh' && document.getElementById('tabs');
      if (nav) {
        var v = document.createElement('a'); v.href = '#'; v.textContent = '🚛 Kho vận'; v.onclick = function (e) { e.preventDefault(); put('kv'); location.reload(); }; nav.appendChild(v);
        var l = document.createElement('a'); l.href = '#'; l.textContent = '⌂ Trang chính'; l.onclick = function (e) { e.preventDefault(); sw.onclick(); }; nav.appendChild(l);
      }
      else if (k === 'kv') { sw.textContent = '← Kho'; sw.title = 'Về Kho'; sw.onclick = function () { put('kho'); location.reload(); }; sw.hidden = false; }
      else if (tabs) { var t = document.createElement('button'); t.type = 'button'; t.textContent = '⌂ Trang chính'; t.title = sw.title; t.onclick = function () { sw.onclick(); }; tabs.appendChild(t); }
      else sw.hidden = false;
    }, 300);
  }
  // Đóng hàng / Chấm công: chạy ẩn web Kho trong khung ẩn (dùng chung claude của trang) để tự nhận đơn Đóng hàng → phân tuyến
  // và đồng bộ với Giao hàng trên Google liên tục, không cần mở web Kho
  var bgFrame = null, bgStart = 0, pageStart = Date.now();
  function hm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function bgState() {
    var b = window.__antamBg || null, now = Date.now();
    if (!b || !b.alive) return { cls: 'wait', text: now - bgStart < 90000 ? 'Đang khởi động đồng bộ…' : 'Đồng bộ chưa chạy', b: b };
    if (b.ro) return { cls: 'ro', text: 'Máy chỉ xem – không đồng bộ', b: b };
    if (now - b.alive > 120000) return { cls: 'bad', text: 'Đồng bộ bị treo – đang khởi động lại', b: b };
    if (b.err) return { cls: b.wait ? 'wait' : 'bad', text: b.err, b: b };
    return { cls: 'ok', text: b.at ? 'Đồng bộ lúc ' + hm(b.at) : 'Đang đồng bộ…', b: b };
  }
  // đèn báo nhỏ góc dưới phải (Đóng hàng / Chấm công) hoặc màn hình Máy trực
  function bgWatch(k) {
    var dot = null;
    if (k !== 'truc') {
      dot = document.createElement('button'); dot.type = 'button'; dot.id = 'hop-bg'; dot.innerHTML = '<i></i><span></span>'; document.body.appendChild(dot);
      // bấm đèn: đồng bộ ngay (lần đầu claude.ai hỏi cho phép dùng Google Drive)
      dot.onclick = function () { var w = bgFrame && bgFrame.contentWindow; if (w && w.__bgSync) { dot.lastChild.textContent = 'Đang đồng bộ…'; w.__bgSync(true).catch(function () {}); } };
    }
    setInterval(function () {
      var s = bgState();
      if (dot) { dot.className = s.cls; dot.lastChild.textContent = s.cls === 'ok' || s.cls === 'ro' ? s.text : (s.cls === 'bad' ? '⚠ ' : '') + (s.text.length > 60 ? s.text.slice(0, 58) + '…' : s.text) + ' – bấm để đồng bộ'; dot.title = s.text + ' (bấm để đồng bộ ngay)'; }
      if (k === 'truc') drawTruc(s);
      // treo quá 2 phút (hoặc khung ẩn chưa chạy sau 3 phút): tạo lại khung đồng bộ
      if (bgFrame && ((s.b && s.b.alive && Date.now() - s.b.alive > 120000) || (!s.b && Date.now() - bgStart > 180000))) { bgFrame.remove(); window.__antamBg = null; bg(); }
      // tải lại cả trang lúc 3 giờ sáng (giữ trang nhẹ, nhận bản mới) – chỉ khi đã mở hơn 2 giờ
      var h = new Date().getHours();
      if (h === 3 && Date.now() - pageStart > 7200000) location.reload();
    }, 5000);
  }
  function drawTruc(s) {
    var el = document.getElementById('hop-truc');
    if (!el) return;
    el.className = s.cls;
    el.querySelector('.st').textContent = s.text;
    var b = s.b || {};
    el.querySelector('.info').textContent = (b.dh ? 'Đơn Đóng hàng nhận gần nhất: ' + hm(b.dh) + ' · ' : '') + (b.total ? 'Đã nhận ' + b.total + ' kết quả giao từ lúc mở · ' : '') + 'Mở từ ' + hm(pageStart);
  }
  function startTruc() {
    pick.remove(); document.body.classList.remove('hop-picking');
    document.title = 'Máy trực đồng bộ An Tâm';
    var d = document.createElement('div'); d.id = 'hop-truc'; d.className = 'wait';
    d.innerHTML = '<div class="box"><h1>🔄 Máy trực đồng bộ An Tâm</h1>' +
      '<div class="card"><div class="big"><i></i><span class="st">Đang khởi động…</span></div><small class="info"></small></div>' +
      '<div class="card"><b>Máy này đang tự làm (mỗi 20 giây):</b><ul><li>Nhận đơn web Đóng hàng → lập Phân tuyến kho</li>' +
      '<li>Gửi tuyến, đơn, tài khoản giao hàng sang web Giao hàng trên Google</li><li>Nhận kết quả giao, ảnh, vị trí, hành trình về An Tâm</li></ul></div>' +
      '<div class="card"><b>Để chạy liên tục:</b><ul><li>Giữ tab này mở, không tắt máy; tắt chế độ ngủ của máy (Cài đặt › Nguồn › Không bao giờ ngủ)</li>' +
      '<li>Tài khoản claude.ai trên máy này phải có kết nối Google Drive (tài khoản Google giữ thư mục "Giao hàng An Tâm")</li>' +
      '<li>Lần đầu bấm nút dưới để cho phép dùng Google Drive</li><li>Trang tự khởi động lại khi bị treo và tự tải lại lúc 3 giờ sáng</li></ul></div>' +
      '<button type="button" id="truc-now">↻ Đồng bộ ngay / Cho phép Google Drive</button></div>';
    document.body.appendChild(d);
    d.querySelector('#truc-now').onclick = function () {
      var w = bgFrame && bgFrame.contentWindow;
      if (w && w.__bgSync) { d.querySelector('.st').textContent = 'Đang đồng bộ…'; w.__bgSync(true).catch(function () {}); }
      else d.querySelector('.st').textContent = 'Phần đồng bộ đang khởi động – bấm lại sau vài giây';
    };
    // giữ màn hình sáng nếu trình duyệt cho phép
    try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () {}); } catch (e) { /* bỏ qua */ }
    sw.hidden = false;
    bg(); bgWatch('truc');
  }
  function bg() {
    bgStart = Date.now();
    try {
      var f = document.createElement('iframe'); bgFrame = f;
      f.hidden = true; f.title = 'Đồng bộ nền An Tâm'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
      f.style.cssText = 'display:none;width:0;height:0;border:0';
      f.srcdoc = '<!doctype html><html><head><meta charset="utf-8"></head><body>' + document.getElementById('hop-kho').innerHTML +
        '<script>window.claude = parent.claude; window.ANTAM_HOP = true; window.ANTAM_BG = true;<\/script>' +
        '<script>(' + hopAppKho.toString() + ')();<\/script></body></html>';
      document.body.appendChild(f);
    } catch (e) { console.warn('đồng bộ nền', e); }
  }
  sw.onclick = function () { put(''); try { localStorage.setItem('mode', JSON.stringify('')); } catch (e) { /* bỏ qua */ } location.reload(); };
  var k = get();
  if (k === 'truc') return startTruc();
  if (APPS[k]) return start(k);
  document.body.classList.add('hop-picking'); pick.hidden = false;
  Array.prototype.forEach.call(pick.querySelectorAll('[data-app]'), function (b) { b.onclick = function () { put(b.dataset.app); if (b.dataset.app === 'truc') startTruc(); else start(b.dataset.app); }; });
  pick.querySelector('button').focus();
})();
"""


def cham_cong():
    """Web Chấm công (cham-cong/cham-cong-antam.html) thành bộ phận thứ 4: giao diện vào <template>, mã vào hàm hopAppCc.
    Bỏ khối ghi lỗi riêng (trang gộp đã có), thư viện ngoài nạp khi mở bộ phận (SheetJS đã có sẵn trong trang gộp).
    Tệp mô hình nhận diện khuôn mặt đăng kèm trang ở model/ (xem cham-cong/lay-mo-hinh.sh)."""
    cc = read(ROOT, "..", "cham-cong", "cham-cong-antam.html")
    cc = re.sub(r"<!-- err-log:start -->.*?<!-- err-log:end -->\s*", "", cc, flags=re.S)
    srcs = [u for u in re.findall(r'<script src="([^"]+)"></script>', cc) if "xlsx" not in u]
    cc = re.sub(r'<script src="[^"]+"></script>\s*', "", cc)
    js = re.findall(r"<script>(.*?)</script>", cc, re.S)
    if len(js) != 1:
        raise SystemExit("chấm công: cần đúng 1 khối <script> chính, thấy %d" % len(js))
    tpl = re.sub(r"<script>.*?</script>", "", cc, flags=re.S)
    tpl = re.sub(r"<title>.*?</title>\s*|<meta name=\"(?:description|claude:viewport-fit-sides)\"[^>]*>\s*", "", tpl)
    if "</template" in tpl.lower() or "</script" in js[0].lower():
        raise SystemExit("chấm công chứa </template hoặc </script – không nhúng được")
    load = "".join("(function () { var s = document.createElement('script'); s.src = %s; document.head.appendChild(s); })();\n" % json.dumps(u) for u in srcs)
    return tpl.strip(), load + js[0]


EMBED = [  # (khóa, tệp, tên) – web riêng gộp vào trang An Tâm; dữ liệu nằm ở apps/<khóa>/… của kho dữ liệu An Tâm
    ("kt", "ke-toan/ke-toan-ban-hang-antam.html", "Kế toán bán hàng An Tâm"),
    ("quy", "quy-tien-mat/quy-tien-mat-antam.html", "Quỹ tiền mặt An Tâm"),
    ("kv", "kho-van/kho-van-antam.html", "Kho vận An Tâm"),
]


def embed(k, rel):
    """Web riêng → <template> + thân hàm hopApp_<k>: các khối <script> nối lại trong 1 hàm, window.claude → claude riêng
    (hopClaude: db đặt dưới apps/<k>/). Bỏ khối ghi lỗi riêng; SheetJS đã có sẵn trong trang gộp."""
    h = read(ROOT, "..", *rel.split("/"))
    h = re.sub(r"<!-- err-log:start -->.*?<!-- err-log:end -->\s*", "", h, flags=re.S)
    srcs = [u for u in re.findall(r'<script src="([^"]+)"></script>', h) if "xlsx" not in u]
    h = re.sub(r'<script src="[^"]+"></script>\s*', "", h)
    rx = r'<script(?: id="[^"]*")?>(.*?)</script>'
    js = re.findall(rx, h, re.S)
    tpl = re.sub(rx + r"\s*", "", h, flags=re.S)
    tpl = re.sub(r'<!doctype[^>]*>|</?html[^>]*>|</?head>|</?body[^>]*>|<meta charset[^>]*>|<meta name="viewport"[^>]*>|<title>.*?</title>|<meta name="(?:description|claude:viewport-fit-sides)"[^>]*>',
                 "", tpl, flags=re.S | re.I)
    code = "\n;\n".join(js).replace("window.claude", "claude")
    if "<script" in tpl.lower() or "</template" in tpl.lower() or "</script" in code.lower():
        raise SystemExit("%s: không nhúng được (script/template lạ)" % rel)
    load = "".join("(function () { var s = document.createElement('script'); s.src = %s; document.head.appendChild(s); })();\n" % json.dumps(u) for u in srcs)
    return tpl.strip(), "var claude = hopClaude(%s);\n%s%s" % (json.dumps(k), load, code)


def build_hop():
    """Trang gộp An Tâm: web Đóng hàng + web Kho (có chế độ Giao hàng) trong 1 trang claude.ai, chung 1 kho dữ liệu."""
    markup, css, backend, app = parts()
    dh = read(ROOT, "..", "dong-hang", "dong-hang-antam.html")
    dh_scripts = re.findall(r"<script>(.*?)</script>", dh, re.S)
    dh_rest = re.sub(r"<script>.*?</script>", "", dh, flags=re.S)
    dh_rest = re.sub(r"<title>.*?</title>\s*|<meta name=\"(?:description|claude:viewport-fit-sides)\"[^>]*>\s*", "", dh_rest)
    for name, code in (("đóng hàng", dh_rest), ("kho", markup + css)):
        if "</template" in code.lower():
            raise SystemExit("%s chứa </template – không nhúng được" % name)
    dh_js = "\n".join(dh_scripts)
    cc_tpl, cc_js = cham_cong()
    if "</script" in dh_js.lower():
        raise SystemExit("đóng hàng chứa </script")
    emb = [(k, name) + embed(k, rel) for k, rel, name in EMBED]
    return "\n".join([
        "<title>%s</title>" % HOP_TITLE,
        '<meta name="description" content="%s">' % HOP_DESC,
        '<meta name="claude:viewport-fit-sides" content="cover">',
        '<style id="hop-css">%s</style>' % HOP_CSS,
        # ghi lỗi trang cho agent Báo cáo lỗi An Tâm (shared/err-log.html)
        '<script>window.ANTAM_ERRLOG = {"web": "An Tâm"};</script>',
        open(os.path.join(HERE, "..", "..", "shared", "err-log.html"), encoding="utf-8").read().strip(),
        HOP_PICK,
        '<template id="hop-dh">%s</template>' % dh_rest.strip(),
        '<template id="hop-kho"><style id="app-style">%s</style>\n%s</template>' % (css, markup),
        '<script src="%s"></script>' % SHEETJS,
        '<template id="hop-cc">%s</template>' % cc_tpl,
    ] + ['<template id="hop-%s">%s</template>' % (k, tpl) for k, n, tpl, js in emb] + [
        '<script id="antam-hop">window.ANTAM_HOP=true;\n%s\nfunction hopAppDh() {\n%s\n}\nfunction hopAppKho() {\n%s\n%s\n}\nfunction hopAppCc() {\n%s\n}\n%s\n%s</script>' % (
            HOP_CLAUDE, dh_js, backend, app, cc_js, "".join("function hopApp_%s() {\n%s\n}\n" % (k, js) for k, n, tpl, js in emb), HOP_JS),
    ])


def build_gas():
    """Trang người giao cho Google Apps Script (giao-gas/Code.gs gọi qua google.script.run.api)."""
    css, js = read(ROOT, "static", "giao-hang.css"), read(ROOT, "static", "giao-hang.js")
    html = "\n".join([
        "<!DOCTYPE html>", '<html lang="vi">', "<head>", '<base target="_top">', '<meta charset="utf-8">',
        '<meta name="theme-color" content="#0f6e5a">', "<style>%s</style>" % css, "</head>",
        '<body class="gh-mode">', '<div id="gh-root"><p style="padding:24px;font:16px sans-serif">Đang tải trang Giao hàng…</p></div>',
        # trang hỏng thì hiện lỗi lên màn hình (không thấy được bảng điều khiển của trình duyệt trong khung Google)
        "<script>window.ANTAM_GAS=true;window.ghErr=function(m){var r=document.getElementById('gh-root');if(r)r.innerHTML='<div style=\"padding:24px;font:15px sans-serif;color:#b42318\"><b>Trang Giao hàng bị lỗi:</b><br>'+String(m).replace(/[<&]/g,'')+'<br><br>Chụp màn hình này gửi quản lý.</div>';};"
        "window.onerror=function(m,s,l,c){ghErr(m+' (dòng '+l+':'+c+')');};window.addEventListener('unhandledrejection',function(e){ghErr((e.reason&&(e.reason.message||e.reason))||e.reason);});</script>",
        # mã trang gói base64: Google xử lý lại script trong trang Apps Script làm hỏng template literal (lỗi "Unexpected identifier '$'")
        '<script id="gh-src" type="text/plain">%s</script>' % base64.b64encode((js + "\ntry{Promise.resolve(GiaoHang.start(document.getElementById('gh-root'))).catch(function(e){ghErr(e&&e.message||e);});}catch(e){ghErr(e&&e.message||e);}").encode("utf-8")).decode("ascii"),
        "<script>(function(){try{var b=atob(document.getElementById('gh-src').textContent.trim()),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);"
        "var s=document.createElement('script');s.textContent=new TextDecoder('utf-8').decode(u);document.body.appendChild(s);}catch(e){ghErr(e&&e.message||e);}})();</script>",
        "</body>", "</html>", ""])
    code = read(ROOT, "giao-gas", "Code.gs")
    one = code.rstrip() + "\n\n// Trang người giao (tự tạo từ static/giao-hang.css + giao-hang.js bằng: python online/build.py --gas)\nconst GIAO_HTML = %s;\n" % json.dumps(html, ensure_ascii=False)
    return html, one


def main():
    if len(sys.argv) >= 2 and sys.argv[1] == "--gas":
        html, one = build_gas()
        for name, body in (("giao.html", html), ("Giao-Hang-An-Tam.gs", one)):
            out = os.path.join(ROOT, "giao-gas", name)
            with open(out, "w", encoding="utf-8") as f:
                f.write(body)
            print("Đã tạo %s (%d KB)" % (out, len(body.encode("utf-8")) // 1024))
        return
    if len(sys.argv) >= 2 and sys.argv[1] == "--hop":
        page, out = build_hop(), os.path.join(HERE, "an-tam.html")
    elif len(sys.argv) >= 2 and sys.argv[1] == "--giao":
        page, out = build_main(giao=True), os.path.join(HERE, "giao-hang-antam.html")
    elif len(sys.argv) >= 3 and sys.argv[1] == "--view":
        page, out = build_view(sys.argv[2]), os.path.join(HERE, "kho-antam-xem.html")
    else:
        page, out = build_main(), os.path.join(HERE, "kho-antam.html")
    with open(out, "w", encoding="utf-8") as f:
        f.write(page)
    print("Đã tạo %s (%d KB)" % (out, len(page.encode("utf-8")) // 1024))


if __name__ == "__main__":
    main()
