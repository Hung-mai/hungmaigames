// Đồ trang trí bảo tàng, an ninh, xe, hang ổ, đồ nghề, icon nâng cấp, tiền tệ.
import { B, C, K, S, T, O, GLOW, GLASS, PAT, define, pat, wrap, type Part } from './build'
import { P, MUSEUM, RARITY } from './style'

export interface PropMeta { id: string; name: string; group: string }
export const PROPS: PropMeta[] = []
const prop = (group: string, id: string, name: string, fn: () => Part[]) => { PROPS.push({ id, name, group }); define(id, fn) }
const ring = (n: number, r: number, f: (x: number, z: number, a: number, i: number) => Part): Part[] =>
  Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return f(Math.cos(a) * r, Math.sin(a) * r, a, i) })

// ---------- Bộ khung chung cho mỗi bảo tàng ----------
// Tường cao 3 tầng × 2,6 m = 7,8 m (gấp 3,5 lần nhân vật). Tầng dưới có ốp chân tường, tầng trên trát vữa, đỉnh có phào.
const R = (p: Part, bv: number, t?: number): Part => ({ ...p, bv, ...(t !== undefined ? { t } : {}) })
const shade = (c: number, f: number) => { const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255; const k = (v: number) => Math.max(0, Math.min(255, Math.round(v * f))); return (k(r) << 16) | (k(g) << 8) | k(b) }
for (let m = 1; m <= 5; m++) {
  const p = MUSEUM[m]
  const g = `Museum ${m}: ${p.name}`
  const trimD = shade(p.trim, 0.62)
  prop(g, `floor_${m}`, 'Floor tile 2×2', () => [R(B(1, 0.1, 1, -0.5, 0.05, -0.5, p.floor), 0.012, p.floorPat), R(B(1, 0.1, 1, 0.5, 0.05, 0.5, p.floor), 0.012, p.floorPat), R(B(1, 0.1, 1, 0.5, 0.05, -0.5, p.floor2), 0.012, p.floorPat), R(B(1, 0.1, 1, -0.5, 0.05, 0.5, p.floor2), 0.012, p.floorPat)])
  prop(g, `wall_${m}`, 'Wall 2 m (ground row)', () => [
    R(B(2, 0.2, 0.38, 0, 0.1, 0, trimD), 0.02), R(B(2, 1.0, 0.34, 0, 0.7, 0, p.wallLow), 0, p.lowPat), R(B(2, 0.09, 0.4, 0, 1.24, 0, p.trim), 0.025),
    R(B(2, 1.36, 0.3, 0, 1.92, 0, p.wall), 0, p.wallPat)])
  prop(g, `wallup_${m}`, 'Wall 2 m (upper row)', () => [R(B(2, 2.6, 0.3, 0, 1.3, 0, p.wall), 0, p.wallPat), R(B(2, 0.08, 0.34, 0, 0.04, 0, shade(p.wall, 0.86)), 0)])
  prop(g, `window_${m}`, 'Tall window', () => [
    R(B(2, 2.6, 0.3, 0, 1.3, 0, p.wall), 0, p.wallPat),
    B(1.2, 1.7, 0.08, 0, 1.25, 0.14, m === 5 ? 0x2a1d6e : 0x3f4fb8, undefined, GLOW), C(0.6, 0.08, 0, 2.1, 0.14, m === 5 ? 0x2a1d6e : 0x3f4fb8, 0.6, 12, [90, 0, 0], GLOW),
    R(B(1.4, 0.12, 0.42, 0, 0.34, 0.02, p.trim), 0.03), R(B(0.12, 1.9, 0.38, 0.66, 1.3, 0.02, p.trim), 0.03), R(B(0.12, 1.9, 0.38, -0.66, 1.3, 0.02, p.trim), 0.03),
    T(0.66, 0.07, 0, 2.15, 0.06, p.trim, 180, [0, 0, 0], undefined, 12), B(0.06, 2.3, 0.2, 0, 1.4, 0.14, p.trim), B(1.2, 0.06, 0.2, 0, 1.5, 0.14, p.trim),
    ...[[0.32, 1.95], [-0.36, 0.85], [0.26, 0.62], [-0.22, 2.25], [0.4, 1.1]].map(([x, y]) => B(0.05, 0.05, 0.02, x, y, 0.19, 0xffffff, undefined, GLOW)),
    S(0.12, 0.12, 0.02, -0.28, 1.95, 0.185, 0xfff4c8, GLOW, 10)])
  prop(g, `cornice_${m}`, 'Cornice', () => [R(B(2, 0.24, 0.5, 0, 0.12, 0.08, p.trim), 0.03), R(B(2, 0.12, 0.64, 0, 0.3, 0.12, p.trim), 0.03), R(B(2, 0.06, 0.4, 0, 0.0, 0.04, trimD), 0)])
  prop(g, `column_${m}`, 'Column (full height)', () => [
    R(B(1.0, 0.35, 1.0, 0, 0.175, 0, trimD), 0.04), R(B(0.86, 0.2, 0.86, 0, 0.45, 0, p.trim), 0.04),
    R(B(0.7, 6.6, 0.7, 0, 3.85, 0, p.wall), 0.06, p.wallPat),
    ...[-0.2, 0, 0.2].flatMap((o) => [B(0.06, 6.2, 0.02, o, 3.85, 0.355, shade(p.wall, 0.84)), B(0.02, 6.2, 0.06, 0.355, 3.85, o, shade(p.wall, 0.84)), B(0.06, 6.2, 0.02, o, 3.85, -0.355, shade(p.wall, 0.84)), B(0.02, 6.2, 0.06, -0.355, 3.85, o, shade(p.wall, 0.84))]),
    R(B(0.9, 0.2, 0.9, 0, 7.25, 0, p.trim), 0.04), R(B(1.06, 0.3, 1.06, 0, 7.5, 0, p.trim), 0.05), R(B(0.96, 0.1, 0.96, 0, 7.7, 0, trimD), 0.02)])
  prop(g, `arch_${m}`, 'Arch lintel 8.2 m', () => [R(B(8.2, 0.7, 0.7, 0, 0.35, 0, p.trim), 0.06), R(B(7.0, 0.12, 0.76, 0, 0.0, 0, trimD), 0.03), R(B(8.2, 1.9, 0.3, 0, 1.65, 0, p.wall), 0, p.wallPat)])
  prop(g, `pedestal_${m}`, 'Display pedestal', () => [
    R(B(1.0, 0.14, 1.0, 0, 0.07, 0, trimD), 0.03), R(B(0.78, 0.66, 0.78, 0, 0.47, 0, 0xf6f2ea), 0.05, PAT.marble), R(B(0.94, 0.1, 0.94, 0, 0.85, 0, p.trim), 0.03),
    B(0.8, 0.025, 0.8, 0, 0.79, 0, p.accent, undefined, GLOW), R(B(0.36, 0.16, 0.03, 0, 0.5, 0.4, P.gold), 0.02), B(0.26, 0.03, 0.01, 0, 0.52, 0.418, 0x8a6a1a), B(0.2, 0.02, 0.01, 0, 0.47, 0.418, 0x8a6a1a)])
  prop(g, `case_${m}`, 'Glass case', () => [
    R(B(1.0, 0.8, 1.0, 0, 0.4, 0, trimD), 0.04, PAT.planks), R(B(1.04, 0.06, 1.04, 0, 0.83, 0, p.trim), 0.02), B(0.9, 0.02, 0.9, 0, 0.87, 0, 0x2a2a33),
    B(0.94, 0.8, 0.94, 0, 1.27, 0, P.glass, undefined, GLASS),
    ...[[0.47, 0.47], [-0.47, 0.47], [0.47, -0.47], [-0.47, -0.47]].map(([x, z]) => R(B(0.05, 0.82, 0.05, x, 1.27, z, P.gold), 0.01)),
    R(B(1.04, 0.08, 1.04, 0, 1.7, 0, p.trim), 0.03), B(0.6, 0.02, 0.6, 0, 1.655, 0, 0xfff6d8, undefined, GLOW)])
  prop(g, `lamp_${m}`, 'Wall lamp', () => [R(B(0.3, 0.3, 0.06, 0, 2.0, 0.03, P.gold), 0.02), B(0.06, 0.06, 0.2, 0, 2.0, 0.14, P.gold), K(0.2, 0.24, 0, 2.12, 0.26, p.trim, 8, [180, 0, 0]), S(0.12, 0.1, 0.12, 0, 1.98, 0.26, p.light, GLOW, 8)])
  prop(g, `rope_${m}`, 'Rope barrier', () => [
    ...[-0.75, 0.75].flatMap((x) => [C(0.06, 0.92, x, 0.5, 0, P.gold, 0.06, 8), C(0.18, 0.06, x, 0.03, 0, P.goldD, 0.2, 10), S(0.09, 0.09, 0.09, x, 0.98, 0, P.gold, undefined, 8)]),
    C(0.035, 0.55, -0.45, 0.8, 0, P.velvet, 0.035, 6, [0, 0, 70]), C(0.035, 0.42, 0, 0.72, 0, P.velvet, 0.035, 6, [0, 0, 90]), C(0.035, 0.55, 0.45, 0.8, 0, P.velvet, 0.035, 6, [0, 0, -70])])
  prop(g, `bench_${m}`, 'Bench', () => [R(B(1.8, 0.1, 0.6, 0, 0.5, 0, P.woodL), 0.025, PAT.planks), ...[-0.7, 0.7].map((x) => R(B(0.1, 0.48, 0.5, x, 0.24, 0, 0x3a3a44), 0.02)), R(B(1.6, 0.06, 0.06, 0, 0.2, 0, 0x3a3a44), 0)])
  prop(g, `runner_${m}`, 'Carpet runner 2×2', () => [R(B(2, 0.03, 2, 0, 0.015, 0, m === 4 ? P.velvet : shade(p.accent, 0.7)), 0, PAT.fabric), B(2, 0.034, 0.1, 0, 0.017, 0.85, P.gold), B(2, 0.034, 0.1, 0, 0.017, -0.85, P.gold)])
  prop(g, `stage_${m}`, 'Exhibit stage 6×3', () => [R(B(6, 0.3, 3, 0, 0.15, 0, trimD), 0.05, PAT.planks), R(B(6.1, 0.08, 3.1, 0, 0.32, 0, p.trim), 0.03), R(B(5.8, 0.02, 2.8, 0, 0.37, 0, shade(p.floor, 0.8)), 0, PAT.planks)])
  prop(g, `roof_${m}`, 'Glass roof 4×4', () => [
    R(B(4, 0.24, 0.3, 0, 0, -2, shade(p.trim, 0.85)), 0.03), R(B(0.3, 0.24, 4, -2, 0, 0, shade(p.trim, 0.85)), 0.03), B(0.1, 0.12, 4, 0, -0.02, 0, shade(p.trim, 0.85)), B(4, 0.12, 0.1, 0, -0.02, 0, shade(p.trim, 0.85)),
    B(3.9, 0.02, 3.9, 0, 0.05, 0, 0xcfe3ff, undefined, GLASS)])
  prop(g, `spot_${m}`, 'Track spotlight', () => [R(B(0.14, 0.4, 0.14, 0, 0.2, 0, 0x2a2a33), 0.02), C(0.16, 0.3, 0, -0.1, 0.06, 0x2a2a33, 0.1, 10, [-25, 0, 0]), C(0.13, 0.02, 0, -0.24, 0.12, 0xfff4c8, 0.13, 10, [-25, 0, 0], GLOW)])
  prop(g, `plant_${m}`, 'Potted plant', () => [
    R(B(0.7, 0.6, 0.7, 0, 0.3, 0, m === 2 ? P.sandD : 0xd8743a), 0.06), R(B(0.76, 0.1, 0.76, 0, 0.62, 0, m === 2 ? P.sand : 0xe8865a), 0.03), B(0.6, 0.04, 0.6, 0, 0.6, 0, 0x5b3a1e),
    R(B(0.16, 0.7, 0.16, 0, 0.95, 0, P.woodD), 0.02),
    ...[[0, 1.55, 0, 0.9], [0.3, 1.3, 0.2, 0.6], [-0.3, 1.25, -0.15, 0.6], [0.1, 1.85, -0.1, 0.55]].map(([x, y, z, sz]) => R(B(sz, sz * 0.8, sz, x, y, z, m === 5 ? 0x7a5bd6 : P.green, [0, x * 90, 0]), 0.08, PAT.leaf))])
  prop(g, `info_${m}`, 'Info board', () => [R(B(0.1, 1.0, 0.1, 0, 0.5, 0, 0x3a3a44), 0.02), R(B(0.9, 0.6, 0.08, 0, 1.2, 0, p.trim), 0.03, undefined), B(0.78, 0.48, 0.02, 0, 1.2, 0.045, 0xf8f4ea), B(0.5, 0.06, 0.01, 0, 1.36, 0.06, p.wallLow), B(0.6, 0.03, 0.01, 0, 1.24, 0.06, 0x9a9aa6), B(0.6, 0.03, 0.01, 0, 1.17, 0.06, 0x9a9aa6), B(0.4, 0.03, 0.01, -0.1, 1.1, 0.06, 0x9a9aa6)])
  prop(g, `bin_${m}`, 'Trash bin', () => [C(0.22, 0.7, 0, 0.35, 0, p.wallLow, 0.2, 10), C(0.25, 0.08, 0, 0.74, 0, P.grayD, 0.25, 10), C(0.1, 0.06, 0, 0.8, 0, P.grayD, 0.12, 8)])
  prop(g, `exit_${m}`, 'Exit sign', () => [R(B(0.9, 0.36, 0.1, 0, 0, 0, 0x1f7a3a), 0.03), B(0.8, 0.26, 0.02, 0, 0, 0.055, 0x4dff8a, undefined, GLOW), B(0.5, 0.06, 0.01, 0.05, 0, 0.07, 0xffffff, undefined, GLOW), K(0.07, 0.12, -0.28, 0, 0.07, 0xffffff, 3, [0, 0, 90], GLOW)])
}

// ---------- Trang trí riêng từng bảo tàng ----------
prop('Museum 1: Dino Hall', 'deco_brachio', 'Dinosaur skeleton', () => {
  const bn = P.bone, g: Part[] = [B(2.4, 0.15, 1.0, 0, 0.075, 0, 0x5b4a3a)]
  for (const [x, z] of [[-0.7, 0.3], [-0.7, -0.3], [0.6, 0.3], [0.6, -0.3]]) g.push(B(0.16, 1.3, 0.16, x, 0.8, z, bn))
  g.push(B(1.8, 0.5, 0.6, 0, 1.6, 0, bn))
  for (let i = 0; i < 6; i++) g.push(B(0.08, 0.5, 0.7, -0.75 + i * 0.3, 1.45, 0, 0xcfc4a6))
  g.push(B(0.2, 0.2, 1.4, 0, 2.3, 1.2, bn, [-50, 0, 0]), B(0.2, 0.2, 0.8, 0, 3.0, 1.75, bn, [-70, 0, 0]), B(0.4, 0.28, 0.5, 0, 3.4, 2.0, bn), B(0.18, 0.18, 1.6, 0, 1.4, -1.3, bn, [20, 0, 0]))
  return g
})
prop('Museum 1: Dino Hall', 'deco_fern', 'Fern plant', () => [B(0.5, 0.4, 0.5, 0, 0.2, 0, P.woodD), ...ring(6, 0.18, (x, z, a) => B(0.12, 0.7, 0.04, x, 0.7, z, P.greenD, [Math.sin(a) * 30, -(a * 180) / Math.PI, Math.cos(a) * 30])), B(0.2, 0.5, 0.2, 0, 0.6, 0, P.green)])
prop('Museum 1: Dino Hall', 'deco_rock', 'Rock', () => [B(0.8, 0.5, 0.7, 0, 0.25, 0, P.stoneD, [0, 20, 6]), B(0.5, 0.4, 0.5, 0.3, 0.45, 0.1, P.stone, [10, 40, 0])])
prop('Museum 2: Pharaoh\'s Wing', 'deco_obelisk', 'Obelisk', () => [B(0.7, 0.2, 0.7, 0, 0.1, 0, P.sandD), B(0.5, 2.6, 0.5, 0, 1.5, 0, P.sand, undefined), K(0.36, 0.4, 0, 3.0, 0, P.gold, 4, [0, 45, 0]), ...[0.8, 1.3, 1.8, 2.3].map((y) => B(0.12, 0.12, 0.02, 0, y, 0.26, P.blue))])
prop('Museum 2: Pharaoh\'s Wing', 'deco_torch', 'Torch', () => [B(0.12, 1.4, 0.12, 0, 0.7, 0, P.woodD), C(0.14, 0.2, 0, 1.45, 0, P.goldD, 0.08), K(0.12, 0.3, 0, 1.68, 0, P.orange, 6, undefined, GLOW), K(0.07, 0.2, 0, 1.66, 0, P.yellow, 6, undefined, GLOW)])
prop('Museum 2: Pharaoh\'s Wing', 'deco_jackal', 'Jackal statue', () => [B(0.8, 0.3, 0.5, 0, 0.15, 0, P.gold), B(0.5, 0.7, 0.4, 0, 0.65, 0, 0x1e1e26), B(0.36, 0.34, 0.4, 0, 1.15, 0.05, 0x1e1e26), B(0.16, 0.14, 0.26, 0, 1.1, 0.3, 0x1e1e26), B(0.08, 0.3, 0.08, 0.1, 1.45, 0, 0x1e1e26), B(0.08, 0.3, 0.08, -0.1, 1.45, 0, 0x1e1e26), B(0.52, 0.08, 0.42, 0, 0.98, 0, P.gold)])
prop('Museum 2: Pharaoh\'s Wing', 'deco_sand', 'Sand pile', () => [S(0.6, 0.18, 0.5, 0, 0, 0, P.sand), S(0.3, 0.14, 0.3, 0.3, 0.05, 0.1, P.sandD)])
prop('Museum 3: Grand Gallery', 'deco_bigframe', 'Big painting (wall)', () => [B(1.6, 1.1, 0.05, 0, 1.55, 0, 0x5b8fd6), B(1.6, 0.4, 0.06, 0, 1.2, 0, P.greenD), C(0.14, 0.06, 0.4, 1.85, 0.02, P.yellow, 0.14, 10, [90, 0, 0]), B(1.75, 0.1, 0.1, 0, 2.12, 0, P.gold), B(1.75, 0.1, 0.1, 0, 0.98, 0, P.gold), B(0.1, 1.2, 0.1, 0.84, 1.55, 0, P.gold), B(0.1, 1.2, 0.1, -0.84, 1.55, 0, P.gold)])
prop('Museum 3: Grand Gallery', 'deco_statue', 'Marble statue', () => [B(0.8, 0.8, 0.8, 0, 0.4, 0, 0xd8d4cb), B(0.3, 0.7, 0.24, 0.1, 1.15, 0, P.marble), B(0.3, 0.6, 0.24, -0.12, 1.1, 0.02, P.marble), B(0.5, 0.6, 0.3, 0, 1.75, 0, P.marble), B(0.3, 0.32, 0.3, 0, 2.25, 0, P.marble), B(0.14, 0.6, 0.14, 0.34, 1.95, 0, P.marble, [0, 0, -150])])
prop('Museum 3: Grand Gallery', 'deco_bench', 'Bench', () => [B(1.4, 0.1, 0.5, 0, 0.45, 0, P.woodD), B(0.12, 0.4, 0.4, 0.6, 0.2, 0, P.black), B(0.12, 0.4, 0.4, -0.6, 0.2, 0, P.black)])
prop('Museum 4: Royal Treasury', 'deco_goldpile', 'Gold coin pile', () => [S(0.7, 0.28, 0.6, 0, 0, 0, P.gold), S(0.4, 0.2, 0.4, 0.2, 0.15, 0.1, P.goldD), ...ring(8, 0.6, (x, z, a) => C(0.07, 0.02, x, 0.02, z, P.gold, 0.07, 8, [10, (a * 180) / Math.PI, 0])), O(0.08, 0.1, 0.08, -0.1, 0.32, 0, P.red)])
prop('Museum 4: Royal Treasury', 'deco_cushion', 'Velvet cushion stand', () => [C(0.3, 0.9, 0, 0.45, 0, P.gold, 0.36, 8), B(0.6, 0.14, 0.6, 0, 0.97, 0, P.velvet), ...[[0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]].map(([x, z]) => S(0.05, 0.05, 0.05, x, 0.98, z, P.gold))])
prop('Museum 4: Royal Treasury', 'deco_carpet', 'Red carpet', () => [B(1.4, 0.03, 3, 0, 0.015, 0, P.velvet), B(0.1, 0.035, 3, 0.6, 0.017, 0, P.gold), B(0.1, 0.035, 3, -0.6, 0.017, 0, P.gold)])
prop('Museum 5: Cosmos Center', 'deco_rocket', 'Rocket model', () => [C(0.4, 3, 0, 1.7, 0, P.white, 0.4, 12), K(0.4, 0.9, 0, 3.65, 0, P.red, 12), ...ring(4, 0.45, (x, z, a) => B(0.06, 0.8, 0.5, x, 0.6, z, P.red, [0, -(a * 180) / Math.PI, 0])), C(0.3, 0.3, 0, 0.15, 0, P.grayD, 0.35, 10), B(0.3, 0.3, 0.05, 0, 2.6, 0.39, P.cyan, undefined, GLOW)])
prop('Museum 5: Cosmos Center', 'deco_planet', 'Planet model', () => [C(0.05, 1.2, 0, 0.6, 0, P.grayD), S(0.5, 0.5, 0.5, 0, 1.6, 0, 0xe0a040, undefined, 12), T(0.75, 0.05, 0, 1.6, 0, 0xffe0a0, 360, [70, 0, 10], undefined, 24), C(0.3, 0.06, 0, 0.03, 0, P.grayD)])
prop('Museum 5: Cosmos Center', 'deco_neon', 'Neon strip', () => [B(2, 0.08, 0.08, 0, 2.3, 0, P.neonB, undefined, GLOW), B(2, 0.08, 0.08, 0, 0.3, 0, P.neonP, undefined, GLOW)])
prop('Museum 5: Cosmos Center', 'deco_console', 'Control console', () => [B(1.2, 0.8, 0.6, 0, 0.4, 0, 0x3a4570), B(1.2, 0.1, 0.7, 0, 0.85, 0.05, P.grayD, [-20, 0, 0]), ...[-0.4, -0.15, 0.1, 0.35].map((x, i) => B(0.12, 0.04, 0.12, x, 0.92, 0.05, [P.red, P.lime, P.cyan, P.yellow][i], undefined, GLOW)), B(0.6, 0.4, 0.04, 0, 1.2, -0.2, 0x0e1330), B(0.5, 0.3, 0.02, 0, 1.2, -0.17, P.neonB, undefined, GLOW)])

prop('Museum 1: Dino Hall', 'deco_window', 'Tall window (night)', () => {
  const p = MUSEUM[1]
  return [B(2, 2.6, 0.3, 0, 1.3, 0, p.wall), B(1.2, 2.0, 0.1, 0, 1.3, 0.12, 0x24407a, undefined, GLOW), B(1.3, 0.1, 0.36, 0, 2.35, 0, p.trim), B(1.3, 0.1, 0.36, 0, 0.25, 0, p.trim),
    B(0.1, 2.1, 0.36, 0.62, 1.3, 0, p.trim), B(0.1, 2.1, 0.36, -0.62, 1.3, 0, p.trim), B(0.06, 2.0, 0.2, 0, 1.3, 0.1, p.trim), B(1.2, 0.06, 0.2, 0, 1.4, 0.1, p.trim),
    ...[[0.3, 1.9], [-0.35, 0.8], [0.25, 0.6], [-0.2, 2.0]].map(([x, y]) => B(0.04, 0.04, 0.02, x, y, 0.18, 0xffffff, undefined, GLOW))]
})

// ---------- An ninh và bẫy ----------
prop('Security', 'sec_camera', 'Security camera', () => [B(0.2, 0.3, 0.1, 0, 2.3, 0, P.grayD), B(0.08, 0.08, 0.3, 0, 2.3, 0.18, P.grayD), B(0.24, 0.22, 0.44, 0, 2.2, 0.4, P.white, [20, 0, 0]), C(0.08, 0.05, 0, 2.13, 0.64, P.black, 0.08, 8, [110, 0, 0]), S(0.05, 0.05, 0.05, 0, 2.12, 0.66, P.laser, GLOW), S(0.03, 0.03, 0.03, 0.08, 2.32, 0.55, P.laser, GLOW)])
prop('Security', 'sec_laser', 'Laser grid (2 m)', () => [B(0.16, 1.6, 0.16, -1, 0.8, 0, P.grayD), B(0.16, 1.6, 0.16, 1, 0.8, 0, P.grayD), ...[0.3, 0.7, 1.1, 1.5].map((y) => B(2, 0.04, 0.04, 0, y, 0, P.laser, undefined, GLOW)), S(0.06, 0.06, 0.06, -1, 1.66, 0, P.laser, GLOW), S(0.06, 0.06, 0.06, 1, 1.66, 0, P.laser, GLOW)])
prop('Security', 'sec_rotlaser', 'Rotating laser', () => [C(0.3, 0.3, 0, 0.15, 0, P.grayD, 0.36, 8), C(0.15, 0.2, 0, 0.4, 0, P.black), S(0.1, 0.1, 0.1, 0, 0.55, 0, P.laser, GLOW), B(3, 0.04, 0.04, 1.55, 0.5, 0, P.laser, undefined, GLOW)])
prop('Security', 'sec_plate', 'Pressure plate', () => [B(1.2, 0.04, 1.2, 0, 0.02, 0, 0x3a3a44), ...Array.from({ length: 6 }, (_, i) => B(0.1, 0.045, 1.2, -0.5 + i * 0.2, 0.023, 0, i % 2 ? P.black : P.yellow)), B(0.9, 0.06, 0.9, 0, 0.05, 0, P.grayL)])
prop('Security', 'sec_vault', 'Vault door', () => [B(2.6, 2.8, 0.4, 0, 1.4, 0, P.grayD), C(1.1, 0.2, 0, 1.3, 0.25, P.steel, 1.1, 16, [90, 0, 0]), T(0.9, 0.06, 0, 1.3, 0.37, P.grayL, 360, undefined, undefined, 20), C(0.2, 0.2, 0, 1.3, 0.45, P.gold, 0.2, 8, [90, 0, 0]), ...ring(4, 0.4, (x, z) => B(0.08, 0.5, 0.08, x, 1.3 + z, 0.5, P.gold)), S(0.08, 0.08, 0.08, 1.1, 2.5, 0.25, P.laser, GLOW)])
prop('Security', 'sec_boulder', 'Boulder', () => [O(0.7, 0.7, 0.7, 0, 0.7, 0, P.stoneD, [10, 20, 30]), O(0.6, 0.62, 0.6, 0, 0.7, 0, P.stone, [40, 0, 10])])
prop('Security', 'sec_trex', 'T-Rex animatronic', () => {
  const g = 0x4f8a4a, gd = 0x3a6a38
  return [B(1.4, 0.2, 2.6, 0, 0.1, 0, 0x3a3a44), B(0.3, 1.2, 0.4, 0.35, 0.7, 0, gd), B(0.3, 1.2, 0.4, -0.35, 0.7, 0, gd), B(1.0, 1.0, 1.6, 0, 1.6, 0, g, [-15, 0, 0]),
    B(0.5, 0.5, 1.4, 0, 1.5, -1.3, g, [10, 0, 0]), B(0.3, 0.3, 0.8, 0, 1.35, -2.2, gd), B(0.7, 0.8, 0.6, 0, 2.4, 0.9, g), B(0.8, 0.6, 1.1, 0, 2.7, 1.5, g),
    B(0.74, 0.2, 0.9, 0, 2.25, 1.55, gd, [15, 0, 0]), B(0.1, 0.16, 0.04, 0.3, 2.9, 2.05, P.yellow, undefined, GLOW), B(0.1, 0.16, 0.04, -0.3, 2.9, 2.05, P.yellow, undefined, GLOW),
    ...[-0.25, 0, 0.25].map((x) => K(0.05, 0.14, x, 2.45, 2.0, P.white, 4, [180, 0, 0])), B(0.12, 0.4, 0.12, 0.4, 1.9, 1.2, gd, [-40, 0, 0]), B(0.12, 0.4, 0.12, -0.4, 1.9, 1.2, gd, [-40, 0, 0])]
})
prop('Security', 'sec_drone', 'Security drone', () => [B(0.5, 0.18, 0.5, 0, 2, 0, P.grayD), ...ring(4, 0.42, (x, z) => C(0.2, 0.02, x, 2.08, z, P.grayL, 0.2, 10)), ...ring(4, 0.3, (x, z) => B(0.06, 0.06, 0.06, x, 2.03, z, P.black)), S(0.1, 0.1, 0.1, 0, 1.88, 0.2, P.black), S(0.05, 0.05, 0.05, 0, 1.87, 0.29, P.laser, GLOW)])
prop('Security', 'sec_chair', 'Guard chair + desk', () => [B(0.6, 0.08, 0.6, 0, 0.45, 0, P.grayD), ...[[0.25, 0.25], [-0.25, 0.25], [0.25, -0.25], [-0.25, -0.25]].map(([x, z]) => B(0.06, 0.45, 0.06, x, 0.22, z, P.black)), B(0.6, 0.6, 0.08, 0, 0.8, -0.28, P.grayD),
  B(1.2, 0.08, 0.6, 0, 0.8, 0.9, P.woodD), B(0.08, 0.8, 0.5, 0.5, 0.4, 0.9, P.woodD), B(0.08, 0.8, 0.5, -0.5, 0.4, 0.9, P.woodD), C(0.06, 0.12, 0.3, 0.9, 0.9, P.white), B(0.4, 0.3, 0.05, -0.2, 1.0, 1.05, 0x2a3142), B(0.34, 0.22, 0.02, -0.2, 1.0, 1.025, P.neonB, undefined, GLOW)])
prop('Security', 'sec_alarm', 'Alarm light', () => [C(0.18, 0.1, 0, 0.05, 0, P.grayD), C(0.14, 0.2, 0, 0.2, 0, P.laser, 0.16, 10, undefined, GLASS), B(0.06, 0.16, 0.2, 0, 0.2, 0, P.laser, undefined, GLOW)])

// ---------- Xe ----------
const vanBody = (c: number, c2: number, stripe: number): Part[] => [
  B(1.8, 1.5, 3.4, 0, 1.15, 0, c), B(1.7, 0.7, 1.0, 0, 1.5, 1.4, c2), B(1.5, 0.55, 0.05, 0, 1.55, 1.92, 0x22325e), B(1.82, 0.18, 3.42, 0, 0.9, 0, stripe),
  ...[[0.8, 1.0], [-0.8, 1.0], [0.8, -1.1], [-0.8, -1.1]].map(([x, z]) => C(0.38, 0.3, x, 0.38, z, P.black, 0.38, 10, [0, 0, 90])),
  ...[[0.8, 1.0], [-0.8, 1.0], [0.8, -1.1], [-0.8, -1.1]].map(([x, z]) => C(0.18, 0.32, x, 0.38, z, P.silver, 0.18, 8, [0, 0, 90])),
  B(0.3, 0.18, 0.05, 0.6, 0.95, 1.72, 0xfff1a8, undefined, GLOW), B(0.3, 0.18, 0.05, -0.6, 0.95, 1.72, 0xfff1a8, undefined, GLOW),
  B(0.2, 0.14, 0.05, 0.7, 1.0, -1.72, P.laser, undefined, GLOW), B(0.2, 0.14, 0.05, -0.7, 1.0, -1.72, P.laser, undefined, GLOW),
  B(1.0, 1.2, 0.04, 0, 1.2, -1.72, c2), B(0.06, 1.2, 0.05, 0, 1.2, -1.74, 0x22222a),
]
prop('Vehicles', 'van_getaway', 'Getaway Van', () => vanBody(0x3b4a5a, 0x34414f, P.orange))
prop('Vehicles', 'van_gold', 'Golden Van', () => [...vanBody(P.gold, P.goldD, P.white), S(0.12, 0.12, 0.12, 0, 2.05, 0, 0xfff1a8, GLOW)])
prop('Vehicles', 'van_icecream', 'Ice Cream Truck', () => [...vanBody(0xffb3cf, 0xff8ab5, P.white), C(0.25, 0.1, 0, 1.95, -0.6, 0xe0a060, 0.25), K(0.22, 0.5, 0, 2.28, -0.6, 0xe0a060, 8, [180, 0, 0]), S(0.28, 0.24, 0.28, 0, 2.6, -0.6, P.pink), S(0.1, 0.1, 0.1, 0, 2.85, -0.6, P.red)])
prop('Vehicles', 'van_sleigh', 'Reindeer Sleigh', () => [
  B(1.6, 0.9, 2.4, 0, 0.75, 0, P.red), B(1.6, 0.6, 0.4, 0, 1.4, -1.0, P.red), B(1.62, 0.12, 2.42, 0, 1.22, 0, P.gold), B(0.1, 0.1, 3, 0.6, 0.15, 0.3, P.gold), B(0.1, 0.1, 3, -0.6, 0.15, 0.3, P.gold),
  B(0.1, 0.5, 0.1, 0.6, 0.25, 1.75, P.gold, [-30, 0, 0]), B(0.1, 0.5, 0.1, -0.6, 0.25, 1.75, P.gold, [-30, 0, 0]),
  B(0.5, 0.5, 1.0, 0, 1.0, 2.8, 0x8a5a3a), ...[[0.15, 2.5], [-0.15, 2.5], [0.15, 3.1], [-0.15, 3.1]].map(([x, z]) => B(0.1, 0.75, 0.1, x, 0.38, z, 0x6e4527)),
  B(0.3, 0.6, 0.3, 0, 1.45, 3.25, 0x8a5a3a), B(0.3, 0.3, 0.4, 0, 1.75, 3.45, 0x8a5a3a), S(0.07, 0.07, 0.07, 0, 1.75, 3.68, P.laser, GLOW),
  B(0.04, 0.4, 0.04, 0.12, 2.05, 3.4, P.woodL, [0, 0, -20]), B(0.04, 0.4, 0.04, -0.12, 2.05, 3.4, P.woodL, [0, 0, 20]), S(0.3, 0.3, 0.3, 0.3, 1.5, -0.4, P.green), B(0.4, 0.4, 0.4, -0.3, 1.4, -0.3, P.blue),
])

// ---------- Hang ổ ----------
// Hang ổ: gác xép ấm, sàn gỗ, tường gạch, chân tường sơn xanh, cửa sổ trời hoàng hôn
const HW = { brick: 0xd98a62, panel: 0x2f8f8a, trim: 0x8a5a3a, beam: 0x6b4630, frame: 0x4a3426 }
const hideWallBase = (): Part[] => [
  pat(PAT.panel, [{ ...B(2, 1.1, 0.34, 0, 0.55, 0, HW.panel), bv: 0.02 }])[0],
  { ...B(2.04, 0.1, 0.4, 0, 1.13, 0, HW.trim), t: PAT.planks },
  { ...B(2.04, 0.28, 0.42, 0, 4.06, 0, HW.beam), t: PAT.planks },
]
prop('Hideout', 'hide_floor', 'Plank floor 2×2', () => [{ ...B(2, 0.1, 2, 0, 0.05, 0, 0xc98a55), t: PAT.planks, bv: 0.01 }])
prop('Hideout', 'hide_wall', 'Brick wall 2 × 4.2 m', () => [...hideWallBase(), { ...B(2, 3.0, 0.3, 0, 2.66, 0, HW.brick), t: PAT.bricks, bv: 0.004 }])
prop('Hideout', 'hide_window', 'Brick wall with window', () => [
  ...hideWallBase(),
  ...[[-0.875, 0.25], [0.875, 0.25]].map(([x, w]) => ({ ...B(w, 3.0, 0.3, x, 2.66, 0, HW.brick), t: PAT.bricks, bv: 0.004 })),
  { ...B(1.5, 0.5, 0.3, 0, 1.43, 0, HW.brick), t: PAT.bricks, bv: 0.004 }, { ...B(1.5, 0.42, 0.3, 0, 3.71, 0, HW.brick), t: PAT.bricks, bv: 0.004 },
  B(1.3, 0.9, 0.2, 0, 3.05, 0, 0x8a86e8, undefined, GLOW), B(1.3, 0.9, 0.2, 0, 2.15, 0, 0xf6a6b8, undefined, GLOW),
  S(0.12, 0.12, 0.05, 0.35, 3.15, 0.1, 0xfff6d0, GLOW, 8), S(0.12, 0.12, 0.05, 0.35, 3.15, -0.1, 0xfff6d0, GLOW, 8),
  ...[-1, 1].flatMap((sd) => [B(0.1, 2.0, 0.4, sd * 0.7, 2.6, 0, HW.frame), B(1.5, 0.1, 0.4, 0, 1.65 + (sd > 0 ? 1.9 : 0), 0, HW.frame)]),
  B(0.06, 1.9, 0.36, 0, 2.6, 0, HW.frame), B(1.3, 0.06, 0.36, 0, 2.6, 0, HW.frame),
  { ...B(1.7, 0.1, 0.5, 0, 1.6, 0.06, HW.trim), t: PAT.planks },
])
prop('Hideout', 'hide_string', 'String lights 4 m', () => [
  ...Array.from({ length: 11 }, (_, i) => { const x = -2 + i * 0.4, y = -0.25 * (1 - ((x / 2) ** 2)); return S(0.07, 0.09, 0.07, x, y - 0.08, 0, [0xffd34a, 0xff7a8a, 0x7fe3ff, 0x9bff7a][i % 4], GLOW, 8) }),
  ...Array.from({ length: 10 }, (_, i) => { const x = -1.8 + i * 0.4, y = -0.25 * (1 - ((x / 2) ** 2)); return B(0.42, 0.02, 0.02, x, y, 0, 0x2a2f45) }),
])
prop('Hideout', 'hide_rug', 'Round rug', () => [C(1.8, 0.03, 0, 0.015, 0, 0x2f8f8a, 1.8, 28), C(1.5, 0.035, 0, 0.018, 0, 0xf2c14e, 1.5, 28), C(1.25, 0.04, 0, 0.02, 0, 0xc8324a, 1.25, 28)].map((q) => ({ ...q, t: PAT.fabric })))
prop('Hideout', 'hide_lamp', 'Hanging lamp', () => [C(0.02, 1.2, 0, 0.6, 0, 0x2a2f45, 0.02, 6), K(0.32, 0.26, 0, 0.0, 0, 0x2f8f8a, 12), S(0.13, 0.1, 0.13, 0, -0.12, 0, 0xfff1c0, GLOW, 10)])
prop('Hideout', 'hide_neon', 'Neon $ sign', () => {
  const n = 0x5bff8a, k = 0xff5bd0
  return [B(1.5, 1.1, 0.08, 0, 0, 0, 0x1a1f3d), ...[[0, 0.36, 0.5, 0.08], [0, 0, 0.5, 0.08], [0, -0.36, 0.5, 0.08]].map(([x, y, w, hh]) => B(w, hh, 0.06, x, y, 0.06, n, undefined, GLOW)),
    B(0.08, 0.36, 0.06, -0.21, 0.18, 0.06, n, undefined, GLOW), B(0.08, 0.36, 0.06, 0.21, -0.18, 0.06, n, undefined, GLOW), B(0.06, 0.96, 0.06, 0, 0, 0.07, n, undefined, GLOW),
    B(1.5, 0.05, 0.05, 0, 0.53, 0.06, k, undefined, GLOW), B(1.5, 0.05, 0.05, 0, -0.53, 0.06, k, undefined, GLOW), B(0.05, 1.1, 0.05, 0.73, 0, 0.06, k, undefined, GLOW), B(0.05, 1.1, 0.05, -0.73, 0, 0.06, k, undefined, GLOW)]
})
prop('Hideout', 'hide_shelf', 'Display shelf', () => [B(2, 2.2, 0.08, 0, 1.1, -0.3, 0x2f8f8a), ...[0.1, 0.75, 1.4, 2.05].map((y) => B(2, 0.08, 0.6, 0, y, 0, P.woodL)), ...[0.68, 1.33, 1.98].map((y) => B(1.84, 0.03, 0.03, 0, y, 0.26, 0xfff1c0, undefined, GLOW)), B(0.1, 2.3, 0.62, 0.98, 1.15, 0, P.wood), B(0.1, 2.3, 0.62, -0.98, 1.15, 0, P.wood)])
prop('Hideout', 'hide_podium', 'Legend podium', () => [C(0.8, 0.3, 0, 0.15, 0, P.grayD, 0.9, 12), C(0.6, 0.6, 0, 0.6, 0, 0x4b5b96, 0.6, 12), T(0.62, 0.04, 0, 0.92, 0, P.gold, 360, [90, 0, 0], GLOW, 20)])
prop('Hideout', 'hide_washer', 'Laundromat washer', () => [B(0.9, 1.0, 0.8, 0, 0.5, 0, P.white), C(0.3, 0.05, 0, 0.55, 0.41, P.grayL, 0.3, 14, [90, 0, 0]), C(0.24, 0.06, 0, 0.55, 0.42, 0x6fa8dc, 0.24, 14, [90, 0, 0], GLASS), B(0.8, 0.1, 0.05, 0, 0.92, 0.4, P.grayL), S(0.04, 0.04, 0.04, 0.3, 0.92, 0.43, P.lime, GLOW)])
prop('Hideout', 'hide_table', 'Plan table', () => [B(1.6, 0.08, 1, 0, 0.8, 0, P.woodD), ...[[0.7, 0.4], [-0.7, 0.4], [0.7, -0.4], [-0.7, -0.4]].map(([x, z]) => B(0.08, 0.8, 0.08, x, 0.4, z, P.woodD)), B(1.2, 0.01, 0.7, 0, 0.845, 0, 0x6fa8dc), B(0.2, 0.012, 0.2, 0.3, 0.85, 0.1, P.red), B(0.16, 0.012, 0.16, -0.3, 0.85, -0.15, P.yellow)])

// ---------- Tiền tệ, rương, vé ----------
prop('Pickups', 'cur_coin', 'Cash coin', () => [C(0.3, 0.08, 0, 0.3, 0, P.gold, 0.3, 14, [90, 0, 0]), C(0.22, 0.09, 0, 0.3, 0, P.goldD, 0.22, 14, [90, 0, 0]), B(0.06, 0.24, 0.1, 0, 0.3, 0, 0xfff1a8), B(0.16, 0.05, 0.1, 0, 0.38, 0, 0xfff1a8), B(0.16, 0.05, 0.1, 0, 0.22, 0, 0xfff1a8)])
prop('Pickups', 'cur_star', 'Star', () => {
  const g: Part[] = [C(0.17, 0.12, 0, 0.4, 0, P.yellow, 0.17, 5, [90, 0, 0])]
  for (let i = 0; i < 5; i++) { const a = i * 72, r = (a * Math.PI) / 180; g.push(O(0.1, 0.21, 0.06, Math.sin(r) * 0.2, 0.4 + Math.cos(r) * 0.2, 0, P.yellow, [0, 0, -a])) }
  return g
})
prop('Pickups', 'cur_chest', 'Star chest', () => [B(0.9, 0.5, 0.6, 0, 0.25, 0, P.wood), B(0.92, 0.25, 0.62, 0, 0.62, -0.02, P.woodL, [-10, 0, 0]), B(0.94, 0.08, 0.64, 0, 0.5, 0, P.gold), ...[-0.4, 0, 0.4].map((x) => B(0.08, 0.76, 0.64, x, 0.38, 0, P.goldD)), B(0.16, 0.2, 0.06, 0, 0.45, 0.32, P.gold), S(0.06, 0.06, 0.06, 0, 0.45, 0.36, P.yellow, GLOW)])
prop('Pickups', 'cur_crate', 'Lucky crate', () => [B(0.7, 0.7, 0.7, 0, 0.35, 0, P.woodL), ...[0.04, 0.66].map((y) => B(0.72, 0.08, 0.72, 0, y, 0, P.woodD)), B(0.08, 0.7, 0.72, 0.31, 0.35, 0, P.woodD), B(0.08, 0.7, 0.72, -0.31, 0.35, 0, P.woodD), B(0.16, 0.26, 0.02, 0, 0.4, 0.36, P.yellow, undefined, GLOW), B(0.06, 0.06, 0.02, 0, 0.2, 0.36, P.yellow, undefined, GLOW)])
prop('Pickups', 'cur_ticket', 'Escape ticket', () => [B(0.6, 0.04, 0.32, 0, 0.02, 0, P.gold), B(0.5, 0.045, 0.24, 0, 0.022, 0, 0xffe08a), B(0.12, 0.05, 0.06, -0.12, 0.03, 0, P.goldD), C(0.05, 0.05, -0.2, 0.03, 0, P.goldD), B(0.18, 0.05, 0.03, 0.08, 0.03, 0, P.goldD)])
prop('Pickups', 'cur_giftbox', 'Event gift box', () => [B(0.5, 0.42, 0.5, 0, 0.21, 0, P.red), B(0.52, 0.43, 0.1, 0, 0.215, 0, P.gold), B(0.1, 0.43, 0.52, 0, 0.215, 0, P.gold), B(0.2, 0.14, 0.08, 0.1, 0.48, 0, P.gold, [0, 0, 28]), B(0.2, 0.14, 0.08, -0.1, 0.48, 0, P.gold, [0, 0, -28])])

// ---------- Đồ nghề ----------
prop('Gadgets', 'gad_smoke', 'Smoke Bomb', () => [S(0.28, 0.28, 0.28, 0, 0.28, 0, 0x5a6070, undefined, 10), C(0.08, 0.08, 0, 0.58, 0, P.grayD), C(0.02, 0.16, 0.04, 0.68, 0, 0x8a6a3a, 0.02, 4, [0, 0, -25]), S(0.06, 0.06, 0.06, 0.08, 0.78, 0, P.orange, GLOW), S(0.14, 0.12, 0.14, -0.18, 0.66, 0, 0xd0d4dc), S(0.1, 0.09, 0.1, -0.28, 0.78, 0, 0xe4e6ec)])
prop('Gadgets', 'gad_banana', 'Banana Peel', () => {
  const g: Part[] = [S(0.12, 0.09, 0.12, 0, 0.09, 0, 0xe0b020), C(0.06, 0.2, 0, 0.25, 0, P.yellow, 0.09, 8), B(0.05, 0.06, 0.05, 0, 0.38, 0, 0x6b4a1f)]
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.4, dx = Math.cos(a), dz = Math.sin(a), yaw = (Math.atan2(dx, dz) * 180) / Math.PI
    for (const [r, y, w, c] of [[0.13, 0.12, 0.12, P.yellow], [0.24, 0.07, 0.11, P.yellow], [0.34, 0.03, 0.1, 0xfff0a0]]) g.push(B(w, 0.045, 0.13, dx * r, y, dz * r, c, [0, yaw, 0]))
  }
  return g
})
prop('Gadgets', 'gad_magnet', 'Magnet Glove', () => [B(0.36, 0.3, 0.2, 0, 0.3, 0, P.red), B(0.38, 0.12, 0.22, 0, 0.1, 0, P.grayD), B(0.1, 0.18, 0.12, 0.22, 0.32, 0.02, P.red, [0, 0, -30]), B(0.12, 0.3, 0.12, 0.12, 0.6, 0, P.red), B(0.12, 0.3, 0.12, -0.12, 0.6, 0, P.red), B(0.12, 0.08, 0.12, 0.12, 0.79, 0, P.silver), B(0.12, 0.08, 0.12, -0.12, 0.79, 0, P.silver), B(0.36, 0.1, 0.12, 0, 0.45, 0, P.red)])
prop('Gadgets', 'gad_skates', 'Rocket Skates', () => [B(0.24, 0.3, 0.5, 0, 0.3, 0, P.blue), B(0.26, 0.1, 0.56, 0, 0.12, 0.02, P.white), ...[-0.18, 0.18].map((z) => C(0.07, 0.24, 0, 0.05, z, P.yellow, 0.07, 8, [0, 0, 90])), C(0.08, 0.3, 0, 0.32, -0.35, P.grayL, 0.1, 8, [90, 0, 0]), K(0.08, 0.22, 0, 0.32, -0.6, P.orange, 8, [-90, 0, 0], GLOW)])
prop('Gadgets', 'gad_emp', 'EMP Blast', () => [S(0.22, 0.22, 0.22, 0, 0.36, 0, 0x2a3c70), S(0.14, 0.14, 0.14, 0, 0.36, 0, P.cyan, GLOW), T(0.32, 0.03, 0, 0.36, 0, P.cyan, 360, [90, 0, 0], GLOW, 18), T(0.3, 0.025, 0, 0.36, 0, P.cyan, 360, [20, 60, 0], GLOW, 18), C(0.1, 0.06, 0, 0.6, 0, P.grayD)])
prop('Gadgets', 'gad_freeze', 'Time Freeze', () => [C(0.3, 0.1, 0, 0.3, 0, P.gold, 0.3, 14, [90, 0, 0]), C(0.25, 0.11, 0, 0.3, 0, 0xfff8e0, 0.25, 14, [90, 0, 0]), B(0.03, 0.18, 0.02, 0, 0.36, 0.06, P.black), B(0.14, 0.03, 0.02, 0.05, 0.3, 0.06, P.black, [0, 0, 20]), C(0.05, 0.08, 0, 0.64, 0, P.gold), T(0.06, 0.015, 0, 0.72, 0, P.gold), ...[[0.22, 0.5], [-0.24, 0.12], [0.18, 0.08]].map(([x, y]) => O(0.07, 0.11, 0.07, x, y, 0.06, 0xbfefff, undefined, GLASS))])

// ---------- Icon nâng cấp ----------
prop('Upgrades', 'upg_speed', 'Sneakers', () => [B(0.3, 0.2, 0.6, 0, 0.12, 0, P.red), B(0.32, 0.08, 0.64, 0, 0.04, 0.01, P.white), B(0.28, 0.2, 0.26, 0, 0.3, -0.14, P.red), B(0.3, 0.04, 0.12, 0, 0.23, 0.12, P.white), B(0.04, 0.12, 0.3, 0.16, 0.16, 0, P.white, [0, 0, 0])])
prop('Upgrades', 'upg_strength', 'Big Backpack', () => [B(0.6, 0.7, 0.36, 0, 0.35, 0, P.orange), B(0.5, 0.3, 0.1, 0, 0.26, 0.22, 0xe07020), B(0.62, 0.2, 0.38, 0, 0.75, -0.02, 0xe07020), B(0.08, 0.6, 0.06, 0.18, 0.4, -0.21, P.grayD), B(0.08, 0.6, 0.06, -0.18, 0.4, -0.21, P.grayD), B(0.08, 0.06, 0.02, 0, 0.3, 0.28, P.gold)])
prop('Upgrades', 'upg_balance', 'Balance Training', () => [B(0.5, 0.25, 0.4, 0, 0.125, 0, P.woodL), B(0.42, 0.22, 0.36, 0.04, 0.36, 0, P.blue, [0, 10, -4]), B(0.34, 0.2, 0.3, -0.02, 0.58, 0, P.green, [0, -12, 5]), B(0.26, 0.18, 0.24, 0.05, 0.77, 0, P.red, [0, 20, -8])])
prop('Upgrades', 'upg_hands', 'Quick Hands', () => [B(0.4, 0.36, 0.16, 0, 0.3, 0, P.white), ...[-0.15, -0.05, 0.05, 0.15].map((x) => B(0.08, 0.24, 0.12, x, 0.6, 0, P.white)), B(0.1, 0.2, 0.12, 0.26, 0.34, 0, P.white, [0, 0, -40]), B(0.42, 0.1, 0.18, 0, 0.1, 0, P.grayL), B(0.05, 0.3, 0.02, -0.32, 0.4, 0, P.cyan, undefined, GLOW), B(0.05, 0.2, 0.02, -0.4, 0.35, 0, P.cyan, undefined, GLOW)])
prop('Upgrades', 'upg_stamina', 'Energy Drink', () => [C(0.18, 0.56, 0, 0.28, 0, P.lime, 0.18, 12), C(0.15, 0.04, 0, 0.58, 0, P.silver, 0.18, 12), B(0.2, 0.2, 0.02, 0, 0.3, 0.175, P.black), B(0.06, 0.16, 0.025, 0, 0.3, 0.18, P.yellow, [0, 0, -20], GLOW)])
prop('Upgrades', 'upg_nightowl', 'Night Owl', () => [B(0.44, 0.5, 0.36, 0, 0.25, 0, 0x8a6a4a), B(0.5, 0.36, 0.4, 0, 0.66, 0, 0x8a6a4a), B(0.12, 0.14, 0.08, 0.16, 0.9, 0, 0x6e5238, [0, 0, -15]), B(0.12, 0.14, 0.08, -0.16, 0.9, 0, 0x6e5238, [0, 0, 15]), C(0.1, 0.02, 0.12, 0.66, 0.205, P.yellow, 0.1, 10, [90, 0, 0], GLOW), C(0.1, 0.02, -0.12, 0.66, 0.205, P.yellow, 0.1, 10, [90, 0, 0], GLOW), C(0.04, 0.03, 0.12, 0.66, 0.215, P.black, 0.04, 8, [90, 0, 0]), C(0.04, 0.03, -0.12, 0.66, 0.215, P.black, 0.04, 8, [90, 0, 0]), K(0.05, 0.1, 0, 0.56, 0.22, P.orange, 4, [180, 0, 0]), B(0.3, 0.3, 0.04, 0, 0.26, 0.18, 0xc9a77a)])
prop('Upgrades', 'upg_sneak', 'Soft Shoes', () => [B(0.32, 0.18, 0.58, 0, 0.12, 0, P.purple), B(0.34, 0.06, 0.62, 0, 0.03, 0.01, P.white), S(0.22, 0.1, 0.18, 0, 0.24, 0.12, 0xd9c8ff), S(0.16, 0.12, 0.14, -0.3, 0.3, -0.1, 0xe8f0ff), S(0.12, 0.09, 0.1, -0.42, 0.24, 0.05, 0xe8f0ff)])
prop('Upgrades', 'upg_van', 'Getaway Van', () => [B(0.6, 0.45, 0.9, 0, 0.35, 0, 0x3b4a5a), B(0.56, 0.2, 0.3, 0, 0.45, 0.4, 0x22325e), B(0.62, 0.06, 0.92, 0, 0.26, 0, P.orange), ...[[0.28, 0.28], [-0.28, 0.28], [0.28, -0.3], [-0.28, -0.3]].map(([x, z]) => C(0.12, 0.08, x, 0.12, z, P.black, 0.12, 10, [0, 0, 90])), C(0.16, 0.06, 0, 0.66, 0, P.gold, 0.16, 12)])

// ---------- Đế đồ vật theo độ hiếm, ngoài trời ----------
for (const [k, r] of Object.entries(RARITY)) {
  prop('Pickups', `pad_${k}`, `${r.name} pad`, () => [C(0.62, 0.08, 0, 0.04, 0, 0x2a2f45, 0.66, 20), C(0.5, 0.09, 0, 0.05, 0, shade(r.color, 0.55), 0.5, 20), T(0.56, 0.045, 0, 0.09, 0, r.color, 360, [90, 0, 0], GLOW, 24)])
}
prop('Outdoor', 'out_asphalt', 'Parking tile 2×2 (studs)', () => [R(B(2, 0.1, 2, 0, 0.05, 0, 0x4a4f62), 0.01, PAT.studs)])
prop('Outdoor', 'out_grass', 'Grass tile 2×2 (studs)', () => [R(B(2, 0.12, 2, 0, 0.06, 0, 0x5cc25a), 0.01, PAT.studs)])
prop('Outdoor', 'out_stripe', 'Parking stripe', () => [B(0.22, 0.02, 1.8, 0, 0.01, 0, P.yellow)])
prop('Outdoor', 'out_lamp', 'Street lamp', () => [C(0.22, 0.3, 0, 0.15, 0, 0x2a2f45, 0.26, 10), C(0.08, 4.2, 0, 2.4, 0, 0x2a2f45, 0.1, 8), R(B(0.9, 0.1, 0.12, 0.35, 4.45, 0, 0x2a2f45), 0.02), K(0.3, 0.3, 0.7, 4.35, 0, 0x2a2f45, 8), S(0.2, 0.12, 0.2, 0.7, 4.2, 0, 0xfff1c0, GLOW, 10)])
prop('Outdoor', 'out_bush', 'Bush', () => pat(PAT.leaf, [R(B(1.2, 0.8, 1.0, 0, 0.4, 0, P.green), 0.18), R(B(0.8, 0.6, 0.8, 0.35, 0.85, 0.1, 0x5bd16e), 0.16), R(B(0.7, 0.5, 0.7, -0.3, 0.8, -0.1, P.greenD), 0.14)]))
prop('Outdoor', 'out_tree', 'Tree', () => [R(B(0.5, 2.0, 0.5, 0, 1.0, 0, P.woodD), 0.06, PAT.planks), ...pat(PAT.leaf, [R(B(2.6, 1.6, 2.6, 0, 2.7, 0, P.green), 0.3), R(B(2.0, 1.2, 2.0, 0.2, 3.9, 0.1, 0x5bd16e), 0.25), R(B(1.2, 0.8, 1.2, -0.1, 4.8, 0, 0x7ddf7a), 0.2)])])
prop('Outdoor', 'out_fence', 'Fence 2 m', () => pat(PAT.planks, [...[-0.8, -0.27, 0.27, 0.8].map((x) => R(B(0.3, 1.2, 0.1, x, 0.6, 0, P.woodL), 0.03)), R(B(2, 0.14, 0.08, 0, 0.35, -0.08, P.wood), 0.02), R(B(2, 0.14, 0.08, 0, 0.9, -0.08, P.wood), 0.02)]))

// ---------- Vân bề mặt cho các mô hình cũ ----------
const TEXTURE: [string, number][] = [
  ['deco_rock', PAT.stone], ['sec_boulder', PAT.stone], ['deco_fern', PAT.leaf], ['deco_sand', PAT.plaster], ['deco_obelisk', PAT.stone], ['deco_statue', PAT.marble],
  ['deco_bench', PAT.planks], ['deco_carpet', PAT.fabric], ['deco_cushion', PAT.fabric], ['deco_console', PAT.metal], ['deco_rocket', PAT.metal],
  ['sec_vault', PAT.metal], ['sec_plate', PAT.metal], ['sec_chair', PAT.planks], ['sec_trex', PAT.leaf], ['sec_drone', PAT.metal],
  ['hide_shelf', PAT.planks], ['hide_table', PAT.planks], ['hide_washer', PAT.metal],
  ['cur_chest', PAT.planks], ['cur_crate', PAT.planks], ['van_sleigh', PAT.planks],
]
for (const [id, t] of TEXTURE) wrap(id, (ps) => pat(t, ps))
// Bộ xương khủng long trang trí: vân đá nhẹ cho xương
wrap('deco_brachio', (ps) => pat(PAT.plaster, ps))
