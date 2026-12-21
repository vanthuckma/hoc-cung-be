# Học cùng bé

Ứng dụng PWA tiếng Việt dành cho trẻ 2–6 tuổi và người chăm sóc. Mỗi ngày app gợi ý một hành trình ngắn gồm **xem hình – nghe truyện – chơi – vận động ngoài màn hình**. Không quảng cáo, không tài khoản, không gửi dữ liệu của trẻ lên máy chủ.

**Bản đang phát hành:** https://vanthuckma.github.io/hoc-cung-be/

## Nội dung và tính năng

- 28 chủ đề, gần 380 thẻ không trùng lặp (có Nghề nghiệp và Vũ trụ); số 0–100; 29 chữ cái; kiến thức ngắn về động vật, xe cộ và an toàn.
- 27 truyện, hơn 50 bài thơ/ca dao/đồng dao và 10 video có câu hỏi sau khi xem.
- 6 trò chơi, bé vẽ, sao thưởng và sổ hình dán.
- Lộ trình hằng ngày tự điều chỉnh theo 3 nhóm tuổi; hoạt động thật cùng ba mẹ.
- Lưu hình yêu thích và ôn lại; tiến độ 7 ngày không gây áp lực “giữ chuỗi”.
- Góc ba mẹ có khóa giữ 2 giây, hẹn giờ nghỉ mắt, tốc độ đọc, âm lượng và quản lý dữ liệu.
- Ba mẹ có thể thêm ảnh, chủ đề, truyện và ghi giọng của mình ngay trên thiết bị.
- Từ 3.4: ôn tập thông minh, báo cáo tuần cho ba mẹ, tập tô theo nét mẫu và nhiều hồ sơ bé trên một máy.
- Cài như ứng dụng và học offline; dữ liệu cá nhân chỉ lưu trong máy.

## Chạy trên máy tính

Không mở trực tiếp `index.html`, vì Service Worker chỉ hoạt động qua HTTP/HTTPS.

```bash
npm start
```

Sau đó mở `http://localhost:8080`. Dự án không cần cài thư viện npm.

Kiểm tra trước khi phát hành:

```bash
npm test
```

## Cài trên iPhone / iPad

1. Mở địa chỉ website bằng **Safari** khi đang có mạng.
2. Chọn **Chia sẻ → Thêm vào MH chính**.
3. Mở ứng dụng và đợi cuối trang chủ hiện **Sẵn sàng học offline**.
4. Video được tải riêng; vào **Góc ba mẹ → Tải lại video offline** nếu cần.

## Cập nhật app

Sửa app trong thư mục này rồi nhấp đúp `update.bat` (hoặc `AppBaby\update.bat`), nhập nội dung cập nhật và gõ `y`. Script tự tăng phiên bản, chạy `npm test`, rồi đẩy lên `main` và `gh-pages`. Dùng `update.bat minor` khi có tính năng mới.

## Phát hành bằng GitHub Pages

```bash
git add .
git commit -m "Hoan thien hanh trinh Hoc cung be"
git push origin main
```

Trong GitHub chọn **Settings → Pages → Deploy from a branch → main / (root)**. Mỗi lần phát hành, đổi `VERSION` trong `precache.js` và tham số `?v=` trong `sw.js` thành cùng một giá trị, đổi `version` trong `package.json` và `APP_VERSION` trong `app.js`. `npm test` sẽ báo lỗi nếu các giá trị này lệch nhau hoặc file mới chưa có trong gói offline.

## Cấu trúc

| Đường dẫn | Vai trò |
|---|---|
| `index.html`, `style.css`, `app.js` | Giao diện, hành trình học và trò chơi |
| `data.js`, `editor.js` | Nội dung đóng gói và trình soạn của phụ huynh |
| `content-expansion.js` | Học liệu mở rộng 2–6 tuổi và dữ liệu kiểm định |
| `progress.js` | Ôn tập thông minh và báo cáo tuần |
| `legacy-order.js` | Thứ tự hình của bản 3.4, dùng để chuyển tiến độ cũ sang nội dung đã dọn trùng |
| `trace.js` | Nét mẫu chữ cái, chữ số và tập tô có hướng dẫn |
| `audio/`, `img/`, `video/`, `font/` | Học liệu local |
| `manifest.json`, `sw.js`, `precache.js` | Cài PWA và sử dụng offline |
| `tools/` | Công cụ tạo học liệu |
| `tests/` | Kiểm tra cấu trúc dữ liệu và file phát hành |

Quy tắc kiểm định và các hạng mục cần duyệt trước phát hành nằm trong `CONTENT_REVIEW.md`.

## Nguyên tắc nội dung

- Trẻ 1–2 tuổi cần người lớn đồng hành; app không thay thế giao tiếp, vận động và chơi thật.
- Buổi học ngắn 5–12 phút tùy tuổi; dừng khi trẻ mệt hoặc mất hứng thú.
- Hình, âm và câu chữ mới cần được người biên tập tiếng Việt kiểm tra trước khi phát hành.
- Không thêm quảng cáo hành vi, theo dõi trẻ hoặc liên kết ra ngoài khu vực dành cho trẻ.

## Ghi công

- Hình minh họa: Twemoji (CC-BY 4.0)
- Phông chữ: Baloo 2 (SIL OFL)
- Giọng đọc: mô hình VAIS-1000 (CC-BY 4.0), tổng hợp bằng Piper

## v3.2 - Vườn chữ và số
Mở trang chủ hoặc mục Học để vào Vườn chữ & số. Có 29 chữ cái, số theo độ tuổi, tập tô tự do (không chấm nét), 12 tiếng minh họa, đếm đến 10 và câu hỏi nghe chọn. Video được đưa vào cache phiên bản; lần đầu cần mạng. Giọng mới phụ thuộc TTS thiết bị. Chưa kiểm thử Safari/iPhone thật, chưa bổ sung video hoặc bản thu mới. Chạy npm test và npm start trước khi cập nhật GitHub. Sao lưu tiến độ trước khi xóa dữ liệu trình duyệt.

## v3.3 – Cả nhà cùng khám phá
20 bài tương tác mới, mỗi bài có kiến thức, câu hỏi 3 lựa chọn và hoạt động cùng phụ huynh. Dùng hình có sẵn hoặc emoji và TTS thiết bị. Chưa kiểm thử iPhone.
