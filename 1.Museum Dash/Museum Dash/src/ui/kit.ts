// Hàm dựng phần tử giao diện. Dùng chung cho game và trang gallery.
import './ui.css'
import { G, type GlyphName } from './glyphs'
import type { Rarity } from '../art/style'

type Kid = Node | string | null | undefined | false
export function h(tag: string, cls = '', ...kids: Kid[]): HTMLElement {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  for (const k of kids) if (k !== null && k !== undefined && k !== false) e.append(k)
  return e
}
/** Phần tử có style đặt sẵn (vị trí tuyệt đối trong khung 1280×720). */
export function at(e: HTMLElement, css: Partial<CSSStyleDeclaration> | string): HTMLElement {
  if (typeof css === 'string') e.style.cssText += css
  else Object.assign(e.style, css)
  return e
}
export function glyph(name: GlyphName, cls = ''): HTMLElement {
  const e = h('span', 'gl ' + cls)
  e.style.display = 'inline-flex'
  e.innerHTML = G[name]
  return e
}
export function img(src: string, cls = '', css = ''): HTMLImageElement {
  const e = document.createElement('img')
  e.src = src
  e.draggable = false
  if (cls) e.className = cls
  if (css) e.style.cssText = css
  return e
}

export type BtnColor = 'green' | 'blue' | 'yellow' | 'red' | 'purple' | 'gray' | 'disabled'
export interface BtnOpts { color?: BtnColor; size?: 's' | 'm' | 'l' | 'xl'; icon?: GlyphName; ad?: boolean; sub?: string; bounce?: boolean; badge?: string }
export function btn(label: string, o: BtnOpts = {}): HTMLElement {
  const b = h('button', ['btn', o.color ?? 'green', o.size && o.size !== 'm' ? o.size : '', o.bounce ? 'bounce' : ''].filter(Boolean).join(' '))
  if (o.icon) b.append(glyph(o.icon))
  const lbl = h('span', '', label)
  if (o.sub) { lbl.append(h('span', 'sub', o.sub)) }
  b.append(lbl)
  if (o.ad) b.append(adTag())
  if (o.badge) b.append(h('span', 'badge', o.badge))
  return b
}
export function iconBtn(name: GlyphName, color: BtnColor = 'blue', small = false, badge?: string): HTMLElement {
  const b = h('button', `btn ibtn ${color}${small ? ' s' : ''}`, glyph(name))
  if (badge !== undefined) b.append(h('span', 'badge', badge))
  return b
}
export function adTag(text = 'AD'): HTMLElement { return h('span', 'ad', glyph('play'), text) }

export function fmt(n: number): string {
  if (n >= 1e9) return '$' + +(n / 1e9).toFixed(n < 1e10 ? 2 : 1) + 'B'
  if (n >= 1e6) return '$' + +(n / 1e6).toFixed(n < 1e7 ? 2 : 1) + 'M'
  if (n >= 1e4) return '$' + +(n / 1e3).toFixed(n < 1e5 ? 1 : 0) + 'K'
  return '$' + Math.round(n).toLocaleString('en-US')
}
export function pill(kind: 'cash' | 'star' | 'gift' | 'green', text: string, plus = false): HTMLElement {
  const ic = kind === 'cash' ? 'cash' : kind === 'star' ? 'star' : kind === 'gift' ? 'gift' : 'up'
  return h('div', `pill ${kind}`, h('span', 'ic', glyph(ic)), text, plus ? h('span', 'plus', glyph('plus')) : null)
}
export function stars(n: number, of = 3, size = 28): HTMLElement {
  const e = h('span', 'stars')
  e.style.fontSize = size + 'px'
  for (let i = 0; i < of; i++) e.append(glyph('star', i < n ? 'on' : ''))
  return e
}
export function bar(frac: number, o: { color?: string; text?: string; left?: boolean; marks?: { at: number; on: boolean }[]; w?: number; h?: number } = {}): HTMLElement {
  const e = h('div', 'bar')
  if (o.w) e.style.width = o.w + 'px'
  if (o.h) e.style.height = o.h + 'px'
  const fill = h('div', 'fill')
  fill.style.width = `calc(${Math.max(0, Math.min(1, frac)) * 100}% - 4px)`
  if (o.color) fill.style.setProperty('--c', o.color)
  e.append(fill)
  if (o.text) e.append(h('div', 'txt' + (o.left ? ' left' : ''), o.text))
  for (const m of o.marks ?? []) { const s = h('span', 'mark' + (m.on ? ' on' : ''), glyph('star')); s.style.left = m.at * 100 + '%'; e.append(s) }
  return e
}
export function panel(x: number, y: number, w: number, hgt: number, title?: string, ribbon: 'yellow' | 'red' | 'blue' | 'green' | 'purple' = 'yellow', close = false): HTMLElement {
  const p = at(h('div', 'panel'), `left:${x}px;top:${y}px;width:${w}px;height:${hgt}px`)
  if (title) p.append(h('div', `ribbon ${ribbon === 'yellow' ? '' : ribbon}`, title))
  if (close) { const b = iconBtn('close', 'red', true); b.classList.add('close'); p.append(b) }
  return p
}

export interface SlotOpts { rarity?: Rarity; unknown?: boolean; count?: string; key?: string; tag?: string; sel?: boolean; locked?: boolean; size?: number; cls?: string }
export function slot(src: string, o: SlotOpts = {}): HTMLElement {
  const e = h('div', ['slot', o.rarity ? 'r-' + o.rarity : '', o.unknown ? 'unknown' : '', o.sel ? 'sel' : '', o.cls ?? ''].filter(Boolean).join(' '), img(src))
  if (o.size) { e.style.width = e.style.height = o.size + 'px'; e.style.borderRadius = Math.round(o.size / 5.6) + 'px' }
  if (o.count) e.append(h('span', 'cnt', o.count))
  if (o.key) e.append(h('span', 'key', o.key))
  if (o.tag) e.append(h('span', 'tag new', o.tag))
  if (o.locked) e.append(h('span', 'lockic', glyph('lock')))
  return e
}
export function rarityChip(r: Rarity, name: string): HTMLElement { return h('span', `rar r-${r}`, name) }
export function tabs(items: (string | [string, string])[], active: number): HTMLElement {
  return h('div', 'tabs', ...items.map((t, i) => (Array.isArray(t) ? h('div', 'tab' + (i === active ? ' on' : ''), img(t[1]), t[0]) : h('div', 'tab' + (i === active ? ' on' : ''), t))))
}
export function toggle(on: boolean): HTMLElement { return h('div', 'toggle' + (on ? ' on' : '')) }
export function seg(items: string[], active: number): HTMLElement { return h('div', 'seg', ...items.map((t, i) => h('span', i === active ? 'on' : '', t))) }
export function keycap(k: string): HTMLElement { return h('span', 'key', k) }

/** Khung màn hình 1280×720, có ảnh nền tùy chọn. */
export function stage(bg?: string): HTMLElement {
  const s = h('div', 'stage')
  if (bg) s.append(img(bg, 'bg'))
  return s
}
/** Co giãn khung 1280×720 vừa với phần tử cha (giữ tỉ lệ 16:9). */
export function fit(stageEl: HTMLElement, host: HTMLElement) {
  const apply = () => {
    const k = Math.min(host.clientWidth / 1280, host.clientHeight / 720)
    stageEl.style.transformOrigin = '0 0'
    stageEl.style.transform = `scale(${k})`
    stageEl.style.position = 'absolute'
    stageEl.style.left = (host.clientWidth - 1280 * k) / 2 + 'px'
    stageEl.style.top = (host.clientHeight - 720 * k) / 2 + 'px'
  }
  apply()
  const ro = new ResizeObserver(apply)
  ro.observe(host)
  return () => ro.disconnect()
}
