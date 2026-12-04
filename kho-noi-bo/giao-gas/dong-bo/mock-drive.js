// Google Drive giả cho bộ đồng bộ tự động (run.js): tệp lấy sẵn từ Drive thật nằm trong window.__DRIVE.files;
// tệp trang tạo (antam-out-…) giữ trong bộ nhớ để run.js lấy ra, tác vụ định kỳ tải lên Drive thật.
(function () {
  const drive = window.__drive = window.__DRIVE || { files: {} }; let n = 0;
  const b64 = s => btoa(unescape(encodeURIComponent(s)));
  const nf = id => Object.assign(new Error('Không có tệp ' + id + ' trong bản chụp Drive'), { code: 'tool_error' });
  const tools = {
    get_file_metadata: a => { const f = drive.files[a.fileId]; if (!f) throw nf(a.fileId); return { id: a.fileId, title: f.name, modifiedTime: f.mod }; },
    download_file_content: a => { const f = drive.files[a.fileId]; if (!f) throw nf(a.fileId); return { content: f.b64 ? f.content : b64(f.content) }; },
    trash_file: a => { if (drive.files[a.fileId]) drive.files[a.fileId].trashed = true; return {}; },
    create_file: a => { const id = 'moi' + Date.now() + (n++); drive.files[id] = { name: a.title, parent: a.parentId, content: a.textContent, mod: new Date().toISOString() }; return { id }; },
  };
  const orig = window.claude.use;
  const mcp = { callTool: async (srv, tool, args) => {
    window.__calls = (window.__calls || []).concat([[tool, args.fileId || args.title || '']]);
    if (srv !== 'Google Drive' || !tools[tool]) throw Object.assign(new Error('Không hỗ trợ ' + srv + ' ' + tool), { code: 'tool_error' });
    return { payload: tools[tool](args) };
  } };
  const perm = { state: async () => 'granted', request: async () => ({}) };
  window.claude.use = async name => name === 'mcp' ? mcp : name === 'permissions' ? perm : orig(name);
})();
