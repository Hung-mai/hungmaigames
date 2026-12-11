// Bộ dựng mô hình: mỗi mô hình là danh sách khối (Part), gộp thành 1–3 lưới (đặc, phát sáng, kính) để vẽ nhanh.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type V3 = [number, number, number]
export type Kind = 'box' | 'cyl' | 'cone' | 'sph' | 'tor' | 'oct'
export const SOLID = 0, GLOW = 1, GLASS = 2
export type Mode = 0 | 1 | 2

export interface Part {
  k: Kind
  /** box: rộng,cao,sâu | cyl: bán kính trên,cao,bán kính dưới | cone: bán kính,cao | sph: bán kính x,y,z | tor: bán kính,độ dày ống,cung (độ) | oct: bán kính x,y,z */
  s: V3
  p: V3
  r?: V3
  c: number
  m?: Mode
  n?: number
  /** Vân bề mặt (PAT), vẽ trong shader nên không tốn texture */
  t?: number
  /** Cạnh vát của khối hộp (m). Bỏ trống: tự chọn theo kích thước; 0: cạnh vuông */
  bv?: number
}

/** Các loại vân bề mặt. Vẽ theo tọa độ mô hình, đơn vị mét. */
export const PAT = { none: 0, studs: 1, planks: 2, tiles: 3, bricks: 4, plaster: 5, marble: 6, fabric: 7, panel: 8, metal: 9, leaf: 10, stone: 11, smalltiles: 12, stripes: 13 } as const
/** Gán vân cho cả nhóm khối (khối đã có vân riêng thì giữ nguyên). */
export function pat(t: number, parts: Part[]): Part[] { return parts.map((q) => (q.t === undefined ? { ...q, t } : q)) }
/** Gán cạnh vát cho cả nhóm khối. */
export function bevel(bv: number, parts: Part[]): Part[] { return parts.map((q) => ({ ...q, bv })) }

const D2R = Math.PI / 180
// Hàm viết tắt: vị trí (x,y,z), màu, xoay (độ), chế độ vẽ, số cạnh
export const B = (w: number, h: number, d: number, x = 0, y = 0, z = 0, c = 0xffffff, r?: V3, m?: Mode): Part => ({ k: 'box', s: [w, h, d], p: [x, y, z], c, r, m })
export const C = (rt: number, h: number, x = 0, y = 0, z = 0, c = 0xffffff, rb = rt, n = 10, r?: V3, m?: Mode): Part => ({ k: 'cyl', s: [rt, h, rb], p: [x, y, z], c, n, r, m })
export const K = (rad: number, h: number, x = 0, y = 0, z = 0, c = 0xffffff, n = 8, r?: V3, m?: Mode): Part => ({ k: 'cone', s: [rad, h, 0], p: [x, y, z], c, n, r, m })
export const S = (rx: number, ry: number, rz: number, x = 0, y = 0, z = 0, c = 0xffffff, m?: Mode, n = 10): Part => ({ k: 'sph', s: [rx, ry, rz], p: [x, y, z], c, n, m })
export const T = (R: number, tube: number, x = 0, y = 0, z = 0, c = 0xffffff, arc = 360, r?: V3, m?: Mode, n = 14): Part => ({ k: 'tor', s: [R, tube, arc], p: [x, y, z], c, n, r, m })
export const O = (rx: number, ry: number, rz: number, x = 0, y = 0, z = 0, c = 0xffffff, r?: V3, m?: Mode): Part => ({ k: 'oct', s: [rx, ry, rz], p: [x, y, z], c, r, m })

/** Dịch cả nhóm khối */
export function move(parts: Part[], dx: number, dy: number, dz: number): Part[] {
  return parts.map((q) => ({ ...q, p: [q.p[0] + dx, q.p[1] + dy, q.p[2] + dz] as V3 }))
}
/** Đổi chế độ cả nhóm (ví dụ thành phát sáng) */
export function mode(parts: Part[], m: Mode): Part[] {
  return parts.map((q) => ({ ...q, m }))
}

/** Hộp vát cạnh 44 tam giác. Pháp tuyến ở dải vát nội suy giữa hai mặt nên cạnh trông bo tròn, bắt sáng. */
function chamferBox(w: number, h: number, d: number, bv: number): THREE.BufferGeometry {
  const E = [w / 2, h / 2, d / 2]
  const pt = (s: number[], a: number): number[] => s.map((sg, i) => sg * (i === a ? E[i] : E[i] - bv))
  const nm = (s: number[], a: number): number[] => s.map((sg, i) => (i === a ? sg : 0))
  const P: number[] = [], N: number[] = []
  const poly = (vs: [number[], number][]) => {
    let q = vs.map(([s, a]) => ({ p: pt(s, a), n: nm(s, a) }))
    const v0 = new THREE.Vector3(...(q[0].p as [number, number, number])), v1 = new THREE.Vector3(...(q[1].p as [number, number, number])), v2 = new THREE.Vector3(...(q[2].p as [number, number, number]))
    const fn = v1.clone().sub(v0).cross(v2.clone().sub(v0))
    const cen = q.reduce((acc, x) => acc.add(new THREE.Vector3(...(x.p as [number, number, number]))), new THREE.Vector3()).multiplyScalar(1 / q.length)
    if (fn.dot(cen) < 0) q = q.reverse()
    for (let i = 1; i < q.length - 1; i++) for (const k of [0, i, i + 1]) { P.push(...q[k].p); N.push(...q[k].n) }
  }
  const sg = [-1, 1]
  // 6 mặt chính
  for (let a = 0; a < 3; a++) for (const s of sg) {
    const b = (a + 1) % 3, c = (a + 2) % 3
    const cs = (u: number, v: number) => { const r = [0, 0, 0]; r[a] = s; r[b] = u; r[c] = v; return r }
    poly([[cs(-1, -1), a], [cs(1, -1), a], [cs(1, 1), a], [cs(-1, 1), a]])
  }
  // 12 dải vát
  for (let a = 0; a < 3; a++) for (let c = a + 1; c < 3; c++) for (const sa of sg) for (const sc of sg) {
    const e = 3 - a - c
    const cs = (se: number) => { const r = [0, 0, 0]; r[a] = sa; r[c] = sc; r[e] = se; return r }
    poly([[cs(-1), a], [cs(1), a], [cs(1), c], [cs(-1), c]])
  }
  // 8 góc
  for (const x of sg) for (const y of sg) for (const z of sg) poly([[[x, y, z], 0], [[x, y, z], 1], [[x, y, z], 2]])
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3))
  return g
}

const tmpColor = new THREE.Color()
function partGeometry(pt: Part): THREE.BufferGeometry {
  const [a, b, c] = pt.s
  let g: THREE.BufferGeometry
  switch (pt.k) {
    case 'box': {
      const mn = Math.min(a, b, c)
      const bv = Math.min(pt.bv ?? (mn >= 0.05 ? Math.min(0.04, mn * 0.16) : 0), mn * 0.45)
      g = bv > 0.004 ? chamferBox(a, b, c, bv) : new THREE.BoxGeometry(a, b, c)
      break
    }
    case 'cyl': g = new THREE.CylinderGeometry(a, c, b, pt.n ?? 10); break
    case 'cone': g = new THREE.ConeGeometry(a, b, pt.n ?? 8); break
    case 'sph': { const n = pt.n ?? 10; g = new THREE.SphereGeometry(1, n, Math.max(4, Math.round(n * 0.7))); g.scale(a, b, c); break }
    case 'tor': g = new THREE.TorusGeometry(a, b, 6, pt.n ?? 14, (c || 360) * D2R); break
    case 'oct': g = new THREE.OctahedronGeometry(1, 0); g.scale(a, b, c); break
  }
  g = g.index ? g.toNonIndexed() : g
  if (g.getAttribute('uv')) g.deleteAttribute('uv')
  // Màu đỉnh: tối hơn một chút ở đáy khối để có chiều sâu mà không cần texture
  g.computeBoundingBox()
  const bb = g.boundingBox!
  const pos = g.getAttribute('position') as THREE.BufferAttribute
  const col = new Float32Array(pos.count * 3)
  tmpColor.setHex(pt.c)
  const span = Math.max(1e-4, bb.max.y - bb.min.y)
  const shade = (pt.m ?? SOLID) === SOLID
  for (let i = 0; i < pos.count; i++) {
    const f = shade ? 0.86 + 0.14 * ((pos.getY(i) - bb.min.y) / span) : 1
    col[i * 3] = tmpColor.r * f; col[i * 3 + 1] = tmpColor.g * f; col[i * 3 + 2] = tmpColor.b * f
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  g.setAttribute('pat', new THREE.BufferAttribute(new Float32Array(pos.count).fill(pt.t ?? 0), 1))
  if (pt.r) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pt.r[0] * D2R, pt.r[1] * D2R, pt.r[2] * D2R)))
  g.translate(pt.p[0], pt.p[1], pt.p[2])
  return g
}

// Vân bề mặt tính trong shader theo tọa độ mô hình: nhân vào màu đỉnh, khoảng 0,75–1,12.
const PATTERN_GLSL = /* glsl */ `
varying vec3 vOP; varying vec3 vON; varying float vPat;
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
vec2 faceUV(vec3 p, vec3 n){ vec3 a = abs(n); if (a.y > a.x && a.y > a.z) return p.xz; if (a.x > a.z) return vec2(p.z, p.y); return p.xy; }
float grid(vec2 f, float w){ vec2 d = min(f, 1. - f); return smoothstep(0., w, min(d.x, d.y)); }
float surfacePattern(vec3 p, vec3 n, float id){
  if (id < 0.5) return 1.;
  vec2 uv = faceUV(p, n);
  bool top = abs(n.y) > 0.6;
  float m = 1.;
  if (id < 1.5) { // studs
    if (!top) return 0.97 + 0.03 * vnoise(uv * 3.);
    vec2 c = fract(uv * 2.) - 0.5; float r = length(c);
    float sh = length(c - vec2(-0.035, 0.035));
    m = mix(1., 0.84, smoothstep(0.17, 0.2, sh) * smoothstep(0.27, 0.23, sh));
    m *= mix(1., 1.09, smoothstep(0.2, 0.17, r));
    return m;
  }
  if (id < 2.5) { // planks
    float row = floor(uv.y / 0.3); float fy = fract(uv.y / 0.3);
    float ux = uv.x + h21(vec2(row, 3.)) * 1.7; float fx = fract(ux / 1.8);
    m = (0.9 + 0.12 * h21(vec2(row, floor(ux / 1.8)))) * (0.95 + 0.06 * vnoise(vec2(uv.x * 1.2, uv.y * 30.)));
    m *= mix(0.72, 1., smoothstep(0., 0.07, min(fy, 1. - fy)));
    m *= mix(0.78, 1., smoothstep(0., 0.01, min(fx, 1. - fx) * 1.8));
    return m;
  }
  if (id < 3.5 || id > 11.5 && id < 12.5) { // tiles 1 m, smalltiles 0.5 m
    float k = id < 3.5 ? 1. : 2.; vec2 f = fract(uv * k);
    m = 0.95 + 0.08 * h21(floor(uv * k));
    m *= mix(0.78, 1., grid(f, 0.035 * k));
    m *= 1. + 0.05 * smoothstep(0.12, 0.0, min(f.x, 1. - f.y));
    return m;
  }
  if (id < 4.5 || id > 10.5 && id < 11.5) { // bricks 0.5×0.25, stone 0.9×0.45
    if (top) return 0.95 + 0.06 * vnoise(uv * 4.);
    vec2 sz = id < 4.5 ? vec2(0.5, 0.25) : vec2(0.9, 0.45);
    float row = floor(uv.y / sz.y); vec2 q = vec2(uv.x / sz.x + mod(row, 2.) * 0.5, uv.y / sz.y);
    vec2 f = fract(q);
    m = 0.9 + 0.14 * h21(floor(q) + row * 7.);
    m *= 0.97 + 0.05 * vnoise(uv * 9.);
    m *= mix(0.72, 1., grid(vec2(f.x * sz.x / sz.y, f.y), id < 4.5 ? 0.12 : 0.08));
    return m;
  }
  if (id < 5.5) return (0.95 + 0.07 * vnoise(uv * 1.3)) * (0.98 + 0.03 * vnoise(uv * 14.)); // plaster
  if (id < 6.5) { // marble
    float v = abs(sin((uv.x * 1.1 + uv.y * 0.6) * 2.4 + vnoise(uv * 1.4) * 5.));
    m = (0.96 + 0.05 * vnoise(uv * 0.9)) * (1. - 0.13 * smoothstep(0.93, 1., v));
    m *= mix(0.86, 1., grid(fract(uv), 0.012));
    return m;
  }
  if (id < 7.5) return 0.95 + 0.07 * vnoise(uv * 28.) * vnoise(uv * 3.); // fabric
  if (id < 8.5) { // panel: khung ô 1 m, chỉ trên mặt đứng
    if (top) return 1.;
    float fx = fract(uv.x); float y = uv.y;
    float inx = smoothstep(0.1, 0.13, fx) * smoothstep(0.9, 0.87, fx);
    float iny = smoothstep(0.14, 0.17, y) * smoothstep(0.86, 0.83, y);
    float inner = inx * iny;
    float edge = (smoothstep(0.08, 0.1, fx) - smoothstep(0.13, 0.15, fx)) + (smoothstep(0.12, 0.14, y) - smoothstep(0.17, 0.19, y));
    return mix(1., 1.06, inner) * (1. - 0.25 * clamp(edge, 0., 1.));
  }
  if (id < 9.5) return 0.94 + 0.08 * vnoise(vec2(uv.x * 2., uv.y * 50.)); // metal
  if (id < 10.5) return 0.8 + 0.32 * vnoise(uv * 5.) * (0.8 + 0.2 * vnoise(uv * 19.)); // leaf
  if (id < 13.5) { float s = step(0.5, fract((uv.x + uv.y) * 2.5)); return mix(1., 0.86, s); } // stripes
  return m;
}
`
function patchSolid(mat: THREE.MeshLambertMaterial) {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float pat;\nvarying vec3 vOP; varying vec3 vON; varying float vPat;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position; vON = normal; vPat = pat;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + PATTERN_GLSL)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= surfacePattern(vOP, normalize(vON), vPat);')
  }
  mat.customProgramCacheKey = () => 'md-pattern'
  return mat
}

export const MAT = {
  solid: patchSolid(new THREE.MeshLambertMaterial({ vertexColors: true })),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  glass: new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.38, depthWrite: false }),
}
const MATS = [MAT.solid, MAT.glow, MAT.glass]

export interface Built { geos: (THREE.BufferGeometry | null)[]; size: THREE.Vector3 }

/** Gộp danh sách khối thành tối đa 3 hình học. ground=true thì đặt đáy mô hình ở y=0. */
export function bake(parts: Part[], ground = true): Built {
  const buckets: THREE.BufferGeometry[][] = [[], [], []]
  for (const pt of parts) buckets[pt.m ?? SOLID].push(partGeometry(pt))
  const geos = buckets.map((list) => (list.length ? mergeGeometries(list, false) : null))
  const box = new THREE.Box3()
  for (const g of geos) if (g) { g.computeBoundingBox(); box.union(g.boundingBox!) }
  if (ground && !box.isEmpty()) {
    const dy = -box.min.y
    for (const g of geos) if (g) { g.translate(0, dy, 0); g.computeBoundingBox(); g.computeBoundingSphere() }
    box.min.y += dy; box.max.y += dy
  }
  return { geos, size: box.getSize(new THREE.Vector3()) }
}

/** Tạo nhóm lưới từ hình học đã gộp (dùng chung hình học, nhẹ khi nhân bản). */
export function meshes(b: Built, shadow = true): THREE.Group {
  const grp = new THREE.Group()
  b.geos.forEach((g, i) => {
    if (!g) return
    const m = new THREE.Mesh(g, MATS[i])
    m.castShadow = shadow && i === SOLID
    m.receiveShadow = i === SOLID
    if (i === GLASS) m.renderOrder = 2
    grp.add(m)
  })
  grp.userData.size = b.size.clone()
  return grp
}

const registry = new Map<string, () => Part[]>()
const cache = new Map<string, Built>()
export function define(id: string, fn: () => Part[]) { registry.set(id, fn) }
export function has(id: string) { return registry.has(id) }
/** Sửa một mô hình đã đăng ký (ví dụ gán vân bề mặt) mà không viết lại. */
export function wrap(id: string, f: (parts: Part[]) => Part[]) { const old = registry.get(id); if (old) { registry.set(id, () => f(old())); cache.delete(id) } }
export function ids(prefix = '') { return [...registry.keys()].filter((k) => k.startsWith(prefix)) }
/** Lấy một bản sao mô hình theo id. */
export function model(id: string, shadow = true): THREE.Group {
  let b = cache.get(id)
  if (!b) {
    const fn = registry.get(id)
    if (!fn) throw new Error('Unknown model ' + id)
    b = bake(fn())
    cache.set(id, b)
  }
  const g = meshes(b, shadow)
  g.name = id
  return g
}

// ---------- Mặt nhân vật (vẽ bằng canvas) ----------
export type Face = 'smile' | 'grin' | 'sleepy' | 'alert' | 'angry' | 'masked' | 'shock' | 'robot' | 'mummy' | 'none'
const faceCache = new Map<string, THREE.Texture>()
export function faceTexture(face: Face, eye = '#1b1b22'): THREE.Texture {
  const key = face + eye
  const hit = faceCache.get(key)
  if (hit) return hit
  const cv = document.createElement('canvas')
  cv.width = cv.height = 256
  const x = cv.getContext('2d')!
  x.scale(2, 2) // vẽ theo lưới 128, ra ảnh 256 cho nét mịn
  x.lineCap = 'round'; x.lineJoin = 'round'
  // Mắt: hình bầu dục đậm có chấm sáng, kiểu nhân vật hoạt hình
  const eyes = (h = 24, w = 15, y = 54, dx = 24) => {
    x.fillStyle = eye
    for (const cx of [64 - dx, 64 + dx]) { x.beginPath(); x.ellipse(cx, y, w / 2, h / 2, 0, 0, 7); x.fill() }
    x.fillStyle = '#ffffff'
    for (const cx of [64 - dx, 64 + dx]) { x.beginPath(); x.ellipse(cx + w * 0.18, y - h * 0.2, w * 0.2, h * 0.16, 0, 0, 7); x.fill() }
  }
  const brows = (y = 34, tilt = 0, dx = 24) => { x.strokeStyle = eye; x.lineWidth = 5; x.beginPath(); x.moveTo(64 - dx - 10, y + tilt); x.lineTo(64 - dx + 9, y - tilt); x.moveTo(64 + dx - 9, y - tilt); x.lineTo(64 + dx + 10, y + tilt); x.stroke() }
  const smile = (y = 84, w = 20, bend = 11) => { x.strokeStyle = eye; x.lineWidth = 6; x.beginPath(); x.moveTo(64 - w, y); x.quadraticCurveTo(64, y + bend, 64 + w, y); x.stroke() }
  const cheeks = () => { x.fillStyle = 'rgba(255,110,120,0.35)'; x.beginPath(); x.ellipse(28, 76, 10, 6, 0, 0, 7); x.ellipse(100, 76, 10, 6, 0, 0, 7); x.fill() }
  const mask = () => {
    x.fillStyle = '#17171d'
    x.beginPath(); x.moveTo(6, 40); x.quadraticCurveTo(64, 30, 122, 40); x.lineTo(122, 66); x.quadraticCurveTo(64, 58, 6, 66); x.closePath(); x.fill()
    x.fillStyle = '#ffffff'
    for (const cx of [40, 88]) { x.beginPath(); x.ellipse(cx, 52, 12, 11, 0, 0, 7); x.fill() }
  }
  switch (face) {
    case 'smile': brows(32, 0); eyes(); smile(); cheeks(); break
    case 'grin':
      brows(30, -2); eyes(); cheeks()
      x.fillStyle = eye; x.beginPath(); x.moveTo(40, 78); x.quadraticCurveTo(64, 110, 88, 78); x.closePath(); x.fill()
      x.fillStyle = '#ffffff'; x.fillRect(48, 79, 32, 7); x.fillStyle = '#ff6b7d'; x.beginPath(); x.ellipse(64, 95, 10, 5, 0, 0, 7); x.fill(); break
    case 'sleepy':
      x.strokeStyle = eye; x.lineWidth = 5; x.beginPath(); x.moveTo(30, 56); x.quadraticCurveTo(40, 62, 50, 56); x.moveTo(78, 56); x.quadraticCurveTo(88, 62, 98, 56); x.stroke()
      x.beginPath(); x.ellipse(64, 88, 7, 9, 0, 0, 7); x.stroke(); cheeks(); break
    case 'alert':
      brows(26, 3)
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(40, 54, 14, 16, 0, 0, 7); x.ellipse(88, 54, 14, 16, 0, 0, 7); x.fill()
      x.fillStyle = eye; x.beginPath(); x.ellipse(42, 56, 7, 8, 0, 0, 7); x.ellipse(90, 56, 7, 8, 0, 0, 7); x.fill()
      x.lineWidth = 5; x.strokeStyle = eye; x.beginPath(); x.ellipse(64, 92, 8, 10, 0, 0, 7); x.stroke(); break
    case 'angry': brows(38, 6); eyes(18, 14, 56); smile(94, 16, -9); break
    case 'masked': mask(); x.fillStyle = eye; for (const cx of [41, 89]) { x.beginPath(); x.ellipse(cx, 53, 6, 7, 0, 0, 7); x.fill() } x.fillStyle = '#fff'; for (const cx of [43, 91]) { x.beginPath(); x.arc(cx, 50, 2, 0, 7); x.fill() } smile(88, 18, 10); break
    case 'shock': mask(); x.fillStyle = eye; for (const cx of [40, 88]) { x.beginPath(); x.arc(cx, 52, 4, 0, 7); x.fill() } x.beginPath(); x.ellipse(64, 94, 10, 13, 0, 0, 7); x.fill(); break
    case 'robot':
      x.fillStyle = '#0b0f1c'; x.beginPath(); x.roundRect(12, 34, 104, 42, 12); x.fill()
      x.fillStyle = '#ff3b4f'; x.beginPath(); x.roundRect(24, 46, 80, 16, 8); x.fill(); x.fillStyle = '#ffb0ba'; x.fillRect(30, 50, 68, 4); break
    case 'mummy': x.fillStyle = '#0b0f0b'; x.beginPath(); x.roundRect(18, 40, 92, 26, 10); x.fill(); x.fillStyle = '#7dff6a'; x.beginPath(); x.arc(42, 53, 7, 0, 7); x.arc(86, 53, 7, 0, 7); x.fill(); break
    case 'none': break
  }
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  faceCache.set(key, t)
  return t
}

const faceGeo = new THREE.PlaneGeometry(1, 1)
export function facePlane(face: Face, size: number, eye?: string): THREE.Mesh {
  const mat = new THREE.MeshLambertMaterial({ map: faceTexture(face, eye), transparent: true, depthWrite: false })
  const m = new THREE.Mesh(faceGeo, mat)
  m.scale.set(size, size, 1)
  m.renderOrder = 1
  return m
}

/** Chữ vẽ trên mặt phẳng (biển tên, chữ trên đồ vật). */
export function textPlane(text: string, w: number, h: number, bg = '#00000000', fg = '#ffffff', font = 'bold 64px Arial'): THREE.Mesh {
  const cv = document.createElement('canvas')
  cv.width = 512; cv.height = Math.round(512 * h / w)
  const x = cv.getContext('2d')!
  x.fillStyle = bg; x.fillRect(0, 0, cv.width, cv.height)
  x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'
  x.fillText(text, cv.width / 2, cv.height / 2)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true }))
  return m
}
