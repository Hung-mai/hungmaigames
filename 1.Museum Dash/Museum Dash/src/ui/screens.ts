// 15 màn hình mẫu theo sheet UIUX của GDD, dữ liệu mẫu: người chơi đang ở Đêm 8, bảo tàng Dino Hall.
import { h, at, glyph, img, btn, iconBtn, pill, stars, bar, panel, slot, rarityChip, tabs, toggle, seg, keycap, stage, fmt } from './kit'
import { icon, iconOf } from '../art/icons'
import { makeHuman, animate, OUTFITS, type Pose } from '../art/characters'
import { ITEMS } from '../art/items'
import { RARITY } from '../art/style'
import '../art/props'

export interface ScreenArt {
  museumBg: string
  hideoutBg: string
  bustedImg: string
  /** Toạ độ màn hình (khung 1280×720) của đầu nhân vật, món đồ gần nhất và xe trong ảnh museumBg */
  anchors: { head: [number, number]; item: [number, number]; van: [number, number] }
}
export interface ScreenDef { id: string; name: string; make: (a: ScreenArt, o: { touch: boolean }) => HTMLElement }

const it = (id: string) => ITEMS.find((x) => x.id === id)!
export function charIcon(id: string, pose: Pose = 'idle', size = 200, yaw = 18): string {
  return iconOf(`char_${id}_${pose}`, () => { const r = makeHuman(OUTFITS[id]); animate(r, pose, 0.35); return r.root }, { size, yaw, pitch: 8, zoom: 1.05 })
}
const I = (id: string, size = 160) => icon(id, { size })

// ---------------------------------------------------------------- 1. HUD trong đêm
function ingame(a: ScreenArt, o: { touch: boolean }) {
  const s = stage(a.museumBg)
  const top = h('div', 'hud-top')
  const night = h('div', 'night')
  night.append(at(h('div', 'cover'), 'left:62%'), at(h('div', 'knob', glyph('moon')), 'left:62%'), h('div', 'lbl', h('span', '', 'NIGHT 8'), h('span', '', '0:28')))
  top.append(night, at(bar(980 / 2800, { text: '$980 / $1,400', left: true, h: 32, marks: [{ at: 0.5, on: false }, { at: 0.75, on: false }, { at: 1, on: false }], color: 'var(--cash)' }), 'width:92%'))
  s.append(top)
  s.append(at(h('div', 'combo', 'COMBO x7', h('small', '+15% value')), 'left:36px;top:130px'))
  s.append(at(h('div', 'row', pill('cash', '$4,820')), 'position:absolute;left:22px;top:18px'))
  s.append(at(h('div', 'row', iconBtn('pause', 'blue'), iconBtn('sound', 'blue')), 'position:absolute;right:22px;top:16px'))
  const al = h('div', 'alarm')
  al.append(at(h('div', 'fill'), 'height:44%'), h('div', 'siren', glyph('siren')), at(h('div', 'tick'), 'bottom:33%'), at(h('div', 'tick'), 'bottom:66%'))
  s.append(al)
  const [hx, hy] = a.anchors.head
  const w = at(h('div', 'weight'), `left:${hx}px;top:${hy - 34}px`)
  for (const c of ['g', 'g', 'g', 'y', 'y', '', '']) w.append(h('i', c))
  s.append(w)
  const [ix, iy] = a.anchors.item
  s.append(at(h('div', 'grabtag', h('div', 'n', 'Raptor Claw'), h('div', 'v', '$25  ·  1.5 kg')), `left:${ix}px;top:${iy - 40}px`))
  const [, vy] = a.anchors.van
  const va = at(h('div', 'vanarrow'), `left:16px;top:${Math.max(160, Math.min(560, vy)) - 43}px`)
  const ar = glyph('arrow', 'ar'); ar.style.transform = 'rotate(-90deg)'
  va.append(ar, h('span', 'ic', glyph('van')))
  s.append(va)
  const gd = h('div', 'gadgets')
  gd.append(slot(I('gad_smoke', 120), { count: '×2', key: '1' }), at(slot(I('gad_banana', 120), { count: '×1', key: '2', cls: 'cool' }), ''), slot(I('gad_magnet', 120), { key: '3', locked: true, cls: 'empty' }), slot(I('gad_skates', 120), { key: '4', locked: true, cls: 'empty' }))
  s.append(gd)
  if (o.touch) {
    s.append(h('div', 'joy', h('div', 'nub')))
    s.append(at(btn('SPRINT', { color: 'blue', icon: 'run' }), 'position:absolute;right:150px;bottom:36px;width:112px;height:112px;border-radius:50%;flex-direction:column;gap:0;font-size:18px;padding:0 0 8px'))
    s.append(at(btn('DROP', { color: 'red', icon: 'drop' }), 'position:absolute;right:34px;bottom:150px;width:96px;height:96px;border-radius:50%;flex-direction:column;gap:0;font-size:16px;padding:0 0 8px'))
  } else {
    s.append(at(h('div', 'hint', keycap('W'), keycap('A'), keycap('S'), keycap('D'), 'Move'), 'left:28px;bottom:28px'))
    s.append(at(h('div', 'hint', keycap('Shift'), 'Sprint', h('span', '', ' '), keycap('Q'), 'Drop'), 'right:28px;bottom:28px'))
  }
  return s
}

// ---------------------------------------------------------------- 2. Kết quả đêm
function result(a: ScreenArt) {
  const s = stage(a.museumBg)
  s.append(h('div', 'dim'))
  const p = panel(250, 70, 780, 610, 'NIGHT CLEARED!', 'green')
  const st = stars(2, 3, 86); st.classList.add('pop')
  p.append(at(h('div', 'center', st), 'margin-top:-6px'))
  const loot: [string, string, string?][] = [['m1_01', '×4'], ['m1_02', '×3'], ['m1_03', '×2'], ['m1_04', '×3'], ['m1_05', '×2'], ['m1_07', '×1', 'NEW'], ['m1_08', '×1'], ['m1_09', '×1', 'NEW']]
  const grid = at(h('div', 'row'), 'flex-wrap:wrap;justify-content:center;gap:12px;margin:14px 0 10px')
  for (const [id, c, tag] of loot) grid.append(slot(I(id), { rarity: it(id).rarity, count: c, tag, size: 74 }))
  p.append(grid)
  const lines = at(h('div', 'card dark col'), 'gap:6px;padding:12px 22px;margin:0 60px')
  const line = (l: string, v: string, cls = '') => h('div', 'row', h('span', 't-s grow ' + cls, l), h('span', 't-m cash-t', v))
  lines.append(line('Loot banked', '$1,860'), line('Combo x7', '+$190', 'muted'), line('Big Bank (6+ items at once)', '+$130', 'muted'))
  p.append(lines)
  p.append(at(h('div', 'center', h('span', 't-h', 'TOTAL'), at(h('span', 't-title yellow', '$2,180'), 'font-size:58px')), 'gap:18px;margin:12px 0 0'))
  p.append(at(h('div', 'row', btn('x2 CASH', { color: 'green', size: 'l', ad: true, icon: 'cash' }), btn('CONTINUE', { color: 'blue', size: 'l' })), 'position:absolute;left:0;right:0;bottom:-38px;justify-content:center;gap:28px'))
  s.append(p)
  return s
}

// ---------------------------------------------------------------- 3. Bị tóm
function busted(a: ScreenArt) {
  const s = stage(a.museumBg)
  s.append(h('div', 'dim red'))
  s.append(at(h('div', 't-title red pop', 'BUSTED!'), 'position:absolute;top:34px;left:0;right:0;text-align:center;font-size:96px'))
  s.append(at(img(a.bustedImg), 'position:absolute;left:440px;top:130px;width:400px;height:300px;object-fit:contain'))
  s.append(at(h('div', 't-h', 'You will lose ', h('span', 'cash-t', '$640'), ' of loot'), 'position:absolute;top:440px;left:0;right:0;text-align:center'))
  const row = at(h('div', 'row'), 'position:absolute;top:500px;left:0;right:0;justify-content:center;gap:18px')
  const ring = h('div', 'ring-timer')
  ring.innerHTML = '<svg viewBox="0 0 66 66"><circle cx="33" cy="33" r="27" stroke="#1a1f3d" stroke-width="11"/><circle cx="33" cy="33" r="27" stroke="#ffc93c" stroke-dasharray="170" stroke-dashoffset="68" transform="rotate(-90 33 33)"/><text x="33" y="42" text-anchor="middle" font-family="Lilita One" font-size="26" fill="#fff" stroke="#1a1f3d" stroke-width="1">3</text></svg>'
  ring.style.position = 'relative'
  row.append(ring, btn('ESCAPE!', { color: 'green', size: 'xl', ad: true, sub: 'Keep your loot', bounce: true }))
  s.append(row)
  s.append(at(h('div', 'row', h('span', 't-s muted', 'or use'), slot(I('cur_ticket', 96), { size: 44, count: '' }), h('span', 't-s', '1 Escape Ticket')), 'position:absolute;top:612px;left:0;right:0;justify-content:center;gap:8px'))
  s.append(at(h('span', 'link', 'Give up'), 'position:absolute;bottom:22px;right:36px'))
  return s
}

// ---------------------------------------------------------------- 4. Nâng cấp
const UPG: { id: string; name: string; lv: number; max: number; from: string; to: string; price: number; state?: 'locked' | 'ad' | 'poor' | 'bounce' }[] = [
  { id: 'speed', name: 'Sneakers', lv: 8, max: 10, from: '5.8', to: '5.9 m/s', price: 380, state: 'bounce' },
  { id: 'strength', name: 'Big Backpack', lv: 8, max: 10, from: '22.8', to: '24.4 kg', price: 520 },
  { id: 'balance', name: 'Balance Training', lv: 7, max: 10, from: '5.7', to: '5.9 tall', price: 610 },
  { id: 'hands', name: 'Quick Hands', lv: 8, max: 10, from: '90%', to: '89%', price: 450 },
  { id: 'stamina', name: 'Energy Drink', lv: 5, max: 5, from: '3.2 s', to: '', price: 0, state: 'locked' },
  { id: 'nightowl', name: 'Night Owl', lv: 3, max: 5, from: '75 s', to: '80 s', price: 1450, state: 'ad' },
  { id: 'sneak', name: 'Soft Shoes', lv: 5, max: 10, from: '−12%', to: '−14%', price: 1900, state: 'poor' },
  { id: 'van', name: 'Getaway Van', lv: 5, max: 10, from: '×1.30', to: '×1.36', price: 2400, state: 'poor' },
]
function upgrade(a: ScreenArt) {
  const s = stage(a.hideoutBg)
  s.append(h('div', 'dim'))
  s.append(at(h('div', 't-title', 'UPGRADES'), 'position:absolute;top:22px;left:0;right:0;text-align:center'))
  s.append(at(pill('cash', '$1,240'), 'position:absolute;right:28px;top:24px'))
  s.append(at(iconBtn('back', 'blue'), 'position:absolute;left:24px;top:20px'))
  const grid = at(h('div', ''), 'position:absolute;left:44px;top:112px;display:grid;grid-template-columns:repeat(4,286px);gap:22px 20px')
  for (const u of UPG) {
    const c = h('div', 'card' + (u.state === 'locked' ? ' locked' : ''))
    c.style.height = '232px'
    c.append(at(h('div', 'row', slot(I('upg_' + u.id, 120), { size: 78, cls: 'r-R' }), h('div', 'col', h('div', 't-m', u.name), at(h('div', 't-xs', `LV ${u.lv} / ${u.max}`), 'opacity:1;color:#ffd54a'))), 'gap:12px'))
    const segs = at(h('div', 'row'), 'gap:3px;margin:10px 0 6px')
    for (let i = 0; i < u.max; i++) segs.append(at(h('i', ''), `flex:1;height:9px;border-radius:3px;border:2px solid var(--ink);background:${i < u.lv ? 'var(--green)' : '#39406a'}`))
    c.append(segs)
    if (u.state === 'locked') {
      c.append(at(h('div', 't-s', u.from, at(h('span', 'tag', 'MAX'), 'margin-left:8px;background:var(--grayD)')), 'margin:4px 0 8px'))
      c.append(at(h('div', 'row', glyph('lock'), h('span', 't-xs', "Unlock Pharaoh's Wing to go higher")), 'gap:6px;color:#fff;align-items:flex-start'))
    } else {
      c.append(at(h('div', 'row', h('span', 't-s', u.from), glyph('next'), h('span', 't-m', u.to)), 'gap:6px;margin:2px 0 10px;color:#7dff8a'))
      const b = u.state === 'ad'
        ? btn('Get it now', { color: 'green', size: 's', ad: true })
        : btn(fmt(u.price), { color: u.state === 'poor' ? 'disabled' : 'yellow', size: 's', icon: 'cash', bounce: u.state === 'bounce' })
      b.style.width = '100%'
      c.append(b)
      if (u.state === 'ad') c.append(at(h('div', 't-xs', `Need ${fmt(u.price - 1240)} more`), 'text-align:center;margin-top:8px'))
    }
    grid.append(c)
  }
  s.append(grid)
  s.append(at(btn('NEXT NIGHT', { color: 'green', size: 'l', icon: 'play', sub: 'Night 9 · Dino Hall' }), 'position:absolute;right:44px;bottom:26px'))
  s.append(at(btn('HIDEOUT', { color: 'blue', size: 'l', icon: 'home' }), 'position:absolute;left:44px;bottom:26px'))
  return s
}

// ---------------------------------------------------------------- 5. Hang ổ
function hideout(a: ScreenArt) {
  const s = stage(a.hideoutBg)
  s.append(at(h('div', 't-title yellow', 'MUSEUM', h('br'), 'DASH'), 'position:absolute;left:28px;top:18px;font-size:46px;line-height:.9;transform:rotate(-4deg)'))
  s.append(at(h('div', 'row', pill('cash', '$4,820', true), pill('star', '18'), pill('green', '+$12/min')), 'position:absolute;left:50%;transform:translateX(-50%);top:18px;gap:14px'))
  s.append(at(h('div', 'row', iconBtn('gear', 'blue')), 'position:absolute;right:22px;top:16px'))
  const side = at(h('div', 'col'), 'position:absolute;right:20px;top:92px;gap:10px;align-items:center')
  const sideBtn = (src: string, label: string, badge?: string, extra?: HTMLElement) => {
    const b = h('div', 'card center', img(src, '', 'width:66px;height:66px'))
    b.style.cssText += 'width:86px;height:80px;padding:4px'
    if (badge) b.append(h('span', 'badge', badge))
    return h('div', 'col', b, at(h('div', 't-xs', label), 'text-align:center;opacity:1;text-shadow:var(--outline-s);margin-top:-6px'), extra ?? null)
  }
  side.append(
    sideBtn(I('cur_giftbox', 120), 'Daily Gift', '!'),
    sideBtn(I('cur_chest', 120), 'Star Chest', undefined, bar(18 / 30, { text: '18/30', w: 86, h: 22, color: 'var(--star)' })),
    sideBtn(I('ev_snowglobe', 120), '6d 14h', '!'),
    sideBtn(I('cur_crate', 120), 'Lucky Crate'),
    sideBtn(I('van_gold', 120), 'Golden Van'),
  )
  s.append(side)
  const nav = at(h('div', 'row'), 'position:absolute;left:24px;bottom:22px;gap:14px')
  const navBtn = (g: Parameters<typeof glyph>[0], label: string, color: 'blue' | 'purple' | 'green' | 'yellow' | 'red', badge?: string) =>
    h('div', 'col', at(iconBtn(g, color, false, badge), 'width:84px;height:80px'), at(h('div', 't-m', label), 'font-size:17px;text-align:center;margin-top:-6px'))
  nav.append(navBtn('up', 'Upgrades', 'green', '3'), navBtn('wrench', 'Gadgets', 'blue'), navBtn('grid', 'Collection', 'purple', 'NEW'), navBtn('shirt', 'Wardrobe', 'red'), navBtn('map', 'Map', 'blue'))
  s.append(nav)
  s.append(at(btn('START HEIST', { color: 'yellow', size: 'xl', sub: 'Night 9 · Dino Hall', bounce: true }), 'position:absolute;right:130px;bottom:30px'))
  return s
}

// ---------------------------------------------------------------- 6. Bản đồ
const MAPM = [
  { m: 1, name: 'Dino Hall', x: 150, y: 330, boss: 'm1_12', lock: '' },
  { m: 2, name: "Pharaoh's Wing", x: 330, y: 190, boss: 'm2_12', lock: 'Clear Night 10' },
  { m: 3, name: 'Grand Gallery', x: 520, y: 330, boss: 'm3_12', lock: 'Clear Night 20' },
  { m: 4, name: 'Royal Treasury', x: 360, y: 470, boss: 'm4_12', lock: 'Clear Night 30' },
  { m: 5, name: 'Cosmos Center', x: 560, y: 150, boss: 'm5_12', lock: 'Clear Night 40' },
]
function map() {
  const s = stage()
  s.style.background = 'radial-gradient(ellipse at 30% 40%, #2f3d86, #151b3d)'
  s.append(at(h('div', 't-title', 'CITY MAP'), 'position:absolute;left:44px;top:22px;font-size:52px'))
  s.append(at(iconBtn('close', 'red'), 'position:absolute;right:22px;top:20px'))
  const card = at(h('div', 'card'), 'position:absolute;left:30px;top:100px;width:660px;height:590px;padding:0;overflow:hidden;background:#3f8a5a')
  const svg = '<svg width="660" height="590" viewBox="0 0 660 590"><g fill="#4f9a66">' +
    [[20, 20, 140, 120], [200, 30, 100, 90], [430, 40, 180, 70], [30, 420, 120, 140], [470, 440, 170, 120], [200, 540, 220, 40]].map(([x, y, w, hh]) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="14"/>`).join('') +
    '</g><g fill="#6a74a0">' + [[180, 200, 60, 50], [430, 250, 50, 40], [240, 400, 60, 40], [480, 380, 50, 40], [90, 200, 40, 60]].map(([x, y, w, hh]) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="6"/>`).join('') +
    '</g><g stroke="#2a3050" stroke-width="40" fill="none" stroke-linecap="round"><path d="M-20 300 H700"/><path d="M450 -20 V610"/><path d="M250 -20 V610"/><path d="M-20 520 H700"/></g>' +
    '<g stroke="#ffd54a" stroke-width="4" stroke-dasharray="14 14" fill="none"><path d="M-20 300 H700"/><path d="M450 -20 V610"/><path d="M250 -20 V610"/><path d="M-20 520 H700"/></g></svg>'
  card.innerHTML = svg
  for (const mm of MAPM) {
    const sel = mm.m === 1
    const pin = at(h('div', 'col'), `position:absolute;left:${mm.x - 60}px;top:${mm.y - 70}px;width:120px;align-items:center;gap:2px`)
    const disc = at(h('div', 'center'), `width:110px;height:110px;border-radius:50%;border:4px solid var(--ink);background:${mm.lock ? '#59618a' : '#fff6dc'};box-shadow:0 6px 0 rgba(0,0,0,.35)${sel ? ',0 0 0 6px var(--yellow),0 0 30px 8px rgba(255,201,60,.6)' : ''}`)
    disc.append(img(I(mm.boss), '', `width:84px;height:84px;${mm.lock ? 'filter:brightness(0) opacity(.45)' : ''}`))
    if (mm.lock) disc.append(at(glyph('lock'), 'position:absolute;width:38px;height:38px;color:#fff;filter:drop-shadow(0 2px 0 #1a1f3d)'))
    pin.append(disc, at(h('div', 't-m', mm.name), 'font-size:18px;white-space:nowrap'), mm.lock ? at(h('div', 't-xs', mm.lock), 'text-shadow:var(--outline-s);opacity:1') : stars(mm.m === 1 ? 2 : 0, 3, 18))
    card.append(pin)
  }
  s.append(card)
  const p = panel(716, 100, 540, 590)
  p.style.paddingTop = '20px'
  p.append(at(h('div', 'row', img(I('m1_12'), '', 'width:56px;height:56px'), h('div', 't-h', 'Dino Hall'), at(h('div', 't-s muted', '12 / 30 ★'), 'margin-left:auto')), 'gap:10px'))
  const nights = at(h('div', ''), 'display:grid;grid-template-columns:repeat(5,88px);gap:10px;margin:14px 0 14px')
  const got = [3, 3, 2, 3, 1, 2, 1]
  for (let n = 1; n <= 10; n++) {
    const cur = n === 8, lock = n > 8
    const c = at(h('div', 'card center col' + (cur ? ' glow' : '')), `height:84px;padding:4px;gap:2px;${lock ? 'background:#2a3366' : ''}`)
    c.append(at(h('div', 't-m', String(n)), 'font-size:26px'))
    if (n === 5 || n === 10) c.append(at(h('span', 'tag', n === 5 ? 'HARD' : 'BOSS'), `position:absolute;top:-10px;right:-8px;font-size:12px;background:${n === 5 ? 'var(--purple)' : 'var(--red)'}`))
    if (lock) c.append(at(glyph('lock'), 'width:22px;height:22px;color:#8a93ad'))
    else c.append(stars(got[n - 1] ?? 0, 3, 17))
    nights.append(c)
  }
  p.append(nights)
  const info = at(h('div', 'card dark col'), 'gap:8px;padding:12px 16px')
  info.append(h('div', 'row', h('span', 't-m', 'Night 8'), at(h('span', 't-s', 'Quota ', h('span', 'cash-t', '$1,400'), '  ·  75 s'), 'margin-left:auto')))
  info.append(h('div', 'row', h('span', 't-xs', 'Guards'), ...['guard_sleepy', 'guard_night', 'guard_flash'].map((g) => img(charIcon(g, 'idle', 120, 0), '', 'width:44px;height:44px;background:#2f3d86;border:2px solid #1a1f3d;border-radius:10px'))))
  info.append(h('div', 'row', h('span', 't-xs', 'Loot'), ...['m1_04', 'm1_07', 'm1_08', 'm1_09', 'm1_10', 'm1_11'].map((id) => slot(I(id, 96), { rarity: it(id).rarity, size: 44 }))))
  p.append(info)
  p.append(at(h('div', 'row', h('span', 't-xs', 'Bring'), slot(I('gad_smoke', 96), { size: 56, count: '2' }), slot(I('gad_banana', 96), { size: 56, count: '1' }), slot(I('gad_magnet', 96), { size: 56, locked: true, cls: 'unknown' }), slot(I('gad_skates', 96), { size: 56, locked: true, cls: 'unknown' }), at(btn('GO!', { color: 'green', size: 'l' }), 'margin-left:auto')), 'gap:10px;margin-top:14px'))
  s.append(p)
  return s
}

// ---------------------------------------------------------------- 7. Mở khóa đồ nghề
function gadgetUnlock(a: ScreenArt) {
  const s = stage(a.museumBg)
  s.append(h('div', 'dim'))
  s.append(at(h('div', 'rays'), 'left:340px;top:60px;width:600px;height:600px'))
  s.append(at(h('div', 't-title yellow pop', 'NEW GADGET!'), 'position:absolute;top:36px;left:0;right:0;text-align:center;font-size:72px'))
  s.append(at(img(I('gad_banana', 320), 'pop'), 'position:absolute;left:490px;top:150px;width:300px;height:300px'))
  s.append(at(h('div', 't-title', 'Banana Peel'), 'position:absolute;top:452px;left:0;right:0;text-align:center;font-size:54px'))
  s.append(at(h('div', 't-h muted', 'Drop it. Watch them slip.'), 'position:absolute;top:520px;left:0;right:0;text-align:center;font-size:26px;color:#dfe5ff'))
  s.append(at(h('div', 'row', at(h('span', 't-h', 'FREE ×2'), 'color:#7dff8a'), btn('TRY IT!', { color: 'green', size: 'l', bounce: true })), 'position:absolute;top:580px;left:0;right:0;justify-content:center;gap:28px'))
  return s
}

// ---------------------------------------------------------------- 8. Mua đồ nghề
function gadgetBuy(a: ScreenArt) {
  const s = stage(a.museumBg)
  s.append(h('div', 'dim'))
  const p = panel(380, 130, 520, 440, 'BANANA PEEL', 'blue', true)
  p.append(at(h('div', 'center', img(I('gad_banana', 260), '', 'width:180px;height:180px')), 'margin-top:4px'))
  p.append(at(h('div', 't-s', 'The first guard that steps on it slips and is stunned for 3 s.'), 'text-align:center;margin:6px 20px 8px'))
  p.append(at(h('div', 't-m', 'You have: ', h('span', 'cash-t', '0')), 'text-align:center'))
  p.append(at(h('div', 'row', btn('$200', { color: 'yellow', icon: 'cash', sub: 'Buy 2' }), btn('FREE', { color: 'green', ad: true, sub: 'Get 2' })), 'position:absolute;left:0;right:0;bottom:-34px;justify-content:center;gap:24px'))
  s.append(p)
  return s
}

// ---------------------------------------------------------------- 9. Bộ sưu tập
function collection() {
  const s = stage()
  s.style.background = 'radial-gradient(ellipse at 40% 30%, #3b4ca3, #151b3d)'
  s.append(at(h('div', 't-title', 'COLLECTION'), 'position:absolute;left:44px;top:20px;font-size:52px'))
  s.append(at(iconBtn('close', 'red'), 'position:absolute;right:22px;top:20px'))
  s.append(at(tabs([['Dino', I('m1_12', 96)], ['Pharaoh', I('m2_12', 96)], ['Gallery', I('m3_12', 96)], ['Treasury', I('m4_12', 96)], ['Cosmos', I('m5_12', 96)]], 0), 'position:absolute;left:40px;top:96px'))
  const box = at(h('div', 'card'), 'position:absolute;left:30px;top:146px;width:760px;height:544px;padding:22px')
  const grid = at(h('div', ''), 'display:grid;grid-template-columns:repeat(4,160px);gap:16px 22px;justify-content:center')
  const owned = new Set(['m1_01', 'm1_02', 'm1_03', 'm1_04', 'm1_05', 'm1_06', 'm1_07', 'm1_08', 'm1_09'])
  for (const x of ITEMS.filter((q) => q.museum === 1)) {
    const own = owned.has(x.id)
    const c = h('div', 'col', slot(I(x.id), { rarity: own ? x.rarity : undefined, unknown: !own, sel: x.id === 'm1_09', size: 104, tag: x.id === 'm1_09' ? 'NEW' : undefined }))
    c.style.alignItems = 'center'; c.style.gap = '4px'
    c.append(at(h('div', 't-xs', own ? x.name : '???'), 'text-align:center;opacity:1;white-space:nowrap'))
    grid.append(c)
  }
  box.append(grid)
  box.append(at(h('div', 'row', h('span', 't-m', '9 / 12'), at(bar(9 / 12, { h: 26 }), 'flex:1'), h('span', 't-xs', 'Complete: +10% value in Dino Hall')), 'gap:14px;margin-top:20px'))
  s.append(box)
  const x = it('m1_09')
  const d = at(h('div', 'card col'), 'position:absolute;left:812px;top:100px;width:440px;height:590px;gap:10px;align-items:center;padding:22px')
  d.append(at(h('div', 'center'), 'width:250px;height:250px;border-radius:24px;border:3px solid var(--ink);background:radial-gradient(circle,#c9a6ff,#a35bff 70%)'))
  ;(d.lastChild as HTMLElement).append(img(I(x.id, 320), '', 'width:220px;height:220px'))
  d.append(h('div', 't-h', x.name), rarityChip(x.rarity, RARITY[x.rarity].name))
  const rows = at(h('div', 'col'), 'width:100%;gap:6px;margin-top:6px')
  const r = (g: Parameters<typeof glyph>[0], l: string, v: string) => at(h('div', 'row card dark', at(glyph(g), 'width:24px;height:24px;color:#ffd54a'), h('span', 't-s grow', l), h('span', 't-m', v)), 'padding:6px 12px;gap:10px')
  rows.append(r('cash', 'Value', '$150'), r('weight', 'Weight', '5 kg'), r('ruler', 'Size', 'Large'), r('info', 'Fragile', 'Breaks if dropped'), r('home', 'On display', '+$1.5/min'))
  d.append(rows)
  s.append(d)
  return s
}

// ---------------------------------------------------------------- 10. Quà hằng ngày
function dailyGift(a: ScreenArt) {
  const s = stage(a.hideoutBg)
  s.append(h('div', 'dim'))
  const p = panel(150, 70, 980, 600, 'DAILY GIFT', 'red', true)
  const days: [string, string][] = [['$1,800', I('cur_coin')], ['Sparkle Trail', I('cur_star')], ['Golden Van 5 min', I('van_gold')], ['2 Gadgets', I('gad_magnet')], ['Escape Ticket', I('cur_ticket')], ['$3,600', I('cur_coin')]]
  const grid = at(h('div', ''), 'display:grid;grid-template-columns:repeat(4,200px);grid-template-rows:200px 200px;gap:20px;justify-content:center')
  days.forEach(([label, src], i) => {
    const d = i + 1, claimed = d < 3, today = d === 3
    const c = at(h('div', 'card col center' + (today ? ' glow' : '')), `gap:4px;${claimed ? 'background:#2a3366' : ''}`)
    c.append(h('div', 't-m', `DAY ${d}`), img(src, '', `width:100px;height:100px;${claimed ? 'opacity:.45' : ''}`), at(h('div', 't-s', label), 'text-align:center'))
    if (claimed) c.append(at(glyph('check'), 'position:absolute;width:70px;height:70px;color:#7dff8a;filter:drop-shadow(0 3px 0 #1a1f3d);top:50px'))
    grid.append(c)
  })
  const d7 = at(h('div', 'card col center'), 'grid-column:3 / span 2;grid-row:2;background:linear-gradient(#ffcf5a,#e09a12);gap:4px')
  d7.append(at(h('div', 't-m', 'DAY 7'), ''), h('div', 'row', img(I('cur_coin'), '', 'width:96px;height:96px'), img(I('cur_crate'), '', 'width:110px;height:110px')), h('div', 't-m', '$5,400 + Lucky Crate'))
  grid.append(d7)
  p.append(grid)
  p.append(at(h('div', 't-s', 'Login streak: 3 days  ·  7 in a row unlocks the ', h('span', 'cash-t', 'Golden Frame')), 'text-align:center;margin-top:14px'))
  p.append(at(h('div', 'row', btn('CLAIM', { color: 'blue', size: 'l' }), btn('x2', { color: 'green', size: 'l', ad: true })), 'position:absolute;left:0;right:0;bottom:-38px;justify-content:center;gap:24px'))
  s.append(p)
  return s
}

// ---------------------------------------------------------------- 11. Rương sao
function starChest(a: ScreenArt) {
  const s = stage(a.hideoutBg)
  s.append(h('div', 'dim'))
  s.append(at(h('div', 'rays'), 'left:290px;top:40px;width:700px;height:700px'))
  s.append(at(h('div', 't-title yellow', 'STAR CHEST!'), 'position:absolute;top:30px;left:0;right:0;text-align:center'))
  s.append(at(img(I('cur_chest', 360), 'pop'), 'position:absolute;left:500px;top:170px;width:280px;height:280px'))
  const rew = (src: string, label: string, x: number, y: number, delay: number) => {
    const c = at(h('div', 'card col center pop'), `position:absolute;left:${x}px;top:${y}px;width:190px;height:210px;gap:4px;animation-delay:${delay}s`)
    c.append(img(src, '', 'width:140px;height:140px'), at(h('div', 't-m', label), 'text-align:center;font-size:19px'))
    return c
  }
  s.append(rew(charIcon('thief_cat', 'cheer', 240), 'Cat Burglar', 220, 190, 0.2), rew(I('gad_smoke', 240), '2× Smoke Bomb', 870, 190, 0.5))
  s.append(at(h('div', 't-h', 'Reward for 15 ★'), 'position:absolute;top:470px;left:0;right:0;text-align:center'))
  s.append(at(h('div', 'row', img(I('cur_chest', 96), '', 'width:54px;height:54px'), at(bar(3 / 15, { text: 'Next chest  18 / 30 ★', h: 34, color: 'var(--star)' }), 'width:420px')), 'position:absolute;top:540px;left:0;right:0;justify-content:center;gap:10px'))
  s.append(at(btn('COLLECT', { color: 'green', size: 'l' }), 'position:absolute;bottom:34px;left:50%;transform:translateX(-50%)'))
  return s
}

// ---------------------------------------------------------------- 12. Thu nhập khi vắng mặt
function offline(a: ScreenArt) {
  const s = stage(a.hideoutBg)
  s.append(h('div', 'dim'))
  const p = panel(330, 150, 620, 400, 'WELCOME BACK!', 'blue')
  p.append(at(h('div', 't-h', 'While you were away…'), 'text-align:center'))
  p.append(at(h('div', 'row', at(glyph('clock'), 'width:30px;height:30px;color:#9fd0ff'), h('span', 't-m', '1h 42m')), 'justify-content:center;gap:8px;margin-top:8px'))
  p.append(at(h('div', 'row', img(I('cur_coin', 200), '', 'width:120px;height:120px'), at(h('div', 't-title yellow', '+$1,220'), 'font-size:70px')), 'justify-content:center;gap:10px;margin:16px 0 6px'))
  p.append(at(h('div', 't-s muted', 'Your display shelves earn cash for up to 2 hours.'), 'text-align:center'))
  p.append(at(h('div', 'row', btn('COLLECT', { color: 'blue', size: 'l' }), btn('x2', { color: 'green', size: 'l', ad: true })), 'position:absolute;left:0;right:0;bottom:-38px;justify-content:center;gap:24px'))
  s.append(p)
  return s
}

// ---------------------------------------------------------------- 13. Tạm dừng
function pause(a: ScreenArt) {
  const s = stage(a.museumBg)
  s.append(h('div', 'dim'))
  const p = panel(170, 80, 940, 590, 'PAUSED', 'blue')
  const left = at(h('div', 'col'), 'position:absolute;left:36px;top:64px;width:320px;gap:22px')
  for (const b of [btn('RESUME', { color: 'green', size: 'l', icon: 'play' }), btn('RESTART NIGHT', { color: 'yellow', icon: 'restart' }), btn('QUIT TO HIDEOUT', { color: 'red', icon: 'exit' })]) { b.style.width = '100%'; left.append(b) }
  p.append(left)
  const right = at(h('div', 'col'), 'position:absolute;left:400px;top:56px;width:500px;gap:12px')
  const set = (g: Parameters<typeof glyph>[0], l: string, ctl: HTMLElement) => at(h('div', 'row card dark', at(glyph(g), 'width:28px;height:28px;color:#9fd0ff'), h('span', 't-m grow', l), ctl), 'padding:8px 14px;gap:12px')
  right.append(set('music', 'Music', toggle(true)), set('sound', 'Sound', toggle(true)), set('eye', 'Graphics', seg(['High', 'Low'], 0)), set('globe', 'Language', h('span', 't-m', 'English')))
  const ctl = at(h('div', 'card dark'), 'display:grid;grid-template-columns:auto 1fr auto 1fr;gap:10px 12px;align-items:center;padding:14px 16px')
  const k = (keys: string[], l: string) => [h('span', 'row', ...keys.map(keycap)), h('span', 't-s', l)]
  ctl.append(...k(['W', 'A', 'S', 'D'], 'Move'), ...k(['Shift'], 'Sprint'), ...k(['Q'], 'Drop loot'), ...k(['1', '–', '4'], 'Gadgets'), ...k(['Esc'], 'Pause'), ...k(['M'], 'Mute'))
  for (const e of Array.from(ctl.querySelectorAll('.row'))) (e as HTMLElement).style.gap = '4px'
  right.append(at(h('div', 't-m', 'Controls'), 'margin-top:4px'), ctl)
  p.append(right)
  s.append(p)
  return s
}

// ---------------------------------------------------------------- 14. Event Winter Heist
const XMAS: [string, string][] = [
  ['coin', '1× night'], ['gad_smoke', '2 Smoke'], ['van_gold', 'Gold Van 5m'], ['cur_ticket', 'Ticket'], ['coin', '2× night'], ['snow', 'Snow Trail'], ['gad_magnet', '2 Magnet'], ['coin', '2× night'], ['gad_banana', '2 Banana'], ['cur_ticket', 'Ticket'],
  ['coin', '3× night'], ['van_sleigh', 'Sleigh'], ['gad_skates', '2 Skates'], ['coin', '3× night'], ['van_gold', 'Gold Van 15m'], ['cur_ticket', '2 Tickets'], ['coin', '4× night'], ['gad_freeze', '2 Freeze'], ['coin', '5× night'], ['santa', 'Santa Thief'],
]
const XCOST = [3, 4, 5, 6, 8, 10, 10, 12, 12, 14, 14, 16, 16, 18, 18, 20, 20, 22, 24, 30]
function event() {
  const s = stage()
  s.style.background = 'linear-gradient(#1d3b7a, #0f1c45)'
  const snow = h('div', '')
  snow.style.cssText = 'position:absolute;inset:0;background-image:radial-gradient(#fff 1.5px,transparent 2px),radial-gradient(#cfe6ff 1px,transparent 1.5px);background-size:90px 90px,50px 50px;background-position:0 0,25px 35px;opacity:.5'
  s.append(snow)
  s.append(at(h('div', 'row', at(glyph('snow'), 'width:54px;height:54px;color:#bfefff;filter:drop-shadow(0 3px 0 #1a1f3d)'), at(h('div', 't-title cyan', 'WINTER HEIST'), 'font-size:58px')), 'position:absolute;left:40px;top:20px;gap:12px'))
  s.append(at(h('div', 'row', h('div', 'pill', h('span', 'ic', glyph('clock')), 'Ends in 6d 14h'), pill('gift', '34 Gift Boxes')), 'position:absolute;right:110px;top:26px;gap:12px'))
  s.append(at(iconBtn('close', 'red'), 'position:absolute;right:22px;top:20px'))
  let acc = 0
  const total = 34
  const wrap = at(h('div', ''), 'position:absolute;left:40px;top:120px;width:1200px;display:grid;grid-template-columns:repeat(10,1fr);gap:46px 14px')
  XMAS.forEach(([k, label], i) => {
    acc += XCOST[i]
    const claimed = i < 3, ready = !claimed && acc <= total
    const c = at(h('div', 'card col center' + (ready ? ' glow pulse' : '')), `height:170px;padding:6px;gap:2px;${claimed ? 'background:#22306a' : ''}${i === 19 ? ';background:linear-gradient(#ff7a8a,#c42a3b)' : ''}`)
    c.append(at(h('div', 't-xs', `STEP ${i + 1}`), 'opacity:1'))
    const src = k === 'coin' ? I('cur_coin', 120) : k === 'santa' ? charIcon('thief_santa', 'cheer', 160) : k === 'snow' ? '' : I(k, 120)
    if (src) c.append(img(src, '', `width:${i === 19 ? 84 : 66}px;height:${i === 19 ? 84 : 66}px;${claimed ? 'opacity:.4' : ''}`))
    else c.append(at(glyph('snow'), 'width:58px;height:58px;color:#bfefff;margin:4px'))
    c.append(at(h('div', 't-xs', label), 'text-align:center;opacity:1;font-size:12px'))
    c.append(at(h('div', 'row', at(glyph('gift'), 'width:16px;height:16px;color:#ff4d5e'), h('span', 't-xs', String(acc))), 'gap:3px;opacity:1'))
    if (claimed) c.append(at(glyph('check'), 'position:absolute;width:52px;height:52px;top:42px;color:#7dff8a;filter:drop-shadow(0 3px 0 #1a1f3d)'))
    if (ready) c.append(at(btn('CLAIM', { color: 'green', size: 's' }), 'position:absolute;bottom:-26px;font-size:15px;min-height:34px;padding:2px 10px 7px'))
    wrap.append(c)
  })
  s.append(wrap)
  s.append(at(bar(total / 282, { h: 26, color: '#ff4d5e', text: `${total} / 282` }), 'position:absolute;left:40px;right:40px;top:560px'))
  s.append(at(h('div', 'row', img(I('ev_gift', 120), '', 'width:64px;height:64px'), img(I('ev_candycane', 120), '', 'width:64px;height:64px'), img(I('ev_snowglobe', 120), '', 'width:64px;height:64px'), img(I('ev_santasack', 120), '', 'width:64px;height:64px'), h('span', 't-s', 'Grab Gift Boxes and holiday loot in every museum. The Santa’s Sack is worth 10 boxes!')), 'position:absolute;left:40px;top:610px;gap:10px'))
  return s
}

// ---------------------------------------------------------------- 15. Tủ đồ
const WARD: [string, string, string][] = [
  ['thief_classic', 'Classic Robber', ''], ['thief_cat', 'Cat Burglar', ''], ['thief_ninja', 'Ninja', 'Star Chest 4 (60 ★)'],
  ['thief_banana', 'Banana Suit', 'Complete Grand Gallery'], ['thief_santa', 'Santa Thief', 'Winter Heist step 20'], ['thief_astro', 'Astronaut', 'Clear Night 50'],
]
function wardrobe(a: ScreenArt) {
  const s = stage(a.hideoutBg)
  s.append(h('div', 'dim'))
  s.append(at(h('div', 't-title', 'WARDROBE'), 'position:absolute;left:40px;top:20px;font-size:52px'))
  s.append(at(iconBtn('close', 'red'), 'position:absolute;right:22px;top:20px'))
  s.append(at(h('div', ''), 'position:absolute;left:130px;top:556px;width:300px;height:70px;border-radius:50%;background:radial-gradient(#3b4ca3,#24306b);border:4px solid #1a1f3d'))
  s.append(at(img(charIcon('thief_classic', 'cheer', 480, 24)), 'position:absolute;left:70px;top:130px;width:420px;height:480px;object-fit:contain'))
  s.append(at(h('div', 'row', h('span', 't-h', 'Classic Robber'), at(h('span', 'tag', 'EQUIPPED'), 'background:var(--green)')), 'position:absolute;left:120px;top:640px;gap:10px'))
  const p = panel(540, 96, 710, 600)
  p.style.paddingTop = '18px'
  p.append(tabs(['Outfits', 'Vans', 'Trails', 'Frames'], 0))
  const grid = at(h('div', ''), 'display:grid;grid-template-columns:repeat(3,200px);gap:18px;margin-top:18px;justify-content:center')
  for (const [id, name, lock] of WARD) {
    const c = at(h('div', 'card col center' + (id === 'thief_classic' ? ' glow' : '')), `height:236px;gap:4px;${lock ? 'background:#2a3366' : ''}`)
    c.append(img(charIcon(id, 'idle', 220), '', `width:140px;height:150px;object-fit:contain;${lock ? 'filter:brightness(0) opacity(.5)' : ''}`), h('div', 't-m', name))
    if (lock) { c.append(at(h('div', 'row', at(glyph('lock'), 'width:16px;height:16px'), h('span', 't-xs', lock)), 'gap:4px;opacity:1')) }
    else if (id === 'thief_classic') c.append(at(glyph('check'), 'position:absolute;top:8px;right:8px;width:30px;height:30px;color:#7dff8a;filter:drop-shadow(0 2px 0 #1a1f3d)'))
    else c.append(btn('WEAR', { color: 'blue', size: 's' }))
    grid.append(c)
  }
  p.append(grid)
  s.append(p)
  return s
}

export const SCREENS: ScreenDef[] = [
  { id: 'ui_01_ingame', name: '1. In-night HUD', make: ingame },
  { id: 'ui_02_result', name: '2. Night result', make: result },
  { id: 'ui_03_busted', name: '3. Busted (revive)', make: busted },
  { id: 'ui_04_upgrade', name: '4. Upgrades', make: upgrade },
  { id: 'ui_05_hideout', name: '5. Hideout (home)', make: hideout },
  { id: 'ui_06_map', name: '6. Map & night select', make: () => map() },
  { id: 'ui_07_gadget_unlock', name: '7. Gadget unlocked', make: gadgetUnlock },
  { id: 'ui_08_gadget_buy', name: '8. Buy gadget', make: gadgetBuy },
  { id: 'ui_09_collection', name: '9. Collection', make: () => collection() },
  { id: 'ui_10_daily_gift', name: '10. Daily gift', make: dailyGift },
  { id: 'ui_11_star_chest', name: '11. Star chest', make: starChest },
  { id: 'ui_12_offline', name: '12. Offline earnings', make: offline },
  { id: 'ui_13_pause', name: '13. Pause & settings', make: pause },
  { id: 'ui_14_event', name: '14. Winter Heist event', make: () => event() },
  { id: 'ui_15_wardrobe', name: '15. Wardrobe', make: wardrobe },
]
