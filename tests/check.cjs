const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const ok=(v,m)=>{if(!v)throw new Error(m);};
for(const f of ['index.html','app.js','editor.js','style.css','data.js','content-expansion.js','manifest.json','sw.js','precache.js'])ok(fs.existsSync(path.join(root,f)),`Thiếu ${f}`);
JSON.parse(read('manifest.json'));
const box={self:{}};vm.runInNewContext(read('precache.js'),box);ok(box.self.PRECACHE.length>40,'Danh sách offline quá ít');for(const rel of box.self.PRECACHE)ok(fs.existsSync(path.join(root,rel.replace(/^\.\//,''))),`Offline thiếu ${rel}`);
const dataBox={window:{}};vm.runInNewContext(read('data.js'),dataBox);vm.runInNewContext(read('content-expansion.js'),dataBox);const A=dataBox.window.APP;
ok(A.cats.length>=27,'Thiếu chủ đề mở rộng');ok(A.stories.length>=24,'Thiếu truyện');ok(A.poems.length>=50,'Thiếu thơ/đồng dao');ok(A.videos.length>=10,'Thiếu video');ok(A.cats.reduce((n,c)=>n+c.items.length,0)>=370,'Thiếu học liệu hình');
// 3.5: không có tên hình trùng nhau giữa các chủ đề
{const names={};for(const c of A.cats)for(const it of c.items){const k=it[1].toLowerCase();ok(!names[k],`Hình "${it[1]}" bị trùng ở ${names[k]} và ${c.id}`);names[k]=c.id;}}
ok(new Set(A.stories.map(s=>s[1])).size===A.stories.length,'Truyện bị trùng tên');ok(new Set(A.poems.map(p=>p[1])).size===A.poems.length,'Thơ bị trùng tên');
for(const id of A.quizCats)ok(id==='numbers'||id==='letters'||A.cats.some(c=>c.id===id&&c.items.length),`quizCats có chủ đề không tồn tại: ${id}`);
ok(A.poems.filter(p=>p[3]&&/dân gian/.test(p[3].kind)).length>=12,'Thiếu ca dao/đồng dao dân gian');ok(Object.keys(A.facts||{}).length>=30,'Thiếu kiến thức mở rộng');
const app=read('app.js');for(const name of ['recordDaily','favoritesView','movementBreak','weekRecords'])ok(app.includes(`function ${name}`)||app.includes(`const ${name}`),`Thiếu ${name}`);
ok(!/install[\s\S]*?\.catch\(\(\) => \{\}\)/.test(read('sw.js')),'Install offline đang bỏ qua lỗi');

// 3.4: phiên bản Service Worker phải trùng precache, mọi script trang chủ phải có trong gói offline
const swV=(/precache\.js\?v=([^'"]+)/.exec(read('sw.js'))||[])[1];ok(swV&&swV===box.self.VERSION,`sw.js (${swV}) chưa trùng VERSION trong precache.js (${box.self.VERSION})`);
for(const m of read('index.html').matchAll(/<script src="\.\/([^"]+)"/g)){ok(fs.existsSync(path.join(root,m[1])),`Thiếu ${m[1]}`);ok(box.self.PRECACHE.includes('./'+m[1]),`Offline thiếu ./${m[1]}`);}
ok(new Set(box.self.PRECACHE).size===box.self.PRECACHE.length,'Danh sách offline bị trùng file');
const pkg=JSON.parse(read('package.json'));ok(app.includes(`APP_VERSION = '${pkg.version}'`),'APP_VERSION trong app.js chưa trùng package.json');
// 3.4: tính năng mới
for(const name of ['switchProfile','addProfile','deleteProfile','profilePicker'])ok(app.includes(`function ${name}`),`Thiếu ${name}`);
const prog=read('progress.js');for(const name of ['reviewMark','dueReviews','reviewSession','weeklyReport'])ok(prog.includes(`function ${name}`),`Thiếu ${name}`);
const tb={};vm.runInNewContext(read('trace.js')+';this.GLYPHS=GLYPHS;this.glyphFor=glyphFor;',tb);
for(const l of A.letters)ok(tb.GLYPHS[l[0]],`Chưa có nét mẫu cho chữ ${l[0]}`);
for(let d=0;d<=9;d++)ok(tb.GLYPHS[d],`Chưa có nét mẫu cho số ${d}`);
ok(tb.glyphFor('100').strokes.length===3&&tb.glyphFor('100').w===280,'Ghép nét số nhiều chữ số sai');
for(const [k,g] of Object.entries(tb.GLYPHS))for(const d of g)ok(/^M[\d. ]+([LQ][\d. ]+)+$/.test(d),`Nét mẫu ${k} không hợp lệ: ${d}`);
console.log('✓ Cấu trúc, dữ liệu, offline, hồ sơ bé, ôn tập, báo cáo và tập tô đều hợp lệ.');
