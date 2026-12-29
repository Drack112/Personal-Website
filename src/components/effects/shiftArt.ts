import vFly from '@/assets/drones/v-fly.png'
import bat from '@/assets/vampire/bat.png'
import { rand } from '@/lib/random'

/** paints one frame of a transition; `t` goes 0..1 and the screen must be fully covered at 0.5 */
export type ShiftPainter = (g: CanvasRenderingContext2D, w: number, h: number, t: number) => void

const clamp = (n: number) => Math.max(0, Math.min(1, n))

function image(src: string) {
  const i = new Image()
  i.src = src
  return i
}

/** a swarm sweeps across: bats ride both edges of the dark it drags along */
function bats(): ShiftPainter {
  const sheet = image(bat)
  const W = 40
  const H = 29
  const flock = Array.from({ length: 64 }, (_, i) => ({
    y: ((i >> 1) + Math.random()) / 32,
    dx: (i % 2 ? 1 : -1) * rand(-14, 78),
    beat: rand(0, 4),
    front: i % 2,
  }))
  const wobble = Array.from({ length: 64 }, () => rand(-12, 12))
  return (g, w, h, t) => {
    const pad = 110
    const front = clamp(t * 2) * (w + pad * 2) - pad
    const back = clamp(t * 2 - 1) * (w + pad * 2) - pad
    g.fillStyle = '#12050a'
    for (let y = 0; y < h; y += 4) {
      const j = wobble[(y >> 2) % 64]!
      g.fillRect(Math.round(back + j), y, Math.round(front - back), 4)
    }
    for (const b of flock) {
      const x = (b.front ? front : back) + b.dx - W / 2
      const frame = Math.floor(b.beat + t * 22) % 4
      g.drawImage(sheet, frame * W, 0, W, H, Math.round(x), Math.round(b.y * (h + H) - H + Math.sin(b.beat + t * 14) * 5), W, H)
    }
  }
}

/** V flies past and her claws rip the screen open, stripe by stripe */
function claws(): ShiftPainter {
  const sheet = image(vFly)
  const W = 109
  const H = 88
  const RIPS = 5
  const SLANT = 0.6
  return (g, w, h, t) => {
    const span = w + h * SLANT
    const gap = span / RIPS
    for (let i = 0; i < RIPS; i++) {
      const open = clamp((t - 0.06 - i * 0.055) / 0.2)
      const heal = clamp((t - 0.54 - i * 0.055) / 0.2)
      const half = (gap / 2 + 2) * open * (1 - heal)
      if (half < 0.5) continue
      for (let y = 0; y < h; y++) {
        const mid = gap * (i + 0.5) - y * SLANT
        // ragged like torn metal
        const l = Math.round(mid - half - ((y * 7) % 5) * 0.6)
        const r = Math.round(mid + half + ((y * 11) % 5) * 0.6)
        g.fillStyle = '#06060a'
        g.fillRect(l, y, r - l, 1)
        g.fillStyle = '#fdde14'
        g.fillRect(l - 1, y, 1, 1)
        g.fillStyle = '#b05afc'
        g.fillRect(r, y, 2, 1)
      }
    }
    const x = clamp(t / 0.55) * (w + W * 2) - W
    g.drawImage(sheet, (Math.floor(t * 14) % 8) * W, 0, W, H, Math.round(x), Math.round(h * 0.42 - H / 2 + Math.sin(t * 9) * 6), W, H)
  }
}

export const shiftArt = { bats, claws }
