// Icon 2D: chụp mô hình 3D thành ảnh PNG trong suốt (cùng phong cách với game), có bộ nhớ đệm.
import * as THREE from 'three'
import { model } from './build'
import { setupRenderer } from './look'

let renderer: THREE.WebGLRenderer | null = null
const scene = new THREE.Scene()
const cam = new THREE.PerspectiveCamera(28, 1, 0.01, 100)
scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x6a5a8a, 2.2))
const key = new THREE.DirectionalLight(0xffffff, 2.2)
key.position.set(2, 4, 3)
scene.add(key)
const rim = new THREE.DirectionalLight(0x9fd0ff, 1.2)
rim.position.set(-3, 2, -2)
scene.add(rim)

const cache = new Map<string, string>()

function getRenderer(size: number) {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
    renderer.setClearColor(0x000000, 0)
    setupRenderer(renderer, false)
  }
  renderer.setSize(size, size, false)
  return renderer
}

export interface IconOpts { size?: number; yaw?: number; pitch?: number; zoom?: number }

/** Trả về data URL PNG của mô hình id. */
export function icon(id: string, o: IconOpts = {}): string {
  return iconOf(id, () => model(id, false), o)
}

/** Chụp một vật thể bất kỳ (ví dụ nhân vật đã tạo dáng). key dùng để nhớ đệm. */
export function iconOf(key: string, make: () => THREE.Object3D, o: IconOpts = {}): string {
  const size = o.size ?? 160, yaw = o.yaw ?? 32, pitch = o.pitch ?? 22, zoom = o.zoom ?? 1
  const k = `${key}|${size}|${yaw}|${pitch}|${zoom}`
  const hit = cache.get(k)
  if (hit) return hit
  const r = getRenderer(size)
  const m = make()
  m.updateMatrixWorld(true)
  scene.add(m)
  const box = new THREE.Box3().setFromObject(m)
  const sph = box.getBoundingSphere(new THREE.Sphere())
  const dist = (sph.radius / Math.sin(THREE.MathUtils.degToRad(cam.fov / 2))) * 1.02 / zoom
  const yr = THREE.MathUtils.degToRad(yaw), pr = THREE.MathUtils.degToRad(pitch)
  cam.position.set(sph.center.x + Math.sin(yr) * Math.cos(pr) * dist, sph.center.y + Math.sin(pr) * dist, sph.center.z + Math.cos(yr) * Math.cos(pr) * dist)
  cam.lookAt(sph.center)
  cam.near = dist / 20; cam.far = dist * 4
  cam.updateProjectionMatrix()
  r.render(scene, cam)
  const url = r.domElement.toDataURL('image/png')
  scene.remove(m)
  cache.set(k, url)
  return url
}

/** Ảnh PNG dạng Blob của một canvas (dùng khi lưu file). */
export function canvasBlob(cv: HTMLCanvasElement): Promise<Blob> {
  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('toBlob failed'))), 'image/png'))
}
