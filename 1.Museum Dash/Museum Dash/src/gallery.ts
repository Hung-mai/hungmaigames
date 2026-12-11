// Trang xem toàn bộ asset: nhân vật, đồ vật, bảo tàng, đồ trang trí, hiệu ứng, icon, 15 màn hình UI, ảnh bìa.
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import { h, img, fit, slot } from './ui/kit'
import './gallery.css'
import { G, type GlyphName } from './ui/glyphs'
import { SCREENS, charIcon, type ScreenArt } from './ui/screens'
import { model } from './art/build'
import { ITEMS } from './art/items'
import { PROPS } from './art/props'
import { makeHuman, animate, makeDog, animateDog, makeStack, wobble, OUTFITS, PLAYER_OUTFITS, GUARD_OUTFITS, POSES, type Pose, type Rig } from './art/characters'
import { lights, hideoutRoom } from './art/scenes'
import { museumLevel, countMeshes, type LevelCam } from './art/level'
import { FxSystem, FX_KINDS, makeGrabRing, setGrabProgress, makeRarityRing, makeLightCone, makeVisionFloor } from './art/vfx'
import { icon, canvasBlob } from './art/icons'
import { setupRenderer } from './art/look'
import { RARITY, MUSEUM, type Rarity } from './art/style'

// ---------------------------------------------------------------- Khung trang
const app = document.getElementById('app')!
const nav = h('nav')
const header = h('header', '', h('div', 'brand', 'Museum Dash · Assets'), nav)
const view = h('div', 'view')
const side = h('aside', 'side')
const page = h('div', 'page')
const info = h('div', 'info')
const main = h('main', '', view, side, page)
app.append(header, main)
view.append(info)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
setupRenderer(renderer)
view.append(renderer.domElement)
const labels = new CSS2DRenderer()
labels.domElement.className = 'labels'
view.append(labels.domElement)

interface Tab { scene?: THREE.Scene; camera?: THREE.PerspectiveCamera; controls?: OrbitControls; update?: (t: number, dt: number) => void; aspect?: number; html?: boolean; split?: boolean; dispose?: () => void }
let cur: Tab = {}
const clock = new THREE.Clock()
let time = 0

function resize() {
  const W = view.clientWidth, H = view.clientHeight
  let w = W, hh = H
  if (cur.aspect) { if (W / H > cur.aspect) w = Math.round(H * cur.aspect); else hh = Math.round(W / cur.aspect) }
  renderer.setSize(w, hh)
  const c = renderer.domElement
  c.style.left = (W - w) / 2 + 'px'; c.style.top = (H - hh) / 2 + 'px'
  labels.setSize(W, H)
  if (cur.camera) { cur.camera.aspect = w / hh; cur.camera.updateProjectionMatrix() }
}
new ResizeObserver(resize).observe(view)

function loop() {
  requestAnimationFrame(loop)
  const dt = Math.min(clock.getDelta(), 0.05)
  time += dt
  if (cur.html || !cur.scene || !cur.camera) return
  cur.controls?.update()
  cur.update?.(time, dt)
  renderer.render(cur.scene, cur.camera)
  labels.render(cur.scene, cur.camera)
}

function camera(fov: number, pos: [number, number, number], target: [number, number, number]) {
  const c = new THREE.PerspectiveCamera(fov, 1, 0.1, 200)
  c.position.set(...pos)
  const ctl = new OrbitControls(c, renderer.domElement)
  ctl.target.set(...target)
  ctl.enableDamping = true
  ctl.update()
  return { camera: c, controls: ctl }
}
function baseScene(museum = 1, floorR = 9) {
  const scene = new THREE.Scene()
  lights(scene, museum, 10)
  const g = new THREE.Mesh(new THREE.CylinderGeometry(floorR, floorR, 0.2, 48), new THREE.MeshLambertMaterial({ color: MUSEUM[museum].floor2 }))
  g.position.y = -0.1
  g.receiveShadow = true
  scene.add(g)
  // bãi cỏ rộng phía sau để không lộ nửa dưới bầu trời
  const grass = new THREE.Mesh(new THREE.CircleGeometry(80, 48), new THREE.MeshLambertMaterial({ color: 0x6cc35e }))
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.21; grass.receiveShadow = true
  scene.add(grass)
  return scene
}
function label(text: string, sub?: string): CSS2DObject {
  const e = h('div', 'lbl', text)
  if (sub) e.append(h('small', '', sub))
  return new CSS2DObject(e)
}
function gbtn(text: string, on = false, onclick?: () => void): HTMLElement {
  const b = h('button', 'gbtn' + (on ? ' on' : ''), text)
  if (onclick) b.onclick = onclick
  return b
}
function radio(container: HTMLElement, b: HTMLElement) { container.querySelectorAll('.gbtn').forEach((x) => x.classList.remove('on')); b.classList.add('on') }
function tris(o: THREE.Object3D) { let n = 0; o.traverse((m) => { if ((m as THREE.Mesh).isMesh) n += ((m as THREE.Mesh).geometry.getAttribute('position').count / 3) | 0 }); return n }
async function save(name: string, blob: Blob) {
  const r = await fetch(`./__save?name=${encodeURIComponent(name)}`, { method: 'POST', body: blob })
  if (!r.ok) throw new Error('save failed ' + r.status)
}

// ---------------------------------------------------------------- Nhân vật
function tabCharacters(): Tab {
  const scene = baseScene(1, 13)
  const { camera: c, controls } = camera(38, [0, 5, 14], [0, 1.4, 0])
  const rigs: { r: Rig; stack?: THREE.Group }[] = []
  PLAYER_OUTFITS.forEach((id, i) => {
    const r = makeHuman(OUTFITS[id])
    r.root.position.set((i - 2.5) * 1.8, 0, 2)
    const st = makeStack(['m1_05', 'm1_04', 'm1_07', 'm1_09'], i + 1)
    r.carry.add(st)
    const l = label(OUTFITS[id].name, id); l.position.set(0, -0.35, 0.8); r.root.add(l)
    scene.add(r.root); rigs.push({ r, stack: st })
  })
  GUARD_OUTFITS.forEach((id, i) => {
    const r = makeHuman(OUTFITS[id])
    r.root.position.set((i - 3) * 1.8, 0, -1.8)
    const l = label(OUTFITS[id].name, id); l.position.set(0, -0.35, 0.8); r.root.add(l)
    scene.add(r.root); rigs.push({ r })
  })
  const dog = makeDog()
  dog.root.position.set(7.2, 0, -1.8)
  const dl = label('Guard Dog', 'dog'); dl.position.set(0, -0.35, 0.8); dog.root.add(dl)
  scene.add(dog.root)
  let pose: Pose = 'idle'
  const poses = h('div', 'wrap')
  for (const p of POSES) { const b = gbtn(p, p === pose, () => { pose = p; radio(poses, b) }); poses.append(b) }
  side.replaceChildren(h('h3', '', 'Pose'), poses, h('div', 'note', 'Player: arms up holding the stack overhead in carry/carryRun. 6 player outfits (front), 7 guard types and the dog (back). Drag to orbit, scroll to zoom.'))
  info.innerHTML = `<b>Characters</b><br>${PLAYER_OUTFITS.length} outfits · ${GUARD_OUTFITS.length} guards · 1 dog<br>~${tris(rigs[0].r.root)} triangles each`
  return {
    scene, camera: c, controls,
    update(t) {
      for (const { r, stack } of rigs) {
        const isPlayer = !!stack
        const p: Pose = !isPlayer && (pose === 'carry' || pose === 'carryRun') ? (pose === 'carry' ? 'walk' : 'run') : pose
        animate(r, p, t)
        if (stack) { stack.visible = pose === 'carry' || pose === 'carryRun'; wobble(stack, t, pose === 'carryRun' ? 1.4 : 0.6) }
      }
      animateDog(dog, pose === 'run' || pose === 'carryRun' ? 'run' : pose === 'sneak' ? 'sniff' : 'idle', t)
    },
  }
}

// ---------------------------------------------------------------- Đồ vật và đồ trang trí (dùng chung)
function tabCatalog(kind: 'items' | 'props'): Tab {
  const scene = baseScene(1, 6)
  const { camera: c, controls } = camera(36, [3.2, 2.6, 4.6], [0, 0.9, 0])
  const holder = new THREE.Group()
  scene.add(holder)
  const player = makeHuman(OUTFITS.thief_classic)
  player.root.position.set(-2.4, 0, -1.4)
  player.root.rotation.y = 0.6
  if (kind === 'items') scene.add(player.root)
  let stack: THREE.Group | null = null
  const recent: string[] = []
  let spin = true
  const select = (id: string) => {
    holder.clear()
    let top = 0
    if (kind === 'items') {
      const meta = ITEMS.find((x) => x.id === id)!
      const m = meta.museum || 3
      holder.add(model(`pedestal_${m}`))
      const ring = makeRarityRing(RARITY[meta.rarity].color)
      ring.scale.setScalar(1.6); ring.position.y = 0.95; holder.add(ring)
      top = 0.94
      recent.unshift(id); if (recent.length > 5) recent.pop()
      if (stack) player.carry.remove(stack)
      stack = makeStack([...recent].reverse(), 3)
      player.carry.add(stack)
    }
    const o = model(id)
    o.position.y = top
    holder.add(o)
    const sz = o.userData.size as THREE.Vector3
    const hgt = top + sz.y, d = Math.max(2.4, hgt * 1.9, Math.max(sz.x, sz.z) * 2.2)
    controls.target.set(0, hgt * 0.55, 0)
    c.position.set(d * 0.7, hgt * 0.55 + d * 0.42, d * 1.05)
    const meta = kind === 'items' ? ITEMS.find((x) => x.id === id)! : null
    const pm = kind === 'props' ? PROPS.find((x) => x.id === id)! : null
    info.innerHTML = meta
      ? `<b>${meta.name}</b> <span style="color:${RARITY[meta.rarity].css}">● ${RARITY[meta.rarity].name}</span><br>${id} · ${meta.museum ? MUSEUM[meta.museum].name : 'Winter Heist event'}<br>${sz.x.toFixed(2)} × ${sz.y.toFixed(2)} × ${sz.z.toFixed(2)} m · ${tris(o)} tris<br><span style="opacity:.7">Player on the left carries your last 5 picks</span>`
      : `<b>${pm!.name}</b><br>${id} · ${pm!.group}<br>${sz.x.toFixed(2)} × ${sz.y.toFixed(2)} × ${sz.z.toFixed(2)} m · ${tris(o)} tris`
    side.querySelectorAll('.cell').forEach((x) => x.classList.toggle('on', (x as HTMLElement).dataset.id === id))
  }
  const cell = (id: string, name: string, color?: string) => {
    const e = h('div', 'cell', img(icon(id, { size: 152 })), h('div', '', name), h('div', 'id', id))
    e.dataset.id = id
    if (color) e.style.borderColor = color
    e.onclick = () => select(id)
    return e
  }
  const ctrl = h('div', 'wrap', gbtn('Turntable', true, function (this: HTMLElement) { spin = !spin; this.classList.toggle('on', spin) }))
  side.replaceChildren(ctrl)
  if (kind === 'items') {
    const groups: [string, (m: number) => boolean][] = [...[1, 2, 3, 4, 5].map((m) => [MUSEUM[m].name, (x: number) => x === m] as [string, (m: number) => boolean]), ['Winter Heist event', (x: number) => x === 0]]
    for (const [title, f] of groups) {
      side.append(h('h3', '', title))
      const g = h('div', 'grid')
      for (const it of ITEMS.filter((x) => f(x.museum))) g.append(cell(it.id, it.name, RARITY[it.rarity].css))
      side.append(g)
    }
  } else {
    const groups = [...new Set(PROPS.map((p) => p.group))]
    for (const gname of groups) {
      side.append(h('h3', '', gname))
      const g = h('div', 'grid')
      for (const p of PROPS.filter((x) => x.group === gname)) g.append(cell(p.id, p.name))
      side.append(g)
    }
  }
  select(kind === 'items' ? 'm1_12' : 'sec_trex')
  return {
    scene, camera: c, controls,
    update(t, dt) {
      if (spin) holder.rotation.y += dt * 0.6
      animate(player, 'carry', t)
      if (stack) wobble(stack, t, 0.6)
    },
  }
}

// ---------------------------------------------------------------- Bảo tàng
/** Ánh sáng cho màn chơi dài 60 m: bóng đổ phủ cả màn. */
function levelLights(scene: THREE.Scene, m: number) {
  const { moon, warm } = lights(scene, m, 34)
  moon.position.set(-10, 30, 6); moon.target.position.set(0, 0, -16); scene.add(moon.target)
  warm.intensity = 0
}
function tabMuseums(): Tab {
  const tab: Tab = { aspect: 16 / 9 }
  const bar = h('div', 'wrap'), cams = h('div', 'wrap')
  let lv: ReturnType<typeof museumLevel> | null = null
  let camKind: LevelCam | 'O2' = 'G'
  const c = new THREE.PerspectiveCamera(55, 16 / 9, 0.1, 200)
  const controls = new OrbitControls(c, renderer.domElement)
  controls.enableDamping = true
  tab.camera = c
  tab.dispose = () => controls.dispose()
  const setCam = (k: LevelCam) => {
    camKind = k
    if (!lv) return
    if (k === 'O') { lv.setCamera(c, 'O'); controls.target.set(0, 0, -16); controls.enabled = true; controls.update(); tab.controls = controls; return }
    controls.enabled = false; tab.controls = undefined
    lv.setCamera(c, k)
  }
  const load = (m: number) => {
    const scene = new THREE.Scene()
    tab.scene = scene
    if (m === 0) {
      lv = null
      lights(scene, 3, 14)
      const live = hideoutRoom(); scene.add(live.group)
      c.fov = 40; c.position.set(0, 6.2, 10.5); c.lookAt(0, 1.3, -1); c.updateProjectionMatrix()
      controls.target.set(0, 1.3, -1); controls.enabled = true; controls.update(); tab.controls = controls
      tab.update = live.update
      info.innerHTML = '<b>Hideout</b><br>Main screen background'
      return
    }
    levelLights(scene, m)
    lv = museumLevel(m)
    scene.add(lv.group)
    tab.update = lv.update
    setCam(camKind === 'O2' ? 'G' : camKind)
    info.innerHTML = `<b>${MUSEUM[m].name}</b> · GDD scale: dock → hall 20×18 m → corridor 12×16 m → vault 16×14 m · walls 7.8 m<br><span style="opacity:.7">${countMeshes(lv.group)} meshes (not merged yet)</span>`
  }
  const opts: [string, number][] = [...[1, 2, 3, 4, 5].map((m) => [`${m}. ${MUSEUM[m].name}`, m] as [string, number]), ['Hideout', 0]]
  for (const [t, m] of opts) { const b = gbtn(t, m === 1, () => { radio(bar, b); load(m) }); bar.append(b) }
  const camOpts: [string, LevelCam][] = [['Game camera (behind)', 'G'], ['High angle', 'B'], ['Front: parking lot', 'F'], ['Whole level (orbit)', 'O']]
  for (const [t, k] of camOpts) { const b = gbtn(t, k === 'G', () => { radio(cams, b); setCam(k) }); cams.append(b) }
  side.replaceChildren(h('h3', '', 'Museum'), bar, h('h3', '', 'Camera'), cams, h('div', 'note', 'Every museum uses the same 3-zone layout from the GDD, built from its own module kit: floor, 3-row walls with wainscot and windows, cornice, columns, arches with zone signs, glass roof, spotlights, banners, pedestals, cases, plants, benches. Floor loot sits on rarity pads with floating labels.'))
  load(1)
  return tab
}

// ---------------------------------------------------------------- Hiệu ứng
function tabVfx(): Tab {
  const scene = baseScene(1, 8)
  const { camera: c, controls } = camera(40, [0, 7, 10], [0, 1, 0])
  const fx = new FxSystem()
  scene.add(fx.group)
  const player = makeHuman(OUTFITS.thief_classic)
  const st = makeStack(['m1_05', 'm1_04', 'm1_09'], 2)
  player.carry.add(st)
  scene.add(player.root)
  const guard = makeHuman(OUTFITS.guard_flash)
  guard.root.position.set(4, 0, -2.5); guard.root.rotation.y = -0.9
  guard.root.add(makeVisionFloor(6, 50))
  const lc = makeLightCone(6, 40); lc.position.set(-0.51, 1.0, 0.5); guard.root.add(lc)
  scene.add(guard.root)
  const rar: Rarity[] = ['C', 'U', 'R', 'E', 'L', 'M']
  const sample = ['m1_01', 'm1_04', 'm1_07', 'm1_09', 'm1_11', 'm1_12']
  rar.forEach((r, i) => {
    const x = (i - 2.5) * 1.5
    const ring = makeRarityRing(RARITY[r].color); ring.position.set(x, 0.02, 3); ring.scale.setScalar(1.6); scene.add(ring)
    const m = model(sample[i]); m.position.set(x, 0, 3); const sz = m.userData.size as THREE.Vector3; m.scale.setScalar(Math.min(1, 0.9 / Math.max(sz.x, sz.y, sz.z))); scene.add(m)
  })
  const grab = makeGrabRing(); grab.position.set(-4, 0, 0.5); scene.add(grab)
  const gi = model('m1_08'); gi.position.set(-4, 0, 0.5); scene.add(gi)
  const sleeper = makeHuman(OUTFITS.guard_sleepy); sleeper.root.position.set(-4, 0, -2.5); scene.add(sleeper.root)
  let auto = true, k = 0, acc = 0, zt = 0
  const fire = (kind: (typeof FX_KINDS)[number]) => {
    const p = player.root.position.clone()
    const col = kind === 'legendary' ? RARITY.L.color : kind === 'break' ? 0x3fa9ff : 0xffc93c
    fx.burst(kind, kind === 'sparkle' || kind === 'legendary' ? p.clone().setY(0.4) : p, col)
    info.innerHTML = `<b>VFX</b><br>${kind}`
  }
  const btns = h('div', 'wrap')
  for (const kd of FX_KINDS) btns.append(gbtn(kd, false, () => { auto = false; autoB.classList.remove('on'); fire(kd) }))
  const autoB = gbtn('Auto cycle', true, () => { auto = !auto; autoB.classList.toggle('on', auto) })
  side.replaceChildren(h('h3', '', 'Effects'), btns, autoB, h('div', 'note', 'Particles use one draw call per texture. Also shown: grab progress ring (left), rarity rings C→M (front), guard flashlight cone with floor vision area, sleeping guard with Zzz.'))
  return {
    scene, camera: c, controls,
    update(t, dt) {
      fx.setViewport(renderer.domElement.height / renderer.getPixelRatio(), c)
      animate(player, 'carry', t); wobble(st, t, 0.8)
      animate(guard, 'idle', t); animate(sleeper, 'sleep', t)
      setGrabProgress(grab, (t * 0.5) % 1, ((t * 0.5) | 0) % 3 === 2)
      zt += dt; if (zt > 1.5) { zt = 0; fx.burst('zzz', sleeper.root.position) }
      if (auto) { acc += dt; if (acc > 1.6) { acc = 0; fire(FX_KINDS[k++ % FX_KINDS.length]) } }
      fx.update(dt)
    },
  }
}

// ---------------------------------------------------------------- Ảnh chụp cảnh (nền UI, ảnh bìa)
let snapR: THREE.WebGLRenderer | null = null
function snap(scene: THREE.Scene, cam: THREE.PerspectiveCamera, w: number, hh: number): HTMLCanvasElement {
  if (!snapR) {
    snapR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
    setupRenderer(snapR)
    snapR.setPixelRatio(1)
  }
  snapR.setSize(w, hh, false)
  snapR.setClearColor(0x000000, 0)
  cam.aspect = w / hh
  cam.updateProjectionMatrix()
  scene.updateMatrixWorld(true)
  snapR.render(scene, cam)
  return snapR.domElement
}
let screenArt: ScreenArt | null = null
function buildScreenArt(): ScreenArt {
  if (screenArt) return screenArt
  // Phòng Dino Hall nhìn từ camera trong game
  const sc = new THREE.Scene()
  levelLights(sc, 1)
  const live = museumLevel(1)
  sc.add(live.group)
  live.update(0.45, 0.016)
  const mk = live.marks!
  const ring = makeGrabRing(); setGrabProgress(ring, 0.62); ring.position.copy(mk.item.position).setY(0.13); sc.add(ring)
  if (mk.item.userData.label) mk.item.userData.label.visible = false // thẻ nhặt đồ thay nhãn nổi
  mk.you.visible = false // HUD đã có thanh chồng đồ trên đầu
  // Camera trong game: sau lưng, hướng cố định
  const cam = new THREE.PerspectiveCamera(55, 16 / 9, 0.1, 200)
  live.setCamera(cam, 'G')
  const bg = snap(sc, cam, 1280, 720).toDataURL('image/jpeg', 0.88)
  const proj = (v: THREE.Vector3): [number, number] => { const p = v.clone().project(cam); return [Math.round((p.x + 1) * 640), Math.round((1 - p.y) * 360)] }
  const sb = new THREE.Box3().setFromObject(mk.stack)
  const head = proj(new THREE.Vector3((sb.min.x + sb.max.x) / 2, sb.max.y + 0.1, (sb.min.z + sb.max.z) / 2))
  const item = proj(mk.item.position.clone().setY(0.5))
  const van = proj(mk.van.position)
  // Hang ổ
  const sh = new THREE.Scene()
  lights(sh, 3, 14)
  const hl = hideoutRoom(); sh.add(hl.group); hl.update(0.5, 0.016)
  const hc = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 100)
  hc.position.set(0, 6.2, 10.5); hc.lookAt(0, 1.3, -1)
  const hbg = snap(sh, hc, 1280, 720).toDataURL('image/jpeg', 0.88)
  // Bị tóm: bảo vệ túm kẻ trộm, nền trong suốt
  const sbz = new THREE.Scene()
  lights(sbz, 1, 6, false)
  sbz.background = null; sbz.fog = null
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.16, 40), new THREE.MeshLambertMaterial({ color: MUSEUM[1].floor }))
  disc.position.y = -0.08; disc.receiveShadow = true; sbz.add(disc)
  const thief = makeHuman(OUTFITS.thief_classic); animate(thief, 'busted', 0.3); thief.root.position.set(-0.45, 0, 0.2); thief.root.rotation.y = 0.5; sbz.add(thief.root)
  const cap = makeHuman(OUTFITS.guard_captain); animate(cap, 'grab', 0.3); cap.root.position.set(0.75, 0, -0.1); cap.root.rotation.y = -1.3; sbz.add(cap.root)
  const bc = new THREE.PerspectiveCamera(34, 4 / 3, 0.1, 50)
  bc.position.set(0.3, 2.4, 6.0); bc.lookAt(0.1, 1.2, 0)
  const busted = snap(sbz, bc, 800, 600).toDataURL('image/png')
  screenArt = { museumBg: bg, hideoutBg: hbg, bustedImg: busted, anchors: { head, item, van } }
  return screenArt
}

// ---------------------------------------------------------------- Icon
function tabIcons(): Tab {
  page.className = 'page on'
  page.replaceChildren()
  const sec = (title: string, ...kids: HTMLElement[]) => page.append(h('h3', '', title), h('div', 'tiles', ...kids))
  const tile = (el: HTMLElement, name: string) => h('div', 'tile', el, h('div', '', name))
  sec('UI glyphs (SVG)', ...Object.keys(G).map((k) => { const t = h('div', 'glyph-tile'); t.innerHTML = G[k as GlyphName]; return tile(t, k) }))
  for (const m of [1, 2, 3, 4, 5, 0]) sec(m ? `Items · ${MUSEUM[m].name}` : 'Items · Winter Heist', ...ITEMS.filter((x) => x.museum === m).map((x) => tile(slot(icon(x.id), { rarity: x.rarity }), x.name)))
  for (const g of ['Gadgets', 'Upgrades', 'Pickups', 'Vehicles']) sec(g, ...PROPS.filter((p) => p.group === g).map((p) => tile(slot(icon(p.id), { rarity: g === 'Gadgets' ? 'R' : g === 'Upgrades' ? 'U' : 'L' }), p.name)))
  sec('Characters', ...[...PLAYER_OUTFITS, ...GUARD_OUTFITS].map((id) => tile(slot(charIcon(id, 'idle', 200, 0), { size: 92 }), OUTFITS[id].name)))
  const status = h('span', 'note', '')
  const exp = gbtn('Export all icons → art/icons (256 px PNG)', false, async () => {
    const list: [string, () => string][] = [
      ...ITEMS.map((x) => [x.id, () => icon(x.id, { size: 256 })] as [string, () => string]),
      ...PROPS.filter((p) => ['Gadgets', 'Upgrades', 'Pickups', 'Vehicles'].includes(p.group)).map((p) => [p.id, () => icon(p.id, { size: 256 })] as [string, () => string]),
      ...[...PLAYER_OUTFITS, ...GUARD_OUTFITS].map((id) => [id, () => charIcon(id, 'idle', 256, 0)] as [string, () => string]),
    ]
    let n = 0
    for (const [id, f] of list) { await save(`icons/${id}.png`, await (await fetch(f())).blob()); status.textContent = ` saved ${++n}/${list.length}` }
  })
  page.prepend(h('div', 'wrap', exp, status))
  return { html: true }
}

// ---------------------------------------------------------------- 15 màn hình UI
function tabUI(): Tab {
  page.className = 'page split on'
  const list = h('div', 'ui-list')
  const host = h('div', 'ui-host')
  page.replaceChildren(list, host)
  const art = buildScreenArt()
  let idx = 0, touch = true, stopFit: (() => void) | null = null
  const show = (i: number) => {
    idx = (i + SCREENS.length) % SCREENS.length
    stopFit?.()
    const el = SCREENS[idx].make(art, { touch })
    host.replaceChildren(el)
    stopFit = fit(el, host)
    list.querySelectorAll('.gbtn[data-i]').forEach((b) => b.classList.toggle('on', Number((b as HTMLElement).dataset.i) === idx))
  }
  list.append(h('h3', '', 'Screens'))
  SCREENS.forEach((s, i) => { const b = gbtn(s.name, i === 0, () => show(i)); b.dataset.i = String(i); list.append(b) })
  const tb = gbtn('HUD: touch', true, () => { touch = !touch; tb.textContent = touch ? 'HUD: touch' : 'HUD: keyboard'; show(idx) })
  list.append(h('h3', '', 'Options'), tb, h('div', 'note', '1280×720 design frame, scales to any 16:9 screen. ←/→ to switch screens. Sample state: Night 8, Dino Hall.'))
  const key = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') show(idx + 1); if (e.key === 'ArrowLeft') show(idx - 1) }
  addEventListener('keydown', key)
  show(0)
  return { html: true, dispose: () => { removeEventListener('keydown', key); stopFit?.() } }
}

// ---------------------------------------------------------------- Ảnh bìa
const COVER_SIZES: [number, number][] = [[1920, 1080], [800, 1200], [800, 800]]
// Kẻ trộm ở (0.2, 0, -1.6), đỉnh chồng đồ cao khoảng 7 m. Camera gần ngang tầm, đẩy kẻ trộm lên trên logo.
function coverCamera(cam: THREE.PerspectiveCamera, aspect: number) {
  if (aspect > 1.2) { cam.fov = 50; cam.position.set(2.3, 3.4, 7.2); cam.lookAt(1.6, 3.2, -3) }
  else if (aspect < 0.9) { cam.fov = 64; cam.position.set(0.6, 2.5, 7.6); cam.lookAt(0.3, 2.5, -3) }
  else { cam.fov = 60; cam.position.set(0.8, 2.2, 8.6); cam.lookAt(0.4, 2.2, -3) }
  cam.aspect = aspect
  cam.updateProjectionMatrix()
}
function drawLogo(x: CanvasRenderingContext2D, w: number, hh: number) {
  // Ngang: góc trên phải. Dọc và vuông: dưới cùng, để chồng đồ cao ở giữa không bị che
  const land = w / hh > 1.2
  const size = land ? hh * 0.15 : w * (w === hh ? 0.12 : 0.16)
  x.save()
  x.translate(land ? w * 0.75 : w / 2, land ? hh * 0.2 : hh - size * 1.45)
  x.rotate(-0.06)
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'
  const line = (t: string, y: number, s: number) => {
    x.font = `${s}px "Lilita One"`
    x.fillStyle = 'rgba(0,0,0,.35)'; x.fillText(t, 0, y + s * 0.14)
    x.strokeStyle = '#1a1f3d'; x.lineWidth = s * 0.2; x.strokeText(t, 0, y + s * 0.07); x.strokeText(t, 0, y)
    const g = x.createLinearGradient(0, y - s / 2, 0, y + s / 2); g.addColorStop(0, '#fff0a0'); g.addColorStop(0.55, '#ffc93c'); g.addColorStop(1, '#f29a12')
    x.fillStyle = g; x.fillText(t, 0, y)
  }
  line('MUSEUM', -size * 0.5, size)
  line('DASH', size * 0.55, size * 1.3)
  x.restore()
}
function tabCover(): Tab {
  const scene = new THREE.Scene()
  levelLights(scene, 1)
  const live = museumLevel(1, true)
  scene.add(live.group)
  const cam = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 200)
  coverCamera(cam, 16 / 9)
  let pose = 0.35
  live.update(pose, 0)
  let logo = true
  const out = h('div', 'covers col')
  const status = h('div', 'note', '')
  const exportAll = async () => {
    await document.fonts.load('80px "Lilita One"')
    out.replaceChildren()
    for (const [w, hh] of COVER_SIZES) {
      const c2 = cam.clone()
      coverCamera(c2, w / hh)
      const cv = snap(scene, c2, w, hh)
      const o = document.createElement('canvas'); o.width = w; o.height = hh
      const x = o.getContext('2d')!
      x.drawImage(cv, 0, 0)
      if (logo) drawLogo(x, w, hh)
      const blob = await canvasBlob(o)
      try { await save(`covers/cover_${w}x${hh}.png`, blob); status.textContent = `Saved to art/covers/ (${w}×${hh})` } catch { status.textContent = 'Preview only: save needs the Vite dev server' }
      out.append(h('div', 'note', `${w} × ${hh}`), img(URL.createObjectURL(blob)))
    }
  }
  const lb = gbtn('Logo on', true, () => { logo = !logo; lb.classList.toggle('on', logo); lb.textContent = logo ? 'Logo on' : 'Logo off' })
  const poseB = gbtn('Next pose', false, () => { pose += 0.17; live.update(pose, 0) })
  side.replaceChildren(h('h3', '', 'Cover'), h('div', 'wrap', gbtn('Export 3 sizes', true, exportAll), lb, poseB), status, h('div', 'note', 'CrazyGames covers: 1920×1080 landscape, 800×1200 portrait, 800×800 square. Exports render the 3D scene at full size and draw the logo on top.'), out)
  info.innerHTML = '<b>Cover scene</b><br>Thief sprinting with a towering stack, two guards chasing.'
  return { scene, camera: cam, aspect: 16 / 9, update: (_t, dt) => live.fx.update(dt) }
}

// ---------------------------------------------------------------- Chuyển tab
const TABS: [string, () => Tab][] = [
  ['Characters', tabCharacters], ['Items', () => tabCatalog('items')], ['Museums', tabMuseums], ['Props', () => tabCatalog('props')],
  ['VFX', tabVfx], ['Icons', tabIcons], ['UI', tabUI], ['Cover', tabCover],
]
function open(i: number) {
  cur.dispose?.(); cur.controls?.dispose()
  labels.domElement.replaceChildren()
  page.className = 'page'
  info.innerHTML = ''
  nav.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === i))
  cur = TABS[i][1]()
  view.style.display = side.style.display = cur.html ? 'none' : ''
  history.replaceState(null, '', '#' + TABS[i][0].toLowerCase())
  resize()
}
// Kiểm tra: shot('ten') lưu khung 3D đang xem vào art/screens/ten.png ở độ phân giải thật.
Object.assign(window, {
  shot: async (name: string) => {
    if (!cur.scene || !cur.camera) return 'no 3D view'
    renderer.render(cur.scene, cur.camera)
    const blob = await new Promise<Blob>((r) => renderer.domElement.toBlob((b) => r(b!), 'image/png'))
    await save(`screens/${name}.png`, blob)
    return 'saved'
  },
})
TABS.forEach(([n], i) => { const b = h('button', '', n); b.onclick = () => open(i); nav.append(b) })
const start = Math.max(0, TABS.findIndex(([n]) => '#' + n.toLowerCase() === location.hash))
open(start)
loop()
