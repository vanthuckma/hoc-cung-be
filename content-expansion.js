/* Học liệu mở rộng 2–6 tuổi. Dân gian được ghi rõ; nội dung còn lại do dự án tự biên soạn. */
'use strict';
(function (A) {
  if (!A || A.contentEdition === '2026.12-kids') return;
  A.contentEdition = '2026.12-kids';
  A.precacheCount = (A.precacheCount || 0) + 12;
  const addCat = (id, icon, title, items) => { if (!A.cats.some(c => c.id === id)) A.cats.push({id, icon, title, items}); };
  addCat('traffic','🚦','An toàn giao thông',[
    ['🚦','Đèn giao thông'],['🛑','Biển báo dừng'],['🚸','Vạch qua đường'],['🚶','Người đi bộ'],['🪖','Mũ bảo hiểm'],['💺','Ghế an toàn trẻ em'],['🔒','Dây an toàn'],['🟢','Đèn xanh'],['🟡','Đèn vàng'],['🔴','Đèn đỏ'],['🅿️','Nơi đỗ xe'],['⛽','Trạm xăng'],['🛣️','Đường lớn'],['🌉','Cây cầu'],['🚧','Đường đang sửa'],['📢','Còi báo hiệu']
  ]);
  addCat('work_vehicles','🚜','Xe làm việc',[
    ['🚜','Máy kéo'],['🏗️','Cần cẩu'],['🚚','Xe tải'],['🛻','Xe bán tải'],['🚛','Xe đầu kéo'],['🚒','Xe cứu hỏa'],['🚑','Xe cứu thương'],['🚓','Xe cảnh sát'],['🚌','Xe buýt trường học'],['🚐','Xe chở hàng'],['🛺','Xe ba bánh'],['🚁','Trực thăng cứu hộ'],['🚢','Tàu chở hàng'],['🚤','Ca nô cứu hộ'],['🛞','Bánh xe'],['⚙️','Bánh răng']
  ]);
  addCat('rail_more','🚆','Khám phá đường sắt',[
    ['🚉','Sân ga'],['🎫','Vé tàu'],['🗺️','Bản đồ tuyến'],['⏰','Giờ tàu chạy'],['🔊','Loa thông báo'],['🚪','Cửa tàu'],['🪑','Ghế ngồi'],['🚇','Tàu điện ngầm'],['🚊','Tàu điện mặt đất'],['🚝','Tàu một ray'],['🚞','Tàu leo núi'],['🚅','Tàu Shinkansen'],['🚂','Tàu hơi nước'],['🛤️','Đường ray'],['🚦','Tín hiệu đường sắt'],['🚧','Rào chắn đường ngang']
  ]);
  addCat('farm','🐄','Nông trại vui vẻ',[
    ['🐄','Bò sữa'],['🐃','Con trâu'],['🐖','Lợn con'],['🐑','Con cừu'],['🐐','Con dê'],['🐴','Con ngựa'],['🐓','Gà trống'],['🐔','Gà mái'],['🐥','Gà con'],['🦆','Con vịt'],['🪿','Con ngỗng'],['🐇','Con thỏ'],['🐕','Chó giữ nhà'],['🐈','Mèo bắt chuột'],['🌾','Cánh đồng'],['🏡','Ngôi nhà nông trại']
  ]);
  addCat('vietnam','🇻🇳','Việt Nam quê em',[
    ['🇻🇳','Lá cờ Việt Nam'],['🌾','Cánh đồng lúa'],['🐃','Con trâu'],['🎋','Cây tre'],['🌸','Hoa đào'],['🌼','Hoa mai'],['🍚','Bát cơm'],['🍜','Bát phở'],['🥖','Bánh mì'],['🏮','Đèn lồng'],['🥁','Trống hội'],['🪁','Cánh diều'],['⛰️','Núi cao'],['🌊','Biển xanh'],['🏠','Mái nhà'],['👨‍👩‍👧','Gia đình Việt Nam']
  ]);
  A.facts = Object.assign({}, A.facts || {}, {
    'Ô tô':'Ô tô chở người trên đường. Bé ngồi đúng chỗ và cài dây an toàn.','Xe buýt':'Xe buýt chở nhiều người cùng lúc.','Xe cứu thương':'Xe cứu thương đưa người bệnh đi cấp cứu; các xe khác cần nhường đường.','Xe cứu hỏa':'Xe cứu hỏa mang thang, vòi nước và dụng cụ cứu nạn.','Xe tải':'Xe tải chở hàng; bé không chơi gần phía trước hoặc phía sau xe.','Xe đạp':'Xe đạp chuyển động nhờ sức đạp. Bé đội mũ và đi cùng người lớn.','Máy kéo':'Máy kéo giúp bác nông dân làm đất và kéo nông cụ.','Cần cẩu':'Cần cẩu nâng vật rất nặng; bé chỉ quan sát từ nơi an toàn.',
    'Tàu Shinkansen':'Shinkansen là tàu cao tốc của Nhật Bản.','Tàu điện ngầm':'Tàu điện ngầm chạy trong đường hầm dưới lòng đất.','Tàu một ray':'Tàu một ray chạy trên một dầm dẫn hướng riêng.','Đường ray':'Đường ray dẫn bánh tàu đi đúng hướng; không bao giờ chơi trên đường ray.','Sân ga':'Bé nắm tay người lớn và đứng sau vạch an toàn khi chờ tàu.','Rào chắn đường ngang':'Khi rào chắn hạ xuống, mọi người dừng và chờ tàu đi qua.',
    'Đèn giao thông':'Đèn giao thông giúp người và xe đi theo lượt an toàn.','Đèn xanh':'Đèn xanh cho phép đi nhưng vẫn phải quan sát.','Đèn vàng':'Đèn vàng báo sắp đổi tín hiệu; không vội vàng chạy qua.','Đèn đỏ':'Đèn đỏ nghĩa là dừng lại.','Vạch qua đường':'Qua đường tại vạch, quan sát hai bên và đi cùng người lớn.','Mũ bảo hiểm':'Mũ vừa cỡ giúp bảo vệ đầu.','Ghế an toàn trẻ em':'Ghế phù hợp giữ bé đúng tư thế trong ô tô.','Dây an toàn':'Dây an toàn giữ cơ thể khi xe dừng đột ngột.',
    'Con mèo':'Ria mèo rất nhạy, giúp mèo cảm nhận đồ vật ở gần.','Con chó':'Chó nghe và ngửi rất tốt; hãy hỏi người lớn trước khi chạm chó lạ.','Con voi':'Voi dùng vòi để ngửi, uống nước và cầm đồ.','Con ong':'Ong giúp thụ phấn cho hoa; bé quan sát từ xa.','Con bướm':'Bướm lớn lên qua trứng, sâu, nhộng rồi thành bướm.','Con rùa':'Rùa có mai cứng bảo vệ cơ thể.','Bò sữa':'Bò sữa ăn cỏ và sống theo đàn.','Con trâu':'Trâu khỏe, thích ngâm nước và từng giúp người dân cày ruộng.','Cây tre':'Tre thân dẻo, mọc thành bụi và gắn với làng quê Việt Nam.','Cánh đồng lúa':'Hạt lúa sau khi xay cho gạo để nấu cơm.'
  });
  const baseStoryMeta = [
    {age:'2–4',lesson:'Chào hỏi và về nhà đúng giờ',question:'Mèo con đã gặp những người bạn nào?'},
    {age:'2–4',lesson:'Bình tĩnh tìm người thân',question:'Cuối cùng gà con tìm thấy ai?'},
    {age:'2–4',lesson:'Nhận biết tín hiệu đèn',question:'Đèn màu gì thì xe phải dừng?'},
    {age:'2–4',lesson:'Nhận biết các loại quả',question:'Trong vườn có những quả gì?'},
    {age:'2–5',lesson:'Giữ vệ sinh răng miệng',question:'Bé dùng gì để làm sạch răng?'},
    {age:'2–4',lesson:'Khám phá chiếc vòi của voi',question:'Voi con dùng gì để hút nước?'},
    {age:'3–6',lesson:'Biết gọi người lớn khi có cháy',question:'Xe cứu hỏa dùng gì để dập lửa?'},
    {age:'2–4',lesson:'Thói quen đi ngủ êm dịu',question:'Bé ôm gì khi lên giường?'},
    {age:'2–5',lesson:'Bạn bè giúp nhau khi trời mưa',question:'Rùa và ốc trú mưa ở đâu?'},
    {age:'3–6',lesson:'Đi tàu cùng người lớn',question:'Bé và bố đợi tàu ở đâu?'}
  ];
  A.stories.slice(0, 10).forEach((s, i) => { if (!s[3]) s[3] = baseStoryMeta[i]; });
  A.poems.slice(0, 24).forEach(p => { if (!p[3]) p[3] = {kind:'Thơ Học cùng bé', age:'2–6'}; });
  const stories = [
    ['🚦','Bin học qua đường',[['🏠','Bin cùng mẹ đi bộ ra công viên.'],['🚸','Hai mẹ con dừng trước vạch qua đường.'],['👀','Bin nhìn bên trái, bên phải rồi lại nhìn bên trái.'],['🔴','Đèn đỏ cho người đi bộ, hai mẹ con kiên nhẫn chờ.'],['🟢','Đèn xanh bật lên. Bin nắm tay mẹ và bước đều.'],['👏','Sang đường an toàn, Bin nhớ: dừng lại, quan sát và đi cùng người lớn.']],{age:'3–6',lesson:'Qua đường cùng người lớn',question:'Trước khi qua đường, Bin đã làm gì?'}],
    ['💺','Chuyến xe an toàn',[['🚗','Cả nhà chuẩn bị đi thăm bà.'],['💺','Bé ngồi vào ghế an toàn ở hàng ghế sau.'],['🔒','Bố cài dây vừa khít và kiểm tra khóa.'],['🧸','Gấu bông ngồi cạnh bé, đồ đạc được xếp gọn.'],['🚦','Xe dừng khi đèn đỏ và đi chậm qua nơi đông người.'],['👵','Đến nhà bà, cả nhà xuống xe sau khi bố mở cửa.']],{age:'2–6',lesson:'Ngồi đúng chỗ và cài dây',question:'Bé ngồi ở đâu khi đi ô tô?'}],
    ['🚒','Một ngày của xe cứu hỏa',[['🏠','Buổi sáng, xe cứu hỏa nằm nghỉ trong nhà xe.'],['🔔','Chuông báo vang lên. Các chú lính mặc đồ bảo hộ.'],['🚒','Xe bật đèn báo và lên đường làm nhiệm vụ.'],['🚗','Mọi người bình tĩnh nhường đường.'],['💧','Các chú kéo vòi nước và làm việc theo nhóm.'],['🌈','Nhiệm vụ hoàn thành. Xe trở về và được kiểm tra lại.']],{age:'3–6',lesson:'Nhường đường xe ưu tiên',question:'Vì sao các xe khác cần nhường đường?'}],
    ['🚜','Máy kéo và hạt lúa',[['🚜','Máy kéo thức dậy khi mặt trời vừa lên.'],['🌾','Máy giúp bác nông dân làm đất thật tơi.'],['🌱','Những hạt lúa nhỏ được gieo xuống ruộng.'],['🌧️','Mưa và nắng giúp cây lúa lớn dần.'],['🌾','Khi lúa chín vàng, máy lại giúp thu hoạch.'],['🍚','Hạt gạo thành bát cơm thơm. Bé biết quý công sức mọi người.']],{age:'3–6',lesson:'Biết nguồn gốc hạt gạo',question:'Máy kéo giúp bác nông dân việc gì?'}],
    ['🚅','Na đi tàu Shinkansen',[['🎫','Na cùng bố chuẩn bị vé trước khi vào ga.'],['🚉','Na đứng sau vạch an toàn và chờ tàu.'],['🚅','Tàu vào ga. Na đợi hành khách xuống trước.'],['🪑','Hai bố con ngồi đúng chỗ và nói chuyện vừa đủ nghe.'],['🗻','Qua cửa sổ, núi và nhà cửa lướt qua rất nhanh.'],['🧹','Trước khi xuống, Na kiểm tra ghế và mang rác theo.'],['👋','Na cảm ơn cô nhân viên rồi nắm tay bố rời ga.']],{age:'3–6',lesson:'Văn minh khi đi tàu',question:'Na đứng ở đâu khi chờ tàu?'}],
    ['🚇','Tàu điện ngầm dưới phố',[['🏙️','Trên phố có rất nhiều xe và người.'],['⬇️','Minh theo mẹ xuống ga tàu điện ngầm.'],['🗺️','Hai mẹ con xem màu tuyến và tên ga cần đến.'],['🚇','Tàu chạy trong đường hầm và dừng đúng từng ga.'],['🔊','Loa báo tên ga tiếp theo. Minh chăm chú lắng nghe.'],['⬆️','Lên mặt đất, Minh nhận ra mình đã đến thư viện.']],{age:'4–6',lesson:'Làm quen giao thông công cộng',question:'Minh dùng gì để tìm đúng tuyến tàu?'}],
    ['🐘','Voi con biết lắng nghe',[['🐘','Voi con rất thích chạy trước các bạn.'],['🐢','Rùa nhắc: phía trước có đoạn đường trơn!'],['💨','Voi vẫn chạy nhanh và suýt trượt xuống vũng nước.'],['🤝','Các bạn giữ voi lại. Voi bình tĩnh nghe rùa chỉ đường.'],['🌉','Cả nhóm đi chậm qua chiếc cầu nhỏ.'],['😊','Voi hiểu rằng lắng nghe giúp mọi người an toàn.']],{age:'3–6',lesson:'Lắng nghe lời nhắc',question:'Vì sao voi con cần đi chậm?'}],
    ['🐝','Ong nhỏ tìm đường về',[['🐝','Ong nhỏ mải ngắm hoa nên bay xa khỏi tổ.'],['🌻','Ong hỏi hoa hướng dương đường về nhà.'],['🦋','Bướm chỉ ong bay theo hàng cây bên suối.'],['🌧️','Một cơn mưa đến, ong trú dưới chiếc lá lớn.'],['🌈','Mưa tạnh, ong nghe tiếng các bạn vo ve.'],['🍯','Ong trở về tổ, cảm ơn bướm và nhớ không bay quá xa.']],{age:'2–5',lesson:'Biết nhờ giúp đỡ',question:'Ai đã chỉ đường cho ong nhỏ?'}],
    ['🐃','Trâu con và cánh diều',[['🐃','Trâu con nằm nghỉ bên cánh đồng xanh.'],['🪁','Một cánh diều mắc vào bụi tre.'],['👦','Bạn nhỏ buồn vì không lấy được diều.'],['🐃','Trâu gọi bác nông dân, không tự lao vào bụi.'],['🎋','Bác dùng cây sào gỡ cánh diều xuống.'],['😊','Hai bạn chơi ở bãi rộng, xa đường xe chạy.']],{age:'3–6',lesson:'Chơi đúng nơi an toàn',question:'Vì sao trâu con gọi người lớn?'}],
    ['🌱','Hạt mầm kiên nhẫn',[['🌱','Một hạt mầm nằm yên trong đất tối.'],['💧','Giọt nước ghé thăm và làm đất mềm hơn.'],['☀️','Ánh nắng sưởi ấm mặt đất.'],['🌿','Hạt mầm nhú một chiếc lá nhỏ.'],['🌧️','Mưa to, cây non cúi xuống nhưng không bỏ cuộc.'],['🌻','Ngày qua ngày, cây lớn và nở hoa rực rỡ.']],{age:'2–6',lesson:'Kiên nhẫn và chăm sóc',question:'Điều gì giúp hạt mầm lớn lên?'}],
    ['🧸','Gấu bông bị rách',[['🧸','Gấu bông là người bạn bé yêu nhất.'],['😢','Một hôm, đường chỉ ở tay gấu bị bung.'],['🙋','Bé mang gấu đến nhờ bà giúp.'],['🧵','Bà cùng bé khâu lại thật chắc.'],['✨','Bé lau sạch gấu và để kim kéo xa tầm tay.'],['🥰','Gấu lại được ôm bé ngủ. Bé biết giữ gìn đồ vật.']],{age:'3–6',lesson:'Nhờ người lớn với vật sắc',question:'Ai đã giúp bé sửa gấu?'}],
    ['🌧️','Vũng nước của ếch con',[['🐸','Ếch con sống trong một vũng nước nhỏ.'],['☀️','Nhiều ngày nắng, nước cạn dần.'],['🐜','Kiến mang lá che nắng cho vũng nước.'],['🐘','Voi dùng vòi đưa thêm nước sạch đến.'],['🌧️','Cuối cùng mưa rơi, vũng nước đầy trở lại.'],['💚','Ếch cảm ơn và cùng mọi người giữ vũng nước không có rác.']],{age:'3–6',lesson:'Bảo vệ môi trường',question:'Các bạn đã giúp ếch thế nào?'}],
    ['🥁','Ngày hội làng',[['🏮','Sân làng treo những chiếc đèn lồng rực rỡ.'],['🥁','Tiếng trống hội vang lên: tùng, tùng, tùng!'],['👵','Bà kể về trò chơi khi bà còn nhỏ.'],['🪁','Các bạn thả diều, kéo co và chơi chuyền.'],['🍚','Mọi người cùng ăn những món quê hương.'],['🇻🇳','Bé vui vì ở bên gia đình và hiểu thêm nét đẹp Việt Nam.']],{age:'4–6',lesson:'Yêu văn hóa Việt',question:'Bà kể cho bé nghe điều gì?'}],
    ['🚌','Xe buýt biết chờ',[['🚌','Xe buýt xanh muốn luôn đến bến thật nhanh.'],['👵','Thấy bà cụ bước tới, xe kiên nhẫn chờ.'],['♿','Xe hạ sàn giúp hành khách dùng xe lăn.'],['🪑','Các bạn nhỏ nhường ghế và nói chuyện nhỏ nhẹ.'],['🚏','Xe chỉ mở cửa khi đã dừng hẳn.'],['💚','Xe hiểu an toàn và tử tế còn quan trọng hơn vội vàng.']],{age:'4–6',lesson:'Tử tế nơi công cộng',question:'Xe buýt đã giúp hành khách thế nào?'}]
  ];
  stories.forEach(s => { if (!A.stories.some(x => x[1] === s[1])) A.stories.push(s); });
  const poems = [
    ['👐','Chi chi chành chành','Chi chi chành chành\nCái đanh thổi lửa\nCon ngựa đứt cương\nBa vương ngũ đế\nBắt dế đi tìm\nÙ à ù ập\nĐóng sập cửa vào!',{kind:'Đồng dao dân gian',age:'3–6',play:'Một bé xòe bàn tay, các bạn lần lượt đặt ngón tay; đến câu cuối thì nhanh tay rút ra.'}],
    ['🚶','Dung dăng dung dẻ','Dung dăng dung dẻ\nDắt trẻ đi chơi\nĐến ngõ nhà trời\nLạy cậu lạy mợ\nCho cháu về quê\nCho dê đi học\nCho cóc ở nhà.',{kind:'Đồng dao dân gian',age:'3–6'}],
    ['🪵','Kéo cưa lừa xẻ','Kéo cưa lừa xẻ\nÔng thợ nào khỏe\nVề ăn cơm vua\nÔng thợ nào thua\nVề bú tí mẹ\nKéo cưa lừa kít\nLàm ít ăn nhiều\nNằm đâu ngủ đấy\nNó lấy mất cưa\nLấy gì mà kéo?',{kind:'Đồng dao dân gian',age:'2–5',play:'Hai bé ngồi đối diện, nắm tay và kéo qua kéo lại nhẹ nhàng theo nhịp.'}],
    ['🌈','Lộn cầu vồng','Lộn cầu vồng\nNước trong nước chảy\nCó cô mười bảy\nCó chị mười ba\nHai chị em ta\nCùng lộn cầu vồng.',{kind:'Đồng dao dân gian',age:'3–6'}],
    ['✊','Tập tầm vông','Tập tầm vông\nTay nào không?\nTay nào có?\nTập tầm vó\nTay nào có?\nTay nào không?\nTập tầm vông\nTay không, tay có.',{kind:'Đồng dao dân gian',age:'2–5',play:'Giấu một đồ vật nhỏ trong một bàn tay, vừa đọc vừa để bé đoán tay nào có.'}],
    ['🐍','Rồng rắn lên mây','Rồng rắn lên mây\nCó cây lúc lắc\nCó nhà điểm binh\nHỏi thăm thầy thuốc\nCó nhà hay không?',{kind:'Đồng dao dân gian',age:'4–6'}],
    ['🐱','Con mèo mà trèo cây cau','Con mèo mà trèo cây cau\nHỏi thăm chú chuột đi đâu vắng nhà\nChú chuột đi chợ đường xa\nMua mắm mua muối giỗ cha chú mèo.',{kind:'Ca dao dân gian',age:'4–6'}],
    ['🐃','Trâu ơi','Trâu ơi ta bảo trâu này\nTrâu ra ngoài ruộng trâu cày với ta\nCấy cày vốn nghiệp nông gia\nTa đây trâu đấy ai mà quản công.',{kind:'Ca dao dân gian',age:'4–6'}],
    ['🤝','Bầu ơi thương lấy bí cùng','Bầu ơi thương lấy bí cùng\nTuy rằng khác giống nhưng chung một giàn.',{kind:'Ca dao dân gian',age:'4–6'}],
    ['👨‍👩‍👧','Công cha nghĩa mẹ','Công cha như núi Thái Sơn\nNghĩa mẹ như nước trong nguồn chảy ra\nMột lòng thờ mẹ kính cha\nCho tròn chữ hiếu mới là đạo con.',{kind:'Ca dao dân gian',age:'5–6'}],
    ['🇻🇳','Nhiễu điều phủ lấy giá gương','Nhiễu điều phủ lấy giá gương\nNgười trong một nước phải thương nhau cùng.',{kind:'Ca dao dân gian',age:'5–6'}],
    ['🌱','Ai ơi bưng bát cơm đầy','Ai ơi bưng bát cơm đầy\nDẻo thơm một hạt, đắng cay muôn phần.',{kind:'Ca dao dân gian',age:'5–6'}],
    ['🧙','Ông Tiên','Ông tiên ông tiến\nÔng có đồng tiền\nÔng giắt mái tai\nÔng cài lưng khố\nÔng ra ngoài phố\nÔng mua miếng trầu\nÔng nhai nhóp nhép\nÔng mua một tép\nVề ông ăn cơm.',{kind:'Đồng dao dân gian',age:'4–6'}],
    ['✋','Chơi với tay','Ớ với ai?\nVới bà\nBà gì?\nBà ngoại\nNgoại gì?\nNgoại xâm\nXâm gì?\nXâm lăng\nLăng gì?\nLăng Bác.',{kind:'Đồng dao dân gian',age:'4–6',play:'Người lớn đọc câu hỏi, bé đáp câu sau và vỗ tay theo nhịp.'}],
    ['🐔','Con gà cục tác cục te','Con gà cục tác cục te\nHay đỗ đầu hè, hay chạy rông rông\nMá gà thì đỏ hồng hồng\nCái mỏ thì nhọn, cái mồng thì tươi\nCái chân hay đạp hay bươi\nCái cánh hay vỗ lên trời gió bay.',{kind:'Đồng dao dân gian',age:'3–6'}],
    ['🚦','Ba màu đèn nhỏ','Đèn đỏ bé dừng chân\nĐèn vàng chờ cẩn thận\nĐèn xanh cùng người lớn\nQuan sát rồi mới đi.',{kind:'Thơ Học cùng bé',age:'2–6'}],
    ['🚅','Tàu nhanh nhưng rất êm','Tàu vào ga thật chậm\nCửa mở đón mọi người\nBé đứng sau vạch trắng\nMỉm cười đợi đến lượt.',{kind:'Thơ Học cùng bé',age:'3–6'}],
    ['🚜','Những chiếc xe làm việc','Máy kéo đi ngoài ruộng\nXe cẩu ở công trường\nXe cứu thương giúp bệnh\nMỗi xe một nhiệm vụ.',{kind:'Thơ Học cùng bé',age:'3–6'}],
    ['🛞','Bánh xe tròn','Bánh xe tròn lăn lăn\nĐưa mọi người đi học\nBánh xe cần chăm sóc\nĐủ hơi mới an toàn.',{kind:'Thơ Học cùng bé',age:'3–6'}],
    ['🚲','Xe đạp nhỏ','Bé đội mũ vừa đầu\nHai tay cầm ghi đông\nĐi bên người lớn nhé\nKhông đùa giữa lòng đường.',{kind:'Thơ Học cùng bé',age:'3–6'}],
    ['🚒','Nhường đường','Nghe còi xe cấp cứu\nMọi người nhường một bên\nXe mang theo hy vọng\nĐến giúp người thật nhanh.',{kind:'Thơ Học cùng bé',age:'4–6'}],
    ['🐄','Buổi sáng nông trại','Bò nhai cỏ thật chậm\nGà gọi nắng ngoài sân\nVịt nối nhau ra ngõ\nMột ngày mới trong veo.',{kind:'Thơ Học cùng bé',age:'2–5'}],
    ['🐝','Ong và hoa','Ong tìm hoa lấy mật\nMang phấn đến vườn cây\nBé nhìn ong từ xa\nKhông đưa tay chọc tổ.',{kind:'Thơ Học cùng bé',age:'3–6'}],
    ['🌾','Hạt gạo','Hạt gạo nằm trong lúa\nLúa lớn giữa đồng xanh\nBao bàn tay chăm sóc\nThành bát cơm ngọt lành.',{kind:'Thơ Học cùng bé',age:'3–6'}],
    ['🎋','Làng quê','Bờ tre ru gió mát\nCánh diều bay trời cao\nTrâu thong dong gặm cỏ\nQuê mình đẹp biết bao.',{kind:'Thơ Học cùng bé',age:'3–6'}],
    ['🌊','Biển không có rác','Bé chơi bên bờ cát\nNhặt rác bỏ đúng nơi\nCho biển xanh trong mãi\nCá vui bơi dưới trời.',{kind:'Thơ Học cùng bé',age:'3–6'}],
    ['💬','Lời hay','Khi được người giúp đỡ\nBé nói lời cảm ơn\nNếu vô tình làm bạn buồn\nBé chân thành xin lỗi.',{kind:'Thơ Học cùng bé',age:'2–6'}]
    ,['👧','Anh em cùng lớn','Em còn đôi chân nhỏ\nAnh bước chậm bên em\nKhi em buồn muốn khóc\nAnh ngồi kể chuyện xem\nĐồ chơi mình cùng xếp\nQuà bánh sẻ chia đều\nAnh em cùng khôn lớn\nBiết nhường nhịn, thương yêu.',{kind:'Thơ Học cùng bé',age:'3–6'}]
    ,['👩','Mẹ về nhà','Mẹ đi làm buổi sáng\nBé vẫy tay chào mẹ\nỞ nhà cùng ông bà\nBé chơi ngoan, vui vẻ\nChiều nghe chân ngoài ngõ\nBé chạy lại ôm ngay\nMẹ cười: con của mẹ\nĐã lớn thêm hôm nay.',{kind:'Thơ Học cùng bé',age:'2–6'}]
  ];
  poems.forEach(p => { if (!A.poems.some(x => x[1] === p[1])) A.poems.push(p); });
  A.videoGuides = {'Mèo con đi chơi':['Mèo con đã gặp những ai?','Con thử kêu meo meo và gâu gâu nhé!'],'Gà con tìm mẹ':['Gà con tìm thấy mẹ ở đâu?','Con hãy chỉ gà con và gà mẹ.'],'Chiếc xe màu đỏ':['Khi đèn đỏ, xe phải làm gì?','Tìm một đồ vật màu đỏ quanh con.'],'Một ngày trong vườn':['Trong vườn có những quả nào?','Con thích ăn quả gì nhất?'],'Bé đánh răng':['Bé đánh răng vào lúc nào?','Cùng làm động tác chải răng.'],'Voi con tắm':['Voi dùng gì để hút nước?','Làm chiếc vòi voi bằng cánh tay nhé!'],'Xe cứu hỏa dũng cảm':['Xe cứu hỏa mang gì để dập lửa?','Khi thấy cháy, bé cần gọi người lớn.'],'Chúc bé ngủ ngon':['Trên trời đêm có gì?','Con chúc gấu bông ngủ ngon nhé!'],'Rùa và bạn ốc':['Bạn nào đi chậm hơn?','Con thử bò chậm như rùa.'],'Đi tàu cùng bố':['Bé và bố chờ tàu ở đâu?','Khi chờ tàu, mình đứng sau vạch an toàn.']};
  ['traffic','work_vehicles','rail_more','farm'].forEach(id => { if (!A.quizCats.includes(id)) A.quizCats.push(id); });
})(window.APP);
