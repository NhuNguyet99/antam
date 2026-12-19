// thử hỏi kiểu chờ: node test/longpoll.js  (cần bản dựng thử: python3 build.py)
'use strict';
const path = require('path'), assert = require('assert');
const { load } = require('./gas-sim');
const FOLDER = 'FOLDERLP', g = load(path.join(__dirname, '..', 'out', 'Code.gs'), FOLDER);
g.addFile(FOLDER, 'an-tam-page.html', '<html></html>', 'text/html');
g.addFile(FOLDER, 'antam-import.json', JSON.stringify({ 'a/x': { v: 1 } }), 'application/json');
g.api.caiDat();
const pass = /mật khẩu\s+(\S+)/.exec(g.logs.join('\n'))[1];
const tok = JSON.parse(JSON.stringify(g.api.login('chu', pass))).token || g.api.login('chu', pass);
const token = typeof tok === 'string' ? tok : tok.token;
g.longPoll = true;
let r = JSON.parse(g.api.poll(token, 0, 0)); const rev0 = r.rev;
assert(r.lp === 1, 'máy chủ báo hỗ trợ hỏi kiểu chờ');
// 1) có người ghi trong lúc chờ → trả về ngay kèm thay đổi
let n = 0;
g.onSleep(() => { if (++n === 2) g.api.write(token, JSON.stringify([['set', 'a/y', { v: 2 }]])); });
let t = Date.now(); r = JSON.parse(g.api.poll(token, rev0, 15000));
console.log('có thay đổi lúc chờ: trả về sau', Date.now() - t, 'ms, số lần chờ', n, '| thay đổi:', JSON.stringify(r.ch));
assert(r.ch && r.ch['a/y'] && r.ch['a/y'].v === 2 && n <= 3);
// 2) không ai ghi → chờ hết thời gian rồi trả rỗng
n = 0; g.onSleep(() => { n++; });
t = Date.now(); r = JSON.parse(g.api.poll(token, r.rev, 1500));
console.log('không thay đổi: trả về sau', Date.now() - t, 'ms, số lần chờ', n, '| ch:', r.ch);
assert(!r.ch && n >= 4);
// 3) bộ nhớ đệm bị xoá: vẫn thấy thay đổi khi hết lượt chờ (đọc lại thuộc tính)
g.onSleep(() => {});
g.api.write(token, JSON.stringify([['set', 'a/z', { v: 3 }]]));
g.G.CacheService.getScriptCache().remove('rev');
r = JSON.parse(g.api.poll(token, r.rev, 600));
console.log('mất bộ nhớ đệm: thay đổi', JSON.stringify(r.ch));
assert(r.ch && r.ch['a/z']);
// 4) phiên sai vẫn bị chặn
assert.throws(() => g.api.poll('x|1|2|3', 0, 0));
console.log('OK');
// 4) Google hết hạn mức ghi thuộc tính: vẫn ghi được dữ liệu, máy khác vẫn thấy (số phiên bản lưu trong bảng)
const P0 = g.G.PropertiesService.getScriptProperties;
g.G.PropertiesService.getScriptProperties = () => Object.assign(P0(), { setProperty: () => { throw new Error('Service invoked too many times for one day: properties'); } });
const before = JSON.parse(g.api.poll(token, 0, 0)).rev;
const w = JSON.parse(g.api.write(token, JSON.stringify([['set', 'a/q', { v: 9 }]])));
g.G.CacheService.getScriptCache().remove('rev');
r = JSON.parse(g.api.poll(token, before, 0));
console.log('hết hạn mức thuộc tính: ghi', JSON.stringify(w.res), '| máy khác thấy', JSON.stringify(r.ch));
assert(w.res[0].ok !== undefined || !w.res[0].err); assert(r.ch && r.ch['a/q'] && r.ch['a/q'].v === 9 && r.rev > before);
console.log('OK hạn mức');
