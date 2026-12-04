// Kho dữ liệu giả cho bộ đồng bộ tự động (run.js): nạp bản chụp dữ liệu An Tâm (window.__SEED), trang ghi vào bộ nhớ,
// run.js so với bản chụp rồi xuất phần thay đổi để tác vụ định kỳ ghi lại vào kho dữ liệu thật. window.__miss: tài liệu trang cần mà bản chụp không có.
(function(){
  const store = JSON.parse(JSON.stringify(window.__SEED || {})); window.__mockStore = store; const subs = new Set();
  const clone = o => o === undefined ? undefined : JSON.parse(JSON.stringify(o));
  function merge(t, p) { for (const [k, v] of Object.entries(p)) { if (v && typeof v === 'object' && !Array.isArray(v) && t[k] && typeof t[k] === 'object' && !Array.isArray(t[k])) merge(t[k], v); else if (v === null) t[k] = null; else t[k] = clone(v); } return t; }
  const notify = () => setTimeout(() => subs.forEach(f => f()), 0);
  const freeze = o => { if (o && typeof o === 'object') { Object.values(o).forEach(freeze); Object.freeze(o); } return o; };
  const miss = window.__miss = {};
  const snap = p => (p in store || (miss[p] = 1), { id: p.split('/').pop(), exists: p in store, ref: { path: p }, data: () => freeze(clone(store[p])) });
  const err = (c, m) => { const e = new Error(m || c); e.code = c; return e; };
  function doc(p) { return { id: p.split('/').pop(), path: p,
    get: async () => snap(p), set: async v => { store[p] = clone(v); notify(); }, update: async v => { if (!(p in store)) throw err('invalid_argument', 'missing'); merge(store[p], v); notify(); },
    delete: async () => { delete store[p]; notify(); }, acquire: async () => ({ acquired: true }), release: async () => {},
    onSnapshot: (fn, efn) => { let last = '@'; const f = () => { const j = JSON.stringify(store[p]) || '~'; if (j === last) return; last = j; try { fn(snap(p)); } catch (e) { console.error(e); } }; subs.add(f); setTimeout(f, 0); return () => subs.delete(f); } }; }
  function coll(p, q = { w: [], o: null, l: 0 }) {
    const run = () => { let ds = Object.keys(store).filter(k => k.startsWith(p + '/') && !k.slice(p.length + 1).includes('/')).map(snap);
      for (const [f, op, v] of q.w) ds = ds.filter(d => { const x = (d.data() || {})[f]; return op === '==' ? x === v : op === '>=' ? x >= v : op === '<=' ? x <= v : op === '>' ? x > v : op === '<' ? x < v : op === 'in' ? v.includes(x) : op === '!=' ? x !== v : true; });
      if (q.o) ds.sort((a, b) => { const x = (a.data() || {})[q.o[0]], y = (b.data() || {})[q.o[0]]; return (x < y ? -1 : x > y ? 1 : 0) * (q.o[1] === 'desc' ? -1 : 1); }); else ds.sort((a, b) => a.id < b.id ? -1 : 1);
      if (q.l) ds = ds.slice(0, q.l); return { docs: ds, size: ds.length, empty: !ds.length, forEach: f => ds.forEach(f), docChanges: () => [] }; };
    return { path: p, where: (f, op, v) => coll(p, Object.assign({}, q, { w: q.w.concat([[f, op, v]]) })), orderBy: (f, d) => coll(p, Object.assign({}, q, { o: [f, d || 'asc'] })), limit: n => coll(p, Object.assign({}, q, { l: n })),
      get: async () => run(), doc: id => doc(p + '/' + (id || Math.random().toString(36).slice(2))), add: async v => { const id = Math.random().toString(36).slice(2); store[p + '/' + id] = clone(v); notify(); return doc(p + '/' + id); },
      onSnapshot: (fn) => { let last; const f = () => { const r = run(); const j = JSON.stringify(r.docs.map(d => [d.id, d.data()])); if (j === last) return; last = j; try { fn(r); } catch (e) { console.error(e); } }; subs.add(f); setTimeout(f, 0); return () => subs.delete(f); } }; }
  const user = { id: async () => 'u_owner', canEdit: async () => true, isOwner: async () => true, can: async () => true, me: async () => ({ id: 'u_owner', name: 'Chủ trang' }), profiles: async ids => Object.fromEntries(ids.map(i => [i, { id: i, name: 'Người dùng' }])), search: async () => [] };
  const caps = { db: { doc, collection: coll }, user, downloads: { save: async (o) => { window.__lastDownload = o; return { status: 'saved' }; } } };
  window.claude = { use: async n => caps[n] || null };
})();
