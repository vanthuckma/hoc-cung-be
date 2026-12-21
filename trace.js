/* Học cùng bé 3.4 – Tập tô có nét mẫu.
   Mỗi chữ/số là danh sách nét (đường SVG) theo đúng thứ tự viết trong khung 100×120:
   đỉnh chữ y=20, giữa y=65, chân y=110; dấu mũ/dấu móc nằm phía trên. */
const HAT = 'M36 13 L50 3 L64 13', BREVE = 'M36 4 Q50 16 64 4';
const G_A = ['M50 20 L18 110', 'M50 20 L82 110', 'M30 78 L70 78'];
const G_D = ['M25 20 L25 110', 'M25 20 L48 20 Q82 20 82 65 Q82 110 48 110 L25 110'];
const G_E = ['M28 20 L28 110', 'M28 20 L74 20', 'M28 65 L66 65', 'M28 110 L76 110'];
const G_O = ['M50 18 Q18 18 18 65 Q18 112 50 112 Q82 112 82 65 Q82 18 50 18'];
const G_P = ['M25 20 L25 110', 'M25 20 L55 20 Q80 20 80 44 Q80 68 55 68 L25 68'];
const G_U = ['M22 20 L22 80 Q22 112 50 112 Q78 112 78 80 L78 20'];
const GLYPHS = {
  A: G_A, 'Ă': [...G_A, BREVE], 'Â': [...G_A, HAT],
  B: ['M25 20 L25 110', 'M25 20 L54 20 Q77 20 77 42 Q77 63 54 63 L25 63', 'M25 63 L57 63 Q81 63 81 86 Q81 110 57 110 L25 110'],
  C: ['M80 36 Q72 18 52 18 Q20 18 20 65 Q20 112 52 112 Q72 112 80 94'],
  D: G_D, 'Đ': [...G_D, 'M10 65 L42 65'],
  E: G_E, 'Ê': [...G_E, HAT],
  G: ['M80 36 Q72 18 52 18 Q20 18 20 65 Q20 112 52 112 Q80 112 80 82 L80 68 L56 68'],
  H: ['M25 20 L25 110', 'M75 20 L75 110', 'M25 65 L75 65'],
  I: ['M50 20 L50 110'],
  K: ['M28 20 L28 110', 'M76 20 L28 74', 'M44 56 L78 110'],
  L: ['M30 20 L30 110 L76 110'],
  M: ['M18 110 L18 20', 'M18 20 L50 86 L82 20', 'M82 20 L82 110'],
  N: ['M25 110 L25 20', 'M25 20 L75 110', 'M75 110 L75 20'],
  O: G_O, 'Ô': [...G_O, HAT], 'Ơ': [...G_O, 'M76 30 Q92 28 90 10'],
  P: G_P, Q: [...G_O, 'M58 90 L84 116'], R: [...G_P, 'M50 68 L80 110'],
  S: ['M78 32 Q70 18 50 18 Q24 18 24 40 Q24 60 50 65 Q78 70 78 90 Q78 112 50 112 Q28 112 20 96'],
  T: ['M18 20 L82 20', 'M50 20 L50 110'],
  U: G_U, 'Ư': [...G_U, 'M78 24 Q94 22 92 6'],
  V: ['M18 20 L50 110 L82 20'],
  X: ['M22 20 L78 110', 'M78 20 L22 110'],
  Y: ['M20 20 L50 65', 'M80 20 L50 65', 'M50 65 L50 110'],
  0: ['M50 18 Q20 18 20 65 Q20 112 50 112 Q80 112 80 65 Q80 18 50 18'],
  1: ['M32 38 L52 20 L52 110'],
  2: ['M24 42 Q26 18 50 18 Q76 18 76 42 Q76 62 50 82 L22 110 L80 110'],
  3: ['M24 30 Q36 18 50 18 Q76 18 76 40 Q76 62 48 63 Q80 64 80 88 Q80 112 50 112 Q30 112 22 98'],
  4: ['M58 20 L18 82 L84 82', 'M64 44 L64 110'],
  5: ['M74 20 L32 20 L28 60 Q40 52 52 52 Q80 52 80 82 Q80 112 50 112 Q30 112 22 100'],
  6: ['M72 24 Q62 18 52 18 Q22 18 22 70 Q22 112 52 112 Q80 112 80 84 Q80 58 52 58 Q30 58 22 74'],
  7: ['M20 20 L80 20 L40 110'],
  8: ['M70 26 Q62 18 50 18 Q26 18 26 40 Q26 58 50 64 Q78 70 78 90 Q78 112 50 112 Q22 112 22 90 Q22 70 50 64 Q74 58 74 40 Q74 30 70 26'],
  9: ['M78 42 Q78 18 50 18 Q22 18 22 42 Q22 66 50 66 Q78 66 78 42 L78 110']
};
const glyphFor = text => {
  const chars = [...String(text)], strokes = [];
  for (const [k, ch] of chars.entries()) {
    const g = GLYPHS[ch]; if (!g) return null;
    g.forEach(d => strokes.push({ d, dx: k * 90 }));
  }
  return strokes.length ? { strokes, w: chars.length * 90 + 10, h: 120 } : null;
};
function samplePath(d, dx, step = 3) {
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.position = 'absolute';
  p.setAttribute('d', d); svg.append(p); document.body.append(svg);
  const len = p.getTotalLength(), pts = [];
  for (let s = 0; s < len; s += step) { const q = p.getPointAtLength(s); pts.push([q.x + dx, q.y]); }
  const e = p.getPointAtLength(len); pts.push([e.x + dx, e.y]);
  svg.remove();
  return pts;
}
const traceHTML = () => `<div class="trace-wrap"><canvas id="traceCanvas" aria-label="Vùng tập tô theo nét mẫu"></canvas></div>
 <p class="trace-msg" id="traceMsg" aria-live="polite">Đặt ngón tay ở chấm cam số 1 và tô theo mũi tên.</p>
 <div class="row"><button class="pill" id="demoTrace">👀 Xem mẫu</button><button class="pill" id="clearTrace">↺ Tô lại</button></div>`;

/* Khởi tạo tập tô cho text (chữ in hoa hoặc số). Chữ chưa có nét mẫu thì cho tô tự do. */
function guidedTrace(text) {
  const c = $('#traceCanvas'); if (!c) return;
  const G = glyphFor(text), g = c.getContext('2d'), msg = $('#traceMsg');
  const W = G ? G.w : 100, H = 120;
  c.style.aspectRatio = `${W} / ${H}`; c.style.maxWidth = Math.round(300 * W / 100) + 'px';
  const dpr = window.devicePixelRatio || 1;
  const fit = () => { const r = c.getBoundingClientRect(); c.width = Math.max(1, Math.round(r.width * dpr)); c.height = Math.round(c.width * H / W); };
  fit();
  const tol = [14, 11, 9][S.level - 1] || 11;
  const strokes = G ? G.strokes.map(s => ({ ...s, path: new Path2D(s.d), pts: samplePath(s.d, s.dx) })) : [];
  const allPts = strokes.flatMap(s => s.pts);
  let cur = 0, covered = new Set(), ink = [], allInk = [], down = false, finished = false, anim = 0;
  const scale = () => c.width / W;
  const draw = (dot) => {
    const s = scale();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
    g.setTransform(s, 0, 0, s, 0, 0); g.lineCap = g.lineJoin = 'round';
    // dòng kẻ ô li: đỉnh, giữa, chân chữ
    g.setLineDash([2, 4]); g.lineWidth = .8; g.strokeStyle = '#d9cfb8';
    [20, 65, 110].forEach(y => { g.beginPath(); g.moveTo(2, y); g.lineTo(W - 2, y); g.stroke(); });
    if (!G) { g.setLineDash([]); g.font = 'bold 100px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#dbe8df'; g.fillText(text, W / 2, 110); }
    strokes.forEach((st, i) => {
      g.save(); g.translate(st.dx, 0); g.setLineDash([]);
      if (i < cur) { g.strokeStyle = '#40b07a'; g.lineWidth = 11; g.stroke(st.path); }
      else if (i === cur && !finished) { g.strokeStyle = '#d8eadf'; g.lineWidth = 16; g.stroke(st.path); g.strokeStyle = '#397f66'; g.lineWidth = 2.4; g.setLineDash([3, 5]); g.stroke(st.path); }
      else { g.strokeStyle = '#efe9dc'; g.lineWidth = 11; g.stroke(st.path); }
      g.restore();
    });
    if (G && !finished && strokes[cur]) {
      const pts = strokes[cur].pts, a = pts[Math.min(pts.length - 1, Math.floor(pts.length * .45))], b = pts[Math.min(pts.length - 1, Math.floor(pts.length * .45) + 3)];
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      g.setLineDash([]); g.fillStyle = '#f2a541';
      g.save(); g.translate(a[0], a[1]); g.rotate(ang); g.beginPath(); g.moveTo(7, 0); g.lineTo(-4, -5.5); g.lineTo(-4, 5.5); g.closePath(); g.fill(); g.restore();
      const p0 = pts[0]; g.beginPath(); g.arc(p0[0], p0[1], 7, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(cur + 1), p0[0], p0[1] + .5);
    }
    if (ink.length > 1) { g.setLineDash([]); g.strokeStyle = '#ef6f6c'; g.lineWidth = 6; g.beginPath(); g.moveTo(...ink[0]); ink.forEach(p => p && g.lineTo(...p)); g.stroke(); }
    if (dot) { g.setLineDash([]); g.fillStyle = '#ef6f6c'; g.beginPath(); g.arc(dot[0], dot[1], 6, 0, 7); g.fill(); }
  };
  const pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const near = (p, q, t) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 <= t * t;
  const complete = () => {
    finished = true; cancelAnimationFrame(anim);
    const good = allInk.filter(p => allPts.some(q => near(p, q, tol * 1.6))).length / Math.max(1, allInk.length);
    const stars = good >= .8 ? 3 : good >= .6 ? 2 : 1;
    ink = []; draw();
    msg.textContent = `${'⭐'.repeat(stars)} ${stars === 3 ? 'Tuyệt vời! Con tô rất đẹp.' : stars === 2 ? 'Giỏi lắm! Con tô gần đúng rồi.' : 'Con đã tô xong! Thử lại cho đẹp hơn nhé.'}`;
    recordDaily('play'); addStar(stars === 3 ? 2 : 1); confetti(); say([text.length === 1 && /\D/.test(text) ? 'Chữ ' + text : text, good >= .6 ? 'Giỏi quá!' : 'Con làm được rồi!']);
  };
  const check = p => {
    const st = strokes[cur]; if (!st) return;
    st.pts.forEach((q, k) => { if (!covered.has(k) && near(p, q, tol)) covered.add(k); });
    // phải chạm được điểm cuối của nét để tránh tô tắt
    if (covered.size / st.pts.length >= .85 && covered.has(st.pts.length - 1)) {
      cur++; covered = new Set(); ink = [];
      if (cur >= strokes.length) return complete();
      msg.textContent = `Đúng rồi! Giờ tô nét số ${cur + 1}.`;
    }
  };
  c.onpointerdown = e => { if (finished) return; e.preventDefault(); cancelAnimationFrame(anim); down = true; try { c.setPointerCapture(e.pointerId); } catch (x) {} const p = pos(e); if (ink.length) ink.push(null); ink.push(p); allInk.push(p); if (G) check(p); if (!finished) draw(); };
  c.onpointermove = e => {
    if (!down || finished) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const ev of evs.length ? evs : [e]) {
      if (finished) break;
      const p = pos(ev), last = ink[ink.length - 1];
      if (last && near(p, last, .8)) continue;
      // tay bé vuốt nhanh: chia nhỏ đoạn để không bỏ sót điểm của nét
      if (G && last) { const n = Math.ceil(Math.hypot(p[0] - last[0], p[1] - last[1]) / 2); for (let k = 1; k < n && !finished; k++) check([last[0] + (p[0] - last[0]) * k / n, last[1] + (p[1] - last[1]) * k / n]); }
      if (finished) break;
      ink.push(p); allInk.push(p);
      if (G) check(p);
    }
    if (!finished) draw();
  };
  c.onpointerup = c.onpointercancel = () => { down = false; };
  const reset = () => { cancelAnimationFrame(anim); cur = 0; covered = new Set(); ink = []; allInk = []; finished = false; msg.textContent = G ? 'Đặt ngón tay ở chấm cam số 1 và tô theo mũi tên.' : 'Tô theo chữ mờ nhé.'; draw(); };
  const demo = () => {
    if (!G) return; cancelAnimationFrame(anim);
    const from = finished ? 0 : cur, seq = strokes.slice(from).flatMap((s, i) => s.pts.map(p => [p, from + i]));
    let k = 0;
    const tick = () => { if (!c.isConnected) return; if (k >= seq.length) { draw(); return; } draw(seq[k][0]); k += 2; anim = requestAnimationFrame(tick); };
    tick();
  };
  $('#clearTrace').onclick = reset; $('#demoTrace').onclick = demo;
  if (!G) $('#demoTrace').hidden = true;
  const onResize = () => { if (!c.isConnected) return removeEventListener('resize', onResize); fit(); draw(); };
  addEventListener('resize', onResize);
  cleanup = () => { cancelAnimationFrame(anim); removeEventListener('resize', onResize); };
  reset();
}
