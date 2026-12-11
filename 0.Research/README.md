# Nghiên cứu làm game web (11/12/2026)

Toàn bộ nghiên cứu trước khi làm game cho CrazyGames và Poki. Các file Markdown chép nguyên văn câu trả lời trong cuộc trò chuyện với Claude, kèm link nguồn ở cuối mỗi phần.

## Đọc theo thứ tự

| File | Nội dung |
|---|---|
| [00-nghien-cuu-truoc-khi-chon-game.md](00-nghien-cuu-truoc-khi-chon-game.md) | Các hướng đã cân nhắc trước khi chốt làm game web: nhu cầu con người, nỗi lo bị AI thay thế, làm web, nỗi đau người dùng chịu trả tiền |
| [01-dang-game-len-crazygames-poki.md](01-dang-game-len-crazygames-poki.md) | Cách đưa game lên CrazyGames và Poki, quy trình duyệt, chia doanh thu |
| [02-thu-nhap-game-tren-crazygames.md](02-thu-nhap-game-tren-crazygames.md) | Một game kiếm được bao nhiêu: số liệu trung bình, Rob a Garden, Chest Captain, tiền nhận về hay phải chia |
| [03-muc-tieu-2-thang.md](03-muc-tieu-2-thang.md) | Mục tiêu 1–2 tháng: mỗi tháng làm bao nhiêu game, kỳ vọng thu nhập |
| [04-nhan-khau-hoc-nguoi-choi.md](04-nhan-khau-hoc-nguoi-choi.md) | Người chơi game web là ai, chơi bằng thiết bị gì, chơi thế nào, khác game mobile ra sao |
| [05-phan-tich-kho-game-crazygames.md](05-phan-tich-kho-game-crazygames.md) | Thể loại, đồ họa, màu ảnh bìa của 885 game trên CrazyGames |
| [06-3-y-tuong-game.md](06-3-y-tuong-game.md) | 3 ý tưởng game: Museum Dash, Pack Rip Shop, Catapult Chaos |

## Trang báo cáo có biểu đồ

https://claude.ai/artifact/Ux1g8MDbh8uuPtq2Jd1G2F (mở được ở bất kỳ máy nào khi đăng nhập cùng tài khoản claude.ai)

## Dữ liệu

- `data/games.json`: 885 game CrazyGames lấy từ AppBrain Game Stats, kèm số đo màu ảnh bìa. Trường `meta` chứa code đã dùng để tạo ra nó.
- `data/cg_games.csv`: cùng dữ liệu dạng CSV thô. Tên dải màu trong file này đặt theo cách cũ, sai lệch so với hue thật; dùng `games.json` cho đúng.
- `data/cg_tags.csv`: 201 thẻ của CrazyGames và số game gắn mỗi thẻ trên toàn trang.
- `scripts/`: code đo màu ảnh bìa (`color.js`) và xuất dữ liệu (`export.js`), chạy trong trình duyệt trên gamestats.appbrain.com; `build.py` dựng `games.json`.
- `images/`: ảnh chụp trang Hot Games của CrazyGames ngày 11/12/2026, để tham khảo phong cách ảnh bìa.

Số lượt chơi mỗi ngày là con số AppBrain ước tính, không phải số chính thức của CrazyGames.
