# Dựng games.json ({rows, meta}) và cg_tags.csv từ dữ liệu đã xuất khỏi trình duyệt.
# Ghi chú: script này chạy một lần ngày 11/12/2026, đọc dữ liệu xuất từ trình duyệt trong thư mục tool-results của phiên Claude.
# Đường dẫn TR bên dưới không còn dùng được; kết quả đã nằm sẵn trong ../data/.
import json, csv, os, datetime
D = os.path.dirname(os.path.abspath(__file__))
TR = '/home/nk/.claude/projects/-home-nk-hung-yt2/589116d0-4824-4b18-8d8e-607b4ce66c76/tool-results/'
def tool_json(name):
    txt = json.load(open(TR + name))[0]['text']
    return json.loads(json.loads(txt[:txt.rindex('"') + 1]))
released = tool_json('mcp-Claude_Browser-javascript_tool-1796978076009-9t1caw.txt')['released']
tags = tool_json('mcp-Claude_Browser-javascript_tool-1796978077129-nsjqe8.txt')['tags']
TODAY = datetime.date(2026, 12, 11)
# Tên dải màu theo góc hue (mỗi dải 30°, bắt đầu từ 0° = đỏ). export.js dùng tên cũ, đặt lại ở đây.
OLD = ['Đỏ','Cam','Vàng cam','Vàng','Vàng lục','Lục','Lục lam','Lam nhạt','Lam','Chàm','Tím','Hồng']
NEW = ['Đỏ','Cam','Vàng','Xanh lá mạ','Xanh lá','Xanh ngọc','Xanh lơ','Xanh dương','Xanh chàm','Tím','Hồng tím','Hồng']
ren = dict(zip(OLD, NEW))
def num(v, f=float):
    return None if v in ('', None) else f(v)
rows = []
for r in csv.DictReader(open(os.path.join(D, 'cg_games.csv'), encoding='utf-8')):
    rel = released.get(r['slug']) or ''
    d = datetime.datetime.strptime(rel, '%b %d, %Y').date() if rel else None
    rows.append({
        'name': r['name'], 'slug': r['slug'], 'genre': r['genre'] or None, 'dim': r['dim'] or None,
        'engine': r['engine'] or None, 'released': d.isoformat() if d else None,
        'age_days': (TODAY - d).days if d else None,
        'plays': num(r['plays'], int), 'per_day': num(r['per_day'], int), 'positive_pct': num(r['positive_pct'], int),
        'lists': r['lists'], 'sat': num(r['sat']), 'val': num(r['val']), 'colorful': num(r['colorful'], int),
        'main_hue': ren.get(r['main_hue'], r['main_hue']) or None, 'palette': r['palette'] or None, 'tags': r['tags'],
    })
meta = [
    {'label': 'Nguồn', 'value': 'AppBrain Game Stats (gamestats.appbrain.com), cổng CrazyGames: danh sách Popular (528), New (288), Rising (144) và trang chi tiết từng game, lấy ngày 11/12/2026. Màu đo trên ảnh bìa 480px của AppBrain.'},
    {'label': 'color.js', 'value': open(os.path.join(D, 'color.js'), encoding='utf-8').read(), 'type': 'code', 'lang': 'javascript'},
    {'label': 'export.js', 'value': open(os.path.join(D, 'export.js'), encoding='utf-8').read(), 'type': 'code', 'lang': 'javascript'},
    {'label': 'build.py', 'value': open(os.path.abspath(__file__), encoding='utf-8').read(), 'type': 'code', 'lang': 'python'},
]
json.dump({'rows': rows, 'meta': meta}, open(os.path.join(D, 'games.json'), 'w', encoding='utf-8'), ensure_ascii=False)
with open(os.path.join(D, 'cg_tags.csv'), 'w', encoding='utf-8', newline='') as f:
    w = csv.writer(f); w.writerow(['tag', 'slug', 'games_count'])
    for t in tags: w.writerow([t['tag'], t['slug'], t['games_count']])
print(len(rows), len(tags), sum(1 for r in rows if r['age_days'] is not None and r['age_days'] <= 120))
print([r for r in rows if r['slug'] == 'rob-a-garden'][0])
