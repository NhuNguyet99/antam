(window.HOP_TPL = window.HOP_TPL || {})["hop-dh"] = "<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>\n<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap\">\n<style id=\"app-css\">\n/* Bố cục: thanh trên (tên + các mục) cố định, nội dung từng mục bên dưới; bảng rộng cuộn ngang trong khung riêng. */\n:root {\n  --bg: #f4f6f3; --panel: #ffffff; --ink: #1d2a24; --ink-2: #4c5c54; --muted: #7b8a82; --line: #dfe5e0; --line-2: #eef2ef;\n  --accent: #0f6e5a; --accent-ink: #ffffff; --accent-soft: #e2f1ec; --crust: #b86a1d; --crust-soft: #f8ecdd;\n  --good: #1f7a46; --good-soft: #e1f3e7; --bad: #b4232c; --bad-soft: #fbe5e6; --warn: #8a5a00; --warn-soft: #fbf0d6;\n  --input: #ffffff; --hover: #f1f6f3; --shadow: 0 8px 28px rgba(20, 40, 30, .14);\n  --hit: #fff6c7; --hit-bar: #e0a400; --mark: #ffd84d;\n  /* màu nhóm sản phẩm: đậm (vạch, chữ tiêu đề) / nhạt (nền cột) */\n  --g-thuong: #a8650f; --g-thuong-s: #fdf3e2; --g-dacbiet: #4f7a1f; --g-dacbiet-s: #eef6e3; --g-tuoi: #1f6fa8; --g-tuoi-s: #e5f1fa;\n  --g-kebab: #b23a2e; --g-kebab-s: #fcebe8; --g-thit: #6c4bb0; --g-thit-s: #f1ecfb; --g-khac: #5c6a64; --g-khac-s: #eef1ef;\n  --f-body: \"Be Vietnam Pro\", system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif;\n  --f-num: \"JetBrains Mono\", ui-monospace, \"SFMono-Regular\", Menlo, Consolas, monospace;\n  --r: 8px;\n}\n@media (prefers-color-scheme: dark) {\n  :root:not([data-theme=\"light\"]) {\n    --bg: #111814; --panel: #18211c; --ink: #e5ece8; --ink-2: #b4c2ba; --muted: #869890; --line: #2c3a33; --line-2: #212c26;\n    --accent: #3fb594; --accent-ink: #08130f; --accent-soft: #19362d; --crust: #e0a25e; --crust-soft: #3a2b1a;\n    --good: #5fcf8e; --good-soft: #17331f; --bad: #ff8a8f; --bad-soft: #3d1c1f; --warn: #f0c062; --warn-soft: #382c12;\n    --input: #121a16; --hover: #1f2b25; --shadow: 0 8px 28px rgba(0, 0, 0, .5); color-scheme: dark;\n    --hit: #3a3213; --hit-bar: #f0c040; --mark: #806410;\n    --g-thuong: #f0b45e; --g-thuong-s: #2e2414; --g-dacbiet: #9fd067; --g-dacbiet-s: #1e2a14; --g-tuoi: #7cc0f0; --g-tuoi-s: #142634;\n    --g-kebab: #f39488; --g-kebab-s: #33191a; --g-thit: #b9a0f2; --g-thit-s: #241d36; --g-khac: #aab8b1; --g-khac-s: #212a26;\n  }\n}\n:root[data-theme=\"dark\"] {\n  --bg: #111814; --panel: #18211c; --ink: #e5ece8; --ink-2: #b4c2ba; --muted: #869890; --line: #2c3a33; --line-2: #212c26;\n  --accent: #3fb594; --accent-ink: #08130f; --accent-soft: #19362d; --crust: #e0a25e; --crust-soft: #3a2b1a;\n  --good: #5fcf8e; --good-soft: #17331f; --bad: #ff8a8f; --bad-soft: #3d1c1f; --warn: #f0c062; --warn-soft: #382c12;\n  --input: #121a16; --hover: #1f2b25; --shadow: 0 8px 28px rgba(0, 0, 0, .5); color-scheme: dark;\n    --hit: #3a3213; --hit-bar: #f0c040; --mark: #806410;\n    --g-thuong: #f0b45e; --g-thuong-s: #2e2414; --g-dacbiet: #9fd067; --g-dacbiet-s: #1e2a14; --g-tuoi: #7cc0f0; --g-tuoi-s: #142634;\n    --g-kebab: #f39488; --g-kebab-s: #33191a; --g-thit: #b9a0f2; --g-thit-s: #241d36; --g-khac: #aab8b1; --g-khac-s: #212a26;\n}\n* { box-sizing: border-box; }\nbody { background: var(--bg); color: var(--ink); font-family: var(--f-body); font-size: 17px; line-height: 1.45; }\nbody::before { content: \"\"; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 30; background: var(--panel); }\nh1, h2, h3 { text-wrap: balance; margin: 0; }\nh2 { font-size: 21.5px; font-weight: 700; }\nh3 { font-size: 18px; font-weight: 600; }\n.num, td.n, .mono { font-family: var(--f-num); font-variant-numeric: tabular-nums; }\nbutton, input, select, textarea { font: inherit; color: inherit; }\n:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }\na { color: var(--accent); }\n.wrap { padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }\n\n/* thanh trên */\n.top { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 20; background: var(--panel); border-bottom: 1px solid var(--line); }\n.top-in { display: flex; align-items: center; gap: 14px; padding-block: 10px; flex-wrap: wrap; }\n.brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 19px; white-space: nowrap; }\n.brand-mark { width: 30px; height: 30px; border-radius: 50%; background: var(--crust); color: #fff; display: grid; place-items: center; font-size: 14.5px; letter-spacing: .02em; }\n.tabs { display: flex; gap: 2px; flex-wrap: wrap; flex: 1; min-width: 0; }\n.tabs button { border: 0; background: none; padding: 7px 11px; border-radius: 999px; cursor: pointer; color: var(--ink-2); font-weight: 500; white-space: nowrap; }\n.tabs button:hover { background: var(--hover); }\n.perm-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 10px 16px; margin-top: 4px; }\n.perm-grid fieldset { border: 1px solid var(--line); border-radius: var(--r); padding: 6px 10px 8px; margin: 0; display: grid; gap: 4px; }\n.perm-grid legend { font-size: 14.5px; font-weight: 700; color: var(--ink-2); padding: 0 4px; }\ndetails.shift { border: 1px solid var(--line); border-radius: 8px; padding: 8px 10px; }\ndetails.shift summary { cursor: pointer; }\n.gh-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 8px; }\n.gh-stats > div { border: 1px solid var(--line); border-radius: var(--r); padding: 8px 12px; background: var(--panel); }\n.gh-stats .v { font-family: var(--f-num); font-size: 29px; font-weight: 700; }\n.gh-stats .k { font-size: 14.5px; color: var(--ink-2); }\n.gh-stats .ok .v { color: var(--good); } .gh-stats .bad .v { color: var(--bad); } .gh-stats .wait .v { color: var(--muted); }\n.gh-bar { height: 8px; border-radius: 999px; background: var(--line-2); overflow: hidden; display: flex; }\n.gh-bar i { display: block; height: 100%; } .gh-bar .ok { background: var(--good); } .gh-bar .bad { background: var(--bad); }\n.gh-grp { border: 1px solid var(--line); border-radius: var(--r); background: var(--panel); overflow: hidden; }\n.gh-grp > .hd { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; padding: 8px 12px; background: var(--line-2); }\n.gh-grp > .hd .gh-bar { flex: 1; min-width: 120px; max-width: 260px; }\n.gh-grp table { width: 100%; }\n.gh-phs { display: inline-flex; flex-wrap: wrap; gap: 4px; align-items: center; vertical-align: middle; cursor: zoom-in; margin-left: 4px; }\n.gh-ph { width: 44px; height: 44px; object-fit: cover; border-radius: 6px; border: 1px solid var(--line); background: var(--line-2); }\n.gh-big { display: grid; gap: 10px; }\n.gh-big img { max-width: 100%; max-height: 75vh; display: block; margin: 0 auto; border-radius: 8px; }\n.gh-st { display: inline-block; border-radius: 999px; padding: 1px 9px; font-size: 14.5px; font-weight: 700; white-space: nowrap; }\n.gh-st.ok { background: var(--good-soft); color: var(--good); } .gh-st.fail { background: var(--bad-soft); color: var(--bad); } .gh-st.wait { background: var(--line-2); color: var(--muted); }\ntr[data-cid*=\"~\"] td.cust { box-shadow: inset 3px 0 0 var(--warn); }\n.pill.xord { font-size: 13px; }\n.tnlab { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 999px; border: 1px solid var(--line); cursor: pointer; font-size: 14.5px; white-space: nowrap; color: var(--muted); }\n.tnlab input { margin: 0; }\n.tnlab.on { background: var(--warn-soft); border-color: var(--warn); color: var(--warn); font-weight: 700; }\n.rtchip.tnchip { border-color: var(--warn); color: var(--warn); }\n.rtchip.tnchip.on { background: var(--warn); color: var(--panel); }\n.ro-note { margin: 0; padding: 6px 10px; border-radius: var(--r); background: var(--line-2); color: var(--ink-2); font-size: 15.5px; }\n.orders input.q:disabled, .orders select:disabled { opacity: .75; cursor: default; }\n.perm-list { font-size: 14.5px; color: var(--ink-2); max-width: 420px; }\nbody.locked #tabs, body.locked #me-btn, body.locked #sync { visibility: hidden; }\n.login { max-width: 380px; margin: 8vh auto; display: grid; gap: 12px; }\n.login h2 { margin: 0; }\n.login .err { color: var(--bad); min-height: 1.2em; margin: 0; font-size: 16px; }\n.pill.ql { background: var(--accent-soft); color: var(--accent); }\n.pill.nhap { background: var(--line-2); color: var(--ink-2); }\n.pill.dp { background: var(--warn-soft); color: var(--warn); }\n.tabs button.on { background: var(--accent); color: var(--accent-ink); }\n.me-btn { border: 1px solid var(--line); background: var(--panel); border-radius: 999px; padding: 5px 12px; cursor: pointer; color: var(--ink-2); white-space: nowrap; }\n.sync { font-size: 14.5px; color: var(--muted); white-space: nowrap; }\n.sync.busy { color: var(--warn); }\n.sync.err { color: var(--bad); }\n\nmain { padding-block: 18px 60px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }\nmain > * { min-width: 0; }\n.card { background: var(--panel); border: 1px solid var(--line); border-radius: var(--r); padding: 16px; min-width: 0; }\n.row { display: flex; gap: 10px; align-items: flex-end; flex-wrap: wrap; }\n.grow { flex: 1; }\n.field { display: grid; gap: 4px; font-size: 14.5px; color: var(--ink-2); font-weight: 500; }\n.field input, .field select, .field textarea, input.in, select.in {\n  border: 1px solid var(--line); background: var(--input); border-radius: 6px; padding: 7px 9px; font-size: 17px; color: var(--ink); min-width: 0;\n}\n.field textarea { resize: vertical; }\n.btn { border: 1px solid var(--line); background: var(--panel); border-radius: 6px; padding: 7px 12px; cursor: pointer; font-weight: 500; white-space: nowrap; color: var(--ink); }\n.btn:hover { background: var(--hover); }\n.btn.pri { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }\n.btn.pri:hover { filter: brightness(1.06); }\n.btn.sm { padding: 4px 9px; font-size: 15.5px; }\n.btn.ghost { border-color: transparent; background: none; }\n.btn.danger { color: var(--bad); }\n.btn:disabled { opacity: .5; cursor: default; }\n.seg { display: inline-flex; border: 1px solid var(--line); border-radius: 6px; overflow: hidden; }\n.seg button { border: 0; background: var(--panel); padding: 6px 11px; cursor: pointer; color: var(--ink-2); }\n.seg button + button { border-left: 1px solid var(--line); }\n.seg button.on { background: var(--accent-soft); color: var(--accent); font-weight: 600; }\n.hint { color: var(--muted); font-size: 15px; margin: 0; }\n.muted { color: var(--muted); }\n.small { font-size: 15px; }\n.pill { display: inline-block; border-radius: 999px; padding: 1px 8px; font-size: 14.5px; font-weight: 600; white-space: nowrap; }\n.pill.ok { background: var(--good-soft); color: var(--good); }\n.pill.off { background: var(--line-2); color: var(--muted); }\n.pill.bad { background: var(--bad-soft); color: var(--bad); }\n.pill.warn { background: var(--warn-soft); color: var(--warn); }\n.pill.box { background: var(--crust-soft); color: var(--crust); }\n\n/* ngày */\n.daybar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }\n.daybar .date-big { font-size: 24px; font-weight: 700; }\n.daybar .dow { color: var(--muted); }\n.need { display: grid; grid-template-columns: repeat(auto-fit, minmax(118px, 1fr)); gap: 8px; }\n.need > div { border: 1px solid var(--line); border-radius: 6px; padding: 8px 10px; background: var(--panel); }\n.need .k { font-size: 14.5px; color: var(--muted); }\n.need .v { font-family: var(--f-num); font-size: 24px; font-weight: 600; font-variant-numeric: tabular-nums; }\n.need > .box .v { color: var(--crust); }\n\n/* bảng */\n.tw { overflow-x: auto; border: 1px solid var(--line); border-radius: var(--r); background: var(--panel); max-width: 100%; }\ntable { border-collapse: collapse; width: 100%; }\nth, td { padding: 6px 8px; border-bottom: 1px solid var(--line-2); text-align: left; vertical-align: top; }\nth { font-size: 14.5px; color: var(--ink-2); font-weight: 600; background: var(--panel); position: sticky; top: 0; z-index: 2; border-bottom: 1px solid var(--line); }\ntd.n, th.n { text-align: right; }\ntr.grp td { background: var(--accent-soft); color: var(--accent); font-weight: 700; font-size: 15px; letter-spacing: .03em; text-transform: uppercase; }\ntbody tr:hover td { background: var(--hover); }\ntbody tr.grp:hover td { background: var(--accent-soft); }\n/* bảng nhập đơn cuộn trong khung riêng để dòng tiêu đề nhóm / sản phẩm luôn hiện */\n.tw.otw { max-height: calc(100vh - 150px); max-height: calc(100dvh - 150px); overflow: auto; }\n/* thanh tìm khách ghim dưới đầu trang khi cuộn; bảng đơn vừa khung còn lại */\n.srch-row { position: sticky; top: var(--top-h, 0px); z-index: 15; background: var(--bg); padding: 8px 0; margin: -8px 0; box-shadow: 0 6px 6px -6px rgba(0,0,0,.18); }\n.srch-row + div > .tw.otw, .srch-row ~ #d-table > .tw.otw, .srch-row ~ #t1-table > .tw.otw { max-height: calc(100dvh - var(--top-h, 0px) - var(--srch-h, 0px) - 14px); }\n/* dòng tóm tắt + chế độ mở to bảng */\n.t1sum td, .t1sum th { white-space: nowrap; }\n.t1sum tr.tot td { border-top: 2px solid var(--line); background: var(--warn-soft); }\n.t1sum th.p, .t1sum th.gh { position: static; }\n.t1sum td.pc { font-family: var(--f-num); font-weight: 600; color: var(--gc); }\n.t1t .cust .sub.mono { font-family: var(--f-num); }\n.t1t td.pc[data-out], .t1t tr.t1tot td.pc { font-family: var(--f-num); font-weight: 600; color: var(--gc); }\n.t1t td.pc[data-out=le] { font-family: var(--f-body); font-weight: 500; font-size: 15px; }\n.t1t thead th[rowspan], .t1sum thead th[rowspan] { vertical-align: bottom; }\n.t1t tr.t1tot td { background: var(--warn-soft); font-family: var(--f-num); font-weight: 700; color: var(--bad); }\n.t1t tr.t1tot td.cust { font-family: var(--f-body); color: var(--ink); }\n.t1t tr.t1tot td.cust .sub { color: var(--ink-2); font-weight: 500; }\n.t1t tr.t1sub td { background: var(--line-2); font-size: 14.5px; font-weight: 600; color: var(--ink-2); }\n.t1t input.t1gc { width: 150px; font-size: 15px; padding: 4px 6px; }\n.t1t .t1note { min-width: 170px; max-width: 280px; }\n.t1t .t1note .sub { font-size: 14.5px; color: var(--crust); margin-bottom: 3px; }\n.t1t td[data-out=le], .t1t .t1tot td.small { white-space: nowrap; }\n.t1t .t1ht { white-space: nowrap; }\n.t1flt { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; padding: 8px 10px; border-radius: 6px; background: var(--hit); font-size: 15.5px; }\n.kho-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 15px; }\n.kho-st { color: var(--muted); }\n.kho-st.ok { color: var(--good); font-weight: 600; }\n.kho-st.wait { color: var(--warn); }\n.rtchips { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }\n.rtchip { border: 1px solid var(--line); background: var(--panel); color: var(--ink-2); border-radius: 999px; padding: 3px 10px; font-size: 15px; font-weight: 600; cursor: pointer; font-family: var(--f-body); }\n.rtchip b { font-family: var(--f-num); color: var(--accent); margin-left: 2px; }\n.rtchip:hover { background: var(--hover); }\n.rtchip.on { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }\n.rtchip.on b { color: inherit; }\n.rtchip.none { border-color: var(--bad); color: var(--bad); background: var(--bad-soft); }\n.rtchip.none b { color: var(--bad); }\n.rtchip.none.on { background: var(--bad); color: #fff; } .rtchip.none.on b { color: #fff; }\n.orders select.rt-sel { width: 92px; }\n.orders select.rt-none { border-color: var(--bad); color: var(--bad); background: var(--bad-soft); }\n.orders tr.grp.rt-none td { background: var(--bad-soft); color: var(--bad); }\n.colpick { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px; }\n.colpick fieldset { border: 1px solid var(--line); border-radius: 8px; padding: 6px 10px 8px; margin: 0; display: grid; gap: 4px; }\n.colpick legend { font-size: 14.5px; font-weight: 700; color: var(--ink-2); padding: 0 4px; }\n.colpick label { display: flex; gap: 6px; align-items: center; font-size: 15.5px; cursor: pointer; }\n.prs { display: grid; gap: 10px; }\n.prs2 { grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); align-items: start; }\n.prs2 fieldset { border: 1px solid var(--line); border-radius: 8px; padding: 8px 12px 10px; margin: 0; display: grid; gap: 6px; }\n.prs2 legend { font-size: 14.5px; font-weight: 700; color: var(--ink-2); padding: 0 4px; text-transform: uppercase; letter-spacing: .03em; }\n.prs2 .pr-foot { grid-column: 1 / -1; align-items: center; }\n@media (min-width: 900px) { .prs2 > fieldset:first-child { grid-column: span 2; grid-row: span 3; } }\n.prs2 .field { display: grid; gap: 3px; }\n.pr-cond { border-top: 1px dashed var(--line); padding-top: 6px; display: grid; gap: 4px; }\n.pr-ch { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 15.5px; }\n.pr-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 3px 10px; }\n.pr-grid label { font-size: 15.5px; }\n.t1p .u { font-weight: 400; font-size: 12px; color: var(--muted); }\n.rts th, .rts td { font-size: 13px; padding: 3px 4px; }\n/* khung tổng của từng tuyến: chữ to, đậm, viền đậm cho dễ đọc khi bốc hàng */\n.gsum { margin-top: 6px; background: var(--warn-soft); width: auto; min-width: 50%; break-inside: avoid; border: 2px solid var(--ink) !important; }\n.gsum th, .gsum td { font-size: 18px; font-weight: 800; padding: 6px 10px; color: var(--ink); border-color: var(--ink-2) !important; }\n.gsum th .u { font-size: 14.5px; font-weight: 600; color: var(--ink-2); }\n.gsum td.n b { font-size: 24px; font-weight: 800; }\n.gsum td b { font-weight: 800; }\n.rts td:first-child { min-width: 150px; }\n.pgh { break-after: avoid; }\n.gsum th { background: var(--warn-soft) !important; }\n.gsum td:first-child, .gsum th:first-child { white-space: nowrap; }\n.pgh { margin: 16px 0 4px; font-size: 19px; font-weight: 800; color: var(--accent); text-transform: uppercase; letter-spacing: .03em; }\n.sign { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin: 18px 0 8px; text-align: center; break-inside: avoid; }\n.sign div { display: grid; gap: 2px; padding-bottom: 60px; }\n.sign span { font-size: 13px; color: var(--muted); font-style: italic; }\n.nowrap { white-space: nowrap; }\n/* in: chỉ in vùng #print-area, nền trắng, khổ A4 ngang (trên claude.ai: chuẩn bị sẵn rồi bấm Ctrl+P) */\n#print-area { display: none; }\n.psel::selection, .psel ::selection { background: transparent; }\n.paper { --bg: #f4f6f3; --panel: #ffffff; --ink: #1d2a24; --ink-2: #4c5c54; --muted: #7b8a82; --line: #dfe5e0; --line-2: #eef2ef;\n  --accent: #0f6e5a; --accent-ink: #ffffff; --accent-soft: #e2f1ec; --crust: #b86a1d; --crust-soft: #f8ecdd;\n  --good: #1f7a46; --good-soft: #e1f3e7; --bad: #b4232c; --bad-soft: #fbe5e6; --warn: #8a5a00; --warn-soft: #fbf0d6;\n  --input: #ffffff; --hover: #f1f6f3; --shadow: 0 8px 28px rgba(20, 40, 30, .14);\n  --hit: #fff6c7; --hit-bar: #e0a400; --mark: #ffd84d;\n  /* màu nhóm sản phẩm: đậm (vạch, chữ tiêu đề) / nhạt (nền cột) */\n  --g-thuong: #a8650f; --g-thuong-s: #fdf3e2; --g-dacbiet: #4f7a1f; --g-dacbiet-s: #eef6e3; --g-tuoi: #1f6fa8; --g-tuoi-s: #e5f1fa;\n  --g-kebab: #b23a2e; --g-kebab-s: #fcebe8; --g-thit: #6c4bb0; --g-thit-s: #f1ecfb; --g-khac: #5c6a64; --g-khac-s: #eef1ef;\n  --f-body: \"Be Vietnam Pro\", system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif;\n  --f-num: \"JetBrains Mono\", ui-monospace, \"SFMono-Regular\", Menlo, Consolas, monospace;\n  --r: 8px; color-scheme: light; background: #fff; color: var(--ink); }\n.pv-box { max-height: min(62vh, 640px); overflow: auto; border: 1px solid var(--line); border-radius: 8px; }\n.pv-box .paper { padding: 14px; min-width: 900px; }\n@media print {\n  :root:root:not([data-x]) { --bg: #f4f6f3; --panel: #ffffff; --ink: #1d2a24; --ink-2: #4c5c54; --muted: #7b8a82; --line: #dfe5e0; --line-2: #eef2ef;\n  --accent: #0f6e5a; --accent-ink: #ffffff; --accent-soft: #e2f1ec; --crust: #b86a1d; --crust-soft: #f8ecdd;\n  --good: #1f7a46; --good-soft: #e1f3e7; --bad: #b4232c; --bad-soft: #fbe5e6; --warn: #8a5a00; --warn-soft: #fbf0d6;\n  --input: #ffffff; --hover: #f1f6f3; --shadow: 0 8px 28px rgba(20, 40, 30, .14);\n  --hit: #fff6c7; --hit-bar: #e0a400; --mark: #ffd84d;\n  /* màu nhóm sản phẩm: đậm (vạch, chữ tiêu đề) / nhạt (nền cột) */\n  --g-thuong: #a8650f; --g-thuong-s: #fdf3e2; --g-dacbiet: #4f7a1f; --g-dacbiet-s: #eef6e3; --g-tuoi: #1f6fa8; --g-tuoi-s: #e5f1fa;\n  --g-kebab: #b23a2e; --g-kebab-s: #fcebe8; --g-thit: #6c4bb0; --g-thit-s: #f1ecfb; --g-khac: #5c6a64; --g-khac-s: #eef1ef;\n  --f-body: \"Be Vietnam Pro\", system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif;\n  --f-num: \"JetBrains Mono\", ui-monospace, \"SFMono-Regular\", Menlo, Consolas, monospace;\n  --r: 8px; color-scheme: light; }\n  body.printing > *:not(#print-area) { display: none !important; }\n  body.printing::before { display: none; }\n  body.printing { background: #fff; color: #111; padding: 0; }\n  body.printing #print-area { display: block; }\n  #print-area .tw { overflow: visible; border: 0; max-height: none; }\n  #print-area th { position: static !important; }\n  #print-area tr.grp td { background: #eef4f1; color: #0f6e5a; }\n  #print-area table { font-size: 12px; }\n  #print-area * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }\n  #print-area h3 { break-after: avoid; } #print-area tr { break-inside: avoid; }\n  #print-area .rep { grid-template-columns: minmax(0, 1fr); } #print-area .rept { table-layout: fixed; font-size: 10px; }\n  #print-area .rept th, #print-area .rept td { padding: 3px 2px; }\n  #print-area .rept th.p { min-width: 0; max-width: none; font-size: 9.5px; }\n  #print-area .rept th.rl, #print-area .rept td.rl { width: 84px; min-width: 84px; white-space: normal; }\n  #print-area .rept tr.r-tui td, #print-area .rept tr.r-cai td { font-size: 15px; }\n  #print-area .rept th.gh { font-size: 11px; white-space: normal; overflow-wrap: anywhere; }\n}\n.prs label { display: flex; gap: 8px; align-items: flex-start; cursor: pointer; }\n.prs label input { margin-top: 3px; }\n.prs .hint { display: block; margin-top: 2px; }\ntable.t1p { margin-bottom: 4px; }\n.t1p th, .t1p td { border: 1px solid var(--line); padding: 4px 6px; white-space: normal; }\n.t1p th { position: static; background: var(--line-2); }\n.t1p tr.tot td { background: var(--warn-soft); font-weight: 700; }\n.htlab { display: inline-flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 700; color: var(--muted); cursor: pointer; }\n.htlab.on { color: var(--warn); background: var(--warn-soft); border-radius: 999px; padding: 2px 8px 2px 4px; }\n.mini { display: flex; flex-wrap: wrap; gap: 6px 16px; align-items: center; font-size: 15.5px; color: var(--ink-2); }\n.mini b { font-family: var(--f-num); font-size: 19px; color: var(--ink); }\n.mini .pchip b { font-size: 15.5px; color: inherit; }\nbody.tbl-max .top { display: none; }\nbody.tbl-max main { padding-block: 8px 12px; gap: 8px; }\nbody.tbl-max #d-head { padding: 8px 12px; gap: 6px; }\nbody.tbl-max #d-rep-wrap { display: none !important; }\nbody.tbl-max #d-mini { display: flex !important; }\nbody.tbl-max .daybar .date-big { font-size: 19px; }\nbody.tbl-max main > .row .field { font-size: 0; gap: 0; }\nbody.tbl-max main > .row .field input, body.tbl-max main > .row .field select, body.tbl-max main > .row .seg { font-size: 15.5px; }\nbody.tbl-max main > .row .field input, body.tbl-max main > .row .field select { padding: 5px 8px; }\nbody.tbl-max .tw.otw { max-height: calc(100vh - 160px); max-height: calc(100dvh - 160px); }\nbody.tbl-max #d-table > .hint { display: none; }\n.orders td { vertical-align: middle; }\n.orders .cust { min-width: 230px; max-width: 340px; }\n.orders .cust b { font-weight: 600; }\n.orders .cust .sub { font-size: 14.5px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 330px; }\n.orders .stick { position: sticky; left: 0; background: var(--panel); z-index: 1; box-shadow: 1px 0 0 var(--line-2); }\n.orders .s-crm { width: 76px; min-width: 76px; max-width: 76px; font-family: var(--f-num); font-weight: 600; font-size: 15px; color: var(--ink-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.orders .cust.stick, .orders th.s-cust { left: 76px; }\n.orders.no-crm .cust.stick, .orders.no-crm th.s-cust { left: 0; }\n.orders tr.has-order td.s-crm { color: var(--accent); }\n.orders .grp-l { position: sticky; left: 8px; }\n/* dòng lọc theo cột */\n.orders tr.flt th { background: var(--line-2); padding: 4px 6px; font-weight: 500; }\n.orders tr.flt th.pf { background: var(--gs); }\n.flt-sel { width: 100%; min-width: 64px; font-size: 14.5px; padding: 3px 4px; border: 1px solid var(--line); border-radius: 5px; background: var(--input); color: var(--muted); }\n.flt-sel.on { border-color: var(--accent); background: var(--accent-soft); color: var(--accent); font-weight: 700; }\n/* cột tích thanh toán */\n.p-ctt { --pc: var(--bad); --pcs: var(--bad-soft); } .p-dtt { --pc: var(--good); --pcs: var(--good-soft); }\n.p-ht { --pc: var(--warn); --pcs: var(--warn-soft); } .p-tm { --pc: var(--g-tuoi); --pcs: var(--g-tuoi-s); } .p-none { --pc: var(--muted); --pcs: var(--line-2); }\n.orders select.pay-sel { min-width: 104px; color: var(--muted); }\n.orders select.pay-sel.pay-on { background: var(--pc); border-color: var(--pc); color: var(--accent-ink); font-weight: 700; }\n.orders select.pay-sel option { background: var(--input); color: var(--ink); font-weight: 400; }\n.paychips { display: flex; flex-wrap: wrap; gap: 8px; }\n.pchip { border-radius: 999px; padding: 4px 12px; background: var(--pcs); color: var(--pc); font-weight: 600; font-size: 15.5px; }\n.pchip b { font-family: var(--f-num); margin-left: 4px; }\n/* ô tình trạng: xanh khi HOẠT ĐỘNG */\n.orders select.st-sel { color: var(--muted); }\n.orders select.st-sel.st-on { background: var(--good); border-color: var(--good); color: var(--accent-ink); font-weight: 700; }\n.orders select.st-sel option { background: var(--input); color: var(--ink); font-weight: 400; }\n/* báo cáo ngày (như các dòng tổng cuối sheet) */\n.rep { display: grid; gap: 12px; }\n.rep-big { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }\n.rep-big > div { border: 1px solid var(--line); border-radius: 8px; padding: 10px 14px; background: var(--panel); }\n.rep-big .v { font-family: var(--f-num); font-size: 36px; font-weight: 700; line-height: 1.15; font-variant-numeric: tabular-nums; }\n.rep-big .k { font-size: 14.5px; color: var(--ink-2); font-weight: 600; letter-spacing: .02em; }\n.rep-big .hot { background: var(--warn-soft); border-color: var(--hit-bar); }\n.rep-big .hot .v { color: var(--bad); }\n.rept th.rl, .rept td.rl { min-width: 128px; width: 128px; font-weight: 700; white-space: nowrap; }\n.rept td.pc { font-family: var(--f-num); font-variant-numeric: tabular-nums; }\n.rept tr.r-tui td.pc { color: var(--bad); font-weight: 600; }\n.rept tr.r-cai td { font-weight: 700; border-top: 2px solid var(--line); }\n/* dòng TỔNG TÚI / TỔNG CÁI chữ to cho dễ đọc khi đóng hàng */\n.rept tr.r-tui td, .rept tr.r-cai td { font-size: 1.3em; font-weight: 700; }\n.rept tr.r-tuyen td.rl { color: var(--crust); }\n.rept input.q { width: 66px; }\n.zero { color: var(--muted) !important; font-weight: 400 !important; }\n.rep h4 { margin: 0 0 6px; font-size: 14.5px; text-transform: uppercase; letter-spacing: .05em; color: var(--ink-2); }\n/* dòng khớp ô tìm kiếm */\nmark { background: var(--mark); color: inherit; border-radius: 3px; padding: 0 1px; }\ntr.hit > td:not(.pc), tbody tr.hit:hover > td:not(.pc) { background: var(--hit); }\ntr.hit > td:first-child { box-shadow: inset 4px 0 0 var(--hit-bar); }\n.orders th.stick { z-index: 3; }\n.orders tbody tr:hover td.stick { background: var(--hover); }\n.orders input.q { width: 62px; text-align: right; border: 1px solid var(--line); background: var(--input); border-radius: 5px; padding: 4px 6px; font-family: var(--f-num); font-size: 15.5px; }\n.orders input.q.has { border-color: var(--accent); background: var(--accent-soft); font-weight: 600; }\n.orders select.in { padding: 4px 6px; font-size: 15.5px; }\n.orders th.p { min-width: 74px; max-width: 104px; font-size: 14.5px; line-height: 1.25; white-space: normal; text-align: center; font-weight: 700; color: var(--gc); background: var(--gs); top: 30px; }\n.orders thead tr:first-child th { height: 30px; }\n.orders th.gh { text-align: center; font-size: 14px; letter-spacing: .05em; text-transform: uppercase; color: var(--gc); background: var(--gs); border-top: 3px solid var(--gc); white-space: nowrap; }\n.orders td.pc { background: var(--gs); text-align: center; }\n.orders tbody tr:hover td.pc { background: var(--gs); filter: brightness(.97); }\n.orders .gstart { border-left: 2px solid var(--gc); }\n.orders td.pc input.q.has { border-color: var(--gc); background: var(--panel); color: var(--gc); }\n.g-thuong { --gc: var(--g-thuong); --gs: var(--g-thuong-s); } .g-dacbiet { --gc: var(--g-dacbiet); --gs: var(--g-dacbiet-s); }\n.g-tuoi { --gc: var(--g-tuoi); --gs: var(--g-tuoi-s); } .g-kebab { --gc: var(--g-kebab); --gs: var(--g-kebab-s); }\n.g-thit { --gc: var(--g-thit); --gs: var(--g-thit-s); } .g-khac { --gc: var(--g-khac); --gs: var(--g-khac-s); }\n.qsec { display: grid; gap: 6px; padding: 8px 10px; border-radius: 8px; background: var(--gs); border-left: 3px solid var(--gc); }\n.qsec h4 { margin: 0; font-size: 14.5px; text-transform: uppercase; letter-spacing: .05em; color: var(--gc); }\n.qsec .qgrid label { background: var(--panel); }\n.gdot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; background: var(--gc); margin-right: 5px; }\n.orders tr.has-order td.cust b { color: var(--accent); }\n.pack { white-space: nowrap; font-size: 15px; font-weight: 600; color: var(--crust); }\n.more { text-align: center; padding: 10px; }\n\n/* thống kê */\n.kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }\n.kpi { background: var(--panel); border: 1px solid var(--line); border-radius: var(--r); padding: 12px 14px; }\n.kpi .k { font-size: 14.5px; color: var(--muted); }\n.kpi .v { font-family: var(--f-num); font-size: 29px; font-weight: 600; font-variant-numeric: tabular-nums; }\n.kpi .s { font-size: 14.5px; color: var(--ink-2); }\n.grid2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; }\n.chart { position: relative; }\n.chart svg { display: block; width: 100%; height: auto; overflow: visible; }\n.chart .ax { fill: var(--muted); font-size: 13px; font-family: var(--f-num); }\n.chart .gl { stroke: var(--line-2); stroke-width: 1; }\n.chart .base { stroke: var(--line); stroke-width: 1; }\n.chart .bar { fill: var(--accent); }\n.chart .bar.dim { opacity: .35; }\n.chart .hit { fill: transparent; cursor: crosshair; }\n.tip { position: absolute; pointer-events: none; background: var(--panel); border: 1px solid var(--line); box-shadow: var(--shadow); border-radius: 6px; padding: 6px 9px; font-size: 15px; white-space: nowrap; z-index: 5; }\n.tip b { font-family: var(--f-num); }\n.bar-cell { position: relative; }\n.prodstat tr.pgrp td { background: var(--gs); color: var(--gc); font-weight: 700; border-top: 2px solid var(--gc); }\n.prodstat tr.pgrp .gdot { background: var(--gc); }\n.prodstat tr.zero td { color: var(--muted); }\n.prodstat .up { color: var(--good); } .prodstat .down { color: var(--bad); }\n.bar-cell i { position: absolute; left: 0; top: 4px; bottom: 4px; background: var(--accent-soft); border-radius: 0 4px 4px 0; z-index: 0; }\n.bar-cell span { position: relative; z-index: 1; }\n\n/* nhập */\n.paste { border: 2px dashed var(--line); border-radius: var(--r); padding: 22px; text-align: center; color: var(--ink-2); background: var(--panel); }\n.paste.on { border-color: var(--accent); background: var(--accent-soft); }\n.repflt { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; padding: 8px 12px; border-radius: var(--r); background: var(--warn-soft); color: var(--warn); font-size: 16px; }\n.repflt b { color: var(--ink); }\n.repflt[hidden] { display: none; }\n.cpop { position: fixed; z-index: 60; width: min(400px, calc(100vw - 16px)); background: var(--panel); border: 1px solid var(--line); border-radius: var(--r);\n  box-shadow: var(--shadow); padding: 10px 12px; display: grid; gap: 7px; }\n.cpop .ttl { font-size: 15.5px; font-weight: 700; color: var(--ink); }\n.cpop .two { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }\n.cpop .acts { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }\n.cpop .acts .sp { flex: 1; }\n.cpop .field textarea { min-height: 52px; }\n.cedit { cursor: pointer; }\n.cedit:hover b, .cedit:hover .sub, td.cedit:hover { text-decoration: underline dotted var(--muted); text-underline-offset: 3px; }\n#cf-list td.cedit:hover { background: var(--hover); }\n.ms-map { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; margin-top: 12px; }\n.ms-map select { width: 100%; }\n.chk { display: inline-flex; align-items: center; gap: 5px; font-size: 16px; }\n.ms-tab tr.off td { opacity: .5; }\n.ms-ch { line-height: 1.5; }\n.ms-old { color: var(--bad); text-decoration: line-through; }\n.ms-new { color: var(--good); font-weight: 600; }\n.paste textarea { width: 100%; margin-top: 10px; border: 1px solid var(--line); border-radius: 6px; background: var(--input); padding: 8px; }\n.steps { margin: 0; padding-left: 20px; display: grid; gap: 4px; }\n.empty { text-align: center; padding: 40px 16px; display: grid; gap: 10px; justify-items: center; }\n.empty .big { font-size: 20.5px; font-weight: 600; }\n\n/* định mức */\n.caps input { width: 82px; text-align: right; font-family: var(--f-num); border: 1px solid var(--line); background: var(--warn-soft); border-radius: 5px; padding: 4px 6px; }\n.prods input.in, .prods select.in { padding: 4px 6px; font-size: 15.5px; }\n/* kéo thả đổi thứ tự sản phẩm: nắm ⠿ kéo lên / xuống (chuột hoặc ngón tay) */\n.prods .grip { cursor: grab; touch-action: none; user-select: none; color: var(--muted); font-size: 21.5px; line-height: 1; padding: 6px 4px; border: 0; background: none; }\n.prods .grip:hover { color: var(--accent); }\n.prods tr.dragging td { background: var(--accent-soft); opacity: .85; }\n.prods tr.drop-before td { box-shadow: inset 0 3px 0 var(--accent); }\n.prods tr.drop-after td { box-shadow: inset 0 -3px 0 var(--accent); }\nbody.drag-on, body.drag-on * { cursor: grabbing !important; user-select: none; }\n\n/* hộp thoại, thông báo */\n.modal-back { position: fixed; inset: 0; background: rgba(10, 20, 15, .45); z-index: 40; display: grid; place-items: center; padding: 16px; }\n.modal { background: var(--panel); border-radius: 10px; box-shadow: var(--shadow); width: min(720px, 100%); max-height: calc(100vh - 32px); overflow: auto; padding: 18px; display: grid; gap: 14px; }\n.modal .acts { display: flex; gap: 8px; justify-content: flex-end; flex-wrap: wrap; }\n.fgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; }\n.fgrid .wide { grid-column: 1 / -1; }\n.qgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }\n.qsecs { display: grid; gap: 10px; }\n.qgrid label { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 15px; border: 1px solid var(--line-2); border-radius: 6px; padding: 4px 6px; }\n.qgrid input { width: 68px; text-align: right; font-family: var(--f-num); border: 1px solid var(--line); background: var(--input); border-radius: 5px; padding: 3px 5px; }\n#toasts { position: fixed; right: max(16px, env(safe-area-inset-right, 0px)); bottom: calc(16px + env(safe-area-inset-bottom, 0px)); display: grid; gap: 8px; z-index: 50; }\n.toast { background: var(--ink); color: var(--bg); padding: 9px 14px; border-radius: 6px; box-shadow: var(--shadow); max-width: 420px; }\n.toast.err { background: var(--bad); color: #fff; }\n\n/* máy tính bảng / điện thoại: các mục thành 1 hàng riêng, vuốt ngang */\n@media (max-width: 1279px) {\n  .tabs { order: 3; flex-basis: 100%; overflow-x: auto; flex-wrap: nowrap; scrollbar-width: none; -webkit-overflow-scrolling: touch; padding-bottom: 2px; }\n  .tabs::-webkit-scrollbar { display: none; }\n  #cf-list td.cedit[data-cf=\"name\"] { min-width: 16em; }\n  #cf-list td.cedit[data-cf=\"note\"] { min-width: 11em; }\n  #cf-list td.cedit[data-cf=\"q\"] { min-width: 6em; }\n  #cf-list td.mono { white-space: nowrap; }\n}\n@media (pointer: coarse) {\n  .btn { min-height: 40px; } .btn.sm { min-height: 34px; }\n  input, select, textarea { font-size: 16px; }\n  .tabs button { padding: 10px 13px; }\n}\n@media (max-width: 640px) {\n  .tabs { order: 3; flex-basis: 100%; overflow-x: auto; flex-wrap: nowrap; }\n  .orders .cust { min-width: 150px; }\n  .daybar .date-big { font-size: 20.5px; }\n}\n@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }\n</style>\n<style>\n/* chữ to hơn 15% trên máy tính */\n@media (min-width: 1024px) {\n  body { font-size: 19.5px; }\n  h2 { font-size: 24.5px; }\n  h3 { font-size: 20.5px; }\n  .brand { font-size: 22px; }\n  .brand-mark { font-size: 16.5px; }\n  .perm-grid legend { font-size: 16.5px; }\n  .gh-stats .v { font-size: 33.5px; }\n  .gh-stats .k { font-size: 16.5px; }\n  .gh-st { font-size: 16.5px; }\n  .pill.xord { font-size: 15px; }\n  .tnlab { font-size: 16.5px; }\n  .ro-note { font-size: 18px; }\n  .perm-list { font-size: 16.5px; }\n  .login .err { font-size: 18.5px; }\n  .sync { font-size: 16.5px; }\n  .field { font-size: 16.5px; }\n  .field input, .field select, .field textarea, input.in, select.in { font-size: 19.5px; }\n  .btn.sm { font-size: 18px; }\n  .hint { font-size: 17px; }\n  .small { font-size: 17px; }\n  .pill { font-size: 16.5px; }\n  .daybar .date-big { font-size: 27.5px; }\n  .need .k { font-size: 16.5px; }\n  .need .v { font-size: 27.5px; }\n  th { font-size: 16.5px; }\n  tr.grp td { font-size: 17px; }\n  .t1t td.pc[data-out=le] { font-size: 17px; }\n  .t1t tr.t1sub td { font-size: 16.5px; }\n  .t1t input.t1gc { font-size: 17px; }\n  .t1t .t1note .sub { font-size: 16.5px; }\n  .t1flt { font-size: 18px; }\n  .kho-bar { font-size: 17px; }\n  .rtchip { font-size: 17px; }\n  .colpick legend { font-size: 16.5px; }\n  .colpick label { font-size: 18px; }\n  .prs2 legend { font-size: 16.5px; }\n  .pr-ch { font-size: 18px; }\n  .pr-grid label { font-size: 18px; }\n  .t1p .u { font-size: 14px; }\n  .rts th, .rts td { font-size: 15px; }\n  .gsum th, .gsum td { font-size: 20.5px; }\n  .gsum th .u { font-size: 16.5px; }\n  .gsum td.n b { font-size: 27.5px; }\n  .pgh { font-size: 22px; }\n  .sign span { font-size: 15px; }\n  .htlab { font-size: 15px; }\n  .mini { font-size: 18px; }\n  .mini b { font-size: 22px; }\n  .mini .pchip b { font-size: 18px; }\n  body.tbl-max .daybar .date-big { font-size: 22px; }\n  body.tbl-max main > .row .field input, body.tbl-max main > .row .field select, body.tbl-max main > .row .seg { font-size: 18px; }\n  .orders .cust .sub { font-size: 16.5px; }\n  .orders .s-crm { font-size: 17px; }\n  .flt-sel { font-size: 16.5px; }\n  .pchip { font-size: 18px; }\n  .rep-big .v { font-size: 41.5px; }\n  .rep-big .k { font-size: 16.5px; }\n  .rep h4 { font-size: 16.5px; }\n  .orders input.q { font-size: 18px; }\n  .orders select.in { font-size: 18px; }\n  .orders th.p { font-size: 16.5px; }\n  .orders th.gh { font-size: 16px; }\n  .qsec h4 { font-size: 16.5px; }\n  .pack { font-size: 17px; }\n  .kpi .k { font-size: 16.5px; }\n  .kpi .v { font-size: 33.5px; }\n  .kpi .s { font-size: 16.5px; }\n  .chart .ax { font-size: 15px; }\n  .tip { font-size: 17px; }\n  .repflt { font-size: 18.5px; }\n  .cpop .ttl { font-size: 18px; }\n  .chk { font-size: 18.5px; }\n  .empty .big { font-size: 23.5px; }\n  .prods input.in, .prods select.in { font-size: 18px; }\n  .prods .grip { font-size: 24.5px; }\n  .qgrid label { font-size: 17px; }\n  .orders input.q { width: 72px; }\n  .rept input.q { width: 76px; }\n  .caps input { width: 94px; }\n  .qgrid input { width: 78px; }\n  .orders th.p { min-width: 86px; max-width: 120px; }\n}\n</style>\n\n<div class=\"top\"><div class=\"wrap top-in\">\n  <div class=\"brand\"><span class=\"brand-mark\" aria-hidden=\"true\">AT</span>Đóng hàng An Tâm</div>\n  <nav class=\"tabs\" id=\"tabs\" aria-label=\"Các mục\">\n    <button data-v=\"don\" class=\"p-don\">Đơn hàng ngày</button>\n    <button data-v=\"t123\" class=\"p-t123\">Tuyến kebab 123</button>\n    <button data-v=\"in\" class=\"p-in\">Định mức đóng hàng</button>\n    <button data-v=\"khach\" class=\"p-khach\">Khách hàng</button>\n    <button data-v=\"gh\" class=\"p-gh\">Theo dõi giao hàng</button>\n    <button data-v=\"taixe\" class=\"p-taixe\" id=\"tab-taixe\" hidden>Tài khoản giao hàng</button>\n    <button data-v=\"tk\" class=\"p-tk\">Thống kê</button>\n    <button data-v=\"cd\" class=\"p-cd\">Định mức &amp; cài đặt</button>\n    <button data-v=\"nhap\" class=\"p-nhap\">Nhập từ sheet</button>\n    <button data-v=\"acc\" class=\"p-acc\">Tài khoản</button>\n  </nav>\n  <span class=\"sync\" id=\"sync\"></span>\n  <button class=\"me-btn\" id=\"me-btn\" title=\"Tên ghi vào cột Người tạo đơn\">👤 <span id=\"me-name\">…</span></button>\n</div></div>\n<main class=\"wrap\" id=\"main\"><div class=\"card empty\"><div class=\"big\">Đang kết nối dữ liệu…</div></div></main>\n<div id=\"toasts\" aria-live=\"polite\"></div>\n<div id=\"print-area\"></div>";
function hopAppDh() {

'use strict';
/* ================================================================ tiện ích */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const noAcc = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const norm = s => noAcc(s).toLowerCase().replace(/\s+/g, ' ').trim();
const keyOf = s => norm(s).replace(/[^a-z0-9]/g, '');
const z = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
const today = () => iso(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const vn = s => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : '');
const vnShort = s => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}` : '');
const DOW = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const dow = s => DOW[new Date(s + 'T00:00:00').getDay()];
const nowStr = () => { const d = new Date(); return `${iso(d)} ${z(d.getHours())}:${z(d.getMinutes())}`; };
const fmt = n => (Number(n) || 0).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
const num = v => { if (v == null || v === '') return 0; const n = parseFloat(String(v).replace(/\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; };
const rid = p => p + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 7);
// chiều cao đầu trang / thanh tìm khách → biến CSS cho thanh tìm khách ghim khi cuộn
(function () {
  let last = '', raf = 0;
  const set = () => {
    const t = document.querySelector('.top'), r = document.querySelector('.srch-row'), st = document.documentElement.style;
    const th = (t ? t.offsetHeight : 0) + 'px', sh = (r ? r.offsetHeight : 0) + 'px';
    if (th + sh === last) return; last = th + sh;
    st.setProperty('--top-h', th); st.setProperty('--srch-h', sh);
  };
  // đổi biến CSS ở khung hình sau (đổi ngay trong ResizeObserver gây lỗi "ResizeObserver loop")
  const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; set(); }); };
  try { const ro = new ResizeObserver(later); ro.observe(document.body); const t = document.querySelector('.top'); if (t) ro.observe(t); } catch (e) { /* trình duyệt cũ */ }
  addEventListener('resize', later); setTimeout(set, 0);
  // không cho trang cuộn bảng đơn lùi xuống dưới thanh tìm khách (che mất dòng tiêu đề bảng)
  addEventListener('scroll', () => {
    const r = document.querySelector('.srch-row'), tw = r && document.querySelector('#d-table > .tw.otw, #t1-table > .tw.otw');
    if (!tw) return;
    const d = r.getBoundingClientRect().bottom + 6 - tw.getBoundingClientRect().top;
    if (d > 1) scrollBy(0, -d);
  }, { passive: true });
})();
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('dh_' + k)); localStorage.setItem('dh_' + k, JSON.stringify(v)); } catch (e) { return null; } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
function toast(msg, err) {
  const el = document.createElement('div'); el.className = 'toast' + (err ? ' err' : ''); el.textContent = msg;
  $('#toasts').appendChild(el); setTimeout(() => el.remove(), err ? 7000 : 3200);
}
async function guard(fn) { try { return await fn(); } catch (e) { console.error(e); toast(e.message || String(e), true); return null; } }
function modal({ title, body, ok = 'Lưu', onOk, wide, danger, onClose }) {
  const back = document.createElement('div'); back.className = 'modal-back';
  back.innerHTML = `<div class="modal" role="dialog" aria-modal="true" ${wide ? 'style="width:min(980px,100%)"' : ''}><h2>${esc(title)}</h2><div class="m-body">${body}</div>
    <div class="acts"><button class="btn" data-x>Đóng</button>${onOk ? `<button class="btn ${danger ? 'danger' : 'pri'}" data-ok>${esc(ok)}</button>` : ''}</div></div>`;
  document.body.appendChild(back);
  let closed = false;
  const close = (okd) => { if (closed) return; closed = true; back.remove(); document.removeEventListener('keydown', onKey, true); if (onClose) onClose(!!okd); };
  const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  document.addEventListener('keydown', onKey, true);
  back.addEventListener('mousedown', e => { if (e.target === back) close(); });
  $('[data-x]', back).onclick = () => close();
  if (onOk) $('[data-ok]', back).onclick = async () => { const r = await guard(() => onOk(back)); if (r !== false && r !== null) close(true); };
  const f = $('input, select, textarea', back); if (f) f.focus();
  return { root: back, close };
}
const confirmBox = (msg, ok = 'Đồng ý', danger) => new Promise(res => {
  modal({ title: 'Xác nhận', body: `<p style="margin:0">${esc(msg)}</p>`, ok, danger, onOk: () => true, onClose: res });
});

/* ================================================================ cấu hình mặc định (theo sheet ĐỊNH MỨC ĐÓNG HÀNG) */
const SIZES = ['22', '25', '28', '31'];
const BOXES = [['giay', 'Thùng giấy'], ['nho', 'Thùng Nhỏ'], ['chung', 'Thùng Chung'], ['dai', 'Thùng đại']]; // nhỏ → lớn
const NEED = [['tui', 'Túi đen'], ['tuiK', 'Túi đen kebab'], ['giay', 'Thùng giấy'], ['nho', 'Thùng Nhỏ'], ['chung', 'Thùng Chung'], ['dai', 'Thùng đại'], ['cay', 'Cây kebab']];
const P = (name, short, size) => ({ id: keyOf(name).slice(0, 24) || rid('p'), name, short, size, show: true });
const DEFAULT_CFG = {
  caps: {
    tui: { 22: 10, 25: 8, 28: 5, 31: 5, K: 50 },
    nho: { 22: 30, 25: 20, 28: 18, 31: 15 },
    chung: { 22: 50, 25: 35, 28: 30, 31: 24 },
    dai: { 22: 70, 25: 50, 28: 45, 31: 40 },
    giay: { 22: 20, 25: 12, 28: 10, 31: 10 },
    cay: { K: 200 },
  },
  products: [
    P('22 CM', '22', '22'), P('25 CM', '25', '25'), P('28 CM', '28', '28'), P('31 CM', '31', '31'),
    P('25CM BÁNH THAN TRE', '25 than tre', '25'), P('22CM KHÔNG HƯƠNG', '22 k.hương', '22'), P('28CM KHÔNG HƯƠNG', '28 k.hương', '28'),
    P('28CM KHÔNG HƯƠNG, KHÔNG ĐƯỜNG, ÍT BỘT PHỦ', '28 k.hương k.đường', '28'), P('31CM KHÔNG HƯƠNG', '31 k.hương', '31'),
    P('31CM BÁNH 30% HƯƠNG, 30% BỘT SỮA, KHÔNG ĐƯỜNG, GIẢM ĐỘ DAI', '31 30% hương', '31'),
    P('BÁNH TƯƠI 22 CM', 'Tươi 22', '22'), P('BÁNH TƯƠI 25 CM', 'Tươi 25', '25'), P('BÁNH TƯƠI 28 CM', 'Tươi 28', '28'), P('BÁNH TƯƠI 31 CM', 'Tươi 31', '31'),
    P('BÁNH MÌ KEBAB', 'Kebab', 'K'), P('BÁNH MÌ KEBAB -MÈ ĐEN', 'Kebab mè đen', 'K'), P('BÁNH MÌ KEBAB -MÈ TRẮNG', 'Kebab mè trắng', 'K'),
    P('BÁNH MÌ KEBAB -THAN TRE', 'Kebab than tre', 'K'), P('CÂY THỊT 5 KG', 'Cây thịt 5kg', ''), P('CÂY THỊT 12KG', 'Cây thịt 12kg', ''),
    P('CÂY THỊT 18 KG', 'Cây thịt 18kg', ''), P('SẢN PHẨM KHÁC', 'SP khác', ''),
  ],
  pay: ['ĐÃ TT', 'Chưa TT', 'TIỀN MẶT', 'HỖ TRỢ', 'CÔNG NỢ', 'CHUYỂN KHOẢN'],
  thungWords: 'chành, bà tám, gửi tàu',
  routes: null, // null = dùng DEFAULT_ROUTES
};
// Nhóm sản phẩm: mỗi nhóm một màu trên bảng nhập đơn
const GROUPS = {
  thuong: { name: 'Bánh thường', pre: 'Bánh ' }, dacbiet: { name: 'Bánh đặc biệt', pre: 'Bánh ' }, tuoi: { name: 'Bánh tươi', pre: 'Tươi ' },
  kebab: { name: 'Bánh mì kebab', pre: 'Kebab ' }, thit: { name: 'Cây thịt', pre: 'Cây thịt ' }, khac: { name: 'Khác', pre: '' },
};
function groupOf(p) {
  if (p.grp && GROUPS[p.grp]) return p.grp;
  const n = norm(p.name);
  if (n.includes('kebab')) return 'kebab';
  if (n.includes('tuoi')) return 'tuoi';
  if (n.includes('cay thit')) return 'thit';
  if (/^(22|25|28|31) ?cm$/.test(n)) return 'thuong';
  if (/(22|25|28|31) ?cm/.test(n)) return 'dacbiet';
  return 'khac';
}
// tên ngắn đứng dưới tiêu đề nhóm (bỏ phần trùng với tên nhóm)
const SHORT = { '22 CM': '22 cm', '25 CM': '25 cm', '28 CM': '28 cm', '31 CM': '31 cm', '25CM BÁNH THAN TRE': '25 cm than tre', '22CM KHÔNG HƯƠNG': '22 cm không hương',
  '28CM KHÔNG HƯƠNG': '28 cm không hương', '28CM KHÔNG HƯƠNG, KHÔNG ĐƯỜNG, ÍT BỘT PHỦ': '28 cm k.hương k.đường', '31CM KHÔNG HƯƠNG': '31 cm không hương',
  '31CM BÁNH 30% HƯƠNG, 30% BỘT SỮA, KHÔNG ĐƯỜNG, GIẢM ĐỘ DAI': '31 cm 30% hương', 'BÁNH TƯƠI 22 CM': '22 cm', 'BÁNH TƯƠI 25 CM': '25 cm', 'BÁNH TƯƠI 28 CM': '28 cm',
  'BÁNH TƯƠI 31 CM': '31 cm', 'BÁNH MÌ KEBAB': 'thường', 'BÁNH MÌ KEBAB -MÈ ĐEN': 'mè đen', 'BÁNH MÌ KEBAB -MÈ TRẮNG': 'mè trắng', 'BÁNH MÌ KEBAB -THAN TRE': 'than tre',
  'CÂY THỊT 5 KG': '5 kg', 'CÂY THỊT 12KG': '12 kg', 'CÂY THỊT 18 KG': '18 kg', 'SẢN PHẨM KHÁC': 'SP khác' };
const OLD_SHORT = new Set(['22', '25', '28', '31', 'Tươi 22', 'Tươi 25', 'Tươi 28', 'Tươi 31', 'Kebab', 'Kebab mè đen', 'Kebab mè trắng', 'Kebab than tre',
  'Cây thịt 5kg', 'Cây thịt 12kg', 'Cây thịt 18kg', '25 than tre', '22 k.hương', '28 k.hương', '28 k.hương k.đường', '31 k.hương', '31 30% hương']);
const SIZE_LABEL = { 22: '22 cm', 25: '25 cm', 28: '28 cm', 31: '31 cm', K: 'Kebab', '': 'Không tính đóng gói' };

/* ================================================================ dữ liệu (db của trang) */
const S = {
  db: null, user: null, myId: '', me: store('me') || '', view: store('view') || 'don', date: today(),
  cfg: JSON.parse(JSON.stringify(DEFAULT_CFG)), cust: {}, shards: {}, day: null, dayUnsub: null,
  tk: {}, tkLoaded: false, isOwner: null, acc: null,
  loaded: { cfg: false, cust: 0 }, filter: Object.assign({ q: '', area: '', mode: 'co', allCols: false }, store('filter') || {}),
};
const SHARDS = 8;
const shardOf = id => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 'k' + (h % SHARDS); };
const live = o => Object.entries(o || {}).filter(([, v]) => v != null);
const queues = {};
const HOLDER = rid('h'); // mã của tab này khi giữ khóa tạo tài liệu
function serial(path, fn) { const p = (queues[path] || Promise.resolve()).catch(() => {}).then(fn); queues[path] = p; return p; }
let pendingWrites = 0;
function setSync() {
  const el = $('#sync'); if (!el) return;
  el.className = 'sync' + (pendingWrites ? ' busy' : '');
  el.textContent = !S.db ? '' : pendingWrites ? 'Đang lưu…' : 'Đã lưu';
}
function dbErr(e) {
  const c = e && e.code;
  if (c === 'invalid_argument') return new Error(S.readOnly ? 'Bạn đang chỉ có quyền xem trang này – nhờ chủ trang mời bằng email với quyền Contributor để nhập liệu (không sửa được code trang; menu Share không có Contributor thì chọn Editor).'
    : 'Không lưu được (' + (e.message || 'invalid_argument') + '). Tải lại trang rồi thử lại; nếu vẫn lỗi, chụp màn hình gửi người làm web.');
  if (c === 'quota_exceeded') return new Error('Kho dữ liệu của trang đã đầy: ' + (e.message || ''));
  if (c === 'resource_exhausted') return new Error('Thao tác quá nhanh, thử lại sau vài giây.');
  if (c === 'revoked') return new Error('Bạn không còn quyền truy cập trang này.');
  return e instanceof Error ? e : new Error((e && e.message) || 'Lỗi lưu dữ liệu');
}
// ghi gộp vào 1 tài liệu (tạo mới nếu chưa có); mỗi tài liệu ghi lần lượt
function mergeInto(path, patch, base) {
  pendingWrites++; setSync();
  return serial(path, async () => {
    const ref = S.db.doc(path);
    try {
      try { await ref.update(patch); return; } catch (e) { if (!e || e.code !== 'invalid_argument') throw e; }
      const snap = await ref.get();
      if (snap.exists) { await ref.update(patch); return; }
      // tài liệu chưa có (VD ngày mới): giữ khóa ngắn rồi tạo; acquire bắt buộc có holder
      const lease = await ref.acquire({ holder: HOLDER, ttlMs: 3000 });
      if (!lease.acquired) { await sleep(800); await ref.update(patch); return; }
      const again = await ref.get();
      if (again.exists) await ref.update(patch); else await ref.set(Object.assign({}, base || {}, patch));
    } catch (e) { throw dbErr(e); }
  }).finally(() => { pendingWrites--; setSync(); });
}
function setDoc(path, data) {
  pendingWrites++; setSync();
  return serial(path, () => S.db.doc(path).set(data).catch(e => { throw dbErr(e); })).finally(() => { pendingWrites--; setSync(); });
}

function showFatal(title, detail) {
  $('#main').innerHTML = `<div class="card empty"><div class="big">${esc(title)}</div><p class="hint">${esc(detail || '')}</p>
    <button class="btn pri" id="fatal-retry">Thử lại</button></div>`;
  $('#fatal-retry').onclick = () => location.reload();
}
const withTimeout = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('Hết thời gian chờ ' + what)), ms))]);
const errText = e => (e && (e.code ? e.code + ': ' : '') + (e.message || '')) || String(e);
function applyCust(snap) {
  const all = {}, shards = {};
  snap.docs.forEach(d => { const c = (d.data() || {}).c || {}; shards[d.id] = c; for (const [id, v] of live(c)) all[id] = Object.assign({ id }, v); });
  S.cust = all; S.shards = shards; S.loaded.cust++;
}
async function boot() {
  let db = null;
  try { db = await withTimeout(window.claude.use('db'), 15000, 'kết nối dữ liệu'); } catch (e) { return showFatal('Không kết nối được dữ liệu của trang', errText(e)); }
  if (!db) return showFatal('Không mở được dữ liệu của trang', 'Hãy đăng nhập claude.ai và mở đúng link được chia sẻ (người nhập liệu cần quyền Contributor hoặc Editor).');
  S.db = db;
  // tên người dùng: lấy sau, không chặn việc tải trang
  window.claude.use('user').then(async user => {
    S.user = user; if (!user) return;
    S.isOwner = await Promise.race([Promise.resolve(user.isOwner()).catch(() => false), sleep(8000).then(() => false)]) === true; applyAuth();
    const me = await user.me(); S.myId = (me && me.id) || '';
    if (!S.me && !S.acc && me && me.name) { S.me = me.name; $('#me-name').textContent = S.me; }
    const can = await user.can('data.write').catch(() => null);
    if (can === false) { S.readOnly = true; toast('Bạn đang chỉ có quyền xem – nhờ chủ trang mời bằng email với quyền Contributor để nhập liệu (không sửa được code trang; menu Share không có Contributor thì chọn Editor).', true); }
  }).catch(e => console.warn('user', e)).finally(() => { if (S.isOwner == null) { S.isOwner = false; applyAuth(); } });
  // tài khoản nhân viên nhập liệu
  db.doc('cfg/tk').onSnapshot(sn => { const d = (sn.exists && sn.data()) || {}; S.tk = Object.fromEntries(live(d.a)); S.tkEp = num(d.ep || 0); S.tkLoaded = true; applyAuth(); },
    e => { console.warn('tk', e); S.tkLoaded = true; applyAuth(); });
  $('#me-name').textContent = S.me || 'Đặt tên';
  // cài đặt: dùng mặc định ngay, có bản đã lưu thì thay
  S.loaded.cfg = true;
  db.doc(HOP ? 'nvpub/list' : 'giaonv/list').onSnapshot(s => { S.drivers = (((s.exists && s.data()) || {}).list || []).filter(d => d && d.id && d.active !== false); drawRtChips(); }, () => {});
  db.doc('khoout/index').onSnapshot(s => { S.khoIdx = (s.exists && (s.data() || {}).s) || {}; drawKho(); }, () => {});
  // đã nhận: trang gộp đọc dhdone/index của web Kho ({mã: {stamp, doc}}), trang riêng đọc khoack/index ({mã: stamp}) do tác vụ ghi
  db.doc(HOP ? 'dhdone/index' : 'khoack/index').onSnapshot(s => { const m = (s.exists && (s.data() || {}).s) || {}; S.khoAck = HOP ? Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v && v.stamp])) : m; drawKho(); }, () => {});
  db.doc('cfg/main').onSnapshot(s => {
    const d = s.exists ? s.data() : null;
    S.cfg = Object.assign(JSON.parse(JSON.stringify(DEFAULT_CFG)), d || {}); S.cfgIn = true;
    refresh();
  }, e => toast('Cài đặt: ' + dbErr(e).message, true));
  // danh mục khách: đọc 1 lần (có giới hạn thời gian) rồi theo dõi thay đổi
  try { applyCust(await withTimeout(db.collection('khach').get(), 20000, 'tải danh sách khách')); }
  catch (e) { return showFatal('Không tải được danh sách khách', errText(dbErr(e))); }
  db.collection('khach').onSnapshot(snap => { applyCust(snap); refresh(); }, e => toast('Danh sách khách: ' + dbErr(e).message, true));
  watchDay(S.date);
  // khách tuyến kebab 123
  db.doc('tuyen123/khach').onSnapshot(sn => {
    S.t1.cust = Object.assign({}, ((sn.exists ? sn.data() : {}) || {}).c || {}); S.t1.loaded = true;
    if (S.view === 't123') { const a = document.activeElement; if (!(a && a.closest && a.closest('#t1-table, .modal-back'))) render(); }
  }, e => toast('Tuyến 123: ' + dbErr(e).message, true));
  setSync();
  render();
}
window.addEventListener('error', e => { if (e && e.message && !/ResizeObserver loop/.test(e.message)) toast('Lỗi: ' + e.message, true); });
window.addEventListener('unhandledrejection', e => { const r = e && e.reason; if (r) toast('Lỗi: ' + errText(r), true); });
function watchDay(d) {
  if (S.dayUnsub) S.dayUnsub();
  if (S.t1.date !== d || !S.t1.unsub) t1Watch(d); // báo cáo Đơn hàng ngày gộp cả tuyến 123 của ngày
  S.day = null; S.date = d;
  S.dayUnsub = S.db.doc('ngay/' + d).onSnapshot(s => {
    const data = s.exists ? s.data() : { date: d, r: {} };
    // giữ các ô đang gõ dở trên máy này
    const mine = S.day && S.day.date === d ? S.localRows || {} : {};
    S.day = { date: d, r: Object.assign({}, data.r || {}), tuyen: Object.assign({}, data.tuyen || {}, S.localTuyen || {}), assign: Object.assign({}, data.assign || {}) };
    for (const [cid, rec] of Object.entries(mine)) S.day.r[cid] = deepMerge(JSON.parse(JSON.stringify(S.day.r[cid] || {})), rec);
    refresh(true);
  }, e => toast('Đơn ngày ' + vn(d) + ': ' + dbErr(e).message, true));
}
function deepMerge(t, p) {
  for (const [k, v] of Object.entries(p || {})) {
    if (v && typeof v === 'object' && !Array.isArray(v) && t[k] && typeof t[k] === 'object') deepMerge(t[k], v); else t[k] = v;
  }
  return t;
}
let refreshTimer = null;
function refresh(fromDay) {
  if (!S.loaded.cfg || !S.loaded.cust) return;
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    // không vẽ lại khi đang gõ trong bảng (tránh mất con trỏ); chỉ cập nhật số tổng
    const a = document.activeElement;
    if (S.view === 'don' && a && a.closest && a.closest('#orders, #d-report')) { if (fromDay) updateDayTotals(); return; }
    // trang cài đặt đã vẽ từ cài đặt đã lưu: không vẽ lại (giữ ô đang gõ, chỗ cuộn); vẽ lúc chưa tải xong thì vẽ lại
    if (S.view === 'cd' && ($('#main [data-dirty="1"]') || ($('#s-save') && S.cdFrom))) return;
    if (S.view === 'gh' && a && a.id === 'g-q') return; // đang gõ ô tìm
    render();
  }, 60);
}

/* ================================================================ tính định mức đóng hàng */
const isTui = pk => norm(pk).includes('tui');
function autoPack(c) {
  const words = String(S.cfg.thungWords || '').split(',').map(w => w.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim()).filter(Boolean);
  // khu vực "CHÀNH XE…", "BÀ TÁM", "GỬI TÀU…" hoặc ghi chú; so cả dấu ("chành" khác "Bình Chánh")
  const t = (c ? `${c.q || ''} ${c.note || ''}` : '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ');
  return words.some(w => t.includes(w)) ? 'THÙNG' : 'TÚI ĐEN';
}
const packOf = (o, c) => (o && o.pk) || (c && c.pk) || autoPack(c);
function sizeTotals(q) {
  const t = { 22: 0, 25: 0, 28: 0, 31: 0, K: 0 };
  for (const p of S.cfg.products) { const n = num((q || {})[p.id]); if (n > 0 && p.size && p.size in t) t[p.size] += n; }
  return t;
}
const qtyTotal = q => Object.values(q || {}).reduce((a, n) => a + (num(n) > 0 ? num(n) : 0), 0);
// Túi đen: mỗi bánh chiếm 1/định mức, cộng lại làm tròn lên; kebab túi riêng.
// Thùng: chọn thùng nhỏ nhất đủ chứa (giấy → nhỏ → chung → đại); vượt thùng đại thì thêm thùng; kebab đóng cây.
function packing(q, pk) {
  const caps = S.cfg.caps, t = sizeTotals(q), E = 1e-9;
  const res = { tui: 0, tuiK: 0, giay: 0, nho: 0, chung: 0, dai: 0, cay: 0 };
  const hs = box => SIZES.reduce((a, s) => a + (t[s] ? t[s] / ((caps[box] || {})[s] || NaN) : 0), 0);
  const banh = SIZES.some(s => t[s] > 0);
  const fits = v => !isNaN(v) && v <= 1 + E;
  if (isTui(pk)) {
    if (banh) { const h = hs('tui'); res.tui = isNaN(h) ? 0 : Math.ceil(h - E); }
    if (t.K) res.tuiK = Math.ceil(t.K / (caps.tui.K || 50) - E);
  } else {
    if (banh) {
      const order = BOXES.map(b => b[0]);
      const fit = order.find(b => fits(hs(b)));
      if (fit) res[fit] = 1;
      else {
        const hd = hs('dai');
        if (!isNaN(hd)) {
          const full = Math.floor(hd + E); res.dai = full;
          const r = hd - full;
          if (r > E) { const f = r / hd; const lb = order.find(b => fits(hs(b) * f)) || 'dai'; res[lb] += 1; }
        }
      }
    }
    if (t.K) res.cay = Math.ceil(t.K / (caps.cay.K || 200) - E);
  }
  return res;
}
const LABEL_ORDER = ['tui', 'tuiK', 'dai', 'chung', 'nho', 'giay', 'cay']; // như sheet: thùng đại (đầy) trước, thùng lẻ sau
const packLabel = r => LABEL_ORDER.filter(k => r[k]).map(k => `${r[k]} ${NEED.find(x => x[0] === k)[1]}`).join(' + ');
function orderOf(cid) { return (S.day && S.day.r[cid]) || null; }
// ĐƠN THỨ 2 TRONG NGÀY của cùng 1 khách (VD 1 đơn thường + 1 đơn đi trong ngày): lưu ở ngay/<ngày>.r["<mã khách>~tn"],
// hiện thành 1 dòng riêng ngay dưới dòng của khách; thông tin khách lấy từ khách gốc
const XSUF = '~tn';
const baseId = k => String(k).split('~')[0];
const isExtra = k => String(k).includes('~');
function custOf(k) {
  const c = S.cust[k]; if (c || !isExtra(k)) return c;
  const b = S.cust[baseId(k)];
  return b ? Object.assign({}, b, { id: k, _base: b.id, _extra: true }) : undefined;
}
// mã khách gửi sang Kho / Giao hàng: đơn thêm gắn đuôi -TN để kết quả giao 2 đơn không đè nhau
const exportCrm = c => (c && c._extra ? ((c.crm || leadCode(c.name)) ? (c.crm || leadCode(c.name)) + '-TN' : '') : (c && c.crm) || '');
function statusOf(o) { if (!o) return 'NGHỈ'; if (o.hd) return o.hd; return qtyTotal(o.q) > 0 ? 'HOẠT ĐỘNG' : 'NGHỈ'; }
const hasOrder = o => !!o && statusOf(o) === 'HOẠT ĐỘNG';
/* ================================================================ TỰ CHUYỂN SANG WEB KHO → GIAO HÀNG */
// Đơn hàng ngày (đã chia tuyến) và tuyến kebab 123 được để sẵn ở "khoout/<ngày>" và "khoout/<ngày>-t123" (danh mục ở
// "khoout/index"). Tác vụ định kỳ mỗi giờ chép sang web Kho An Tâm (ghi đã chép vào "khoack/index"); web kho tự lập bảng
// Phân tuyến giao hàng rồi tự chuyển tiếp sang Giao hàng An Tâm.
// Trang gộp An Tâm (Đóng hàng + Kho + Giao hàng chung 1 kho dữ liệu): Kho / Giao hàng nhận ngay, đọc thẳng kết quả giao
const HOP = !!window.ANTAM_HOP;
const KHO_DELAY = HOP ? 2500 : 30000;
const khoTimers = {};
const khoId = (kind, d) => (kind === 't123' ? d + '-t123' : d);
function khoOutLater(kind, d) {
  if (!d || S.readOnly) return;
  const id = khoId(kind, d);
  clearTimeout(khoTimers[id]);
  khoTimers[id] = setTimeout(() => { delete khoTimers[id]; khoOut(kind, d).catch(e => toast('Gửi sang kho: ' + e.message, true)); }, KHO_DELAY);
  drawKho();
}
const tsvOf = rows => rows.map(r => r.map(x => String(x == null ? '' : x).replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n');
// NGƯỜI GIAO tuyến kebab 123 (t123/<ngày>.assign {t1|t2|chieu|t3: mã người giao | '' | null}); mặc định: người có tuyến
// kho tương ứng trong "tuyến thường chạy" (T1, T2 → kebab đêm / tuyến 1+2; chiều → kebab chiều; T3 → tuyến 3), như web Kho
const T1_LAB = { t1: 'T1', t2: 'T2', chieu: 'chiều', t3: 'T3' };
const T1_DRV_KEYS = { t1: ['t1', 'kebabdem', 'tuyen1+2'], t2: ['t2', 'kebabdem', 'tuyen1+2'], chieu: ['kebabchieu'], t3: ['t3', 'tuyen3'] };
function t1DriverFor(g, assign) {
  const a = assign || {};
  if (g in a && a[g] !== null && a[g] !== undefined) return [a[g], 'chọn'];
  const fx = ((S.cfg.t123 || {}).drv || {})[g];
  if (fx && (S.drivers || []).some(x => x.id === fx)) return [fx, 'cố định'];
  const flat = x => noAcc(x).toLowerCase().replace(/\s+/g, ''), keys = T1_DRV_KEYS[g] || [];
  const hit = (S.drivers || []).find(d => (d.routes || []).some(c => { const f = flat(c); return keys.some(k => (k.length <= 2 ? f === k : f.includes(k))); }));
  return [hit ? hit.id : '', 'tự'];
}
const t1DrvLabel = g => ((S.drivers || []).length ? driverName(t1DriverFor(g, S.t1.day && S.t1.day.assign)[0]) || 'chưa có người giao' : '');
function t1EditDrivers() {
  if (!need('nguoigiao')) return;
  const d = S.t1.date || S.date, a = (S.t1.day && S.t1.day.assign) || {}, drv = S.drivers || [], list = t1List();
  modal({
    title: 'Người giao tuyến kebab 123 · ' + vn(d), ok: 'Lưu', wide: true,
    body: `${drv.length ? '' : `<div class="callout" style="margin:0 0 10px;padding:10px 12px;border-radius:8px;background:var(--warn-soft)">Chưa có danh sách người giao – tạo ở <b>web Kho › Tài khoản giao hàng</b>.</div>`}
      <p class="hint" style="margin-top:0">Mặc định theo "tuyến thường chạy" của tài khoản người giao bên web Kho. Chọn người khác cho riêng ngày này rồi Lưu – tự chuyển sang Kho → Giao hàng An Tâm.
        Tuyến 1 và Tuyến 2 giao cho 2 người khác nhau thì bên kho tách thành 2 tuyến riêng.</p>
      <div class="tw"><table><thead><tr><th>Tuyến</th><th class="n">Khách giao</th><th>Người giao</th></tr></thead><tbody>
      ${T123_GROUPS.map(([g, name]) => { const auto = t1DriverFor(g, {})[0], cur = g in a && a[g] !== null && a[g] !== undefined ? (a[g] === '' ? '-' : a[g]) : '';
        return `<tr><td><b>${esc(name)}</b></td><td class="n">${fmt(t1Sum(list.filter(c => c.g === g)).n)}</td><td><select class="in" data-drv="${g}" style="min-width:220px">
          <option value="">${auto ? 'Tự: ' + esc(driverName(auto)) : '⚠ Chưa có người (tự)'}</option>
          ${drv.map(x => `<option value="${esc(x.id)}" ${cur === x.id ? 'selected' : ''}>${esc(x.name || x.nick)}${x.nick && x.name ? ' (' + esc(x.nick) + ')' : ''}</option>`).join('')}
          <option value="-" ${cur === '-' ? 'selected' : ''}>— Không giao ai —</option></select></td></tr>`; }).join('')}
      </tbody></table></div>`,
    onOk: async root => {
      const patch = {};
      $$('[data-drv]', root).forEach(sel => { const v = sel.value; patch[sel.dataset.drv] = v === '' ? null : v === '-' ? '' : v; });
      await mergeInto('t123/' + d, { assign: patch }, { date: d });
      if (S.t1.day && S.t1.date === d) S.t1.day.assign = Object.assign({}, S.t1.day.assign, patch);
      khoOutLater('t123', d); t1Draw();
      toast('Đã lưu người giao tuyến 123 – tự chuyển sang Kho và Giao hàng An Tâm'); return true;
    },
  });
}
// bảng tuyến kebab 123 theo mẫu "2-KHÁCH TUYẾN 123" mà web kho đọc được: cột A = T1 / T2 / chiều / T3
function t1KhoRows(dayR) {
  const lab = T1_LAB;
  const out = [['TUYẾN', 'HỖ TRỢ', 'CRM', 'TÊN KHÁCH HÀNG', 'SĐT', 'TÌNH TRẠNG'].concat(T123_P.map(([, l]) => l)).concat(['GHI CHÚ'])];
  for (const c of t1List()) {
    const o = (dayR || {})[c.id] || {};
    out.push([lab[c.g] || c.g, c.ht ? 'HỖ TRỢ' : '', c.crm, c.name, c.phone, t1Status(o)].concat(T123_P.map(([k]) => t1V(o, k) || '')).concat([[c.note, o.gc].filter(Boolean).join(' · ')]));
  }
  return out;
}
async function khoOut(kind, d) {
  const id = khoId(kind, d), snap = await S.db.doc((kind === 't123' ? 't123/' : 'ngay/') + d).get();
  const r = (snap.exists ? snap.data() || {} : {}).r || {};
  const rows = kind === 't123' ? t1KhoRows(r) : routingRows(r);
  const n = kind === 't123' ? live(r).filter(([, o]) => t1Status(o) === 'HOẠT ĐỘNG').length : rows.length - 1;
  const stamp = nowStr() + ' ' + rid('s'), at = nowStr();
  const title = kind === 't123' ? 'Tuyến kebab 123 (web Đóng hàng)' : 'Đơn hàng ngày (web Đóng hàng)';
  const assign = {}, assignG = {};
  if (kind === 't123') {
    const as = (snap.exists ? snap.data() || {} : {}).assign || {};
    for (const [g] of T123_GROUPS) { const [id2, src] = t1DriverFor(g, as); if (src === 'chọn' || id2) assignG[T1_LAB[g]] = id2; }
  } else {
    const as = (snap.exists ? snap.data() || {} : {}).assign || {};
    for (const x of dayOrders(r)) {
      const code = routeOf(x.o, custOf(x.cid) || x.c)[0]; if (!code || code in assign) continue;
      const [id, src] = driverFor(code, as);
      if (src === 'chọn' || id) assign[code] = id;
    }
  }
  await setDoc('khoout/' + id, { stamp, date: d, kind, title, tsv: tsvOf(rows), n, at, assign, assignG });
  const old = addDays(today(), -10), prev = (S.khoIdx || {}), patch = { [id]: { stamp, date: d, kind, n, at } };
  for (const [k, e] of Object.entries(prev)) if (e && e.date < old) { patch[k] = null; S.db.doc('khoout/' + k).delete().catch(() => {}); }
  await mergeInto('khoout/index', { s: patch }, { s: {} });
  S.khoIdx = Object.assign({}, prev, patch); drawKho();
}
function khoStatusHtml(id) {
  const e = (S.khoIdx || {})[id], ack = (S.khoAck || {})[id], hm = x => String(x || '').slice(11, 16);
  if (khoTimers[id]) return '<span class="kho-st wait">⏳ Đang gom thay đổi để gửi sang Giao hàng & Kho…</span>';
  if (!e) return '<span class="kho-st">🔗 Chưa gửi sang Giao hàng & Kho</span>';
  if (ack && ack === e.stamp) return `<span class="kho-st ok" title="Kho đã lập bảng phân tuyến, người giao thấy tuyến của mình">✓ Đã chuyển sang Giao hàng & Kho · ${fmt(e.n)} khách (bản ${hm(e.at)})</span>`;
  if (HOP) return `<span class="kho-st wait" title="Web Kho / Giao hàng đang mở sẽ nhận ngay; không ai mở thì nhận khi có người mở">📤 Đã gửi · bản ${hm(e.at)}, ${fmt(e.n)} khách – Kho & Giao hàng đang nhận (vài giây)</span>`;
  return `<span class="kho-st wait" title="Tác vụ tự động chạy mỗi giờ (phút thứ 7) chép thẳng sang web Giao hàng An Tâm và web Kho">📤 Chờ chuyển sang Giao hàng & Kho · bản ${hm(e.at)}, ${fmt(e.n)} khách – tự chuyển trong ≤ 1 giờ</span>`;
}
function drawKho() {
  $$('[data-kho]').forEach(el => { el.innerHTML = khoStatusHtml(el.dataset.kho); });
}
function khoBar(kind, d) {
  return `<span class="kho-bar"><span data-kho="${esc(khoId(kind, d))}">${khoStatusHtml(khoId(kind, d))}</span>
    <button class="btn sm ghost p-gui" data-kho-send="${kind}" title="Để sẵn bản mới nhất (kèm người giao) cho web Giao hàng và Kho ngay bây giờ">📤 Gửi ngay</button></span>`;
}
function bindKhoBar(d) {
  $$('[data-kho-send]').forEach(b => b.onclick = () => guard(async () => {
    const kind = b.dataset.khoSend, id = khoId(kind, d);
    clearTimeout(khoTimers[id]); delete khoTimers[id];
    await khoOut(kind, d); toast(HOP ? 'Đã gửi sang Giao hàng & Kho' : 'Đã để sẵn cho web Giao hàng & Kho – tác vụ tự động chép sang trong ≤ 1 giờ');
  }));
}
/* ================================================================ PHÂN TUYẾN GIAO HÀNG */
// Danh sách tuyến + quy tắc chia giống web Kho An Tâm › Phân tuyến giao hàng (mã tuyến trùng mã bên kho):
// mỗi tuyến ghi các quận / chành xe / từ khóa thuộc tuyến
const DEFAULT_ROUTES = [
  ['HM', 'Hóc Môn', 'hóc môn, củ chi'],
  ['TBTP', 'Tân Bình - Tân Phú', 'tân bình, tân phú'],
  ['BTBC', 'Bình Tân - Bình Chánh', 'bình tân, bình chánh'],
  ['TD', 'Thủ Đức', 'thủ đức, quận 2, quận 9'],
  ['BTH', 'Bình Thạnh', 'bình thạnh'],
  ['GV', 'Gò Vấp (tự book ship)', 'gò vấp'],
  ['BD', 'Bình Dương (khách book ship)', 'bình dương, thủ dầu một, dĩ an, thuận an, bến cát, tân uyên'],
  ['Q12', 'Quận 12', 'quận 12'],
  ['Q1PN', 'Q1 - Phú Nhuận - Q3 - Q8', 'quận 1, phú nhuận, quận 3, quận 8'],
  ['Qle', 'Tuyến các quận lẻ', 'quận 4, quận 5, quận 6, quận 7, quận 10, quận 11, nhà bè, cần giờ'],
  ['AS', 'Tỉnh - An Sương (bà Tám)', 'chành xe q12, bà tám, chành an sương'],
  ['BI', 'Tỉnh - tuyến Bi (kebab)', 'chành tân bình, chành gò vấp, chành tân phú, chành bình tân, chành bình thạnh, chành thủ đức, chành phú nhuận, chành xe q1, chành xe q5, chành xe q6, chành xe q10, chành xe q11'],
  ['Tship', 'Khách tự book ship', 'book ship cho khách, khách tự book ship'],
  ['ĐB 1', 'Khách QL + CK + Hẹn giờ', 'qua lấy'],
].map(([code, name, kw]) => ({ code, name, kw }));
const routes = () => (S.cfg.routes && S.cfg.routes.length ? S.cfg.routes : DEFAULT_ROUTES);
const routeIdx = code => { if (!code) return -1; const i = routes().findIndex(r => r.code === code); return i < 0 ? 998 : i; };
const routeLabel = code => { const r = routes().find(x => x.code === code); return r ? `${r.code} · ${r.name}` : code; };
// "Q5", "q.5", "Quận 5" đều thành "quan 5"; bỏ dấu, chữ thường
const normPlace = s => ' ' + noAcc(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\b(?:q|quan)\s*(\d{1,2})\b/g, 'quan $1').replace(/\s+/g, ' ').trim() + ' ';
// từ khóa khớp sớm nhất (khu vực) / muộn nhất (địa chỉ – quận thường ở cuối); trùng vị trí thì từ khóa dài hơn thắng
function matchRoute(text, fromEnd) {
  const hay = normPlace(text); if (!hay.trim()) return '';
  let best = null;
  for (const r of routes()) for (const k of String(r.kw || '').split(/[,;\n]/)) {
    const kw = normPlace(k); if (!kw.trim()) continue;
    const pos = fromEnd ? hay.lastIndexOf(kw) : hay.indexOf(kw); if (pos < 0) continue;
    if (!best || (fromEnd ? pos > best.pos : pos < best.pos) || (pos === best.pos && kw.length > best.len)) best = { pos, len: kw.length, code: r.code };
  }
  return best ? best.code : '';
}
let rtMemo = new Map(), rtMemoCfg = null;
function autoRouteOf(c) {
  if (rtMemoCfg !== S.cfg) { rtMemo = new Map(); rtMemoCfg = S.cfg; }
  const key = [c.q, c.name, c.note].join('\u0001'); if (rtMemo.has(key)) return rtMemo.get(key);
  let r = ['', ''], x;
  if ((x = matchRoute(c.q, false))) r = [x, 'khu vực']; else if ((x = matchRoute(c.name, true))) r = [x, 'địa chỉ']; else if ((x = matchRoute(c.note, true))) r = [x, 'ghi chú'];
  rtMemo.set(key, r); return r;
}
// tuyến của 1 đơn: chọn tay trong ngày → tuyến đã nhớ của khách → tự chia theo khu vực / địa chỉ / ghi chú
function routeOf(o, c) {
  if (o && o.rt) return [o.rt, 'chọn tay'];
  if (c && c.rt) return [c.rt, 'nhớ cho khách'];
  return c ? autoRouteOf(c) : ['', ''];
}
function rtSelect(o, c) {
  const [code, src] = routeOf(o, c), auto = c ? autoRouteOf(c)[0] : '', cur = (o && o.rt) || (c && c.rt) || '';
  const extra = cur && !routes().some(r => r.code === cur) ? `<option value="${esc(cur)}" selected>${esc(cur)}</option>` : '';
  return `<select class="in rt-sel${code ? '' : ' rt-none'}" data-k="rt" aria-label="Tuyến giao" ${can('tuyen') ? '' : 'disabled'} title="${code ? esc(routeLabel(code)) + ' – ' + src : 'Chưa khớp tuyến nào – chọn tuyến'}${can('tuyen') ? '' : ' (chưa được cấp quyền đổi tuyến)'}">
    <option value="">${auto ? esc(auto) + ' (tự)' : '⚠ chưa chia'}</option>${routes().map(r => `<option value="${esc(r.code)}" ${r.code === cur ? 'selected' : ''}>${esc(r.code)} – ${esc(r.name)}</option>`).join('')}${extra}</select>`;
}
// NGƯỜI GIAO từng tuyến: danh sách tài khoản người giao lấy từ web Kho (giaonv/list); mặc định người có tuyến đó trong
// "tuyến thường chạy" (giống web Kho), chọn tay lưu ở ngay/<ngày>.assign {mã tuyến: mã người giao | '' (không ai) | null (tự)}
const driverName = id => { const d = (S.drivers || []).find(x => x.id === id); return d ? d.name || d.nick : ''; };
function driverFor(code, assign) {
  const a = assign || {};
  if (code in a && a[code] !== null && a[code] !== undefined) return [a[code], 'chọn'];
  const fx = routes().find(r => String(r.code).toLowerCase() === String(code).toLowerCase());
  if (fx && fx.drv && (S.drivers || []).some(x => x.id === fx.drv)) return [fx.drv, 'cố định'];
  const d = (S.drivers || []).find(x => (x.routes || []).some(c => String(c).toLowerCase() === String(code).toLowerCase()));
  return [d ? d.id : '', 'tự'];
}
function editDrivers() {
  if (!need('nguoigiao')) return;
  const d = S.date, a = (S.day && S.day.assign) || {}, cnt = {};
  for (const { o, c, cid } of dayOrders(S.day ? S.day.r : {})) { const k = routeOf(o, custOf(cid) || c)[0]; if (k) cnt[k] = (cnt[k] || 0) + 1; }
  const codes = Object.keys(cnt).sort((x, y) => routeIdx(x) - routeIdx(y));
  const drv = S.drivers || [];
  const m = modal({
    title: 'Người giao từng tuyến · ' + vn(d), ok: 'Lưu', wide: true,
    body: `${drv.length ? '' : `<div class="callout" style="margin:0 0 10px;padding:10px 12px;border-radius:8px;background:var(--warn-soft)">Chưa có danh sách người giao. Tài khoản người giao tạo ở <b>web Kho › Tài khoản giao hàng</b>
        (ghi tuyến thường chạy); danh sách tự chuyển sang đây trong khoảng 1 giờ khi có người mở web Kho.</div>`}
      <p class="hint" style="margin-top:0">Mặc định: <b>người giao cố định</b> của tuyến (⚙ Quy tắc chia tuyến), chưa có thì người có tuyến đó trong "tuyến thường chạy". Chọn người khác cho riêng ngày này thì lưu lại;
        đơn tự chuyển sang Kho → Giao hàng An Tâm, mỗi người giao chỉ thấy tuyến của mình.</p>
      ${codes.length ? `<div class="tw"><table><thead><tr><th>Tuyến</th><th class="n">Đơn</th><th>Người giao</th></tr></thead><tbody>
        ${codes.map(code => { const auto = driverFor(code, {})[0], cur = code in a && a[code] !== null && a[code] !== undefined ? (a[code] === '' ? '-' : a[code]) : '';
          return `<tr><td><b>${esc(routeLabel(code))}</b></td><td class="n">${fmt(cnt[code])}</td><td><select class="in" data-drv="${esc(code)}" style="min-width:220px">
            <option value="">${auto ? (driverFor(code, {})[1] === 'cố định' ? 'Cố định: ' : 'Tự: ') + esc(driverName(auto)) : '⚠ Chưa có người (tự)'}</option>
            ${drv.map(x => `<option value="${esc(x.id)}" ${cur === x.id ? 'selected' : ''}>${esc(x.name || x.nick)}${x.nick && x.name ? ' (' + esc(x.nick) + ')' : ''}</option>`).join('')}
            <option value="-" ${cur === '-' ? 'selected' : ''}>— Không giao ai —</option></select></td></tr>`; }).join('')}
      </tbody></table></div>` : '<p class="muted">Ngày này chưa có đơn.</p>'}`,
    onOk: async root => {
      const patch = {};
      $$('[data-drv]', root).forEach(sel => { const v = sel.value; patch[sel.dataset.drv] = v === '' ? null : v === '-' ? '' : v; });
      if (!Object.keys(patch).length) return true;
      await mergeInto('ngay/' + d, { assign: patch }, { date: d });
      if (S.day && S.day.date === d) S.day.assign = Object.assign({}, S.day.assign, patch);
      khoOutLater('don', d); drawRtChips(); drawTable();
      toast('Đã lưu người giao – tự chuyển sang Kho và Giao hàng An Tâm'); return true;
    },
  });
  return m;
}
// số đơn từng tuyến trong ngày (nút bấm để lọc)
function rtChipsHtml() {
  const cnt = {}, cur = colF().rt || '';
  for (const { o, c, cid } of dayOrders(S.day ? S.day.r : {})) { const k = routeOf(o, custOf(cid) || c)[0] || '-'; cnt[k] = (cnt[k] || 0) + 1; }
  const chip = (k, label, n, title) => `<button class="rtchip${k === '-' ? ' none' : ''}${cur === k ? ' on' : ''}" data-rt="${esc(k)}" title="${esc(title)}">${esc(label)} <b>${n}</b></button>`;
  const keys = Object.keys(cnt).filter(k => k !== '-').sort((a, b) => routeIdx(a) - routeIdx(b) || a.localeCompare(b));
  const as = (S.day && S.day.assign) || {}, hasDrv = (S.drivers || []).length;
  const lab = k => { const n = driverName(driverFor(k, as)[0]); return hasDrv ? `${k} · ${n || '⚠ chưa có người'}` : k; };
  const allD = dayOrders(S.day ? S.day.r : {}), nTn = allD.filter(x => isTn(x.o)).length, tnCur = colF().tn || '';
  const tnChip = `<button class="rtchip tnchip${tnCur === 'co' ? ' on' : ''}" data-tnf="co" title="Lọc đơn đi trong ngày – báo cáo tính riêng">⚡ Đi trong ngày <b>${nTn}</b></button>`
    + `<button class="rtchip${tnCur === 'khong' ? ' on' : ''}" data-tnf="khong" title="Lọc đơn thường (đặt trước, không đi trong ngày) – báo cáo tính riêng">Đơn thường <b>${allD.length - nTn}</b></button>`;
  return `${tnChip}<span class="small muted">🚚 Chia tuyến:</span>${cnt['-'] ? chip('-', '⚠ Chưa chia', cnt['-'], 'Đơn chưa khớp tuyến nào – chọn ở cột Tuyến') : ''}${keys.map(k => chip(k, lab(k), cnt[k], routeLabel(k))).join('')}
    ${keys.length || cnt['-'] ? '' : '<span class="small muted">chưa có đơn</span>'}<button class="btn sm p-nguoigiao" id="rt-drv" title="Chọn nhân viên giao cho từng tuyến">👤 Người giao</button><button class="btn sm ghost p-quytac" id="rt-cfg" title="Sửa danh sách tuyến và quy tắc chia tự động">⚙ Quy tắc chia tuyến</button>`;
}
function drawRtChips() {
  const el = $('#d-rt'); if (!el) return;
  el.innerHTML = rtChipsHtml();
  $$('[data-rt]', el).forEach(b => b.onclick = () => { const f = colF(); f.rt = f.rt === b.dataset.rt ? '' : b.dataset.rt; store('filter', S.filter); shown = PAGE; drawTable(); });
  $$('[data-tnf]', el).forEach(b => b.onclick = () => { const f = colF(); f.tn = f.tn === b.dataset.tnf ? '' : b.dataset.tnf; store('filter', S.filter); shown = PAGE; drawTable(); });
  $('#rt-cfg', el).onclick = editRoutes; $('#rt-drv', el).onclick = editDrivers;
}
// danh sách người giao cho ô chọn "Người giao cố định"
const drvOpts = cur => `<option value="">— Không cố định —</option>${(S.drivers || []).map(x => `<option value="${esc(x.id)}" ${cur === x.id ? 'selected' : ''}>${esc(x.name || x.nick)}${x.nick && x.name ? ' (' + esc(x.nick) + ')' : ''}</option>`).join('')}${cur && !(S.drivers || []).some(x => x.id === cur) ? `<option value="${esc(cur)}" selected>(người giao đã xóa)</option>` : ''}`;
function editRoutes() {
  if (!need('quytac')) return;
  let list = routes().map(r => Object.assign({}, r));
  const m = modal({
    title: 'Tuyến giao hàng & quy tắc chia tự động', ok: 'Lưu', wide: true,
    body: `<p class="hint" style="margin-top:0">Mỗi đơn tự vào tuyến có từ khóa khớp với <b>Khu vực</b> của khách (không khớp thì xét địa chỉ trong tên khách, rồi ghi chú).
      Ghi các quận / chành xe / từ khóa cách nhau dấu phẩy, có dấu hay không dấu đều được, "Q5" = "quận 5". Chọn tay ở cột <b>Tuyến</b> của Đơn hàng ngày thì web nhớ cho khách đó.
      Nên để <b>mã tuyến giống web Kho</b> để khi chép sang Phân tuyến giao hàng của kho, đơn vào đúng tuyến.</p>
      <p class="hint" style="margin-top:0"><b>Người giao cố định</b>: chọn 1 lần, ngày nào đơn của tuyến cũng tự giao cho người này (không phải chọn lại mỗi ngày).
      Ngày nào cần đổi người thì bấm <b>👤 Người giao</b> chọn riêng cho ngày đó.</p>
      <div class="tw"><table><thead><tr><th>Mã</th><th>Tên tuyến</th><th>Khu vực / từ khóa thuộc tuyến</th><th>Người giao cố định</th><th></th></tr></thead><tbody id="rt-body"></tbody></table></div>
      <div class="t1fix" style="margin-top:10px"><b>Tuyến kebab 123 – người giao cố định</b><div class="row" style="margin-top:6px;gap:8px;flex-wrap:wrap">
        ${T123_GROUPS.map(([g, name]) => `<label class="field" style="min-width:180px">${esc(name || T1_LAB[g])}<select class="in" data-t1drv="${esc(g)}">${drvOpts(((S.cfg.t123 || {}).drv || {})[g])}</select></label>`).join('')}
      </div></div>
      <div class="row" style="margin-top:8px"><button class="btn sm" id="rt-add">+ Thêm tuyến</button><button class="btn sm" id="rt-def">Khôi phục mặc định</button><span class="grow"></span><span class="hint" id="rt-st"></span></div>`,
    onOk: async () => {
      read(); list = list.filter(r => r.code);
      if (!list.length) throw new Error('Cần ít nhất 1 tuyến');
      const dup = list.find((r, i) => list.findIndex(x => x.code.toLowerCase() === r.code.toLowerCase()) !== i); if (dup) throw new Error('Trùng mã tuyến ' + dup.code);
      S.cfg.routes = list; rtMemoCfg = null;
      const t1d = {}; $$('[data-t1drv]', m.root).forEach(sel => { if (sel.value) t1d[sel.dataset.t1drv] = sel.value; });
      S.cfg.t123 = Object.assign({}, S.cfg.t123 || {}, { drv: t1d });
      await setDoc('cfg/main', cfgDoc()); khoOutLater('don', S.date); if (S.t1 && S.t1.date) khoOutLater('t123', S.t1.date); toast('Đã lưu tuyến – các đơn được chia lại theo quy tắc mới'); render(); return true;
    },
  });
  const body = $('#rt-body', m.root);
  const read = () => $$('tr[data-i]', body).forEach(tr => { const r = list[+tr.dataset.i]; $$('input, select', tr).forEach(i => { r[i.dataset.k] = i.value.trim(); }); });
  const draw = () => {
    body.innerHTML = list.map((r, i) => `<tr data-i="${i}"><td><input class="in" data-k="code" value="${esc(r.code)}" style="width:96px"></td><td><input class="in" data-k="name" value="${esc(r.name)}" style="width:100%;min-width:170px"></td>
      <td><input class="in" data-k="kw" value="${esc(r.kw)}" style="width:100%;min-width:280px"></td>
      <td><select class="in" data-k="drv" style="min-width:170px">${drvOpts(r.drv)}</select></td><td><button class="btn sm ghost" data-del aria-label="Xóa tuyến">✕</button></td></tr>`).join('');
    $$('[data-del]', body).forEach(b => b.onclick = () => { read(); list.splice(+b.closest('tr').dataset.i, 1); draw(); });
    const none = dayOrders(S.day ? S.day.r : {}).filter(({ o, c, cid }) => !routeOf(o, custOf(cid) || c)[0]).length;
    $('#rt-st', m.root).textContent = `${list.length} tuyến · hôm nay ${none} đơn chưa khớp tuyến`;
  };
  $('#rt-add', m.root).onclick = () => { read(); list.push({ code: '', name: '', kw: '' }); draw(); $('tr:last-child input', body).focus(); };
  $('#rt-def', m.root).onclick = () => { list = DEFAULT_ROUTES.map(r => Object.assign({}, r)); draw(); };
  draw();
}
function dayOrders(dayR) {
  return live(dayR).filter(([cid, o]) => hasOrder(o)).map(([cid, o]) => ({ cid, o, c: custOf(cid) || { id: cid, name: (o.snap && o.snap.name) || '(khách đã xóa)', q: (o.snap && o.snap.q) || '' } }));
}
// 4 cột tích thanh toán (mỗi đơn 1 lựa chọn, lưu vào o.tt như cột TÌNH TRẠNG của sheet)
const PAYS = [['ctt', 'CTT', 'Chưa TT', 'Chưa thanh toán'], ['dtt', 'ĐTT', 'ĐÃ TT', 'Đã thanh toán'], ['ht', 'Hỗ trợ', 'HỖ TRỢ', 'Hỗ trợ'], ['tm', 'Tiền mặt', 'TIỀN MẶT', 'Tiền mặt']];
// ô chọn thanh toán (như ô Tình trạng): tô màu theo lựa chọn
function paySelect(tt) {
  const k = payKey(tt), extra = tt && !k ? `<option selected>${esc(tt)}</option>` : '';
  return `<select class="in pay-sel${k ? ' p-' + k + ' pay-on' : ''}" data-k="tt" aria-label="Thanh toán"><option value="">—</option>`
    + PAYS.map(([key, l, v, full]) => `<option value="${esc(v)}" ${key === k ? 'selected' : ''} title="${esc(full)}">${esc(l)}</option>`).join('') + extra + '</select>';
}
const payKey = tt => { const n = norm(tt); if (!n) return ''; const hit = PAYS.find(([, , v]) => norm(v) === n) || PAYS.find(([, l]) => norm(l) === n); return hit ? hit[0] : ''; };
// Báo cáo ngày như cuối sheet: TỔNG TÚI (đơn), BÁNH TUYẾN, TỔNG CÁI = (túi + bánh tuyến) × cái/túi, TACOS, KEBAB, BILL
// t1: khách Tuyến kebab 123 đang HOẠT ĐỘNG (t1AsOrders) – cộng vào túi / cái / bill / số đơn, không vào thanh toán
function dayReport(dayR, tuyen, t1 = []) {
  const list = dayOrders(dayR).concat(t1), tui = {}, cai = {}, t1q = new Set();
  let bill = 0;
  const pay = { ctt: 0, dtt: 0, ht: 0, tm: 0, none: 0 };
  for (const { o, c, t1: is1 } of list) {
    if (is1) Object.keys(o.q).forEach(pid => t1q.add(pid)); else { const pk = payKey(o.tt); pay[pk || 'none']++; }
    for (const [pid, n] of Object.entries(o.q || {})) if (num(n) > 0) tui[pid] = (tui[pid] || 0) + num(n);
    bill += o.bill != null && o.bill !== '' ? num(o.bill) : (c.bill == null ? 1 : num(c.bill));
  }
  let tacos = 0, kebab = 0;
  for (const p of S.cfg.products) {
    const n = ((tui[p.id] || 0) + num((tuyen || {})[p.id])) * perOf(p);
    cai[p.id] = n;
    const g = groupOf(p);
    if (['thuong', 'dacbiet', 'tuoi'].includes(g)) tacos += n; else if (g === 'kebab') kebab += n;
  }
  const tuyenTxt = S.cfg.products.filter(p => num((tuyen || {})[p.id]) > 0)
    .map(p => (perOf(p) > 1 ? `${fmt(tuyen[p.id])} túi ${prodLabel(p)} = ${fmt(num(tuyen[p.id]) * perOf(p))} cái` : `${fmt(tuyen[p.id])} cái ${prodLabel(p)}`)).join(' · ');
  return { tui, cai, tacos, kebab, bill, count: list.length, n1: t1.length, t1q, tuyenTxt, pay };
}
function dayTotals(dayR, t1 = []) {
  const need = { tui: 0, tuiK: 0, giay: 0, nho: 0, chung: 0, dai: 0, cay: 0 }, prod = {}, size = { 22: 0, 25: 0, 28: 0, 31: 0, K: 0 };
  const list = dayOrders(dayR).concat(t1);
  for (const { o, c } of list) {
    const p = packing(o.q, packOf(o, c));
    for (const k in need) need[k] += p[k];
    for (const [pid, n] of Object.entries(o.q || {})) if (num(n) > 0) prod[pid] = (prod[pid] || 0) + num(n);
    const st = sizeTotals(o.q); for (const k in size) size[k] += st[k];
  }
  return { need, prod, size, count: list.length };
}

/* ================================================================ khung trang */
function setView(v) {
  if (v !== 'don') document.body.classList.remove('tbl-max');
  S.view = v; store('view', v);
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  render(); window.scrollTo(0, 0);
}
$$('#tabs button').forEach(b => b.onclick = () => setView(b.dataset.v));
$('#me-btn').onclick = () => (S.acc || hasAcc() ? accMenu() : modal({
  title: 'Tên của bạn', ok: 'Lưu',
  body: `<label class="field">Tên ghi vào cột "Người tạo đơn" khi bạn nhập đơn trên máy này<input id="me-in" value="${esc(S.me)}" maxlength="60"></label>`,
  onOk: r => { S.me = $('#me-in', r).value.trim(); store('me', S.me); $('#me-name').textContent = S.me || 'Đặt tên'; return true; },
}));

/* ================================================================ THEO DÕI GIAO HÀNG
   Kết quả giao do người giao bấm ở trang Giao hàng An Tâm (kho/TP/giao/<ngày>) được tác vụ tự động chép sang đây mỗi 15 phút (4 tác vụ: phút :07, :22, :37, :52):
   giaokq/<ngày> {date, d: {mã khách (CRM): {status 'ok'|'fail', note, at, driver, route, name, photos, gps}}}, giaokq/index {s, at}.
   Ảnh giao hàng (photos 'a:<mã ảnh bên Giao>') được chép sang kho ảnh của trang này: giaoanh/<ngày> {m: {mã ảnh bên Giao: url ảnh ở đây}}.
   Ghép với đơn Đơn hàng ngày + Tuyến kebab 123 của ngày theo mã CRM (hoặc mã đầu tên khách). */
S.gh = { kq: {}, anh: {}, km: {}, subs: {}, t1: {}, idx: null, f: Object.assign({ st: '', rt: '', q: '' }, store('ghF') || {}) };
function ghWatch(d) {
  if (!S.db) return;
  if (!S.gh.subs.idx && !HOP) S.gh.subs.idx = S.db.doc('giaokq/index').onSnapshot(sn => { S.gh.idx = (sn.exists && sn.data()) || {}; if (S.view === 'gh') render(); }, () => {});
  // trang gộp: đọc thẳng kết quả giao của web Giao hàng (kho/TP/giao/<ngày>), ảnh cùng kho ảnh
  if (!S.gh.subs[d]) S.gh.subs[d] = S.db.doc((HOP ? 'kho/TP/giao/' : 'giaokq/') + d).onSnapshot(sn => { S.gh.kq[d] = ((sn.exists && sn.data()) || {}).d || {}; if (S.view === 'gh' && S.date === d) render(); }, () => { S.gh.kq[d] = {}; });
  // số km đầu ca / cuối ca người giao nhập trên web Giao hàng (kho/TP/km/<ngày> {d: {mã người giao: {start, end, startAt, endAt}}})
  if (HOP && !S.gh.subs['k' + d]) S.gh.subs['k' + d] = S.db.doc('kho/TP/km/' + d).onSnapshot(sn => { S.gh.km[d] = ((sn.exists && sn.data()) || {}).d || {}; if (S.view === 'gh' && S.date === d) render(); }, () => { S.gh.km[d] = {}; });
  if (!HOP && !S.gh.subs['a' + d]) S.gh.subs['a' + d] = S.db.doc('giaoanh/' + d).onSnapshot(sn => { S.gh.anh[d] = ((sn.exists && sn.data()) || {}).m || {}; if (S.view === 'gh' && S.date === d) render(); }, () => { S.gh.anh[d] = {}; });
  if (!(d in S.gh.t1)) { S.gh.t1[d] = null; S.db.doc('t123/' + d).get().then(sn => { S.gh.t1[d] = ((sn.exists && sn.data()) || {}); if (S.view === 'gh' && S.date === d) render(); }, () => { S.gh.t1[d] = {}; }); }
}
// danh sách điểm giao của ngày: [{grp, grpName, drv, crm, name, phone, k (kết quả giao)|null, src}]
function ghStops(d) {
  const kq = S.gh.kq[d] || {}, used = new Set(), out = [];
  const byKey = {}; for (const [k, v] of live(kq)) byKey[keyOf(k)] = [k, v];
  const take = (...codes) => { for (const c of codes) { const h = c && byKey[keyOf(c)]; if (h && !used.has(h[0])) { used.add(h[0]); return h[1]; } } return null; };
  if (S.day && S.day.date === d) {
    const as = S.day.assign || {};
    for (const { o, c } of dayOrders(S.day.r)) {
      const rt = routeOf(o, c)[0] || '';
      out.push({ grp: 'd:' + rt, grpName: rt ? routeLabel(rt) : '⚠ Chưa chia tuyến', ord: routeIdx(rt), drv: rt ? driverFor(rt, as)[0] : '', crm: c._extra ? exportCrm(c) : c.crm || leadCode(c.name), name: c.name, phone: c.phone || '', tn: isTn(o), q: o.q || {}, k: c._extra ? take(exportCrm(c)) : take(c.crm, leadCode(c.name)) });
    }
  }
  const t1 = S.gh.t1[d];
  if (t1 && t1.r) {
    for (const [cid, o] of live(t1.r)) {
      const c = S.t1.cust[cid]; if (!c || t1Status(o) !== 'HOẠT ĐỘNG') continue;
      const g = t1G(c);
      out.push({ grp: 't:' + g, grpName: 'Tuyến kebab 123 · ' + (T1_LAB[g] || g), ord: 500 + Object.keys(T1_LAB).indexOf(g), drv: t1DriverFor(g, t1.assign)[0], crm: c.crm || leadCode(c.name), name: c.name, phone: c.phone || '', t1o: o, k: take(c.crm, leadCode(c.name)) });
    }
  }
  // kết quả giao không khớp đơn nào trên web này (kho thêm tay, khách khác mã…)
  for (const [k, v] of live(kq)) if (!used.has(k)) out.push({ grp: 'x:' + (v.route || ''), grpName: 'Khác · ' + (v.route || 'không rõ tuyến'), ord: 900, drv: v.driver || '', crm: k, name: v.name || '', phone: '', k: v, other: true });
  return out;
}
const ghStatus = x => (x.k ? (x.k.status === 'ok' ? 'ok' : 'fail') : 'wait');
// trọng lượng (kg) và doanh thu (đ) 1 điểm giao: số lượng đơn × Kg / Giá bán của sản phẩm (Định mức & cài đặt); tuyến 123 theo giá Tuyến 123
// Bảng giá bán sỉ An Tâm (giá 1 đơn vị đặt hàng): tự nhận diện theo tên sản phẩm khi chưa nhập Giá bán / Kg.
// Bánh tortilla: giá 1 bịch 15 cái theo size (mọi loại cùng size); kebab: giá 1 cái (đơn đặt theo cái, đóng túi đen 50 cái);
// sốt: giá 1 kg; cây thịt: giá 1 cây (135.000đ/kg). [mẫu tên không dấu, giá, kg / đơn vị]
const BANG_GIA = [
  [/\bsot\b.*(sumu?rai|sumuria|samurai)/, 162000, 1], [/\bsot\b.*a?l?g[ei]rian/, 162000, 1], [/\bsot\b.*pho ?mai/, 178200, 1],
  [/\bsot\b.*mayo/, 162000, 1], [/\bsot\b.*toi/, 162000, 1],
  [/kebab.*than tre/, 4320, 0], [/kebab.*me ?den/, 2860, 0], [/kebab.*me ?trang/, 2860, 0], [/banh m[iy] kebab|kebab vang/, 2640, 0],
  [/cay thit.*\b5 ?kg/, 675000, 5], [/cay thit.*\b8 ?kg/, 1080000, 8], [/cay thit.*\b12 ?kg/, 1620000, 12], [/cay thit.*\b15 ?kg/, 2025000, 15], [/cay thit.*\b18 ?kg/, 2430000, 18],
];
const GIA_SIZE = { 22: 41250, 25: 49500, 28: 59400, 31: 66000 };
const KG_SIZE = { 22: 0.67, 25: 0.94, 31: 1.4 }; // kg / bịch 15 cái (size 28 chưa có)
function giaGoiY(p) {
  const n = norm(p && p.name);
  if (!n) return { gia: 0, kg: 0 };
  for (const [re, gia, kg] of BANG_GIA) if (re.test(n)) return { gia, kg };
  const m = /\b(22|25|28|31) ?cm\b/.exec(n);
  return m && !/kebab|sot|thit/.test(n) ? { gia: GIA_SIZE[m[1]], kg: KG_SIZE[m[1]] || 0 } : { gia: 0, kg: 0 };
}
const giaOf = p => num(p && p.gia) || giaGoiY(p).gia;
const kgOf = p => num(p && p.kg) || giaGoiY(p).kg;
function stopVal(x) {
  let kg = 0, dt = 0;
  if (x.t1o) {
    const pr = t1Price();
    for (const [k, , pid] of T123_P) { const v = t1V(x.t1o, k); if (!v) continue; dt += v * (num(pr[k]) || 0); kg += k === 'thit' ? v : v * (kgOf(prodById(pid) || {}) || 0); }
    return { kg, dt };
  }
  for (const [pid, n] of Object.entries(x.q || {})) { const v = num(n); if (v > 0) { const p = prodById(pid) || {}; kg += v * (kgOf(p) || 0); dt += v * (giaOf(p) || 0); } }
  return { kg, dt };
}
const kmHas = v => v !== '' && v != null;
const kmDiff = r => (r && kmHas(r.start) && kmHas(r.end) && num(r.end) >= num(r.start) ? num(r.end) - num(r.start) : null);
// tổng kết ca: mỗi người giao 1 dòng (điểm giao, km, kg, doanh thu – theo đơn và phần đã giao)
function shiftRows(all, d) {
  const km = S.gh.km[d] || {}, m = new Map();
  const blank = id => ({ id, name: id ? driverName(id) || 'Người giao ' + id : '⚠ Chưa chọn người giao', routes: new Set(), n: 0, ok: 0, kg: 0, kgOk: 0, dt: 0, dtOk: 0 });
  for (const x of all) {
    const id = x.drv || '', r = m.get(id) || blank(id);
    const v = stopVal(x), ok = ghStatus(x) === 'ok';
    r.routes.add(String(x.grpName || '').replace(/^Tuyến kebab 123 · /, '123 ')); r.n++; r.kg += v.kg; r.dt += v.dt;
    if (ok) { r.ok++; r.kgOk += v.kg; r.dtOk += v.dt; }
    m.set(id, r);
  }
  for (const id of Object.keys(km)) if (km[id] && !m.has(id)) m.set(id, blank(id));
  return [...m.values()].map(r => Object.assign(r, { km: km[r.id] || null, kmDi: kmDiff(km[r.id]) })).sort((a, b) => (!a.id) - (!b.id) || a.name.localeCompare(b.name, 'vi'));
}
const XANG_KM = 1100; // tiền xăng xe: đồng / km đi trong ca
const kgFmt = n => (n ? fmt(Math.round(n * 10) / 10) : '0');
const vnd = n => fmt(Math.round(n || 0));
function shiftTable(rows, printing) {
  const t = rows.reduce((a, r) => { ['n', 'ok', 'kg', 'kgOk', 'dt', 'dtOk'].forEach(k => { a[k] += r[k]; }); if (r.kmDi != null) a.km += r.kmDi; return a; }, { n: 0, ok: 0, kg: 0, kgOk: 0, dt: 0, dtOk: 0, km: 0 });
  const kmPh = ref => (HOP && /^[ad]:[A-Za-z0-9_-]{4,64}$/.test(String(ref || '')) ? String(ref) : '');
  const kmCell = (r, k) => (r.km && kmHas(r.km[k]) ? `${fmt(r.km[k])}${!printing && kmPh(r.km[k + 'Photo']) ? ` <button type="button" data-kmph="${esc(kmPh(r.km[k + 'Photo']))}" data-kmt="${esc(r.name + ' – km ' + (k === 'start' ? 'đầu' : 'cuối') + ' ca')}" title="Xem ảnh đồng hồ" style="border:0;background:none;padding:0;cursor:pointer;font:inherit">📷</button>` : ''}${!printing && r.km[k + 'At'] ? `<div class="muted small">lúc ${esc(String(r.km[k + 'At']).slice(11, 16))}</div>` : ''}` : '<span class="muted">—</span>');
  const kmDi = r => (r.kmDi != null ? fmt(r.kmDi) : r.km && kmHas(r.km.end) && kmHas(r.km.start) ? '<span style="color:var(--bad)">⚠ cuối nhỏ hơn đầu</span>' : '—');
  return `<table class="${printing ? 't1p' : ''}"><thead><tr><th>Người giao</th><th>Tuyến</th><th class="n">Điểm giao<br><small>đã giao / tổng</small></th><th class="n">Km đầu ca</th><th class="n">Km cuối ca</th><th class="n">Km đi</th><th class="n">Tiền xăng (đ)<br><small>${fmt(XANG_KM)}đ × km</small></th>
    <th class="n">Trọng lượng (kg)<br><small>theo đơn</small></th><th class="n">Kg đã giao</th><th class="n">Doanh thu (đ)<br><small>theo đơn</small></th><th class="n">Doanh thu đã giao (đ)</th></tr></thead><tbody>
    ${rows.map(r => `<tr><td><b>${esc(r.name)}</b></td><td class="small">${esc([...r.routes].join(', '))}</td><td class="n">${r.ok} / ${r.n}</td>
      <td class="n">${kmCell(r, 'start')}</td><td class="n">${kmCell(r, 'end')}</td><td class="n"><b>${kmDi(r)}</b></td><td class="n">${r.kmDi != null ? vnd(r.kmDi * XANG_KM) : '—'}</td>
      <td class="n">${kgFmt(r.kg)}</td><td class="n">${kgFmt(r.kgOk)}</td><td class="n">${vnd(r.dt)}</td><td class="n"><b>${vnd(r.dtOk)}</b></td></tr>`).join('')}
    <tr class="sum"><td colspan="2"><b>Tổng ca</b></td><td class="n"><b>${t.ok} / ${t.n}</b></td><td></td><td></td><td class="n"><b>${fmt(t.km)}</b></td><td class="n"><b>${vnd(t.km * XANG_KM)}</b></td><td class="n"><b>${kgFmt(t.kg)}</b></td><td class="n"><b>${kgFmt(t.kgOk)}</b></td><td class="n"><b>${vnd(t.dt)}</b></td><td class="n"><b>${vnd(t.dtOk)}</b></td></tr>
    </tbody></table>`;
}
const GH_ST = { ok: 'Đã giao', fail: 'Không giao được', wait: 'Chưa giao' };
function ghBar(n, ok, bad) { return `<div class="gh-bar" title="${ok}/${n} đã giao${bad ? ', ' + bad + ' không giao được' : ''}"><i class="ok" style="width:${n ? ok * 100 / n : 0}%"></i><i class="bad" style="width:${n ? bad * 100 / n : 0}%"></i></div>`; }
function ghGroups(list) {
  const m = new Map();
  for (const x of list) { if (!m.has(x.grp)) m.set(x.grp, { grp: x.grp, name: x.grpName, ord: x.ord, rows: [] }); m.get(x.grp).rows.push(x); }
  return [...m.values()].sort((a, b) => a.ord - b.ord || a.name.localeCompare(b.name, 'vi'));
}
// url ảnh đã chép sang trang này (theo mã ảnh bên Giao hàng)
// "a:<mã>": kho ảnh của trang (claude.ai); "d:<mã>": ảnh lưu trong dữ liệu chung kho/TP/anh/<mã> (bản Apps Script) – đọc 1 lần rồi giữ
const ghImg = {};
function ghRefUrl(r) {
  r = String(r || '');
  // bản Apps Script: ảnh cũ "a:<mã>" đã chép vào kho/TP/anh/c<mã>
  if (/^a:[0-9a-f]{32}$/.test(r) && !window.ANTAM_GAS) return '/_blob/' + r.slice(2);
  const m = /^a:[0-9a-f]{32}$/.test(r) ? [r, 'c' + r.slice(2)] : /^d:([A-Za-z0-9_-]{4,64})$/.exec(r);
  if (!m || !S.db) return '';
  if (!(r in ghImg)) {
    ghImg[r] = '';
    S.db.doc('kho/TP/anh/' + m[1]).get().then(sn => {
      const u = String(((sn.exists && sn.data()) || {}).data || '');
      ghImg[r] = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(u) ? u : null;
      // chưa có ảnh (đang chép về): thử lại sau 20 giây, tối đa 15 lần
      if (!ghImg[r]) { const n = (ghImg['#' + r] || 0) + 1; ghImg['#' + r] = n; if (n <= 15) setTimeout(() => { delete ghImg[r]; const a = document.activeElement; if (S.view === 'gh' && !document.querySelector('.modal') && !(a && a.id === 'g-q')) render(); }, 20000); }
      if (ghImg[r]) { clearTimeout(ghImg.t); ghImg.t = setTimeout(() => { if (S.view === 'gh' && !document.querySelector('.modal')) render(); }, 150); }
    }, () => { delete ghImg[r]; });
  }
  return ghImg[r] || '';
}
const ghPhotoUrls = (k, d) => (k.photos || []).map(r => (HOP ? ghRefUrl(r) : (S.gh.anh[d] || {})[String(r).replace(/^a:/, '')])).filter(u => typeof u === 'string' && /^(\/_blob\/|https:\/\/|data:image\/jpeg;base64,)/.test(u));
function ghPhotosHtml(x, d) {
  const k = x.k || {}, n = (k.photos || []).length; if (!n) return '';
  const us = ghPhotoUrls(k, d);
  return `<span class="gh-phs" data-ph="${esc(x.crm)}">${us.map((u, i) => `<img class="gh-ph" src="${esc(u)}" alt="Ảnh giao hàng ${i + 1}" loading="lazy">`).join('')}${us.length < n ? `<span class="muted small">📷 ${n - us.length} ảnh đang chép…</span>` : ''}</span>`;
}
function ghRowsHtml(rows, printing, d) {
  return rows.map((x, i) => { const st = ghStatus(x), k = x.k || {};
    return `<tr><td class="n">${i + 1}</td><td class="mono">${esc(x.crm || '')}</td><td>${esc(x.name)}${x.tn ? ' <span class="pill dp">⚡ trong ngày</span>' : ''}</td>${printing ? '' : `<td class="mono small">${esc(x.phone)}</td>`}
      <td><span class="gh-st ${st}">${GH_ST[st]}</span>${k.at ? ` <span class="small muted">${esc(String(k.at).slice(11, 16))}</span>` : ''}</td>
      <td class="small">${esc(k.note || '')}${printing ? ((k.photos || []).length ? ` <span class="muted">📷 ${k.photos.length} ảnh</span>` : '') : ghPhotosHtml(x, d)}</td>${printing ? '' : `<td class="small">${esc(x.k && x.k.driver ? driverName(x.k.driver) || '' : '')}</td>`}</tr>`; }).join('');
}
function viewTrack(main) {
  const d = S.date, f = S.gh.f;
  ghWatch(d);
  const all = ghStops(d), loading = !(d in S.gh.kq);
  const n = all.length, ok = all.filter(x => ghStatus(x) === 'ok').length, bad = all.filter(x => ghStatus(x) === 'fail').length;
  const qn = norm(f.q);
  const list = all.filter(x => (!f.st || ghStatus(x) === f.st) && (!f.rt || x.grp === f.rt) && (!qn || [x.crm, x.name, x.phone, (x.k || {}).note].some(v => norm(v).includes(qn))));
  const groups = ghGroups(list), allG = ghGroups(all), idx = S.gh.idx || {};
  main.innerHTML = `<div class="card" style="display:grid;gap:12px">
      <div class="daybar">
        <button class="btn sm" id="g-prev" aria-label="Ngày trước">◀</button>
        <input type="date" class="in" id="g-date" value="${d}" style="border:1px solid var(--line);border-radius:6px;padding:5px 8px;background:var(--input)">
        <button class="btn sm" id="g-next" aria-label="Ngày sau">▶</button><button class="btn sm" id="g-today">Hôm nay</button>
        <span class="date-big">${vn(d)}</span><span class="dow">${dow(d)}</span><span class="grow"></span>
        <button class="btn sm" id="g-print">🖨 In theo dõi giao hàng</button></div>
      <p class="hint" style="margin:0">${HOP ? 'Kết quả do người giao bấm <b>Đã giao / Không giao được</b> hiện ở đây <b>ngay lập tức</b> (trang tự hiện số mới, không cần tải lại). Bấm ảnh nhỏ để xem ảnh giao hàng lớn; vị trí lúc giao xem ở mục Giao hàng.'
        : `Kết quả do người giao bấm <b>Đã giao / Không giao được</b> trên trang Giao hàng An Tâm, tự chuyển sang đây <b>khoảng 15 phút một lần</b> (6h–23h; trang tự hiện số mới, không cần tải lại)
        ${idx.at ? `(lần cập nhật gần nhất: <b>${esc(String(idx.at).replace('T', ' ').slice(0, 16))}</b>)` : ''}. Bấm ảnh nhỏ để xem ảnh giao hàng lớn (ảnh chép sang cùng lúc với kết quả); vị trí lúc giao xem ở trang Giao hàng An Tâm.`}</p>
      <div class="gh-stats"><div><div class="v">${fmt(n)}</div><div class="k">Điểm giao (khách có đơn)</div></div>
        <div class="ok"><div class="v">${fmt(ok)}</div><div class="k">Đã giao</div></div><div class="bad"><div class="v">${fmt(bad)}</div><div class="k">Không giao được</div></div>
        <div class="wait"><div class="v">${fmt(n - ok - bad)}</div><div class="k">Chưa giao</div></div>
        <div><div class="v">${n ? Math.round(ok * 100 / n) : 0}%</div><div class="k">Hoàn thành</div></div></div>
      ${ghBar(n, ok, bad)}
      ${n || Object.keys(S.gh.km[d] || {}).length ? `<details class="shift" ${store('ghShift') === false ? '' : 'open'} id="g-shift"><summary><b>🚚 Tổng kết ca theo người giao</b> – km đi (người giao nhập km đầu / cuối ca trên web Giao hàng), tiền xăng, tổng trọng lượng và doanh thu</summary>
        <div class="tw" style="margin-top:8px">${shiftTable(shiftRows(all, d), false)}</div>
        <p class="hint" style="margin:6px 0 0">Kg và doanh thu = số lượng trên đơn × <b>Kg / đơn vị</b> và <b>Giá bán / đơn vị</b> của từng sản phẩm (mục Định mức &amp; cài đặt › Sản phẩm); tuyến kebab 123 theo giá Tuyến 123.
        "Đã giao" chỉ cộng các điểm người giao đã bấm Đã giao.${(S.cfg.products || []).some(p => giaOf(p)) ? '' : ' <b style="color:var(--bad)">Chưa nhập Kg / Giá bán cho sản phẩm nào – vào Định mức &amp; cài đặt để nhập.</b>'}</p></details>` : ''}
      <div class="row">
        <label class="field grow" style="min-width:200px">Tìm (CRM, tên khách, SĐT, ghi chú)<input id="g-q" value="${esc(f.q)}"></label>
        <label class="field">Trạng thái<select id="g-st"><option value="">Tất cả</option>${Object.entries(GH_ST).map(([k, l]) => `<option value="${k}" ${f.st === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="field">Tuyến<select id="g-rt"><option value="">Tất cả tuyến</option>${allG.map(g => `<option value="${esc(g.grp)}" ${f.rt === g.grp ? 'selected' : ''}>${esc(g.name)} (${g.rows.length})</option>`).join('')}</select></label>
      </div></div>
    <div id="g-list" style="display:grid;gap:12px;margin-top:12px">${loading ? '<div class="card empty"><div class="big">Đang tải kết quả giao…</div></div>'
      : !n ? '<div class="card empty"><div class="big">Ngày này chưa có đơn nào</div></div>'
      : groups.length ? groups.map(g => { const gn = g.rows.length, go = g.rows.filter(x => ghStatus(x) === 'ok').length, gb = g.rows.filter(x => ghStatus(x) === 'fail').length, drv = driverName(g.rows[0].drv);
        return `<section class="gh-grp"><div class="hd"><b>${esc(g.name)}</b>${drv ? `<span class="small">👤 ${esc(drv)}</span>` : ''}<span class="small"><b>${go}/${gn}</b> đã giao${gb ? ` · <span style="color:var(--bad)">${gb} không giao được</span>` : ''}</span>${ghBar(gn, go, gb)}</div>
          <div class="tw"><table><thead><tr><th class="n">STT</th><th>CRM</th><th>Khách hàng</th><th>SĐT</th><th>Trạng thái</th><th>Ghi chú giao</th><th>Người giao</th></tr></thead><tbody>${ghRowsHtml(g.rows, false, d)}</tbody></table></div></section>`; }).join('')
      : '<div class="card empty"><div class="big">Không có điểm giao nào khớp bộ lọc</div></div>'}</div>`;
  const go = v => { S.date = v; watchDay(v); render(); };
  const sh = $('#g-shift'); if (sh) sh.ontoggle = () => store('ghShift', sh.open);
  $('#g-prev').onclick = () => go(addDays(d, -1)); $('#g-next').onclick = () => go(addDays(d, 1)); $('#g-today').onclick = () => go(today());
  $('#g-date').onchange = e => { if (e.target.value) go(e.target.value); };
  const save = () => store('ghF', f);
  let t; $('#g-q').oninput = e => { clearTimeout(t); t = setTimeout(() => { f.q = e.target.value; save(); render(); const q = $('#g-q'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 250); };
  $('#g-st').onchange = e => { f.st = e.target.value; save(); render(); };
  $$('[data-kmph]', main).forEach(el => el.onclick = () => {
    const show = u => modal({ title: 'Ảnh đồng hồ – ' + el.dataset.kmt, wide: true, body: u ? `<div class="gh-big"><img src="${esc(u)}" alt="Ảnh đồng hồ km"></div>` : '<p class="hint">Chưa tải được ảnh – bấm lại sau vài giây.</p>' });
    const u = ghRefUrl(el.dataset.kmph); if (u) return show(u);
    let n = 0; const t = setInterval(() => { const v = ghRefUrl(el.dataset.kmph); if (v || ++n > 20) { clearInterval(t); show(v); } }, 250);
  });
  $$('[data-ph]', main).forEach(el => el.onclick = () => {
    const x = all.find(y => y.crm === el.dataset.ph); if (!x) return;
    const us = ghPhotoUrls(x.k || {}, d); if (!us.length) return;
    modal({ title: `Ảnh giao hàng – ${x.crm} ${x.name}`.slice(0, 120), wide: true,
      body: `<p class="hint" style="margin:0 0 8px">${GH_ST[ghStatus(x)]}${x.k && x.k.at ? ' lúc ' + esc(String(x.k.at).slice(11, 16)) + ' ngày ' + esc(vn(String(x.k.at).slice(0, 10))) : ''}${x.k && x.k.driver && driverName(x.k.driver) ? ' · ' + esc(driverName(x.k.driver)) : ''}${x.k && x.k.note ? ' · ' + esc(x.k.note) : ''}</p>
        <div class="gh-big">${us.map((u, i) => `<img src="${esc(u)}" alt="Ảnh giao hàng ${i + 1}">`).join('')}</div>` });
  });
  $('#g-rt').onchange = e => { f.rt = e.target.value; save(); render(); };
  $('#g-print').onclick = () => guard(() => {
    const note = [f.st ? 'Trạng thái: ' + GH_ST[f.st] : '', f.rt ? 'Tuyến: ' + (allG.find(g => g.grp === f.rt) || {}).name : '', f.q ? `Tìm "${f.q}"` : ''].filter(Boolean).join(' · ');
    const lo = list.filter(x => ghStatus(x) === 'ok').length, lb = list.filter(x => ghStatus(x) === 'fail').length;
    const shiftHtml = `<h4 class="pgh">TỔNG KẾT CA THEO NGƯỜI GIAO</h4>${shiftTable(shiftRows(all, d), true)}`;
    const body = `<h2 style="margin:0 0 4px">THEO DÕI GIAO HÀNG ${vn(d)}</h2><p style="margin:0 0 10px">${note ? esc(note) + ' · ' : ''}${list.length} điểm giao · ${lo} đã giao · ${lb} không giao được · ${list.length - lo - lb} chưa giao${idx.at ? ' · cập nhật ' + esc(String(idx.at).replace('T', ' ').slice(0, 16)) : ''}</p>` + shiftHtml
      + groups.map(g => { const gn = g.rows.length, gd = g.rows.filter(x => ghStatus(x) === 'ok').length, drv = driverName(g.rows[0].drv);
        return `<h4 class="pgh">${esc(g.name)}${drv ? ' · Người giao: ' + esc(drv) : ''} · ${gd}/${gn} đã giao</h4><table class="t1p"><thead><tr><th class="n">STT</th><th>CRM</th><th>Khách hàng</th><th>Trạng thái</th><th>Ghi chú giao</th></tr></thead><tbody>${ghRowsHtml(g.rows, true)}</tbody></table>`; }).join('');
    return directPrint(`Theo dõi giao hàng ${vn(d)}`, body, `theo-doi-giao-hang-${d}.html`, false);
  });
}

/* ================================================================ TÀI KHOẢN NHÂN VIÊN
   cfg/tk {a: {id: {user, name, role: 'ql' | 'dp' | 'nhap', active, salt, pw, at, by}|null}}. Chưa có tài khoản nào thì web dùng như cũ.
   Có tài khoản: ai mở web cũng phải đăng nhập bằng nick + mật khẩu (kể cả chủ trang); tên tài khoản ghi vào cột Người tạo đơn.
   ep: lúc bấm "Đăng xuất tất cả" – phiên đăng nhập trước lúc đó hết hiệu lực.
   Quyền Nhập liệu: Đơn hàng ngày, Tuyến 123, Định mức đóng hàng, Khách hàng (thêm / sửa / xóa), Thống kê, Định mức & cài đặt.
   Quyền Điều phối: thêm chia tuyến (cột Tuyến, quy tắc chia tuyến), chọn người giao, gửi ngay sang Giao hàng & Kho.
   Quyền Quản lý: thêm Định mức & cài đặt, Nhập từ sheet, Tài khoản, quy tắc chia tuyến, giá Tuyến 123, cập nhật từ MISA. */
// danh sách quyền (tích chọn riêng cho từng tài khoản); mục = tab có cùng mã
const PERMS = [
  ['Nhập liệu', [['don', 'Đơn hàng ngày – xem'], ['donNhap', 'Đơn hàng ngày – nhập / sửa đơn'], ['t123', 'Tuyến kebab 123 – xem'], ['t123Nhap', 'Tuyến kebab 123 – nhập / sửa đơn'],
    ['in', 'Định mức đóng hàng – xem & in'],
    ['khach', 'Khách hàng – thêm / sửa thông tin'], ['xoa', 'Khách hàng – xóa khách'], ['gh', 'Theo dõi giao hàng'], ['tk', 'Thống kê']]],
  ['Điều phối', [['tuyen', 'Đổi tuyến của đơn / khách'], ['quytac', 'Sửa quy tắc chia tuyến'], ['nguoigiao', 'Chọn người giao từng tuyến'], ['gui', 'Gửi ngay sang Giao hàng & Kho'],
    ['taixe', 'Tài khoản giao hàng (nick + PIN người giao)']]],
  ['Quản lý', [['misa', 'Cập nhật khách từ MISA'], ['gia', 'Sửa giá Tuyến 123'], ['nhap', 'Nhập từ sheet (Đơn hàng, Tuyến 123)'],
    ['cd', 'Định mức & cài đặt'], ['acc', 'Quản lý tài khoản & phân quyền']]],
];
const PERM_KEYS = PERMS.flatMap(([, l]) => l.map(x => x[0]));
const PERM_LAB = Object.fromEntries(PERMS.flatMap(([, l]) => l));
const VIEWS = ['don', 't123', 'in', 'khach', 'gh', 'taixe', 'tk', 'cd', 'nhap', 'acc'];
// Điều phối: chỉ xem đơn (không nhập / sửa số lượng), được chia tuyến, chọn người giao, gửi ngay
const PRESET = { nhap: ['don', 'donNhap', 't123', 't123Nhap', 'in', 'khach', 'xoa', 'gh', 'tk', 'cd'], dp: ['don', 't123', 'in', 'khach', 'gh', 'tk', 'tuyen', 'quytac', 'nguoigiao', 'gui', 'taixe'], ql: PERM_KEYS };
const PERM_V = 6; // bản 5: Nhập liệu chưa được xóa khách; bản 1: 'don' / 't123' gồm cả nhập đơn; bản 2: chưa có 'gh' (theo dõi giao hàng – cấp cho mọi người); bản 3: Nhập liệu chưa có 'cd'; bản 4: chưa có 'taixe'
document.head.insertAdjacentHTML('beforeend', `<style>${PERM_KEYS.map(k => `body.no-p-${k} .p-${k}`).join(',')} { display: none !important; }</style>`);
const SESSION_DAYS = 30;
const newSess = (id, pw) => ({ id, sig: pw.slice(0, 24), iat: Date.now(), exp: Date.now() + SESSION_DAYS * 864e5 });
// trang An Tâm trên Google (Apps Script): dùng tài khoản An Tâm (chủ trang chọn vai trò trong Đóng hàng), không đăng nhập nick riêng
const ACC = window.ANTAM_ACC || null;
const hasAcc = () => !!ACC || Object.values(S.tk).some(a => a && a.active !== false);
const authReady = () => !!ACC || S.tkLoaded;
const needLogin = () => hasAcc() && !S.acc;
const ROLES = [['nhap', 'Nhập liệu'], ['dp', 'Điều phối'], ['ql', 'Quản lý']];
const roleOf = a => (ROLES.some(r => r[0] === (a && a.role)) ? a.role : 'nhap');
const roleName = a => ROLES.find(r => r[0] === roleOf(a))[1];
const rolePill = a => `<span class="pill ${roleOf(a)}">${roleName(a)}${custom(a) ? ' · tùy chỉnh' : ''}</span>`;
// quyền của 1 tài khoản: danh sách tích riêng (perm), chưa có thì theo mẫu của vai trò
function permsOf(a) {
  if (!Array.isArray(a && a.perm)) return new Set(PRESET[roleOf(a)]);
  const p = new Set(a.perm.filter(k => PERM_KEYS.includes(k)));
  if ((a.pv || 1) < 2) { if (p.has('don')) p.add('donNhap'); if (p.has('t123')) p.add('t123Nhap'); }
  if ((a.pv || 1) < 3) p.add('gh');
  if ((a.pv || 1) < 4 && roleOf(a) === 'nhap') p.add('cd'); // Nhập liệu được sửa Định mức & cài đặt
  if ((a.pv || 1) < 6 && roleOf(a) === 'nhap') p.add('xoa'); // Nhập liệu được xóa khách
  if ((a.pv || 1) < 5 && roleOf(a) !== 'nhap') p.add('taixe'); // Tài khoản giao hàng chuyển từ web Kho sang (Điều phối, Quản lý)
  return p;
}
const custom = a => { const p = permsOf(a), d = new Set(PRESET[roleOf(a)]); return p.size !== d.size || [...p].some(k => !d.has(k)); };
function can(k) { if (!hasAcc()) return true; return !!S.acc && permsOf(S.acc).has(k); }
function need(k, what) { if (can(k)) return true; toast(`Tài khoản của bạn chưa được cấp quyền ${what || PERM_LAB[k]} – nhờ quản lý phân quyền.`, true); return false; }
const isQL = () => can('acc');
const normUser = v => noAcc(String(v || '')).toLowerCase().replace(/[^a-z0-9._-]/g, '');
const hex = buf => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
// mật khẩu băm PBKDF2 (dữ liệu trang ai được mời cũng đọc được – không lưu mật khẩu gốc)
async function pwHash(salt, pw) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(pw)), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 120000, hash: 'SHA-256' }, key, 256));
}
function applyAuth() {
  if (ACC) {
    S.acc = { id: 'g_' + ACC.name, user: ACC.name, name: ACC.label || ACC.name, role: ACC.lv === 'ql' ? 'ql' : ACC.lv === 'dp' ? 'dp' : 'nhap', active: true };
    S.me = S.acc.name; $('#me-name').textContent = S.me;
    if (S.loaded.cfg && S.loaded.cust) render();
    return;
  }
  const ss = store('tk'), a = ss && S.tk[ss.id];
  const ok = a && a.active !== false && a.pw && ss.sig === a.pw.slice(0, 24) && ss.exp > Date.now() && num(ss.iat) >= (S.tkEp || 0);
  if (ss && S.tkLoaded && !ok) { store('tk', null); if (S.acc) toast('Phiên đăng nhập đã hết hạn hoặc tài khoản đã đổi mật khẩu / bị khóa – hãy đăng nhập lại.', true); }
  S.acc = ok ? Object.assign({ id: ss.id }, a) : null;
  if (S.acc) S.me = S.acc.name || S.acc.user;
  $('#me-name').textContent = S.acc ? S.me : S.me || 'Đặt tên';
  if (S.loaded.cfg && S.loaded.cust) render();
}
function drawLogin(main) {
  const ex = $('#lg-form', main);
  if (ex) { // dữ liệu cập nhật trong lúc đang gõ: giữ nguyên ô đăng nhập (chỉ thêm nút của chủ trang khi biết là chủ trang)
    if (S.isOwner && !$('#lg-owner', ex)) { ex.insertAdjacentHTML('beforeend', '<button class="btn sm ghost" type="button" id="lg-owner">Chủ trang: đặt lại mật khẩu một tài khoản</button>'); $('#lg-owner', ex).onclick = ownerResetPw; }
    return;
  }
  main.innerHTML = `<form class="card login" id="lg-form" autocomplete="on">
      <h2>Đăng nhập Đóng hàng An Tâm</h2>
      <p class="hint" style="margin:0">Đăng nhập bằng nick và mật khẩu của bạn (do quản lý cấp).</p>
      <label class="field">Nick<input id="lg-user" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(store('lastUser') || '')}" required></label>
      <label class="field">Mật khẩu<input id="lg-pw" name="password" type="password" autocomplete="current-password" required></label>
      <button class="btn pri" type="submit">Đăng nhập</button>
      <p class="err" id="lg-err"></p>
      <p class="hint" style="margin:0">Quên mật khẩu: nhờ quản lý đặt lại ở mục Tài khoản.</p>
      ${S.isOwner ? '<button class="btn sm ghost" type="button" id="lg-owner">Chủ trang: đặt lại mật khẩu một tài khoản</button>' : ''}</form>`;
  const ow = $('#lg-owner'); if (ow) ow.onclick = ownerResetPw;
  const u = $('#lg-user'), pw = $('#lg-pw');
  (u.value ? pw : u).focus();
  $('#lg-form').onsubmit = async e => {
    e.preventDefault();
    const btn = $('#lg-form button[type=submit]'); btn.disabled = true; btn.textContent = 'Đang đăng nhập…';
    const name = normUser(u.value), hit = Object.entries(S.tk).find(([, a]) => a && a.active !== false && normUser(a.user) === name);
    const ok = hit && (await pwHash(hit[1].salt, pw.value)) === hit[1].pw;
    if (!ok) { await sleep(600); $('#lg-err').textContent = 'Sai nick hoặc mật khẩu'; btn.disabled = false; btn.textContent = 'Đăng nhập'; pw.select(); return; }
    store('tk', newSess(hit[0], hit[1].pw)); store('lastUser', hit[1].user);
    applyAuth(); toast('Xin chào ' + (hit[1].name || hit[1].user));
  };
}
// chủ trang quên mật khẩu (kể cả tài khoản quản lý): đặt mật khẩu mới cho 1 tài khoản rồi đăng nhập bằng mật khẩu đó
function ownerResetPw() {
  if (!S.isOwner) return;
  const list = Object.entries(S.tk).filter(([, a]) => a && a.active !== false);
  modal({
    title: 'Đặt lại mật khẩu (chủ trang)', ok: 'Đặt mật khẩu',
    body: `<div class="fgrid"><label class="field wide">Tài khoản<select id="or-id">${list.map(([id, a]) => `<option value="${esc(id)}">${esc(a.user)} – ${esc(a.name)} (${roleName(a)})</option>`).join('')}</select></label>
      <label class="field wide">Mật khẩu mới (ít nhất 4 ký tự)<input id="or-pw" type="text" autocomplete="new-password"></label></div>`,
    onOk: async r => {
      const id = $('#or-id', r).value, np = $('#or-pw', r).value, cur = S.tk[id];
      if (!cur) throw new Error('Chọn tài khoản');
      if (np.length < 4) throw new Error('Mật khẩu cần ít nhất 4 ký tự');
      const salt = rid('s'), pw = await pwHash(salt, np);
      await mergeInto('cfg/tk', { a: { [id]: Object.assign({}, cur, { salt, pw, at: nowStr(), by: 'chủ trang' }) } }, { a: {} });
      S.tk[id] = Object.assign({}, cur, { salt, pw }); toast(`Đã đặt mật khẩu mới cho ${cur.user} – đăng nhập lại bằng mật khẩu này`);
      const u = $('#lg-user'); if (u) u.value = cur.user; return true;
    },
  });
}
async function logoutAll() {
  if (!(await confirmBox('Đăng xuất tất cả tài khoản trên mọi máy? Mọi người (kể cả bạn) phải đăng nhập lại bằng nick và mật khẩu.', 'Đăng xuất tất cả', true))) return;
  await guard(async () => { const ep = Date.now(); await mergeInto('cfg/tk', { ep }, { a: {} }); S.tkEp = ep; toast('Đã đăng xuất tất cả tài khoản'); applyAuth(); });
}
function logout() { store('tk', null); S.acc = null; S.me = store('me') || ''; applyAuth(); render(); }
function accMenu() {
  if (ACC) { toast(`Đang dùng tài khoản An Tâm: ${ACC.label || ACC.name} · ${roleName(S.acc)} – đổi mật khẩu / quyền ở thanh phân hệ › Tài khoản đăng nhập.`); return; }
  const a = S.acc;
  const m = modal({
    title: a ? 'Tài khoản của bạn' : 'Chủ trang',
    body: a ? `<p style="margin:0 0 10px"><b>${esc(a.name || a.user)}</b> · ${esc(a.user)} · ${rolePill(a)}</p>
        <p class="hint" style="margin:0 0 12px">Tên này được ghi vào cột <b>Người tạo đơn</b>.</p>
        <div class="row"><button class="btn" id="am-pw">Đổi mật khẩu</button><button class="btn danger" id="am-out">Đăng xuất</button></div>`
      : `<p style="margin:0 0 10px">Bạn là <b>chủ trang</b> – dùng web không cần đăng nhập và quản lý được tài khoản.</p>
        <label class="field">Tên ghi vào cột "Người tạo đơn"<input id="me-in" value="${esc(S.me)}" maxlength="60"></label>
        <div class="row" style="margin-top:10px"><button class="btn" id="am-acc">Quản lý tài khoản</button></div>`,
    ok: a ? undefined : 'Lưu',
    onOk: a ? undefined : r => { S.me = $('#me-in', r).value.trim(); store('me', S.me); $('#me-name').textContent = S.me || 'Đặt tên'; return true; },
  });
  if (a) {
    $('#am-out', m.root).onclick = () => { m.close(); logout(); };
    $('#am-pw', m.root).onclick = () => { m.close(); changePw(); };
  } else $('#am-acc', m.root).onclick = () => { m.close(); setView('acc'); };
}
function changePw() {
  const a = S.acc; if (!a) return;
  modal({
    title: 'Đổi mật khẩu', ok: 'Đổi mật khẩu',
    body: `<div class="fgrid"><label class="field wide">Mật khẩu hiện tại<input id="cp-old" type="password" autocomplete="current-password"></label>
      <label class="field wide">Mật khẩu mới (ít nhất 4 ký tự)<input id="cp-new" type="password" autocomplete="new-password"></label></div>`,
    onOk: async r => {
      const cur = S.tk[a.id];
      if (!cur || (await pwHash(cur.salt, $('#cp-old', r).value)) !== cur.pw) throw new Error('Mật khẩu hiện tại không đúng');
      const np = $('#cp-new', r).value; if (np.length < 4) throw new Error('Mật khẩu mới cần ít nhất 4 ký tự');
      const salt = rid('s'), pw = await pwHash(salt, np);
      await mergeInto('cfg/tk', { a: { [a.id]: Object.assign({}, cur, { salt, pw, at: nowStr() }) } }, { a: {} });
      store('tk', newSess(a.id, pw));
      S.tk[a.id] = Object.assign({}, cur, { salt, pw }); applyAuth(); toast('Đã đổi mật khẩu'); return true;
    },
  });
}
/* ================================================================ TÀI KHOẢN GIAO HÀNG (chuyển từ web Kho sang)
   Trang chung An Tâm: Đóng hàng, Kho, Giao hàng dùng chung kho dữ liệu → tài khoản người giao vẫn ở config/settings {s: {drivers: {id: {nick, name, phone,
   routes, active, salt, pin}}}} (web Giao hàng đăng nhập bằng nick + PIN đọc ở đây; PIN băm SHA-256 "salt:pin" như web Kho), danh mục tuyến ở config/routes.
   Lưu xong ghi lại nvpub/list (danh sách người giao không có PIN) để chọn người giao từng tuyến. */
S.nv = { drv: null, routes: [], subs: false };
function nvSubscribe() {
  if (S.nv.subs || !HOP || !S.db) return; S.nv.subs = true;
  S.db.doc('config/settings').onSnapshot(sn => { S.nv.drv = (((sn.exists && sn.data()) || {}).s || {}).drivers || {}; if (S.view === 'taixe' && !$('.modal-back')) render(); }, () => { S.nv.drv = {}; });
  S.db.doc('config/routes').onSnapshot(sn => {
    const r = ((sn.exists && sn.data()) || {}).r || {};
    S.nv.routes = Object.values(r).filter(x => x && x.code).sort((a, b) => (a.sort || 0) - (b.sort || 0)).map(x => ({ code: String(x.code).replace(/\s+/g, ''), name: x.name || '' }));
    if (S.view === 'taixe' && !$('.modal-back')) render();
  }, () => {});
}
const nvNick = v => String(v || '').replace(/\s+/g, '').toLowerCase();
async function pinHash(salt, pin) { return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${pin}`))); }
const randHex = n => hex(crypto.getRandomValues(new Uint8Array(n)));
async function nvPublish(drv) { // danh sách người giao (không có PIN) cho mục chọn người giao từng tuyến
  const list = Object.entries(drv).filter(([, d]) => d).map(([id, d]) => ({ id, nick: d.nick || '', name: d.name || '', phone: d.phone || '', routes: d.routes || [], active: d.active !== false }));
  await S.db.doc('nvpub/list').set({ list, at: nowStr() });
}
function viewDrivers(main) {
  if (!HOP) { main.innerHTML = '<div class="card empty"><div class="big">Tài khoản giao hàng quản lý ở trang chung An Tâm</div></div>'; return; }
  nvSubscribe();
  if (!S.nv.drv) { main.innerHTML = '<div class="card empty"><div class="big">Đang tải tài khoản giao hàng…</div></div>'; return; }
  const rName = c => (S.nv.routes.find(r => r.code.toLowerCase() === String(c).toLowerCase()) || {}).name || '';
  const list = Object.entries(S.nv.drv).filter(([, d]) => d).map(([id, d]) => Object.assign({ id }, d))
    .sort((a, b) => (b.active !== false) - (a.active !== false) || String(a.nick).localeCompare(String(b.nick)));
  main.innerHTML = `<div class="card" style="display:grid;gap:12px">
      <div class="row"><h2 style="margin:0">Tài khoản giao hàng</h2><span class="grow"></span><button class="btn pri" id="nv-add">+ Thêm người giao hàng</button></div>
      <p class="hint" style="margin:0">Mỗi người giao có <b>1 nick + mã PIN</b>. Trên điện thoại: mở trang An Tâm → chọn <b>🚚 Giao hàng</b> → đăng nhập nick + PIN, thấy tuyến của mình
        từng ngày và bấm <b>Đã giao</b> / <b>Không giao được</b> kèm ảnh. Tuyến của mỗi người = <b>tuyến thường chạy</b> dưới đây; ngày nào đổi người thì chọn ở nút tuyến
        (Đơn hàng ngày / Tuyến kebab 123) hoặc cột Người giao ở Phân tuyến của web Kho.</p>
      <p class="hint" style="margin:0">Người giao cần được mời vào trang An Tâm bằng email ở nút <b>Share</b>, quyền <b>Contributor</b>.</p>
      ${list.length ? `<div class="tw"><table><thead><tr><th>Nick</th><th>Họ tên</th><th>SĐT</th><th>Tuyến thường chạy</th><th>Trạng thái</th><th></th></tr></thead><tbody>
        ${list.map(d => `<tr data-id="${esc(d.id)}" ${d.active === false ? 'style="opacity:.55"' : ''}><td class="mono"><b>${esc(d.nick)}</b></td><td>${esc(d.name)}</td><td>${esc(d.phone || '')}</td>
          <td>${(d.routes || []).length ? d.routes.map(c => `<span class="pill" title="${esc(rName(c))}">${esc(c)}</span>`).join(' ') : '<span class="small muted">— chọn theo ngày —</span>'}</td>
          <td>${d.active === false ? '<span class="pill off">Đã khóa</span>' : '<span class="pill ok">Đang dùng</span>'}</td>
          <td class="nowrap"><button class="btn sm" data-ed>Sửa</button> <button class="btn sm danger" data-del>Xóa</button></td></tr>`).join('')}</tbody></table></div>`
      : '<p class="muted">Chưa có tài khoản giao hàng nào. Bấm <b>+ Thêm người giao hàng</b>.</p>'}</div>`;
  $('#nv-add').onclick = () => editDriver(null);
  $$('tr[data-id]', main).forEach(tr => {
    const id = tr.dataset.id;
    $('[data-ed]', tr).onclick = () => editDriver(id);
    $('[data-del]', tr).onclick = async () => {
      const d = S.nv.drv[id];
      if (!(await confirmBox(`Xóa tài khoản giao hàng "${d.nick}" (${d.name})? Người này sẽ không đăng nhập được nữa; kết quả giao cũ vẫn giữ.`, 'Xóa', true))) return;
      if (await guard(async () => { await mergeInto('config/settings', { s: { drivers: { [id]: null } } }, { s: {} }); await nvPublish(Object.assign({}, S.nv.drv, { [id]: null })); return true; })) toast('Đã xóa tài khoản ' + d.nick);
    };
  });
}
function editDriver(id) {
  const old = id ? S.nv.drv[id] : null, x = Object.assign({ nick: '', name: '', phone: '', routes: [], active: true }, old || {});
  const sel = new Set((x.routes || []).map(c => String(c).toLowerCase()));
  const routes = S.nv.routes.slice(); (x.routes || []).forEach(c => { if (!routes.some(r => r.code.toLowerCase() === String(c).toLowerCase())) routes.push({ code: c, name: '' }); });
  modal({
    title: old ? 'Sửa tài khoản giao hàng ' + old.nick : 'Thêm người giao hàng', ok: '💾 Lưu', wide: true,
    body: `<div class="fgrid">
        <label class="field">Nick đăng nhập<input id="nv-nick" value="${esc(x.nick)}" autocapitalize="none" spellcheck="false" maxlength="30" placeholder="VD: cuong"></label>
        <label class="field">Họ tên<input id="nv-name" value="${esc(x.name)}" maxlength="60"></label>
        <label class="field">Số điện thoại<input id="nv-phone" value="${esc(x.phone || '')}" inputmode="tel" maxlength="20"></label>
        <label class="field">${old ? 'Mã PIN mới (4–8 số, để trống = giữ nguyên)' : 'Mã PIN (4–8 số)'}<input id="nv-pin" inputmode="numeric" autocomplete="off" maxlength="8"></label>
      </div>
      <div class="field" style="margin-top:10px">Tuyến thường chạy <span class="small muted">(không chọn = chọn người giao theo từng ngày)</span>
        <div class="row" style="flex-wrap:wrap;gap:6px 14px;margin-top:6px">${routes.length ? routes.map(r => `<label class="small" style="display:inline-flex;gap:5px;align-items:center"><input type="checkbox" data-rt="${esc(r.code)}"${sel.has(r.code.toLowerCase()) ? ' checked' : ''}> <b>${esc(r.code)}</b> ${esc(r.name)}</label>`).join('') : '<span class="muted small">Chưa có danh mục tuyến (web Kho › Tuyến / nơi nhận).</span>'}</div></div>
      <label class="small" style="display:inline-flex;gap:6px;align-items:center;margin-top:10px"><input type="checkbox" id="nv-on"${x.active !== false ? ' checked' : ''}> Đang dùng (bỏ tích = khóa, không đăng nhập được)</label>`,
    onOk: async r => {
      const nick = nvNick($('#nv-nick', r).value), pin = $('#nv-pin', r).value.trim(), did = id || rid('g');
      if (!/^[a-z0-9._-]{2,30}$/.test(nick)) throw new Error('Nick 2–30 ký tự, chỉ gồm chữ không dấu, số, dấu chấm, gạch');
      if (Object.entries(S.nv.drv).some(([k, d]) => d && k !== did && nvNick(d.nick) === nick)) throw new Error(`Nick ${nick} đã có người dùng`);
      if (pin && !/^\d{4,8}$/.test(pin)) throw new Error('Mã PIN gồm 4–8 chữ số');
      if (!pin && !(old && old.pin)) throw new Error('Cần đặt mã PIN cho tài khoản mới');
      const rec = { nick, name: $('#nv-name', r).value.trim() || nick, phone: $('#nv-phone', r).value.trim(), routes: $$('[data-rt]', r).filter(c => c.checked).map(c => c.dataset.rt),
        active: $('#nv-on', r).checked, salt: (old && old.salt) || '', pin: (old && old.pin) || '' };
      if (pin) { rec.salt = randHex(8); rec.pin = await pinHash(rec.salt, pin); }
      await mergeInto('config/settings', { s: { drivers: { [did]: rec } } }, { s: {} });
      await nvPublish(Object.assign({}, S.nv.drv, { [did]: rec }));
      toast(`Đã lưu tài khoản giao hàng ${nick}${pin ? ' (PIN mới)' : ''}`); return true;
    },
  });
}
if (HOP) $('#tab-taixe').hidden = false;

function viewAccounts(main) {
  if (!can('acc')) { main.innerHTML = '<div class="card empty"><div class="big">Chưa được cấp quyền quản lý tài khoản</div></div>'; return; }
  const list = Object.entries(S.tk).filter(([, a]) => a).map(([id, a]) => Object.assign({ id }, a))
    .sort((x, y) => (y.active !== false) - (x.active !== false) || ROLES.findIndex(r => r[0] === roleOf(y)) - ROLES.findIndex(r => r[0] === roleOf(x)) || String(x.name).localeCompare(String(y.name), 'vi'));
  const first = !hasAcc();
  main.innerHTML = `<div class="card" style="display:grid;gap:12px">
      <div class="row"><h2 style="margin:0">Tài khoản nhân viên nhập liệu</h2><span class="grow"></span>
        ${hasAcc() ? '<button class="btn" id="ac-out" title="Bắt mọi người đăng nhập lại">⏏ Đăng xuất tất cả</button>' : ''}
        ${first && !S.isOwner ? '' : '<button class="btn pri" id="ac-add">+ Thêm tài khoản</button>'}</div>
      <p class="hint" style="margin:0">Mỗi nhân viên 1 tài khoản (nick + mật khẩu). Khi đã có tài khoản, ai mở web cũng phải <b>đăng nhập</b>
        bằng nick và mật khẩu (kể cả chủ trang); tên tài khoản tự ghi vào cột <b>Người tạo đơn</b>.
        Bấm <b>Sửa</b> để <b>phân quyền</b> cho từng tài khoản: chọn mẫu (Nhập liệu / Điều phối / Quản lý) rồi tích thêm hoặc bỏ từng quyền.
        Mục nào, nút nào không được cấp quyền thì tài khoản đó không thấy.</p>
      <p class="hint" style="margin:0">Nhân viên vẫn cần được chủ trang mời vào trang (nút <b>Share</b>, mời bằng email, quyền <b>Contributor</b> – nhập liệu được, không sửa được code trang (menu Share không có Contributor thì chọn Editor)) mới mở được web;
        tài khoản ở đây để biết ai nhập và giới hạn chức năng.</p>
      ${first && !S.isOwner ? '<p class="muted">Chưa có tài khoản nào – chủ trang mở web để tạo tài khoản đầu tiên.</p>' : ''}
      ${list.length ? `<div class="tw"><table><thead><tr><th>Họ tên</th><th>Nick</th><th>Vai trò</th><th>Quyền được cấp</th><th>Trạng thái</th><th>Cập nhật</th><th></th></tr></thead><tbody>
        ${list.map(a => `<tr data-id="${esc(a.id)}" ${a.active === false ? 'style="opacity:.55"' : ''}><td><b>${esc(a.name)}</b>${S.acc && S.acc.id === a.id ? ' <span class="small muted">(bạn)</span>' : ''}</td>
          <td class="mono">${esc(a.user)}</td><td>${rolePill(a)}</td><td class="perm-list">${roleOf(a) === 'ql' && !custom(a) ? 'Tất cả' : [...permsOf(a)].map(k => esc(PERM_LAB[k])).join(' · ') || '<span class="muted">(chưa có quyền nào)</span>'}</td>
          <td>${a.active === false ? '<span class="pill off">Đã khóa</span>' : 'Đang dùng'}</td><td class="small muted">${esc(a.at || '')}</td>
          <td class="nowrap"><button class="btn sm" data-ed>Sửa</button> <button class="btn sm danger" data-del>Xóa</button></td></tr>`).join('')}</tbody></table></div>`
      : first && !S.isOwner ? '' : '<p class="muted">Chưa có tài khoản nào. Bấm <b>+ Thêm tài khoản</b> – nên tạo 1 tài khoản Quản lý trước.</p>'}</div>`;
  const add = $('#ac-add'); if (add) add.onclick = () => editAccount(null);
  const out = $('#ac-out'); if (out) out.onclick = logoutAll;
  $$('tr[data-id]', main).forEach(tr => {
    const id = tr.dataset.id;
    $('[data-ed]', tr).onclick = () => editAccount(id);
    $('[data-del]', tr).onclick = async () => {
      const a = S.tk[id];
      if (S.acc && S.acc.id === id) return toast('Không xóa được tài khoản đang đăng nhập', true);
      if (!(await confirmBox(`Xóa tài khoản "${a.user}" (${a.name})? Người này sẽ không đăng nhập được nữa; đơn đã nhập vẫn giữ tên người tạo.`, 'Xóa', true))) return;
      await guard(async () => { await mergeInto('cfg/tk', { a: { [id]: null } }, { a: {} }); delete S.tk[id]; toast('Đã xóa tài khoản'); render(); });
    };
  });
}
function editAccount(id) {
  const a = id ? Object.assign({}, S.tk[id]) : { user: '', name: '', role: hasAcc() ? 'nhap' : 'ql', active: true };
  const m = modal({
    title: id ? 'Sửa tài khoản ' + a.user : 'Thêm tài khoản nhân viên', ok: 'Lưu',
    body: `<div class="fgrid">
      <label class="field">Họ tên (ghi vào cột Người tạo đơn)<input id="ea-name" value="${esc(a.name || '')}" maxlength="60"></label>
      <label class="field">Nick (không dấu, viết liền)<input id="ea-user" placeholder="VD lan.nh" value="${esc(a.user || '')}" autocapitalize="none" spellcheck="false" maxlength="40"></label>
      <label class="field">${id ? 'Mật khẩu mới (để trống = giữ mật khẩu cũ)' : 'Mật khẩu (ít nhất 4 ký tự)'}<input id="ea-pw" type="text" autocomplete="new-password" maxlength="60"></label>
      <label class="field">Vai trò (mẫu quyền)<select id="ea-role">${ROLES.map(([k, l]) => `<option value="${k}" ${roleOf(a) === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="field">Trạng thái<select id="ea-act"><option value="1">Đang dùng</option><option value="" ${a.active === false ? 'selected' : ''}>Khóa (không đăng nhập được)</option></select></label>
    </div>
    <div style="margin-top:12px"><b>Phân quyền</b> <span class="small muted" id="ea-pst"></span>
      <div class="perm-grid">${PERMS.map(([g, l]) => `<fieldset><legend>${g}</legend>${l.map(([k, t]) => `<label class="chk"><input type="checkbox" data-perm="${k}" ${permsOf(a).has(k) ? 'checked' : ''}> ${esc(t)}</label>`).join('')}</fieldset>`).join('')}</div></div>`,
    onOk: async r => {
      const v = k => $(k, r).value.trim();
      const user = normUser(v('#ea-user')), name = v('#ea-name'), pwIn = $('#ea-pw', r).value, role = v('#ea-role'), active = !!v('#ea-act');
      const perm = $$('[data-perm]', r).filter(i => i.checked).map(i => i.dataset.perm);
      if (!name) throw new Error('Cần nhập họ tên');
      if (user.length < 2) throw new Error('Nick cần ít nhất 2 ký tự (chữ không dấu, số, dấu chấm, gạch)');
      if (Object.entries(S.tk).some(([k, x]) => x && k !== id && normUser(x.user) === user)) throw new Error('Nick "' + user + '" đã có');
      if (!id && pwIn.length < 4) throw new Error('Mật khẩu cần ít nhất 4 ký tự');
      if (id && pwIn && pwIn.length < 4) throw new Error('Mật khẩu cần ít nhất 4 ký tự');
      if (S.acc && S.acc.id === id && (!perm.includes('acc') || !active)) throw new Error('Không tự bỏ quyền quản lý tài khoản hoặc tự khóa tài khoản đang đăng nhập');
      if (!perm.some(k => VIEWS.includes(k))) throw new Error('Cần cấp ít nhất 1 mục để tài khoản vào được web (VD Đơn hàng ngày)');
      if (perm.includes('donNhap') && !perm.includes('don')) perm.push('don');
      if (perm.includes('t123Nhap') && !perm.includes('t123')) perm.push('t123');
      const rec = Object.assign({}, a, { user, name, role, perm, pv: PERM_V, active, at: nowStr(), by: S.me || '' });
      if (pwIn) { rec.salt = rid('s'); rec.pw = await pwHash(rec.salt, pwIn); }
      const nid = id || rid('u');
      await mergeInto('cfg/tk', { a: { [nid]: rec } }, { a: {} });
      S.tk[nid] = rec;
      if (S.acc && S.acc.id === nid && pwIn) store('tk', newSess(nid, rec.pw));
      toast(id ? 'Đã lưu tài khoản & phân quyền ' + user : !Object.keys(S.tk).filter(k => k !== nid).length ? `Đã tạo tài khoản đầu tiên ${user} – từ giờ mọi người (kể cả bạn) đăng nhập bằng nick và mật khẩu` : `Đã tạo tài khoản ${user} – gửi nick và mật khẩu cho ${name}`);
      applyAuth(); return true;
    },
  });
  const r = m.root, boxes = () => $$('[data-perm]', r);
  const st = () => { const d = new Set(PRESET[$('#ea-role', r).value]), on = boxes().filter(i => i.checked).map(i => i.dataset.perm);
    $('#ea-pst', r).textContent = on.length === d.size && on.every(k => d.has(k)) ? '(đúng mẫu ' + ROLES.find(x => x[0] === $('#ea-role', r).value)[1] + ')' : '(đã chỉnh riêng)'; };
  $('#ea-role', r).onchange = () => { const d = new Set(PRESET[$('#ea-role', r).value]); boxes().forEach(i => { i.checked = d.has(i.dataset.perm); }); st(); };
  boxes().forEach(i => i.onchange = st); st();
}
function render() {
  const main = $('#main');
  if (!S.loaded.cfg || !S.loaded.cust) return;
  if (!authReady()) { main.innerHTML = '<div class="card empty"><div class="big">Đang kiểm tra tài khoản…</div></div>'; return; }
  document.body.classList.toggle('locked', needLogin());
  PERM_KEYS.forEach(k => document.body.classList.toggle('no-p-' + k, !needLogin() && !can(k)));
  if (ACC) { document.body.classList.add('no-p-acc'); if (S.view === 'acc') S.view = 'don'; } // tài khoản quản lý ở An Tâm
  if (needLogin()) return drawLogin(main);
  if (!can(S.view)) {
    const v = VIEWS.find(can);
    if (!v) { main.innerHTML = '<div class="card empty"><div class="big">Tài khoản của bạn chưa được cấp quyền mục nào</div><p class="hint">Nhờ quản lý phân quyền ở mục Tài khoản.</p></div>'; return; }
    S.view = v; store('view', v);
  }
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === S.view));
  const views = { don: viewDay, t123: viewT123, in: viewPrint, khach: viewCust, gh: viewTrack, taixe: viewDrivers, tk: viewStats, nhap: viewImport, cd: viewSettings, acc: viewAccounts };
  (views[S.view] || viewDay)(main);
  $$('[data-goto]', main).forEach(b => b.onclick = () => setView(b.dataset.goto));
}
const custList = () => Object.values(S.cust).sort((a, b) => (a.s || 0) - (b.s || 0) || String(a.name).localeCompare(String(b.name), 'vi'));
const areas = () => { const seen = []; for (const c of custList()) if (c.q && !seen.includes(c.q)) seen.push(c.q); return seen; };
const prodById = id => S.cfg.products.find(p => p.id === id);
// tên cột: tên ngắn đã đặt, hoặc tên mặc định theo sheet (tên ngắn kiểu cũ được thay bằng tên rõ hơn)
const prodShort = p => (p.short && !OLD_SHORT.has(p.short) ? p.short : SHORT[String(p.name).replace(/\s+/g, ' ').trim()] || p.short || p.name);
// tên đầy đủ dễ đọc (bản in, chi tiết): "Tươi 22 cm", "Kebab mè đen", "Bánh 25 cm than tre"
const prodLabel = p => { const sh = prodShort(p), g = GROUPS[groupOf(p)]; return norm(sh).startsWith(norm(g.pre)) || !g.pre ? sh : g.pre + sh; };
// số cái trong 1 túi (sheet: TỔNG CÁI = túi × 15 với bánh tacos; kebab tính theo cái)
const perOf = p => (p.per != null && p.per !== '' ? num(p.per) : ['thuong', 'dacbiet', 'tuoi'].includes(groupOf(p)) ? 15 : 1);
// các nhóm liền nhau của danh sách cột: [{g, list}]
function groupRuns(ps) { const runs = []; for (const p of ps) { const g = groupOf(p); if (!runs.length || runs[runs.length - 1].g !== g) runs.push({ g, list: [] }); runs[runs.length - 1].list.push(p); } return runs; }
const emptyCust = () => `<div class="card empty"><div class="big">Chưa có danh sách khách hàng</div>
  <p class="hint">Lấy dữ liệu từ Google Sheet "ĐỊNH MỨC ĐÓNG HÀNG": mở sheet ngày (VD 16/10), bấm Ctrl+A rồi Ctrl+C, vào mục <b>Nhập từ Google Sheet</b> và bấm Ctrl+V.</p>
  <button class="btn pri" data-goto="nhap">Nhập từ Google Sheet</button></div>`;

/* ================================================================ ĐƠN HÀNG NGÀY */
const PAGE = 200;
let shown = PAGE;
// dòng tóm tắt luôn hiện (khi báo cáo đang ẩn)
const miniHtml = rep => `<div class="mini" id="d-mini" ${S.repOpen ? 'hidden' : ''}>
  <span><b data-r="tacos">${fmt(rep.tacos)}</b> TACOS</span><span><b data-r="kebab">${fmt(rep.kebab)}</b> KEBAB</span>
  <span><b data-r="bill">${fmt(rep.bill)}</b> BILL</span><span><b data-r="count">${fmt(rep.count)}</b> đơn</span>
  ${PAYS.map(([k, l]) => `<span class="pchip p-${k}">${esc(l)} <b data-r="pay:${k}">${fmt(rep.pay[k])}</b></span>`).join('')}</div>`;
S.repOpen = store('repOpen') === true;
S.tnMode = store('tnMode') === true;
function setRepOpen(v) {
  S.repOpen = v; store('repOpen', v);
  const w = $('#d-rep-wrap'), m = $('#d-mini'), b = $('#d-rep-t');
  if (w) w.hidden = !v; if (m) m.hidden = v;
  if (b) { b.textContent = '📊 Báo cáo ' + (v ? '▴' : '▾'); b.classList.toggle('pri', v); b.setAttribute('aria-expanded', v); }
  if (v && document.body.classList.contains('tbl-max')) setMax(false);
}
// mở to bảng nhập liệu: ẩn menu trên và báo cáo, bảng cao gần hết màn hình
function setMax(v) {
  document.body.classList.toggle('tbl-max', v);
  const b = $('#d-max'); if (b) b.textContent = v ? '⤡ Thu nhỏ' : '⛶ Mở to bảng';
  if (v && S.repOpen) setRepOpen(false);
  const t = $('#orders'); if (t) fixStickyTops(t);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('tbl-max') && !$('.modal-back')) setMax(false); });
// sản phẩm hiện trên bảng báo cáo: đúng các cột của bảng đơn bên dưới (cột ẩn tay + tự ẩn cột chưa có đơn),
// thêm sản phẩm đã nhập BÁNH TUYẾN (trừ cột ẩn tay); tổng TACOS / KEBAB vẫn tính đủ mọi sản phẩm
function repProducts(tuyen, extra) {
  const H = hideSet('hideDon'), vis = new Set(visibleProducts().map(p => p.id));
  return S.cfg.products.filter(p => p.show !== false && !H.has('p:' + p.id) && (vis.has(p.id) || num((tuyen || {})[p.id]) > 0 || (extra && extra.has(p.id))));
}
// Báo cáo ngày theo tuyến đang lọc (chip tuyến / cột Tuyến): chỉ tính đơn của tuyến đó, không cộng BÁNH TUYẾN của cả ngày
const repRt = () => [colF().rt || '', colF().tn || ''].join('|').replace(/^\|$/, '');
function repDayR() {
  const r = S.day ? S.day.r : {}, rt = colF().rt || '', tn = colF().tn || '';
  if (repSrc() === 't123') return {};
  if (!rt && !tn) return r;
  return Object.fromEntries(dayOrders(r).filter(x => {
    if (tn && (tn === 'co') !== isTn(x.o)) return false;
    if (!rt) return true;
    const k = routeOf(x.o, x.c)[0]; return rt === '-' ? !k : k === rt;
  }).map(x => [x.cid, x.o]));
}
// Báo cáo gồm (S.filter.src): '' = Đơn hàng ngày + Tuyến kebab 123 · 'don' = chỉ Đơn hàng ngày · 't123' = chỉ Tuyến kebab 123.
// Lọc tuyến / loại đơn của Đơn hàng ngày thì báo cáo chỉ tính các đơn đó (không cộng tuyến 123)
const repSrc = () => S.filter.src || '';
const t1Today = () => t1AsOrders(S.t1.day && S.t1.date === S.date ? S.t1.day : null, S.t1.cust);
const repT1 = () => (repSrc() === 't123' || (!repSrc() && !repRt()) ? t1Today() : []);
const repSig = () => repRt() + '#' + repSrc();
const repTuyen = () => (repRt() || repSrc() === 't123' ? {} : S.day && S.day.tuyen);
const repPart = () => (repRt() || repSrc() === 't123' ? { tuyen: false } : {});
function repFltHtml() {
  const rt = colF().rt || '', tn = colF().tn || '', src = repSrc(), on = !!(rt || tn || src);
  const parts = src === 't123' ? ['<b>🥙 Tuyến kebab 123</b>'] : [src === 'don' ? '<b>📦 Đơn hàng ngày</b> (không gồm Tuyến 123)' : '',
    tn ? `<b>${tn === 'co' ? '⚡ đơn đi trong ngày' : 'đơn thường (không đi trong ngày)'}</b>` : '', rt ? `tuyến <b>${esc(rt === '-' ? 'Chưa chia tuyến' : routeLabel(rt))}</b>` : ''].filter(Boolean);
  const sub = src === 't123' ? ' – chỉ khách tuyến 123 đang hoạt động' : rt || tn ? ` – chỉ các đơn này (không cộng Tuyến 123${S.day && Object.values(S.day.tuyen || {}).some(v => num(v) > 0) ? ' và bánh tuyến của cả ngày' : ''})` : '';
  return `<div class="repflt" id="d-repflt" ${on ? '' : 'hidden'}>📍 Báo cáo đang tính theo ${parts.join(' · ')}${sub}.
    <button class="btn sm" id="d-repflt-x">✕ Bỏ lọc – xem cả ngày</button></div>`;
}
// chip chọn báo cáo gồm những đơn nào (số = đơn Đơn hàng ngày / khách Tuyến 123 đang hoạt động)
function srcChipsHtml() {
  const s = repSrc(), n0 = dayOrders(S.day ? S.day.r : {}).length, ok1 = !!(S.t1.day && S.t1.date === S.date), n1 = ok1 ? t1Today().length : '…';
  const b = (k, l, n, t) => `<button class="rtchip${s === k ? ' on' : ''}" data-src="${k}" title="${t}">${l} <b>${n}</b></button>`;
  return `<span class="small muted">📊 Báo cáo gồm:</span>${b('', 'Tất cả', ok1 ? n0 + n1 : n0 + ' + …', 'Đơn hàng ngày + Tuyến kebab 123')}${b('don', '📦 Đơn hàng ngày', n0, 'Chỉ tính Đơn hàng ngày')}${b('t123', '🥙 Tuyến 123', n1, 'Chỉ tính khách Tuyến kebab 123 đang hoạt động')}`;
}
function drawSrcChips() {
  const el = $('#d-src'); if (!el) return;
  el.innerHTML = srcChipsHtml();
  $$('[data-src]', el).forEach(b => b.onclick = () => { S.filter.src = b.dataset.src; store('filter', S.filter); drawSrcChips(); refreshRep(); });
}
function refreshRep() {
  const w = $('#d-rep-wrap'), r = repDayR(), t1 = repT1();
  S.repRtShown = repSig();
  if (w) { w.innerHTML = reportHtml(dayReport(r, repTuyen(), t1), dayTotals(r, t1).need, repTuyen(), true, repPart()); bindReport(); }
  const m = $('#d-mini'); if (m) m.outerHTML = miniHtml(dayReport(r, repTuyen(), t1));
  const f = $('#d-repflt'); if (f) { f.outerHTML = repFltHtml(); bindRepFlt(); }
}
function bindRepFlt() {
  const x = $('#d-repflt-x'); if (x) x.onclick = () => { colF().rt = ''; colF().tn = ''; S.filter.src = ''; store('filter', S.filter); shown = PAGE; drawSrcChips(); drawTable(); refreshRep(); };
}
// tên các cột đang ẩn (ghi chú trên bản in)
function hiddenDonText() {
  return [...hideSet('hideDon')].map(k => { if (!k.startsWith('p:')) return (DON_COLS.find(c => c[0] === k) || [, k])[1]; const p = S.cfg.products.find(x => x.id === k.slice(2)); return p ? prodLabel(p) : ''; }).filter(Boolean).join(', ');
}
function reportHtml(rep, need, tuyen, editable, part = {}) {
  const runs = groupRuns(repProducts(tuyen, rep.t1q)), on = k => part[k] !== false;
  const cells = (fn) => runs.map(r => r.list.map((p, i) => `<td class="pc g-${r.g}${i ? '' : ' gstart'}">${fn(p)}</td>`).join('')).join('');
  const nz = (v, key) => `<span data-r="${key}" class="${v ? '' : 'zero'}">${fmt(v)}</span>`;
  return `<div class="rep" id="d-report">${on('big') ? `
    <div class="rep-big">
      <div class="hot"><div class="v" data-r="tacos">${fmt(rep.tacos)}</div><div class="k">TACOS · tổng cái bánh các size</div></div>
      <div class="hot"><div class="v" data-r="kebab">${fmt(rep.kebab)}</div><div class="k">KEBAB · tổng cái (gồm mè, than tre)</div></div>
      <div><div class="v" data-r="bill">${fmt(rep.bill)}</div><div class="k">BILL</div></div>
      <div><div class="v" data-r="count">${fmt(rep.count)}</div><div class="k">ĐƠN HOẠT ĐỘNG${rep.n1 ? ` · gồm <span data-r="n1">${fmt(rep.n1)}</span> khách tuyến 123` : ''}</div></div>
    </div>
    <div class="paychips">${PAYS.map(([k, l, , full]) => `<span class="pchip p-${k}" title="${esc(full)}">${esc(l)} <b data-r="pay:${k}">${fmt(rep.pay[k])}</b></span>`).join('')}
      <span class="pchip p-none" title="Đơn chưa chọn thanh toán">Chưa chọn <b data-r="pay:none">${fmt(rep.pay.none)}</b></span>${rep.n1 ? `<span class="pchip p-none" title="Khách tuyến 123 không chọn thanh toán ở đây">🥙 Tuyến 123 <b data-r="n1">${fmt(rep.n1)}</b></span>` : ''}</div>` : ''}${on('rept') ? `
    <div class="tw"><table class="orders rept"><thead>
      <tr><th class="stick rl" rowspan="2"></th>${runs.map(r => `<th class="gh g-${r.g} gstart" colspan="${r.list.length}">${esc(GROUPS[r.g].name)}</th>`).join('')}</tr>
      <tr>${runs.map(r => r.list.map((p, i) => `<th class="p g-${r.g}${i ? '' : ' gstart'}" title="${esc(p.name)} · ${perOf(p)} cái/túi">${esc(prodShort(p))}</th>`).join('')).join('')}</tr></thead><tbody>
      ${on('tuyen') ? `<tr class="r-tuyen"><td class="stick rl" title="Bánh mang theo tuyến – cộng vào Tổng cái, không vào Tổng túi">BÁNH TUYẾN</td>${cells(p => editable
        ? `<input class="q ${num((tuyen || {})[p.id]) > 0 ? 'has' : ''}" data-tuyen="${esc(p.id)}" inputmode="decimal" value="${num((tuyen || {})[p.id]) || ''}" aria-label="Bánh tuyến ${esc(prodLabel(p))}">`
        : nz(num((tuyen || {})[p.id]), 'tuyen:' + p.id))}</tr>` : ''}
      <tr class="r-tui"><td class="stick rl">TỔNG TÚI</td>${cells(p => nz(rep.tui[p.id] || 0, 'tui:' + p.id))}</tr>
      <tr class="r-cai"><td class="stick rl">TỔNG CÁI</td>${cells(p => nz(rep.cai[p.id] || 0, 'cai:' + p.id))}</tr>
    </tbody></table></div>
    ${on('tuyen') ? `<p class="hint" data-r="tuyenTxt">${rep.tuyenTxt ? 'Bánh tuyến: ' + esc(rep.tuyenTxt) : 'Bánh tuyến: chưa nhập. Nhập số túi ở dòng BÁNH TUYẾN (được cộng vào Tổng cái).'}</p>` : ''}` : ''}${on('need') ? `
    <div><h4>Tổng cần chuẩn bị (bao bì)</h4><div class="need">${NEED.map(([k, n]) => `<div class="box"><div class="k">${esc(n)}</div><div class="v" data-r="need:${k}">${fmt(need[k])}</div></div>`).join('')}</div></div>` : ''}
  </div>`;
}
function needHtml(t) {
  return `<div class="need">${[['Số đơn', t.count, '']].concat(SIZES.map(s => [`Bánh ${s} cm`, t.size[s], ''])).concat([['Kebab', t.size.K, '']])
    .concat(NEED.map(([k, n]) => [n, t.need[k], 'box'])).map(([k, v, cl]) => `<div class="${cl}"><div class="k">${esc(k)}</div><div class="v">${fmt(v)}</div></div>`).join('')}</div>`;
}
function visibleProducts() {
  const ps = S.cfg.products.filter(p => p.show !== false);
  const H = hideSet('hideDon'), out = visibleAuto(ps);
  return out.filter(p => !H.has('p:' + p.id));
}
function visibleAuto(ps) {
  if (S.filter.allCols) return ps;
  const used = new Set(); for (const [, o] of live(S.day && S.day.r)) for (const [pid, n] of Object.entries(o.q || {})) if (num(n) > 0) used.add(pid);
  const base = ps.filter(p => used.has(p.id) || ['22cm', '25cm', '28cm', '31cm', 'banhmikebab'].includes(p.id));
  return base.length ? base : ps.slice(0, 5);
}
function viewDay(main) {
  if (!Object.keys(S.cust).length) { main.innerHTML = emptyCust(); return; }
  const d = S.date, f = S.filter;
  const rr = repDayR(), t1 = repT1(), tot = dayTotals(rr, t1);
  S.repRtShown = repSig();
  main.innerHTML = `
    <div class="card" id="d-head" style="display:grid;gap:12px">
      <div class="daybar">
        <button class="btn sm" id="d-prev" aria-label="Ngày trước">◀</button>
        <input type="date" class="in" id="d-date" value="${d}" style="border:1px solid var(--line);border-radius:6px;padding:5px 8px;background:var(--input)">
        <button class="btn sm" id="d-next" aria-label="Ngày sau">▶</button>
        <button class="btn sm" id="d-today">Hôm nay</button>
        <span class="date-big">${vn(d)}</span><span class="dow">${dow(d)}</span>
        <span class="grow"></span>
        <button class="btn sm${S.repOpen ? ' pri' : ''}" id="d-rep-t" aria-expanded="${S.repOpen}">📊 Báo cáo ${S.repOpen ? '▴' : '▾'}</button>
        <button class="btn sm" id="d-max">${document.body.classList.contains('tbl-max') ? '⤡ Thu nhỏ' : '⛶ Mở to bảng'}</button>
        <button class="btn sm" id="d-rp" title="In báo cáo tất cả hoặc theo bộ lọc đang chọn">🖨 In báo cáo</button>
        <button class="btn sm" id="d-print">Xem định mức đóng hàng</button>
      </div>
      <div class="rtchips" id="d-src">${srcChipsHtml()}</div>
      ${miniHtml(dayReport(rr, repTuyen(), t1))}
      ${repFltHtml()}
      <div class="rtchips" id="d-rt"></div>
      ${khoBar('don', d)}
      ${can('donNhap') ? '' : '<p class="ro-note">👁 Chế độ xem – tài khoản của bạn không nhập / sửa đơn' + (can('tuyen') ? ' (vẫn đổi tuyến, chọn người giao được)' : '') + '.</p>'}
      <div id="d-rep-wrap" ${S.repOpen ? '' : 'hidden'}>${reportHtml(dayReport(rr, repTuyen(), t1), tot.need, repTuyen(), true, repPart())}</div>
    </div>
    <div class="row srch-row">
      <label class="field grow" style="min-width:200px">Tìm khách (tên, CRM, SĐT, địa chỉ) – tìm trong tất cả khách để thêm đơn<input id="f-q" value="${esc(f.q)}" placeholder="VD: K1326 hoặc Wallace"></label>
    </div>
    <div class="row">
      <label class="field">Khu vực<select id="f-area"><option value="">Tất cả khu vực</option>${areas().map(a => `<option ${a === f.area ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select></label>
      <div class="field">Xếp theo<div class="seg" id="f-by"><button data-b="tuyen" class="${(f.by || 'tuyen') === 'tuyen' ? 'on' : ''}">Tuyến</button><button data-b="area" class="${f.by === 'area' ? 'on' : ''}">Khu vực</button></div></div>
      <div class="field">Hiện<div class="seg" id="f-mode"><button data-m="co" class="${f.mode === 'co' ? 'on' : ''}">Khách có đơn</button><button data-m="all" class="${f.mode === 'all' ? 'on' : ''}">Tất cả khách</button></div></div>
      <button class="btn" id="f-cols" title="Chọn cột muốn hiện / ẩn trên bảng">👁 Ẩn / hiện cột${hideSet('hideDon').size ? ` (ẩn ${hideSet('hideDon').size})` : ''}</button>
      <button class="btn p-donNhap${S.tnMode ? ' pri' : ''}" id="d-tnmode" title="Bật khi nhập các đơn phát sinh đi trong ngày: đơn mới gõ số lượng tự được đánh dấu ⚡">⚡ Nhập đơn đi trong ngày: ${S.tnMode ? 'BẬT' : 'tắt'}</button>
      <button class="btn p-khach" id="d-add">+ Khách mới</button>
    </div>
    <div id="d-table"></div>`;
  $('#d-prev').onclick = () => { shown = PAGE; watchDay(addDays(d, -1)); render(); };
  $('#d-next').onclick = () => { shown = PAGE; watchDay(addDays(d, 1)); render(); };
  $('#d-today').onclick = () => { shown = PAGE; watchDay(today()); render(); };
  $('#d-date').onchange = e => { if (e.target.value) { shown = PAGE; watchDay(e.target.value); render(); } };
  $('#d-print').onclick = () => setView('in');
  $('#d-rp').onclick = () => dayPrint(d); bindKhoBar(d);
  $('#d-rep-t').onclick = () => setRepOpen(!S.repOpen);
  $('#d-max').onclick = () => setMax(!document.body.classList.contains('tbl-max'));
  bindReport(); bindRepFlt(); drawSrcChips();
  $('#d-add').onclick = () => editCustomer(null);
  $('#d-tnmode').onclick = () => { S.tnMode = !S.tnMode; store('tnMode', S.tnMode); toast(S.tnMode ? 'Đang nhập đơn đi trong ngày – đơn mới gõ số lượng tự đánh dấu ⚡' : 'Đã tắt nhập đơn đi trong ngày'); render(); };
  const saveF = () => store('filter', S.filter);
  let qt; $('#f-q').oninput = e => { clearTimeout(qt); qt = setTimeout(() => { S.filter.q = e.target.value; saveF(); shown = PAGE; drawTable(); }, 220); };
  $('#f-area').onchange = e => { S.filter.area = e.target.value; saveF(); shown = PAGE; drawTable(); };
  $$('#f-by button').forEach(b => b.onclick = () => { S.filter.by = b.dataset.b; saveF(); $$('#f-by button').forEach(x => x.classList.toggle('on', x === b)); drawTable(); });
  $$('#f-mode button').forEach(b => b.onclick = () => { S.filter.mode = b.dataset.m; saveF(); shown = PAGE; render(); });
  $('#f-cols').onclick = donColChooser;
  drawTable();
}
// tô phần chữ khớp từ khóa (gõ không dấu vẫn khớp chữ có dấu)
function hl(text, q) {
  const t = String(text == null ? '' : text), qn = norm(q);
  if (!qn || !t) return esc(t);
  let n = '', map = [];
  for (let i = 0; i < t.length; i++) { const c = noAcc(t[i]).toLowerCase().replace(/\s/, ' '); for (const ch of c) { n += ch; map.push(i); } }
  const digits = qn.replace(/\D/g, '');
  const spans = [];
  let at = n.indexOf(qn);
  while (qn && at >= 0) { spans.push([map[at], map[at + qn.length - 1] + 1]); at = n.indexOf(qn, at + qn.length); }
  if (!spans.length && digits.length >= 3 && /^[\d\s.]+$/.test(qn)) { // SĐT gõ liền số: "0814189" khớp "0814.189.289"
    const d = t.replace(/\D/g, ''), k = d.indexOf(digits);
    if (k >= 0) { let c = 0, a = -1, b = -1; for (let i = 0; i < t.length; i++) if (/\d/.test(t[i])) { if (c === k) a = i; if (c === k + digits.length - 1) b = i + 1; c++; } if (a >= 0 && b > a) spans.push([a, b]); }
  }
  if (!spans.length) return esc(t);
  let out = '', last = 0;
  for (const [a, b] of spans) { if (a < last) continue; out += esc(t.slice(last, a)) + '<mark>' + esc(t.slice(a, b)) + '</mark>'; last = b; }
  return out + esc(t.slice(last));
}
function matchCust(c, qn) {
  if (!qn) return true;
  return [c.name, c.crm, c.phone, c.note, c.q].some(x => norm(x).includes(qn)) || keyOf(c.phone).includes(qn.replace(/\D/g, '') || '§');
}
// Lọc theo cột (dòng lọc dưới tiêu đề bảng): {crm, st, pay, pk, pack, p: {mã sp: 'co' | 'trong'}}
const colF = () => (S.filter.cols = Object.assign({ p: {} }, S.filter.cols || {}));
const colFCount = () => { const f = colF(); return ['crm', 'st', 'tn', 'pay', 'rt', 'pk', 'pack'].filter(k => f[k]).length + Object.values(f.p || {}).filter(Boolean).length; };
function packKind(o, c) {
  const r = packing((o || {}).q, packOf(o, c)), out = [];
  if (r.tui || r.tuiK) out.push('tui'); if (r.giay || r.nho || r.chung || r.dai) out.push('thung'); if (r.cay) out.push('cay');
  return out.length ? out : ['none'];
}
function passCols(c) {
  const f = colF(), o = orderOf(c.id) || {};
  if (f.crm && (f.crm === 'co') !== !!c.crm) return false;
  if (f.st && statusOf(o) !== f.st) return false;
  if (f.tn && (f.tn === 'co') !== isTn(o)) return false;
  if (f.pay && (f.pay === 'none' ? !!payKey(o.tt) : payKey(o.tt) !== f.pay)) return false;
  if (f.rt) { const rt = routeOf(o, c)[0]; if (f.rt === '-' ? rt : rt !== f.rt) return false; }
  if (f.pk && norm(packOf(o, c)) !== norm(f.pk)) return false;
  if (f.pack && !packKind(o, c).includes(f.pack)) return false;
  for (const [pid, v] of Object.entries(f.p || {})) { if (!v) continue; const has = num((o.q || {})[pid]) > 0; if ((v === 'co') !== has) return false; }
  return true;
}
function dayFltText() {
  const f = S.filter, x = colF(), out = [];
  if ((f.q || '').trim()) out.push(`Tìm "${f.q.trim()}"`);
  if (f.area) out.push('Khu vực: ' + f.area);
  if (x.crm) out.push(x.crm === 'co' ? 'Có mã CRM' : 'Chưa có mã CRM');
  if (x.st) out.push('Tình trạng: ' + x.st);
  if (x.tn) out.push(x.tn === 'co' ? 'Đơn đi trong ngày' : 'Đơn thường (không đi trong ngày)');
  if (x.pay) out.push('Thanh toán: ' + (x.pay === 'none' ? 'Chưa chọn' : (PAYS.find(p => p[0] === x.pay) || [, x.pay])[1]));
  if (x.rt) out.push(x.rt === '-' ? 'Chưa chia tuyến' : 'Tuyến: ' + routeLabel(x.rt));
  if (x.pk) out.push('Đóng gói: ' + x.pk);
  if (x.pack) out.push('Định mức: ' + { tui: 'có túi đen', thung: 'có thùng', cay: 'có cây kebab', none: 'trống' }[x.pack]);
  for (const [pid, v] of Object.entries(x.p || {})) if (v) { const p = S.cfg.products.find(y => y.id === pid); out.push(`${p ? prodLabel(p) : pid}: ${v === 'co' ? 'có' : 'trống'}`); }
  return out.join(' · ');
}
function dayPrint(d) {
  const r = S.day ? S.day.r : {}, note = dayFltText(), all = dayOrders(r);
  const ids = new Set(filteredRows().filter(c => hasOrder(orderOf(c.id))).map(c => c.id));
  const rtOf = x => routeOf(x.o, custOf(x.cid) || x.c)[0] || '-', payOf = x => payKey(x.o.tt) || 'none';
  const count = f => { const m = {}; all.forEach(x => { const k = f(x); m[k] = (m[k] || 0) + 1; }); return m; };
  const nRt = count(rtOf), nPay = count(payOf), tnOf = x => (isTn(x.o) ? 'co' : 'khong'), nTn = count(tnOf), H = hideSet('hideDon');
  const t1 = t1Today();
  printModal({
    title: 'In theo yêu cầu – đơn hàng ngày ' + vn(d), key: 'prDon', defTitle: 'BÁO CÁO ĐƠN HÀNG', unit: 'đơn', nAll: all.length + t1.length,
    flt: note ? { n: all.filter(x => ids.has(x.cid)).length, note } : null,
    conds: [
      { key: 'src', name: 'Gồm', items: [['don', 'Đơn hàng ngày', all.length], ['t123', 'Tuyến kebab 123 (vào số tổng)', t1.length]] },
      { key: 'tn', name: 'Loại đơn', items: TN_OPTS.map(([k, l]) => [k, l, nTn[k] || 0]) },
      { key: 'pay', name: 'Thanh toán', items: PAYS.map(([k, , , full]) => [k, full, nPay[k] || 0]).concat([['none', 'Chưa chọn', nPay.none || 0]]) },
      { key: 'rt', name: 'Tuyến', items: Object.keys(nRt).sort((a, b) => routeIdx(a === '-' ? '' : a) - routeIdx(b === '-' ? '' : b)).map(k => [k, k === '-' ? 'Chưa chia tuyến' : routeLabel(k), nRt[k]]) },
    ],
    sections: [['big', 'Số tổng (TACOS, KEBAB, BILL, thanh toán)'], ['rept', 'Bảng Bánh tuyến / Tổng túi / Tổng cái'], ['need', 'Bao bì cần chuẩn bị'], ['rt', 'Tổng theo tuyến giao (số lượng từng sản phẩm)'], ['det', 'Danh sách / chi tiết từng khách'], ['gsum', 'Tổng số lượng sản phẩm dưới mỗi tuyến / nhóm']],
    cols: DON_PRINT_COLS, colOn: k => !H.has(k),
    byOpts: [['tuyen', 'Tuyến giao'], ['area', 'Khu vực'], ['pay', 'Thanh toán']], byDef: S.filter.by === 'area' ? 'area' : 'tuyen',
    build: o => {
      const keep = x => o.cond.src.has('don') && (o.scope !== 'flt' || ids.has(x.cid)) && o.cond.tn.has(tnOf(x)) && o.cond.pay.has(payOf(x)) && o.cond.rt.has(rtOf(x));
      const picked = all.filter(keep), whole = picked.length === all.length;
      // tuyến 123 vào số tổng khi in cả ngày, hoặc khi chỉ in tuyến 123
      const p1 = o.cond.src.has('t123') && (!o.cond.src.has('don') || (o.scope !== 'flt' && o.condAll.tn && o.condAll.pay && o.condAll.rt)) ? t1 : [];
      const sub = Object.fromEntries(picked.map(x => [x.cid, x.o]));
      const note2 = [o.scope === 'flt' ? note : '', o.condNote].filter(Boolean).join(' · ');
      return { count: picked.length + p1.length, name: `bao-cao-don-hang-${d}${whole && p1.length === t1.length ? '' : '-chon'}.html`, title: `${o.head} ${vn(d)}`,
        body: printDoc(d, sub, whole ? S.day && S.day.tuyen : null, { title: o.head, note: note2, sec: o.sec, cols: o.cols, by: o.by, brk: o.brk, sign: o.sign, t1: p1 }) };
    },
  });
}
function filteredRows() {
  const f = S.filter, qn = norm(f.q);
  let list = custList().filter(c => (!f.area || c.q === f.area) && matchCust(c, qn));
  if (!qn) list = f.mode === 'co' ? list.filter(c => hasOrder(orderOf(c.id))) : list.filter(c => !c.off || hasOrder(orderOf(c.id)));
  // đơn của khách đã xóa khỏi danh mục vẫn hiện
  if (!qn && !f.area) for (const { cid, c } of dayOrders(S.day ? S.day.r : {})) if (!custOf(cid)) list.push(c);
  // đơn thứ 2 trong ngày: dòng riêng ngay dưới dòng của khách (luôn hiện khi đã tạo)
  const ex = live(S.day ? S.day.r : {}).filter(([k]) => isExtra(k)).map(([k]) => custOf(k)).filter(c => c && (!f.area || c.q === f.area) && matchCust(c, qn));
  if (ex.length) {
    const byBase = {}; ex.forEach(c => { (byBase[c._base] = byBase[c._base] || []).push(c); });
    const out = []; for (const c of list) { out.push(c); if (byBase[c.id]) { out.push(...byBase[c.id]); delete byBase[c.id]; } }
    for (const k in byBase) out.push(...byBase[k]);
    list = out;
  }
  return colFCount() ? list.filter(passCols) : list;
}
const fSel = (key, opts, cur, label) => `<select class="flt-sel${cur ? ' on' : ''}" data-f="${esc(key)}" aria-label="Lọc ${esc(label)}"><option value="">Tất cả</option>${opts.map(([v, n]) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
// cột thông tin của bảng đơn (ẩn được); "Khách hàng" và nút ⋯ luôn hiện
const DON_COLS = [['crm', 'CRM'], ['st', 'Tình trạng'], ['tn', '⚡ Đi trong ngày'], ['tt', 'Thanh toán'], ['rt', 'Tuyến'], ['pk', 'Đóng gói'], ['pack', 'Định mức']];
// ĐƠN ĐI TRONG NGÀY: đơn phát sinh và giao ngay trong ngày (o.tn = true) – tách riêng để lọc, báo cáo, in
const isTn = o => !!(o && o.tn);
const TN_OPTS = [['co', '⚡ Đi trong ngày'], ['khong', 'Đơn thường']];
function donColChooser() {
  const ps = S.cfg.products.filter(p => p.show !== false);
  colChooser({
    title: 'Ẩn / hiện cột – Đơn hàng ngày', key: 'hideDon',
    groups: [{ name: 'Thông tin', items: DON_COLS }].concat(groupRuns(ps).map(r => ({ name: GROUPS[r.g].name, items: r.list.map(p => ['p:' + p.id, prodShort(p)]) }))),
    extra: `<label class="field" style="flex-direction:row;display:flex;align-items:center;gap:6px;margin-top:10px"><input type="checkbox" id="cc-auto" ${S.filter.allCols ? '' : 'checked'}> Tự ẩn cột sản phẩm chưa có đơn nào trong ngày</label>`,
    bindExtra: root => { $('#cc-auto', root).onchange = e => { S.filter.allCols = !e.target.checked; store('filter', S.filter); drawTable(); refreshRep(); }; },
    onChange: () => {
      drawTable(); refreshRep();
      const b = $('#f-cols'); if (b) b.textContent = '👁 Ẩn / hiện cột' + (hideSet('hideDon').size ? ` (ẩn ${hideSet('hideDon').size})` : ''); },
  });
}
function filterRow(ps, H) {
  const f = colF(), n = colFCount(), on = k => !H.has(k);
  return `<tr class="flt">
    ${on('crm') ? `<th class="stick s-crm">${fSel('crm', [['co', 'Có mã'], ['khong', 'Chưa có']], f.crm, 'CRM')}</th>` : ''}
    <th class="stick s-cust">${n ? `<button class="btn sm" id="flt-clear">✕ Xóa lọc (${n})</button>` : '<span class="muted small">▼ Lọc theo cột</span>'}</th>
    ${on('st') ? `<th>${fSel('st', [['HOẠT ĐỘNG', 'HOẠT ĐỘNG'], ['NGHỈ', 'NGHỈ']], f.st, 'tình trạng')}</th>` : ''}
    ${on('tn') ? `<th>${fSel('tn', TN_OPTS, f.tn || '', 'đi trong ngày')}</th>` : ''}
    ${on('tt') ? `<th>${fSel('pay', PAYS.map(([k, l]) => [k, l]).concat([['none', 'Chưa chọn']]), f.pay, 'thanh toán')}</th>` : ''}
    ${on('rt') ? `<th>${fSel('rt', [['-', '⚠ Chưa chia']].concat(routes().map(r => [r.code, r.code + ' – ' + r.name])), f.rt || '', 'tuyến')}</th>` : ''}
    ${ps.map((p, i) => `<th class="pf g-${groupOf(p)}${!i || groupOf(ps[i - 1]) !== groupOf(p) ? ' gstart' : ''}">${fSel('p:' + p.id, [['co', 'Có'], ['trong', 'Trống']], (f.p || {})[p.id] || '', prodLabel(p))}</th>`).join('')}
    ${on('pk') ? `<th>${fSel('pk', [['TÚI ĐEN', 'TÚI ĐEN'], ['THÙNG', 'THÙNG']], f.pk, 'đóng gói')}</th>` : ''}
    ${on('pack') ? `<th>${fSel('pack', [['tui', 'Có túi đen'], ['thung', 'Có thùng'], ['cay', 'Có cây kebab'], ['none', 'Trống']], f.pack, 'định mức')}</th>` : ''}
    <th></th></tr>`;
}
function bindFilters(el) {
  $$('select[data-f]', el).forEach(sel => sel.onchange = () => {
    const f = colF(), k = sel.dataset.f;
    if (k.startsWith('p:')) f.p[k.slice(2)] = sel.value; else f[k] = sel.value;
    store('filter', S.filter); shown = PAGE; drawTable();
  });
  const cl = $('#flt-clear', el); if (cl) cl.onclick = () => { S.filter.cols = { p: {} }; store('filter', S.filter); shown = PAGE; drawTable(); };
}
// tiêu đề dính: dòng lọc nằm ngay dưới 2 dòng tiêu đề
function fixStickyTops(table) {
  const r = table.tHead.rows, h1 = r[0].offsetHeight, h2 = r[1].offsetHeight;
  $$('th', r[1]).forEach(th => { th.style.top = h1 + 'px'; });
  $$('th', r[2]).forEach(th => { th.style.top = (h1 + h2) + 'px'; });
}
function drawTable() {
  const el = $('#d-table'); if (!el) return;
  const ps = visibleProducts(), pay = S.cfg.pay || [];
  const byRt = (S.filter.by || 'tuyen') === 'tuyen';
  let rows = filteredRows();
  const rk = c => routeOf(orderOf(c.id), c)[0];
  if (byRt) rows = rows.map((c, i) => [c, routeIdx(rk(c)), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
  drawRtChips();
  if ((S.repRtShown || '') !== repSig()) refreshRep(); // lọc theo tuyến: báo cáo tính theo tuyến đó
  if (!rows.length && !colFCount()) {
    const nf = colFCount();
    el.innerHTML = `<div class="card empty"><div class="big">${nf ? 'Không có dòng nào khớp bộ lọc cột' : S.filter.q ? 'Không tìm thấy khách' : S.filter.mode === 'co' ? 'Ngày này chưa có đơn' : 'Không có khách ở khu vực này'}</div>
      <p class="hint">${nf ? (S.filter.mode === 'co' ? 'Đang xem "Khách có đơn" – muốn lọc khách NGHỈ hãy chọn "Tất cả khách".' : '') : S.filter.mode === 'co' && !S.filter.q ? 'Gõ tên / CRM / SĐT vào ô tìm để thêm đơn, hoặc chọn "Tất cả khách" để nhập theo danh sách.' : ''}</p>
      ${nf ? `<button class="btn pri" id="flt-clear">✕ Xóa lọc (${nf})</button>` : ''}</div>`;
    bindFilters(el);
    return;
  }
  let lastArea = null, html = '';
  const H = hideSet('hideDon'), cols = 2 + DON_COLS.filter(([k]) => !H.has(k)).length + ps.length, gk = c => (byRt ? rk(c) : c.q), gcnt = {};
  for (const c of rows) if (hasOrder(orderOf(c.id))) gcnt[gk(c)] = (gcnt[gk(c)] || 0) + 1;
  if (!rows.length) html = `<tr><td colspan="${cols}" class="muted" style="padding:18px 12px"><span class="grp-l">Không có dòng nào khớp bộ lọc cột.${S.filter.mode === 'co' ? ' Đang xem "Khách có đơn" – muốn lọc khách NGHỈ hãy chọn "Tất cả khách".' : ''}</span></td></tr>`;
  rows.slice(0, shown).forEach(c => {
    if (gk(c) !== lastArea) {
      lastArea = gk(c);
      const dn = byRt && lastArea && (S.drivers || []).length ? driverName(driverFor(lastArea, S.day && S.day.assign)[0]) : '';
      const n = gcnt[lastArea] || 0, lb = byRt ? (lastArea ? '🚚 ' + routeLabel(lastArea) + ((S.drivers || []).length ? ' · 👤 ' + (dn || 'chưa có người giao') : '') : '⚠ Chưa chia tuyến – chọn tuyến ở cột Tuyến') : (lastArea || 'Chưa có khu vực');
      html += `<tr class="grp${byRt && !lastArea ? ' rt-none' : ''}"><td colspan="${cols}"><span class="grp-l">${esc(lb)}${n ? ` · ${n} đơn` : ''}</span></td></tr>`;
    }
    html += rowHtml(c, ps, pay, H);
  });
  const runs = groupRuns(ps);
  const th = (k, html) => (H.has(k) ? '' : html);
  el.innerHTML = `<div class="tw otw"><table class="orders${H.has('crm') ? ' no-crm' : ''}" id="orders"><thead><tr>
      ${th('crm', '<th class="stick s-crm" rowspan="2">CRM</th>')}<th class="stick s-cust" rowspan="2">Khách hàng</th>${th('st', '<th rowspan="2">Tình trạng</th>')}${th('tn', '<th rowspan="2" title="Đơn phát sinh, đi (giao) ngay trong ngày – bấm để đánh dấu">⚡ Trong ngày</th>')}${th('tt', '<th rowspan="2">Thanh toán</th>')}${th('rt', '<th rowspan="2" title="Tuyến giao hàng (tự chia theo khu vực, chọn tay được)">Tuyến</th>')}${runs.map(r => `<th class="gh g-${r.g} gstart" colspan="${r.list.length}">${esc(GROUPS[r.g].name)}</th>`).join('')}
      ${th('pk', '<th rowspan="2">Đóng gói</th>')}${th('pack', '<th rowspan="2">Định mức</th>')}<th rowspan="2"></th></tr>
      <tr>${runs.map(r => r.list.map((p, i) => `<th class="p g-${r.g}${i ? '' : ' gstart'}" title="${esc(p.name)}">${esc(prodShort(p))}</th>`).join('')).join('')}</tr>
      ${filterRow(ps, H)}</thead><tbody>${html}</tbody></table></div>
    ${rows.length > shown ? `<div class="more"><button class="btn" id="d-more">Xem thêm ${Math.min(PAGE, rows.length - shown)} khách (còn ${rows.length - shown})</button></div>` : ''}
    <p class="hint" style="margin-top:8px">${rows.length} khách${colFCount() ? ` (đang lọc ${colFCount()} cột)` : ''}. Gõ số lượng là tự lưu và tự tính định mức. Bấm ⋯ để nhập người bàn giao, người giao, tài xế, công nợ, ngày thanh toán, người check, ghi chú.</p>`;
  if ($('#d-more')) $('#d-more').onclick = () => { shown += PAGE; drawTable(); };
  bindRows(el); bindFilters(el); fixStickyTops($('#orders'));
}
function rowHtml(c, ps, pay, H = new Set()) {
  const o = orderOf(c.id) || {}, st = statusOf(o), pk = packOf(o, c);
  const p = packing(o.q, pk);
  const q = S.filter.q, on = k => !H.has(k);
  return `<tr data-cid="${esc(c.id)}" class="${hasOrder(o) ? 'has-order' : ''}${q ? ' hit' : ''}">
    ${on('crm') ? `<td class="stick s-crm cedit" data-cf="crm" title="${esc(c.crm || '')} – bấm để sửa">${c.crm ? hl(c.crm, q) : '–'}</td>` : ''}
    <td class="cust stick cedit" data-cf="name" title="Bấm để sửa tên, địa chỉ, SĐT, ghi chú của khách">${c._extra ? '<span class="pill dp xord">⚡ Đơn thêm trong ngày</span> ' : ''}<b>${hl(c.name, q)}</b><div class="sub">${hl(c.phone || '', q)}${c.note ? ' · ' + hl(c.note, q) : ''}${q && c.q && matchCust({ q: c.q }, norm(q)) ? ' · ' + hl(c.q, q) : ''}</div></td>
    ${on('st') ? `<td><select class="in st-sel${st === 'HOẠT ĐỘNG' ? ' st-on' : ''}" data-k="hd"><option value="">${st === 'HOẠT ĐỘNG' ? 'HOẠT ĐỘNG' : 'NGHỈ'} (tự)</option><option ${o.hd === 'HOẠT ĐỘNG' ? 'selected' : ''}>HOẠT ĐỘNG</option><option ${o.hd === 'NGHỈ' ? 'selected' : ''}>NGHỈ</option></select></td>` : ''}
    ${on('tn') ? `<td class="tnc"><label class="tnlab${isTn(o) ? ' on' : ''}" title="Đơn đi trong ngày"><input type="checkbox" data-tn ${isTn(o) ? 'checked' : ''} aria-label="Đi trong ngày">⚡${isTn(o) ? ' Trong ngày' : ''}</label></td>` : ''}
    ${on('tt') ? `<td>${paySelect(o.tt)}</td>` : ''}
    ${on('rt') ? `<td>${rtSelect(o, c)}</td>` : ''}
    ${ps.map((pr, i) => { const v = (o.q || {})[pr.id], g = groupOf(pr), st = !i || groupOf(ps[i - 1]) !== g; return `<td class="pc g-${g}${st ? ' gstart' : ''}"><input class="q ${num(v) > 0 ? 'has' : ''}" data-p="${esc(pr.id)}" inputmode="decimal" value="${v ? esc(v) : ''}" aria-label="${esc(prodLabel(pr))}" title="${esc(prodLabel(pr))}"></td>`; }).join('')}
    ${on('pk') ? `<td><select class="in" data-k="pk">${['TÚI ĐEN', 'THÙNG'].map(x => `<option ${norm(x) === norm(pk) ? 'selected' : ''}>${x}</option>`).join('')}</select></td>` : ''}
    ${on('pack') ? `<td class="pack" data-out="pack">${esc(packLabel(p))}</td>` : ''}
    <td class="nowrap"><button class="btn sm ghost" data-more title="Chi tiết đơn">⋯</button>${S.tnMode && !c._extra && hasOrder(o) && !isTn(o) && !orderOf(c.id + XSUF) && can('donNhap') ? '<button class="btn sm ghost" data-xadd title="Khách lên thêm đơn đi trong ngày (dòng riêng)">+⚡</button>' : ''}</td></tr>`;
}
// tạo đơn thứ 2 (đi trong ngày) cho khách rồi đặt con trỏ vào ô số lượng đầu tiên của dòng mới
function addExtraOrder(cid) {
  const k = baseId(cid) + XSUF;
  if (!orderOf(k)) patchRow(k, { tn: true });
  drawTable();
  setTimeout(() => { const i = $(`tr[data-cid="${CSS.escape(k)}"] input.q`); if (i) { i.scrollIntoView({ block: 'center' }); i.focus(); } }, 50);
  toast('Đã thêm dòng đơn đi trong ngày cho khách – nhập số lượng ở dòng ⚡ ngay dưới');
}
async function removeExtraOrder(k) {
  if (!isExtra(k)) return;
  clearTimeout(rowTimers[k]); if (rowTimers[k]) { delete rowTimers[k]; pendingWrites--; } delete S.localRows[k];
  delete S.day.r[k];
  const d = S.date;
  await mergeInto('ngay/' + d, { r: { [k]: null } }, { date: d });
  khoOutLater('don', d); drawTable(); updateDayTotals(); toast('Đã xóa đơn thêm');
}
// ghi 1 dòng (gộp các lần gõ liên tiếp)
S.localRows = {};
const rowTimers = {};
function patchRow(cid, patch) {
  if (!('rt' in patch && Object.keys(patch).length === 1) && !need('donNhap')) return;
  const prev = S.day.r[cid] || {};
  if (S.tnMode && patch.q && !(qtyTotal(prev.q) > 0) && prev.tn == null) patch.tn = true; // đang nhập đơn đi trong ngày
  const c = custOf(cid);
  const cur = S.day.r[cid] = deepMerge(JSON.parse(JSON.stringify(S.day.r[cid] || {})), patch);
  if (!cur.tao && S.me && qtyTotal(cur.q) > 0) { cur.tao = S.me; patch.tao = S.me; }
  if (c) patch.snap = { name: c.name, q: c.q || '', crm: c.crm || '' };
  patch.at = nowStr(); if (S.myId) patch.by = S.myId;
  S.localRows[cid] = deepMerge(S.localRows[cid] || {}, patch);
  if (rowTimers[cid]) clearTimeout(rowTimers[cid]); else { pendingWrites++; setSync(); }
  rowTimers[cid] = setTimeout(() => {
    pendingWrites--; delete rowTimers[cid];
    const rec = S.localRows[cid]; delete S.localRows[cid];
    const d = S.date;
    mergeInto('ngay/' + d, { r: { [cid]: rec } }, { date: d }).then(() => khoOutLater('don', d)).catch(e => toast(e.message, true));
  }, 700);
}
function bindRows(el) {
  if (!can('donNhap')) $$('input.q, select[data-k]:not([data-k=rt])', el).forEach(x => { x.disabled = true; x.title = 'Chế độ xem – không sửa được'; });
  $$('tr[data-cid]', el).forEach(tr => {
    const cid = tr.dataset.cid;
    $$('input.q', tr).forEach(inp => {
      inp.addEventListener('input', () => {
        const v = inp.value.trim();
        if (v && isNaN(num(v))) return;
        patchRow(cid, { q: { [inp.dataset.p]: v === '' ? 0 : num(v) } });
        inp.classList.toggle('has', num(v) > 0);
        updateRow(tr, cid); updateDayTotals();
      });
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          const rows = $$('tr[data-cid]', el), i = rows.indexOf(tr) + (e.key === 'ArrowUp' ? -1 : 1);
          const nx = rows[i] && $(`input.q[data-p="${CSS.escape(inp.dataset.p)}"]`, rows[i]);
          if (nx) { nx.focus(); nx.select(); }
        }
      });
      inp.addEventListener('focus', () => inp.select());
    });
    $$('select[data-k]', tr).forEach(sel => sel.onchange = () => {
      patchRow(cid, { [sel.dataset.k]: sel.value }); updateRow(tr, cid); updateDayTotals();
      if (sel.dataset.k !== 'rt') return;
      const c = S.cust[baseId(cid)];
      if (c && !isExtra(cid) && (c.rt || '') !== sel.value) { c.rt = sel.value; guard(() => saveCustomer(c)); }
      if ((S.filter.by || 'tuyen') === 'tuyen' || colF().rt) drawTable(); else sel.classList.toggle('rt-none', !routeOf(orderOf(cid), c)[0]);
    });

    $('[data-more]', tr).onclick = () => editOrder(cid);
    const xa = $('[data-xadd]', tr); if (xa) xa.onclick = () => addExtraOrder(cid);
    const tb = $('input[data-tn]', tr);
    if (tb) tb.onchange = () => {
      if (!can('donNhap')) { tb.checked = !tb.checked; return; }
      patchRow(cid, { tn: tb.checked }); const lab = tb.parentElement;
      lab.classList.toggle('on', tb.checked); lab.lastChild.textContent = tb.checked ? '⚡ Trong ngày' : '⚡';
      updateDayTotals(); if (colF().tn) drawTable();
    };
    $$('[data-cf]', tr).forEach(td => td.onclick = e => {
      if (!S.cust[baseId(cid)]) return;
      const sub = e.target.closest('.sub');
      editCustInline(td, baseId(cid), sub ? 'phone' : td.dataset.cf, c => {
        const a = $('td.cust', tr), b = $('td.s-crm', tr);
        if (a) a.innerHTML = `<b>${esc(c.name)}</b><div class="sub">${esc(c.phone || '')}${c.note ? ' · ' + esc(c.note) : ''}</div>`;
        if (b) { b.textContent = c.crm || '–'; b.title = (c.crm || '') + ' – bấm để sửa'; }
      });
    });
  });
}
function updateRow(tr, cid) {
  const o = orderOf(cid) || {}, c = custOf(cid);
  const po = $('[data-out=pack]', tr); if (po) po.textContent = packLabel(packing(o.q, packOf(o, c)));
  tr.classList.toggle('has-order', hasOrder(o));
  const sel = $('select[data-k=hd]', tr);
  if (sel) { sel.options[0].textContent = (qtyTotal(o.q) > 0 ? 'HOẠT ĐỘNG' : 'NGHỈ') + ' (tự)'; sel.classList.toggle('st-on', statusOf(o) === 'HOẠT ĐỘNG'); }
  const ps_ = $('select.pay-sel', tr);
  if (ps_) { const k = payKey(o.tt); ps_.className = 'in pay-sel' + (k ? ' p-' + k + ' pay-on' : ''); }
}
// cập nhật số trên báo cáo mà không vẽ lại ô đang gõ
function updateDayTotals() {
  const root = $('#d-head'); if (!root || !S.day) return;
  if ((S.repRtShown || '') !== repSig()) return refreshRep(); // vừa đổi tuyến lọc: vẽ lại báo cáo
  const rr = repDayR(), t1 = repT1(), rep = dayReport(rr, repTuyen(), t1), t = dayTotals(rr, t1);
  const val = key => {
    const [k, id] = key.split(':');
    if (k === 'tui') return rep.tui[id] || 0; if (k === 'cai') return rep.cai[id] || 0; if (k === 'need') return t.need[id];
    if (k === 'tuyen') return num(S.day.tuyen[id]);
    if (k === 'pay') return rep.pay[id];
    return rep[k];
  };
  drawRtChips(); drawSrcChips();
  $$('[data-r]', root).forEach(el => {
    const key = el.dataset.r;
    if (key === 'tuyenTxt') { el.textContent = rep.tuyenTxt ? 'Bánh tuyến: ' + rep.tuyenTxt : 'Bánh tuyến: chưa nhập. Nhập số túi ở dòng BÁNH TUYẾN (được cộng vào Tổng cái).'; return; }
    const v = val(key); el.textContent = fmt(v);
    if (el.tagName === 'SPAN') el.classList.toggle('zero', !v);
  });
}
// dòng BÁNH TUYẾN: lưu vào ngay/<ngày>.tuyen
S.localTuyen = {};
let tuyenTimer = null;
function bindReport() {
  if (!can('donNhap')) $$('#d-report input[data-tuyen]').forEach(x => { x.disabled = true; });
  $$('#d-report input[data-tuyen]').forEach(inp => {
    inp.addEventListener('focus', () => inp.select());
    inp.addEventListener('input', () => {
      const pid = inp.dataset.tuyen, n = num(inp.value);
      S.day.tuyen[pid] = n; S.localTuyen[pid] = n;
      inp.classList.toggle('has', n > 0);
      updateDayTotals();
      if (!tuyenTimer) { pendingWrites++; setSync(); } else clearTimeout(tuyenTimer);
      tuyenTimer = setTimeout(() => {
        tuyenTimer = null; pendingWrites--;
        const patch = S.localTuyen, d = S.date; S.localTuyen = {};
        mergeInto('ngay/' + d, { tuyen: patch }, { date: d, r: {} }).catch(e => toast(e.message, true));
      }, 700);
    });
  });
}
const ORDER_FIELDS = [['tao', 'Người tạo đơn'], ['bg', 'Người bàn giao bánh'], ['gh', 'Người giao hàng'], ['tx', 'Tài xế'], ['cn', 'Công nợ'], ['ntt', 'Ngày thanh toán', 'date'], ['ck', 'Tên người check'], ['bill', 'Bill', 'number']];
function people(field) {
  const s = new Set(); if (S.me && field === 'tao') s.add(S.me);
  for (const [, o] of live(S.day && S.day.r)) if (o[field]) s.add(o[field]);
  return [...s];
}
function editOrder(cid) {
  const c = custOf(cid) || { id: cid, name: '(khách đã xóa)' }, o = JSON.parse(JSON.stringify(orderOf(cid) || {}));
  const xk = baseId(cid) + XSUF, hasX = !!orderOf(xk);
  const ps = S.cfg.products;
  const m = modal({
    title: `${isExtra(cid) ? 'Đơn thêm (đi trong ngày)' : 'Đơn'} ${vn(S.date)} – ${c.crm ? c.crm + ' · ' : ''}${c.name}`, wide: true, ok: 'Lưu đơn',
    body: `<div style="display:grid;gap:14px">
      <p class="hint" style="margin:0">${esc(c.q || '')} · ${esc(c.phone || '')}${c.note ? ' · ' + esc(c.note) : ''}</p>
      <div class="qsecs">${groupRuns(ps).map(r => `<div class="qsec g-${r.g}"><h4>${esc(GROUPS[r.g].name)}</h4><div class="qgrid">${r.list.map(p => `<label title="${esc(p.name)}"><span>${esc(prodShort(p))}</span><input data-p="${esc(p.id)}" inputmode="decimal" value="${(o.q || {})[p.id] ? esc(o.q[p.id]) : ''}"></label>`).join('')}</div></div>`).join('')}</div>
      <div class="fgrid">
        <label class="field">Đóng gói<select id="eo-pk">${['TÚI ĐEN', 'THÙNG'].map(x => `<option ${norm(x) === norm(packOf(o, c)) ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
        <label class="field">Tình trạng hoạt động<select id="eo-hd"><option value="">Tự (có số lượng = HOẠT ĐỘNG)</option><option ${o.hd === 'HOẠT ĐỘNG' ? 'selected' : ''}>HOẠT ĐỘNG</option><option ${o.hd === 'NGHỈ' ? 'selected' : ''}>NGHỈ</option></select></label>
        <label class="field">Thanh toán<input id="eo-tt" list="dl-pay" value="${esc(o.tt || '')}"></label>
        ${ORDER_FIELDS.map(([k, n, t]) => `<label class="field">${n}<input data-f="${k}" ${t ? `type="${t}"` : `list="dl-${k}"`} value="${esc(o[k] == null ? (k === 'bill' ? (c.bill || 1) : '') : o[k])}"></label>`).join('')}
        <label class="field wide">Ghi chú đơn<input id="eo-gc" value="${esc(o.gc || '')}"></label>
        <label class="field" style="flex-direction:row;display:flex;align-items:center;gap:6px"><input type="checkbox" id="eo-tn" ${isTn(o) ? 'checked' : ''}> ⚡ Đơn đi trong ngày</label>
      </div>
      <datalist id="dl-pay">${(S.cfg.pay || []).map(x => `<option value="${esc(x)}">`).join('')}</datalist>
      ${ORDER_FIELDS.filter(f => !f[2]).map(([k]) => `<datalist id="dl-${k}">${people(k).map(x => `<option value="${esc(x)}">`).join('')}</datalist>`).join('')}
      <p class="hint" style="margin:0">Định mức: <b class="pack" id="eo-pack"></b>${o.at ? ` · Sửa lần cuối ${esc(o.at)}` : ''}</p>
    </div>`,
    onOk: root => {
      const q = {}; $$('.qgrid input', root).forEach(i => { const v = i.value.trim(); q[i.dataset.p] = v === '' ? 0 : num(v); });
      const patch = { q, pk: $('#eo-pk', root).value, hd: $('#eo-hd', root).value, tt: $('#eo-tt', root).value.trim(), gc: $('#eo-gc', root).value.trim(), tn: $('#eo-tn', root).checked };
      $$('[data-f]', root).forEach(i => { patch[i.dataset.f] = i.dataset.f === 'bill' ? num(i.value) : i.value.trim(); });
      patchRow(cid, patch);
      drawTable(); updateDayTotals();
      return true;
    },
  });
  const upd = () => {
    const q = {}; $$('.qgrid input', m.root).forEach(i => { q[i.dataset.p] = num(i.value); });
    $('#eo-pack', m.root).textContent = packLabel(packing(q, $('#eo-pk', m.root).value)) || '—';
  };
  $$('.qgrid input, #eo-pk', m.root).forEach(i => i.addEventListener('input', upd)); upd();
  // khách lên 2 đơn trong ngày: tạo / xóa đơn thêm (đi trong ngày)
  if (can('donNhap') && S.cust[baseId(cid)]) {
    const box = document.createElement('div'); box.className = 'row'; box.style.marginTop = '12px';
    box.innerHTML = isExtra(cid) ? '<button class="btn sm danger" type="button" id="eo-xdel">🗑 Xóa đơn thêm này</button><span class="hint">Đơn thêm của khách trong ngày – đơn chính vẫn giữ nguyên.</span>'
      : hasX ? '<span class="hint">Khách này đã có <b>đơn thêm đi trong ngày</b> ở dòng ngay dưới.</span>'
      : '<button class="btn sm" type="button" id="eo-xadd">➕ Khách lên thêm đơn đi trong ngày</button><span class="hint">Tạo đơn thứ 2 cho khách trong ngày này (dòng riêng, đánh dấu ⚡ đi trong ngày, báo cáo và gửi Kho / Giao hàng riêng).</span>';
    $('.m-body', m.root).appendChild(box);
    const add = $('#eo-xadd', m.root); if (add) add.onclick = () => { m.close(); addExtraOrder(cid); };
    const del = $('#eo-xdel', m.root); if (del) del.onclick = async () => {
      m.close();
      if (qtyTotal(o.q) > 0 && !(await confirmBox('Xóa đơn thêm đi trong ngày này (đã có số lượng)?', 'Xóa', true))) return;
      await guard(() => removeExtraOrder(cid));
    };
  }
  if (!can('donNhap')) { // chế độ xem: xem chi tiết đơn, không sửa
    $$('input, select, textarea', m.root).forEach(i => { i.disabled = true; });
    const ok = $('[data-ok]', m.root); if (ok) ok.remove();
    $('h2', m.root).textContent += ' (chỉ xem)';
  }
}

/* ================================================================ KHÁCH HÀNG */
function custShardPatch(c) { const { id, ...rest } = c; return { c: { [id]: rest } }; }
async function saveCustomer(c) { await mergeInto('khach/' + shardOf(c.id), custShardPatch(c), { c: {} }); }
function editCustomer(id) {
  if (!need('khach', 'thêm / sửa khách')) return;
  const c = id ? Object.assign({}, S.cust[id]) : { id: rid('c'), q: S.filter.area || '', bill: 1, s: (Math.max(0, ...Object.values(S.cust).map(x => x.s || 0)) + 10) };
  const m = modal({
    title: id ? 'Sửa khách hàng' : 'Thêm khách hàng', ok: 'Lưu',
    body: `<div class="fgrid">
      <label class="field">Khu vực / quận<input id="ec-q" list="dl-area" value="${esc(c.q || '')}"></label>
      <label class="field">Mã CRM<input id="ec-crm" value="${esc(c.crm || '')}"></label>
      <label class="field wide">Khách hàng – địa chỉ<input id="ec-name" value="${esc(c.name || '')}" placeholder="VD: K1326 - Cty Wallace - 667 Nguyễn Văn Quá, Q.12"></label>
      <label class="field">SĐT<input id="ec-phone" value="${esc(c.phone || '')}"></label>
      <label class="field">Bill<input id="ec-bill" type="number" min="0" value="${esc(c.bill == null ? 1 : c.bill)}"></label>
      <label class="field wide">Ghi chú / chành xe<input id="ec-note" value="${esc(c.note || '')}"></label>
      <label class="field">Đóng gói mặc định<select id="ec-pk"><option value="">Tự chọn (theo ghi chú)</option>${['TÚI ĐEN', 'THÙNG'].map(x => `<option ${x === c.pk ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      <label class="field">Tuyến giao<select id="ec-rt" ${can('tuyen') ? '' : 'disabled title="Chưa được cấp quyền đổi tuyến"'}><option value="">Tự chia (${esc(autoRouteOf(c)[0] || 'chưa khớp')})</option>${routes().map(r => `<option value="${esc(r.code)}" ${r.code === c.rt ? 'selected' : ''}>${esc(r.code)} – ${esc(r.name)}</option>`).join('')}</select></label>
      <label class="field">Giao dịch<select id="ec-off"><option value="">Đang giao dịch</option><option value="1" ${c.off ? 'selected' : ''}>Ngừng (ẩn khỏi danh sách)</option></select></label>
    </div><datalist id="dl-area">${areas().map(a => `<option value="${esc(a)}">`).join('')}</datalist>
    ${id && can('xoa') ? '<div style="margin-top:12px"><button class="btn danger sm" id="ec-del">Xóa khách</button></div>' : ''}`,
    onOk: async root => {
      const v = k => $(k, root).value.trim();
      Object.assign(c, { q: v('#ec-q'), crm: v('#ec-crm'), name: v('#ec-name'), phone: v('#ec-phone'), bill: num(v('#ec-bill')), note: v('#ec-note'), pk: v('#ec-pk'), rt: v('#ec-rt'), off: !!v('#ec-off') });
      if (!c.name) throw new Error('Cần nhập tên khách hàng');
      S.cust[c.id] = c; await saveCustomer(c); toast('Đã lưu khách ' + c.name);
      if (id && S.day && hasOrder(orderOf(id) || {})) khoOutLater('don', S.date); // khách có đơn ngày đang xem: gửi lại tuyến / tên mới sang Kho & Giao hàng
      if (S.view === 'don' && !id) { S.filter.q = c.crm || c.name; store('filter', S.filter); }
      render(); return true;
    },
  });
  const del = $('#ec-del', m.root);
  if (del) del.onclick = async () => {
    if (!(await confirmBox(`Xóa khách "${c.name}" khỏi danh mục? Đơn đã nhập các ngày trước vẫn giữ.`, 'Xóa', true))) return;
    await guard(() => mergeInto('khach/' + shardOf(c.id), { c: { [c.id]: null } }, { c: {} }));
    delete S.cust[c.id]; m.close(); render(); toast('Đã xóa khách');
  };
}
function viewCust(main) {
  const all = custList();
  if (!all.length) { main.innerHTML = emptyCust(); return; }
  const f = Object.assign({ q: '', area: '', off: '' }, store('cf') || {});
  main.innerHTML = `<div class="row">
      <label class="field grow" style="min-width:200px">Tìm<input id="cf-q" value="${esc(f.q)}" placeholder="Tên, CRM, SĐT, địa chỉ, ghi chú"></label>
      <label class="field">Khu vực<select id="cf-area"><option value="">Tất cả</option>${areas().map(a => `<option ${a === f.area ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select></label>
      <label class="field">Giao dịch<select id="cf-off"><option value="">Đang giao dịch</option><option value="1" ${f.off === '1' ? 'selected' : ''}>Đã ngừng</option><option value="all" ${f.off === 'all' ? 'selected' : ''}>Tất cả</option></select></label>
      <button class="btn p-misa" id="cf-misa" title="Dán danh sách khách hàng xuất từ MISA – sửa tên, địa chỉ, SĐT theo mã CRM">⇅ Cập nhật từ MISA</button>
      <button class="btn pri p-khach" id="cf-add">+ Thêm khách</button></div>
    <div id="cf-list"></div>`;
  const draw = () => {
    const qn = norm(f.q);
    const list = all.filter(c => (!f.area || c.q === f.area) && matchCust(c, qn) && (f.off === 'all' || (f.off === '1' ? c.off : !c.off)));
    const lim = list.slice(0, 500);
    $('#cf-list').innerHTML = `<div class="tw"><table><thead><tr><th>Khu vực</th><th>CRM</th><th>Khách hàng – địa chỉ</th><th>SĐT</th><th>Ghi chú / chành xe</th><th>Đóng gói</th><th class="n">Bill</th><th></th></tr></thead>
      <tbody>${lim.map(c => `<tr data-id="${esc(c.id)}" class="${f.q.trim() ? 'hit' : ''}"><td class="small cedit" data-cf="q">${hl(c.q, f.q)}</td><td class="mono cedit" data-cf="crm">${hl(c.crm, f.q)}</td><td class="cedit" data-cf="name">${hl(c.name, f.q)}${c.off ? ' <span class="pill off">Ngừng</span>' : ''}</td><td class="mono small cedit" data-cf="phone">${hl(c.phone, f.q)}</td>
        <td class="small cedit" data-cf="note">${hl(c.note, f.q)}</td><td><span class="pill box">${esc(c.pk || autoPack(c))}</span>${c.pk ? '' : ' <span class="muted small">tự</span>'}</td><td class="n">${fmt(c.bill == null ? 1 : c.bill)}</td>
        <td><button class="btn sm" data-edit>Sửa</button></td></tr>`).join('')}</tbody></table></div>
      <p class="hint" style="margin-top:8px">${list.length} khách${list.length > lim.length ? ` (hiện ${lim.length} đầu – gõ tìm để lọc)` : ''} · Tổng ${all.length} khách trong danh mục. Bấm vào ô khu vực, CRM, tên, SĐT, ghi chú để sửa ngay; nút Sửa để sửa đầy đủ.</p>`;
    $$('#cf-list [data-edit]').forEach(b => b.onclick = () => editCustomer(b.closest('tr').dataset.id));
    $$('#cf-list td[data-cf]').forEach(td => td.onclick = () => editCustInline(td, td.closest('tr').dataset.id, td.dataset.cf, draw));
  };
  const save = () => store('cf', f);
  let t; $('#cf-q').oninput = e => { clearTimeout(t); t = setTimeout(() => { f.q = e.target.value; save(); draw(); }, 200); };
  $('#cf-area').onchange = e => { f.area = e.target.value; save(); draw(); };
  $('#cf-off').onchange = e => { f.off = e.target.value; save(); draw(); };
  $('#cf-add').onclick = () => editCustomer(null);
  $('#cf-misa').onclick = () => misaUpdate();
  draw();
}

/* ---------------- sửa thông tin khách ngay trên bảng: bấm vào tên / CRM / SĐT → ô sửa nhỏ cạnh dòng, Enter hoặc bấm ra ngoài là lưu */
const CPOP_F = { crm: 'Mã CRM', name: 'Khách hàng – địa chỉ', phone: 'SĐT', note: 'Ghi chú / chành xe', q: 'Khu vực / quận' };
let cpopOpen = null;
// anchor: ô bảng; c: khách hiện tại; fields: các trường; focus: trường đặt con trỏ; save(vals đã đổi) ; more(): mở form đầy đủ
function custPop({ anchor, c, fields, focus, save, more, title }) {
  if (!need('khach', 'sửa thông tin khách')) return;
  if (S.readOnly) { toast('Bạn đang chỉ có quyền xem – không sửa được khách.', true); return; }
  if (cpopOpen) cpopOpen.close(true);
  const el = document.createElement('div'); el.className = 'cpop'; el.setAttribute('role', 'dialog');
  const inp = k => k === 'name' ? `<textarea data-f="name" rows="2">${esc(c.name || '')}</textarea>`
    : `<input data-f="${k}" value="${esc(c[k] || '')}" ${k === 'q' ? 'list="dl-cpop-area"' : ''} ${k === 'phone' ? 'inputmode="tel"' : ''} autocomplete="off">`;
  const f = k => `<label class="field">${CPOP_F[k]}${inp(k)}</label>`;
  const short = fields.filter(k => ['crm', 'phone', 'q'].includes(k));
  el.innerHTML = `<div class="ttl">✎ ${esc(title || 'Sửa thông tin khách')}</div>
    ${fields.includes('name') ? f('name') : ''}
    <div class="two">${short.map(f).join('')}</div>
    ${fields.includes('note') ? f('note') : ''}
    <datalist id="dl-cpop-area">${fields.includes('q') ? areas().map(a => `<option value="${esc(a)}">`).join('') : ''}</datalist>
    <div class="acts"><button class="btn sm pri" data-save>Lưu</button><button class="btn sm" data-cancel>Hủy</button><span class="sp"></span>
      ${more ? '<button class="btn sm ghost" data-more>Thêm thông tin…</button>' : ''}</div>
    <div class="small muted">Enter để lưu · Esc để hủy · bấm ra ngoài cũng tự lưu</div>`;
  document.body.appendChild(el);
  const place = () => {
    if (!anchor.isConnected) return;
    const r = anchor.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    let x = Math.min(Math.max(8, r.left), innerWidth - w - 8), y = r.bottom + 4;
    if (y + h > innerHeight - 8) y = Math.max(8, r.top - h - 4);
    el.style.left = x + 'px'; el.style.top = y + 'px';
  };
  place();
  let done = false;
  const vals = () => Object.fromEntries($$('[data-f]', el).map(i => [i.dataset.f, i.value.replace(/\s+/g, ' ').trim()]));
  async function close(doSave) {
    if (done) return; done = true;
    document.removeEventListener('mousedown', outside, true); removeEventListener('scroll', place, true); removeEventListener('resize', place);
    el.remove(); if (cpopOpen === api) cpopOpen = null;
    if (!doSave) return;
    const v = vals(), ch = Object.fromEntries(Object.entries(v).filter(([k, x]) => x !== String(c[k] || '').trim()));
    if (!Object.keys(ch).length) return;
    if ('name' in ch && !ch.name) { toast('Tên khách không được để trống – chưa lưu', true); return; }
    await guard(async () => { await save(ch); toast('Đã lưu khách ' + (ch.name || c.name)); });
  }
  const api = { close };
  cpopOpen = api;
  const outside = e => { if (!el.contains(e.target)) close(true); };
  setTimeout(() => document.addEventListener('mousedown', outside, true), 0);
  addEventListener('scroll', place, true); addEventListener('resize', place);
  el.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(false); }
    else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); close(true); }
  });
  $('[data-save]', el).onclick = () => close(true);
  $('[data-cancel]', el).onclick = () => close(false);
  if (more) $('[data-more]', el).onclick = () => { close(true); more(); };
  const t = $(`[data-f="${focus || fields[0]}"]`, el) || $('[data-f]', el);
  t.focus(); if (t.setSelectionRange) t.setSelectionRange(t.value.length, t.value.length);
}
// khách Đơn hàng ngày / danh mục khách
function editCustInline(anchor, id, focus, after) {
  const c = S.cust[id]; if (!c) return;
  custPop({ anchor, c, fields: ['name', 'crm', 'phone', 'q', 'note'], focus, more: () => editCustomer(id),
    save: async ch => {
      const n = Object.assign({}, S.cust[id], ch); S.cust[id] = n; await saveCustomer(n);
      if (S.day && hasOrder(orderOf(id) || {})) khoOutLater('don', S.date); // đơn hôm nay đã gửi kho / giao hàng: gửi lại tên mới
      if (after) after(n);
    } });
}
// khách Tuyến kebab 123
function editT1Inline(anchor, id, focus, after) {
  const c = S.t1.cust[id]; if (!c) return;
  custPop({ anchor, c, fields: ['name', 'crm', 'phone', 'note'], focus, more: () => t1EditCust(id), title: 'Sửa khách Tuyến 123',
    save: async ch => {
      S.t1.cust[id] = Object.assign({}, S.t1.cust[id], ch); await t1SaveCust(id, ch);
      if (S.t1.date && t1Qty(t1Order(id)) > 0) khoOutLater('t123', S.t1.date);
      if (after) after(S.t1.cust[id]);
    } });
}

/* ---------------- cập nhật thông tin khách theo danh sách khách hàng MISA (khớp theo mã CRM) */
// tiêu đề cột của file MISA (Danh mục › Khách hàng › Xuất khẩu), không dấu, bỏ ký tự (*)
const MH = s => norm(s).replace(/[^a-z0-9 /]/g, ' ').replace(/\s+/g, ' ').trim();
const MISA_COLS = {
  code: h => (/^ma\b/.test(h) && !/thue|so thue|ngan hang|nhom|buu|vung|tinh|quan|huyen|xa|nhan vien/.test(h)) || h.includes('crm'),
  name: h => /^(ten( khach hang| doi tuong| kh| khach)?|khach hang|ho (va )?ten)$/.test(h),
  addr: h => h.startsWith('dia chi') && !/email|thu dien tu|hoa don/.test(h),
  phone: h => /(dien thoai|di dong|^sdt|^so dt|^dt\b)/.test(h) && !/fax|ban|nguoi lien he/.test(h),
  area: h => /^(quan ?\/ ?huyen|quan huyen|quan|khu vuc|vung)$/.test(h),
};
const MISA_LAB = { code: 'Mã CRM', name: 'Tên khách hàng', addr: 'Địa chỉ', phone: 'Điện thoại', area: 'Khu vực / quận' };
// mã CRM của khách trên web: ô CRM, chưa có thì mã đứng đầu tên ("K1972 - Thanh Nhàn - …")
const leadCode = name => { const m = String(name || '').match(/^\s*([A-Za-z]{1,4}\d{2,})\s*(?:[-–:.,]|\s)/); return m ? m[1] : ''; };
function misaParse(table) {
  const hi = table.findIndex((r, i) => i < 30 && r.some(c => MISA_COLS.code(MH(c))) && r.some(c => MISA_COLS.name(MH(c))));
  if (hi < 0) throw new Error('Không thấy dòng tiêu đề – cần có cột mã khách hàng (Mã khách hàng / Mã CRM) và cột Tên khách hàng. Hãy chọn cả bảng: Ctrl+A rồi Ctrl+C.');
  const head = table[hi].map(c => String(c || '').replace(/\s+/g, ' ').trim()), h = head.map(MH);
  const cand = k => h.map((x, i) => (x && MISA_COLS[k](x) ? i : -1)).filter(i => i >= 0);
  const rows = table.slice(hi + 1).filter(r => r.some(c => String(c || '').trim()));
  // cột mã: cột trùng nhiều mã CRM của web nhất (MISA có thể có cả Mã khách hàng lẫn Mã CRM riêng)
  const webCodes = new Set(misaWebList().flatMap(x => x.codes.map(keyOf)));
  const hits = i => rows.reduce((n, r) => n + (webCodes.has(keyOf(r[i])) ? 1 : 0), 0);
  const codes = cand('code').sort((a, b) => hits(b) - hits(a) || a - b);
  const col = { code: codes[0], name: cand('name')[0], addr: cand('addr')[0], area: cand('area')[0] };
  const ph = cand('phone').sort((a, b) => (/di dong/.test(h[b]) ? 1 : 0) - (/di dong/.test(h[a]) ? 1 : 0));
  col.phone = ph[0];
  return { head, rows, col, phones: ph };
}
// tất cả khách trên web có thể khớp: Đơn hàng ngày + Tuyến kebab 123 (mã = ô CRM và mã đứng đầu tên)
function misaWebList() {
  const out = [], add = (kind, id, c) => { const codes = [c.crm, leadCode(c.name)].filter(Boolean); if (codes.length) out.push({ kind, id, c, codes }); };
  for (const c of Object.values(S.cust)) add('d', c.id, c);
  for (const [id, c] of Object.entries(S.t1.cust || {})) if (c) add('t', id, c);
  return out;
}
// tên mới từ MISA, giữ mã đứng đầu tên cũ (VD "KH00152 - ") và ghi chú trong ngoặc của tên cũ (VD "(CN NGHỈ)")
function misaName(old, ten, keep) {
  if (!keep) return ten;
  const lead = leadCode(old), n = norm(ten);
  const notes = (String(old || '').match(/\([^()]{2,}\)/g) || []).filter(x => !n.includes(norm(x)));
  return [lead && !n.startsWith(norm(lead)) ? lead + ' - ' : '', ten, notes.length ? ' ' + notes.join(' ') : ''].join('');
}
function misaUpdate() {
  if (!need('misa')) return;
  const st = { p: null, opt: Object.assign({ name: true, phone: true, area: false, nameMode: 'ten-dc', keep: true, d: true, t: true }, store('misaOpt') || {}), off: new Set() };
  const m = modal({
    title: 'Cập nhật khách hàng từ danh sách MISA', wide: true, ok: 'Cập nhật',
    body: `<ol class="steps" style="margin-top:0"><li>Trong MISA: <b>Danh mục › Khách hàng</b> → <b>Xuất khẩu</b> ra Excel (hoặc mở danh sách khách hàng).</li>
        <li>Mở file, bấm vào bảng, nhấn <b>Ctrl+A</b> rồi <b>Ctrl+C</b>.</li><li>Quay lại đây nhấn <b>Ctrl+V</b> – web khớp theo <b>mã CRM</b> và cho xem trước từng thay đổi.</li></ol>
      <div class="paste" id="ms-drop"><b>Nhấn Ctrl+V để dán danh sách MISA</b><textarea id="ms-text" rows="2" placeholder="…hoặc bấm vào đây rồi dán"></textarea>
        <div class="small muted" style="margin-top:6px">hoặc chọn file .csv / .txt <input type="file" id="ms-file" accept=".csv,.txt,.tsv"></div></div>
      <div id="ms-res"></div>`,
    onOk: () => misaApply(st),
    onClose: () => document.removeEventListener('paste', onPaste),
  });
  const root = m.root;
  const load = t => guard(() => { st.p = misaParse(t); st.off = new Set(); $('#ms-text', root).value = `(Đã dán ${t.length} dòng)`; $('#ms-drop', root).classList.add('on'); draw(); });
  const onPaste = e => {
    const cd = e.clipboardData; if (!cd) return;
    const html = cd.getData('text/html'), txt = cd.getData('text/plain');
    const t = (html && tableFromHtml(html)) || (txt ? tableFromText(txt) : null);
    if (!t || t.length < 2) return;
    e.preventDefault(); load(t);
  };
  document.addEventListener('paste', onPaste);
  $('#ms-file', root).onchange = async e => { const f = e.target.files[0]; if (f) load(tableFromText(await f.text())); };
  $('[data-ok]', root).disabled = true;
  function draw() {
    const box = $('#ms-res', root), p = st.p, o = st.opt;
    const r = misaDiff(p, o);
    st.list = r.list;
    const sel = k => `<select data-col="${k}"><option value="">— không dùng —</option>${p.head.map((x, i) => `<option value="${i}" ${p.col[k] === i ? 'selected' : ''}>${esc(x || 'Cột ' + (i + 1))}</option>`).join('')}</select>`;
    const chk = (k, l, dis) => `<label class="chk"><input type="checkbox" data-opt="${k}" ${o[k] && !dis ? 'checked' : ''} ${dis ? 'disabled' : ''}> ${l}</label>`;
    const on = r.list.filter(x => !st.off.has(x.key));
    const val = (v, cls) => (v ? `<span class="${cls}">${esc(v)}</span>` : '<span class="muted">(trống)</span>');
    box.innerHTML = `<div class="ms-map">${['code', 'name', 'addr', 'phone', 'area'].map(k => `<label class="field">${MISA_LAB[k]}${sel(k)}</label>`).join('')}</div>
      <div class="row" style="gap:6px 16px;margin:8px 0">
        <span class="small"><b>Sửa:</b></span>${chk('name', 'Tên – địa chỉ', p.col.name == null)}${chk('phone', 'SĐT', p.col.phone == null)}${chk('area', 'Khu vực / quận', p.col.area == null)}
        <label class="chk">Ghép tên <select data-opt="nameMode"><option value="ten-dc" ${o.nameMode === 'ten-dc' ? 'selected' : ''}>Tên - Địa chỉ</option><option value="ten" ${o.nameMode === 'ten' ? 'selected' : ''}>Chỉ tên khách</option></select></label>
        ${chk('keep', 'Giữ mã đầu tên & ghi chú (…) của tên cũ', !o.name)}
        <span class="small"><b>Áp dụng cho:</b></span>${chk('d', 'Khách Đơn hàng ngày')}${chk('t', 'Khách Tuyến kebab 123')}</div>
      <p class="hint" style="margin:0 0 8px">Danh sách MISA <b>${r.misa}</b> mã · khớp <b>${r.match}</b> khách trên web · <b>${r.list.length}</b> khách có thay đổi (đang chọn ${on.length})${r.same ? ` · ${r.same} khách đã đúng` : ''}
        ${r.miss.length ? ` · <span title="${esc(r.miss.slice(0, 60).join(', '))}">${r.miss.length} mã MISA chưa có trên web</span>` : ''}${r.noMisa ? ` · ${r.noMisa} khách web có mã nhưng MISA không có` : ''}${r.dup ? ` · ${r.dup} mã trùng trong MISA (lấy dòng đầu)` : ''}.
        Ô trống trong MISA thì giữ nguyên thông tin cũ.</p>
      ${r.list.length ? `<div class="tw" style="max-height:52vh"><table class="ms-tab"><thead><tr><th><input type="checkbox" id="ms-all" ${on.length === r.list.length ? 'checked' : ''} title="Chọn tất cả"></th><th>CRM</th><th>Danh sách</th><th>Thay đổi (cũ → mới)</th></tr></thead><tbody>
        ${r.list.slice(0, 400).map(x => `<tr class="${st.off.has(x.key) ? 'off' : ''}"><td><input type="checkbox" data-k="${esc(x.key)}" ${st.off.has(x.key) ? '' : 'checked'}></td><td class="mono">${esc(x.code)}</td>
          <td class="small">${x.kind === 'd' ? 'Đơn hàng ngày' : 'Tuyến 123'}</td>
          <td>${x.ch.map(([f, a, b]) => `<div class="ms-ch"><span class="small muted">${esc(f)}:</span> ${val(a, 'ms-old')} → ${val(b, 'ms-new')}</div>`).join('')}</td></tr>`).join('')}</tbody></table></div>
        ${r.list.length > 400 ? `<p class="hint">Hiện 400 khách đầu – bấm Cập nhật áp dụng cho cả ${on.length} khách đang chọn.</p>` : ''}`
      : '<p class="muted">Không có thay đổi nào cần cập nhật.</p>'}`;
    $$('[data-col]', box).forEach(x => x.onchange = () => { p.col[x.dataset.col] = x.value === '' ? undefined : +x.value; draw(); });
    $$('[data-opt]', box).forEach(x => x.onchange = () => { o[x.dataset.opt] = x.type === 'checkbox' ? x.checked : x.value; store('misaOpt', o); draw(); });
    $$('[data-k]', box).forEach(x => x.onchange = () => { if (x.checked) st.off.delete(x.dataset.k); else st.off.add(x.dataset.k); draw(); });
    const all = $('#ms-all', box);
    if (all) all.onchange = () => { st.off = all.checked ? new Set() : new Set(r.list.map(x => x.key)); draw(); };
    const ok = $('[data-ok]', root);
    ok.disabled = !on.length; ok.textContent = on.length ? `Cập nhật ${on.length} khách` : 'Cập nhật';
  }
}
// so danh sách MISA với khách trên web: [{key, kind, id, code, rec (bản ghi mới), ch: [[trường, cũ, mới]]}]
function misaDiff(p, o) {
  const g = (r, i) => (i == null || r[i] == null ? '' : String(r[i]).replace(/\s+/g, ' ').trim());
  const by = {}; let dup = 0;
  for (const r of p.rows) {
    const k = keyOf(g(r, p.col.code));
    if (!k) continue;
    if (by[k]) { dup++; continue; }
    const ten = g(r, p.col.name), dc = g(r, p.col.addr);
    const phone = g(r, p.col.phone) || p.phones.map(i => g(r, i)).find(Boolean) || '';
    by[k] = { code: g(r, p.col.code), ten, dc, phone, area: g(r, p.col.area).toUpperCase() };
  }
  const web = misaWebList().filter(x => o[x.kind]);
  const seen = new Set(), list = [];
  let same = 0, noMisa = 0;
  for (const x of web) {
    const hit = x.codes.find(k => by[keyOf(k)]), mr = hit && by[keyOf(hit)];
    if (!mr) { noMisa++; continue; }
    seen.add(keyOf(hit));
    const c = x.c, rec = {}, ch = [];
    const put = (f, lab, v, same) => { const a = String(c[f] || '').replace(/\s+/g, ' ').trim(); if (v && a !== v && !(same && same(a, v))) { rec[f] = v; ch.push([lab, c[f] || '', v]); } };
    if (!c.crm) put('crm', 'Mã CRM', mr.code);
    const ten = o.nameMode === 'ten-dc' && mr.dc && !norm(mr.ten).includes(norm(mr.dc)) ? `${mr.ten} - ${mr.dc}` : mr.ten;
    if (o.name && mr.ten) put('name', x.kind === 'd' ? 'Khách hàng – địa chỉ' : 'Tên khách hàng', misaName(c.name, ten, o.keep));
    if (o.phone) put('phone', 'SĐT', mr.phone, (a, b) => a.replace(/\D/g, '') === b.replace(/\D/g, '')); // chỉ khác dấu cách / chấm
    if (o.area && x.kind === 'd') put('q', 'Khu vực', mr.area);
    if (ch.length) list.push({ key: x.kind + ':' + x.id, kind: x.kind, id: x.id, code: mr.code, rec, ch }); else same++;
  }
  list.sort((a, b) => a.code.localeCompare(b.code, 'vi', { numeric: true }));
  return { list, same, noMisa, dup, misa: Object.keys(by).length, match: list.length + same, miss: Object.values(by).filter(v => !seen.has(keyOf(v.code))).map(v => v.code) };
}
async function misaApply(st) {
  const sel = (st.list || []).filter(x => !st.off.has(x.key));
  if (!sel.length) throw new Error('Chưa chọn khách nào để cập nhật');
  const shards = {}, t1 = {};
  for (const x of sel) {
    if (x.kind === 'd') {
      const c = Object.assign({}, S.cust[x.id], x.rec); S.cust[x.id] = c;
      const { id, ...rest } = c; (shards[shardOf(x.id)] = shards[shardOf(x.id)] || {})[x.id] = rest;
    } else {
      const c = Object.assign({}, S.t1.cust[x.id], x.rec); S.t1.cust[x.id] = c; t1[x.id] = c;
    }
  }
  await Promise.all(Object.entries(shards).map(([k, c]) => mergeInto('khach/' + k, { c }, { c: {} }))
    .concat(Object.keys(t1).length ? [mergeInto('tuyen123/khach', { c: t1 }, { c: {} })] : []));
  toast(`Đã cập nhật ${sel.length} khách theo MISA`);
  render();
  return true;
}

/* ================================================================ BẢN IN ĐỊNH MỨC */
function prodText(q) {
  return S.cfg.products.filter(p => num((q || {})[p.id]) > 0).map(p => `${prodLabel(p)}: ${fmt(q[p.id])}`).join(', ');
}
// sản phẩm có số lượng trong các đơn (bỏ cột đang ẩn), theo thứ tự danh mục
const usedProducts = r => { const H = hideSet('hideDon'), t = dayTotals(r).prod; return S.cfg.products.filter(p => p.show !== false && !H.has('p:' + p.id) && t[p.id] > 0); };
const pTh = p => `<th class="n" title="${esc(p.name)}">${esc(prodLabel(p))}${perOf(p) > 1 ? '<br><span class="u">túi</span>' : ''}</th>`;
// bảng tổng theo tuyến: số đơn, số lượng từng sản phẩm (túi; kebab, cây thịt: cái), bao bì
function rtSummaryHtml(r) {
  const by = {};
  for (const x of dayOrders(r)) { const k = routeOf(x.o, custOf(x.cid) || x.c)[0]; (by[k] = by[k] || {})[x.cid] = x.o; }
  const keys = Object.keys(by).sort((a, b) => routeIdx(a) - routeIdx(b) || a.localeCompare(b));
  if (!keys.length) return '';
  const ps = usedProducts(r), all = dayTotals(r), needs = NEED.filter(([k]) => all.need[k] > 0);
  const row = (lb, sub, cls = '') => { const t = dayTotals(sub); return `<tr class="${cls}"><td><b>${esc(lb)}</b></td><td class="n">${fmt(t.count)}</td>${ps.map(p => `<td class="n">${t.prod[p.id] ? fmt(t.prod[p.id]) : ''}</td>`).join('')}${needs.map(([k]) => `<td class="n">${t.need[k] ? fmt(t.need[k]) : ''}</td>`).join('')}</tr>`; };
  return `<h3 style="margin:0 0 6px">Tổng theo tuyến giao – số lượng từng sản phẩm</h3><table class="t1p rts" style="margin-bottom:16px"><thead><tr><th>Tuyến</th><th class="n">Đơn</th>${ps.map(pTh).join('')}${needs.map(([, n]) => `<th class="n">${esc(n)}</th>`).join('')}</tr></thead>
    <tbody>${keys.map(k => row(k ? routeLabel(k) : '⚠ Chưa chia tuyến', by[k])).join('')}${keys.length > 1 ? row('TỔNG', r, 'tot') : ''}</tbody></table>`;
}
// tổng số lượng của 1 nhóm (dưới danh sách khách của tuyến / khu vực / thanh toán)
function groupSumHtml(label, rows) {
  const sub = Object.fromEntries(rows.map(x => [x.cid, x.o])), t = dayTotals(sub), ps = usedProducts(sub);
  const needs = NEED.filter(([k]) => t.need[k] > 0).map(([k, n]) => `${n} <b>${fmt(t.need[k])}</b>`).join(' · ');
  return `<table class="t1p gsum"><thead><tr><th>TỔNG ${esc(label.toUpperCase())}</th>${ps.map(pTh).join('')}</tr></thead><tbody>
    <tr><td>Số lượng</td>${ps.map(p => `<td class="n"><b>${fmt(t.prod[p.id])}</b></td>`).join('')}</tr>
    ${needs ? `<tr><td>Bao bì</td><td colspan="${ps.length}">${needs}</td></tr>` : ''}</tbody></table>`;
}
// cột bảng chi tiết của bản in đơn hàng (STT, Khách hàng luôn có)
const DON_PRINT_COLS = [['g', 'Khu vực / Tuyến'], ['tn', '⚡ Đi trong ngày'], ['crm', 'CRM'], ['phone', 'SĐT'], ['note', 'Ghi chú'], ['prod', 'Sản phẩm'], ['pk', 'Đóng gói'], ['pack', 'Định mức'], ['tt', 'Thanh toán']];
const payLabel = k => (k === 'none' ? 'Chưa chọn thanh toán' : (PAYS.find(p => p[0] === k) || [, k, , k])[3]);
const signHtml = () => `<div class="sign">${['Người lập bảng', 'Người đóng hàng', 'Người giao hàng'].map(x => `<div><b>${x}</b><span>(ký, ghi rõ họ tên)</span></div>`).join('')}</div>`;
// opt: title, note, sec {big, rept, need, rt, det}, cols (Set mã cột), by ('tuyen' | 'area' | 'pay'), brk (mỗi nhóm 1 trang), sign
function printDoc(d, r, tuyen, opt = {}) {
  const sec = Object.assign({ big: true, rept: true, need: true, rt: true, det: true, gsum: true }, opt.sec || {});
  if (opt.det === false) sec.det = false;
  const H = hideSet('hideDon'), C = opt.cols || new Set(DON_PRINT_COLS.map(([k]) => k).filter(k => !H.has(k))), hid = hiddenDonText();
  const by = opt.by || (S.filter.by === 'area' ? 'area' : 'tuyen'), rk = x => routeOf(x.o, custOf(x.cid) || x.c)[0];
  const gOf = x => (by === 'tuyen' ? x.rt : by === 'pay' ? payKey(x.o.tt) || 'none' : x.c.q || '');
  const ar = by === 'area' ? areas() : [];
  const gIdx = g => (by === 'tuyen' ? routeIdx(g) : by === 'pay' ? (g === 'none' ? 99 : PAYS.findIndex(p => p[0] === g)) : ar.indexOf(g));
  const gLabel = g => (by === 'tuyen' ? (g ? routeLabel(g) + ((S.drivers || []).length && driverName(driverFor(g, S.day && S.day.assign)[0]) ? ' · Người giao: ' + driverName(driverFor(g, S.day && S.day.assign)[0]) : '') : 'Chưa chia tuyến') : by === 'pay' ? payLabel(g) : g || 'Chưa có khu vực');
  const t1 = opt.t1 || [], t = dayTotals(r, t1), n0 = t.count - t1.length, list = dayOrders(r).map(x => Object.assign(x, { rt: rk(x) })).map(x => Object.assign(x, { g: gOf(x) }))
    .sort((a, b) => gIdx(a.g) - gIdx(b.g) || (a.c.s || 0) - (b.c.s || 0));
  const dc = [[true, 'STT', x => `<td class="n">${x.i}</td>`], [C.has('g'), by === 'tuyen' ? 'Khu vực' : 'Tuyến', x => `<td>${esc(by === 'tuyen' ? x.c.q || '' : x.rt)}</td>`],
    [C.has('tn'), 'Trong ngày', x => `<td class="nowrap">${isTn(x.o) ? '⚡ Trong ngày' : ''}</td>`],
    [C.has('crm'), 'CRM', x => `<td>${esc(x.c.crm || '')}</td>`], [true, 'Khách hàng', x => `<td>${esc(x.c.name)}</td>`], [C.has('phone'), 'SĐT', x => `<td class="nowrap">${esc(x.c.phone || '')}</td>`],
    [C.has('note'), 'Ghi chú', x => `<td>${esc([x.c.note, x.o.gc].filter(Boolean).join(' · '))}</td>`], [C.has('prod'), 'Sản phẩm', x => `<td>${esc(prodText(x.o.q))}</td>`],
    [C.has('pk'), 'Đóng gói', x => `<td>${esc(x.pk)}</td>`], [C.has('pack'), 'Định mức', x => `<td class="pack">${esc(packLabel(packing(x.o.q, x.pk)))}</td>`],
    [C.has('tt'), 'Thanh toán', x => `<td class="nowrap">${esc(x.o.tt || '')}</td>`]].filter(x => x[0]);
  const groups = [];
  for (const x of list) { let G = groups[groups.length - 1]; if (!G || G.g !== x.g) groups.push(G = { g: x.g, rows: [] }); G.rows.push(x); }
  const top = sec.big || sec.rept || sec.need || sec.rt;
  let i = 0;
  const det = groups.map((G, gi) => `<section${opt.brk && (gi || top) ? ' style="break-before:page"' : ''}><h4 class="pgh">${esc(gLabel(G.g))} · ${G.rows.length} đơn</h4>
    <table class="t1p"><thead><tr>${dc.map(([, h]) => `<th${h === 'STT' ? ' class="n"' : ''}>${h}</th>`).join('')}</tr></thead>
    <tbody>${G.rows.map(x => { x.i = ++i; x.pk = packOf(x.o, x.c); return `<tr>${dc.map(([, , f]) => f(x)).join('')}</tr>`; }).join('')}</tbody></table>${sec.gsum ? groupSumHtml(gLabel(G.g), G.rows) : ''}${opt.brk && opt.sign ? signHtml() : ''}</section>`).join('');
  return `<h2 style="text-align:center;margin-bottom:4px">${esc(opt.title || 'ĐỊNH MỨC ĐÓNG HÀNG')} NGÀY ${vn(d)}</h2>
    <p class="hint" style="text-align:center;margin:0 0 ${opt.note ? 4 : 14}px">${dow(d)} · ${n0} đơn${t1.length ? ` + ${t1.length} khách tuyến kebab 123 (cộng vào số tổng; chi tiết in ở mục Tuyến kebab 123)` : ''}</p>
    ${opt.note ? `<p style="text-align:center;margin:0 0 14px"><b>Chọn in:</b> ${esc(opt.note)}</p>` : ''}
    ${hid && (sec.rept || sec.det) ? `<p class="hint" style="text-align:center;margin:-8px 0 12px">Đang ẩn cột: ${esc(hid)} (số tổng vẫn tính đủ)</p>` : ''}
    ${sec.big || sec.rept || sec.need ? `<div style="margin-bottom:16px">${reportHtml(dayReport(r, tuyen, t1), t.need, tuyen, false, sec).replace('id="d-report"', '')}</div>` : ''}
    ${sec.rt ? rtSummaryHtml(r) : ''}
    ${sec.det ? `${opt.brk ? '' : '<h3 style="margin-bottom:6px">Chi tiết đóng hàng từng khách</h3>'}${det || '<p class="muted">Không có đơn nào</p>'}` : ''}
    ${opt.sign && !(opt.brk && sec.det) ? signHtml() : ''}
    <p class="hint" style="margin-top:12px">In lúc ${nowStr()}</p>`;
}
function viewPrint(main) {
  const d = S.date, r = S.day ? S.day.r : {};
  main.innerHTML = `<div class="row">
      <button class="btn sm" id="p-prev">◀</button><input type="date" id="p-date" value="${d}" style="border:1px solid var(--line);border-radius:6px;padding:5px 8px;background:var(--input)"><button class="btn sm" id="p-next">▶</button>
      <span class="grow"></span>
      <button class="btn" id="p-copy" title="Dán vào web Kho An Tâm › Phân tuyến giao hàng">Sao chép cho Phân tuyến (web kho)</button>
      <button class="btn" id="p-csv">Tải Excel (CSV)</button>
      <button class="btn" id="p-html">⬇ Tải file in</button><button class="btn pri" id="p-print">🖨 In</button></div>
    <div class="card" id="p-doc">${printDoc(d, r, S.day && S.day.tuyen)}</div>
    <p class="hint">Bấm <b>🖨 In</b> (hoặc bấm thẳng <b>Ctrl+P</b>) để in bản này, khổ A4 ngang.</p>`;
  const go = nd => { watchDay(nd); render(); };
  $('#p-prev').onclick = () => go(addDays(d, -1)); $('#p-next').onclick = () => go(addDays(d, 1));
  $('#p-date').onchange = e => e.target.value && go(e.target.value);
  $('#p-print').onclick = () => guard(() => directPrint(`Định mức đóng hàng ${vn(d)}`, printDoc(d, r, S.day && S.day.tuyen), `dinh-muc-dong-hang-${d}.html`));
  $('#p-html').onclick = () => guard(() => saveFile(`dinh-muc-dong-hang-${d}.html`, printablePage(`Định mức đóng hàng ${vn(d)}`, printDoc(d, r, S.day && S.day.tuyen)), 'text/html'));
  $('#p-csv').onclick = () => guard(() => saveFile(`don-hang-${d}.csv`, '﻿' + toCsv(sheetRows(d, r)), 'text/csv'));
  $('#p-copy').onclick = async () => {
    const txt = routingRows(r).map(row => row.map(x => String(x == null ? '' : x).replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n');
    try { await navigator.clipboard.writeText(txt); toast('Đã sao chép ' + dayOrders(r).length + ' đơn – sang web kho › Phân tuyến giao hàng › Phân tuyến ngày mới, bấm Ctrl+V'); }
    catch (e) { modal({ title: 'Sao chép cho Phân tuyến', body: `<p class="hint">Bấm vào ô, Ctrl+A rồi Ctrl+C:</p><textarea style="width:100%" rows="8" readonly>${esc(txt)}</textarea>` }); }
  };
}
// Ẩn / hiện từng cột (lưu trên máy này): nhóm [{name, items: [[mã, tên]]}], extra = html thêm ở cuối
const hideSet = k => new Set(store(k) || []);
function colChooser({ title, groups, key, onChange, extra = '', bindExtra }) {
  const H = hideSet(key);
  const m = modal({
    title, body: `<p class="hint" style="margin-top:0">Bỏ tích để ẩn cột. Chỉ đổi cách xem trên máy này, không ảnh hưởng dữ liệu và người khác.</p>
      <div class="colpick">${groups.map(g => `<fieldset><legend>${esc(g.name)}</legend>${g.items.map(([k, l]) => `<label><input type="checkbox" data-col="${esc(k)}" ${H.has(k) ? '' : 'checked'}> ${esc(l)}</label>`).join('')}</fieldset>`).join('')}</div>
      ${extra}<div class="row" style="margin-top:10px"><button class="btn sm" data-all>Hiện tất cả</button><span class="grow"></span><span class="hint" data-cnt></span></div>`,
  });
  const cnt = () => { const n = hideSet(key).size; $('[data-cnt]', m.root).textContent = n ? `Đang ẩn ${n} cột` : 'Đang hiện tất cả cột'; };
  $$('[data-col]', m.root).forEach(c => c.onchange = () => { const h = hideSet(key); c.checked ? h.delete(c.dataset.col) : h.add(c.dataset.col); store(key, [...h]); cnt(); onChange(); });
  $('[data-all]', m.root).onclick = () => { store(key, []); $$('[data-col]', m.root).forEach(c => { c.checked = true; }); cnt(); onChange(); };
  if (bindExtra) bindExtra(m.root);
  cnt();
}
// hộp in báo cáo: tất cả hoặc theo bộ lọc đang chọn → tải file HTML rồi mở bằng trình duyệt, Ctrl+P
// In: thử mở hộp thoại in của trình duyệt. Trên claude.ai trang không được tự mở hộp thoại in, nên web giữ sẵn bản in
// trong trang và hiện xem trước – bấm Ctrl+P (⌘+P) là trình duyệt in đúng bản này (giống web Kho).
const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
function setPrint(title, body, land = true) {
  let ps = $('#page-style'); if (!ps) { ps = document.createElement('style'); ps.id = 'page-style'; document.head.appendChild(ps); }
  ps.textContent = body ? `@media print { @page { size: A4 ${land ? 'landscape' : 'portrait'}; margin: 4mm; } }` : ''; // in tỉ lệ 100%, lề tối thiểu
  $('#print-area').innerHTML = body || '';
  document.body.classList.toggle('printing', !!body);
  if (body) { setPrint.old = setPrint.old || document.title; document.title = title; } else if (setPrint.old) { document.title = setPrint.old; setPrint.old = null; }
}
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
async function directPrint(title, body, file, land = true) {
  setPrint(title, body, land);
  let before = false, after = false;
  const onB = () => { before = true; }, onA = () => { after = true; };
  addEventListener('beforeprint', onB); addEventListener('afterprint', onA);
  try { window.print(); } catch (e) { console.warn('print', e); }
  await sleep(80);
  if (before) {
    if (!after) await new Promise(res => { const t = setInterval(() => { if (after) { clearInterval(t); res(); } }, 300); setTimeout(() => { clearInterval(t); res(); }, 180000); });
    removeEventListener('beforeprint', onB); removeEventListener('afterprint', onA); setPrint('');
    return true;
  }
  removeEventListener('beforeprint', onB); removeEventListener('afterprint', onA);
  const key = `<kbd>${IS_MAC ? '⌘' : 'Ctrl'}</kbd> + <kbd>P</kbd>`;
  let stopSel = () => {};
  const m = modal({
    title: 'Bản in đã sẵn sàng – bấm ' + (IS_MAC ? '⌘' : 'Ctrl') + ' + P', wide: true,
    body: `<div class="callout" style="margin:0 0 10px;padding:10px 12px;border-radius:8px;background:var(--accent-soft)">Bấm ${key} trên bàn phím để mở hộp thoại in – chỉ in bản bên dưới (khổ A4 ${land ? 'ngang' : 'dọc'}).
        <span class="hint">Điện thoại: menu trình duyệt → In. In xong bấm Đóng.</span></div>
      <div class="pv-box"><div class="paper">${body}</div></div>
      <div class="row" style="margin-top:10px"><span class="grow"></span><button class="btn sm" id="pv-file">⬇ Tải file in</button></div>`,
    onClose: () => { stopSel(); setPrint(''); },
  });
  $('#pv-file', m.root).onclick = () => guard(() => saveFile(file, printablePage(title, body, true, land), 'text/html'));
  const ok = $('[data-x]', m.root); if (ok) ok.focus();
  stopSel = holdPrintSel($('.paper', m.root));
  return false;
}
// In theo yêu cầu: phạm vi (tất cả / theo bộ lọc), điều kiện (bỏ tích để không in: thanh toán, tuyến…), phần in,
// cột bảng chi tiết, nhóm theo, khổ giấy, mỗi nhóm 1 trang, dòng ký tên. Lựa chọn được nhớ trên máy (store key).
// conds: [{key, name, items: [[mã, tên, số]]}] · sections / cols / extra: [[mã, tên]] · byOpts: [[mã, tên]]
function printModal({ title, key, defTitle, unit, nAll, flt, conds = [], sections, cols, colOn, extra = [], byOpts, byDef, build }) {
  const sv = Object.assign({ sec: {}, cols: {}, x: {}, land: true, brk: false, sign: false, head: '', by: byDef }, store(key) || {});
  const ck = (attr, k, label, on) => `<label><input type="checkbox" data-${attr}="${esc(k)}" ${on ? 'checked' : ''}><span>${label}</span></label>`;
  const m = modal({
    title, ok: '🖨 In', wide: true,
    body: `<div class="prs prs2">
      <fieldset><legend>Phạm vi</legend>
        <label><input type="radio" name="pr-s" value="all" ${flt ? '' : 'checked'}><span><b>Tất cả</b> – ${fmt(nAll)} ${unit}</span></label>
        ${flt ? `<label><input type="radio" name="pr-s" value="flt" checked><span><b>Theo bộ lọc đang chọn</b> – ${fmt(flt.n)} ${unit}<span class="hint">${esc(flt.note)}</span></span></label>` : ''}
        ${conds.map(c => `<div class="pr-cond" data-cond="${esc(c.key)}"><div class="pr-ch"><b>${esc(c.name)}</b> <span class="hint">bỏ tích để không in</span>
          <button type="button" class="btn sm ghost" data-allc>Tất cả</button><button type="button" class="btn sm ghost" data-nonec>Bỏ hết</button></div>
          <div class="pr-grid">${c.items.map(([k, l, n]) => ck('c', k, `${esc(l)}${n != null ? ` <span class="muted">(${fmt(n)})</span>` : ''}`, true)).join('')}</div></div>`).join('')}
        <p class="hint" id="pr-cnt" style="margin:0"></p>
      </fieldset>
      <fieldset><legend>In những phần</legend>${sections.map(([k, l]) => ck('sec', k, esc(l), sv.sec[k] !== false)).join('')}
        ${extra.map(([k, l, def]) => ck('x', k, esc(l), sv.x[k] === undefined ? def : sv.x[k])).join('')}</fieldset>
      <fieldset><legend>Cột của bảng chi tiết</legend><div class="pr-grid">${cols.map(([k, l]) => ck('col', k, esc(l), sv.cols[k] !== undefined ? sv.cols[k] : colOn(k))).join('')}</div></fieldset>
      <fieldset><legend>Trình bày</legend>
        <label class="field">Tiêu đề<input id="pr-head" value="${esc(sv.head || defTitle)}"></label>
        ${byOpts ? `<label class="field">Nhóm theo<select id="pr-by">${byOpts.map(([k, l]) => `<option value="${k}" ${sv.by === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>` : ''}
        <div class="seg" id="pr-land"><button type="button" data-v="1" class="${sv.land ? 'on' : ''}">Khổ ngang</button><button type="button" data-v="0" class="${sv.land ? '' : 'on'}">Khổ dọc</button></div>
        ${ck('o', 'brk', 'Mỗi nhóm in sang trang mới', sv.brk)}
        ${ck('o', 'sign', 'Thêm dòng ký tên (người lập – người đóng hàng – người giao)', sv.sign)}</fieldset>
      <div class="row pr-foot"><span class="hint grow">Bấm <b>🖨 In</b> → <b>Ctrl+P</b>. Lựa chọn được nhớ cho lần sau.</span><button type="button" class="btn sm" id="pr-file">⬇ Tải file in</button></div></div>`,
    onOk: async root => { const o = read(root); if (!o.ok) throw new Error('Không có ' + unit + ' nào để in – hãy tích lại điều kiện'); const r = build(o); await directPrint(r.title, r.body, r.name, o.land); return true; },
  });
  let land = !!sv.land;
  const read = root => {
    const sc = $('input[name=pr-s]:checked', root);
    const cond = Object.fromEntries(conds.map(c => [c.key, new Set($$(`[data-cond="${c.key}"] [data-c]:checked`, root).map(i => i.dataset.c))]));
    const all = Object.fromEntries(conds.map(c => [c.key, cond[c.key].size === c.items.length]));
    const map = attr => Object.fromEntries($$(`[data-${attr}]`, root).map(i => [i.getAttribute('data-' + attr), i.checked]));
    const o = { scope: sc ? sc.value : 'all', cond, condAll: all, sec: map('sec'), x: map('x'), colsMap: map('col'), land, brk: $('[data-o=brk]', root).checked, sign: $('[data-o=sign]', root).checked,
      head: $('#pr-head', root).value.trim() || defTitle, by: byOpts ? $('#pr-by', root).value : byDef };
    o.cols = new Set(Object.keys(o.colsMap).filter(k => o.colsMap[k]));
    o.condNote = conds.filter(c => !all[c.key]).map(c => `${c.name}: ${c.items.filter(([k]) => cond[c.key].has(k)).map(([, l]) => l).join(', ') || '(không chọn)'}`).join(' · ');
    o.ok = conds.every(c => cond[c.key].size);
    store(key, { sec: o.sec, cols: o.colsMap, x: o.x, land, brk: o.brk, sign: o.sign, head: o.head === defTitle ? '' : o.head, by: o.by });
    return o;
  };
  const cnt = () => { const o = read(m.root), r = build(o); $('#pr-cnt', m.root).textContent = r.count != null ? `Sẽ in ${fmt(r.count)} ${unit}.` : ''; };
  $$('#pr-land button', m.root).forEach(b => b.onclick = () => { land = b.dataset.v === '1'; $$('#pr-land button', m.root).forEach(x => x.classList.toggle('on', x === b)); });
  $$('[data-allc], [data-nonec]', m.root).forEach(b => b.onclick = () => { $$('[data-c]', b.closest('.pr-cond')).forEach(i => { i.checked = b.hasAttribute('data-allc'); }); cnt(); });
  $$('[data-c], input[name=pr-s]', m.root).forEach(i => i.addEventListener('change', cnt));
  $('#pr-file', m.root).onclick = () => guard(async () => { const o = read(m.root), r = build(o); await saveFile(r.name, printablePage(r.title, r.body, false, o.land), 'text/html'); m.close(); });
  cnt();
}
function printablePage(title, body, autoPrint, land = true) {
  const css = $('#app-css').textContent;
  return `<!doctype html><html lang="vi" data-theme="light"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${css}
    body{background:#fff;color:#111;padding:16px} .tw{overflow:visible;border:0} th{position:static} tr.grp td{background:#eef4f1;color:#0f6e5a}
    @page{size:A4 ${land ? 'landscape' : 'portrait'};margin:4mm} @media print{body{padding:0}} table{font-size:14.5px} *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
    h3{break-after:avoid} tr{break-inside:avoid}
    .pbar{position:sticky;top:0;z-index:5;display:flex;gap:10px;align-items:center;justify-content:center;padding:8px;margin:-16px -16px 12px;background:#0f6e5a;color:#fff;font:17px system-ui,sans-serif}
    .pbar button{font:inherit;font-weight:700;padding:6px 16px;border-radius:6px;border:0;background:#fff;color:#0f6e5a;cursor:pointer}
    @media print{.pbar{display:none}}
    .rep{grid-template-columns:minmax(0,1fr)} .rept{table-layout:fixed;font-size:12px} .rept th,.rept td{padding:3px 2px}
    .rept th.p{min-width:0;max-width:none;font-size:11.5px} .rept th.rl,.rept td.rl{width:84px;min-width:84px;white-space:normal} .rept tr.r-tui td,.rept tr.r-cai td{font-size:15px} .rept th.gh{font-size:11px;white-space:normal;overflow-wrap:anywhere}</style></head><body>${autoPrint ? '<div class="pbar"><button onclick="print()">🖨 In</button><span>Hộp thoại in tự mở; nếu không, bấm nút In hoặc Ctrl+P (khổ A4 ngang).</span></div>' : ''}${body}${autoPrint ? '<script>addEventListener("load",function(){setTimeout(function(){print()},400)})<\/script>' : ''}</body></html>`;
}
async function saveFile(filename, data, type) {
  const dl = await window.claude.use('downloads');
  if (!dl) throw new Error('Trang này không tải file được.');
  try { const r = await dl.save({ filename, data: new Blob([data], { type: type + ';charset=utf-8' }) }); if (r && r.status === 'saved') toast('Đã tải ' + filename); }
  catch (e) { if (!(e && e.code === 'declined')) throw new Error('Không tải được file: ' + (e.message || e)); }
}
const toCsv = rows => rows.map(r => r.map(v => { const s = String(v == null ? '' : v); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\r\n');
function sheetRows(d, r) {
  const ps = S.cfg.products;
  const head = ['KHU VỰC', 'CRM', 'KHÁCH HÀNG', 'SĐT', 'GHI CHÚ/ CHÀNH XE', 'BILL', 'NGƯỜI BÀN GIAO BÁNH', 'NGƯỜI GIAO HÀNG', 'TÌNH TRẠNG HOẠT ĐỘNG', 'TÌNH TRẠNG', 'NGƯỜI TẠO ĐƠN',
    'GHI CHÚ', 'CÔNG NỢ', 'TÀI XẾ', 'Ngày thanh toán', 'Tên Người check'].concat(ps.map(p => p.name)).concat(['ĐÓNG GÓI', 'ĐỊNH MỨC ĐÓNG HÀNG']);
  const out = [head];
  for (const c of custList()) {
    const o = r[c.id] || null;
    if (!o && c.off) continue;
    const oo = o || {}, pk = packOf(oo, c);
    out.push([c.q, c.crm, c.name, c.phone, c.note, oo.bill == null ? (c.bill == null ? 1 : c.bill) : oo.bill, oo.bg, oo.gh, statusOf(o), oo.tt, oo.tao, oo.gc, oo.cn, oo.tx, oo.ntt ? vn(oo.ntt) : '', oo.ck]
      .concat(ps.map(p => (num((oo.q || {})[p.id]) > 0 ? num(oo.q[p.id]) : ''))).concat([hasOrder(o) ? pk : '', hasOrder(o) ? packLabel(packing(oo.q, pk)) : '']));
  }
  const tuyen = (S.day && S.day.date === d && S.day.tuyen) || {}, rp = dayReport(r, tuyen), pad = new Array(16).fill('');
  out.push(['', '', 'BÁNH TUYẾN'].concat(pad.slice(3)).concat(ps.map(p => num(tuyen[p.id]) || '')));
  out.push(['', '', 'TỔNG TÚI'].concat(pad.slice(3)).concat(ps.map(p => rp.tui[p.id] || 0)));
  out.push(['', '', 'TỔNG CÁI'].concat(pad.slice(3)).concat(ps.map(p => rp.cai[p.id] || 0)));
  out.push(['', '', 'TỔNG SỐ LƯỢNG SIZE TACOS', rp.tacos + ' TACOS']);
  out.push(['', '', 'TỔNG SỐ LƯỢNG CÁI KEBAB (bao gồm mè, than tre)', rp.kebab + ' KEBAB']);
  out.push(['', '', rp.bill + ' BILL']);
  return out;
}
// Mẫu web Kho An Tâm › Phân tuyến: QUẬN, CRM, KHÁCH, SĐT, GHI CHÚ, …, TRẠNG THÁI, TÌNH TRẠNG rồi các cột sản phẩm
function routingRows(r) {
  const ps = S.cfg.products;
  const out = [['QUẬN', 'TUYẾN', 'CRM', 'KHÁCH HÀNG', 'SĐT', 'GHI CHÚ', 'BILL', 'NGƯỜI TẠO ĐƠN', 'TÀI XẾ', 'TRẠNG THÁI', 'TÌNH TRẠNG'].concat(ps.map(p => p.name))];
  const list = dayOrders(r).map(x => Object.assign(x, { rt: routeOf(x.o, custOf(x.cid) || x.c)[0] }));
  for (const { o, c, rt } of list.sort((a, b) => routeIdx(a.rt) - routeIdx(b.rt) || (a.c.s || 0) - (b.c.s || 0))) {
    out.push([c.q, rt, exportCrm(c), c.name, c.phone, [isTn(o) ? '⚡ ĐI TRONG NGÀY' : '', c.note, o.gc].filter(Boolean).join(' · '), o.bill == null ? (c.bill == null ? 1 : c.bill) : o.bill, o.tao, o.tx, 'HOẠT ĐỘNG', o.tt]
      .concat(ps.map(p => (num((o.q || {})[p.id]) > 0 ? num(o.q[p.id]) : ''))));
  }
  return out;
}

/* ================================================================ THỐNG KÊ */
// các số xem được trên biểu đồ: [mã, tên, nhóm (optgroup), đơn vị]
const METRICS = () => [['banh', 'Bánh (22–31 cm)', 'Tổng', 'bánh'], ['kebab', 'Bánh mì kebab', '', 'kebab'], ['orders', 'Đơn hàng', '', 'đơn']]
  .concat(groupRuns(S.cfg.products).flatMap(r => r.list.map((p, i) => ['p:' + p.id, prodLabel(p), i ? '' : GROUPS[r.g].name, 'cái'])));
function metricOptions() {
  let html = '', open = false;
  for (const [k, n, g] of METRICS()) {
    if (g) { if (open) html += '</optgroup>'; html += `<optgroup label="${esc(g)}">`; open = true; }
    html += `<option value="${esc(k)}" ${TK.metric === k ? 'selected' : ''}>${esc(n)}</option>`;
  }
  return html + (open ? '</optgroup>' : '');
}
// bộ lọc Thống kê lưu riêng ở "tkf" (trước đây dùng chung khóa "tk" với phiên đăng nhập → đăng xuất xong mở Thống kê lại ghi phiên cũ về)
const TK = Object.assign({ from: addDays(today(), -29), to: today(), metric: 'banh', src: '' },
  (({ from, to, metric, src }) => JSON.parse(JSON.stringify({ from, to, metric, src })))(store('tkf') || store('tk') || {}));
(() => { const ss = store('tk'); if (ss && ('from' in ss || 'metric' in ss)) store('tk', ss.id ? { id: ss.id, sig: ss.sig, iat: ss.iat, exp: ss.exp } : null); })();
const TK_SRC = [['', 'Tất cả'], ['don', '📦 Đơn hàng ngày'], ['t123', '🥙 Tuyến kebab 123']];
// đơn từng ngày theo TK.src: Đơn hàng ngày (ngay/<ngày>) và / hoặc khách Tuyến kebab 123 đang hoạt động (t123/<ngày>)
async function loadRange(from, to) {
  const get = c => S.db.collection(c).where('date', '>=', from).where('date', '<=', to).get().catch(e => { throw dbErr(e); });
  const [a, b] = await Promise.all([TK.src === 't123' ? null : get('ngay'), TK.src === 'don' ? null : get('t123')]);
  const out = {}, add = (d, l) => { out[d] = (out[d] || []).concat(l); };
  if (a) a.docs.forEach(d => { const x = d.data() || {}; add(x.date || d.id, dayOrders(x.r || {})); });
  if (b) b.docs.forEach(d => { const x = d.data() || {}; add(x.date || d.id, t1AsOrders(x, S.t1.cust)); });
  return out;
}
function statsOf(days) {
  const st = { orders: 0, banh: 0, kebab: 0, need: { tui: 0, tuiK: 0, giay: 0, nho: 0, chung: 0, dai: 0, cay: 0 }, perDay: {}, prod: {}, prodOrders: {}, prodCust: {}, prodDays: {}, area: {}, tao: {}, tx: {}, pay: {}, cust: {}, debt: 0 };
  for (const [d, list] of Object.entries(days)) {
    const pd = st.perDay[d] = { orders: 0, banh: 0, kebab: 0, prod: {} };
    for (const { cid, o, c } of list) {
      const sz = sizeTotals(o.q), banh = SIZES.reduce((a, s) => a + sz[s], 0);
      const p = packing(o.q, packOf(o, c));
      for (const k in st.need) st.need[k] += p[k];
      st.orders++; pd.orders++; st.banh += banh; pd.banh += banh; st.kebab += sz.K; pd.kebab += sz.K;
      for (const [pid, n] of Object.entries(o.q || {})) {
        if (!(num(n) > 0)) continue;
        st.prod[pid] = (st.prod[pid] || 0) + num(n); pd.prod[pid] = (pd.prod[pid] || 0) + num(n);
        st.prodOrders[pid] = (st.prodOrders[pid] || 0) + 1;
        (st.prodCust[pid] = st.prodCust[pid] || new Set()).add(cid); (st.prodDays[pid] = st.prodDays[pid] || new Set()).add(d);
      }
      const add = (m, k, b) => { k = k || '(trống)'; const x = m[k] = m[k] || { orders: 0, banh: 0, kebab: 0 }; x.orders++; x.banh += b; x.kebab += sz.K; };
      add(st.area, c.q, banh); add(st.tao, o.tao, banh); add(st.tx, o.tx, banh); add(st.pay, o.tt, banh);
      const cu = st.cust[cid] = st.cust[cid] || { c, orders: 0, banh: 0, kebab: 0, last: '' };
      cu.orders++; cu.banh += banh; cu.kebab += sz.K; if (d > cu.last) cu.last = d;
      st.debt += num(o.cn);
    }
  }
  return st;
}
function viewStats(main) {
  main.innerHTML = `<div class="row">
      <label class="field">Từ ngày<input type="date" id="t-from" value="${TK.from}"></label>
      <label class="field">Đến ngày<input type="date" id="t-to" value="${TK.to}"></label>
      <div class="field">Nhanh<div class="seg" id="t-pre"><button data-p="7">7 ngày</button><button data-p="30">30 ngày</button><button data-p="m">Tháng này</button><button data-p="pm">Tháng trước</button></div></div>
      <div class="field">Gồm<div class="seg" id="t-src">${TK_SRC.map(([k, l]) => `<button data-s="${k}" class="${(TK.src || '') === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    </div><div id="t-body"><div class="card empty"><div class="big">Đang tính…</div></div></div>`;
  const run = async () => {
    store('tkf', TK);
    const len = Math.max(1, Math.round((new Date(TK.to) - new Date(TK.from)) / 864e5) + 1);
    const pFrom = addDays(TK.from, -len), pTo = addDays(TK.from, -1);
    const [days, prev] = await Promise.all([loadRange(TK.from, TK.to), loadRange(pFrom, pTo)]);
    if ($('#t-body')) drawStats(days, prev, len); // đã chuyển sang màn khác trong lúc đang tính
  };
  const setR = (a, b) => { TK.from = a; TK.to = b; $('#t-from').value = a; $('#t-to').value = b; guard(run); };
  $('#t-from').onchange = e => { TK.from = e.target.value; guard(run); };
  $('#t-to').onchange = e => { TK.to = e.target.value; guard(run); };
  $$('#t-src button').forEach(b => b.onclick = () => { TK.src = b.dataset.s; $$('#t-src button').forEach(x => x.classList.toggle('on', x === b)); guard(run); });
  $$('#t-pre button').forEach(b => b.onclick = () => {
    const t = today(), p = b.dataset.p;
    if (p === '7') setR(addDays(t, -6), t); else if (p === '30') setR(addDays(t, -29), t);
    else if (p === 'm') setR(t.slice(0, 8) + '01', t);
    else { const first = t.slice(0, 8) + '01'; const lastPrev = addDays(first, -1); setR(lastPrev.slice(0, 8) + '01', lastPrev); }
  });
  guard(run);
}
function rankTable(title, m, keyLabel, limit = 12) {
  const rows = Object.entries(m).sort((a, b) => b[1].banh + b[1].kebab - (a[1].banh + a[1].kebab) || b[1].orders - a[1].orders).slice(0, limit);
  const max = Math.max(1, ...rows.map(([, v]) => v.orders));
  return `<div class="card"><h3 style="margin-bottom:8px">${esc(title)}</h3>${rows.length ? `<div class="tw"><table><thead><tr><th>${esc(keyLabel)}</th><th class="n">Đơn</th><th class="n">Bánh</th><th class="n">Kebab</th></tr></thead><tbody>
    ${rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="n bar-cell"><i style="width:${(v.orders / max * 100).toFixed(1)}%"></i><span>${fmt(v.orders)}</span></td><td class="n">${fmt(v.banh)}</td><td class="n">${fmt(v.kebab)}</td></tr>`).join('')}
    </tbody></table></div>` : '<p class="muted">Chưa có dữ liệu</p>'}</div>`;
}
function drawStats(days, prev, len) {
  const st = statsOf(days), ps = statsOf(prev);
  const dates = []; for (let d = TK.from; d <= TK.to; d = addDays(d, 1)) dates.push(d);
  const nDays = Object.values(st.perDay).filter(x => x.orders).length;
  const dTxt = (a, b) => (!a && !b ? '<span class="muted">–</span>' : !b ? '<span class="pill ok">mới</span>' : `<span class="${a >= b ? 'up' : 'down'}">${a >= b ? '▲' : '▼'} ${fmt(Math.abs((a - b) / b * 100))}%</span>`);
  const delta = (a, b) => (b ? `${a >= b ? '▲' : '▼'} ${fmt(Math.abs((a - b) / b * 100))}% so với ${len} ngày trước` : `${len} ngày trước: chưa có số liệu`);
  const stopped = Object.entries(ps.cust).filter(([cid]) => !st.cust[cid]).sort((a, b) => b[1].banh - a[1].banh).slice(0, 15);
  const top = Object.values(st.cust).sort((a, b) => b.banh + b.kebab - (a.banh + a.kebab)).slice(0, 15);
  const maxP = Math.max(1, ...S.cfg.products.map(p => st.prod[p.id] || 0));
  // mọi sản phẩm (kể cả chưa bán), theo nhóm, có tổng nhóm và so với kỳ trước
  const prodRows = groupRuns(S.cfg.products).map(r => {
    const sum = k => r.list.reduce((a, p) => a + (st[k][p.id] || 0), 0);
    const gTot = sum('prod'), gPrev = r.list.reduce((a, p) => a + (ps.prod[p.id] || 0), 0);
    return `<tr class="pgrp g-${r.g}"><td><span class="gdot"></span>${esc(GROUPS[r.g].name)}</td><td class="n">${fmt(gTot)}</td><td class="n">${fmt(nDays ? gTot / nDays : 0)}</td><td class="n">${fmt(sum('prodOrders'))}</td><td class="n"></td><td class="n">${dTxt(gTot, gPrev)}</td></tr>`
      + r.list.map(p => { const v = st.prod[p.id] || 0; return `<tr class="${v ? '' : 'zero'}"><td style="padding-left:24px">${esc(prodLabel(p))}</td>
        <td class="n bar-cell g-${r.g}"><i style="width:${(v / maxP * 100).toFixed(1)}%;background:var(--gs)"></i><span>${fmt(v)}</span></td><td class="n">${fmt(nDays ? v / nDays : 0)}</td>
        <td class="n">${fmt(st.prodOrders[p.id] || 0)}</td><td class="n">${fmt(st.prodCust[p.id] ? st.prodCust[p.id].size : 0)}</td><td class="n">${dTxt(v, ps.prod[p.id] || 0)}</td></tr>`; }).join('');
  }).join('');
  $('#t-body').innerHTML = `<div style="display:grid;gap:16px">
    <div class="kpis">
      <div class="kpi"><div class="k">Số đơn</div><div class="v">${fmt(st.orders)}</div><div class="s">${delta(st.orders, ps.orders)}</div></div>
      <div class="kpi"><div class="k">Bánh (22–31 cm)</div><div class="v">${fmt(st.banh)}</div><div class="s">${delta(st.banh, ps.banh)}</div></div>
      <div class="kpi"><div class="k">Bánh mì kebab</div><div class="v">${fmt(st.kebab)}</div><div class="s">${delta(st.kebab, ps.kebab)}</div></div>
      <div class="kpi"><div class="k">Khách đặt hàng</div><div class="v">${fmt(Object.keys(st.cust).length)}</div><div class="s">${nDays} ngày có đơn · TB ${fmt(nDays ? st.orders / nDays : 0)} đơn/ngày</div></div>
      <div class="kpi"><div class="k">Túi đen (bánh + kebab)</div><div class="v">${fmt(st.need.tui + st.need.tuiK)}</div><div class="s">Thùng: ${fmt(st.need.giay + st.need.nho + st.need.chung + st.need.dai)} · Cây kebab: ${fmt(st.need.cay)}</div></div>
    </div>
    <div class="card"><div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px"><h3 id="t-ch-title"></h3>
      <label class="field" style="min-width:220px">Xem biểu đồ<select id="t-metric">${metricOptions()}</select></label></div>
      <div class="chart" id="t-chart"></div></div>
    <div class="card"><h3 style="margin-bottom:8px">Tất cả sản phẩm</h3><div class="tw"><table class="prodstat"><thead><tr><th>Sản phẩm</th><th class="n">Tổng</th><th class="n">TB/ngày có đơn</th><th class="n">Số đơn</th><th class="n">Số khách</th><th class="n">So với ${len} ngày trước</th></tr></thead>
      <tbody>${prodRows}</tbody></table></div></div>
    <div class="grid2">
      <div class="card"><h3 style="margin-bottom:8px">Bao bì đã dùng</h3><div class="tw"><table><thead><tr><th>Loại</th><th class="n">Số lượng</th></tr></thead><tbody>
        ${NEED.map(([k, n]) => `<tr><td>${n}</td><td class="n">${fmt(st.need[k])}</td></tr>`).join('')}</tbody></table></div></div>
      ${rankTable('Theo khu vực', st.area, 'Khu vực', 30)}
      ${rankTable('Theo người tạo đơn', st.tao, 'Người tạo đơn')}
      ${rankTable('Theo tài xế', st.tx, 'Tài xế')}
      ${rankTable('Theo tình trạng thanh toán', st.pay, 'Tình trạng')}
      <div class="card"><h3 style="margin-bottom:8px">Khách đặt nhiều nhất</h3>${top.length ? `<div class="tw"><table><thead><tr><th>CRM</th><th>Khách</th><th class="n">Đơn</th><th class="n">Bánh</th><th class="n">Kebab</th></tr></thead><tbody>
        ${top.map(x => `<tr><td class="mono small">${esc(x.c.crm || '–')}</td><td>${esc(x.c.name)}<div class="small muted">${esc(x.c.q || '')}</div></td><td class="n">${fmt(x.orders)}</td><td class="n">${fmt(x.banh)}</td><td class="n">${fmt(x.kebab)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Chưa có dữ liệu</p>'}</div>
      <div class="card"><h3 style="margin-bottom:4px">Khách ngưng đặt</h3><p class="hint" style="margin-bottom:8px">Có đơn trong ${len} ngày trước đó, chưa đặt lại trong khoảng đang xem.</p>${stopped.length ? `<div class="tw"><table><thead><tr><th>CRM</th><th>Khách</th><th class="n">Đơn trước</th><th>Lần cuối</th></tr></thead><tbody>
        ${stopped.map(([, x]) => `<tr><td class="mono small">${esc(x.c.crm || '–')}</td><td>${esc(x.c.name)}<div class="small muted">${esc(x.c.phone || '')}</div></td><td class="n">${fmt(x.orders)}</td><td class="mono small">${vn(x.last)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Không có khách ngưng đặt.</p>'}</div>
    </div>
    ${st.debt ? `<p class="hint">Tổng cột Công nợ trong khoảng: <b class="mono">${fmt(st.debt)}</b></p>` : ''}</div>`;
  const drawCh = () => {
    const m = METRICS().find(x => x[0] === TK.metric) || METRICS()[0];
    const pid = m[0].startsWith('p:') ? m[0].slice(2) : null;
    $('#t-ch-title').textContent = m[1] + ' mỗi ngày';
    drawBars($('#t-chart'), dates.map(d => { const x = st.perDay[d] || {}; return { d, v: pid ? (x.prod || {})[pid] || 0 : x[m[0]] || 0 }; }), pid ? 'cái' : m[3]);
  };
  $('#t-metric').onchange = e => { TK.metric = e.target.value; store('tkf', TK); drawCh(); };
  drawCh();
}
// Biểu đồ cột 1 dãy số theo ngày (rê chuột / chạm vào cột để xem số)
function drawBars(el, data, unit) {
  const W = 860, H = 240, L = 46, R = 8, T = 10, B = 28;
  const max = Math.max(1, ...data.map(x => x.v));
  const step = Math.pow(10, Math.floor(Math.log10(max))); const nice = [1, 2, 2.5, 5, 10].map(m => m * step).find(m => max / m <= 5) || step * 10;
  const top = Math.ceil(max / nice) * nice;
  const y = v => T + (H - T - B) * (1 - v / top);
  const bw = (W - L - R) / data.length, gap = Math.min(4, bw * 0.25);
  const ticks = []; for (let v = 0; v <= top + 1e-9; v += nice) ticks.push(v);
  const every = Math.ceil(data.length / 12);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Biểu đồ ${esc(unit)} theo ngày">`;
  s += ticks.map(v => `<line class="gl" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="ax" x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join('');
  data.forEach((x, i) => {
    const x0 = L + i * bw + gap / 2, w = Math.max(1, bw - gap), h = Math.max(0, y(0) - y(x.v));
    if (h > 0) { const rr = Math.min(4, w / 2, h); s += `<path class="bar" data-i="${i}" d="M${x0},${y(0)} V${y(x.v) + rr} Q${x0},${y(x.v)} ${x0 + rr},${y(x.v)} H${x0 + w - rr} Q${x0 + w},${y(x.v)} ${x0 + w},${y(x.v) + rr} V${y(0)} Z"/>`; }
    if (i % every === 0) s += `<text class="ax" x="${x0 + w / 2}" y="${H - 8}" text-anchor="middle">${vnShort(x.d)}</text>`;
    s += `<rect class="hit" data-i="${i}" x="${L + i * bw}" y="${T}" width="${bw}" height="${H - T - B}"/>`;
  });
  s += `<line class="base" x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}"/></svg><div class="tip" hidden></div>`;
  el.innerHTML = s;
  const tip = $('.tip', el), svg = $('svg', el);
  const show = i => {
    const x = data[i]; $$('.bar', el).forEach(b => b.classList.toggle('dim', b.dataset.i !== String(i)));
    tip.hidden = false; tip.innerHTML = `${dow(x.d)} ${vn(x.d)}<br><b>${fmt(x.v)}</b> ${esc(unit)}`;
    const box = svg.getBoundingClientRect(), sc = box.width / W;
    const cx = (L + (i + 0.5) * bw) * sc;
    tip.style.left = Math.min(Math.max(0, cx - tip.offsetWidth / 2), box.width - tip.offsetWidth) + 'px';
    tip.style.top = Math.max(0, y(x.v) * sc - tip.offsetHeight - 8) + 'px';
  };
  $$('.hit', el).forEach(h => { h.addEventListener('mouseenter', () => show(+h.dataset.i)); h.addEventListener('click', () => show(+h.dataset.i)); });
  svg.addEventListener('mouseleave', () => { tip.hidden = true; $$('.bar', el).forEach(b => b.classList.remove('dim')); });
}

/* ================================================================ NHẬP TỪ GOOGLE SHEET */
function tableFromHtml(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const tb = doc.querySelector('table'); if (!tb) return null;
  const out = [], carry = [];
  $$('tr', tb).forEach((tr, ri) => {
    const row = []; let ci = 0;
    const fill = () => { while (carry[ci] && carry[ci].left > 0) { row[ci] = carry[ci].v; carry[ci].left--; ci++; } };
    fill();
    $$('td,th', tr).forEach(td => {
      fill();
      const v = (td.innerText != null ? td.innerText : td.textContent).replace(/ /g, ' ').trim();
      const cs = +td.getAttribute('colspan') || 1, rs = +td.getAttribute('rowspan') || 1;
      for (let k = 0; k < cs; k++) { row[ci] = v; if (rs > 1) carry[ci] = { v, left: rs - 1 }; ci++; }
      fill();
    });
    out.push(row.map(x => (x == null ? '' : x)));
  });
  return out;
}
function tableFromText(t) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
    if (ch === '"' && cell === '') { q = true; continue; }
    if (ch === '\t') { row.push(cell); cell = ''; continue; }
    if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; continue; }
    cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
const HK = s => norm(s).replace(/\s+/g, ' ');
const META = { crm: x => x === 'crm', name: x => x.startsWith('khach'), phone: x => x === 'sdt' || x.includes('dien thoai'), note: x => x.startsWith('ghi chu/') || x.startsWith('ghi chu / chanh') || x.includes('chanh xe'),
  bill: x => x === 'bill', bg: x => x.includes('ban giao'), gh: x => x === 'nguoi giao hang', hd: x => x.includes('tinh trang hoat dong') || x === 'trang thai', tt: x => x === 'tinh trang',
  tao: x => x.includes('tao don'), gc: x => x === 'ghi chu', cn: x => x === 'cong no', tx: x => x === 'tai xe', ntt: x => x.startsWith('ngay thanh toan'), ck: x => x.includes('nguoi check'), pk: x => x === 'dong goi' };
const STOP = x => x.startsWith('dinh muc') || /^(sl |hs |so |thung le|tong can)/.test(x);
function guessSize(name) {
  const n = norm(name);
  if (n.includes('kebab')) return 'K';
  if (n.includes('cay thit') || n.includes('khac')) return '';
  const m = n.match(/\b(22|25|28|31)\s*cm\b/) || n.match(/\b(22|25|28|31)\b/);
  return m ? m[1] : '';
}
function parseSheet(table) {
  const hi = table.findIndex((r, i) => i < 20 && r.some(c => HK(c) === 'crm') && r.some(c => HK(c) === 'sdt'));
  if (hi < 0) throw new Error('Không thấy dòng tiêu đề (cần có cột CRM và SĐT). Hãy chọn cả sheet: Ctrl+A rồi Ctrl+C.');
  const h = table[hi].map(HK);
  const col = {}; const used = new Set();
  for (const [k, f] of Object.entries(META)) { const i = h.findIndex((x, j) => !used.has(j) && f(x)); if (i >= 0) { col[k] = i; used.add(i); } }
  // ghi chú/chành xe đứng trước ghi chú đơn
  if (col.note == null) { const i = h.findIndex((x, j) => !used.has(j) && x.startsWith('ghi chu')); if (i >= 0) { col.note = i; used.add(i); } }
  const first = HK(table[hi][0]);
  const areaCol = used.has(0) ? -1 : 0; // cột A = khu vực (tiêu đề là ngày, VD "15/10")
  const dm = String(table[hi][0]).match(/(\d{1,2})\s*\/\s*(\d{1,2})/);
  // cột sản phẩm: sau các cột thông tin, trước cột "ĐÓNG GÓI" / các cột tính toán (ĐỊNH MỨC, SL, HS, Số…)
  const lastMeta = Math.max(...Object.entries(col).filter(([k]) => k !== 'pk').map(([, i]) => i));
  let stopAt = h.findIndex((x, i) => i > lastMeta && (STOP(x) || x === 'dong goi'));
  if (stopAt < 0) stopAt = h.length;
  const pcols = [];
  for (let i = lastMeta + 1; i < stopAt; i++) if (h[i] && !used.has(i) && i !== areaCol) pcols.push({ i, name: String(table[hi][i]).replace(/\s+/g, ' ').trim() });
  const g = (r, i) => (i != null && i >= 0 && r[i] != null ? String(r[i]).replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim() : '');
  const rows = [];
  let area = '';
  for (const r of table.slice(hi + 1)) {
    const name = g(r, col.name).replace(/\s*\n\s*/g, ' ');
    if (areaCol >= 0 && g(r, areaCol).trim()) area = g(r, areaCol).replace(/\s+/g, ' ').trim().toUpperCase();
    if (!name || HK(name).startsWith('khach dat hang')) continue;
    if (HK(name).startsWith('tong ')) break; // các dòng TỔNG cuối sheet
    const q = {}; pcols.forEach(p => { const n = num(r[p.i]); if (n > 0) q[p.name] = n; });
    const rec = { area, name, crm: g(r, col.crm).replace(/\s+/g, ''), q };
    for (const k of Object.keys(META)) if (!['crm', 'name'].includes(k)) rec[k] = g(r, col[k]);
    rows.push(rec);
  }
  let date = '';
  if (dm) { const y = new Date().getFullYear(); date = `${y}-${z(+dm[2])}-${z(+dm[1])}`; }
  return { rows, pcols, date, area: areaCol >= 0, first };
}
const custKey = (crm, name) => (crm ? 'crm:' + keyOf(crm) : 'n:' + keyOf(name));
function viewImport(main) {
  main.innerHTML = `<div class="card" style="display:grid;gap:12px">
      <h2>Nhập từ Google Sheet</h2>
      <ol class="steps"><li>Mở Google Sheet <b>ĐỊNH MỨC ĐÓNG HÀNG</b>, chọn sheet ngày (VD <b>16/10</b>).</li>
        <li>Bấm vào một ô, nhấn <b>Ctrl+A</b> rồi <b>Ctrl+C</b>.</li><li>Quay lại đây, nhấn <b>Ctrl+V</b> (hoặc dán vào ô dưới).</li></ol>
      <div class="paste" id="im-drop"><b>Nhấn Ctrl+V ở bất kỳ đâu trên trang này</b><textarea id="im-text" rows="3" placeholder="…hoặc bấm vào đây rồi dán"></textarea></div>
      <div id="im-res"></div></div>`;
  const handle = (table) => guard(() => previewImport(parseSheet(table)));
  const onPaste = e => {
    if (S.view !== 'nhap') { document.removeEventListener('paste', onPaste); return; }
    const cd = e.clipboardData; if (!cd) return;
    const html = cd.getData('text/html'), txt = cd.getData('text/plain');
    const t = (html && tableFromHtml(html)) || (txt ? tableFromText(txt) : null);
    if (!t || t.length < 2) return;
    e.preventDefault(); $('#im-text').value = `(Đã dán ${t.length} dòng)`; $('#im-drop').classList.add('on');
    handle(t);
  };
  document.addEventListener('paste', onPaste);
}
function previewImport(p) {
  const ps = S.cfg.products;
  const findP = name => ps.find(x => keyOf(x.name) === keyOf(name));
  const newP = p.pcols.filter(c => !findP(c.name));
  const byKey = {}; for (const c of Object.values(S.cust)) { byKey[custKey(c.crm, c.name)] = c; if (c.crm) byKey['n:' + keyOf(c.name)] = c; }
  let nNew = 0, nUpd = 0;
  for (const r of p.rows) { const ex = byKey[custKey(r.crm, r.name)] || byKey['n:' + keyOf(r.name)]; if (ex) nUpd++; else nNew++; }
  const orders = p.rows.filter(r => Object.keys(r.q).length || norm(r.hd).includes('hoat dong'));
  $('#im-res').innerHTML = `<div style="display:grid;gap:12px">
    <div class="kpis"><div class="kpi"><div class="k">Dòng khách</div><div class="v">${fmt(p.rows.length)}</div><div class="s">${nNew} khách mới · ${nUpd} đã có</div></div>
      <div class="kpi"><div class="k">Đơn có số lượng / HOẠT ĐỘNG</div><div class="v">${fmt(orders.length)}</div></div>
      <div class="kpi"><div class="k">Cột sản phẩm</div><div class="v">${p.pcols.length}</div><div class="s">${newP.length ? newP.length + ' cột mới' : 'đều đã có'}</div></div></div>
    ${newP.length ? `<div class="card"><h3>Cột sản phẩm mới – chọn loại để tính đóng gói</h3><div class="tw" style="margin-top:8px"><table><tbody>${newP.map((c, i) => `<tr><td>${esc(c.name)}</td><td><select class="in" data-np="${i}">${Object.entries(SIZE_LABEL).map(([k, n]) => `<option value="${k}" ${guessSize(c.name) === k ? 'selected' : ''}>${n}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div></div>` : ''}
    <div class="fgrid">
      <label class="field" style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="im-c" checked> Cập nhật danh mục khách (thêm ${nNew}, cập nhật ${nUpd})</label>
      <label class="field" style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="im-o" ${orders.length ? 'checked' : ''}> Nhập ${orders.length} đơn vào ngày</label>
      <label class="field">Ngày của đơn<input type="date" id="im-date" value="${p.date || S.date}"></label>
    </div>
    <p class="hint">Nhập đơn sẽ <b>thay toàn bộ đơn của ngày đã chọn</b> bằng dữ liệu trong sheet. Khu vực lấy theo cột A${p.area ? '' : ' (không thấy – để trống)'}.</p>
    <div><button class="btn pri" id="im-go">Nhập dữ liệu</button></div></div>`;
  $('#im-go').onclick = () => guard(async () => {
    const wantC = $('#im-c').checked, wantO = $('#im-o').checked, date = $('#im-date').value;
    if (wantO && !date) throw new Error('Chọn ngày của đơn');
    if (wantO && S.day && S.day.date === date && dayOrders(S.day.r).length && !(await confirmBox(`Ngày ${vn(date)} đã có ${dayOrders(S.day.r).length} đơn. Thay bằng ${orders.length} đơn trong sheet?`, 'Thay', true))) return;
    $('#im-go').disabled = true; $('#im-go').textContent = 'Đang nhập…';
    // 1. sản phẩm mới
    if (newP.length) {
      const add = newP.map((c, i) => Object.assign(P(c.name, c.name.length > 16 ? c.name.slice(0, 16) + '…' : c.name, $(`[data-np="${i}"]`).value)));
      for (const a of add) while (ps.some(x => x.id === a.id)) a.id += '_';
      S.cfg.products = ps.concat(add);
      await setDoc('cfg/main', cfgDoc());
    }
    const pid = name => (findP(name) || S.cfg.products.find(x => keyOf(x.name) === keyOf(name))).id;
    // 2. khách
    const idOf = {};
    const shards = {}; for (let i = 0; i < SHARDS; i++) shards['k' + i] = Object.assign({}, S.shards['k' + i] || {});
    let s = 0;
    for (const r of p.rows) {
      s += 10;
      const ex = byKey[custKey(r.crm, r.name)] || byKey['n:' + keyOf(r.name)];
      const id = ex ? ex.id : rid('c');
      idOf[custKey(r.crm, r.name)] = id; r.cid = id;
      if (!wantC && ex) continue;
      const base = ex ? Object.assign({}, ex) : { bill: 1 };
      Object.assign(base, { q: r.area || base.q || '', crm: r.crm || base.crm || '', name: r.name, phone: r.phone || base.phone || '', note: r.note || base.note || '', s, bill: r.bill ? num(r.bill) : (base.bill == null ? 1 : base.bill) });
      // đóng gói trong sheet khác với cách tự chọn theo ghi chú → ghi làm mặc định của khách
      const sheetPk = r.pk ? (norm(r.pk).includes('tui') ? 'TÚI ĐEN' : 'THÙNG') : '';
      if (sheetPk && !base.pk && sheetPk !== autoPack(base)) base.pk = sheetPk;
      delete base.id;
      shards[shardOf(id)][id] = base;
      byKey[custKey(r.crm, r.name)] = Object.assign({ id }, base);
    }
    if (wantC || p.rows.some(r => !S.cust[r.cid])) {
      for (const [k, c] of Object.entries(shards)) {
        const live_ = Object.fromEntries(live(c));
        if (JSON.stringify(live_).length > 240000) throw new Error('Danh mục khách quá lớn cho 1 phần dữ liệu – liên hệ người làm web.');
        await setDoc('khach/' + k, { c: live_ });
      }
    }
    // 3. đơn của ngày
    if (wantO) {
      const rr = {};
      for (const r of orders) {
        const q = {}; for (const [n, v] of Object.entries(r.q)) q[pid(n)] = v;
        const rec = { q, at: nowStr(), snap: { name: r.name, q: r.area || '', crm: r.crm || '' } };
        if (r.pk) rec.pk = norm(r.pk).includes('tui') ? 'TÚI ĐEN' : 'THÙNG';
        if (r.hd && !Object.keys(q).length) rec.hd = norm(r.hd).includes('hoat dong') ? 'HOẠT ĐỘNG' : 'NGHỈ';
        for (const k of ['tt', 'tao', 'gc', 'cn', 'tx', 'bg', 'gh', 'ck']) if (r[k]) rec[k] = r[k];
        if (r.bill) rec.bill = num(r.bill);
        const dm = String(r.ntt || '').match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/); if (dm) rec.ntt = `${dm[3] ? (dm[3].length === 2 ? '20' + dm[3] : dm[3]) : date.slice(0, 4)}-${z(+dm[2])}-${z(+dm[1])}`;
        rr[r.cid] = rec;
      }
      if (JSON.stringify(rr).length > 240000) throw new Error('Quá nhiều đơn trong 1 ngày để lưu.');
      await setDoc('ngay/' + date, { date, r: rr });
      S.filter.mode = 'co'; S.filter.q = ''; S.filter.area = ''; store('filter', S.filter);
      if (S.date !== date) watchDay(date);
    }
    toast(`Đã nhập: ${wantC ? p.rows.length + ' khách' : ''}${wantC && wantO ? ', ' : ''}${wantO ? orders.length + ' đơn ngày ' + vn(date) : ''}`);
    setView(wantO ? 'don' : 'khach');
  });
}

/* ================================================================ TUYẾN KEBAB 123 (sheet "2-KHÁCH TUYẾN 123") */
// Nhóm như sheet: TỔNG BÁNH TUYẾN 1 / 2 / CHIỀU / 3 (tuyến "tối" của sheet cũ tính vào tuyến chiều)
const T123_GROUPS = [['t1', 'Tuyến 1'], ['t2', 'Tuyến 2'], ['chieu', 'Tuyến chiều'], ['t3', 'Tuyến 3']];
const t1G = c => (c.g === 'toi' ? 'chieu' : c.g || 't1');
// cột số lượng: [mã, tiêu đề như sheet, mã sản phẩm của Đơn hàng ngày, đơn vị]
const T123_P = [['p22', '22CM', '22cm', 'túi'], ['p25', '25 CM', '25cm', 'túi'], ['p28', '28CM', '28cm', 'túi'], ['p31', '31 CM', '31cm', 'túi'],
  ['vang', 'VÀNG', 'banhmikebab', 'cái'], ['den', 'ĐEN', 'banhmikebabmeden', 'cái'], ['thit', 'CÂY THỊT (KG)', '', 'kg']];
// nhóm cột theo màu sản phẩm (giống Đơn hàng ngày)
const T1_CG = [['thuong', 'Bánh mì · túi', ['p22', 'p25', 'p28', 'p31']], ['kebab', 'Kebab · cái', ['vang', 'den']], ['thit', 'Cây thịt', ['thit']]];
const T1_SH = { p22: '22 cm', p25: '25 cm', p28: '28 cm', p31: '31 cm', vang: 'Vàng', den: 'Đen', thit: 'kg' };
const t1Z = v => (v ? fmt(v) : '<span class="zero">0</span>');
// ẩn / hiện cột (lưu trên máy): crm, ht, st, các cột số lượng, full, le, note
const t1On = k => !hideSet('hideT1').has(k);
const t1P = () => T123_P.filter(([k]) => t1On(k));
const t1CG = () => T1_CG.map(([g, n, ks]) => [g, n, ks.filter(t1On)]).filter(x => x[2].length);
const t1Bag = () => [['full', 'Túi 50', 'Kebab vàng: số túi 50 cái'], ['le', 'Túi lẻ', '']].filter(([k]) => t1On(k));
const t1Cls = k => { const cg = t1CG(), i = cg.findIndex(g => g[2].includes(k)); return i < 0 ? 'pc' : `pc g-${cg[i][0]}${cg[i][2][0] === k ? ' gstart' : ''}`; };
const t1BagCls = k => `pc g-khac${t1Bag()[0] && t1Bag()[0][0] === k ? ' gstart' : ''}`;
const t1Head = (lead, tail, extra = '') => `<thead><tr>${lead}${t1CG().map(([g, n, ks]) => `<th class="gh g-${g} gstart" colspan="${ks.length}">${esc(n)}</th>`).join('')}${t1Bag().length ? `<th class="gh g-khac gstart" colspan="${t1Bag().length}">Đóng túi vàng</th>` : ''}${tail}</tr>
  <tr>${t1CG().map(([g, , ks]) => ks.map((k, i) => `<th class="p g-${g}${i ? '' : ' gstart'}">${T1_SH[k]}</th>`).join('')).join('')}${t1Bag().map(([k, l, t]) => `<th class="p ${t1BagCls(k).slice(3)}" title="${esc(t)}">${l}</th>`).join('')}</tr>${extra}</thead>`;
function t1ColChooser() {
  colChooser({
    title: 'Ẩn / hiện cột – Tuyến kebab 123', key: 'hideT1',
    groups: [{ name: 'Thông tin', items: [['crm', 'CRM'], ['ht', 'Hỗ trợ'], ['st', 'Tình trạng'], ['note', 'Ghi chú']] }]
      .concat(T1_CG.map(([, n, ks]) => ({ name: n, items: ks.map(k => [k, k === 'thit' ? 'Cây thịt (kg)' : T1_SH[k]]) })))
      .concat([{ name: 'Đóng túi vàng', items: [['full', 'Túi 50'], ['le', 'Túi lẻ']] }]),
    onChange: () => { t1Draw(); const b = $('#t1-cols'); if (b) b.textContent = '👁 Ẩn / hiện cột' + (hideSet('hideT1').size ? ` (ẩn ${hideSet('hideT1').size})` : ''); },
  });
}
S.t1 = { cust: {}, day: null, unsub: null, loaded: false, local: {}, timers: {} };
const t1Price = () => Object.assign({ p22: 37500, p25: 45000, p28: 0, p31: 0, vang: 2640, den: 0, thit: 125000 }, (S.cfg.t123 || {}).price || {});
const t1List = () => Object.entries(S.t1.cust).filter(([, c]) => c).map(([id, c]) => Object.assign({ id }, c, { g: t1G(c) }))
  .sort((a, b) => T123_GROUPS.findIndex(g => g[0] === a.g) - T123_GROUPS.findIndex(g => g[0] === b.g) || (a.s || 0) - (b.s || 0));
const t1Order = cid => (S.t1.day && S.t1.day.r[cid]) || {};
// số lượng 1 cột (cây thịt bản cũ lưu dạng chữ "12kg")
const t1V = (o, k) => { const v = num((o.q || {})[k]); return v > 0 ? v : k === 'thit' && o.thit ? num(String(o.thit).replace(/[^\d.,]/g, '')) : 0; };
const t1Qty = o => T123_P.reduce((a, [k]) => a + t1V(o, k), 0);
const t1Status = o => (o.st ? o.st : t1Qty(o) > 0 ? 'HOẠT ĐỘNG' : 'NGHỈ');
// kebab vàng đóng túi 50 cái: số túi 50 và túi lẻ (như cột "Số Túi 50", "Túi lẻ" của sheet)
const t1Bags = o => { const v = t1V(o, 'vang'); return { full: Math.floor(v / 50), le: v % 50 }; };
function t1Watch(d) {
  if (S.t1.unsub) S.t1.unsub();
  S.t1.day = null; S.t1.date = d;
  S.t1.unsub = S.db.doc('t123/' + d).onSnapshot(s => {
    const data = s.exists ? s.data() : { r: {} };
    S.t1.day = { date: d, r: Object.assign({}, data.r || {}), assign: Object.assign({}, data.assign || {}) };
    for (const [cid, rec] of Object.entries(S.t1.local)) S.t1.day.r[cid] = deepMerge(JSON.parse(JSON.stringify(S.t1.day.r[cid] || {})), rec);
    if (S.view === 't123') { const a = document.activeElement; if (a && a.closest && a.closest('#t1-table')) t1Totals(); else if ($('#t1-table')) t1Draw(); else render(); }
    else if (S.view === 'don' && S.date === d) { const a = document.activeElement; if (a && a.closest && a.closest('#d-report')) updateDayTotals(); else { drawSrcChips(); refreshRep(); } }
  }, e => toast('Tuyến 123: ' + dbErr(e).message, true));
}
// khách tuyến 123 đang HOẠT ĐỘNG của 1 ngày thành "đơn" dạng Đơn hàng ngày (chỉ để báo cáo / thống kê, đóng túi):
// túi 22–31 cm → bánh 22–31 cm, kebab vàng / đen (cái) → bánh mì kebab / mè đen, cây thịt 5 / 12 / 18 kg → 1 cây
const T1_CAY = { 5: 'caythit5kg', 12: 'caythit12kg', 18: 'caythit18kg' };
function t1AsOrders(day, cust) {
  if (!day) return [];
  const r = day.r || {}, as = day.assign || {}, gName = Object.fromEntries(T123_GROUPS);
  return Object.entries(cust || {}).filter(([, c]) => c).map(([id, c]) => {
    const o = r[id] || {};
    if (t1Status(o) !== 'HOẠT ĐỘNG') return null;
    const q = {}, g = t1G(c), cay = T1_CAY[t1V(o, 'thit')];
    for (const [k, , pid] of T123_P) if (pid && t1V(o, k) > 0) q[pid] = t1V(o, k);
    if (cay) q[cay] = 1;
    return { cid: 't1:' + id, t1: true, o: { q, bill: 1, tt: c.ht ? 'HỖ TRỢ' : 'Tuyến 123', tao: o.by || '', tx: driverName(t1DriverFor(g, as)[0]) || '' },
      c: { id: 't1:' + id, crm: c.crm || '', name: c.name || '', phone: c.phone || '', q: 'Tuyến 123 · ' + (gName[g] || g), pk: 'Túi' } };
  }).filter(Boolean);
}
function t1Sum(list) {
  const q = Object.fromEntries(T123_P.map(([k]) => [k, 0]));
  let n = 0, full = 0, le = 0;
  for (const c of list) {
    const o = t1Order(c.id);
    if (t1Status(o) !== 'HOẠT ĐỘNG') continue;
    n++;
    for (const [k] of T123_P) q[k] += t1V(o, k);
    const b = t1Bags(o); full += b.full; if (b.le) le++;
  }
  const pr = t1Price(), dt = T123_P.reduce((a, [k]) => a + q[k] * (pr[k] || 0), 0);
  return { q, n, dt, full, le };
}
function viewT123(main) {
  if (!S.t1.day || S.t1.date !== S.date) { if (S.db) t1Watch(S.date); }
  const d = S.date, f = t1F(), pr = t1Price();
  main.innerHTML = `
    <div class="card" style="display:grid;gap:12px">
      <div class="daybar">
        <button class="btn sm" id="t1-prev" aria-label="Ngày trước">◀</button>
        <input type="date" class="in" id="t1-date" value="${d}" style="border:1px solid var(--line);border-radius:6px;padding:5px 8px;background:var(--input)">
        <button class="btn sm" id="t1-next" aria-label="Ngày sau">▶</button>
        <button class="btn sm" id="t1-today">Hôm nay</button>
        <span class="date-big">Tuyến kebab 123 · ${vn(d)}</span><span class="dow">${dow(d)}</span>
        <span class="grow"></span>
        <button class="btn sm p-nguoigiao" id="t1-drv" title="Chọn nhân viên giao cho từng tuyến">👤 Người giao</button>
        <button class="btn sm" id="t1-print" title="In báo cáo tất cả hoặc theo bộ lọc đang chọn">🖨 In báo cáo</button>
        <button class="btn sm p-t123Nhap" id="t1-copy" title="Lấy số lượng của ngày gần nhất trước đó làm sẵn">Chép số ngày trước</button>
      </div>
      ${khoBar('t123', d)}
      ${can('t123Nhap') ? '' : '<p class="ro-note">👁 Chế độ xem – tài khoản của bạn không nhập / sửa đơn Tuyến 123.</p>'}
      <div id="t1-sum"></div>
      <div class="row" style="align-items:center">
        <span class="hint">Giá: ${T123_P.map(([k, l, , u]) => `${esc(l)} ${pr[k] ? fmt(pr[k]) + 'đ/' + u : '<b style="color:var(--bad)">chưa có</b>'}`).join(' · ')}</span>
        <span class="grow"></span>
        <button class="btn sm p-gia" id="t1-price">Sửa giá</button><button class="btn sm p-khach" id="t1-add">+ Khách tuyến</button>
        <button class="btn sm p-nhap" id="t1-import">Cập nhật từ sheet</button><button class="btn sm" id="t1-csv">Tải Excel (CSV)</button>
      </div>
    </div>
    <div class="row srch-row">
      <label class="field grow" style="min-width:200px">Tìm khách (tên, CRM, SĐT, ghi chú)<input id="t1f-q" value="${esc(f.q)}" placeholder="VD: K025 hoặc Tô Ký"></label>
    </div>
    <div class="row">
      <div class="field">Tuyến<div class="seg" id="t1f-g">${[['', 'Tất cả']].concat(T123_GROUPS).map(([g, n]) => `<button data-g="${g}" class="${f.g === g ? 'on' : ''}">${esc(n)}</button>`).join('')}</div></div>
      <button class="btn" id="t1-cols" title="Chọn cột muốn hiện / ẩn trên bảng">👁 Ẩn / hiện cột${hideSet('hideT1').size ? ` (ẩn ${hideSet('hideT1').size})` : ''}</button>
    </div>
    <div id="t1-table"></div>`;
  const go = nd => { watchDay(nd); render(); };
  $('#t1-prev').onclick = () => go(addDays(d, -1)); $('#t1-next').onclick = () => go(addDays(d, 1)); $('#t1-today').onclick = () => go(today());
  $('#t1-date').onchange = e => e.target.value && go(e.target.value);
  $('#t1-price').onclick = t1EditPrice; $('#t1-add').onclick = () => t1EditCust(null); $('#t1-import').onclick = t1Import;
  $('#t1-copy').onclick = () => need('t123Nhap') && guard(t1CopyPrev);
  $('#t1-csv').onclick = () => guard(() => saveFile(`tuyen-123-${d}.csv`, '﻿' + toCsv(t1Rows()), 'text/csv'));
  $('#t1-print').onclick = t1Print; $('#t1-drv').onclick = t1EditDrivers; $('#t1-cols').onclick = t1ColChooser; bindKhoBar(d);
  let qt; $('#t1f-q').oninput = e => { clearTimeout(qt); qt = setTimeout(() => { f.q = e.target.value; t1SaveF(); t1Draw(); }, 220); };
  $$('#t1f-g button').forEach(b => b.onclick = () => { f.g = b.dataset.g; t1SaveF(); $$('#t1f-g button').forEach(x => x.classList.toggle('on', x === b)); t1Draw(); });
  t1Draw();
}
// ---- lọc theo yêu cầu: ô tìm + chọn tuyến + dòng lọc dưới tiêu đề bảng {crm, ht, st, full, le, gc, p: {cột: 'co' | 'trong'}}
const t1F = () => { const f = S.t1f || (S.t1f = store('t1f') || {}); f.q = f.q || ''; f.g = f.g || ''; f.c = Object.assign({ p: {} }, f.c || {}); return f; };
const t1SaveF = () => store('t1f', t1F());
const t1FCount = () => { const f = t1F(); return [f.q.trim(), f.g].filter(Boolean).length + ['crm', 'ht', 'st', 'full', 'le', 'gc'].filter(k => f.c[k]).length + Object.values(f.c.p).filter(Boolean).length; };
function t1Pass(c) {
  const f = t1F(), x = f.c, o = t1Order(c.id), qn = norm(f.q), b = t1Bags(o);
  const yes = (v, has) => !v || (v === 'co') === has;
  if (f.g && c.g !== f.g) return false;
  if (qn && ![c.name, c.crm, c.phone, c.note, o.gc].some(v => norm(v).includes(qn)) && !keyOf(c.phone).includes(qn.replace(/\D/g, '') || '§')) return false;
  if (!yes(x.crm, !!c.crm) || !yes(x.ht, !!c.ht) || !yes(x.full, b.full > 0) || !yes(x.le, b.le > 0)) return false;
  if (x.st && t1Status(o) !== x.st) return false;
  if (x.gc && (x.gc === 'ngay' ? !o.gc : !(c.note || o.gc))) return false;
  return Object.entries(x.p).every(([k, v]) => yes(v, t1V(o, k) > 0));
}
function t1FltText() {
  const f = t1F(), x = f.c, cn = (v, a, b) => (v === 'co' ? a : b), out = [];
  if (f.q.trim()) out.push(`Tìm "${f.q.trim()}"`);
  if (f.g) out.push(T123_GROUPS.find(g => g[0] === f.g)[1]);
  if (x.crm) out.push(cn(x.crm, 'Có mã CRM', 'Chưa có mã CRM'));
  if (x.ht) out.push(cn(x.ht, 'Khách hỗ trợ', 'Không hỗ trợ'));
  if (x.st) out.push('Tình trạng: ' + x.st);
  for (const [k, v] of Object.entries(x.p)) if (v) out.push(`${k === 'thit' ? 'Cây thịt' : T1_SH[k]}: ${cn(v, 'có', 'trống')}`);
  if (x.full) out.push('Túi 50: ' + cn(x.full, 'có', 'trống'));
  if (x.le) out.push('Túi lẻ: ' + cn(x.le, 'có', 'trống'));
  if (x.gc) out.push(x.gc === 'ngay' ? 'Có ghi chú ngày' : 'Có ghi chú');
  return out.join(' · ');
}
function t1FRow() {
  const x = t1F().c, n = t1FCount(), yn = [['co', 'Có'], ['trong', 'Trống']];
  return `<tr class="flt">${t1On('crm') ? `<th class="stick s-crm">${fSel('crm', [['co', 'Có mã'], ['khong', 'Chưa có']], x.crm || '', 'CRM')}</th>` : ''}
    <th class="stick s-cust">${n ? `<button class="btn sm" data-t1clear>✕ Xóa lọc (${n})</button>` : '<span class="muted small">▼ Lọc theo cột</span>'}</th>
    ${t1On('ht') ? `<th>${fSel('ht', [['co', 'Hỗ trợ'], ['khong', 'Không']], x.ht || '', 'hỗ trợ')}</th>` : ''}
    ${t1On('st') ? `<th>${fSel('st', [['HOẠT ĐỘNG', 'HOẠT ĐỘNG'], ['NGHỈ', 'NGHỈ']], x.st || '', 'tình trạng')}</th>` : ''}
    ${t1P().map(([k]) => `<th class="pf ${t1Cls(k).slice(3)}">${fSel('p:' + k, yn, x.p[k] || '', T1_SH[k])}</th>`).join('')}
    ${t1Bag().map(([k, l]) => `<th class="pf ${t1BagCls(k).slice(3)}">${fSel(k, yn, x[k] || '', l.toLowerCase())}</th>`).join('')}
    ${t1On('note') ? `<th>${fSel('gc', [['co', 'Có ghi chú'], ['ngay', 'Có ghi chú ngày']], x.gc || '', 'ghi chú')}</th>` : ''}<th></th></tr>`;
}
function t1ClearF() { const f = t1F(); f.q = ''; f.g = ''; f.c = { p: {} }; t1SaveF(); const q = $('#t1f-q'); if (q) q.value = ''; $$('#t1f-g button').forEach(b => b.classList.toggle('on', !b.dataset.g)); t1Draw(); }
// vẽ bảng tóm tắt + bảng nhập theo bộ lọc (không đụng ô tìm để gõ không bị mất chữ)
function t1Draw() {
  const el = $('#t1-table'), sumEl = $('#t1-sum'); if (!el || !sumEl) return;
  const all0 = t1List(), list = all0.filter(t1Pass), nf = t1FCount();
  const sums = T123_GROUPS.map(([g, name]) => ({ g, name, ...t1Sum(list.filter(c => c.g === g)) })), all = t1Sum(list);
  const cell = (v, key, cls = '') => `<td class="n ${cls}" data-tt="${key}">${t1Z(v)}</td>`;
  sumEl.innerHTML = `${nf ? `<div class="t1flt"><span>🔎 Đang lọc <b>${list.length}</b>/${all0.length} khách: ${esc(t1FltText())}</span><button class="btn sm" data-t1clear>✕ Xóa lọc</button></div>` : ''}
    <div class="tw"><table class="orders t1sum">${t1Head('<th rowspan="2">Tuyến</th><th class="n" rowspan="2">Khách giao</th>', '<th class="n" rowspan="2">Doanh thu (đ)</th>')}<tbody>
      ${sums.filter(x => !nf || list.some(c => c.g === x.g)).concat([Object.assign({ g: 'all', name: nf ? 'TỔNG (theo lọc)' : 'TỔNG', tot: 1 }, all)]).map(s => `<tr${s.tot ? ' class="tot"' : ''}><td><b>${esc(s.name)}</b>${!s.tot && t1DrvLabel(s.g) ? `<div class="small muted">👤 ${esc(t1DrvLabel(s.g))}</div>` : ''}</td>${cell(s.n, 'n:' + s.g)}${t1P().map(([k]) => cell(s.q[k], k + ':' + s.g, t1Cls(k))).join('')}${t1Bag().map(([k]) => cell(s[k], k + ':' + s.g, t1BagCls(k))).join('')}${cell(s.dt, 'dt:' + s.g)}</tr>`).join('')}
    </tbody></table></div>`;
  el.innerHTML = all0.length ? t1TableHtml(list, sums, all0.length) : `<div class="card empty"><div class="big">Chưa có khách tuyến 123</div><p class="hint">Bấm "Cập nhật từ sheet" và dán sheet 2-KHÁCH TUYẾN 123, hoặc "+ Khách tuyến".</p></div>`;
  $$('[data-t1clear]').forEach(b => b.onclick = t1ClearF);
  $$('select[data-f]', el).forEach(sel => sel.onchange = () => {
    const x = t1F().c, k = sel.dataset.f;
    if (k.startsWith('p:')) x.p[k.slice(2)] = sel.value; else x[k] = sel.value;
    t1SaveF(); t1Draw();
  });
  t1Bind();
  const tb = $('.t1t', el); if (tb) fixStickyTops(tb);
}
const t1Cols = () => 2 + ['crm', 'ht', 'st', 'note'].filter(t1On).length + t1P().length + t1Bag().length;
function t1TableHtml(list, sums, total) {
  const T1_COLS = t1Cols(), nInfo = ['ht', 'st'].filter(t1On).length;
  let html = list.length ? '' : `<tr><td colspan="${T1_COLS}" class="muted" style="padding:18px 12px"><span class="grp-l">Không có khách nào khớp bộ lọc.</span></td></tr>`;
  for (const s of sums) {
    const rows = list.filter(c => c.g === s.g);
    if (!rows.length) continue;
    html += `<tr class="grp"><td colspan="${T1_COLS}"><span class="grp-l">${esc(s.name)} · ${rows.length} khách${t1DrvLabel(s.g) ? ' · 👤 ' + esc(t1DrvLabel(s.g)) : ''}</span></td></tr>
      <tr class="t1tot">${t1On('crm') ? '<td class="stick s-crm"></td>' : ''}<td class="cust stick"><b>TỔNG BÁNH ${esc(s.name.toUpperCase())}</b><div class="sub">Doanh thu <b data-tt="dt:${s.g}">${fmt(s.dt)}</b>đ${nInfo ? '' : ` · <span data-tt="n:${s.g}">${fmt(s.n)}</span> khách giao`}</div></td>
        ${nInfo ? `<td colspan="${nInfo}" class="small"><span data-tt="n:${s.g}">${fmt(s.n)}</span> khách giao</td>` : ''}${t1P().map(([k]) => `<td class="${t1Cls(k)}" data-tt="${k}:${s.g}">${t1Z(s.q[k])}</td>`).join('')}
        ${t1Bag().map(([k]) => (k === 'full' ? `<td class="${t1BagCls(k)}" data-tt="full:${s.g}">${t1Z(s.full)}</td>` : `<td class="${t1BagCls(k)}">lẻ <span data-tt="le:${s.g}">${t1Z(s.le)}</span></td>`)).join('')}<td colspan="${t1On('note') ? 2 : 1}"></td></tr>`;
    let sub = null;
    for (const c of rows) {
      if ((c.sub || '') !== sub) { sub = c.sub || ''; if (sub) html += `<tr class="t1sub"><td colspan="${T1_COLS}"><span class="grp-l">↳ ${esc(sub)}</span></td></tr>`; }
      html += t1RowHtml(c);
    }
  }
  return `<div class="tw otw"><table class="orders t1t${t1On('crm') ? '' : ' no-crm'}">${t1Head(`${t1On('crm') ? '<th class="stick s-crm" rowspan="2">CRM</th>' : ''}<th class="stick s-cust" rowspan="2">Khách hàng · SĐT</th>${t1On('ht') ? '<th rowspan="2" title="Khách hỗ trợ">Hỗ trợ</th>' : ''}${t1On('st') ? '<th rowspan="2">Tình trạng</th>' : ''}`, `${t1On('note') ? '<th rowspan="2">Ghi chú</th>' : ''}<th rowspan="2"></th>`, t1FRow())}<tbody>${html}</tbody></table></div>
    <p class="hint" style="margin-top:8px">${list.length < total ? `Đang hiện ${list.length}/${total}` : list.length} khách. Bánh mì 22–31 cm nhập theo túi, kebab VÀNG / ĐEN theo cái, cây thịt theo kg. Gõ là tự lưu; có số lượng thì tự HOẠT ĐỘNG. Túi 50 / túi lẻ tự tính từ số VÀNG.</p>`;
}
function t1RowHtml(c) {
  const o = t1Order(c.id), st = t1Status(o), b = t1Bags(o);
  return `<tr data-t1="${esc(c.id)}" class="${st === 'HOẠT ĐỘNG' ? 'has-order' : ''}">
    ${t1On('crm') ? `<td class="stick s-crm cedit" data-cf="crm" title="${esc(c.crm || '')} – bấm để sửa">${esc(c.crm || '–')}</td>` : ''}
    <td class="cust stick cedit" data-cf="name" title="Bấm để sửa tên, SĐT, ghi chú của khách"><b>${esc(c.name)}</b>${c.phone ? `<div class="sub mono">${esc(c.phone)}</div>` : ''}</td>
    ${t1On('ht') ? `<td class="t1ht"><label class="htlab${c.ht ? ' on' : ''}"><input type="checkbox" data-ht ${c.ht ? 'checked' : ''} aria-label="Hỗ trợ">${c.ht ? 'HỖ TRỢ' : ''}</label></td>` : ''}
    ${t1On('st') ? `<td><select class="in st-sel${st === 'HOẠT ĐỘNG' ? ' st-on' : ''}" data-k="st"><option value="">${st === 'HOẠT ĐỘNG' && !o.st ? 'HOẠT ĐỘNG' : 'NGHỈ'} (tự)</option><option ${o.st === 'HOẠT ĐỘNG' ? 'selected' : ''}>HOẠT ĐỘNG</option><option ${o.st === 'NGHỈ' ? 'selected' : ''}>NGHỈ</option></select></td>` : ''}
    ${t1P().map(([k, l]) => { const v = t1V(o, k); return `<td class="${t1Cls(k)}"><input class="q ${v > 0 ? 'has' : ''}" data-q="${k}" inputmode="decimal" value="${v ? esc(v) : ''}" aria-label="${esc(l)}" title="${esc(l)}"></td>`; }).join('')}
    ${t1On('full') ? `<td class="${t1BagCls('full')}" data-out="full">${b.full || ''}</td>` : ''}${t1On('le') ? `<td class="${t1BagCls('le')}" data-out="le">${b.le ? '1 túi ' + b.le : ''}</td>` : ''}
    ${t1On('note') ? `<td class="t1note">${c.note ? `<div class="sub">${esc(c.note)}</div>` : ''}<input class="in t1gc" data-k="gc" value="${esc(o.gc || '')}" placeholder="ghi chú ngày" aria-label="Ghi chú ngày"></td>` : ''}
    <td><button class="btn sm ghost" data-edit title="Sửa khách">⋯</button></td></tr>`;
}
function t1Patch(cid, patch) {
  if (!need('t123Nhap')) return;
  const d = S.t1.date;
  S.t1.day.r[cid] = deepMerge(JSON.parse(JSON.stringify(S.t1.day.r[cid] || {})), patch);
  patch.at = nowStr(); if (S.me) patch.by = S.me;
  S.t1.local[cid] = deepMerge(S.t1.local[cid] || {}, patch);
  if (S.t1.timers[cid]) clearTimeout(S.t1.timers[cid]); else { pendingWrites++; setSync(); }
  S.t1.timers[cid] = setTimeout(() => {
    pendingWrites--; delete S.t1.timers[cid];
    const rec = S.t1.local[cid]; delete S.t1.local[cid];
    mergeInto('t123/' + d, { r: { [cid]: rec } }, { date: d }).then(() => khoOutLater('t123', d)).catch(e => toast(e.message, true));
  }, 700);
}
function t1Bind() {
  if (!can('t123Nhap')) $$('#t1-table input[data-q], #t1-table input[data-k], #t1-table select[data-k], #t1-table input[data-ht]').forEach(x => { x.disabled = true; });
  $$('#t1-table tr[data-t1]').forEach(tr => {
    const cid = tr.dataset.t1;
    const after = () => {
      const o = t1Order(cid), st = t1Status(o), sel = $('select[data-k=st]', tr), b = t1Bags(o);
      tr.classList.toggle('has-order', st === 'HOẠT ĐỘNG');
      if (sel) { sel.classList.toggle('st-on', st === 'HOẠT ĐỘNG'); sel.options[0].textContent = (t1Qty(o) > 0 ? 'HOẠT ĐỘNG' : 'NGHỈ') + ' (tự)'; }
      const fo = $('[data-out=full]', tr), lo = $('[data-out=le]', tr);
      if (fo) fo.textContent = b.full || ''; if (lo) lo.textContent = b.le ? '1 túi ' + b.le : '';
      t1Totals();
    };
    $$('input[data-q]', tr).forEach(inp => {
      inp.addEventListener('focus', () => inp.select());
      inp.addEventListener('input', () => { const v = inp.value.trim(); t1Patch(cid, { q: { [inp.dataset.q]: v === '' ? 0 : num(v) } }); inp.classList.toggle('has', num(v) > 0); after(); });
      inp.addEventListener('keydown', e => {
        if (!['Enter', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
        e.preventDefault();
        const rows = $$('#t1-table tr[data-t1]'), nx = rows[rows.indexOf(tr) + (e.key === 'ArrowUp' ? -1 : 1)];
        const t = nx && $(`input[data-q="${inp.dataset.q}"]`, nx); if (t) { t.focus(); t.select(); }
      });
    });
    $$('input[data-k]', tr).forEach(inp => inp.addEventListener('input', () => t1Patch(cid, { [inp.dataset.k]: inp.value.trim() })));
    const ss = $('select[data-k=st]', tr); if (ss) ss.onchange = e => { t1Patch(cid, { st: e.target.value }); after(); };
    const hb = $('input[data-ht]', tr); if (hb) hb.onchange = e => guard(async () => {
      const on = e.target.checked, lab = e.target.parentElement;
      lab.classList.toggle('on', on); lab.lastChild.nodeType === 3 ? (lab.lastChild.textContent = on ? 'HỖ TRỢ' : '') : lab.append(on ? 'HỖ TRỢ' : '');
      S.t1.cust[cid] = Object.assign({}, S.t1.cust[cid], { ht: on }); await t1SaveCust(cid, { ht: on });
    });
    $('[data-edit]', tr).onclick = () => t1EditCust(cid);
    $$('[data-cf]', tr).forEach(td => td.onclick = e => {
      const sub = e.target.closest('.sub');
      editT1Inline(td, cid, sub ? 'phone' : td.dataset.cf, c => {
        const a = $('td.cust', tr), b = $('td.s-crm', tr), nt = $('td.t1note', tr);
        if (a) a.innerHTML = `<b>${esc(c.name)}</b>${c.phone ? `<div class="sub mono">${esc(c.phone)}</div>` : ''}`;
        if (b) { b.textContent = c.crm || '–'; b.title = (c.crm || '') + ' – bấm để sửa'; }
        if (nt) { let n = $('.sub', nt); if (!n && c.note) { n = document.createElement('div'); n.className = 'sub'; nt.prepend(n); } if (n) n.textContent = c.note || ''; }
      });
    });
  });
}
// o: head, note, sec {sum, det}, act, cols (Set), brk, sign
function t1PrintDoc(d, list, o) {
  const groups = T123_GROUPS.map(([g, name]) => ({ g, name, rows: list.filter(c => c.g === g) })).filter(x => x.rows.length), all = t1Sum(list);
  const C = o.cols, on = k => C.has(k), lab = k => (k === 'thit' ? 'Thịt (kg)' : T1_SH[k]), P = T123_P.filter(([k]) => on(k));
  const sec = Object.assign({ sum: true, det: true }, o.sec || {});
  const bagTh = cls => `${on('full') ? `<th class="n">Túi 50</th>` : ''}${on('le') ? `<th${cls}>Túi lẻ</th>` : ''}`;
  const sumRow = (name, s, cls = '') => `<tr class="${cls}"><td><b>${esc(name)}</b></td><td class="n">${fmt(s.n)}</td>${P.map(([k]) => `<td class="n">${s.q[k] ? fmt(s.q[k]) : ''}</td>`).join('')}${on('full') ? `<td class="n">${fmt(s.full)}</td>` : ''}${on('le') ? `<td class="n">${fmt(s.le)}</td>` : ''}<td class="n">${fmt(s.dt)}</td></tr>`;
  let det = '', gi = 0;
  if (sec.det) for (const x of groups) {
    const rows = o.act ? x.rows.filter(c => t1Status(t1Order(c.id)) === 'HOẠT ĐỘNG') : x.rows, s = t1Sum(rows);
    if (!rows.length) continue;
    det += `<section${o.brk && (gi++ || sec.sum) ? ' style="break-before:page"' : ''}><h4 class="pgh">${esc(x.name)} · ${rows.length} khách${(S.drivers || []).length && driverName(t1DriverFor(x.g, S.t1.day && S.t1.day.assign)[0]) ? ' · Người giao: ' + esc(driverName(t1DriverFor(x.g, S.t1.day && S.t1.day.assign)[0])) : ''}</h4><table class="t1p"><thead><tr><th class="n">STT</th>${on('ht') ? '<th>Hỗ trợ</th>' : ''}${on('crm') ? '<th>CRM</th>' : ''}<th>Khách hàng</th>${on('phone') ? '<th>SĐT</th>' : ''}${on('st') ? '<th>Tình trạng</th>' : ''}${P.map(([k]) => `<th class="n">${lab(k)}</th>`).join('')}${bagTh('')}${on('note') ? '<th>Ghi chú</th>' : ''}</tr></thead><tbody>
      ${rows.map((c, i) => { const od = t1Order(c.id), b = t1Bags(od); return `<tr><td class="n">${i + 1}</td>${on('ht') ? `<td>${c.ht ? 'HỖ TRỢ' : ''}</td>` : ''}${on('crm') ? `<td>${esc(c.crm || '')}</td>` : ''}<td>${esc(c.name)}</td>${on('phone') ? `<td class="nowrap">${esc(c.phone || '')}</td>` : ''}${on('st') ? `<td>${t1Status(od)}</td>` : ''}${P.map(([k]) => `<td class="n">${t1V(od, k) ? fmt(t1V(od, k)) : ''}</td>`).join('')}${on('full') ? `<td class="n">${b.full || ''}</td>` : ''}${on('le') ? `<td>${b.le ? '1 túi ' + b.le : ''}</td>` : ''}${on('note') ? `<td>${esc([c.note, od.gc].filter(Boolean).join(' · '))}</td>` : ''}</tr>`; }).join('')}
      <tr class="tot"><td colspan="${2 + ['ht', 'crm', 'phone', 'st'].filter(on).length}"><b>TỔNG ${esc(x.name.toUpperCase())}</b> · ${s.n} khách giao · doanh thu ${fmt(s.dt)}đ</td>${P.map(([k]) => `<td class="n">${s.q[k] ? fmt(s.q[k]) : ''}</td>`).join('')}${on('full') ? `<td class="n">${fmt(s.full)}</td>` : ''}${on('le') ? `<td>${s.le ? s.le + ' túi lẻ' : ''}</td>` : ''}${on('note') ? '<td></td>' : ''}</tr></tbody></table>${o.brk && o.sign ? signHtml() : ''}</section>`;
  }
  return `<h2 style="text-align:center;margin-bottom:4px">${esc(o.head || 'BÁO CÁO TUYẾN KEBAB 123')} · NGÀY ${vn(d)}</h2>
    <p class="hint" style="text-align:center;margin:0 0 4px">${dow(d)} · ${all.n} khách giao · Doanh thu ${fmt(all.dt)}đ</p>
    ${o.note ? `<p style="text-align:center;margin:0 0 12px"><b>Chọn in:</b> ${esc(o.note)}</p>` : '<div style="height:8px"></div>'}
    ${sec.sum ? `<table class="t1p"><thead><tr><th>Tuyến</th><th class="n">Khách giao</th>${P.map(([k]) => `<th class="n">${lab(k)}</th>`).join('')}${bagTh(' class="n"')}<th class="n">Doanh thu (đ)</th></tr></thead>
      <tbody>${groups.map(x => sumRow(x.name, t1Sum(x.rows))).join('')}${sumRow('TỔNG', all, 'tot')}</tbody></table>` : ''}
    ${det}${o.sign && !(o.brk && sec.det) ? signHtml() : ''}<p class="hint" style="margin-top:12px">In lúc ${nowStr()}</p>`;
}
const T1_PRINT_COLS = () => [['ht', 'Hỗ trợ'], ['crm', 'CRM'], ['phone', 'SĐT'], ['st', 'Tình trạng']].concat(T123_P.map(([k]) => [k, k === 'thit' ? 'Cây thịt (kg)' : T1_SH[k]])).concat([['full', 'Túi 50'], ['le', 'Túi lẻ'], ['note', 'Ghi chú']]);
function t1Print() {
  const d = S.t1.date || S.date, all0 = t1List(), flist = all0.filter(t1Pass), fset = new Set(flist.map(c => c.id)), note = t1FCount() ? t1FltText() : '';
  const act = c => t1Status(t1Order(c.id)) === 'HOẠT ĐỘNG';
  const n = (f) => all0.filter(f).length;
  printModal({
    title: 'In theo yêu cầu – tuyến kebab 123 ' + vn(d), key: 'prT1', defTitle: 'BÁO CÁO TUYẾN KEBAB 123', unit: 'khách', nAll: all0.length,
    flt: note ? { n: flist.length, note } : null,
    conds: [
      { key: 'g', name: 'Tuyến', items: T123_GROUPS.map(([g, name]) => [g, name, n(c => c.g === g)]) },
      { key: 'ht', name: 'Hỗ trợ', items: [['co', 'Khách hỗ trợ', n(c => c.ht)], ['khong', 'Không hỗ trợ', n(c => !c.ht)]] },
    ],
    sections: [['sum', 'Bảng tổng theo tuyến'], ['det', 'Danh sách / chi tiết từng khách']], extra: [['act', 'Chỉ in khách có hàng (HOẠT ĐỘNG)', true]],
    cols: T1_PRINT_COLS(), colOn: k => k === 'phone' || t1On(k),
    build: o => {
      const list = all0.filter(c => (o.scope !== 'flt' || fset.has(c.id)) && o.cond.g.has(c.g) && o.cond.ht.has(c.ht ? 'co' : 'khong'));
      return { count: o.x.act ? list.filter(act).length : list.length, name: `bao-cao-tuyen-123-${d}${list.length === all0.length ? '' : '-chon'}.html`, title: `${o.head} ${vn(d)}`,
        body: t1PrintDoc(d, list, { head: o.head, note: [o.scope === 'flt' ? note : '', o.condNote].filter(Boolean).join(' · '), sec: o.sec, act: o.x.act, cols: o.cols, brk: o.brk, sign: o.sign }) };
    },
  });
}
function t1Totals() {
  const ids = new Set($$('#t1-table tr[data-t1]').map(tr => tr.dataset.t1)), list = t1List().filter(c => ids.has(c.id)), groups = T123_GROUPS.map(([g]) => [g, t1Sum(list.filter(c => c.g === g))]).concat([['all', t1Sum(list)]]);
  for (const [g, s] of groups) {
    $$(`[data-tt$=":${g}"]`).forEach(el => {
      const k = el.dataset.tt.split(':')[0];
      el.innerHTML = t1Z(k === 'n' ? s.n : k === 'dt' ? s.dt : k === 'full' ? s.full : k === 'le' ? s.le : s.q[k]);
    });
  }
}
async function t1CopyPrev() {
  const d = S.t1.date;
  const snap = await S.db.collection('t123').where('date', '<', d).orderBy('date', 'desc').limit(1).get().catch(e => { throw dbErr(e); });
  if (!snap.docs.length) throw new Error('Chưa có ngày nào trước ' + vn(d) + ' để chép.');
  const prev = snap.docs[0].data(), has = live(S.t1.day && S.t1.day.r).some(([, o]) => t1Qty(o) > 0);
  if (has && !(await confirmBox(`Ngày ${vn(d)} đã có số lượng. Chép số của ngày ${vn(prev.date)} vào các khách CHƯA có số?`, 'Chép'))) return;
  const patch = {};
  for (const [cid, o] of live(prev.r)) {
    if (!S.t1.cust[cid] || t1Qty(t1Order(cid)) > 0 || !(t1Qty(o) > 0)) continue;
    patch[cid] = { q: Object.fromEntries(T123_P.map(([k]) => [k, t1V(o, k)]).filter(([, v]) => v)), at: nowStr(), by: S.me || '' };
  }
  if (!Object.keys(patch).length) return toast('Không có gì để chép');
  await mergeInto('t123/' + d, { r: patch }, { date: d }); khoOutLater('t123', d);
  toast(`Đã chép ${Object.keys(patch).length} khách từ ngày ${vn(prev.date)}`);
}
function t1EditPrice() {
  if (!need('gia')) return;
  const pr = t1Price();
  modal({
    title: 'Giá bán tuyến 123 (tính doanh thu)', ok: 'Lưu giá',
    body: `<div class="fgrid">${T123_P.map(([k, l, , u]) => `<label class="field">${esc(l)} (đ / ${u})<input data-pr="${k}" inputmode="numeric" value="${pr[k] || ''}"></label>`).join('')}</div>
      <p class="hint" style="margin-top:8px">Giá có sẵn suy ra từ ô DOANH THU trong sheet (22 cm 37.500, 25 cm 45.000, vàng 2.640, cây thịt 125.000/kg). Kiểm tra lại và điền các giá còn thiếu.</p>`,
    onOk: async root => {
      const price = {}; $$('[data-pr]', root).forEach(i => { price[i.dataset.pr] = num(i.value); });
      S.cfg.t123 = Object.assign({}, S.cfg.t123 || {}, { price });
      await setDoc('cfg/main', cfgDoc()); toast('Đã lưu giá'); render(); return true;
    },
  });
}
async function t1SaveCust(id, rec) { await mergeInto('tuyen123/khach', { c: { [id]: rec } }, { c: {} }); }
function t1EditCust(id) {
  if (!need('khach', 'thêm / sửa khách')) return;
  const c = id ? Object.assign({}, S.t1.cust[id], { g: t1G(S.t1.cust[id]) }) : { g: 't1', s: Math.max(0, ...Object.values(S.t1.cust).filter(Boolean).map(x => x.s || 0)) + 10 };
  const m = modal({
    title: id ? 'Sửa khách tuyến 123' : 'Thêm khách tuyến 123', ok: 'Lưu',
    body: `<div class="fgrid">
      <label class="field">Tuyến<select id="t1c-g">${T123_GROUPS.map(([g, n]) => `<option value="${g}" ${c.g === g ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <label class="field">CRM<input id="t1c-crm" value="${esc(c.crm || '')}"></label>
      <label class="field">SĐT<input id="t1c-phone" value="${esc(c.phone || '')}"></label>
      <label class="field" style="display:flex;flex-direction:row;gap:8px;align-items:center"><input type="checkbox" id="t1c-ht" ${c.ht ? 'checked' : ''}> Hỗ trợ</label>
      <label class="field wide">Tên khách hàng – địa chỉ<input id="t1c-name" value="${esc(c.name || '')}"></label>
      <label class="field wide">Ghi chú giao hàng<input id="t1c-note" value="${esc(c.note || '')}"></label>
      <label class="field">Thứ tự (số nhỏ đứng trước)<input id="t1c-s" type="number" value="${esc(c.s || 0)}"></label>
    </div>
    ${id && can('xoa') ? '<div style="margin-top:12px"><button class="btn danger sm" id="t1c-del">Xóa khách khỏi tuyến</button></div>' : ''}`,
    onOk: async root => {
      const v = k => $(k, root).value.trim();
      const rec = { g: v('#t1c-g'), sub: '', crm: v('#t1c-crm'), phone: v('#t1c-phone'), ht: $('#t1c-ht', root).checked, name: v('#t1c-name'), note: v('#t1c-note'), s: num(v('#t1c-s')) };
      if (!rec.name) throw new Error('Cần nhập tên khách hàng');
      const nid = id || rid('t'); S.t1.cust[nid] = rec; await t1SaveCust(nid, rec); toast('Đã lưu khách'); render(); return true;
    },
  });
  const del = $('#t1c-del', m.root);
  if (del) del.onclick = async () => {
    if (!(await confirmBox(`Xóa "${c.name}" khỏi tuyến 123? Số đã nhập các ngày trước vẫn giữ.`, 'Xóa', true))) return;
    await guard(() => t1SaveCust(id, null)); delete S.t1.cust[id]; m.close(); render();
  };
}
function t1Rows() {
  const out = [['', 'HỖ TRỢ', 'CRM', 'TÊN KHÁCH HÀNG', 'SDT', 'Tình trạng hoạt động'].concat(T123_P.map(([, l]) => l)).concat(['Số Túi 50', 'Túi lẻ', 'GHI CHÚ', 'GHI CHÚ NGÀY'])];
  const list = t1List();
  for (const [g, name] of T123_GROUPS) {
    const rows = list.filter(c => c.g === g); if (!rows.length) continue;
    const s = t1Sum(rows);
    out.push([name.toUpperCase(), '', '', 'TỔNG BÁNH ' + name.toUpperCase(), '', 'HOẠT ĐỘNG'].concat(T123_P.map(([k]) => s.q[k])).concat([s.full, '', '', '']));
    out.push(['', '', '', 'DOANH THU', '', 'HOẠT ĐỘNG', s.dt]);
    for (const c of rows) { const o = t1Order(c.id), b = t1Bags(o); out.push(['', c.ht ? 'HỖ TRỢ' : '', c.crm, c.name, c.phone, t1Status(o)].concat(T123_P.map(([k]) => t1V(o, k) || '')).concat([b.full, b.le ? '1 túi ' + b.le : '', c.note || '', o.gc || ''])); }
  }
  const all = t1Sum(list);
  out.push(['', '', '', '', '', 'TỔNG'].concat(T123_P.map(([k]) => all.q[k])).concat([all.full, '', 'Doanh thu ' + all.dt, '']));
  return out;
}
// dán sheet "2-KHÁCH TUYẾN 123" (tab 1 ngày): danh sách khách + số lượng
function parseT123(table) {
  const hi = table.findIndex((r, i) => i < 15 && r.some(c => HK(c) === 'crm') && r.some(c => HK(c).startsWith('ten khach')));
  if (hi < 0) throw new Error('Không thấy dòng tiêu đề (cần cột CRM và "Tên khách hàng"). Chọn cả sheet: Ctrl+A rồi Ctrl+C.');
  const h = table[hi].map(HK), find = f => h.findIndex(f);
  const col = { crm: find(x => x === 'crm'), name: find(x => x.startsWith('ten khach')), phone: find(x => x === 'sdt' || x.includes('dien thoai')), note: find(x => x.startsWith('ghi chu')) };
  const pc = Object.fromEntries(T123_P.map(([k, l]) => [k, find(x => keyOf(x) === keyOf(l))]));
  const body = table.slice(hi + 1), g = (r, i) => (i >= 0 && r[i] != null ? String(r[i]).replace(/\r/g, '').replace(/\s+/g, ' ').trim() : '');
  const colOf = re => { let best = -1, bn = 0; for (let i = 0; i < 30; i++) { const n = body.filter(r => re.test(norm(r[i]))).length; if (n > bn) { bn = n; best = i; } } return best; };
  const stCol = colOf(/^(hoat dong|nghi)$/), htCol = colOf(/^ho tro$/);
  const rows = []; let grp = '', sub = '', lastA = '';
  const grpOf = t => (t.includes('chieu') || t.includes('toi') ? 'chieu' : (t.match(/(\d)/) || [])[1] ? 't' + t.match(/(\d)/)[1] : '');
  for (const r of body) {
    const a = g(r, 0) || lastA; lastA = a;
    const name = g(r, col.name), nn = norm(name);
    if (nn.startsWith('tong banh tuyen')) { grp = grpOf(nn) || grp; sub = ''; continue; }
    if (!name || nn.startsWith('doanh thu') || nn === 'tong' || /^[\d.,\s]+$/.test(name)) continue;
    if (!grp) grp = grpOf(norm(a)) || 't1';
    sub = norm(a).startsWith('chieu') && !norm(a).startsWith('chieu ') ? '' : norm(a).match(/^chieu .*giao/) ? a.replace(/^chiều/i, 'Chiều –').trim() : sub;
    const q = {}; for (const [k] of T123_P) { const raw = r[pc[k]]; const n = num(String(raw == null ? '' : raw).replace(/[^\d.,]/g, '')); if (pc[k] >= 0 && n > 0) q[k] = n; }
    let phone = g(r, col.phone), note = g(r, col.note);
    if (phone && !/\d{3}/.test(phone)) { note = [phone, note].filter(Boolean).join(' · '); phone = ''; }
    const st = stCol >= 0 ? (norm(r[stCol]).startsWith('hoat') ? 'HOẠT ĐỘNG' : norm(r[stCol]) === 'nghi' ? 'NGHỈ' : '') : '';
    rows.push({ g: grp, sub, crm: g(r, col.crm).replace(/\s+/g, '').toUpperCase(), name, phone, note, ht: htCol >= 0 && norm(r[htCol]) === 'ho tro', st, q });
  }
  // dòng trùng hệt nhau (cùng tên, cùng tuyến) chỉ lấy 1
  const seen = new Set(); return rows.filter(r => { const k = r.g + '|' + keyOf(r.name); if (seen.has(k)) return false; seen.add(k); return true; });
}
function t1Import() {
  if (!need('nhap', 'nhập danh sách Tuyến 123 từ sheet')) return;
  const m = modal({
    title: 'Cập nhật tuyến 123 từ Google Sheet', ok: 'Cập nhật', wide: true,
    body: `<ol class="steps"><li>Mở sheet <b>2-KHÁCH TUYẾN 123</b>, chọn tab ngày cần lấy.</li><li>Bấm một ô, <b>Ctrl+A</b> rồi <b>Ctrl+C</b>.</li><li>Bấm vào ô dưới và <b>Ctrl+V</b>.</li></ol>
      <textarea id="t1i-text" rows="4" style="width:100%;margin-top:8px" placeholder="Dán ở đây…"></textarea><div id="t1i-res" class="hint" style="margin-top:8px"></div>
      <div class="fgrid" style="margin-top:8px">
        <label class="field" style="display:flex;flex-direction:row;gap:8px;align-items:center"><input type="checkbox" id="t1i-rep"> Thay toàn bộ danh sách khách bằng sheet (xóa khách không còn trong sheet)</label>
        <label class="field" style="display:flex;flex-direction:row;gap:8px;align-items:center"><input type="checkbox" id="t1i-q" checked> Lấy cả số lượng vào ngày</label>
        <label class="field">Ngày<input type="date" id="t1i-date" value="${S.date}"></label></div>`,
    onOk: async root => {
      if (!parsed) throw new Error('Chưa dán dữ liệu');
      const replace = $('#t1i-rep', root).checked;
      const key = r => r.g + '|' + keyOf(r.name);
      const byKey = {}; for (const [id, c] of Object.entries(S.t1.cust)) if (c) { byKey[t1G(c) + '|' + keyOf(c.name)] = id; byKey['*' + keyOf(c.name)] = byKey['*' + keyOf(c.name)] || id; }
      const next = {}, idOf = {}; let nNew = 0, s = 0;
      for (const r of parsed) {
        s += 10; let id = byKey[key(r)] || byKey['*' + keyOf(r.name)];
        if (!id || next[id]) { id = rid('t'); nNew++; }
        idOf[key(r)] = id;
        next[id] = Object.assign({}, replace ? {} : S.t1.cust[id] || {}, { g: r.g, sub: r.sub, crm: r.crm, name: r.name, phone: r.phone, note: r.note, ht: r.ht, s });
      }
      if (replace) await setDoc('tuyen123/khach', { c: next }); else await mergeInto('tuyen123/khach', { c: next }, { c: {} });
      S.t1.cust = replace ? next : Object.assign({}, S.t1.cust, next);
      if ($('#t1i-q', root).checked) {
        const d = $('#t1i-date', root).value; if (!d) throw new Error('Chọn ngày');
        const r = {};
        for (const x of parsed) {
          const auto = Object.keys(x.q).length ? 'HOẠT ĐỘNG' : 'NGHỈ';
          if (Object.keys(x.q).length || (x.st && x.st !== auto)) r[idOf[key(x)]] = Object.assign({ q: x.q, at: nowStr() }, x.st && x.st !== auto ? { st: x.st } : {});
        }
        await setDoc('t123/' + d, { date: d, r }); khoOutLater('t123', d);
      }
      toast(`Đã cập nhật ${parsed.length} khách tuyến 123 (${nNew} khách mới)`); render(); return true;
    },
  });
  let parsed = null;
  const ta = $('#t1i-text', m.root);
  ta.addEventListener('paste', e => {
    const cd = e.clipboardData; if (!cd) return;
    const html = cd.getData('text/html'), txt = cd.getData('text/plain');
    const t = (html && tableFromHtml(html)) || (txt ? tableFromText(txt) : null);
    if (!t) return;
    e.preventDefault();
    try {
      parsed = parseT123(t);
      ta.value = `(Đã dán ${t.length} dòng)`;
      const cnt = T123_GROUPS.map(([g, n]) => `${n}: ${parsed.filter(r => r.g === g).length}`).join(' · ');
      $('#t1i-res', m.root).textContent = `Đọc được ${parsed.length} khách (${cnt}), ${parsed.filter(r => Object.keys(r.q).length).length} khách có số lượng.`;
    } catch (err) { parsed = null; $('#t1i-res', m.root).textContent = err.message; }
  });
}

/* ================================================================ ĐỊNH MỨC & CÀI ĐẶT */
const cfgDoc = () => ({ caps: S.cfg.caps, products: S.cfg.products, pay: S.cfg.pay, thungWords: S.cfg.thungWords, t123: S.cfg.t123 || {}, routes: S.cfg.routes || null, at: nowStr() });
function viewSettings(main) {
  const c = JSON.parse(JSON.stringify(S.cfg));
  S.cdFrom = !!S.cfgIn;
  // danh sách sản phẩm tự lưu (chờ 0,7 giây sau lần sửa cuối) để bảng đơn hàng cập nhật ngay; định mức / thanh toán vẫn bấm Lưu cài đặt
  let pmsg = '', pt = null;
  const pstat = m => { pmsg = m; const el = $('#s-pst'); if (el) el.textContent = m; };
  const saveProds = () => {
    clearTimeout(pt);
    if (!S.cfgIn) return pstat('Đang tải cài đặt – chờ vài giây rồi sửa lại');
    pstat('Đang lưu danh sách sản phẩm…');
    pt = setTimeout(() => {
      if (c.products.some(p => !String(p.name || '').trim())) return pstat('⚠ Có sản phẩm chưa có tên – điền tên để tự lưu');
      const products = JSON.parse(JSON.stringify(c.products));
      mergeInto('cfg/main', { products, at: nowStr() }, cfgDoc()).then(() => { S.cfg.products = products; pstat('✓ Đã lưu – bảng đơn hàng đã theo danh sách này'); })
        .catch(e => { pstat(''); toast(e.message, true); });
    }, 700);
  };
  const capRows = [['tui', 'Túi đen', [...SIZES, 'K']], ['nho', 'Thùng Nhỏ', SIZES], ['chung', 'Thùng Chung', SIZES], ['dai', 'Thùng đại', SIZES], ['giay', 'Thùng giấy', SIZES], ['cay', 'Cây kebab', ['K']]];
  const draw = () => {
    main.innerHTML = `<div class="card" style="display:grid;gap:10px"><h2>Định mức đóng gói</h2>
      <p class="hint">Ô vàng = số bánh tối đa cho 1 túi / 1 thùng / 1 cây. Sửa ở đây thì định mức của mọi đơn tự tính lại.</p>
      <div class="tw caps"><table><thead><tr><th>Bao bì</th>${[...SIZES.map(s => 'Size ' + s), 'Kebab'].map(x => `<th class="n">${x}</th>`).join('')}</tr></thead><tbody>
        ${capRows.map(([k, n, cols]) => `<tr><td>${n}</td>${[...SIZES, 'K'].map(s => `<td class="n">${cols.includes(s) ? `<input data-cap="${k}.${s}" inputmode="numeric" value="${esc((c.caps[k] || {})[s] || '')}">` : ''}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div>
      <ul class="hint" style="margin:0;padding-left:18px"><li>Đóng <b>TÚI ĐEN</b> (giao trong TP): bánh đóng túi đen; kebab đóng túi đen riêng.</li>
        <li>Đóng <b>THÙNG</b> (gửi chành / Bà Tám / gửi tàu): chọn thùng nhỏ nhất đủ chứa: Thùng giấy → Nhỏ → Chung → Đại; vượt Thùng đại thì thêm thùng; kebab đóng cây.</li>
        <li>Đơn nhiều size: mỗi bánh chiếm 1/định mức của túi/thùng, cộng lại rồi làm tròn lên.</li></ul>
      <label class="field">Khu vực hoặc ghi chú có các chữ này thì tự chọn đóng THÙNG (cách nhau dấu phẩy)<input id="s-words" value="${esc(c.thungWords)}"></label>
    </div>
    <div class="card" style="display:grid;gap:10px"><h2>Sản phẩm (các cột số lượng)</h2>
      <div class="tw prods"><table><thead><tr><th title="Nắm ⠿ kéo lên / xuống để đổi thứ tự cột"></th><th>Tên đầy đủ (giống tiêu đề cột trong sheet)</th><th>Nhóm (màu cột)</th><th>Tên cột trên bảng</th><th>Cái / túi</th><th title="Trọng lượng 1 đơn vị đặt hàng (1 túi / 1 cái / 1 cây…) – để tính tổng kg người giao chở mỗi ca">Kg / đơn vị</th><th title="Giá bán 1 đơn vị đặt hàng – để tính doanh thu mỗi ca giao">Giá bán / đơn vị (đ)</th><th>Loại tính đóng gói</th><th>Hiện</th><th></th></tr></thead><tbody>
        ${c.products.map((p, i) => `<tr data-i="${i}"><td><button type="button" class="grip" data-grip title="Kéo để đổi thứ tự" aria-label="Kéo để đổi thứ tự ${esc(p.name)}">⠿</button></td><td><input class="in" data-k="name" value="${esc(p.name)}" style="width:100%;min-width:220px"></td><td><select class="in" data-k="grp"><option value="">Tự (${esc(GROUPS[groupOf(Object.assign({}, p, { grp: '' }))].name)})</option>${Object.entries(GROUPS).map(([k, g]) => `<option value="${k}" ${p.grp === k ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select></td>
          <td><input class="in" data-k="short" value="${esc(prodShort(p))}" style="width:150px"></td>
          <td><input class="in" data-k="per" inputmode="numeric" value="${esc(perOf(p))}" style="width:64px;text-align:right" title="TỔNG CÁI = (tổng túi + bánh tuyến) × số này"></td>
          <td><input class="in" data-k="kg" inputmode="decimal" value="${p.kg ? esc(p.kg) : ''}" style="width:72px;text-align:right" placeholder="${giaGoiY(p).kg ? esc(fmt(giaGoiY(p).kg)) + ' (tự)' : 'kg'}" title="Trọng lượng 1 đơn vị đặt hàng (kg)"></td>
          <td><input class="in" data-k="gia" inputmode="numeric" value="${p.gia ? esc(p.gia) : ''}" style="width:104px;text-align:right" placeholder="${giaGoiY(p).gia ? esc(fmt(giaGoiY(p).gia)) + ' (tự)' : 'đồng'}" title="Giá bán 1 đơn vị đặt hàng (đồng)"></td>
          <td><select class="in" data-k="size">${Object.entries(SIZE_LABEL).map(([k, n]) => `<option value="${k}" ${p.size === k ? 'selected' : ''}>${n}</option>`).join('')}</select></td>
          <td><input type="checkbox" data-k="show" ${p.show !== false ? 'checked' : ''}></td>
          <td class="nowrap"><button class="btn sm ghost" data-up ${i ? '' : 'disabled'} aria-label="Lên">↑</button><button class="btn sm ghost" data-down ${i < c.products.length - 1 ? '' : 'disabled'} aria-label="Xuống">↓</button><button class="btn sm ghost danger" data-del aria-label="Xóa">✕</button></td></tr>`).join('')}
      </tbody></table></div>
      <div class="row" style="align-items:center"><button class="btn" id="s-addp">+ Thêm sản phẩm</button><button class="btn" id="s-gia" title="Nhận diện tên sản phẩm, điền Giá bán / Kg theo bảng giá bán sỉ An Tâm">💲 Điền giá theo bảng giá</button><span class="hint">Nắm <b>⠿</b> kéo thả để đổi thứ tự cột (hoặc bấm ↑ ↓). Danh sách sản phẩm <b>tự lưu</b> – bảng Đơn hàng ngày, báo cáo, bản in tự theo đúng thứ tự, tên cột, nhóm màu này.</span><span class="hint" id="s-pst">${esc(pmsg)}</span></div>
    </div>
    <div class="card" style="display:grid;gap:10px"><h2>Tuyến giao hàng</h2>
      <p class="hint" style="margin:0">${routes().length} tuyến: ${routes().map(r => esc(r.code)).join(', ')}. Đơn hàng ngày tự chia đơn vào tuyến theo khu vực / địa chỉ của khách; chọn tay ở cột Tuyến thì nhớ cho khách.</p>
      <div><button class="btn" id="s-routes">🚚 Sửa tuyến & quy tắc chia</button></div></div>
    <div class="card" style="display:grid;gap:10px"><h2>Tình trạng thanh toán</h2>
      <label class="field">Các lựa chọn (cách nhau dấu phẩy)<input id="s-pay" value="${esc((c.pay || []).join(', '))}"></label></div>
    <div class="row"><button class="btn pri" id="s-save">Lưu cài đặt</button><button class="btn" id="s-reset">Khôi phục định mức theo sheet</button><span class="hint" id="s-st"></span></div>`;
    const dirty = () => { main.firstElementChild.dataset.dirty = '1'; $('#s-st').textContent = 'Có thay đổi chưa lưu'; };
    $$('[data-cap]', main).forEach(i => i.oninput = () => { const [k, s] = i.dataset.cap.split('.'); c.caps[k] = c.caps[k] || {}; c.caps[k][s] = num(i.value); dirty(); });
    $$('tr[data-i]', main).forEach(tr => {
      const p = c.products[+tr.dataset.i];
      $$('[data-k]', tr).forEach(i => i.oninput = i.onchange = () => { const k = i.dataset.k; p[k] = i.type === 'checkbox' ? i.checked : (k === 'kg' || k === 'gia') ? (num(i.value) || 0) : i.value; saveProds(); });
      const mv = d => { const i = +tr.dataset.i, j = i + d; [c.products[i], c.products[j]] = [c.products[j], c.products[i]]; draw(); saveProds(); };
      $('[data-up]', tr).onclick = () => mv(-1); $('[data-down]', tr).onclick = () => mv(1);
      $('[data-grip]', tr).onpointerdown = e => dragRow(e, tr);
      $('[data-del]', tr).onclick = async () => { if (await confirmBox(`Xóa sản phẩm "${p.name}"? Số lượng đã nhập của sản phẩm này sẽ không còn hiện.`, 'Xóa', true)) { c.products.splice(+tr.dataset.i, 1); draw(); saveProds(); } };
    });
    // kéo thả: thả lên nửa trên của dòng → chèn trước, nửa dưới → chèn sau; gần mép khung thì tự cuộn
    const dragRow = (e, tr) => {
      if (e.button) return;
      e.preventDefault();
      const rows = $$('tr[data-i]', main), from = +tr.dataset.i, box = $('.prods', main);
      let to = from, scroll = 0, y = e.clientY;
      tr.classList.add('dragging'); document.body.classList.add('drag-on');
      const mark = () => {
        rows.forEach(r => r.classList.remove('drop-before', 'drop-after'));
        let k = rows.findIndex(r => { const b = r.getBoundingClientRect(); return y < b.top + b.height / 2; });
        if (k < 0) k = rows.length;
        to = k > from ? k - 1 : k;
        if (to !== from) (k < rows.length ? rows[k].classList.add('drop-before') : rows[rows.length - 1].classList.add('drop-after'));
      };
      const tick = () => { if (!scroll) return; window.scrollBy(0, scroll); mark(); requestAnimationFrame(tick); };
      const move = ev => {
        y = ev.clientY; mark();
        const v = window.innerHeight, was = scroll;
        scroll = y < 60 ? -12 : y > v - 60 ? 12 : 0;
        if (scroll && !was) requestAnimationFrame(tick);
      };
      const up = () => {
        scroll = 0; document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
        document.body.classList.remove('drag-on');
        if (to === from) { tr.classList.remove('dragging'); rows.forEach(r => r.classList.remove('drop-before', 'drop-after')); return; }
        const [it] = c.products.splice(from, 1); c.products.splice(to, 0, it);
        const sx = box ? box.scrollLeft : 0; draw(); saveProds();
        const nb = $('.prods', main); if (nb) nb.scrollLeft = sx;
        const nr = $(`tr[data-i="${to}"]`, main); if (nr) { nr.classList.add('dragging'); setTimeout(() => nr.classList.remove('dragging'), 700); }
      };
      document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    };
    $('#s-gia').onclick = async () => {
      const hit = c.products.map(p => [p, giaGoiY(p)]).filter(([, g]) => g.gia);
      if (!hit.length) return toast('Không nhận ra sản phẩm nào trong bảng giá', true);
      const doi = hit.filter(([p, g]) => (num(p.gia) && num(p.gia) !== g.gia) || (g.kg && num(p.kg) && num(p.kg) !== g.kg));
      if (doi.length && !(await confirmBox(`Điền giá cho ${hit.length} sản phẩm theo bảng giá. ${doi.length} sản phẩm đang có giá / kg khác sẽ bị thay (${doi.slice(0, 4).map(([p]) => p.name).join(', ')}${doi.length > 4 ? '…' : ''}). Tiếp tục?`, 'Điền giá'))) return;
      hit.forEach(([p, g]) => { p.gia = g.gia; if (g.kg) p.kg = g.kg; });
      draw(); saveProds(); toast(`Đã điền giá ${hit.length} sản phẩm – sản phẩm chưa có trong bảng giá thì nhập tay`);
    };
    $('#s-addp').onclick = () => { const p = P('Sản phẩm mới', '', ''); p.id = rid('p'); c.products.push(p); draw(); saveProds(); };
    $('#s-routes').onclick = editRoutes;
    $('#s-words').oninput = e => { c.thungWords = e.target.value; dirty(); };
    $('#s-pay').oninput = e => { c.pay = e.target.value.split(',').map(x => x.trim()).filter(Boolean); dirty(); };
    $('#s-reset').onclick = () => { c.caps = JSON.parse(JSON.stringify(DEFAULT_CFG.caps)); draw(); dirty(); };
    $('#s-save').onclick = () => guard(async () => {
      if (c.products.some(p => !p.name.trim())) throw new Error('Có sản phẩm chưa có tên');
      S.cfg = c; await setDoc('cfg/main', cfgDoc()); toast('Đã lưu cài đặt'); render();
    });
  };
  draw();
}

/* ================================================================ chạy */
window.addEventListener('beforeunload', e => { if (pendingWrites) { e.preventDefault(); e.returnValue = ''; } });
setView(S.view);
if (window.claude && window.claude.use) boot().catch(e => showFatal('Trang gặp lỗi khi mở', errText(e)));
else showFatal('Hãy mở trang này trên claude.ai', 'Bản lưu về máy không có dữ liệu – mở link claude.ai của trang.');

}
