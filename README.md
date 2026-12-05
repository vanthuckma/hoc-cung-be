# Học cùng bé

App học và chơi tiếng Việt cho bé 1–5 tuổi, đọc bằng **giọng bé trai tiếng Việt**. App chạy được khi không có mạng trên iPhone, iPad, máy tính bảng và máy tính. Không có quảng cáo.

**Mở app:** https://vanthuckma.github.io/hoc-cung-be/

## Có gì trong app

- 22 chủ đề với khoảng 350 hình, số 0–100, 29 chữ cái đọc theo âm như SGK lớp 1
- 10 truyện, 24 bài thơ, 10 video truyện kể bằng giọng bé trai
- 6 trò chơi: Tìm hình, Đoán tiếng kêu, Bé đếm, Lật thẻ, Bóng bay, Bé vẽ; thưởng sao và hình dán
- **Góc ba mẹ** (bấm ⚙️ rồi giữ nút 2 giây): tên và độ tuổi của bé, **tốc độ đọc Chậm/Vừa/Nhanh** (giữ nguyên cao độ giọng), âm lượng, hẹn giờ nghỉ mắt, kiểm tra bản mới
- **Soạn nội dung ngay trên iPhone** (Góc ba mẹ → ✏️ Soạn nội dung):
  - thêm, sửa, xóa chủ đề, hình và truyện
  - chụp ảnh đồ vật trong nhà và ghi âm giọng ba mẹ đọc
  - **ghi giọng ba mẹ cho hình có sẵn** (thay giọng đọc có sẵn), ẩn chủ đề, hình hoặc truyện có sẵn
  - xuất và nhập file sao lưu để chép sang máy khác

## Cài lên iPhone / iPad

1. Mở https://vanthuckma.github.io/hoc-cung-be/ bằng **Safari**.
2. Bấm nút **Chia sẻ** → **Thêm vào MH chính**.
3. Mở app một lần khi có mạng, chờ dòng “✅ Sẵn sàng học offline” ở cuối trang chủ (khoảng 13 MB). Sau đó bé dùng không cần mạng.

Nội dung ba mẹ tự soạn được lưu trong từng máy. Muốn dùng trên máy khác thì xuất file sao lưu rồi nhập vào máy đó.

## Cấu trúc thư mục

| Đường dẫn | Nội dung |
|---|---|
| `index.html`, `app.js`, `editor.js`, `style.css` | Giao diện app |
| `data.js` | Toàn bộ nội dung và bảng vị trí âm thanh (do `tools/build_site.py` tạo) |
| `audio/*.mp3` | Giọng bé trai ghi sẵn, mỗi chủ đề một file |
| `img/emoji.json` | Hình minh họa |
| `video/` | Video truyện |
| `sw.js`, `precache.js`, `manifest.json` | Phần giúp app chạy offline và cài lên màn hình chính |
| `tools/` | Mã dùng để tạo giọng đọc, video và đóng gói app. Muốn thêm nội dung có sẵn kèm giọng bé trai thì sửa `tools/content.py` rồi chạy lại các mã này |

## Ghi công

- Hình minh họa: [Twemoji](https://github.com/jdecked/twemoji) (CC-BY 4.0)
- Phông chữ: Baloo 2 (SIL OFL)
- Giọng đọc: tổng hợp từ mô hình VAIS-1000 (CC-BY 4.0) chạy bằng [Piper](https://github.com/rhasspy/piper), chỉnh thành giọng trẻ em
