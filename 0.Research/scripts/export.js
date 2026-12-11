// Chạy trong trình duyệt: xuất danh sách game (window.__all, cào từ trang danh sách và trang chi tiết của AppBrain) kèm kết quả màu thành CSV.
const C=window.__col.res;
const hueNames=['Đỏ','Cam','Vàng cam','Vàng','Vàng lục','Lục','Lục lam','Lam nhạt','Lam','Chàm','Tím','Hồng'];
const skip=new Set(['mobile','mouse','html5','touchscreen','1_player','premium','2d','3d']);
const q=v=>{v=v==null?'':String(v); return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;};
const iso=d=>d?d.toISOString().slice(0,10):'';
const rows=[['name','slug','genre','dim','engine','released','age_days','plays','per_day','positive_pct','lists','sat','val','colorful','main_hue','palette','tags'].join(',')];
for(const g of window.__all){ const c=C[g.slug]||{}; let mh=''; if(c.hue){const mx=Math.max(...c.hue); mh=mx>0?hueNames[c.hue.indexOf(mx)]:'Xám/ít màu';}
 rows.push([g.name,g.slug,g.genre||'',g.dim==='?'?'':g.dim,g.engine||'',iso(g.rel),g.ageDays??'',g.plays??'',Math.round(g.pd||0),g.pos??'',g.src.join('|'),c.sat??'',c.val??'',c.colorful??'',mh,(c.pal||[]).map(p=>p.split(':')[0]).join(' '),g.tags.filter(t=>!skip.has(t)).join('|')].map(q).join(','));}
rows.join('\n')
