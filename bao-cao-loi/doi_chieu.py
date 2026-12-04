#!/usr/bin/env python3
"""Đối chiếu chuỗi hàng Đóng hàng – Kho thành phẩm theo từng khâu (bản 2).

Thực tế vận hành (ngày Kho K = ngày đơn D + 1):
  - Đơn thường của ngày D (bảng Đóng hàng, KHÔNG gồm đơn ⚡ đi trong ngày) là căn cứ cho ca đêm sản xuất.
  - Ca đêm (phiếu nhập sản xuất trước 12:00 ngày K) làm dư hơn đơn thường; sáng K xuất theo tuyến đúng số đơn thường.
  - Phần dư + tồn đi tiếp cho đơn ⚡ đi trong ngày K, rồi tuyến kebab 123 ngày K (xuất buổi chiều); còn lại là tồn để hôm sau.
  - Bánh mì kebab sản xuất ban ngày (phiếu nhập từ 12:00), đi tuyến 123 cùng ngày và đơn sáng hôm sau.
Phương trình mỗi mã:  tồn đầu + SX đêm + SX ngày + điều chỉnh = xuất tuyến + xuất trong ngày + xuất tuyến 123 + xuất khác + tồn cuối.
Các khâu được kiểm tra riêng để biết sai ở đâu:
  1. Sản xuất ca đêm:   tồn đầu + SX đêm  >= đơn thường?                    → sx_thieu (lỗi)
  2. Xuất đơn (Đóng hàng → Kho): xuất tuyến + xuất trong ngày  = đơn thường + đơn trong ngày?  → xuat_thieu / xuat_thua
     (đơn trong ngày hay được bốc chung chuyến sáng nên so tổng; chi tiết từng tuyến ở "tuyen")
  3. Tuyến 123:         xuất các tuyến kebab 123 = đơn Tuyến 123 ngày K?      → x123_thieu / x123_thua
  4. Kho / kiểm kê:     phiếu điều chỉnh theo kiểm kê (hao hụt, không ghi phiếu), tồn âm, xuất không có đơn (xuất khác)

Cách dùng:  python3 -I doi_chieu.py <thư mục dữ liệu> <D: yyyy-mm-dd> <map.json>  > ket_qua.json
Thư mục dữ liệu (tải bằng ArtifactData out_dir từ trang An Tâm):
  khoout/<D>.json (đơn ngày D), khoout/<D+1>.json (lấy đơn ⚡ đi trong ngày D+1), khoout/<D+1>-t123.json (Tuyến 123 ngày D+1),
  kho/TP/days/*.json (TẤT CẢ ngày phiếu Kho TP – để tính tồn), kho/TP/meta/products.json, log/<D+1>.json, log/<D+2>.json (nếu có).
map.json: {"cols": {TÊN CỘT: {"code", "he_so"}}, "bo_qua": [...], "khong_sx": [mã], "tuyen_123": [mã tuyến kebab 123 trên phiếu xuất],
           "sai_lech": {"tuyet_doi": 2, "ty_le": 0.02}, "gio_ca_dem": "12:00"}
Agent "Đối chiếu Đóng hàng – Kho" chạy bản chép của script này (cfg/doi-chieu của trang Báo cáo lỗi).
"""
import json
import os
import re
import sys
import unicodedata
from datetime import date, timedelta

base, D, map_path = sys.argv[1], sys.argv[2], sys.argv[3]
D1 = (date.fromisoformat(D) + timedelta(days=1)).isoformat()
M = json.load(open(map_path, encoding='utf-8'))
key = lambda s: unicodedata.normalize('NFC', str(s)).upper().replace(' ', '').replace(' ', '')
cols = {key(k): v for k, v in M.get('cols', {}).items()}
skip = {key(k) for k in M.get('bo_qua', [])}
TOL = M.get('sai_lech', {'tuyet_doi': 2, 'ty_le': 0.02})
KHONG_SX = set(M.get('khong_sx', []))  # mã không lập phiếu nhập sản xuất theo đơn (thịt, phô mai, sốt, hàng mua)
T123 = {key(x) for x in M.get('tuyen_123', ['Tuyến3-kebab', 'kebabchiều(Cương)', 'Tuyến1+2(kebabđêm)'])}
GIO_DEM = M.get('gio_ca_dem', '12:00')  # phiếu nhập sản xuất lập trước giờ này = ca đêm
TMAP = {key(k): v for k, v in M.get('tuyen_map', {}).items()}  # tên tuyến Đóng hàng / mã cũ → mã tuyến trên phiếu Kho
PS = {key(x) for x in M.get('tuyen_phat_sinh', ['PS'])}  # tuyến Kho cho đơn phát sinh / đi trong ngày (bốc chung chuyến sáng)
tuyen = lambda rt: TMAP.get(key(rt), rt.strip())
MA = {m['code'] for m in cols.values()}
NOT_QTY = {key(x) for x in ['QUẬN', 'TUYẾN', 'CRM', 'KHÁCH HÀNG', 'TÊN KHÁCH HÀNG', 'SĐT', 'GHI CHÚ', 'BILL', 'NGƯỜI TẠO ĐƠN', 'TÀI XẾ',
                               'TRẠNG THÁI', 'TÌNH TRẠNG', 'HỖ TRỢ', 'STT', 'ĐỊA CHỈ']}
KHAC = re.compile(r'xuất lại|xuat lai|đổi|doi lai|hủy|huỷ|hỏng|hong|mẫu|tặng|biếu|nội bộ|noi bo|trả|tra lai', re.I)


def num(x):
    x = str(x or '').strip().replace(',', '.')
    try:
        return float(x)
    except ValueError:
        return None


def add(dct, k, q):
    dct[k] = dct.get(k, 0) + q


def don(doc_id, loai):
    """Đọc bảng đơn khoout/<doc_id>. loai: 'thuong' (bỏ đơn ⚡) | 'tn' (chỉ đơn ⚡) | 'all'. Trả (tổng theo mã, theo tuyến, nguồn, cột chưa gán)."""
    p = os.path.join(base, 'khoout', doc_id + '.json')
    if not os.path.exists(p):
        return None, {}, None, {}
    doc = json.load(open(p, encoding='utf-8'))
    rows = [r.split('\t') for r in str(doc.get('tsv', '')).split('\n') if r.strip()]
    tot, byr, chua = {}, {}, {}
    if not rows:
        return tot, byr, (doc_id, doc.get('stamp', ''), doc.get('at', '')), chua
    head = [key(h) for h in rows[0]]
    gi, ri, ti = (head.index(key(h)) if key(h) in head else -1 for h in ('GHI CHÚ', 'TUYẾN', 'TÌNH TRẠNG'))
    for r in rows[1:]:
        tn = 0 <= gi < len(r) and 'TRONG NGÀY' in r[gi].upper()
        if (loai == 'thuong' and tn) or (loai == 'tn' and not tn):
            continue
        if 0 <= ti < len(r) and r[ti].strip().upper() == 'NGHỈ':
            continue
        rt = tuyen(r[ri]) if 0 <= ri < len(r) else ''
        for i, h in enumerate(head):
            if i >= len(r) or h in NOT_QTY or h in skip:
                continue
            q = num(r[i])
            if not q:
                continue
            m = cols.get(h)
            if not m:
                add(chua, rows[0][i].strip(), q)
                continue
            q *= float(m.get('he_so', 1))
            add(tot, m['code'], q)
            add(byr.setdefault(rt, {}), m['code'], q)
    return tot, byr, (doc_id, doc.get('stamp', ''), doc.get('at', '')), chua


A, A_tuyen, src_a, chua_a = don(D, 'thuong')      # đơn thường ngày D → đi sáng D1
Btn, B_tuyen, src_b, chua_b = don(D1, 'tn')       # đơn ⚡ đi trong ngày D1
C, _, src_c, chua_c = don(D1 + '-t123', 'all')    # Tuyến kebab 123 ngày D1
nguon = [x for x in (src_a, src_b, src_c) if x]
chua_ma = {}
for ch in (chua_a, chua_b, chua_c):
    for k, v in ch.items():
        add(chua_ma, k, v)
A, Btn, C = A or {}, Btn or {}, C or {}

# ---- Kho thành phẩm: tồn đầu D1 và phiếu ngày D1 theo loại
prod_p = os.path.join(base, 'kho', 'TP', 'meta', 'products.json')
prods = (json.load(open(prod_p, encoding='utf-8')).get('p') or {}) if os.path.exists(prod_p) else {}
days_dir = os.path.join(base, 'kho', 'TP', 'days')
days_p = os.path.join(days_dir, D1 + '.json')
ton_dau = {c: float(p.get('opening_qty') or 0) for c, p in prods.items()}
K = {k: {} for k in ('sx_dem', 'sx_ngay', 'dc_kk', 'dc_khac', 'x_tuyen', 'x_tn', 'x_123', 'x_khac')}
x_route, route_name, khac_ly_do, dc_ly_do = {}, {}, {}, {}
d1_vouchers, cho_duyet = [], 0
day_files = sorted(f for f in os.listdir(days_dir) if f.endswith('.json')) if os.path.isdir(days_dir) else []
co_ton = bool(prods) and any(f[:-5] < D1 for f in day_files)
for f in day_files:
    if f[:-5] > D1:
        continue
    for v in (json.load(open(os.path.join(days_dir, f), encoding='utf-8')).get('v') or {}).values():
        if not v:
            continue
        t, dt = v.get('type'), v.get('date') or f[:-5]
        if dt > D1:
            continue
        if v.get('status'):  # chờ duyệt / bị từ chối: chưa tính
            if dt == D1:
                cho_duyet += 1
            continue
        lines = v.get('lines') or []
        if dt < D1:
            sg = -1 if t == 'X' else 1
            for l in lines:
                add(ton_dau, l['c'], sg * float(l.get('q') or 0))
            continue
        d1_vouchers.append(v)
        h = (v.get('created_at') or '')[11:16]
        no = str(v.get('no') or '')
        rt = tuyen(no.split('-', 3)[3]) if no.count('-') >= 3 else ''
        rs = str(v.get('reason') or '')
        if t == 'N':
            cat = 'sx_dem' if h and h < GIO_DEM else 'sx_ngay'
        elif t == 'D':
            cat = 'dc_kk' if 'kiểm kê' in rs.lower() or 'kiem ke' in rs.lower() else 'dc_khac'
        elif t == 'X' and rt and key(rt) in T123:
            cat = 'x_123'
        elif t == 'X' and rt and key(rt) in PS:
            cat = 'x_tn'  # tuyến đơn phát sinh: đơn đi trong ngày / ngoài bảng, bốc chung chuyến sáng
        elif t == 'X' and rt:
            cat = 'x_tuyen'
            route_name[rt] = v.get('route') or rt
        elif t == 'X' and KHAC.search(rs):
            cat = 'x_khac'
        elif t == 'X':
            cat = 'x_tn'  # phiếu xuất không theo tuyến: đơn phát sinh / đi trong ngày
        else:
            continue
        for l in lines:
            q = float(l.get('q') or 0)
            add(K[cat], l['c'], q)
            if cat == 'x_tuyen':
                add(x_route.setdefault(rt, {}), l['c'], q)
            if cat == 'x_khac':
                khac_ly_do.setdefault(l['c'], []).append('%s %g (%s)' % (no, q, rs.strip()[:60] or 'không ghi lý do'))
            if cat in ('dc_kk', 'dc_khac'):  # phiếu điều chỉnh: ghi số phiếu, giờ, lý do dòng (không có thì lý do phiếu)
                ld = str(l.get('n') or '').strip() or rs.strip()
                dc_ly_do.setdefault(l['c'], []).append('%s %s%s lúc %s (%s)' % (no, '+' if q > 0 else '', '%g' % q, h or '?', ld[:70] or 'không ghi lý do'))


def fmt(x):
    return ('%g' % round(x, 3)) if abs(x) < 1e6 else str(round(x))


def lech(a, b):  # a so với b: 'khop' | 'thieu' | 'thua'
    d = a - b
    if abs(d) <= max(TOL.get('tuyet_doi', 2), abs(b) * TOL.get('ty_le', 0.02)):
        return 'khop'
    return 'thieu' if d < 0 else 'thua'


g = lambda dct, c: round(dct.get(c, 0), 3)
codes = sorted(c for c in (set(A) | set(Btn) | set(C) | {c for dct in K.values() for c in dct}) if c in MA or c in A or c in Btn or c in C)
ORDER = ['ton_am', 'sx_thieu', 'xuat_thieu', 'xuat_thua', 'x123_thieu', 'x123_thua', 'kiem_ke', 'dieu_chinh', 'xuat_khac']
MUC = {'ton_am': 'loi', 'sx_thieu': 'loi', 'xuat_thieu': 'canh_bao', 'xuat_thua': 'canh_bao', 'x123_thieu': 'canh_bao',
       'x123_thua': 'canh_bao', 'kiem_ke': 'canh_bao', 'dieu_chinh': 'canh_bao', 'xuat_khac': 'canh_bao'}
KHAU = {'ton_am': 'kho', 'sx_thieu': 'san_xuat', 'xuat_thieu': 'xuat_don', 'xuat_thua': 'xuat_don', 'x123_thieu': 'tuyen_123',
        'x123_thua': 'tuyen_123', 'kiem_ke': 'kho', 'dieu_chinh': 'kho', 'xuat_khac': 'kho'}
rows = []
for c in codes:
    p = prods.get(c) or {}
    a, b, cc = g(A, c), g(Btn, c), g(C, c)
    t0 = round(ton_dau.get(c, 0), 3) if co_ton else 0
    n1, n2 = g(K['sx_dem'], c), g(K['sx_ngay'], c)
    kk, dk = g(K['dc_kk'], c), g(K['dc_khac'], c)
    xt, xn, x3, xk = g(K['x_tuyen'], c), g(K['x_tn'], c), g(K['x_123'], c), g(K['x_khac'], c)
    t1 = round(t0 + n1 + n2 + kk + dk - xt - xn - x3 - xk, 3)
    dc = round(kk + dk, 3)  # mọi phiếu điều chỉnh trong ngày (kiểm kê, trả hàng, sản xuất bù, hủy…) – tính vào hàng có
    dct = (' + điều chỉnh %s' % fmt(dc)) if abs(dc) > 0.001 else ''
    du = round(t0 + n1 + dc - a, 3)  # hàng còn sau khi đi đơn thường (dư ca đêm + tồn + điều chỉnh)
    r = {'code': c, 'ten': p.get('name', ''), 'dvt': p.get('unit', ''), 'ton_dau': t0, 'sx_dem': n1, 'sx_ngay': n2,
         'dat_thuong': a, 'dat_tn': b, 'dat_123': cc, 'x_tuyen': xt, 'x_tn': xn, 'x_123': x3, 'x_khac': xk,
         'kiem_ke': kk, 'dieu_chinh': dk, 'dieu_chinh_tong': dc, 'dieu_chinh_ly_do': dc_ly_do.get(c, []), 'ton_cuoi': t1, 'du_sau_don_thuong': du,
         # trường cũ để trang và biểu đồ đọc được
         'dat': a, 'nhap': round(n1 + n2, 3), 'xuat': round(xt + xn + x3 + xk, 3)}
    khau = []
    if co_ton and t1 < -0.001:
        khau.append(('ton_am', 'Tồn cuối âm %s: xuất nhiều hơn hàng có – thiếu phiếu nhập sản xuất hoặc xuất sai số' % fmt(t1)))
    if c not in KHONG_SX and co_ton:
        if n1 + n2 < 0.001 and a + b + cc > 0 and lech(t0 + dc, a + b + cc) == 'thieu':
            khau.append(('sx_thieu', 'Không có phiếu nhập sản xuất; tồn đầu %s%s = %s không đủ đơn %s (thiếu %s) – chưa lập phiếu nhập hoặc chưa làm hàng' % (fmt(t0), dct, fmt(t0 + dc), fmt(a + b + cc), fmt(a + b + cc - t0 - dc))))
        elif n2 > n1:  # mã sản xuất ban ngày (bánh mì kebab): so cả ngày
            if a + b + cc > 0 and lech(t0 + n1 + n2 + dc, a + b + cc) == 'thieu':
                khau.append(('sx_thieu', 'Tồn đầu %s + sản xuất trong ngày %s%s = %s, không đủ đơn cả ngày %s (thường %s + trong ngày %s + tuyến 123 %s)' % (fmt(t0), fmt(n1 + n2), dct, fmt(t0 + n1 + n2 + dc), fmt(a + b + cc), fmt(a), fmt(b), fmt(cc))))
        elif a > 0 and lech(t0 + n1 + dc, a) == 'thieu':
            khau.append(('sx_thieu', 'Tồn đầu %s + sản xuất ca đêm %s%s = %s, không đủ đơn thường %s (thiếu %s)' % (fmt(t0), fmt(n1), dct, fmt(t0 + n1 + dc), fmt(a), fmt(a - t0 - n1 - dc))))
    xd, dd = xt + xn, a + b
    if dd > 0 or xd > 0:
        k = lech(xd, dd)
        if k != 'khop':
            khau.append(('xuat_' + k, 'Xuất đơn %s (tuyến %s + trong ngày %s) %s đơn %s (thường %s + trong ngày %s): %s %s'
                         % (fmt(xd), fmt(xt), fmt(xn), 'ít hơn' if k == 'thieu' else 'nhiều hơn', fmt(dd), fmt(a), fmt(b),
                            'giao thiếu hoặc phiếu ghi thiếu' if k == 'thieu' else 'xuất không có đơn trên bảng Đóng hàng', fmt(abs(xd - dd)))))
    if cc > 0 or x3 > 0:
        k = lech(x3, cc)
        if k != 'khop':
            khau.append(('x123_' + k, 'Tuyến 123: xuất %s, đơn %s (%s %s)' % (fmt(x3), fmt(cc), 'thiếu' if k == 'thieu' else 'thừa', fmt(abs(x3 - cc)))))
    if abs(kk) > 0.001:
        khau.append(('kiem_ke', 'Kiểm kê điều chỉnh %s%s: %s' % ('+' if kk > 0 else '', fmt(kk), 'hàng thực tế ít hơn sổ – hao hụt hoặc xuất không ghi phiếu' if kk < 0 else 'hàng thực tế nhiều hơn sổ – thiếu phiếu nhập hoặc ghi xuất thừa')
                     + ('' if abs(dk) > 0.001 or not dc_ly_do.get(c) else ' – ' + '; '.join(dc_ly_do.get(c, [])[:4]))))
    if abs(dk) > 0.001:
        khau.append(('dieu_chinh', 'Phiếu điều chỉnh %s%s (đã tính vào hàng có và tồn cuối): %s' % ('+' if dc > 0 else '', fmt(dc), '; '.join(dc_ly_do.get(c, [])[:4]))))
    if xk > 0.001:
        khau.append(('xuat_khac', 'Xuất ngoài đơn %s: %s' % (fmt(xk), '; '.join(khac_ly_do.get(c, [])[:3]))))
    khau.sort(key=lambda x: ORDER.index(x[0]))
    r['khau'] = [{'k': k, 'khau': KHAU[k], 'muc_do': MUC[k], 'text': t} for k, t in khau]
    r['danh_gia'] = khau[0][0] if khau else 'dung'
    r['danh_gia_text'] = '; '.join(t for _, t in khau) if khau else 'Đúng: đủ hàng, xuất khớp đơn'
    rows.append(r)

# ---- chi tiết theo tuyến: xuất từng tuyến so với đơn thường của tuyến (đơn ⚡ cùng tuyến ghi kèm vì hay bốc chung chuyến sáng)
tuyen = []
for rt in sorted(set(A_tuyen) | set(x_route)):
    if not rt or key(rt) in T123:
        continue
    for c in sorted(set(A_tuyen.get(rt, {})) | set(x_route.get(rt, {}))):
        a, b, x = A_tuyen.get(rt, {}).get(c, 0), B_tuyen.get(rt, {}).get(c, 0), x_route.get(rt, {}).get(c, 0)
        if lech(x, a) != 'khop' and lech(x, a + b) != 'khop':
            tuyen.append([route_name.get(rt, rt), rt, (prods.get(c) or {}).get('name', c), fmt(a), fmt(b), fmt(x), ('+' if x > a else '') + fmt(x - a)])

# ---- cảnh báo cách ghi sổ
canh_bao = []
byc = {r['code']: r for r in rows}
hm = lambda s: str(s or '')[11:16]
first_n = {}
for v in d1_vouchers:
    if v.get('type') == 'N':
        for l in v.get('lines') or []:
            t = v.get('created_at') or ''
            if t and (l['c'] not in first_n or t < first_n[l['c']]):
                first_n[l['c']] = t
truoc = []
for c, tn in sorted(first_n.items()):
    r = byc.get(c)
    if not r or c in KHONG_SX:
        continue
    xs = [v for v in d1_vouchers if v.get('type') == 'X' and (v.get('created_at') or '') < tn and any(l['c'] == c for l in v.get('lines') or [])]
    q = sum(float(l.get('q') or 0) for v in xs for l in v.get('lines') or [] if l['c'] == c)
    if xs and q > r.get('ton_dau', 0) + 0.001:
        truoc.append((r['ten'] or c, q, r.get('ton_dau', 0), min(v.get('created_at') or '' for v in xs), tn))
if truoc:
    truoc.sort(key=lambda x: -(x[1] - x[2]))
    canh_bao.append({'loai': 'xuat_truoc_nhap', 'khau': 'kho', 'muc_do': 'canh_bao', 'code': '',
                     'tieu_de': '%d mã lập phiếu xuất trước khi có phiếu nhập sản xuất' % len(truoc),
                     'chi_tiet': 'Phiếu xuất đang lấy số theo đơn, chưa theo số thực bốc lên xe nên giao thiếu bị che. Kho ghi số thực xuất từng tuyến.',
                     'bang': {'cot': ['Sản phẩm', 'Đã xuất', 'Lập phiếu xuất', 'Tồn đầu', 'Nhập SX lúc'],
                              'dong': [[t, fmt(q), hm(x0), fmt(t0), hm(n0)] for t, q, t0, x0, n0 in truoc]}})
bang_dat = [r for r in rows if r['code'] not in KHONG_SX and r['dat_thuong'] >= 50 and abs(r['sx_dem'] - r['dat_thuong']) < 0.001]
if bang_dat:
    canh_bao.append({'loai': 'nhap_bang_dat', 'khau': 'san_xuat', 'muc_do': 'canh_bao', 'code': '',
                     'tieu_de': '%d mã nhập sản xuất ca đêm đúng bằng đơn thường' % len(bang_dat),
                     'chi_tiet': 'Ca đêm luôn làm dư hơn đơn thường; nhập đúng y số đơn thường thường là chép kế hoạch thay vì đếm. Kho xác nhận số đếm thực tế.',
                     'bang': {'cot': ['Sản phẩm', 'Đơn thường', 'Nhập SX đêm'], 'dong': [[r['ten'] or r['code'], fmt(r['dat_thuong']), fmt(r['sx_dem'])] for r in bang_dat]}})
if tuyen:
    canh_bao.append({'loai': 'lech_tuyen', 'khau': 'xuat_don', 'muc_do': 'canh_bao', 'code': '',
                     'tieu_de': '%d dòng xuất tuyến khác đơn của tuyến' % len(tuyen),
                     'chi_tiet': 'So phiếu xuất từng tuyến (sáng) với đơn thường của tuyến trên bảng Đóng hàng; cột Trong ngày là đơn ⚡ cùng tuyến có thể đã bốc chung chuyến.',
                     'bang': {'cot': ['Tuyến', 'Mã tuyến', 'Sản phẩm', 'Đơn thường', 'Trong ngày', 'Xuất tuyến', 'Lệch'], 'dong': tuyen}})
log_dir = os.path.join(base, 'log')
if os.path.isdir(log_dir):
    for f in sorted(os.listdir(log_dir)):
        if not f.endswith('.json'):
            continue
        for e in (json.load(open(os.path.join(log_dir, f), encoding='utf-8')).get('e') or {}).values():
            if not e or e.get('action') != 'Xóa phiếu' or 'DCK' not in str(e.get('target')) or '[TP]' not in str(e.get('target')):
                continue
            det = e.get('detail')
            try:
                det = json.loads(det) if isinstance(det, str) else (det or {})
            except ValueError:
                det = {}
            tr = det.get('trước') or {}
            if tr.get('ngày') != D1:
                continue
            canh_bao.append({'loai': 'xoa_dieu_chinh', 'khau': 'kho', 'muc_do': 'loi', 'code': '',
                             'tieu_de': 'Phiếu điều chỉnh %s bị xóa' % str(e.get('target')).replace('[TP] ', ''),
                             'chi_tiet': 'Phiếu điều chỉnh (nhất là theo kiểm kê) ghi phần lệch thực tế; xóa đi thì lệch bị che. Quản lý hỏi lại người xóa.',
                             'bang': {'cot': ['Người xóa', 'Lúc', 'Hàng', 'Lý do'],
                                      'dong': [[e.get('who', '?'), str(e.get('at', ''))[5:16], ', '.join(tr.get('dòng') or []), ((tr.get('v') or {}).get('reason') or '—')]]}})

# ---- tổng hợp theo khâu
TEN_KHAU = {'san_xuat': 'Sản xuất ca đêm', 'xuat_don': 'Xuất đơn (Đóng hàng → Kho)', 'tuyen_123': 'Tuyến 123', 'kho': 'Kho (tồn, kiểm kê, điều chỉnh, xuất ngoài đơn)'}
theo_khau = {}
for r in rows:
    for x in r['khau']:
        e = theo_khau.setdefault(x['khau'], {'khau': x['khau'], 'ten': TEN_KHAU[x['khau']], 'loi': 0, 'canh_bao': 0, 'ma': []})
        e[x['muc_do']] += 1
        if (r['ten'] or r['code']) not in e['ma']:
            e['ma'].append(r['ten'] or r['code'])
for x in canh_bao:
    e = theo_khau.setdefault(x['khau'], {'khau': x['khau'], 'ten': TEN_KHAU[x['khau']], 'loi': 0, 'canh_bao': 0, 'ma': []})
    e[x['muc_do']] += 1


def ds(lst):
    return ', '.join(lst[:4]) + (' và %d mã khác' % (len(lst) - 4) if len(lst) > 4 else '')


if not src_a:
    tom = 'Chưa có đơn Đóng hàng ngày ' + D
elif not os.path.exists(days_p):
    tom = 'Kho chưa có phiếu ngày ' + D1
else:
    parts = []
    for k in ('san_xuat', 'xuat_don', 'tuyen_123', 'kho'):
        e = theo_khau.get(k)
        parts.append('%s: %s' % (TEN_KHAU[k], 'khớp' if not e else '%s%s%s' % (
            ('%d lỗi' % e['loi']) if e['loi'] else '', ', ' if e['loi'] and e['canh_bao'] else '', ('%d cần xem' % e['canh_bao']) if e['canh_bao'] else '')
            + (' (%s)' % ds(e['ma']) if e and e['ma'] else '')))
    tom = '. '.join(parts) + '.'
    if chua_ma:
        tom += ' %d cột đơn chưa gán mã Kho.' % len(chua_ma)
out = {'v': 2, 'dh_ngay': D, 'kho_ngay': D1, 'nguon_dh': [{'ma': a, 'stamp': b, 'at': c} for a, b, c in nguon],
       'co_phieu_kho': os.path.exists(days_p), 'co_ton': co_ton, 'phieu_cho_duyet': cho_duyet, 'rows': rows,
       'theo_khau': [theo_khau[k] for k in ('san_xuat', 'xuat_don', 'tuyen_123', 'kho') if k in theo_khau],
       'so_ton_am': sum(r['danh_gia'] == 'ton_am' for r in rows), 'so_thieu_hang': sum(r['danh_gia'] == 'sx_thieu' for r in rows),
       'chua_ma': [{'cot': k, 'sl': v} for k, v in sorted(chua_ma.items())], 'tom_tat': tom, 'canh_bao': canh_bao}
json.dump(out, sys.stdout, ensure_ascii=False, indent=1)
