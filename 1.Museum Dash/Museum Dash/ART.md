# Museum Dash: quy tắc đồ họa

Mọi asset (3D, icon 2D, giao diện, hiệu ứng, ảnh bìa) đều dựng bằng code. Không có file mô hình hay ảnh texture (vân bề mặt vẽ bằng shader), nên bản build chỉ khoảng 0,9 MB.

## Xem asset

```bash
npm install
npm run dev
```

Mở `http://localhost:5173/gallery.html`. Trang có 8 tab:

| Tab | Nội dung |
|---|---|
| Characters | 6 trang phục người chơi, 7 loại bảo vệ, chó. Đổi tư thế: idle, walk, run, carry, carryRun, sneak, grab, sleep, busted, cheer |
| Items | 64 đồ vật (60 món của 5 bảo tàng và 4 món event). Bấm vào một món để xem trên bệ; người chơi bên trái đỡ chồng 5 món vừa chọn |
| Museums | Màn chơi đủ tỷ lệ của 5 bảo tàng (bãi xe → sảnh 20×18 m → hành lang 12×16 m → phòng sâu 16×14 m) và hang ổ. 4 góc camera: camera trong game, chéo trên cao, mặt tiền từ bãi xe, toàn màn |
| Props | 176 mô hình: bộ khối dựng bảo tàng (20 loại × 5 bảo tàng), đồ trang trí, an ninh và bẫy, xe, hang ổ, ngoài trời, đế độ hiếm, tiền tệ, đồ nghề, icon nâng cấp |
| VFX | 11 hiệu ứng hạt, vòng nhặt đồ, vòng độ hiếm, nón đèn pin |
| Icons | Biểu tượng SVG của giao diện và icon chụp từ mô hình 3D. Nút xuất PNG 256 px vào `art/icons/` |
| UI | 15 màn hình theo sheet UIUX của GDD, khung 1280×720. Phím ←/→ để chuyển màn |
| Cover | Cảnh ảnh bìa. Nút xuất 3 cỡ CrazyGames vào `art/covers/` |

Trong console của trang, `shot('ten')` lưu khung 3D đang xem vào `art/screens/ten.png`. Lưu file chỉ chạy được khi dùng `npm run dev`.

## Phong cách

**Mốc chất lượng:** ngang các game Roblox top như Rob a Garden. Khối đơn giản nhưng cảnh phải dày chi tiết: cạnh vát, bề mặt có vân, ánh sáng tươi, biển tên, nhãn nổi, nhiều đồ trang trí.

- **Khối vuông kiểu Roblox, cạnh vát.** Nhân vật ghép từ hộp, mặt vẽ trên đầu vuông (mắt có đốm sáng, lông mày, má hồng). Mọi hộp có cạnh từ 5 cm trở lên tự được vát (`chamferBox`, 44 tam giác) nên nhìn tròn cạnh như khối Roblox. Đặt `bv` trên từng khối để vát nhiều hơn hoặc 0 để tắt.
- **Vân bề mặt vẽ bằng shader, không dùng ảnh.** Mỗi khối có thể mang một vân (`PAT` trong `build.ts`): đinh nổi, ván gỗ, gạch lát, gạch xây, vữa, đá cẩm thạch, vải, ốp tường, kim loại, lá, đá, gạch nhỏ, sọc. Gán bằng `pat(PAT.x, [...])` hoặc `t:` trên từng khối. Vân tính theo tọa độ vật thể nên không cần UV.
- **Trời hoàng hôn tươi.** Vòm trời gradient tím xanh → hồng cam, có sao, trăng và mây khối (`look.ts`). Đèn chính trắng ấm, đèn hắt xanh nhạt, bóng đổ mềm, tone mapping Neutral. Trong nhà tường màu pastel, sàn sáng, đèn rọi trên từng bệ. Laser và báo động màu đỏ. Không để cảnh tối.
- **Chữ trong cảnh.** Biển tên khu (`makeSign`) trên mỗi cổng vòm, băng rôn có hình vẽ trên tường, nhãn nổi (`makeLabel`) trên đồ dưới sàn: dòng độ hiếm tô màu và tên đồ. Nhãn "YOU" xanh lá trên đầu người chơi khi xem màn chơi (trong HUD đã có thanh chồng đồ nên ẩn).
- **Không dùng tài sản của Roblox:** không logo, không avatar mặc định, không file texture của Roblox, không font của Roblox. Vân đinh nổi do mình tự vẽ bằng shader nên được dùng (chỉ dùng ở bãi xe, cỏ và sàn bảo tàng Cosmos).
- **Hợp PEGI 12:** không vũ khí, không máu. Bị bắt chỉ là bảo vệ túm cổ áo.

## Kích thước (đơn vị mét)

- Mặt sàn ở y = 0. Khối sàn dày 0,1 m nằm bên dưới.
- Nhân vật cao khoảng 2,2 m: giày 0,18, hông 0,84, cổ 1,58, đầu 0,6 × 0,56. Mặt nhân vật hướng +z.
- Tường cao 7,8 m (3 tầng khối 2,6 m), dày 0,3 m, ô lưới 2 m. Tầng dưới có chân tường ốp và nẹp, tầng giữa xen cửa sổ, trên cùng là gờ mái và mái kính. Cổng vòm rộng 8,2 m, xà ở 5,2 m.
- Màn chơi theo GDD: bãi xe 20 × 12 m, sảnh 20 × 18 m, hành lang 12 × 16 m, phòng sâu 16 × 14 m sau lưới laser. Dựng trong `museumLevel(m)` (`src/art/level.ts`).
- **Camera trong game:** sau lưng, hướng cố định (không xoay theo người chơi), cao 6,6 m, lùi 10,8 m, nhìn chúc khoảng 18–22°, fov 55. Tường phía camera ẩn khi camera ở trong nhà.
- Bệ trưng bày cao 0,9 m. Đồ vật từ 0,2 m (thìa vàng) tới 1,5 m (quan tài).
- **Chồng đồ:** đặt ngay trên đỉnh đầu, hai tay giơ thẳng đỡ. Đồ trên chồng to gấp 1,25 lần đồ dưới sàn cho dễ đọc. Gọi `wobble()` mỗi khung hình để chồng đồ lắc.
- **Đồ dưới sàn:** to gấp 1,35 lần, đặt trên đế tròn viền phát sáng màu độ hiếm (`pad_C` … `pad_M`), nhãn nổi phía trên.

## Màu

Bảng màu nằm trong `src/art/style.ts`. Khi thêm mô hình, dùng màu có sẵn trong `P` trước, chỉ tự đặt màu khi thật cần.

| Độ hiếm | Màu | Dùng ở |
|---|---|---|
| Common | `#b0b7c3` | vòng dưới đồ, nền ô icon, chữ |
| Uncommon | `#5bd16e` | |
| Rare | `#3fa9ff` | |
| Epic | `#a35bff` | |
| Legendary | `#ffc93c` | |
| Mythic | `#ff4d6d` | |

Mỗi bảo tàng có bộ màu sàn, tường, chân tường, viền, điểm nhấn, đèn, vân sàn và vân tường, kiểu trời riêng (`MUSEUM` trong `style.ts`). Bảng màu sáng kiểu pastel: Dino xanh bạc hà và sàn gạch cam, Pharaoh cát vàng và chân tường xanh dương, Gallery trắng kem với sàn gỗ, Treasury tím với sàn cẩm thạch, Cosmos xanh tím với sàn đinh nổi.

## Cách dựng mô hình

- Một mô hình là danh sách khối (`Part`) đăng ký bằng `define(id, () => [...])`. Các hàm viết tắt: `B` hộp, `C` trụ, `K` nón, `S` cầu, `T` xuyến, `O` bát diện.
- Mỗi khối có một trong 3 chế độ: đặc (mặc định), `GLOW` phát sáng (không bị ánh sáng ảnh hưởng), `GLASS` kính trong.
- `bake()` gộp cả mô hình thành tối đa 3 lưới, tương ứng 3 chế độ, nên mỗi mô hình tốn tối đa 3 lần vẽ. `model(id)` trả về bản sao dùng chung hình học.
- **Mã id:** `m{bảo tàng}_{01–12}` cho đồ vật, khớp sheet Item của GDD; `ev_*` đồ event; khối dựng bảo tàng `{loại}_{1–5}` với loại là floor, wall, wallup, window, cornice, column, arch, pedestal, case, lamp, rope, bench, runner, stage, roof, spot, plant, info, bin, exit; `deco_*` trang trí; `sec_*` an ninh; `van_*` xe; `hide_*` hang ổ; `out_*` ngoài trời; `pad_{C,U,R,E,L,M}` đế độ hiếm; `cur_*` tiền tệ và rương; `gad_*` đồ nghề; `upg_*` icon nâng cấp.
- `wrap(id, f)` sửa lại mô hình đã đăng ký (ví dụ gán vân cho mô hình cũ ở cuối `props.ts`).

**Số tam giác hiện tại:**

| Loại | Số lượng | Trung bình | Nhiều nhất |
|---|---|---|---|
| Đồ vật | 64 | 337 | 1012 (túi quà Santa) |
| Mô hình khác | 176 | 259 | 1000 (dây đèn hang ổ) |
| Trong đó khối dựng bảo tàng | 100 | 198 | 648 (cửa sổ) |
| Nhân vật | 13 | 1709 | 2204 (đội trưởng bảo vệ) |

Một màn chơi đủ (bảo tàng 1) có khoảng 129 nghìn tam giác và 1.340 khối. Giới hạn khi thêm mới: đồ vật dưới 1.100, nhân vật dưới 2.500, khối dựng phòng dưới 700. Cầu và trụ để 8–12 cạnh là đủ.

**Việc bắt buộc khi viết code game:** gộp toàn bộ khối tĩnh của màn (sàn, tường, mái, trang trí) thành vài lưới theo vật liệu (mọi mô hình chỉ dùng 3 vật liệu chung) hoặc dùng `InstancedMesh`, để còn dưới khoảng 100 lần vẽ. 1.340 lần vẽ như trang xem asset sẽ chậm trên Chromebook.

## Hoạt ảnh và hiệu ứng

- Nhân vật có 6 khớp (thân, đầu, 2 tay, 2 chân), tư thế tính bằng code trong `animate()`. Không có file animation.
- Hạt dùng 1 lần vẽ cho mỗi loại texture (texture vẽ bằng canvas), tối đa 400 hạt mỗi loại.
- Nón đèn pin vẽ 2 lớp: nón 3D mờ và vệt sáng trên sàn mờ dần ra xa. Ảnh bìa không dùng nón 3D vì nhìn ngang bị lộ.

## Giao diện

- Thiết kế ở khung 1280×720, co giãn giữ tỉ lệ 16:9 (`fit()` trong `src/ui/kit.ts`).
- Chữ tiêu đề Lilita One, chữ thường Nunito 700–900. Font đóng gói kèm game (chỉ bộ ký tự latin, khoảng 100 KB).
- Nút dày có gờ dưới, viền mực `#1a1f3d` 3 px, bấm thì lún xuống. Màu: xanh lá là hành động chính, xanh dương là phụ, vàng là mua, đỏ là thoát hoặc nguy hiểm.
- Nút có quảng cáo mang nhãn ▶ AD ở góc trên phải. Ở Basic Launch ẩn các nút này.
- Icon đồ vật chụp từ mô hình 3D lúc chạy (`icon(id)` trong `src/art/icons.ts`), có bộ nhớ đệm.

## Ảnh bìa

Ảnh bìa dùng chính màn Dino Hall ở chế độ bìa: `museumLevel(1, true)` bỏ bục giữa, tường mặt tiền và nhãn; kẻ trộm chạy về phía camera đỡ chồng 6 món, 2 bảo vệ đuổi phía sau. Ảnh xuất ra nằm ở `art/covers/`:

- `cover_1920x1080.png`: logo góc trên phải.
- `cover_800x1200.png` và `cover_800x800.png`: logo ở dưới để không che chồng đồ.

## Thư mục

```
src/art/style.ts       bảng màu, độ hiếm, màu từng bảo tàng, ánh sáng
src/art/build.ts       bộ dựng khối, cạnh vát, vân bề mặt (shader), vật liệu, mặt nhân vật
src/art/look.ts        renderer, bầu trời, mây, nhãn nổi, biển tên, băng rôn
src/art/characters.ts  nhân vật, bảo vệ, chó, tư thế, chồng đồ
src/art/items.ts       64 đồ vật
src/art/props.ts       176 mô hình khác
src/art/vfx.ts         hạt, vòng nhặt đồ, vòng độ hiếm, nón đèn pin
src/art/icons.ts       chụp mô hình thành icon PNG
src/art/scenes.ts      ánh sáng, hang ổ
src/art/level.ts       màn chơi đủ tỷ lệ của 5 bảo tàng, camera trong game, cảnh ảnh bìa
src/ui/ui.css          bộ giao diện
src/ui/glyphs.ts       biểu tượng SVG
src/ui/kit.ts          hàm dựng nút, bảng, thanh, ô đồ
src/ui/screens.ts      15 màn hình mẫu
src/gallery.ts         trang xem asset (không đưa vào bản phát hành)
art/covers/            ảnh bìa đã xuất
```
