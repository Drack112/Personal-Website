import type { Theme } from '@/data/themes'
import type { Color, Pixels } from '@/lib/pixel'

import { tvPalettes } from './tvPalettes'

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export type MiniKey = 'prev' | 'play' | 'next' | 'tv' | 'close'

export interface MiniState {
  theme: Theme
  playing: boolean
  label: string
  time: number | null
  progress: number
  pressed: MiniKey | null
}

export interface MiniSkin {
  w: number
  h: number
  screen: Rect
  /** free space for the title, when the casing has one */
  title?: Rect
  keys: Record<MiniKey, Rect>
  draw: (p: Pixels, t: number, s: MiniState) => void
}

const icons: Record<MiniKey | 'pause', readonly string[]> = {
  prev: ['10001', '10011', '10111', '10011', '10001'],
  next: ['10001', '11001', '11101', '11001', '10001'],
  play: ['1000', '1100', '1110', '1100', '1000'],
  pause: ['11011', '11011', '11011', '11011', '11011'],
  tv: ['11100', '10000', '10101', '00011', '00111'],
  close: ['10001', '01010', '00100', '01010', '10001'],
}

const clock = (s: number | null) => {
  if (s === null) return '--:--'
  const m = Math.floor(s / 60)
  return `${String(m % 100).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

function icon(p: Pixels, r: Rect, name: keyof typeof icons, c: Color, dy = 0) {
  const rows = icons[name]
  p.sprite(r.x + ((r.w - rows[0]!.length + 1) >> 1), r.y + ((r.h - 5) >> 1) + dy, rows, c)
}

const tv: MiniSkin = {
  w: 160,
  h: 158,
  screen: { x: 12, y: 32, w: 136, h: 102 },
  title: { x: 38, y: 20, w: 82, h: 9 },
  keys: {
    prev: { x: 56, y: 139, w: 15, h: 11 },
    play: { x: 73, y: 139, w: 19, h: 11 },
    next: { x: 94, y: 139, w: 15, h: 11 },
    tv: { x: 124, y: 19, w: 12, h: 10 },
    close: { x: 138, y: 19, w: 12, h: 10 },
  },
  draw(p, t, s) {
    const C = tvPalettes[s.theme]
    for (const [x, y] of [[96, 2], [140, 5]] as const) {
      p.line(116, 15, x, y, C.metal1)
      p.line(116, 14, x, y - 1, C.metal3)
      p.disc(x, y, 1, C.metal2)
    }
    p.rrect(106, 10, 22, 8, 4, C.line)
    p.rrect(107, 11, 20, 7, 3, C.case3)

    p.panel(2, 14, 156, 142, 7, C.case2, C.case4, C.case0, C.line)
    p.hline(9, 16, 142, C.case5)
    p.dither(4, 146, 152, 7, C.case1, 2)
    p.rrect(9, 29, 142, 108, 5, C.line)
    p.rrect(10, 30, 140, 106, 5, s.playing ? C.glow : C.bezel1)
    p.rrect(this.screen.x, this.screen.y, this.screen.w, this.screen.h, 5, null)

    p.rect(9, 19, 27, 9, C.line)
    p.text(12, 21, s.label.replace(/\s/g, '').slice(0, 6), C.red)

    p.rect(9, 139, 44, 12, C.line)
    p.rect(10, 140, 42, 10, C.vfdBox)
    p.segText(17, 141, clock(s.time), 5, 7, C.vfd, C.vfdGhost)
    p.rect(112, 139, 39, 12, C.line)
    for (let i = 0; i < 9; i++) {
      const h = s.playing ? 2 + Math.round(3 + 3 * Math.sin(t * (4 + (i % 4)) + i * 1.9)) : 1
      p.rect(114 + i * 4, 149 - h, 3, h, h > 6 ? C.gold : C.green)
    }
    p.hline(10, 153, 140, C.case0)
    p.hline(10, 153, Math.round(140 * s.progress), C.gold)

    for (const [k, r] of Object.entries(this.keys) as [MiniKey, Rect][]) {
      const down = s.pressed === k
      const main = k === 'play'
      p.panel(r.x, r.y, r.w, r.h, 2, main ? C.orange : C.case3, down ? C.case1 : main ? C.gold : C.case5, C.case0, C.line)
      icon(p, r, main && s.playing ? 'pause' : k, main ? C.line : C.cream, down ? 1 : 0)
    }
  },
}

const R = {
  line: '#050607',
  body0: '#0d1011',
  body1: '#171c1d',
  body2: '#232a2b',
  body3: '#3a4443',
  body4: '#64706d',
  eye0: '#4a0508',
  eye1: '#94090f',
  eye2: '#dc1a1c',
  eye3: '#ff6a4a',
  eye4: '#ffc9a8',
  stripeR: '#c4181b',
  stripeY: '#e8b824',
  metal0: '#555c5e',
  metal1: '#8d9698',
  metal2: '#c8cfd0',
  metal3: '#f4f7f7',
  led: '#ff3b30',
  ledGhost: '#2a0a09',
}

function eye(p: Pixels, cx: number, cy: number, side: 1 | -1, lit: number) {
  for (let y = -13; y <= 13; y++) {
    for (let x = -21; x <= 21; x++) {
      const u = x * side
      const yy = y - u * 0.28
      const d = (u / 20) ** 2 + (yy / (u > 0 ? 10.5 : 8.5)) ** 2
      if (d > 1.18) continue
      if (d > 0.94) {
        p.px(cx + x, cy + y, d > 1.06 ? R.line : R.metal0)
        continue
      }
      // facets of the compound eye
      const seam = (y & 3) === 0 || ((x + ((y >> 2) & 1) * 2) & 3) === 0
      const v = (seam ? 0 : 1) + (yy < -2 ? 1 : 0) + lit - (d > 0.6 ? 1 : 0)
      p.px(cx + x, cy + y, [R.eye0, R.eye1, R.eye2, R.eye3][Math.max(0, Math.min(3, v))]!)
    }
  }
  p.rect(cx - 8 * side - 2, cy - 6, 4, 1, R.eye4)
  p.rect(cx - 8 * side - 3, cy - 5, 2, 1, R.eye4)
}

/** Kamen Rider Black: helmet on top, belt with the King Stone below */
const rider: MiniSkin = {
  w: 164,
  h: 178,
  screen: { x: 14, y: 44, w: 136, h: 102 },
  keys: {
    prev: { x: 50, y: 158, w: 15, h: 11 },
    play: { x: 70, y: 151, w: 25, h: 25 },
    next: { x: 100, y: 158, w: 15, h: 11 },
    tv: { x: 122, y: 158, w: 14, h: 11 },
    close: { x: 140, y: 158, w: 14, h: 11 },
  },
  draw(p, t, s) {
    const beat = s.playing ? (Math.sin(t * 3.2) > 0.55 ? 1 : 0) : -1

    for (const side of [-1, 1] as const) {
      p.curve(82 + side * 9, 13, 82 + side * 16, 2, 82 + side * 38, 1, R.line)
      p.curve(82 + side * 9, 12, 82 + side * 16, 1, 82 + side * 38, 0, R.metal1)
      p.curve(82 + side * 8, 13, 82 + side * 15, 2, 82 + side * 34, 1, R.metal0)
    }
    p.rrect(28, 7, 108, 50, 22, R.line)
    p.rrect(29, 8, 106, 50, 21, R.body3)
    p.rrect(30, 9, 104, 50, 21, R.body1)
    p.hline(62, 9, 40, R.body4)

    p.panel(4, 38, 156, 116, 6, R.body1, R.body3, R.body0, R.line)
    p.dither(6, 130, 152, 22, R.body0, 2)
    for (const x of [6, 154]) {
      p.vline(x, 60, 74, R.stripeR)
      p.vline(x + 1, 60, 74, R.stripeY)
      p.vline(x + 2, 60, 74, R.stripeR)
      for (const y of [72, 97, 122]) p.rect(x, y, 3, 2, R.line)
    }
    p.rrect(11, 41, 142, 108, 5, R.line)
    p.rrect(12, 42, 140, 106, 5, s.playing ? '#2c0b0b' : R.body0)
    p.rrect(this.screen.x, this.screen.y, this.screen.w, this.screen.h, 5, null)

    eye(p, 53, 25, -1, beat)
    eye(p, 111, 25, 1, beat)
    p.rect(79, 9, 7, 13, R.line)
    p.rect(80, 10, 5, 11, R.metal0)
    p.vline(81, 10, 11, R.metal2)
    p.rect(81, 13, 3, 4, s.playing ? R.eye3 : R.eye1)
    const label = s.label.replace(/\s/g, '').slice(0, 5)
    const lw = label.length * 4 - 1
    p.rect(80 - (lw >> 1), 28, lw + 6, 9, R.line)
    p.text(83 - (lw >> 1), 30, label, R.led)

    p.rrect(1, 153, 162, 21, 4, R.line)
    p.rrect(2, 154, 160, 19, 3, R.metal0)
    p.rect(4, 155, 156, 1, R.metal2)
    p.rrect(4, 157, 156, 13, 2, R.body0)
    p.hline(4, 171, 156, R.metal1)
    p.hline(4, 171, Math.round(156 * s.progress), R.led)
    p.segText(10, 160, clock(s.time), 5, 7, R.led, R.ledGhost)

    const { x, y } = this.keys.play
    const cx = x + 12
    const cy = y + 12
    p.disc(cx, cy, 13, R.line)
    p.disc(cx, cy, 12, R.metal1)
    p.ring(cx, cy, 12, R.metal3)
    p.disc(cx, cy, 10, R.line)
    p.disc(cx, cy, 9, R.eye0)
    // the stone spins while the video runs
    const spin = s.playing ? t * 5 : 0.6
    for (let r = 2; r <= 8; r++) {
      for (let k = 0; k < 6; k++) {
        const a = spin + (k * Math.PI) / 3 + r * 0.16
        const dx = Math.round(Math.cos(a) * r)
        const dy = Math.round(Math.sin(a) * r)
        p.rect(cx + dx, cy + dy, 2, 2, r > 6 ? R.eye1 : R.eye2)
      }
    }
    p.disc(cx, cy, 5, s.pressed === 'play' ? R.eye1 : R.eye2)
    p.px(cx - 4, cy - 4, R.eye4)
    p.sprite(s.playing ? cx - 2 : cx - 1, cy - 2, icons[s.playing ? 'pause' : 'play'], R.metal3)

    for (const k of ['prev', 'next', 'tv', 'close'] as const) {
      const r = this.keys[k]
      const down = s.pressed === k
      p.panel(r.x, r.y, r.w, r.h, 2, R.body2, down ? R.body0 : R.body4, R.line, R.line)
      icon(p, r, k, R.metal2, down ? 1 : 0)
    }
  },
}

export const miniSkins = { tv, rider }
