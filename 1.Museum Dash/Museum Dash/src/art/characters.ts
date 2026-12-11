// Nhân vật kiểu avatar khối: bo cạnh, tóc, mũ, giày đế trắng, thắt lưng, phụ kiện. Người chơi (6 trang phục), bảo vệ (7 loại), chó.
// Hoạt ảnh tính bằng code, khớp: thân, đầu, 2 tay, 2 chân.
import * as THREE from 'three'
import { B, C, K, S, T, GLOW, GLASS, PAT, bake, meshes, facePlane, faceTexture, move, model, textPlane, type Part, type Face } from './build'
import { P } from './style'

// Kích thước cơ thể (mét). Cao khoảng 2,2 m, tỷ lệ chắc nịch.
const SHOE_H = 0.18, HIP = 0.84, LEG_W = 0.35, LEG_D = 0.38
const TOR_W = 0.78, TOR_H = 0.7, TOR_D = 0.4, TOR_BOT = 0.88
const NECK = TOR_BOT + TOR_H, HEAD_W = 0.6, HEAD_H = 0.56, HEAD_D = 0.56
const SHO_Y = 1.5, ARM_X = 0.56, ARM_W = 0.3, ARM_D = 0.33, SLEEVE = 0.4, FORE = 0.26, HAND = 0.2
const ARM_H = SLEEVE + FORE + HAND
const HEAD_C = NECK + 0.06 + HEAD_H / 2

/** Khối có cạnh vát và vân tùy chọn. */
const R = (p: Part, bv: number, t?: number): Part => ({ ...p, bv, ...(t !== undefined ? { t } : {}) })

export interface Outfit {
  id: string
  name: string
  skin: number
  /** Màu áo; nhiều màu thì thành các sọc ngang từ trên xuống */
  shirt: number[]
  sleeve?: number
  /** Màu cẳng tay (áo dài tay thì bằng màu tay áo, mặc định là da) */
  fore?: number
  hand?: number
  pants: number
  shoes: number
  sole?: number
  belt?: number
  buckle?: number
  face: Face
  eye?: string
  headColor?: number
  scale?: number
  shirtPat?: number
  pantsPat?: number
  backText?: string
  head?: Part[] // tọa độ theo tâm đầu
  torso?: Part[] // theo tâm thân
  back?: Part[] // theo tâm lưng
  handR?: Part[] // theo đáy bàn tay phải
  handL?: Part[]
}

export interface Rig {
  kind: 'human'
  root: THREE.Group
  body: THREE.Group
  head: THREE.Group
  armL: THREE.Group
  armR: THREE.Group
  legL: THREE.Group
  legR: THREE.Group
  carry: THREE.Group
  face: THREE.Mesh
  outfit: Outfit
}

const limb = (parts: Part[]) => meshes(bake(parts, false))

export function makeHuman(o: Outfit): Rig {
  const root = new THREE.Group()
  const body = new THREE.Group()
  root.add(body)
  const mk = (x: number, y: number) => { const g = new THREE.Group(); g.position.set(x, y, 0); body.add(g); return g }
  const sole = o.sole ?? 0xf4f4f0
  // Chân: ống quần, gấu quần, giày có đế và mũi giày
  const legH = HIP - SHOE_H
  const legParts: Part[] = [
    R(B(LEG_W, legH + 0.04, LEG_D, 0, -legH / 2 + 0.02, 0, o.pants), 0.07, o.pantsPat ?? PAT.fabric),
    R(B(LEG_W + 0.02, 0.06, LEG_D + 0.02, 0, -legH + 0.03, 0, o.pants), 0.025),
    R(B(LEG_W + 0.02, SHOE_H - 0.05, LEG_D + 0.08, 0, -HIP + 0.05 + (SHOE_H - 0.05) / 2, 0.04, o.shoes), 0.06),
    R(B(LEG_W + 0.05, 0.06, LEG_D + 0.13, 0, -HIP + 0.03, 0.05, sole), 0.025),
    R(B(LEG_W - 0.04, 0.05, 0.06, 0, -HIP + 0.1, LEG_D / 2 + 0.08, sole), 0.02),
  ]
  const legL = mk(LEG_W / 2 + 0.015, HIP); legL.add(limb(legParts))
  const legR = mk(-LEG_W / 2 - 0.015, HIP); legR.add(limb(legParts))
  // Thân: áo bo tròn, sọc là các dải bọc quanh, hông màu quần, thắt lưng có khóa
  const tc = TOR_BOT + TOR_H / 2
  const tor: Part[] = [
    R(B(TOR_W, TOR_H, TOR_D, 0, tc, 0, o.shirt[0]), 0.09, o.shirtPat ?? PAT.fabric),
    R(B(TOR_W - 0.02, 0.18, TOR_D - 0.02, 0, HIP - 0.02, 0, o.pants), 0.06, o.pantsPat ?? PAT.fabric),
    C(0.12, 0.1, 0, NECK + 0.02, 0, o.headColor ?? o.skin, 0.13, 10),
  ]
  const n = o.shirt.length, sh = TOR_H / n
  o.shirt.forEach((c, i) => { if (i > 0 && c !== o.shirt[0]) tor.push(R(B(TOR_W + 0.012, sh, TOR_D + 0.012, 0, NECK - sh * (i + 0.5), 0, c), 0.03, PAT.fabric)) })
  if (o.belt !== undefined) {
    tor.push(R(B(TOR_W + 0.03, 0.09, TOR_D + 0.03, 0, TOR_BOT + 0.02, 0, o.belt), 0.03))
    tor.push(R(B(0.14, 0.1, 0.04, 0, TOR_BOT + 0.02, TOR_D / 2 + 0.02, o.buckle ?? P.gold), 0.02))
  }
  if (o.torso) tor.push(...move(o.torso, 0, tc, 0))
  if (o.back) tor.push(...move(o.back, 0, tc, -TOR_D / 2))
  body.add(limb(tor))
  if (o.backText) {
    const tp = textPlane(o.backText, 0.62, 0.16, '#00000000', '#fff4c0', 'bold 92px "Lilita One", Arial')
    tp.position.set(0, tc + 0.14, -TOR_D / 2 - 0.012); tp.rotation.y = Math.PI
    body.add(tp)
  }
  // Tay: tay áo, cẳng tay, bàn tay bo tròn
  const armParts = (extra?: Part[]) => {
    const sl = o.sleeve ?? o.shirt[0]
    const ps: Part[] = [
      R(B(ARM_W + 0.02, SLEEVE, ARM_D + 0.02, 0, -SLEEVE / 2 + 0.02, 0, sl), 0.08, o.shirtPat ?? PAT.fabric),
      R(B(ARM_W - 0.01, FORE + 0.04, ARM_D - 0.02, 0, -SLEEVE - FORE / 2 + 0.02, 0, o.fore ?? o.skin), 0.06),
      R(B(ARM_W + 0.01, HAND, ARM_D, 0, -ARM_H + HAND / 2, 0.01, o.hand ?? o.skin), 0.085),
    ]
    if (extra) ps.push(...move(extra, 0, -ARM_H, 0))
    return ps
  }
  const armL = mk(ARM_X, SHO_Y); armL.add(limb(armParts(o.handL)))
  const armR = mk(-ARM_X, SHO_Y); armR.add(limb(armParts(o.handR)))
  // Đầu bo tròn nhiều
  const head = mk(0, HEAD_C)
  const hp: Part[] = [R(B(HEAD_W, HEAD_H, HEAD_D, 0, 0, 0, o.headColor ?? o.skin), 0.13)]
  if (o.head) hp.push(...o.head)
  head.add(limb(hp))
  const face = facePlane(o.face, 0.52, o.eye)
  face.position.set(0, -0.01, HEAD_D / 2 + 0.006)
  head.add(face)
  // Chỗ đặt chồng đồ (trên đầu, hai tay giơ lên đỡ)
  const carry = new THREE.Group()
  carry.position.set(0, HEAD_C + HEAD_H / 2 + 0.1, 0)
  body.add(carry)
  root.scale.setScalar(o.scale ?? 1)
  root.userData.outfit = o.id
  return { kind: 'human', root, body, head, armL, armR, legL, legR, carry, face, outfit: o }
}

export function setFace(r: Rig, face: Face) {
  ;(r.face.material as THREE.MeshLambertMaterial).map = faceTexture(face, r.outfit.eye)
}

export type Pose = 'idle' | 'walk' | 'run' | 'carry' | 'carryRun' | 'sneak' | 'sleep' | 'busted' | 'cheer' | 'grab' | 'sit'
export const POSES: Pose[] = ['idle', 'walk', 'run', 'carry', 'carryRun', 'sneak', 'grab', 'sleep', 'busted', 'cheer']

/** Đặt tư thế theo thời gian t (giây). */
export function animate(r: Rig, p: Pose, t: number) {
  const { body, head, armL, armR, legL, legR } = r
  for (const g of [body, head, armL, armR, legL, legR]) g.rotation.set(0, 0, 0)
  body.position.set(0, 0, 0)
  const swing = (f: number, a: number, arms = a) => {
    const s = Math.sin(t * f)
    legL.rotation.x = s * a; legR.rotation.x = -s * a
    armL.rotation.x = -s * arms; armR.rotation.x = s * arms
    return s
  }
  const armsUp = () => { armL.rotation.x = armR.rotation.x = -Math.PI + 0.1; armL.rotation.z = 0.2; armR.rotation.z = -0.2 }
  switch (p) {
    case 'idle':
      body.position.y = Math.sin(t * 2) * 0.015
      armL.rotation.z = 0.07; armR.rotation.z = -0.07
      head.rotation.y = Math.sin(t * 0.7) * 0.2
      break
    case 'walk':
      swing(8, 0.55); body.position.y = Math.abs(Math.cos(t * 8)) * 0.05
      armL.rotation.z = 0.05; armR.rotation.z = -0.05
      break
    case 'run':
      swing(13, 1.0, 1.1); body.rotation.x = 0.16; body.position.y = Math.abs(Math.cos(t * 13)) * 0.1
      armL.rotation.z = 0.12; armR.rotation.z = -0.12
      break
    case 'carry':
      armsUp(); body.position.y = Math.sin(t * 2) * 0.015
      break
    case 'carryRun':
      swing(12, 0.85); armsUp(); body.position.y = Math.abs(Math.cos(t * 12)) * 0.08
      break
    case 'sneak':
      swing(6, 0.4, 0.1); body.position.y = -0.14; body.rotation.x = 0.28
      armL.rotation.x = armR.rotation.x = -0.9; head.rotation.x = -0.25
      break
    case 'grab': {
      const s = Math.sin(t * 9)
      armL.rotation.x = armR.rotation.x = -1.35 - s * 0.15; body.rotation.x = 0.2
      break
    }
    case 'sit':
    case 'sleep':
      legL.rotation.x = legR.rotation.x = -Math.PI / 2
      body.position.y = -0.36
      armL.rotation.x = armR.rotation.x = -0.45
      if (p === 'sleep') { head.rotation.x = 0.35 + Math.sin(t * 1.5) * 0.05; head.rotation.z = 0.12; body.position.y += Math.sin(t * 1.5) * 0.01 }
      break
    case 'busted':
      armL.rotation.z = 2.7; armR.rotation.z = -2.7
      body.rotation.z = Math.sin(t * 28) * 0.05
      head.rotation.x = -0.15
      break
    case 'cheer':
      body.position.y = Math.abs(Math.sin(t * 6)) * 0.35
      armL.rotation.z = 2.5 + Math.sin(t * 12) * 0.3; armR.rotation.z = -2.5 - Math.sin(t * 12) * 0.3
      break
  }
}

// ---------------- Phụ kiện dùng chung (tọa độ theo tâm đầu: rộng 0,6, cao 0,56) ----------------
const hairShort = (c: number): Part[] => [
  R(B(0.64, 0.16, 0.6, 0, 0.25, -0.02, c), 0.07),
  R(B(0.64, 0.4, 0.14, 0, 0.06, -0.24, c), 0.06),
  R(B(0.08, 0.3, 0.46, 0.3, 0.12, -0.06, c), 0.03), R(B(0.08, 0.3, 0.46, -0.3, 0.12, -0.06, c), 0.03),
  R(B(0.24, 0.14, 0.1, -0.14, 0.2, 0.27, c, [0, 0, -14]), 0.04), R(B(0.22, 0.12, 0.1, 0.08, 0.22, 0.27, c, [0, 0, 8]), 0.04), R(B(0.14, 0.12, 0.1, 0.24, 0.18, 0.26, c, [0, 0, 28]), 0.04),
]
const beanie = (c: number, fold: number, pom?: number): Part[] => [
  R(B(0.66, 0.24, 0.62, 0, 0.22, -0.01, c), 0.1, PAT.fabric),
  R(B(0.68, 0.11, 0.64, 0, 0.11, -0.01, fold), 0.04, PAT.fabric),
  ...(pom !== undefined ? [S(0.1, 0.09, 0.1, 0, 0.38, -0.01, pom, undefined, 8)] : []),
]
const policeCap = (c: number, band: number): Part[] => [
  R(B(0.64, 0.14, 0.62, 0, 0.3, -0.01, c), 0.05),
  R(B(0.72, 0.06, 0.72, 0, 0.39, 0.02, c), 0.03),
  R(B(0.66, 0.07, 0.64, 0, 0.24, -0.01, band), 0.02),
  R(B(0.52, 0.045, 0.2, 0, 0.215, 0.36, 0x16161d, [-14, 0, 0]), 0.02),
  R(B(0.14, 0.14, 0.03, 0, 0.32, 0.335, P.gold), 0.03),
  S(0.035, 0.035, 0.02, 0, 0.32, 0.35, 0xfff3b0, undefined, 6),
]
const mustache = (c = 0x5a3a22): Part[] => [R(B(0.28, 0.07, 0.04, 0, -0.08, 0.29, c), 0.025)]
const lootSack = (c = 0xb8854a): Part[] => [
  S(0.3, 0.34, 0.24, 0, -0.02, -0.2, c, undefined, 10), C(0.1, 0.12, 0, 0.32, -0.2, c, 0.14, 8), C(0.11, 0.05, 0, 0.27, -0.2, 0x5b3a1e, 0.11, 8),
  C(0.11, 0.02, 0, 0.0, -0.44, P.gold, 0.11, 12, [90, 0, 0]), B(0.03, 0.14, 0.02, 0, 0, -0.455, 0xc98a12),
  R(B(0.06, 0.62, 0.04, 0.2, 0.08, 0.0, 0x5b3a1e, [0, 0, -30]), 0.015),
]
// Đồ bảo vệ trên thân: phù hiệu, thẻ tên, túi ngực, cầu vai, cà vạt
const guardTorso = (shirt: number, tie = 0x1b2340): Part[] => [
  R(B(0.15, 0.17, 0.03, 0.19, 0.17, 0.205, P.gold), 0.03), S(0.04, 0.04, 0.02, 0.19, 0.17, 0.225, 0xfff3b0, undefined, 6),
  R(B(0.16, 0.05, 0.02, -0.19, 0.24, 0.205, 0xf4f4f0), 0.01),
  R(B(0.18, 0.06, 0.03, -0.19, 0.12, 0.205, shirt), 0.015), R(B(0.18, 0.06, 0.03, 0.19, 0.04, 0.205, shirt), 0.015),
  R(B(0.09, 0.32, 0.02, 0, 0.12, 0.205, tie), 0.01), R(B(0.12, 0.08, 0.025, 0, 0.3, 0.207, tie), 0.02),
  R(B(0.22, 0.05, 0.42, 0.29, 0.34, 0, 0x1b2340), 0.015), R(B(0.22, 0.05, 0.42, -0.29, 0.34, 0, 0x1b2340), 0.015),
  // thắt lưng đồ nghề: bộ đàm, túi
  R(B(0.12, 0.16, 0.08, -0.34, -0.33, 0.12, 0x23232b), 0.03), C(0.012, 0.16, -0.36, -0.18, 0.12, 0x23232b, 0.012, 5),
  R(B(0.12, 0.12, 0.08, 0.34, -0.34, 0.1, 0x23232b), 0.03),
]

export const OUTFITS: Record<string, Outfit> = {
  thief_classic: {
    id: 'thief_classic', name: 'Classic Robber', skin: P.skin, shirt: [0x23232b, P.white, 0x23232b, P.white, 0x23232b], sleeve: 0x23232b, fore: 0x23232b,
    hand: P.skin, pants: 0x2b3a67, shoes: 0x2a2a33, belt: 0x5b3a1e, buckle: P.gold, face: 'masked',
    head: [...beanie(0x23232b, 0x3a3a46), R(B(0.62, 0.22, 0.1, 0, -0.02, -0.25, 0x5a3a22), 0.04), R(B(0.07, 0.16, 0.2, 0.3, 0.0, -0.1, 0x5a3a22), 0.02), R(B(0.07, 0.16, 0.2, -0.3, 0.0, -0.1, 0x5a3a22), 0.02)],
    back: lootSack(),
  },
  thief_cat: {
    id: 'thief_cat', name: 'Cat Burglar', skin: P.skin, headColor: 0x2e2e3a, shirt: [0x2e2e3a], sleeve: 0x2e2e3a, fore: 0x2e2e3a, hand: 0x1c1c24,
    pants: 0x26262f, shoes: 0x16161b, sole: 0x5a5a66, belt: 0x6a6a78, buckle: P.silver, face: 'masked', eye: '#1b1b22',
    head: [R(B(0.18, 0.2, 0.08, 0.19, 0.34, 0, 0x2e2e3a, [0, 0, -14]), 0.03), R(B(0.18, 0.2, 0.08, -0.19, 0.34, 0, 0x2e2e3a, [0, 0, 14]), 0.03), R(B(0.09, 0.11, 0.02, 0.19, 0.33, 0.045, P.pink, [0, 0, -14]), 0.01), R(B(0.09, 0.11, 0.02, -0.19, 0.33, 0.045, P.pink, [0, 0, 14]), 0.01),
      R(B(0.5, 0.1, 0.12, 0, 0.18, 0.26, 0x8a8aa0), 0.03), C(0.07, 0.05, 0.12, 0.18, 0.33, 0x9fe6ff, 0.07, 10, [90, 0, 0], GLASS), C(0.07, 0.05, -0.12, 0.18, 0.33, 0x9fe6ff, 0.07, 10, [90, 0, 0], GLASS)],
    torso: [C(0.07, 0.04, 0, 0.18, 0.2, P.gold, 0.07, 10, [90, 0, 0])],
    back: [R(B(0.1, 0.1, 0.34, 0, -0.32, -0.16, 0x2e2e3a, [-20, 0, 0]), 0.04), R(B(0.1, 0.34, 0.1, 0, -0.14, -0.34, 0x2e2e3a, [10, 0, 0]), 0.04), R(B(0.1, 0.1, 0.2, 0, 0.04, -0.3, 0x2e2e3a, [30, 0, 0]), 0.04)],
  },
  thief_ninja: {
    id: 'thief_ninja', name: 'Ninja', skin: P.skin, headColor: 0x1d2340, shirt: [0x1d2340], sleeve: 0x1d2340, fore: 0x1d2340, hand: 0x141830,
    pants: 0x1d2340, shoes: 0x141830, sole: 0x2a2f55, belt: P.red, buckle: P.red, face: 'masked',
    head: [R(B(0.64, 0.1, 0.6, 0, 0.16, 0, P.red), 0.03), R(B(0.07, 0.26, 0.05, 0.08, 0.06, -0.32, P.red, [24, 0, 8]), 0.02), R(B(0.07, 0.24, 0.05, -0.05, 0.04, -0.32, P.red, [34, 0, -6]), 0.02)],
    torso: [R(B(0.5, 0.07, 0.02, 0, 0.12, 0.205, 0x2b3466, [0, 0, 30]), 0.01), R(B(0.5, 0.07, 0.02, 0, 0.12, 0.205, 0x2b3466, [0, 0, -30]), 0.01)],
    back: [T(0.16, 0.04, 0, 0.02, -0.06, 0xc9a36a, 360, [0, 0, 0], undefined, 12), T(0.11, 0.035, 0, 0.02, -0.08, 0xb08a52, 360, [0, 0, 0], undefined, 12), R(B(0.05, 0.3, 0.05, 0.12, -0.2, -0.06, 0x8a8a96, [0, 0, 20]), 0.015)],
  },
  thief_banana: {
    id: 'thief_banana', name: 'Banana Suit', skin: P.skin, shirt: [0xffd84a], sleeve: 0xffd84a, fore: 0xffd84a, hand: 0xffe680,
    pants: 0xffd84a, shoes: 0x6b4a1f, sole: 0xffe9a8, face: 'grin',
    head: [R(B(0.7, 0.3, 0.66, 0, 0.24, -0.02, 0xffd84a), 0.12), R(B(0.1, 0.62, 0.66, 0.33, -0.02, -0.02, 0xffd84a), 0.05), R(B(0.1, 0.62, 0.66, -0.33, -0.02, -0.02, 0xffd84a), 0.05), R(B(0.7, 0.6, 0.1, 0, -0.02, -0.3, 0xffd84a), 0.05),
      R(B(0.14, 0.24, 0.14, 0, 0.48, -0.02, 0x6b4a1f, [0, 0, 12]), 0.04), R(B(0.12, 0.06, 0.12, 0.03, 0.6, -0.02, 0x3d2a12), 0.02)],
    torso: [R(B(0.34, 0.34, 0.02, 0, 0.04, 0.205, 0xf2c230), 0.03), R(B(0.04, 0.6, 0.02, 0.33, 0, 0.205, 0xe8b820), 0.01), R(B(0.04, 0.6, 0.02, -0.33, 0, 0.205, 0xe8b820), 0.01)],
  },
  thief_santa: {
    id: 'thief_santa', name: 'Santa Thief', skin: P.skin, shirt: [P.red, P.red, P.red, P.red, P.white], sleeve: P.red, fore: P.red, hand: P.white,
    pants: P.red, shoes: 0x23232b, belt: 0x23232b, buckle: P.gold, face: 'grin',
    head: [R(B(0.68, 0.12, 0.64, 0, 0.24, 0, P.white), 0.05, PAT.fabric), R(B(0.56, 0.24, 0.52, 0.02, 0.4, -0.04, P.red, [0, 0, -10]), 0.1, PAT.fabric), R(B(0.34, 0.2, 0.32, 0.12, 0.56, -0.06, P.red, [0, 0, -30]), 0.08), S(0.1, 0.1, 0.1, 0.24, 0.62, -0.08, P.white, undefined, 8),
      R(B(0.56, 0.26, 0.12, 0, -0.2, 0.28, P.white), 0.08, PAT.fabric), R(B(0.32, 0.07, 0.05, 0, -0.07, 0.33, P.white), 0.025)],
    torso: [R(B(0.1, 0.62, 0.03, 0, 0.02, 0.205, P.white), 0.02, PAT.fabric), R(B(0.8, 0.1, 0.42, 0, 0.36, 0, P.white), 0.04, PAT.fabric)],
    back: [S(0.34, 0.38, 0.26, 0.06, 0.02, -0.2, P.redD, undefined, 10), C(0.12, 0.06, 0.06, 0.36, -0.2, P.gold, 0.14, 8)],
  },
  thief_astro: {
    id: 'thief_astro', name: 'Astronaut', skin: P.skin, headColor: P.white, shirt: [P.white, P.white, 0xdfe3ea], sleeve: P.white, fore: P.white, hand: P.grayL,
    pants: P.white, shoes: P.grayL, sole: P.gray, belt: P.grayL, buckle: P.blue, face: 'none',
    head: [R(B(0.74, 0.68, 0.7, 0, 0.02, 0, P.white), 0.18), R(B(0.56, 0.36, 0.05, 0, 0.02, 0.34, 0x22325e), 0.08), R(B(0.5, 0.3, 0.03, 0, 0.03, 0.36, 0x9fd6ff, undefined, GLASS), 0.06), R(B(0.1, 0.06, 0.02, 0.16, 0.12, 0.37, 0xe8f6ff, undefined, GLOW), 0.01), C(0.02, 0.2, 0.24, 0.4, -0.1, P.grayD, 0.02, 5), S(0.035, 0.035, 0.035, 0.24, 0.5, -0.1, P.red, GLOW, 6)],
    torso: [R(B(0.28, 0.2, 0.04, 0, 0.1, 0.205, P.blue), 0.03), S(0.03, 0.03, 0.02, -0.07, 0.1, 0.23, P.red, GLOW, 6), S(0.03, 0.03, 0.02, 0.0, 0.1, 0.23, P.lime, GLOW, 6), S(0.03, 0.03, 0.02, 0.07, 0.1, 0.23, P.yellow, GLOW, 6)],
    back: [R(B(0.64, 0.66, 0.28, 0, 0.02, -0.14, 0xe6e9ef), 0.08), C(0.08, 0.5, 0.18, 0.02, -0.3, P.grayL, 0.08, 10), C(0.08, 0.5, -0.18, 0.02, -0.3, P.grayL, 0.08, 10)],
  },
  guard_night: {
    id: 'guard_night', name: 'Night Guard', skin: P.skin, shirt: [0x4f86e0], sleeve: 0x4f86e0, fore: 0x4f86e0, pants: 0x232d5c, shoes: 0x16161d, sole: 0x2a2a33,
    belt: 0x16161d, buckle: P.silver, face: 'smile', backText: 'SECURITY',
    head: [...hairShort(0x5a3a22), ...policeCap(0x232d5c, 0x16161d), ...mustache()], torso: guardTorso(0x4f86e0),
  },
  guard_sleepy: {
    id: 'guard_sleepy', name: 'Sleepy Guard', skin: P.skin, shirt: [0x4f86e0], sleeve: 0x4f86e0, fore: 0x4f86e0, pants: 0x232d5c, shoes: 0x16161d, sole: 0x2a2a33,
    belt: 0x16161d, buckle: P.silver, face: 'sleepy', backText: 'SECURITY', scale: 1.04,
    head: [...hairShort(0x9a9aa6), ...move(policeCap(0x232d5c, 0x16161d), 0, -0.04, -0.06).map((q) => ({ ...q, r: [-16, 0, 0] as [number, number, number] })), ...mustache(0x9a9aa6)],
    torso: [...guardTorso(0x4f86e0), S(0.36, 0.26, 0.12, 0, -0.16, 0.16, 0x4f86e0, undefined, 10)],
  },
  guard_flash: {
    id: 'guard_flash', name: 'Flashlight Guard', skin: P.skin, shirt: [0x3f78d6], sleeve: 0x3f78d6, fore: 0x3f78d6, pants: 0x232d5c, shoes: 0x16161d, sole: 0x2a2a33,
    belt: 0x16161d, buckle: P.silver, face: 'angry', backText: 'SECURITY',
    head: [...hairShort(0x23232b), ...policeCap(0x232d5c, 0x16161d)], torso: guardTorso(0x3f78d6),
    handR: [C(0.07, 0.38, 0, -0.04, 0.18, 0x23232b, 0.07, 10, [90, 0, 0]), C(0.1, 0.08, 0, -0.04, 0.38, P.grayD, 0.075, 10, [90, 0, 0]), C(0.085, 0.02, 0, -0.04, 0.425, 0xfff1a8, 0.085, 10, [90, 0, 0], GLOW)],
  },
  guard_captain: {
    id: 'guard_captain', name: 'Guard Captain', skin: P.skin2, shirt: [0x2b3f8f], sleeve: 0x2b3f8f, fore: 0x2b3f8f, pants: 0x141c3d, shoes: 0x16161d, sole: 0x2a2a33,
    belt: P.gold, buckle: P.gold, face: 'angry', scale: 1.12, backText: 'CAPTAIN',
    head: [...hairShort(0x2a1a10), ...policeCap(0x141c3d, P.gold), ...mustache(0x2a1a10)],
    torso: [...guardTorso(0x2b3f8f, P.red), R(B(0.26, 0.07, 0.44, 0.3, 0.34, 0, P.gold), 0.02), R(B(0.26, 0.07, 0.44, -0.3, 0.34, 0, P.gold), 0.02), R(B(0.2, 0.03, 0.02, -0.19, 0.2, 0.21, P.red), 0.01)],
  },
  guard_inspector: {
    id: 'guard_inspector', name: 'Art Inspector', skin: P.skin, shirt: [0xc8a56b], sleeve: 0xc8a56b, fore: 0xc8a56b, hand: 0x7a5a3a, pants: 0x5a4030, shoes: 0x3b2a1e, sole: 0x2a1d14,
    belt: 0x8a6a3a, buckle: P.gold, face: 'alert',
    head: [...hairShort(0x3b2a1e), R(B(0.84, 0.04, 0.8, 0, 0.27, 0, 0x5a4030), 0.015), R(B(0.56, 0.22, 0.54, 0, 0.39, 0, 0x5a4030), 0.06), R(B(0.58, 0.06, 0.56, 0, 0.31, 0, 0x23232b), 0.02), ...mustache(0x3b2a1e)],
    torso: [R(B(0.05, 0.6, 0.02, 0.12, -0.02, 0.205, 0x9c7f4c), 0.01), R(B(0.05, 0.6, 0.02, -0.12, -0.02, 0.205, 0x9c7f4c), 0.01), R(B(0.24, 0.16, 0.04, 0, 0.27, 0.2, 0xf4efe4), 0.02), R(B(0.08, 0.1, 0.03, 0, 0.26, 0.225, P.red), 0.01),
      ...[0.12, -0.02, -0.16].map((y) => S(0.025, 0.025, 0.015, 0.06, y, 0.215, P.gold, undefined, 6))],
    handR: [R(B(0.05, 0.24, 0.05, 0, -0.06, 0.1, P.woodD), 0.01), T(0.13, 0.028, 0, 0.02, 0.34, P.gold, 360, [0, 0, 0]), C(0.12, 0.01, 0, 0.02, 0.34, P.glass, 0.12, 12, [90, 0, 0], GLASS)],
  },
  guard_mummy: {
    id: 'guard_mummy', name: 'Mummy Guard', skin: 0xe9e0c4, headColor: 0xe9e0c4, shirt: [0xe9e0c4, 0xd6caa8, 0xe9e0c4, 0xd6caa8, 0xe9e0c4, 0xd6caa8], shirtPat: PAT.fabric,
    sleeve: 0xd6caa8, fore: 0xe9e0c4, hand: 0xe9e0c4, pants: 0xd6caa8, shoes: 0xc5b893, sole: 0xb0a27a, face: 'mummy',
    head: [R(B(0.64, 0.09, 0.6, 0, 0.14, 0, 0xd6caa8, [0, 0, 8]), 0.03, PAT.fabric), R(B(0.64, 0.09, 0.6, 0, -0.16, 0, 0xd6caa8, [0, 0, -6]), 0.03, PAT.fabric), R(B(0.12, 0.3, 0.04, 0.2, -0.4, -0.2, 0xd6caa8, [10, 0, 12]), 0.01)],
    handL: [R(B(0.08, 0.34, 0.04, 0.08, -0.12, 0.1, 0xd6caa8, [20, 0, 10]), 0.01)],
    torso: [R(B(0.4, 0.42, 0.06, 0.06, 0.0, 0.2, 0xf2c14e), 0.03), R(B(0.3, 0.06, 0.07, 0.06, 0.1, 0.205, 0x2f6fbf), 0.01), R(B(0.3, 0.06, 0.07, 0.06, -0.06, 0.205, 0x2f6fbf), 0.01)],
  },
  guard_robot: {
    id: 'guard_robot', name: 'Robot Guard', skin: 0x3d4556, headColor: 0xc2cbdb, shirt: [0x8b98b0, 0x8b98b0, 0x6a768c], shirtPat: PAT.metal, pantsPat: PAT.metal, sleeve: 0x6a768c, fore: 0x4a5266, hand: 0x3d4556,
    pants: 0x6a768c, shoes: 0x3d4556, sole: 0x23262f, face: 'robot', eye: '#ff3b4f', backText: 'SEC-BOT',
    head: [C(0.02, 0.26, 0, 0.42, 0, P.grayD, 0.02, 6), S(0.055, 0.055, 0.055, 0, 0.57, 0, P.laser, GLOW, 8), R(B(0.1, 0.24, 0.24, 0.34, 0, 0, P.grayD), 0.04), R(B(0.1, 0.24, 0.24, -0.34, 0, 0, P.grayD), 0.04), S(0.04, 0.04, 0.03, 0.4, 0, 0, P.cyan, GLOW, 6), S(0.04, 0.04, 0.03, -0.4, 0, 0, P.cyan, GLOW, 6)],
    torso: [R(B(0.44, 0.26, 0.04, 0, 0.1, 0.205, 0x2a3142), 0.04), S(0.04, 0.04, 0.02, -0.12, 0.1, 0.23, P.cyan, GLOW, 6), S(0.04, 0.04, 0.02, 0, 0.1, 0.23, P.lime, GLOW, 6), S(0.04, 0.04, 0.02, 0.12, 0.1, 0.23, P.laser, GLOW, 6),
      R(B(0.32, 0.22, 0.46, 0.44, 0.3, 0, 0x6a768c), 0.06, PAT.metal), R(B(0.32, 0.22, 0.46, -0.44, 0.3, 0, 0x6a768c), 0.06, PAT.metal)],
  },
}
export const PLAYER_OUTFITS = ['thief_classic', 'thief_cat', 'thief_ninja', 'thief_banana', 'thief_santa', 'thief_astro']
export const GUARD_OUTFITS = ['guard_sleepy', 'guard_night', 'guard_flash', 'guard_captain', 'guard_inspector', 'guard_mummy', 'guard_robot']

// ---------------- Chó bảo vệ ----------------
export interface DogRig { kind: 'dog'; root: THREE.Group; body: THREE.Group; head: THREE.Group; legs: THREE.Group[]; tail: THREE.Group }
export function makeDog(): DogRig {
  const root = new THREE.Group(), body = new THREE.Group()
  root.add(body)
  const dark = 0x2a2420, tan = 0xb8743a
  body.add(limb([B(0.5, 0.42, 0.95, 0, 0.62, 0, dark), B(0.36, 0.1, 0.6, 0, 0.42, 0.05, tan), B(0.52, 0.08, 0.3, 0, 0.82, 0.25, P.red), B(0.08, 0.08, 0.04, 0, 0.74, 0.42, P.gold)]))
  const head = new THREE.Group(); head.position.set(0, 0.82, 0.5); body.add(head)
  head.add(limb([B(0.42, 0.38, 0.4, 0, 0.12, 0.08, dark), B(0.26, 0.2, 0.26, 0, 0.02, 0.38, tan), B(0.1, 0.08, 0.06, 0, 0.1, 0.52, P.black), B(0.1, 0.22, 0.08, 0.14, 0.38, 0.02, dark, [0, 0, -10]), B(0.1, 0.22, 0.08, -0.14, 0.38, 0.02, dark, [0, 0, 10])]))
  const f = facePlane('angry', 0.3); f.position.set(0, 0.17, 0.285); head.add(f)
  const legs: THREE.Group[] = []
  for (const [x, z] of [[0.15, 0.32], [-0.15, 0.32], [0.15, -0.32], [-0.15, -0.32]]) {
    const g = new THREE.Group(); g.position.set(x, 0.46, z); body.add(g)
    g.add(limb([B(0.14, 0.42, 0.14, 0, -0.23, 0, dark), B(0.16, 0.06, 0.2, 0, -0.43, 0.03, tan)]))
    legs.push(g)
  }
  const tail = new THREE.Group(); tail.position.set(0, 0.76, -0.47); body.add(tail)
  tail.add(limb([B(0.08, 0.08, 0.3, 0, 0.08, -0.12, dark, [30, 0, 0])]))
  return { kind: 'dog', root, body, head, legs, tail }
}
export function animateDog(d: DogRig, p: 'idle' | 'run' | 'sniff', t: number) {
  const s = Math.sin(t * (p === 'run' ? 16 : 6))
  const a = p === 'run' ? 0.8 : p === 'sniff' ? 0.25 : 0
  d.legs[0].rotation.x = s * a; d.legs[3].rotation.x = s * a; d.legs[1].rotation.x = -s * a; d.legs[2].rotation.x = -s * a
  d.tail.rotation.y = Math.sin(t * 14) * 0.6
  d.head.rotation.x = p === 'sniff' ? 0.35 + Math.sin(t * 9) * 0.08 : Math.sin(t * 2) * 0.05
  d.body.position.y = p === 'run' ? Math.abs(Math.cos(t * 16)) * 0.06 : 0
}

// ---------------- Chồng đồ trên đầu ----------------
/** Xếp các món đồ thành chồng; trả về nhóm, gọi wobble() mỗi khung hình để lắc.
 *  scale: đồ trên chồng to hơn đồ dưới sàn một chút cho dễ đọc khi nhìn từ camera trên cao. */
export function makeStack(itemIds: string[], seed = 1, scale = 1.25): THREE.Group {
  const g = new THREE.Group()
  let y = 0, rnd = seed
  const rand = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647) - 0.5
  let parent: THREE.Object3D = g
  for (const id of itemIds) {
    const m = model(id)
    const sz = m.userData.size as THREE.Vector3
    m.scale.setScalar(scale)
    const holder = new THREE.Group()
    holder.position.set(rand() * 0.12, parent === g ? 0 : y, rand() * 0.12)
    holder.rotation.y = rand() * 1.2
    holder.add(m)
    parent.add(holder)
    parent = holder
    y = sz.y * scale
  }
  return g
}
export function wobble(stack: THREE.Group, t: number, amount: number) {
  // Mỗi tầng là một nhóm: children[0] là món đồ, children[1] là tầng tiếp theo
  let o: THREE.Object3D | undefined = stack.children[0]
  let i = 0
  while (o) {
    o.rotation.z = Math.sin(t * 3 + i * 0.7) * amount * 0.06 * (1 + i * 0.3)
    o.rotation.x = Math.cos(t * 2.3 + i) * amount * 0.04 * (1 + i * 0.3)
    o = o.children[1]
    i++
  }
}
