function familyView(i=0){
 const age=[2,3,5][S.level-1]||3;
 const list=window.FAMILY.filter(x=>+x[6][0]<=age+1);
 i=(i+list.length)%list.length;const a=list[i], choices=shuffle(a[4]);
 screen('home',`<button class="pill" id="familyBack">‹ Trang chủ</button><section class="academy-hero"><small>BA MẸ CÙNG BÉ · ${i+1}/${list.length}</small><h1>${esc(a[1])}</h1><div class="academy-picture">${pic(a[0])}</div><p>${esc(a[2])}</p><button class="btn" id="familyListen">🔊 Cùng nghe</button></section><section class="academy-card"><h2>${esc(a[3])}</h2><div class="family-choices">${choices.map((c,k)=>`<button class="pill" data-fchoice="${k}">${esc(c)}</button>`).join('')}</div><p id="familyFeedback" aria-live="polite"></p></section><section class="grownup"><div>🤝</div><div><b>Cùng chơi ngoài màn hình</b><p>${esc(a[5])}</p></div></section><div class="row"><button class="btn alt" id="familyPrev">◀ Trước</button><button class="btn" id="familyNext">Tiếp ▶</button></div>`);
 $('#familyBack').onclick=home;$('#familyListen').onclick=()=>say([a[1],a[2],a[3]]);$('#familyPrev').onclick=()=>familyView(i-1);$('#familyNext').onclick=()=>familyView(i+1);
 let solved=false;M.querySelectorAll('[data-fchoice]').forEach(b=>b.onclick=()=>{if(solved)return;if(choices[+b.dataset.fchoice]===a[4][0]){solved=true;$('#familyFeedback').textContent='Đúng rồi! Cùng ba mẹ thử hoạt động nhé.';recordDaily('play');say('Giỏi quá!');}else{$('#familyFeedback').textContent='Cùng ba mẹ thử lại nhé!';}});
}
