/* Giao hàng An Tâm – bản DÁN VÀO APPS SCRIPT (ngắn).
   Phần chính nằm trong thư mục Google Drive "Giao hàng An Tâm": giao-server.js (máy chủ) và giao.html (trang người giao).
   Sửa / nâng cấp sau này chỉ cần thay 2 tệp đó trên Drive, không phải dán lại hay triển khai lại. */
const SERVER_ID = '1OnDz3zP728CHe0l3vK1yS2zS-9iKlC9z'; // giao-server.js
const PAGE_ID = '1yWVSN1EfPpl5ihmCL1a0R4eWcfmjk89m';     // giao.html

function doGet(e) { return giao_().doGet(e); }
function api(method, path, body, token) { return giao_().api(method, path, body, token); }
function caiDat() { return giao_().caiDat(); }

function giao_() {
  if (globalThis.__giao) return globalThis.__giao;
  const c = CacheService.getScriptCache();
  let src = c.get('giao-src');
  if (!src) {
    src = DriveApp.getFileById(SERVER_ID).getBlob().getDataAsString('UTF-8');
    try { c.put('giao-src', src, 300); } catch (err) { /* lớn quá thì đọc lại lần sau */ }
  }
  globalThis.__giao = new Function('PAGE_ID', src + '\nreturn { doGet: doGet, api: api, caiDat: caiDat };')(PAGE_ID);
  return globalThis.__giao;
}
