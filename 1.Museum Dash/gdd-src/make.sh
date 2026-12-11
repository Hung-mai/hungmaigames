#!/usr/bin/env bash
# Tạo lại "GDD Museum Dash.xlsx" từ đầu. CẢNH BÁO: ghi đè mọi chỉnh sửa tay trong file xlsx.
# Cần: python3 -m venv .venv && .venv/bin/pip install openpyxl pillow formulas
set -euo pipefail
cd "$(dirname "$0")"
PY=${PY:-.venv/bin/python}
OUT="../GDD Museum Dash.xlsx"
$PY final2.py > /dev/null      # mô phỏng kinh tế -> nights.json
$PY wire.py > /dev/null        # vẽ khung giao diện -> ui/
$PY build.py "$OUT"            # tạo file xlsx
$PY verify2.py "$OUT"          # tính mọi công thức, báo lỗi
$PY inject.py "$OUT"           # ghi giá trị đã tính vào file
rm -f "$OUT.vals.json"
