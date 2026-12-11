# -*- coding: utf-8 -*-
"""Tạo file GDD Museum Dash.xlsx từ data.py, nights.json và ảnh trong ui/."""
import json, math, os, sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.drawing.image import Image as XLImage
from openpyxl.utils import get_column_letter as CL
from openpyxl.workbook.properties import CalcProperties
from openpyxl.worksheet.properties import PageSetupProperties
from openpyxl.worksheet.hyperlink import Hyperlink

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import data as D

OUTFILE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'GDD Museum Dash.xlsx')
NIGHTS = json.load(open(os.path.join(HERE, 'nights.json')))
UI = os.path.join(HERE, 'ui')

BLUE = '0000FF'; GREEN_LINK = '008000'
F_HEAD = 'B6D7A8'; F_SEC = 'B7B7B7'; F_GRAY = 'D9D9D9'; F_BOSS = 'EA9999'; F_MID = 'B4A7D6'; F_GIFT = '93C47D'
F_CALC = 'EFEFEF'; F_NOTE = 'FFF2CC'
thin = Side(style='thin', color='999999')
BORDER = Border(left=thin, right=thin, top=thin, bottom=thin)
WRAP = Alignment(wrap_text=True, vertical='top')
CENTER = Alignment(wrap_text=True, vertical='center', horizontal='center')

wb = Workbook()
ORDER = ['Tổng quan', 'Gameplay', 'Map', 'Item', 'Upgrade', 'Guard', 'Booster', 'Lv', 'Combo', 'Economy',
         'Monetize', 'Event ingame', 'Xmas Heist', 'Cosmetic', 'Event tracking', 'UIUX', 'Roadmap', 'feedback']
TAB = {'Tổng quan': '1F4E79', 'Gameplay': '2E75B6', 'Map': '2E75B6', 'Item': '2E75B6', 'Upgrade': 'C55A11',
       'Guard': '2E75B6', 'Booster': '2E75B6', 'Lv': 'C55A11', 'Combo': '2E75B6', 'Economy': 'C55A11',
       'Monetize': 'BF9000', 'Event ingame': '548235', 'Xmas Heist': '548235', 'Cosmetic': '548235',
       'Event tracking': '7F7F7F', 'UIUX': '7030A0', 'Roadmap': '1F4E79', 'feedback': '7F7F7F'}
WS = {}
for i, n in enumerate(ORDER):
    ws = wb.active if i == 0 else wb.create_sheet()
    ws.title = n
    ws.sheet_properties.tabColor = TAB[n]
    WS[n] = ws


def fill(c):
    return PatternFill('solid', start_color=c, end_color=c)


def put(ws, r, c, v, bold=False, color=None, italic=False, size=10, bg=None, align=WRAP, border=True, fmt=None):
    cell = ws.cell(row=r, column=c, value=v)
    cell.font = Font(name='Arial', size=size, bold=bold, italic=italic, color=color)
    if align is not None:
        cell.alignment = align
    if bg:
        cell.fill = fill(bg)
    if border:
        cell.border = BORDER
    if fmt:
        cell.number_format = fmt
    return cell


def title(ws, text, sub=None):
    put(ws, 1, 1, text, bold=True, size=16, border=False, align=Alignment(vertical='center'))
    ws.row_dimensions[1].height = 26
    if sub:
        put(ws, 2, 1, sub, italic=True, color='595959', border=False, align=Alignment(vertical='top'))


def header(ws, r, labels, c0=1, bg=F_HEAD):
    for i, lab in enumerate(labels):
        put(ws, r, c0 + i, lab, bold=True, bg=bg, align=CENTER)


def section(ws, r, text, ncols=4, bg=F_SEC, c0=1):
    for c in range(c0, c0 + ncols):
        put(ws, r, c, text if c == c0 else None, bold=True, size=11, bg=bg, border=False)
    return r + 1


def widths(ws, ws_w):
    for k, v in ws_w.items():
        ws.column_dimensions[k].width = v


def rows_text(ws, r, rows, cols=None, bgs=None):
    for row in rows:
        for j, v in enumerate(row):
            put(ws, r, 1 + j, v, bg=(bgs[j] if bgs else None))
        r += 1
    return r


def bullets(ws, r, items, c=1, merge_to=None):
    for t in items:
        put(ws, r, c, '• ' + t, border=False)
        if merge_to:
            ws.merge_cells(start_row=r, start_column=c, end_row=r, end_column=merge_to)
        r += 1
    return r


SPECIAL_ROWS = {}  # sheet -> set of rows not to auto-size

# ======================= Economy (tham số dùng chung) =======================
E = WS['Economy']
title(E, 'Economy: tham số cân bằng dùng chung',
      'Chữ xanh dương = số nhập tay, sửa để cân bằng. Chữ đen = công thức. Chữ xanh lá = lấy từ sheet khác. Các sheet Item, Upgrade, Lv, Booster, Map, Guard đọc số từ đây.')
E.merge_cells('A2:K2')
r = section(E, 4, '1. Độ hiếm', 8)
header(E, 5, ['Mã', 'Tên', 'Màu', 'Giá trị gốc ($, bảo tàng 1)', 'Viền / hiệu ứng', 'Khối lượng TB (kg)', 'Kích thước TB (ô)', 'Thời gian nhặt TB (s)'])
for i, (code, name, col, val, eff) in enumerate(D.RARITY):
    rr = 6 + i
    put(E, rr, 1, code, bold=True, align=CENTER)
    put(E, rr, 2, name)
    put(E, rr, 3, col, bg=col.lstrip('#').upper())
    put(E, rr, 4, val, color=BLUE, fmt='#,##0')
    put(E, rr, 5, eff)
    for j, colm in enumerate(('H', 'I', 'J')):
        put(E, rr, 6 + j, f'=AVERAGEIF(Item!$E$4:$E$63,$A{rr},Item!${colm}$4:${colm}$63)', fmt='0.0')
RAR_CODES = 'Economy!$A$6:$A$11'; RAR_VALS = 'Economy!$D$6:$D$11'

r = section(E, 13, '2. Bảo tàng', 8)
header(E, 14, ['#', 'Tên', 'Hệ số giá trị đồ', 'Hệ số kích thước bản đồ', 'Hệ số tốc độ bảo vệ', 'Đêm', 'Mở khóa'])
GSPEED = [1.0, 1.2, 1.35, 1.5, 1.6]; MSCALE = [1.0, 1.1, 1.2, 1.3, 1.4]
for i, m in enumerate(D.MUSEUMS):
    rr = 15 + i
    put(E, rr, 1, m['id'], align=CENTER); put(E, rr, 2, m['name'])
    put(E, rr, 3, m['mult'], color=BLUE, fmt='0"x"')
    put(E, rr, 4, MSCALE[i], color=BLUE, fmt='0.0"x"')
    put(E, rr, 5, GSPEED[i], color=BLUE, fmt='0.00"x"')
    put(E, rr, 6, m['nights']); put(E, rr, 7, m['unlock'])
MUS_MULT = 'Economy!$C$15:$C$19'

r = section(E, 21, '3. Khu trong bảo tàng và tỷ lệ độ hiếm', 11)
header(E, 22, ['Khu', 'Khoảng cách tới xe (m, bảo tàng 1)', 'C', 'U', 'R', 'E', 'L', 'M', 'Tổng tỷ lệ', 'Giá trị TB 1 món ($, bảo tàng 1)', 'Mở từ đêm (trong bảo tàng)'])
ZD = [('Trước', 12, 1), ('Giữa', 24, 3), ('Sâu', 38, 6)]
for i, ((zn, dist, opn), (k, mix)) in enumerate(zip(ZD, D.ZONE_MIX.items())):
    rr = 23 + i
    put(E, rr, 1, zn); put(E, rr, 2, dist, color=BLUE)
    for j, code in enumerate('CURELM'):
        put(E, rr, 3 + j, mix.get(code, 0), color=BLUE, fmt='0%')
    put(E, rr, 9, f'=SUM(C{rr}:H{rr})', fmt='0%')
    put(E, rr, 10, f'=C{rr}*$D$6+D{rr}*$D$7+E{rr}*$D$8+F{rr}*$D$9+G{rr}*$D$10+H{rr}*$D$11', fmt='#,##0.0')
    put(E, rr, 11, opn, color=BLUE, align=CENTER)
put(E, 26, 1, 'Mythic không sinh ngẫu nhiên: chỉ có 1 món trùm ở đêm 10 (xem Gameplay, mục Sinh đồ).', italic=True, color='595959', border=False)

r = section(E, 28, '4. Sao', 4)
header(E, 29, ['Sao', 'Hệ số so với mục tiêu (quota)', 'Ghi chú'])
for i, (st, k, note) in enumerate(((1, 1.0, 'Qua đêm'), (2, 1.5, ''), (3, 2.0, 'Tổng 150 sao cho 50 đêm, dùng mở rương sao'))):
    put(E, 30 + i, 1, f'{st} sao', align=CENTER); put(E, 30 + i, 2, k, color=BLUE, fmt='0.0"x"'); put(E, 30 + i, 3, note)
STAR2 = 'Economy!$B$31'; STAR3 = 'Economy!$B$32'

r = section(E, 34, '5. Hằng số khác', 4)
header(E, 35, ['Tham số', 'Giá trị', 'Đơn vị', 'Ghi chú'])
CONST = [
    ('display_rate', 'Thu nhập trưng bày', 0.01, '% giá trị / phút', 'Mỗi món trong hang ổ', '0.0%'),
    ('offline_cap', 'Giới hạn thu nhập offline', 120, 'phút', '2 giờ', '0'),
    ('set_bonus', 'Thưởng đủ bộ sưu tập', 0.10, '% giá trị', 'Áp dụng cho đồ của bảo tàng đó', '0%'),
    ('bigbank_n', 'Big Bank: số món tối thiểu', 5, 'món', 'Cất cùng lúc', '0'),
    ('bigbank_bonus', 'Big Bank: thưởng', 0.10, '% giá trị', 'Của lượt cất đó', '0%'),
    ('fragile_left', 'Đồ dễ vỡ khi vỡ còn', 0.20, '% giá trị', '', '0%'),
    ('mythic_share', 'Giá trị món trùm', 0.40, '% quota đêm 10', 'Dùng tính hệ số giá món Mythic ở sheet Item', '0%'),
    ('gift_avg', 'Gift Box trung bình mỗi đêm (event)', 4, 'hộp', 'Rải 3–5 hộp', '0'),
    ('gadget_uses', 'Số lần dùng mỗi loại đồ nghề / đêm', 3, 'lần', '', '0'),
    ('sprint_mult', 'Hệ số chạy nhanh', 1.5, 'x tốc độ', '', '0.0"x"'),
    ('load_slow', 'Chậm tối đa khi mang đầy', 0.40, '% tốc độ', 'Tốc độ thực = tốc độ × (1 − 0,4 × kg / sức mang)', '0%'),
    ('night_overhead', 'Thời gian ngoài đêm (kết quả, nâng cấp)', 18, 'giây / đêm', 'Dùng trong mô phỏng', '0'),
]
CREF = {}
for i, (key, name, val, unit, note, fmt) in enumerate(CONST):
    rr = 36 + i
    put(E, rr, 1, name); put(E, rr, 2, val, color=BLUE, fmt=fmt); put(E, rr, 3, unit); put(E, rr, 4, note)
    CREF[key] = f'Economy!$B${rr}'
rr = 36 + len(CONST) + 1
r = section(E, rr, '6. Cách đặt mục tiêu (quota) mỗi đêm', 4)
header(E, r, ['Đêm trong bảo tàng', 'Quota = hệ số × thu nhập dự kiến', 'Loại đêm'])
QF = {1: 0.55, 2: 0.7, 3: 0.75, 4: 0.75, 5: 0.9, 6: 0.75, 7: 0.8, 8: 0.8, 9: 0.85, 10: 1.05}
for n in range(1, 11):
    put(E, r + n, 1, n, align=CENTER); put(E, r + n, 2, QF[n], color=BLUE, fmt='0.00')
    put(E, r + n, 3, 'Trùm' if n == 10 else ('Khó' if n == 5 else 'Thường'), bg=F_BOSS if n == 10 else (F_MID if n == 5 else None))
r = r + 11
put(E, r, 1, 'Quota ở sheet Lv lấy từ mô phỏng theo bảng này, làm tròn 2 chữ số, và không thấp hơn đêm trước × 1,05. Đêm 1 cố định $100. Quota đêm trùm không vượt 92% thu nhập khi đã nâng cấp tối đa trong bảo tàng đó.', italic=True, color='595959', border=False)
E.merge_cells(start_row=r, start_column=1, end_row=r, end_column=8)
r += 2
r = section(E, r, '7. Kết quả mô phỏng theo bảo tàng (từ sheet Lv)', 8)
header(E, r, ['Bảo tàng', 'Phút chơi (chỉ tính trong đêm + 18 s mỗi đêm)', 'Tổng lần thử', 'Lần thử TB mỗi đêm', 'Thu nhập đêm đầu ($)', 'Thu nhập đêm trùm ($)', 'Tổng cấp nâng cấp cuối bảo tàng'])
sim0 = r + 1
for k in range(1, 6):
    rr = r + k
    put(E, rr, 1, D.MUSEUMS[k - 1]['name'])
    put(E, rr, 2, f'=Lv!$Q${3 + 10 * k}' + (f'-Lv!$Q${3 + 10 * (k - 1)}' if k > 1 else ''), color=GREEN_LINK, fmt='0.0')
    put(E, rr, 3, f'=SUMIF(Lv!$B$4:$B$53,{k},Lv!$O$4:$O$53)', fmt='0')
    put(E, rr, 4, f'=C{rr}/COUNTIF(Lv!$B$4:$B$53,{k})', fmt='0.0')
    put(E, rr, 5, f'=Lv!$M${4 + 10 * (k - 1)}', color=GREEN_LINK, fmt='#,##0')
    put(E, rr, 6, f'=Lv!$M${3 + 10 * k}', color=GREEN_LINK, fmt='#,##0')
    put(E, rr, 7, f'=Lv!$R${3 + 10 * k}', color=GREEN_LINK, fmt='0')
rr = r + 6
put(E, rr, 1, 'Tổng', bold=True)
put(E, rr, 2, f'=SUM(B{r + 1}:B{r + 5})', bold=True, fmt='0.0')
put(E, rr, 3, f'=SUM(C{r + 1}:C{r + 5})', bold=True, fmt='0')
put(E, rr, 4, f'=C{rr}/50', bold=True, fmt='0.0')
r = rr + 2
r = section(E, r, '8. Giả định của mô phỏng (cần kiểm chứng bằng số liệu thật)', 8)
for t in [
    'Mô phỏng bằng Python: mỗi chuyến đi từ xe tới 1 khu, nhặt đầy theo sức mang và thăng bằng, quay về. Chọn khu cho thu nhập kỳ vọng cao nhất.',
    'Thời gian 1 chuyến = đường đi / tốc độ + số món × (thời gian nhặt + 1,5 m / tốc độ) + đường về / tốc độ khi mang + 0,5 s cất đồ.',
    'Rủi ro bị tóm mỗi chuyến: khu trước 2%, giữa 6%, sâu 11%; tăng 10% mỗi đêm trong bảo tàng và 15% mỗi bảo tàng; Soft Shoes giảm.',
    'Người chơi dùng hết tiền mua nâng cấp rẻ nhất trước. Cấp tối đa bị khóa theo bảo tàng (sheet Upgrade).',
    'Mô phỏng giả định người chơi đi đường tối ưu. Người thật chậm hơn, nên số lần thử thật sẽ cao hơn. Chỉnh hệ số quota bằng Remote Config sau khi có số liệu ByteBrew.',
    'Mục tiêu nhịp chơi: bảo tàng 1 khoảng 15 phút (đủ cho 1 lần chơi đầu), đêm trùm cần 2–4 lần thử, đêm thường qua ở lần 1.',
]:
    put(E, r, 1, '• ' + t, border=False); E.merge_cells(start_row=r, start_column=1, end_row=r, end_column=11); r += 1
widths(E, {'A': 22, 'B': 20, 'C': 14, 'D': 16, 'E': 24, 'F': 14, 'G': 16, 'H': 14, 'I': 12, 'J': 18, 'K': 16})

# ======================= Item =======================
IT = WS['Item']
title(IT, 'Item: đồ vật trong game (60 món, 12 món mỗi bảo tàng)',
      'Giá trị = giá trị gốc theo độ hiếm (Economy) × hệ số giá riêng × hệ số bảo tàng. Sửa cột chữ xanh để cân bằng. Hệ số món Mythic tự tính để món trùm bằng 40% quota đêm 10.')
IT.merge_cells('A2:O2')
header(IT, 3, ['ID', 'Tên (EN, trong game)', 'Tên tiếng Việt', 'Bảo tàng', 'Độ hiếm', 'Hệ số giá riêng', 'Giá trị ($)',
               'Khối lượng (kg)', 'Kích thước (ô)', 'Thời gian nhặt (s)', 'Đặc tính', 'Khu xuất hiện', 'Giá trị / kg',
               'Thu nhập trưng bày ($/phút)', 'Gợi ý dựng mô hình khối'])
ZONE_OF = {'C': 'Trước, Giữa', 'U': 'Trước, Giữa', 'R': 'Trước (ít), Giữa, Sâu', 'E': 'Giữa, Sâu', 'L': 'Sâu', 'M': 'Chỉ đêm 10, bệ giữa khu sâu'}
RCOL = {c[0]: c[2].lstrip('#') for c in D.RARITY}
r = 4
for m in range(1, 6):
    for i, (en, vn, rar, mult, kg, size, grab, sp, model) in enumerate(D.ITEMS[m]):
        put(IT, r, 1, f'm{m}_{i + 1:02d}')
        put(IT, r, 2, en, bold=True); put(IT, r, 3, vn)
        put(IT, r, 4, m, align=CENTER)
        put(IT, r, 5, rar, bold=True, align=CENTER, bg=RCOL[rar])
        if rar == 'M':
            put(IT, r, 6, f'=ROUND({CREF["mythic_share"]}*Lv!$J${3 + 10 * m}/(INDEX({RAR_VALS},MATCH(E{r},{RAR_CODES},0))*INDEX({MUS_MULT},D{r})),2)', fmt='0.00')
        else:
            put(IT, r, 6, mult, color=BLUE, fmt='0.00')
        put(IT, r, 7, f'=ROUND(INDEX({RAR_VALS},MATCH(E{r},{RAR_CODES},0))*F{r}*INDEX({MUS_MULT},D{r}),0)', fmt='$#,##0', bold=True)
        put(IT, r, 8, kg, color=BLUE, fmt='0.0'); put(IT, r, 9, size, color=BLUE, fmt='0.0'); put(IT, r, 10, grab, color=BLUE, fmt='0.0')
        put(IT, r, 11, sp); put(IT, r, 12, ZONE_OF[rar])
        put(IT, r, 13, f'=IF(H{r}>0,G{r}/H{r},0)', fmt='$#,##0.0')
        put(IT, r, 14, f'=G{r}*{CREF["display_rate"]}', fmt='$#,##0.00')
        put(IT, r, 15, model)
        r += 1
assert r == 64
IT.freeze_panes = 'C4'
r += 1
r = section(IT, r, 'Tổng theo bảo tàng (bộ sưu tập và thu nhập trưng bày)', 7)
header(IT, r, ['Bảo tàng', 'Số món', 'Tổng giá trị bộ ($)', 'Trưng đủ bộ ($/phút)', 'Thu nhập offline tối đa ($)', 'Thu nhập đêm trùm (sim, $)', 'Offline tối đa so với 1 đêm trùm'])
for k in range(1, 6):
    rr = r + k
    put(IT, rr, 1, D.MUSEUMS[k - 1]['name'])
    put(IT, rr, 2, f'=COUNTIF($D$4:$D$63,{k})', fmt='0')
    put(IT, rr, 3, f'=SUMIF($D$4:$D$63,{k},$G$4:$G$63)', fmt='$#,##0')
    put(IT, rr, 4, f'=SUMIF($D$4:$D$63,{k},$N$4:$N$63)', fmt='$#,##0.0')
    put(IT, rr, 5, f'=D{rr}*{CREF["offline_cap"]}', fmt='$#,##0')
    put(IT, rr, 6, f'=Lv!$M${3 + 10 * k}', color=GREEN_LINK, fmt='$#,##0')
    put(IT, rr, 7, f'=E{rr}/F{rr}', fmt='0%')
r += 6
put(IT, r, 1, 'Ý đồ: 2 giờ offline với bộ sưu tập đầy đủ bằng khoảng 0,5–1 đêm trùm, đủ hấp dẫn để quay lại nhưng không thay thế việc chơi.', italic=True, color='595959', border=False)
IT.merge_cells(start_row=r, start_column=1, end_row=r, end_column=10)
r += 2
r = section(IT, r, 'Đồ vật event Winter Heist (chỉ có trong thời gian event)', 9)
header(IT, r, ['Tên (EN)', 'Tên tiếng Việt', 'Độ hiếm', 'Giá trị', 'Khối lượng (kg)', 'Kích thước (ô)', 'Thời gian nhặt (s)', 'Đặc tính', 'Gợi ý mô hình'])
r += 1
for row in D.EVENT_ITEMS:
    for j, v in enumerate(row):
        put(IT, r, 1 + j, v)
    r += 1
r += 1
r = section(IT, r, 'Đặc tính đồ vật', 4)
header(IT, r, ['Đặc tính (EN)', 'Tiếng Việt', 'Tác dụng'])
r += 1
for row in D.SPECIALS:
    for j, v in enumerate(row):
        put(IT, r, 1 + j, v)
    r += 1
widths(IT, {'A': 9, 'B': 22, 'C': 24, 'D': 9, 'E': 8, 'F': 10, 'G': 12, 'H': 10, 'I': 10, 'J': 10, 'K': 20, 'L': 20, 'M': 11, 'N': 13, 'O': 32})

# ======================= Upgrade =======================
U = WS['Upgrade']
title(U, 'Upgrade: nâng cấp nhân vật',
      'Giá lên cấp L+1 = giá gốc × hệ số giá ^ L. Chỉ số ở cấp L = giá trị gốc + mỗi cấp × L. Cấp tối đa bị khóa theo bảo tàng đã mở để tiền ở bảo tàng mới luôn có chỗ tiêu.')
U.merge_cells('A2:S2')
put(U, 3, 10, 'Bảo tàng →', italic=True, color='595959', border=False, align=Alignment(horizontal='right'))
for k in range(1, 6):
    put(U, 3, 10 + k, k, color=BLUE, align=CENTER)
header(U, 4, ['Key', 'Tên (EN)', 'Tên tiếng Việt', 'Chỉ số', 'Giá trị gốc', 'Mỗi cấp', 'Đơn vị', 'Cấp tối đa', 'Giá gốc ($)', 'Hệ số giá',
              'Cấp tối đa ở BT1', 'BT2', 'BT3', 'BT4', 'BT5', 'Chỉ số ở cấp tối đa', 'Tổng tiền để max ($)', 'Mở khóa', 'Ghi chú'])
UNLOCK = {'speed': 'Sau đêm 1', 'strength': 'Sau đêm 1', 'balance': 'Sau đêm 1', 'hands': 'Sau đêm 2', 'stamina': 'Sau đêm 2',
          'sneak': 'Sau đêm 3', 'van': 'Sau đêm 3', 'nightowl': 'Sau đêm 4'}
UNOTE = {'speed': 'Nâng cấp đầu tiên, có bàn tay chỉ ở lần đầu.', 'strength': 'Giới hạn khối lượng mang.',
         'balance': 'Chồng cao hơn mức này thì bắt đầu lắc.', 'hands': 'Thấp nhất 40% thời gian gốc.',
         'stamina': 'Hồi 1 giây thể lực mỗi 2 giây không chạy.', 'nightowl': 'Đắt nhất, mỗi cấp +5 giây.',
         'sneak': 'Giảm mọi mức tăng báo động. Tối đa 60%.', 'van': 'Nhân giá trị mọi món khi cất vào xe.'}
UFMT = {'speed': '0.0', 'strength': '0.0', 'balance': '0.00', 'hands': '0%', 'stamina': '0.0', 'nightowl': '0', 'sneak': '0.0%', 'van': '0.00"x"'}
for i, (key, en, vn, stat, base, per, unit, mx, cost, g) in enumerate(D.UPGRADES):
    rr = 5 + i
    put(U, rr, 1, key); put(U, rr, 2, en, bold=True); put(U, rr, 3, vn); put(U, rr, 4, stat)
    put(U, rr, 5, base, color=BLUE, fmt=UFMT[key]); put(U, rr, 6, per, color=BLUE, fmt=UFMT[key] if key not in ('hands',) else '0.0%')
    put(U, rr, 7, unit, align=CENTER); put(U, rr, 8, mx, color=BLUE, align=CENTER)
    put(U, rr, 9, cost, color=BLUE, fmt='#,##0'); put(U, rr, 10, g, color=BLUE, fmt='0.00')
    for k in range(5):
        col = CL(11 + k)
        put(U, rr, 11 + k, f'=ROUNDUP($H{rr}*{col}$3/MAX($K$3:$O$3),0)', fmt='0', align=CENTER)
    put(U, rr, 16, f'=E{rr}+F{rr}*H{rr}', fmt=UFMT[key])
    put(U, rr, 17, f'=ROUND(I{rr}*(J{rr}^H{rr}-1)/(J{rr}-1),0)', fmt='#,##0')
    put(U, rr, 18, UNLOCK[key]); put(U, rr, 19, UNOTE[key])
r = 14
r = section(U, r, 'Bảng giá và chỉ số theo cấp (giá = tiền để lên cấp tiếp theo; "MAX" = đã tối đa)', 17)
put(U, r, 1, 'Cấp hiện tại', bold=True, bg=F_HEAD, align=CENTER)
U.merge_cells(start_row=r, start_column=1, end_row=r + 1, end_column=1)
for i, up in enumerate(D.UPGRADES):
    c = 2 + 2 * i
    put(U, r, c, up[1], bold=True, bg=F_HEAD, align=CENTER); put(U, r, c + 1, None, bg=F_HEAD)
    U.merge_cells(start_row=r, start_column=c, end_row=r, end_column=c + 1)
    put(U, r + 1, c, 'Giá ($)', bold=True, bg=F_GRAY, align=CENTER); put(U, r + 1, c + 1, 'Chỉ số', bold=True, bg=F_GRAY, align=CENTER)
t0 = r + 2
for L in range(0, 51):
    rr = t0 + L
    put(U, rr, 1, L, align=CENTER, bg=F_GRAY)
    for i, up in enumerate(D.UPGRADES):
        p = 5 + i; c = 2 + 2 * i
        put(U, rr, c, f'=IF($A{rr}>=$H${p},"MAX",ROUND($I${p}*$J${p}^$A{rr},0))', fmt='#,##0', align=Alignment(horizontal='right'))
        put(U, rr, c + 1, f'=IF($A{rr}>$H${p},"",$E${p}+$F${p}*$A{rr})', fmt=UFMT[up[0]], align=Alignment(horizontal='right'))
widths(U, {'A': 11, 'B': 16, 'C': 16, 'D': 24, 'E': 10, 'F': 10, 'G': 8, 'H': 9, 'I': 10, 'J': 10, 'K': 10, 'L': 10, 'M': 10,
           'N': 10, 'O': 10, 'P': 12, 'Q': 14, 'R': 11, 'S': 34})
SPECIAL_ROWS['Upgrade'] = set(range(t0, t0 + 51))

# ======================= Lv =======================
LV = WS['Lv']
title(LV, 'Lv: 50 đêm (5 bảo tàng × 10 đêm)',
      'Quota (chữ xanh) lấy từ mô phỏng ở Economy mục 6–8. Cột M, O–R là kết quả mô phỏng với người chơi đi đường tối ưu. Màu tím: đêm khó giữa bảo tàng. Màu đỏ: đêm trùm.')
LV.merge_cells('A2:R2')
header(LV, 3, ['Đêm', 'Bảo tàng', 'Đêm trong BT', 'Tên đêm (EN)', 'Loại', 'Khu mở', 'Bảo vệ và bẫy', 'Điểm mới của đêm', 'Mở khóa khi qua đêm',
               'Quota 1★ ($)', '2★ ($)', '3★ ($)', 'Thu nhập dự kiến (sim, $)', 'Thu nhập / quota', 'Số lần thử (sim)',
               'Thời gian đêm (s, sim)', 'Phút chơi cộng dồn (sim)', 'Tổng cấp nâng cấp (sim)'])
AB = {'SG': 'Sleepy Guard', 'NG': 'Night Guard', 'FG': 'Flashlight Guard', 'Cam': 'Camera', 'Laser': 'Laser Grid', 'TRex': 'T-Rex Animatronic',
      'Dog': 'Guard Dog', 'Mummy': 'Mummy Guard', 'Boulder': 'Boulder Trap', 'Plate': 'Pressure Plate', 'Insp': 'Art Inspector',
      'RotL': 'Rotating Laser', 'VD': 'Vault Door', 'Capt': 'Guard Captain', 'Robot': 'Robot Guard', 'ZeroG': 'Zero-G Room', 'Drone': 'Security Drone'}
NIGHT_DEF = [
 # tên, bảo vệ, điểm mới, mở khóa khi qua
 ('First Night', 'SG1', 'Học di chuyển, nhặt, cất đồ. Chỉ có bảo vệ ngủ gật.', 'Nâng cấp Sneakers, Big Backpack, Balance'),
 ("Stack 'Em Up", 'SG1 NG1', 'Chồng đồ và độ lắc. Bảo vệ đi tuần đầu tiên.', 'Nâng cấp Quick Hands, Energy Drink'),
 ('Up in Smoke', 'NG2', 'Mở khu giữa. Đầu đêm tặng 2 Smoke Bomb, bắt dùng lần đầu.', 'Hang ổ, Quà hằng ngày, Lucky Crate, nâng cấp Soft Shoes, Getaway Van'),
 ('Eyes Everywhere', 'NG2 Cam1', 'Camera đầu tiên.', 'Bộ sưu tập, nâng cấp Night Owl. Bắt đầu có quảng cáo giữa màn (Full Launch)'),
 ('Fossil Frenzy', 'NG3 Cam2', 'Đêm khó giữa bảo tàng.', 'Rương sao, Tủ đồ, Golden Van'),
 ('Laser Tag', 'NG2 FG1 Cam2 Laser1', 'Mở khu sâu sau lưới laser. Bảo vệ đèn pin.', ''),
 ('Slippery Business', 'NG2 FG1 Cam2 Laser2', 'Đầu đêm tặng 2 Banana Peel.', ''),
 ('Blink and Run', 'NG2 FG2 Cam2 Laser2', 'Laser bật tắt theo nhịp 2 giây bật, 1 giây tắt.', 'Event Winter Heist (nếu đang trong thời gian event)'),
 ('Roar!', 'NG2 FG2 Cam2 Laser2 TRex1', 'T-Rex máy gầm mỗi 20 giây. Tặng 2 Magnet Glove.', ''),
 ('The T-Rex Heist', 'NG3 FG2 Cam3 Laser3 TRex1', 'Đêm trùm: sọ T-Rex 16 kg, 3 ô, nhặt 3 giây.', "Pharaoh's Wing, chơi lại đêm cũ (Free Heist)"),
 ('Sand Sneakers', 'NG2 Dog1 Cam1', 'Bảo tàng mới. Chó bảo vệ đánh hơi 360°.', ''),
 ('Skate Escape', 'NG2 Dog1 Cam2', 'Tặng 2 Rocket Skates.', ''),
 ("It's a Wrap", 'NG2 Dog1 Mummy1 Cam2', 'Mở khu giữa. Xác ướp gác mộ, đồ Cursed.', ''),
 ('Lights Out', 'NG2 FG1 Dog1 Mummy1 Cam2', 'Phòng tối: chỉ nhìn thấy trong vùng sáng của đuốc.', ''),
 ('Grave Robbers', 'NG3 FG1 Dog1 Mummy1 Cam3', 'Đêm khó giữa bảo tàng.', ''),
 ('Sparks Fly', 'NG2 FG1 Dog1 Mummy1 Cam2 Laser2', 'Mở khu sâu. Tặng 2 EMP Blast.', ''),
 ('Rock and Roll', 'NG2 FG1 Dog1 Mummy1 Cam2 Laser2 Boulder1', 'Đá lăn dọc hành lang mỗi 8 giây.', ''),
 ('Cursed Cargo', 'NG2 FG2 Dog1 Mummy2 Cam2 Laser2 Boulder1', 'Khu sâu nhiều đồ Cursed.', ''),
 ('Frozen in Time', 'NG2 FG2 Dog2 Mummy2 Cam3 Laser2 Boulder2', 'Tặng 2 Time Freeze.', ''),
 ('Curse of the Pharaoh', 'NG3 FG2 Dog2 Mummy2 Cam3 Laser3 Boulder2', 'Đêm trùm: quan tài xác ướp 20 kg, Nặng và bị nguyền.', 'Grand Gallery'),
 ('Gallery Opening', 'NG2 Dog1 Cam2 Plate3', 'Tấm cảm ứng: mang trên 12 kg là kêu.', ''),
 ('Fine Art of Theft', 'NG2 FG1 Dog1 Cam2 Plate4', 'Nhiều tranh 2 ô: tập giữ thăng bằng.', ''),
 ('The Inspector', 'NG2 FG1 Insp1 Cam2 Plate4', 'Mở khu giữa. Thanh tra mỹ thuật nhìn 360° mỗi 5 giây.', ''),
 ('Banana for Scale', 'NG2 FG1 Dog1 Insp1 Cam3 Plate4', 'Quả chuối dán băng keo (Meme) ở khu giữa.', ''),
 ('Masterpiece Mayhem', 'NG3 FG1 Dog1 Insp2 Cam3 Plate5', 'Đêm khó giữa bảo tàng.', ''),
 ('Spin Cycle', 'NG2 FG2 Dog1 Insp1 Cam3 Laser2 RotL1 Plate4', 'Mở khu sâu. Laser xoay.', ''),
 ('Marble Madness', 'NG2 FG2 Dog1 Insp1 Cam3 Laser2 RotL1 Plate5', 'Sảnh đá cẩm thạch trơn: rẽ gấp lắc gấp đôi.', ''),
 ('Still Life', 'NG2 FG2 Dog1 Insp2 Cam3 Laser2 RotL2 Plate5', 'Bảo vệ đứng gác nhiều hơn, đi tuần ít hơn.', ''),
 ('Abstract Escape', 'NG2 FG2 Dog2 Insp2 Cam4 Laser3 RotL2 Plate5', 'Xe đỗ ở cửa sau: đường về xa hơn.', ''),
 ('The Golden Throne', 'NG3 FG2 Dog2 Insp2 Cam4 Laser3 RotL2 Plate6', 'Đêm trùm: bồn cầu vàng 18 kg.', 'Royal Treasury, trang phục Banana Suit khi đủ bộ'),
 ('Crown Jewels', 'NG2 FG1 Dog1 Cam2 Plate2 VD1', 'Cửa kho tự đóng khi còn 20 giây.', ''),
 ('Gold Rush', 'NG2 FG2 Dog1 Cam2 Plate3 VD1', 'Nhiều thỏi vàng 8 kg: thử thách sức mang.', ''),
 ('The Captain', 'NG2 FG1 Capt1 Dog1 Cam3 Plate3 VD1', 'Mở khu giữa. Đội trưởng gọi thêm bảo vệ.', ''),
 ('Pearls & Peril', 'NG2 FG2 Capt1 Dog1 Cam3 Plate3 VD1', 'Nhiều đồ nhỏ giá cao: dễ nối combo dài.', ''),
 ('Royal Ruckus', 'NG3 FG2 Capt1 Dog1 Cam3 Plate4 VD2', 'Đêm khó giữa bảo tàng.', ''),
 ('Laser Labyrinth', 'NG2 FG2 Capt1 Dog1 Cam3 Laser4 RotL1 Plate3 VD2', 'Mở khu sâu. Mê cung laser.', ''),
 ('Heavy Is the Crown', 'NG2 FG2 Capt1 Dog2 Cam3 Laser4 RotL1 Plate4 VD2', 'Áo giáp mạ vàng: Nặng và Ồn.', ''),
 ('Vault Sprint', 'NG2 FG2 Capt2 Dog1 Cam4 Laser4 RotL2 Plate4 VD2', 'Cửa kho đóng sớm hơn: khi còn 30 giây.', ''),
 ('All That Glitters', 'NG3 FG2 Capt2 Dog2 Cam4 Laser5 RotL2 Plate4 VD2', 'Nhiều đồ Phát sáng: bảo vệ thấy từ xa.', ''),
 ('The Giant Diamond', 'NG3 FG2 Capt2 Dog2 Cam4 Laser6 RotL2 Plate5 VD3', 'Đêm trùm: kim cương khổng lồ giữa mê cung laser.', 'Cosmos Center, xe Golden Van khi đủ bộ'),
 ('Liftoff', 'NG1 Robot1 Dog1 Cam2 Laser1', 'Robot bảo vệ: miễn nhiễm bom khói và vỏ chuối.', ''),
 ('Houston, We Have a Heist', 'NG1 Robot1 Dog1 Cam4 Laser2', 'Nhiều camera: dùng EMP.', ''),
 ('Zero Gravity', 'NG1 Robot2 Dog1 Cam3 Laser2 ZeroG1', 'Mở khu giữa. Phòng không trọng lực.', ''),
 ('Moonwalk', 'NG2 Robot2 Dog1 Cam3 Laser2 ZeroG1', 'Đá mặt trăng 7 kg ở khắp nơi.', ''),
 ('Robot Uprising', 'NG2 Robot3 Dog1 Cam4 Laser3 ZeroG1', 'Đêm khó giữa bảo tàng.', ''),
 ('Drone Zone', 'NG2 Robot2 Dog1 Cam3 Laser3 ZeroG1 Drone1', 'Mở khu sâu. Drone camera bay tuần.', ''),
 ('Alien Encounter', 'NG2 Robot2 Dog2 Cam3 Laser3 ZeroG1 Drone2', 'Trứng người ngoài hành tinh: dễ vỡ, phát sáng.', ''),
 ('Rocket Run', 'NG2 Robot3 Dog2 Cam4 Laser3 ZeroG2 Drone2', 'Đường về xe dài nhất game.', ''),
 ('T-Minus 10', 'NG2 Robot3 Capt1 Dog2 Cam4 Laser4 RotL1 ZeroG2 Drone2', 'Gần như mọi loại bảo vệ.', ''),
 ('UFO Engine Core', 'NG3 Robot3 Capt1 Dog2 Cam4 Laser4 RotL2 ZeroG2 Drone3', 'Đêm trùm cuối: lõi động cơ UFO.', 'Endless Night, trang phục Astronaut'),
]
assert len(NIGHT_DEF) == 50
import re
def guards_text(s):
    out = []
    for tok in s.split():
        m_ = re.match(r'([A-Za-z]+)(\d+)', tok)
        out.append(f'{m_.group(2)} {AB[m_.group(1)]}')
    return ', '.join(out)
for idx, (nd, sim) in enumerate(zip(NIGHT_DEF, NIGHTS)):
    rr = 4 + idx
    n = sim['n']; m = sim['m']
    kind = 'Trùm' if n == 10 else ('Khó' if n == 5 else 'Thường')
    bg = F_BOSS if n == 10 else (F_MID if n == 5 else None)
    zones = 'Trước' if n <= 2 else ('Trước + Giữa' if n <= 5 else 'Trước + Giữa + Sâu')
    vals = [idx + 1, m, n, nd[0], kind, zones, guards_text(nd[1]), nd[2], nd[3]]
    for j, v in enumerate(vals):
        put(LV, rr, 1 + j, v, bg=bg, bold=(j == 3), align=CENTER if j in (0, 1, 2, 4) else WRAP)
    put(LV, rr, 10, sim['quota'], color=BLUE, fmt='#,##0', bg=bg, bold=True)
    put(LV, rr, 11, f'=ROUND(J{rr}*{STAR2},0)', fmt='#,##0', bg=bg)
    put(LV, rr, 12, f'=ROUND(J{rr}*{STAR3},0)', fmt='#,##0', bg=bg)
    put(LV, rr, 13, sim['haul'], color=BLUE, fmt='#,##0', bg=bg)
    put(LV, rr, 14, f'=M{rr}/J{rr}', fmt='0.00"x"', bg=bg)
    put(LV, rr, 15, sim['att'], color=BLUE, fmt='0', bg=bg, align=CENTER)
    put(LV, rr, 16, sim['T'], color=BLUE, fmt='0', bg=bg, align=CENTER)
    put(LV, rr, 17, sim['tot_min'], color=BLUE, fmt='0.0', bg=bg, align=CENTER)
    put(LV, rr, 18, sum(sim['L'].values()), color=BLUE, fmt='0', bg=bg, align=CENTER)
LV.freeze_panes = 'E4'
widths(LV, {'A': 6, 'B': 8, 'C': 8, 'D': 22, 'E': 8, 'F': 15, 'G': 38, 'H': 36, 'I': 30, 'J': 12, 'K': 12, 'L': 12, 'M': 13, 'N': 10, 'O': 9, 'P': 9, 'Q': 11, 'R': 11})
r = 55
put(LV, r, 1, 'Ghi chú: thời gian đêm = 60 giây + 5 giây mỗi cấp Night Owl. Cột P là thời gian dự kiến với cấp Night Owl mà mô phỏng mua được tới đêm đó.', italic=True, color='595959', border=False)
LV.merge_cells(start_row=r, start_column=1, end_row=r, end_column=12)

# ======================= Map =======================
MP = WS['Map']
title(MP, 'Map: 5 bảo tàng, hang ổ, bản đồ thành phố',
      'Mỗi bảo tàng có 3 khu theo độ xa: Trước, Giữa, Sâu. Khoảng cách và hệ số lấy từ Economy. Bố cục dựng bằng module (sàn, tường, bệ, cửa) trong three.js.')
MP.merge_cells('A2:N2')
header(MP, 3, ['#', 'Tên (EN)', 'Tên tiếng Việt', 'Đêm', 'Mở khóa', 'Hệ số giá trị đồ', 'Khu trước (m)', 'Khu giữa (m)', 'Khu sâu (m)',
               'Chủ đề và đồ vật', 'Bảng màu', 'Bố cục', 'Bảo vệ và bẫy', 'Cơ chế riêng', 'Đêm trùm', 'Nhạc'])
for i, m in enumerate(D.MUSEUMS):
    rr = 4 + i
    put(MP, rr, 1, m['id'], align=CENTER); put(MP, rr, 2, m['name'], bold=True); put(MP, rr, 3, m['vn']); put(MP, rr, 4, m['nights'])
    put(MP, rr, 5, m['unlock'])
    put(MP, rr, 6, f'=Economy!$C${15 + i}', color=GREEN_LINK, fmt='0"x"')
    for z in range(3):
        put(MP, rr, 7 + z, f'=ROUND(Economy!$B${23 + z}*Economy!$D${15 + i},0)', fmt='0')
    for j, k in enumerate(('theme', 'palette', 'layout', 'hazards', 'special', 'boss', 'music')):
        put(MP, rr, 10 + j, m[k])
r = 10
r = section(MP, r, 'Hang ổ và bản đồ', 4)
for (a, b) in (D.HIDEOUT, D.WORLDMAP):
    put(MP, r, 1, a, bold=True); put(MP, r, 2, b); MP.merge_cells(start_row=r, start_column=2, end_row=r, end_column=10); r += 1
r += 1
r = section(MP, r, 'Quy tắc dựng bản đồ', 4)
for t in ['Mỗi bảo tàng là 1 bản đồ cố định, dùng chung cho 10 đêm. Đêm sau mở thêm khu và đặt thêm bảo vệ, không cần dựng lại.',
          'Khu trước sát xe, rộng và thoáng. Khu giữa là hành lang dài có góc khuất. Khu sâu sau 1 lớp chặn (laser, cửa kho, phòng tối).',
          'Luôn có ít nhất 2 đường từ khu sâu về xe để người chơi chọn đường né bảo vệ.',
          'Kích thước bản đồ ước tính: bảo tàng 1 khoảng 50 × 45 m. Mỗi bảo tàng sau lớn hơn theo hệ số ở Economy.',
          'Dựng bằng khối hộp bo góc + instancing, mỗi bảo tàng dưới 15.000 tam giác để chạy được trên Chromebook yếu.']:
    put(MP, r, 1, '• ' + t, border=False); MP.merge_cells(start_row=r, start_column=1, end_row=r, end_column=12); r += 1
r += 1
r = section(MP, r, 'Sơ đồ bố cục Dino Hall (nhìn từ trên xuống)', 4)
img = XLImage(os.path.join(UI, 'map_01_dino_hall.png')); img.width, img.height = 800, 450
MP.add_image(img, f'A{r}')
SPECIAL_ROWS['Map'] = set(range(r, r + 25))
widths(MP, {'A': 5, 'B': 16, 'C': 18, 'D': 8, 'E': 12, 'F': 10, 'G': 9, 'H': 9, 'I': 9, 'J': 32, 'K': 26, 'L': 34, 'M': 32, 'N': 30, 'O': 30, 'P': 20})

# ======================= Guard =======================
G = WS['Guard']
title(G, 'Guard: bảo vệ, bẫy và báo động', 'Tốc độ trong bảng là ở bảo tàng 1. Ở bảo tàng sau nhân với hệ số tốc độ bảo vệ (Economy) để bắt kịp người chơi đã nâng cấp.')
G.merge_cells('A2:K2')
header(G, 3, ['Tên (EN)', 'Tên tiếng Việt', 'Xuất hiện từ', 'Tốc độ tuần (m/s)', 'Tốc độ đuổi (m/s)', 'Tầm nhìn (m)', 'Góc nhìn (°)', 'Báo động (/giây)', 'Mất dấu sau (s)', 'Khắc chế', 'Hành vi'])
GUARDS = list(D.GUARDS)
GUARDS = [g if g[0] != 'Guard Dog' else (g[0], g[1], g[2], 3.0, 6.0) + g[5:] for g in GUARDS]
GUARDS = [g if g[0] != 'Robot Guard' else (g[0], g[1], g[2], 3.0, 6.0) + g[5:] for g in GUARDS]
for i, g in enumerate(GUARDS):
    rr = 4 + i
    for j, v in enumerate(g):
        isnum = isinstance(v, (int, float))
        put(G, rr, 1 + j, v, bold=(j == 0), color=BLUE if isnum and j in (3, 4) else None, align=CENTER if 2 <= j <= 8 else WRAP)
g_end = 4 + len(GUARDS)
r = g_end + 1
r = section(G, r, 'Tốc độ đuổi theo bảo tàng so với người chơi (m/s)', 7)
header(G, r, ['Đối tượng', 'BT1', 'BT2', 'BT3', 'BT4', 'BT5', 'Ghi chú'])
r += 1
for i, gg in enumerate(GUARDS):
    if isinstance(gg[4], (int, float)) and gg[4] > 0 and gg[0] != 'Boulder Trap':
        put(G, r, 1, gg[0])
        for k in range(5):
            put(G, r, 2 + k, f'=ROUND($E${4 + i}*Economy!$E${15 + k},1)', fmt='0.0', align=CENTER)
        put(G, r, 7, 'Chỉ xuất hiện từ ' + str(gg[2]))
        r += 1
pr = r
put(G, r, 1, 'Người chơi đi bộ, nâng cấp tối đa của BT', bold=True, bg=F_NOTE)
for k in range(5):
    put(G, r, 2 + k, f'=Upgrade!$E$5+Upgrade!$F$5*Upgrade!{CL(11 + k)}$5', fmt='0.0', color=GREEN_LINK, align=CENTER, bg=F_NOTE)
put(G, r, 7, 'Tốc độ cao nhất có thể ở bảo tàng đó', bg=F_NOTE)
r += 1
put(G, r, 1, 'Người chơi chạy nhanh', bold=True, bg=F_NOTE)
for k in range(5):
    put(G, r, 2 + k, f'={CL(2 + k)}{pr}*{CREF["sprint_mult"]}', fmt='0.0', align=CENTER, bg=F_NOTE)
put(G, r, 7, 'Thoát được khi chạy nhanh', bg=F_NOTE)
r += 1
put(G, r, 1, 'Người chơi mang đầy đồ', bold=True, bg=F_NOTE)
for k in range(5):
    put(G, r, 2 + k, f'={CL(2 + k)}{pr}*(1-{CREF["load_slow"]})', fmt='0.0', align=CENTER, bg=F_NOTE)
put(G, r, 7, 'Mang đầy thì chậm hơn bảo vệ: phải vứt đồ, chạy nhanh hoặc dùng đồ nghề', bg=F_NOTE)
r += 2
r = section(G, r, 'Thang báo động', 4)
header(G, r, ['Mức', 'Tên', 'Hành vi bảo vệ', 'Hiển thị'])
r = rows_text(G, r + 1, D.ALARM)
r += 1
r = section(G, r, 'Nguồn tăng báo động', 4)
header(G, r, ['Nguồn', 'Mức tăng', 'Ghi chú'])
r = rows_text(G, r + 1, [
    ('Bảo vệ nhìn thấy', '+35 / giây', 'Thanh báo động chỉ tăng khi đang trong vùng nhìn'),
    ('Camera / drone nhìn thấy', '+30 / giây', 'Gọi bảo vệ gần nhất tới chỗ đó'),
    ('Chạm laser', '+35 ngay', ''),
    ('Tấm cảm ứng (mang trên 12 kg)', '+25 ngay', ''),
    ('T-Rex máy gầm khi đang di chuyển trong sảnh', '+15 ngay', ''),
    ('Đồ dễ vỡ bị vỡ', '+10 ngay', ''),
    ('Trúng đá lăn', '+10 ngay', ''),
    ('Chạy nhanh khi mang đồ Noisy', '+3 / giây', ''),
    ('Giảm báo động', '−8 / giây', 'Sau 2 giây không bị ai nhìn thấy'),
    ('Soft Shoes (nâng cấp)', '−2,4% mỗi cấp', 'Giảm mọi mức tăng ở trên, tối đa −60%'),
])
widths(G, {'A': 30, 'B': 22, 'C': 12, 'D': 11, 'E': 11, 'F': 10, 'G': 22, 'H': 12, 'I': 10, 'J': 20, 'K': 48})

# ======================= Booster (Gadget) =======================
B = WS['Booster']
title(B, 'Booster: đồ nghề (gadget) và hồi sinh', 'Giá theo bảo tàng = giá gốc × hệ số bảo tàng (Economy). Người chơi mua bằng tiền hoặc xem quảng cáo nhận 1 cái.')
B.merge_cells('A2:N2')
header(B, 3, ['Tên (EN)', 'Tên tiếng Việt', 'Chức năng', 'Mở ở đầu đêm', 'Thông tin ở popup unlock (EN)', 'Giá gốc ($)', 'Giá BT1', 'Giá BT2', 'Giá BT3', 'Giá BT4', 'Giá BT5', 'Hiệu lực', 'Icon (gợi ý)', 'Lần đầu (hướng dẫn)'])
for i, (en, vn, fn, unl, pop, cost, dur, icon, first) in enumerate(D.GADGETS):
    rr = 4 + i
    put(B, rr, 1, en, bold=True); put(B, rr, 2, vn); put(B, rr, 3, fn); put(B, rr, 4, unl, align=CENTER); put(B, rr, 5, pop)
    put(B, rr, 6, cost, color=BLUE, fmt='#,##0')
    for k in range(5):
        put(B, rr, 7 + k, f'=$F{rr}*Economy!$C${15 + k}', fmt='#,##0')
    put(B, rr, 12, dur); put(B, rr, 13, icon); put(B, rr, 14, first)
rr = 4 + len(D.GADGETS)
put(B, rr, 1, D.ESCAPE[0], bold=True, bg=F_NOTE); put(B, rr, 2, 'Hồi sinh', bg=F_NOTE); put(B, rr, 3, D.ESCAPE[1], bg=F_NOTE)
put(B, rr, 4, 'Đêm 1', align=CENTER, bg=F_NOTE); put(B, rr, 5, 'Busted! Watch an ad to escape with your loot.', bg=F_NOTE)
put(B, rr, 6, 'Không bán', bg=F_NOTE)
for k in range(5):
    put(B, rr, 7 + k, '—', align=CENTER, bg=F_NOTE)
put(B, rr, 12, '1 lần / đêm', bg=F_NOTE); put(B, rr, 13, 'Vé màu vàng có hình chìa khóa', bg=F_NOTE); put(B, rr, 14, D.ESCAPE[2], bg=F_NOTE)
r = rr + 2
r = section(B, r, 'Quy tắc', 6)
r = bullets(B, r, [
    'Mở đồ nghề mới: tặng 2 cái, đêm đó có tình huống bắt dùng lần đầu (cột "Lần đầu").',
    'Trong đêm có 4 ô (phím 1–4). Mở hơn 4 loại thì chọn mang theo ở màn chọn đêm.',
    'Mỗi loại dùng tối đa 3 lần mỗi đêm (Economy). Hết đồ nghề trong đêm: ô hiện nút quảng cáo nhỏ để nhận 1 cái ngay (Full Launch).',
    'Giá tính theo bảo tàng của đêm đang chơi. Giá chỉ khoảng 5–30% thu nhập 1 đêm, để người chơi mua thường xuyên.',
    'Robot bảo vệ miễn nhiễm Smoke Bomb và Banana Peel. Mummy Guard không bị EMP.',
], merge_to=10)
widths(B, {'A': 18, 'B': 16, 'C': 36, 'D': 9, 'E': 30, 'F': 10, 'G': 10, 'H': 10, 'I': 10, 'J': 11, 'K': 12, 'L': 14, 'M': 22, 'N': 40})

# ======================= Combo =======================
CB = WS['Combo']
title(CB, 'Combo nhặt đồ', 'Sửa 5 tham số chữ xanh, bảng bên dưới tự tính.')
header(CB, 3, ['Tham số', 'Giá trị', 'Ghi chú'])
for i, (a, b, c, f) in enumerate((('Thời gian hiệu lực ở combo 1 (s)', 6, '', '0.0'), ('Giảm mỗi cấp combo (s)', 0.3, '', '0.0'),
                                  ('Thời gian hiệu lực thấp nhất (s)', 2, '', '0.0'), ('Thưởng giá trị mỗi cấp combo', 0.04, 'Cộng vào giá trị món vừa nhặt', '0%'),
                                  ('Thưởng tối đa', 0.5, '', '0%'))):
    put(CB, 4 + i, 1, a); put(CB, 4 + i, 2, b, color=BLUE, fmt=f); put(CB, 4 + i, 3, c)
r = section(CB, 10, 'Quy tắc', 5)
r = bullets(CB, r, D.COMBO_RULES, merge_to=5)
r += 1
header(CB, r, ['Combo', 'Thời gian hiệu lực (s)', 'Thưởng giá trị', 'Chữ hiện', 'Hiệu ứng'])
for k in range(1, 21):
    rr = r + k
    put(CB, rr, 1, k, align=CENTER)
    put(CB, rr, 2, f'=MAX($B$6,$B$4-$B$5*(A{rr}-1))', fmt='0.0', align=CENTER)
    put(CB, rr, 3, f'=MIN($B$8,$B$7*(A{rr}-1))', fmt='0%', align=CENTER)
    txt, eff = ('', 'Không hiện') if k == 1 else (('Nice!', 'Số trắng, cao độ tiếng nhặt +1') if k <= 4 else (('Great!', 'Số vàng, rung nhẹ') if k <= 9 else (('Amazing!', 'Số cam, hạt sáng') if k <= 14 else ('UNSTOPPABLE!', 'Số đỏ cầu vồng, nhạc dồn dập'))))
    bg = None if k <= 4 else ('FFF2CC' if k <= 9 else ('FCE4D6' if k <= 14 else 'F4CCCC'))
    put(CB, rr, 4, txt, bold=True, bg=bg); put(CB, rr, 5, eff, bg=bg)
widths(CB, {'A': 34, 'B': 18, 'C': 18, 'D': 16, 'E': 36})

# ======================= Monetize =======================
MO = WS['Monetize']
title(MO, 'Monetize: kiếm tiền trên web', 'Basic Launch chưa có quảng cáo. Full Launch bật CrazyGames SDK. Không chặn người chơi, không bán sức mạnh bắt buộc.')
MO.merge_cells('A2:F2')
r = section(MO, 4, '1. Quảng cáo có thưởng (rewarded)', 5)
header(MO, r, ['Vị trí', 'Khi nào hiện', 'Phần thưởng', 'Giới hạn', 'Basic Launch'])
r = rows_text(MO, r + 1, [row + ('Ẩn',) for row in D.MONETIZE_REWARDED])
r += 1
r = section(MO, r, '2. Quảng cáo giữa màn (midgame)', 5)
r = bullets(MO, r, D.MONETIZE_MIDGAME, merge_to=5)
r += 1
r = section(MO, r, '3. Banner', 5)
r = bullets(MO, r, D.MONETIZE_BANNER, merge_to=5)
r += 1
r = section(MO, r, '4. Khác', 5)
r = bullets(MO, r, D.MONETIZE_OTHER, merge_to=5)
r += 1
r = section(MO, r, '5. Cấu hình từ xa (Remote Config)', 5)
r = bullets(MO, r, D.REMOTE_CONFIG, merge_to=5)
r += 1
r = section(MO, r, '6. Nguyên tắc', 5)
r = bullets(MO, r, [
    'Mọi phần thưởng quảng cáo đều là "thêm", người chơi không xem vẫn qua được mọi đêm.',
    'Nút quảng cáo luôn ghi rõ phần thưởng và có biểu tượng quảng cáo. Không đặt nút quảng cáo ở vị trí người chơi hay bấm nhầm.',
    'Tắt tiếng game và gọi gameplayStop trước mọi quảng cáo; quảng cáo lỗi hoặc bị chặn thì vẫn đóng popup bình thường, không trao thưởng.',
    'Theo dõi tỷ lệ bấm từng vị trí (ad_rewarded_offer / ad_rewarded) để bỏ vị trí ít người dùng.',
], merge_to=5)
widths(MO, {'A': 30, 'B': 30, 'C': 40, 'D': 26, 'E': 14})

# ======================= Event ingame =======================
EV = WS['Event ingame']
title(EV, 'Event ingame: quà hằng ngày, rương sao, thu nhập offline', 'Thay cho nhiệm vụ hằng ngày và rương theo level ở file mẫu: ít hệ thống hơn, dễ hiểu hơn với người chơi web.')
EV.merge_cells('A2:F2')
r = section(EV, 4, 'Quà hằng ngày (7 ngày, lặp lại)', 4, bg=F_GIFT)
header(EV, r, ['Ngày', 'Phần thưởng'])
r = rows_text(EV, r + 1, D.DAILY_GIFT)
r = bullets(EV, r, D.DAILY_GIFT_RULES, merge_to=5)
r += 1
r = section(EV, r, 'Chuỗi đăng nhập liên tiếp', 4, bg=F_GIFT)
header(EV, r, ['Số ngày liên tiếp', 'Phần thưởng'])
r = rows_text(EV, r + 1, D.LOGIN_STREAK)
r += 1
r = section(EV, r, 'Rương sao (thay rương theo level)', 4, bg=F_BOSS)
header(EV, r, ['Rương', 'Tổng sao cần', 'Phần thưởng', 'Đêm sớm nhất (nếu mọi đêm 3 sao)'])
for i, (st, rew) in enumerate(D.STAR_CHEST):
    rr = r + 1 + i
    put(EV, rr, 1, i + 1, align=CENTER); put(EV, rr, 2, st, color=BLUE, align=CENTER); put(EV, rr, 3, rew)
    put(EV, rr, 4, f'=ROUNDUP(B{rr}/3,0)', fmt='0', align=CENTER)
r = r + 1 + len(D.STAR_CHEST)
put(EV, r, 1, 'Tổng sao tối đa', bold=True); put(EV, r, 2, '=3*COUNT(Lv!$A$4:$A$53)', bold=True, align=CENTER)
r += 1
put(EV, r, 1, 'Mỗi đêm tính số sao cao nhất từng đạt. Thanh tiến trình rương luôn hiện ở hang ổ để khuyến khích chơi lại lấy 3 sao.', italic=True, color='595959', border=False)
EV.merge_cells(start_row=r, start_column=1, end_row=r, end_column=5)
r += 2
r = section(EV, r, 'Thu nhập trưng bày và offline', 4, bg=F_GIFT)
r = bullets(EV, r, D.OFFLINE, merge_to=5)
r += 1
r = section(EV, r, 'Lucky Crate (thùng bí ẩn)', 4, bg=F_GIFT)
r = bullets(EV, r, D.LUCKY_CRATE, merge_to=5)
widths(EV, {'A': 16, 'B': 16, 'C': 52, 'D': 22, 'E': 20})

# ======================= Xmas Heist =======================
X = WS['Xmas Heist']
title(X, 'Xmas Heist: event Giáng sinh "Winter Heist"', 'Đơn giản hơn file mẫu: chỉ 1 thanh tiến trình nhặt Gift Box, không có thử thách 7 ngày.')
X.merge_cells('A2:F2')
r = section(X, 4, 'Quy tắc', 6)
r = bullets(X, r, D.XMAS_RULES, merge_to=6)
r += 1
header(X, r, ['Bước', 'Phần thưởng', 'Gift Box cần cho bước này', 'Gift Box cộng dồn', 'Số đêm cần (cộng dồn)'])
x0 = r + 1
for i, (st, rew, need) in enumerate(D.XMAS_STEPS):
    rr = x0 + i
    put(X, rr, 1, st, align=CENTER); put(X, rr, 2, rew); put(X, rr, 3, need, color=BLUE, align=CENTER)
    put(X, rr, 4, f'=SUM($C${x0}:C{rr})', align=CENTER, bg=F_CALC)
    put(X, rr, 5, f'=ROUNDUP(D{rr}/{CREF["gift_avg"]},0)', align=CENTER, bg=F_CALC)
r = x0 + len(D.XMAS_STEPS)
put(X, r, 1, f'Hoàn thành cả 20 bước cần khoảng {"{"}số đêm ở dòng 20{"}"} đêm trong 27 ngày event, tức 2–3 đêm mỗi ngày: hợp với người chơi quay lại hằng ngày.', italic=True, color='595959', border=False)
X.cell(row=r, column=1).value = 'Hoàn thành cả 20 bước cần số đêm ở dòng bước 20, chia cho 27 ngày event là khoảng 2–3 đêm mỗi ngày: hợp với người chơi quay lại hằng ngày.'
X.merge_cells(start_row=r, start_column=1, end_row=r, end_column=6)
widths(X, {'A': 8, 'B': 34, 'C': 16, 'D': 16, 'E': 18, 'F': 16})

# ======================= Cosmetic =======================
CO = WS['Cosmetic']
title(CO, 'Cosmetic: trang phục, xe, vệt chạy, khung', 'Chỉ để trang trí, không tăng chỉ số. Là phần thưởng cho rương sao, event, bộ sưu tập.')
header(CO, 3, ['Tên (EN)', 'Mô tả', 'Loại', 'Cách mở'])
rows_text(CO, 4, D.COSMETICS)
widths(CO, {'A': 20, 'B': 30, 'C': 14, 'D': 36})

# ======================= Event tracking =======================
T = WS['Event tracking']
title(T, 'Event tracking: ByteBrew và CrazyGames SDK', 'Gửi lên ByteBrew để vẽ phễu. Tên sự kiện và tham số viết thường, gạch dưới.')
header(T, 3, ['Event Name', 'Trigger when', 'Parameter Name', 'Type', 'Example value', 'Parameter Description'])
r = 4
for ev, when, params in D.TRACK:
    r0 = r
    for (pn, ty, ex, desc) in params:
        put(T, r, 3, pn); put(T, r, 4, ty); put(T, r, 5, ex); put(T, r, 6, desc)
        r += 1
    put(T, r0, 1, ev, bold=True, align=Alignment(vertical='center', wrap_text=True)); put(T, r0, 2, when, align=Alignment(vertical='center', wrap_text=True))
    for rr in range(r0 + 1, r):
        put(T, rr, 1, None); put(T, rr, 2, None)
    if r - r0 > 1:
        T.merge_cells(start_row=r0, start_column=1, end_row=r - 1, end_column=1)
        T.merge_cells(start_row=r0, start_column=2, end_row=r - 1, end_column=2)
r += 1
r = section(T, r, 'USER PROPERTIES', 6)
header(T, r, ['Property', 'Type', 'Example value', 'Description'])
r = rows_text(T, r + 1, D.USER_PROPS)
r += 1
r = section(T, r, 'CrazyGames SDK (Full Launch)', 6)
header(T, r, ['Lệnh', 'Khi nào gọi'])
r = rows_text(T, r + 1, D.CG_SDK)
r += 1
r = section(T, r, 'Phễu cần xem hằng ngày (mục tiêu tự đặt, chỉnh sau tuần đầu)', 6)
header(T, r, ['Bước', 'Cách đo', 'Mục tiêu (% người mở game)', 'Nếu thấp thì xem'])
r = rows_text(T, r + 1, [
    ('Tải xong', 'game_load', '≥ 97%', 'Dung lượng, thời gian tải (load_ms)'),
    ('Biết di chuyển', 'tutorial_step move', '≥ 95%', 'Chữ gợi ý có đủ rõ không, nhất là trên điện thoại'),
    ('Cất đồ lần đầu', 'tutorial_step bank', '≥ 90%', 'Mũi tên về xe, khoảng cách tới món đầu tiên'),
    ('Qua đêm 1', 'night_first_clear night=1', '≥ 85%', 'Quota, thời gian'),
    ('Chơi quá 1 phút', 'Số liệu CrazyGames', '≥ 80%', 'Chỉ số chấm điểm của Basic Launch'),
    ('Qua đêm 3', 'night_first_clear night=3', '≥ 65%', 'Màn nâng cấp có làm người chơi bỏ không'),
    ('Qua đêm 5', 'night_first_clear night=5', '≥ 50%', 'Đêm khó có quá khó không (attempts)'),
    ('Qua đêm 10', 'night_first_clear night=10', '≥ 30%', 'Số lần thử đêm trùm, nguyên nhân bị tóm (busted.cause)'),
    ('Quay lại ngày hôm sau', 'game_load với day = 1', '10–15%', 'Quà hằng ngày, thu nhập offline'),
    ('Thời gian chơi trung bình', 'Số liệu CrazyGames', '≥ 10 phút', 'Tổng phút tới đêm 10 trong sheet Lv'),
])
widths(T, {'A': 24, 'B': 34, 'C': 26, 'D': 22, 'E': 26, 'F': 40})

# ======================= UIUX =======================
UX = WS['UIUX']
title(UX, 'UIUX: khung giao diện (wireframe)', 'Ảnh là khung bố cục 1280×720, không phải đồ họa cuối. Số đỏ trên ảnh ứng với mô tả bên phải. Chữ trong game bằng tiếng Anh.')
UX.merge_cells('A2:N2')
r = 4
ux_rows = set()
for fn, name, notes in D.SCREENS:
    put(UX, r, 2, name, bold=True, size=12, border=False, bg=F_GRAY)
    for c in range(3, 15):
        put(UX, r, c, None, bg=F_GRAY, border=False)
    img = XLImage(os.path.join(UI, fn)); img.width, img.height = 640, 360
    UX.add_image(img, f'B{r + 1}')
    put(UX, r + 1, 12, 'Số', bold=True, bg=F_HEAD, align=CENTER); put(UX, r + 1, 13, 'Mô tả', bold=True, bg=F_HEAD, align=CENTER)
    for i, (n, t) in enumerate(notes):
        put(UX, r + 2 + i, 12, n, align=CENTER); put(UX, r + 2 + i, 13, t)
    for rr in range(r, r + 21):
        ux_rows.add(rr)
    r += 21
SPECIAL_ROWS['UIUX'] = ux_rows
ux_rows.add(r)
r = section(UX, r, 'Nguyên tắc giao diện', 12, c0=2)
for t in ['Màn ngang 16:9, khung tham chiếu 1280×720, co giãn theo chiều cao. Nút cảm ứng tối thiểu 64 px.',
          'Chữ to, đậm, viền tối để đọc được trên nền cảnh 3D. Font gợi ý: Lilita One hoặc Baloo (miễn phí, nhúng dưới 100 KB).',
          'Màu: nút chính cam #FF8A3D, xác nhận xanh lá #3CCF6E, quảng cáo có biểu tượng ▶ trắng nền đỏ, nền popup xanh đêm #26305A.',
          'Mọi popup đóng được bằng X hoặc Esc. Không popup nào hiện trong đêm trừ Busted.',
          'Trên máy tính ẩn joystick và nút cảm ứng, hiện gợi ý phím. Tự nhận biết theo lần chạm đầu tiên.',
          'Chạy được ở cửa sổ nhỏ (khung nhúng của CrazyGames) và toàn màn hình.']:
    put(UX, r, 2, '• ' + t, border=False); UX.merge_cells(start_row=r, start_column=2, end_row=r, end_column=13); ux_rows.add(r); r += 1
widths(UX, {'A': 2, 'L': 6, 'M': 70})

# ======================= Gameplay =======================
GP = WS['Gameplay']
title(GP, 'Gameplay: cơ chế chơi chi tiết')
header(GP, 3, ['Nhóm', 'Mục', 'Mô tả'])
r = 4
prev = None
for grp, item, desc in D.GAMEPLAY:
    put(GP, r, 1, grp if grp != prev else '', bold=True, bg=F_GRAY if grp != prev else None)
    put(GP, r, 2, item, bold=True); put(GP, r, 3, desc)
    prev = grp; r += 1
GP.freeze_panes = 'A4'
widths(GP, {'A': 22, 'B': 26, 'C': 110})

# ======================= Tổng quan =======================
O = WS['Tổng quan']
title(O, 'GDD Museum Dash', 'Bản thiết kế 1.0, 11/12/2026. Viết theo cấu trúc file "GDD Place perfect.xlsx" nhưng chỉ giữ phần game này cần.')
header(O, 3, ['Mục', 'Nội dung'])
r = 4
for a, b in D.OVERVIEW:
    put(O, r, 1, a, bold=True, bg=F_GRAY); put(O, r, 2, b); r += 1
r += 1
r = section(O, r, 'Mục lục', 2)
TOC = {'Gameplay': 'Cơ chế chơi chi tiết: di chuyển, nhặt, chồng đồ, báo động, bị tóm, hướng dẫn', 'Map': '5 bảo tàng, hang ổ, sơ đồ bố cục',
       'Item': '60 đồ vật và chỉ số, đặc tính, đồ event', 'Upgrade': '8 nâng cấp, bảng giá theo cấp', 'Guard': 'Bảo vệ, bẫy, báo động, tốc độ so với người chơi',
       'Booster': '6 đồ nghề + hồi sinh', 'Lv': '50 đêm: mục tiêu, bảo vệ, mở khóa, kết quả mô phỏng', 'Combo': 'Combo nhặt đồ',
       'Economy': 'Tham số cân bằng dùng chung, kết quả và giả định mô phỏng', 'Monetize': 'Quảng cáo và cấu hình từ xa',
       'Event ingame': 'Quà hằng ngày, chuỗi đăng nhập, rương sao, offline, Lucky Crate', 'Xmas Heist': 'Event Giáng sinh',
       'Cosmetic': 'Trang phục, xe, vệt chạy', 'Event tracking': 'Sự kiện ByteBrew, SDK CrazyGames, phễu', 'UIUX': '15 khung giao diện',
       'Roadmap': 'Lịch làm 3 tuần, phần bỏ khỏi file mẫu, rủi ro', 'feedback': 'Ghi nhận góp ý khi thử nghiệm'}
for n in ORDER[1:]:
    c = put(O, r, 1, n, color='0563C1'); c.hyperlink = Hyperlink(ref=c.coordinate, location=f"'{n}'!A1", display=n); c.font = Font(name='Arial', size=10, color='0563C1', underline='single')
    put(O, r, 2, TOC[n]); r += 1
widths(O, {'A': 34, 'B': 120})

# ======================= Roadmap =======================
RM = WS['Roadmap']
title(RM, 'Roadmap: làm và ra mắt')
r = section(RM, 3, 'Lịch làm', 3)
header(RM, r, ['Thời gian', 'Việc', 'Chi tiết'])
r = rows_text(RM, r + 1, D.ROADMAP)
r += 1
r = section(RM, r, 'Phần trong file mẫu không dùng ở bản này', 3)
header(RM, r, ['Phần trong mẫu', 'Quyết định', 'Lý do'])
r = rows_text(RM, r + 1, D.CUT_FROM_TEMPLATE)
r += 1
r = section(RM, r, 'Rủi ro và cách xử lý', 3)
header(RM, r, ['Rủi ro', 'Dấu hiệu', 'Cách xử lý'])
r = rows_text(RM, r + 1, [
    ('Chồng đồ lắc gây bực mình', 'items_dropped cao, bỏ ở đêm 2–3', 'Hệ số lắc qua Remote Config; đêm 1–3 lắc nhẹ; chữ "Too tall! Slow down" khi lắc trên 60%'),
    ('Đêm trùm quá khó', 'attempts đêm 10 trên 4, bỏ game ở đêm 10', 'Giảm quota đêm trùm bằng Remote Config; gợi ý dùng đồ nghề sau 2 lần thua'),
    ('Chạy chậm trên máy yếu', 'FPS thấp, load_ms cao, thiết bị ChromeOS bỏ sớm', 'Tự chuyển đồ họa Low khi FPS dưới 40 trong 3 giây; tắt bóng đổ'),
    ('Chủ đề trộm cắp và PEGI 12', 'Bị từ chối khi duyệt', 'Phong cách hoạt hình, không vũ khí, không đánh nhau; bị tóm chỉ là bảo vệ túm cổ áo'),
    ('Tên game trùng', 'Có game cùng tên trên CrazyGames/Poki', 'Tra trước khi làm ảnh bìa; tên dự phòng: Heist Stack, Night Museum Dash'),
    ('Ảnh bìa ít người bấm', 'Tỷ lệ bấm ảnh bìa thấp', 'Làm 2–3 ảnh bìa, đổi sau 3–4 ngày, so tỷ lệ bấm'),
])
widths(RM, {'A': 30, 'B': 34, 'C': 80})

# ======================= feedback =======================
FB = WS['feedback']
title(FB, 'feedback: góp ý khi thử nghiệm', 'Thêm dòng mới bên dưới dòng ví dụ (chữ nghiêng xám). Trạng thái: Mới / Đang sửa / Đã sửa / Không sửa.')
header(FB, 3, ['Stt', 'Feedback content', 'Hình ref', 'Trạng thái', 'Dev note'], bg=F_GRAY)
for j, v in enumerate(D.FEEDBACK_EXAMPLE):
    put(FB, 4, 1 + j, v, italic=True, color='808080')
for rr in range(5, 30):
    for c in range(1, 6):
        put(FB, rr, c, None)
from openpyxl.worksheet.datavalidation import DataValidation
dv = DataValidation(type='list', formula1='"Mới,Đang sửa,Đã sửa,Không sửa"', allow_blank=True)
FB.add_data_validation(dv); dv.add('D4:D200')
widths(FB, {'A': 6, 'B': 60, 'C': 24, 'D': 14, 'E': 50})

# ======================= Hoàn thiện =======================
def est_height(ws):
    skip = SPECIAL_ROWS.get(ws.title, set())
    merged_w = {}
    for mr in ws.merged_cells.ranges:
        w = sum((ws.column_dimensions[CL(c)].width or 8.43) for c in range(mr.min_col, mr.max_col + 1))
        merged_w[(mr.min_row, mr.min_col)] = (w, mr.max_row - mr.min_row + 1)
    for row in ws.iter_rows(min_row=3):
        rr = row[0].row
        if rr in skip:
            continue
        lines = 1
        for cell in row:
            if cell.value is None or not isinstance(cell.value, str) or cell.value.startswith('='):
                continue
            key = (rr, cell.column)
            if key in merged_w:
                w, span = merged_w[key]
                if span > 1:
                    continue
            else:
                w = ws.column_dimensions[cell.column_letter].width or 8.43
            per = max(1.0, w * 1.05)
            n = sum(max(1, math.ceil(len(part) / per)) for part in cell.value.split('\n'))
            if cell.font and cell.font.b:
                n = max(n, sum(max(1, math.ceil(len(part) * 1.1 / per)) for part in cell.value.split('\n')))
            lines = max(lines, n)
        if lines > 1:
            ws.row_dimensions[rr].height = min(400, 13.5 * lines + 3)

for ws in wb.worksheets:
    est_height(ws)
    ws.sheet_view.zoomScale = 100
    ws.page_setup.orientation = 'landscape'
    ws.sheet_properties.pageSetUpPr = PageSetupProperties(fitToPage=True)
    ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0
for n in ('Item', 'Lv', 'Upgrade', 'Event tracking', 'Booster', 'Guard'):
    pass
wb.calculation = CalcProperties(fullCalcOnLoad=True)
wb.active = 0
wb.save(OUTFILE)
print('saved', OUTFILE)
