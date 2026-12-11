// Phần "chất" chung của hình: cài renderer, bầu trời đêm sáng màu (gradient, sao, trăng, mây khối), chữ nổi trên đầu.
import * as THREE from 'three'
import { B, bake, meshes, PAT, pat } from './build'

/** Cài renderer giống nhau ở mọi nơi (game, gallery, icon). */
export function setupRenderer(r: THREE.WebGLRenderer, shadows = true) {
  r.outputColorSpace = THREE.SRGBColorSpace
  r.toneMapping = THREE.NeutralToneMapping
  r.toneMappingExposure = 1.08
  r.shadowMap.enabled = shadows
  r.shadowMap.type = THREE.PCFSoftShadowMap
}

export interface SkyColors { top: number; mid: number; horizon: number; stars: number }
export const SKY: Record<string, SkyColors> = {
  dusk: { top: 0x2f3a8f, mid: 0x7b6fd6, horizon: 0xffb4c8, stars: 0.9 },
  space: { top: 0x1a1450, mid: 0x5a3fb0, horizon: 0xd07ad8, stars: 1 },
  desert: { top: 0x33407f, mid: 0x9a72c8, horizon: 0xffc49a, stars: 0.8 },
}

/** Vòm trời: gradient 3 màu, sao lấp lánh, trăng tròn. Không bị sương mù che. */
export function makeSky(c: SkyColors = SKY.dusk): THREE.Mesh {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(c.top) }, mid: { value: new THREE.Color(c.mid) }, hor: { value: new THREE.Color(c.horizon) }, stars: { value: c.stars }, moon: { value: new THREE.Vector3(-0.45, 0.55, -0.7).normalize() } },
    vertexShader: /* glsl */ `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 top, mid, hor, moon; uniform float stars; varying vec3 vD;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      void main(){
        float y = vD.y;
        vec3 c = y > 0.18 ? mix(mid, top, smoothstep(0.18, 0.75, y)) : mix(hor, mid, smoothstep(-0.05, 0.18, y));
        vec3 g = floor(vD * 140.); float s = h(g);
        float star = step(0.9965, s) * smoothstep(0.08, 0.35, y) * stars;
        c += vec3(1., 0.95, 0.9) * star * (0.6 + 0.4 * h(g + 1.));
        float md = dot(vD, moon);
        c = mix(c, vec3(1., 0.98, 0.9), smoothstep(0.9965, 0.9975, md));
        c += vec3(0.35, 0.3, 0.45) * pow(max(md, 0.), 60.) * 0.5;
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  })
  const m = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), mat)
  m.renderOrder = -10
  m.frustumCulled = false
  return m
}

/** Bầu trời + mây đi theo camera (luôn nằm trong tầm nhìn xa của camera, không bị cắt). */
export function addSky(scene: THREE.Scene, c: SkyColors = SKY.dusk) {
  const g = new THREE.Group()
  g.add(makeSky(c), makeClouds())
  scene.add(g)
  scene.onBeforeRender = (_r, _s, cam) => { g.position.copy(cam.position); g.updateMatrixWorld(true) }
  return g
}

/** Mây khối trôi xa xa, màu trắng ngả tím ở đáy. */
export function makeClouds(n = 9, seed = 3): THREE.Group {
  const g = new THREE.Group()
  let r = seed
  const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647)
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false })
  for (let i = 0; i < n; i++) {
    const parts = []
    const k = 4 + Math.floor(rnd() * 3)
    for (let j = 0; j < k; j++) {
      const w = 5 + rnd() * 5, hh = 3 + rnd() * 3.5, d = 5 + rnd() * 4
      const cx = (j - k / 2) * 4 + rnd() * 2
      parts.push({ ...B(w, hh, d, cx, hh / 2 + (j % 2) * 1.2, (rnd() - 0.5) * 3, 0xffffff), bv: 1.2 })
    }
    parts.push({ ...B(k * 4 + 2, 2, 6, -1, 1, 0, 0xffffff), bv: 0.9 })
    const geo = bake(parts).geos[0]!
    // tô đáy mây ngả tím hồng
    const pos = geo.getAttribute('position'), col = geo.getAttribute('color')
    for (let v = 0; v < pos.count; v++) { const t = Math.min(1, pos.getY(v) / 5); col.setXYZ(v, 0.82 + 0.18 * t, 0.78 + 0.22 * t, 0.95 + 0.05 * t) }
    const m = new THREE.Mesh(geo, mat)
    const a = rnd() * Math.PI * 2, d = 62 + rnd() * 16
    m.scale.setScalar(0.55)
    m.position.set(Math.cos(a) * d, 16 + rnd() * 18, Math.sin(a) * d)
    m.lookAt(0, m.position.y, 0)
    g.add(m)
  }
  return g
}

// ---------------- Chữ nổi (nhãn trên đầu, nhãn đồ vật) ----------------
export interface LabelLine { text: string; color: string; size: number }
const fontReady = typeof document !== 'undefined' ? document.fonts.load('64px "Lilita One"').catch(() => undefined) : Promise.resolve()

function drawLabel(cv: HTMLCanvasElement, lines: LabelLine[]) {
  const x = cv.getContext('2d')!
  x.clearRect(0, 0, cv.width, cv.height)
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'
  const total = lines.reduce((a, l) => a + l.size * 1.1, 0)
  let y = (cv.height - total) / 2
  for (const l of lines) {
    y += l.size * 0.55
    x.font = `${l.size}px "Lilita One", "Arial Black", sans-serif`
    x.lineWidth = l.size * 0.22; x.strokeStyle = '#1a1f3d'
    x.strokeText(l.text, cv.width / 2, y)
    x.fillStyle = l.color
    x.fillText(l.text, cv.width / 2, y)
    y += l.size * 0.55
  }
}

/** Nhãn chữ luôn quay về camera. height: chiều cao nhãn trong thế giới (m). */
export function makeLabel(lines: LabelLine[], height = 0.8): THREE.Sprite {
  const cv = document.createElement('canvas')
  cv.width = 512; cv.height = 256
  drawLabel(cv, lines)
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  fontReady.then(() => { drawLabel(cv, lines); tex.needsUpdate = true })
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }))
  sp.scale.set(height * 2, height, 1)
  sp.renderOrder = 5
  return sp
}

// ---------------- Biển hiệu (bảng gỗ/kim loại có chữ) ----------------
export interface SignOpts { w: number; h: number; bg: number; border: number; fg?: string; sub?: string; size?: number; icon?: (x: CanvasRenderingContext2D, w: number, h: number) => void }
function drawSign(cv: HTMLCanvasElement, text: string, o: SignOpts) {
  const x = cv.getContext('2d')!
  const W = cv.width, H = cv.height
  x.clearRect(0, 0, W, H)
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'
  if (o.icon) o.icon(x, W, H)
  const size = (o.size ?? 0.62) * H * (o.sub ? 0.78 : 1)
  x.font = `${size}px "Lilita One", "Arial Black", sans-serif`
  let fs = size
  while (x.measureText(text).width > W * 0.9 && fs > 10) { fs *= 0.92; x.font = `${fs}px "Lilita One", "Arial Black", sans-serif` }
  const y = o.sub ? H * 0.42 : H * 0.53
  x.lineWidth = fs * 0.18; x.strokeStyle = '#1a1f3d'; x.strokeText(text, W / 2, y)
  x.fillStyle = o.fg ?? '#ffffff'; x.fillText(text, W / 2, y)
  if (o.sub) { const ss = H * 0.2; x.font = `${ss}px "Lilita One", sans-serif`; x.lineWidth = ss * 0.2; x.strokeText(o.sub, W / 2, H * 0.78); x.fillStyle = '#ffe58a'; x.fillText(o.sub, W / 2, H * 0.78) }
}
/** Biển hiệu: khung vát cạnh + mặt chữ. Gốc tọa độ ở đáy giữa, mặt chữ hướng +z. */
export function makeSign(text: string, o: SignOpts): THREE.Group {
  const g = new THREE.Group()
  const frame = meshes(bake(pat(PAT.planks, [B(o.w + 0.24, o.h + 0.24, 0.16, 0, (o.h + 0.24) / 2, 0, o.border, undefined, undefined), B(o.w, o.h, 0.04, 0, (o.h + 0.24) / 2, 0.08, o.bg)]), false))
  g.add(frame)
  const cv = document.createElement('canvas')
  cv.width = 1024; cv.height = Math.round((1024 * o.h) / o.w)
  drawSign(cv, text, o)
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  fontReady.then(() => { drawSign(cv, text, o); tex.needsUpdate = true })
  const face = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }))
  face.position.set(0, (o.h + 0.24) / 2, 0.105)
  g.add(face)
  return g
}

/** Băng rôn treo dọc có hình vẽ. */
export function makeBanner(color: string, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void, w = 1.2, h = 2.6): THREE.Group {
  const g = new THREE.Group()
  const cv = document.createElement('canvas')
  cv.width = 256; cv.height = Math.round((256 * h) / w)
  const x = cv.getContext('2d')!
  const W = cv.width, H = cv.height
  x.fillStyle = color
  x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(W / 2, H - W * 0.3); x.lineTo(0, H); x.closePath(); x.fill()
  x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(0, 0, W, H * 0.04)
  x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(W * 0.08, 0, W * 0.04, H - W * 0.2); x.fillRect(W * 0.88, 0, W * 0.04, H - W * 0.2)
  draw(x, W, H)
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, alphaTest: 0.5 }))
  cloth.position.y = -h / 2
  g.add(cloth)
  g.add(meshes(bake([B(w + 0.2, 0.08, 0.08, 0, 0.02, 0, 0xc98a12)], false)))
  return g
}
