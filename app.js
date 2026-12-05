/* Học cùng bé – app học & chơi tiếng Việt, chạy offline */
'use strict';
const A = window.APP;
const $ = s => document.querySelector(s);
const M = $('#main');
const PAL = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c6)'];
const CAT = Object.fromEntries(A.cats.map(c => [c.id, c]));
const lower1 = s => s ? s[0].toLowerCase() + s.slice(1) : s;
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- Lưu tiến độ ---------- */
const DEF = { level: 2, stars: 0, stickers: 0, seen: {}, auto: false, repeat: false, vol: 1, muted: false, timer: 0, lastCat: 'animals', played: 0 };
let S = DEF;
try { S = Object.assign({}, DEF, JSON.parse(localStorage.getItem('benam') || '{}')); } catch (e) {}
function save() { try { localStorage.setItem('benam', JSON.stringify(S)); } catch (e) {} }

/* ---------- Hình ảnh ---------- */
const SHAPES = {
  circle: '<circle cx="50" cy="50" r="42" fill="#ef6f6c"/>',
  square: '<rect x="12" y="12" width="76" height="76" rx="6" fill="#4f9be0"/>',
  triangle: '<path d="M50 8 L93 88 H7Z" fill="#40b07a" stroke-linejoin="round"/>',
  rect: '<rect x="4" y="24" width="92" height="52" rx="5" fill="#f2a541"/>',
  star: '<path d="M50 5l13 28 30 4-22 21 6 30-27-15-27 15 6-30L7 37l30-4z" fill="#f7c948"/>',
  heart: '<path d="M50 88S8 62 8 34A21 21 0 0 1 50 24a21 21 0 0 1 42 10c0 28-42 54-42 54z" fill="#ec6aa0"/>',
  diamond: '<path d="M50 4 L90 50 L50 96 L10 50Z" fill="#9b6ad6"/>',
  oval: '<ellipse cx="50" cy="50" rx="45" ry="30" fill="#2bb5b0"/>'
};
function pic(e, cls = 'art') {
  if (!e) return '';
  if (e.startsWith('m:')) { const u = UIMG[e.slice(2)]; return u ? `<img class="${cls} photo" src="${u}" alt="" draggable="false">` : `<span class="${cls} emo">🖼️</span>`; }
  if (e[0] === '#') return `<span class="swatch ${cls}" style="background:${e}"></span>`;
  if (SHAPES[e]) return `<svg class="${cls}" viewBox="0 0 100 100">${SHAPES[e]}</svg>`;
  if (e.length === 1 && /[A-ZĂÂĐÊÔƠƯ]/.test(e)) return `<span class="letter">${e}<small>${e.toLowerCase()}</small></span>`;
  const f = A.emo[e], u = f && IMG[f];
  return u ? `<img class="${cls}" src="${u}" alt="" draggable="false">` : `<span class="${cls} emo">${e}</span>`;
}
const ic = e => pic(e, 'ic');
const IMG = {};

/* ---------- Âm thanh: giọng bé Nam ghi sẵn (Web Audio) ---------- */
let ctx = null, cur = null, tok = 0, gain = null;
const bufs = {}, loading = {};
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // iPhone: vẫn nghe khi gạt im lặng (iOS 17+)
function ac() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) { ctx = new C(); gain = ctx.createGain(); gain.connect(ctx.destination); } }
  return ctx;
}
function unlock() {
  const c = ac(); if (!c) return;
  if (c.state !== 'running') c.resume();
  const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0);
}
['pointerdown', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, unlock, { capture: true, passive: true }));
function loadGroup(g) {
  if (bufs[g]) return Promise.resolve(bufs[g]);
  if (!loading[g]) {
    loading[g] = fetch(A.groups[g]).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(ab => new Promise((res, rej) => ac().decodeAudioData(ab, res, rej)))
      .then(b => (bufs[g] = b)).catch(e => { delete loading[g]; throw e; });
  }
  return loading[g];
}
function preload(...gs) { if (!ac()) return; gs.forEach(g => A.groups[g] && loadGroup(g).catch(() => {})); }
function stop() {
  tok++;
  if (cur) { try { cur.stop(); } catch (e) {} cur = null; }
  if (window.speechSynthesis) speechSynthesis.cancel();
}
function ttsFallback(t, done) {
  const vs = window.speechSynthesis ? speechSynthesis.getVoices().filter(v => /^vi/i.test(v.lang)) : [];
  if (!vs.length) return done();
  const u = new SpeechSynthesisUtterance(t); u.voice = vs[0]; u.lang = 'vi-VN'; u.rate = .85; u.pitch = 1.3;
  u.onend = u.onerror = done; speechSynthesis.speak(u);
}
function playOne(t, my) {
  return new Promise(res => {
    const a = A.audio[t], c = ac(), uv = UV[t];
    if (uv && c) {
      if (c.state !== 'running') c.resume();
      (bufs['u:' + uv] ? Promise.resolve(bufs['u:' + uv]) : fetch(uv).then(r => r.arrayBuffer()).then(ab => new Promise((ok, no) => c.decodeAudioData(ab, ok, no))).then(b => (bufs['u:' + uv] = b)))
        .then(b => { if (my !== tok) return res(); const s = c.createBufferSource(); s.buffer = b; gain.gain.value = S.vol; s.connect(gain); s.onended = () => { if (cur === s) cur = null; res(); }; cur = s; s.start(0); })
        .catch(() => { const el = new Audio(uv); el.onended = el.onerror = res; el.play().catch(res); });
      return;
    }
    if (!a || !c) return ttsFallback(t, res);
    if (c.state !== 'running') c.resume();
    loadGroup(a[0]).then(b => {
      if (my !== tok) return res();
      const s = c.createBufferSource(); s.buffer = b; gain.gain.value = S.vol;
      s.connect(gain); s.onended = () => { if (cur === s) cur = null; res(); };
      cur = s; s.start(0, a[1], a[2]);
    }).catch(() => ttsFallback(t, res));
  });
}
function say(texts, done) {
  stop();
  const list = (Array.isArray(texts) ? texts : [texts]).filter(Boolean);
  if (S.muted) { if (done) setTimeout(done, 300); return; }
  const my = tok; let i = 0;
  const next = () => {
    if (my !== tok) return;
    if (i >= list.length) { if (done) done(); return; }
    playOne(list[i++], my).then(() => setTimeout(next, 160));
  };
  next();
}
const L = A.lines;
const good = () => [L.good1, L.good2, L.good3][rnd(3)];
const tryAgain = () => [L.try1, L.try2][rnd(2)];

/* ---------- Khung giao diện ---------- */
const TABS = [['home', '🏡', 'Trang chủ'], ['learn', '🌼', 'Học'], ['stories', '📖', 'Truyện'], ['videos', '🎬', 'Video'], ['games', '🧩', 'Chơi']];
const drawBar = () => $('#bar').innerHTML = TABS.map(t => `<button data-t="${t[0]}">${ic(t[1]).replace('class="ic"', '')}${t[2]}</button>`).join('');
$('#bar').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.t); };
$('#hHome').onclick = () => go('home');
$('#hParent').onclick = parentGate;
$('#hMute').onclick = () => { S.muted = !S.muted; save(); stop(); muteIcon(); };
function muteIcon() { $('#hMute').textContent = S.muted ? '🔇' : '🔊'; }
muteIcon();
let cleanup = null;
function screen(tab, html) {
  stop(); if (cleanup) { cleanup(); cleanup = null; }
  document.querySelectorAll('#bar button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  M.innerHTML = html; window.scrollTo(0, 0);
}
function go(t) { ({ home, learn, stories, videos, games })[t](); }
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2600); }
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('div'); c.className = 'confetti';
  const cols = ['#ef6f6c', '#f7c948', '#40b07a', '#4f9be0', '#ec6aa0', '#9b6ad6'];
  for (let i = 0; i < 40; i++) { const p = document.createElement('i'); p.style.left = rnd(100) + '%'; p.style.background = cols[i % 6]; p.style.animationDelay = (Math.random() * .4) + 's'; c.append(p); }
  document.body.append(c); setTimeout(() => c.remove(), 2000);
}
function addStar(n = 1) {
  S.stars += n;
  const want = Math.min(A.stickers.length, Math.floor(S.stars / 5));
  let newSticker = false;
  if (want > S.stickers) { S.stickers = want; newSticker = true; }
  save();
  if (newSticker) { confetti(); setTimeout(() => { say(L.sticker); toast('🎁 Bạn được hình dán mới!'); }, 1400); }
}
const hold = (el, ms, fn) => {
  let t = null, start = 0, bar = el.querySelector('i');
  const tick = () => { const p = Math.min(1, (Date.now() - start) / ms); if (bar) bar.style.width = p * 100 + '%'; if (p >= 1) { end(); fn(); } else t = requestAnimationFrame(tick); };
  const begin = e => { e.preventDefault(); start = Date.now(); t = requestAnimationFrame(tick); };
  const end = () => { cancelAnimationFrame(t); if (bar) bar.style.width = '0'; };
  el.addEventListener('pointerdown', begin); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => el.addEventListener(ev, end));
};

/* ---------- Trang chủ ---------- */
function home() {
  const seen = Object.keys(S.seen).length;
  screen('home', `<section class="hero"><div><small>🌱 Mỗi ngày một khám phá</small><h1>Chào bạn nhỏ!</h1><p>Mình là <b>Nam</b>. Mình cùng nghe, nhìn và chơi nhé!</p><button class="btn" id="startBtn">▶ Học tiếp: ${esc(CAT[S.lastCat].title)}</button></div><img class="nam" id="namHero" src="nam.svg" alt="Bạn Nam"></section>
  <div class="row"><span class="pill">${ic('🌼')} ${seen} hình đã xem</span><span class="pill">${ic('⭐')} ${S.stars} ngôi sao</span><button class="pill" id="stk">${ic('🎁')} ${S.stickers} hình dán</button></div>
  <div class="quick">
   <button style="background:var(--c3)" data-go="stories">${ic('📖')}Truyện & thơ</button>
   <button style="background:var(--c2)" data-go="videos">${ic('🎬')}Video</button>
   <button style="background:var(--c4)" data-go="games">${ic('🧩')}Trò chơi</button>
   <button style="background:var(--c5)" id="drawBtn">${ic('🎨')}Bé vẽ</button></div>
  <h2>Thế giới quanh bé</h2>${catGrid()}
  <p class="sub" style="text-align:center;margin-top:20px" id="offline">Không quảng cáo • Học offline • Giọng bé Nam</p>`);
  $('#startBtn').onclick = () => openCat(S.lastCat);
  $('#namHero').onclick = e => { e.target.classList.remove('pop'); void e.target.offsetWidth; e.target.classList.add('pop'); say(L.hello); };
  $('#stk').onclick = stickerBook;
  $('#drawBtn').onclick = drawGame;
  M.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  bindCatGrid();
  offlineLine();
}
function catGrid() {
  return '<div class="grid">' + A.cats.map((c, i) => {
    const n = pool(c.id, true).length, s = Object.keys(S.seen).filter(k => k.startsWith(c.id + ':')).length;
    return `<button class="tile" style="background:${PAL[i % 6]}" data-cat="${c.id}">${s >= n ? '<span class="done">✓</span>' : ''}${ic(c.icon)}<b>${esc(c.title)}</b><small>${n} hình</small></button>`;
  }).join('') + '</div>';
}
function bindCatGrid() { M.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => openCat(b.dataset.cat)); }
function learn() { screen('learn', `<h2>Bé muốn học gì?</h2>${catGrid()}`); bindCatGrid(); }

/* ---------- Bài học ---------- */
function items(id) {
  if (id === 'numbers') return A.numbers.map(n => [n[0], n[1]]);
  if (id === 'letters') return A.letters.map(l => [l[0], l[1], l[2], l[3]]);
  return CAT[id].items;
}
function pool(id, forLesson) {
  const it = items(id);
  if (id === 'numbers') return it.slice(0, forLesson ? [6, 21, 101][S.level - 1] : [6, 11, 21][S.level - 1]);
  return it;
}
let cat = 'animals', idx = 0, autoTimer = null;
function openCat(c) { cat = c; idx = 0; S.lastCat = c; save(); preload('c_' + c); lesson(); }
function cardName(c, a) { return c === 'letters' ? `Chữ ${a[0]}` : a[1]; }
function lesson() {
  const p = pool(cat, true), a = p[idx];
  S.seen[cat + ':' + idx] = 1; save();
  const call = A.calls[a[1]];
  let picture, extra = '';
  if (cat === 'numbers') {
    picture = `<span class="letter" style="color:var(--blue)">${a[0]}</span>`;
    const n = Math.min(20, +a[0]);
    if (n > 0) extra = `<p class="sub">${esc(L.count_tap)}</p><div class="count">${Array.from({ length: n }, (_, i) => `<button data-i="${i}" style="position:relative">${pic(A.countObjs[+a[0] % A.countObjs.length], '')}</button>`).join('')}</div>`;
  } else if (cat === 'letters') {
    picture = pic(a[0]);
    extra = `<button class="pill" id="ex" style="margin-top:8px">${pic(a[3], 'ic').replace('class="ic"', 'style="width:46px;height:46px"')} ${esc(a[2])}</button>`;
  } else picture = pic(a[0]);
  screen('learn', `<div class="row sp"><button class="pill" id="back">‹ Chủ đề</button><button class="pill" id="browse">☷ Tất cả</button><span class="pill">${idx + 1} / ${p.length}</span></div>
  <div class="progress"><i style="width:${100 * (idx + 1) / p.length}%"></i></div>
  <section class="stage"><div class="lessonwrap"><button class="picture" id="pic" aria-label="Nghe tên">${picture}</button>
  <div><div class="name">${esc(cat === 'letters' ? a[1] : a[1])}</div>${call ? `<div class="call">${esc(call)}</div>` : ''}${extra}
  <div class="row"><button class="btn" id="listen">🔊 Nghe</button>${call ? '<button class="btn alt" id="callBtn">🎵 Tiếng kêu</button>' : ''}<button class="pill ${S.auto ? 'on' : ''}" id="auto">${S.auto ? '⏸ Tự lật' : '▶ Tự lật'}</button></div></div></div></section>
  <div class="row"><button class="btn alt" id="prev">◀ Trước</button><button class="btn" id="next">Tiếp ▶</button></div>`);
  const speak = done => {
    const t = cat === 'letters' ? [a[1], a[2]] : [a[1]];
    if (S.repeat) t.push(t[0]);
    if (call && S.auto) t.push(call);
    $('#pic').classList.remove('pop'); void $('#pic').offsetWidth; $('#pic').classList.add('pop');
    say(t, done);
  };
  $('#back').onclick = learn; $('#browse').onclick = browse;
  $('#pic').onclick = () => speak(); $('#listen').onclick = () => speak();
  if (call) $('#callBtn').onclick = () => say(call);
  if ($('#ex')) $('#ex').onclick = () => say(a[2]);
  $('#prev').onclick = () => move(-1); $('#next').onclick = () => move(1);
  $('#auto').onclick = () => { S.auto = !S.auto; save(); lesson(); };
  M.querySelectorAll('.count button').forEach(b => b.onclick = () => { b.classList.add('ok'); const k = M.querySelectorAll('.count .ok').length; say(A.numbers[k][1]); });
  // vuốt trái/phải
  let x0 = null;
  const st = $('.stage');
  st.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  st.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 60) move(dx < 0 ? 1 : -1); });
  speak(() => { if (S.auto) autoTimer = setTimeout(() => move(1), 1600); });
  cleanup = () => clearTimeout(autoTimer);
}
function move(n) { const p = pool(cat, true); idx = (idx + n + p.length) % p.length; lesson(); }
function browse() {
  const p = pool(cat, true);
  screen('learn', `<button class="pill" id="back">‹ Quay lại</button><h2>${esc(CAT[cat].title)}</h2><div class="grid">${p.map((a, i) =>
    `<button class="tile" style="background:${PAL[i % 6]}" data-i="${i}">${cat === 'numbers' ? `<span class="numbtn">${a[0]}</span>` : cat === 'letters' ? `<span class="numbtn">${a[0]}</span>` : ic(a[0])}<b>${esc(cat === 'letters' ? a[1] : a[1])}</b></button>`).join('')}</div>`);
  $('#back').onclick = lesson;
  M.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { idx = +b.dataset.i; lesson(); });
}

/* ---------- Truyện & thơ ---------- */
let book = 0, page = 0, poemIdx = 0;
function stories() {
  preload('stories', 'poems');
  screen('stories', `<h2>📖 Truyện của bé</h2><div class="grid">${A.stories.map((b, i) => `<button class="tile" style="background:${PAL[i % 6]}" data-b="${i}">${ic(b[0])}<b>${esc(b[1])}</b><small>${b[2].length} trang</small></button>`).join('')}</div>
  <h2>📜 Thơ của bé</h2><div class="grid">${A.poems.map((p, i) => `<button class="tile" style="background:${PAL[(i + 3) % 6]}" data-p="${i}">${ic(p[0])}<b>${esc(p[1])}</b></button>`).join('')}</div>`);
  M.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { book = +b.dataset.b; page = 0; story(); });
  M.querySelectorAll('[data-p]').forEach(b => b.onclick = () => openPoem(+b.dataset.p));
}
function story() {
  const b = A.stories[book], pg = b[2][page], last = page === b[2].length - 1;
  screen('stories', `<div class="row sp"><button class="pill" id="back">‹ Truyện</button><b>${esc(b[1])}</b><span class="pill">${page + 1}/${b[2].length}</span></div>
  <div class="progress"><i style="width:${100 * (page + 1) / b[2].length}%"></i></div>
  <section class="stage"><button class="picture" id="pic">${pic(pg[0])}</button><p class="storytext">${esc(pg[1])}</p>
  <div class="row"><button class="btn" id="read">🔊 Nghe</button><button class="pill ${S.auto ? 'on' : ''}" id="auto">${S.auto ? '⏸ Tự đọc' : '▶ Tự đọc'}</button></div></section>
  <div class="row"><button class="btn alt" id="prev">◀ Trước</button><button class="btn" id="next">${last ? 'Xong ✓' : 'Trang sau ▶'}</button></div>`);
  const read = () => {
    $('#pic').classList.remove('pop'); void $('#pic').offsetWidth; $('#pic').classList.add('pop');
    const t = page === 0 ? [b[1], pg[1]] : [pg[1]];
    say(t, () => { if (S.auto) autoTimer = setTimeout(nextPage, 1300); });
  };
  const nextPage = () => { if (last) { say(L.story_end); addStar(); confetti(); setTimeout(stories, 2600); } else { page++; story(); } };
  $('#back').onclick = stories; $('#read').onclick = read; $('#pic').onclick = read;
  $('#prev').onclick = () => { page = Math.max(0, page - 1); story(); };
  $('#next').onclick = nextPage;
  $('#auto').onclick = () => { S.auto = !S.auto; save(); story(); };
  read();
  cleanup = () => clearTimeout(autoTimer);
}
function openPoem(i) {
  poemIdx = i; const p = A.poems[i], lines = p[2].split('\n');
  screen('stories', `<button class="pill" id="back">‹ Truyện & thơ</button><h2>${esc(p[1])}</h2>
  <section class="stage"><div class="picture" style="min-height:180px">${pic(p[0])}</div><div style="margin-top:10px">${lines.map((l, j) => `<button class="poemline" data-l="${j}">${esc(l)}</button>`).join('')}</div>
  <div class="row"><button class="btn" id="all">🔊 Đọc cả bài</button><button class="pill" id="stopb">■ Dừng</button></div></section>
  <div class="row"><button class="btn alt" id="prev">◀ Bài trước</button><button class="btn" id="next">Bài sau ▶</button></div>`);
  const hl = j => M.querySelectorAll('.poemline').forEach((b, k) => b.classList.toggle('cur', j === k));
  const readAll = () => {
    stop(); const my = tok; let j = -1;
    const nx = () => { if (my !== tok) return; j++; if (j >= lines.length) { hl(-1); return; } hl(j); playOne(lines[j], my).then(() => setTimeout(nx, 350)); };
    if (S.muted) return; playOne(p[1], my).then(() => setTimeout(nx, 400));
  };
  M.querySelectorAll('.poemline').forEach(b => b.onclick = () => { hl(+b.dataset.l); say(lines[+b.dataset.l], () => hl(-1)); });
  $('#back').onclick = stories; $('#all').onclick = readAll; $('#stopb').onclick = () => { stop(); hl(-1); };
  $('#prev').onclick = () => openPoem((i + A.poems.length - 1) % A.poems.length);
  $('#next').onclick = () => openPoem((i + 1) % A.poems.length);
  readAll();
}

/* ---------- Video ---------- */
let videoDB = null, objURL = null;
try { const r = indexedDB.open('BeNamVideos', 1); r.onupgradeneeded = () => r.result.createObjectStore('videos', { keyPath: 'name' }); r.onsuccess = () => { videoDB = r.result; }; } catch (e) {}
function videos() {
  screen('videos', `<h2>🎬 Video của bé Nam</h2><p class="sub">Truyện kể bằng giọng bé Nam, có hình và chữ. Xem được khi không có mạng sau khi đã tải.</p>
  <div class="grid">${A.videos.map((v, i) => `<button class="tile" style="background:${PAL[i % 6]};padding:10px" data-v="${i}"><img class="vthumb" src="${v.poster}" alt=""><b>${esc(v.title)}</b><small>${Math.round(v.dur)} giây <span class="badge" data-vs="${i}"></span></small></button>`).join('')}</div>
  <div class="panel"><h3>📁 Video của gia đình</h3><p class="sub">Ba mẹ thêm video MP4 có sẵn trong máy (ví dụ video bé tự quay). Lưu trong máy, không gửi lên mạng.</p>
  <input id="vfile" type="file" accept="video/*" multiple><div id="shelf"></div><video id="fam" class="video" controls playsinline hidden style="margin-top:10px"></video></div>`);
  M.querySelectorAll('[data-v]').forEach(b => b.onclick = () => playVideo(+b.dataset.v));
  markCachedVideos();
  $('#vfile').onchange = e => { if (!videoDB) return toast('Máy này chưa lưu được video.'); const tx = videoDB.transaction('videos', 'readwrite'); for (const f of e.target.files) tx.objectStore('videos').put({ name: f.name, file: f }); tx.oncomplete = () => { toast('Đã lưu video'); shelf(); }; tx.onerror = () => toast('Không đủ dung lượng để lưu.'); };
  shelf();
  cleanup = () => { if (objURL) { URL.revokeObjectURL(objURL); objURL = null; } };
}
function shelf() {
  const el = $('#shelf'); if (!el || !videoDB) return;
  const r = videoDB.transaction('videos').objectStore('videos').getAll();
  r.onsuccess = () => {
    el.innerHTML = r.result.map((v, i) => `<div class="row" style="justify-content:flex-start"><button class="btn blue" data-fv="${i}">▶ ${esc(v.name)}</button><button class="pill" data-fd="${i}">Xóa</button></div>`).join('');
    el.querySelectorAll('[data-fv]').forEach(b => b.onclick = () => { stop(); const f = $('#fam'); if (objURL) URL.revokeObjectURL(objURL); objURL = URL.createObjectURL(r.result[+b.dataset.fv].file); f.src = objURL; f.hidden = false; f.play().catch(() => {}); });
    el.querySelectorAll('[data-fd]').forEach(b => b.onclick = () => { const tx = videoDB.transaction('videos', 'readwrite'); tx.objectStore('videos').delete(r.result[+b.dataset.fd].name); tx.oncomplete = shelf; });
  };
}
async function markCachedVideos() {
  if (!('caches' in window)) return;
  const c = await caches.open('benam-video-v1');
  A.videos.forEach(async (v, i) => { const hit = await c.match(new URL(v.file, location).href); const el = M.querySelector(`[data-vs="${i}"]`); if (el) el.textContent = hit ? '✓ offline' : ''; });
}
async function cacheVideo(v) {
  if (!('caches' in window)) return false;
  const c = await caches.open('benam-video-v1'), url = new URL(v.file, location).href;
  if (await c.match(url)) return true;
  try { const r = await fetch(url, { cache: 'reload' }); if (r.ok && r.status === 200) { await c.put(url, r); return true; } } catch (e) {}
  return false;
}
function playVideo(i) {
  const v = A.videos[i];
  screen('videos', `<button class="pill" id="back">‹ Video</button><h2>${esc(v.title)}</h2><section class="stage"><video class="video" id="vp" src="${v.file}" poster="${v.poster}" controls playsinline preload="auto"></video>
  <div class="row"><button class="btn alt" id="prev">◀ Video trước</button><button class="btn" id="next">Video sau ▶</button></div><p class="sub">Xem xong video sẽ dừng lại, không tự phát tiếp.</p></section>`);
  const vp = $('#vp'); vp.play().catch(() => {});
  vp.onended = () => { addStar(); };
  $('#back').onclick = videos;
  $('#prev').onclick = () => playVideo((i + A.videos.length - 1) % A.videos.length);
  $('#next').onclick = () => playVideo((i + 1) % A.videos.length);
  if (navigator.onLine) cacheVideo(v);
  cleanup = () => { vp.pause(); vp.removeAttribute('src'); vp.load(); };
}

/* ---------- Trò chơi ---------- */
function games() {
  preload('common');
  const G = [['quiz', '🔍', 'Tìm hình'], ['sound', '🐮', 'Đoán tiếng kêu'], ['count', '🔢', 'Bé đếm'], ['memory', '🃏', 'Lật thẻ'], ['balloon', '🎈', 'Bóng bay'], ['draw', '🎨', 'Bé vẽ'], ['stickers', '🎁', 'Hình dán']];
  screen('games', `<h2>Cùng chơi nào!</h2><div class="grid">${G.map((g, i) => `<button class="tile" style="background:${PAL[i % 6]}" data-g="${g[0]}">${ic(g[1])}<b>${g[2]}</b></button>`).join('')}</div>`);
  const F = { quiz: quizMenu, sound: soundGame, count: countGame, memory: memoryGame, balloon: balloonGame, draw: drawGame, stickers: stickerBook };
  M.querySelectorAll('[data-g]').forEach(b => b.onclick = () => F[b.dataset.g]());
}
function quizMenu() {
  screen('games', `<button class="pill" id="back">‹ Trò chơi</button><h2>🔍 Tìm hình – chọn chủ đề</h2><div class="grid">${A.quizCats.map((c, i) => `<button class="tile" style="background:${PAL[i % 6]}" data-q="${c}">${ic(CAT[c].icon)}<b>${esc(CAT[c].title)}</b></button>`).join('')}</div>`);
  $('#back').onclick = games;
  M.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { preload('c_' + b.dataset.q); quiz(b.dataset.q); });
}
function prompt(c, a) { return c === 'numbers' ? `Bạn hãy tìm số ${lower1(a[1])} nhé!` : c === 'letters' ? `Bạn hãy tìm chữ ${a[1]} nhé!` : `Bạn hãy tìm ${lower1(a[1])} nhé!`; }
function choiceArt(c, a) { return c === 'numbers' ? `<span class="numbtn">${a[0]}</span>` : pic(a[0]); }
function quiz(c) {
  const nOpt = [2, 3, 4][S.level - 1];
  const opts = shuffle(pool(c)).slice(0, nOpt), t = rnd(opts.length);
  let solved = false;
  screen('games', `<div class="row sp"><button class="pill" id="back">‹ Chủ đề</button><span class="pill">${ic('⭐')} ${S.stars}</span></div>
  <section class="stage"><h2 style="margin-top:6px">${esc(prompt(c, opts[t]))}</h2><button class="pill" id="again">🔊 Nghe lại</button>
  <div class="choices ${nOpt === 3 ? 'c3' : ''}">${opts.map((a, i) => `<button class="choice" data-i="${i}" aria-label="${esc(a[1])}">${choiceArt(c, a)}</button>`).join('')}</div>
  <p class="feedback" id="fb"></p><button class="btn" id="nextQ">Câu khác ▶</button></section>`);
  const ask = () => CAT[c].custom ? say([L.find, opts[t][1]]) : say(prompt(c, opts[t]));
  $('#back').onclick = quizMenu; $('#again').onclick = ask; $('#nextQ').onclick = () => quiz(c);
  M.querySelectorAll('.choice').forEach(b => b.onclick = () => {
    if (solved) return; const i = +b.dataset.i;
    if (i === t) { solved = true; b.classList.add('good'); $('#fb').textContent = '⭐ Đúng rồi!'; addStar(); confetti(); say([c === 'letters' ? opts[t][1] : opts[t][1], good()], () => { autoTimer = setTimeout(() => quiz(c), 900); }); }
    else { b.classList.add('bad', 'wiggle'); $('#fb').textContent = '💛 Thử lại nhé!'; say(tryAgain()); }
  });
  ask(); cleanup = () => clearTimeout(autoTimer);
}
function soundGame() {
  preload('c_animals', 'c_vehicles', 'common');
  const withCall = [...(CAT.animals ? CAT.animals.items : []), ...(CAT.vehicles ? CAT.vehicles.items : [])].filter(a => A.calls[a[1]]);
  if (withCall.length < 2) { toast('Hãy hiện lại chủ đề Bạn động vật hoặc Xe cộ để chơi trò này'); return games(); }
  const target = withCall[rnd(withCall.length)];
  const others = shuffle(withCall.filter(a => A.calls[a[1]] !== A.calls[target[1]])).slice(0, [1, 2, 3][S.level - 1]);
  const opts = shuffle([target, ...others]); let solved = false;
  screen('games', `<div class="row sp"><button class="pill" id="back">‹ Trò chơi</button><span class="pill">${ic('⭐')} ${S.stars}</span></div>
  <section class="stage"><h2 style="margin-top:6px">🎵 ${esc(L.which_call)}</h2><button class="btn" id="again">🔊 Nghe tiếng kêu</button>
  <div class="choices ${opts.length === 3 ? 'c3' : ''}">${opts.map((a, i) => `<button class="choice" data-i="${i}">${pic(a[0])}</button>`).join('')}</div>
  <p class="feedback" id="fb"></p><button class="btn alt" id="nextQ">Câu khác ▶</button></section>`);
  const ask = () => say([L.which_call, A.calls[target[1]]]);
  $('#back').onclick = games; $('#again').onclick = ask; $('#nextQ').onclick = soundGame;
  M.querySelectorAll('.choice').forEach(b => b.onclick = () => {
    if (solved) return; const a = opts[+b.dataset.i];
    if (a === target) { solved = true; b.classList.add('good'); addStar(); confetti(); say([a[1], A.calls[a[1]], good()], () => { autoTimer = setTimeout(soundGame, 900); }); }
    else { b.classList.add('bad', 'wiggle'); say(tryAgain()); }
  });
  ask(); cleanup = () => clearTimeout(autoTimer);
}
function countGame() {
  preload('c_numbers', 'common');
  const max = [5, 10, 10][S.level - 1], n = 1 + rnd(max), obj = A.countObjs[rnd(A.countObjs.length)];
  const nums = new Set([n]); while (nums.size < Math.min(3, max)) nums.add(1 + rnd(max));
  const opts = shuffle([...nums]); let solved = false;
  screen('games', `<div class="row sp"><button class="pill" id="back">‹ Trò chơi</button><span class="pill">${ic('⭐')} ${S.stars}</span></div>
  <section class="stage"><h2 style="margin-top:6px">🔢 ${esc(L.count_q)}</h2><div class="count">${Array.from({ length: n }, (_, i) => `<button>${pic(obj, '')}</button>`).join('')}</div>
  <div class="choices c3">${opts.map(v => `<button class="choice" data-v="${v}"><span class="numbtn">${v}</span></button>`).join('')}</div><p class="feedback" id="fb"></p></section>`);
  $('#back').onclick = games;
  M.querySelectorAll('.count button').forEach(b => b.onclick = () => { if (b.classList.contains('ok')) return; b.classList.add('ok'); say(A.numbers[M.querySelectorAll('.count .ok').length][1]); });
  M.querySelectorAll('.choice').forEach(b => b.onclick = () => {
    if (solved) return; const v = +b.dataset.v;
    if (v === n) { solved = true; b.classList.add('good'); addStar(); confetti(); say([A.numbers[n][1], good()], () => { autoTimer = setTimeout(countGame, 900); }); }
    else { b.classList.add('bad', 'wiggle'); say(tryAgain()); }
  });
  say(L.count_q); cleanup = () => clearTimeout(autoTimer);
}
function memoryGame() {
  const pairs = [3, 4, 6][S.level - 1];
  const srcCats = A.cats.filter(x => x.id !== 'numbers' && x.id !== 'letters' && x.items.length >= pairs).map(x => x.id);
  if (!srcCats.length) return toast('Chưa đủ hình để chơi');
  const c = srcCats[rnd(srcCats.length)]; preload('c_' + c, 'common');
  const pick = shuffle(CAT[c].items).slice(0, pairs);
  const deck = shuffle([...pick, ...pick].map((a, k) => ({ a, k })));
  const cols = pairs <= 3 ? 3 : 4;
  screen('games', `<div class="row sp"><button class="pill" id="back">‹ Trò chơi</button><b>🃏 Lật thẻ</b><button class="pill" id="re">↻ Chơi lại</button></div>
  <p class="sub" style="text-align:center">${esc(L.memory)}</p><div class="memory" style="grid-template-columns:repeat(${cols},1fr);max-width:${cols * 150}px;margin:14px auto">${deck.map((d, i) => `<button class="card" data-i="${i}"><span class="back">?</span></button>`).join('')}</div>`);
  $('#back').onclick = games; $('#re').onclick = memoryGame;
  let open = [], done = 0, busy = false;
  M.querySelectorAll('.card').forEach(b => b.onclick = () => {
    const i = +b.dataset.i; if (busy || b.classList.contains('open') || b.classList.contains('done')) return;
    b.classList.add('open'); b.innerHTML = pic(deck[i].a[0]); open.push([i, b]);
    if (open.length === 2) {
      const [[i1, b1], [i2, b2]] = open; open = [];
      if (deck[i1].a === deck[i2].a) {
        busy = true; setTimeout(() => { b1.classList.add('done'); b2.classList.add('done'); busy = false; }, 500); done++;
        if (done === pairs) { addStar(2); confetti(); say([deck[i1].a[1], L.memory_done]); } else say(deck[i1].a[1]);
      } else { busy = true; say(tryAgain()); setTimeout(() => { [b1, b2].forEach(x => { x.classList.remove('open'); x.innerHTML = '<span class="back">?</span>'; }); busy = false; }, 1100); }
    } else say(deck[i].a[1]);
  });
  say(L.memory);
}
function balloonGame() {
  const useLetters = S.level === 3 && Math.random() < .5;
  const c = useLetters ? 'letters' : 'numbers'; preload('c_' + c, 'common');
  const src = useLetters ? A.letters.map(l => [l[0], l[1]]) : pool('numbers').slice(1);
  const colors = ['#ef6f6c', '#f2a541', '#40b07a', '#4f9be0', '#ec6aa0', '#9b6ad6'];
  let round = 0, target = null;
  screen('games', `<div class="row sp"><button class="pill" id="back">‹ Trò chơi</button><b id="bq">🎈</b><span class="pill" id="br">0/5</span></div><div class="sky" id="sky"></div><div class="row"><button class="btn" id="again">🔊 Nghe lại</button></div>`);
  $('#back').onclick = games;
  const ask = () => say(prompt(c, target));
  $('#again').onclick = ask;
  const newRound = () => {
    const sky = $('#sky'); if (!sky) return;
    const opts = shuffle(src).slice(0, 5); target = opts[rnd(opts.length)];
    $('#bq').textContent = useLetters ? 'Tìm chữ' : 'Tìm số'; $('#br').textContent = round + '/5';
    sky.innerHTML = opts.map((a, i) => `<button class="balloon" data-i="${i}" style="left:${4 + i * 19}%;background:${colors[i % 6]};animation-duration:${9 + rnd(5)}s;animation-delay:-${rnd(4)}s">${a[0]}</button>`).join('');
    sky.querySelectorAll('.balloon').forEach(b => b.onclick = () => {
      const a = opts[+b.dataset.i];
      if (a === target) {
        b.classList.add('popd'); round++; addStar(); $('#br').textContent = round + '/5';
        if (round >= 5) { confetti(); say([a[1], L.balloon_done]); setTimeout(() => { if ($('#sky')) $('#sky').innerHTML = `<div style="display:grid;place-items:center;height:100%"><button class="btn" id="more">🎈 Chơi tiếp</button></div>`; const m = $('#more'); if (m) m.onclick = balloonGame; }, 700); }
        else say([a[1], good()], () => { newRound(); setTimeout(ask, 300); });
      } else { b.classList.add('wiggle'); setTimeout(() => b.classList.remove('wiggle'), 400); say(tryAgain()); }
    });
  };
  newRound(); ask();
}
function drawGame() {
  const cols = ['#2f4a5c', '#ef4444', '#f2a541', '#facc15', '#22c55e', '#3b82f6', '#9333ea', '#ec4899', '#8b5a2b', '#ffffff'];
  screen('games', `<div class="row sp"><button class="pill" id="back">‹ Trò chơi</button><b>🎨 Bé vẽ</b><button class="pill" id="clr">🧽 Xóa hết</button></div>
  <canvas class="draw" id="cv"></canvas><div class="colors">${cols.map((c, i) => `<button data-c="${c}" style="background:${c}" class="${i ? '' : 'on'}" aria-label="màu"></button>`).join('')}</div>
  <div class="row"><button class="pill" data-s="6">• Nhỏ</button><button class="pill on" data-s="14">● Vừa</button><button class="pill" data-s="28">⬤ To</button><button class="pill" id="stamp">⭐ Dán sao</button><button class="btn" id="saveImg">💾 Lưu tranh</button></div>`);
  const cv = $('#cv'), g = cv.getContext('2d'), dpr = window.devicePixelRatio || 1;
  const size = () => { const r = cv.getBoundingClientRect(); cv.width = r.width * dpr; cv.height = r.height * dpr; g.scale(dpr, dpr); g.fillStyle = '#fff'; g.fillRect(0, 0, r.width, r.height); g.lineCap = g.lineJoin = 'round'; };
  size();
  let col = cols[0], w = 14, last = null, stamp = false;
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = e => {
    cv.setPointerCapture(e.pointerId); const p = pos(e);
    if (stamp) { g.font = '48px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['⭐', '🌸', '❤️', '🎈', '🐱'][rnd(5)], p[0], p[1]); return; }
    last = p; g.beginPath(); g.fillStyle = col; g.arc(p[0], p[1], w / 2, 0, 7); g.fill();
  };
  cv.onpointermove = e => { if (!last) return; const p = pos(e); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...last); g.lineTo(...p); g.stroke(); last = p; };
  cv.onpointerup = cv.onpointercancel = () => { if (last) { last = null; S.played++; if (S.played % 25 === 0) say(L.draw); } };
  M.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { col = b.dataset.c; stamp = false; M.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); $('#stamp').classList.remove('on'); });
  M.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { w = +b.dataset.s; M.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#stamp').onclick = () => { stamp = !stamp; $('#stamp').classList.toggle('on', stamp); };
  $('#clr').onclick = () => { g.setTransform(1, 0, 0, 1, 0, 0); size(); };
  $('#saveImg').onclick = () => {
    say(L.draw);
    const ov = document.createElement('div'); ov.className = 'overlay';
    ov.innerHTML = `<div class="box"><h3>Tranh của bé 🎨</h3><img src="${cv.toDataURL('image/png')}" alt="Tranh của bé" style="width:100%;max-width:420px;border-radius:16px;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto"><p class="sub">iPhone/iPad: nhấn giữ vào tranh → “Lưu vào Ảnh”. Máy tính: chuột phải → Lưu ảnh.</p><button class="btn" id="ovc">Đóng</button></div>`;
    document.body.append(ov); ov.querySelector('#ovc').onclick = () => ov.remove();
  };
  $('#back').onclick = games;
}
function stickerBook() {
  screen('games', `<button class="pill" id="back">‹ Trò chơi</button><h2>🎁 Sổ hình dán</h2><p class="sub">Cứ 5 ngôi sao bạn được 1 hình dán mới. Bạn đang có ${S.stars} ⭐.</p>
  <div class="stickers">${A.stickers.map((s, i) => `<div>${pic(s, i < S.stickers ? '' : 'lock')}</div>`).join('')}</div>`);
  $('#back').onclick = games;
}

/* ---------- Góc ba mẹ ---------- */
function parentGate() {
  stop();
  const ov = document.createElement('div'); ov.className = 'overlay';
  ov.innerHTML = `<div class="box"><h3>Góc ba mẹ</h3><p class="sub">Ba mẹ giữ nút 2 giây để vào.</p><div class="row"><button class="btn hold" id="hb"><i></i>✋ Giữ để mở</button><button class="pill" id="hc">Đóng</button></div></div>`;
  document.body.append(ov);
  ov.querySelector('#hc').onclick = () => ov.remove();
  hold(ov.querySelector('#hb'), 2000, () => { ov.remove(); parents(); });
}
function parents() {
  const lv = [['1–2 tuổi', 'Số 0–5, 2 lựa chọn'], ['2–3 tuổi', 'Số 0–20, 3 lựa chọn'], ['3–5 tuổi', 'Số 0–100, 4 lựa chọn']];
  screen('', `<h2>⚙️ Góc ba mẹ</h2>
  <div class="panel"><h3>Độ tuổi của bé</h3><div class="row" style="justify-content:flex-start">${lv.map((l, i) => `<button class="pill ${S.level === i + 1 ? 'on' : ''}" data-lv="${i + 1}">${l[0]}</button>`).join('')}</div><p class="sub">${lv[S.level - 1][1]}.</p></div>
  <div class="panel"><h3>Giọng đọc bé Nam</h3><p>Toàn bộ lời đọc đã được ghi sẵn trong app nên chạy được khi không có mạng, giống nhau trên iPhone, iPad, Android và máy tính.</p>
   <div class="row" style="justify-content:flex-start"><button class="pill ${S.repeat ? 'on' : ''}" id="rep">🔁 Đọc tên 2 lần</button><button class="pill ${S.auto ? 'on' : ''}" id="au">▶ Tự lật / tự đọc</button><button class="pill" id="test">🔊 Nghe thử</button></div>
   <label>Âm lượng <input type="range" id="vol" min="0.3" max="1.5" step="0.1" value="${S.vol}"></label>
   <p class="sub">iPhone: nếu không nghe thấy tiếng, hãy kiểm tra nút gạt im lặng và âm lượng (iOS 17 trở lên vẫn phát khi gạt im lặng).</p></div>
  <div class="panel"><h3>⏱ Hẹn giờ nghỉ mắt</h3><div class="row" style="justify-content:flex-start">${[0, 10, 15, 20, 30].map(m => `<button class="pill ${S.timer === m ? 'on' : ''}" data-tm="${m}">${m ? m + ' phút' : 'Tắt'}</button>`).join('')}</div><p class="sub" id="tleft"></p></div>
  <div class="panel"><h3>📶 Học offline</h3><p id="offStat">Đang kiểm tra…</p><div class="row" style="justify-content:flex-start"><button class="btn blue" id="dlv">⬇️ Tải tất cả video để xem offline</button></div>
   <p class="sub">Cách cài trên iPhone/iPad: mở bằng Safari → nút Chia sẻ → “Thêm vào MH chính”. Mở app một lần khi có mạng, chờ báo “Sẵn sàng offline”, sau đó dùng không cần mạng.</p></div>
  <div class="panel"><h3>✏️ Nội dung của bé</h3><p>Thêm chủ đề, hình, truyện mới bằng ảnh chụp và giọng ba mẹ; sửa, xóa, hoặc ẩn bớt nội dung có sẵn.</p><button class="btn" id="edit">✏️ Soạn nội dung</button></div>
  <div class="panel"><h3>📊 Tiến độ</h3><p>🌼 ${Object.keys(S.seen).length} hình đã xem • ⭐ ${S.stars} ngôi sao • 🎁 ${S.stickers}/${A.stickers.length} hình dán</p>
   <button class="pill" id="reset">Xóa tiến độ</button></div>
  <div class="panel"><h3>Học cùng bé</h3><p>Với bé dưới 2 tuổi, ba mẹ nên ngồi cùng, chỉ vào hình và nói theo bé Nam. Mỗi lần học ngắn 5–10 phút, nghỉ khi bé mệt và ưu tiên chơi thật ngoài đời.</p></div>
  <div class="panel"><h3>Ghi công</h3><p class="sub">Hình minh họa: Twemoji (CC-BY 4.0, Twitter Inc. và cộng đồng). Phông chữ Baloo 2 (SIL OFL). Giọng đọc tổng hợp từ mô hình VAIS-1000 (CC-BY 4.0) chạy bằng Piper, chỉnh thành giọng trẻ em. Phiên bản ${A.version}.</p></div>`);
  M.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { S.level = +b.dataset.lv; save(); parents(); });
  M.querySelectorAll('[data-tm]').forEach(b => b.onclick = () => { S.timer = +b.dataset.tm; save(); startTimer(); parents(); });
  $('#rep').onclick = () => { S.repeat = !S.repeat; save(); parents(); };
  $('#au').onclick = () => { S.auto = !S.auto; save(); parents(); };
  $('#test').onclick = () => say(L.hello);
  $('#edit').onclick = editorHome;
  $('#vol').oninput = e => { S.vol = +e.target.value; save(); };
  $('#vol').onchange = () => say('Con mèo');
  $('#reset').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { S = Object.assign({}, DEF); save(); parents(); toast('Đã xóa tiến độ'); } else { b.dataset.sure = 1; b.textContent = 'Bấm lần nữa để xóa hẳn'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'Xóa tiến độ'; } }, 4000); } };
  $('#dlv').onclick = async () => {
    const b = $('#dlv'); b.disabled = true; let ok = 0;
    for (const [i, v] of A.videos.entries()) { b.textContent = `Đang tải video ${i + 1}/${A.videos.length}…`; if (await cacheVideo(v)) ok++; }
    b.textContent = `✓ Đã có ${ok}/${A.videos.length} video offline`; b.disabled = false; offlineStatus();
  };
  if (timerEnd) $('#tleft').textContent = 'Còn khoảng ' + Math.max(0, Math.ceil((timerEnd - Date.now()) / 60000)) + ' phút.';
  offlineStatus();
}
async function offlineInfo() {
  if (!('serviceWorker' in navigator) || !('caches' in window)) return null;
  const keys = await caches.keys(), core = keys.find(k => k.startsWith('benam-core-'));
  let have = 0; if (core) { const c = await caches.open(core); have = (await c.keys()).length; }
  const vc = await caches.open('benam-video-v1'); const vids = (await vc.keys()).length;
  return { have, total: A.precacheCount, vids };
}
async function offlineStatus() {
  const el = $('#offStat'); if (!el) return;
  const i = await offlineInfo().catch(() => null);
  if (!i || !swOK) { el.textContent = 'Đang chạy dạng trang xem (cần mạng). Muốn học offline: cài bản tự lưu trữ theo HUONG-DAN.txt.'; return; }
  el.textContent = (i.have >= i.total ? '✅ Sẵn sàng offline: bài học, âm thanh, hình ảnh' : `⏳ Đang tải dữ liệu offline: ${i.have}/${i.total}`) + ` • Video offline: ${i.vids}/${A.videos.length}`;
}
async function offlineLine() {
  const el = $('#offline'), i = await offlineInfo().catch(() => null);
  if (el && i && swOK) el.textContent = i.have >= i.total ? '✅ Sẵn sàng học offline • Không quảng cáo • Giọng bé Nam' : `⏳ Đang chuẩn bị học offline (${i.have}/${i.total})…`;
}

/* ---------- Hẹn giờ nghỉ ---------- */
let timerEnd = 0, timerInt = null;
function startTimer() {
  clearInterval(timerInt); timerEnd = S.timer ? Date.now() + S.timer * 60000 : 0;
  if (timerEnd) timerInt = setInterval(() => { if (Date.now() >= timerEnd) { clearInterval(timerInt); rest(); } }, 10000);
}
function rest() {
  stop(); if (cleanup) { cleanup(); cleanup = null; }
  const v = document.querySelector('video'); if (v) v.pause();
  const ov = document.createElement('div'); ov.className = 'overlay';
  ov.innerHTML = `<div class="box"><img src="nam.svg" alt=""><h2>Mình nghỉ mắt nhé!</h2><p>Bạn nhìn ra xa, uống nước và vận động một chút nào.</p><button class="btn alt hold" id="rh"><i></i>✋ Ba mẹ giữ 3 giây để học tiếp</button></div>`;
  document.body.append(ov); say([L.rest, L.bye]);
  hold(ov.querySelector('#rh'), 3000, () => { ov.remove(); startTimer(); home(); });
}

/* ---------- Khởi động ---------- */
let swOK = false;
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').then(() => { swOK = true; return navigator.serviceWorker.ready; }).then(async () => {
    setTimeout(offlineLine, 4000);
    if (navigator.onLine) { for (const v of A.videos) await cacheVideo(v); }
    setTimeout(offlineLine, 2000);
  }).catch(() => {});
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
preload('common');
startTimer();
fetch('img/emoji.json').then(r => r.json()).then(j => {
  for (const [f, svg] of Object.entries(j)) IMG[f] = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
}).catch(() => {}).then(() => loadUser()).catch(() => {}).then(() => { drawBar(); home(); });
