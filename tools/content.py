# -*- coding: utf-8 -*-
"""Nội dung app 'Học cùng bé Nam'. Mỗi hình trong một chủ đề là duy nhất (không trùng emoji)."""

CATS = [
 # id, icon, title, items [emoji, name]
 ("animals", "🐱", "Bạn động vật", [
  ["🐶","Con chó"],["🐱","Con mèo"],["🐄","Con bò"],["🐃","Con trâu"],["🐓","Con gà trống"],["🐔","Con gà mái"],
  ["🐥","Gà con"],["🦆","Con vịt"],["🐖","Con lợn"],["🐑","Con cừu"],["🐐","Con dê"],["🐴","Con ngựa"],
  ["🐰","Con thỏ"],["🐭","Con chuột"],["🐘","Con voi"],["🦁","Sư tử"],["🐯","Con hổ"],["🐵","Con khỉ"],
  ["🐻","Con gấu"],["🐼","Gấu trúc"],["🦒","Hươu cao cổ"],["🦓","Ngựa vằn"],["🦌","Con hươu"],["🦏","Tê giác"],
  ["🦛","Hà mã"],["🐊","Cá sấu"],["🐢","Con rùa"],["🐍","Con rắn"],["🐸","Con ếch"],["🐪","Lạc đà"],
  ["🦘","Chuột túi"],["🐨","Gấu túi"],["🦔","Con nhím"],["🐿️","Con sóc"],["🦊","Con cáo"],["🐺","Chó sói"],
  ["🦍","Khỉ đột"],["🦥","Con lười"],["🦎","Thằn lằn"],["🐹","Chuột hamster"],["🦕","Khủng long cổ dài"],["🦖","Khủng long bạo chúa"]]),
 ("vehicles", "🚒", "Xe cộ quanh bé", [
  ["🚗","Ô tô"],["🚌","Xe buýt"],["🚕","Xe taxi"],["🚓","Xe cảnh sát"],["🚑","Xe cứu thương"],["🚒","Xe cứu hỏa"],
  ["🚚","Xe tải"],["🚜","Máy kéo"],["🏍️","Xe máy"],["🛵","Xe tay ga"],["🚲","Xe đạp"],["🛴","Xe trượt"],
  ["🚂","Tàu hỏa"],["✈️","Máy bay"],["🚁","Trực thăng"],["🚀","Tên lửa"],["⛵","Thuyền buồm"],["🚤","Ca nô"],
  ["🚢","Tàu thủy"],["🛶","Thuyền chèo"],["🚙","Xe địa hình"],["🏎️","Xe đua"],["🛻","Xe bán tải"],["🚐","Xe khách"],
  ["🛺","Xe ba bánh"],["🛹","Ván trượt"],["⛴️","Phà"],["🎈","Khinh khí cầu"],["🚠","Cáp treo"],["🏗️","Cần cẩu"]]),
 ("rail", "🚅", "Thế giới tàu điện", [
  ["🚃","Tàu điện"],["🚇","Tàu điện ngầm"],["🚅","Tàu Shinkansen"],["🚄","Tàu cao tốc"],["🚆","Tàu địa phương"],
  ["🚈","Tàu điện nhẹ"],["🚊","Xe điện mặt đất"],["🚝","Tàu một ray"],["🚞","Tàu leo núi"],["🚂","Đầu máy hơi nước"],
  ["🚉","Nhà ga"],["🛤️","Đường ray"],["🎫","Vé tàu"],["🚦","Đèn tín hiệu"],["🚧","Rào chắn"]]),
 ("fruits", "🍓", "Vườn trái cây", [
  ["🍎","Quả táo"],["🍌","Quả chuối"],["🍉","Quả dưa hấu"],["🍊","Quả cam"],["🍓","Quả dâu tây"],["🍇","Quả nho"],
  ["🍍","Quả dứa"],["🥭","Quả xoài"],["🍐","Quả lê"],["🍑","Quả đào"],["🍒","Quả anh đào"],["🥝","Quả kiwi"],
  ["🥥","Quả dừa"],["🍋","Quả chanh"],["🫐","Quả việt quất"],["🍈","Quả dưa lưới"],["🥑","Quả bơ"],["🍅","Quả cà chua"]]),
 ("vegetables", "🥕", "Rau củ", [
  ["🥕","Cà rốt"],["🥦","Súp lơ xanh"],["🌽","Bắp ngô"],["🥒","Dưa leo"],["🍆","Cà tím"],["🥔","Khoai tây"],
  ["🍠","Khoai lang"],["🥬","Rau cải"],["🧅","Hành tây"],["🧄","Củ tỏi"],["🫑","Ớt chuông"],["🌶️","Quả ớt"],
  ["🍄","Cây nấm"],["🫛","Đậu Hà Lan"],["🥜","Hạt lạc"]]),
 ("colors", "🎨", "Sắc màu", [
  ["#ef4444","Màu đỏ"],["#facc15","Màu vàng"],["#2563eb","Màu xanh dương"],["#22c55e","Màu xanh lá"],
  ["#fb923c","Màu cam"],["#ec4899","Màu hồng"],["#9333ea","Màu tím"],["#ffffff","Màu trắng"],
  ["#222222","Màu đen"],["#8b5a2b","Màu nâu"],["#9ca3af","Màu xám"]]),
 ("shapes", "⭐", "Hình dạng", [
  ["circle","Hình tròn"],["square","Hình vuông"],["triangle","Hình tam giác"],["rect","Hình chữ nhật"],
  ["star","Ngôi sao"],["heart","Trái tim"],["diamond","Hình thoi"],["oval","Hình bầu dục"]]),
 ("numbers", "🔢", "Bé tập đếm", None),
 ("letters", "🔤", "Làm quen chữ", None),
 ("family", "👨‍👩‍👧", "Gia đình", [
  ["👩","Mẹ"],["👨","Bố"],["👵","Bà"],["👴","Ông"],["👶","Em bé"],["👦","Anh trai"],["👧","Chị gái"],["🏠","Ngôi nhà"]]),
 ("body", "✋", "Cơ thể bé", [
  ["👀","Đôi mắt"],["👂","Cái tai"],["👃","Cái mũi"],["👄","Cái miệng"],["🦷","Cái răng"],["👅","Cái lưỡi"],
  ["✋","Bàn tay"],["🦶","Bàn chân"],["💪","Cánh tay"],["🦵","Cái chân"]]),
 ("objects", "🧸", "Đồ vật", [
  ["🪥","Bàn chải"],["🧸","Gấu bông"],["⚽","Quả bóng"],["🎒","Ba lô"],["📚","Quyển sách"],["🥄","Cái thìa"],
  ["🥣","Cái bát"],["🪑","Cái ghế"],["🛏️","Cái giường"],["☂️","Cái ô"],["🕰️","Đồng hồ"],["🪞","Cái gương"],
  ["🧼","Xà phòng"],["🪮","Cái lược"],["🛋️","Ghế sofa"],["🚪","Cửa ra vào"],["🪟","Cửa sổ"],["💡","Bóng đèn"],
  ["🧺","Cái giỏ"],["🖍️","Bút màu"],["✏️","Bút chì"],["📱","Điện thoại"],["📺","Ti vi"],["🧩","Đồ chơi ghép hình"],
  ["✂️","Cái kéo"],["🔑","Chìa khóa"]]),
 ("nature", "🌈", "Thiên nhiên", [
  ["☀️","Mặt trời"],["🌙","Mặt trăng"],["⭐","Ngôi sao"],["☁️","Đám mây"],["🌈","Cầu vồng"],["🌳","Cây xanh"],
  ["🌻","Hoa hướng dương"],["🌷","Hoa tulip"],["🌹","Hoa hồng"],["🌸","Hoa đào"],["🌊","Sóng biển"],["⛰️","Ngọn núi"],
  ["🍃","Chiếc lá"],["🌵","Cây xương rồng"],["🔥","Ngọn lửa"],["💧","Giọt nước"]]),
 ("weather", "🌤️", "Thời tiết", [
  ["☀️","Trời nắng"],["☁️","Trời nhiều mây"],["🌧️","Trời mưa"],["⛈️","Mưa giông"],["❄️","Tuyết rơi"],
  ["🌬️","Gió thổi"],["🌫️","Sương mù"],["🌸","Mùa xuân"],["🏖️","Mùa hè"],["🍂","Mùa thu"],["⛄","Mùa đông"]]),
 ("ocean", "🐬", "Đại dương", [
  ["🐬","Cá heo"],["🐋","Cá voi"],["🦈","Cá mập"],["🐙","Bạch tuộc"],["🦑","Con mực"],["🦀","Con cua"],
  ["🦞","Tôm hùm"],["🦐","Con tôm"],["🪼","Con sứa"],["🐠","Cá nhiệt đới"],["🐡","Cá nóc"],["🐟","Con cá"],
  ["🦭","Hải cẩu"],["🦦","Rái cá"],["🐢","Rùa biển"],["🪸","San hô"],["🦪","Con hàu"],["🐚","Vỏ ốc"]]),
 ("birds", "🦜", "Các loài chim", [
  ["🐦","Chim sẻ"],["🕊️","Chim bồ câu"],["🦅","Đại bàng"],["🦉","Chim cú"],["🦜","Con vẹt"],["🦚","Chim công"],
  ["🦢","Thiên nga"],["🦩","Hồng hạc"],["🪿","Con ngỗng"],["🦃","Gà tây"],["🐧","Chim cánh cụt"],["🐦‍⬛","Chim quạ"]]),
 ("insects", "🦋", "Côn trùng", [
  ["🐝","Con ong"],["🦋","Con bướm"],["🐜","Con kiến"],["🐞","Bọ rùa"],["🦗","Con dế"],["🦟","Con muỗi"],
  ["🪰","Con ruồi"],["🐛","Con sâu"],["🪲","Bọ cánh cứng"],["🕷️","Con nhện"],["🐌","Ốc sên"],["🪱","Giun đất"]]),
 ("food", "🍚", "Món ăn", [
  ["🍚","Cơm"],["🍜","Phở"],["🍲","Canh"],["🥣","Cháo"],["🥖","Bánh mì"],["🥚","Quả trứng"],["🥛","Sữa"],
  ["🧀","Phô mai"],["🍙","Cơm nắm"],["🍝","Mì"],["🥟","Bánh bao"],["🍮","Bánh flan"],["🍪","Bánh quy"],
  ["🍦","Kem"],["🍯","Mật ong"],["🍵","Trà"]]),
 ("actions", "👏", "Bé làm gì?", [
  ["👋","Vẫy tay"],["👏","Vỗ tay"],["🚶","Đi bộ"],["🏃","Chạy"],["💃","Nhảy múa"],["😴","Đi ngủ"],["🛁","Tắm"],
  ["📖","Đọc sách"],["😊","Mỉm cười"],["😭","Khóc"],["🤗","Ôm"],["🏊","Bơi"],["🚴","Đạp xe"],["🎨","Vẽ tranh"],["🎤","Hát"]]),
 ("clothes", "👕", "Quần áo", [
  ["👕","Áo thun"],["👖","Quần dài"],["🩳","Quần ngắn"],["👗","Váy"],["🧥","Áo khoác"],["🧦","Đôi tất"],
  ["👟","Đôi giày"],["🩴","Đôi dép"],["🧢","Mũ lưỡi trai"],["🧣","Khăn quàng"],["🧤","Găng tay"],["👓","Kính mắt"],["👒","Mũ rộng vành"]]),
 ("music", "🥁", "Nhạc cụ", [
  ["🥁","Cái trống"],["🎹","Đàn piano"],["🎸","Đàn ghi ta"],["🎻","Đàn vi ô lông"],["🎺","Kèn trumpet"],
  ["🪈","Cây sáo"],["🪇","Lục lạc"],["🔔","Cái chuông"],["🪗","Đàn xếp"],["🎷","Kèn saxophone"]]),
 ("feelings", "😊", "Cảm xúc", [
  ["😊","Vui vẻ"],["😢","Buồn"],["😠","Tức giận"],["😨","Sợ hãi"],["😲","Ngạc nhiên"],["😴","Buồn ngủ"],["🤒","Bị ốm"],["🥰","Yêu thương"]]),
]

def number_name(n):
    a = ['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín']
    if n < 10: return a[n].capitalize()
    if n == 100: return 'Một trăm'
    d, r = divmod(n, 10)
    s = 'Mười' if d == 1 else a[d].capitalize() + ' mươi'
    if r:
        s += ' ' + ('lăm' if r == 5 else 'mốt' if (r == 1 and d > 1) else a[r])
    return s

NUMBERS = [[str(n), number_name(n)] for n in range(101)]

# chữ, âm đọc (theo SGK lớp 1), từ ví dụ, emoji ví dụ
LETTERS = [
 ["A","a","Cái áo","👕"],["Ă","á","Ăn cơm","🍚"],["Â","ớ","Cái ấm","🫖"],["B","bờ","Con bò","🐄"],
 ["C","cờ","Con cá","🐟"],["D","dờ","Con dê","🐐"],["Đ","đờ","Bóng đèn","💡"],["E","e","Em bé","👶"],
 ["Ê","ê","Con ếch","🐸"],["G","gờ","Con gà","🐔"],["H","hờ","Bông hoa","🌸"],["I","i","Cái ví","👛"],
 ["K","ca","Cái kéo","✂️"],["L","lờ","Chiếc lá","🍃"],["M","mờ","Con mèo","🐱"],["N","nờ","Cây nấm","🍄"],
 ["O","o","Con ong","🐝"],["Ô","ô","Cái ô","☂️"],["Ơ","ơ","Lá cờ","🚩"],["P","pờ","Cục pin","🔋"],
 ["Q","quờ","Quả táo","🍎"],["R","rờ","Con rùa","🐢"],["S","sờ","Ngôi sao","⭐"],["T","tờ","Tàu hỏa","🚂"],
 ["U","u","Đôi ủng","👢"],["Ư","ư","Sư tử","🦁"],["V","vờ","Con voi","🐘"],["X","xờ","Xe đạp","🚲"],["Y","i dài","Y tá","🧑‍⚕️"],
]

CALLS = {"Con chó":"Gâu gâu! Gâu gâu!","Con mèo":"Meo meo! Meo meo!","Con bò":"Ò ò! Ò ò!","Con trâu":"Nghé ọ!",
 "Con gà trống":"Ò ó o! Ò ó o!","Con gà mái":"Cục ta cục tác!","Gà con":"Chiếp chiếp!","Con vịt":"Cạp cạp!",
 "Con lợn":"Ụt ịt! Ụt ịt!","Con cừu":"Be be!","Con dê":"Be be! Be be!","Con ngựa":"Hí hí!","Con chuột":"Chít chít!",
 "Con voi":"Pào pào!","Sư tử":"Gừ gừ! Gào!","Con hổ":"Gừ gừ!","Con khỉ":"Khẹc khẹc!","Con ếch":"Ộp ộp! Ộp ộp!",
 "Chó sói":"A hú!","Chim cú":"Hú hú!","Con vẹt":"Xin chào! Xin chào!","Chim sẻ":"Chíp chíp!","Con ong":"Vo ve! Vo ve!",
 "Con ngỗng":"Quác quác!","Con dế":"Ri ri! Ri ri!","Con muỗi":"Vo vo!","Ô tô":"Bim bim!","Xe buýt":"Bim bim!",
 "Xe cảnh sát":"Ò e ò e!","Xe cứu thương":"Ò e ò e!","Xe cứu hỏa":"Ò e ò e!","Xe đạp":"Kính coong!",
 "Tàu hỏa":"Tu tu! Xình xịch!","Đầu máy hơi nước":"Tu tu! Xình xịch!","Tàu Shinkansen":"Vù vù!","Tàu cao tốc":"Vù vù!",
 "Máy bay":"Ù ù!","Cái trống":"Tùng tùng tùng!","Cái chuông":"Kính coong!","Xe máy":"Bin bin!"}

# Truyện: icon, tên, trang [emoji cảnh, lời]
STORIES = [
 ["🐱","Mèo con đi chơi",[["🐱","Mèo con thức dậy. Meo meo!"],["🌷","Mèo con ngắm bông hoa xinh."],["🐶","Mèo con gặp bạn chó. Gâu gâu, chào mèo!"],["🦋","Hai bạn cùng chạy theo chú bướm."],["🏠","Chiều rồi, mèo con về nhà."]]],
 ["🐥","Gà con tìm mẹ",[["🐥","Gà con kêu chiếp chiếp."],["🌳","Gà con đi qua cây xanh."],["🦆","Gà con hỏi bạn vịt: mẹ tớ đâu?"],["🐔","A! Mẹ gà đây rồi. Cục ta cục tác!"],["💛","Gà con vui bên mẹ."]]],
 ["🚗","Chiếc xe màu đỏ",[["🚗","Đây là chiếc ô tô màu đỏ."],["🚦","Đèn đỏ. Xe dừng lại."],["🟢","Đèn xanh. Xe đi nào!"],["🏠","Xe đã về đến nhà."]]],
 ["🍎","Một ngày trong vườn",[["🍎","Nam thấy một quả táo đỏ."],["🍌","Nam thấy quả chuối vàng."],["🍓","Nam thấy quả dâu xinh xinh."],["🧺","Nam cùng mẹ hái quả vào giỏ."]]],
 ["🪥","Nam đánh răng",[["🌅","Buổi sáng, Nam thức dậy."],["🪥","Nam cầm bàn chải, đánh răng thật kỹ."],["🦷","Răng trắng tinh, sạch bong."],["😁","Nam cười thật tươi. Hi hi!"]]],
 ["🐘","Voi con tắm",[["🐘","Voi con đi ra suối."],["💧","Voi con hút nước bằng cái vòi dài."],["🌈","Voi phun nước lên cao. Có cầu vồng kìa!"],["😊","Voi con tắm xong, mát quá!"]]],
 ["🚒","Xe cứu hỏa dũng cảm",[["🚒","Xe cứu hỏa màu đỏ. Ò e ò e!"],["🔥","Ở kia có đám cháy nhỏ."],["💧","Chú lính cứu hỏa phun nước. Xì xì!"],["👏","Lửa tắt rồi. Cảm ơn chú lính cứu hỏa!"]]],
 ["🌙","Chúc bé ngủ ngon",[["🌙","Trời tối rồi. Mặt trăng lên cao."],["⭐","Các ngôi sao lấp lánh."],["🧸","Nam ôm gấu bông lên giường."],["😴","Chúc bạn ngủ ngon nhé!"]]],
 ["🐢","Rùa và bạn ốc",[["🐢","Bạn rùa đi chậm chậm."],["🐌","Bạn ốc sên còn đi chậm hơn."],["🌧️","Trời mưa rồi! Hai bạn trốn vào nhà mình."],["☀️","Mưa tạnh, hai bạn lại đi chơi."]]],
 ["🚅","Đi tàu cùng bố",[["🚉","Nam và bố đến nhà ga."],["🎫","Bố mua hai vé tàu."],["🚅","Tàu đến rồi! Vù vù!"],["🌳","Nam ngồi nhìn cây xanh chạy qua cửa sổ."],["👋","Đến nơi rồi. Tạm biệt tàu nhé!"]]],
]

POEMS = [
 ["🚒","Xe đỏ đến giúp","Xe đỏ chạy bon bon\nCòi vang trên phố nhỏ\nChú lính mang vòi nước\nGiúp mọi nhà bình yên."],
 ["🧹","Bé giúp mẹ","Bé cất đôi dép nhỏ\nBé xếp gấu lên giường\nMẹ nhìn bé mỉm cười\nÔi bé ngoan dễ thương!"],
 ["🐾","Bạn chuột chũi","Chuột chũi đào hang nhỏ\nĐất mềm dưới bàn chân\nNgẩng đầu chào nắng mới\nRồi về nhà nghỉ ngơi."],
 ["🧸","Anh yêu em","Em bé đưa tay nhỏ\nAnh đưa chú gấu bông\nHai anh em cùng chơi\nCười vui bên cửa sổ."],
 ["🐤","Vịt vàng","Vịt vàng bên bờ ao\nCạp cạp gọi bạn nào\nHai chân chèo nhè nhẹ\nNước lăn tăn lao xao."],
 ["🚅","Tàu qua phố","Tàu điện qua nhà ga\nCửa mở đón ba mẹ\nBé ngồi nhìn qua kính\nCây xanh chạy lùi xa."],
 ["🐱","Mèo nhỏ","Mèo con nằm bên cửa\nMeo meo gọi bé chơi\nBé vuốt lưng thật nhẹ\nMèo lim dim ngủ rồi."],
 ["🌟","Sao nhỏ","Sao vàng trên trời cao\nBé nhìn qua cửa sổ\nTrăng cong như chiếc thuyền\nChúc bé ngủ thật ngoan."],
 ["🍎","Vườn quả","Táo đỏ trên cành cao\nChuối vàng bên giỏ nhỏ\nBé rửa tay thật sạch\nCùng mẹ ăn quả ngon."],
 ["🐓","Gà gọi nắng","Gà trống vươn cổ cao\nÒ ó o chào sáng\nGà con theo chân mẹ\nNhặt từng hạt thóc vàng."],
 ["🚌","Xe buýt của bé","Xe buýt đến bên đường\nBé cùng ba bước lên\nNgồi ngay ngắn bên cửa\nVẫy tay chào hàng cây."],
 ["🌧️","Mưa tí tách","Mưa rơi trên mái nhà\nTí tách bên cửa kính\nBé mang đôi ủng nhỏ\nCùng mẹ ngắm trời mưa."],
 ["🐘","Voi con","Voi con tai thật to\nVòi dài như ống nước\nVoi vẫy tai chào bé\nBước chậm qua đồng xanh."],
 ["🦋","Bướm bên hoa","Bướm vàng bay nhè nhẹ\nĐậu trên một bông hoa\nBé đứng nhìn thật khẽ\nBướm bay vào nắng xa."],
 ["🔢","Bé đếm","Một quả cam tròn tròn\nHai quả táo đỏ thắm\nBa bông hoa trong vườn\nBé đếm cùng ba mẹ."],
 ["🪥","Răng xinh","Sáng bé cầm bàn chải\nChải răng cùng mẹ nào\nRăng sạch và miệng thơm\nBé cười như nắng mới."],
 ["🌈","Cầu vồng","Mưa vừa ngừng ngoài sân\nCầu vồng lên rực rỡ\nBé chỉ tay lên trời\nCùng mẹ gọi tên màu."],
 ["🚜","Máy kéo nhỏ","Máy kéo chạy ngoài đồng\nĐất tơi cho cây lớn\nBé đứng xa nhìn nhé\nCác chú làm việc vui."],
 ["🧸","Anh nhường em","Em còn bé xíu\nAnh đưa gấu bông\nHai anh em cười\nMẹ vui trong lòng."],
 ["🐱","Mèo nhỏ chăm học","Mèo mở sách ra\nNhìn hình con cá\nMeo meo đọc nhé\nNgày nào cũng vui."],
 ["🐭","Chuột chũi làm vườn","Chuột đào đất mềm\nGieo hạt bên thềm\nMưa rơi tí tách\nMầm xanh lớn thêm."],
 ["🚒","Chú lính cứu hỏa","Xe đỏ lên đường\nChú mang vòi nước\nBé đứng từ xa\nVẫy tay chào chú."],
 ["🚅","Tàu về nhà ga","Tàu qua hàng cây\nTàu về sân ga\nBé cùng mẹ đợi\nRồi mình về nhà."],
 ["🐰","Thỏ biết cảm ơn","Bạn cho củ cà rốt\nThỏ nói cảm ơn\nHai bạn cùng ăn\nVui ơi là vui."],
]

# Câu nói chung của bé Nam
LINES = {
 "hello": "Chào bạn nhỏ! Mình là Nam. Hôm nay mình cùng học và chơi nhé!",
 "good1": "Đúng rồi! Bạn giỏi quá!", "good2": "Hoan hô! Tuyệt vời!", "good3": "Giỏi lắm! Bạn đúng rồi!",
 "try1": "Chưa đúng rồi. Bạn thử lại nhé!", "try2": "Gần đúng rồi! Thử lại nào!",
 "which_call": "Con gì kêu thế nhỉ?", "count_q": "Bạn đếm xem có bao nhiêu nhé!",
 "memory": "Bạn hãy lật hai thẻ giống nhau nhé!", "memory_done": "Hoan hô! Bạn tìm hết rồi!",
 "balloon_done": "Bạn nổ hết bóng rồi! Giỏi quá!", "draw": "Bạn vẽ gì thế? Đẹp quá!",
 "rest": "Mình nghỉ một chút nhé. Bạn nhìn ra xa cho mắt nghỉ ngơi nào!", "bye": "Hẹn gặp lại bạn nhé!",
 "sticker": "Bạn được một hình dán mới! Hoan hô!", "story_end": "Hết truyện rồi. Bạn thích không?",
 "pick_letter": "Đây là chữ", "find": "Bạn hãy tìm...", "count_tap": "Bạn chạm để đếm cùng mình nhé!",
}

GAMES_QUIZ = ["animals","colors","fruits","vehicles","numbers","shapes","rail","letters","ocean","body","vegetables","feelings"]
