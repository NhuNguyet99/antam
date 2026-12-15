(window.HOP_TPL = window.HOP_TPL || {})["hop-quy"] = "<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>\n<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap\">\n<style>\n/* Bố cục: thanh trên cố định (số dư + Thu/Chi), dưới là 5 màn: Tổng quan · Sổ quỹ · Báo cáo · Kiểm quỹ · Cài đặt */\n:root {\n  --bg: #eef3f1; --surface: #ffffff; --sunk: #f6f9f8; --ink: #14201e; --muted: #566763;\n  --line: #d6e0dd; --accent: #0b6b62; --accent-soft: #dcefeb; --accent-ink: #ffffff;\n  --thu: #17773a; --thu-soft: #e2f3e7; --chi: #b2351e; --chi-soft: #fbe7e2; --warn: #9a5f00; --warn-soft: #fff1d6;\n  --shadow: 0 1px 2px rgba(16, 40, 36, .06), 0 6px 24px rgba(16, 40, 36, .06);\n  --f-ui: \"Be Vietnam Pro\", \"Segoe UI\", system-ui, -apple-system, sans-serif;\n  --f-num: \"IBM Plex Mono\", ui-monospace, \"SFMono-Regular\", Menlo, Consolas, monospace;\n  --r: 10px;\n}\n@media (prefers-color-scheme: dark) { :root:not([data-theme=\"light\"]) {\n  --bg: #0e1715; --surface: #15211e; --sunk: #111b19; --ink: #e3ecea; --muted: #97a9a5; --line: #2a3a37;\n  --accent: #3dbfac; --accent-soft: #173733; --accent-ink: #052019;\n  --thu: #5cc683; --thu-soft: #15301f; --chi: #f08066; --chi-soft: #3a1b14; --warn: #f0b552; --warn-soft: #3a2b0f;\n  --shadow: 0 1px 2px rgba(0,0,0,.3), 0 6px 24px rgba(0,0,0,.25); color-scheme: dark } }\n:root[data-theme=\"dark\"] {\n  --bg: #0e1715; --surface: #15211e; --sunk: #111b19; --ink: #e3ecea; --muted: #97a9a5; --line: #2a3a37;\n  --accent: #3dbfac; --accent-soft: #173733; --accent-ink: #052019;\n  --thu: #5cc683; --thu-soft: #15301f; --chi: #f08066; --chi-soft: #3a1b14; --warn: #f0b552; --warn-soft: #3a2b0f;\n  --shadow: 0 1px 2px rgba(0,0,0,.3), 0 6px 24px rgba(0,0,0,.25); color-scheme: dark }\n\n* { box-sizing: border-box }\nbody { background: var(--bg); color: var(--ink); font: 15px/1.5 var(--f-ui); }\nbody::before { content: \"\"; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 10; background: var(--surface) }\n.wrap { max-width: 1120px; margin: 0 auto; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)) }\nh1, h2, h3 { text-wrap: balance; margin: 0; line-height: 1.25 }\nh2 { font-size: 1.15rem; font-weight: 600 }\nh3 { font-size: .98rem; font-weight: 600 }\n.num, .money { font-family: var(--f-num); font-variant-numeric: tabular-nums; letter-spacing: -.01em }\n.muted { color: var(--muted) }\n.small { font-size: .85rem }\n.lbl { font-size: .74rem; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); font-weight: 600 }\nbutton, input, select, textarea { font: inherit; color: inherit }\n:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px }\n\n/* thanh trên */\n.top { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 5; background: var(--surface); border-bottom: 1px solid var(--line) }\n.top .head { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; padding-block: 10px }\n.brand { display: flex; align-items: center; gap: 10px; min-width: 0 }\n.brand svg { flex: none }\n.brand b { font-size: 1.05rem; font-weight: 700; letter-spacing: -.01em }\n.brand span { display: block; font-size: .76rem; color: var(--muted) }\n.bal { display: flex; gap: 14px; flex-wrap: wrap; margin-left: auto; align-items: center }\n.bal div { text-align: right }\n.bal .money { font-size: 1.05rem; font-weight: 600 }\n.acts { display: flex; gap: 8px }\nnav.tabs { display: flex; gap: 2px; overflow-x: auto; scrollbar-width: none; border-top: 1px solid var(--line) }\nnav.tabs::-webkit-scrollbar { display: none }\nnav.tabs a { padding: 10px 14px; color: var(--muted); text-decoration: none; font-weight: 500; border-bottom: 2px solid transparent; white-space: nowrap }\nnav.tabs a[aria-current=\"page\"] { color: var(--ink); border-bottom-color: var(--accent) }\nnav.tabs a:hover { color: var(--ink) }\n\n.btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 8px 14px; border-radius: 8px; border: 1px solid var(--line); background: var(--surface); cursor: pointer; font-weight: 500; white-space: nowrap }\n.btn:hover { border-color: var(--muted) }\n.btn.pri { background: var(--accent); border-color: var(--accent); color: var(--accent-ink) }\n.btn.thu { background: var(--thu); border-color: var(--thu); color: var(--surface) }\n.btn.chi { background: var(--chi); border-color: var(--chi); color: var(--surface) }\n.btn.ghost { border-color: transparent; background: transparent; color: var(--accent) }\n.btn.danger { color: var(--chi); border-color: var(--chi) }\n.btn.sm { padding: 5px 10px; font-size: .88rem }\n.btn:disabled { opacity: .5; cursor: not-allowed }\n\nmain { padding-block: 20px 60px; display: grid; gap: 18px }\n.card { background: var(--surface); border: 1px solid var(--line); border-radius: var(--r); padding: 16px; min-width: 0 }\n.card > header { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 12px }\n.grid { display: grid; gap: 14px }\n.g-tiles { grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)) }\n.g-2 { grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr)) }\n.tile { display: grid; gap: 4px }\n.tile .money { font-size: 1.55rem; font-weight: 600; line-height: 1.15 }\n.tile.big { background: var(--accent-soft); border-color: transparent }\n.c-thu { color: var(--thu) } .c-chi { color: var(--chi) } .c-warn { color: var(--warn) }\n\n.banner { padding: 10px 14px; border-radius: 8px; background: var(--warn-soft); color: var(--ink); border: 1px solid var(--line) }\n.empty { padding: 26px 12px; text-align: center; color: var(--muted) }\n\n/* bảng */\n.tw { overflow-x: auto; margin: 0 -16px; padding: 0 16px }\ntable { border-collapse: collapse; width: 100%; font-size: .92rem }\nth, td { padding: 8px 8px; text-align: left; border-bottom: 1px solid var(--line); vertical-align: top }\nth { font-size: .74rem; letter-spacing: .05em; text-transform: uppercase; color: var(--muted); font-weight: 600; white-space: nowrap; background: var(--surface); position: sticky; top: 0 }\ntd.r, th.r { text-align: right }\ntd.money { white-space: nowrap; text-align: right }\ntr.click { cursor: pointer }\ntr.click:hover td { background: var(--sunk) }\ntr.huy td { color: var(--muted); text-decoration: line-through }\ntr.huy td.keep { text-decoration: none }\ntr.sum td { font-weight: 600; background: var(--sunk); border-bottom: 0 }\n.so { font-family: var(--f-num); font-size: .86rem; white-space: nowrap }\n.pill { display: inline-block; padding: 1px 8px; border-radius: 99px; font-size: .74rem; font-weight: 600; white-space: nowrap }\n.p-thu { background: var(--thu-soft); color: var(--thu) }\n.p-chi { background: var(--chi-soft); color: var(--chi) }\n.p-wait { background: var(--warn-soft); color: var(--warn) }\n.p-ok { background: var(--accent-soft); color: var(--accent) }\n.p-huy { background: var(--sunk); color: var(--muted); border: 1px solid var(--line) }\n\n/* bộ lọc */\n.filters { display: flex; flex-wrap: wrap; gap: 10px; align-items: end }\n.field { display: grid; gap: 4px; min-width: 0 }\n.field > span { font-size: .8rem; color: var(--muted); font-weight: 500 }\ninput[type=text], input[type=date], input[type=number], input[type=search], select, textarea {\n  border: 1px solid var(--line); background: var(--surface); border-radius: 8px; padding: 8px 10px; width: 100%; min-width: 0 }\ntextarea { resize: vertical; min-height: 64px }\n.chk { display: inline-flex; gap: 6px; align-items: center; font-size: .9rem; padding-bottom: 8px }\n\n/* biểu đồ cột ngang */\n.bars { display: grid; gap: 9px }\n.bar { display: grid; grid-template-columns: minmax(0, 11rem) 1fr auto; gap: 10px; align-items: center; font-size: .9rem }\n.bar .t { overflow: hidden; text-overflow: ellipsis; white-space: nowrap }\n.bar .track { height: 10px; background: var(--sunk); border-radius: 99px; overflow: hidden; border: 1px solid var(--line) }\n.bar .fill { height: 100%; background: var(--chi); border-radius: 99px }\n.bar.thu .fill { background: var(--thu) }\n.bar .v { font-family: var(--f-num); font-variant-numeric: tabular-nums; font-size: .86rem; white-space: nowrap }\n.months { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; align-items: end; height: 150px; padding-top: 8px }\n.months .m { display: grid; grid-template-rows: 1fr auto; height: 100%; gap: 4px; min-width: 0 }\n.months .cols { display: flex; gap: 3px; align-items: end; justify-content: center; height: 100%; border-bottom: 1px solid var(--line) }\n.months .cols i { display: block; width: min(16px, 40%); border-radius: 3px 3px 0 0 }\n.months .cols i.t { background: var(--thu) } .months .cols i.c { background: var(--chi) }\n.months .m span { text-align: center; font-size: .76rem; color: var(--muted) }\n.legend { display: flex; gap: 14px; font-size: .82rem; color: var(--muted) }\n.legend i { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 5px; vertical-align: -1px }\n\n/* danh sách phiếu gọn */\n.list { display: grid }\n.row { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 4px 12px; padding: 10px 0; border-bottom: 1px solid var(--line); cursor: pointer; align-items: center }\n.row:last-child { border-bottom: 0 }\n.row .d { min-width: 0 }\n.row .d b { font-weight: 500; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap }\n.row .money { font-weight: 600; text-align: right }\n\n/* hộp thoại */\n.ov { position: fixed; inset: 0; background: rgba(8, 20, 18, .45); z-index: 20; display: grid; place-items: start center; overflow-y: auto;\n  padding: max(24px, env(safe-area-inset-top, 0px)) max(12px, env(safe-area-inset-right, 0px)) max(24px, env(safe-area-inset-bottom, 0px)) max(12px, env(safe-area-inset-left, 0px)) }\n.dlg { background: var(--surface); border-radius: 14px; width: min(640px, 100%); box-shadow: var(--shadow); border: 1px solid var(--line); display: grid }\n.dlg > header { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 18px; border-bottom: 1px solid var(--line) }\n.dlg > .body { padding: 16px 18px; display: grid; gap: 12px }\n.dlg > footer { display: flex; gap: 8px; justify-content: flex-end; flex-wrap: wrap; padding: 12px 18px; border-top: 1px solid var(--line) }\n.dlg.thu > header { border-top: 4px solid var(--thu); border-radius: 14px 14px 0 0 }\n.dlg.chi > header { border-top: 4px solid var(--chi); border-radius: 14px 14px 0 0 }\n.f2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 12px }\n.amount input { font-family: var(--f-num); font-size: 1.35rem; font-weight: 600; text-align: right }\n.words { font-size: .85rem; color: var(--muted); font-style: italic; min-height: 1.3em }\n.seg { display: inline-flex; border: 1px solid var(--line); border-radius: 8px; overflow: hidden }\n.seg button { border: 0; background: transparent; padding: 7px 14px; cursor: pointer; font-weight: 500 }\n.seg button[aria-pressed=\"true\"].t { background: var(--thu); color: var(--surface) }\n.seg button[aria-pressed=\"true\"].c { background: var(--chi); color: var(--surface) }\n.err { color: var(--chi); font-size: .88rem }\nfieldset.grp { border: 1px solid var(--line); border-radius: 10px; padding: 8px 12px 12px; margin: 0; display: grid; gap: 10px; min-width: 0 }\nfieldset.grp legend { padding: 0 6px; font-size: .8rem; font-weight: 600; color: var(--muted) }\n.seg.hd button[aria-pressed=\"true\"] { background: var(--accent); color: var(--accent-ink) }\n.seg.bp button[aria-pressed=\"true\"] { background: var(--accent); color: var(--accent-ink) }\n[hidden] { display: none !important }\n.bpsw { display: flex; align-items: center; gap: 8px; flex-wrap: wrap }\n.acts { flex-wrap: wrap }\n.mrow { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 12px; font-size: .9rem; margin-top: 4px }\n.mrow .lbl { display: block; font-size: .66rem; margin: 0 }\n.mrow .money { font-size: .92rem }\n.bpsw .lbl { margin: 0 }\n.btn.bcbtn[aria-pressed=\"true\"] { background: var(--accent); color: var(--accent-ink); border-color: var(--accent) }\n.pill.p-nb { background: var(--raise, #eef1ee); color: var(--muted); border: 1px solid var(--line) }\ntr.grp td { font-weight: 600; background: var(--raise, #f3f5f3) }\ntr.tot td { font-weight: 700; border-top: 2px solid var(--ink) }\n.p-hd { background: var(--accent-soft); color: var(--accent) }\n.kv { display: grid; grid-template-columns: minmax(0, 9rem) minmax(0, 1fr); gap: 6px 14px; font-size: .93rem }\n.kv dt { color: var(--muted) } .kv dd { margin: 0; min-width: 0; overflow-wrap: anywhere }\n.thumbs { display: flex; gap: 8px; flex-wrap: wrap }\n.thumbs button { padding: 0; border: 1px solid var(--line); border-radius: 8px; overflow: hidden; width: 84px; height: 84px; background: var(--sunk); cursor: zoom-in; position: relative }\n.thumbs img { width: 100%; height: 100%; object-fit: cover; display: block }\n.thumbs .x { position: absolute; top: 2px; right: 2px; width: 22px; height: 22px; border-radius: 50%; border: 0; background: var(--surface); color: var(--chi); font-weight: 700; cursor: pointer; line-height: 1 }\n.lb { position: fixed; inset: 0; z-index: 30; background: rgba(0,0,0,.85); display: grid; place-items: center; padding: 20px; cursor: zoom-out }\n.lb img { max-height: 90vh; max-width: 100%; border-radius: 6px }\n.confirm { background: var(--chi-soft); border-radius: 8px; padding: 12px; display: grid; gap: 8px }\n\n/* kiểm quỹ */\n.denoms { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(310px, 100%), 1fr)); gap: 8px 24px }\n.denom { display: grid; grid-template-columns: 5.2rem 5rem minmax(0, 1fr); gap: 10px; align-items: center }\n.denom .money { overflow: hidden; text-overflow: ellipsis; white-space: nowrap }\n.denom .money { text-align: right; font-size: .92rem }\n.denom input { text-align: right; font-family: var(--f-num) }\n\n.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap }\n.toast { position: fixed; left: 50%; transform: translateX(-50%); bottom: calc(18px + env(safe-area-inset-bottom, 0px)); background: var(--ink); color: var(--bg); padding: 10px 16px; border-radius: 10px; z-index: 40; box-shadow: var(--shadow); max-width: calc(100% - 32px) }\n.toast.bad { background: var(--chi); color: var(--surface) }\n\n@media (max-width: 640px) {\n  .bal { width: 100%; margin-left: 0; justify-content: space-between }\n  .bal div { text-align: left }\n  .acts { width: 100%; } .acts .btn { flex: 1 1 auto }\n  .tile .money { font-size: 1.3rem }\n  .bar { grid-template-columns: minmax(0, 7rem) 1fr auto }\n  .hide-sm { display: none }\n}\n@media (prefers-reduced-motion: no-preference) { .btn, nav.tabs a { transition: border-color .15s, color .15s, background .15s } }\n\n/* máy tính bảng / điện thoại (màn cảm ứng): chữ ô nhập 16px để điện thoại không tự phóng to khi gõ, ô đánh dấu to dễ bấm */\n@media (pointer: coarse) {\n  input:not([type=checkbox]):not([type=radio]), select, textarea { font-size: 16px; }\n  input[type=checkbox], input[type=radio] { width: 22px; height: 22px; }\n}\n</style>\n<!-- nick-gate:start -->\n<style id=\"nick-gate-css\">\n/* Khóa trang bằng nick + mật khẩu: chưa đăng nhập thì ẩn toàn bộ trang, chỉ hiện ô đăng nhập */\nhtml.ng-locked body > *:not([id^=\"ng-\"]):not(script):not(style):not(link):not(title):not(meta) { display: none !important; }\n#ng-gate { position: fixed; inset: 0; z-index: 9000; display: grid; place-items: center; overflow: auto; background: var(--bg, #f2f4f1); color: var(--fg, var(--ink, #18211d));\n  padding: max(24px, env(safe-area-inset-top, 0px)) max(16px, env(safe-area-inset-right, 0px)) max(24px, env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px)); }\n#ng-gate[hidden], #ng-panel[hidden] { display: none !important; }\n.ng-card { width: min(420px, 100%); background: var(--surface, #fff); border: 1px solid var(--line, #dce2dc); border-radius: 14px; padding: 22px; display: grid; gap: 12px; box-shadow: 0 6px 24px rgba(0, 0, 0, .08); }\n.ng-card h1 { margin: 0; font-size: 1.35em; line-height: 1.25; }\n.ng-card p { margin: 0; color: var(--muted, #5b6862); font-size: .92em; }\n.ng-f { display: grid; gap: 4px; font-size: .9em; color: var(--muted, #5b6862); }\n.ng-f input, .ng-f select { font: inherit; color: var(--fg, var(--ink, #18211d)); border: 1px solid var(--line, #dce2dc); background: var(--surface, #fff); border-radius: 8px; padding: 9px 11px; min-width: 0; width: 100%; }\n.ng-btn { font: inherit; border: 1px solid var(--line, #dce2dc); background: var(--surface, #fff); color: inherit; border-radius: 8px; padding: 8px 14px; cursor: pointer; font-weight: 600; white-space: nowrap; }\n.ng-btn.pri { background: var(--accent, #1c6b5a); border-color: var(--accent, #1c6b5a); color: var(--accent-fg, var(--accent-ink, #fff)); }\n.ng-btn.sm { padding: 4px 10px; font-size: .88em; }\n.ng-btn:disabled { opacity: .55; cursor: default; }\n.ng-err { color: var(--crit, var(--chi, #b42318)); font-size: .9em; min-height: 1.2em; }\n.ng-me { display: inline-flex; gap: 6px; align-items: center; border: 1px solid var(--line, #dce2dc); background: var(--surface, #fff); color: inherit; border-radius: 999px; padding: 4px 11px; font: inherit; font-size: .86em; cursor: pointer; white-space: nowrap; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }\n#ng-fixed { position: fixed; left: calc(10px + env(safe-area-inset-left, 0px)); bottom: calc(10px + env(safe-area-inset-bottom, 0px)); z-index: 8000; }\n#ng-panel { position: fixed; inset: 0; z-index: 9100; background: rgba(10, 16, 14, .42); display: grid; place-items: start center; overflow-y: auto;\n  padding: max(24px, env(safe-area-inset-top, 0px)) max(12px, env(safe-area-inset-right, 0px)) max(24px, env(safe-area-inset-bottom, 0px)) max(12px, env(safe-area-inset-left, 0px)); }\n#ng-panel .ng-card { width: min(680px, 100%); color: var(--fg, var(--ink, #18211d)); }\n.ng-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }\n.ng-grow { flex: 1 1 auto; }\n.ng-tbl { overflow-x: auto; border: 1px solid var(--line, #dce2dc); border-radius: 8px; }\n.ng-tbl table { border-collapse: collapse; width: 100%; font-size: .92em; }\n.ng-tbl th, .ng-tbl td { padding: 7px 9px; text-align: left; border-bottom: 1px solid var(--line, #dce2dc); white-space: nowrap; }\n.ng-tbl th { font-size: .8em; text-transform: uppercase; letter-spacing: .04em; color: var(--muted, #5b6862); }\n.ng-tbl tr.off td { color: var(--muted, #5b6862); }\n.ng-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); gap: 10px; }\n.ng-chk { display: inline-flex; gap: 6px; align-items: center; font-size: .92em; }\n</style>\n<!-- nick-gate:end -->\n\n<div class=\"top\">\n  <div class=\"wrap head\">\n    <div class=\"brand\">\n      <svg width=\"34\" height=\"34\" viewBox=\"0 0 34 34\" aria-hidden=\"true\"><rect x=\"2\" y=\"7\" width=\"30\" height=\"20\" rx=\"4\" fill=\"var(--accent)\"/><circle cx=\"17\" cy=\"17\" r=\"5.5\" fill=\"none\" stroke=\"var(--accent-ink)\" stroke-width=\"2\"/><rect x=\"6\" y=\"11\" width=\"4\" height=\"2\" rx=\"1\" fill=\"var(--accent-ink)\"/><rect x=\"24\" y=\"21\" width=\"4\" height=\"2\" rx=\"1\" fill=\"var(--accent-ink)\"/></svg>\n      <div><b>Quỹ tiền mặt</b><span>Công ty TNHH SX-TM Ẩm Thực An Tâm</span></div>\n    </div>\n    <div id=\"gate-slot\"></div>\n    <div class=\"bpsw\" id=\"bpsw\" hidden></div>\n    <div class=\"bal\" id=\"bal\"><div><div class=\"lbl\">Tồn quỹ</div><div class=\"money\">—</div></div></div>\n    <div class=\"acts\" id=\"acts\">\n      <button class=\"btn thu\" type=\"button\" id=\"b-thu\" disabled>+ Phiếu thu</button>\n      <button class=\"btn chi\" type=\"button\" id=\"b-chi\" disabled>+ Phiếu chi</button>\n      <button class=\"btn\" type=\"button\" id=\"b-cq\" disabled title=\"Chuyển tiền giữa các quỹ, VD: kế toán bán hàng nộp tiền về thủ quỹ\">⇄ Chuyển tiền</button>\n    </div>\n  </div>\n  <div class=\"wrap\"><nav class=\"tabs\" id=\"tabs\" aria-label=\"Màn hình\">\n    <a href=\"#tong-quan\">Tổng quan</a><a href=\"#so-quy\">Sổ quỹ</a><a href=\"#bao-cao\">Báo cáo chi tiêu</a><a href=\"#kiem-quy\">Kiểm quỹ</a><a href=\"#cai-dat\">Cài đặt</a>\n  </nav><nav class=\"tabs\" id=\"tabs-bc\" aria-label=\"Báo cáo tổng tiền mặt công ty\" hidden>\n    <a href=\"#tong\">Tổng hợp theo quỹ</a><a href=\"#tong-ngay\">Tồn theo ngày</a><a href=\"#tong-km\">Thu – chi theo khoản mục</a><a href=\"#tong-cq\">Chuyển tiền nội bộ</a>\n  </nav></div>\n</div>\n<main class=\"wrap\" id=\"view\">\n  <div class=\"card empty\">Đang mở sổ quỹ… Phiếu thu, phiếu chi và số dư từng quỹ sẽ hiện ở đây.</div>\n</main>";
function hopApp_quy() {
var claude = hopClaude("quy");
window.NICK_GATE = {"site": "qtm", "title": "Quỹ tiền mặt An Tâm", "slot": "#gate-slot"};
;

(function () {
  'use strict';
  const C = window.NICK_GATE || {}, SITE = C.site || 'site', TITLE = C.title || document.title;
  const KEY = 'ng-' + SITE + '-sess', DAYS = 30, root = document.documentElement;
  root.classList.add('ng-locked');
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const norm = v => String(v || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9._-]/g, '');
  const hex = b => Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
  // mật khẩu băm PBKDF2 (ai được mời vào trang cũng đọc được danh sách tài khoản – không lưu mật khẩu gốc)
  async function hash(salt, pw) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(pw)), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 120000, hash: 'SHA-256' }, key, 256));
  }
  const rid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const sess = { get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }, set(v) { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch (e) { /* trình duyệt chặn lưu */ } } };
  const nowStr = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  const G = { db: null, user: null, owner: false, admin: false, acc: {}, ep: 0, loaded: false, nodb: false, me: null };
  window.ANTAM_NICK = null;

  const gate = document.createElement('div'); gate.id = 'ng-gate'; document.body.appendChild(gate);
  const panel = document.createElement('div'); panel.id = 'ng-panel'; panel.hidden = true; document.body.appendChild(panel);

  function current() {
    const s = sess.get(), a = s && G.acc[s.id];
    return a && a.active !== false && a.pw && s.sig === a.pw.slice(0, 24) && s.exp > Date.now() && (s.iat || 0) >= (G.ep || 0) ? Object.assign({ id: s.id }, a) : null;
  }
  // trang An Tâm trên Google (Apps Script): đã đăng nhập bằng tài khoản An Tâm – không đăng nhập nick riêng
  const ACC = window.ANTAM_ACC || null;
  function apply() {
    if (ACC) G.loaded = true;
    if (!G.loaded) { drawGate(); return; }
    const me = ACC ? { id: 'g_' + ACC.name, user: ACC.name, name: ACC.label || ACC.name } : current();
    if (!ACC && sess.get() && !me) sess.set(null);
    G.me = me;
    window.ANTAM_NICK = me ? { id: me.id, user: me.user, name: me.name || me.user } : G.owner ? { id: 'owner', user: '', name: 'Chủ trang' } : null;
    const open = !!(me || G.owner);
    root.classList.toggle('ng-locked', !open); gate.hidden = open;
    if (!open) drawGate();
    drawSlot();
    window.dispatchEvent(new Event('antam-nick'));
  }
  function drawGate() {
    const hasAcc = Object.values(G.acc).some(a => a && a.active !== false);
    const state = G.nodb ? 'nodb' : !G.loaded ? 'loading' : hasAcc ? 'form' : 'empty';
    if (gate.dataset.state === state && state === 'form') return; // đang gõ: giữ nguyên ô đăng nhập
    gate.dataset.state = state;
    const body = state === 'nodb' ? '<p>Trang cần mở trên claude.ai khi đã đăng nhập, bằng link chủ trang gửi.</p>'
      : state === 'loading' ? '<p>Đang tải…</p>'
      : state === 'empty' ? '<p>Trang chưa có tài khoản nào. Chủ trang mở trang để tạo tài khoản đăng nhập cho nhân viên.</p>'
      : `<p>Đăng nhập bằng nick và mật khẩu do quản lý cấp.</p>
        <label class="ng-f">Nick<input id="ng-user" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(localStorage.getItem('ng-' + SITE + '-last') || '')}"></label>
        <label class="ng-f">Mật khẩu<input id="ng-pw" type="password" autocomplete="current-password"></label>
        <button class="ng-btn pri" type="submit">Đăng nhập</button><div class="ng-err" id="ng-err" role="alert"></div>
        <p>Quên mật khẩu: nhờ quản lý đặt lại.</p>`;
    gate.innerHTML = `<form class="ng-card" id="ng-form" novalidate><h1>${esc(TITLE)}</h1>${body}</form>`;
    const f = $('#ng-form', gate), u = $('#ng-user', gate), pw = $('#ng-pw', gate);
    if (u) (u.value ? pw : u).focus();
    f.onsubmit = async e => {
      e.preventDefault(); if (!u) return;
      const btn = $('button[type=submit]', f), err = $('#ng-err', f);
      btn.disabled = true; btn.textContent = 'Đang đăng nhập…'; err.textContent = '';
      const hit = Object.entries(G.acc).find(([, a]) => a && a.active !== false && norm(a.user) === norm(u.value));
      const ok = hit && (await hash(hit[1].salt, pw.value)) === hit[1].pw;
      if (!ok) { await new Promise(r => setTimeout(r, 600)); err.textContent = 'Sai nick hoặc mật khẩu.'; btn.disabled = false; btn.textContent = 'Đăng nhập'; pw.select(); return; }
      sess.set({ id: hit[0], sig: hit[1].pw.slice(0, 24), iat: Date.now(), exp: Date.now() + DAYS * 864e5 });
      try { localStorage.setItem('ng-' + SITE + '-last', hit[1].user); } catch (x) { /* trình duyệt chặn lưu */ }
      gate.dataset.state = ''; apply();
    };
  }
  function drawSlot() {
    let host = C.slot && $(C.slot);
    if (!host) { host = $('#ng-fixed') || Object.assign(document.createElement('div'), { id: 'ng-fixed' }); if (!host.parentNode) document.body.appendChild(host); }
    const who = window.ANTAM_NICK;
    host.innerHTML = who ? `<button type="button" class="ng-me" title="Tài khoản đăng nhập">👤 ${esc(who.name)}</button>` : '';
    if (ACC) { const b0 = $('.ng-me', host); if (b0) { b0.title = 'Tài khoản An Tâm (đổi ở thanh phân hệ › Tài khoản đăng nhập)'; b0.style.cursor = 'default'; } return; }
    const b = $('.ng-me', host); if (b) b.onclick = openPanel;
  }

  // ---------- tài khoản của tôi / quản lý tài khoản ----------
  let edit = null;
  function closePanel() { panel.hidden = true; panel.innerHTML = ''; edit = null; }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) closePanel(); });
  panel.addEventListener('mousedown', e => { if (e.target === panel) closePanel(); });
  function openPanel() { panel.hidden = false; drawPanel(); }
  function drawPanel() {
    if (panel.hidden) return;
    const me = G.me, list = Object.entries(G.acc).filter(([, a]) => a).sort((x, y) => norm(x[1].user) < norm(y[1].user) ? -1 : 1);
    const mine = me ? `<div class="ng-row"><div class="ng-grow"><b>${esc(me.name || me.user)}</b> <span style="color:var(--muted,#5b6862)">· nick ${esc(me.user)}</span></div><button class="ng-btn" type="button" id="ng-out">Đăng xuất</button></div>`
      : `<p>Bạn là <b>chủ trang</b>: vào trang không cần đăng nhập và quản lý được tài khoản.</p>`;
    const mgr = G.admin ? `<hr style="border:0;border-top:1px solid var(--line,#dce2dc);margin:4px 0">
      <div class="ng-row"><h2 class="ng-grow" style="margin:0;font-size:1.1em">Tài khoản đăng nhập</h2><button class="ng-btn sm" type="button" id="ng-add">+ Thêm tài khoản</button><button class="ng-btn sm" type="button" id="ng-epoch" title="Bắt mọi người đăng nhập lại">Đăng xuất tất cả máy</button></div>
      ${edit ? `<form id="ng-edit" class="ng-grid" novalidate style="background:var(--raise,var(--sunk,#f7f9f6));padding:12px;border-radius:10px">
          <label class="ng-f">Nick<input id="ng-e-user" value="${esc(edit.user)}" autocapitalize="none" spellcheck="false" maxlength="40"></label>
          <label class="ng-f">Họ tên<input id="ng-e-name" value="${esc(edit.name)}" maxlength="60"></label>
          <label class="ng-f">${edit.id ? 'Mật khẩu mới (để trống = giữ nguyên)' : 'Mật khẩu (ít nhất 4 ký tự)'}<input id="ng-e-pw" type="text" autocomplete="new-password"></label>
          <label class="ng-chk"><input type="checkbox" id="ng-e-on"${edit.active !== false ? ' checked' : ''}> Đang dùng (bỏ tích = khóa tài khoản)</label>
          <div class="ng-row" style="grid-column:1/-1"><button class="ng-btn pri" type="submit">Lưu tài khoản</button><button class="ng-btn" type="button" id="ng-e-x">Hủy</button><span class="ng-err" id="ng-e-err"></span></div>
        </form>` : ''}
      <div class="ng-tbl"><table><thead><tr><th>Nick</th><th>Họ tên</th><th>Trạng thái</th><th>Sửa lúc</th><th></th></tr></thead><tbody>
        ${list.length ? list.map(([id, a]) => `<tr class="${a.active === false ? 'off' : ''}"><td><b>${esc(a.user)}</b></td><td>${esc(a.name)}</td><td>${a.active === false ? 'Đã khóa' : 'Đang dùng'}</td><td>${esc(a.at || '')}</td><td><button class="ng-btn sm" type="button" data-ng-edit="${esc(id)}">Sửa</button></td></tr>`).join('')
          : '<tr><td colspan="5" style="color:var(--muted,#5b6862)">Chưa có tài khoản nào. Bấm “+ Thêm tài khoản”.</td></tr>'}
      </tbody></table></div>
      <p>Mỗi người một nick. Khóa tài khoản hoặc đổi mật khẩu thì máy đang đăng nhập bằng nick đó bị đăng xuất ngay.</p>` : '';
    panel.innerHTML = `<div class="ng-card" role="dialog" aria-modal="true"><div class="ng-row"><h1 class="ng-grow">Tài khoản · ${esc(TITLE)}</h1><button class="ng-btn sm" type="button" id="ng-x">Đóng</button></div>${mine}${mgr}</div>`;
    $('#ng-x', panel).onclick = closePanel;
    const out = $('#ng-out', panel); if (out) out.onclick = () => { sess.set(null); closePanel(); apply(); };
    const add = $('#ng-add', panel); if (add) add.onclick = () => { edit = { id: '', user: '', name: '', active: true }; drawPanel(); const i = $('#ng-e-user', panel); if (i) i.focus(); };
    panel.querySelectorAll('[data-ng-edit]').forEach(b => b.onclick = () => { const a = G.acc[b.dataset.ngEdit]; edit = Object.assign({ id: b.dataset.ngEdit }, a); drawPanel(); });
    const ep = $('#ng-epoch', panel); if (ep) ep.onclick = async () => {
      if (ep.dataset.sure !== '1') { ep.dataset.sure = '1'; ep.textContent = 'Bấm lần nữa để đăng xuất tất cả'; return; }
      try { await save(null, null, Date.now()); ep.textContent = 'Đã đăng xuất tất cả máy'; } catch (e) { ep.textContent = 'Không lưu được: ' + (e.message || e.code); }
    };
    const f = $('#ng-edit', panel); if (f) {
      $('#ng-e-x', panel).onclick = () => { edit = null; drawPanel(); };
      f.onsubmit = async e => {
        e.preventDefault();
        const err = $('#ng-e-err', panel), user = $('#ng-e-user', panel).value.trim(), name = $('#ng-e-name', panel).value.trim(), pw = $('#ng-e-pw', panel).value, on = $('#ng-e-on', panel).checked;
        const dup = Object.entries(G.acc).some(([id, a]) => a && id !== edit.id && norm(a.user) === norm(user));
        const bad = !norm(user) ? 'Nhập nick (chữ, số, dấu chấm, gạch dưới).' : dup ? 'Nick này đã có người dùng.' : (!edit.id || pw) && pw.length < 4 ? 'Mật khẩu cần ít nhất 4 ký tự.' : '';
        if (bad) { err.textContent = bad; return; }
        const id = edit.id || rid('a'), old = G.acc[id] || {};
        const rec = { user: norm(user), name, active: on, at: nowStr(), salt: old.salt || '', pw: old.pw || '' };
        if (pw) { rec.salt = rid('s'); rec.pw = await hash(rec.salt, pw); }
        try { await save(id, rec); edit = null; drawPanel(); } catch (x) { err.textContent = 'Không lưu được: ' + (x.message || x.code) + (x.code === 'invalid_argument' ? ' (chỉ chủ trang / Editor sửa được tài khoản)' : ''); }
      };
    }
  }
  async function save(id, rec, ep) {
    const ref = G.db.doc('auth/accounts'), s = await ref.get(), cur = s.exists ? s.data() : { a: {} };
    const next = { a: Object.assign({}, cur.a || {}), ep: cur.ep || 0 };
    if (id) next.a[id] = rec;
    if (ep) next.ep = ep;
    await ref.set(next);
  }

  // ---------- khởi động ----------
  (async function boot() {
    drawGate();
    const c = claude;
    const [db, user] = c && c.use ? await Promise.all([c.use('db').catch(() => null), c.use('user').catch(() => null)]) : [null, null];
    G.db = db; G.user = user;
    if (!db) { G.nodb = true; G.loaded = true; gate.dataset.state = ''; drawGate(); return; }
    if (user) {
      try { G.owner = !!(await user.isOwner()); } catch (e) { /* không rõ */ }
      try { G.admin = !!(await user.canEdit()); } catch (e) { /* không rõ */ }
    }
    db.doc('auth/accounts').onSnapshot(s => {
      const d = s.exists ? s.data() : {};
      G.acc = d.a || {}; G.ep = d.ep || 0; G.loaded = true;
      apply(); drawPanel();
    }, () => { G.loaded = true; apply(); });
  })();
})();

;

(() => {
'use strict';
// ---------- tiện ích ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pad = n => String(n).padStart(2, '0');
const isoDay = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => isoDay(new Date());
const nowStr = () => { const d = new Date(); return `${isoDay(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
const ymOf = d => String(d).slice(0, 7);
const vnDate = d => d ? `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}` : '';
const vnMonth = ym => `tháng ${+ym.slice(5, 7)}/${ym.slice(0, 4)}`;
const fmt = n => (Math.round(Number(n) || 0)).toLocaleString('vi-VN');
const money = n => fmt(n) + ' đ';
const parseMoney = s => { const v = String(s || '').replace(/[^\d]/g, ''); return v ? Math.min(Number(v), 1e13) : 0; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* trình duyệt chặn lưu */ } } };

// Đọc số tiền bằng chữ (dòng "Viết bằng chữ" trên phiếu thu / phiếu chi)
const DIG = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
function read3(n, full) {
  const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, u = n % 10, out = [];
  if (full || h) out.push(DIG[h] + ' trăm');
  if (t > 1) { out.push(DIG[t] + ' mươi'); if (u === 1) out.push('mốt'); else if (u === 5) out.push('lăm'); else if (u === 4) out.push('tư'); else if (u) out.push(DIG[u]); }
  else if (t === 1) { out.push('mười'); if (u === 5) out.push('lăm'); else if (u) out.push(DIG[u]); }
  else if (u) { if (full || h) out.push('lẻ'); out.push(DIG[u]); }
  return out.join(' ');
}
function docSo(n) {
  n = Math.round(Number(n) || 0);
  if (!n) return 'Không đồng';
  const units = ['', ' nghìn', ' triệu', ' tỷ', ' nghìn tỷ', ' triệu tỷ'], groups = [];
  while (n > 0) { groups.push(n % 1000); n = Math.floor(n / 1000); }
  const parts = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i]; if (!g) continue;
    parts.push(read3(g, i < groups.length - 1) + units[i]);
  }
  const s = parts.join(' ').replace(/\s+/g, ' ').trim() + ' đồng';
  return s.charAt(0).toUpperCase() + s.slice(1) + (groups[0] === 0 ? ' chẵn' : '');
}

let toastT = 0;
function toast(msg, bad) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.className = 'toast' + (bad ? ' bad' : ''); t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, bad ? 6000 : 3200);
}

// ---------- dữ liệu ----------
const DEFAULT_CFG = {
  quy: [{ id: 'tm', ten: 'Tiền mặt tại quỹ', sodu_dau: 0, ngay_dau: today().slice(0, 8) + '01' }],
  dm_thu: ['Thu tiền bán hàng', 'Thu công nợ khách hàng', 'Rút tiền ngân hàng về quỹ', 'Hoàn tạm ứng', 'Thu khác'],
  dm_chi: ['Mua nguyên vật liệu', 'Lương, thưởng', 'Tạm ứng nhân viên', 'Xăng xe, giao hàng', 'Điện, nước, internet', 'Thuê mặt bằng', 'Sửa chữa, bảo trì', 'Văn phòng phẩm', 'Tiếp khách', 'Nộp tiền vào ngân hàng', 'Chi khác'],
  dm_thu_kt: ['Thu tiền hàng tài xế nộp', 'Khách trả tiền hàng', 'Thu công nợ khách hàng', 'Thu khác'],
  dm_chi_kt: ['Nộp tiền vào ngân hàng', 'Hoàn tiền cho khách', 'Chi khác'],
  nguong: 2000000,
  phan_quyen: {},
};
// Bộ phận giữ tiền: thủ quỹ (quỹ công ty) và kế toán bán hàng (tiền hàng thu về). Mỗi quỹ thuộc 1 bộ phận.
const BP = { tq: 'Thủ quỹ', kt: 'Kế toán bán hàng' };
const BPS = Object.keys(BP);
const KT_FUND = { id: 'kt', ten: 'Tiền mặt kế toán bán hàng', bp: 'kt', sodu_dau: 0, ngay_dau: '2026-11-01' };
const DM_CHUYEN = 'Chuyển tiền nội bộ';
const S = {
  db: null, user: null, assets: null, downloads: null,
  me: { id: null, canEdit: false, write: null }, names: {},
  cfg: null, cfgVer: false, months: {}, duyet: {}, kq: {}, loaded: { thang: false, cfg: false },
  readonly: false, view: 'tong-quan', bp: store.get('qtm.bp') || 'tq', accs: {},
  tg: { from: today().slice(0, 8) + '01', to: today() },
  f: { from: today().slice(0, 8) + '01', to: today(), quy: '', loai: '', dm: '', q: '', wait: false, huy: false, hd: '' },
  rep: { ym: today().slice(0, 7) },
};
let cfgSrc = null, cfgOut = null;
function cfg() { // cài đặt đã lưu + mặc định; luôn có ít nhất 1 quỹ của kế toán bán hàng
  const base = S.cfg || DEFAULT_CFG;
  if (base === cfgSrc) return cfgOut;
  const c = Object.assign({}, DEFAULT_CFG, base);
  c.quy = (base.quy || []).map(q => Object.assign({ bp: 'tq' }, q));
  if (!c.quy.some(q => q.bp === 'kt')) c.quy.push(Object.assign({}, KT_FUND));
  c.phan_quyen = c.phan_quyen || {};
  cfgSrc = base; cfgOut = c; return c;
}
const quyOf = id => cfg().quy.find(q => q.id === id);
const bpOf = id => (quyOf(id) || {}).bp || 'tq';
const quyName = id => (quyOf(id) || {}).ten || id || '';
const quys = () => cfg().quy.filter(q => q.bp === S.bp); // quỹ của bộ phận đang xem
const dmThu = (bp = S.bp) => bp === 'kt' ? cfg().dm_thu_kt : cfg().dm_thu;
const dmChi = (bp = S.bp) => bp === 'kt' ? cfg().dm_chi_kt : cfg().dm_chi;
// Phân quyền theo nick: {mã tài khoản: {tq, kt, tong}}. Chủ trang / Editor: mọi bộ phận. Nick chưa phân quyền: như trước (mọi bộ phận).
const nickId = () => (window.ANTAM_NICK || {}).id || '';
const pqOf = () => (S.me.canEdit || nickId() === 'owner') ? null : cfg().phan_quyen[nickId()] || null;
const bpAllowed = () => { const a = pqOf(); return a ? BPS.filter(k => a[k]) : BPS.slice(); };
const canTong = () => { const a = pqOf(); return !a || !!a.tong; };
function fixBp() { const al = bpAllowed(); if (al.length && !al.includes(S.bp)) { S.bp = al[0]; S.f.quy = ''; kqDraft = null; } }

function allPhieu() { return allPhieuAll().filter(p => bpOf(p.quy) === S.bp); } // phiếu của bộ phận đang xem
function allPhieuAll() {
  const out = [];
  for (const m of Object.values(S.months)) for (const [id, p] of Object.entries((m && m.v) || {})) if (p && p.ngay) out.push(Object.assign({ id }, p));
  return out.sort((a, b) => a.ngay < b.ngay ? -1 : a.ngay > b.ngay ? 1 : (a.tao_luc || '') < (b.tao_luc || '') ? -1 : (a.tao_luc || '') > (b.tao_luc || '') ? 1 : 0);
}
const approvalOf = p => ((S.duyet[ymOf(p.ngay)] || {}).d || {})[p.id] || null;
const needsApproval = p => p.loai === 'chi' && !p.huy && !p.chuyen && Number(cfg().nguong) > 0 && p.tien >= Number(cfg().nguong) && !(approvalOf(p) || {}).ok;
const live = p => !p.huy;
const real = p => !p.huy && !p.chuyen; // thu / chi thật (không tính chuyển tiền giữa các quỹ)
// Hóa đơn của phiếu chi: co = đã có hóa đơn, cho = chưa có (sẽ bổ sung), khong = khoản chi không có hóa đơn
const HD = { co: 'Có hóa đơn', cho: 'Chưa có hóa đơn', khong: 'Không có hóa đơn' };
const hdOf = p => p.loai !== 'chi' || p.chuyen ? '' : (p.hd && HD[p.hd.tt]) ? p.hd.tt : 'cho';
const hdPill = p => { const t = hdOf(p); return !t || p.huy ? '' : t === 'co' ? '<span class="pill p-hd">Có HĐ</span>' : t === 'cho' ? '<span class="pill p-wait">Chưa HĐ</span>' : '<span class="pill p-huy">Không HĐ</span>'; };
const nccOf = p => ((p.ncc && p.ncc.ten) || '').trim();
const nccLine = n => [n.mst && 'MST ' + n.mst, n.sdt && 'ĐT ' + n.sdt, n.dia_chi].filter(Boolean).join(' · ');
// danh bạ nhà cung cấp lấy từ các phiếu đã lập (bản ghi mới nhất của mỗi tên)
function nccBook() { const m = {}; for (const p of allPhieuAll()) if (nccOf(p)) m[nccOf(p).toLowerCase()] = p.ncc; return m; }
const hdBlank = () => ({ tt: 'cho', so: '', ky_hieu: '', ngay: '', thue: 0 });
function hdHtml(hd) {
  return `<div class="seg hd" role="group" aria-label="Hóa đơn">${Object.entries(HD).map(([k, t]) => `<button type="button" data-hd="${k}" aria-pressed="${hd.tt === k}">${t}</button>`).join('')}</div>
    <div class="f2" id="hd-f"${hd.tt === 'co' ? '' : ' hidden'}>
      <label class="field"><span>Số hóa đơn</span><input type="text" id="hd-so" value="${esc(hd.so)}" maxlength="20" autocomplete="off"></label>
      <label class="field"><span>Ký hiệu</span><input type="text" id="hd-kh" value="${esc(hd.ky_hieu)}" maxlength="20" placeholder="VD: 1C26TAA" autocomplete="off"></label>
      <label class="field"><span>Ngày hóa đơn</span><input type="date" id="hd-ngay" value="${esc(hd.ngay)}"></label>
      <label class="field"><span>Tiền thuế GTGT (nếu có)</span><input type="text" inputmode="numeric" id="hd-thue" value="${hd.thue ? fmt(hd.thue) : ''}" placeholder="0" style="text-align:right;font-family:var(--f-num)" autocomplete="off"></label>
    </div>`;
}
function bindHd(el, hd) {
  $$('.seg.hd button', el).forEach(b => b.onclick = () => { hd.tt = b.dataset.hd; $$('.seg.hd button', el).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('#hd-f', el).hidden = hd.tt !== 'co'; });
  const th = $('#hd-thue', el); th.oninput = () => { const v = parseMoney(th.value); th.value = v ? fmt(v) : ''; };
  return () => {
    if (hd.tt !== 'co') return { tt: hd.tt, so: '', ky_hieu: '', ngay: '', thue: 0 };
    const out = { tt: 'co', so: $('#hd-so', el).value.trim(), ky_hieu: $('#hd-kh', el).value.trim(), ngay: $('#hd-ngay', el).value, thue: parseMoney(th.value) };
    if (!out.so) throw new Error('Nhập số hóa đơn (hoặc chọn "Chưa có hóa đơn").');
    return out;
  };
}

function balances(upTo) { // tồn từng quỹ (mọi bộ phận)
  const res = {};
  for (const q of cfg().quy) res[q.id] = Number(q.sodu_dau) || 0;
  for (const p of allPhieuAll()) {
    if (!live(p) || !(p.quy in res)) continue;
    const q = cfg().quy.find(x => x.id === p.quy);
    if (q && q.ngay_dau && p.ngay < q.ngay_dau) continue;
    if (upTo && p.ngay > upTo) continue;
    res[p.quy] += p.loai === 'thu' ? p.tien : -p.tien;
  }
  return res;
}
// tồn trước ngày `day` (đầu kỳ) của 1 quỹ, hoặc cộng các quỹ trong qs (mặc định: quỹ của bộ phận đang xem)
function openingBefore(day, quy, qs = quys()) {
  let s = 0; const ids = new Set(qs.filter(q => !quy || q.id === quy).map(q => q.id));
  for (const q of qs) if (ids.has(q.id)) s += Number(q.sodu_dau) || 0; // số dư đầu = tồn lúc bắt đầu quỹ (kỳ xem bắt đầu trước đó cũng lấy làm đầu kỳ)
  for (const p of allPhieuAll()) {
    if (!live(p) || !ids.has(p.quy) || p.ngay >= day) continue;
    const q = cfg().quy.find(x => x.id === p.quy); if (!q || (q.ngay_dau && p.ngay < q.ngay_dau)) continue;
    s += p.loai === 'thu' ? p.tien : -p.tien;
  }
  return s;
}

async function resolveNames(ids) {
  const need = [...new Set(ids.filter(x => x && !(x in S.names)))];
  if (!need.length || !S.user) return;
  try { const ps = await S.user.profiles(need); for (const id of need) S.names[id] = (ps[id] && ps[id].name) || ''; render(); } catch (e) { /* không lấy được tên */ }
}
const who = id => !id ? '' : id === S.me.id ? 'Bạn' : (S.names[id] || 'Người dùng');
const nickName = () => (window.ANTAM_NICK || {}).name || ''; // tên tài khoản đang đăng nhập (nick) – ghi kèm vào phiếu

// ---------- ghi dữ liệu ----------
function canWrite() { return !!S.db && !S.readonly && S.me.write !== false && bpAllowed().includes(S.bp); }
function writeFailed(e) {
  if (e && e.code === 'invalid_argument') { S.readonly = true; render(); toast('Bạn chỉ có quyền xem trang này nên không lưu được. Nhờ chủ trang mời bạn với quyền Contributor.', true); }
  else if (e && e.code === 'quota_exceeded') toast('Kho dữ liệu của trang đã đầy, không lưu thêm được. Báo chủ trang dọn bớt dữ liệu cũ.', true);
  else toast('Chưa lưu được: ' + ((e && e.message) || 'lỗi kết nối') + '. Thử lại sau ít giây.', true);
}
async function withLock(fn) {
  const lock = S.db.doc('khoa/so'), holder = (S.me.id || 'x') + ':' + TAB;
  for (let i = 0; i < 10; i++) {
    try { const r = await lock.acquire({ holder, ttlMs: 6000 }); if (r.acquired) break; } catch (e) { break; }
    await sleep(500 + Math.random() * 400);
  }
  return fn();
}
const TAB = uid();
async function mergeMonth(ym, patch) {
  const ref = S.db.doc('thang/' + ym);
  const snap = await ref.get();
  if (snap.exists) await ref.update({ v: patch });
  else await ref.set({ ym, v: patch });
}
function nextNo(loai, ngay, fresh, bp) { // sổ kế toán bán hàng đánh số riêng: PTBH / PCBH
  const pre = (loai === 'thu' ? 'PT' : 'PC') + (bp === 'kt' ? 'BH' : '') + '-' + ngay.slice(8, 10) + ngay.slice(5, 7) + '-';
  let mx = 0;
  for (const p of Object.values((fresh && fresh.v) || {})) if (p && p.so && p.so.startsWith(pre)) mx = Math.max(mx, parseInt(p.so.slice(pre.length), 10) || 0);
  return pre + pad(mx + 1);
}
async function savePhieu(p, old) {
  await withLock(async () => {
    const ym = ymOf(p.ngay);
    if (!old || old.loai !== p.loai || old.ngay !== p.ngay || bpOf(old.quy) !== bpOf(p.quy)) {
      const fresh = await S.db.doc('thang/' + ym).get();
      p.so = nextNo(p.loai, p.ngay, fresh.exists ? fresh.data() : null, bpOf(p.quy));
    }
    const rec = Object.assign({}, p); delete rec.id;
    await mergeMonth(ym, { [p.id]: rec });
    if (old && ymOf(old.ngay) !== ym) await S.db.doc('thang/' + ymOf(old.ngay)).update({ v: { [p.id]: null } });
  });
}
async function setApproval(p, ok) {
  const ym = ymOf(p.ngay), ref = S.db.doc('duyet/' + ym), val = ok ? { ok: true, boi: S.me.id, luc: nowStr() } : null;
  const snap = await ref.get();
  if (snap.exists) await ref.update({ d: { [p.id]: val } }); else await ref.set({ d: { [p.id]: val } });
}

// ---------- ảnh chứng từ ----------
async function shrink(file) {
  if (!/^image\//.test(file.type) || file.type === 'image/svg+xml') return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .82));
    return b && b.size < file.size ? b : file;
  } catch (e) { return file; }
}
function lightbox(src) {
  const el = document.createElement('div'); el.className = 'lb'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Ảnh chứng từ');
  el.innerHTML = `<img src="${esc(src)}" alt="Ảnh chứng từ">`; el.onclick = () => el.remove();
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { el.remove(); document.removeEventListener('keydown', k); } });
  document.body.appendChild(el);
}

// ---------- hộp thoại ----------
let dlgEl = null;
function closeDlg() { if (dlgEl) { dlgEl.remove(); dlgEl = null; } }
function openDlg(cls, html) {
  closeDlg();
  dlgEl = document.createElement('div'); dlgEl.className = 'ov';
  dlgEl.innerHTML = `<div class="dlg ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  dlgEl.addEventListener('mousedown', e => { if (e.target === dlgEl) closeDlg(); });
  document.body.appendChild(dlgEl);
  const f = $('input:not([type=hidden]), select, textarea, button', dlgEl.querySelector('.body') || dlgEl); if (f) f.focus();
  return dlgEl;
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && dlgEl && !$('.lb')) closeDlg(); });

function phieuForm(loai, p) {
  const c = cfg(), edit = !!p, orig = p && p.__orig;
  if (p) { p = Object.assign({}, p); delete p.__orig; }
  const qs = quys();
  p = p ? Object.assign({}, p) : { id: 'p' + uid(), loai, ngay: today(), quy: (qs[0] || {}).id, dm: '', tien: 0, doi_tuong: '', noidung: '', chungtu: '', anh: [] };
  const ncc = Object.assign({ ten: '', mst: '', sdt: '', dia_chi: '' }, p.ncc || {}), hd = Object.assign(hdBlank(), p.hd || {});
  const book = nccBook();
  let anh = (p.anh || []).slice();
  const dms = () => (p.loai === 'thu' ? dmThu(bpOf(p.quy)) : dmChi(bpOf(p.quy)));
  const el = openDlg(p.loai, `
    <header><h2 id="pf-h"></h2><button class="btn ghost sm" type="button" data-x>Đóng</button></header>
    <form class="body" id="pf" novalidate>
      <div class="seg loai" role="group" aria-label="Loại phiếu"><button type="button" class="t" data-l="thu">Phiếu thu</button><button type="button" class="c" data-l="chi">Phiếu chi</button></div>
      <div class="f2">
        <label class="field"><span>Ngày</span><input type="date" id="pf-ngay" value="${esc(p.ngay)}" required></label>
        <label class="field"><span>Quỹ</span><select id="pf-quy">${(qs.some(q => q.id === p.quy) ? qs : [quyOf(p.quy) || { id: p.quy, ten: p.quy }, ...qs]).map(q => `<option value="${esc(q.id)}"${q.id === p.quy ? ' selected' : ''}>${esc(q.ten)}</option>`).join('')}</select></label>
      </div>
      <label class="field amount"><span>Số tiền (đồng)</span><input type="text" inputmode="numeric" id="pf-tien" value="${p.tien ? fmt(p.tien) : ''}" placeholder="0" autocomplete="off"></label>
      <div class="words" id="pf-words"></div>
      <div class="f2">
        <label class="field"><span>Khoản mục</span><select id="pf-dm"></select></label>
        <label class="field"><span id="pf-dt-l"></span><input type="text" id="pf-dt" value="${esc(p.doi_tuong)}" maxlength="120" autocomplete="off"></label>
      </div>
      <fieldset class="grp"><legend id="pf-ncc-l"></legend>
        <div class="f2">
          <label class="field"><span>Tên đơn vị</span><input type="text" id="pf-ncc" list="pf-ncc-list" value="${esc(ncc.ten)}" maxlength="160" autocomplete="off"></label>
          <label class="field"><span>Mã số thuế</span><input type="text" id="pf-mst" value="${esc(ncc.mst)}" maxlength="20" inputmode="numeric" autocomplete="off"></label>
          <label class="field"><span>Số điện thoại</span><input type="text" id="pf-sdt" value="${esc(ncc.sdt)}" maxlength="30" inputmode="tel" autocomplete="off"></label>
          <label class="field"><span>Địa chỉ</span><input type="text" id="pf-dc" value="${esc(ncc.dia_chi)}" maxlength="200" autocomplete="off"></label>
        </div>
        <datalist id="pf-ncc-list">${Object.values(book).map(n => `<option value="${esc(n.ten)}">${esc(nccLine(n))}</option>`).join('')}</datalist>
      </fieldset>
      <fieldset class="grp" id="pf-hd-w"><legend>Hóa đơn của khoản chi</legend>${hdHtml(hd)}</fieldset>
      <label class="field"><span>Lý do / nội dung</span><textarea id="pf-nd" maxlength="500" placeholder="VD: Mua 50 kg bột mỳ JP cho xưởng">${esc(p.noidung)}</textarea></label>
      <label class="field"><span>Kèm theo chứng từ gốc khác (phiếu nhập kho, hợp đồng…)</span><input type="text" id="pf-ct" value="${esc(p.chungtu)}" maxlength="160" autocomplete="off"></label>
      <div class="field" id="pf-anh-w"><span>Ảnh hóa đơn / chứng từ</span><div class="thumbs" id="pf-anh"></div>
        <div><label class="btn sm" for="pf-file">Thêm ảnh</label> <input type="file" id="pf-file" accept="image/*,application/pdf" multiple hidden> <span class="small muted" id="pf-up"></span></div></div>
      <p class="err" id="pf-err" hidden></p>
    </form>
    <footer><button class="btn" type="button" data-x>Hủy bỏ</button><button class="btn pri" type="submit" form="pf" id="pf-save">${edit ? 'Lưu thay đổi' : 'Lưu phiếu'}</button></footer>`);
  const sync = () => {
    $('.dlg', el).className = 'dlg ' + p.loai;
    $('#pf-h', el).textContent = (edit ? 'Sửa ' : 'Lập ') + (p.loai === 'thu' ? 'phiếu thu' : 'phiếu chi') + (edit && p.so ? ' ' + p.so : '');
    $$('.seg.loai button', el).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === p.loai)));
    $('#pf-ncc-l', el).textContent = p.loai === 'thu' ? 'Đơn vị nộp tiền (khách hàng / nhà cung cấp)' : 'Nhà cung cấp';
    $('#pf-hd-w', el).hidden = p.loai !== 'chi';
    $('#pf-dt-l', el).textContent = p.loai === 'thu' ? 'Người nộp tiền' : 'Người nhận tiền';
    const list = dms(), cur = list.includes(p.dm) ? p.dm : (p.dm ? p.dm : list[0]);
    $('#pf-dm', el).innerHTML = (list.includes(cur) ? list : [cur, ...list]).map(d => `<option${d === cur ? ' selected' : ''}>${esc(d)}</option>`).join('');
    p.dm = cur;
    $('#pf-save', el).className = 'btn ' + p.loai;
  };
  const words = () => { const v = parseMoney($('#pf-tien', el).value); $('#pf-words', el).textContent = v ? 'Viết bằng chữ: ' + docSo(v) : ''; };
  const drawAnh = () => {
    $('#pf-anh', el).innerHTML = anh.map((a, i) => `<button type="button" data-i="${i}" aria-label="Xem ảnh ${i + 1}"><img src="/_blob/${esc(a)}" alt="Chứng từ ${i + 1}" loading="lazy"><span class="x" data-del="${i}" role="button" aria-label="Bỏ ảnh">×</span></button>`).join('');
  };
  sync(); words(); drawAnh();
  if (!S.assets) $('#pf-anh-w', el).hidden = !anh.length;
  if (!S.assets) { const lb = $('label[for=pf-file]', el); if (lb) lb.hidden = true; }
  $$('[data-x]', el).forEach(b => b.onclick = closeDlg);
  $$('.seg.loai button', el).forEach(b => b.onclick = () => { if (p.loai !== b.dataset.l) { p.loai = b.dataset.l; p.dm = ''; sync(); } });
  const readHd = bindHd(el, hd);
  $('#pf-ncc', el).onchange = e => { // chọn nhà cung cấp đã có: điền sẵn MST, điện thoại, địa chỉ còn trống
    const n = book[e.target.value.trim().toLowerCase()]; if (!n) return;
    [['#pf-mst', n.mst], ['#pf-sdt', n.sdt], ['#pf-dc', n.dia_chi]].forEach(([id, v]) => { const i = $(id, el); if (!i.value.trim() && v) i.value = v; });
  };
  $('#pf-dm', el).onchange = e => { p.dm = e.target.value; };
  const tin = $('#pf-tien', el);
  tin.oninput = () => { const v = parseMoney(tin.value); const pos = tin.value.length - tin.selectionStart; tin.value = v ? fmt(v) : ''; const np = Math.max(0, tin.value.length - pos); tin.setSelectionRange(np, np); words(); };
  $('#pf-anh', el).onclick = e => {
    const d = e.target.closest('[data-del]'); if (d) { e.stopPropagation(); anh.splice(+d.dataset.del, 1); drawAnh(); return; }
    const b = e.target.closest('button[data-i]'); if (b) lightbox('/_blob/' + anh[+b.dataset.i]);
  };
  $('#pf-file', el).onchange = async e => {
    const files = Array.from(e.target.files || []); e.target.value = '';
    for (const f of files) {
      $('#pf-up', el).textContent = 'Đang tải ảnh lên…';
      try { const r = await S.assets.upload(await shrink(f)); anh.push(r.id); drawAnh(); $('#pf-up', el).textContent = ''; }
      catch (err) { $('#pf-up', el).textContent = 'Không tải được ảnh: ' + (err.message || err.code || 'lỗi'); }
    }
  };
  $('#pf', el).onsubmit = async e => {
    e.preventDefault();
    const err = $('#pf-err', el); err.hidden = true;
    const ngay = $('#pf-ngay', el).value, tien = parseMoney(tin.value), dt = $('#pf-dt', el).value.trim(), nd = $('#pf-nd', el).value.trim();
    const nc = { ten: $('#pf-ncc', el).value.trim(), mst: $('#pf-mst', el).value.trim(), sdt: $('#pf-sdt', el).value.trim(), dia_chi: $('#pf-dc', el).value.trim() };
    let hdv = null;
    let bad = !/^\d{4}-\d{2}-\d{2}$/.test(ngay) ? 'Chọn ngày lập phiếu.' : !tien ? 'Nhập số tiền.' : !nd ? 'Ghi lý do / nội dung của phiếu.'
      : nc.mst && !/^\d{10}(-?\d{3})?$/.test(nc.mst) ? 'Mã số thuế gồm 10 chữ số (chi nhánh: 10 số, gạch ngang, 3 số).' : '';
    if (!bad && p.loai === 'chi') { try { hdv = readHd(); } catch (x) { bad = x.message; } }
    if (bad) { err.textContent = bad; err.hidden = false; return; }
    const rec = Object.assign({}, p, { ngay, quy: $('#pf-quy', el).value, dm: $('#pf-dm', el).value, tien, doi_tuong: dt, noidung: nd, chungtu: $('#pf-ct', el).value.trim(), anh, ncc: nc, hd: hdv });
    if (edit) Object.assign(rec, { sua_boi: S.me.id, sua_nick: nickName(), sua_luc: nowStr() }); else Object.assign(rec, { tao_boi: S.me.id, tao_nick: nickName(), tao_luc: nowStr(), huy: null });
    const btn = $('#pf-save', el); btn.disabled = true; btn.textContent = 'Đang lưu…';
    try {
      await savePhieu(rec, edit ? orig : null);
      closeDlg();
      toast(`Đã lưu ${rec.loai === 'thu' ? 'phiếu thu' : 'phiếu chi'} ${rec.so} – ${money(rec.tien)}` + (needsApproval(rec) ? '. Phiếu đang chờ duyệt.' : '.'));
    } catch (x) { btn.disabled = false; btn.textContent = edit ? 'Lưu thay đổi' : 'Lưu phiếu'; writeFailed(x); }
  };
}

function canChange(p) { return canWrite() && !p.huy && (S.me.canEdit || (p.tao_boi === S.me.id && !(approvalOf(p) || {}).ok)); }

function phieuView(id) {
  const p = allPhieuAll().find(x => x.id === id); if (!p) return;
  const cap = p.chuyen ? allPhieuAll().find(x => x.id === p.chuyen.cap) : null;
  const ap = approvalOf(p), wait = needsApproval(p);
  resolveNames([p.tao_boi, p.sua_boi, ap && ap.boi, p.huy && p.huy.boi]);
  const state = p.huy ? '<span class="pill p-huy">Đã hủy</span>' : ap && ap.ok ? '<span class="pill p-ok">Đã duyệt</span>' : wait ? '<span class="pill p-wait">Chờ duyệt</span>' : '';
  const el = openDlg(p.loai, `
    <header><div><div class="lbl">${p.loai === 'thu' ? 'Phiếu thu' : 'Phiếu chi'}</div><h2 class="so" style="font-size:1.1rem">${esc(p.so)} ${state}</h2></div><button class="btn ghost sm" type="button" data-x>Đóng</button></header>
    <div class="body">
      <div><div class="money ${p.loai === 'thu' ? 'c-thu' : 'c-chi'}" style="font-size:1.7rem;font-weight:600">${p.loai === 'thu' ? '+' : '−'}${money(p.tien)}</div><div class="words">${esc(docSo(p.tien))}</div></div>
      <dl class="kv">
        <dt>Ngày</dt><dd>${vnDate(p.ngay)}</dd>
        <dt>Quỹ</dt><dd>${esc(quyName(p.quy))} <span class="muted small">· ${esc(BP[bpOf(p.quy)])}</span></dd>
        <dt>Khoản mục</dt><dd>${esc(p.dm)}</dd>
        ${p.chuyen ? `<dt>${p.loai === 'chi' ? 'Chuyển đến' : 'Nhận từ'}</dt><dd>${esc(quyName(p.chuyen.quy))} <span class="muted small">· ${esc(BP[bpOf(p.chuyen.quy)])}</span>${cap ? `<div class="small muted">Phiếu đi cặp: <span class="so">${esc(cap.so)}</span> – lập tự động, hủy phiếu này thì phiếu cặp cũng hủy</div>` : ''}</dd>` : ''}
        <dt>${p.loai === 'thu' ? 'Người nộp' : 'Người nhận'}</dt><dd>${esc(p.doi_tuong) || '<span class="muted">—</span>'}</dd>
        <dt>Lý do</dt><dd>${esc(p.noidung)}</dd>
        ${nccOf(p) || (p.ncc && p.ncc.mst) ? `<dt>${p.loai === 'thu' ? 'Đơn vị nộp' : 'Nhà cung cấp'}</dt><dd>${esc(nccOf(p)) || '—'}${nccLine(p.ncc) ? `<div class="small muted">${esc(nccLine(p.ncc))}</div>` : ''}</dd>` : ''}
        ${p.loai === 'chi' ? `<dt>Hóa đơn</dt><dd>${hdPill(p) || esc(HD[hdOf(p)])}${hdOf(p) === 'co' ? ` Số <b class="num">${esc(p.hd.so)}</b>${p.hd.ky_hieu ? ' · ký hiệu ' + esc(p.hd.ky_hieu) : ''}${p.hd.ngay ? ' · ngày ' + vnDate(p.hd.ngay) : ''}${p.hd.thue ? ` · thuế GTGT <span class="num">${fmt(p.hd.thue)}</span> đ` : ''}` : ''}</dd>` : ''}
        <dt>Chứng từ gốc</dt><dd>${esc(p.chungtu) || '<span class="muted">—</span>'}</dd>
        <dt>Người lập</dt><dd>${esc(p.tao_nick || who(p.tao_boi))} <span class="muted small">· ${esc(p.tao_luc || '')}</span></dd>
        ${p.sua_luc ? `<dt>Sửa lần cuối</dt><dd>${esc(p.sua_nick || who(p.sua_boi))} <span class="muted small">· ${esc(p.sua_luc)}</span></dd>` : ''}
        ${ap && ap.ok ? `<dt>Duyệt</dt><dd>${esc(who(ap.boi))} <span class="muted small">· ${esc(ap.luc)}</span></dd>` : ''}
        ${p.huy ? `<dt>Hủy</dt><dd>${esc(p.huy.nick || who(p.huy.boi))} <span class="muted small">· ${esc(p.huy.luc)}</span><br>${esc(p.huy.lydo)}</dd>` : ''}
      </dl>
      ${(p.anh || []).length ? `<div class="thumbs" id="pv-anh">${p.anh.map((a, i) => `<button type="button" data-i="${i}" aria-label="Xem ảnh ${i + 1}"><img src="/_blob/${esc(a)}" alt="Chứng từ ${i + 1}" loading="lazy"></button>`).join('')}</div>` : ''}
      <div id="pv-cf"></div>
    </div>
    <footer>
      ${p.huy ? '' : '<button class="btn pri" type="button" id="pv-in">🖨 In phiếu</button>'}
      ${S.downloads ? '<button class="btn" type="button" id="pv-print">Tải phiếu</button>' : ''}
      ${canChange(p) ? '<button class="btn danger" type="button" id="pv-huy">Hủy phiếu</button>' + (p.chuyen ? '' : '<button class="btn" type="button" id="pv-edit">Sửa</button>') : ''}
      ${p.loai === 'chi' && !p.huy && canWrite() && !canChange(p) ? '<button class="btn" type="button" id="pv-hd">Cập nhật hóa đơn</button>' : ''}
      ${S.me.canEdit && canWrite() && !p.huy && !p.chuyen ? (ap && ap.ok ? '<button class="btn" type="button" id="pv-unap">Bỏ duyệt</button>' : '<button class="btn pri" type="button" id="pv-ap">Duyệt phiếu</button>') : ''}
    </footer>`);
  $$('[data-x]', el).forEach(b => b.onclick = closeDlg);
  const pa = $('#pv-anh', el); if (pa) pa.onclick = e => { const b = e.target.closest('button[data-i]'); if (b) lightbox('/_blob/' + p.anh[+b.dataset.i]); };
  const ed = $('#pv-edit', el); if (ed) ed.onclick = () => phieuForm(p.loai, Object.assign({}, p, { __orig: p }));
  const pr = $('#pv-print', el); if (pr) pr.onclick = () => downloadVoucher(p);
  const pin = $('#pv-in', el); if (pin) pin.onclick = () => printVouchers([p]);
  const hb2 = $('#pv-hd', el); if (hb2) hb2.onclick = () => hdForm(p);
  const hb = $('#pv-huy', el); if (hb) hb.onclick = () => {
    $('#pv-cf', el).innerHTML = `<div class="confirm"><b>Hủy phiếu ${esc(p.so)}?</b><span class="small">Phiếu vẫn còn trong sổ (gạch ngang) nhưng không tính vào tồn quỹ.</span>
      <label class="field"><span>Lý do hủy</span><input type="text" id="pv-ly" maxlength="200" placeholder="VD: Lập trùng với PC-3010-02"></label>
      <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn sm" type="button" id="pv-no">Không hủy</button><button class="btn sm chi" type="button" id="pv-yes">Hủy phiếu</button></div></div>`;
    $('#pv-ly', el).focus();
    $('#pv-no', el).onclick = () => { $('#pv-cf', el).innerHTML = ''; };
    $('#pv-yes', el).onclick = async () => {
      const ly = $('#pv-ly', el).value.trim(); if (!ly) { $('#pv-ly', el).focus(); return; }
      const h = { huy: { boi: S.me.id, nick: nickName(), luc: nowStr(), lydo: ly } }, patch = { [p.id]: h };
      if (cap && !cap.huy && ymOf(cap.ngay) === ymOf(p.ngay)) patch[cap.id] = h; // chuyển tiền: hủy luôn phiếu cặp
      try { await S.db.doc('thang/' + ymOf(p.ngay)).update({ v: patch }); closeDlg(); toast('Đã hủy phiếu ' + p.so + (patch[cap && cap.id] ? ' và phiếu cặp ' + cap.so : '')); }
      catch (x) { writeFailed(x); }
    };
  };
  const ab = $('#pv-ap', el) || $('#pv-unap', el);
  if (ab) ab.onclick = async () => {
    ab.disabled = true;
    try { await setApproval(p, ab.id === 'pv-ap'); toast(ab.id === 'pv-ap' ? 'Đã duyệt phiếu ' + p.so : 'Đã bỏ duyệt phiếu ' + p.so); closeDlg(); }
    catch (x) { ab.disabled = false; writeFailed(x); }
  };
}

// Chuyển tiền giữa 2 quỹ (VD: kế toán bán hàng nộp tiền hàng về thủ quỹ): lập 1 phiếu chi ở quỹ đi + 1 phiếu thu ở quỹ nhận, cùng ngày, gắn cặp
function chuyenForm() {
  const from = quys(), all = cfg().quy;
  if (!from.length || all.length < 2) { toast('Cần ít nhất 2 quỹ để chuyển tiền.', true); return; }
  const defTo = (all.find(q => q.bp !== S.bp) || all.find(q => q.id !== from[0].id)).id;
  const opt = (list, sel) => list.map(q => `<option value="${esc(q.id)}"${q.id === sel ? ' selected' : ''}>${esc(q.ten)} · ${esc(BP[q.bp])}</option>`).join('');
  const el = openDlg('', `
    <header><h2>Chuyển tiền giữa các quỹ</h2><button class="btn ghost sm" type="button" data-x>Đóng</button></header>
    <form class="body" id="cq" novalidate>
      <p class="small muted" style="margin:0">Lập cùng lúc <b>phiếu chi</b> ở quỹ chuyển đi và <b>phiếu thu</b> ở quỹ nhận. Tiền chỉ đổi chỗ nên không tính vào thu – chi của công ty.</p>
      <div class="f2">
        <label class="field"><span>Từ quỹ</span><select id="cq-from">${opt(from, from[0].id)}</select></label>
        <label class="field"><span>Đến quỹ</span><select id="cq-to">${opt(all, defTo)}</select></label>
      </div>
      <div class="f2">
        <label class="field"><span>Ngày</span><input type="date" id="cq-ngay" value="${today()}"></label>
        <label class="field amount"><span>Số tiền (đồng)</span><input type="text" inputmode="numeric" id="cq-tien" placeholder="0" autocomplete="off"></label>
      </div>
      <div class="words" id="cq-words"></div>
      <div class="f2">
        <label class="field"><span>Người nộp (bên chuyển)</span><input type="text" id="cq-nop" maxlength="120" value="${esc(nickName())}" autocomplete="off"></label>
        <label class="field"><span>Người nhận (bên nhận)</span><input type="text" id="cq-nhan" maxlength="120" autocomplete="off"></label>
      </div>
      <label class="field"><span>Nội dung</span><input type="text" id="cq-nd" maxlength="300" autocomplete="off"></label>
      <p class="err" id="cq-err" hidden></p>
    </form>
    <footer><button class="btn" type="button" data-x>Hủy bỏ</button><button class="btn pri" type="submit" form="cq" id="cq-save">Lập phiếu chuyển tiền</button></footer>`);
  $$('[data-x]', el).forEach(b => b.onclick = closeDlg);
  const t = $('#cq-tien', el), nd = $('#cq-nd', el);
  const defNd = () => { const a = quyOf($('#cq-from', el).value), b = quyOf($('#cq-to', el).value); return a && b ? (a.bp === 'kt' && b.bp === 'tq' ? 'Kế toán bán hàng nộp tiền hàng về thủ quỹ' : `Chuyển tiền từ ${a.ten} sang ${b.ten}`) : ''; };
  let auto = defNd(); nd.value = auto;
  const resync = () => { if (nd.value === auto) { auto = defNd(); nd.value = auto; } };
  $('#cq-from', el).onchange = resync; $('#cq-to', el).onchange = resync;
  t.oninput = () => { const v = parseMoney(t.value); t.value = v ? fmt(v) : ''; $('#cq-words', el).textContent = v ? 'Viết bằng chữ: ' + docSo(v) : ''; };
  $('#cq', el).onsubmit = async e => {
    e.preventDefault();
    const err = $('#cq-err', el), f = $('#cq-from', el).value, to = $('#cq-to', el).value, ngay = $('#cq-ngay', el).value, tien = parseMoney(t.value);
    const bad = f === to ? 'Quỹ chuyển đi và quỹ nhận phải khác nhau.' : !/^\d{4}-\d{2}-\d{2}$/.test(ngay) ? 'Chọn ngày.' : !tien ? 'Nhập số tiền.' : !nd.value.trim() ? 'Ghi nội dung.' : '';
    if (bad) { err.textContent = bad; err.hidden = false; return; }
    const id1 = 'p' + uid(), id2 = 'p' + uid(), meta = { tao_boi: S.me.id, tao_nick: nickName(), tao_luc: nowStr(), huy: null, ngay, tien, dm: DM_CHUYEN, noidung: nd.value.trim(), chungtu: '', anh: [], ncc: null, hd: null };
    const nop = $('#cq-nop', el).value.trim(), nhan = $('#cq-nhan', el).value.trim();
    const pc = Object.assign({ loai: 'chi', quy: f, doi_tuong: nhan, chuyen: { cap: id2, quy: to } }, meta);
    const pt = Object.assign({ loai: 'thu', quy: to, doi_tuong: nop, chuyen: { cap: id1, quy: f } }, meta);
    const btn = $('#cq-save', el); btn.disabled = true; btn.textContent = 'Đang lưu…';
    try {
      await withLock(async () => {
        const ym = ymOf(ngay), snap = await S.db.doc('thang/' + ym).get(), fresh = { v: Object.assign({}, snap.exists ? snap.data().v : {}) };
        pc.so = nextNo('chi', ngay, fresh, bpOf(f)); fresh.v[id1] = pc;
        pt.so = nextNo('thu', ngay, fresh, bpOf(to));
        await mergeMonth(ym, { [id1]: pc, [id2]: pt });
      });
      closeDlg(); toast(`Đã chuyển ${money(tien)}: ${pc.so} (${quyName(f)}) → ${pt.so} (${quyName(to)}).`);
    } catch (x) { btn.disabled = false; btn.textContent = 'Lập phiếu chuyển tiền'; writeFailed(x); }
  };
}

function hdForm(p) {
  const hd = Object.assign(hdBlank(), p.hd || {});
  const el = openDlg('chi', `<header><h2>Hóa đơn của ${esc(p.so)}</h2><button class="btn ghost sm" type="button" data-x>Đóng</button></header>
    <div class="body"><p class="small muted" style="margin:0">${esc(p.noidung)} · ${money(p.tien)}${nccOf(p) ? ' · ' + esc(nccOf(p)) : ''}</p>${hdHtml(hd)}<p class="err" id="hd-err" hidden></p></div>
    <footer><button class="btn" type="button" data-x>Hủy bỏ</button><button class="btn pri" type="button" id="hd-save">Lưu hóa đơn</button></footer>`);
  $$('[data-x]', el).forEach(b => b.onclick = closeDlg);
  const read = bindHd(el, hd);
  $('#hd-save', el).onclick = async () => {
    let v; try { v = read(); } catch (x) { const e = $('#hd-err', el); e.textContent = x.message; e.hidden = false; return; }
    try { await S.db.doc('thang/' + ymOf(p.ngay)).update({ v: { [p.id]: { hd: v, sua_boi: S.me.id, sua_luc: nowStr() } } }); closeDlg(); toast(`Đã cập nhật hóa đơn ${p.so}: ${HD[v.tt].toLowerCase()}.`); }
    catch (x) { writeFailed(x); }
  };
}

// Phiếu in theo mẫu 01-TT / 02-TT (Thông tư 200/2014/TT-BTC), tải về rồi mở bằng trình duyệt để in
const VOUCHER_CSS = `
body{font:15px/1.6 "Times New Roman",serif;color:#000;margin:24px auto;max-width:760px;padding:0 16px}
.h{display:flex;justify-content:space-between;gap:20px}.c{text-align:center}h1{font-size:22px;margin:14px 0 2px;letter-spacing:1px}
.r{margin:6px 0}.sig{display:grid;grid-template-columns:repeat(5,1fr);text-align:center;margin-top:28px;font-size:14px}.sig i{display:block;font-size:12px}
@media print{body{margin:0}}`;
// nội dung 1 phiếu thu / chi (mẫu 01-TT, 02-TT)
function voucherBody(p) {
  const thu = p.loai === 'thu';
  return `<div class="h"><div><b>Công ty TNHH SX-TM Ẩm Thực An Tâm</b><br>Quỹ: ${esc(quyName(p.quy))}</div><div class="c"><b>Mẫu số ${thu ? '01-TT' : '02-TT'}</b><br><i>(Ban hành theo Thông tư số 200/2014/TT-BTC<br>ngày 22/12/2014 của Bộ Tài chính)</i></div></div>
<div class="c"><h1>${thu ? 'PHIẾU THU' : 'PHIẾU CHI'}</h1><i>Ngày ${p.ngay.slice(8, 10)} tháng ${p.ngay.slice(5, 7)} năm ${p.ngay.slice(0, 4)}</i><br>Số: <b>${esc(p.so)}</b></div>
<p class="r">Họ và tên người ${thu ? 'nộp' : 'nhận'} tiền: <b>${esc(p.doi_tuong) || '................................................'}</b></p>
${nccOf(p) ? `<p class="r">${thu ? 'Đơn vị' : 'Nhà cung cấp'}: <b>${esc(nccOf(p))}</b>${p.ncc.mst ? ' – MST: ' + esc(p.ncc.mst) : ''}${p.ncc.dia_chi ? '<br>Địa chỉ: ' + esc(p.ncc.dia_chi) : ''}</p>` : ''}
<p class="r">Lý do ${thu ? 'nộp' : 'chi'}: ${esc(p.noidung)} <i>(${esc(p.dm)})</i></p>
<p class="r">Số tiền: <b>${fmt(p.tien)} đồng</b></p>
<p class="r">Viết bằng chữ: <i>${esc(docSo(p.tien))}</i></p>
<p class="r">Kèm theo chứng từ gốc: ${[hdOf(p) === 'co' ? `Hóa đơn số ${esc(p.hd.so)}${p.hd.ky_hieu ? ', ký hiệu ' + esc(p.hd.ky_hieu) : ''}${p.hd.ngay ? ', ngày ' + vnDate(p.hd.ngay) : ''}` : '', esc(p.chungtu)].filter(Boolean).join('; ') || '...........'}</p>
<div class="sig"><div><b>Giám đốc</b><i>(Ký, họ tên, đóng dấu)</i></div><div><b>Kế toán trưởng</b><i>(Ký, họ tên)</i></div><div><b>${bpOf(p.quy) === 'kt' ? 'Kế toán bán hàng' : 'Thủ quỹ'}</b><i>(Ký, họ tên)</i></div><div><b>Người lập phiếu</b><i>(Ký, họ tên)</i></div><div><b>Người ${thu ? 'nộp' : 'nhận'} tiền</b><i>(Ký, họ tên)</i></div></div>
<p style="margin-top:90px">Đã ${thu ? 'nhận đủ' : 'nhận đủ'} số tiền (viết bằng chữ): ...............................................................</p>
`;
}
function downloadVoucher(p) {
  const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${esc(p.so)}</title><style>${VOUCHER_CSS}</style></head><body>${voucherBody(p)}</body></html>`;
  S.downloads.save({ filename: `${p.so}.html`, data: new Blob([html], { type: 'text/html' }) }).then(r => { if (r && r.status === 'saved') toast('Đã tải phiếu – mở file bằng trình duyệt rồi bấm In.'); }).catch(e => { if (e && e.code !== 'declined') toast('Không tải được: ' + (e.message || e.code), true); });
}

// In phiếu (giống các phân hệ khác của An Tâm): bấm In là mở hộp in; trình duyệt chặn lệnh in thì hiện bản xem trước
// + hướng dẫn bấm Ctrl + P + tải file in. Phiếu đặt vào #print-area (trang gộp An Tâm chép vùng này ra khi in).
const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
const KHO_IN = { a5: ['A5 ngang – mỗi phiếu 1 trang', 'A5 landscape', 1], a4x2: ['A4 dọc – 2 phiếu 1 trang', 'A4 portrait', 2], a4: ['A4 dọc – mỗi phiếu 1 trang', 'A4 portrait', 1] };
const khoIn = () => (KHO_IN[store.get('qtm.khoin')] ? store.get('qtm.khoin') : 'a5');
const PRINT_CSS = `.vc{font:14px/1.5 "Times New Roman",serif;color:#000;background:#fff}
.vc .h{display:flex;justify-content:space-between;gap:20px}.vc .c{text-align:center}.vc h1{font-size:20px;margin:8px 0 2px;letter-spacing:1px}
.vc .r{margin:4px 0}.vc .sig{display:grid;grid-template-columns:repeat(5,1fr);text-align:center;margin-top:18px;font-size:13px}.vc .sig i{display:block;font-size:11px}
.vc .ky{margin-top:50px}.pg{break-after:page;page-break-after:always}.pg:last-child{break-after:auto;page-break-after:auto}
.pg.x2 .vc{height:136mm;overflow:hidden;box-sizing:border-box;padding-top:2mm}.pg.x2 .vc+.vc{border-top:1px dashed #888;padding-top:6mm}`;
function printHtml(list, kho) {
  const per = KHO_IN[kho][2], pages = [];
  for (let i = 0; i < list.length; i += per) pages.push(`<div class="pg${per > 1 ? ' x2' : ''}">${list.slice(i, i + per).map(p => `<div class="vc">${voucherBody(p).replace('<p style="margin-top:90px">', '<p class="ky">')}</div>`).join('')}</div>`);
  return pages.join('');
}
function printArea(html, kho) {
  let el = document.getElementById('print-area'), st = document.getElementById('print-style');
  if (!el) {
    el = document.createElement('div'); el.id = 'print-area'; document.body.appendChild(el);
    st = document.createElement('style'); st.id = 'print-style'; document.head.appendChild(st);
  }
  st.textContent = `#print-area{display:none}${PRINT_CSS}
.psel::selection,.psel ::selection{background:transparent}
@media print{@page{size:${KHO_IN[kho || 'a5'][1]};margin:8mm}body.printing>*:not(#print-area){display:none!important}body.printing #print-area{display:block!important}}`;
  el.innerHTML = html;
  document.body.classList.toggle('printing', !!html);
}
// bản in đang hiện trong khung xem trước: chọn sẵn (không tô màu) để Ctrl + P trong khung claude.ai chỉ in phần này
function holdPrintSel(el) {
  if (!el) return () => {};
  const pick = () => { try { if (!el.isConnected) return; const s = getSelection(); if (s.isCollapsed || !el.contains(s.anchorNode)) s.selectAllChildren(el); } catch (e) { /* bỏ qua */ } };
  const onKey = e => { if (e.key === 'Control' || e.key === 'Meta' || ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'p')) pick(); };
  el.classList.add('psel'); pick();
  document.addEventListener('keydown', onKey, true);
  return () => { document.removeEventListener('keydown', onKey, true); try { const s = getSelection(); if (s.anchorNode && el.contains(s.anchorNode)) s.removeAllRanges(); } catch (e) { /* bỏ qua */ } };
}
async function printVouchers(list, kho) {
  list = list.filter(p => p && !p.huy);
  if (!list.length) { toast('Không có phiếu nào để in (phiếu đã hủy không in).', true); return; }
  kho = KHO_IN[kho] ? kho : khoIn();
  const body = printHtml(list, kho), title = list.length === 1 ? list[0].so : `${list.length} phiếu thu chi`;
  printArea(body, kho);
  const oldTitle = document.title; document.title = title;
  let before = false, after = false;
  const onB = () => { before = true; }, onA = () => { after = true; };
  addEventListener('beforeprint', onB); addEventListener('afterprint', onA);
  try { window.print(); } catch (e) { console.warn('print', e); }
  await sleep(120);
  removeEventListener('beforeprint', onB);
  if (before) {
    if (!after) await new Promise(res => { const t = setInterval(() => { if (after) { clearInterval(t); res(); } }, 300); setTimeout(() => { clearInterval(t); res(); }, 180000); });
    removeEventListener('afterprint', onA); printArea(''); document.title = oldTitle; return;
  }
  removeEventListener('afterprint', onA);
  // trình duyệt chặn lệnh in từ trang: bản in để sẵn, người dùng bấm Ctrl + P (như Đóng hàng, Kho)
  const k = IS_MAC ? '⌘' : 'Ctrl';
  const el = openDlg('wide', `<header><h2>Bản in đã sẵn sàng – bấm ${k} + P</h2><button class="btn ghost sm" type="button" data-x>Đóng</button></header>
    <div class="body"><div class="banner" style="margin:0">Bấm <b>${k} + P</b> trên bàn phím để mở hộp thoại in – chỉ in ${list.length} phiếu bên dưới (${esc(KHO_IN[kho][0])}). Điện thoại: menu trình duyệt → In. In xong bấm Đóng.</div>
      <div class="pv-box" style="max-height:min(62vh,640px);overflow:auto;border:1px solid var(--line);border-radius:8px;background:#fff;padding:12px"><div class="paper">${body}</div></div></div>
    <footer>${S.downloads ? '<button class="btn" type="button" id="pr-file">⬇ Tải file in</button>' : ''}<button class="btn pri" type="button" data-x>Đóng</button></footer>`);
  $('.dlg', el).style.width = 'min(900px, 100%)';
  const stop = holdPrintSel($('.paper', el));
  let closed = false;
  const close = () => { if (closed) return; closed = true; stop(); printArea(''); document.title = oldTitle; };
  $$('[data-x]', el).forEach(b => b.onclick = () => { closeDlg(); close(); });
  new MutationObserver((m, ob) => { if (!el.isConnected) { ob.disconnect(); close(); } }).observe(document.body, { childList: true });
  const fb = $('#pr-file', el); if (fb) fb.onclick = () => S.downloads.save({ filename: (list.length === 1 ? list[0].so : 'phieu-thu-chi') + '.html',
    data: new Blob([`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{margin:0}${PRINT_CSS}@page{size:${KHO_IN[kho][1]};margin:8mm}</style></head><body>${body}</body></html>`], { type: 'text/html' }) })
    .then(r => { if (r && r.status === 'saved') toast('Đã tải file in – mở bằng trình duyệt rồi bấm In.'); }).catch(e => { if (e && e.code !== 'declined') toast('Không tải được: ' + (e.message || e.code), true); });
}
// In nhiều phiếu: chọn loại phiếu, khổ giấy rồi In
function printDlg(list) {
  list = list.filter(p => !p.huy).sort((a, b) => (a.ngay + a.so < b.ngay + b.so ? -1 : 1));
  if (!list.length) { toast('Không có phiếu nào để in (phiếu đã hủy không in).', true); return; }
  const nThu = list.filter(p => p.loai === 'thu').length, nChi = list.length - nThu;
  const el = openDlg('', `<header><h2>🖨 In phiếu thu / chi</h2><button class="btn ghost sm" type="button" data-x>Đóng</button></header>
    <div class="body">
      <p style="margin:0">In các phiếu đang hiện theo bộ lọc của sổ quỹ (không gồm phiếu đã hủy).</p>
      <label class="field"><span>Phiếu in</span><select id="pr-loai"><option value="">Thu và chi (${list.length})</option><option value="thu">Chỉ phiếu thu (${nThu})</option><option value="chi">Chỉ phiếu chi (${nChi})</option></select></label>
      <label class="field"><span>Khổ giấy</span><select id="pr-kho">${Object.entries(KHO_IN).map(([k, v]) => `<option value="${k}"${k === khoIn() ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label>
    </div>
    <footer><button class="btn" type="button" data-x>Hủy</button><button class="btn pri" type="button" id="pr-go">🖨 In</button></footer>`);
  $$('[data-x]', el).forEach(b => b.onclick = closeDlg);
  $('#pr-go', el).onclick = () => {
    const lo = $('#pr-loai', el).value, kho = $('#pr-kho', el).value;
    const sel = lo ? list.filter(p => p.loai === lo) : list;
    store.set('qtm.khoin', kho); closeDlg();
    printVouchers(sel, kho);
  };
}

// ---------- các màn hình ----------
function headerBal() {
  fixBp();
  const b = balances(), tong = isBC(S.view), qs = tong ? cfg().quy : quys(), tot = qs.reduce((a, q) => a + (b[q.id] || 0), 0);
  const al = bpAllowed(), sw = $('#bpsw');
  sw.hidden = !(al.length > 1 || canTong());
  sw.innerHTML = (tong ? (al.length ? '<button class="btn sm" type="button" id="bc-back">← Về sổ quỹ</button>' : '')
    : (al.length > 1 ? `<span class="lbl">Sổ của</span><div class="seg bp" role="group" aria-label="Sổ tiền mặt của bộ phận">${al.map(k => `<button type="button" data-bp="${k}" aria-pressed="${k === S.bp}">${BP[k]}</button>`).join('')}</div>` : ''))
    + (canTong() ? `<button class="btn sm bcbtn" type="button" id="bc-go" aria-pressed="${tong}">📊 Báo cáo tổng công ty</button>` : '');
  $$('[data-bp]', sw).forEach(x => x.onclick = () => { if (S.bp === x.dataset.bp) return; S.bp = x.dataset.bp; store.set('qtm.bp', S.bp); S.f.quy = ''; kqDraft = null; render(); });
  const go = $('#bc-go', sw); if (go) go.onclick = () => { if (!tong) location.hash = '#' + (BC_VIEWS.includes(store.get('qtm.bcview')) ? store.get('qtm.bcview') : 'tong'); };
  const back = $('#bc-back', sw); if (back) back.onclick = () => { location.hash = '#' + (VIEWS[store.get('qtm.soview')] && !isBC(store.get('qtm.soview')) ? store.get('qtm.soview') : 'tong-quan'); };
  $('.brand b').textContent = tong ? 'Báo cáo tổng tiền mặt' : 'Quỹ tiền mặt';
  $('.brand span').textContent = tong ? 'Toàn công ty · Thủ quỹ + Kế toán bán hàng' : 'Sổ tiền mặt · ' + BP[S.bp];
  $('#tabs').hidden = tong; $('#tabs-bc').hidden = !tong;
  if (tong) {
    $('#bal').innerHTML = BPS.map(k => { const v = cfg().quy.filter(q => q.bp === k).reduce((a, q) => a + (b[q.id] || 0), 0); return `<div><div class="lbl">${BP[k]}</div><div class="money${v < 0 ? ' c-chi' : ''}">${money(v)}</div></div>`; }).join('') +
      `<div><div class="lbl">Tổng tiền mặt công ty</div><div class="money${tot < 0 ? ' c-chi' : ''}">${S.loaded.thang ? money(tot) : '—'}</div></div>`;
    $('#acts').hidden = true; return;
  }
  const c = { quy: qs };
  $('#bal').innerHTML = (c.quy.length > 1 ? c.quy.map(q => `<div><div class="lbl">${esc(q.ten)}</div><div class="money${b[q.id] < 0 ? ' c-chi' : ''}">${money(b[q.id])}</div></div>`).join('') : '') +
    `<div><div class="lbl">${c.quy.length > 1 ? 'Tổng tồn quỹ' : 'Tồn quỹ hiện tại'}</div><div class="money${tot < 0 ? ' c-chi' : ''}">${S.loaded.thang ? money(tot) : '—'}</div></div>`;
  $('#b-thu').disabled = $('#b-chi').disabled = !canWrite() || !S.loaded.thang || !qs.length;
  $('#b-cq').disabled = !canWrite() || !S.loaded.thang || !qs.length || cfg().quy.length < 2;
  $('#acts').hidden = S.readonly || S.me.write === false;
}

function rowsList(list) {
  if (!list.length) return '<div class="empty">Chưa có phiếu nào.</div>';
  return `<div class="list">${list.map(p => `<div class="row" data-p="${esc(p.id)}" tabindex="0" role="button">
    <span class="pill ${p.loai === 'thu' ? 'p-thu' : 'p-chi'}">${p.loai === 'thu' ? 'Thu' : 'Chi'}</span>
    <div class="d"><b>${esc(p.noidung)}</b><span class="small muted"><span class="so">${esc(p.so)}</span> · ${vnDate(p.ngay)} · ${esc(p.dm)}${p.chuyen ? ` <span class="pill p-nb">${p.loai === 'chi' ? '→' : '←'} ${esc(quyName(p.chuyen.quy))}</span>` : ''}${needsApproval(p) ? ' · <span class="c-warn">chờ duyệt</span>' : ''}${hdOf(p) === 'cho' && !p.huy ? ' · <span class="c-warn">chưa có HĐ</span>' : ''}</span></div>
    <span class="money ${p.loai === 'thu' ? 'c-thu' : 'c-chi'}">${p.loai === 'thu' ? '+' : '−'}${fmt(p.tien)}</span></div>`).join('')}</div>`;
}

function sumBy(list, key) { const m = {}; for (const p of list) m[p[key]] = (m[p[key]] || 0) + p.tien; return Object.entries(m).sort((a, b) => b[1] - a[1]); }
function barsHtml(entries, cls) {
  if (!entries.length) return '<div class="empty small">Chưa có khoản nào trong kỳ.</div>';
  const max = Math.max(...entries.map(e => e[1]), 1), tot = entries.reduce((a, e) => a + e[1], 0);
  return `<div class="bars">${entries.map(([k, v]) => `<div class="bar ${cls}"><span class="t" title="${esc(k)}">${esc(k)}</span><span class="track"><span class="fill" style="display:block;width:${(v / max * 100).toFixed(1)}%"></span></span><span class="v">${fmt(v)} <span class="muted">${Math.round(v / tot * 100)}%</span></span></div>`).join('')}</div>`;
}
function monthsChart(endYm, n = 6) {
  const yms = []; let [y, m] = endYm.split('-').map(Number);
  for (let i = 0; i < n; i++) { yms.unshift(`${y}-${pad(m)}`); m--; if (!m) { m = 12; y--; } }
  const ps = allPhieu().filter(real), data = yms.map(ym => { const l = ps.filter(p => ymOf(p.ngay) === ym); return [ym, l.filter(p => p.loai === 'thu').reduce((a, p) => a + p.tien, 0), l.filter(p => p.loai === 'chi').reduce((a, p) => a + p.tien, 0)]; });
  const max = Math.max(1, ...data.map(d => Math.max(d[1], d[2])));
  return `<div class="legend"><span><i style="background:var(--thu)"></i>Thu</span><span><i style="background:var(--chi)"></i>Chi</span><span>Cột cao nhất: ${fmt(max)} đ</span></div>
    <div class="months">${data.map(([ym, t, c]) => `<div class="m" title="${vnMonth(ym)}: thu ${fmt(t)} đ, chi ${fmt(c)} đ"><div class="cols"><i class="t" style="height:${(t / max * 100).toFixed(1)}%"></i><i class="c" style="height:${(c / max * 100).toFixed(1)}%"></i></div><span>T${+ym.slice(5)}/${ym.slice(2, 4)}</span></div>`).join('')}</div>`;
}

function viewTongQuan() {
  const ym = today().slice(0, 7), ps = allPhieu(), mon = ps.filter(p => real(p) && ymOf(p.ngay) === ym);
  const thu = mon.filter(p => p.loai === 'thu').reduce((a, p) => a + p.tien, 0), chi = mon.filter(p => p.loai === 'chi').reduce((a, p) => a + p.tien, 0);
  const td = ps.filter(p => real(p) && p.ngay === today());
  const tdThu = td.filter(p => p.loai === 'thu').reduce((a, p) => a + p.tien, 0), tdChi = td.filter(p => p.loai === 'chi').reduce((a, p) => a + p.tien, 0);
  const waits = ps.filter(needsApproval).reverse(), recent = ps.filter(live).slice(-10).reverse();
  const b = balances(), qs = quys(), tot = qs.reduce((a, q) => a + (b[q.id] || 0), 0);
  const lastKq = Object.values(S.kq).flatMap(m => Object.values((m && m.k) || {})).filter(x => x && bpOf(x.quy) === S.bp).sort((a, b2) => (a.luc < b2.luc ? 1 : -1))[0];
  return `
  ${!S.cfgVer && S.me.canEdit ? `<div class="banner">Sổ quỹ đang dùng cài đặt mặc định (1 quỹ tiền mặt, số dư đầu kỳ 0 đ). Vào <a href="#cai-dat">Cài đặt</a> nhập số dư đầu kỳ thật trước khi lập phiếu.</div>` : ''}
  <section class="grid g-tiles">
    <div class="card tile big"><span class="lbl">Tồn quỹ hiện tại · ${esc(BP[S.bp])}</span><span class="money${tot < 0 ? ' c-chi' : ''}">${money(tot)}</span><span class="small muted">${qs.length > 1 ? qs.map(q => esc(q.ten) + ': ' + fmt(b[q.id])).join(' · ') : 'Tính đến ' + vnDate(today())}</span></div>
    <div class="card tile"><span class="lbl">Hôm nay ${vnDate(today()).slice(0, 5)}</span><span class="money"><span class="c-thu">+${fmt(tdThu)}</span></span><span class="small"><span class="c-chi">−${fmt(tdChi)}</span> <span class="muted">· ${td.length} phiếu</span></span></div>
    <div class="card tile"><span class="lbl">Thu ${vnMonth(ym)}</span><span class="money c-thu">${money(thu)}</span><span class="small muted">${mon.filter(p => p.loai === 'thu').length} phiếu thu</span></div>
    <div class="card tile"><span class="lbl">Chi ${vnMonth(ym)}</span><span class="money c-chi">${money(chi)}</span><span class="small muted">${mon.filter(p => p.loai === 'chi').length} phiếu chi${mon.some(p => hdOf(p) === 'cho') ? ` · <a class="c-warn" href="#so-quy" data-hdcho>${mon.filter(p => hdOf(p) === 'cho').length} chưa có HĐ</a>` : ''}</span></div>
  </section>
  ${waits.length ? `<section class="card"><header><h2>Chờ duyệt <span class="pill p-wait">${waits.length}</span></h2><span class="small muted">Phiếu chi từ ${money(cfg().nguong)} cần người quản lý duyệt</span></header>${rowsList(waits.slice(0, 8))}</section>` : ''}
  <section class="grid g-2">
    <div class="card"><header><h2>Chi theo khoản mục</h2><span class="small muted">${vnMonth(ym)}</span></header>${barsHtml(sumBy(mon.filter(p => p.loai === 'chi'), 'dm'), '')}</div>
    <div class="card"><header><h2>Thu – chi 6 tháng</h2><a class="small" href="#bao-cao">Xem báo cáo</a></header>${monthsChart(ym)}</div>
  </section>
  <section class="card"><header><h2>Phiếu mới nhất</h2><a class="small" href="#so-quy">Mở sổ quỹ</a></header>${S.loaded.thang ? rowsList(recent) : '<div class="empty">Đang tải phiếu…</div>'}
    ${lastKq ? `<p class="small muted" style="margin:10px 0 0">Kiểm quỹ gần nhất: ${vnDate(lastKq.ngay)} · ${esc(quyName(lastKq.quy))} · chênh lệch <b class="${lastKq.chenh ? 'c-chi' : ''}">${lastKq.chenh >= 0 ? '+' : '−'}${fmt(Math.abs(lastKq.chenh))} đ</b></p>` : ''}</section>`;
}

function filtered() {
  const f = S.f, q = f.q.trim().toLowerCase();
  return allPhieu().filter(p => p.ngay >= f.from && p.ngay <= f.to && (!f.quy || p.quy === f.quy) && (!f.loai || p.loai === f.loai) && (!f.dm || p.dm === f.dm)
    && (f.huy || !p.huy) && (!f.wait || needsApproval(p)) && (!f.hd || hdOf(p) === f.hd)
    && (!q || [p.so, p.noidung, p.doi_tuong, p.dm, p.chungtu, nccOf(p), p.ncc && p.ncc.mst, p.hd && p.hd.so].join(' ').toLowerCase().includes(q)));
}
function viewSoQuy() {
  const f = S.f, c = { quy: quys(), dm_thu: dmThu(), dm_chi: dmChi() }, list = filtered();
  let run = openingBefore(f.from, f.quy || null);
  const open = run;
  let tThu = 0, tChi = 0;
  const filteredOnly = f.loai || f.dm || f.q || f.wait || f.hd, narrow = matchMedia('(max-width: 640px)').matches;
  const body = list.map(p => {
    const on = live(p);
    if (on) { if (p.loai === 'thu') { tThu += p.tien; run += p.tien; } else { tChi += p.tien; run -= p.tien; } }
    const st = [p.huy ? '<span class="pill p-huy">Hủy</span>' : needsApproval(p) ? '<span class="pill p-wait">Chờ duyệt</span>' : (approvalOf(p) || {}).ok ? '<span class="pill p-ok">Duyệt</span>' : '', hdPill(p)].filter(Boolean).join(' ');
    if (narrow) return `<tr class="click${p.huy ? ' huy' : ''}" data-p="${esc(p.id)}" tabindex="0">
      <td>${esc(p.noidung)}<div class="small muted"><span class="so">${esc(p.so)}</span> · ${vnDate(p.ngay).slice(0, 5)} · ${esc(p.dm)}${nccOf(p) ? ' · ' + esc(nccOf(p)) : ''}</div>${st ? '<div>' + st + '</div>' : ''}</td>
      <td class="money ${p.loai === 'thu' ? 'c-thu' : 'c-chi'}">${p.loai === 'thu' ? '+' : '−'}${fmt(p.tien)}</td>${filteredOnly ? '' : `<td class="money">${on ? fmt(run) : ''}</td>`}</tr>`;
    return `<tr class="click${p.huy ? ' huy' : ''}" data-p="${esc(p.id)}" tabindex="0">
      <td class="num">${vnDate(p.ngay).slice(0, 5)}</td><td class="so">${esc(p.so)}</td>
      <td style="min-width:14rem">${esc(p.noidung)}<div class="small muted">${esc(p.dm)}${p.chuyen ? ` ${p.loai === 'chi' ? '→' : '←'} ${esc(quyName(p.chuyen.quy))}` : ''}${nccOf(p) ? ' · ' + esc(nccOf(p)) : ''}${p.doi_tuong ? ' · ' + esc(p.doi_tuong) : ''}${(p.anh || []).length ? ' · ' + p.anh.length + ' ảnh' : ''}</div></td>
      ${c.quy.length > 1 && !f.quy ? `<td class="small hide-sm">${esc(quyName(p.quy))}</td>` : ''}
      <td class="money c-thu">${p.loai === 'thu' ? fmt(p.tien) : ''}</td><td class="money c-chi">${p.loai === 'chi' ? fmt(p.tien) : ''}</td>
      ${filteredOnly ? '' : `<td class="money">${on ? fmt(run) : ''}</td>`}<td class="keep">${st}</td></tr>`;
  }).join('');
  const cols = (c.quy.length > 1 && !f.quy ? 1 : 0);
  const dmAll = [...new Set([...c.dm_thu, ...c.dm_chi, ...allPhieu().map(p => p.dm)])].filter(Boolean);
  return `<section class="card">
    <header><h2>Sổ quỹ tiền mặt · ${esc(BP[S.bp])}</h2><span class="small muted">Mẫu S07-DN · ${vnDate(f.from)} – ${vnDate(f.to)}</span></header>
    <div class="filters">
      <label class="field"><span>Từ ngày</span><input type="date" id="f-from" value="${esc(f.from)}"></label>
      <label class="field"><span>Đến ngày</span><input type="date" id="f-to" value="${esc(f.to)}"></label>
      ${c.quy.length > 1 ? `<label class="field"><span>Quỹ</span><select id="f-quy"><option value="">Tất cả quỹ</option>${c.quy.map(q => `<option value="${esc(q.id)}"${q.id === f.quy ? ' selected' : ''}>${esc(q.ten)}</option>`).join('')}</select></label>` : ''}
      <label class="field"><span>Loại</span><select id="f-loai"><option value="">Thu và chi</option><option value="thu"${f.loai === 'thu' ? ' selected' : ''}>Chỉ thu</option><option value="chi"${f.loai === 'chi' ? ' selected' : ''}>Chỉ chi</option></select></label>
      <label class="field"><span>Khoản mục</span><select id="f-dm"><option value="">Tất cả</option>${dmAll.map(d => `<option${d === f.dm ? ' selected' : ''}>${esc(d)}</option>`).join('')}</select></label>
      <label class="field" style="flex:1 1 12rem"><span>Tìm</span><input type="search" id="f-q" value="${esc(f.q)}" placeholder="Số phiếu, nội dung, người nhận…"></label>
      <label class="field"><span>Hóa đơn (phiếu chi)</span><select id="f-hd"><option value="">Tất cả</option>${Object.entries(HD).map(([k, t]) => `<option value="${k}"${f.hd === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="chk"><input type="checkbox" id="f-wait"${f.wait ? ' checked' : ''}> Chờ duyệt</label>
      <label class="chk"><input type="checkbox" id="f-huy"${f.huy ? ' checked' : ''}> Hiện phiếu hủy</label>
      <button class="btn sm" type="button" id="f-in" style="margin-bottom:4px" title="In các phiếu đang hiện theo bộ lọc (không in phiếu đã hủy)">🖨 In các phiếu</button>
      ${S.downloads ? '<button class="btn sm" type="button" id="f-csv" style="margin-bottom:4px">Tải Excel (CSV)</button>' : ''}
    </div>
    <div class="tw" style="margin-top:12px">${narrow ? `<table>
      <thead><tr><th>Phiếu</th><th class="r">Số tiền</th>${filteredOnly ? '' : '<th class="r">Tồn</th>'}</tr></thead><tbody>
        ${filteredOnly ? '' : `<tr class="sum"><td>Tồn đầu kỳ</td><td></td><td class="money">${fmt(open)}</td></tr>`}
        ${body || `<tr><td colspan="3" class="empty">Không có phiếu nào trong khoảng này.</td></tr>`}
        <tr class="sum"><td>Tổng thu</td><td class="money c-thu">+${fmt(tThu)}</td>${filteredOnly ? '' : '<td></td>'}</tr>
        <tr class="sum"><td>Tổng chi</td><td class="money c-chi">−${fmt(tChi)}</td>${filteredOnly ? '' : '<td></td>'}</tr>
        ${filteredOnly ? '' : `<tr class="sum"><td>Tồn cuối kỳ</td><td></td><td class="money">${fmt(open + tThu - tChi)}</td></tr>`}
      </tbody></table>` : `<table>
      <thead><tr><th>Ngày</th><th>Số phiếu</th><th>Diễn giải</th>${cols ? '<th class="hide-sm">Quỹ</th>' : ''}<th class="r">Thu</th><th class="r">Chi</th>${filteredOnly ? '' : '<th class="r">Tồn</th>'}<th></th></tr></thead>
      <tbody>
        ${filteredOnly ? '' : `<tr class="sum"><td colspan="${3 + cols}">Tồn đầu kỳ (trước ${vnDate(f.from)})</td><td></td><td></td><td class="money">${fmt(open)}</td><td></td></tr>`}
        ${body || `<tr><td colspan="${7 + cols}" class="empty">Không có phiếu nào trong khoảng này.</td></tr>`}
        <tr class="sum"><td colspan="${3 + cols}">Cộng phát sinh${filteredOnly ? ' (theo bộ lọc)' : ''}</td><td class="money c-thu">${fmt(tThu)}</td><td class="money c-chi">${fmt(tChi)}</td>${filteredOnly ? '' : `<td></td>`}<td></td></tr>
        ${filteredOnly ? '' : `<tr class="sum"><td colspan="${3 + cols}">Tồn cuối kỳ (${vnDate(f.to)})</td><td></td><td></td><td class="money">${fmt(open + tThu - tChi)}</td><td></td></tr>`}
      </tbody></table>`}</div>
  </section>`;
}
function bindSoQuy() {
  const f = S.f, set = (k, v) => { f[k] = v; render(); };
  const on = (id, k, ev = 'change', get = e => e.target.value) => { const el = $('#' + id); if (el) el.addEventListener(ev, e => set(k, get(e))); };
  on('f-from', 'from'); on('f-to', 'to'); on('f-quy', 'quy'); on('f-loai', 'loai'); on('f-dm', 'dm'); on('f-hd', 'hd');
  on('f-wait', 'wait', 'change', e => e.target.checked); on('f-huy', 'huy', 'change', e => e.target.checked);
  const q = $('#f-q'); let t; if (q) q.oninput = () => { clearTimeout(t); t = setTimeout(() => { f.q = q.value; render(); const n = $('#f-q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); };
  const pin = $('#f-in'); if (pin) pin.onclick = () => printDlg(filtered());
  const csv = $('#f-csv'); if (csv) csv.onclick = () => {
    const list = filtered(), cell = v => /[",\n;]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v);
    const lines = [['Ngày', 'Số phiếu', 'Loại', 'Quỹ', 'Khoản mục', 'Người nộp/nhận', 'Nhà cung cấp / đơn vị', 'MST', 'Điện thoại', 'Địa chỉ', 'Nội dung', 'Chứng từ gốc', 'Hóa đơn', 'Số HĐ', 'Ký hiệu HĐ', 'Ngày HĐ', 'Thuế GTGT', 'Thu', 'Chi', 'Trạng thái', 'Người lập', 'Lập lúc'].join(',')];
    for (const p of list) lines.push([vnDate(p.ngay), p.so, p.loai === 'thu' ? 'Thu' : 'Chi', quyName(p.quy), p.dm, p.doi_tuong, nccOf(p), (p.ncc || {}).mst || '', (p.ncc || {}).sdt || '', (p.ncc || {}).dia_chi || '', p.noidung, p.chungtu,
      hdOf(p) ? HD[hdOf(p)] : '', (p.hd || {}).so || '', (p.hd || {}).ky_hieu || '', p.hd && p.hd.ngay ? vnDate(p.hd.ngay) : '', (p.hd || {}).thue || '', p.loai === 'thu' ? p.tien : '', p.loai === 'chi' ? p.tien : '',
      p.huy ? 'Đã hủy: ' + p.huy.lydo : needsApproval(p) ? 'Chờ duyệt' : (approvalOf(p) || {}).ok ? 'Đã duyệt' : '', p.tao_nick || who(p.tao_boi), p.tao_luc || ''].map(cell).join(','));
    S.downloads.save({ filename: `so-quy-${S.bp === 'kt' ? 'ke-toan-ban-hang' : 'thu-quy'}-${f.from}_${f.to}.csv`, data: new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv' }) })
      .then(r => { if (r && r.status === 'saved') toast('Đã tải sổ quỹ.'); }).catch(e => { if (e && e.code !== 'declined') toast('Không tải được: ' + (e.message || e.code), true); });
  };
}

function viewBaoCao() {
  const ym = S.rep.ym, ps = allPhieu().filter(p => real(p) && ymOf(p.ngay) === ym);
  const chi = ps.filter(p => p.loai === 'chi'), thu = ps.filter(p => p.loai === 'thu');
  const sChi = chi.reduce((a, p) => a + p.tien, 0), sThu = thu.reduce((a, p) => a + p.tien, 0);
  const yms = [...new Set([today().slice(0, 7), ...allPhieu().map(p => ymOf(p.ngay))])].sort().reverse();
  const top = chi.slice().sort((a, b) => b.tien - a.tien).slice(0, 8);
  const byWho = sumBy(chi.map(p => Object.assign({}, p, { nn: nccOf(p) || p.doi_tuong || '(không ghi)' })), 'nn').slice(0, 8);
  const hdG = t => chi.filter(p => hdOf(p) === t), hdS = t => hdG(t).reduce((a, p) => a + p.tien, 0);
  const cho = hdG('cho').sort((a, b) => b.tien - a.tien);
  return `
  <section class="card"><header><h2>Báo cáo chi tiêu · ${esc(BP[S.bp])}</h2>
    <label class="field" style="min-width:11rem"><span class="sr">Tháng</span><select id="r-ym">${yms.map(x => `<option value="${x}"${x === ym ? ' selected' : ''}>${vnMonth(x)}</option>`).join('')}</select></label></header>
    <div class="grid g-tiles">
      <div class="tile"><span class="lbl">Tổng thu</span><span class="money c-thu">${money(sThu)}</span></div>
      <div class="tile"><span class="lbl">Tổng chi</span><span class="money c-chi">${money(sChi)}</span></div>
      <div class="tile"><span class="lbl">Chênh lệch thu – chi</span><span class="money">${sThu - sChi >= 0 ? '+' : '−'}${money(Math.abs(sThu - sChi))}</span></div>
      <div class="tile"><span class="lbl">Chi bình quân / ngày có chi</span><span class="money">${money(sChi / Math.max(1, new Set(chi.map(p => p.ngay)).size))}</span></div>
    </div></section>
  <section class="grid g-2">
    <div class="card"><header><h2>Chi theo khoản mục</h2><span class="small muted">${chi.length} phiếu</span></header>${barsHtml(sumBy(chi, 'dm'), '')}</div>
    <div class="card"><header><h2>Thu theo khoản mục</h2><span class="small muted">${thu.length} phiếu</span></header>${barsHtml(sumBy(thu, 'dm'), 'thu')}</div>
  </section>
  <section class="grid g-2">
    <div class="card"><header><h2>Khoản chi lớn nhất</h2></header>${rowsList(top)}</div>
    <div class="card"><header><h2>Chi theo nhà cung cấp</h2><span class="small muted">chưa ghi nhà cung cấp thì theo người nhận</span></header>${barsHtml(byWho, '')}</div>
  </section>
  <section class="card"><header><h2>Hóa đơn của phiếu chi</h2><span class="small muted">${vnMonth(ym)}</span></header>
    <div class="grid g-tiles">
      <div class="tile"><span class="lbl">Có hóa đơn</span><span class="money">${money(hdS('co'))}</span><span class="small muted">${hdG('co').length} phiếu · thuế GTGT ${fmt(hdG('co').reduce((a, p) => a + (Number(p.hd.thue) || 0), 0))} đ</span></div>
      <div class="tile"><span class="lbl">Chưa có hóa đơn</span><span class="money c-warn">${money(hdS('cho'))}</span><span class="small muted">${cho.length} phiếu cần bổ sung</span></div>
      <div class="tile"><span class="lbl">Không có hóa đơn</span><span class="money">${money(hdS('khong'))}</span><span class="small muted">${hdG('khong').length} phiếu</span></div>
    </div>
    ${cho.length ? `<h3 style="margin:16px 0 4px">Phiếu chi chưa có hóa đơn</h3>${rowsList(cho)}` : ''}
  </section>
  <section class="card"><header><h2>Thu – chi 6 tháng đến ${vnMonth(ym)}</h2></header>${monthsChart(ym)}</section>`;
}

const DENOMS = [500000, 200000, 100000, 50000, 20000, 10000, 5000, 2000, 1000, 500];
let kqDraft = null;
function viewKiemQuy() {
  const c = { quy: quys() };
  if (!kqDraft || !c.quy.some(q => q.id === kqDraft.quy)) kqDraft = { quy: (c.quy[0] || {}).id, n: {}, ghichu: '', thanhphan: '' };
  const book = balances()[kqDraft.quy] || 0, real = DENOMS.reduce((a, d) => a + d * (Number(kqDraft.n[d]) || 0), 0), diff = real - book;
  const hist = Object.values(S.kq).flatMap(m => Object.entries((m && m.k) || {}).filter(([, x]) => x && bpOf(x.quy) === S.bp).map(([id, x]) => Object.assign({ id }, x))).sort((a, b) => (a.luc < b.luc ? 1 : -1));
  return `
  <section class="card"><header><h2>Kiểm kê quỹ tiền mặt · ${esc(BP[S.bp])}</h2><span class="small muted">Biên bản kiểm kê quỹ · Mẫu 08a-TT</span></header>
    <div class="filters" style="margin-bottom:14px">
      ${c.quy.length > 1 ? `<label class="field"><span>Quỹ</span><select id="k-quy">${c.quy.map(q => `<option value="${esc(q.id)}"${q.id === kqDraft.quy ? ' selected' : ''}>${esc(q.ten)}</option>`).join('')}</select></label>` : ''}
      <div class="field"><span>Tồn theo sổ quỹ lúc này</span><b class="money" style="padding:8px 0">${money(book)}</b></div>
    </div>
    <div class="denoms">${DENOMS.map(d => `<label class="denom"><span class="num">${fmt(d)}</span><input type="number" min="0" step="1" inputmode="numeric" id="k-${d}" value="${kqDraft.n[d] || ''}" placeholder="0" aria-label="Số tờ mệnh giá ${fmt(d)}"><span class="money muted" id="k-s-${d}">${kqDraft.n[d] ? fmt(d * kqDraft.n[d]) : ''}</span></label>`).join('')}</div>
    <div class="grid g-tiles" style="margin-top:16px">
      <div class="tile"><span class="lbl">Tiền thực tế đếm được</span><span class="money" id="k-real">${money(real)}</span></div>
      <div class="tile"><span class="lbl">Chênh lệch (thực tế − sổ)</span><span class="money ${diff ? 'c-chi' : 'c-thu'}" id="k-diff">${diff >= 0 ? '+' : '−'}${money(Math.abs(diff))}</span><span class="small muted" id="k-note">${!real ? 'Nhập số tờ từng mệnh giá' : !diff ? 'Khớp sổ quỹ' : diff > 0 ? 'Thừa so với sổ' : 'Thiếu so với sổ'}</span></div>
    </div>
    <div class="f2" style="margin-top:14px">
      <label class="field"><span>Thành phần kiểm kê</span><input type="text" id="k-tp" value="${esc(kqDraft.thanhphan)}" placeholder="VD: Thủ quỹ Mai, kế toán Thu" maxlength="200"></label>
      <label class="field"><span>Ghi chú / lý do chênh lệch</span><input type="text" id="k-gc" value="${esc(kqDraft.ghichu)}" maxlength="300"></label>
    </div>
    ${canWrite() ? '<div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn pri" type="button" id="k-save">Lưu biên bản kiểm quỹ</button></div>' : ''}
  </section>
  <section class="card"><header><h2>Các lần kiểm quỹ</h2></header>
    ${hist.length ? `<div class="tw"><table><thead><tr><th>Ngày giờ</th><th>Quỹ</th><th class="r">Theo sổ</th><th class="r">Thực tế</th><th class="r">Chênh lệch</th><th>Người kiểm</th><th>Ghi chú</th></tr></thead><tbody>
    ${hist.map(x => `<tr><td class="num">${esc(x.luc)}</td><td>${esc(quyName(x.quy))}</td><td class="money">${fmt(x.so_sach)}</td><td class="money">${fmt(x.thuc_te)}</td><td class="money ${x.chenh ? 'c-chi' : 'c-thu'}">${x.chenh >= 0 ? '+' : '−'}${fmt(Math.abs(x.chenh))}</td><td>${esc(x.nick || who(x.boi))}${x.thanhphan ? '<div class="small muted">' + esc(x.thanhphan) + '</div>' : ''}</td><td>${esc(x.ghichu)}</td></tr>`).join('')}
    </tbody></table></div>` : '<div class="empty">Chưa có lần kiểm quỹ nào. Cuối ca hoặc cuối ngày, đếm tiền theo từng mệnh giá ở trên rồi lưu biên bản.</div>'}
  </section>`;
}
function bindKiemQuy() {
  const upd = () => {
    const book = balances()[kqDraft.quy] || 0, real = DENOMS.reduce((a, d) => a + d * (Number(kqDraft.n[d]) || 0), 0), diff = real - book;
    $('#k-real').textContent = money(real);
    const kd = $('#k-diff'); kd.textContent = (diff >= 0 ? '+' : '−') + money(Math.abs(diff)); kd.className = 'money ' + (diff ? 'c-chi' : 'c-thu');
    $('#k-note').textContent = !real ? 'Nhập số tờ từng mệnh giá' : !diff ? 'Khớp sổ quỹ' : diff > 0 ? 'Thừa so với sổ' : 'Thiếu so với sổ';
    return { book, real, diff };
  };
  DENOMS.forEach(d => { const i = $('#k-' + d); i.oninput = () => { kqDraft.n[d] = Math.max(0, Math.floor(Number(i.value) || 0)); $('#k-s-' + d).textContent = kqDraft.n[d] ? fmt(d * kqDraft.n[d]) : ''; upd(); }; });
  const kq = $('#k-quy'); if (kq) kq.onchange = () => { kqDraft.quy = kq.value; render(); };
  $('#k-tp').oninput = e => { kqDraft.thanhphan = e.target.value; };
  $('#k-gc').oninput = e => { kqDraft.ghichu = e.target.value; };
  const sv = $('#k-save'); if (sv) sv.onclick = async () => {
    const { book, real, diff } = upd();
    if (!real) { toast('Nhập số tờ từng mệnh giá trước khi lưu.', true); return; }
    const ym = today().slice(0, 7), id = 'k' + uid(), rec = { ngay: today(), luc: nowStr(), quy: kqDraft.quy, so_sach: book, thuc_te: real, chenh: diff,
      to: Object.fromEntries(DENOMS.filter(d => kqDraft.n[d]).map(d => [d, kqDraft.n[d]])), thanhphan: kqDraft.thanhphan.trim(), ghichu: kqDraft.ghichu.trim(), boi: S.me.id, nick: nickName() };
    sv.disabled = true;
    try {
      const ref = S.db.doc('kiemquy/' + ym), snap = await ref.get();
      if (snap.exists) await ref.update({ k: { [id]: rec } }); else await ref.set({ k: { [id]: rec } });
      kqDraft = null; render(); toast('Đã lưu biên bản kiểm quỹ' + (diff ? ` – chênh lệch ${diff > 0 ? '+' : '−'}${money(Math.abs(diff))}` : ' – khớp sổ quỹ.'));
    } catch (x) { sv.disabled = false; writeFailed(x); }
  };
}

// ---------- tổng tiền mặt toàn công ty ----------
function tongData() {
  const { from, to } = S.tg, qs = cfg().quy, ps = allPhieuAll().filter(p => live(p) && p.ngay >= from && p.ngay <= to && quyOf(p.quy));
  const rows = qs.map(q => {
    const l = ps.filter(p => p.quy === q.id && (!q.ngay_dau || p.ngay >= q.ngay_dau)), sum = f => l.filter(f).reduce((a, p) => a + p.tien, 0);
    const r = { q, dau: openingBefore(from, q.id, qs), thu: sum(p => p.loai === 'thu' && !p.chuyen), chi: sum(p => p.loai === 'chi' && !p.chuyen), vao: sum(p => p.loai === 'thu' && p.chuyen), ra: sum(p => p.loai === 'chi' && p.chuyen) };
    r.cuoi = r.dau + r.thu - r.chi + r.vao - r.ra; return r;
  });
  const add = list => list.reduce((a, r) => { for (const k of ['dau', 'thu', 'chi', 'vao', 'ra', 'cuoi']) a[k] += r[k]; return a; }, { dau: 0, thu: 0, chi: 0, vao: 0, ra: 0, cuoi: 0 });
  // tồn cuối từng ngày theo bộ phận
  const days = []; for (let d = new Date(from + 'T00:00'); isoDay(d) <= to && days.length < 92; d.setDate(d.getDate() + 1)) days.push(isoDay(d));
  const run = Object.fromEntries(BPS.map(k => [k, add(rows.filter(r => r.q.bp === k)).dau]));
  const daily = days.map(day => {
    const l = ps.filter(p => p.ngay === day && (!quyOf(p.quy).ngay_dau || p.ngay >= quyOf(p.quy).ngay_dau)), o = { day, thu: 0, chi: 0, n: l.length };
    for (const p of l) { const k = bpOf(p.quy), v = p.loai === 'thu' ? p.tien : -p.tien; run[k] += v; if (!p.chuyen) { if (p.loai === 'thu') o.thu += p.tien; else o.chi += p.tien; } }
    for (const k of BPS) o[k] = run[k];
    o.tong = BPS.reduce((a, k) => a + run[k], 0); return o;
  });
  return { rows, add, daily, ps, cq: ps.filter(p => p.chuyen && p.loai === 'chi') };
}
const BC_VIEWS = ['tong', 'tong-ngay', 'tong-km', 'tong-cq'];
const isBC = v => BC_VIEWS.includes(v);
function viewTong() {
  if (!canTong()) return '<div class="card empty">Tài khoản của bạn chưa được xem báo cáo tổng tiền mặt công ty.</div>';
  const { from, to } = S.tg, { rows, add, daily, cq, ps } = tongData(), all = add(rows), b = balances(), part = S.view;
  const cur = k => cfg().quy.filter(q => !k || q.bp === k).reduce((a, q) => a + (b[q.id] || 0), 0);
  const narrow = matchMedia('(max-width: 640px)').matches;
  const m4 = (a) => `<div class="mrow">${a.map(([l, v, c]) => `<div><span class="lbl">${l}</span><span class="money ${c || ''}">${v}</span></div>`).join('')}</div>`;
  const tr = (r, label, cls) => narrow ? `<tr class="${cls || ''}"><td><b>${label}</b>${m4([['Đầu kỳ', fmt(r.dau)], ['Thu', fmt(r.thu), 'c-thu'], ['Chi', fmt(r.chi), 'c-chi'], ['Cuối kỳ', `<b>${fmt(r.cuoi)}</b>`, r.cuoi < 0 ? 'c-chi' : '']])}${r.vao || r.ra ? `<div class="small muted">Nhận chuyển ${fmt(r.vao)} · chuyển đi ${fmt(r.ra)}</div>` : ''}</td></tr>` : `<tr class="${cls || ''}"><td>${label}</td><td class="money">${fmt(r.dau)}</td><td class="money c-thu">${fmt(r.thu)}</td><td class="money c-chi">${fmt(r.chi)}</td><td class="money hide-sm">${r.vao ? fmt(r.vao) : ''}</td><td class="money hide-sm">${r.ra ? fmt(r.ra) : ''}</td><td class="money"><b class="${r.cuoi < 0 ? 'c-chi' : ''}">${fmt(r.cuoi)}</b></td></tr>`;
  const TITLE = { tong: 'Tổng hợp tiền mặt theo quỹ', 'tong-ngay': 'Tồn tiền mặt cuối mỗi ngày', 'tong-km': 'Thu – chi theo khoản mục', 'tong-cq': 'Chuyển tiền giữa các quỹ' };
  let body = '';
  if (part === 'tong') body = `<div class="tw"><table>${narrow ? '' : `<thead><tr><th>Quỹ</th><th class="r">Tồn đầu kỳ</th><th class="r">Thu</th><th class="r">Chi</th><th class="r hide-sm">Nhận chuyển</th><th class="r hide-sm">Chuyển đi</th><th class="r">Tồn cuối kỳ</th></tr></thead>`}<tbody>
      ${BPS.map(k => { const rs = rows.filter(r => r.q.bp === k); return rs.length ? rs.map(r => tr(r, esc(r.q.ten) + (narrow ? '' : ` <span class="muted small">· ${esc(BP[k])}</span>`))).join('') + (rs.length > 1 ? tr(add(rs), 'Cộng ' + BP[k].toLowerCase(), 'grp') : '') : ''; }).join('')}
      ${tr(all, 'TỔNG TIỀN MẶT CÔNG TY', 'tot')}
    </tbody></table></div>
    <p class="small muted" style="margin:10px 0 0">Thu, chi là tiền thật vào / ra công ty. Nhận chuyển / chuyển đi là tiền đổi chỗ giữa các quỹ (VD: kế toán bán hàng nộp về thủ quỹ) – cộng cả công ty luôn bằng 0 nên không làm đổi tổng.</p>`;
  else if (part === 'tong-ngay') body = `<div class="tw"><table>${narrow ? '' : `<thead><tr><th>Ngày</th><th class="r">Thu</th><th class="r">Chi</th>${BPS.map(k => `<th class="r hide-sm">${BP[k]}</th>`).join('')}<th class="r">Tổng công ty</th></tr></thead>`}<tbody>
      ${daily.slice().reverse().map(d => narrow ? `<tr><td><b class="num">${vnDate(d.day)}</b>${m4([['Thu', d.thu ? fmt(d.thu) : '–', 'c-thu'], ['Chi', d.chi ? fmt(d.chi) : '–', 'c-chi'], ...BPS.map(k => [k === 'tq' ? 'Thủ quỹ' : 'KT bán hàng', fmt(d[k])])])}<div class="small">Tổng công ty: <b class="money${d.tong < 0 ? ' c-chi' : ''}">${fmt(d.tong)}</b></div></td></tr>` : `<tr><td class="num">${vnDate(d.day)}</td><td class="money c-thu">${d.thu ? fmt(d.thu) : ''}</td><td class="money c-chi">${d.chi ? fmt(d.chi) : ''}</td>${BPS.map(k => `<td class="money hide-sm">${fmt(d[k])}</td>`).join('')}<td class="money"><b class="${d.tong < 0 ? 'c-chi' : ''}">${fmt(d.tong)}</b></td></tr>`).join('') || '<tr><td colspan="6" class="empty">Chọn khoảng ngày.</td></tr>'}
    </tbody></table></div><p class="small muted" style="margin:10px 0 0">Tồn cuối ngày = tồn đầu kỳ + thu − chi đến hết ngày đó. Thu, chi không gồm tiền chuyển giữa các quỹ.</p>`;
  else if (part === 'tong-km') {
    const km = loai => { const m = {}; for (const p of ps.filter(x => real(x) && x.loai === loai)) { const r = m[p.dm] = m[p.dm] || Object.fromEntries(BPS.map(k => [k, 0])); r[bpOf(p.quy)] += p.tien; } return Object.entries(m).map(([dm, r]) => [dm, r, BPS.reduce((a, k) => a + r[k], 0)]).sort((x, y) => y[2] - x[2]); };
    const tbl = (loai, h) => { const l = km(loai), tot = Object.fromEntries(BPS.map(k => [k, l.reduce((a, x) => a + x[1][k], 0)])), all2 = l.reduce((a, x) => a + x[2], 0), cls = loai === 'thu' ? 'c-thu' : 'c-chi';
      return `<div class="card"><header><h2>${h}</h2><span class="small muted">${l.length} khoản mục</span></header>${l.length ? `<div class="tw"><table>${narrow ? '' : `<thead><tr><th>Khoản mục</th>${BPS.map(k => `<th class="r">${BP[k]}</th>`).join('')}<th class="r">Cả công ty</th></tr></thead>`}<tbody>
        ${l.map(([dm, r, t]) => narrow ? `<tr><td>${esc(dm)}${m4([...BPS.map(k => [k === 'tq' ? 'Thủ quỹ' : 'KT bán hàng', r[k] ? fmt(r[k]) : '–']), ['Cả công ty', `<b>${fmt(t)}</b>`, cls]])}</td></tr>` : `<tr><td>${esc(dm)}</td>${BPS.map(k => `<td class="money">${r[k] ? fmt(r[k]) : ''}</td>`).join('')}<td class="money ${cls}"><b>${fmt(t)}</b></td></tr>`).join('')}
        ${narrow ? `<tr class="tot"><td>Cộng: <b class="money ${cls}">${fmt(all2)}</b></td></tr>` : `<tr class="tot"><td>Cộng</td>${BPS.map(k => `<td class="money">${fmt(tot[k])}</td>`).join('')}<td class="money ${cls}">${fmt(all2)}</td></tr>`}
      </tbody></table></div>` : '<div class="empty small">Không có khoản nào trong kỳ.</div>'}</div>`; };
    body = `<div class="grid" style="gap:16px">${tbl('thu', 'Thu theo khoản mục')}${tbl('chi', 'Chi theo khoản mục')}</div>`;
  } else body = rowsList(cq.slice().reverse());
  return `
  <section class="grid g-tiles">
    <div class="card tile big"><span class="lbl">Tổng tiền mặt công ty hiện tại</span><span class="money${cur() < 0 ? ' c-chi' : ''}">${money(cur())}</span><span class="small muted">Tính đến ${vnDate(today())}, gồm mọi quỹ</span></div>
    ${BPS.map(k => `<div class="card tile"><span class="lbl">${BP[k]}</span><span class="money${cur(k) < 0 ? ' c-chi' : ''}">${money(cur(k))}</span><span class="small muted">${cfg().quy.filter(q => q.bp === k).map(q => esc(q.ten)).join(' · ')}</span></div>`).join('')}
  </section>
  <section class="card"><header><h2>${TITLE[part]}</h2><span class="small muted">${vnDate(from)} – ${vnDate(to)}</span></header>
    <div class="filters">
      <label class="field"><span>Từ ngày</span><input type="date" id="t-from" value="${esc(from)}"></label>
      <label class="field"><span>Đến ngày</span><input type="date" id="t-to" value="${esc(to)}"></label>
      <div class="field"><span>Thu – chi trong kỳ (cả công ty)</span><b style="padding:8px 0"><span class="money c-thu">+${fmt(all.thu)}</span> · <span class="money c-chi">−${fmt(all.chi)}</span></b></div>
      ${S.downloads ? '<button class="btn sm" type="button" id="t-csv" style="margin-bottom:4px">Tải Excel (CSV)</button>' : ''}
    </div>
    ${part === 'tong-km' ? '' : `<div style="margin-top:12px">${body}</div>`}
  </section>
  ${part === 'tong-km' ? body : ''}`;
}
function bindTong() {
  const f = $('#t-from'), t = $('#t-to');
  if (f) f.onchange = () => { if (f.value) { S.tg.from = f.value; render(); } };
  if (t) t.onchange = () => { if (t.value) { S.tg.to = t.value; render(); } };
  const csv = $('#t-csv'); if (csv) csv.onclick = () => {
    const { rows, add, daily } = tongData(), cell = v => /[",\n;]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v);
    const L = [['Tổng hợp tiền mặt công ty ' + vnDate(S.tg.from) + ' - ' + vnDate(S.tg.to)], ['Quỹ', 'Bộ phận', 'Tồn đầu kỳ', 'Thu', 'Chi', 'Nhận chuyển', 'Chuyển đi', 'Tồn cuối kỳ']];
    for (const r of rows) L.push([r.q.ten, BP[r.q.bp], r.dau, r.thu, r.chi, r.vao, r.ra, r.cuoi]);
    const a = add(rows); L.push(['TỔNG CÔNG TY', '', a.dau, a.thu, a.chi, a.vao, a.ra, a.cuoi], [], ['Ngày', 'Thu', 'Chi', ...BPS.map(k => 'Tồn ' + BP[k]), 'Tồn tổng công ty']);
    for (const d of daily) L.push([vnDate(d.day), d.thu, d.chi, ...BPS.map(k => d[k]), d.tong]);
    const { ps } = tongData(); L.push([], ['Loại', 'Khoản mục', ...BPS.map(k => BP[k]), 'Cả công ty']);
    for (const loai of ['thu', 'chi']) { const m = {}; for (const p of ps.filter(x => real(x) && x.loai === loai)) { const r = m[p.dm] = m[p.dm] || Object.fromEntries(BPS.map(k => [k, 0])); r[bpOf(p.quy)] += p.tien; }
      for (const [dm, r] of Object.entries(m)) L.push([loai === 'thu' ? 'Thu' : 'Chi', dm, ...BPS.map(k => r[k]), BPS.reduce((a, k) => a + r[k], 0)]); }
    S.downloads.save({ filename: `tong-tien-mat-${S.tg.from}_${S.tg.to}.csv`, data: new Blob(['\ufeff' + L.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }) })
      .then(r => { if (r && r.status === 'saved') toast('Đã tải báo cáo tổng tiền mặt.'); }).catch(e => { if (e && e.code !== 'declined') toast('Không tải được: ' + (e.message || e.code), true); });
  };
}

let cfgDraft = null;
function viewCaiDat() {
  const adm = S.me.canEdit && canWrite();
  if (!cfgDraft) cfgDraft = JSON.parse(JSON.stringify(cfg()));
  const c = cfgDraft, dis = adm ? '' : ' disabled';
  return `
  ${adm ? '' : '<div class="banner">Chỉ chủ trang và người được mời quyền Editor mới sửa được cài đặt. Bạn đang xem.</div>'}
  <section class="card"><header><h2>Quỹ và số dư đầu kỳ</h2><span class="small muted">Tồn quỹ = số dư đầu kỳ + thu − chi, tính từ ngày bắt đầu</span></header>
    <div class="tw"><table><thead><tr><th>Tên quỹ</th><th>Bộ phận giữ tiền</th><th class="r">Số dư đầu kỳ (đ)</th><th>Từ ngày</th><th></th></tr></thead><tbody>
    ${c.quy.map((q, i) => `<tr><td><input type="text" id="q-ten-${i}" value="${esc(q.ten)}" maxlength="60"${dis}></td>
      <td><select id="q-bp-${i}"${dis}>${BPS.map(k => `<option value="${k}"${q.bp === k ? ' selected' : ''}>${BP[k]}</option>`).join('')}</select></td>
      <td><input type="text" inputmode="numeric" id="q-sd-${i}" value="${fmt(q.sodu_dau)}" style="text-align:right;font-family:var(--f-num)"${dis}></td>
      <td><input type="date" id="q-nd-${i}" value="${esc(q.ngay_dau)}"${dis}></td>
      <td>${adm && c.quy.length > 1 && !allPhieuAll().some(p => p.quy === q.id) ? `<button class="btn sm danger" type="button" data-rmq="${i}">Bỏ</button>` : ''}</td></tr>`).join('')}
    </tbody></table></div>
    ${adm ? '<button class="btn sm" type="button" id="q-add" style="margin-top:10px">+ Thêm quỹ (VD: quỹ xưởng, tiền gửi ngân hàng)</button>' : ''}
  </section>
  <section class="grid g-2">
    <div class="card"><header><h2>Khoản mục thu · Thủ quỹ</h2><span class="small muted">Mỗi dòng một khoản</span></header><textarea id="c-thu" rows="7"${dis}>${esc(c.dm_thu.join('\n'))}</textarea></div>
    <div class="card"><header><h2>Khoản mục chi · Thủ quỹ</h2><span class="small muted">Mỗi dòng một khoản</span></header><textarea id="c-chi" rows="7"${dis}>${esc(c.dm_chi.join('\n'))}</textarea></div>
    <div class="card"><header><h2>Khoản mục thu · Kế toán bán hàng</h2><span class="small muted">Mỗi dòng một khoản</span></header><textarea id="c-thu-kt" rows="5"${dis}>${esc(c.dm_thu_kt.join('\n'))}</textarea></div>
    <div class="card"><header><h2>Khoản mục chi · Kế toán bán hàng</h2><span class="small muted">Nộp tiền về thủ quỹ: dùng nút ⇄ Chuyển tiền</span></header><textarea id="c-chi-kt" rows="5"${dis}>${esc(c.dm_chi_kt.join('\n'))}</textarea></div>
  </section>
  <section class="card"><header><h2>Phân quyền theo nick</h2><span class="small muted">Nick nào nhập sổ của bộ phận nào</span></header>
    ${Object.keys(S.accs).length ? `<div class="tw"><table><thead><tr><th>Nick</th><th>Họ tên</th>${BPS.map(k => `<th>${BP[k]}</th>`).join('')}<th>Xem tổng công ty</th></tr></thead><tbody>
      ${Object.entries(S.accs).sort((x, y) => x[1].user < y[1].user ? -1 : 1).map(([id, a]) => { const r = c.phan_quyen[id] || { tq: true, kt: true, tong: true };
        return `<tr${a.active === false ? ' class="huy"' : ''}><td><b>${esc(a.user)}</b></td><td>${esc(a.name)}</td>${[...BPS, 'tong'].map(k => `<td><input type="checkbox" data-pq="${esc(id)}" data-k="${k}"${r[k] ? ' checked' : ''}${dis} aria-label="${esc(a.user)} – ${k === 'tong' ? 'xem tổng công ty' : BP[k]}"></td>`).join('')}</tr>`; }).join('')}
    </tbody></table></div>` : '<div class="empty small">Chưa có nick nào. Tạo nick ở nút tài khoản (👤) trên đầu trang.</div>'}
    <p class="small muted" style="margin:10px 0 0">Nick chỉ thấy và nhập sổ của bộ phận được tích. "Xem tổng công ty" mở thêm mục Tổng tiền mặt công ty. Chủ trang và người có quyền Editor luôn xem và nhập được tất cả.</p>
  </section>
  <section class="card"><header><h2>Duyệt phiếu chi</h2></header>
    <label class="field" style="max-width:20rem"><span>Phiếu chi từ số tiền này cần duyệt (0 = không cần duyệt)</span><input type="text" inputmode="numeric" id="c-ng" value="${fmt(c.nguong)}" style="text-align:right;font-family:var(--f-num)"${dis}></label>
    <p class="small muted" style="margin:10px 0 0">Ai được mời vào trang với quyền <b>Contributor</b> lập được phiếu, sửa hoặc hủy phiếu của chính mình khi chưa duyệt. Chủ trang và người có quyền <b>Editor</b> duyệt phiếu, sửa mọi phiếu và đổi cài đặt. Người chỉ có quyền xem thì chỉ xem.</p>
  </section>
  ${adm ? '<div style="display:flex;justify-content:flex-end;gap:8px"><button class="btn" type="button" id="c-reset">Bỏ thay đổi</button><button class="btn pri" type="button" id="c-save">Lưu cài đặt</button></div>' : ''}`;
}
function bindCaiDat() {
  const c = cfgDraft;
  c.quy.forEach((q, i) => {
    $('#q-ten-' + i).oninput = e => { q.ten = e.target.value; };
    $('#q-bp-' + i).onchange = e => { q.bp = e.target.value; };
    const sd = $('#q-sd-' + i); sd.oninput = () => { q.sodu_dau = parseMoney(sd.value); sd.value = fmt(q.sodu_dau); };
    $('#q-nd-' + i).onchange = e => { q.ngay_dau = e.target.value; };
  });
  $$('[data-rmq]').forEach(b => b.onclick = () => { c.quy.splice(+b.dataset.rmq, 1); render(); });
  const add = $('#q-add'); if (add) add.onclick = () => { c.quy.push({ id: 'q' + uid(), ten: 'Quỹ mới', bp: 'tq', sodu_dau: 0, ngay_dau: today() }); render(); };
  const lines = s => [...new Set(s.split('\n').map(x => x.trim()).filter(Boolean))].slice(0, 60);
  $('#c-thu').oninput = e => { c.dm_thu = lines(e.target.value); };
  $('#c-chi').oninput = e => { c.dm_chi = lines(e.target.value); };
  $('#c-thu-kt').oninput = e => { c.dm_thu_kt = lines(e.target.value); };
  $('#c-chi-kt').oninput = e => { c.dm_chi_kt = lines(e.target.value); };
  $$('[data-pq]').forEach(x => x.onchange = () => { const id = x.dataset.pq; c.phan_quyen = Object.assign({}, c.phan_quyen); c.phan_quyen[id] = Object.assign({ tq: true, kt: true, tong: true }, c.phan_quyen[id], { [x.dataset.k]: x.checked }); });
  const ng = $('#c-ng'); ng.oninput = () => { c.nguong = parseMoney(ng.value); ng.value = fmt(c.nguong); };
  const rs = $('#c-reset'); if (rs) rs.onclick = () => { cfgDraft = null; render(); };
  const sv = $('#c-save'); if (sv) sv.onclick = async () => {
    if (c.quy.some(q => !q.ten.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(q.ngay_dau))) { toast('Mỗi quỹ cần có tên và ngày bắt đầu.', true); return; }
    if (!c.dm_thu.length || !c.dm_chi.length || !c.dm_thu_kt.length || !c.dm_chi_kt.length) { toast('Mỗi bộ phận cần ít nhất một khoản mục thu và một khoản mục chi.', true); return; }
    sv.disabled = true;
    try { await S.db.doc('cfg/main').set(Object.assign({}, c, { sua_boi: S.me.id, sua_luc: nowStr() })); cfgDraft = null; toast('Đã lưu cài đặt.'); }
    catch (x) { sv.disabled = false; writeFailed(x); }
  };
}

// ---------- điều hướng ----------
const VIEWS = { 'tong-quan': [viewTongQuan], 'so-quy': [viewSoQuy, bindSoQuy], 'bao-cao': [viewBaoCao, () => { const s = $('#r-ym'); if (s) s.onchange = () => { S.rep.ym = s.value; render(); }; }], 'kiem-quy': [viewKiemQuy, bindKiemQuy], tong: [viewTong, bindTong], 'tong-ngay': [viewTong, bindTong], 'tong-km': [viewTong, bindTong], 'tong-cq': [viewTong, bindTong], 'cai-dat': [viewCaiDat, bindCaiDat] };
function render() {
  fixBp();
  if (isBC(S.view) && !canTong()) S.view = 'tong-quan';
  if (!bpAllowed().length && !isBC(S.view) && S.view !== 'cai-dat' && canTong()) S.view = 'tong'; // nick chỉ được xem tổng
  headerBal();
  const noBp = !bpAllowed().length && !isBC(S.view) && S.view !== 'cai-dat';
  const [v0, bind] = VIEWS[S.view] || VIEWS['tong-quan'];
  const v = noBp ? () => '<div class="card empty">Nick của bạn chưa được phân sổ của bộ phận nào. Nhờ quản lý vào Cài đặt → Phân quyền theo nick.</div>' : v0;
  const main = $('#view');
  if (!S.db) {
    main.innerHTML = '<div class="card empty">Trang chưa kết nối được kho dữ liệu. Hãy đăng nhập claude.ai và mở lại link do chủ trang gửi.</div>';
  } else {
    const focus = document.activeElement && document.activeElement.id, sel = focus && document.activeElement.selectionStart;
    main.innerHTML = (S.readonly ? '<div class="banner">Bạn đang có quyền <b>chỉ xem</b> nên không lập hoặc sửa phiếu được. Cần nhập liệu: nhờ chủ trang mời bằng email với quyền <b>Contributor</b>.</div>' : '') + v();
    if (bind && !noBp) bind();
    if (focus && $('#' + focus) && focus !== 'f-q') { const el = $('#' + focus); el.focus(); try { if (sel != null && el.setSelectionRange) el.setSelectionRange(sel, sel); } catch (e) { /* ô không hỗ trợ chọn */ } }
  }
  $$('#tabs a, #tabs-bc a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + S.view ? 'page' : 'false'));
}
document.addEventListener('click', e => { if (e.target.closest('[data-hdcho]')) { Object.assign(S.f, { hd: 'cho', from: today().slice(0, 8) + '01', to: today() }); return; } const r = e.target.closest('[data-p]'); if (r && !e.target.closest('.dlg')) phieuView(r.dataset.p); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-p]')) { e.preventDefault(); phieuView(e.target.dataset.p); } });
function route() { const h = location.hash.slice(1); S.view = VIEWS[h] ? h : 'tong-quan'; if (S.view !== 'cai-dat') cfgDraft = null; store.set('qtm.view', S.view); store.set(isBC(S.view) ? 'qtm.bcview' : 'qtm.soview', S.view); render(); window.scrollTo(0, 0); }
window.addEventListener('hashchange', route);
matchMedia('(max-width: 640px)').addEventListener('change', () => { if (S.view === 'so-quy' || isBC(S.view)) render(); });
$('#b-thu').onclick = () => phieuForm('thu');
$('#b-chi').onclick = () => phieuForm('chi');
$('#b-cq').onclick = () => chuyenForm();
window.addEventListener('antam-nick', () => { if (S.db) rerender(); });

// ---------- khởi động ----------
let rt = 0; const rerender = () => { clearTimeout(rt); rt = setTimeout(render, 60); };
(async function boot() {
  if (!location.hash) { const v = store.get('qtm.view'); if (v && VIEWS[v]) S.view = v; } else route();
  render();
  const c = claude;
  if (!c || !c.use) { render(); return; }
  const [db, user, assets, downloads] = await Promise.all(['db', 'user', 'assets', 'downloads'].map(n => c.use(n).catch(() => null)));
  Object.assign(S, { db, user, assets, downloads });
  if (user) {
    try { S.me.id = await user.id(); } catch (e) { /* chưa đăng nhập */ }
    try { S.me.canEdit = !!(await user.canEdit()); } catch (e) { /* không rõ */ }
    try { const w = await user.can('data.write'); S.me.write = w === null ? null : !!w; if (w === false) S.readonly = true; } catch (e) { /* không rõ */ }
  }
  if (!db) { render(); return; }
  db.doc('cfg/main').onSnapshot(s => { S.cfg = s.exists ? Object.assign({}, DEFAULT_CFG, s.data()) : null; S.cfgVer = s.exists; S.loaded.cfg = true; rerender(); }, () => {});
  db.collection('thang').onSnapshot(s => { const m = {}; s.docs.forEach(d => { m[d.id] = d.data(); }); S.months = m; S.loaded.thang = true;
    resolveNames(allPhieu().map(p => p.tao_boi)); if (!dlgEl) rerender(); else headerBal(); }, () => { S.loaded.thang = true; rerender(); });
  db.doc('auth/accounts').onSnapshot(s => { const a = (s.exists && s.data().a) || {}; S.accs = Object.fromEntries(Object.entries(a).filter(([, x]) => x).map(([id, x]) => [id, { user: x.user, name: x.name, active: x.active }])); if (S.view === 'cai-dat') rerender(); }, () => {});
  db.collection('duyet').onSnapshot(s => { const m = {}; s.docs.forEach(d => { m[d.id] = d.data(); }); S.duyet = m; if (!dlgEl) rerender(); }, () => {});
  db.collection('kiemquy').onSnapshot(s => { const m = {}; s.docs.forEach(d => { m[d.id] = d.data(); }); S.kq = m;
    resolveNames(Object.values(m).flatMap(x => Object.values((x && x.k) || {}).map(k => k && k.boi))); if (S.view !== 'kiem-quy') rerender(); }, () => {});
  render();
})();
})();

}
