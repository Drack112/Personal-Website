import { pick, rand } from '@/lib/random'

import { hot, jokes, opening, sunny, type Line } from './script'

export const W = 320
/** where V stands on the screen */
export const AT = 72

const JUMP = 300
const GRAVITY = 940
const GLIDE = 55
const METER = 16
const SWING_S = 0.36
const KNOCK_S = 0.75
const SAFE_S = 1.1
const COMBO_S = 3
/** heat of a swing, given back when it lands */
const SWING_HEAT = 3
const FALL_S = 1.3
/** clear ground before each door */
const PORCH = 330
/** points between night and day; the last one repeats */
const SHIFTS = [100, 200, 300]

export interface Input {
  up: boolean
  down: boolean
  claw: boolean
}

export type Sound = 'jump' | 'swing' | 'kill' | 'hurt' | 'knock' | 'open' | 'over'

export interface Thing {
  kind: 'barrier' | 'spikes' | 'scout' | 'worker' | 'guard' | 'bolt'
  x: number
  /** height of its lower edge above the snow */
  y: number
  w: number
  h: number
  /** which worker, how long until the guard fires again, or 1 once the claw bounced off */
  n: number
}

export interface Bit {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  kind: 'oil' | 'chip' | 'head'
  /** whose head */
  n: number
}

const size = {
  worker: { w: 16, h: 38 },
  guard: { w: 18, h: 38 },
  scout: { w: 20, h: 11 },
  bolt: { w: 9, h: 3 },
}

/** An endless run. V overheats, and only oil cools her down: claw the workers, dodge the rest. */
export function knockKnock() {
  let next = 260
  let combo = 0
  let comboLeft = 0
  let lineLeft = 0
  let bonus = 0
  let warned = false
  let struck = false
  let deck: Line[][] = []
  let joke = jokes[0]!
  let shifts = 0
  let shiftAt = SHIFTS[0]!

  const s = {
    phase: 'run' as 'run' | 'door' | 'enter' | 'down',
    time: 0,
    gone: 0,
    speed: 0,
    y: 0,
    vy: 0,
    sliding: false,
    gliding: false,
    /** seconds since the last swing, knock or phase change */
    swing: 9,
    since: 0,
    safe: 0,
    shake: 0,
    heat: 5,
    /** where the next door is, and how many she went through */
    door: rand(2600, 5200),
    opened: 0,
    day: false,
    knocks: 0,
    combo: 0,
    score: 0,
    line: null as Line | null,
    things: [] as Thing[],
    bits: [] as Bit[],
    over: false,
  }

  function say(line: Line, seconds = 2.6) {
    s.line = line
    lineLeft = seconds
  }

  function enter(phase: typeof s.phase) {
    s.phase = phase
    s.since = 0
  }

  const warm = (by: number) => (s.heat = Math.min(100, Math.max(0, s.heat + by)))

  function burst(t: Thing, kind: Bit['kind'], n: number) {
    for (let i = 0; i < n; i++)
      s.bits.push({ x: t.x + t.w / 2, y: t.y + rand(4, t.h), vx: rand(-40, 150), vy: rand(40, 190), life: rand(0.4, 0.9), kind, n: 0 })
  }

  function smash(t: Thing) {
    const worker = t.kind === 'worker'
    combo = Math.min(5, combo + 1)
    comboLeft = COMBO_S
    warm(-SWING_HEAT - (worker ? 16 : 20))
    bonus += (worker ? 3 : 5) * combo
    burst(t, 'oil', 14)
    s.bits.push({ x: t.x + 6, y: 30, vx: s.speed + 70, vy: 210, life: 1.4, kind: 'head', n: worker ? t.n : 0 })
  }

  function spawn() {
    const x = s.gone + W + 10
    const far = s.gone / METER
    const roll = Math.random()
    let wide = 0
    if (roll < 0.4) {
      // sometimes two of them, for the combo
      for (let i = 0; i < (Math.random() < 0.3 ? 2 : 1); i++)
        s.things.push({ kind: 'worker', x: x + i * 34, y: 0, ...size.worker, n: pick([0, 1, 2]) })
    } else if (roll < 0.52 && far > 180) s.things.push({ kind: 'guard', x, y: 0, ...size.guard, n: 0.5 })
    else if (roll < 0.68 && far > 70) s.things.push({ kind: 'scout', x, y: pick([30, 30, 6]), ...size.scout, n: 0 })
    else if (roll < 0.85) {
      wide = pick([20, 20, 34])
      s.things.push({ kind: 'barrier', x, y: 0, w: wide, h: pick([18, 24]), n: 0 })
    } else {
      wide = pick([14, 28])
      s.things.push({ kind: 'spikes', x, y: 0, w: wide, h: 20, n: 0 })
    }
    next = s.gone + wide + s.speed * rand(0.8, 1.45)
  }

  function move(dt: number) {
    for (const t of s.things) {
      if (t.kind === 'worker') {
        t.x += 84 * dt
        // they hop over what V has to jump
        const wall = s.things.find((o) => (o.kind === 'barrier' || o.kind === 'spikes') && t.x + 34 > o.x && t.x < o.x + o.w + 18)
        t.y = wall ? 32 * Math.sin((Math.PI * (t.x + 34 - wall.x)) / (wall.w + 52)) : 0
      } else if (t.kind === 'bolt') t.x -= 70 * dt
      else if (t.kind === 'guard' && t.x - s.gone < W - 10 && t.x - s.gone > AT + 120) {
        t.n -= dt
        if (t.n <= 0) {
          t.n = 1.5
          s.things.push({ kind: 'bolt', x: t.x - 24, y: 13, ...size.bolt, n: 0 })
        }
      }
    }
  }

  function meet(heard: Sound[]) {
    const x = s.gone + AT
    const tall = s.sliding ? 23 : 42
    const clawing = s.swing > 0.04 && s.swing < 0.26
    s.things = s.things.filter((t) => {
      if (clawing && t.x < x + 50 && t.x + t.w > x - 6 && t.y < s.y + 46 && t.y + t.h > s.y - 8) {
        if (t.kind === 'worker' || t.kind === 'guard') {
          smash(t)
          heard.push('kill')
          return false
        }
        // everything else only sparks
        if (!t.n) burst(t, 'chip', 4)
        t.n = 1
      }
      const touching = t.x + 3 < x + 9 && t.x + t.w - 3 > x - 11 && t.y < s.y + tall && t.y + t.h - 3 > s.y
      if (touching && t.kind !== 'worker' && s.safe <= 0) {
        warm(s.score > 200 ? 20 : 15)
        s.safe = SAFE_S
        s.shake = 0.3
        combo = 0
        heard.push('hurt')
        if (t.kind === 'spikes') return true
        burst(t, 'chip', 8)
        return false
      }
      return t.x - s.gone > -60
    })
  }

  function run(dt: number, input: Input, heard: Sound[]) {
    const goal = Math.min(340, 158 + s.time * 1.1)
    s.speed += (goal - s.speed) * Math.min(1, dt * 5)
    s.gone += s.speed * dt

    if (input.up && s.y === 0) {
      s.vy = JUMP
      heard.push('jump')
    }
    s.sliding = input.down && s.y === 0 && s.swing > SWING_S
    // letting go early makes a short hop, holding on opens the wings, down drops at once
    s.vy -= GRAVITY * (input.down ? 3 : !input.up && s.vy > 90 ? 2 : 1) * dt
    s.gliding = input.up && s.vy < 0 && s.y > 4
    if (s.gliding) s.vy = Math.max(s.vy, -GLIDE)
    s.y = Math.max(0, s.y + s.vy * dt)
    if (s.y === 0) s.vy = 0

    if (input.claw && s.swing > SWING_S + 0.06) {
      s.swing = 0
      s.sliding = false
      warm(SWING_HEAT)
      heard.push('swing')
    }

    if (s.gone > next && s.gone + W < s.door - PORCH) spawn()
    move(dt)
    meet(heard)

    warm((2.2 + Math.min(2.5, s.time * 0.014) + (s.day ? 1.4 : 0) + (s.gliding ? 3 : 0)) * dt)
    if (s.heat > 72 && !warned) say(hot, 1.8)
    warned = s.heat > 72 || (warned && s.heat > 45)
    if (s.heat >= 100) {
      enter('down')
      heard.push('over')
    }

    if (s.gone + AT + 58 >= s.door) {
      s.gone = s.door - AT - 58
      s.y = s.vy = s.speed = s.knocks = 0
      s.sliding = s.gliding = false
      s.things = []
      s.swing = 9
      enter('door')
      if (!deck.length) deck = [...jokes].sort(() => Math.random() - 0.5)
      joke = deck.pop()!
      say(joke[0]!, 99)
    }
  }

  function knock(input: Input, heard: Sound[]) {
    if (input.claw && s.swing > KNOCK_S && s.since > 0.35 && s.knocks < 3) {
      s.swing = 0
      struck = false
    }
    if (!struck && s.swing > 0.12 && s.swing < 1) {
      struck = true
      s.knocks++
      s.shake = 0.18
      heard.push('knock')
      burst({ kind: 'barrier', x: s.gone + AT + 44, y: 16, w: 8, h: 20, n: 0 }, 'chip', 6)
      say(joke[s.knocks]!, 99)
    }
    if (s.knocks === 3 && s.swing > 1.15) {
      s.shake = 0.5
      say(joke[4]!, 3.2)
      bonus += 25
      heard.push('open')
      enter('enter')
    }
  }

  return {
    s,
    /** the next door: its place, how far it is open, and its number */
    door: () => ({ x: s.door, open: s.phase === 'enter' ? Math.min(1, s.since / 0.7) : 0, number: (s.opened % 9) + 1 }),
    start: () => say(opening),
    update(dt: number, input: Input): Sound[] {
      const heard: Sound[] = []
      s.time += dt
      s.since += dt
      s.swing += dt
      s.safe -= dt
      s.shake = Math.max(0, s.shake - dt)
      if ((lineLeft -= dt) <= 0) s.line = null
      if ((comboLeft -= dt) <= 0) combo = 0

      if (s.phase === 'run') run(dt, input, heard)
      else if (s.phase === 'door') knock(input, heard)
      else if (s.phase === 'enter') {
        if (s.since > 0.45) s.gone += (s.speed = Math.min(190, s.speed + 420 * dt)) * dt
        if (s.gone > s.door + 60) {
          s.opened++
          s.door = s.gone + rand(4500, 10500)
          next = s.gone + 60
          warm(-30)
          enter('run')
        }
      } else {
        s.speed = Math.max(0, s.speed - 260 * dt)
        s.gone += s.speed * dt
        s.y = Math.max(0, s.y - 190 * dt)
        s.over = s.since > FALL_S
      }

      for (const b of s.bits) {
        b.life -= dt
        b.vy -= 620 * dt
        b.x += b.vx * dt
        b.y += b.vy * dt
        if (b.y < 0) {
          b.y = 0
          b.vy *= -0.35
          b.vx *= 0.5
        }
      }
      s.bits = s.bits.filter((b) => b.life > 0)
      s.combo = combo
      s.score = Math.floor(s.gone / METER) + bonus
      if (s.score >= shiftAt) {
        s.day = !s.day
        shiftAt += SHIFTS[Math.min(++shifts, SHIFTS.length - 1)]!
        if (s.day && shifts === 1 && !s.line) say(sunny, 1.8)
      }
      return heard
    },
  }
}

export type Knock = ReturnType<typeof knockKnock>
