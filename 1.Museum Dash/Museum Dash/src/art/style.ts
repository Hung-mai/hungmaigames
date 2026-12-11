// Bảng màu và hằng số phong cách: khối vuông vát cạnh, màu tươi, vân bề mặt vẽ bằng shader, đêm sáng màu.

export const RARITY = {
  C: { name: 'Common', color: 0xb0b7c3, css: '#b0b7c3' },
  U: { name: 'Uncommon', color: 0x5bd16e, css: '#5bd16e' },
  R: { name: 'Rare', color: 0x3fa9ff, css: '#3fa9ff' },
  E: { name: 'Epic', color: 0xa35bff, css: '#a35bff' },
  L: { name: 'Legendary', color: 0xffc93c, css: '#ffc93c' },
  M: { name: 'Mythic', color: 0xff4d6d, css: '#ff4d6d' },
} as const
export type Rarity = keyof typeof RARITY

// Màu dùng chung khi dựng mô hình
export const P = {
  skin: 0xf2c48d, skin2: 0xc68a5a, black: 0x23232b, white: 0xf4f4f0, ivory: 0xece3cc, bone: 0xddd2b4,
  grayL: 0xb9bec9, gray: 0x8a90a0, grayD: 0x555b6b, steel: 0x9aa6b8, gold: 0xf2b632, goldD: 0xc98a12,
  silver: 0xd6dbe3, bronze: 0xb8743a, wood: 0x9a6a3e, woodD: 0x6e4527, woodL: 0xc99a62, red: 0xe5483b,
  redD: 0xa8262a, orange: 0xff8a3d, yellow: 0xffd54a, green: 0x4cbf5a, greenD: 0x2f7d3a, teal: 0x2bb3a6,
  blue: 0x3f7fe0, blueD: 0x24427f, navy: 0x1f2a55, cyan: 0x3fd1ff, purple: 0x8a55e0, pink: 0xff7ab0,
  sand: 0xe8c47a, sandD: 0xc99f55, stone: 0xb7ab92, stoneD: 0x8c7f66, marble: 0xeceae4, velvet: 0xb0122b,
  glass: 0xbfe9ff, amber: 0xffa21f, lime: 0x9be15d, alien: 0x7dff6a, neonB: 0x3fb6ff, neonP: 0xb36bff,
  guard: 0x2d6cdf, guardD: 0x1b2f66, laser: 0xff2d55,
}

export interface MuseumPalette {
  floor: number; floor2: number; wall: number; wallLow: number; trim: number; accent: number; light: number; fog: number
  floorPat: number; wallPat: number; lowPat: number; sky: 'dusk' | 'space' | 'desert'
}
// Vân: 1 studs, 2 planks, 3 tiles, 4 bricks, 5 plaster, 6 marble, 7 fabric, 8 panel, 11 stone, 12 smalltiles
export const MUSEUM: Record<number, MuseumPalette & { name: string; short: string }> = {
  1: { name: 'Dino Hall', short: 'DINO HALL', floor: 0xf0c48a, floor2: 0xe3ae72, wall: 0xb9e3c6, wallLow: 0x3f9b6a, trim: 0xfff1d0, accent: 0x9bd17a, light: 0xfff0c8, fog: 0xffb4c8, floorPat: 3, wallPat: 5, lowPat: 8, sky: 'dusk' },
  2: { name: "Pharaoh's Wing", short: "PHARAOH'S WING", floor: 0xf2d08a, floor2: 0xe6bd6e, wall: 0xf0cf8c, wallLow: 0x2f8fd6, trim: 0xffe9a8, accent: 0xff8a3d, light: 0xffc27a, fog: 0xffc49a, floorPat: 11, wallPat: 11, lowPat: 8, sky: 'desert' },
  3: { name: 'Grand Gallery', short: 'GRAND GALLERY', floor: 0xd69a5e, floor2: 0xc78a50, wall: 0xfdf6ea, wallLow: 0xc8324a, trim: 0xf2c14e, accent: 0xc9a227, light: 0xfff4de, fog: 0xffb4c8, floorPat: 2, wallPat: 5, lowPat: 8, sky: 'dusk' },
  4: { name: 'Royal Treasury', short: 'ROYAL TREASURY', floor: 0xf3ede4, floor2: 0xe2d8ca, wall: 0x8a5bd6, wallLow: 0x5a2f9a, trim: 0xffc93c, accent: 0xffd54a, light: 0xffe7a8, fog: 0xffb4c8, floorPat: 6, wallPat: 5, lowPat: 8, sky: 'dusk' },
  5: { name: 'Cosmos Center', short: 'COSMOS CENTER', floor: 0x5b4fa8, floor2: 0x4c418f, wall: 0x4a5bb0, wallLow: 0x2c3577, trim: 0x7fe3ff, accent: 0xb36bff, light: 0xb8ecff, fog: 0xd07ad8, floorPat: 1, wallPat: 9, lowPat: 8, sky: 'space' },
}

// Đêm sáng màu: trời tím hồng, ánh sáng gần như ban ngày để mọi thứ rõ và tươi
export const LIGHT = {
  sky: 0xe4e9ff, ground: 0xb08f9e, hemi: 2.1, key: 0xfff1de, keyI: 2.3, fill: 0xb9c6ff, fillI: 0.7, bg: 0x2f3a8f,
  // tên cũ, giữ để mã cũ chạy
  moon: 0xfff1de, moonI: 2.3,
}
