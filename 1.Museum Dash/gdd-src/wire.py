"""Vẽ khung giao diện (wireframe) 1280x720 cho GDD Museum Dash."""
import math, os
from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ui')
os.makedirs(OUT, exist_ok=True)
FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
_fc = {}
def font(s, b=False):
    k = (s, b)
    if k not in _fc:
        _fc[k] = ImageFont.truetype(FB if b else FR, s)
    return _fc[k]

C = dict(bg='#141a33', floor='#2b3a67', wall='#1d2648', panel='#26305a', panel2='#34407a', line='#5a6aaa',
         sub='#b4bde0', orange='#ff8a3d', cyan='#3fb6ff', green='#3ccf6e', red='#e5483b', yellow='#ffc93c',
         purple='#a35bff', gray='#7b84a8', dark='#0c1024', white='#ffffff', badge='#ff2d55')
RAR = ['#b0b7c3', '#5bd16e', '#3fa9ff', '#a35bff', '#ffc93c', '#ff4d6d']


class S:
    def __init__(s, title, bg=None):
        s.im = Image.new('RGB', (W, H), bg or C['bg'])
        s.d = ImageDraw.Draw(s.im, 'RGBA')
        s.title = title
        s.badges = []

    def rect(s, x, y, w, h, fill=None, r=12, outline=None, width=2):
        s.d.rounded_rectangle([x, y, x + w, y + h], r, fill=fill, outline=outline, width=width)

    def text(s, x, y, t, size=20, color='#ffffff', bold=False, anchor='la'):
        s.d.text((x, y), t, font=font(size, bold), fill=color, anchor=anchor)

    def adicon(s, x, y, sz=26):
        s.rect(x, y, sz * 1.3, sz, fill='#ffffff', r=5)
        cx, cy = x + sz * 0.65, y + sz / 2
        s.d.polygon([(cx - sz * .22, cy - sz * .28), (cx - sz * .22, cy + sz * .28), (cx + sz * .3, cy)], fill='#e5483b')

    def btn(s, x, y, w, h, label, fill, size=24, ad=False, r=16):
        s.rect(x, y + 6, w, h, fill='#00000070', r=r)
        s.rect(x, y, w, h, fill=fill, r=r)
        if ad:
            s.adicon(x + 16, y + h / 2 - 13)
            s.text(x + w / 2 + 18, y + h / 2, label, size, '#fff', True, 'mm')
        else:
            s.text(x + w / 2, y + h / 2, label, size, '#fff', True, 'mm')

    def circle(s, cx, cy, r, fill=None, outline=None, width=3):
        s.d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill, outline=outline, width=width)

    def star(s, cx, cy, r, fill='#ffc93c', outline=None):
        pts = []
        for i in range(10):
            a = -math.pi / 2 + i * math.pi / 5
            rr = r if i % 2 == 0 else r * 0.45
            pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
        s.d.polygon(pts, fill=fill, outline=outline)

    def gem(s, cx, cy, r, fill):
        s.d.polygon([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)], fill=fill, outline='#ffffff')

    def badge(s, x, y, n):
        s.badges.append((x, y, n))

    def dim(s, a=150):
        s.d.rectangle([0, 0, W, H], fill=(8, 10, 24, a))

    def scene(s):
        """Nền cảnh trong bảo tàng (mờ) dùng chung."""
        s.d.rectangle([0, 0, W, H], fill=C['floor'])
        for x in range(0, W, 80):
            s.d.line([x, 0, x, H], fill='#33447a', width=1)
        for y in range(0, H, 80):
            s.d.line([0, y, W, y], fill='#33447a', width=1)
        s.d.rectangle([0, 0, W, 90], fill=C['wall'])
        for px in (220, 470, 820, 1060):
            s.rect(px, 150, 70, 50, fill='#4b5b96', r=6)
            s.gem(px + 35, 140, 14, RAR[(px // 100) % 5])

    def save(s, fn):
        for x, y, n in s.badges:
            s.circle(x, y, 17, fill=C['badge'], outline='#ffffff', width=3)
            s.text(x, y, str(n), 18, '#fff', True, 'mm')
        s.im.save(os.path.join(OUT, fn), optimize=True)


def popup_base(s, w, h, title, color=None):
    x, y = (W - w) / 2, (H - h) / 2
    s.rect(x, y + 8, w, h, fill='#00000080', r=26)
    s.rect(x, y, w, h, fill=C['panel'], r=26, outline=C['line'], width=3)
    s.rect(x, y, w, 70, fill=color or C['panel2'], r=26)
    s.d.rectangle([x, y + 44, x + w, y + 70], fill=color or C['panel2'])
    s.text(W / 2, y + 36, title, 32, '#fff', True, 'mm')
    s.circle(x + w - 24, y + 24, 18, fill='#00000055')
    s.text(x + w - 24, y + 24, 'X', 18, '#fff', True, 'mm')
    return x, y


# 1. Trong đêm
def ui_ingame():
    s = S('In-game HUD')
    s.scene()
    # bảo vệ + đèn pin
    gx, gy = 930, 300
    s.d.polygon([(gx, gy), (gx - 330, gy + 160), (gx - 250, gy + 260)], fill=(255, 170, 60, 70))
    s.circle(gx, gy, 26, fill='#2d6cdf', outline='#fff')
    s.text(gx, gy - 46, '?', 30, C['yellow'], True, 'mm')
    # vật phẩm + vòng nhặt
    s.gem(520, 420, 18, RAR[1])
    s.d.arc([520 - 40, 420 - 40, 520 + 40, 420 + 40], -90, 160, fill=C['cyan'], width=7)
    s.rect(455, 352, 130, 28, fill='#000000aa', r=8)
    s.text(520, 366, 'Raptor Claw $25', 14, '#fff', True, 'mm')
    s.gem(330, 520, 14, RAR[0]); s.gem(760, 560, 14, RAR[2])
    # nhân vật + chồng đồ lắc
    cx, cy = 640, 470
    s.circle(cx, cy, 30, fill='#2a2a2a', outline='#fff')
    s.rect(cx - 22, cy - 12, 44, 12, fill='#f2c48d', r=4)
    cols = [RAR[0], RAR[2], RAR[1], RAR[3], RAR[0]]
    yy = cy - 34
    for i, c in enumerate(cols):
        off = (i ** 1.6) * 3
        s.rect(cx - 26 + off, yy - 26, 52, 24, fill=c, r=5, outline='#ffffff', width=1)
        yy -= 26
    # vạch khối lượng
    s.rect(cx - 60, yy - 30, 120, 16, fill='#000000aa', r=8)
    s.rect(cx - 58, yy - 28, 80, 12, fill=C['yellow'], r=6)
    s.text(cx + 70, yy - 22, '18/26 kg', 14, '#fff', True, 'lm')
    s.badge(cx - 90, yy - 22, 6)
    s.badge(470, 330, 7)
    # mũi tên về xe
    s.d.polygon([(432, 585), (468, 585), (468, 640), (500, 640), (450, 700), (400, 640), (432, 640)], fill=C['green'])
    s.text(450, 560, 'VAN 14m', 16, '#fff', True, 'mm')
    s.badge(520, 640, 8)
    # thanh thời gian
    s.rect(20, 18, 330, 58, fill='#000000aa', r=14)
    s.circle(50, 47, 16, fill='#dfe6ff')
    s.rect(76, 38, 220, 18, fill='#3a4370', r=9)
    s.rect(76, 38, 130, 18, fill=C['cyan'], r=9)
    s.circle(316, 47, 16, fill=C['yellow'])
    s.text(186, 84, '0:42', 22, '#fff', True, 'mt')
    s.badge(360, 30, 1)
    # thanh mục tiêu
    qx, qy, qw = 440, 18, 400
    s.rect(qx, qy, qw, 62, fill='#000000aa', r=14)
    s.rect(qx + 14, qy + 30, qw - 28, 18, fill='#3a4370', r=9)
    s.rect(qx + 14, qy + 30, int((qw - 28) * 0.62), 18, fill=C['green'], r=9)
    for f, k in ((0.5, 1), (0.75, 2), (1.0, 3)):
        sx = qx + 14 + (qw - 28) * f
        for j in range(k):
            s.star(sx - 8 * (k - 1) + 16 * j - (6 if f == 1 else 0), qy + 22, 9)
    s.text(qx + 16, qy + 14, '$1,240 / $1,600', 16, '#fff', True, 'lm')
    s.badge(qx + qw + 16, 30, 2)
    s.text(640, 118, 'COMBO x7', 34, C['yellow'], True, 'mm')
    s.badge(760, 118, 3)
    # nút tạm dừng, âm thanh
    for i, lab in enumerate(('II', '♪')):
        s.circle(1172 + 64 * i, 48, 26, fill='#000000aa', outline='#ffffff')
        s.text(1172 + 64 * i, 48, lab, 22, '#fff', True, 'mm')
    s.badge(1130, 48, 4)
    # thanh báo động
    s.rect(22, 150, 40, 320, fill='#000000aa', r=14)
    for i in range(300):
        t = i / 300
        col = (int(60 + 195 * min(1, t * 1.6)), int(207 - 160 * max(0, t - 0.4) / 0.6), 80, 255)
        if t < 0.45:
            s.d.line([30, 462 - i, 54, 462 - i], fill=col)
    s.d.line([22, 462 - 0.4 * 300, 62, 462 - 0.4 * 300], fill=C['yellow'], width=3)
    s.d.line([22, 462 - 0.7 * 300, 62, 462 - 0.7 * 300], fill=C['red'], width=3)
    s.text(42, 490, 'ALARM', 14, '#fff', True, 'mm')
    s.badge(84, 150, 5)
    # joystick
    s.circle(150, 590, 90, fill='#ffffff22', outline='#ffffff88', width=4)
    s.circle(185, 565, 40, fill='#ffffff88')
    s.badge(260, 520, 9)
    # nút phải
    s.circle(1170, 610, 64, fill=C['orange'], outline='#fff', width=4)
    s.text(1170, 610, 'SPRINT', 18, '#fff', True, 'mm')
    s.circle(1040, 650, 42, fill=C['red'], outline='#fff', width=3)
    s.text(1040, 650, 'DROP', 15, '#fff', True, 'mm')
    s.text(1170, 690, 'Shift', 13, C['sub'], False, 'mm')
    s.text(1040, 704, 'Q', 13, C['sub'], False, 'mm')
    s.badge(960, 650, 10)
    names = ('SMOKE', 'BANANA', 'MAGNET', '')
    for i in range(4):
        x = 930 + i * 82
        s.rect(x, 470, 70, 70, fill='#000000aa', r=14, outline='#ffffff', width=2)
        if names[i]:
            s.text(x + 35, 500, names[i], 12, '#fff', True, 'mm')
            s.text(x + 60, 530, 'x2', 14, C['yellow'], True, 'mm')
        s.text(x + 10, 480, str(i + 1), 13, C['sub'], True, 'la')
    s.badge(912, 470, 11)
    s.save('ui_01_ingame.png')


def ui_result():
    s = S('Night result'); s.scene(); s.dim()
    x, y = popup_base(s, 640, 600, 'NIGHT CLEARED!', '#2f8f57')
    for i, (dx, r) in enumerate(((-110, 40), (0, 54), (110, 40))):
        s.star(W / 2 + dx, y + 140 - (14 if i == 1 else 0), r, C['yellow'] if i < 2 else '#55608f', '#ffffff')
    s.badge(x + 150, y + 130, 2)
    s.badge(x + 40, y + 36, 1)
    rows = [('12x Common', '$120', 0), ('6x Uncommon', '$150', 1), ('3x Rare', '$180', 2), ('1x Epic  NEW', '$150', 3)]
    for i, (a, b, r) in enumerate(rows):
        yy = y + 210 + i * 42
        s.gem(x + 70, yy + 14, 11, RAR[r])
        s.text(x + 96, yy + 14, a, 20, '#fff', False, 'lm')
        s.text(x + 560, yy + 14, b, 20, '#fff', True, 'rm')
    s.badge(x + 600, y + 250, 3)
    s.d.line([x + 60, y + 390, x + 580, y + 390], fill=C['line'], width=2)
    s.text(x + 70, y + 410, 'Combo bonus  +$64     Big Bank  +$40', 16, C['sub'], False, 'la')
    s.text(x + 560, y + 440, 'TOTAL  $704', 30, C['yellow'], True, 'rm')
    s.badge(x + 600, y + 440, 4)
    s.btn(x + 50, y + 500, 260, 70, 'x2 CASH', C['orange'], 26, ad=True)
    s.badge(x + 40, y + 500, 5)
    s.btn(x + 330, y + 500, 260, 70, 'CONTINUE', C['green'], 26)
    s.badge(x + 600, y + 500, 6)
    s.save('ui_02_result.png')


def ui_busted():
    s = S('Busted / revive'); s.scene(); s.dim(170)
    x, y = popup_base(s, 560, 560, 'BUSTED!', C['red'])
    s.badge(x + 40, y + 36, 1)
    s.rect(W / 2 - 140, y + 95, 280, 170, fill='#1b2246', r=18)
    s.circle(W / 2 - 40, y + 190, 46, fill='#2d6cdf', outline='#fff')
    s.circle(W / 2 + 50, y + 195, 40, fill='#2a2a2a', outline='#fff')
    s.text(W / 2 + 50, y + 130, '!!', 28, C['yellow'], True, 'mm')
    s.text(W / 2, y + 300, 'You will lose $640 of loot', 22, '#fff', True, 'mm')
    s.badge(x + 520, y + 300, 2)
    s.btn(x + 90, y + 345, 380, 84, 'ESCAPE!', C['green'], 32, ad=True)
    s.d.arc([x + 486, y + 357, x + 546, y + 417], -90, 180, fill=C['yellow'], width=7)
    s.text(x + 516, y + 387, '3', 22, '#fff', True, 'mm')
    s.badge(x + 70, y + 345, 3)
    s.text(W / 2, y + 470, 'Give up', 20, C['sub'], False, 'mm')
    s.d.line([W / 2 - 40, y + 484, W / 2 + 40, y + 484], fill=C['sub'], width=1)
    s.badge(W / 2 + 80, y + 470, 4)
    s.save('ui_03_busted.png')


def ui_upgrade():
    s = S('Upgrades')
    s.text(40, 40, 'UPGRADES', 36, '#fff', True, 'lm')
    s.rect(940, 18, 310, 50, fill='#000000aa', r=25)
    s.circle(970, 43, 16, fill=C['green']); s.text(970, 43, '$', 18, '#fff', True, 'mm')
    s.text(1000, 43, '$2,480', 26, '#fff', True, 'lm')
    s.badge(925, 43, 1)
    cards = [('Sneakers', 'Speed', 'Lv 6/10', '5.6 > 5.7 m/s', '$145', 'ok'),
             ('Big Backpack', 'Max load', 'Lv 5/10', '18 > 19.6 kg', '$186', 'ok'),
             ('Balance', 'Stack height', 'Lv 4/10', '4.96 > 5.2', '$171', 'ok'),
             ('Quick Hands', 'Grab time', 'Lv 5/10', '94% > 93%', '$167', 'ok'),
             ('Energy Drink', 'Sprint time', 'Lv 5/5', 'MAX here', 'LOCK', 'lock'),
             ('Night Owl', 'Night time', 'Lv 2/3', '70 > 75 s', '$218', 'ad'),
             ('Soft Shoes', 'Stealth', 'Lv 3/5', '7% > 10%', '$184', 'ok'),
             ('Getaway Van', 'Sell value', 'Lv 2/10', 'x1.12 > x1.18', '$169', 'ok')]
    for i, (n, st, lv, ch, pr, mode) in enumerate(cards):
        cx = 40 + (i % 4) * 305; cy = 100 + (i // 4) * 280
        s.rect(cx, cy, 285, 260, fill=C['panel'], r=20, outline=C['line'])
        s.circle(cx + 52, cy + 56, 36, fill=C['panel2'], outline='#fff')
        s.text(cx + 52, cy + 56, n[0], 30, '#fff', True, 'mm')
        s.text(cx + 104, cy + 40, n, 20, '#fff', True, 'lm')
        s.text(cx + 104, cy + 68, st, 16, C['sub'], False, 'lm')
        s.text(cx + 20, cy + 120, lv, 18, C['yellow'], True, 'lm')
        s.text(cx + 20, cy + 152, ch, 20, '#fff', False, 'lm')
        if mode == 'lock':
            s.rect(cx + 20, cy + 186, 245, 56, fill='#4a5070', r=14)
            s.text(cx + 142, cy + 205, 'Unlock Pharaoh\'s', 14, '#fff', True, 'mm')
            s.text(cx + 142, cy + 225, 'Wing to go higher', 14, '#fff', True, 'mm')
            s.badge(cx + 270, cy + 186, 3)
        elif mode == 'ad':
            s.btn(cx + 20, cy + 186, 245, 56, 'Get it now', C['orange'], 20, ad=True)
            s.badge(cx + 270, cy + 186, 4)
        else:
            s.btn(cx + 20, cy + 186, 245, 56, pr, C['green'], 24)
    s.badge(30, 100, 2)
    s.btn(1000, 650, 250, 60, 'NEXT NIGHT', C['orange'], 24)
    s.badge(985, 650, 5)
    s.save('ui_04_upgrade.png')


def ui_hideout():
    s = S('Hideout (home)')
    s.d.rectangle([0, 0, W, H], fill='#1e2547')
    s.d.polygon([(120, 520), (1160, 520), (1280, 720), (0, 720)], fill='#2b3460')
    for i, sx in enumerate((200, 420, 860)):
        s.rect(sx, 200, 200, 230, fill='#3a2f2a', r=8)
        for r in range(3):
            s.d.line([sx + 10, 260 + r * 60, sx + 190, 260 + r * 60], fill='#7a5f4a', width=6)
            for k in range(4):
                if (i + r + k) % 3:
                    s.gem(sx + 35 + k * 44, 240 + r * 60, 12, RAR[(i + r + k) % 6])
    s.rect(620, 330, 140, 110, fill='#4b5b96', r=10)
    s.gem(690, 300, 30, RAR[5])
    s.rect(30, 420, 150, 90, fill=C['orange'], r=18)
    s.text(105, 465, 'VAN', 24, '#fff', True, 'mm')
    s.badge(600, 250, 2)
    s.rect(20, 16, 760, 54, fill='#000000aa', r=27)
    s.text(50, 43, '$ 48,210', 24, C['green'], True, 'lm')
    s.star(270, 43, 16); s.text(295, 43, '27', 24, '#fff', True, 'lm')
    s.text(380, 43, 'Display: +$162/min', 22, C['yellow'], True, 'lm')
    s.badge(800, 43, 1)
    s.btn(440, 520, 400, 90, 'START HEIST', C['orange'], 36)
    s.text(640, 630, 'Night 12  -  Pharaoh\'s Wing', 18, '#fff', True, 'mm')
    s.badge(860, 520, 3)
    for i, lab in enumerate(('Upgrades', 'Gadgets', 'Collection', 'Wardrobe', 'Map')):
        x = 270 + i * 150
        s.rect(x, 650, 130, 56, fill=C['panel2'], r=14, outline='#fff', width=2)
        s.text(x + 65, 678, lab, 17, '#fff', True, 'mm')
    s.circle(400 + 4, 652, 9, fill=C['red'])
    s.badge(250, 678, 4)
    for i, lab in enumerate(('Daily', 'Star Chest', 'Winter Heist', 'Lucky Crate', 'Golden Van')):
        y = 100 + i * 82
        s.rect(1150, y, 110, 70, fill=C['panel2'], r=14, outline='#fff', width=2)
        s.text(1205, y + 35, lab, 13, '#fff', True, 'mm')
        if i in (0, 3):
            s.circle(1254, y + 4, 9, fill=C['red'])
    s.badge(1130, 100, 5)
    s.badge(1130, 360, 6)
    s.save('ui_05_hideout.png')


def ui_map():
    s = S('Museum map + night select')
    s.d.rectangle([0, 0, 760, H], fill='#20294f')
    for x in range(0, 760, 95):
        s.d.line([x, 0, x, H], fill='#2c3766', width=10)
    names = [('Dino Hall', 1), ("Pharaoh's Wing", 1), ('Grand Gallery', 0), ('Royal Treasury', 0), ('Cosmos Center', 0)]
    pos = [(90, 90), (420, 120), (140, 360), (450, 400), (290, 580)]
    for (n, open_), (px, py) in zip(names, pos):
        s.rect(px, py, 230, 110, fill=C['panel2'] if open_ else '#3a3f58', r=14, outline='#fff' if open_ else '#777', width=3)
        s.text(px + 115, py + 40, n, 20, '#fff', True, 'mm')
        s.text(px + 115, py + 75, 'Tonight!' if n == "Pharaoh's Wing" else ('LOCKED: clear Night 20' if not open_ and n == 'Grand Gallery' else ('LOCKED' if not open_ else '10/10')), 15, C['yellow'], True, 'mm')
    s.rect(330, 300, 90, 60, fill=C['orange'], r=10); s.text(375, 330, 'HIDEOUT', 12, '#fff', True, 'mm')
    s.badge(70, 90, 1)
    s.rect(780, 20, 480, 680, fill=C['panel'], r=22, outline=C['line'])
    s.text(1020, 56, "PHARAOH'S WING", 26, '#fff', True, 'mm')
    for i in range(10):
        x = 810 + (i % 5) * 90; y = 100 + (i // 5) * 100
        col = C['green'] if i < 2 else (C['panel2'] if i == 2 else '#3a3f58')
        if i in (4, 9):
            col = C['purple'] if i == 4 else C['red']
        s.rect(x, y, 76, 76, fill=col, r=12, outline='#fff' if i == 2 else None)
        s.text(x + 38, y + 30, str(11 + i), 22, '#fff', True, 'mm')
        if i < 2:
            for k in range(3):
                s.star(x + 18 + k * 20, y + 60, 8, C['yellow'] if k < 2 + i % 2 else '#55608f')
    s.badge(800, 100, 2)
    s.text(810, 330, 'Night 13: "It\'s a Wrap"', 20, '#fff', True, 'la')
    s.text(810, 362, 'Quota  $5,900     2*: $8,850   3*: $11,800', 16, C['sub'], False, 'la')
    s.text(810, 390, 'Guards: Night Guard x2, Dog, Mummy, Camera x2', 16, C['sub'], False, 'la')
    s.text(810, 418, 'Loot: Common > Epic  (Cursed items!)', 16, C['sub'], False, 'la')
    s.badge(1250, 330, 3)
    s.text(810, 466, 'GADGETS (pick 4)', 18, '#fff', True, 'la')
    for i, n in enumerate(('SMOKE', 'BANANA', 'MAGNET', 'SKATES')):
        s.rect(810 + i * 108, 500, 96, 70, fill=C['panel2'], r=12, outline=C['cyan'])
        s.text(858 + i * 108, 535, n, 14, '#fff', True, 'mm')
    s.badge(800, 500, 4)
    s.btn(880, 610, 280, 70, 'GO!', C['orange'], 32)
    s.badge(1180, 645, 5)
    s.save('ui_06_map.png')


def ui_gadget_unlock():
    s = S('Gadget unlocked'); s.scene(); s.dim()
    x, y = popup_base(s, 560, 520, 'NEW GADGET!', C['purple'])
    s.circle(W / 2, y + 180, 80, fill='#5a6aaa', outline='#fff', width=4)
    s.circle(W / 2, y + 180, 46, fill='#8a8fa8')
    s.text(W / 2, y + 290, 'SMOKE BOMB', 30, '#fff', True, 'mm')
    s.badge(x + 140, y + 180, 1)
    s.text(W / 2, y + 334, 'Vanish in a puff of smoke!', 20, C['sub'], False, 'mm')
    s.text(W / 2, y + 360, 'Guards lose track of you.', 20, C['sub'], False, 'mm')
    s.badge(x + 520, y + 345, 2)
    s.text(W / 2, y + 400, 'FREE x2', 24, C['yellow'], True, 'mm')
    s.btn(x + 130, y + 425, 300, 70, 'TRY IT!', C['green'], 28)
    s.badge(x + 110, y + 425, 3)
    s.save('ui_07_gadget_unlock.png')


def ui_gadget_buy():
    s = S('Buy gadget'); s.scene(); s.dim()
    x, y = popup_base(s, 540, 470, 'BANANA PEEL')
    s.circle(W / 2, y + 170, 70, fill='#5a6aaa', outline='#fff', width=4)
    s.d.ellipse([W / 2 - 40, y + 150, W / 2 + 40, y + 190], fill=C['yellow'])
    s.text(W / 2, y + 265, 'You have: 0', 22, '#fff', True, 'mm')
    s.badge(x + 150, y + 170, 1)
    s.btn(x + 40, y + 330, 220, 76, '$ 800', C['green'], 28)
    s.badge(x + 30, y + 330, 2)
    s.btn(x + 280, y + 330, 220, 76, 'FREE', C['orange'], 28, ad=True)
    s.badge(x + 510, y + 330, 3)
    s.save('ui_08_gadget_buy.png')


def ui_collection():
    s = S('Collection')
    s.text(40, 40, 'COLLECTION', 36, '#fff', True, 'lm')
    for i, n in enumerate(('Dino', 'Egypt', 'Gallery', 'Treasury', 'Cosmos')):
        s.rect(40 + i * 150, 80, 140, 46, fill=C['orange'] if i == 0 else C['panel2'], r=12)
        s.text(110 + i * 150, 103, n, 18, '#fff', True, 'mm')
    s.badge(30, 80, 1)
    rr = ['C', 'C', 'C', 'U', 'U', 'U', 'R', 'R', 'E', 'E', 'L', 'M']
    for i in range(12):
        x = 40 + (i % 4) * 175; y = 150 + (i // 4) * 165
        have = i not in (7, 9, 11)
        r = 'CURELM'.index(rr[i])
        s.rect(x, y, 160, 150, fill=C['panel'], r=16, outline=RAR[r] if have else '#555', width=5)
        if have:
            s.gem(x + 80, y + 65, 34, RAR[r])
        else:
            s.gem(x + 80, y + 65, 34, '#0c1024')
            s.text(x + 80, y + 65, '?', 26, '#555', True, 'mm')
        s.text(x + 80, y + 128, rr[i], 16, '#fff', True, 'mm')
    s.badge(30, 150, 2)
    s.rect(40, 660, 690, 34, fill='#3a4370', r=17)
    s.rect(40, 660, 520, 34, fill=C['green'], r=17)
    s.text(385, 677, '9/12  -  Complete: +10% Dino Hall loot value', 16, '#fff', True, 'mm')
    s.badge(750, 677, 3)
    s.rect(780, 80, 470, 615, fill=C['panel'], r=22, outline=C['line'])
    s.gem(1015, 220, 80, RAR[4])
    s.text(1015, 350, 'Crystal Raptor Skull', 26, '#fff', True, 'mm')
    s.text(1015, 385, 'LEGENDARY', 18, RAR[4], True, 'mm')
    for i, (a, b) in enumerate((('Value', '$400'), ('Weight', '6 kg'), ('Size', '2 slots'), ('Traits', 'Glowing, Fragile'), ('On display', '+$4.0/min'))):
        s.text(820, 430 + i * 44, a, 20, C['sub'], False, 'la')
        s.text(1220, 430 + i * 44, b, 20, '#fff', True, 'ra')
    s.badge(1250, 80, 4)
    s.save('ui_09_collection.png')


def ui_daily():
    s = S('Daily gift'); s.dim(0)
    x, y = popup_base(s, 1000, 600, 'DAILY GIFT', '#2f8f57')
    labs = ['Cash', 'Trail', 'Golden Van', '2 Gadgets', 'Escape', '2x Cash', '3x Cash +Crate']
    for i in range(7):
        bx = x + 40 + i * 132 if i < 6 else x + 40
        by = y + 100 if i < 6 else y + 290
        bw = 118 if i < 6 else 920
        s.rect(bx, by, bw, 170, fill=C['panel2'] if i != 2 else C['orange'], r=16, outline='#fff' if i == 2 else None, width=4)
        s.text(bx + bw / 2, by + 24, f'DAY {i + 1}', 18, '#fff', True, 'mm')
        s.circle(bx + bw / 2, by + 85, 34, fill='#ffffff33')
        s.text(bx + bw / 2, by + 145, labs[i], 15, '#fff', True, 'mm')
        if i < 2:
            s.text(bx + bw / 2, by + 85, 'OK', 26, C['green'], True, 'mm')
    s.badge(x + 30, y + 100, 1)
    s.btn(x + 230, y + 485, 250, 70, 'CLAIM', C['green'], 28)
    s.btn(x + 520, y + 485, 250, 70, 'x2', C['orange'], 28, ad=True)
    s.badge(x + 790, y + 485, 2)
    s.text(x + 40, y + 478, 'Login streak: 3 days', 18, C['yellow'], True, 'la')
    s.text(x + 40, y + 504, 'Next: Day 7 Golden Frame', 15, C['sub'], False, 'la')
    s.badge(x + 20, y + 470, 3)
    s.save('ui_10_daily_gift.png')


def ui_star_chest():
    s = S('Star chest'); s.dim(0)
    x, y = popup_base(s, 640, 560, 'STAR CHEST', C['purple'])
    s.rect(W / 2 - 110, y + 120, 220, 150, fill='#b5651d', r=18, outline='#ffc93c', width=6)
    s.rect(W / 2 - 120, y + 110, 240, 50, fill='#d07a2a', r=14, outline='#ffc93c', width=6)
    s.circle(W / 2, y + 180, 22, fill=C['yellow'])
    s.text(W / 2, y + 300, 'TAP TO OPEN!', 26, C['yellow'], True, 'mm')
    s.badge(x + 170, y + 180, 1)
    for i, lab in enumerate(('Cat Burglar', 'Smoke x2')):
        s.rect(x + 150 + i * 180, y + 335, 160, 90, fill=C['panel2'], r=14)
        s.text(x + 230 + i * 180, y + 380, lab, 17, '#fff', True, 'mm')
    s.badge(x + 130, y + 380, 2)
    s.rect(x + 60, y + 460, 520, 30, fill='#3a4370', r=15)
    s.rect(x + 60, y + 460, 160, 30, fill=C['yellow'], r=15)
    s.text(W / 2, y + 520, 'Next chest: 27 / 30 stars', 18, '#fff', True, 'mm')
    s.badge(x + 600, y + 475, 3)
    s.save('ui_11_star_chest.png')


def ui_offline():
    s = S('Offline earnings'); s.dim(0)
    x, y = popup_base(s, 600, 470, 'WHILE YOU WERE AWAY...')
    s.text(W / 2, y + 110, 'Away for 1h 47m', 22, C['sub'], False, 'mm')
    s.badge(x + 470, y + 110, 1)
    s.text(W / 2, y + 200, '$ 17,340', 56, C['green'], True, 'mm')
    s.text(W / 2, y + 255, 'Your display shelves earned money (max 2h)', 16, C['sub'], False, 'mm')
    s.badge(x + 520, y + 200, 2)
    s.btn(x + 50, y + 330, 230, 76, 'COLLECT', C['green'], 26)
    s.btn(x + 320, y + 330, 230, 76, 'x2', C['orange'], 28, ad=True)
    s.badge(x + 570, y + 330, 3)
    s.save('ui_12_offline.png')


def ui_pause():
    s = S('Pause + settings'); s.scene(); s.dim(170)
    x, y = popup_base(s, 900, 560, 'PAUSED')
    for i, (lab, col) in enumerate((('RESUME', C['green']), ('RESTART NIGHT', C['panel2']), ('QUIT TO HIDEOUT', C['panel2']))):
        s.btn(x + 50, y + 110 + i * 100, 340, 76, lab, col, 24)
    s.badge(x + 30, y + 110, 1)
    for i, lab in enumerate(('Music', 'Sound', 'Graphics', 'Language')):
        yy = y + 120 + i * 70
        s.text(x + 450, yy, lab, 20, '#fff', True, 'lm')
        if i < 2:
            s.rect(x + 600, yy - 8, 240, 16, fill='#3a4370', r=8)
            s.rect(x + 600, yy - 8, 170, 16, fill=C['cyan'], r=8)
            s.circle(x + 770, yy, 14, fill='#fff')
        elif i == 2:
            s.rect(x + 600, yy - 20, 110, 40, fill=C['cyan'], r=10); s.text(x + 655, yy, 'HIGH', 16, '#fff', True, 'mm')
            s.rect(x + 720, yy - 20, 110, 40, fill='#3a4370', r=10); s.text(x + 775, yy, 'LOW', 16, '#fff', True, 'mm')
        else:
            s.text(x + 600, yy, 'English', 18, C['sub'], False, 'lm')
    s.badge(x + 870, y + 120, 2)
    s.text(x + 450, y + 410, 'Move: WASD / Arrows    Sprint: Shift', 16, C['sub'], False, 'la')
    s.text(x + 450, y + 440, 'Drop: Q    Gadgets: 1-4    Pause: Esc', 16, C['sub'], False, 'la')
    s.badge(x + 430, y + 425, 3)
    s.save('ui_13_pause.png')


def ui_event():
    s = S('Winter Heist event'); s.dim(0)
    s.d.rectangle([0, 0, W, H], fill='#1a2a4a')
    for i in range(80):
        s.circle((i * 97) % W, (i * 53) % H, 2 + i % 3, fill='#ffffff55')
    s.text(40, 50, 'WINTER HEIST', 40, '#fff', True, 'lm')
    s.rect(1000, 26, 250, 48, fill='#000000aa', r=24)
    s.text(1125, 50, 'Ends in 12d 04h', 20, C['yellow'], True, 'mm')
    s.badge(985, 50, 1)
    s.text(40, 110, 'Gift Boxes: 37', 24, C['red'], True, 'lm')
    s.badge(260, 110, 2)
    for i in range(20):
        row = i // 5; col = i % 5 if row % 2 == 0 else 4 - i % 5
        x = 110 + col * 240; y = 190 + row * 130
        got = i < 4; ready = i == 4
        if i < 19:
            nrow = (i + 1) // 5; ncol = (i + 1) % 5 if nrow % 2 == 0 else 4 - (i + 1) % 5
            s.d.line([x + 50, y + 45, 110 + ncol * 240 + 50, 190 + nrow * 130 + 45], fill='#ffffff55', width=6)
        s.rect(x, y, 100, 90, fill=C['green'] if got else (C['orange'] if ready else C['panel2']), r=16, outline='#fff' if ready else None, width=4)
        s.text(x + 50, y + 30, str(i + 1), 22, '#fff', True, 'mm')
        s.text(x + 50, y + 64, 'CLAIM' if ready else ('OK' if got else 'gift'), 14, '#fff', True, 'mm')
    s.badge(90, 190, 3)
    s.save('ui_14_event.png')


def ui_wardrobe():
    s = S('Wardrobe')
    s.text(40, 40, 'WARDROBE', 36, '#fff', True, 'lm')
    s.rect(60, 100, 440, 590, fill=C['panel'], r=22)
    s.circle(280, 300, 80, fill='#2a2a2a', outline='#fff', width=4)
    s.rect(220, 270, 120, 36, fill='#f2c48d', r=10)
    s.rect(200, 380, 160, 220, fill='#33333a', r=30)
    for k in range(5):
        s.d.line([205, 400 + k * 40, 355, 400 + k * 40], fill='#ffffff', width=8)
    s.badge(50, 100, 1)
    for i, n in enumerate(('Outfits', 'Vans', 'Trails', 'Frames')):
        s.rect(540 + i * 175, 100, 160, 50, fill=C['orange'] if i == 0 else C['panel2'], r=12)
        s.text(620 + i * 175, 125, n, 18, '#fff', True, 'mm')
    s.badge(525, 100, 2)
    items = [('Classic', 1), ('Cat Burglar', 1), ('Ninja', 0), ('Banana Suit', 0), ('Santa Thief', 0), ('Astronaut', 0)]
    for i, (n, have) in enumerate(items):
        x = 540 + (i % 3) * 235; y = 180 + (i // 3) * 250
        s.rect(x, y, 215, 230, fill=C['panel'], r=18, outline=C['cyan'] if i == 0 else C['line'], width=4 if i == 0 else 2)
        s.circle(x + 107, y + 90, 55, fill=C['panel2'] if have else '#0c1024')
        s.text(x + 107, y + 175, n, 18, '#fff', True, 'mm')
        s.text(x + 107, y + 205, 'EQUIPPED' if i == 0 else ('OWNED' if have else 'Star Chest 60*' if n == 'Ninja' else 'Locked'), 14, C['yellow'] if not have else C['green'], True, 'mm')
    s.badge(525, 180, 3)
    s.save('ui_15_wardrobe.png')


def map_dino():
    s = S('Dino Hall layout (top-down)', bg='#10152b')
    s.text(40, 36, 'DINO HALL  -  top-down layout', 28, '#fff', True, 'lm')
    # khu
    zones = [(60, 470, 1160, 170, '#2f5a3a', 'FRONT ZONE  (12 m from van)  -  Fossil Hall  -  nights 1-2'),
             (60, 270, 1160, 190, '#3a4a7a', 'MID ZONE  (24 m)  -  Dinosaur Corridor  -  from night 3'),
             (300, 80, 680, 180, '#5a3a6a', 'VAULT  (38 m)  -  Secret Storage  -  from night 6')]
    for x, y, w, h, col, lab in zones:
        s.rect(x, y, w, h, fill=col, r=10, outline='#ffffff55')
        s.text(x + 14, y + 12, lab, 16, '#fff', True, 'la')
    # xe
    s.rect(560, 660, 160, 50, fill=C['orange'], r=10); s.text(640, 685, 'GETAWAY VAN', 16, '#fff', True, 'mm')
    s.rect(540, 640, 200, 16, fill='#3ccf6e88', r=6)
    # tường/cửa
    s.d.line([60, 465, 560, 465], fill='#fff', width=6); s.d.line([720, 465, 1220, 465], fill='#fff', width=6)
    s.d.line([60, 265, 300, 265], fill='#fff', width=6); s.d.line([980, 265, 1220, 265], fill='#fff', width=6)
    for k in range(5):
        s.d.line([560 + k * 40, 262, 560 + k * 40 + 20, 262], fill='#ff2d55', width=5)
    s.text(640, 248, 'LASER GRID', 13, '#ff8fa3', True, 'mm')
    # bệ trưng bày
    import random
    rnd = random.Random(3)
    for (x0, y0, w, h, n, rs) in ((80, 510, 1120, 120, 16, [0, 0, 0, 0, 0, 1, 1, 2]), (80, 310, 1120, 140, 14, [0, 0, 1, 1, 2, 3]), (320, 120, 640, 130, 8, [2, 3, 4])):
        for i in range(n):
            px = x0 + 30 + (i % (n // 2)) * (w - 60) / (n // 2 - 0.5)
            py = y0 + 30 + (i // (n // 2)) * (h - 60)
            s.gem(px, py, 9, RAR[rnd.choice(rs)])
    # bảo vệ, đường tuần, camera, T-Rex
    s.d.line([150, 380, 1100, 380], fill='#3fb6ff', width=3)
    for gx, gy in ((300, 380), (900, 380), (420, 160)):
        s.circle(gx, gy, 14, fill='#2d6cdf', outline='#fff')
    s.d.line([420, 160, 860, 160], fill='#3fb6ff', width=3)
    s.circle(200, 560, 14, fill='#888', outline='#fff'); s.text(200, 590, 'zzz', 13, '#fff', True, 'mm')
    for cx, cy in ((70, 280), (1210, 280), (980, 90)):
        s.d.polygon([(cx, cy), (cx + (40 if cx < 640 else -40), cy + 40), (cx + (10 if cx < 640 else -10), cy + 55)], fill='#ffc93c88')
        s.rect(cx - 8, cy - 8, 16, 16, fill='#ffc93c', r=3)
    s.circle(1080, 330, 26, fill='#4a8a4a', outline='#fff'); s.text(1080, 330, 'T-REX', 11, '#fff', True, 'mm')
    s.d.ellipse([970, 220, 1190, 440], outline='#ffffff55', width=2)
    s.gem(640, 150, 18, RAR[5]); s.text(640, 185, 'BOSS (night 10)', 12, '#fff', True, 'mm')
    # chú thích
    lx = 600
    for lab, col in (('Guard + patrol', '#2d6cdf'), ('Sleepy guard', '#888'), ('Camera', '#ffc93c'), ('Laser', '#ff2d55'), ('Loot spawn', RAR[2])):
        s.circle(lx + 8, 36, 7, fill=col); s.text(lx + 22, 36, lab, 13, '#fff', False, 'lm'); lx += 132
    s.save('map_01_dino_hall.png')


if __name__ == '__main__':
    for f in (ui_ingame, ui_result, ui_busted, ui_upgrade, ui_hideout, ui_map, ui_gadget_unlock, ui_gadget_buy,
              ui_collection, ui_daily, ui_star_chest, ui_offline, ui_pause, ui_event, ui_wardrobe, map_dino):
        f()
    print(sorted(os.listdir(OUT)))
