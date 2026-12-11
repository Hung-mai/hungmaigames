// Ghép asset thành cảnh mẫu: phòng bảo tàng, hang ổ, cảnh ảnh bìa. Dùng cho trang gallery và nền giao diện.
import * as THREE from 'three'
import { model, define, B, C, K, S, GLOW, type Part } from './build'
import { makeHuman, makeDog, animate, animateDog, makeStack, wobble, OUTFITS, type Rig, type Pose } from './characters'
import { makeLightCone, makeVisionFloor, makeRarityRing, FxSystem } from './vfx'
import { ITEMS } from './items'
import { MUSEUM, LIGHT, RARITY } from './style'
import { addSky, SKY, makeSign } from './look'
import './items'
import './props'

export function lights(scene: THREE.Scene, museum = 1, shadowSize = 14, sky = true) {
  const p = MUSEUM[museum] ?? MUSEUM[1]
  const sc = SKY[p.sky]
  scene.background = new THREE.Color(sc.top)
  if (sky) addSky(scene, sc)
  scene.fog = new THREE.Fog(sc.horizon, 60, 190)
  scene.add(new THREE.HemisphereLight(LIGHT.sky, LIGHT.ground, LIGHT.hemi))
  const moon = new THREE.DirectionalLight(LIGHT.key, LIGHT.keyI)
  moon.position.set(-6, 14, 8)
  moon.castShadow = true
  moon.shadow.mapSize.set(2048, 2048)
  moon.shadow.intensity = 0.6
  const c = moon.shadow.camera
  c.left = c.bottom = -shadowSize; c.right = c.top = shadowSize; c.near = 1; c.far = 60
  moon.shadow.bias = -0.0004
  moon.shadow.normalBias = 0.02
  scene.add(moon)
  const fill = new THREE.DirectionalLight(LIGHT.fill, LIGHT.fillI)
  fill.position.set(8, 6, -6)
  scene.add(fill)
  const warm = new THREE.PointLight(p.light, 14, 14, 1.6)
  warm.position.set(0, 4, -1)
  scene.add(warm)
  return { moon, warm, fill }
}

export interface Live { group: THREE.Group; update: (t: number, dt: number) => void; fx: FxSystem; focus: THREE.Vector3; marks?: Record<string, THREE.Object3D> }

function place(g: THREE.Group, id: string, x: number, z: number, ry = 0, y = 0) {
  const m = model(id)
  m.position.set(x, y, z)
  m.rotation.y = ry
  g.add(m)
  return m
}

/** Hang ổ: kệ trưng đồ, bệ huyền thoại, xe. */
export function hideoutRoom(): Live {
  const g = new THREE.Group()
  for (let x = -7; x <= 7; x += 2) for (let z = -4; z <= 6; z += 2) place(g, 'hide_floor', x, z, 0, -0.1)
  for (let x = -7; x <= 7; x += 2) place(g, Math.abs(x) === 1 ? 'hide_wall' : x % 4 === 1 || x % 4 === -3 ? 'hide_window' : 'hide_wall', x, -5.15)
  for (let z = -4; z <= 6; z += 2) { place(g, z % 4 === 0 ? 'hide_window' : 'hide_wall', -8.15, z, Math.PI / 2); place(g, z % 4 === 0 ? 'hide_window' : 'hide_wall', 8.15, z, -Math.PI / 2) }
  const sign = place(g, 'hide_neon', 0, -4.95, 0, 2.15)
  sign.position.y = 2.3
  const title = makeSign('HIDEOUT', { w: 3.4, h: 0.8, bg: 0x2f8f8a, border: 0xf2c14e, fg: '#ffd84a' })
  title.position.set(0, 3.35, -4.9); g.add(title)
  for (const x of [-4, 4]) place(g, 'hide_string', x, -4.85, 0, 3.75)
  for (const z of [-2, 2]) { const l = place(g, 'hide_string', -7.85, z, Math.PI / 2, 3.75); l.scale.x = 1; place(g, 'hide_string', 7.85, z, -Math.PI / 2, 3.75) }
  for (const [x, z] of [[-3.6, 0.6], [3.4, -1.6]]) place(g, 'hide_lamp', x, z, 0, 3.3)
  place(g, 'hide_rug', 0, -2.4)
  for (const [x, z] of [[-7.2, -4.3], [7.2, -4.3]]) place(g, 'plant_3', x, z)
  const shelves: [number, number][] = [[-5.4, -4.6], [-3.0, -4.6], [3.0, -4.6], [5.4, -4.6]]
  shelves.forEach(([x, z], s) => {
    place(g, 'hide_shelf', x, z)
    const its = ITEMS.filter((it) => it.museum === [1, 2, 3, 4][s]).slice(0, 9)
    its.forEach((it, i) => { const m = place(g, it.id, x - 0.6 + (i % 3) * 0.6, z, 0.3, 0.14 + Math.floor(i / 3) * 0.65); const sz = m.userData.size as THREE.Vector3; m.scale.setScalar(Math.min(1, 0.5 / Math.max(sz.x, sz.y, sz.z))) })
  })
  place(g, 'hide_podium', 0, -2.8)
  const boss = place(g, 'm1_12', 0, -2.8, 1.2, 0.92)
  boss.scale.setScalar(0.75)
  place(g, 'van_getaway', 5.2, 0.4, -0.55)
  place(g, 'hide_washer', -7.4, 0.9, Math.PI / 2); place(g, 'hide_washer', -7.4, 1.9, Math.PI / 2)
  place(g, 'hide_table', -3.8, 1.0, 0.2)
  place(g, 'cur_chest', 2.2, 2.2, -0.4)
  place(g, 'cur_crate', -5.6, 3.2, 0.5)
  const player = makeHuman(OUTFITS.thief_classic)
  player.root.position.set(-1.5, 0, 0.6)
  player.root.rotation.y = 0.35
  g.add(player.root)
  const fx = new FxSystem(); g.add(fx.group)
  let tt = 0
  return {
    group: g, fx, focus: new THREE.Vector3(0, 0.8, 0),
    update(t, dt) {
      animate(player, 'idle', t); boss.rotation.y = 1.2 + Math.sin(t * 0.6) * 0.6
      tt += dt; if (tt > 1.2) { tt = 0; fx.burst('sparkle', new THREE.Vector3(0, 1.9, -2.8), 0xff4d6d) }
      fx.update(dt)
    },
  }
}

export { animate, type Pose }
