/* Học cùng bé – Soạn nội dung ngay trên điện thoại (lưu trong máy, chạy offline)
   Thêm / sửa / xóa: chủ đề, hình (ảnh chụp hoặc emoji), truyện; ghi âm giọng đọc; ẩn nội dung có sẵn; sao lưu. */
'use strict';
const UIMG = {}, UV = {};          // id ảnh -> blob URL; chữ -> blob URL giọng ghi âm
let UDB = null, UC = null;         // IndexedDB, nội dung người dùng
const UDEF = () => ({ cats: [], stories: [], hidden: [], hiddenItems: {}, hiddenStories: [], voiceOver: {} });

function udb() {
  if (UDB) return Promise.resolve(UDB);
  return new Promise((res, rej) => {
    let r; try { r = indexedDB.open('HocCungBeUser', 1); } catch (e) { return rej(e); }
    r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('media'); };
    r.onsuccess = () => { UDB = r.result; res(UDB); };
    r.onerror = () => rej(r.error);
  });
}
function idbDo(store, mode, fn) {
  return udb().then(db => new Promise((res, rej) => {
    const tx = db.transaction(store, mode), st = tx.objectStore(store); let out;
    const q = fn(st); if (q) q.onsuccess = () => { out = q.result; };
    tx.oncomplete = () => res(out); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error);
  }));
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const putMedia = (id, blob) => idbDo('media', 'readwrite', s => s.put(blob, id));
const getMedia = id => idbDo('media', 'readonly', s => s.get(id));
const delMedia = id => idbDo('media', 'readwrite', s => s.delete(id));
const saveUC = () => idbDo('kv', 'readwrite', s => s.put(UC, 'content'));

/* ---- nạp & trộn vào nội dung có sẵn ---- */
const BUILTIN = { cats: null, stories: null, quiz: null };
async function loadUser() {
  try { UC = Object.assign(UDEF(), (await idbDo('kv', 'readonly', s => s.get('content'))) || {}); }
  catch (e) { UC = UDEF(); return; }
  const ids = new Set();
  UC.cats.forEach(c => { if (c.icon && c.icon.startsWith('m:')) ids.add(c.icon.slice(2)); c.items.forEach(it => { if (it[0].startsWith('m:')) ids.add(it[0].slice(2)); if (it[3]) ids.add(it[3]); }); });
  Object.values(UC.voiceOver || {}).forEach(id => ids.add(id));
  UC.stories.forEach(s => { if (s.icon.startsWith('m:')) ids.add(s.icon.slice(2)); s.pages.forEach(p => { if (p.img.startsWith('m:')) ids.add(p.img.slice(2)); if (p.voice) ids.add(p.voice); }); });
  await Promise.all([...ids].map(async id => { const b = await getMedia(id).catch(() => null); if (b) UIMG[id] = URL.createObjectURL(b); }));
  applyUser();
}
function applyUser() {
  if (!BUILTIN.cats) { BUILTIN.cats = A.cats.map(c => Object.assign({}, c, { items: c.items.slice() })); BUILTIN.stories = A.stories.slice(); BUILTIN.quiz = A.quizCats.slice(); }
  for (const k of Object.keys(UV)) delete UV[k];
  if (typeof clipCache !== 'undefined') clipCache.clear();
  for (const [t, id] of Object.entries(UC.voiceOver || {})) if (UIMG[id]) UV[t] = UIMG[id];
  const cats = BUILTIN.cats.filter(c => !UC.hidden.includes(c.id)).map(c => Object.assign({}, c, { items: c.items.filter(it => !(UC.hiddenItems[c.id] || []).includes(it[1])) }));
  const mine = UC.cats.map(c => ({ id: c.id, icon: c.icon || '⭐', title: c.title, custom: true, items: c.items.map(it => [it[0], it[1], it[2]]) }));
  UC.cats.forEach(c => c.items.forEach(it => { if (it[3] && UIMG[it[3]]) UV[it[1]] = UIMG[it[3]]; }));
  A.cats.length = 0; A.cats.push(...mine, ...cats.filter(c => c.items.length || c.id === 'numbers' || c.id === 'letters'));
  for (const k of Object.keys(CAT)) delete CAT[k];
  A.cats.forEach(c => { CAT[c.id] = c; });
  A.quizCats.length = 0;
  A.quizCats.push(...mine.filter(c => c.items.length >= 2).map(c => c.id), ...BUILTIN.quiz.filter(id => CAT[id] && (pool(id).length >= 2)));
  A.stories.length = 0;
  UC.stories.forEach(s => s.pages.forEach(p => { if (p.voice && UIMG[p.voice]) UV[p.text] = UIMG[p.voice]; }));
  A.stories.push(...UC.stories.map(s => [s.icon, s.title, s.pages.map(p => [p.img, p.text])]), ...BUILTIN.stories.filter(s => !UC.hiddenStories.includes(s[1])));
  if (!CAT[S.lastCat]) S.lastCat = A.cats[0] ? A.cats[0].id : 'animals';
}

/* ---- ảnh: chụp/chọn rồi thu nhỏ ---- */
function pickPhoto() {
  return new Promise(res => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return res(null);
      try {
        const url = URL.createObjectURL(f), im = new Image();
        await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = url; });
        const k = Math.min(1, 640 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob(b => res(b), 'image/jpeg', .85);
      } catch (e) { toast('Không đọc được ảnh này'); res(null); }
    };
    inp.click();
  });
}

/* ---- ghi âm giọng ---- */
let rec = null, recChunks = [];
async function startRec() {
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast('Máy này chưa cho ghi âm trong trình duyệt'); return false; }
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: true });
    recChunks = []; rec = new MediaRecorder(st);
    rec.ondataavailable = e => e.data.size && recChunks.push(e.data);
    rec.start(); return true;
  } catch (e) { toast('Chưa được phép dùng micro. Hãy cho phép micro trong Cài đặt → Safari.'); return false; }
}
function stopRec() {
  return new Promise(res => {
    if (!rec) return res(null);
    rec.onstop = () => { rec.stream.getTracks().forEach(t => t.stop()); const b = new Blob(recChunks, { type: rec.mimeType || 'audio/mp4' }); rec = null; res(b); };
    rec.stop();
  });
}
function playBlobURL(u) { const a = new Audio(u); a.play().catch(() => {}); }

/* ---- giao diện soạn ---- */
const EMOJI_HINT = '🐶 🐱 🍎 🚗 ⭐ 🌸 🧸 🎈 🏠 👶';
function previewArt(v) { return v ? pic(v, 'ic') : '<span class="sub">Chưa có hình</span>'; }

function editorHome() {
  const bi = BUILTIN.cats;
  screen('', `<div class="row sp"><button class="pill" id="back">‹ Góc ba mẹ</button><b>✏️ Soạn nội dung</b><span></span></div>
  <p class="sub">Nội dung ba mẹ thêm được lưu ngay trong máy này và dùng được khi không có mạng. Có thể chụp ảnh đồ vật trong nhà và ghi âm giọng ba mẹ đọc.</p>
  <h2>Chủ đề của bé</h2>
  <div class="grid"><button class="tile" style="background:#fff;border:3px dashed #cfc6ae" id="addCat"><span class="numbtn">＋</span><b>Thêm chủ đề</b></button>
  ${UC.cats.map((c, i) => `<button class="tile" style="background:${PAL[i % 6]}" data-ec="${c.id}">${ic(c.icon || '⭐')}<b>${esc(c.title)}</b><small>${c.items.length} hình • sửa</small></button>`).join('')}</div>
  <h2>Truyện của bé</h2>
  <div class="grid"><button class="tile" style="background:#fff;border:3px dashed #cfc6ae" id="addStory"><span class="numbtn">＋</span><b>Thêm truyện</b></button>
  ${UC.stories.map((s, i) => `<button class="tile" style="background:${PAL[(i + 2) % 6]}" data-es="${s.id}">${ic(s.icon)}<b>${esc(s.title)}</b><small>${s.pages.length} trang • sửa</small></button>`).join('')}</div>
  <h2>Nội dung có sẵn</h2><p class="sub">Ẩn/hiện cả chủ đề, hoặc bấm <b>Hình</b> để ghi giọng ba mẹ và ẩn từng hình.</p>
  <div class="grid">${bi.filter(c => c.id !== 'numbers' && c.id !== 'letters').map((c, i) => { const off = UC.hidden.includes(c.id), nh = (UC.hiddenItems[c.id] || []).length;
    return `<div class="tile" style="background:${off ? '#eee' : PAL[i % 6]};opacity:${off ? .55 : 1}">${ic(c.icon)}<b>${esc(c.title)}</b><small>${off ? 'Đang ẩn' : nh ? `Ẩn ${nh} hình` : 'Đang hiện'}</small><div class="row" style="margin:6px 0 0"><button class="pill" data-tg="${c.id}">${off ? 'Hiện' : 'Ẩn'}</button>${off ? '' : `<button class="pill" data-hi="${c.id}">Hình</button>`}</div></div>`; }).join('')}</div>
  <div class="panel"><h3>Truyện có sẵn</h3><div class="row" style="justify-content:flex-start">${BUILTIN.stories.map(s => { const off = UC.hiddenStories.includes(s[1]); return `<button class="pill ${off ? '' : 'on'}" data-hs="${esc(s[1])}">${off ? '🙈' : '👁'} ${esc(s[1])}</button>`; }).join('')}</div></div>
  <div class="panel"><h3>💾 Sao lưu</h3><p class="sub">Lưu toàn bộ nội dung đã soạn (kèm ảnh và tiếng) cùng tiến độ của các bé ra một file, để chép sang iPad/điện thoại khác hoặc phòng khi xóa app.</p>
   <div class="row" style="justify-content:flex-start"><button class="btn alt" id="exp">⬇️ Xuất file sao lưu</button><button class="btn alt" id="imp">⬆️ Nhập file sao lưu</button></div></div>`);
  $('#back').onclick = parents;
  $('#addCat').onclick = () => { const c = { id: 'u_' + uid(), title: 'Chủ đề mới', icon: '⭐', items: [] }; editCat(c, true); };
  M.querySelectorAll('[data-ec]').forEach(b => b.onclick = () => editCat(UC.cats.find(c => c.id === b.dataset.ec)));
  $('#addStory').onclick = () => editStory({ id: 's_' + uid(), title: '', icon: '📖', pages: [] }, true);
  M.querySelectorAll('[data-es]').forEach(b => b.onclick = () => editStory(UC.stories.find(s => s.id === b.dataset.es)));
  M.querySelectorAll('[data-tg]').forEach(b => b.onclick = async () => { const id = b.dataset.tg; UC.hidden = UC.hidden.includes(id) ? UC.hidden.filter(x => x !== id) : [...UC.hidden, id]; await commit(); editorHome(); });
  M.querySelectorAll('[data-hi]').forEach(b => b.onclick = () => hideItems(b.dataset.hi));
  M.querySelectorAll('[data-hs]').forEach(b => b.onclick = async () => { const t = b.dataset.hs; UC.hiddenStories = UC.hiddenStories.includes(t) ? UC.hiddenStories.filter(x => x !== t) : [...UC.hiddenStories, t]; await commit(); editorHome(); });
  $('#exp').onclick = exportBackup; $('#imp').onclick = importBackup;
}
async function commit() { try { await saveUC(); } catch (e) { toast('Không lưu được (máy đầy bộ nhớ?)'); } applyUser(); }

function hideItems(cid) {
  const c = BUILTIN.cats.find(x => x.id === cid), hid = UC.hiddenItems[cid] || [];
  screen('', `<div class="row sp"><button class="pill" id="back">‹ Soạn nội dung</button><b>${esc(c.title)}</b><span></span></div>
  <p class="sub">Bấm <b>🎙</b> để ghi giọng ba mẹ đọc tên hình (thay giọng đọc có sẵn). Bấm <b>👁</b> để ẩn hoặc hiện lại hình.</p>
  <div class="grid">${c.items.map((it, i) => { const off = hid.includes(it[1]), vo = UC.voiceOver[it[1]];
    return `<div class="tile" style="background:${off ? '#eee' : PAL[i % 6]};opacity:${off ? .5 : 1}">${pic(it[0], 'ic')}<b>${esc(it[1])}</b><small>${vo ? '🎙 Giọng ba mẹ' : 'Giọng có sẵn'}</small>
    <div class="row" style="margin:6px 0 0;gap:6px"><button class="pill" data-rv="${i}" aria-label="Ghi giọng">🎙</button><button class="pill" data-i="${i}" aria-label="Ẩn hoặc hiện">${off ? '🙈' : '👁'}</button></div></div>`; }).join('')}</div>`);
  $('#back').onclick = editorHome;
  M.querySelectorAll('[data-i]').forEach(b => b.onclick = async () => { const n = c.items[+b.dataset.i][1], h = UC.hiddenItems[cid] || []; UC.hiddenItems[cid] = h.includes(n) ? h.filter(x => x !== n) : [...h, n]; await commit(); hideItems(cid); });
  M.querySelectorAll('[data-rv]').forEach(b => b.onclick = () => { const it = c.items[+b.dataset.rv]; voiceDialog(it[1], it[0], () => hideItems(cid)); });
}
/* Hộp ghi giọng ba mẹ cho một câu/tên có sẵn */
function voiceDialog(text, art, done) {
  stop();
  const ov = document.createElement('div'); ov.className = 'overlay';
  let blob = null, url = UC.voiceOver[text] ? UIMG[UC.voiceOver[text]] : null, recording = false;
  ov.innerHTML = `<div class="box"><div style="width:120px;height:120px;margin:auto">${pic(art, 'ic').replace('class="ic', 'style="width:120px;height:120px" class="ic')}</div>
   <h2 style="margin:8px 0">${esc(text)}</h2><p class="sub">Bấm ⏺, đọc rõ tên rồi bấm ⏹. Nghe thử, ưng thì bấm Lưu.</p>
   <div class="row"><button class="btn" id="vr">⏺ Ghi âm</button><button class="pill" id="vp">▶ Nghe</button><button class="pill" id="vn">🔊 Giọng có sẵn</button></div>
   <div class="row"><button class="btn blue" id="vs">✓ Lưu</button>${url ? '<button class="pill" id="vd">↺ Dùng lại giọng có sẵn</button>' : ''}<button class="pill" id="vc">Đóng</button></div></div>`;
  document.body.append(ov);
  const q = s => ov.querySelector(s), close = () => { if (recording) stopRec(); ov.remove(); done && done(); };
  q('#vp').disabled = !url;
  q('#vn').onclick = () => { const keep = UV[text]; delete UV[text]; clipCache.clear(); say(text, () => { if (keep) UV[text] = keep; clipCache.clear(); }); };
  q('#vr').onclick = async () => {
    if (!recording) { if (await startRec()) { recording = true; q('#vr').textContent = '⏹ Dừng ghi'; q('#vr').classList.add('rec'); } }
    else { recording = false; q('#vr').textContent = '⏺ Ghi lại'; q('#vr').classList.remove('rec'); blob = await stopRec(); if (blob) { url = URL.createObjectURL(blob); q('#vp').disabled = false; playBlobURL(url); } }
  };
  q('#vp').onclick = () => url && playBlobURL(url);
  q('#vs').onclick = async () => {
    if (recording) { blob = await stopRec(); recording = false; }
    if (!blob) return close();
    const id = uid(); await putMedia(id, blob); UIMG[id] = URL.createObjectURL(blob);
    if (UC.voiceOver[text]) delMedia(UC.voiceOver[text]);
    UC.voiceOver[text] = id; await commit(); toast('Đã lưu giọng ba mẹ ✓'); close();
  };
  if (q('#vd')) q('#vd').onclick = async () => { delMedia(UC.voiceOver[text]); delete UC.voiceOver[text]; await commit(); toast('Đã dùng lại giọng có sẵn'); close(); };
  q('#vc').onclick = close;
}

function editCat(c, isNew) {
  screen('', `<div class="row sp"><button class="pill" id="back">‹ Soạn nội dung</button><b>${isNew ? 'Chủ đề mới' : 'Sửa chủ đề'}</b><span></span></div>
  <div class="panel"><label>Tên chủ đề<br><input id="ct" class="inp" value="${esc(c.title)}" maxlength="40"></label>
   <p>Hình đại diện: <span id="cicon">${previewArt(c.icon)}</span></p>
   <div class="row" style="justify-content:flex-start"><button class="pill" id="cphoto">📷 Ảnh</button><input id="cemo" class="inp" style="width:120px" placeholder="emoji" value="${c.icon && !c.icon.startsWith('m:') ? esc(c.icon) : ''}"></div></div>
  <h2>Các hình (${c.items.length})</h2>
  <div class="grid"><button class="tile" style="background:#fff;border:3px dashed #cfc6ae" id="addItem"><span class="numbtn">＋</span><b>Thêm hình</b></button>
  ${c.items.map((it, i) => `<button class="tile" style="background:${PAL[i % 6]}" data-i="${i}">${pic(it[0], 'ic')}<b>${esc(it[1])}</b><small>${it[3] ? '🎙 có tiếng' : 'sửa'}</small></button>`).join('')}</div>
  <div class="row"><button class="btn" id="save">✓ Lưu chủ đề</button>${isNew ? '' : '<button class="btn alt" id="del">🗑 Xóa chủ đề</button>'}</div>`);
  const readHead = () => { c.title = $('#ct').value.trim() || 'Chủ đề của bé'; const e = $('#cemo').value.trim(); if (e) c.icon = e; };
  const persist = async () => { readHead(); if (!UC.cats.includes(c)) UC.cats.unshift(c); await commit(); };
  $('#back').onclick = editorHome;
  $('#cemo').oninput = () => { const e = $('#cemo').value.trim(); if (e) $('#cicon').innerHTML = previewArt(e); };
  $('#cphoto').onclick = async () => { const b = await pickPhoto(); if (!b) return; const id = uid(); await putMedia(id, b); UIMG[id] = URL.createObjectURL(b); c.icon = 'm:' + id; $('#cemo').value = ''; $('#cicon').innerHTML = previewArt(c.icon); };
  $('#addItem').onclick = async () => { readHead(); editItem(c, null); };
  M.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { readHead(); editItem(c, +b.dataset.i); });
  $('#save').onclick = async () => { await persist(); toast('Đã lưu ✓'); editorHome(); };
  if ($('#del')) $('#del').onclick = e => sureClick(e.currentTarget, 'Bấm lần nữa để xóa', async () => {
    c.items.forEach(it => { if (it[0].startsWith('m:')) delMedia(it[0].slice(2)); if (it[3]) delMedia(it[3]); });
    UC.cats = UC.cats.filter(x => x !== c); await commit(); toast('Đã xóa chủ đề'); editorHome();
  });
}
function sureClick(b, msg, fn) {
  if (b.dataset.sure) return fn();
  const old = b.textContent; b.dataset.sure = 1; b.textContent = msg;
  setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = old; } }, 4000);
}

/* Sửa 1 hình: [hình, tên, id, idGiọng] */
function editItem(c, i) {
  const it = i === null ? ['', '', uid(), null] : c.items[i].slice();
  let voiceBlob = null, voiceURL = it[3] ? UIMG[it[3]] : null;
  screen('', `<div class="row sp"><button class="pill" id="back">‹ ${esc(c.title)}</button><b>${i === null ? 'Thêm hình' : 'Sửa hình'}</b><span></span></div>
  <section class="stage"><div class="picture" id="prev" style="min-height:200px">${it[0] ? pic(it[0]) : '<span class="sub">Chụp ảnh hoặc gõ một emoji</span>'}</div>
  <div class="row"><button class="btn blue" id="photo">📷 Chụp / chọn ảnh</button><input id="emo" class="inp" style="width:140px" placeholder="hoặc emoji" value="${it[0] && !it[0].startsWith('m:') ? esc(it[0]) : ''}"></div>
  <p class="sub">Gợi ý emoji: ${EMOJI_HINT}</p>
  <label>Tên (bé sẽ nghe và đọc)<br><input id="nm" class="inp" value="${esc(it[1])}" maxlength="40" placeholder="Ví dụ: Cái cốc của bé"></label>
  <div class="panel" style="margin-top:14px"><h3>🎙 Giọng đọc</h3><p class="sub">Ghi âm ba mẹ đọc tên. Nếu không ghi âm, máy sẽ dùng giọng tiếng Việt có sẵn của điện thoại (nếu có).</p>
   <div class="row" style="justify-content:flex-start"><button class="btn" id="rec">⏺ Ghi âm</button><button class="pill" id="play" ${voiceURL ? '' : 'disabled'}>▶ Nghe</button><button class="pill" id="rmv" ${voiceURL ? '' : 'disabled'}>Xóa tiếng</button></div></div>
  <div class="row"><button class="btn" id="save">✓ Lưu hình</button>${i === null ? '' : '<button class="btn alt" id="del">🗑 Xóa hình</button>'}</div></section>`);
  let recording = false;
  $('#back').onclick = () => editCat(c, !UC.cats.includes(c));
  $('#emo').oninput = () => { const e = $('#emo').value.trim(); if (e) { it[0] = e; $('#prev').innerHTML = pic(e); } };
  $('#photo').onclick = async () => { const b = await pickPhoto(); if (!b) return; const id = uid(); await putMedia(id, b); UIMG[id] = URL.createObjectURL(b); it[0] = 'm:' + id; $('#emo').value = ''; $('#prev').innerHTML = pic(it[0]); };
  $('#rec').onclick = async () => {
    if (!recording) { if (await startRec()) { recording = true; $('#rec').textContent = '⏹ Dừng ghi'; $('#rec').classList.add('blue'); } }
    else { recording = false; $('#rec').textContent = '⏺ Ghi lại'; $('#rec').classList.remove('blue'); voiceBlob = await stopRec(); if (voiceBlob) { voiceURL = URL.createObjectURL(voiceBlob); $('#play').disabled = false; $('#rmv').disabled = false; playBlobURL(voiceURL); } }
  };
  $('#play').onclick = () => voiceURL && playBlobURL(voiceURL);
  $('#rmv').onclick = () => { voiceBlob = null; voiceURL = null; it[3] = null; $('#play').disabled = true; $('#rmv').disabled = true; };
  $('#save').onclick = async () => {
    if (recording) { voiceBlob = await stopRec(); recording = false; }
    it[1] = $('#nm').value.trim();
    if (!it[0] || !it[1]) return toast('Cần có hình và tên nhé');
    if (voiceBlob) { const id = uid(); await putMedia(id, voiceBlob); UIMG[id] = URL.createObjectURL(voiceBlob); it[3] = id; }
    if (i === null) c.items.push(it); else c.items[i] = it;
    if (!UC.cats.includes(c)) UC.cats.unshift(c);
    await commit(); toast('Đã lưu ✓'); editCat(c);
  };
  if ($('#del')) $('#del').onclick = e => sureClick(e.currentTarget, 'Bấm lần nữa để xóa', async () => {
    if (it[0].startsWith('m:')) delMedia(it[0].slice(2)); if (it[3]) delMedia(it[3]);
    c.items.splice(i, 1); await commit(); editCat(c);
  });
}

/* Sửa truyện: {id,title,icon,pages:[{img,text,voice}]} */
function editStory(s, isNew) {
  screen('', `<div class="row sp"><button class="pill" id="back">‹ Soạn nội dung</button><b>${isNew ? 'Truyện mới' : 'Sửa truyện'}</b><span></span></div>
  <div class="panel"><label>Tên truyện<br><input id="st" class="inp" value="${esc(s.title)}" maxlength="50" placeholder="Ví dụ: Bé đi sở thú"></label>
   <p>Hình bìa: <span id="sicon">${previewArt(s.icon)}</span></p><div class="row" style="justify-content:flex-start"><button class="pill" id="sphoto">📷 Ảnh</button><input id="semo" class="inp" style="width:120px" placeholder="emoji" value="${s.icon && !s.icon.startsWith('m:') ? esc(s.icon) : ''}"></div></div>
  <h2>Các trang (${s.pages.length})</h2>
  ${s.pages.map((p, i) => `<div class="panel" style="display:flex;gap:12px;align-items:center"><div style="flex:none">${pic(p.img, 'ic')}</div><div style="flex:1"><b>Trang ${i + 1}</b><p>${esc(p.text)}</p><small>${p.voice ? '🎙 có tiếng' : ''}</small></div><div style="display:flex;flex-direction:column;gap:6px"><button class="pill" data-ep="${i}">Sửa</button>${i ? `<button class="pill" data-up="${i}">↑</button>` : ''}</div></div>`).join('')}
  <div class="row"><button class="btn blue" id="addPage">＋ Thêm trang</button></div>
  <div class="row"><button class="btn" id="save">✓ Lưu truyện</button>${isNew ? '' : '<button class="btn alt" id="del">🗑 Xóa truyện</button>'}</div>`);
  const readHead = () => { s.title = $('#st').value.trim() || 'Truyện của bé'; const e = $('#semo').value.trim(); if (e) s.icon = e; };
  $('#back').onclick = editorHome;
  $('#semo').oninput = () => { const e = $('#semo').value.trim(); if (e) $('#sicon').innerHTML = previewArt(e); };
  $('#sphoto').onclick = async () => { const b = await pickPhoto(); if (!b) return; const id = uid(); await putMedia(id, b); UIMG[id] = URL.createObjectURL(b); s.icon = 'm:' + id; $('#semo').value = ''; $('#sicon').innerHTML = previewArt(s.icon); };
  $('#addPage').onclick = () => { readHead(); editPage(s, null, isNew); };
  M.querySelectorAll('[data-ep]').forEach(b => b.onclick = () => { readHead(); editPage(s, +b.dataset.ep, isNew); });
  M.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { readHead(); const i = +b.dataset.up; [s.pages[i - 1], s.pages[i]] = [s.pages[i], s.pages[i - 1]]; editStory(s, isNew); });
  $('#save').onclick = async () => { readHead(); if (!s.pages.length) return toast('Thêm ít nhất 1 trang nhé'); if (!UC.stories.includes(s)) UC.stories.unshift(s); await commit(); toast('Đã lưu ✓'); editorHome(); };
  if ($('#del')) $('#del').onclick = e => sureClick(e.currentTarget, 'Bấm lần nữa để xóa', async () => {
    s.pages.forEach(p => { if (p.img.startsWith('m:')) delMedia(p.img.slice(2)); if (p.voice) delMedia(p.voice); });
    UC.stories = UC.stories.filter(x => x !== s); await commit(); editorHome();
  });
}
function editPage(s, i, isNew) {
  const p = i === null ? { img: '', text: '', voice: null } : Object.assign({}, s.pages[i]);
  let voiceBlob = null, voiceURL = p.voice ? UIMG[p.voice] : null, recording = false;
  screen('', `<div class="row sp"><button class="pill" id="back">‹ ${esc(s.title || 'Truyện')}</button><b>${i === null ? 'Trang mới' : 'Trang ' + (i + 1)}</b><span></span></div>
  <section class="stage"><div class="picture" id="prev" style="min-height:200px">${p.img ? pic(p.img) : '<span class="sub">Chụp ảnh hoặc gõ emoji</span>'}</div>
  <div class="row"><button class="btn blue" id="photo">📷 Chụp / chọn ảnh</button><input id="emo" class="inp" style="width:140px" placeholder="hoặc emoji" value="${p.img && !p.img.startsWith('m:') ? esc(p.img) : ''}"></div>
  <label>Lời của trang<br><textarea id="tx" class="inp" rows="3" maxlength="200" placeholder="Ví dụ: Bé thấy chú voi to ơi là to.">${esc(p.text)}</textarea></label>
  <div class="row"><button class="btn" id="rec">⏺ Ghi âm lời đọc</button><button class="pill" id="play" ${voiceURL ? '' : 'disabled'}>▶ Nghe</button></div>
  <div class="row"><button class="btn" id="save">✓ Lưu trang</button>${i === null ? '' : '<button class="btn alt" id="del">🗑 Xóa trang</button>'}</div></section>`);
  $('#back').onclick = () => editStory(s, isNew);
  $('#emo').oninput = () => { const e = $('#emo').value.trim(); if (e) { p.img = e; $('#prev').innerHTML = pic(e); } };
  $('#photo').onclick = async () => { const b = await pickPhoto(); if (!b) return; const id = uid(); await putMedia(id, b); UIMG[id] = URL.createObjectURL(b); p.img = 'm:' + id; $('#emo').value = ''; $('#prev').innerHTML = pic(p.img); };
  $('#rec').onclick = async () => {
    if (!recording) { if (await startRec()) { recording = true; $('#rec').textContent = '⏹ Dừng ghi'; } }
    else { recording = false; $('#rec').textContent = '⏺ Ghi lại'; voiceBlob = await stopRec(); if (voiceBlob) { voiceURL = URL.createObjectURL(voiceBlob); $('#play').disabled = false; playBlobURL(voiceURL); } }
  };
  $('#play').onclick = () => voiceURL && playBlobURL(voiceURL);
  $('#save').onclick = async () => {
    if (recording) { voiceBlob = await stopRec(); recording = false; }
    p.text = $('#tx').value.trim();
    if (!p.img || !p.text) return toast('Cần có hình và lời nhé');
    if (voiceBlob) { const id = uid(); await putMedia(id, voiceBlob); UIMG[id] = URL.createObjectURL(voiceBlob); p.voice = id; }
    if (i === null) s.pages.push(p); else s.pages[i] = p;
    editStory(s, isNew);
  };
  if ($('#del')) $('#del').onclick = () => { s.pages.splice(i, 1); editStory(s, isNew); };
}

/* ---- sao lưu ---- */
const b64 = blob => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); });
/* Sao lưu cả hồ sơ và tiến độ các bé (bản 3.4) */
function backupProgress() {
  save();
  return { profiles: P, states: Object.fromEntries(P.list.map(x => [x.id, localStorage.getItem(stateKey(x.id))])) };
}
function restoreProgress(pr) {
  if (!pr || !pr.profiles || !Array.isArray(pr.profiles.list) || !pr.profiles.list.length) return false;
  const ok = x => x && /^p[0-9a-z]+$/.test(x.id);
  if (!pr.profiles.list.every(ok)) return false;
  for (const x of P.list) localStorage.removeItem(stateKey(x.id));
  for (const x of pr.profiles.list) { const st = pr.states && pr.states[x.id]; if (typeof st === 'string') localStorage.setItem(stateKey(x.id), st); }
  localStorage.setItem('benam-profiles', JSON.stringify({ active: pr.profiles.list.some(x => x.id === pr.profiles.active) ? pr.profiles.active : pr.profiles.list[0].id, list: pr.profiles.list.map(x => ({ id: x.id })) }));
  return true;
}
async function exportBackup() {
  const media = {}, keys = await idbDo('media', 'readonly', s => s.getAllKeys());
  for (const k of keys) { const b = await getMedia(k); if (b) media[k] = await b64(b); }
  const blob = new Blob([JSON.stringify({ app: 'hoc-cung-be', v: 2, content: UC, media, progress: backupProgress() })], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = 'hoc-cung-be-sao-luu-' + new Date().toLocaleDateString('vi-VN').replace(/\//g, '-') + '.json';
  document.body.append(a); a.click(); a.remove();
  toast('Đã tạo file sao lưu (iPhone: lưu vào ứng dụng Tệp)');
}
function importBackup() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = async () => {
    try {
      const j = JSON.parse(await inp.files[0].text());
      if (j.app !== 'hoc-cung-be') throw 0;
      for (const [k, d] of Object.entries(j.media || {})) { const b = await (await fetch(d)).blob(); await putMedia(k, b); }
      UC = Object.assign(UDEF(), j.content); await saveUC();
      if (j.progress && restoreProgress(j.progress)) { toast('Đã nhập nội dung và tiến độ các bé ✓'); setTimeout(() => location.reload(), 900); return; }
      await loadUser(); toast('Đã nhập nội dung ✓'); editorHome();
    } catch (e) { toast('File sao lưu không hợp lệ'); }
  };
  inp.click();
}
