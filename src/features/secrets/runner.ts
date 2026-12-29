import city from '@/assets/drones/city.png'
import sky from '@/assets/drones/sky.png'
import spire from '@/assets/drones/spire.png'
import vRest from '@/assets/drones/v-rest.png'
import vWalk from '@/assets/drones/v-walk.png'
import { pick, rand } from '@/lib/random'

import { H, image, sprite, W, type Game } from './game'

const GROUND = 152
const X = 30
const JUMP = 300
const GRAVITY = 940
const STEP = 100

const INK = '#06060a'
const scout = [0, 1].map((flap) =>
  sprite(
    [
      flap ? 'kkk..............kkk' : '....................',
      flap ? 'kwwkk..........kkwwk' : '....................',
      '.kkwwkkkkkkkkkkwwkk.',
      flap ? '...kkkggggggggkkk...' : 'kkkkkkggggggggkkkkkk',
      flap ? '....kggkkkkkkggk....' : 'kwwwkggkkkkkkggkwwwk',
      flap ? '....kgkrrrkkkkgk....' : 'kkkkkgkrrrkkkkgkkkkk',
      '....kgkrrrkkkkgk....',
      '....kggkkkkkkggk....',
      '.....kggggggggk.....',
      '......kkyyyykk......',
      '.......k.kk.k.......',
    ],
    { k: INK, g: '#c9a6ff', r: '#ff3b4e', y: '#fdde14', w: '#fdde14' },
  ),
)

interface Thing {
  x: number
  /** height of its lower edge above the snow */
  y: number
  w: number
  h: number
  kind: 'barrier' | 'spikes' | 'scout'
}

/** an endless run: jump what is low, duck what is high, and it only gets faster */
export function runner(): Game {
  const [bg, far, near, walk, crouch] = [sky, city, spire, vWalk, vRest].map(image) as [
    HTMLImageElement,
    HTMLImageElement,
    HTMLImageElement,
    HTMLImageElement,
    HTMLImageElement,
  ]
  let things: Thing[] = []
  let gone = 0
  let y = 0
  let vy = 0
  let time = 0
  let next = 200
  let duck = false
  /** 0 is night and 1 is day; slides between them */
  let day = 0

  // tiles are not seamless, so every other one is mirrored
  const tile = (g: CanvasRenderingContext2D, img: HTMLImageElement, scroll: number) => {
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

  function spawn(speed: number) {
    const x = gone + W
    const flying = game.score > 60 && Math.random() < 0.38
    if (flying) things.push({ x, y: pick([40, 40, 6]), w: 20, h: 11, kind: 'scout' })
    else if (Math.random() < 0.5) things.push({ x, y: 0, w: pick([20, 20, 34]), h: pick([18, 24]), kind: 'barrier' })
    else things.push({ x, y: 0, w: pick([14, 28]), h: 20, kind: 'spikes' })
    next = gone + speed * rand(0.95, 1.75)
  }

  const game: Game = {
    score: 0,
    over: false,
    update(dt, { up, down }) {
      const level = Math.floor(game.score / STEP)
      const speed = Math.min(430, 165 + level * 20 + time * 0.8)
      let event: ReturnType<Game['update']> = null
      time += dt
      gone += speed * dt
      if (up && y === 0 && !down) {
        vy = JUMP
        event = 'jump'
      }
      duck = down && y === 0
      // letting go early makes a short hop, down drops at once
      vy -= GRAVITY * (down ? 3 : !up && vy > 90 ? 2 : 1) * dt
      y = Math.max(0, y + vy * dt)
      if (y === 0) vy = 0

      if (gone > next) spawn(speed)
      things = things.filter((t) => t.x - gone > -40)
      const [bx, bw, bh] = duck ? [X + 34, 24, 33] : [X + 42, 24, 45]
      for (const t of things) {
        const left = t.x - gone + 3
        if (left < bx + bw && left + t.w - 6 > bx && t.y < y + bh && t.y + t.h - 3 > y) {
          game.over = true
          return 'bad'
        }
      }
      game.score = Math.floor(gone / 16)
      if (Math.floor(game.score / STEP) > level) event = 'good'
      const goal = Math.floor(game.score / STEP) % 2
      day += Math.sign(goal - day) * Math.min(Math.abs(goal - day), dt * 1.8)
      return event
    },
    draw(g, motion) {
      g.fillStyle = '#0a0a18'
      g.fillRect(0, 0, W, H)
      g.drawImage(bg, -100, -40)
      tile(g, far, gone * 0.12)
      tile(g, near, gone * 0.35)
      ground(g, gone)
      if (motion)
        for (let i = 0; i < 26; i++) {
          g.fillStyle = '#c4c4ea'
          g.fillRect(
            Math.round((((i * 83 - gone * (0.5 + (i % 3) * 0.2)) % W) + W) % W),
            Math.round((i * 47 + time * (18 + (i % 4) * 9)) % GROUND),
            i % 4 ? 1 : 2,
            i % 4 ? 1 : 2,
          )
        }
      // day is the night inverted and washed in lilac, coming in from the right
      const wide = Math.round(W * day)
      if (wide) {
        g.save()
        g.beginPath()
        g.rect(W - wide, 0, wide, H)
        g.clip()
        g.globalCompositeOperation = 'difference'
        g.fillStyle = '#fff'
        g.fillRect(0, 0, W, H)
        g.globalCompositeOperation = 'color'
        g.fillStyle = '#a9a4e0'
        g.fillRect(0, 0, W, H)
        g.restore()
      }
      for (const t of things) obstacle(g, t, Math.round(t.x - gone), time)
      const top = Math.round(GROUND - y)
      if (duck) {
        g.drawImage(crouch, (Math.floor(time * 6) % 10) * 62, 0, 62, 49, X + 14, top - 48, 62, 49)
        g.fillStyle = '#fff'
        for (let i = 0; i < 6; i++)
          g.fillRect(X + 34 - ((i * 13 + Math.floor(gone)) % 34), GROUND - ((i * 5 + Math.floor(gone / 5)) % 7), 2, 2)
      } else g.drawImage(walk, (y > 0 ? 4 : Math.floor(gone / 9) % 16) * 89, 0, 89, 51, X, top - 50, 89, 51)
    },
  }
  return game
}

function ground(g: CanvasRenderingContext2D, gone: number) {
  g.fillStyle = '#c4c4ea'
  g.fillRect(0, GROUND - 4, W, 2)
  g.fillStyle = '#7d78c4'
  g.fillRect(0, GROUND - 2, W, H)
  g.fillStyle = '#5a55a3'
  const span = W + 40
  for (let k = 0; k < 24; k++) g.fillRect(Math.round((((k * 61 - gone) % span) + span) % span) - 20, GROUND + 5 + ((k * 7) % 20), 14, 1)
}

function obstacle(g: CanvasRenderingContext2D, t: Thing, x: number, time: number) {
  const top = GROUND - t.y - t.h
  if (t.kind === 'scout') return g.drawImage(scout[Math.floor(time * 12) % 2]!, x, top)
  if (t.kind === 'spikes') {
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
    return
  }
  g.fillStyle = INK
  g.fillRect(x - 1, top - 1, t.w + 2, t.h + 2)
  for (let yy = 0; yy < t.h; yy++) {
    for (let xx = 0; xx < t.w; xx += 2) {
      g.fillStyle = (xx + yy) % 12 < 6 ? '#fdde14' : '#14141f'
      g.fillRect(x + xx, top + yy, 2, 1)
    }
  }
}
