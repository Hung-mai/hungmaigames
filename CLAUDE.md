# HungMaiGame

Thư mục làm game web HTML5 để đăng lên CrazyGames, sau đó là Poki.

## Người làm

- Chuyên gia lập trình game và web. Chuyển sang tự làm game vì nhận code thuê ngày càng khó cạnh tranh với AI.
- Trao đổi bằng tiếng Việt. Game làm bằng tiếng Anh, nhắm người chơi Mỹ và Anh vì giá quảng cáo ở đó cao nhất.

## Mục tiêu và cách làm

- Khoảng 2 game mỗi tháng, trong 1–2 tháng, bắt đầu từ 12/2026.
- Lấy vòng lặp chơi đã có game thành công chứng minh, thêm một điểm khác biệt. Không làm lại y nguyên một game cụ thể.
- three.js cùng Claude Code, hình dựng bằng code, có bản chơi đầu tiên trong khoảng 1 tuần, sau đó cập nhật 1–2 ngày một lần dựa trên phễu ByteBrew.
- Kiếm tiền bằng quảng cáo có thưởng (nhân đôi phần thưởng, hồi sinh), không chặn người chơi.

## Yêu cầu của CrazyGames cần nhớ

- Màn ngang 16:9. Ưu tiên chuột và bàn phím, nhưng phải chơi được bằng chạm (khoảng 37% người chơi dùng điện thoại hoặc máy tính bảng).
- Bản build dưới 20MB, tải xong dưới 10 giây, vào chơi ngay, không có màn hướng dẫn riêng. Chạy được trên Chromebook yếu.
- Nội dung hợp PEGI 12.
- Basic Launch: chưa có SDK và quảng cáo, chạy tối thiểu 7 ngày và 500 lượt chơi, tối đa 21 ngày. Chấm theo thời gian chơi trung bình (tốt: từ 10 phút), tỷ lệ quay lại ngày hôm sau (tốt: 10–15%), tỷ lệ lượt chơi quá 1 phút (tốt: từ 80%) và tỷ lệ bấm vào ảnh bìa.
- Full Launch: bật SDK và quảng cáo.

## Thư mục

- `0.Research/`: toàn bộ nghiên cứu ngày 11/12/2026. Bắt đầu từ `0.Research/README.md`.
- Cả thư mục `HungMaiGame/` là một repo git.
- `1.Museum Dash/`: game đầu tiên. Ý tưởng nằm ở mục 1 của `0.Research/06-3-y-tuong-game.md`.
  - `GDD Museum Dash.xlsx`: bản thiết kế chi tiết (18 sheet). Đây là nguồn chính khi làm game.
  - `gdd-src/`: mô phỏng kinh tế và script tạo lại file GDD. Chạy `make.sh` sẽ ghi đè chỉnh sửa tay trong file xlsx.
  - `Museum Dash/`: code game (Vite + TypeScript + three.js). Toàn bộ asset 3D, icon, giao diện và ảnh bìa dựng bằng code, phong cách khối vuông kiểu Roblox. Quy tắc đồ họa và cách xem asset (`npm run dev`, mở `/gallery.html`) nằm ở `Museum Dash/ART.md`.
- `GDD Place perfect.xlsx`: GDD mẫu của game khác, chỉ để tham khảo cấu trúc. Không bắt buộc làm theo y hệt: phần nào game cần thì dùng, không cần thì bỏ (ví dụ bảng xếp hạng).
