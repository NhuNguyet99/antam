# An Tâm trên Google Apps Script

Trang chính An Tâm (Đóng hàng · Kế toán bán hàng · Kho – Kho vận · Giao hàng · Quỹ tiền mặt · Máy trực) chạy trên Google, không cần claude.ai.
Dữ liệu nằm trong Google Sheet **"An Tâm – dữ liệu"** (thư mục Drive *An Tâm (Apps Script)*). Đăng nhập bằng tài khoản tạo trong trang.

## Cài đặt (1 lần, ~5 phút, trên máy tính)
1. Mở https://script.google.com → **Dự án mới**. Đặt tên "An Tâm".
2. Mở tệp Drive *An Tâm (Apps Script) › Code.gs (dán vào Apps Script).txt*, chọn hết (Ctrl+A), chép, dán **thay toàn bộ** nội dung `Code.gs` trong Apps Script → Lưu.
3. Chọn hàm **caiDat** → **▶ Chạy** → cho phép quyền (Drive, Sheets, Lịch). Nếu báo "Google chưa xác minh ứng dụng": *Nâng cao › Đi tới An Tâm*.
   Xem **Nhật ký thực thi**: có link bảng dữ liệu, số tài liệu đã chép, và **mật khẩu tài khoản `chu`** (chủ trang).
4. **Triển khai › Triển khai mới › Ứng dụng web**: Thực thi dưới dạng **Tôi**, Ai có quyền truy cập **Bất kỳ ai** → Triển khai. Link `…/exec` là trang An Tâm mới.
5. Mở link, đăng nhập `chu` + mật khẩu ở bước 3 → thanh trái › **Hệ thống › Tài khoản đăng nhập**: đổi mật khẩu, thêm tài khoản cho nhân viên.

## Lưu ý
- Từ lúc dùng link mới, **ngừng nhập liệu trên trang claude.ai** (2 nơi không tự đồng bộ với nhau).
  Nếu trước khi chuyển hẳn vẫn còn làm trên claude.ai: báo Claude xuất lại dữ liệu → tệp antam-import mới trong thư mục → chạy hàm **nhapLai** (xóa dữ liệu trong bảng, chép lại; tài khoản đăng nhập giữ nguyên).
- Tài khoản riêng của từng phân hệ (Kho, Kế toán, Quỹ, người giao hàng) vẫn như cũ.
- Web Giao hàng cho người giao (Apps Script riêng) vẫn dùng được; trang An Tâm đọc/ghi tệp trao đổi trong Drive như trước (Máy trực / bấm Đồng bộ).
- Cập nhật trang: Claude tải tệp `an-tam-page.html` mới vào thư mục; mọi máy tải lại trang là có bản mới (không cần triển khai lại). Chỉ khi đổi `Code.gs` mới phải dán lại + **Quản lý triển khai › Chỉnh sửa › Phiên bản mới**.
- Ảnh giao hàng cũ lưu trong kho ảnh claude.ai (mã `a:…`) không mở được ở trang mới; ảnh mới lưu trong bảng dữ liệu.

## Mã nguồn
`server.gs` (máy chủ), `loader.html` (đăng nhập + kết nối dữ liệu, cùng cách gọi như kho dữ liệu claude.ai), `build.py [FOLDER_ID]` → `out/Code.gs`, `out/an-tam-page.html`.
Chạy thử trên máy: `node test/run.js [antam-import.json] [thư mục ảnh]` (giả lập Apps Script trong `test/gas-sim.js`).

Dữ liệu lớn được chia phần: `antam-import-<đợt>-<k>of<n>.json.gz` (mỗi phần < 7 MB). Máy chủ lấy đợt mới nhất và cần đủ n phần.
