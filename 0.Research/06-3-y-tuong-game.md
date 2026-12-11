# 3 ý tưởng game

_Nghiên cứu cùng Claude, ngày 11/12/2026. Nội dung chép nguyên văn từ cuộc trò chuyện._

> **Câu hỏi:** dựa vào nhân khẩu học và phân tích game thành công, hãy lên 3 ý tưởng game cho tôi

Dưới đây là 3 ý tưởng. Mỗi ý tưởng ghép một vòng lặp đã có game thành công chứng minh với một điểm khác biệt riêng, và đều làm được bằng three.js với hình dựng hoàn toàn bằng code. Tên game là tên tạm, cần kiểm tra trùng trên CrazyGames trước khi dùng.

Mốc so sánh: một game mới trên CrazyGames trung bình đạt khoảng **6,1K lượt chơi/ngày**.

## 1. Museum Dash: trộm đồ cổ rồi chạy

**Mô tả:** Lẻn vào bảo tàng ban đêm, chất đồ cổ thành chồng cao trên lưng rồi chạy ra xe trước khi bị bảo vệ bắt. Đồ mang về được trưng trong "bảo tàng bí mật" của mình để kiếm tiền thụ động.

- **Vì sao hợp:**
  - Running và Escape là hai thẻ có lượt chơi mỗi game cao nhất ở game mới: Running khoảng 23K lượt/ngày mỗi game, Escape khoảng 18K, gấp 3–4 lần mức trung bình.
  - Steal Eggs (137K lượt/ngày) và Rob a Garden (90K) cho thấy vòng "trộm, chạy, nâng cấp" đang rất ăn khách.
  - Người chơi 12–25 tuổi thích kiểu nghịch ngợm, hồi hộp, mỗi lượt chỉ 30–60 giây.
- **Vòng lặp:** vào phòng, nhặt đồ theo độ hiếm (bình gốm, xác ướp, bộ xương khủng long, viên kim cương). Né tia laser và bảo vệ để về tới xe. Bán đồ hoặc trưng bày. Nâng cấp tốc độ, sức mang và đồ nghề như giày, nam châm, bom khói. Mở thêm tầng mới.
- **Điểm khác biệt:** chồng đồ trên lưng lắc lư theo vật lý. Càng tham thì càng dễ đổ, tạo ra những khoảnh khắc buồn cười đúng chất meme.
- **Đồ họa:** 3D low-poly, camera chéo từ trên xuống. Các phòng là module lắp ghép nên sinh tự động được.
- **Ảnh bìa:** nhân vật há miệng chạy, ôm chồng đồ cổ cao ngất, bảo vệ đuổi sau lưng, tia laser đỏ trên nền xanh.
- **Quảng cáo có thưởng:** nhân đôi tiền cuối lượt, hồi sinh khi bị bắt, mở rương đồ huyền thoại.
- **Rủi ro:**
  - Thể loại này đang bị nhiều người làm theo, nên phải ra sớm.
  - Lượt chơi trung bình cao chủ yếu do 2 game hit kéo lên.

## 2. Pack Rip Shop: mở cửa hàng thẻ bài sưu tầm

**Mô tả:** Bóc gói thẻ, săn thẻ hiếm có hiệu ứng ánh kim (hologram), bày bán cho khách, và nâng cấp từ một quầy nhỏ thành siêu thị thẻ bài.

- **Vì sao hợp:**
  - Thẻ Business đạt khoảng 9,9K lượt/ngày mỗi game, Collect khoảng 9,5K, cả hai đều trên trung bình.
  - Game mới đứng số 1 hiện nay là Bid Boss (170K lượt/ngày), một game kinh doanh 2D.
  - Sưu tầm thẻ và độ hiếm rất hợp tuổi 12–25, lại gắn với văn hóa xem mở gói trên YouTube.
  - Nhịp chơi chậm nên hợp với 90% người chơi vừa chơi vừa xem video.
- **Vòng lặp:** mua gói rồi bóc, khoảnh khắc lật thẻ hiếm phát sáng. Giữ thẻ vào bộ sưu tập hoặc đặt giá bán. Khách vào mua, có khách mặc cả. Tiền dùng để mở loại gói mới, thêm kệ, thuê nhân viên bán tự động.
- **Điểm khác biệt:**
  - Hiệu ứng thẻ ánh kim viết bằng shader, đúng thế mạnh lập trình của bạn.
  - Bộ thẻ tự sinh bằng code (sinh vật, chỉ số, khung theo độ hiếm), không cần họa sĩ.
  - Có bảng xếp hạng theo giá trị bộ sưu tập.
- **Đồ họa:** 2D hoặc 2.5D, cửa hàng nhìn từ trên xuống. Nhẹ, chạy tốt trên Chromebook.
- **Quảng cáo có thưởng:** gói thẻ miễn phí, nhân đôi doanh thu trong 2 phút, tăng tỉ lệ ra thẻ hiếm.
- **Rủi ro:**
  - Game kinh doanh sống nhờ cân bằng kinh tế, nên tốn công tinh chỉnh con số hơn.
  - Gói thẻ chỉ mua bằng tiền trong game, không bán bằng tiền thật, để hợp chuẩn PEGI 12.

## 3. Catapult Chaos: bắn sập cả thành phố

**Mô tả:** Dùng máy bắn đá phóng tảng đá, con bò, xe tải vào một thành phố dựng bằng khối hộp. Mỗi khối bị phá ra tiền. Nâng cấp máy bắn để phá được công trình lớn hơn.

- **Vì sao hợp:**
  - Thể loại phá hủy có nhiều hit mới: Destroy Stickman City 45K lượt/ngày, God Mode City Destroyer 35K, City Chaos Sandbox 19K.
  - Ultimate Plane Upgrade (92K lượt/ngày) cho thấy vòng "nâng cấp rồi phóng" đang ăn khách.
  - Điều khiển chỉ một nút nên chơi tốt cả bằng chuột lẫn chạm. Mỗi phát bắn 15–20 giây, đã tay, rất hợp người vừa chơi vừa xem YouTube.
- **Vòng lặp:** kéo căng, thả, vật bay vào nhà làm khối vỡ tung tóe. Nhận tiền theo số khối bị phá. Nâng cấp lực bắn, độ nặng của đạn, đạn đặc biệt (nổ, chia chùm). Mở khu mới: làng, thành phố, tượng đài, mặt trăng.
- **Điểm khác biệt:** đa số game phá hủy hiện nay là sandbox không có tiến trình, còn game "nâng cấp rồi phóng" thì không có gì để phá. Game này ghép cả hai.
- **Ảnh bìa:** con bò khổng lồ lao vào tòa nhà đang nổ tung, kèm dòng "Lv.1 → Lv.999".
- **Quảng cáo có thưởng:** một phát đạn siêu cấp, nhân ba tiền, thêm lượt bắn.
- **Rủi ro:**
  - Vật lý nhiều mảnh vỡ dễ bị giật trên máy yếu (13% người chơi dùng máy từ 4 lõi CPU trở xuống), cần giới hạn số mảnh vỡ.
  - Thể loại phá hủy khá đông: 42 game mới, trung bình chỉ khoảng 5,2K lượt/ngày mỗi game.

## So sánh

| | Lượt chơi/ngày mỗi game mới (theo thẻ) | Độ khó làm | Rủi ro chính |
|---|---|---|---|
| 1. Trộm bảo tàng | Running ~23K, Escape ~18K | Thấp | Bị nhiều người làm theo |
| 2. Cửa hàng thẻ bài | Business ~9,9K, Collect ~9,5K | Trung bình (nhiều giao diện, phải cân bằng kinh tế) | Tinh chỉnh con số tốn công |
| 3. Máy bắn đá | Building ~7,8K, Destroy ~5,2K | Trung bình (vật lý) | Hiệu năng, cạnh tranh đông |

**Nên làm ý tưởng 1 trước.** Đây là loại có lượt chơi mỗi game cao nhất, gần với Rob a Garden mà bạn đã chơi và biết cách làm, nên có bản đầu trong khoảng 1 tuần là khả thi. Sau đó làm ý tưởng 3 vì dùng lại được kỹ năng three.js và vật lý, rồi mới đến ý tưởng 2.

Cả 3 ý tưởng đều theo chung mấy nguyên tắc:
- Màn ngang 16:9, chơi được bằng cả chuột và chạm.
- Vào chơi ngay trong vài giây, không có màn hướng dẫn riêng.
- Viết bằng tiếng Anh, kiếm tiền bằng quảng cáo có thưởng.
- Gắn ByteBrew để xem người chơi bỏ ở đâu, và cập nhật 1–2 ngày một lần trong 21 ngày Basic Launch.
