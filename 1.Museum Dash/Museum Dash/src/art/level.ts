// Màn chơi mẫu đúng tỷ lệ GDD cho cả 5 bảo tàng: bãi xe → khu trước → khu giữa → khu sâu.
// Dùng để xem asset, chụp nền giao diện và ảnh bìa. Chưa có va chạm, đường tuần hay sinh đồ.
import * as THREE from 'three'
import { model } from './build'
import { makeHuman, makeDog, animate, animateDog, makeStack, wobble, OUTFITS, type Rig } from './characters'
import { makeLightCone, makeVisionFloor, FxSystem } from './vfx'
import { makeLabel, makeSign, makeBanner } from './look'
import { ITEMS } from './items'
import { MUSEUM, RARITY, type Rarity } from './style'
import type { Live } from './scenes'
import './items'
import './props'

const WALL_H = 2.6, ROWS = 3, TOP = WALL_H * ROWS

function place(g: THREE.Object3D, id: string, x: number, z: number, ry = 0, y = 0, s = 1) {
  const m = model(id)
  m.position.set(x, y, z)
  m.rotation.y = ry
  if (s !== 1) m.scale.setScalar(s)
  g.add(m)
  return m
}

const ZONES: Record<number, [string, string, string]> = {
  1: ['FOSSIL HALL', 'DINO CORRIDOR', 'SECRET VAULT'],
  2: ['TOMB ENTRANCE', 'HALL OF KINGS', 'BURIAL CHAMBER'],
  3: ['WEST WING', 'SCULPTURE HALL', 'MASTERPIECE ROOM'],
  4: ['ROYAL HALL', 'CROWN ROOM', 'THE VAULT'],
  5: ['SPACE LOBBY', 'ROCKET HALL', 'ALIEN LAB'],
}

// Hình vẽ trên băng rôn mỗi bảo tàng (canvas)
const BANNER_ART: Record<number, (x: CanvasRenderingContext2D, w: number, h: number) => void> = {
  1: (x, w, h) => { // khúc xương
    x.fillStyle = '#fff6dc'; const cy = h * 0.42
    x.fillRect(w * 0.3, cy - w * 0.06, w * 0.4, w * 0.12)
    for (const [cx, dy] of [[0.28, -1], [0.28, 1], [0.72, -1], [0.72, 1]]) { x.beginPath(); x.arc(w * cx, cy + dy * w * 0.08, w * 0.1, 0, 7); x.fill() }
  },
  2: (x, w, h) => { // con mắt
    x.strokeStyle = '#ffe58a'; x.lineWidth = w * 0.06; x.beginPath(); x.ellipse(w / 2, h * 0.42, w * 0.3, w * 0.16, 0, 0, 7); x.stroke()
    x.fillStyle = '#ffe58a'; x.beginPath(); x.arc(w / 2, h * 0.42, w * 0.1, 0, 7); x.fill(); x.fillRect(w * 0.48, h * 0.42 + w * 0.12, w * 0.04, w * 0.3)
  },
  3: (x, w, h) => { // khung tranh
    x.strokeStyle = '#ffd34a'; x.lineWidth = w * 0.06; x.strokeRect(w * 0.22, h * 0.28, w * 0.56, w * 0.46)
    x.fillStyle = '#7fd0ff'; x.fillRect(w * 0.26, h * 0.28 + w * 0.04, w * 0.48, w * 0.2); x.fillStyle = '#5bd16e'; x.fillRect(w * 0.26, h * 0.28 + w * 0.24, w * 0.48, w * 0.18)
  },
  4: (x, w, h) => { // vương miện
    x.fillStyle = '#ffd34a'; const y = h * 0.48
    x.beginPath(); x.moveTo(w * 0.2, y); x.lineTo(w * 0.2, y - w * 0.3); x.lineTo(w * 0.35, y - w * 0.16); x.lineTo(w * 0.5, y - w * 0.36); x.lineTo(w * 0.65, y - w * 0.16); x.lineTo(w * 0.8, y - w * 0.3); x.lineTo(w * 0.8, y); x.closePath(); x.fill()
  },
  5: (x, w, h) => { // hành tinh có vành
    x.fillStyle = '#ffb35a'; x.beginPath(); x.arc(w / 2, h * 0.42, w * 0.18, 0, 7); x.fill()
    x.strokeStyle = '#ffe9c0'; x.lineWidth = w * 0.04; x.beginPath(); x.ellipse(w / 2, h * 0.42, w * 0.34, w * 0.1, -0.3, 0, 7); x.stroke()
  },
}
const BANNER_COLOR: Record<number, string> = { 1: '#2f9b5a', 2: '#2f6fbf', 3: '#c8324a', 4: '#6a3fc0', 5: '#3a2f8f' }
const hex = (c: string) => parseInt(c.slice(1), 16)

/** Tường 3 tầng dọc trục x (z cố định) hoặc trục z (x cố định), khúc 2 m, chừa lỗ cửa; tầng giữa có cửa sổ. */
function wall(g: THREE.Object3D, m: number, axis: 'x' | 'z', fixed: number, from: number, to: number, gaps: [number, number][] = [], windows = false, face = 1) {
  for (let c = from + 1; c < to; c += 2) {
    if (gaps.some(([a, b]) => c > a && c < b)) continue
    const [x, z] = axis === 'x' ? [c, fixed] : [fixed, c]
    const ry = (axis === 'x' ? 0 : Math.PI / 2) + (face < 0 ? Math.PI : 0)
    place(g, `wall_${m}`, x, z, ry)
    place(g, windows && Math.round(c) % 4 === 1 ? `window_${m}` : `wallup_${m}`, x, z, ry, WALL_H)
    place(g, `wallup_${m}`, x, z, ry, WALL_H * 2)
    place(g, `cornice_${m}`, x, z, ry, TOP)
  }
}
function floor(g: THREE.Object3D, id: string, x0: number, x1: number, z0: number, z1: number) {
  for (let x = x0 + 1; x < x1; x += 2) for (let z = z0 + 1; z < z1; z += 2) place(g, id, x, z, 0, -0.1)
}
function roof(g: THREE.Object3D, m: number, x0: number, x1: number, z0: number, z1: number) {
  const nx = Math.round((x1 - x0) / 4), nz = Math.round((z1 - z0) / 4)
  const sx = (x1 - x0) / nx / 4, sz = (z1 - z0) / nz / 4
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const r = place(g, `roof_${m}`, x0 + ((i + 0.5) * (x1 - x0)) / nx, z0 + ((j + 0.5) * (z1 - z0)) / nz, 0, TOP + 0.3)
    r.scale.set(sx, 1, sz)
  }
}
/** Cổng vòm rộng 8,2 m giữa hai khu: 2 cột, xà ngang ở 5,2 m, biển tên khu phía trước. */
function arch(g: THREE.Object3D, m: number, z: number, name: string, color: number) {
  for (const x of [-3.6, 3.6]) place(g, `column_${m}`, x, z)
  place(g, `arch_${m}`, 0, z, 0, 5.2)
  const s = makeSign(name, { w: 4.4, h: 0.9, bg: color, border: MUSEUM[m].trim })
  s.position.set(0, 5.95, z + 0.45)
  g.add(s)
}
/** Đèn rọi treo trên mái chiếu xuống bệ: thân đèn + nón sáng mờ. */
function spot(g: THREE.Object3D, m: number, x: number, z: number, color = 0xfff1c8) {
  place(g, `spot_${m}`, x, z + 0.3, Math.PI, TOP - 0.4)
  const h = TOP - 1.2
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.9, h, 16, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }))
  cone.position.set(x, h / 2 + 0.6, z)
  g.add(cone)
}
/** Món đồ trên đế màu độ hiếm, có nhãn nổi (độ hiếm + tên). */
const labels: THREE.Object3D[] = []
function loot(g: THREE.Object3D, id: string, x: number, z: number, label = true) {
  const it = ITEMS.find((i) => i.id === id)!
  place(g, `pad_${it.rarity}`, x, z, 0, 0, 1.25)
  const m = place(g, id, x, z, x * 0.7, 0.12, 1.35)
  if (label) {
    const r = RARITY[it.rarity as Rarity]
    const sz = m.userData.size as THREE.Vector3
    const l = makeLabel([{ text: r.name, color: r.css, size: 58 }, { text: it.name, color: '#ffffff', size: 50 }], 1.15)
    l.position.set(x, sz.y * 1.35 + 0.95, z)
    labels.push(l)
    m.userData.label = l
    g.add(l)
  }
  return m
}
function onPedestal(g: THREE.Object3D, m: number, id: string, x: number, z: number) {
  place(g, `pedestal_${m}`, x, z)
  const it = place(g, id, x, z, 0.4, 0.9)
  const sz = it.userData.size as THREE.Vector3
  it.scale.setScalar(Math.min(1, 0.95 / Math.max(sz.x, sz.z, sz.y * 0.8)))
  return it
}

export type LevelCam = 'G' | 'B' | 'O' | 'F'
export interface Level extends Live {
  player: THREE.Object3D
  near: THREE.Group
  /** G: camera trong game (sau lưng, hướng cố định). B: chéo trên cao. O: toàn màn. F: nhìn mặt tiền từ bãi xe. */
  setCamera(cam: THREE.PerspectiveCamera, kind: LevelCam): void
}

/** cover = true: cảnh ảnh bìa (kẻ trộm chạy về phía camera, 2 bảo vệ đuổi, không nhãn). */
export function museumLevel(m = 1, cover = false): Level {
  labels.length = 0
  const g = new THREE.Group()
  const near = new THREE.Group() // tường mặt tiền (phía camera), ẩn khi camera ở trong
  g.add(near)
  const pal = MUSEUM[m]
  const items = ITEMS.filter((it) => it.museum === m)
  const id = (k: number) => items[k].id
  const [, z2n, z3n] = ZONES[m]

  // ---- Ngoài trời: bãi xe lát đinh nổi, cỏ, đèn đường, cây
  // ảnh bìa: camera đứng ngoài cửa nên nối sàn trong nhà ra tới bãi xe
  if (cover) floor(g, `floor_${m}`, -10, 10, 4, 16)
  else floor(g, 'out_asphalt', -10, 10, 4, 16)
  floor(g, 'out_grass', -22, -10, -46, 16); floor(g, 'out_grass', 10, 22, -46, 16); floor(g, 'out_grass', -10, 10, 16, 22)
  if (!cover) for (const x of [-6, -2, 2, 6]) place(g, 'out_stripe', x, 10)
  const van = place(g, 'van_getaway', 3.2, 10.4, Math.PI)
  for (const x of [-9, 9]) place(g, 'out_lamp', x, 6, x < 0 ? 0 : Math.PI)
  for (const [x, z] of [[-13, 8], [13, 10], [-14, -6], [14, -20], [-13, -30], [13.5, -38]]) place(g, 'out_tree', x, z, x)
  for (const [x, z] of [[-11, 4.6], [11, 4.6], [-11, 13], [11.5, 14]]) place(g, 'out_bush', x, z, z)
  for (let x = -9; x <= 9; x += 2) place(g, 'out_fence', x, 16.4)

  // ---- Khu trước 20 × 18 m
  floor(g, `floor_${m}`, -10, 10, -14, 4)
  wall(near, m, 'x', 4.15, -10, 10, [[-4, 4]], false, -1)
  for (const x of [-3.6, 3.6]) place(near, `column_${m}`, x, 4.15)
  place(near, `arch_${m}`, 0, 4.15, Math.PI, 5.2)
  const facade = makeSign(pal.short, { w: 7, h: 1.5, bg: hex(BANNER_COLOR[m]), border: pal.trim, fg: '#ffd84a', sub: 'MUSEUM · OPEN 9–5' })
  facade.position.set(0, 5.6, 4.65); near.add(facade)
  wall(g, m, 'z', -10.15, -14, 4, [], true)
  wall(g, m, 'z', 10.15, -14, 4, [], true, -1)
  wall(g, m, 'x', -14.15, -10, 10, [[-4, 4]], true)
  arch(g, m, -14.15, z2n, hex(BANNER_COLOR[m]))
  roof(g, m, -10, 10, -14, 4)
  for (const z of [-2, -10]) for (const [x, ry] of [[-9.85, Math.PI / 2], [9.85, -Math.PI / 2]] as const) {
    const b = makeBanner(BANNER_COLOR[m], BANNER_ART[m]); b.position.set(x, 7.2, z); b.rotation.y = ry; g.add(b)
  }
  for (const z of [0, -4, -8, -12]) { place(g, `lamp_${m}`, -9.85, z, Math.PI / 2, 0.6); place(g, `lamp_${m}`, 9.85, z, -Math.PI / 2, 0.6) }
  // bục trưng bày trung tâm
  if (!cover) place(g, `stage_${m}`, 0, -8.4)
  const centre: Record<number, [string, number, number][]> = {
    1: [['deco_brachio', 0, 2.2]], 2: [['deco_obelisk', -0.6, 1.6], ['deco_jackal', 0.8, 1.6]], 3: [['deco_statue', 0, 2.0]],
    4: [['deco_goldpile', -0.4, 1.8], ['deco_cushion', 0.9, 1.4]], 5: [['deco_rocket', 0, 2.0]],
  }
  // ảnh bìa bỏ bục giữa để chồng đồ nổi trên nền tường
  if (!cover) {
    for (const [d, dx, s] of centre[m]) place(g, d, dx * 1.2, -8.6, m === 1 ? Math.PI / 2 : 0.4, 0.37, s)
    for (const x of [-2.2, 2.2]) { place(g, `rope_${m}`, x, -6.5); place(g, `rope_${m}`, x, -10.3) }
    spot(g, m, 0, -8.4)
  }
  // bệ dọc hai bên tường
  ;[[-8, 1, 7], [-8, -3, 8], [-8, -7, 6], [8, 1, 9], [8, -3, 5], [8, -7, 4]].forEach(([x, z, k]) => { onPedestal(g, m, id(k), x, z); spot(g, m, x, z) })
  place(g, `case_${m}`, -8, -11); place(g, id(10), -8, -11, 0.3, 0.88, 0.8)
  place(g, `info_${m}`, 5.2, 1.6, -0.5); place(g, `info_${m}`, -5.2, -12.6, 0.4)
  for (const [x, z] of [[-9, 3], [9, 3], [9, -13]]) place(g, `plant_${m}`, x, z, x)
  place(g, `bench_${m}`, 5.2, -12.4); place(g, `bin_${m}`, 7.2, -12.6)
  place(near, `exit_${m}`, -6, 3.9, Math.PI, 3.2) // treo trên tường mặt tiền, ẩn cùng tường
  for (let z = 3; z >= -13; z -= 2) if (z > -4 || z < -10) place(g, `runner_${m}`, 0, z)
  // đồ dưới sàn, trên đế có nhãn
  const floorItems: [number, number, number][] = [[-4.4, 1.2, 0], [-2.2, -12.2, 1], [-2.6, -4.6, 3], [4.8, -10.8, 2], [-5, -6.2, 5], [4.6, -1.4, 1]]
  const floorObjs = floorItems.map(([x, z, k]) => loot(g, id(k), x, z, true))

  // ---- Khu giữa 12 × 16 m
  floor(g, `floor_${m}`, -6, 6, -30, -14)
  wall(g, m, 'z', -6.15, -30, -14, [], true)
  wall(g, m, 'z', 6.15, -30, -14, [], true, -1)
  roof(g, m, -6, 6, -30, -14)
  const mid: Record<number, () => void> = {
    1: () => { place(g, 'sec_trex', 2.4, -22.4, 0.25, 0, 1.7) },
    2: () => { place(g, 'deco_obelisk', -4.5, -16, 0, 0, 1.5); place(g, 'deco_obelisk', 4.5, -16, 0, 0, 1.5); place(g, 'sec_boulder', 3, -25, 0, 0, 1.3); place(g, 'deco_sand', -3, -27) },
    3: () => { place(g, 'deco_statue', 3.6, -20, -0.6, 0, 1.4); place(g, 'deco_bigframe', -5.9, -21, Math.PI / 2, 1.2, 1.4); place(g, 'sec_plate', 0, -24) },
    4: () => { place(g, 'deco_goldpile', 4, -18); place(g, 'deco_goldpile', -4, -27, 1); place(g, 'deco_carpet', 0, -22, 0, 0, 2.2); place(g, 'sec_plate', 2, -26) },
    5: () => { place(g, 'deco_planet', 3.8, -19, 0, 0, 1.6); place(g, 'deco_console', -4.6, -24, Math.PI / 2); place(g, 'sec_drone', 1.5, -21, 0, 1.5) },
  }
  mid[m]()
  ;[[-4.2, -17, 8], [-4.2, -21, 9]].forEach(([x, z, k]) => { onPedestal(g, m, id(k), x, z); spot(g, m, x, z) })
  for (const [x, z] of [[4.8, -15.2], [-4.8, -28.8], [4.8, -28.8]]) place(g, `plant_${m}`, x, z, x)
  for (const z of [-18, -26]) { place(g, `lamp_${m}`, -5.85, z, Math.PI / 2, 0.6); place(g, `lamp_${m}`, 5.85, z, -Math.PI / 2, 0.6) }
  place(g, 'sec_camera', -5.7, -29.6, Math.PI * 0.25, 3.2)
  loot(g, id(m === 1 ? 4 : 3), 1.6, -16.6)

  // ---- Khu sâu 16 × 14 m, sau lưới laser
  floor(g, `floor_${m}`, -8, 8, -44, -30)
  wall(g, m, 'x', -44.15, -8, 8, [], true)
  wall(g, m, 'z', -8.15, -44, -30, [], true)
  wall(g, m, 'z', 8.15, -44, -30, [], true, -1)
  for (const [a, b] of [[-8, -4], [4, 8]]) wall(g, m, 'x', -30.15, a, b)
  arch(g, m, -30.15, z3n, 0xc8324a)
  for (const x of [-2, 0, 2]) place(g, 'sec_laser', x, -30.15)
  roof(g, m, -8, 8, -44, -30)
  place(g, 'hide_podium', 0, -38, 0, 0, 1.4)
  const boss = place(g, id(11), 0, -38, 1.0, 1.3, 1.1)
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 20, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xff4d6d, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }))
  beam.position.set(0, 10, -38); g.add(beam)
  const bossLabel = makeLabel([{ text: 'MYTHIC', color: RARITY.M.css, size: 64 }, { text: items[11].name, color: '#ffffff', size: 54 }], 1.5)
  bossLabel.position.set(0, 4.4, -38); g.add(bossLabel)
  for (const [x, z, k] of [[-5.5, -34, 9], [5.5, -34, 10], [-5.5, -41, 7], [5.5, -41, 6]] as const) { place(g, `case_${m}`, x, z); place(g, id(k), x, z, 0.3, 0.88, 0.8); spot(g, m, x, z, 0xffd0d8) }
  place(g, 'sec_alarm', 7.6, -43.6, 0, 3.6)

  // ---- Nhân vật
  const player = makeHuman(OUTFITS.thief_classic)
  if (cover) { player.root.position.set(0.2, 0, -1.6); player.root.rotation.y = 0.15 } else { player.root.position.set(-4.4, 0, -2.4); player.root.rotation.y = Math.PI - 0.5 }
  const stack = cover ? makeStack(['m1_05', 'm1_08', 'm1_10', 'm1_07', 'm1_09', 'm1_12'], 7) : makeStack([id(5), id(8), id(7), id(9), id(10)], 3)
  player.carry.add(stack)
  g.add(player.root)
  const you = makeLabel([{ text: 'YOU', color: '#7dff6a', size: 110 }], 0.95)
  g.add(you)
  const guardId = m === 2 ? 'guard_mummy' : m === 3 ? 'guard_inspector' : m === 4 ? 'guard_captain' : m === 5 ? 'guard_robot' : 'guard_night'
  const guard = makeHuman(OUTFITS[cover ? 'guard_flash' : guardId])
  if (cover) { guard.root.position.set(3.0, 0, -6.8); guard.root.rotation.y = -0.3 } else { guard.root.position.set(5.6, 0, -4.6); guard.root.rotation.y = -2.4; guard.root.add(makeVisionFloor(5, 60)) }
  g.add(guard.root)
  const flash = makeHuman(OUTFITS[cover ? 'guard_night' : 'guard_flash'])
  if (cover) { flash.root.position.set(-3.2, 0, -9.5); flash.root.rotation.y = 0.35 } else {
    flash.root.position.set(-1.2, 0, -24); flash.root.rotation.y = 0.5
    flash.root.add(makeVisionFloor(6, 45))
    const lc = makeLightCone(6, 38); lc.position.set(-0.56, 1.0, 0.5); flash.root.add(lc)
  }
  g.add(flash.root)
  let sleeper: Rig | null = null
  if (m === 1 && !cover) { place(g, 'sec_chair', -6.2, -12.6, 0.4); sleeper = makeHuman(OUTFITS.guard_sleepy); sleeper.root.position.set(-6.2, 0, -12.6); sleeper.root.rotation.y = 0.4; g.add(sleeper.root) }
  const dog = m === 2 ? makeDog() : null
  if (dog) { dog.root.position.set(-5, 0, -9.6); dog.root.rotation.y = 2.2; g.add(dog.root) }

  // ---- Đèn trong nhà: mỗi khu một đèn ấm, khu sâu đèn đỏ
  const addLight = (c: number, i: number, d: number, x: number, y: number, z: number) => { const l = new THREE.PointLight(c, i, d, 1.2); l.position.set(x, y, z); g.add(l) }
  addLight(pal.light, 60, 26, 0, 7, -5)
  addLight(pal.light, 40, 20, 0, 6.5, -22)
  addLight(0xff7a8a, 45, 18, 0, 6.5, -37)
  addLight(0xffe0b0, 24, 16, 0, 5, 10)

  if (cover) { you.visible = false; near.visible = false; for (const l of labels) l.visible = false }
  const fx = new FxSystem(); g.add(fx.group)
  let zt = 0, st = 0
  const top = new THREE.Box3()
  return {
    group: g, fx, near, player: player.root, focus: new THREE.Vector3(0, 0, -14),
    marks: { player: player.root, stack, item: floorObjs[2], van, guard: guard.root, you },
    setCamera(cam, kind) {
      const p = player.root.position
      near.visible = kind === 'F'
      if (kind === 'G') { cam.fov = 55; cam.position.set(p.x, 6.6, p.z + 10.8); cam.lookAt(p.x, 2.2, p.z - 3) }
      else if (kind === 'B') { cam.fov = 50; cam.position.set(p.x + 0.5, 7.4, p.z + 7.6); cam.lookAt(p.x + 0.2, 1.2, p.z - 2.4) }
      else if (kind === 'F') { cam.fov = 55; cam.position.set(-2, 3.2, 19); cam.lookAt(0, 3.6, 4) }
      else { cam.fov = 45; cam.position.set(30, 52, 14); cam.lookAt(0, 0, -16) }
      cam.updateProjectionMatrix()
    },
    update(t, dt) {
      animate(player, 'carryRun', t); wobble(stack, t, 1.2)
      // nhãn YOU luôn nằm trên đỉnh chồng đồ
      player.root.updateMatrixWorld(true)
      top.setFromObject(stack)
      if (!top.isEmpty()) you.position.set(player.root.position.x, top.max.y + 0.45, player.root.position.z)
      if (cover) { animate(guard, 'run', t + 0.3); animate(flash, 'run', t + 0.9) } else { animate(guard, 'walk', t * 0.8); animate(flash, 'walk', t * 0.7 + 1) }
      if (sleeper) { animate(sleeper, 'sleep', t); zt += dt; if (zt > 1.4) { zt = 0; fx.burst('zzz', sleeper.root.position) } }
      if (dog) animateDog(dog, 'sniff', t)
      boss.rotation.y = 1.0 + t * 0.5
      st += dt; if (st > 1.0) { st = 0; fx.burst('sparkle', new THREE.Vector3(0, 2.8, -38), 0xff4d6d) }
      fx.update(dt)
    },
  }
}

/** Ước lượng số khối của màn để kiểm tra hiệu năng. */
export function countMeshes(o: THREE.Object3D) { let n = 0; o.traverse((m) => { if ((m as THREE.Mesh).isMesh) n++ }); return n }
