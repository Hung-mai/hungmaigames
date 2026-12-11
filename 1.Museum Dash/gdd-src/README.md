# gdd-src

Nguồn để tạo lại file `../GDD Museum Dash.xlsx`.

File xlsx là bản chính: sửa trực tiếp trong Excel hoặc Google Sheets là được. Chỉ dùng thư mục này khi muốn chạy lại mô phỏng kinh tế hoặc tạo lại cả file. Chạy `make.sh` sẽ **ghi đè** mọi chỉnh sửa tay trong file xlsx.

| File | Nội dung |
|---|---|
| `data.py` | Toàn bộ nội dung thiết kế: tổng quan, gameplay, bảo tàng, 60 đồ vật, bảo vệ, đồ nghề, event, kiếm tiền, sự kiện tracking, mô tả giao diện |
| `sim.py`, `sim2.py`, `final2.py` | Mô phỏng kinh tế 50 đêm. `final2.py` là file chạy, ghi `nights.json` (quota, số lần thử, phút chơi) |
| `wire.py` | Vẽ 15 khung giao diện và sơ đồ Dino Hall vào `ui/` |
| `build.py` | Tạo file xlsx từ `data.py`, `nights.json`, `ui/` |
| `verify2.py` | Tính mọi công thức trong file bằng thư viện `formulas`, báo ô lỗi |
| `inject.py` | Ghi giá trị đã tính vào file để trình xem không tự tính vẫn thấy số |

Cài đặt một lần:

```bash
python3 -m venv .venv && .venv/bin/pip install openpyxl pillow formulas
```

Tạo lại file:

```bash
./make.sh
```
