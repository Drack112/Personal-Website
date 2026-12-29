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
    for (const [x, y] of [
      [96, 2],
      [140, 5],
    ] as const) {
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
  body0: '#0c0f10',
  body1: '#191e1f',
  body2: '#2a3132',
  body3: '#465050',
  metal: '#8d9698',
  white: '#f1f4f4',
  redOff: '#6d0c10',
  red: '#d11a1e',
  redHi: '#ff7a5c',
  yellow: '#e8b824',
  led: '#ff3b30',
  ledGhost: '#2a0a09',
}

/** Kamen Rider Black: a plain black set with his eyes, antennae and red-yellow trim */
const rider: MiniSkin = {
  w: 160,
  h: 162,
  screen: { x: 12, y: 36, w: 136, h: 102 },
  title: { x: 38, y: 24, w: 82, h: 9 },
  keys: {
    prev: { x: 56, y: 145, w: 15, h: 11 },
    play: { x: 73, y: 145, w: 19, h: 11 },
    next: { x: 94, y: 145, w: 15, h: 11 },
    tv: { x: 124, y: 23, w: 12, h: 10 },
    close: { x: 138, y: 23, w: 12, h: 10 },
  },
  draw(p, _t, s) {
    for (const side of [-1, 1] as const) {
      const at = (x: number) => 80 + side * x
      p.curve(at(5), 18, at(8), 5, at(24), 2, R.line)
      p.curve(at(4), 18, at(7), 4, at(24), 1, R.metal)
      // the casing drawn next hides the lower half of each eye
      p.disc(at(34), 20, 13, R.line)
      p.disc(at(34), 20, 12, s.playing ? R.red : R.redOff)
      p.rect(at(34) - 5, 11, 5, 2, s.playing ? R.redHi : R.red)
    }

    p.panel(2, 18, 156, 142, 7, R.body1, R.body3, R.body0, R.line)
    p.rrect(10, 34, 140, 106, 5, R.line)
    p.rrect(this.screen.x, this.screen.y, this.screen.w, this.screen.h, 5, null)
    p.text(12, 25, s.label.replace(/\s/g, '').slice(0, 6), R.led)

    p.hline(10, 141, 140, R.red)
    p.hline(10, 142, 140, R.yellow)
    p.segText(12, 147, clock(s.time), 5, 7, R.led, R.ledGhost)
    p.rect(114, 149, 36, 3, R.line)
    p.rect(114, 149, Math.round(36 * s.progress), 3, R.yellow)

    for (const [k, r] of Object.entries(this.keys) as [MiniKey, Rect][]) {
      const down = s.pressed === k
      const main = k === 'play'
      p.rrect(r.x, r.y, r.w, r.h, 2, main ? (down ? R.redOff : R.red) : down ? R.body0 : R.body2)
      icon(p, r, main && s.playing ? 'pause' : k, R.white, down ? 1 : 0)
    }
  },
}

export const miniSkins = { tv, rider }
