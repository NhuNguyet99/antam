(window.HOP_TPL = window.HOP_TPL || {})["hop-cc"] = "<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Roboto+Mono:wght@400;500;600&display=swap\">\n<style>\n/* Layout: thanh trên cùng (tên web · menu), vùng chính bên dưới; mục Máy chấm công là màn hình đặt ở cửa, cắm máy đọc mã QR */\n:root {\n  --bg: #f2f4f1; --surface: #ffffff; --raise: #f7f9f6; --fg: #18211d; --muted: #5b6862; --line: #dce2dc;\n  --accent: #1c6b5a; --accent-fg: #ffffff; --accent-soft: #e0eee8;\n  --crit: #b42318; --crit-soft: #fbe8e5; --warn: #9a5b06; --warn-soft: #fbefd9; --ok: #2b7a3d; --ok-soft: #e3f1e5; --info: #3f5a91; --info-soft: #e7ebf5;\n  --qr-ink: #0f1a16; --qr-paper: #ffffff;\n  --f-body: \"Be Vietnam Pro\", \"Segoe UI\", system-ui, sans-serif;\n  --f-mono: \"Roboto Mono\", ui-monospace, Consolas, monospace;\n  --r: 10px;\n}\n@media (prefers-color-scheme: dark) { :root:not([data-theme=\"light\"]) {\n  --bg: #111614; --surface: #19201d; --raise: #1f2723; --fg: #e3eae6; --muted: #98a59f; --line: #2b3531;\n  --accent: #5cbfa3; --accent-fg: #0d1a16; --accent-soft: #1b332d;\n  --crit: #f08a7e; --crit-soft: #3a1f1c; --warn: #e5b05c; --warn-soft: #352916; --ok: #7cc98a; --ok-soft: #1b3120; --info: #a6b6e6; --info-soft: #222a40;\n  color-scheme: dark } }\n:root[data-theme=\"dark\"] {\n  --bg: #111614; --surface: #19201d; --raise: #1f2723; --fg: #e3eae6; --muted: #98a59f; --line: #2b3531;\n  --accent: #5cbfa3; --accent-fg: #0d1a16; --accent-soft: #1b332d;\n  --crit: #f08a7e; --crit-soft: #3a1f1c; --warn: #e5b05c; --warn-soft: #352916; --ok: #7cc98a; --ok-soft: #1b3120; --info: #a6b6e6; --info-soft: #222a40;\n  color-scheme: dark }\n* { box-sizing: border-box; }\nhtml, body { height: 100%; }\nbody { background: var(--bg); color: var(--fg); font-family: var(--f-body); font-size: 17px; line-height: 1.5; }\nbutton, input, select, textarea { font: inherit; color: inherit; }\nh1, h2, h3 { margin: 0; text-wrap: balance; }\nh1 { font-size: 26px; font-weight: 700; letter-spacing: -0.01em; }\nh2 { font-size: 20px; font-weight: 700; }\nh3 { font-size: 17px; font-weight: 600; }\np { margin: 0; }\n.mono { font-family: var(--f-mono); }\n.num { font-variant-numeric: tabular-nums; }\n.muted { color: var(--muted); }\n.small { font-size: 15px; }\nbody::before { content: \"\"; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 30; background: var(--surface); }\n.top { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 20; background: var(--surface); border-bottom: 1px solid var(--line); }\n.top-in { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding-block: 8px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); max-width: 1240px; margin: 0 auto; }\n.brand { display: flex; align-items: baseline; gap: 8px; font-weight: 700; font-size: 18px; white-space: nowrap; }\n.brand .dot { width: 10px; height: 10px; border-radius: 3px; background: var(--accent); align-self: center; }\n.nav { display: flex; gap: 4px; flex: 1 1 auto; overflow-x: auto; min-width: 0; }\n.nav button { border: 0; background: none; padding: 6px 12px; border-radius: 8px; cursor: pointer; white-space: nowrap; color: var(--fg); }\n.nav button:hover { background: var(--raise); }\n.nav button[aria-current=\"page\"] { background: var(--accent-soft); color: var(--accent); font-weight: 600; }\n.main { padding-block: 20px 60px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); max-width: 1240px; margin: 0 auto; display: grid; gap: 16px; align-content: start; }\n.main > * { min-width: 0; }\n.head { display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: flex-end; justify-content: space-between; }\n.head .sub { color: var(--muted); font-size: 15.5px; }\n.row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }\n.grow { flex: 1 1 auto; }\n.card { background: var(--surface); border: 1px solid var(--line); border-radius: var(--r); padding: 16px; display: grid; gap: 12px; min-width: 0; }\n.grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }\n@media (max-width: 760px) { .grid2 { grid-template-columns: minmax(0, 1fr); } }\n.btn { border: 1px solid var(--line); background: var(--surface); border-radius: 8px; padding: 8px 14px; cursor: pointer; font-weight: 600; white-space: nowrap; }\n.btn:hover { background: var(--raise); }\n.btn.pri { background: var(--accent); border-color: var(--accent); color: var(--accent-fg); }\n.btn.pri:hover { filter: brightness(1.06); }\n.btn.sm { padding: 4px 10px; font-size: 15px; }\n.btn.danger { color: var(--crit); }\n.btn:disabled { opacity: .55; cursor: default; }\n.btn:focus-visible, .nav button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }\nlabel.f { display: grid; gap: 4px; font-size: 15px; color: var(--muted); }\ninput[type=text], input[type=date], input[type=time], input[type=number], input[type=month], input:not([type]), select { border: 1px solid var(--line); background: var(--surface); border-radius: 8px; padding: 7px 10px; min-width: 0; }\n.seg { display: inline-flex; border: 1px solid var(--line); border-radius: 8px; overflow: hidden; flex-wrap: wrap; }\n.seg button { border: 0; background: var(--surface); padding: 6px 12px; cursor: pointer; }\n.seg button + button { border-left: 1px solid var(--line); }\n.seg button[aria-pressed=\"true\"] { background: var(--accent-soft); color: var(--accent); font-weight: 600; }\n.pill { display: inline-block; font-size: 14px; font-weight: 600; padding: 1px 9px; border-radius: 999px; white-space: nowrap; background: var(--raise); color: var(--muted); }\n.pill.ok { background: var(--ok-soft); color: var(--ok); }\n.pill.warn { background: var(--warn-soft); color: var(--warn); }\n.pill.crit { background: var(--crit-soft); color: var(--crit); }\n.pill.info { background: var(--info-soft); color: var(--info); }\n.kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1px; background: var(--line); border: 1px solid var(--line); border-radius: var(--r); overflow: hidden; }\n.kpi { background: var(--surface); padding: 12px 14px; display: grid; gap: 2px; }\n.kpi .l { font-size: 14px; color: var(--muted); }\n.kpi .v { font-size: 24px; font-weight: 700; font-variant-numeric: tabular-nums; }\n.kpi .s { font-size: 14px; color: var(--muted); }\n.tbl { overflow-x: auto; border: 1px solid var(--line); border-radius: var(--r); background: var(--surface); }\n.tbl.tall { max-height: 640px; overflow-y: auto; }\ntable { border-collapse: collapse; width: 100%; font-size: 15.5px; }\nth, td { padding: 7px 10px; text-align: left; border-bottom: 1px solid var(--line); white-space: nowrap; vertical-align: middle; }\nth { position: sticky; top: 0; background: var(--surface); font-size: 13.5px; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); font-weight: 600; z-index: 1; }\ntd.n, th.n { text-align: right; font-variant-numeric: tabular-nums; }\ntd.c, th.c { text-align: center; }\ntfoot td { font-weight: 700; background: var(--raise); }\n.empty { padding: 26px 16px; text-align: center; color: var(--muted); display: grid; gap: 8px; justify-items: center; }\n.banner { border-radius: var(--r); padding: 12px 14px; display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; justify-content: space-between; background: var(--info-soft); }\n.banner.warn { background: var(--warn-soft); }\n.banner.crit { background: var(--crit-soft); }\n.banner.ok { background: var(--ok-soft); }\n/* Màn hình nhân viên */\n.clock { font-family: var(--f-mono); font-weight: 600; font-size: 44px; line-height: 1; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }\n.today { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }\n.slot { border: 1px dashed var(--line); border-radius: var(--r); padding: 12px 14px; display: grid; gap: 2px; background: var(--raise); }\n.slot.on { border-style: solid; background: var(--surface); }\n.slot .l { font-size: 14px; color: var(--muted); text-transform: uppercase; letter-spacing: .05em; }\n.slot .t { font-family: var(--f-mono); font-size: 28px; font-weight: 600; font-variant-numeric: tabular-nums; }\n.steps { margin: 0; padding-left: 22px; display: grid; gap: 4px; }\n.code-in { font-family: var(--f-mono); text-transform: uppercase; letter-spacing: .25em; font-size: 22px; width: 9.5em; text-align: center; }\n/* Kết quả quét */\n#done { position: fixed; inset: 0; z-index: 50; display: grid; place-items: center; background: rgba(10, 16, 14, .45); padding-block: max(20px, env(safe-area-inset-top, 0px)) max(20px, env(safe-area-inset-bottom, 0px)); padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }\n.done-card { width: min(420px, 100%); background: var(--surface); border-radius: 16px; padding: 24px 20px; display: grid; gap: 10px; justify-items: center; text-align: center; box-shadow: 0 10px 40px rgba(0, 0, 0, .25); }\n.done-mark { width: 72px; height: 72px; border-radius: 50%; display: grid; place-items: center; font-size: 38px; font-weight: 700; background: var(--raise); color: var(--muted); }\n.done-mark.ok { background: var(--ok-soft); color: var(--ok); }\n.done-mark.crit { background: var(--crit-soft); color: var(--crit); }\n.done-time { font-family: var(--f-mono); font-size: 40px; font-weight: 600; }\n/* Máy QR */\n.kiosk { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 20px; align-items: start; }\n@media (max-width: 860px) { .kiosk { grid-template-columns: minmax(0, 1fr); } }\n.qr-box { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 20px; display: grid; gap: 14px; justify-items: center; text-align: center; }\n.qr-paper { background: var(--qr-paper); border-radius: 12px; padding: 14px; width: min(100%, 460px); aspect-ratio: 1; max-width: 100%; }\n.qr-paper svg { display: block; width: 100%; height: 100%; }\n.qr-code { font-family: var(--f-mono); font-size: 30px; font-weight: 600; letter-spacing: .3em; }\n.bar { width: min(100%, 460px); height: 6px; border-radius: 3px; background: var(--raise); overflow: hidden; }\n.bar > i { display: block; height: 100%; background: var(--accent); transition: width 1s linear; }\n@media (prefers-reduced-motion: reduce) { .bar > i { transition: none; } }\n.feed { display: grid; gap: 0; }\n.feed > div { display: flex; gap: 10px; align-items: center; padding: 9px 2px; border-bottom: 1px solid var(--line); }\n.feed .t { font-family: var(--f-mono); font-variant-numeric: tabular-nums; width: 3.4em; }\n.feed .n { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }\nbody.kiosk-full .top { display: none; }\nbody.kiosk-full .main { max-width: none; }\n/* Bảng công tháng */\n.month td, .month th { padding: 5px 6px; font-size: 14px; }\n.month td.d { text-align: center; font-variant-numeric: tabular-nums; min-width: 2.6em; }\n.month td.d.late { background: var(--warn-soft); color: var(--warn); font-weight: 600; }\n.month td.d.half { background: var(--info-soft); color: var(--info); }\n.month td.d.off { color: var(--muted); }\n.month td.d.io { font-family: var(--f-mono); font-size: 12.5px; line-height: 1.25; min-width: 3.6em; }\n.month th.we, .month td.we { background: var(--raise); }\n.month td.name { position: sticky; left: 0; background: var(--surface); z-index: 1; font-weight: 600; }\n.toasts { position: fixed; right: max(16px, env(safe-area-inset-right, 0px)); bottom: max(16px, env(safe-area-inset-bottom, 0px)); z-index: 60; display: grid; gap: 8px; width: min(380px, calc(100% - 32px)); }\n.toast { background: var(--fg); color: var(--bg); padding: 10px 14px; border-radius: 10px; font-size: 15.5px; box-shadow: 0 4px 16px rgba(0, 0, 0, .2); }\n/* Máy chấm công */\n.scan-box { gap: 16px; }\n.hit { border-radius: 14px; padding: 28px 20px; display: grid; gap: 8px; justify-items: center; text-align: center; min-height: 230px; align-content: center; background: var(--raise); border: 1px solid var(--line); }\n.hit.ok { background: var(--ok-soft); border-color: var(--ok); }\n.hit.dup { background: var(--info-soft); border-color: var(--info); }\n.hit.bad { background: var(--crit-soft); border-color: var(--crit); color: var(--crit); }\n.hit-l { font-size: 26px; font-weight: 700; }\n.hit-n { font-size: 34px; font-weight: 700; line-height: 1.2; text-wrap: balance; }\n.hit-t { font-size: 30px; font-weight: 600; display: flex; gap: 10px; align-items: center; }\n.hit-t .pill { font-size: 20px; padding: 2px 14px; }\nbutton.hit { width: 100%; font: inherit; color: inherit; cursor: pointer; }\n.hit.tap.idle { background: var(--accent-soft); border: 2px dashed var(--accent); }\n.hit.tap.idle .hit-l { color: var(--accent); }\n.hit.tap:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }\n.btn.big { font-size: 20px; padding: 12px 28px; }\n.scan-in input { flex: 1 1 14em; font-family: var(--f-mono); }\n.scan-in input::placeholder { font-family: var(--f-body); }\n.mini-qr svg { display: block; width: 44px; height: 44px; border-radius: 4px; }\n.cellx { display: inline-flex; gap: 8px; align-items: center; white-space: nowrap; }\n.face-th { max-width: none; flex: none; width: 40px; height: 40px; border-radius: 8px; object-fit: cover; display: inline-block; vertical-align: middle; background: var(--raise); }\n.hit-img { width: 104px; height: 104px; border-radius: 14px; object-fit: cover; border: 3px solid var(--surface); box-shadow: 0 2px 8px rgba(0,0,0,.15); }\n.samples { display: flex; flex-wrap: wrap; gap: 10px; }\n.sample { position: relative; }\n.sample img { width: 88px; height: 88px; border-radius: 10px; object-fit: cover; display: block; }\n.sample button { position: absolute; top: -6px; right: -6px; width: 26px; height: 26px; border-radius: 50%; border: 1px solid var(--line); background: var(--surface); cursor: pointer; line-height: 1; }\ndetails summary { cursor: pointer; }\n/* Khung in thẻ: xem trước trang A4 trên màn hình; khi bấm Ctrl+P chỉ in các trang thẻ */\n#printDlg { position: fixed; inset: 0; z-index: 70; background: var(--bg); overflow: auto; display: grid; grid-template-rows: auto 1fr; }\n.pd-bar { position: sticky; top: 0; z-index: 2; background: var(--surface); border-bottom: 1px solid var(--line); display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; padding-block: 10px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }\n.pd-bar kbd { font-family: var(--f-mono); border: 1px solid var(--line); border-bottom-width: 2px; border-radius: 5px; padding: 0 6px; background: var(--raise); }\n.pd-pages { display: grid; gap: 16px; justify-content: center; padding: 20px 16px 40px; overflow-x: auto; }\n.pc-page { width: 210mm; height: 297mm; background: #fff; color: #000; box-shadow: 0 2px 12px rgba(0, 0, 0, .18); display: grid; grid-template-columns: repeat(2, 85.6mm); grid-auto-rows: 54mm; gap: 3mm 6mm; justify-content: center; align-content: center; font-family: Arial, \"Be Vietnam Pro\", sans-serif; }\n.pc-card { border: 0.3mm dashed #999; border-radius: 3mm; padding: 3mm 3.5mm; box-sizing: border-box; display: grid; grid-template-rows: auto 1fr; gap: 2mm; overflow: hidden; background: #fff; }\n.pc-top { display: flex; justify-content: space-between; font-size: 3.1mm; border-bottom: 0.45mm solid #1c6b5a; padding-bottom: 1mm; color: #1c6b5a; font-weight: 700; }\n.pc-body { display: grid; grid-template-columns: 38mm 1fr; gap: 3mm; align-items: center; }\n.pc-qr svg { width: 38mm; height: 38mm; display: block; }\n.pc-info { font-size: 3.2mm; display: grid; gap: 1mm; color: #333; }\n.pc-name { font-size: 4.4mm; font-weight: 700; line-height: 1.2; color: #000; }\n.pc-ma { font-family: \"Roboto Mono\", Consolas, monospace; font-size: 3.5mm; letter-spacing: .3mm; margin-top: 2mm; color: #000; }\n@media print {\n  @page { size: A4; margin: 0; }\n  html, body { background: #fff !important; height: auto; }\n  body > *:not(#printDlg) { display: none !important; }\n  #printDlg { position: static; overflow: visible; background: #fff; display: block; }\n  .pd-bar { display: none !important; }\n  .pd-pages { display: block; padding: 0; }\n  .pc-page { box-shadow: none; break-after: page; page-break-after: always; }\n  .pc-page:last-child { break-after: auto; page-break-after: auto; }\n}\n</style>\n\n<div class=\"top\"><div class=\"top-in\">\n  <div class=\"brand\"><span class=\"dot\"></span>Chấm công An Tâm</div>\n  <nav class=\"nav\" id=\"nav\" aria-label=\"Mục\"></nav>\n</div></div>\n<main class=\"main\" id=\"view\"><div class=\"empty\">Đang tải…</div></main>\n<div class=\"toasts\" id=\"toasts\" aria-live=\"polite\"></div>\n<div id=\"printDlg\" hidden></div>\n<input type=\"file\" id=\"snap\" accept=\"image/*\" capture=\"environment\" hidden>\n<input type=\"file\" id=\"enrollIn\" accept=\"image/*\" hidden>";
function hopAppCc() {
(function () { var s = document.createElement('script'); s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js"; document.head.appendChild(s); })();
(function () { var s = document.createElement('script'); s.src = "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js"; document.head.appendChild(s); })();
(function () { var s = document.createElement('script'); s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"; document.head.appendChild(s); })();

'use strict';
/* ============ Dữ liệu (kho dữ liệu chung của trang, chỉ quản lý đọc/ghi) ============
   nv/list              {a: {mã nv: {ten, bp, ca, ma, on, at}}}  – danh sách nhân viên, ma = số trên thẻ QR
   set/app              {ca: [{id, ten, vao, ra}], tre}  – cài đặt
   cc/<yyyy-mm>/p/<id>  {d, u, at, src: 'the'|'anh'|'tay', note, by, huy}  – một lượt chấm công
   Máy chấm công: máy tính / máy tính bảng ở cửa, cắm máy đọc mã QR (USB, kiểu bàn phím). Máy đọc gõ số trên thẻ rồi Enter. */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pad = n => String(n).padStart(2, '0');
const isoOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return isoOf(d); };
const hm = ms => { const d = new Date(ms); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const hms = ms => { const d = new Date(ms); return hm(ms) + ':' + pad(d.getSeconds()); };
const dm = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) : '';
const dmy = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : '';
const DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const nextMonth = m => { const d = new Date(+m.slice(0, 4), +m.slice(5, 7), 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
const daysIn = m => new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();
const at = (iso, t) => { const d = parseISO(iso); const [h, mi] = String(t || '00:00').split(':').map(Number); d.setHours(h || 0, mi || 0, 0, 0); return d.getTime(); };
const fmtMa = m => String(m || '').replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3');
const DEF = { tre: 10, ca: [{ id: 'hc', ten: 'Hành chính', vao: '08:00', ra: '17:00' }, { id: 'ngay', ten: 'Ca ngày', vao: '07:00', ra: '19:00' }, { id: 'dem', ten: 'Ca đêm', vao: '19:00', ra: '07:00' }] };
const VIEWS = [['may', 'Máy chấm công'], ['bang-cong', 'Bảng công'], ['nhan-vien', 'Nhân viên & thẻ'], ['cai-dat', 'Cài đặt']];

const ls = { get(k, d) { try { const v = localStorage.getItem('cc.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('cc.' + k, JSON.stringify(v)); } catch (e) { /* trình duyệt chặn lưu */ } } };
// Cách chấm của máy này: 'face' = khuôn mặt (chụp bằng camera), 'cam' = chụp thẻ QR, 'scan' = máy đọc mã USB; cam: 'user' camera trước, 'environment' camera sau
const DEV = { mode: ls.get('mode2', 'face'), cam: ls.get('cam', 'user') };
const S = { db: null, user: null, admin: false, ready: false, set: null, nv: {}, fc: {}, nvLoaded: false, view: 'may', f: {}, all: { m: '', p: {}, subs: [] }, last: null, busy: false };
const cfg = () => { const s = S.set || {}; return { tre: s.tre == null ? DEF.tre : +s.tre, ca: (s.ca && s.ca.length ? s.ca : DEF.ca) }; };
const staff = (all) => Object.entries(S.nv).filter(([, a]) => a && (all || a.on !== false)).map(([id, a]) => Object.assign({ id }, a)).sort((a, b) => (a.bp || '').localeCompare(b.bp || '', 'vi') || a.ten.localeCompare(b.ten, 'vi'));
const nameOf = id => (S.nv[id] && S.nv[id].ten) || 'Nhân viên đã xóa';
const caOf = id => { const c = cfg(), a = S.nv[id]; return c.ca.find(x => x.id === (a && a.ca)) || c.ca[0]; };
const byMa = ma => Object.entries(S.nv).find(([, a]) => a && a.ma === ma);
// Tên dữ liệu: trang riêng dùng nv/set/fc; khi gắn trong trang An Tâm (dùng chung kho với Đóng hàng, Kho) thêm tiền tố cc để không trùng
const DP = window.ANTAM_HOP ? { nv: 'ccnv/list', set: 'ccset/app', fc: 'ccfc' } : { nv: 'nv/list', set: 'set/app', fc: 'fc' };
// Dữ liệu đọc từ kho bị khóa (không sửa trực tiếp được): chép ra bản riêng trước khi sửa
const clone = o => o == null ? o : JSON.parse(JSON.stringify(o));

/* ============ Đọc dữ liệu ============ */
function subAll(m) {
  if (!S.db || S.all.m === m) return;
  S.all.subs.forEach(f => { try { f(); } catch (e) { /* bỏ qua */ } });
  const A = S.all = { m, p: {}, subs: [] };
  [m, nextMonth(m)].forEach(mm => A.subs.push(S.db.collection('cc/' + mm + '/p').onSnapshot(q => {
    const ids = new Set(); q.docs.forEach(d => { ids.add(d.id); A.p[d.id] = d.data(); });
    Object.keys(A.p).forEach(id => { if (A.p[id].d.slice(0, 7) === mm && !ids.has(id)) delete A.p[id]; });
    bump();
  }, dbErr)));
}
function dbErr(e) { console.error(e); }

/* ============ Tính công ============ */
// Ngày công theo ca của từng người: ca đêm ra sáng hôm sau vẫn tính cho ngày vào ca
function shiftWin(D, ca) { const a = at(D, ca.vao); let b = at(D, ca.ra); if (b <= a) b += 864e5; return { a, b, from: a - 4 * 36e5, to: b + 6 * 36e5 }; }
function dayOf(u, t) { const ca = caOf(u), d0 = isoOf(new Date(t)); for (const D of [d0, addDays(d0, -1)]) { const w = shiftWin(D, ca); if (t >= w.from && t <= w.to) return D; } return d0; }
function workDays(P) {
  const out = {}, c = cfg();
  for (const p of Object.values(P)) {
    if (p.huy || !S.nv[p.u]) continue;
    const D = dayOf(p.u, p.at), k = p.u + '|' + D;
    (out[k] = out[k] || { u: p.u, D, ca: caOf(p.u), ts: [] }).ts.push(p.at);
  }
  Object.values(out).forEach(r => {
    r.ts.sort((a, b) => a - b); const w = shiftWin(r.D, r.ca);
    r.vao = r.ts[0]; const last = r.ts[r.ts.length - 1]; r.ra = r.ts.length > 1 && last - r.vao >= 30 * 6e4 ? last : null;
    r.gio = r.ra ? (r.ra - r.vao) / 36e5 : 0;
    r.muon = Math.max(0, Math.round((r.vao - w.a) / 6e4)); r.muonX = r.muon > c.tre;
    r.som = r.ra ? Math.max(0, Math.round((w.b - r.ra) / 6e4)) : 0; r.somX = r.som > c.tre;
  });
  return out;
}
const n1 = h => (Math.round(h * 10) / 10).toLocaleString('vi-VN');
const SRC = { mat: 'Khuôn mặt', the: 'Quét thẻ', anh: 'Chụp thẻ', tay: 'Chấm tay' };

/* ============ Khung trang ============ */
let raf = 0;
function bump() { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; render(); }); }
function route() { const h = (location.hash || '').slice(1); if (VIEWS.some(v => v[0] === h)) S.view = h; }
function go(v) { if (S.view !== v) { S.view = v; S.f = {}; } try { location.hash = v; } catch (e) { /* bỏ qua */ } render(); window.scrollTo(0, 0); }
function render() {
  const ae = document.activeElement, aid = ae && ae.id;
  $('#nav').innerHTML = S.admin ? VIEWS.map(([k, l]) => '<button data-act="go" data-arg="' + k + '"' + (S.view === k ? ' aria-current="page"' : '') + '>' + l + '</button>').join('') : '';
  document.body.classList.toggle('kiosk-full', S.view === 'may' && !!S.f.full);
  const V = { may: vMay, 'bang-cong': vBang, 'nhan-vien': vNv, 'cai-dat': vSet }[S.view] || vMay;
  $('#view').innerHTML = !S.ready ? '<div class="empty">Đang tải…</div>'
    : !S.db ? '<div class="card"><div class="empty"><h2>Chưa kết nối được dữ liệu</h2><p>Mở trang trên claude.ai khi đã đăng nhập.</p></div></div>'
    : !S.admin ? '<div class="card"><div class="empty"><h2>Trang dành cho quản lý</h2><p>Nhân viên chấm công bằng thẻ QR tại máy ở cửa, không cần mở trang này. Máy chấm công và người quản lý cần quyền chỉnh sửa trang (Editor).</p></div></div>'
    : (window.ANTAM_HOP ? '' : '<div class="banner warn"><span>Chấm công đã gắn vào web <b>An Tâm</b> (chọn bộ phận Chấm công), dữ liệu đã chuyển sang đó ngày 27/11/2026. Dùng web An Tâm để chấm công; trang này chỉ còn để xem dữ liệu cũ.</span><a class="btn pri" href="https://claude.ai/artifact/ErmZYgHgUzBeTJrtTR6yAC" target="_blank" rel="noopener">Mở An Tâm</a></div>') + V();
  if (aid) { const el = document.getElementById(aid); if (el && el !== document.activeElement) el.focus(); }
  if (S.view === 'may' && S.admin) focusScan();
}
const kpi = (l, v, s) => '<div class="kpi"><span class="l">' + esc(l) + '</span><span class="v">' + v + '</span><span class="s">' + esc(s || '') + '</span></div>';

/* ---- Máy chấm công ---- */
function vMay() {
  const today = isoOf(new Date()); subAll(today.slice(0, 7));
  const P = S.all.p, feed = Object.entries(P).filter(([, p]) => p.d === today || Date.now() - p.at < 14 * 36e5).sort((a, b) => b[1].at - a[1].at).slice(0, 12);
  const wd = workDays(P), list = staff(), nIn = list.filter(s => wd[s.id + '|' + dayOf(s.id, Date.now())]).length;
  const L = S.last, fresh = L && (L.kind === 'wait' || Date.now() - L.t < 12000), M = DEV.mode, tap = M !== 'scan';
  const nFace = list.filter(s => S.fc[s.id] && S.fc[s.id].d && S.fc[s.id].d.length).length;
  const idle = M === 'face' ? '<button class="hit idle tap" data-act="snap"><span class="hit-l">Bấm vào đây để chấm công</span><span class="muted">Camera mở ra: nhìn thẳng vào camera, không đeo khẩu trang, rồi chụp</span>' + (FACE.msg ? '<span class="small">' + esc(FACE.msg) + '</span>' : '') + '</button>'
    : M === 'cam' ? '<button class="hit idle tap" data-act="snap"><span class="hit-l">Bấm vào đây để quét thẻ</span><span class="muted">Camera mở ra: đưa mặt có mã QR vào giữa khung, giữ yên rồi chụp</span></button>'
    : '<div class="hit idle"><div class="hit-l">Đưa thẻ QR vào máy đọc</div><div class="muted">Mặt có mã QR hướng vào máy, giữ yên 1 giây</div></div>';
  const wrap = (cls, inner) => tap ? '<button data-act="snap" class="hit tap ' + cls + '">' + inner + '</button>' : '<div class="hit ' + cls + '">' + inner + '</div>';
  const img = L && L.th && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(L.th) ? '<img class="hit-img" alt="" src="' + L.th + '">' : '';
  const res = !fresh ? idle
    : L.kind === 'wait' ? '<div class="hit idle"><div class="hit-l">' + esc(L.msg || 'Đang đọc…') + '</div>' + (FACE.msg ? '<div class="small muted">' + esc(FACE.msg) + '</div>' : '') + '</div>'
    : L.kind === 'bad' ? wrap('bad', img + '<span class="hit-l">' + esc(L.title) + '</span><span>' + esc(L.msg) + '</span>' + (tap ? '<span class="btn pri">Chụp lại</span>' : ''))
    : wrap(L.kind === 'dup' ? 'dup' : 'ok', img + '<span class="hit-n">' + esc(L.name) + '</span><span class="hit-t"><span class="pill ' + (L.io === 'Vào' ? 'ok' : 'info') + '">' + L.io + '</span> <span class="mono">' + hm(L.at) + '</span></span><span>' + esc(L.msg) + '</span>' + (tap ? '<span class="muted small">Người tiếp theo: bấm vào đây</span>' : ''));
  const modes = [['face', 'Khuôn mặt'], ['cam', 'Thẻ QR – camera'], ['scan', 'Thẻ QR – máy đọc USB']];
  return '<div class="kiosk"><div class="card scan-box"><div class="row"><div class="grow"><div class="clock" id="clock">' + hm(Date.now()) + '</div><div class="muted small">' + DOW[new Date().getDay()] + ' ' + dmy(today) + '</div></div>' +
    (S.f.armed ? '<button class="btn sm" data-act="full">' + (S.f.full ? 'Thoát toàn màn hình' : 'Toàn màn hình') + '</button>' : '') + '</div>' +
    (tap && !touchDev() ? '<div class="banner warn"><span>Máy này chạy Windows / macOS (laptop, Surface): claude.ai không cho trang mở webcam và trình duyệt trên máy này không mở camera khi chụp, nút chụp chỉ mở hộp chọn ảnh. Muốn chấm bằng khuôn mặt: đặt <b>máy tính bảng Android, iPad hoặc điện thoại</b> ở cửa. Trên máy này: dùng <b>Thẻ QR – máy đọc USB</b>, hoặc chụp bằng ứng dụng Camera của Windows rồi chọn ảnh vừa chụp.</span>' + (M !== 'scan' ? '<button class="btn sm" data-act="mode" data-arg="scan">Dùng máy đọc USB</button>' : '') + '</div>' : '') +
    (M === 'face' && !nFace ? '<div class="banner warn"><span>Chưa có nhân viên nào đăng ký khuôn mặt.</span><button class="btn sm" data-act="go" data-arg="nhan-vien">Đăng ký khuôn mặt</button></div>' : '') +
    (S.f.armed ? res : '<div class="hit idle"><div class="hit-l">Bấm “Bắt đầu” để máy chấm công hoạt động</div><div class="muted">Bật âm báo, giữ màn hình sáng' + (M === 'face' ? ', tải bộ nhận diện khuôn mặt' : '') + '.</div><button class="btn pri big" data-act="arm">Bắt đầu</button></div>') +
    '<div class="row"><span class="small muted">Cách chấm trên máy này:</span><div class="seg">' + modes.map(([k, l]) => '<button data-act="mode" data-arg="' + k + '" aria-pressed="' + (M === k) + '">' + l + '</button>').join('') + '</div>' +
    (tap ? '<div class="seg"><button data-act="camSide" data-arg="user" aria-pressed="' + (DEV.cam === 'user') + '">Camera trước</button><button data-act="camSide" data-arg="environment" aria-pressed="' + (DEV.cam !== 'user') + '">Camera sau</button></div>' : '') + '</div>' +
    (M === 'face' ? '' : '<div class="row scan-in"><input id="scan" inputmode="' + (M === 'cam' ? 'numeric' : 'none') + '" autocomplete="off" spellcheck="false" aria-label="Mã thẻ" placeholder="' + (M === 'cam' ? 'Hoặc gõ số trên thẻ rồi Enter' : 'Mã thẻ – máy đọc tự gõ vào đây') + '">' + (M === 'scan' ? '<button class="btn" data-act="snap">Chụp thẻ bằng camera</button>' : '') + '</div>') +
    '<p class="small muted">' + (M === 'face' ? 'Đặt máy tính bảng ở cửa, camera trước hướng về phía nhân viên. Mỗi người bấm ô lớn, nhìn vào camera và chụp; web nhận ra khuôn mặt và ghi giờ kèm ảnh nhỏ. ' + nFace + '/' + list.length + ' nhân viên đã đăng ký khuôn mặt.'
      : M === 'cam' ? 'Mỗi người bấm ô lớn, đưa thẻ vào camera và chụp; web tự đọc mã và ghi giờ.' : 'Máy đọc gõ số trên thẻ rồi Enter, không cần chạm vào màn hình.') + '</p></div>' +
    '<div class="card"><div class="row"><h2 class="grow">Hôm nay</h2>' + kpi('Đã chấm', nIn + '/' + list.length, 'người') + '</div><div class="feed">' +
    (feed.length ? feed.map(([, p]) => '<div>' + thumb(p.th) + '<span class="t">' + hm(p.at) + '</span><span class="n">' + esc(nameOf(p.u)) + '</span>' + (p.huy ? '<span class="pill">Đã hủy</span>' : p.src === 'tay' ? '<span class="pill info">Chấm tay</span>' : '') + '</div>').join('') : '<p class="muted">Chưa có ai chấm công.</p>') + '</div></div></div>';
}
// Nút chụp (input capture) chỉ mở camera trên Android, iPhone, iPad. Windows (kể cả Surface), macOS, Linux: chỉ mở hộp chọn tệp.
const touchDev = () => { try { const ua = navigator.userAgent || ''; return /Android|iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1); } catch (e) { return false; } };
const thumb = th => th && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(th) ? '<img class="face-th" alt="" src="' + th + '">' : '';
function focusScan() { if (DEV.mode !== 'scan' && DEV.mode !== 'cam') return; if (DEV.mode === 'cam') return; const i = $('#scan'); if (i && document.activeElement !== i && !(document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.id !== 'scan')) i.focus({ preventScroll: true }); }

/* ============ Khuôn mặt ============
   fc/<mã nv> {d: [[128 số], …], th: ảnh nhỏ 96px, n, at} – đặc trưng khuôn mặt đã đăng ký; không lưu ảnh gốc.
   Bộ nhận diện @vladmandic/face-api chạy ngay trên máy; tệp mô hình đăng kèm trang ở thư mục model/. */
const FACE = { ready: null, msg: '' }, FACE_OK = 0.45, FACE_GAP = 0.05;
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('không tải được thư viện')); document.head.appendChild(s); }); }
function faceReady() {
  if (!FACE.ready) FACE.ready = (async () => {
    FACE.msg = 'Đang tải bộ nhận diện khuôn mặt (khoảng 13 MB, chỉ chậm lần đầu)…'; bump();
    if (!window.faceapi) await loadScript('https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/dist/face-api.js');
    const fa = window.faceapi;
    try { await fa.tf.setBackend('webgl'); } catch (e) { /* máy không có WebGL: dùng CPU */ }
    await fa.tf.ready();
    // bản Google Apps Script: trang không có thư mục model/ đi kèm → lấy tệp mô hình từ CDN
    let gas = !!window.ANTAM_GAS; try { gas = gas || !!(parent && parent.ANTAM_GAS); } catch (e) { /* khung khác nguồn */ }
    const MODEL = gas ? 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/model' : 'model';
    await Promise.all([fa.nets.ssdMobilenetv1.loadFromUri(MODEL), fa.nets.faceLandmark68Net.loadFromUri(MODEL), fa.nets.faceRecognitionNet.loadFromUri(MODEL)]);
    FACE.msg = ''; bump(); return fa;
  })().catch(e => { FACE.ready = null; FACE.msg = 'Không tải được bộ nhận diện khuôn mặt (' + ((e && e.message) || e) + '). Kiểm tra mạng rồi bấm lại.'; bump(); throw e; });
  return FACE.ready;
}
async function faceOf(file) {
  const fa = await faceReady(), bmp = await createImageBitmap(file), k = Math.min(1, 960 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const all = await fa.detectAllFaces(c, new fa.SsdMobilenetv1Options({ minConfidence: 0.5 })).withFaceLandmarks().withFaceDescriptors();
  if (!all.length) return null;
  const f = all.sort((a, b) => b.detection.box.area - a.detection.box.area)[0], b = f.detection.box, sz = Math.max(b.width, b.height) * 1.5;
  const t = document.createElement('canvas'); t.width = t.height = 96;
  const g = t.getContext('2d'); g.fillStyle = '#888'; g.fillRect(0, 0, 96, 96); g.drawImage(c, b.x + b.width / 2 - sz / 2, b.y + b.height / 2 - sz / 2, sz, sz, 0, 0, 96, 96);
  return { d: Array.from(f.descriptor, x => Math.round(x * 1e4) / 1e4), th: t.toDataURL('image/jpeg', 0.7), n: all.length };
}
const fdist = (a, b) => { let s = 0; for (let i = 0; i < 128; i++) { const x = a[i] - b[i]; s += x * x; } return Math.sqrt(s); };
function matchFace(d, skip) {
  const out = [];
  for (const [u, f] of Object.entries(S.fc)) { if (u === skip || !f || !f.d || !f.d.length || !S.nv[u] || S.nv[u].on === false) continue; out.push({ u, k: Math.min(...f.d.map(x => fdist(d, x))) }); }
  return out.sort((a, b) => a.k - b.k);
}
async function facePunch(file) {
  const now = () => Date.now(), bad = (title, msg, th) => { S.last = { kind: 'bad', title, msg, th, t: now() }; beep(false); render(); };
  S.last = { kind: 'wait', msg: 'Đang nhận diện khuôn mặt…', t: now() }; render();
  try {
    const f = await faceOf(file);
    if (!f) return bad('Không thấy khuôn mặt', 'Nhìn thẳng vào camera, đủ sáng, không đeo khẩu trang hay kính đen.');
    const m = matchFace(f.d);
    if (!m.length) return bad('Chưa có ai đăng ký khuôn mặt', 'Quản lý đăng ký khuôn mặt ở mục Nhân viên & thẻ.', f.th);
    if (m[0].k > FACE_OK) return bad('Không nhận ra', 'Khuôn mặt chưa đăng ký hoặc ảnh chưa rõ. Chụp lại, nhìn thẳng vào camera.', f.th);
    if (m[1] && m[1].k - m[0].k < FACE_GAP) return bad('Chưa chắc chắn', 'Giống ' + nameOf(m[0].u) + ' và ' + nameOf(m[1].u) + '. Chụp lại gần hơn, đủ sáng.', f.th);
    await punchFor(m[0].u, 'mat', { th: f.th, kc: Math.round(m[0].k * 100) / 100 });
  } catch (e) { bad('Chưa nhận diện được', (e && e.message) || 'Lỗi không rõ. Chụp lại.'); }
}
let audio = null;
function beep(ok) {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = ok ? 1046 : 220; o.type = ok ? 'sine' : 'square'; g.gain.setValueAtTime(0.0001, audio.currentTime); g.gain.exponentialRampToValueAtTime(0.3, audio.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + (ok ? 0.25 : 0.6)); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + (ok ? 0.3 : 0.65)); } catch (e) { /* không có âm thanh */ }
}
async function scanCode(raw, src) {
  const ma = String(raw || '').replace(/\D/g, '');
  if (!ma) return;
  const hit = byMa(ma), now = Date.now();
  if (!hit) { S.last = { kind: 'bad', title: 'Thẻ không hợp lệ', msg: 'Mã ' + fmtMa(ma) + ' không có trong danh sách hoặc thẻ đã bị thay. Báo quản lý.', t: now }; beep(false); render(); return; }
  const [u, a] = hit;
  if (a.on === false) { S.last = { kind: 'bad', title: a.ten, msg: 'Nhân viên đã nghỉ, thẻ không còn dùng được.', t: now }; beep(false); render(); return; }
  return punchFor(u, src, {});
}
async function punchFor(u, src, extra) {
  const a = S.nv[u], now = Date.now();
  const mine = Object.values(S.all.p).filter(p => p.u === u && !p.huy).sort((x, y) => y.at - x.at);
  if (mine[0] && now - mine[0].at < 60000) { S.last = { kind: 'dup', name: a.ten, io: ioOf(u, mine[0].at), at: mine[0].at, msg: 'Đã chấm rồi, không cần chấm lại.', th: extra.th, t: now }; beep(true); render(); return; }
  if (S.busy) return; S.busy = true;
  const d = isoOf(new Date(now)), id = d.replace(/-/g, '') + '-' + u + '-' + now.toString(36), rec = Object.assign({ d, u, at: now, src }, extra);
  try {
    await S.db.doc('cc/' + d.slice(0, 7) + '/p/' + id).set(rec);
    S.all.p[id] = rec;
    const io = ioOf(u, now), r = workDays(S.all.p)[u + '|' + dayOf(u, now)];
    const first = r && r.vao !== now;
    const msg = io === 'Vào' ? (first ? 'Đã có giờ vào lúc ' + hm(r.vao) + '. Quét lại khi về (sau ít nhất 30 phút).' : r && r.muonX ? 'Đi muộn ' + r.muon + ' phút.' : 'Chúc một ngày làm việc tốt.') : 'Đã làm ' + n1((now - r.vao) / 36e5) + ' giờ.' + (r.somX ? ' Về sớm ' + r.som + ' phút.' : '');
    const shown = io === 'Vào' && first ? r.vao : now;
    S.last = { kind: first && io === 'Vào' ? 'dup' : 'ok', name: a.ten, io, at: shown, msg, th: extra.th, t: now }; beep(true);
  } catch (e) { S.last = { kind: 'bad', title: 'Chưa ghi được', msg: 'Lỗi kết nối: ' + ((e && e.message) || 'không rõ') + '. Quét lại.', t: now }; beep(false); }
  S.busy = false; render();
}
function ioOf(u, t) { const D = dayOf(u, t), ts = Object.values(S.all.p).filter(p => p.u === u && !p.huy && dayOf(u, p.at) === D).map(p => p.at).sort((a, b) => a - b); return ts[0] === t || t - ts[0] < 30 * 6e4 ? 'Vào' : 'Ra'; }
async function readPhoto(file) {
  if (!file) return;
  if (!window.jsQR) { toast('Chưa tải xong bộ đọc mã QR. Đợi vài giây rồi thử lại.'); return; }
  try {
    S.last = { kind: 'wait', t: Date.now() }; render();
    const bmp = await createImageBitmap(file), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
    const tryAt = (max, crop) => {
      const sw = bmp.width * crop, sh = bmp.height * crop, sx = (bmp.width - sw) / 2, sy = (bmp.height - sh) / 2, k = Math.min(1, max / Math.max(sw, sh));
      c.width = Math.round(sw * k); c.height = Math.round(sh * k); g.drawImage(bmp, sx, sy, sw, sh, 0, 0, c.width, c.height);
      return window.jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'attemptBoth' });
    };
    let r = null;
    for (const [max, crop] of [[1200, 1], [1600, 0.6], [800, 1], [2000, 1], [1000, 0.45]]) { r = tryAt(max, crop); if (r && /\d{6,}/.test(r.data)) break; }
    if (!r || !/\d{6,}/.test(r.data)) { S.last = { kind: 'bad', title: 'Không đọc được thẻ', msg: 'Chụp gần hơn, đủ sáng, để mã QR nằm trọn trong ảnh.', t: Date.now() }; beep(false); render(); return; }
    scanCode(r.data, 'anh');
  } catch (e) { toast('Không đọc được ảnh: ' + ((e && e.message) || '')); }
}
let wake = null;
async function keepAwake(on) {
  try { if (on && !wake && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } else if (!on && wake) { await wake.release(); wake = null; } } catch (e) { wake = null; }
}

/* ---- Bảng công ---- */
function vBang() {
  const f = S.f; f.tab = f.tab || 'ngay'; f.d = f.d || isoOf(new Date()); f.m = f.m || f.d.slice(0, 7);
  subAll(f.tab === 'thang' ? f.m : f.d.slice(0, 7));
  const tabs = [['ngay', 'Theo ngày'], ['thang', 'Bảng công tháng'], ['luot', 'Lượt chấm']];
  return '<div class="head"><div><h1>Bảng công</h1><div class="sub">Lần quét đầu trong ca là giờ vào, lần cuối là giờ ra. Cho phép trễ ' + cfg().tre + ' phút.</div></div><div class="row"><button class="btn" data-act="exportX">Tải Excel</button></div></div>' +
    '<div class="row"><div class="seg">' + tabs.map(([k, l]) => '<button data-act="tab" data-arg="' + k + '" aria-pressed="' + (f.tab === k) + '">' + l + '</button>').join('') + '</div>' +
    (f.tab === 'thang' ? '<input type="month" id="bMonth" value="' + f.m + '" aria-label="Tháng">' : '<input type="date" id="bDate" value="' + f.d + '" aria-label="Ngày">') + '</div>' +
    (f.tab === 'ngay' ? bDay(f.d) : f.tab === 'thang' ? bMonth(f.m) : bScans(f.d));
}
function bDay(D) {
  const wd = workDays(S.all.p), list = staff(), now = Date.now();
  const rows = list.map(s => ({ s, r: wd[s.id + '|' + D], ca: caOf(s.id), w: shiftWin(D, caOf(s.id)) }));
  const st = x => x.r ? (x.r.ra ? '<span class="pill ok">Đã về</span>' : '<span class="pill info">Đang làm</span>') : now > x.w.a + cfg().tre * 6e4 && now < x.w.b ? '<span class="pill crit">Chưa chấm</span>' : '<span class="pill">Chưa chấm</span>';
  const n = rows.filter(x => x.r).length, late = rows.filter(x => x.r && x.r.muonX).length;
  return '<div class="kpis">' + kpi('Đã chấm công', n + '/' + list.length, 'người') + kpi('Đi muộn', late, 'quá ' + cfg().tre + ' phút') + kpi('Chưa chấm', list.length - n, '') + '</div>' +
    (list.length ? '<div class="tbl"><table><thead><tr><th>Nhân viên</th><th>Bộ phận</th><th>Ca</th><th>Vào</th><th>Ra</th><th class="n">Giờ làm</th><th>Trạng thái</th><th>Ghi chú</th></tr></thead><tbody>' +
      rows.map(x => '<tr><td><b>' + esc(x.s.ten) + '</b></td><td>' + esc(x.s.bp || '') + '</td><td>' + esc(x.ca.ten) + ' <span class="muted small">' + esc(x.ca.vao) + '–' + esc(x.ca.ra) + '</span></td><td class="mono">' + (x.r ? hm(x.r.vao) : '') + '</td><td class="mono">' + (x.r && x.r.ra ? hm(x.r.ra) : '') + '</td><td class="n">' + (x.r && x.r.gio ? n1(x.r.gio) : '') + '</td><td>' + st(x) + '</td><td>' + (x.r && x.r.muonX ? '<span class="pill warn">Muộn ' + x.r.muon + '′</span> ' : '') + (x.r && x.r.somX ? '<span class="pill warn">Về sớm ' + x.r.som + '′</span>' : '') + '</td></tr>').join('') + '</tbody></table></div>'
      : '<div class="card"><div class="empty"><h2>Chưa có nhân viên</h2><p>Thêm nhân viên và in thẻ ở mục Nhân viên &amp; thẻ.</p><button class="btn pri" data-act="go" data-arg="nhan-vien">Thêm nhân viên</button></div></div>');
}
function monthData(m) {
  const wd = workDays(S.all.p), n = daysIn(m);
  return staff().map(s => {
    const days = []; let cong = 0, gio = 0, muon = 0, phut = 0, thieu = 0;
    for (let i = 1; i <= n; i++) { const r = wd[s.id + '|' + m + '-' + pad(i)]; days.push(r || null); if (r) { cong += r.ra ? 1 : 0.5; gio += r.gio; if (r.muonX) { muon++; phut += r.muon; } if (!r.ra) thieu++; } }
    return { s, days, cong, gio, muon, phut, thieu };
  });
}
function bMonth(m) {
  const data = monthData(m), n = daysIn(m), dw = i => new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, i).getDay(), we = i => dw(i) === 0;
  const io = S.f.mv === 'io';
  const cell = (r, i) => { const c = we(i) ? ' we' : ''; if (!r) return '<td class="d off' + c + '">·</td>'; return '<td class="d' + (r.muonX ? ' late' : !r.ra ? ' half' : '') + c + (io ? ' io' : '') + '" title="' + dm(r.D) + ': vào ' + hm(r.vao) + (r.ra ? ', ra ' + hm(r.ra) : ', chưa có giờ ra') + (r.muonX ? ', muộn ' + r.muon + ' phút' : '') + (r.somX ? ', về sớm ' + r.som + ' phút' : '') + ' · ' + n1(r.gio) + ' giờ">' + (io ? hm(r.vao) + '<br>' + (r.ra ? hm(r.ra) : '–') : r.ra ? n1(r.gio) : 'V') + '</td>'; };
  return '<div class="row"><div class="seg"><button data-act="mv" data-arg="h" aria-pressed="' + !io + '">Số giờ làm</button><button data-act="mv" data-arg="io" aria-pressed="' + io + '">Giờ vào – ra</button></div><span class="small muted">' + (io ? 'Ô ghi giờ vào (trên) và giờ ra (dưới).' : 'Ô ghi số giờ làm. V = chỉ có giờ vào (tính nửa công).') + ' <span class="pill warn">vàng</span> đi muộn. Bấm Tải Excel để lấy bảng giờ vào – ra cả tháng.</span></div>' +
    (data.length ? '<div class="tbl tall"><table class="month"><thead><tr><th>Nhân viên</th>' + Array.from({ length: n }, (_, k) => '<th class="c' + (we(k + 1) ? ' we' : '') + '">' + (k + 1) + '<br><span style="font-weight:400">' + DOW[dw(k + 1)] + '</span></th>').join('') + '<th class="n">Công</th><th class="n">Giờ</th><th class="n">Muộn</th></tr></thead><tbody>' +
      data.map(x => '<tr><td class="name">' + esc(x.s.ten) + '</td>' + x.days.map((r, k) => cell(r, k + 1)).join('') + '<td class="n"><b>' + String(x.cong).replace('.', ',') + '</b></td><td class="n">' + n1(x.gio) + '</td><td class="n">' + (x.muon ? x.muon + ' (' + x.phut + '′)' : '') + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="empty">Chưa có nhân viên.</div>');
}
function bScans(D) {
  const list = Object.entries(S.all.p).filter(([, p]) => p.d === D).sort((a, b) => b[1].at - a[1].at), f = S.f, sl = staff();
  return '<div class="card"><h2>Chấm công tay</h2><p class="small muted">Dùng khi nhân viên quên thẻ hoặc quên quét. Lượt chấm tay ghi rõ lý do.</p>' +
    '<div class="row"><label class="f">Nhân viên<select id="mU">' + sl.map(s => '<option value="' + esc(s.id) + '"' + (f.mU === s.id ? ' selected' : '') + '>' + esc(s.ten) + '</option>').join('') + '</select></label><label class="f">Ngày<input type="date" id="mD" value="' + (f.mD || D) + '"></label><label class="f">Giờ<input type="time" id="mT" value="' + (f.mT || '') + '"></label><label class="f grow">Lý do<input id="mN" value="' + esc(f.mN || '') + '" placeholder="Ví dụ: quên thẻ"></label><button class="btn pri" data-act="manual" style="align-self:flex-end">Thêm</button></div></div>' +
    (list.length ? '<div class="tbl tall"><table><thead><tr><th>Giờ</th><th>Nhân viên</th><th>Cách</th><th>Ghi chú</th><th></th></tr></thead><tbody>' +
      list.map(([id, p]) => '<tr' + (p.huy ? ' class="muted"' : '') + '><td class="mono">' + hms(p.at) + '</td><td>' + esc(nameOf(p.u)) + '</td><td>' + thumb(p.th) + ' ' + esc(SRC[p.src] || p.src) + (p.huy ? ' <span class="pill">Đã hủy</span>' : '') + '</td><td class="small">' + esc([p.note, p.huy, p.kc != null ? 'độ lệch khuôn mặt ' + p.kc : ''].filter(x => typeof x === 'string' && x).join(' · ')) + '</td><td>' + (p.huy ? '' : '<button class="btn sm danger" data-act="void" data-arg="' + esc(id) + '">' + (f.sure === id ? 'Bấm lần nữa để hủy' : 'Hủy lượt') + '</button>') + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="empty">Không có lượt chấm nào ngày ' + dmy(D) + '.</div>');
}

/* ---- Nhân viên & thẻ ---- */
function cardSvg(ma, size) {
  if (!window.qrcode) return '';
  const q = window.qrcode(0, 'M'); q.addData(String(ma)); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let x = 0; x < n; x++) if (q.isDark(r, x)) d += 'M' + x + ' ' + r + 'h1v1h-1z';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '"' + (size ? ' width="' + size + '" height="' + size + '"' : '') + ' shape-rendering="crispEdges"><rect x="-2" y="-2" width="' + (n + 4) + '" height="' + (n + 4) + '" fill="#ffffff"/><path d="' + d + '" fill="#000000"/></svg>';
}
function vNv() {
  const f = S.f, all = staff(true), c = cfg(), e = f.edit;
  const form = e ? '<form class="card" id="nvForm" novalidate><h2>' + (e.id ? 'Sửa nhân viên' : 'Thêm nhân viên') + '</h2><div class="row">' +
    '<label class="f grow">Họ tên<input id="eTen" value="' + esc(e.ten || '') + '" maxlength="60"></label><label class="f">Bộ phận<input id="eBp" value="' + esc(e.bp || '') + '" maxlength="40" list="bpList"></label>' +
    '<label class="f">Ca<select id="eCa">' + c.ca.map(x => '<option value="' + esc(x.id) + '"' + ((e.ca || c.ca[0].id) === x.id ? ' selected' : '') + '>' + esc(x.ten) + ' ' + esc(x.vao) + '–' + esc(x.ra) + '</option>').join('') + '</select></label></div>' +
    '<datalist id="bpList">' + [...new Set(all.map(s => s.bp).filter(Boolean))].map(b => '<option value="' + esc(b) + '">').join('') + '</datalist>' +
    (e.id ? '<label class="row small"><input type="checkbox" id="eOn"' + (e.on !== false ? ' checked' : '') + '> Đang làm việc (bỏ tích khi nghỉ việc: thẻ hết dùng được, bảng công cũ giữ nguyên)</label>' : '') +
    '<div class="row"><button class="btn pri" type="submit">Lưu</button><button class="btn" type="button" data-act="nvCancel">Hủy</button>' + (e.id ? '<button class="btn danger" type="button" data-act="newCard" data-arg="' + esc(e.id) + '">' + (f.sureCard ? 'Bấm lần nữa: thẻ cũ sẽ hết dùng được' : 'Cấp thẻ mới (mất thẻ)') + '</button>' : '') + '</div></form>' : '';
  return enrollBox() + '<div class="head"><div><h1>Nhân viên &amp; thẻ</h1><div class="sub">Đăng ký khuôn mặt để chấm công bằng khuôn mặt. Thẻ QR dùng dự phòng.</div></div><div class="row"><button class="btn" data-act="printCards">In thẻ</button><button class="btn pri" data-act="nvAdd">+ Thêm nhân viên</button></div></div>' + form +
    (all.length ? '<div class="tbl"><table><thead><tr><th>Khuôn mặt</th><th>Họ tên</th><th>Bộ phận</th><th>Ca</th><th>Thẻ QR</th><th>Trạng thái</th><th></th></tr></thead><tbody>' +
      all.map(s => '<tr' + (s.on === false ? ' class="muted"' : '') + '><td>' + (S.fc[s.id] && S.fc[s.id].d && S.fc[s.id].d.length ? '<span class="cellx">' + thumb(S.fc[s.id].th) + '<span class="pill ok">Đã đăng ký</span></span>' : '<span class="pill">Chưa đăng ký</span>') + '</td><td><b>' + esc(s.ten) + '</b></td><td>' + esc(s.bp || '') + '</td><td>' + esc(caOf(s.id).ten) + '</td><td><span class="cellx"><span class="mini-qr">' + cardSvg(s.ma, 44) + '</span><span class="mono small">' + fmtMa(s.ma) + '</span></span></td><td>' + (s.on === false ? '<span class="pill">Đã nghỉ</span>' : '<span class="pill ok">Đang làm</span>') + '</td><td><span class="cellx"><button class="btn sm" data-act="enroll" data-arg="' + esc(s.id) + '">Khuôn mặt</button><button class="btn sm" data-act="nvEdit" data-arg="' + esc(s.id) + '">Sửa</button></span></td></tr>').join('') + '</tbody></table></div>'
      : '<div class="card"><div class="empty"><h2>Chưa có nhân viên</h2><p>Thêm từng người, hoặc dán cả danh sách vào ô dưới.</p></div></div>') +
    '<details class="card"' + (all.length ? '' : ' open') + '><summary><b>Thêm nhiều người cùng lúc</b></summary><p class="small muted">Mỗi dòng một người: <span class="mono">Họ tên | Bộ phận | Ca</span>. Bộ phận và ca có thể bỏ trống; ca ghi đúng tên ca ở mục Cài đặt (ví dụ Ca đêm).</p><textarea id="bulk" rows="6" style="width:100%;border:1px solid var(--line);border-radius:8px;padding:8px;background:var(--surface)" placeholder="Nguyễn Thị Lan | Đóng gói | Ca ngày">' + esc(f.bulk || '') + '</textarea><div class="row"><button class="btn pri" data-act="bulkAdd">Thêm danh sách</button></div></details>' +
    '<div class="card"><h2>Cách in thẻ</h2><ol class="steps"><li>Bấm <b>In thẻ</b>: khung xem trước các trang A4 mở ra (10 thẻ một trang, cỡ thẻ ATM).</li><li>Bấm <b>Ctrl+P</b> để in. Chọn tỉ lệ <b>100%</b>, lề <b>Không có</b>. Nếu bản in ra cả trang claude.ai thay vì trang thẻ, bấm <b>Không in được? Tải PDF</b> rồi in file PDF.</li><li>Cắt, ép plastic, phát cho từng người. Mất thẻ thì bấm Sửa › Cấp thẻ mới.</li></ol></div>';
}
/* ---- Đăng ký khuôn mặt ---- */
function enrollBox() {
  const f = S.f, id = f.enrollId; if (!id || !S.nv[id]) return '';
  const cur = S.fc[id], sm = f.samples || [];
  return '<div class="card" id="enrollBox"><div class="row"><h2 class="grow">Đăng ký khuôn mặt: ' + esc(S.nv[id].ten) + '</h2><button class="btn" data-act="enrollClose">Đóng</button></div>' +
    '<p class="small muted">Chụp 3 ảnh: nhìn thẳng, hơi quay trái, hơi quay phải. Đủ sáng, không đeo khẩu trang hay kính đen. Web chỉ lưu đặc trưng khuôn mặt và 1 ảnh nhỏ, không lưu ảnh gốc. Khuôn mặt là dữ liệu cá nhân nhạy cảm: cần nhân viên đồng ý trước khi đăng ký.</p>' +
    (cur && cur.d ? '<div class="banner ok"><span>Đã đăng ký ' + cur.d.length + ' ảnh. Lưu ảnh mới sẽ thay toàn bộ ảnh cũ.</span>' + thumb(cur.th) + '</div>' : '') +
    '<div class="row"><button class="btn pri" data-act="enrollShot">Chụp ảnh</button><button class="btn" data-act="enrollPick">Chọn ảnh có sẵn</button><span class="small">' + esc(f.enMsg || FACE.msg || '') + '</span></div>' +
    (sm.length ? '<div class="samples">' + sm.map((x, i) => '<div class="sample"><img alt="Ảnh ' + (i + 1) + '" src="' + x.th + '"><button type="button" data-act="enrollRm" data-arg="' + i + '" aria-label="Bỏ ảnh ' + (i + 1) + '">×</button></div>').join('') + '</div>' : '') +
    '<div class="row"><button class="btn pri" data-act="enrollSave"' + (sm.length ? '' : ' disabled') + '>Lưu khuôn mặt (' + sm.length + ' ảnh)</button>' +
    (cur && cur.d ? '<button class="btn danger" data-act="enrollDel">' + (f.sureDel ? 'Bấm lần nữa để xóa' : 'Xóa khuôn mặt đã đăng ký') + '</button>' : '') + '</div></div>';
}
async function enrollAdd(files) {
  const f = S.f, id = f.enrollId; if (!id || !files.length) return;
  f.samples = f.samples || [];
  for (const file of files) {
    f.enMsg = 'Đang đọc ảnh…'; render();
    try {
      const r = await faceOf(file);
      if (!r) { f.enMsg = 'Không thấy khuôn mặt trong ảnh. Chụp lại gần hơn, đủ sáng.'; continue; }
      const other = matchFace(r.d, id)[0];
      if (other && other.k < 0.4) { f.enMsg = 'Ảnh này giống khuôn mặt của ' + nameOf(other.u) + ' đã đăng ký. Kiểm tra lại người trong ảnh.'; continue; }
      if (f.samples.length && Math.min(...f.samples.map(x => fdist(x.d, r.d))) > 0.6) { f.enMsg = 'Ảnh này không giống các ảnh trước. Chụp lại đúng người.'; continue; }
      f.samples.push(r); f.enMsg = 'Đã thêm ảnh ' + f.samples.length + (r.n > 1 ? ' (ảnh có ' + r.n + ' người, đã lấy khuôn mặt lớn nhất)' : '') + '.';
    } catch (e) { f.enMsg = 'Không đọc được ảnh: ' + ((e && e.message) || ''); }
  }
  render();
}
function newMa(more) { let m; do { const b = crypto.getRandomValues(new Uint32Array(2)); m = String(b[0] % 1e5).padStart(5, '0') + String(b[1] % 1e5).padStart(5, '0'); } while (byMa(m) || m[0] === '0' || (more && Object.values(more).some(x => x && x.ma === m))); return m; }
async function saveNv(id, rec) {
  const ref = S.db.doc(DP.nv), s = await ref.get(), cur = clone((s.exists && s.data().a) || {});
  if (id) cur[id] = rec;
  await ref.set({ a: cur, at: Date.now() });
}
// Thẻ cỡ ATM (85,6 × 54 mm) vẽ lên canvas 300 dpi rồi ghép vào PDF khổ A4, 2 cột × 5 hàng
async function cardsPdf() {
  const list = staff(), PX = 300 / 25.4, W = Math.round(85.6 * PX), H = Math.round(54 * PX), mm = v => Math.round(v * PX);
  try { await Promise.all([document.fonts.load('700 40px "Be Vietnam Pro"'), document.fonts.load('400 40px "Be Vietnam Pro"'), document.fonts.load('500 40px "Roboto Mono"')]); } catch (e) { /* dùng font máy */ }
  const F = '"Be Vietnam Pro", "Segoe UI", Arial, sans-serif', FM = '"Roboto Mono", Consolas, monospace';
  const draw = s => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    g.setLineDash([mm(1.2), mm(1)]); g.strokeStyle = '#9aa39f'; g.lineWidth = mm(0.25); g.strokeRect(mm(0.2), mm(0.2), W - mm(0.4), H - mm(0.4)); g.setLineDash([]);
    g.fillStyle = '#1c6b5a'; g.font = '700 ' + mm(3.2) + 'px ' + F; g.textBaseline = 'alphabetic'; g.fillText('AN TÂM', mm(3.5), mm(6.5));
    g.font = '600 ' + mm(2.8) + 'px ' + F; g.textAlign = 'right'; g.fillText('THẺ CHẤM CÔNG', W - mm(3.5), mm(6.5)); g.textAlign = 'left';
    g.fillRect(mm(3.5), mm(8), W - mm(7), mm(0.45));
    const q = window.qrcode(0, 'M'); q.addData(String(s.ma)); q.make();
    const n = q.getModuleCount(), size = mm(38), cell = size / (n + 2), x0 = mm(3), y0 = mm(11.5);
    g.fillStyle = '#000000';
    for (let r = 0; r < n; r++) for (let x = 0; x < n; x++) if (q.isDark(r, x)) g.fillRect(Math.floor(x0 + (x + 1) * cell), Math.floor(y0 + (r + 1) * cell), Math.ceil(cell), Math.ceil(cell));
    const tx = mm(44), maxW = W - tx - mm(3);
    g.fillStyle = '#000000'; let fs = mm(4.6); g.font = '700 ' + fs + 'px ' + F;
    const words = String(s.ten).split(/\s+/), lines = []; let ln = '';
    for (const w of words) { const t = ln ? ln + ' ' + w : w; if (g.measureText(t).width > maxW && ln) { lines.push(ln); ln = w; } else ln = t; }
    if (ln) lines.push(ln);
    let y = mm(19); lines.slice(0, 3).forEach(l => { g.fillText(l, tx, y); y += fs * 1.2; });
    g.font = '400 ' + mm(3.2) + 'px ' + F; g.fillStyle = '#333333';
    [s.bp, caOf(s.id).ten].filter(Boolean).forEach(t => { y += mm(0.6); g.fillText(t, tx, y, maxW); y += mm(4.2); });
    g.font = '500 ' + mm(3.6) + 'px ' + FM; g.fillStyle = '#000000'; g.fillText(fmtMa(s.ma), tx, H - mm(6), maxW);
    return c.toDataURL('image/png');
  };
  const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }), cw = 85.6, ch = 54, gx = 6, gy = 3, left = (210 - 2 * cw - gx) / 2, top = (297 - 5 * ch - 4 * gy) / 2;
  list.forEach((s, i) => {
    const k = i % 10; if (i && !k) pdf.addPage();
    pdf.addImage(draw(s), 'PNG', left + (k % 2) * (cw + gx), top + Math.floor(k / 2) * (ch + gy), cw, ch, undefined, 'FAST');
  });
  return pdf.output('blob');
}
function openPrint() {
  const list = staff(), host = $('#printDlg');
  const card = s => '<div class="pc-card"><div class="pc-top"><span>AN TÂM</span><span>THẺ CHẤM CÔNG</span></div><div class="pc-body"><div class="pc-qr">' + cardSvg(s.ma) + '</div><div class="pc-info"><div class="pc-name">' + esc(s.ten) + '</div><div>' + esc(s.bp || '') + '</div><div>' + esc(caOf(s.id).ten) + '</div><div class="pc-ma">' + fmtMa(s.ma) + '</div></div></div></div>';
  const pages = []; for (let i = 0; i < list.length; i += 10) pages.push('<div class="pc-page">' + list.slice(i, i + 10).map(card).join('') + '</div>');
  host.innerHTML = '<div class="pd-bar"><b class="grow">In thẻ chấm công · ' + list.length + ' thẻ · ' + pages.length + ' trang A4</b><span class="small">Bấm <kbd>Ctrl</kbd>+<kbd>P</kbd> (máy Mac: <kbd>⌘</kbd>+<kbd>P</kbd>) để in. Tỉ lệ 100%, lề Không có.</span><button class="btn" data-act="cards">Không in được? Tải PDF</button><button class="btn pri" data-act="closePrint" id="pdClose">Đóng</button></div><div class="pd-pages">' + pages.join('') + '</div>';
  host.hidden = false; const b = $('#pdClose'); if (b) b.focus();
}
function cardsFile() {
  const list = staff(), c = cfg();
  const card = s => '<div class="card"><div class="top"><b>AN TÂM</b><span>THẺ CHẤM CÔNG</span></div><div class="body"><div class="qr">' + cardSvg(s.ma) + '</div><div class="info"><div class="name">' + esc(s.ten) + '</div><div>' + esc(s.bp || '') + '</div><div>' + esc(caOf(s.id).ten) + '</div><div class="ma">' + fmtMa(s.ma) + '</div></div></div></div>';
  return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Thẻ chấm công An Tâm</title><style>@page{size:A4;margin:10mm}body{margin:0;font-family:Arial,sans-serif;color:#000}' +
    '.sheet{display:grid;grid-template-columns:repeat(2,85.6mm);grid-auto-rows:54mm;gap:4mm 6mm;justify-content:center}' +
    '.card{border:0.3mm dashed #888;border-radius:3mm;padding:3mm;box-sizing:border-box;display:grid;grid-template-rows:auto 1fr;gap:2mm;break-inside:avoid;overflow:hidden}' +
    '.top{display:flex;justify-content:space-between;font-size:3.2mm;border-bottom:0.4mm solid #1c6b5a;padding-bottom:1mm;color:#1c6b5a}.body{display:grid;grid-template-columns:38mm 1fr;gap:3mm;align-items:center}' +
    '.qr svg{width:38mm;height:38mm;display:block}.info{font-size:3.2mm;display:grid;gap:1mm}.name{font-size:4.2mm;font-weight:bold;line-height:1.2}.ma{font-family:monospace;font-size:3.4mm;letter-spacing:0.3mm;margin-top:2mm}' +
    'p.note{font-size:3.5mm;color:#555;text-align:center}@media print{p.note{display:none}}</style></head><body><p class="note">Bấm Ctrl+P (hoặc ⌘+P) để in. Chọn khổ A4, tỉ lệ 100%.</p><div class="sheet">' + list.map(card).join('') + '</div></body></html>';
}

/* ---- Cài đặt ---- */
function vSet() {
  const c = cfg(), e = S.f.ca || c.ca.map(x => Object.assign({}, x)); S.f.ca = e;
  return '<div class="head"><div><h1>Cài đặt</h1><div class="sub">Ca làm việc và số phút cho phép trễ</div></div></div>' +
    '<div class="grid2"><div class="card"><h2>Ca làm việc</h2><div class="tbl"><table><thead><tr><th>Tên ca</th><th>Vào</th><th>Ra</th><th></th></tr></thead><tbody>' +
    e.map((x, i) => '<tr><td><input id="caT' + i + '" value="' + esc(x.ten) + '" style="width:9em"></td><td><input type="time" id="caV' + i + '" value="' + esc(x.vao) + '"></td><td><input type="time" id="caR' + i + '" value="' + esc(x.ra) + '"></td><td>' + (e.length > 1 ? '<button class="btn sm danger" data-act="caDel" data-arg="' + i + '">Xóa</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>' +
    '<p class="small muted">Giờ ra nhỏ hơn giờ vào là ca qua đêm: giờ ra sáng hôm sau tính cho ngày vào ca.</p><div class="row"><button class="btn" data-act="caAdd">+ Thêm ca</button><button class="btn pri" data-act="caSave">Lưu ca</button></div></div>' +
    '<div class="card"><h2>Đi muộn, về sớm</h2><label class="f">Cho phép trễ (phút)<input type="number" id="sTre" min="0" max="120" value="' + c.tre + '" style="width:8em"></label><p class="small muted">Vào sau giờ vào ca quá số phút này là đi muộn; ra trước giờ ra ca quá số phút này là về sớm.</p><div class="row"><button class="btn pri" data-act="saveTre">Lưu</button></div>' +
    '<h2>Cách chấm công</h2><p class="small muted">Chọn ở mục Máy chấm công, mỗi máy nhớ lựa chọn riêng. <b>Khuôn mặt</b>: nhân viên bấm nút, nhìn vào camera rồi chụp; cần đăng ký khuôn mặt trước ở mục Nhân viên &amp; thẻ. <b>Thẻ QR – camera</b>: chụp thẻ. <b>Thẻ QR – máy đọc USB</b> (loại đọc mã 2D): chỉ cần đưa thẻ.</p><p class="small muted">Ngưỡng nhận diện: độ lệch khuôn mặt ≤ ' + FACE_OK + ' là khớp. Mỗi lượt chấm bằng khuôn mặt lưu kèm ảnh nhỏ để quản lý đối chiếu ở mục Bảng công › Lượt chấm.</p></div></div>';
}
function readCa() { const e = S.f.ca || []; return e.map((x, i) => ({ id: x.id, ten: ($('#caT' + i) || {}).value || x.ten, vao: ($('#caV' + i) || {}).value || x.vao, ra: ($('#caR' + i) || {}).value || x.ra })); }
async function saveSet(patch, msg) {
  try { const ref = S.db.doc(DP.set), s = await ref.get(); if (s.exists) await ref.update(patch); else await ref.set(Object.assign({}, DEF, patch)); toast(msg); }
  catch (e) { toast('Chưa lưu được: ' + ((e && e.message) || 'lỗi kết nối')); }
}

/* ---- Tải file ---- */
async function save(filename, data) {
  const dl = await window.claude?.use?.('downloads'); if (!dl) { toast('Trang này chưa được phép tải file xuống.'); return; }
  try { await dl.save({ filename, data }); } catch (e) { if (e && e.code !== 'declined') toast('Không tải được file: ' + (e.message || e.code)); }
}
function exportX() {
  if (!window.XLSX) { toast('Chưa tải xong bộ tạo Excel.'); return; }
  const f = S.f, m = f.tab === 'thang' ? f.m : (f.d || isoOf(new Date())).slice(0, 7), wb = XLSX.utils.book_new();
  const add = (t, rows) => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), t);
  const data = monthData(m), n = daysIn(m), c = cfg(), dw = i => new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, i).getDay();
  // Sheet 1: giờ vào – ra từng ngày, mỗi nhân viên 2 dòng (Vào / Ra); * = đi muộn hoặc về sớm quá số phút cho phép
  {
    const days = Array.from({ length: n }, (_, k) => k + 1), H = 4, rows = [
      ['BẢNG CHẤM CÔNG THÁNG ' + m.slice(5) + '/' + m.slice(0, 4) + ' – GIỜ VÀO, GIỜ RA'],
      ['Lần quét đầu trong ca là giờ vào, lần cuối là giờ ra. * = đi muộn / về sớm quá ' + c.tre + ' phút. Ô trống = không chấm công. Ra trống mà có Vào = thiếu giờ ra (tính nửa công).'],
      ['STT', 'Nhân viên', 'Bộ phận', 'Ca', '', ...days, 'Ngày công', 'Tổng giờ', 'Đi muộn (lần)', 'Phút muộn', 'Về sớm (lần)', 'Thiếu giờ ra'],
      ['', '', '', '', '', ...days.map(i => DOW[dw(i)]), '', '', '', '', '', '']];
    const merges = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 10 } }, { s: { r: 1, c: 0 }, e: { r: 1, c: 20 } }];
    data.forEach((x, i) => {
      const ca = caOf(x.s.id), som = x.days.filter(r => r && r.somX).length, r0 = H + i * 2;
      rows.push([i + 1, x.s.ten, x.s.bp || '', ca.ten + ' ' + ca.vao + '–' + ca.ra, 'Vào', ...x.days.map(r => r ? hm(r.vao) + (r.muonX ? '*' : '') : ''), x.cong, Math.round(x.gio * 10) / 10, x.muon, x.phut, som, x.thieu]);
      rows.push(['', '', '', '', 'Ra', ...x.days.map(r => r && r.ra ? hm(r.ra) + (r.somX ? '*' : '') : ''), '', '', '', '', '', '']);
      [0, 1, 2, 3].concat(Array.from({ length: 6 }, (_, k) => 5 + n + k)).forEach(col => merges.push({ s: { r: r0, c: col }, e: { r: r0 + 1, c: col } }));
    });
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!merges'] = merges;
    ws['!cols'] = [{ wch: 5 }, { wch: 24 }, { wch: 14 }, { wch: 20 }, { wch: 5 }, ...days.map(() => ({ wch: 6.5 })), { wch: 10 }, { wch: 9 }, { wch: 12 }, { wch: 10 }, { wch: 12 }, { wch: 12 }];
    XLSX.utils.book_append_sheet(wb, ws, 'Giờ vào-ra ' + m.slice(5) + '-' + m.slice(0, 4));
  }
  add('Bảng công ' + m.slice(5) + '-' + m.slice(0, 4), [['Nhân viên', 'Bộ phận', ...Array.from({ length: n }, (_, k) => k + 1), 'Ngày công', 'Tổng giờ', 'Số lần muộn', 'Phút muộn', 'Thiếu giờ ra']].concat(
    data.map(x => [x.s.ten, x.s.bp || '', ...x.days.map(r => r ? (r.ra ? Math.round(r.gio * 10) / 10 : 'V') : ''), x.cong, Math.round(x.gio * 10) / 10, x.muon, x.phut, x.thieu])));
  const det = []; data.forEach(x => x.days.forEach(r => { if (r) det.push([x.s.ten, x.s.bp || '', dmy(r.D), r.ca.ten, hm(r.vao), r.ra ? hm(r.ra) : '', Math.round(r.gio * 100) / 100, r.muonX ? r.muon : 0, r.somX ? r.som : 0]); }));
  add('Chi tiết', [['Nhân viên', 'Bộ phận', 'Ngày', 'Ca', 'Giờ vào', 'Giờ ra', 'Giờ làm', 'Muộn (phút)', 'Về sớm (phút)']].concat(det));
  add('Lượt chấm', [['Ngày', 'Giờ', 'Nhân viên', 'Cách', 'Ghi chú']].concat(Object.values(S.all.p).filter(p => p.d.slice(0, 7) === m).sort((a, b) => a.at - b.at).map(p => [dmy(p.d), hms(p.at), nameOf(p.u), (SRC[p.src] || p.src) + (p.huy ? ' (đã hủy)' : ''), [p.note, typeof p.huy === 'string' ? p.huy : ''].filter(Boolean).join(' · ')])));
  save('Bang_cong_' + m + '.xlsx', new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })]));
}
function toast(t) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; $('#toasts').appendChild(el); setTimeout(() => el.remove(), 4500); }

/* ============ Sự kiện ============ */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el) { if (S.view === 'may') setTimeout(focusScan, 0); return; }
  const a = el.dataset.act, arg = el.dataset.arg;
  if (a === 'go') go(arg);
  else if (a === 'arm') { S.f.armed = true; beep(true); keepAwake(true); if (DEV.mode === 'face') faceReady().catch(() => {}); render(); }
  else if (a === 'full') { S.f.full = !S.f.full; try { if (S.f.full) await document.documentElement.requestFullscreen(); else if (document.fullscreenElement) await document.exitFullscreen(); } catch (x) { /* máy không hỗ trợ */ } render(); }
  else if (a === 'snap') { const i = $('#snap'); i.setAttribute('capture', DEV.cam); if (!S.f.armed) { S.f.armed = true; keepAwake(true); } i.click(); }
  else if (a === 'mode') { DEV.mode = arg; ls.set('mode2', arg); if (arg === 'face' && S.f.armed) faceReady().catch(() => {}); render(); }
  else if (a === 'camSide') { DEV.cam = arg; ls.set('cam', arg); render(); }
  else if (a === 'tab') { S.f.tab = arg; render(); }
  else if (a === 'mv') { S.f.mv = arg; render(); }
  else if (a === 'exportX') exportX();
  else if (a === 'enroll') { S.f.enrollId = arg; S.f.samples = []; S.f.enMsg = ''; S.f.sureDel = false; S.f.edit = null; faceReady().catch(() => {}); render(); window.scrollTo(0, 0); }
  else if (a === 'enrollClose') { S.f.enrollId = null; S.f.samples = []; render(); }
  else if (a === 'enrollShot' || a === 'enrollPick') { const i = $('#enrollIn'); if (a === 'enrollShot') { i.setAttribute('capture', DEV.cam); i.removeAttribute('multiple'); } else { i.removeAttribute('capture'); i.setAttribute('multiple', ''); } i.click(); }
  else if (a === 'enrollRm') { S.f.samples.splice(+arg, 1); render(); }
  else if (a === 'enrollSave') {
    const id = S.f.enrollId, sm = S.f.samples || []; if (!id || !sm.length) return;
    try { await S.db.doc(DP.fc + '/' + id).set({ d: sm.map(x => x.d), th: sm[0].th, n: sm.length, at: Date.now() }); toast('Đã lưu khuôn mặt của ' + nameOf(id) + '.'); S.f.enrollId = null; S.f.samples = []; render(); }
    catch (x) { toast('Chưa lưu được: ' + ((x && x.message) || 'lỗi kết nối')); }
  }
  else if (a === 'enrollDel') {
    if (!S.f.sureDel) { S.f.sureDel = true; render(); return; }
    S.f.sureDel = false; const id = S.f.enrollId;
    try { await S.db.doc(DP.fc + '/' + id).delete(); toast('Đã xóa khuôn mặt của ' + nameOf(id) + '.'); render(); } catch (x) { toast('Chưa xóa được: ' + ((x && x.message) || 'lỗi kết nối')); }
  }
  else if (a === 'printCards') { if (!staff().length) { toast('Chưa có nhân viên để in thẻ.'); return; } openPrint(); }
  else if (a === 'closePrint') { $('#printDlg').hidden = true; $('#printDlg').innerHTML = ''; }
  else if (a === 'cards') {
    if (!staff().length) { toast('Chưa có nhân viên để in thẻ.'); return; }
    if (!window.jspdf || !window.qrcode) { save('The_cham_cong_An_Tam.html', new Blob([cardsFile()], { type: 'text/html' })); return; }
    el.disabled = true; el.textContent = 'Đang tạo PDF…';
    try { save('The_cham_cong_An_Tam.pdf', await cardsPdf()); } catch (x) { toast('Không tạo được PDF: ' + ((x && x.message) || '')); }
    el.disabled = false; el.textContent = 'Không in được? Tải PDF';
  }
  else if (a === 'nvAdd') { S.f.edit = { ten: '', bp: '', ca: cfg().ca[0].id }; S.f.sureCard = false; render(); const i = $('#eTen'); if (i) i.focus(); }
  else if (a === 'nvEdit') { S.f.edit = Object.assign({ id: arg }, S.nv[arg]); S.f.sureCard = false; render(); window.scrollTo(0, 0); }
  else if (a === 'nvCancel') { S.f.edit = null; render(); }
  else if (a === 'newCard') {
    if (!S.f.sureCard) { S.f.sureCard = true; render(); return; }
    S.f.sureCard = false; const rec = Object.assign({}, S.nv[arg], { ma: newMa(), at: Date.now() });
    try { await saveNv(arg, rec); S.f.edit = Object.assign({ id: arg }, rec); toast('Đã cấp thẻ mới cho ' + rec.ten + '. bấm In thẻ để in lại.'); } catch (x) { toast('Chưa lưu được: ' + ((x && x.message) || 'lỗi kết nối')); }
  }
  else if (a === 'bulkAdd') {
    const lines = ($('#bulk').value || '').split('\n').map(s => s.trim()).filter(Boolean); if (!lines.length) { toast('Dán danh sách, mỗi dòng một người.'); return; }
    const c = cfg(), ref = S.db.doc(DP.nv);
    try {
      const s = await ref.get(), cur = clone((s.exists && s.data().a) || {}); let n = 0;
      for (const l of lines) { const [ten, bp, caT] = l.split('|').map(x => (x || '').trim()); if (!ten) continue; const ca = c.ca.find(x => x.ten.toLowerCase() === (caT || '').toLowerCase()) || c.ca[0]; const id = 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); cur[id] = { ten, bp: bp || '', ca: ca.id, ma: newMa(cur), on: true, at: Date.now() }; n++; }
      await ref.set({ a: cur, at: Date.now() }); S.f.bulk = ''; toast('Đã thêm ' + n + ' nhân viên.'); render();
    } catch (x) { toast('Chưa lưu được: ' + ((x && x.message) || 'lỗi kết nối')); }
  }
  else if (a === 'manual') {
    const u = $('#mU').value, d = $('#mD').value, t = $('#mT').value, note = $('#mN').value.trim();
    S.f.mU = u; S.f.mD = d; S.f.mT = t; S.f.mN = note;
    if (!u || !d || !t) { toast('Chọn nhân viên, ngày và giờ.'); return; }
    if (!note) { toast('Ghi lý do chấm tay.'); return; }
    const ms = at(d, t), id = d.replace(/-/g, '') + '-' + u + '-tay' + Date.now().toString(36);
    try { await S.db.doc('cc/' + d.slice(0, 7) + '/p/' + id).set({ d, u, at: ms, src: 'tay', note }); S.f.mT = ''; S.f.mN = ''; toast('Đã thêm lượt chấm tay ' + hm(ms) + ' cho ' + nameOf(u) + '.'); render(); }
    catch (x) { toast('Chưa lưu được: ' + ((x && x.message) || 'lỗi kết nối')); }
  }
  else if (a === 'void') {
    if (S.f.sure !== arg) { S.f.sure = arg; render(); return; }
    S.f.sure = ''; const p = S.all.p[arg]; if (!p) return;
    try { await S.db.doc('cc/' + p.d.slice(0, 7) + '/p/' + arg).update({ huy: 'Hủy lúc ' + hm(Date.now()) + ' ' + dm(isoOf(new Date())) }); toast('Đã hủy lượt chấm.'); }
    catch (x) { toast('Chưa lưu được: ' + ((x && x.message) || 'lỗi kết nối')); }
  }
  else if (a === 'saveTre') saveSet({ tre: Math.max(0, Math.min(120, +$('#sTre').value || 0)) }, 'Đã lưu.');
  else if (a === 'caAdd') { const e2 = readCa(); e2.push({ id: 'ca' + Date.now().toString(36), ten: 'Ca mới', vao: '08:00', ra: '17:00' }); S.f.ca = e2; render(); }
  else if (a === 'caDel') { const e2 = readCa(), x = e2[+arg]; if (staff(true).some(s => s.ca === x.id)) { toast('Còn nhân viên thuộc ' + x.ten + '. Chuyển họ sang ca khác trước.'); return; } e2.splice(+arg, 1); S.f.ca = e2; render(); }
  else if (a === 'caSave') { const e2 = readCa(); if (e2.some(x => !x.ten.trim() || !x.vao || !x.ra)) { toast('Mỗi ca cần tên, giờ vào và giờ ra.'); return; } await saveSet({ ca: e2 }, 'Đã lưu ca làm việc.'); S.f.ca = null; render(); }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'nvForm') return; e.preventDefault();
  const ed = S.f.edit, ten = $('#eTen').value.trim(); if (!ten) { toast('Nhập họ tên.'); return; }
  const id = ed.id || 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const rec = { ten, bp: $('#eBp').value.trim(), ca: $('#eCa').value, ma: ed.ma || newMa(), on: ed.id ? $('#eOn').checked : true, at: Date.now() };
  try { await saveNv(id, rec); S.f.edit = null; toast(ed.id ? 'Đã lưu ' + ten + '.' : 'Đã thêm ' + ten + '. Mã thẻ ' + fmtMa(rec.ma) + '.'); render(); }
  catch (x) { toast('Chưa lưu được: ' + ((x && x.message) || 'lỗi kết nối')); }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.id === 'snap') { const f = el.files[0]; el.value = ''; if (DEV.mode === 'face' && S.view === 'may') facePunch(f); else readPhoto(f); }
  else if (el.id === 'enrollIn') { const fs = [...el.files]; el.value = ''; enrollAdd(fs); }
  else if (el.id === 'bDate') { S.f.d = el.value || isoOf(new Date()); render(); }
  else if (el.id === 'bMonth') { S.f.m = el.value || isoOf(new Date()).slice(0, 7); render(); }
});
document.addEventListener('input', e => { if (e.target.id === 'bulk') S.f.bulk = e.target.value; });
// Máy đọc mã gõ số rồi Enter vào ô #scan (ô luôn được giữ tiêu điểm ở mục Máy chấm công)
document.addEventListener('keydown', e => {
  if (e.target.id === 'scan' && e.key === 'Enter') { e.preventDefault(); const v = e.target.value; e.target.value = ''; if (!S.f.armed) { S.f.armed = true; keepAwake(true); } scanCode(v, 'the'); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#printDlg').hidden) { $('#printDlg').hidden = true; $('#printDlg').innerHTML = ''; } });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && S.f.full) { S.f.full = false; render(); } });
window.addEventListener('hashchange', () => { route(); render(); });
setInterval(() => {
  const c = $('#clock'); if (c) c.textContent = hm(Date.now());
  if (S.view === 'may') { if (S.f.armed) keepAwake(true); if (S.last && S.last.t && Date.now() - S.last.t > 12000 && Date.now() - S.last.t < 13100) render(); focusScan(); } else keepAwake(false);
}, 1000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.view === 'may' && S.f.armed) { wake = null; keepAwake(true); } });

/* ============ Khởi động ============ */
(async function init() {
  route(); render();
  const c = window.claude;
  const [db, user] = c && c.use ? await Promise.all([c.use('db').catch(() => null), c.use('user').catch(() => null)]) : [null, null];
  S.db = db; S.user = user;
  if (user) { try { S.admin = !!(await user.canEdit()); } catch (e) { S.admin = false; } }
  if (db && S.admin) {
    db.doc(DP.set).onSnapshot(s => { S.set = s.exists ? s.data() : null; bump(); }, dbErr);
    db.doc(DP.nv).onSnapshot(s => { S.nv = (s.exists && s.data().a) || {}; S.nvLoaded = true; bump(); }, dbErr);
    db.collection(DP.fc).onSnapshot(q => { const m = {}; q.docs.forEach(d => { m[d.id] = d.data(); }); S.fc = m; bump(); }, dbErr);
  }
  S.ready = true; render();
})();

}
