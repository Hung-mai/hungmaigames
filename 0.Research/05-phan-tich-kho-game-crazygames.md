# Phân tích kho game CrazyGames: thể loại, đồ họa, màu sắc

_Nghiên cứu cùng Claude, ngày 11/12/2026. Nội dung chép nguyên văn từ cuộc trò chuyện._

> **Câu hỏi:** hãy nghiên cứu toàn bộ game trên trang web cho tôi, thể loại, đồ họa, màu sắc

Mình đã làm xong báo cáo dạng trang có biểu đồ: [Nghiên cứu game trên CrazyGames: thể loại, đồ họa, màu sắc](https://claude.ai/artifact/Ux1g8MDbh8uuPtq2Jd1G2F). Dữ liệu gồm 885 game lấy từ AppBrain Game Stats (các danh sách phổ biến, mới và đang lên), cộng số game theo từng thẻ trên toàn trang CrazyGames, chụp ngày 11/12/2026. "Game mới" ở đây là game ra mắt trong 120 ngày gần nhất, có 324 game.

**Thể loại**
- **Toàn trang:** các thẻ có nhiều game nhất là Collect (690), Battle (628), Idle (603), Logic (552), Incremental (549).
- **Game mới:** lượt chơi dồn vào Collect, Arcade, Simulation, Idle, Incremental, tức là vòng lặp "thu thập rồi nâng cấp".
- **Ngách ít game mà nhiều lượt chơi:** Running chỉ có 10 game nhưng khoảng 232K lượt/ngày, Escape có 11 game với khoảng 201K lượt/ngày. Lưu ý con số này chủ yếu do Steal Eggs và Rob a Garden kéo lên.

**Đồ họa**
- **2D hay 3D:**
  - Toàn trang có 1.738 game gắn thẻ 3D và 1.312 game gắn thẻ 2D.
  - Ở game mới, 3D chiếm 51% số game nhưng giành 57% lượt chơi mỗi ngày. Trung bình 6,8K lượt/ngày mỗi game 3D, so với 5,6K của game 2D.
  - 3D nhỉnh hơn nhưng không áp đảo. Game đứng đầu hiện nay, Bid Boss, là game 2D.
- **Công cụ:** khoảng 3/4 game mới làm bằng HTML5 (three.js, Phaser…), nên công cụ bạn quen dùng là đúng hướng.
- **Ảnh bìa game đang hot:**
  - Tranh minh họa hoạt hình 3D bóng bẩy, nhiều ảnh trông như vẽ bằng AI.
  - Tên game chữ to, viền dày.
  - Một nhân vật cận cảnh với biểu cảm phóng đại.
  - Thể hiện lên cấp kiểu "Lv.1 → Lv.999" hoặc cảnh cháy nổ, phá phách.

**Màu sắc ảnh bìa**
- 74% ảnh bìa là ảnh sáng.
- Màu chủ đạo: xanh lơ 26%, đỏ 24%, cam 19%, xanh dương 12%. Xanh lá và tím gần như không có, nên công thức phổ biến là "đỏ cam + xanh trời".
- **Phát hiện quan trọng:** game hot và game ế có màu gần như giống hệt nhau (độ bão hòa 55% so với 54%, độ sáng 64% so với 66%).
- Vì vậy màu chỉ là điều kiện tối thiểu. Thứ tạo khác biệt là chủ thể và lời hứa trên ảnh bìa, rồi đến vòng lặp chơi.

**Lưu ý khi đọc số liệu**
- Lượt chơi mỗi ngày là con số AppBrain ước tính, không phải số chính thức của CrazyGames.
- 885 game là mẫu chứ không phải toàn bộ khoảng 4.900 game trên trang.
- Màu được đo trên ảnh bìa, không phải hình trong game. Dải đỏ và cam có lẫn cả màu da và gỗ.

Trang hiện chỉ mình bạn xem được. Nếu bạn chia sẻ, ai mở được trang cũng tải được hai file dữ liệu đính kèm.

---

## Dữ liệu đi kèm

- Trang báo cáo có biểu đồ (cần đăng nhập claude.ai): https://claude.ai/artifact/Ux1g8MDbh8uuPtq2Jd1G2F
- `data/games.json`: 885 game (tên, thể loại, 2D/3D, engine, ngày ra mắt, lượt chơi, lượt chơi/ngày, thẻ, số đo màu ảnh bìa, bảng 4 màu). Trường `meta` chứa code đã dùng.
- `data/cg_games.csv`: cùng dữ liệu dạng CSV thô (tên dải màu theo cách đặt cũ; `games.json` mới là bản đúng).
- `data/cg_tags.csv`: 201 thẻ của CrazyGames và số game gắn mỗi thẻ (toàn trang).
- `scripts/`: code đo màu ảnh bìa và xuất dữ liệu (chạy trong trình duyệt trên gamestats.appbrain.com), và `build.py` dựng `games.json`.
- `images/`: ảnh chụp trang Hot Games của CrazyGames ngày 11/12/2026.
