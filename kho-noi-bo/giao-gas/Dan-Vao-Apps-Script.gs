const FOLDER_ID = '1RFCKFCvZxVnw7rh_nXIUpJkio6_OnNPj';

function doGet(e) { return giao_().doGet(e); }
function api(method, path, body, token) { return giao_().api(method, path, body, token); }
function caiDat() { return giao_().caiDat(); }

function moiNhat_(ten) {
  const it = DriveApp.getFolderById(FOLDER_ID).searchFiles("title = '" + ten + "' and trashed = false");
  let f = null;
  while (it.hasNext()) { const x = it.next(); if (!f || x.getDateCreated() > f.getDateCreated()) f = x; }
  return f;
}
function giao_() {
  if (globalThis.__giao) return globalThis.__giao;
  const c = CacheService.getScriptCache();
  let src = c.get('giao-src'), page = c.get('giao-page');
  if (!src || !page) {
    src = moiNhat_('giao-server.js').getBlob().getDataAsString('UTF-8');
    page = moiNhat_('giao.html').getId();
    try { c.putAll({ 'giao-src': src, 'giao-page': page }, 300); } catch (err) {}
  }
  globalThis.__giao = new Function('PAGE_ID', src + '\nreturn { doGet: doGet, api: api, caiDat: caiDat };')(page);
  return globalThis.__giao;
}
