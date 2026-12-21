/* Học cùng bé 3.4 – Ôn tập thông minh và Báo cáo tuần cho ba mẹ.
   Mọi dữ liệu chỉ nằm trong máy; không gửi đi đâu. */

/* ---------- Ôn tập thông minh (hộp Leitner nhẹ nhàng) ----------
   Hình bé chọn sai lần đầu sẽ vào hộp 0 và được hỏi lại ngay hôm đó.
   Mỗi lần đúng ngay lần đầu, hình lên hộp mới và quay lại sau 1, 2, 4, 7 ngày;
   qua hết các hộp thì hình rời danh sách ôn. */
const REVIEW_GAP = [0, 1, 2, 4, 7];
function reviewItem(key) {
  const [c, raw] = String(key).split(':'), i = Number(raw);
  if (!Number.isInteger(i) || !(CAT[c] || c === 'numbers' || c === 'letters')) return null;
  const list = items(c), a = list && list[i];
  return a ? { key, c, i, a } : null;
}
function reviewMark(key, ok) {
  if (!key || !reviewItem(key)) return;
  S.review ||= {};
  const r = dayRecord();
  if (ok) r.right = (r.right || 0) + 1; else r.wrong = (r.wrong || 0) + 1;
  const e = S.review[key];
  if (!ok) S.review[key] = { box: 0, due: dayKey(), miss: (e ? e.miss || 0 : 0) + 1 };
  else if (e) {
    e.box++;
    if (e.box >= REVIEW_GAP.length) delete S.review[key];
    else { const d = new Date(); d.setDate(d.getDate() + REVIEW_GAP[e.box]); e.due = dayKey(d); }
  }
  save();
}
function dueReviews() {
  const today = dayKey();
  return Object.entries(S.review || {}).filter(([k, e]) => e && e.due <= today && reviewItem(k)).map(([k]) => k);
}
const dueIndexes = c => dueReviews().filter(k => k.startsWith(c + ':')).map(k => Number(k.split(':')[1]));

function reviewSession() {
  const queue = shuffle(dueReviews()).slice(0, [4, 5, 6][S.level - 1] || 5);
  if (!queue.length) { toast('Hôm nay không có hình cần ôn 🎉'); return home(); }
  let n = 0, firstTry = 0;
  const step = () => {
    if (n >= queue.length) return finish();
    const it = reviewItem(queue[n]);
    if (!it) { n++; return step(); }
    const { c, a } = it, nOpt = [2, 3, 4][S.level - 1] || 3;
    const pl = c === 'numbers' ? pool(c, true) : items(c);
    const others = shuffle(pl.filter(x => x[1] !== a[1])).slice(0, nOpt - 1);
    const opts = shuffle([a, ...others]);
    let solved = false, missed = false;
    preload('c_' + c, 'common');
    screen('home', `<div class="row sp"><button class="pill" id="back">‹ Trang chủ</button><span class="pill">🔁 ${n + 1}/${queue.length}</span></div>
     <div class="progress"><i style="width:${100 * n / queue.length}%"></i></div>
     <section class="stage"><small class="review-tag">ÔN LẠI CÙNG BÉ</small><h2 style="margin-top:6px">${esc(prompt(c, a))}</h2><button class="pill" id="again">🔊 Nghe lại</button>
     <div class="choices ${opts.length === 3 ? 'c3' : ''}">${opts.map((x, i) => `<button class="choice" data-i="${i}" aria-label="${esc(x[1])}">${choiceArt(c, x)}</button>`).join('')}</div>
     <p class="feedback" id="fb" aria-live="polite"></p></section>`);
    const ask = () => CAT[c] && CAT[c].custom ? say([L.find, a[1]]) : say(prompt(c, a));
    $('#back').onclick = home; $('#again').onclick = ask;
    M.querySelectorAll('.choice').forEach(b => b.onclick = () => {
      if (solved) return;
      if (opts[+b.dataset.i] === a) {
        solved = true; b.classList.add('good'); $('#fb').textContent = '⭐ Đúng rồi!';
        if (!missed) { firstTry++; reviewMark(it.key, true); }
        say([a[1], good()], () => { autoTimer = setTimeout(() => { n++; step(); }, 700); });
      } else {
        if (!missed) { missed = true; reviewMark(it.key, false); }
        b.classList.add('bad', 'wiggle'); $('#fb').textContent = '💛 Thử lại nhé!'; say(tryAgain());
      }
    });
    ask(); cleanup = () => clearTimeout(autoTimer);
  };
  const finish = () => {
    recordDaily('play'); addStar(2); confetti();
    const left = dueReviews().length;
    screen('home', `<section class="movement"><span class="move-hero">🌟</span><small>ÔN TẬP XONG</small><h1>Con giỏi quá!</h1><p>Con nhớ ngay ${firstTry}/${queue.length} hình. ${left ? `Còn ${left} hình mình ôn sau nhé.` : 'Những hình này sẽ quay lại sau vài ngày để con nhớ lâu hơn.'}</p><button class="btn big" id="doneRev">🏡 Về trang chủ</button></section>`);
    say(L.good1 || 'Giỏi quá!');
    $('#doneRev').onclick = home;
  };
  step();
}

/* ---------- Báo cáo tuần cho ba mẹ ---------- */
function weekSummary(offset = 0) {
  const week = weekRecords(offset), cards = new Set(), stories = new Set(), byCat = {};
  let minutes = 0, right = 0, wrong = 0, moveDays = 0, activeDays = 0;
  for (const { r, done } of week) {
    if (done > 0 || (r.minutes || 0) > 0) activeDays++;
    minutes += r.minutes || 0; right += r.right || 0; wrong += r.wrong || 0;
    if (r.move) moveDays++;
    (r.stories || []).forEach(s => stories.add(s));
    (r.learn || []).forEach(k => { cards.add(k); const c = k.split(':')[0]; byCat[c] = (byCat[c] || 0) + 1; });
  }
  const topCats = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 3).filter(([c]) => CAT[c]).map(([c, n]) => ({ c, n, title: CAT[c].title, icon: CAT[c].icon }));
  return { week, minutes, right, wrong, moveDays, activeDays, cards: cards.size, stories: [...stories], topCats };
}
function reportTips(w) {
  const tips = [], prof = ageProfile();
  const explored = A.cats.filter(c => c.id !== 'numbers' && c.id !== 'letters' && c.items.length)
    .map(c => ({ c, ratio: Object.keys(S.seen).filter(k => k.startsWith(c.id + ':')).length / Math.max(1, pool(c.id, true).length) }))
    .sort((a, b) => a.ratio - b.ratio);
  if (w.activeDays < 3) tips.push('Thử chọn một khung giờ cố định, mỗi ngày khoảng ' + prof.minutes + ' phút, ví dụ sau bữa tối.');
  if (explored[0]) tips.push(`Tuần tới mở chủ đề “${explored[0].c.title}”: bé mới khám phá ${Math.round(explored[0].ratio * 100)}%.`);
  const due = Object.keys(S.review || {}).length;
  if (due) tips.push(`Có ${due} hình bé hay nhầm. Bấm “Ôn lại” trên trang chủ, mỗi lần chỉ vài phút.`);
  if (!w.stories.length) { const s = A.stories[rnd(A.stories.length)]; if (s) tips.push(`Chưa nghe truyện tuần này. Gợi ý: “${s[1]}”, rồi hỏi con thích nhân vật nào.`); }
  if (w.activeDays && w.moveDays < Math.ceil(w.activeDays / 2)) tips.push('Sau mỗi buổi học, dành 3 phút vận động hoặc tìm đồ vật thật trong nhà.');
  if (w.activeDays && w.minutes / w.activeDays > prof.minutes * 1.6) tips.push('Buổi học đang dài hơn khuyến nghị. Có thể bật Hẹn giờ nghỉ mắt trong Góc ba mẹ.');
  if (!tips.length) tips.push('Tuần học rất cân bằng! Hãy tiếp tục trò chuyện với con về những gì con vừa học.');
  return tips.slice(0, 4);
}
function reportText(w, prev, tips) {
  const name = profileName(S), acc = w.right + w.wrong ? Math.round(100 * w.right / (w.right + w.wrong)) : null;
  return [`Học cùng bé – Báo cáo tuần của ${name}`,
    `• ${w.activeDays}/7 ngày có học, khoảng ${w.minutes} phút (tuần trước ${prev.minutes} phút)`,
    `• ${w.cards} hình đã xem, ${w.stories.length} truyện đã nghe, ${w.moveDays} ngày vận động`,
    acc !== null ? `• Trả lời đúng ngay lần đầu: ${acc}%` : '',
    w.topCats.length ? `• Bé thích: ${w.topCats.map(x => x.title).join(', ')}` : '',
    'Gợi ý tuần tới:', ...tips.map(t => '– ' + t)].filter(Boolean).join('\n');
}
function weeklyReport() {
  const w = weekSummary(0), prev = weekSummary(7), tips = reportTips(w);
  const acc = w.right + w.wrong ? Math.round(100 * w.right / (w.right + w.wrong)) : null;
  const maxMin = Math.max(10, ...w.week.map(x => x.r.minutes || 0));
  const hard = Object.entries(S.review || {}).sort((a, b) => (b[1].miss || 0) - (a[1].miss || 0)).map(([k]) => reviewItem(k)).filter(Boolean).slice(0, 6);
  const diff = w.minutes - prev.minutes;
  screen('', `<button class="pill" id="back">‹ Góc ba mẹ</button>
  <section class="section-intro"><span>📈</span><div><small>BÁO CÁO TUẦN · ${esc(profileName(S))}</small><h1>Tuần này của bé</h1><p>7 ngày gần nhất. Dữ liệu chỉ lưu trong máy này.</p></div></section>
  <div class="report-stats">
   <div><b>${w.activeDays}/7</b><small>ngày có học</small></div>
   <div><b>${w.minutes}</b><small>phút học${prev.minutes || diff ? ` · ${diff >= 0 ? '▲' : '▼'} ${Math.abs(diff)} phút so với tuần trước` : ''}</small></div>
   <div><b>${w.cards}</b><small>hình đã xem</small></div>
   <div><b>${w.stories.length}</b><small>truyện đã nghe</small></div>
   <div><b>${acc === null ? '–' : acc + '%'}</b><small>đúng ngay lần đầu</small></div>
   <div><b>${w.moveDays}</b><small>ngày vận động</small></div>
  </div>
  <div class="panel"><h3>⏱ Số phút học mỗi ngày</h3><div class="week-chart">${w.week.map(x => `<div class="week-col"><div class="week-bar"><i style="height:${Math.round(100 * (x.r.minutes || 0) / maxMin)}%"></i></div><b>${x.r.minutes || 0}</b><small>${x.label}</small></div>`).join('')}</div></div>
  <div class="panel"><h3>❤️ Chủ đề bé thích</h3>${w.topCats.length ? `<div class="report-cats">${w.topCats.map(x => `<span>${ic(x.icon)}<b>${esc(x.title)}</b><small>${x.n} hình</small></span>`).join('')}</div>` : '<p class="sub">Tuần này bé chưa mở chủ đề nào.</p>'}
   ${w.stories.length ? `<p><b>Truyện đã nghe:</b> ${w.stories.map(s => esc(nm(s))).join(', ')}</p>` : ''}</div>
  <div class="panel"><h3>🔁 Hình cần ôn thêm</h3>${hard.length ? `<div class="report-cats">${hard.map(x => `<span>${x.c === 'numbers' || x.c === 'letters' ? `<span class="numbtn">${esc(x.a[0])}</span>` : ic(x.a[0])}<b>${esc(x.a[1])}</b></span>`).join('')}</div><p class="sub">Những hình này sẽ tự xuất hiện lại trong trò Tìm hình và mục Ôn lại.</p>` : '<p class="sub">Không có hình nào bé hay nhầm. Tuyệt vời!</p>'}</div>
  <div class="panel tips"><h3>💡 Gợi ý cho tuần tới</h3><ul>${tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
  <div class="row"><button class="btn" id="shareRep">📤 Chia sẻ báo cáo</button></div>`);
  $('#back').onclick = parents;
  $('#shareRep').onclick = async () => {
    const text = reportText(w, prev, tips);
    try {
      if (navigator.share) { await navigator.share({ title: 'Báo cáo tuần – Học cùng bé', text }); return; }
      await navigator.clipboard.writeText(text); toast('Đã sao chép báo cáo, có thể dán vào tin nhắn');
    } catch (e) { if (e && e.name !== 'AbortError') toast('Chưa chia sẻ được trên máy này'); }
  };
}
