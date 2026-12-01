# Giao hàng An Tâm trên Google (Apps Script)

Người giao **không cần tài khoản claude.ai**: mở link Google (…/exec), đăng nhập bằng **nick + mã PIN** (tài khoản giao hàng ở web Kho An Tâm),
xem tuyến của mình, báo Đã giao / Không giao kèm ảnh, lưu vị trí khách, bật chia sẻ hành trình (GPS điện thoại đọc được vì trang chạy https của Google).

```
web Kho An Tâm (claude.ai, đang mở, kết nối Google Drive)  ──mỗi phút──▶  antam-out-<giờ>.json   (tuyến, đơn, tài khoản giao, kết quả cũ)
        ▲                                                                       │ trang Google đọc tệp mới nhất
        │ đọc giao-in.json + ảnh, gộp vào dữ liệu kho                            ▼
   giao-in.json + thư mục anh/  ◀──── trang Giao hàng trên Google (Code.gs) ◀──── điện thoại người giao
                     (thư mục Drive "Giao hàng An Tâm" của chủ tài khoản)
```

| Tệp | |
|---|---|
| `Code.gs` | máy chủ Apps Script: `doGet`, `caiDat`, `api` (đăng nhập, tuyến, giao, ảnh, vị trí, hành trình) |
| `giao.html` | trang người giao (tự tạo từ `static/giao-hang.css` + `giao-hang.js`) |
| `Giao-Hang-An-Tam.gs` | **bản 1 tệp để dán** = Code.gs + giao.html. Tạo lại: `python online/build.py --gas` |

## Cài một lần (chủ tài khoản Google có kết nối Google Drive ở claude.ai)

1. https://script.google.com › **Dự án mới** › xóa code mẫu › dán toàn bộ `Giao-Hang-An-Tam.gs` › 💾 Lưu.
2. Chọn hàm **caiDat** › ▶ **Chạy** › cho phép quyền (Nâng cao › Đi tới … › Cho phép). Nhật ký thực thi hiện **Mã kết nối** (tạo thư mục Drive "Giao hàng An Tâm" + `giao-in.json`).
3. **Triển khai › Tùy chọn triển khai mới › Ứng dụng web**: Thực thi dưới dạng **Tôi**, Người có quyền truy cập **Bất kỳ ai** › Triển khai › sao chép URL `…/exec`.
4. An Tâm › **Kho** › **Cài đặt & dữ liệu** › 🌐 **Giao hàng trên Google**: dán link + mã kết nối › **Lưu** › **↻ Đồng bộ ngay** (claude.ai hỏi cho dùng Google Drive › Cho phép).
5. Gửi link cho người giao (Zalo).

Sửa code sau này: dán bản mới › **Triển khai › Quản lý các bản triển khai › ✎ › Phiên bản mới** (giữ nguyên link).

## Lưu ý

- Chỉ đồng bộ khi **web Kho An Tâm đang mở** trên một máy (tài khoản claude.ai có kết nối Google Drive của chủ thư mục). Nên để máy ở kho mở web Kho trong giờ giao.
  Người giao báo giao lúc web Kho đóng thì vẫn lưu ở Google, mở web Kho là nhận về.
- Tuyến gửi sang: các ngày có phân tuyến từ 3 ngày trước đến 2 ngày tới.
- Bảo mật: mã PIN chỉ lưu dạng băm (sha256) trong tệp của chủ tài khoản; trang Google chỉ trả tuyến của đúng người đăng nhập. Ảnh chụp trên web claude.ai cũ chỉ xem ở web Kho.
