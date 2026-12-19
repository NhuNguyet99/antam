// Giả lập tối thiểu môi trường Google Apps Script để chạy thử Code.gs trên máy (node)
'use strict';
const crypto = require('crypto'), vm = require('vm'), fs = require('fs');

function makeGas() {
  const files = {}, sheets = {}, props = {}, cache = {}, logs = [];
  let n = 0;
  const id = p => p + (++n) + crypto.randomBytes(4).toString('hex');
  const bytes = b => Array.from(b).map(x => (x > 127 ? x - 256 : x));
  const toBuf = v => Buffer.isBuffer(v) ? v : Array.isArray(v) ? Buffer.from(v.map(x => x & 255)) : Buffer.from(String(v), 'utf8');
  const blob = (data, mime, name) => ({ data: toBuf(data), mime: mime || 'application/octet-stream', name,
    getDataAsString: () => toBuf(data).toString('utf8'), getBytes: () => bytes(toBuf(data)), setContentType() { return this; } });
  function file(fid) {
    const f = files[fid]; if (!f || f.trashed) throw new Error('No item with the given ID could be found: ' + fid);
    return { getId: () => fid, getName: () => f.name, getMimeType: () => f.mime, getBlob: () => blob(f.data, f.mime, f.name),
      getLastUpdated: () => new Date(f.mod), getDateCreated: () => new Date(f.created), moveTo: fo => { f.parent = fo.getId(); }, setTrashed: t => { f.trashed = t; }, isTrashed: () => !!f.trashed };
  }
  function folder(fid) {
    return { getId: () => fid, isTrashed: () => false,
      searchFiles: q => { const m = /title (=|contains) '([^']+)'/.exec(q); const l = Object.keys(files).filter(k => files[k].parent === fid && !files[k].trashed && (!m || (m[1] === '=' ? files[k].name === m[2] : files[k].name.includes(m[2])))); let i = 0; return { hasNext: () => i < l.length, next: () => file(l[i++]) }; },
      createFile: (a, b, c) => { const bl = typeof a === 'string' ? blob(b, c, a) : a; const k = id('f'); files[k] = { name: bl.name, data: bl.data, mime: bl.mime, parent: fid, mod: Date.now(), created: Date.now() + n }; return file(k); } };
  }
  function range(sh, r, c, nr, nc) {
    return {
      getValues: () => { const out = []; for (let i = 0; i < nr; i++) { const row = []; for (let j = 0; j < nc; j++) { const v = (sh.cells[r - 1 + i] || [])[c - 1 + j]; row.push(v === undefined ? '' : v); } out.push(row); } return out; },
      getValue() { return this.getValues()[0][0]; }, setValue(v) { return this.setValues([[v]]); },
      getDisplayValues() { return this.getValues().map(x => x.map(String)); },
      setValues: v => { v.forEach((row, i) => row.forEach((x, j) => { if (typeof x === 'string' && x.length > 50000) throw new Error('Ô vượt 50000 ký tự'); (sh.cells[r - 1 + i] = sh.cells[r - 1 + i] || [])[c - 1 + j] = typeof x === 'number' ? String(x) : x; })); sh.maxCol = Math.max(sh.maxCol, c - 1 + nc); },
      setNumberFormat() { return this; },
      clearContent() { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) if (sh.cells[r - 1 + i]) sh.cells[r - 1 + i][c - 1 + j] = ''; return this; },
    };
  }
  function sheet(sh) {
    const lastRow = () => { for (let i = sh.cells.length; i > 0; i--) if ((sh.cells[i - 1] || []).some(x => x !== '' && x !== undefined)) return i; return 0; };
    const lastCol = () => Math.max(0, ...sh.cells.map(r => { for (let j = (r || []).length; j > 0; j--) if (r[j - 1] !== '' && r[j - 1] !== undefined) return j; return 0; }));
    return { getName: () => sh.name, getLastRow: lastRow, getLastColumn: lastCol, getMaxColumns: () => sh.maxCol,
      insertColumnsAfter: (a, k) => { sh.maxCol += k; }, setFrozenRows() {}, getRange: (r, c, nr, nc) => { if (typeof r === 'string') { const m = /^([A-Z])(\d+)$/.exec(r); return range(sh, Number(m[2]), m[1].charCodeAt(0) - 64, 1, 1); } return range(sh, r, c, nr || 1, nc || 1); },
      getDataRange: () => range(sh, 1, 1, lastRow(), lastCol()) };
  }
  function ss(sid) {
    const s = sheets[sid];
    return { getId: () => sid, getUrl: () => 'https://sheet/' + sid,
      getSheetByName: nm => s.tabs[nm] ? sheet(s.tabs[nm]) : null, getSheets: () => Object.values(s.tabs).map(sheet),
      insertSheet: nm => { s.tabs[nm] = { name: nm, cells: [], maxCol: 26 }; return sheet(s.tabs[nm]); }, deleteSheet: x => { delete s.tabs[x.getName()]; } };
  }
  const G = {
    console: { log: (...a) => logs.push(a.join(' ')), warn: () => {}, error: (...a) => logs.push('ERR ' + a.join(' ')) },
    JSON, Math, Date, Object, Array, String, Number, Error, RegExp, Promise, Proxy,
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => (k in props ? props[k] : null), getProperties: () => Object.assign({}, props), setProperty: (k, v) => { if (String(v).length > 9216) throw new Error('Thuộc tính quá lớn ' + k); props[k] = String(v); }, deleteProperty: k => { delete props[k]; } }) },
    CacheService: { getScriptCache: () => ({ get: k => (cache[k] && cache[k].exp > Date.now() ? cache[k].v : null), put: (k, v, t) => { cache[k] = { v: String(v), exp: Date.now() + (t || 600) * 1000 }; }, remove: k => { delete cache[k]; } }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Utilities: {
      getUuid: () => crypto.randomUUID(), sleep(ms) { if (G.__onSleep) G.__onSleep(ms); Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Math.min(ms || 0, 50)); },
      DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
      computeDigest: (alg, s) => bytes(crypto.createHash(alg).update(String(s), 'utf8').digest()),
      computeHmacSha256Signature: (s, k) => bytes(crypto.createHmac('sha256', String(k)).update(String(s), 'utf8').digest()),
      base64Encode: v => toBuf(v).toString('base64'), base64EncodeWebSafe: v => toBuf(v).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'),
      base64Decode: s => bytes(Buffer.from(s, 'base64')), newBlob: blob, ungzip: b => blob(require('zlib').gunzipSync(b.data)),
    },
    SpreadsheetApp: { create: nm => { const k = id('s'); sheets[k] = { name: nm, tabs: { Sheet1: { name: 'Sheet1', cells: [], maxCol: 26 } } }; files[k] = { name: nm, data: Buffer.from(''), mime: 'application/vnd.google-apps.spreadsheet', parent: 'root', mod: Date.now(), created: Date.now() }; return ss(k); },
      openById: k => { if (!sheets[k]) throw new Error('no sheet'); return ss(k); }, flush() {} },
    DriveApp: { getFileById: file, getFolderById: folder, getRootFolder: () => folder('root') },
    MimeType: { GOOGLE_SHEETS: 'application/vnd.google-apps.spreadsheet' },
    HtmlService: { createHtmlOutput: h => { const o = { getContent: () => h, setTitle: () => o, addMetaTag: () => o, setXFrameOptionsMode: () => o }; return o; }, XFrameOptionsMode: { ALLOWALL: 1 } },
  };
  return { G, files, sheets, props, logs, addFile: (parent, name, data, mime) => folder(parent).createFile(name, data, mime || 'text/plain').getId() };
}

function load(codePath, folderId) {
  const g = makeGas();
  g.files[folderId] = { name: 'An Tâm (Apps Script)', data: Buffer.from(''), mime: 'folder', parent: 'root', mod: 0, created: 0 };
  const ctx = vm.createContext(g.G);
  vm.runInContext(fs.readFileSync(codePath, 'utf8').replace(/__FOLDER_ID__/g, folderId) + '\n;this.__api = { doGet, page, caiDat, nhapLai, login, whoami, accounts, boot, lazyGet, lazyList, write, poll, lease, tool, dongBo };', ctx);
  g.api = ctx.__api;
  // trang thử trong trình duyệt gọi đồng bộ: không giữ lượt hỏi (trừ khi bật g.longPoll)
  const poll0 = g.api.poll; g.api.poll = (t, s, w) => poll0(t, s, g.longPoll ? w : 0);
  g.onSleep = f => { g.G.__onSleep = f; };
  return g;
}
module.exports = { load };
