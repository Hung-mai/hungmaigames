# -*- coding: utf-8 -*-
"""Nội dung thiết kế Museum Dash. Mọi bảng trong GDD lấy từ file này."""
import json, math

GAME = 'Museum Dash'

# ---------------- Tổng quan ----------------
OVERVIEW = [
    ('Tên game (tạm)', 'Museum Dash. Cần tra trùng tên trên CrazyGames và Poki trước khi chốt.'),
    ('Câu giới thiệu (EN, dùng trên trang game)', 'Sneak into museums at night, stack priceless loot on your back, and dash to the getaway van before the guards catch you!'),
    ('Câu giới thiệu (VN)', 'Lẻn vào bảo tàng ban đêm, chất đồ cổ thành chồng cao trên lưng rồi chạy ra xe trước khi bị bảo vệ tóm.'),
    ('Thể loại', 'Arcade chạy trốn + thu thập + nâng cấp (incremental). Thẻ CrazyGames dự kiến: Running, Escape, Collect, Incremental, 3D, Casual.'),
    ('Nền tảng', 'Web HTML5. Đăng CrazyGames trước, Poki sau. Chơi trên máy tính (chuột + bàn phím) và điện thoại/máy tính bảng (chạm). Màn ngang 16:9.'),
    ('Người chơi mục tiêu', '12–25 tuổi, chủ yếu Mỹ và Anh, chơi 11–20 phút mỗi lần, hay vừa chơi vừa xem YouTube hoặc nghe nhạc. Xem 0.Research/04-nhan-khau-hoc-nguoi-choi.md.'),
    ('Vì sao chọn game này', 'Running và Escape là hai thẻ có lượt chơi mỗi game cao nhất ở game mới (khoảng 23K và 18K lượt/ngày mỗi game, gấp 3–4 lần trung bình). Vòng "trộm, chạy, nâng cấp" đã được Steal Eggs và Rob a Garden chứng minh. Xem 0.Research/05 và 06.'),
    ('Điểm khác biệt (USP)', '1) Đồ trộm chồng lên lưng và lắc lư theo vật lý: càng tham càng dễ đổ, đồ dễ vỡ rơi là vỡ. 2) Mỗi bảo tàng một chủ đề và một món "huyền thoại" để khoe (sọ T-Rex, quan tài xác ướp, bồn cầu vàng, viên kim cương khổng lồ, lõi động cơ UFO). 3) Đồ trộm được trưng trong hang ổ riêng và sinh tiền cả khi offline.'),
    ('Vòng lặp 30 giây', 'Chạy vào phòng, nhặt đồ (đứng gần là tự nhặt), chồng lên lưng, né bảo vệ, chạy về xe, cất đồ, nghe tiếng "cha-ching".'),
    ('Vòng lặp 1 đêm (60–120 giây)', 'Mỗi đêm có đồng hồ. Trước bình minh phải đưa đủ giá trị đồ về xe để đạt mục tiêu (quota). Bị tóm hoặc trời sáng thì mất đồ đang ôm, giữ đồ đã cất.'),
    ('Vòng lặp 5–10 phút', 'Hết đêm thì lấy tiền nâng cấp (tốc độ, sức mang, thăng bằng…) rồi vào đêm tiếp theo. Mỗi bảo tàng có 10 đêm, đêm 10 là đêm "trùm" với món huyền thoại.'),
    ('Vòng lặp dài hạn', 'Mở 5 bảo tàng, sưu tầm đủ 60 món để nhận thưởng bộ sưu tập, trang trí hang ổ, mở trang phục. Sau đêm 50 là chế độ chơi vô tận (Endless Night) và các bảo tàng mới qua bản cập nhật.'),
    ('Thắng / thua', 'Không có thua hẳn: dù không đạt mục tiêu vẫn giữ tiền đồ đã cất để nâng cấp rồi thử lại. Đạt mục tiêu thì qua đêm, được 1–3 sao theo tỷ lệ giá trị so với mục tiêu.'),
    ('Phong cách hình ảnh', 'Khối vuông kiểu Roblox, mốc chất lượng ngang Rob a Garden: khối cạnh vát, bề mặt có vân (gỗ, gạch, đá, đinh nổi tự vẽ bằng shader), màu pastel tươi. Trời hoàng hôn tím hồng có mây khối, bóng đổ mềm. Cảnh dày chi tiết: biển tên khu, băng rôn, đèn rọi bệ, cây cảnh; đồ dưới sàn có đế màu độ hiếm và nhãn nổi tên đồ. Không dùng logo, avatar mặc định hay file texture của Roblox. Toàn bộ mô hình dựng bằng code trong three.js; quy tắc chi tiết ở Museum Dash/ART.md.'),
    ('Camera', 'Sau lưng nhân vật, hướng cố định (không xoay theo hướng chạy, giống các game Roblox kiểu Rob a Garden): cao khoảng 6,6 m, lùi 10,8 m, nhìn chúc khoảng 20°, fov 55. Bám theo vị trí, lùi xa thêm khi chồng đồ cao. Tường phía camera ẩn khi camera ở trong nhà. Không cho xoay camera để chơi bằng chạm vẫn dễ.'),
    ('Điều khiển máy tính', 'WASD hoặc phím mũi tên: di chuyển. Shift: chạy nhanh. Q: vứt món trên cùng. Phím 1–4: dùng đồ nghề. Esc: tạm dừng. Đứng gần đồ là tự nhặt, không cần bấm.'),
    ('Điều khiển cảm ứng', 'Joystick ảo bên trái (chạm ở đâu hiện ở đó). Bên phải: nút Chạy nhanh, nút Vứt đồ, 4 ô đồ nghề.'),
    ('Âm thanh', 'Nhạc nền jazz rón rén (bass + pizzicato), nhanh dần khi báo động cao. Tiếng "bụp" khi nhặt, "cha-ching" khi cất đồ, còi báo động, tiếng ngáy của bảo vệ ngủ gật, cao độ tăng dần theo combo.'),
    ('Kỹ thuật', 'three.js, mô hình khối sinh bằng code (mỗi mô hình gộp thành 1–3 lưới), instancing cho đồ vật. Bản build mục tiêu dưới 5 MB (tối đa 20 MB), tải xong dưới 3 giây (tối đa 10 giây), 60 FPS trên máy trung bình, 30 FPS trên Chromebook yếu. Có nút giảm chất lượng (tắt bóng đổ). Lưu tiến trình bằng localStorage, thêm lưu đám mây qua CrazyGames SDK khi Full Launch.'),
    ('Tiêu chí Basic Launch cần đạt', 'Tỷ lệ chơi quá 1 phút ≥ 80%. Thời gian chơi trung bình ≥ 10 phút. Tỷ lệ quay lại ngày hôm sau 10–15%. Ảnh bìa có tỷ lệ bấm tốt.'),
    ('Ảnh bìa (thumbnail)', 'Cảnh 3D dựng sẵn (trang gallery, tab Cover): kẻ trộm khối vuông giơ hai tay đỡ chồng đồ cao ngất sắp đổ (sọ T-Rex trên cùng) chạy về phía camera, 2 bảo vệ đuổi phía sau, nền là sảnh Dino Hall đủ tỷ lệ (tường xanh bạc hà, mái kính, cổng DINO CORRIDOR, T-Rex). Chữ MUSEUM DASH vàng, viền mực dày. Xuất đủ 3 cỡ CrazyGames 1920×1080, 800×1200, 800×800 vào Museum Dash/art/covers.'),
    ('Tham khảo vòng lặp', 'Steal Eggs, Rob a Garden (trộm, chạy, nâng cấp). Chỉ tham khảo vòng lặp; chủ đề, nhân vật, đồ vật và cơ chế chồng đồ là của riêng Museum Dash.'),
]

# ---------------- Gameplay chi tiết ----------------
GAMEPLAY = [
    ('Cấu trúc 1 đêm', 'Bắt đầu', 'Nhân vật xuất hiện cạnh xe tải ở cửa hàng hóa của bảo tàng. Màn hình hiện 1,5 giây: tên đêm, mục tiêu (quota) và thời gian. Sau đó điều khiển được ngay.'),
    ('Cấu trúc 1 đêm', 'Kết thúc', 'Đêm kết thúc khi: (a) hết giờ (trời sáng), (b) bị tóm, hoặc (c) người chơi bấm "Leave" khi đang đứng ở xe (chỉ hiện khi đã đạt mục tiêu). Đồ đã cất ở xe luôn được giữ. Đồ đang ôm trên lưng bị mất nếu hết giờ hoặc bị tóm.'),
    ('Cấu trúc 1 đêm', 'Qua đêm', 'Tổng giá trị đã cất ≥ quota là qua đêm. 1 sao: ≥ quota. 2 sao: ≥ 1,5 lần quota. 3 sao: ≥ 2 lần quota. Không đạt thì vẫn nhận tiền và được thử lại.'),
    ('Di chuyển', 'Tốc độ', 'Tốc độ đi cơ bản 5 m/s. Chạy nhanh (Shift) nhân 1,5 lần, tốn thể lực: cơ bản 2 giây chạy, hồi 1 giây thể lực mỗi 2 giây không chạy.'),
    ('Di chuyển', 'Ảnh hưởng của đồ mang', 'Tốc độ thực = tốc độ × (1 − 0,4 × khối lượng đang mang / sức mang tối đa). Mang đầy thì chậm còn 60%. Đồ "Nặng" (từ 10 kg) thì không chạy nhanh được khi đang mang.'),
    ('Nhặt đồ', 'Tự nhặt', 'Đứng trong bán kính 1,2 m quanh món đồ thì một vòng tròn tiến trình chạy quanh nó. Đầy vòng là món đồ bay lên đỉnh chồng đồ. Thời gian nhặt từ 0,2 giây (đồ nhỏ) đến 3 giây (đồ huyền thoại), giảm bằng nâng cấp Quick Hands. Đi ra khỏi bán kính là hủy.'),
    ('Nhặt đồ', 'Không nhặt được khi', 'Tổng khối lượng sau khi nhặt vượt sức mang tối đa: vòng tròn chuyển đỏ, hiện chữ "Too heavy!". Không chặn theo chiều cao: chồng cao quá thì lắc mạnh hơn (xem Thăng bằng).'),
    ('Chồng đồ (USP)', 'Chiều cao chồng', 'Mỗi món có kích thước 1–3 ô. Chiều cao chồng = tổng số ô. Chỉ số Thăng bằng (cơ bản 4 ô) là chiều cao chồng vẫn còn vững.'),
    ('Chồng đồ (USP)', 'Độ lắc', 'Khi chiều cao chồng vượt Thăng bằng, mỗi lần đổi hướng gấp (trên 60° trong 0,2 giây), va vào tường hoặc bị bảo vệ chạm sẽ cộng độ lắc. Độ lắc tự giảm 25%/giây khi đi thẳng hoặc đứng yên. Độ lắc 100% thì món trên cùng rơi xuống đất (nhặt lại được). Chồng càng vượt Thăng bằng thì lắc càng nhanh: hệ số = (chiều cao / Thăng bằng)².'),
    ('Chồng đồ (USP)', 'Đồ dễ vỡ', 'Món có đặc tính Fragile rơi xuống đất thì vỡ: chỉ còn 20% giá trị (thành "mảnh vỡ") và gây tiếng động +10 báo động. Hiển thị chồng đồ bằng mô hình thật trên lưng nhân vật, lắc theo lò xo có giảm chấn (không cần mô phỏng vật lý thật).'),
    ('Chồng đồ (USP)', 'Vứt đồ', 'Phím Q hoặc nút Vứt: ném món trên cùng ra phía sau 2 m. Dùng để chạy nhanh hơn khi bị đuổi. Ném trúng bảo vệ thì bảo vệ choáng 1 giây (đồ dễ vỡ thì vỡ).'),
    ('Cất đồ', 'Xe tải', 'Đi vào vùng xanh sau xe là tất cả đồ trên lưng bay vào xe theo thứ tự, mỗi món 0,08 giây, tiền nhảy số. Cất từ 5 món trở lên cùng lúc: "Big Bank!" +10% giá trị lượt cất đó.'),
    ('Cất đồ', 'Mũi tên về xe', 'Khi đang mang đồ, một mũi tên ở mép màn hình chỉ về xe. Khi còn dưới 15 giây, mũi tên nhấp nháy đỏ.'),
    ('Báo động', 'Thang báo động 0–100', '0–39 Calm: bảo vệ đi tuần bình thường. 40–69 Suspicious: bảo vệ nhanh hơn 10%, camera quét nhanh hơn. 70–99 Alert: mọi bảo vệ đi tới vị trí cuối cùng thấy người chơi. 100 Lockdown: đếm ngược 10 giây, phải về tới xe, nếu không là bị tóm. Báo động giảm 8/giây sau 2 giây không bị phát hiện.'),
    ('Báo động', 'Nguồn tăng báo động', 'Bị bảo vệ nhìn thấy: +35/giây. Camera thấy: +30/giây. Chạm tia laser: +35 ngay. Đồ dễ vỡ vỡ: +10. Bước lên tấm cảm ứng khi mang trên 12 kg: +25. Chạy nhanh khi mang đồ "Noisy": +3/giây. Nâng cấp Sneak giảm các mức này.'),
    ('Bảo vệ', 'Bị tóm', 'Bảo vệ chạm vào người chơi (bán kính 0,8 m) khi đang đuổi là bị tóm (Busted). Hiện popup: xem quảng cáo để thoát (giữ nguyên đồ, bảo vệ quanh đó choáng 3 giây, báo động −50), mỗi đêm 1 lần. Không xem thì đêm kết thúc, mất đồ trên lưng.'),
    ('Bảo vệ', 'Mất dấu', 'Bảo vệ đuổi theo vị trí người chơi. Khuất tầm nhìn quá thời gian mất dấu (3 giây với bảo vệ thường) thì quay về đường tuần. Bom khói làm mất dấu ngay.'),
    ('Combo nhặt đồ', 'Combo', 'Nhặt món tiếp theo trong thời gian hiệu lực thì combo +1. Combo càng cao thì thời gian hiệu lực càng ngắn và thưởng giá trị càng cao (tối đa +50%). Xem sheet Combo.'),
    ('Đồ nghề (booster)', 'Dùng trong đêm', 'Tối đa 4 ô đồ nghề (phím 1–4). Chọn mang theo loại nào ở màn chọn đêm khi đã mở hơn 4 loại. Mỗi loại dùng tối đa 3 lần mỗi đêm. Xem sheet Booster.'),
    ('Hướng dẫn', 'Đêm 1 (không có màn hướng dẫn riêng)', 'Vào thẳng đêm 1. Chữ gợi ý ngay trong màn: "WASD / drag to move" → mũi tên tới hóa thạch đầu tiên cách 6 m → "Bring it to the van!" → "Grab more. Stack them up!" → bảo vệ đang ngủ gật: "Shhh... don\'t wake him". Đêm 1 có mục tiêu thấp ($100) để ai cũng được 3 sao.'),
    ('Hướng dẫn', 'Sau đêm 1', 'Màn nâng cấp có bàn tay chỉ vào nút Speed, mua xong mới bật nút "Next Night". Đêm 2 dạy chồng đồ và lắc. Đêm 3 mở bom khói (tặng 2 cái, bắt dùng lần đầu). Hết đêm 3 mới mở hang ổ (màn hình chính).'),
    ('Hang ổ (màn hình chính)', 'Mở từ sau đêm 3', 'Gác xép bí mật ấm áp (sàn gỗ, tường gạch, cửa sổ hoàng hôn, dây đèn, biển HIDEOUT). Đồ đã trộm được trưng trên kệ và sinh tiền mỗi phút, kể cả khi offline (tối đa 2 giờ). Các nút: Bắt đầu đêm, Nâng cấp, Đồ nghề, Bộ sưu tập, Tủ đồ, Bản đồ bảo tàng, Quà hằng ngày, Rương sao.'),
    ('Sinh đồ', 'Điểm sinh đồ', 'Khu trước có 16 điểm sinh đồ, khu giữa 14, khu sâu 8 (bảo tàng 1, các bảo tàng sau thêm 10% mỗi bảo tàng). Đầu đêm mọi điểm đều có đồ. Món bị nhặt thì sau 8 giây một món mới xuất hiện ở một điểm trống ngẫu nhiên cùng khu. Độ hiếm theo tỷ lệ của khu (sheet Economy).'),
    ('Sinh đồ', 'Món trùm', 'Chỉ có ở đêm 10 của mỗi bảo tàng (và khi chơi lại đêm đó): 1 món Mythic trên bệ giữa khu sâu, có cột sáng nhìn thấy từ xa. Giá trị khoảng 40% mục tiêu của đêm đó.'),
    ('Chơi lại', 'Endless Night', 'Mở sau đêm 50. Mỗi đêm chọn ngẫu nhiên 1 trong 5 bảo tàng, bảo vệ như đêm 9 của bảo tàng đó, cứ 5 đêm thêm 1 bảo vệ. Mục tiêu đêm sau = đêm trước × 1,1. Mỗi 5 đêm Endless tặng 1 Lucky Crate. Hiện kỷ lục đêm Endless cao nhất ở hang ổ.'),
    ('Chơi lại', 'Free Heist', 'Đêm đã qua có thể chơi lại để kiếm tiền hoặc lấy đủ 3 sao. Đêm 50 xong thì mở Endless Night: bảo tàng ngẫu nhiên, mục tiêu tăng dần, không giới hạn.'),
]

# ---------------- Bảo tàng (map) ----------------
MUSEUMS = [
    dict(id=1, name='Dino Hall', vn='Bảo tàng Khủng long', mult=1, nights='1–10', unlock='Có sẵn',
         theme='Hóa thạch, xương khủng long, hổ phách, thiên thạch. Đèn trưng bày xanh lá nhạt.',
         palette='#B9E3C6 tường bạc hà, #3F9B6A chân tường, #F0C48A sàn gạch, #FFF1D0 viền kem, trời hoàng hôn',
         layout='Cửa hàng hóa (xe) → Sảnh hóa thạch (khu trước, 12 m) → Hành lang khủng long (khu giữa, 24 m) → Phòng kho mật (khu sâu, 38 m, sau lưới laser).',
         hazards='Bảo vệ ngủ gật, bảo vệ đi tuần, bảo vệ cầm đèn pin, camera, lưới laser, T-Rex máy gầm mỗi 20 giây.',
         special='T-Rex máy: mỗi 20 giây gầm lên, ai đang di chuyển trong sảnh của nó bị +15 báo động.',
         boss='Đêm 10 "The T-Rex Heist": sọ T-Rex 16 kg, 3 ô, nhặt mất 3 giây, không chạy nhanh được khi mang.',
         music='Jazz rón rén, có tiếng trống đất xa.'),
    dict(id=2, name="Pharaoh's Wing", vn='Khu Ai Cập', mult=4, nights='11–20', unlock='Qua đêm 10',
         theme='Lăng mộ, xác ướp, tượng mèo, mặt nạ vàng. Ánh đuốc cam, cát vàng.',
         palette='#F0CF8C tường đá cát, #2F8FD6 chân tường lam, #F2D08A sàn đá, #FF8A3D đuốc, trời sa mạc',
         layout='Thêm hành lang ngoằn ngoèo kiểu lăng mộ, 1 phòng tối (chỉ thấy trong vùng sáng của đuốc).',
         hazards='Chó bảo vệ, xác ướp gác mộ (chậm nhưng không bao giờ mất dấu khi bạn mang đồ bị nguyền), hành lang đá lăn.',
         special='Đồ "Cursed": khi đang mang, mọi bảo vệ nhanh hơn 20%.',
         boss='Đêm 20 "Curse of the Pharaoh": quan tài xác ướp 20 kg, vừa Nặng vừa bị nguyền.',
         music='Jazz rón rén pha giai điệu Trung Đông.'),
    dict(id=3, name='Grand Gallery', vn='Phòng tranh', mult=16, nights='21–30', unlock='Qua đêm 20',
         theme='Tranh, tượng, bình gốm, nghệ thuật meme (quả chuối dán băng keo, bồn cầu vàng). Sàn đá cẩm thạch trắng.',
         palette='#FDF6EA tường trắng kem, #C8324A chân tường đỏ, #D69A5E sàn gỗ, #F2C14E khung vàng',
         layout='Phòng rộng nhiều vách ngăn, tấm cảm ứng dưới sàn trước các tác phẩm lớn.',
         hazards='Tấm cảm ứng (mang trên 12 kg là kêu), thanh tra mỹ thuật (đứng lại nhìn quanh 360° mỗi 5 giây), laser xoay.',
         special='Đồ "Meme": khi cất vào xe, cả đêm đó được +10% giá trị.',
         boss='Đêm 30 "The Golden Throne": bồn cầu vàng 18 kg.',
         music='Jazz rón rén với piano cổ điển.'),
    dict(id=4, name='Royal Treasury', vn='Kho báu Hoàng gia', mult=64, nights='31–40', unlock='Qua đêm 30',
         theme='Vương miện, quyền trượng, thỏi vàng, trứng nạm ngọc, kim cương. Ánh vàng và đỏ nhung.',
         palette='#8A5BD6 tường tím, #F3EDE4 sàn cẩm thạch, #FFC93C viền vàng, #B0122B nhung đỏ',
         layout='Nhiều kho có cửa thép. Cửa kho sâu tự đóng khi còn 20 giây.',
         hazards='Đội trưởng bảo vệ (nhanh, gọi thêm 1 bảo vệ khi thấy bạn), cửa kho tự đóng, mê cung laser, tấm cảm ứng.',
         special='Cửa kho: còn 20 giây là đóng, kẹt bên trong là bị tóm.',
         boss='Đêm 40 "The Giant Diamond": viên kim cương khổng lồ giữa mê cung laser.',
         music='Jazz rón rén với kèn đồng hoàng gia.'),
    dict(id=5, name='Cosmos Center', vn='Bảo tàng Vũ trụ', mult=256, nights='41–50', unlock='Qua đêm 40',
         theme='Tên lửa, mũ phi hành gia, đá mặt trăng, robot, trứng người ngoài hành tinh. Ánh neon xanh tím.',
         palette='#4A5BB0 tường kim loại, #5B4FA8 sàn đinh nổi, #7FE3FF viền neon, #B36BFF nhấn tím, trời vũ trụ',
         layout='Phòng tròn, hành lang kính. Có phòng không trọng lực.',
         hazards='Robot bảo vệ (miễn nhiễm bom khói và vỏ chuối, EMP làm choáng), drone camera bay tuần, phòng không trọng lực.',
         special='Phòng không trọng lực: di chuyển có quán tính, đồ không tính khối lượng khi ở trong phòng.',
         boss='Đêm 50 "UFO Engine Core": lõi động cơ UFO, phản trọng lực (không làm chậm), nhưng 3 ô và phát sáng.',
         music='Jazz rón rén với synth vũ trụ.'),
]
HIDEOUT = ('Hang ổ (Hideout)', 'Căn hầm dưới tiệm giặt là. 3 kệ trưng bày mỗi bảo tàng (12 ô), bệ trung tâm cho 5 món huyền thoại. Xe tải đỗ ở dốc vào. Bấm vào món đồ trên kệ để xem tên, giá trị, thu nhập mỗi phút.')
WORLDMAP = ('Bản đồ thành phố', 'Bản đồ 2.5D nhìn từ trên: 5 tòa bảo tàng, hang ổ ở giữa. Bảo tàng khóa hiện ổ khóa và điều kiện mở. Bảo tàng đang chơi có biển "Tonight!".')

# ---------------- Độ hiếm ----------------
RARITY = [
    # code, tên, màu, giá trị gốc ở bảo tàng 1, hiệu ứng
    ('C', 'Common', '#B0B7C3', 10, 'Không viền'),
    ('U', 'Uncommon', '#5BD16E', 25, 'Viền xanh lá'),
    ('R', 'Rare', '#3FA9FF', 60, 'Viền xanh lam, lấp lánh nhẹ'),
    ('E', 'Epic', '#A35BFF', 150, 'Viền tím, hạt sáng bay lên'),
    ('L', 'Legendary', '#FFC93C', 400, 'Viền vàng, tia sáng, nhạc riêng khi nhặt'),
    ('M', 'Mythic', '#FF4D6D', 1200, 'Viền đỏ hồng cầu vồng, camera zoom 0,5 giây khi nhặt'),
]
ZONE_MIX = {  # tỷ lệ độ hiếm mỗi khu
    'Trước (12 m)': {'C': .70, 'U': .25, 'R': .05},
    'Giữa (24 m)': {'C': .30, 'U': .40, 'R': .22, 'E': .08},
    'Sâu (38 m)': {'R': .40, 'E': .38, 'L': .22},
}
SPECIALS = [
    ('Fragile', 'Dễ vỡ', 'Rơi xuống đất là vỡ: còn 20% giá trị, +10 báo động.'),
    ('Heavy', 'Nặng', 'Từ 10 kg. Không chạy nhanh được khi đang mang.'),
    ('Glowing', 'Phát sáng', 'Bảo vệ thấy bạn từ xa hơn 50% khi đang mang.'),
    ('Noisy', 'Ồn', 'Chạy nhanh khi đang mang: +3 báo động mỗi giây.'),
    ('Cursed', 'Bị nguyền', 'Khi đang mang, mọi bảo vệ nhanh hơn 20%.'),
    ('Meme', 'Meme', 'Khi cất vào xe: cả đêm được +10% giá trị.'),
    ('Anti-grav', 'Phản trọng lực', 'Không làm chậm người chơi.'),
    ('Boss', 'Món trùm', 'Chỉ có ở đêm 10 của bảo tàng và khi chơi lại đêm đó. Nhặt lần đầu được đặt trên bệ trung tâm hang ổ.'),
]

# Đồ vật: (tên EN, mô tả VN, độ hiếm, hệ số giá, kg, ô, giây nhặt, đặc tính, gợi ý mô hình)
ITEMS = {
 1: [
  ('Ammonite Fossil', 'Hóa thạch ốc xoắn', 'C', 1.0, 1.5, 1, 0.3, '', 'Đĩa xoắn ốc màu be'),
  ('Dino Tooth', 'Răng khủng long', 'C', 0.8, 0.5, 1, 0.2, '', 'Hình nón cong trắng ngà'),
  ('Amber Bug', 'Côn trùng trong hổ phách', 'C', 1.2, 0.5, 1, 0.3, 'Fragile', 'Khối giọt cam trong suốt'),
  ('Raptor Claw', 'Móng vuốt raptor', 'U', 1.0, 1.5, 1, 0.4, '', 'Móc cong xám'),
  ('Trilobite Slab', 'Phiến đá bọ ba thùy', 'U', 0.9, 3.0, 1, 0.5, '', 'Tấm đá dẹt có hình bọ'),
  ('Mammoth Tusk', 'Ngà voi ma mút', 'U', 1.3, 5.0, 2, 0.7, '', 'Ống cong dài trắng'),
  ('Sabertooth Skull', 'Sọ hổ răng kiếm', 'R', 1.0, 3.0, 1.5, 0.8, 'Fragile', 'Sọ có 2 răng nanh dài'),
  ('Meteorite Chunk', 'Mảnh thiên thạch', 'R', 1.2, 7.0, 1, 0.8, '', 'Khối đá đen lổn nhổn, vân cam'),
  ('T-Rex Egg', 'Trứng T-Rex', 'E', 1.0, 5.0, 2, 1.2, 'Fragile', 'Quả trứng to lốm đốm'),
  ('Dodo Statue', 'Tượng chim dodo', 'E', 0.9, 4.0, 2, 1.0, 'Meme', 'Chim tròn ú mỏ to'),
  ('Crystal Raptor Skull', 'Sọ raptor pha lê', 'L', 1.0, 6.0, 2, 1.8, 'Glowing, Fragile', 'Sọ trong suốt phát sáng xanh'),
  ('T-Rex Skull', 'Sọ T-Rex', 'M', 1.0, 16.0, 3, 3.0, 'Heavy, Boss', 'Sọ khổng lồ há miệng'),
 ],
 2: [
  ('Clay Scarab', 'Bọ hung bằng đất nung', 'C', 1.0, 0.5, 1, 0.2, '', 'Bọ hung dẹt màu nâu đỏ'),
  ('Papyrus Scroll', 'Cuộn giấy cói', 'C', 0.9, 0.3, 1, 0.2, '', 'Cuộn trụ màu kem'),
  ('Canopic Jar', 'Bình đựng nội tạng', 'C', 1.2, 2.0, 1, 0.4, 'Fragile', 'Bình nắp đầu chó'),
  ('Ankh Amulet', 'Bùa Ankh', 'U', 1.0, 1.0, 1, 0.4, '', 'Chữ thập có vòng, vàng'),
  ('Bastet Cat Statue', 'Tượng mèo Bastet', 'U', 1.2, 4.0, 1.5, 0.6, '', 'Mèo đen ngồi thẳng'),
  ('Hieroglyph Tablet', 'Bia chữ tượng hình', 'U', 1.1, 6.0, 1.5, 0.7, '', 'Tấm đá khắc hình'),
  ('Jeweled Collar', 'Vòng cổ nạm ngọc', 'R', 1.0, 1.5, 1, 0.6, '', 'Vòng bán nguyệt sọc xanh vàng'),
  ("Pharaoh's Crook", 'Gậy pharaoh', 'R', 1.2, 3.0, 2, 0.9, '', 'Gậy móc sọc xanh vàng'),
  ('Mummy Cat', 'Xác ướp mèo', 'E', 1.0, 2.0, 1.5, 1.0, 'Cursed', 'Mèo quấn băng trắng'),
  ('Mini Sphinx', 'Tượng nhân sư nhỏ', 'E', 1.2, 11.0, 2, 1.4, 'Heavy', 'Nhân sư nằm màu cát'),
  ('Golden Death Mask', 'Mặt nạ vàng pharaoh', 'L', 1.0, 4.0, 1.5, 1.8, 'Glowing', 'Mặt nạ vàng sọc xanh'),
  ('Royal Sarcophagus', 'Quan tài xác ướp hoàng gia', 'M', 1.0, 20.0, 3, 3.0, 'Heavy, Cursed, Boss', 'Quan tài vàng, nắp hé, có tay thò ra'),
 ],
 3: [
  ('Postcard Print', 'Tranh in bưu thiếp', 'C', 1.0, 0.2, 1, 0.2, '', 'Tấm phẳng nhỏ'),
  ('Paint Palette', 'Bảng pha màu', 'C', 0.9, 0.5, 1, 0.2, '', 'Bảng gỗ có chấm màu'),
  ('Tiny Bust', 'Tượng bán thân mini', 'C', 1.2, 2.0, 1, 0.3, '', 'Đầu người trắng trên đế'),
  ('Blue Vase', 'Bình gốm hoa lam', 'U', 1.1, 3.0, 1.5, 0.5, 'Fragile', 'Bình bụng to trắng vẽ lam'),
  ('Abstract Painting', 'Tranh trừu tượng', 'U', 1.0, 2.0, 2, 0.6, '', 'Khung vuông nhiều mảng màu'),
  ('Bronze Bust', 'Tượng đồng bán thân', 'U', 1.2, 6.0, 1.5, 0.7, '', 'Đầu tượng màu đồng'),
  ('Duct-Taped Banana', 'Quả chuối dán băng keo', 'R', 1.5, 0.2, 1, 0.3, 'Meme', 'Quả chuối dán trên tấm bảng'),
  ('Golden Frame Painting', 'Tranh khung vàng', 'R', 1.0, 4.0, 2, 0.9, '', 'Tranh phong cảnh khung vàng'),
  ('Melting Clock', 'Tượng đồng hồ tan chảy', 'E', 1.0, 5.0, 2, 1.2, '', 'Đồng hồ mềm rủ xuống'),
  ('Thinking Statue', 'Tượng người suy tư', 'E', 1.2, 14.0, 3, 1.5, 'Heavy', 'Người ngồi chống cằm'),
  ('The Smiling Lady', 'Bức chân dung quý bà mỉm cười', 'L', 1.0, 3.0, 2, 1.8, 'Glowing', 'Chân dung khung vàng'),
  ('Golden Toilet', 'Bồn cầu vàng', 'M', 1.0, 18.0, 3, 3.0, 'Heavy, Meme, Boss', 'Bồn cầu vàng bóng'),
 ],
 4: [
  ('Gold Spoon', 'Thìa vàng', 'C', 1.0, 0.3, 1, 0.2, '', 'Thìa vàng nhỏ'),
  ('Royal Seal', 'Ấn hoàng gia', 'C', 1.1, 1.0, 1, 0.3, '', 'Con dấu trụ có núm'),
  ('Coin Pouch', 'Túi tiền xu', 'C', 1.2, 2.0, 1, 0.3, 'Noisy', 'Túi vải buộc dây, xu thò ra'),
  ('Silver Goblet', 'Cốc bạc', 'U', 1.0, 1.5, 1, 0.4, '', 'Cốc chân cao bạc'),
  ('Pearl Necklace', 'Vòng ngọc trai', 'U', 1.1, 0.5, 1, 0.4, '', 'Chuỗi hạt trắng'),
  ('Gold Bar', 'Thỏi vàng', 'U', 1.3, 8.0, 1, 0.6, '', 'Thỏi hình thang vàng'),
  ('Emerald Ring', 'Nhẫn ngọc lục bảo', 'R', 1.1, 0.1, 1, 0.2, '', 'Nhẫn có viên xanh lục'),
  ('Ruby Scepter', 'Quyền trượng hồng ngọc', 'R', 1.0, 3.0, 2, 0.8, '', 'Gậy vàng đầu đỏ'),
  ('Jeweled Egg', 'Trứng nạm ngọc', 'E', 1.2, 2.0, 1.5, 1.2, 'Fragile', 'Trứng men xanh viền vàng'),
  ('Gilded Armor', 'Áo giáp mạ vàng', 'E', 1.0, 15.0, 3, 1.6, 'Heavy, Noisy', 'Bộ giáp đứng'),
  ('Royal Crown', 'Vương miện', 'L', 1.0, 3.0, 1.5, 1.8, 'Glowing', 'Vương miện vàng nhung đỏ'),
  ('The Giant Diamond', 'Viên kim cương khổng lồ', 'M', 1.0, 6.0, 2, 3.0, 'Glowing, Boss', 'Kim cương cỡ quả bóng'),
 ],
 5: [
  ('Space Ice Cream', 'Kem phi hành gia', 'C', 1.0, 0.2, 1, 0.2, '', 'Gói kem khô 3 màu'),
  ('Circuit Board', 'Bảng mạch', 'C', 0.9, 0.5, 1, 0.2, '', 'Tấm xanh có chip'),
  ('Moon Dust Jar', 'Lọ bụi mặt trăng', 'C', 1.2, 1.0, 1, 0.3, 'Fragile', 'Lọ thủy tinh bụi xám'),
  ('Astronaut Helmet', 'Mũ phi hành gia', 'U', 1.0, 3.0, 1.5, 0.5, '', 'Mũ tròn kính vàng'),
  ('Robot Arm', 'Cánh tay robot', 'U', 1.1, 6.0, 2, 0.6, '', 'Cánh tay khớp màu cam'),
  ('Mini Satellite', 'Vệ tinh mini', 'U', 1.2, 4.0, 2, 0.7, '', 'Hộp có 2 tấm pin'),
  ('Moon Rock', 'Đá mặt trăng', 'R', 1.0, 7.0, 1, 0.8, '', 'Đá xám lỗ chỗ'),
  ('Rover Wheel', 'Bánh xe tự hành', 'R', 1.1, 5.0, 2, 0.9, '', 'Bánh xe lưới kim loại'),
  ('Robot Dog', 'Chó robot', 'E', 1.0, 9.0, 2, 1.2, 'Noisy', 'Chó vuông kêu bíp'),
  ('Alien Egg', 'Trứng người ngoài hành tinh', 'E', 1.2, 4.0, 1.5, 1.2, 'Fragile, Glowing', 'Trứng xanh lá phát sáng'),
  ('Golden Space Record', 'Đĩa vàng vũ trụ', 'L', 1.0, 2.0, 1.5, 1.8, 'Glowing', 'Đĩa tròn vàng khắc hình'),
  ('UFO Engine Core', 'Lõi động cơ UFO', 'M', 1.0, 16.0, 3, 3.0, 'Anti-grav, Glowing, Boss', 'Quả cầu kim loại xoay, vòng sáng'),
 ],
}
EVENT_ITEMS = [
    ('Gift Box', 'Hộp quà (token event)', 'Event', 'Không bán, cộng vào tiến trình event', 0.0, 0, 0.0, 'Tự nhặt khi chạm, không vào chồng đồ', 'Hộp đỏ nơ vàng'),
    ('Candy Cane', 'Kẹo gậy', 'C', 'Như Common của bảo tàng đang chơi × 1,5', 0.5, 1, 0.2, '', 'Gậy sọc đỏ trắng'),
    ('Snow Globe', 'Quả cầu tuyết', 'R', 'Như Rare × 1,5', 2.0, 1, 0.6, 'Fragile', 'Cầu thủy tinh có tuyết'),
    ("Santa's Sack", 'Bao quà ông già Noel', 'L', 'Như Legendary × 1,5', 6.0, 2, 1.8, 'Glowing', 'Bao đỏ căng phồng'),
]

# ---------------- Bảo vệ và bẫy ----------------
GUARDS = [
    # tên EN, VN, xuất hiện, đi, đuổi, tầm nhìn, góc, báo động/giây, mất dấu, điểm yếu, ghi chú
    ('Sleepy Guard', 'Bảo vệ ngủ gật', 'Đêm 1', 0, 5.0, 4, 360, '+35 khi tỉnh', 3, 'Mọi đồ nghề', 'Ngồi ngủ. Tỉnh nếu bạn chạy nhanh trong 4 m hoặc báo động ≥ 40, sau đó như bảo vệ đêm.'),
    ('Night Guard', 'Bảo vệ đêm', 'Đêm 2', 2.5, 5.2, 8, 70, 35, 3, 'Bom khói, vỏ chuối', 'Đi tuần theo đường cố định, dừng 1 giây ở mỗi góc.'),
    ('Security Camera', 'Camera an ninh', 'Đêm 4', 0, 0, 9, 40, 30, 0, 'EMP', 'Quét qua lại 60° mỗi 4 giây. Thấy bạn thì báo bảo vệ gần nhất tới chỗ đó. Không đuổi.'),
    ('Flashlight Guard', 'Bảo vệ đèn pin', 'Đêm 6', 2.5, 5.0, 12, 45, 40, 3, 'Bom khói, vỏ chuối', 'Nhìn xa, góc hẹp. Vùng đèn pin vẽ rõ trên sàn.'),
    ('Laser Grid', 'Lưới laser', 'Đêm 6', 0, 0, 0, 0, '+35 khi chạm', 0, 'EMP', 'Tia đỏ. Từ đêm 8 bật tắt theo nhịp 2 giây bật, 1 giây tắt.'),
    ('T-Rex Animatronic', 'T-Rex máy', 'Đêm 9', 0, 0, 10, 360, '+15 mỗi lần gầm', 0, 'EMP', 'Gầm mỗi 20 giây, có báo trước 2 giây bằng tiếng gừ.'),
    ('Guard Dog', 'Chó bảo vệ', 'Đêm 11', 3.5, 7.0, 5, 360, 35, 5, 'Vỏ chuối', 'Đánh hơi 360° tầm gần. Nhanh hơn người chơi đi bộ, chậm hơn khi chạy nhanh. Đuổi tối đa 5 giây.'),
    ('Mummy Guard', 'Xác ướp gác mộ', 'Đêm 13', 1.5, 3.5, 7, 90, 30, 3, 'EMP không tác dụng', 'Chậm, nhưng không bao giờ mất dấu khi bạn mang đồ Cursed.'),
    ('Boulder Trap', 'Đá lăn', 'Đêm 17', 0, 6.0, 0, 0, '+10', 0, 'Né', 'Lăn dọc hành lang mỗi 8 giây. Trúng: choáng 1,5 giây, rơi 2 món trên cùng.'),
    ('Pressure Plate', 'Tấm cảm ứng', 'Đêm 21', 0, 0, 0, 0, '+25', 0, 'Mang ≤ 12 kg', 'Kêu khi bước lên lúc đang mang trên 12 kg.'),
    ('Art Inspector', 'Thanh tra mỹ thuật', 'Đêm 23', 2.0, 5.0, 10, 80, 35, 3, 'Bom khói', 'Cứ 5 giây đứng lại xoay nhìn 360° trong 2 giây.'),
    ('Rotating Laser', 'Laser xoay', 'Đêm 26', 0, 0, 6, 0, '+35 khi chạm', 0, 'EMP', 'Tia quay 30°/giây quanh tâm.'),
    ('Vault Door', 'Cửa kho tự đóng', 'Đêm 31', 0, 0, 0, 0, 'Kẹt = bị tóm', 0, 'Đồng hồ ngừng giờ', 'Đóng khi đồng hồ đêm còn 20 giây. Có đèn và còi báo trước 5 giây.'),
    ('Guard Captain', 'Đội trưởng bảo vệ', 'Đêm 33', 3.0, 6.5, 12, 70, 45, 4, 'Vỏ chuối', 'Thấy bạn thì gọi thêm 1 bảo vệ tới.'),
    ('Robot Guard', 'Robot bảo vệ', 'Đêm 41', 3.0, 6.5, 12, 90, 40, 4, 'EMP (choáng 6 giây)', 'Miễn nhiễm bom khói và vỏ chuối.'),
    ('Zero-G Room', 'Phòng không trọng lực', 'Đêm 43', 0, 0, 0, 0, '0', 0, '—', 'Di chuyển có quán tính, đồ trong phòng không tính khối lượng.'),
    ('Security Drone', 'Drone camera', 'Đêm 46', 4.0, 0, 8, 50, 30, 0, 'EMP', 'Camera bay theo đường tuần, không đuổi.'),
]
ALARM = [
    ('0–39', 'Calm', 'Bình thường', 'Nhạc nhỏ, viền màn hình không màu.'),
    ('40–69', 'Suspicious', 'Bảo vệ nhanh hơn 10%, camera quét nhanh hơn 25%', 'Viền màn hình vàng, nhạc nhanh hơn.'),
    ('70–99', 'Alert', 'Mọi bảo vệ đi tới vị trí cuối cùng thấy bạn', 'Viền đỏ nhấp nháy, còi nhỏ.'),
    ('100', 'Lockdown', 'Đếm ngược 10 giây, chưa về tới xe là bị tóm', 'Còi to, đèn đỏ xoay, chữ LOCKDOWN 10…'),
]

# ---------------- Nâng cấp ----------------
# key, tên EN, VN, chỉ số, cơ bản, mỗi cấp, đơn vị, max, giá gốc, hệ số giá, giới hạn theo bảo tàng
UPGRADES = [
    ('speed', 'Sneakers', 'Giày chạy', 'Tốc độ đi', 5.0, 0.1, 'm/s', 50, 40, 1.30),
    ('strength', 'Big Backpack', 'Ba lô to', 'Sức mang tối đa', 10, 1.6, 'kg', 50, 50, 1.30),
    ('balance', 'Balance Training', 'Tập thăng bằng', 'Chiều cao chồng còn vững', 4, 0.24, 'ô', 50, 60, 1.30),
    ('hands', 'Quick Hands', 'Tay nhanh', 'Thời gian nhặt (% so với gốc)', 1.0, -0.012, '×', 50, 45, 1.30),
    ('stamina', 'Energy Drink', 'Nước tăng lực', 'Thời gian chạy nhanh', 2.0, 0.24, 'giây', 25, 35, 1.38),
    ('nightowl', 'Night Owl', 'Cú đêm', 'Thời gian mỗi đêm', 60, 5, 'giây', 12, 80, 1.65),
    ('sneak', 'Soft Shoes', 'Giày êm', 'Giảm tốc độ bị phát hiện', 0.0, 0.024, '%', 25, 70, 1.38),
    ('van', 'Getaway Van', 'Xe tải', 'Hệ số giá trị khi cất đồ', 1.0, 0.06, '×', 50, 100, 1.30),
]
MUSEUM_MULT = [1, 4, 16, 64, 256]

# ---------------- Đồ nghề (booster) ----------------
GADGETS = [
    # tên EN, VN, chức năng, mở ở đêm, popup EN, giá gốc, thời gian hiệu lực, icon, ghi chú lần đầu
    ('Smoke Bomb', 'Bom khói', 'Thả khói tại chỗ: bảo vệ trong 6 m mất dấu ngay, bạn tàng hình 3 giây.', 3,
     'Vanish in a puff of smoke! Guards lose track of you.', 150, '3 giây', 'Quả bom tròn xám bốc khói',
     'Tặng 2. Lần đầu: bảo vệ tỉnh dậy đuổi theo, màn hình dừng chậm, bàn tay chỉ vào nút bom khói.'),
    ('Banana Peel', 'Vỏ chuối', 'Thả vỏ chuối sau lưng. Bảo vệ đầu tiên giẫm lên trượt ngã, choáng 3 giây. Tồn tại 20 giây.', 7,
     'Drop it. Watch them slip.', 200, '20 giây chờ, choáng 3 giây', 'Vỏ chuối vàng',
     'Tặng 2. Lần đầu: hành lang hẹp có 1 bảo vệ đi tới, gợi ý thả ngay.'),
    ('Magnet Glove', 'Găng nam châm', 'Trong 8 giây, đồ trong 6 m tự bay vào chồng đồ, không mất thời gian nhặt (vẫn giới hạn sức mang).', 9,
     'Pull loot straight into your stack for 8s.', 300, '8 giây', 'Găng tay đỏ hình nam châm',
     'Tặng 2. Lần đầu: phòng đầy đồ Common, kích hoạt luôn.'),
    ('Rocket Skates', 'Giày tên lửa', 'Trong 6 giây: tốc độ +80%, không bị chậm vì đồ, không tốn thể lực.', 12,
     'Zoom! Ignore the weight for 6s.', 300, '6 giây', 'Giày patin có tên lửa',
     'Tặng 2. Lần đầu: còn 10 giây và đang ôm đồ ở xa xe.'),
    ('EMP Blast', 'Bom xung điện', 'Vô hiệu camera, laser, drone, robot và T-Rex máy trong 10 m, 8 giây.', 16,
     'Fry the electronics. Lasers off for 8s!', 400, '8 giây', 'Quả cầu xanh lam tia điện',
     'Tặng 2. Lần đầu: trước cửa kho có lưới laser.'),
    ('Time Freeze', 'Đồng hồ ngừng giờ', 'Đồng hồ đêm ngừng 10 giây (bảo vệ vẫn hoạt động).', 19,
     'Stop the clock for 10s.', 500, '10 giây', 'Đồng hồ bỏ túi vàng phủ băng',
     'Tặng 2. Lần đầu: tự hiện gợi ý khi đồng hồ còn 15 giây.'),
]
ESCAPE = ('Escape! (hồi sinh)', 'Khi bị tóm: bảo vệ quanh 5 m choáng 3 giây, báo động −50, giữ nguyên đồ trên lưng. Mỗi đêm 1 lần.',
          'Xem quảng cáo, hoặc dùng 1 Escape Ticket (có trong rương sao).')

# ---------------- Combo ----------------
COMBO_RULES = [
    'Nhặt được 1 món thì combo +1 và đồng hồ combo đếm lại từ đầu.',
    'Hết thời gian hiệu lực mà không nhặt thêm món nào thì combo về 0.',
    'Combo càng cao thì thời gian hiệu lực càng ngắn và thưởng giá trị cho món vừa nhặt càng cao.',
    'Cất đồ vào xe làm mới đồng hồ combo nhưng không cộng combo, để người chơi nối combo qua nhiều chuyến. Bị tóm hoặc làm rơi đồ thì mất combo.',
    'Combo hiện ở giữa phía trên màn hình: "COMBO x7", số to dần và đổi màu theo mức, cao độ tiếng nhặt tăng theo.',
]

# ---------------- Mỹ phẩm (cosmetic) ----------------
COSMETICS = [
    ('Classic Robber', 'Mặt nạ đen, áo sọc', 'Trang phục', 'Có sẵn'),
    ('Cat Burglar', 'Bộ đồ mèo đen có tai', 'Trang phục', 'Rương sao 1 (15 sao)'),
    ('Ninja', 'Đồ ninja xanh đen', 'Trang phục', 'Rương sao 4 (60 sao)'),
    ('Banana Suit', 'Bộ đồ quả chuối', 'Trang phục', 'Sưu tầm đủ bộ Phòng tranh'),
    ('Santa Thief', 'Ông già Noel đi trộm', 'Trang phục', 'Event Giáng sinh bước 20'),
    ('Astronaut', 'Đồ phi hành gia', 'Trang phục', 'Qua đêm 50'),
    ('Ice Cream Truck', 'Xe kem', 'Xe tải', 'Rương sao 2 (30 sao)'),
    ('Reindeer Sleigh', 'Xe trượt tuần lộc', 'Xe tải', 'Event Giáng sinh bước 12'),
    ('Golden Van', 'Xe mạ vàng', 'Xe tải', 'Sưu tầm đủ bộ Kho báu Hoàng gia'),
    ('Sparkle Trail', 'Vệt lấp lánh khi chạy', 'Vệt chạy', 'Quà hằng ngày ngày 2'),
    ('Snow Trail', 'Vệt tuyết', 'Vệt chạy', 'Event Giáng sinh bước 6'),
    ('Rainbow Trail', 'Vệt cầu vồng', 'Vệt chạy', 'Rương sao 10 (150 sao)'),
    ('Golden Frame', 'Khung avatar vàng', 'Khung', 'Đăng nhập 7 ngày liên tiếp'),
]

# ---------------- Sự kiện trong game ----------------
DAILY_GIFT = [
    (1, '1× thu nhập 1 đêm*'),
    (2, 'Vệt chạy Sparkle Trail (tuần sau: 2 Smoke Bomb)'),
    (3, 'Golden Van 5 phút (×2 giá trị khi cất đồ)'),
    (4, '2 đồ nghề ngẫu nhiên'),
    (5, '1 Escape Ticket'),
    (6, '2× thu nhập 1 đêm'),
    (7, '3× thu nhập 1 đêm + 1 Lucky Crate'),
]
DAILY_GIFT_RULES = [
    'Mở từ sau đêm 3 (khi hang ổ mở). Lần đầu vào hang ổ trong ngày thì popup tự hiện.',
    'Nhận xong thì không hiện lại trong ngày. Có nút "x2 (xem quảng cáo)" cho phần thưởng tiền.',
    'Hết ngày 7 thì quay lại ngày 1. Bỏ lỡ 1 ngày không bị mất chuỗi quà, chỉ mất chuỗi đăng nhập liên tiếp.',
    '*1× thu nhập 1 đêm = trung bình số tiền 3 đêm gần nhất. Cách tính này giữ phần thưởng có giá trị ở mọi giai đoạn.',
    'Ngày được tính theo giờ máy người chơi (không cần máy chủ).',
]
LOGIN_STREAK = [
    (3, '1 Escape Ticket'),
    (7, 'Khung avatar Golden Frame + 3× thu nhập 1 đêm'),
    (14, '5 đồ nghề ngẫu nhiên'),
    (30, '10× thu nhập 1 đêm'),
]
STAR_CHEST = [
    (15, 'Trang phục Cat Burglar + 2 Smoke Bomb'),
    (30, 'Xe Ice Cream Truck + 1× thu nhập 1 đêm'),
    (45, '1 Escape Ticket + 2 Magnet Glove'),
    (60, 'Trang phục Ninja + 2× thu nhập 1 đêm'),
    (75, '2 Rocket Skates + 2 Banana Peel'),
    (90, '1 Escape Ticket + 3× thu nhập 1 đêm'),
    (105, '2 EMP Blast + Golden Van 5 phút'),
    (120, '2 Time Freeze + 3× thu nhập 1 đêm'),
    (135, '2 Escape Ticket'),
    (150, 'Vệt Rainbow Trail + 5× thu nhập 1 đêm'),
]
OFFLINE = [
    'Mỗi món đang trưng trong hang ổ sinh tiền: 1% giá trị món đó mỗi phút (xem cột Thu nhập trưng bày ở sheet Item).',
    'Khi offline vẫn tích lũy, tối đa 2 giờ. Quay lại thì hiện popup "While you were away…" với nút Nhận và nút x2 (xem quảng cáo).',
    'Chỉ tính món đã nhặt được ít nhất 1 lần (mỗi món 1 ô trưng bày, không cộng dồn bản trùng).',
    'Sưu tầm đủ 12 món của 1 bảo tàng: mọi đồ của bảo tàng đó +10% giá trị khi trộm.',
]
LUCKY_CRATE = [
    'Thùng bí ẩn xuất hiện ở hang ổ mỗi 10 phút chơi (tối đa giữ 1 thùng).',
    'Mở bằng quảng cáo có thưởng. Phần thưởng ngẫu nhiên: 60% tiền (0,5–2× thu nhập 1 đêm), 25% 2 đồ nghề, 10% 1 Escape Ticket, 5% 1 món Epic của bảo tàng đang chơi (vào bộ sưu tập).',
]

XMAS_RULES = [
    'Tên: Winter Heist. Diễn ra từ 15/12 đến 10/1 theo giờ máy người chơi. Mở khi đã qua đêm 8.',
    'Trong thời gian event, mỗi đêm có 3–5 Gift Box rải ngẫu nhiên trong bảo tàng. Chạm là nhặt, không chiếm chỗ trên lưng, không tính khối lượng.',
    'Gift Box cộng vào thanh tiến trình 20 bước. Đủ số yêu cầu của bước nào thì nhận quà bước đó.',
    'Bảo tàng được phủ tuyết và đèn trang trí, xe tải đội mũ Noel. Có thêm 3 món event: Candy Cane, Snow Globe, Santa\'s Sack.',
    'Ảnh bìa event: nhân vật mặc đồ ông già Noel ôm bao quà chạy, bảo vệ trượt trên vỏ chuối. Đổi ảnh bìa trong thời gian event để tăng tỷ lệ bấm.',
]
XMAS_STEPS = [  # bước, quà, số Gift Box cần
    (1, '1× thu nhập 1 đêm', 3), (2, '2 Smoke Bomb', 4), (3, 'Golden Van 5 phút', 5), (4, '1 Escape Ticket', 6),
    (5, '2× thu nhập 1 đêm', 8), (6, 'Vệt Snow Trail', 10), (7, '2 Magnet Glove', 10), (8, '2× thu nhập 1 đêm', 12),
    (9, '2 Banana Peel', 12), (10, '1 Escape Ticket', 14), (11, '3× thu nhập 1 đêm', 14), (12, 'Xe Reindeer Sleigh', 16),
    (13, '2 Rocket Skates', 16), (14, '3× thu nhập 1 đêm', 18), (15, 'Golden Van 15 phút', 18), (16, '2 Escape Ticket', 20),
    (17, '4× thu nhập 1 đêm', 20), (18, '2 Time Freeze', 22), (19, '5× thu nhập 1 đêm', 24), (20, 'Trang phục Santa Thief', 30),
]

# ---------------- Kiếm tiền (web) ----------------
MONETIZE_REWARDED = [
    ('Busted → Escape!', 'Bị tóm', 'Thoát, giữ đồ trên lưng', 'Mỗi đêm 1 lần'),
    ('Kết quả đêm → x2 tiền', 'Màn kết quả', 'Nhân đôi tiền đêm đó (đêm trùm: x3)', 'Mỗi đêm 1 lần'),
    ('Mua đồ nghề', 'Popup mua đồ nghề', 'Nhận 1 đồ nghề miễn phí', 'Không giới hạn, hồi 60 giây'),
    ('Nâng cấp thiếu tiền', 'Màn nâng cấp', 'Mua ngay 1 cấp khi chỉ thiếu ≤ 30% tiền', 'Tối đa 3 lần mỗi giờ'),
    ('Offline earnings x2', 'Popup thu nhập offline', 'Nhân đôi tiền offline', 'Mỗi lần quay lại'),
    ('Quà hằng ngày x2', 'Popup quà hằng ngày', 'Nhân đôi phần tiền', 'Mỗi ngày 1 lần'),
    ('Lucky Crate', 'Hang ổ', 'Mở thùng bí ẩn', 'Mỗi 10 phút chơi'),
    ('Golden Van', 'Hang ổ, nút xe vàng', '×2 giá trị khi cất đồ trong 5 phút', 'Hồi 15 phút'),
]
MONETIZE_MIDGAME = [
    'Chỉ hiện ở điểm nghỉ: sau màn kết quả đêm, lúc chuyển về màn nâng cấp hoặc hang ổ. Không bao giờ hiện trong đêm.',
    'Lần đầu sau khi qua đêm 4 (không làm phiền lúc người chơi còn đang làm quen).',
    'Cách nhau tối thiểu 180 giây (chỉnh từ xa).',
    'Người chơi vừa xem quảng cáo có thưởng trong 60 giây trước đó thì bỏ qua lượt quảng cáo giữa màn này.',
    'Gọi qua CrazyGames SDK: ad.requestAd("midgame"). Tắt nhạc và gọi gameplayStop trước khi hiện, bật lại sau khi xong.',
]
MONETIZE_BANNER = [
    'Chỉ ở hang ổ và màn nâng cấp, không bao giờ trong đêm.',
    'Mặc định tắt. Bật thử bằng cấu hình từ xa sau khi Full Launch nếu không làm giảm thời gian chơi.',
]
MONETIZE_OTHER = [
    'Basic Launch: chưa có SDK và quảng cáo. Mọi nút quảng cáo ẩn đi, phần thưởng tương ứng không có. Thiết kế phải chơi tốt khi không có quảng cáo.',
    'Full Launch: bật CrazyGames SDK, quảng cáo có thưởng và quảng cáo giữa màn. Không dùng quảng cáo mở app (đó là loại của ứng dụng di động).',
    'Mua trong game (IAP) qua Xsolla chỉ khi CrazyGames mời. Chưa thiết kế cho bản này.',
]
REMOTE_CONFIG = [
    'Bật/tắt quảng cáo giữa màn, banner.',
    'Thời điểm quảng cáo giữa màn lần đầu (mặc định sau đêm 4) và khoảng cách giữa 2 lần (mặc định 180 giây).',
    'Hệ số quota mỗi đêm (để chỉnh độ khó mà không cần build lại).',
    'Thời gian event Giáng sinh, số Gift Box mỗi đêm.',
    'Hệ số giá nâng cấp và hệ số thu nhập offline.',
    'Dùng Remote Config của ByteBrew (có sẵn A/B test).',
]

# ---------------- Theo dõi sự kiện ----------------
TRACK = [
    # event, khi nào, [(param, type, ví dụ, mô tả)]
    ('game_load', 'Game tải xong, vào được đêm 1 hoặc hang ổ', [
        ('load_ms', 'number', '2400', 'Thời gian tải tính bằng mili giây'),
        ('device', 'string', 'desktop / mobile', 'Loại thiết bị'),
        ('quality', 'string', 'high / low', 'Mức đồ họa tự chọn lúc đầu')]),
    ('tutorial_step', 'Mỗi bước hướng dẫn hoàn thành', [
        ('step', 'number', '1, 2, 3…', 'Thứ tự bước'),
        ('step_name', 'string', 'move, grab, bank, stack, upgrade', 'Tên bước'),
        ('sec_from_start', 'number', '14', 'Số giây kể từ lúc bắt đầu chơi')]),
    ('night_start', 'Bắt đầu một đêm', [
        ('museum', 'number', '1–5', 'Bảo tàng'), ('night', 'number', '1–50', 'Số đêm'),
        ('attempt', 'number', '1, 2…', 'Lần thử thứ mấy'), ('upgrade_total', 'number', '37', 'Tổng cấp nâng cấp'),
        ('gadgets', 'string', 'smoke,banana', 'Đồ nghề mang theo')]),
    ('night_end', 'Kết thúc một đêm', [
        ('museum', 'number', '1–5', ''), ('night', 'number', '1–50', ''), ('attempt', 'number', '1, 2…', ''),
        ('result', 'string', 'clear / dawn / busted / leave', 'Cách kết thúc'),
        ('haul', 'number', '1250', 'Tổng giá trị đã cất'), ('quota', 'number', '1000', 'Mục tiêu'),
        ('stars', 'number', '0–3', ''), ('duration', 'number', '75', 'Giây'),
        ('items_banked', 'number', '23', ''), ('max_combo', 'number', '9', ''), ('max_alarm', 'number', '0–100', ''),
        ('times_spotted', 'number', '2', 'Số lần bị phát hiện'), ('items_dropped', 'number', '3', 'Số món làm rơi'),
        ('revive_used', 'number', '0 / 1', '')]),
    ('busted', 'Bị tóm', [
        ('night', 'number', '1–50', ''), ('cause', 'string', 'guard / dog / robot / lockdown / vault_door', 'Nguyên nhân'),
        ('carried_value', 'number', '640', 'Giá trị đồ đang ôm')]),
    ('night_first_clear', 'Qua một đêm lần đầu (chỉ ghi 1 lần)', [
        ('night', 'number', '1–50', ''), ('attempts', 'number', '1, 2…', ''),
        ('play_min_total', 'number', '18', 'Tổng phút đã chơi'), ('day', 'number', '0, 1, 2…', 'Ngày thứ mấy kể từ lần đầu chơi')]),
    ('upgrade_buy', 'Mua 1 cấp nâng cấp', [
        ('stat', 'string', 'speed, strength…', ''), ('level', 'number', '12', 'Cấp mới'), ('cost', 'number', '980', ''),
        ('via_ad', 'number', '0 / 1', 'Mua bằng quảng cáo khi thiếu tiền')]),
    ('gadget_use', 'Dùng đồ nghề', [('gadget', 'string', 'smoke_bomb…', ''), ('night', 'number', '', ''),
        ('context', 'string', 'chased / idle / near_laser', 'Tình huống lúc dùng')]),
    ('gadget_get', 'Nhận đồ nghề', [('gadget', 'string', '', ''), ('source', 'string', 'unlock / cash / ad / chest / gift', '')]),
    ('item_first_found', 'Nhặt 1 món lần đầu', [('item_id', 'string', 'm1_trex_skull', ''), ('rarity', 'string', 'C…M', '')]),
    ('ad_rewarded', 'Xem xong quảng cáo có thưởng', [('placement', 'string', 'escape / x2_haul / gadget / upgrade / offline / daily / crate / golden_van', ''),
        ('night', 'number', '', 'Đêm hiện tại')]),
    ('ad_rewarded_offer', 'Nút quảng cáo có thưởng hiện ra', [('placement', 'string', '', 'Để tính tỷ lệ bấm theo từng vị trí')]),
    ('ad_midgame', 'Quảng cáo giữa màn hiện', [('placement', 'string', 'after_night', ''), ('night', 'number', '', '')]),
    ('cash_flow', 'Nhận hoặc tiêu tiền', [('direction', 'string', 'earn / spend', ''), ('source', 'string', 'night / offline / gift / upgrade / gadget…', ''), ('amount', 'number', '', '')]),
    ('feature_open', 'Mở popup hoặc màn hình', [('screen', 'string', 'collection / wardrobe / map / daily_gift / star_chest / event', '')]),
    ('event_step_claim', 'Nhận quà event', [('event', 'string', 'winter_heist', ''), ('step', 'number', '1–20', '')]),
]
USER_PROPS = [
    ('day', 'number', '0, 1, 2…', 'Số ngày kể từ lần chơi đầu'),
    ('museum', 'number', '1–5', 'Bảo tàng cao nhất đã mở'),
    ('night', 'number', '1–50', 'Đêm cao nhất đã qua'),
    ('upgrade_total', 'number', '0–312', 'Tổng cấp nâng cấp'),
    ('ads_rewarded', 'number', '0, 1, 2…', 'Tổng quảng cáo có thưởng đã xem'),
    ('device', 'string', 'desktop / mobile', ''),
]
CG_SDK = [
    ('loadingStart / loadingStop', 'Bắt đầu và xong tải game.'),
    ('gameplayStart', 'Khi người chơi bắt đầu điều khiển trong đêm, và khi tiếp tục sau tạm dừng.'),
    ('gameplayStop', 'Khi hiện màn kết quả, tạm dừng, vào hang ổ, hoặc trước quảng cáo.'),
    ('happytime', 'Lúc vui: qua đêm 3 sao, qua đêm trùm, nhặt món Legendary hoặc Mythic lần đầu.'),
    ('ad.requestAd("rewarded" | "midgame")', 'Hiện quảng cáo. Tắt tiếng game trong lúc quảng cáo.'),
    ('data (lưu đám mây)', 'Lưu tiến trình cho người chơi đăng nhập CrazyGames, ngoài localStorage.'),
]

# ---------------- Giao diện ----------------
SCREENS = [
    # file, tên, [(số, mô tả)]
    ('ui_01_ingame.png', 'Trong đêm (HUD)', [
        (1, 'Đồng hồ đêm: thanh trăng → mặt trời. Còn 15 giây thì nhấp nháy đỏ.'),
        (2, 'Thanh mục tiêu: tiền đã cất / quota, 3 mốc sao ở 1×, 1,5×, 2×.'),
        (3, 'Combo: "COMBO x7", chỉ hiện khi combo ≥ 2.'),
        (4, 'Nút tạm dừng và tắt tiếng.'),
        (5, 'Thanh báo động dọc: xanh, vàng, đỏ, chữ LOCKDOWN khi đầy.'),
        (6, 'Chồng đồ trên lưng + vạch khối lượng (xanh/vàng/đỏ) ngay trên đầu nhân vật.'),
        (7, 'Vòng tiến trình nhặt quanh món đồ, có tên và giá khi đứng gần.'),
        (8, 'Mũi tên chỉ về xe khi đang mang đồ.'),
        (9, 'Joystick ảo (chỉ trên cảm ứng).'),
        (10, 'Nút Chạy nhanh và Vứt đồ (cảm ứng). Trên máy tính hiện gợi ý phím Shift, Q.'),
        (11, '4 ô đồ nghề, số lượng còn lại, phím 1–4.')]),
    ('ui_02_result.png', 'Kết quả đêm', [
        (1, 'Tiêu đề: "NIGHT CLEARED!" (qua) hoặc "THE SUN IS UP!" / "BUSTED!" (không qua).'),
        (2, '3 ngôi sao bay vào lần lượt kèm tiếng.'),
        (3, 'Danh sách món đã cất, gộp theo độ hiếm, món mới có nhãn NEW.'),
        (4, 'Tổng tiền đếm nhảy số, các dòng thưởng: Combo, Big Bank, Meme.'),
        (5, 'Nút "x2 CASH" có biểu tượng quảng cáo (ẩn ở Basic Launch).'),
        (6, 'Nút "CONTINUE" sang màn nâng cấp.')]),
    ('ui_03_busted.png', 'Bị tóm (hồi sinh)', [
        (1, 'Ảnh bảo vệ túm cổ áo nhân vật, chữ "BUSTED!".'),
        (2, 'Giá trị đồ đang ôm sẽ mất: "You will lose $640 of loot".'),
        (3, 'Nút "ESCAPE!" (quảng cáo hoặc Escape Ticket), có vòng đếm ngược 5 giây.'),
        (4, 'Nút "Give up" nhỏ, hiện sau 1,5 giây.')]),
    ('ui_04_upgrade.png', 'Nâng cấp', [
        (1, 'Tiền hiện có.'),
        (2, 'Thẻ nâng cấp: icon, tên, cấp hiện tại/giới hạn, chỉ số trước → sau, giá. Đủ tiền thì nút xanh nảy nhẹ.'),
        (3, 'Thẻ đã chạm giới hạn của bảo tàng: khóa, ghi "Unlock Pharaoh\'s Wing to go higher".'),
        (4, 'Nút quảng cáo "Get it now" trên thẻ chỉ thiếu ≤ 30% tiền.'),
        (5, 'Nút "NEXT NIGHT" (trước khi mở hang ổ) hoặc "HIDEOUT".')]),
    ('ui_05_hideout.png', 'Hang ổ (màn hình chính)', [
        (1, 'Thanh trên: tiền, sao, thu nhập mỗi phút của kệ trưng bày.'),
        (2, 'Cảnh 3D: kệ trưng bày, bệ huyền thoại, xe tải. Kéo để xoay nhẹ.'),
        (3, 'Nút lớn "START HEIST — Night 12".'),
        (4, 'Hàng nút dưới: Upgrades, Gadgets, Collection, Wardrobe, Map.'),
        (5, 'Cột phải: Quà hằng ngày, Rương sao (thanh tiến trình), Event, Lucky Crate, Golden Van.'),
        (6, 'Chấm đỏ thông báo khi có quà chưa nhận hoặc đủ tiền nâng cấp.')]),
    ('ui_06_map.png', 'Bản đồ và chọn đêm', [
        (1, 'Bản đồ thành phố với 5 bảo tàng, bảo tàng khóa có ổ khóa và điều kiện.'),
        (2, 'Bảng chọn đêm của bảo tàng đang chọn: 10 ô đêm, sao đạt được, đêm 5 và 10 có biểu tượng riêng.'),
        (3, 'Thông tin đêm: quota, bảo vệ sẽ gặp, món có thể có.'),
        (4, 'Chọn 4 đồ nghề mang theo (khi đã mở hơn 4 loại).'),
        (5, 'Nút "GO!".')]),
    ('ui_07_gadget_unlock.png', 'Mở khóa đồ nghề', [
        (1, 'Tên và hình đồ nghề xoay.'),
        (2, 'Mô tả 1 câu (tiếng Anh, lấy từ cột popup ở sheet Booster).'),
        (3, '"FREE x2" và nút "TRY IT!" đưa vào dùng ngay.')]),
    ('ui_08_gadget_buy.png', 'Mua đồ nghề', [
        (1, 'Đồ nghề, số lượng đang có.'),
        (2, 'Nút mua bằng tiền (giá theo bảo tàng đang chơi).'),
        (3, 'Nút "FREE" xem quảng cáo.')]),
    ('ui_09_collection.png', 'Bộ sưu tập', [
        (1, 'Tab 5 bảo tàng.'),
        (2, 'Lưới 12 ô: món đã có hiện hình màu và viền theo độ hiếm, món chưa có là bóng đen.'),
        (3, 'Thanh tiến trình bộ sưu tập và thưởng hoàn thành (+10% giá trị).'),
        (4, 'Chi tiết món: tên, giá, khối lượng, kích thước, đặc tính, thu nhập trưng bày.')]),
    ('ui_10_daily_gift.png', 'Quà hằng ngày', [
        (1, '7 ô quà, ô hôm nay sáng, ô đã nhận có dấu tích.'),
        (2, 'Nút "CLAIM" và "x2" (quảng cáo).'),
        (3, 'Chuỗi đăng nhập liên tiếp và mốc thưởng tiếp theo.')]),
    ('ui_11_star_chest.png', 'Rương sao', [
        (1, 'Rương lắc khi đủ sao, bấm để mở.'),
        (2, 'Phần thưởng bay ra lần lượt.'),
        (3, 'Thanh tiến trình tới rương tiếp theo.')]),
    ('ui_12_offline.png', 'Thu nhập khi vắng mặt', [
        (1, '"While you were away…" và thời gian vắng.'),
        (2, 'Số tiền kiếm được (tối đa 2 giờ).'),
        (3, 'Nút "COLLECT" và "x2" (quảng cáo).')]),
    ('ui_13_pause.png', 'Tạm dừng và cài đặt', [
        (1, 'Nút Resume, Restart night, Quit to hideout.'),
        (2, 'Nhạc, âm thanh, đồ họa High/Low, ngôn ngữ (bản đầu chỉ tiếng Anh).'),
        (3, 'Bảng phím điều khiển.')]),
    ('ui_14_event.png', 'Event Winter Heist', [
        (1, 'Thời gian còn lại.'),
        (2, 'Đường tiến trình 20 bước, số Gift Box đã có / cần.'),
        (3, 'Quà các bước, bước đủ điều kiện sáng lên để nhận.')]),
    ('ui_15_wardrobe.png', 'Tủ đồ', [
        (1, 'Nhân vật xoay ở giữa.'),
        (2, 'Tab: Trang phục, Xe tải, Vệt chạy, Khung.'),
        (3, 'Lưới đồ: đã có / khóa (ghi cách mở).')]),
]

# ---------------- Lộ trình ----------------
ROADMAP = [
    ('Ngày 1–2', 'Lõi gameplay', 'Di chuyển, camera, nhặt tự động, chồng đồ lắc, cất đồ ở xe, đồng hồ đêm, quota và sao, 1 layout bảo tàng 1 dựng bằng module.'),
    ('Ngày 3–4', 'Bảo vệ và báo động', 'Bảo vệ ngủ gật, đi tuần, đèn pin, camera, laser, thang báo động, bị tóm. 10 đêm của bảo tàng 1.'),
    ('Ngày 5', 'Nâng cấp và kinh tế', '8 nâng cấp, màn nâng cấp, kết quả đêm, lưu tiến trình, Smoke Bomb, Banana Peel, Magnet Glove.'),
    ('Ngày 6', 'Hoàn thiện cảm giác', 'Âm thanh, hiệu ứng, combo, hướng dẫn đêm 1–3, tối ưu cho Chromebook và điện thoại.'),
    ('Ngày 7', 'Basic Launch', 'Gắn ByteBrew (sự kiện ở sheet Event tracking), làm ảnh bìa, đăng lên CrazyGames. Chưa có SDK và quảng cáo.'),
    ('Ngày 8–14', 'Cập nhật trong Basic Launch', 'Mỗi 1–2 ngày một bản: sửa chỗ người chơi bỏ theo phễu ByteBrew, thêm hang ổ, bộ sưu tập, bảo tàng 2, quà hằng ngày, rương sao, event Giáng sinh.'),
    ('Ngày 15–21', 'Cập nhật tiếp', 'Bảo tàng 3–5 tùy số liệu. Nếu tỷ lệ chơi quá 1 phút dưới 80% thì dừng thêm nội dung, tập trung sửa 2 phút đầu.'),
    ('Full Launch', 'Bật kiếm tiền', 'CrazyGames SDK: quảng cáo có thưởng, quảng cáo giữa màn, lưu đám mây, các lệnh gameplayStart/Stop, happytime. Remote Config ByteBrew.'),
]
CUT_FROM_TEMPLATE = [
    ('Bảng xếp hạng / Weekly contest', 'Bỏ ở bản đầu', 'Cần máy chủ, mà người chơi web ít quay lại theo tuần. Xem lại khi D7 tốt.'),
    ('Nhiệm vụ hằng ngày', 'Bỏ ở bản đầu', 'Vòng nâng cấp và bộ sưu tập đã đủ mục tiêu. Có thể thêm sau nếu D1 thấp.'),
    ('Thử thách 7 ngày theo mùa', 'Bỏ', 'Event Giáng sinh chỉ giữ thanh tiến trình nhặt Gift Box, đủ đơn giản để làm trong 1 ngày.'),
    ('Rương theo level', 'Gộp vào rương sao', 'Một loại rương cho dễ hiểu; sao vừa thưởng vừa khuyến khích chơi lại lấy 3 sao.'),
    ('Mạng / tim (unlimited live)', 'Bỏ', 'Game web không nên chặn người chơi chờ hồi mạng; thua thì chơi lại ngay.'),
    ('Quảng cáo mở app (AOA)', 'Bỏ', 'Chỉ có trên ứng dụng di động.'),
]

FEEDBACK_EXAMPLE = (1, 'Ví dụ: Đêm 2 chồng đồ đổ quá dễ khi rẽ, người chơi mới không hiểu vì sao rơi đồ.', 'Quay màn hình 0:42', 'Đang sửa', 'Giảm hệ số lắc đêm 1–3, thêm chữ "Too tall! Slow down" khi lắc > 60%.')
