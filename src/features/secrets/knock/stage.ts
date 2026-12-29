import city from '@/assets/drones/city.png'
import guard from '@/assets/drones/guard.png'
import outpost from '@/assets/drones/outpost.png'
import sky from '@/assets/drones/sky.png'
import spire from '@/assets/drones/spire.png'
import vDown from '@/assets/drones/v-down.png'
import vFlip from '@/assets/drones/v-flip.png'
import vFly from '@/assets/drones/v-fly.png'
import vIdle from '@/assets/drones/v-idle.png'
import vSlash from '@/assets/drones/v-slash.png'
import vSlide from '@/assets/drones/v-slide.png'
import vSwipe from '@/assets/drones/v-swipe.png'
import vWalk from '@/assets/drones/v-walk.png'
import head from '@/assets/drones/worker-head.png'
import worker from '@/assets/drones/worker-run.png'

import { AT, W, type Bit, type Knock, type Thing } from './rules'

export { W }
export const H = 180
const GROUND = 152
const INK = '#06060a'

const image = (src: string) => {
  const i = new Image()
  i.src = src
  return i
}

/** `axis` is her body in the frame, `drop` how far the drawing goes below her feet */
const pose = (src: string, w: number, h: number, axis: number, drop = 1) => ({ img: image(src), w, h, axis, drop })

// cut out of the scenery: [x, y, width, height]
const PROPS = [
  [436, 130, 30, 92],
  [212, 164, 46, 58],
  [296, 198, 68, 24],
  [40, 148, 62, 74],
] as const
const DIGITS = [
  '.#.##..#..#.###',
  '###..#####..###',
  '###..####..####',
  '#.##.####..#..#',
  '####..###..####',
  '####..####.####',
  '###..#..#..#..#',
  '####.#####.####',
  '####.####..####',
]
const GATE = { x: 556, y: 126, w: 172, h: 99, left: 584, right: 696, top: 150 }

export function stage() {
  const art = {
    sky: image(sky),
    city: image(city),
    spire: image(spire),
    outpost: image(outpost),
    worker: image(worker),
    guard: image(guard),
    head: image(head),
  }
  const v = {
    idle: pose(vIdle, 71, 56, 39),
    run: pose(vWalk, 89, 51, 53),
    slide: pose(vSlide, 97, 42, 59),
    swipe: pose(vSwipe, 95, 56, 45),
    slash: pose(vSlash, 133, 60, 62, 4),
    flip: pose(vFlip, 90, 64, 45),
    fly: pose(vFly, 109, 88, 85),
    down: pose(vDown, 94, 63, 46),
  }

  // tiles are not seamless, so every other one is mirrored
  function tile(g: CanvasRenderingContext2D, img: HTMLImageElement, scroll: number) {
    if (!img.width) return
    for (let k = Math.floor(scroll / img.width); k * img.width - scroll < W; k++) {
      const at = Math.round(k * img.width - scroll)
      g.save()
      g.translate(k % 2 ? at + img.width : at, -78)
      if (k % 2) g.scale(-1, 1)
      g.drawImage(img, 0, 0)
      g.restore()
    }
  }

  function props(g: CanvasRenderingContext2D, gone: number) {
    const scroll = gone * 0.7
    for (let k = Math.floor(scroll / 130) - 1; k * 130 - scroll < W; k++) {
      const [x, y, w, h] = PROPS[(k * 7 + 40) % 4]!
      g.drawImage(art.outpost, x, y, w, h, Math.round(k * 130 + ((k * 37) % 50) - scroll), GROUND - 3 - h, w, h)
    }
  }

  function snow(g: CanvasRenderingContext2D, gone: number) {
    g.fillStyle = '#c4c4ea'
    g.fillRect(0, GROUND - 4, W, 2)
    ;['#8f8ad0', '#7d78c4', '#6a65b4', '#5a55a3', '#46418a'].forEach((c, i) => {
      g.fillStyle = c
      g.fillRect(0, GROUND - 2 + i * 6, W, H)
    })
    const span = W + 40
    for (let k = 0; k < 26; k++) {
      g.fillStyle = k % 3 ? '#4e4996' : '#b3aee6'
      g.fillRect(Math.round((((k * 61 - gone) % span) + span) % span) - 20, GROUND + 5 + ((k * 7) % 21), k % 3 ? 14 : 5, 1)
    }
  }

  function gate(g: CanvasRenderingContext2D, x: number, open: number, number: number, front: boolean) {
    const at = x - (GATE.left - GATE.x)
    const y = GROUND - GATE.h
    if (at > W || at < -GATE.w) return
    const mid = (GATE.left + GATE.right) / 2
    const leaf = mid - GATE.left
    const high = GATE.h - (GATE.top - GATE.y)
    if (front) {
      // the near side of the frame, so she goes in and not past it
      g.drawImage(
        art.outpost,
        GATE.right,
        GATE.y,
        GATE.x + GATE.w - GATE.right,
        GATE.h,
        at + GATE.right - GATE.x,
        y,
        GATE.x + GATE.w - GATE.right,
        GATE.h,
      )
      return
    }
    g.drawImage(art.outpost, GATE.x, GATE.y, GATE.w, GATE.h, at, y, GATE.w, GATE.h)
    const inside = x
    const top = GROUND - high
    if (open) {
      const light = g.createLinearGradient(0, top, 0, GROUND)
      light.addColorStop(0, '#1a0d2e')
      light.addColorStop(1, '#5a3a9a')
      g.fillStyle = light
      g.fillRect(inside, top, leaf * 2, high)
      const slid = Math.round(leaf * open)
      g.drawImage(art.outpost, GATE.left + slid, GATE.top, leaf - slid, high, inside, top, leaf - slid, high)
      g.drawImage(art.outpost, mid, GATE.top, leaf - slid, high, inside + leaf + slid, top, leaf - slid, high)
    } else {
      // cover the painted 3 and write this door's own number
      g.fillStyle = '#2d3160'
      g.fillRect(inside + leaf - 14, top + 19, 28, 34)
      g.fillStyle = '#c4cbe6'
      ;[...DIGITS[number - 1]!].forEach(
        (c, i) => c === '#' && g.fillRect(inside + leaf - 12 + (i % 3) * 8, top + 21 + Math.floor(i / 3) * 6, 8, 6),
      )
    }
  }

  function thing(g: CanvasRenderingContext2D, t: Thing, x: number, time: number) {
    const top = Math.round(GROUND - t.y - t.h)
    if (t.kind === 'worker') {
      const f = t.y > 1 ? 2 : Math.floor(time * 13 + t.n * 3) % 8
      g.drawImage(art.worker, f * 46, t.n * 46, 46, 46, x - 15, Math.round(GROUND - t.y - 45), 46, 46)
    } else if (t.kind === 'guard') g.drawImage(art.guard, t.n > 1.38 ? 60 : 0, 0, 60, 46, x - 26, GROUND - 45, 60, 46)
    else if (t.kind === 'bolt') {
      g.fillStyle = '#7fd4ff'
      g.fillRect(x, top - 1, t.w, t.h + 2)
      g.fillStyle = '#fff'
      g.fillRect(x - 2, top, t.w, t.h)
    } else if (t.kind === 'scout') scout(g, x, top, Math.floor(time * 12) % 2)
    else if (t.kind === 'spikes') spikes(g, t, x, top)
    else barrier(g, t, x, top)
  }

  function bit(g: CanvasRenderingContext2D, b: Bit, x: number) {
    const y = Math.round(GROUND - b.y)
    if (b.kind === 'head') {
      g.save()
      g.translate(x, y - 8)
      g.rotate(b.life * 9)
      g.drawImage(art.head, b.n * 22, 0, 22, 22, -11, -11, 22, 22)
      g.restore()
      return
    }
    const oil = b.kind === 'oil'
    g.fillStyle = oil ? '#b05afc' : '#14141f'
    g.fillRect(x - 1, y - 3, 4, 4)
    g.fillStyle = oil ? INK : '#fdde14'
    g.fillRect(x, y - 2, 3, 3)
  }

  function heroine(g: CanvasRenderingContext2D, { s }: Knock, ready: boolean) {
    const f = (p: (typeof v)[keyof typeof v], k: number, lift = 0) =>
      g.drawImage(p.img, k * p.w, 0, p.w, p.h, AT - p.axis, Math.round(GROUND - s.y - lift) - p.h + p.drop, p.w, p.h)
    if (ready) return f(v.idle, Math.floor(s.time * 6) % 6)
    if (s.phase === 'down') return f(v.down, Math.min(3, Math.floor(s.since * 4)))
    // blinks while nothing can touch her
    if (s.safe > 0 && Math.floor(s.safe * 14) % 2) return
    if (s.phase === 'door')
      return s.swing < 0.6 ? f(v.slash, (s.knocks % 2 ? 0 : 6) + Math.floor(s.swing * 10)) : f(v.idle, Math.floor(s.time * 6) % 6)
    if (s.swing < 0.36) return f(v.swipe, Math.min(5, 1 + Math.floor(s.swing * 14)))
    if (s.sliding) {
      f(v.slide, Math.floor(s.time * 8) % 2)
      g.fillStyle = '#fff'
      for (let i = 0; i < 7; i++)
        g.fillRect(AT - 14 - ((i * 13 + Math.floor(s.gone)) % 40), GROUND - ((i * 5 + Math.floor(s.gone / 5)) % 8), 2, 2)
      return
    }
    if (s.gliding) return f(v.fly, Math.floor(s.time * 13) % 8)
    if (s.y > 0) return f(v.flip, s.vy > 220 ? 5 : s.vy > 120 ? 0 : s.vy > 20 ? 1 : s.vy > -80 ? 2 : s.vy > -170 ? 3 : 4, -6)
    if (s.phase === 'enter' && s.speed < 20) return f(v.idle, 0)
    f(v.run, Math.floor(s.gone / 9) % 16)
  }

  let day = 0

  return function draw(g: CanvasRenderingContext2D, game: Knock, { motion, ready }: { motion: boolean; ready: boolean }) {
    const { s } = game
    const { gone, time } = s
    day += Math.max(-0.03, Math.min(0.03, Number(s.day) - day))
    g.save()
    g.fillStyle = '#0a0a18'
    g.fillRect(0, 0, W, H)
    if (motion && s.shake) g.translate(Math.round(Math.sin(time * 90) * 3 * Math.min(1, s.shake * 4)), 0)
    g.drawImage(art.sky, -100, -40)
    tile(g, art.city, gone * 0.12)
    tile(g, art.spire, gone * 0.35)
    props(g, gone)
    snow(g, gone)
    if (day) daylight(g, Math.round(W * day))
    const door = game.door()
    const doorX = Math.round(door.x - gone)
    gate(g, doorX, door.open, door.number, false)
    for (const t of s.things) thing(g, t, Math.round(t.x - gone), time)
    heroine(g, game, ready)
    if (s.phase === 'enter') gate(g, doorX, door.open, door.number, true)
    for (const b of s.bits) bit(g, b, Math.round(b.x - gone))
    if (motion)
      for (let i = 0; i < 26; i++) {
        g.fillStyle = day > 0.5 ? '#8f8bc9' : '#c4c4ea'
        const d = i % 4 ? 1 : 2
        g.fillRect(
          Math.round((((i * 83 - gone * (0.5 + (i % 3) * 0.2)) % W) + W) % W),
          Math.round((i * 47 + time * (18 + (i % 4) * 9)) % GROUND),
          d,
          d,
        )
      }
    g.restore()
    if (s.heat > 70) {
      const pulse = motion ? 0.75 + Math.sin(time * 9) * 0.25 : 1
      const edge = g.createRadialGradient(W / 2, H / 2, 90, W / 2, H / 2, 200)
      edge.addColorStop(0, 'rgb(255 50 40 / 0)')
      edge.addColorStop(1, `rgb(255 50 40 / ${((s.heat - 70) / 30) * 0.75 * pulse})`)
      g.fillStyle = edge
      g.fillRect(0, 0, W, H)
    }
  }
}

/** the night inverted and washed in lilac, coming in from the right; what moves keeps its colours */
function daylight(g: CanvasRenderingContext2D, wide: number) {
  g.save()
  g.beginPath()
  g.rect(W - wide, 0, wide, GROUND - 4)
  g.clip()
  g.globalCompositeOperation = 'difference'
  g.fillStyle = '#fff'
  g.fillRect(0, 0, W, H)
  g.globalCompositeOperation = 'color'
  g.fillStyle = '#a9a4e0'
  g.fillRect(0, 0, W, H)
  g.restore()
  g.fillStyle = 'rgb(255 255 255 / 0.45)'
  g.fillRect(W - wide, GROUND - 4, wide, H)
}

function scout(g: CanvasRenderingContext2D, x: number, y: number, flap: number) {
  g.fillStyle = INK
  g.fillRect(x + 3, y, 14, 11)
  g.fillStyle = '#fdde14'
  for (const side of [0, 14]) g.fillRect(x + side, flap ? y - 1 : y + 3, 6, 2)
  g.fillStyle = '#c9a6ff'
  g.fillRect(x + 4, y + 1, 12, 9)
  g.fillStyle = INK
  g.fillRect(x + 5, y + 3, 9, 5)
  g.fillStyle = '#ff3b4e'
  g.fillRect(x + 6, y + 4, 3, 3)
}

function spikes(g: CanvasRenderingContext2D, t: Thing, x: number, top: number) {
  for (let s = 0; s < t.w; s += 14) {
    const wide = (i: number) => 1 + Math.floor((i / t.h) * 5)
    g.fillStyle = INK
    for (let i = 0; i < t.h; i++) g.fillRect(x + s + 7 - wide(i) - 1, top + i, wide(i) * 2 + 2, 1)
    for (let i = 2; i < t.h; i++) {
      const w = wide(i)
      g.fillStyle = '#b05afc'
      g.fillRect(x + s + 7 - w, top + i, w * 2, 1)
      g.fillStyle = '#ecd2ff'
      g.fillRect(x + s + 7 - w, top + i, Math.ceil(w / 2), 1)
    }
  }
}

function barrier(g: CanvasRenderingContext2D, t: Thing, x: number, top: number) {
  g.fillStyle = INK
  g.fillRect(x - 1, top - 1, t.w + 2, t.h + 2)
  for (let yy = 0; yy < t.h; yy++)
    for (let xx = 0; xx < t.w; xx += 2) {
      g.fillStyle = (xx + yy) % 12 < 6 ? '#fdde14' : '#14141f'
      g.fillRect(x + xx, top + yy, 2, 1)
    }
}
