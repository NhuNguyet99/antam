// thử máy trực máy chủ: node test/maytruc.js EXP_DIR GIAO_IN.json
'use strict';
const fs = require('fs'), path = require('path');
const { load } = require('./gas-sim');
const [EXP, GIN] = process.argv.slice(2);
function walk(dir, base = dir, out = {}) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p, base, out);
    else if (f.endsWith('.json')) out[path.relative(base, p).slice(0, -5).split(path.sep).join('/')] = JSON.parse(fs.readFileSync(p, 'utf8'));
  }
  return out;
}
(async () => {
  const FOLDER = 'FOLDERAPPS123', GIAO = 'FOLDERGIAO456';
  const g = load(path.join(__dirname, '..', 'out', 'Code.gs'), FOLDER);
  g.files[GIAO] = { name: 'Giao', data: Buffer.from(''), mime: 'folder', parent: 'root', mod: 0, created: 0 };
  const inId = g.addFile(GIAO, 'giao-in.json', fs.readFileSync(GIN), 'application/json');
  const data = walk(EXP);
  data['config/gas'] = Object.assign({}, data['config/gas'] || {}, { folder: GIAO, inFile: inId, url: 'https://script.google.com/macros/s/x/exec' });
  g.addFile(FOLDER, 'antam-import.json', JSON.stringify(data), 'application/json');
  g.addFile(FOLDER, 'an-tam-page.html', fs.readFileSync(path.join(__dirname, '..', 'out', 'an-tam-page.html')), 'text/html');
  g.api.caiDat();
  // ảnh người giao (tệp Drive không có trên máy thử): trả ảnh JPEG giả
  const gf = g.G.DriveApp.getFileById, jpg = Buffer.from('/9j/4AAQSkZJRgABAQ==', 'base64');
  let fakes = 0;
  g.G.DriveApp.getFileById = id => { try { return gf(id); } catch (e) { fakes++; g.files[id] = { name: id + '.jpg', data: jpg, mime: 'image/jpeg', parent: GIAO, mod: Date.now(), created: 0 }; return gf(id); } };
  process.on('exit', () => console.log('ảnh giả', fakes));
  console.log(g.logs.splice(0).join('\n'));
  for (let k = 1; k <= 7; k++) {
    const t = Date.now();
    const r = await g.api.dongBo(k !== 2);
    console.log('lượt', k, Date.now() - t, 'ms', JSON.stringify(r));
    console.log(g.logs.splice(0).join('\n').slice(0, 3000));
  }
  const outs = Object.entries(g.files).filter(([, f]) => /^antam-out-/.test(f.name || ''));
  console.log('antam-out:', outs.map(([k, f]) => f.name + ' ' + f.data.length + (f.trashed ? ' (bỏ)' : '')));
  if (outs[0]) { const j = JSON.parse(outs[0][1].data.toString()); console.log('days', Object.keys(j.days), 'drivers', Object.keys(j.drivers).length, 'deliv', Object.keys(j.deliveries).map(d => d + ':' + Object.keys(j.deliveries[d]).length), 'loc', Object.keys(j.locations).length); }
})().catch(e => { console.error(e); process.exit(1); });
