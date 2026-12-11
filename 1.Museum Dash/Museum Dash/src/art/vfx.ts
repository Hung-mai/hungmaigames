// Hiệu ứng hạt (một lần vẽ cho mỗi loại texture), vòng nhặt đồ, vòng độ hiếm, nón đèn pin.
import * as THREE from 'three'

// ---------- Texture vẽ bằng canvas ----------
function canvasTex(draw: (x: CanvasRenderingContext2D, s: number) => void, s = 64): THREE.Texture {
  const cv = document.createElement('canvas')
  cv.width = cv.height = s
  draw(cv.getContext('2d')!, s)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
export const TEX = {
  soft: canvasTex((x, s) => { const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s) }),
  star: canvasTex((x, s) => {
    const c = s / 2; x.fillStyle = '#fff'; x.beginPath()
    for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.12 : s * 0.48, a = (i / 8) * Math.PI * 2; x.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r) }
    x.fill()
  }),
  smoke: canvasTex((x, s) => {
    for (const [cx, cy, r] of [[0.5, 0.55, 0.3], [0.35, 0.45, 0.22], [0.65, 0.45, 0.22], [0.5, 0.35, 0.2]]) {
      const g = x.createRadialGradient(cx * s, cy * s, 0, cx * s, cy * s, r * s); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s)
    }
  }),
  coin: canvasTex((x, s) => { x.fillStyle = '#f2b632'; x.beginPath(); x.arc(s / 2, s / 2, s * 0.44, 0, 7); x.fill(); x.fillStyle = '#c98a12'; x.beginPath(); x.arc(s / 2, s / 2, s * 0.32, 0, 7); x.fill(); x.fillStyle = '#fff1a8'; x.font = `bold ${s * 0.5}px Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', s / 2, s / 2 + 2) }),
  square: canvasTex((x, s) => { x.fillStyle = '#fff'; x.fillRect(s * 0.2, s * 0.3, s * 0.6, s * 0.4) }),
  z: canvasTex((x, s) => { x.fillStyle = '#fff'; x.font = `bold ${s * 0.8}px Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Z', s / 2, s / 2) }),
  ring: canvasTex((x, s) => { x.strokeStyle = '#fff'; x.lineWidth = s * 0.06; x.beginPath(); x.arc(s / 2, s / 2, s * 0.44, 0, 7); x.stroke() }, 128),
  flake: canvasTex((x, s) => { x.strokeStyle = '#fff'; x.lineWidth = s * 0.08; x.lineCap = 'round'; const c = s / 2; for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI; x.beginPath(); x.moveTo(c + Math.cos(a) * s * 0.4, c + Math.sin(a) * s * 0.4); x.lineTo(c - Math.cos(a) * s * 0.4, c - Math.sin(a) * s * 0.4); x.stroke() } }),
}
type TexName = keyof typeof TEX

const VERT = `
attribute float size; attribute vec4 aColor; varying vec4 vColor; uniform float scale;
void main(){ vColor = aColor; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * scale / max(0.1, -mv.z); gl_Position = projectionMatrix * mv; }`
const FRAG = `
uniform sampler2D map; varying vec4 vColor;
void main(){ vec4 t = texture2D(map, gl_PointCoord); vec4 c = vColor * t; if (c.a < 0.01) discard; gl_FragColor = c; }`

interface SpawnOpts {
  n: number; speed?: [number, number]; up?: number; spread?: number; gravity?: number; drag?: number
  life?: [number, number]; size?: [number, number]; colors: number[]; radius?: number
}

class Emitter {
  readonly points: THREE.Points
  private max: number
  private pos: Float32Array; private vel: Float32Array; private col: Float32Array; private siz: Float32Array
  private life: Float32Array; private maxLife: Float32Array; private s0: Float32Array; private s1: Float32Array; private grav: Float32Array; private drag: Float32Array
  private alive = 0
  constructor(tex: THREE.Texture, additive: boolean, max = 400) {
    this.max = max
    this.pos = new Float32Array(max * 3); this.vel = new Float32Array(max * 3); this.col = new Float32Array(max * 4); this.siz = new Float32Array(max)
    this.life = new Float32Array(max); this.maxLife = new Float32Array(max); this.s0 = new Float32Array(max); this.s1 = new Float32Array(max); this.grav = new Float32Array(max); this.drag = new Float32Array(max)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3))
    g.setAttribute('aColor', new THREE.BufferAttribute(this.col, 4))
    g.setAttribute('size', new THREE.BufferAttribute(this.siz, 1))
    const m = new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, scale: { value: 400 } }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending })
    this.points = new THREE.Points(g, m)
    this.points.frustumCulled = false
    g.setDrawRange(0, 0)
  }
  spawn(o: SpawnOpts, at: THREE.Vector3) {
    const c = new THREE.Color()
    for (let k = 0; k < o.n && this.alive < this.max; k++) {
      const i = this.alive++
      const a = Math.random() * Math.PI * 2, sp = (o.spread ?? 1), r = o.radius ?? 0
      const speed = THREE.MathUtils.lerp(o.speed?.[0] ?? 1, o.speed?.[1] ?? 2, Math.random())
      this.pos.set([at.x + Math.cos(a) * r * Math.random(), at.y, at.z + Math.sin(a) * r * Math.random()], i * 3)
      this.vel.set([Math.cos(a) * speed * sp, (o.up ?? 1) * speed * (0.6 + Math.random() * 0.4), Math.sin(a) * speed * sp], i * 3)
      c.setHex(o.colors[Math.floor(Math.random() * o.colors.length)])
      this.col.set([c.r, c.g, c.b, 1], i * 4)
      this.maxLife[i] = this.life[i] = THREE.MathUtils.lerp(o.life?.[0] ?? 0.6, o.life?.[1] ?? 1.2, Math.random())
      this.s0[i] = o.size?.[0] ?? 0.3; this.s1[i] = o.size?.[1] ?? 0.1
      this.grav[i] = o.gravity ?? 0; this.drag[i] = o.drag ?? 0
    }
  }
  update(dt: number, scale: number) {
    ;(this.points.material as THREE.ShaderMaterial).uniforms.scale.value = scale
    let i = 0
    while (i < this.alive) {
      this.life[i] -= dt
      if (this.life[i] <= 0) { this.copy(this.alive - 1, i); this.alive--; continue }
      const f = Math.max(0, 1 - this.drag[i] * dt)
      this.vel[i * 3] *= f; this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * f - this.grav[i] * dt; this.vel[i * 3 + 2] *= f
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt
      const t = 1 - this.life[i] / this.maxLife[i]
      this.siz[i] = THREE.MathUtils.lerp(this.s0[i], this.s1[i], t)
      this.col[i * 4 + 3] = t < 0.15 ? t / 0.15 : 1 - Math.max(0, (t - 0.6) / 0.4)
      i++
    }
    const g = this.points.geometry
    g.setDrawRange(0, this.alive)
    for (const n of ['position', 'aColor', 'size']) (g.getAttribute(n) as THREE.BufferAttribute).needsUpdate = true
  }
  private copy(from: number, to: number) {
    if (from === to) return
    for (const [arr, k] of [[this.pos, 3], [this.vel, 3], [this.col, 4]] as [Float32Array, number][]) for (let j = 0; j < k; j++) arr[to * k + j] = arr[from * k + j]
    for (const arr of [this.siz, this.life, this.maxLife, this.s0, this.s1, this.grav, this.drag]) arr[to] = arr[from]
  }
}

export type FxKind = 'sparkle' | 'legendary' | 'smoke' | 'coins' | 'stun' | 'emp' | 'freeze' | 'confetti' | 'zzz' | 'bank' | 'break'
export const FX_KINDS: FxKind[] = ['sparkle', 'legendary', 'coins', 'bank', 'smoke', 'stun', 'emp', 'freeze', 'confetti', 'zzz', 'break']

export class FxSystem {
  readonly group = new THREE.Group()
  private em = new Map<string, Emitter>()
  private scale = 400
  private get(t: TexName, additive: boolean) {
    const key = t + additive
    let e = this.em.get(key)
    if (!e) { e = new Emitter(TEX[t], additive); this.em.set(key, e); this.group.add(e.points) }
    return e
  }
  /** Gọi khi đổi kích thước màn hình */
  setViewport(heightPx: number, cam: THREE.PerspectiveCamera) { this.scale = heightPx / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2)) }
  update(dt: number) { for (const e of this.em.values()) e.update(dt, this.scale) }
  burst(kind: FxKind, at: THREE.Vector3, color = 0xffc93c) {
    const p = at.clone()
    switch (kind) {
      case 'sparkle': this.get('star', true).spawn({ n: 14, speed: [0.6, 1.6], up: 1.5, life: [0.5, 0.9], size: [0.35, 0.05], colors: [color, 0xffffff], drag: 2 }, p); break
      case 'legendary':
        this.get('star', true).spawn({ n: 40, speed: [1.5, 3.5], up: 1.2, life: [0.8, 1.4], size: [0.5, 0.05], colors: [color, 0xffffff, 0xfff1a8], drag: 1.5 }, p)
        this.get('ring', true).spawn({ n: 1, speed: [0, 0], life: [0.7, 0.7], size: [0.5, 6], colors: [color] }, p.clone().setY(p.y + 0.2)); break
      case 'coins': this.get('coin', false).spawn({ n: 12, speed: [1.5, 3], up: 2.2, spread: 0.6, gravity: 9, life: [0.8, 1.1], size: [0.35, 0.3], colors: [0xffffff] }, p); break
      case 'bank':
        this.get('coin', false).spawn({ n: 20, speed: [2, 4], up: 2.5, spread: 0.5, gravity: 10, life: [0.9, 1.3], size: [0.4, 0.3], colors: [0xffffff] }, p)
        this.get('star', true).spawn({ n: 16, speed: [1, 2.5], up: 1.5, life: [0.5, 0.9], size: [0.4, 0.05], colors: [0x5bd16e, 0xffffff], drag: 2 }, p); break
      case 'smoke': this.get('smoke', false).spawn({ n: 36, speed: [0.5, 1.8], up: 0.35, radius: 0.6, drag: 1.2, life: [2.2, 3.2], size: [0.8, 3.2], colors: [0xc9ced8, 0xa7adba, 0xe4e6ec] }, p); break
      case 'stun': this.get('star', true).spawn({ n: 8, speed: [0.6, 1], up: 0.4, life: [0.8, 1.2], size: [0.3, 0.2], colors: [0xffd54a, 0xffffff], radius: 0.3, drag: 0.5 }, p.clone().setY(p.y + 2.2)); break
      case 'emp':
        this.get('ring', true).spawn({ n: 2, speed: [0, 0], life: [0.6, 0.9], size: [0.5, 18], colors: [0x3fd1ff] }, p.clone().setY(p.y + 0.6))
        this.get('star', true).spawn({ n: 30, speed: [3, 6], up: 0.3, life: [0.3, 0.6], size: [0.3, 0.05], colors: [0x3fd1ff, 0xffffff], drag: 3 }, p.clone().setY(p.y + 0.6)); break
      case 'freeze': this.get('flake', true).spawn({ n: 40, speed: [0.2, 0.6], up: -0.3, radius: 4, life: [1.5, 2.5], size: [0.3, 0.2], colors: [0xbfefff, 0xffffff] }, p.clone().setY(p.y + 3)); break
      case 'confetti': this.get('square', false).spawn({ n: 60, speed: [2, 4.5], up: 2.2, spread: 0.7, gravity: 6, drag: 1, life: [1.4, 2.2], size: [0.25, 0.2], colors: [0xe5483b, 0xffd54a, 0x3fa9ff, 0x5bd16e, 0xa35bff, 0xff8a3d] }, p); break
      case 'zzz': this.get('z', false).spawn({ n: 3, speed: [0.2, 0.4], up: 2, life: [1.6, 2.2], size: [0.25, 0.5], colors: [0xffffff, 0xcfe0ff] }, p.clone().setY(p.y + 2)); break
      case 'break': this.get('square', false).spawn({ n: 18, speed: [1.5, 3], up: 1.5, gravity: 9, life: [0.5, 0.9], size: [0.18, 0.12], colors: [color, 0xffffff] }, p); break
    }
  }
}

// ---------- Vòng nhặt đồ, vòng độ hiếm, nón đèn pin ----------
export function makeGrabRing(): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.74, 40, 1, Math.PI / 2, Math.PI * 2), new THREE.MeshBasicMaterial({ color: 0x3fd1ff, transparent: true, depthWrite: false, side: THREE.DoubleSide }))
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.03
  return m
}
/** progress 0..1 */
export function setGrabProgress(ring: THREE.Mesh, progress: number, blocked = false) {
  ring.geometry.dispose()
  ring.geometry = new THREE.RingGeometry(0.62, 0.74, 40, 1, Math.PI / 2, Math.max(0.001, progress) * Math.PI * 2)
  ;(ring.material as THREE.MeshBasicMaterial).color.setHex(blocked ? 0xe5483b : 0x3fd1ff)
}
export function makeRarityRing(color: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.52, 32), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false }))
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.02
  return m
}
export function makeLightCone(length = 8, angleDeg = 45, color = 0xffb35a): THREE.Mesh {
  const r = Math.tan(THREE.MathUtils.degToRad(angleDeg / 2)) * length
  const g = new THREE.ConeGeometry(r, length, 24, 1, true)
  g.translate(0, -length / 2, 0)
  g.rotateX(-Math.PI / 2)
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }))
  return m
}
/** Vệt sáng trên sàn của nón đèn pin (để người chơi thấy rõ vùng nhìn từ trên xuống) */
export function makeVisionFloor(length = 8, angleDeg = 45, color = 0xffb35a): THREE.Mesh {
  const g = new THREE.CircleGeometry(length, 24, -THREE.MathUtils.degToRad(angleDeg / 2) + Math.PI / 2, THREE.MathUtils.degToRad(angleDeg))
  g.rotateX(-Math.PI / 2)
  // Mờ dần ra xa (texture tròn mềm, tâm ở gốc hình quạt)
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, map: TEX.soft, transparent: true, opacity: 0.55, depthWrite: false }))
  m.position.y = 0.03
  return m
}
