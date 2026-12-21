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
const nm = t => S.childName ? String(t).replace(/(?<![\p{L}])(?<![Ee]m )([Bb])é(?![\p{L}])(?! xíu| nhỏ\b)/gu, S.childName) : t;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- Lưu tiến độ ---------- */
const APP_VERSION = '3.4.2';
const DEF = { speed: 1, childName: '', onboarded: false, installHint: true, level: 2, stars: 0, stickers: 0, seen: {}, auto: false, repeat: false, vol: 1, muted: false, timer: 0, lastCat: 'animals', played: 0, favorites: [], daily: {}, parentTips: true, review: {} };
const freshState = () => JSON.parse(JSON.stringify(DEF));
/* Nhiều hồ sơ bé: mỗi bé có tiến độ riêng; cài đặt âm thanh/hẹn giờ dùng chung cho máy. */
const DEVICE_KEYS = ['speed', 'vol', 'muted', 'timer', 'installHint'];
const MAX_PROFILES = 4;
const stateKey = id => id === 'p1' ? 'benam' : 'benam:' + id;
let P = { active: 'p1', list: [{ id: 'p1' }] };
try { const p = JSON.parse(localStorage.getItem('benam-profiles') || 'null'); if (p && Array.isArray(p.list) && p.list.length) P = p; } catch (e) {}
if (!P.list.some(x => x.id === P.active)) P.active = P.list[0].id;
/* Bản 3.5 dọn hình trùng lặp nên vị trí hình trong chủ đề thay đổi:
   chuyển "đã xem", "yêu thích", "ôn tập" cũ sang đúng hình mới theo tên. */
const CONTENT_REV = 2;
const BUILT_NAMES = Object.fromEntries(A.cats.map(c => [c.id, c.items.map(i => i[1])]));
function migrateKey(k) {
  const LO = window.LEGACY_ORDER, [c, raw] = String(k).split(':'), i = Number(raw);
  const old = LO && LO.cats[c];
  if (!old || !Number.isInteger(i)) return k; // chữ, số, chủ đề ba mẹ tự soạn: giữ nguyên
  let name = old[i]; if (!name) return null;
  const find = n => {
    if (BUILT_NAMES[c] && BUILT_NAMES[c].includes(n)) return c + ':' + BUILT_NAMES[c].indexOf(n);
    for (const [id, names] of Object.entries(BUILT_NAMES)) if (names.includes(n)) return id + ':' + names.indexOf(n);
    return null;
  };
  return find(name) || (LO.renames && LO.renames[name] ? find(LO.renames[name]) : null);
}
function migrateState(st) {
  if ((st.contentRev || 0) >= CONTENT_REV || !window.LEGACY_ORDER) return st;
  const seen = {}; Object.keys(st.seen || {}).forEach(k => { const n = migrateKey(k); if (n) seen[n] = 1; }); st.seen = seen;
  st.favorites = [...new Set((st.favorites || []).map(migrateKey).filter(Boolean))];
  const rev = {}; Object.entries(st.review || {}).forEach(([k, e]) => { const n = migrateKey(k); if (n && (!rev[n] || e.box < rev[n].box)) rev[n] = e; }); st.review = rev;
  Object.values(st.daily || {}).forEach(r => { if (r && Array.isArray(r.learn)) r.learn = [...new Set(r.learn.map(migrateKey).filter(Boolean))]; });
  st.contentRev = CONTENT_REV;
  return st;
}
function loadState(id) {
  try { return migrateState(Object.assign(freshState(), JSON.parse(localStorage.getItem(stateKey(id)) || '{}'))); } catch (e) { return Object.assign(freshState(), { contentRev: CONTENT_REV }); }
}
let S = loadState(P.active);
function save() {
  try { localStorage.setItem(stateKey(P.active), JSON.stringify(S)); localStorage.setItem('benam-profiles', JSON.stringify(P)); } catch (e) {}
}
const profileState = id => id === P.active ? S : loadState(id);
function switchProfile(id, after) {
  if (!P.list.some(x => x.id === id)) return;
  save();
  const device = Object.fromEntries(DEVICE_KEYS.map(k => [k, S[k]]));
  P.active = id; S = Object.assign(loadState(id), device); save();
  updateMascot(); muteIcon();
  if (!S.onboarded) onboarding(after || home); else (after || home)();
}
function addProfile(after) {
  if (P.list.length >= MAX_PROFILES) return toast(`Tối đa ${MAX_PROFILES} bé trên một máy`);
  const id = 'p' + Date.now().toString(36);
  P.list.push({ id }); switchProfile(id, after);
}
function deleteProfile(id) {
  if (P.list.length < 2) return;
  P.list = P.list.filter(x => x.id !== id);
  try { localStorage.removeItem(stateKey(id)); } catch (e) {}
  if (P.active === id) { P.active = P.list[0].id; S = Object.assign(loadState(P.active), Object.fromEntries(DEVICE_KEYS.map(k => [k, S[k]]))); updateMascot(); }
  save();
}
const profileName = st => st.childName || 'Bé chưa đặt tên';
function profilePicker() {
  const ov = document.createElement('div'); ov.className = 'overlay';
  ov.innerHTML = `<div class="box"><h2>Ai đang học nào?</h2><div class="profile-list">${P.list.map(x => { const st = profileState(x.id); return `<button class="profile-pick ${x.id === P.active ? 'on' : ''}" data-pid="${x.id}"><span class="profile-badge">${esc(profileName(st).charAt(0).toUpperCase())}</span><b>${esc(profileName(st))}</b><small>${['2–3', '3–4', '5–6'][st.level - 1] || ''} tuổi · ${st.stars} ⭐</small></button>`; }).join('')}</div><button class="pill" id="ppClose">Đóng</button></div>`;
  document.body.append(ov);
  ov.querySelector('#ppClose').onclick = () => ov.remove();
  ov.querySelectorAll('[data-pid]').forEach(b => b.onclick = () => { ov.remove(); if (b.dataset.pid !== P.active) { switchProfile(b.dataset.pid); say(L.hello); } });
}

/* ---------- Hành trình học ngắn mỗi ngày ---------- */
const dayKey = (d = new Date()) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const dayRecord = (key = dayKey()) => {
  S.daily ||= {};
  return S.daily[key] ||= { learn: [], story: false, play: false, move: false, minutes: 0, right: 0, wrong: 0, stories: [] };
};
const ageProfile = () => ([
  { label: '2–3 tuổi', cards: 6, minutes: 6, focus: 'Nghe, gọi tên và bắt chước cùng ba mẹ' },
  { label: '3–4 tuổi', cards: 10, minutes: 10, focus: 'Quan sát, trả lời và vận động' },
  { label: '5–6 tuổi', cards: 12, minutes: 15, focus: 'Hiểu từ mới, kể lại và giải quyết tình huống' }
][Math.max(0, Math.min(2, S.level - 1))]);
const dailyDone = (r = dayRecord()) => [r.learn.length >= ageProfile().cards, r.story, r.play, r.move].filter(Boolean).length;
function recordDaily(type, value = true) {
  const r = dayRecord();
  if (type === 'learn') {
    if (!r.learn.includes(value)) r.learn.push(value);
  } else if (type === 'story' && typeof value === 'string') {
    r.story = true; r.stories ||= [];
    if (!r.stories.includes(value)) r.stories.push(value);
  } else r[type] = value;
  const keys = Object.keys(S.daily).sort();
  while (keys.length > 90) delete S.daily[keys.shift()];
  save();
}
const weekRecords = (offset = 0) => Array.from({ length: 7 }, (_, i) => {
  const d = new Date(); d.setDate(d.getDate() - (6 - i) - offset);
  const key = dayKey(d), r = S.daily[key] || { learn: [], story: false, play: false, move: false, minutes: 0, right: 0, wrong: 0, stories: [] };
  return { key, label: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()], r, done: dailyDone(r) };
});
const favorite = key => (S.favorites || []).includes(key);
function toggleFavorite(key) {
  S.favorites ||= [];
  S.favorites = favorite(key) ? S.favorites.filter(x => x !== key) : [...S.favorites, key];
  save();
}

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
let MASCOT = 'nam.svg', mascotSrc = null;
function updateMascot() {
  const go = () => {
    const L0 = (S.childName || '').trim().charAt(0).toUpperCase();
    const badge = L0 ? `<circle cx="100" cy="176" r="15" fill="#ffd166"/><text x="100" y="182" font-family="Arial,Helvetica,sans-serif" font-size="17" font-weight="700" text-anchor="middle" fill="#2f4a5c">${esc(L0)}</text>` : null;
    const svg = badge ? mascotSrc.replace(/<path d="M100 163[^>]*\/>/, badge) : mascotSrc;
    if (MASCOT.startsWith('blob:')) URL.revokeObjectURL(MASCOT);
    MASCOT = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    document.querySelectorAll('img.mascot').forEach(i => { i.src = MASCOT; });
  };
  if (mascotSrc) return go();
  fetch('nam.svg').then(r => r.text()).then(t => { mascotSrc = t; go(); }).catch(() => {});
}
const IMG = {};

/* ---------- Âm thanh: giọng bé trai ghi sẵn (Web Audio) ---------- */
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
  const u = new SpeechSynthesisUtterance(t); u.voice = vs[0]; u.lang = 'vi-VN'; u.rate = .85 * S.speed; u.pitch = 1.3;
  u.onend = u.onerror = done; speechSynthesis.speak(u);
}
/* Co giãn tốc độ đọc mà không đổi cao độ giọng (WSOLA) */
const clipCache = new Map();
function wsola(x, r, sr) {
  const N = sr >= 32000 ? 2048 : 1024, Hs = N >> 1, Ha = Hs * r, tol = Math.round(sr * 0.015);
  const pad = new Float32Array(x.length + 2 * N + 2 * tol); pad.set(x, tol); x = pad;
  const win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
  const outLen = Math.ceil((x.length) / r) + N, y = new Float32Array(outLen), w = new Float32Array(outLen);
  let prev = tol;
  for (let k = 0; ; k++) {
    const target = Math.round(tol + k * Ha), outPos = k * Hs;
    if (target + N + tol >= x.length || outPos + N >= outLen) break;
    let best = target;
    if (k > 0) {
      const ref = prev + Hs; let bc = -Infinity;
      for (let d = -tol; d <= tol; d += 1) {
        const p = target + d; let c = 0;
        for (let i = 0; i < N; i += 2) c += x[ref + i] * x[p + i];
        if (c > bc) { bc = c; best = p; }
      }
    }
    for (let i = 0; i < N; i++) { y[outPos + i] += x[best + i] * win[i]; w[outPos + i] += win[i]; }
    prev = best;
  }
  const len = Math.round((x.length - 2 * N - 2 * tol) / r);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) out[i] = w[i] > 1e-3 ? y[i] / w[i] : 0;
  return out;
}
async function getClip(t) {
  const c = ac(), uv = UV[t], a = A.audio[t], key = (uv || t) + '|' + S.speed;
  if (clipCache.has(key)) return clipCache.get(key);
  let data, sr;
  if (uv) {
    if (!bufs['u:' + uv]) bufs['u:' + uv] = await fetch(uv).then(r => r.arrayBuffer()).then(ab => new Promise((ok, no) => c.decodeAudioData(ab, ok, no)));
    const b = bufs['u:' + uv]; data = b.getChannelData(0); sr = b.sampleRate;
  } else if (a) {
    const b = await loadGroup(a[0]); sr = b.sampleRate;
    const s0 = Math.max(0, Math.floor(a[1] * sr)), s1 = Math.min(b.length, Math.ceil((a[1] + a[2]) * sr));
    data = b.getChannelData(0).subarray(s0, s1);
  } else return null;
  if (S.speed !== 1) data = wsola(data, S.speed, sr);
  const out = c.createBuffer(1, data.length, sr); out.copyToChannel(Float32Array.from(data), 0);
  if (clipCache.size > 300) clipCache.delete(clipCache.keys().next().value);
  clipCache.set(key, out);
  return out;
}
function playOne(t, my) {
  return new Promise(res => {
    const c = ac();
    if (!c || (!UV[t] && !A.audio[t])) return ttsFallback(t, res);
    if (c.state !== 'running') c.resume();
    getClip(t).then(b => {
      if (my !== tok) return res();
      if (!b) return ttsFallback(t, res);
      const s = c.createBufferSource(); s.buffer = b; gain.gain.value = S.vol;
      s.connect(gain); s.onended = () => { if (cur === s) cur = null; res(); };
      cur = s; s.start(0);
    }).catch(() => ttsFallback(t, res));
  });
}
function say(texts, done) {
  stop();
  const list = (Array.isArray(texts) ? texts : [texts]).filter(Boolean);
  const my = tok; let i = 0;
  if (S.muted) { if (done) setTimeout(() => { if (my === tok) done(); }, 300); return; } // không gọi tiếp nếu bé đã chuyển màn hình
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
function go(t) { ({ home, learn, stories, videos, games, academy, family: familyView })[t](); }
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
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function greeting() {
  const h = new Date().getHours(), n = S.childName ? ' ' + S.childName : ' bạn nhỏ';
  return (h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối') + n + '!';
}
function todayCat() {
  const list = A.cats.filter(c => c.id !== 'numbers' && c.id !== 'letters' && c.items.length);
  const d = new Date(); return list.length ? list[(d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate()) % list.length] : A.cats[0];
}
function home() {
  const seen = Object.keys(S.seen).length, tc = todayCat(), profile = ageProfile(), dr = dayRecord(), done = dailyDone(dr);
  const tcSeen = Object.keys(S.seen).filter(k => k.startsWith(tc.id + ':')).length, tcN = pool(tc.id, true).length;
  const showInstall = isIOS && !standalone && S.installHint;
  const reviewCount = dueReviews().length;
  const task = (ok, icon, title, sub, id) => `<button class="daily-task ${ok ? 'complete' : ''}" id="${id}"><span class="task-check">${ok ? '✓' : icon}</span><span><b>${title}</b><small>${sub}</small></span><span class="go">›</span></button>`;
  screen('home', `<section class="hero"><div class="herotext"><small>🌱 Học ít thôi, hiểu thật vui</small><h1>${esc(greeting())}</h1>
   ${P.list.length > 1 ? `<button class="profile-chip" id="profileBtn"><span class="profile-badge">${esc(profileName(S).charAt(0).toUpperCase())}</span>${esc(profileName(S))} · Đổi bé</button>` : ''}
   <div class="bubble">Ba mẹ cùng con khám phá một điều mới nhé!</div>
   <button class="btn big" id="startBtn">▶ Bắt đầu bài hôm nay</button></div>
   <img class="nam mascot" id="namHero" src="${MASCOT}" alt="Bạn nhỏ – chạm để nghe chào"></section>
  ${showInstall ? `<div class="install"><div>${ic('📲')}</div><div><b>Cài “Học cùng bé” lên màn hình chính</b><p>Bấm nút <b>Chia sẻ</b> <span class="share">⬆︎</span> ở thanh dưới Safari → chọn <b>“Thêm vào MH chính”</b>. App sẽ mở toàn màn hình và học được khi không có mạng.</p></div><button class="pill" id="hideInstall" aria-label="Ẩn hướng dẫn">✕</button></div>` : ''}
  <section class="daily-card"><div class="daily-head"><div><small>HÀNH TRÌNH HÔM NAY · ${esc(profile.label)}</small><h2>${done === 4 ? 'Con đã hoàn thành rồi! 🎉' : `${done}/4 bước nhỏ`}</h2><p>${esc(profile.focus)} · khoảng ${profile.minutes} phút</p></div><div class="daily-ring" style="--p:${done * 25}"><b>${done}</b><small>/4</small></div></div>
   <div class="daily-progress"><i style="width:${done * 25}%"></i></div>
   <div class="daily-list">
    ${task(dr.learn.length >= profile.cards, '🌼', `Khám phá ${profile.cards} hình`, `${dr.learn.length}/${profile.cards} hình hôm nay · ${esc(tc.title)}`, 'dailyLearn')}
    ${task(dr.story, '📖', 'Nghe một câu chuyện', 'Cùng nghe và hỏi con điều con thích', 'dailyStory')}
    ${task(dr.play, '🧩', 'Chơi để nhớ', 'Một trò ngắn, không quảng cáo', 'dailyPlay')}
    ${task(dr.move, '🤸', 'Rời màn hình vận động', 'Tìm một đồ vật thật hoặc làm động tác', 'dailyMove')}
   </div></section>
  ${reviewCount ? `<button class="review-card" id="reviewBtn"><span>🔁</span><span><b>Ôn lại ${reviewCount} hình</b><small>Những hình con cần luyện thêm một chút</small></span><span class="go">›</span></button>` : ''}
  <div class="stats"><div>${ic('🌼')}<b>${seen}</b><small>hình đã xem</small></div><div>${ic('⭐')}<b>${S.stars}</b><small>ngôi sao</small></div><button id="stk">${ic('🎁')}<b>${S.stickers}</b><small>hình dán</small></button></div>
  <button class="today" id="today" style="background:${PAL[2]}"><span class="ring" style="--p:${Math.round(100 * tcSeen / Math.max(1, tcN))}">${ic(tc.icon)}</span><span><small>Chủ đề trong ngày</small><b>${esc(tc.title)}</b><small>${tcSeen}/${tcN} hình đã khám phá</small></span><span class="go">›</span></button>
  <button class="academy-banner" data-go="family"><span>🤝</span><span><b>Cả nhà cùng khám phá</b><small>Xe cộ, tàu điện, động vật · hỏi đáp và cùng chơi</small></span><span>›</span></button><button class="academy-banner" data-go="academy"><span>🔤</span><span><b>Vườn chữ & số</b><small>29 chữ cái · đếm số · tập tô · âm và tiếng</small></span><span>›</span></button><div class="quick">
   <button style="background:var(--c3)" data-go="stories">${ic('📖')}Truyện & thơ</button>
   <button style="background:var(--c2)" data-go="videos">${ic('🎬')}Video</button>
   <button style="background:var(--c4)" data-go="games">${ic('🧩')}Trò chơi</button>
   <button style="background:var(--c5)" id="drawBtn">${ic('🎨')}Bé vẽ</button></div>
  <section class="grownup"><div>${ic('🤝')}</div><div><b>Ba mẹ học cùng con</b><p>Mỗi buổi ngắn, hỏi con một câu và cùng tìm đồ vật thật sau khi học.</p></div></section>
  <h2>Thế giới quanh bé</h2>${catGrid(true)}
  <p class="sub foot" id="offline">Đang kiểm tra dữ liệu offline…</p>`);
  $('#startBtn').onclick = () => openCat(tc.id);
  $('#today').onclick = () => openCat(tc.id);
  $('#dailyLearn').onclick = () => openCat(tc.id);
  $('#dailyStory').onclick = stories;
  $('#dailyPlay').onclick = quizMenu;
  $('#dailyMove').onclick = movementBreak;
  $('#namHero').onclick = e => { e.target.classList.remove('pop'); void e.target.offsetWidth; e.target.classList.add('pop'); say(L.hello); };
  $('#stk').onclick = stickerBook;
  if ($('#reviewBtn')) $('#reviewBtn').onclick = reviewSession;
  if ($('#profileBtn')) $('#profileBtn').onclick = profilePicker;
  $('#drawBtn').onclick = drawGame;
  if ($('#hideInstall')) $('#hideInstall').onclick = () => { S.installHint = false; save(); home(); };
  M.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  bindCatGrid();
  if ($('#allCats')) $('#allCats').onclick = learn;
  offlineLine();
}
/* Màn hình chào lần đầu */
function onboarding(done) {
  let lv = S.level;
  const ov = document.createElement('div'); ov.className = 'overlay welcome';
  ov.innerHTML = `<div class="box"><img src="${MASCOT}" alt="" class="nam mascot"><h2>Chào mừng đến với<br>Học cùng bé!</h2>
   <p>Bé học tên con vật, xe cộ, màu sắc, số, chữ cái, nghe truyện và chơi trò chơi.</p>
   <label>Tên của bé (không bắt buộc)<input id="obName" class="inp" maxlength="20" placeholder="Ví dụ: Bin" value="${esc(S.childName)}"></label>
   <p style="margin:12px 0 6px;font-weight:700">Bé bao nhiêu tuổi?</p>
   <div class="seg" id="obLv">${['2–3 tuổi', '3–4 tuổi', '5–6 tuổi'].map((t, i) => `<button data-lv="${i + 1}" class="${lv === i + 1 ? 'on' : ''}">${t}</button>`).join('')}</div>
   <button class="btn big" id="obGo" style="margin-top:16px;width:100%">🎉 Bắt đầu học</button>
   <p class="sub" style="margin-top:10px">Ba mẹ có thể đổi lại trong ⚙️ Góc ba mẹ.</p></div>`;
  document.body.append(ov);
  ov.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { lv = +b.dataset.lv; ov.querySelectorAll('[data-lv]').forEach(x => x.classList.toggle('on', x === b)); });
  ov.querySelector('#obGo').onclick = () => { S.childName = ov.querySelector('#obName').value.trim(); S.level = lv; S.onboarded = true; save(); updateMascot(); ov.remove(); unlock(); say(L.hello); done(); };
}
function catGrid(compact = false) {
  const source = compact ? A.cats.slice(0, 8) : A.cats;
  return '<div class="grid">' + source.map((c, i) => {
    const n = pool(c.id, true).length, s = Object.keys(S.seen).filter(k => k.startsWith(c.id + ':')).length;
    return `<button class="tile" style="background:${PAL[i % 6]}" data-cat="${c.id}">${s >= n ? '<span class="done">✓</span>' : ''}${ic(c.icon)}<b>${esc(c.title)}</b><small>${n} hình</small></button>`;
  }).join('') + (compact ? `<button class="tile more-tile" id="allCats">＋<b>Xem tất cả</b><small>${A.cats.length} chủ đề</small></button>` : '') + '</div>';
}
function bindCatGrid() { M.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => openCat(b.dataset.cat)); }
function learn() {
  const fav = S.favorites || [];
  screen('learn', `<section class="section-intro"><span>${ic('🌼')}</span><div><small>KHO KHÁM PHÁ</small><h1>Bé muốn học gì?</h1><p>Chọn một chủ đề. Mỗi hình đều có giọng đọc tiếng Việt.</p></div></section>
  ${fav.length ? `<button class="favorite-strip" id="openFav">❤️ <span><b>${fav.length} hình bé thích</b><small>Chạm để xem lại</small></span><span class="go">›</span></button>` : ''}<button class="academy-banner" id="academyOpen"><span>📚</span><span><b>Vườn chữ & số</b><small>Học tiếng Việt và toán vui</small></span><span>›</span></button>${catGrid()}`);
  $('#academyOpen').onclick = academy;
  bindCatGrid();
  if ($('#allCats')) $('#allCats').onclick = learn;
  if ($('#openFav')) $('#openFav').onclick = favoritesView;
}

/* ---------- Bài học ---------- */
function items(id) {
  if (id === 'numbers') return A.numbers.map(n => [n[0], n[1]]);
  if (id === 'letters') return A.letters.map(l => [l[0], l[1], l[2], l[3]]);
  return CAT[id].items;
}
function pool(id, forLesson) {
  const it = items(id);
  if (id === 'numbers') return it.slice(0, forLesson ? [11, 31, 101][S.level - 1] : [6, 11, 21][S.level - 1]);
  return it;
}
let cat = 'animals', idx = 0, autoTimer = null;
function openCat(c) { cat = c; idx = 0; S.lastCat = c; save(); preload('c_' + c); lesson(); }
function cardName(c, a) { return c === 'letters' ? `Chữ ${a[0]}` : a[1]; }
function lesson() {
  const p = pool(cat, true), a = p[idx];
  const cardKey = cat + ':' + idx;
  const fact = A.facts && A.facts[a[1]];
  S.seen[cardKey] = 1; recordDaily('learn', cardKey); save();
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
  screen('learn', `<div class="row sp"><button class="pill" id="back">‹ Chủ đề</button><button class="pill" id="browse">☷ Tất cả</button><button class="pill favorite-btn ${favorite(cardKey) ? 'on' : ''}" id="fav" aria-label="Lưu hình yêu thích">${favorite(cardKey) ? '❤️ Đã thích' : '🤍 Yêu thích'}</button><span class="pill">${idx + 1} / ${p.length}</span></div>
  <div class="progress"><i style="width:${100 * (idx + 1) / p.length}%"></i></div>
  <section class="stage"><div class="lessonwrap"><button class="picture" id="pic" aria-label="Nghe tên">${picture}</button>
  <div><div class="name">${esc(cat === 'letters' ? a[1] : a[1])}</div>${call ? `<div class="call">${esc(call)}</div>` : ''}${fact ? `<div class="fact"><span>💡</span><p>${esc(fact)}</p></div>` : ''}${extra}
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
  $('#fav').onclick = () => { toggleFavorite(cardKey); lesson(); };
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

function favoritesView() {
  const cards = (S.favorites || []).map(key => {
    const [c, raw] = key.split(':'), i = Number(raw), p = CAT[c] ? pool(c, true) : [];
    return Number.isInteger(i) && p[i] ? { key, c, i, a: p[i] } : null;
  }).filter(Boolean);
  screen('learn', `<button class="pill" id="back">‹ Chủ đề</button><section class="section-intro"><span>❤️</span><div><small>BỘ SƯU TẬP CỦA BÉ</small><h1>Những hình bé thích</h1><p>Ôn lại bất cứ khi nào bé muốn.</p></div></section>
  ${cards.length ? `<div class="grid">${cards.map((x, n) => `<button class="tile" style="background:${PAL[n % 6]}" data-fav="${esc(x.key)}">${x.c === 'numbers' || x.c === 'letters' ? `<span class="numbtn">${esc(x.a[0])}</span>` : ic(x.a[0])}<b>${esc(x.a[1])}</b><small>${esc(CAT[x.c].title)}</small></button>`).join('')}</div>` : '<div class="empty-state">🤍<h2>Chưa có hình yêu thích</h2><p>Trong bài học, bấm “Yêu thích” để lưu hình.</p></div>'}`);
  $('#back').onclick = learn;
  M.querySelectorAll('[data-fav]').forEach(b => b.onclick = () => { const [c, i] = b.dataset.fav.split(':'); cat = c; idx = Number(i); lesson(); });
}

function movementBreak() {
  const tc = todayCat();
  const ideas = [
    ['👀', 'Tìm ngoài đời', `Cùng tìm một đồ vật giống chủ đề “${tc.title}”.`],
    ['🤸', 'Cử động vui', ['Vươn cao như cây, rồi ngồi thấp xuống 5 lần.', 'Đi chậm như rùa rồi nhanh như thỏ.', 'Vỗ tay 5 lần và nhảy nhẹ 3 lần.'][new Date().getDate() % 3]],
    ['💬', 'Kể cho ba mẹ', 'Con vừa nhớ hình nào? Con hãy chỉ hoặc gọi tên nhé.']
  ];
  screen('home', `<button class="pill" id="back">‹ Hôm nay</button><section class="movement"><span class="move-hero">🌤️</span><small>RỜI MÀN HÌNH MỘT CHÚT</small><h1>Chơi thật cùng ba mẹ</h1><p>Đặt điện thoại xuống và chọn một hoạt động.</p>
  <div class="move-list">${ideas.map(x => `<article><span>${x[0]}</span><div><b>${x[1]}</b><p>${esc(x[2])}</p></div></article>`).join('')}</div>
  <button class="btn big" id="moveDone">✓ Con làm xong rồi</button></section>`);
  $('#back').onclick = home;
  $('#moveDone').onclick = () => { recordDaily('move'); confetti(); say('Giỏi quá! Mình đã vận động xong rồi.'); setTimeout(home, 1200); };
}

/* ---------- Truyện & thơ ---------- */
let book = 0, page = 0, poemIdx = 0;
function stories() {
  preload('stories', 'poems');
  const poemGrid = (filter, shift) => `<div class="grid">${A.poems.map((p, i) => ({p, i})).filter(x => filter(x.p)).map(({p, i}, n) => `<button class="tile" style="background:${PAL[(n + shift) % 6]}" data-p="${i}">${ic(p[0])}<b>${esc(nm(p[1]))}</b><small>${p[3] ? `${esc(p[3].kind)} · ${esc(p[3].age)} tuổi` : 'Thơ cho bé'}</small></button>`).join('')}</div>`;
  screen('stories', `<section class="section-intro"><span>📚</span><div><small>NGHE · HIỂU · KỂ LẠI</small><h1>Kho truyện và thơ</h1><p>${A.stories.length} truyện, ${A.poems.length} bài thơ và đồng dao cho bé 2–6 tuổi.</p></div></section>
  <h2>📖 Truyện có bài học</h2><div class="grid">${A.stories.map((b, i) => `<button class="tile" style="background:${PAL[i % 6]}" data-b="${i}">${ic(b[0])}<b>${esc(nm(b[1]))}</b><small>${b[2].length} trang${b[3] ? ` · ${esc(b[3].age)} tuổi` : ''}</small></button>`).join('')}</div>
  <h2>🪁 Đồng dao & ca dao Việt Nam</h2><p class="sub">Di sản dân gian giúp bé cảm nhận nhịp điệu tiếng Việt. Ba mẹ cùng đọc, vỗ tay hoặc chơi theo nhóm.</p>${poemGrid(p => p[3] && /dân gian/.test(p[3].kind), 1)}
  <h2>📜 Thơ mới theo chủ đề</h2>${poemGrid(p => !p[3] || !/dân gian/.test(p[3].kind), 3)}`);
  M.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { book = +b.dataset.b; page = 0; story(); });
  M.querySelectorAll('[data-p]').forEach(b => b.onclick = () => openPoem(+b.dataset.p));
}
function story() {
  const b = A.stories[book], pg = b[2][page], meta = b[3], last = page === b[2].length - 1;
  screen('stories', `<div class="row sp"><button class="pill" id="back">‹ Truyện</button><b>${esc(nm(b[1]))}</b><span class="pill">${page + 1}/${b[2].length}</span></div>
  <div class="progress"><i style="width:${100 * (page + 1) / b[2].length}%"></i></div>
  <section class="stage"><button class="picture" id="pic">${pic(pg[0])}</button><p class="storytext">${esc(nm(pg[1]))}</p>
  ${last && meta ? `<div class="story-question"><small>CÙNG CON TRÒ CHUYỆN</small><b>❓ ${esc(meta.question)}</b><p>🌱 Bài học: ${esc(meta.lesson)}</p></div>` : ''}
  <div class="row"><button class="btn" id="read">🔊 Nghe</button><button class="pill ${S.auto ? 'on' : ''}" id="auto">${S.auto ? '⏸ Tự đọc' : '▶ Tự đọc'}</button></div></section>
  <div class="row"><button class="btn alt" id="prev">◀ Trước</button><button class="btn" id="next">${last ? 'Xong ✓' : 'Trang sau ▶'}</button></div>`);
  const read = () => {
    $('#pic').classList.remove('pop'); void $('#pic').offsetWidth; $('#pic').classList.add('pop');
    const t = page === 0 ? [b[1], pg[1]] : [pg[1]];
    say(t, () => { if (S.auto) autoTimer = setTimeout(nextPage, 1300); });
  };
  const nextPage = () => { if (last) { recordDaily('story', b[1]); say(L.story_end); addStar(); confetti(); setTimeout(stories, 2600); } else { page++; story(); } };
  $('#back').onclick = stories; $('#read').onclick = read; $('#pic').onclick = read;
  $('#prev').onclick = () => { page = Math.max(0, page - 1); story(); };
  $('#next').onclick = nextPage;
  $('#auto').onclick = () => { S.auto = !S.auto; save(); story(); };
  read();
  cleanup = () => clearTimeout(autoTimer);
}
function openPoem(i) {
  poemIdx = i; const p = A.poems[i], lines = p[2].split('\n');
  screen('stories', `<button class="pill" id="back">‹ Truyện & thơ</button><h2>${esc(nm(p[1]))}</h2>${p[3] ? `<div class="poem-meta">${esc(p[3].kind)} · phù hợp ${esc(p[3].age)} tuổi</div>` : ''}
  <section class="stage"><div class="picture" style="min-height:180px">${pic(p[0])}</div><div style="margin-top:10px">${lines.map((l, j) => `<button class="poemline" data-l="${j}">${esc(nm(l))}</button>`).join('')}</div>
  ${p[3] && p[3].play ? `<div class="play-tip"><b>👏 Cách chơi cùng bé</b><p>${esc(p[3].play)}</p></div>` : ''}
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
  screen('videos', `<section class="section-intro"><span>🎬</span><div><small>XEM NGẮN · TRÒ CHUYỆN NHIỀU</small><h1>Video truyện</h1><p>10 video ngắn có phụ đề, câu hỏi và hoạt động sau khi xem.</p></div></section>
  <div class="grownup"><div>${ic('📖')}</div><div><b>Muốn nghe thêm truyện mới?</b><p>Kho truyện có ${A.stories.length} bài và chế độ tự đọc từng trang.</p></div><button class="pill" id="moreStories">Mở truyện ›</button></div>
  <p class="sub">Truyện kể bằng giọng bé trai, có hình và chữ. Xem được khi không có mạng sau khi đã tải.</p>
  <div class="grid">${A.videos.map((v, i) => `<button class="tile" style="background:${PAL[i % 6]};padding:10px" data-v="${i}"><img class="vthumb" src="${v.poster}" alt=""><b>${esc(v.title)}</b><small>${Math.round(v.dur)} giây <span class="badge" data-vs="${i}"></span></small></button>`).join('')}</div>
  <div class="panel"><h3>📁 Video của gia đình</h3><p class="sub">Ba mẹ thêm video MP4 có sẵn trong máy (ví dụ video bé tự quay). Lưu trong máy, không gửi lên mạng.</p>
  <input id="vfile" type="file" accept="video/*" multiple><div id="shelf"></div><video id="fam" class="video" controls playsinline hidden style="margin-top:10px"></video></div>`);
  M.querySelectorAll('[data-v]').forEach(b => b.onclick = () => playVideo(+b.dataset.v));
  $('#moreStories').onclick = stories;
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
  A.videos.forEach(async (v, i) => { const hit = await caches.match(new URL(v.file, location).href); const el = M.querySelector(`[data-vs="${i}"]`); if (el) el.textContent = hit ? '✓ offline' : ''; });
}
async function cacheVideo(v) {
  if (!('caches' in window)) return false;
  const url = new URL(v.file, location).href;
  if (await caches.match(url)) return true; // đã có trong gói offline chính: không lưu lần hai
  const c = await caches.open('benam-video-v1');
  try { const r = await fetch(url, { cache: 'reload' }); if (r.ok && r.status === 200) { await c.put(url, r); return true; } } catch (e) {}
  return false;
}
function playVideo(i) {
  const v = A.videos[i], guide = A.videoGuides && A.videoGuides[v.title];
  screen('videos', `<button class="pill" id="back">‹ Video</button><h2>${esc(v.title)}</h2><section class="stage"><video class="video" id="vp" src="${v.file}" poster="${v.poster}" controls playsinline preload="auto"></video>
  ${guide ? `<div class="video-guide"><small>SAU KHI XEM</small><b>❓ ${esc(guide[0])}</b><p>🎯 ${esc(guide[1])}</p></div>` : ''}
  <div class="row"><button class="btn alt" id="prev">◀ Video trước</button><button class="btn" id="next">Video sau ▶</button></div><p class="sub">Xem xong video sẽ dừng lại. Ba mẹ hãy cùng con trả lời câu hỏi trước khi xem tiếp.</p></section>`);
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
  const pl = pool(c), due = dueIndexes(c).filter(i => pl[i]);
  let opts = shuffle(pl).slice(0, nOpt), t = rnd(opts.length);
  // Ưu tiên hình bé cần ôn (nửa số câu hỏi)
  if (due.length && Math.random() < .5) { const ti = due[rnd(due.length)]; opts = shuffle([pl[ti], ...shuffle(pl.filter((_, j) => j !== ti)).slice(0, nOpt - 1)]); t = opts.indexOf(pl[ti]); }
  const rkey = c + ':' + pl.indexOf(opts[t]);
  let solved = false, missed = false;
  screen('games', `<div class="row sp"><button class="pill" id="back">‹ Chủ đề</button><span class="pill">${ic('⭐')} ${S.stars}</span></div>
  <section class="stage"><h2 style="margin-top:6px">${esc(prompt(c, opts[t]))}</h2><button class="pill" id="again">🔊 Nghe lại</button>
  <div class="choices ${nOpt === 3 ? 'c3' : ''}">${opts.map((a, i) => `<button class="choice" data-i="${i}" aria-label="${esc(a[1])}">${choiceArt(c, a)}</button>`).join('')}</div>
  <p class="feedback" id="fb"></p><button class="btn" id="nextQ">Câu khác ▶</button></section>`);
  const ask = () => CAT[c].custom ? say([L.find, opts[t][1]]) : say(prompt(c, opts[t]));
  $('#back').onclick = quizMenu; $('#again').onclick = ask; $('#nextQ').onclick = () => quiz(c);
  M.querySelectorAll('.choice').forEach(b => b.onclick = () => {
    if (solved) return; const i = +b.dataset.i;
    if (i === t) { solved = true; if (!missed) reviewMark(rkey, true); b.classList.add('good'); $('#fb').textContent = '⭐ Đúng rồi!'; recordDaily('play'); addStar(); confetti(); say([c === 'letters' ? opts[t][1] : opts[t][1], good()], () => { autoTimer = setTimeout(() => quiz(c), 900); }); }
    else { if (!missed) { missed = true; reviewMark(rkey, false); } b.classList.add('bad', 'wiggle'); $('#fb').textContent = '💛 Thử lại nhé!'; say(tryAgain()); }
  });
  ask(); cleanup = () => clearTimeout(autoTimer);
}
function soundGame() {
  preload('c_animals', 'c_vehicles', 'c_birds', 'common');
  const callCats = ['animals', 'farm', 'birds', 'vehicles', 'work_vehicles'].filter(id => CAT[id]);
  const withCall = callCats.flatMap(id => CAT[id].items).filter(a => A.calls[a[1]]);
  if (withCall.length < 2) { toast('Hãy hiện lại chủ đề động vật, nông trại hoặc xe cộ để chơi trò này'); return games(); }
  const target = withCall[rnd(withCall.length)];
  const others = shuffle(withCall.filter(a => A.calls[a[1]] !== A.calls[target[1]])).slice(0, [1, 2, 3][S.level - 1]);
  const opts = shuffle([target, ...others]); let solved = false, missed = false;
  const srcCat = callCats.find(id => CAT[id].items.includes(target)), rkey = srcCat + ':' + CAT[srcCat].items.indexOf(target);
  screen('games', `<div class="row sp"><button class="pill" id="back">‹ Trò chơi</button><span class="pill">${ic('⭐')} ${S.stars}</span></div>
  <section class="stage"><h2 style="margin-top:6px">🎵 ${esc(L.which_call)}</h2><button class="btn" id="again">🔊 Nghe tiếng kêu</button>
  <div class="choices ${opts.length === 3 ? 'c3' : ''}">${opts.map((a, i) => `<button class="choice" data-i="${i}">${pic(a[0])}</button>`).join('')}</div>
  <p class="feedback" id="fb"></p><button class="btn alt" id="nextQ">Câu khác ▶</button></section>`);
  const ask = () => say([L.which_call, A.calls[target[1]]]);
  $('#back').onclick = games; $('#again').onclick = ask; $('#nextQ').onclick = soundGame;
  M.querySelectorAll('.choice').forEach(b => b.onclick = () => {
    if (solved) return; const a = opts[+b.dataset.i];
    if (a === target) { solved = true; if (!missed) reviewMark(rkey, true); b.classList.add('good'); recordDaily('play'); addStar(); confetti(); say([a[1], A.calls[a[1]], good()], () => { autoTimer = setTimeout(soundGame, 900); }); }
    else { if (!missed) { missed = true; reviewMark(rkey, false); } b.classList.add('bad', 'wiggle'); say(tryAgain()); }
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
    if (v === n) { solved = true; b.classList.add('good'); recordDaily('play'); addStar(); confetti(); say([A.numbers[n][1], good()], () => { autoTimer = setTimeout(countGame, 900); }); }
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
        if (done === pairs) { recordDaily('play'); addStar(2); confetti(); say([deck[i1].a[1], L.memory_done]); } else say(deck[i1].a[1]);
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
        if (round >= 5) { recordDaily('play'); confetti(); say([a[1], L.balloon_done]); setTimeout(() => { if ($('#sky')) $('#sky').innerHTML = `<div style="display:grid;place-items:center;height:100%"><button class="btn" id="more">🎈 Chơi tiếp</button></div>`; const m = $('#more'); if (m) m.onclick = balloonGame; }, 700); }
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
    recordDaily('play');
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
  const lv = [['2–3 tuổi', 'Số 0–10 • 2 lựa chọn'], ['3–4 tuổi', 'Số 0–30 • 3 lựa chọn'], ['5–6 tuổi', 'Số 0–100 • 4 lựa chọn']];
  const sp = [[0.8, '🐢 Chậm'], [1, '🙂 Vừa'], [1.15, '🐇 Nhanh']];
  const week = weekRecords(), activeDays = week.filter(x => x.done > 0).length;
  const sw = (id, on, label, sub) => `<button class="switch" id="${id}" role="switch" aria-checked="${on}"><span><b>${label}</b><small>${sub}</small></span><i class="${on ? 'on' : ''}"></i></button>`;
  screen('', `<div class="phead"><img class="mascot" src="${MASCOT}" alt=""><div><h2 style="margin:0">Góc ba mẹ</h2><p class="sub">Cài đặt, soạn nội dung và theo dõi bé${S.childName ? ' ' + esc(S.childName) : ''}.</p></div></div>
  <div class="panel"><h3>👶 Bé của bạn</h3><label>Tên bé<input id="cname" class="inp" maxlength="20" placeholder="Ví dụ: Bin" value="${esc(S.childName)}"></label>
   <p style="margin:10px 0 6px;font-weight:700">Độ tuổi</p><div class="seg">${lv.map((l, i) => `<button data-lv="${i + 1}" class="${S.level === i + 1 ? 'on' : ''}">${l[0]}</button>`).join('')}</div><p class="sub">${lv[S.level - 1][1]}</p></div>
  <div class="panel"><h3>👨‍👩‍👧 Các bé trong nhà</h3><p class="sub">Mỗi bé có tiến độ, ngôi sao và bài ôn tập riêng. Nội dung ba mẹ soạn dùng chung.</p><div class="profile-rows">${P.list.map(x => { const st = profileState(x.id), on = x.id === P.active; return `<div class="profile-row ${on ? 'on' : ''}"><span class="profile-badge">${esc(profileName(st).charAt(0).toUpperCase())}</span><span class="profile-info"><b>${esc(profileName(st))}</b><small>${['2–3', '3–4', '5–6'][st.level - 1] || ''} tuổi · ${st.stars} ⭐${on ? ' · đang học' : ''}</small></span>${on ? '' : `<button class="pill" data-use="${x.id}">Chọn</button>`}${P.list.length > 1 ? `<button class="pill" data-del="${x.id}">Xóa</button>` : ''}</div>`; }).join('')}</div>
   ${P.list.length < MAX_PROFILES ? '<button class="btn alt" id="addKid">＋ Thêm bé</button>' : ''}</div>
  <div class="panel"><h3>🔊 Giọng đọc</h3>
   <p style="margin:4px 0 6px;font-weight:700">Tốc độ đọc</p><div class="seg">${sp.map(x => `<button data-sp="${x[0]}" class="${S.speed === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div>
   <label style="margin-top:14px">Âm lượng <input type="range" id="vol" min="0.3" max="1.5" step="0.1" value="${S.vol}"></label>
   ${sw('rep', S.repeat, 'Đọc tên 2 lần', 'Bé nghe lại thêm một lần')}
   ${sw('au', S.auto, 'Tự lật / tự đọc', 'Tự chuyển hình và trang truyện')}
   <div class="row" style="justify-content:flex-start"><button class="btn alt" id="test">▶ Nghe thử</button><button class="btn alt" id="myvoice">🎙 Ghi giọng ba mẹ</button></div>
   <p class="sub">Giọng ba mẹ ghi âm sẽ được dùng thay giọng đọc có sẵn cho hình đó. iPhone không có tiếng: kiểm tra nút gạt im lặng và âm lượng.</p></div>
  <div class="panel"><h3>✏️ Nội dung của bé</h3><p>Thêm chủ đề, hình, truyện bằng ảnh chụp và giọng ba mẹ; sửa, xóa hoặc ẩn bớt nội dung có sẵn.</p><button class="btn" id="edit">✏️ Soạn nội dung</button></div>
  <div class="panel"><h3>⏱ Hẹn giờ nghỉ mắt</h3><div class="seg">${[0, 10, 15, 20, 30].map(m => `<button data-tm="${m}" class="${S.timer === m ? 'on' : ''}">${m ? m + "'" : 'Tắt'}</button>`).join('')}</div><p class="sub" id="tleft">Hết giờ, app nhắc bé nghỉ và cần ba mẹ giữ nút để học tiếp.</p></div>
  <div class="panel"><h3>📶 Offline & cài đặt</h3><p id="offStat">Đang kiểm tra…</p>
   <div class="row" style="justify-content:flex-start"><button class="btn alt" id="dlv">⬇️ Tải lại video offline</button><button class="btn alt" id="upd">🔄 Kiểm tra bản mới</button></div>
   <p class="sub">${isIOS ? (standalone ? '✅ App đã được cài trên màn hình chính.' : 'Cài lên iPhone/iPad: Safari → nút Chia sẻ → “Thêm vào MH chính”.') : 'Trên Android/máy tính: menu trình duyệt → “Cài đặt ứng dụng”.'}</p></div>
  <div class="panel"><div class="row sp" style="margin-top:0"><h3>📊 7 ngày gần đây</h3><b>${activeDays}/7 ngày có học</b></div><div class="week-chart">${week.map(x => `<div class="week-col"><div class="week-bar"><i style="height:${x.done * 25}%"></i></div><b>${x.done}/4</b><small>${x.label}</small></div>`).join('')}</div>
   <div class="stats" style="margin:16px 0 12px"><div>${ic('🌼')}<b>${Object.keys(S.seen).length}</b><small>hình đã xem</small></div><div>${ic('❤️')}<b>${(S.favorites || []).length}</b><small>hình yêu thích</small></div><div>${ic('⭐')}<b>${S.stars}</b><small>ngôi sao</small></div></div>
   <p class="sub">Biểu đồ ghi nhận 4 bước: xem hình, nghe truyện, chơi và vận động. Không tạo áp lực duy trì chuỗi ngày.</p><div class="row" style="justify-content:flex-start"><button class="btn" id="report">📈 Báo cáo tuần</button><button class="pill" id="reset">Xóa tiến độ của bé này</button></div></div>
  <div class="panel tips"><h3>💡 Học cùng bé hiệu quả</h3><ul><li>Người lớn nên ngồi cạnh, chỉ hình và trò chuyện; ứng dụng không thay thế tương tác thật.</li><li>Mỗi lần khoảng 6–15 phút tùy tuổi, dừng khi bé mất hứng thú.</li><li>Hỏi một câu đơn giản: “Con thấy gì?”, “Vì sao?”, rồi chờ bé trả lời.</li><li>Sau mỗi buổi, cất màn hình và cùng chơi đồng dao, tìm đồ vật hoặc kể lại.</li></ul></div>
  <div class="panel"><h3>Ghi công</h3><p class="sub">Hình minh họa: Twemoji (CC-BY 4.0). Phông chữ Baloo 2 (SIL OFL). Giọng bé trai tổng hợp từ mô hình VAIS-1000 (CC-BY 4.0) bằng Piper. Phiên bản ${APP_VERSION}.</p></div>`);
  M.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { S.level = +b.dataset.lv; save(); parents(); });
  M.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { S.speed = +b.dataset.sp; save(); parents(); say(L.good1); });
  M.querySelectorAll('[data-tm]').forEach(b => b.onclick = () => { S.timer = +b.dataset.tm; save(); startTimer(); parents(); });
  $('#cname').onchange = e => { S.childName = e.target.value.trim(); save(); updateMascot(); toast('Đã lưu tên bé'); };
  $('#rep').onclick = () => { S.repeat = !S.repeat; save(); parents(); };
  $('#au').onclick = () => { S.auto = !S.auto; save(); parents(); };
  $('#test').onclick = () => say(L.hello);
  $('#myvoice').onclick = () => { editorHome(); toast('Chọn một chủ đề có sẵn → bấm “Hình” → 🎙'); };
  $('#edit').onclick = editorHome;
  $('#vol').oninput = e => { S.vol = +e.target.value; save(); };
  $('#vol').onchange = () => say('Con mèo');
  $('#reset').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { const keep = { childName: S.childName, level: S.level, onboarded: true, ...Object.fromEntries(DEVICE_KEYS.map(k => [k, S[k]])) }; S = Object.assign(freshState(), keep); save(); parents(); toast('Đã xóa tiến độ'); } else { b.dataset.sure = 1; b.textContent = 'Bấm lần nữa để xóa hẳn'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'Xóa tiến độ của bé này'; } }, 4000); } };
  $('#report').onclick = weeklyReport;
  if ($('#addKid')) $('#addKid').onclick = () => addProfile(parents);
  M.querySelectorAll('[data-use]').forEach(b => b.onclick = () => { switchProfile(b.dataset.use, parents); toast('Đã chuyển sang ' + profileName(S)); });
  M.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Bấm lần nữa để xóa'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'Xóa'; } }, 4000); return; }
    deleteProfile(b.dataset.del); toast('Đã xóa hồ sơ'); parents();
  });
  $('#dlv').onclick = async () => {
    const b = $('#dlv'); b.disabled = true; let ok = 0;
    for (const [i, v] of A.videos.entries()) { b.textContent = `Đang tải video ${i + 1}/${A.videos.length}…`; if (await cacheVideo(v)) ok++; }
    b.textContent = `✓ Có ${ok}/${A.videos.length} video offline`; b.disabled = false; offlineStatus();
  };
  $('#upd').onclick = async () => {
    if (!navigator.onLine) return toast('Cần có mạng để kiểm tra bản mới');
    try { const r = await navigator.serviceWorker.getRegistration(); if (r) { await r.update(); toast(r.installing || r.waiting ? 'Đang tải bản mới…' : 'Bạn đang dùng bản mới nhất ✓'); } else toast('Bạn đang dùng bản mới nhất ✓'); } catch (e) { toast('Chưa kiểm tra được'); }
  };
  if (timerEnd) $('#tleft').textContent = 'Còn khoảng ' + Math.max(0, Math.ceil((timerEnd - Date.now()) / 60000)) + ' phút.';
  offlineStatus();
}
async function offlineInfo() {
  if (!('serviceWorker' in navigator) || !('caches' in window)) return null;
  const keys = await caches.keys(), core = keys.find(k => k.startsWith('benam-core-'));
  let have = 0; if (core) { const c = await caches.open(core); have = (await c.keys()).length; }
  const vids = (await Promise.all(A.videos.map(v => caches.match(new URL(v.file, location).href)))).filter(Boolean).length;
  return { have, total: (self.PRECACHE || []).length || A.precacheCount, vids };
}
async function offlineStatus() {
  const el = $('#offStat'); if (!el) return;
  const i = await offlineInfo().catch(() => null);
  if (!i || !swOK) { el.textContent = location.protocol === 'file:' ? 'Để dùng offline, hãy mở app qua địa chỉ HTTPS và cài vào màn hình chính; không mở trực tiếp file index.html.' : 'Trình duyệt chưa hoàn tất cài dữ liệu offline. Hãy giữ mạng và mở lại sau ít phút.'; return; }
  el.textContent = (i.have >= i.total ? '✅ Sẵn sàng offline: bài học, âm thanh, hình ảnh' : `⏳ Đang tải dữ liệu offline: ${i.have}/${i.total}`) + ` • Video offline: ${i.vids}/${A.videos.length}`;
}
async function offlineLine() {
  const el = $('#offline'), i = await offlineInfo().catch(() => null);
  if (el && i && swOK) el.textContent = i.have >= i.total ? '✅ Sẵn sàng học offline • Không quảng cáo • Giọng bé trai tiếng Việt' : `⏳ Đang chuẩn bị học offline (${i.have}/${i.total})…`;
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
  ov.innerHTML = `<div class="box"><img class="mascot" src="${MASCOT}" alt=""><h2>Mình nghỉ mắt nhé!</h2><p>Bạn nhìn ra xa, uống nước và vận động một chút nào.</p><button class="btn alt hold" id="rh"><i></i>✋ Ba mẹ giữ 3 giây để học tiếp</button></div>`;
  document.body.append(ov); say([L.rest, L.bye]);
  hold(ov.querySelector('#rh'), 3000, () => { ov.remove(); startTimer(); home(); });
}

/* ---------- Khởi động ---------- */
let swOK = false;
let hadController = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) { hadController = true; return; }
    const d = document.createElement('div'); d.className = 'updbar';
    d.innerHTML = '🎉 Đã có bản mới của app! <button class="btn">Mở bản mới</button>';
    d.querySelector('button').onclick = () => location.reload(); document.body.append(d);
  });
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => {
    swOK = true;
    const check = () => { if (navigator.onLine) reg.update().catch(() => {}); };
    check(); setInterval(check, 30 * 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    return navigator.serviceWorker.ready;
  }).then(async () => {
    setTimeout(offlineLine, 4000);
    // Video is included in the versioned core cache.
    setTimeout(offlineLine, 2000);
  }).catch(() => {});
}
/* Đếm phút học thật (khi bé đang chạm hoặc xem video); chỉ lưu trong máy cho báo cáo tuần */
let lastAct = Date.now();
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { lastAct = Date.now(); }, { capture: true, passive: true }));
setInterval(() => {
  const v = document.querySelector('video'), watching = v && !v.paused;
  if (!document.hidden && (watching || Date.now() - lastAct < 120000)) { const r = dayRecord(); r.minutes = (r.minutes || 0) + 1; save(); }
}, 60000);
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
preload('common');
updateMascot();
startTimer();
fetch('img/emoji.json').then(r => r.json()).then(j => {
  for (const [f, svg] of Object.entries(j)) IMG[f] = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
}).catch(() => {}).then(() => loadUser()).catch(() => {}).then(() => { drawBar(); home(); if (!S.onboarded) onboarding(home); });
