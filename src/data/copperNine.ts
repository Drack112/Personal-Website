import beacon from '@/assets/drones/beacon.png'
import beam from '@/assets/drones/beam.png'
import city from '@/assets/drones/city.png'
import outpost from '@/assets/drones/outpost.png'
import sky from '@/assets/drones/sky.png'
import snowFar from '@/assets/drones/snow-far.png'
import snowNear from '@/assets/drones/snow-near.png'
import spire from '@/assets/drones/spire.png'
import telly from '@/assets/drones/telly.png'
import vFly from '@/assets/drones/v-fly.png'
import vIdle from '@/assets/drones/v-idle.png'
import vLand from '@/assets/drones/v-land.png'
import vRest from '@/assets/drones/v-rest.png'
import vRise from '@/assets/drones/v-rise.png'
import vSit from '@/assets/drones/v-sit.png'
import vSlash from '@/assets/drones/v-slash.png'
import vTwirl from '@/assets/drones/v-twirl.png'
import vWalk from '@/assets/drones/v-walk.png'

import type { Scene } from './vampireHall'

const lamp = { src: beam, w: 60, h: 96, frames: 12 }

const walk = { src: vWalk, w: 89, h: 51, frames: 16, seconds: 2.13, axis: 53 }
const idle = { src: vIdle, w: 71, h: 56, frames: 6, seconds: 0.9, axis: 39 }
const sit = { src: vSit, w: 76, h: 50, frames: 12, seconds: 3.6, axis: 44 }
const rise = { src: vRise, w: 138, h: 126, frames: 4, seconds: 0.5, axis: 71 }
const fly = { src: vFly, w: 109, h: 88, frames: 8, seconds: 0.64, axis: 85, lift: 14 }
const land = { src: vLand, w: 136, h: 84, frames: 4, seconds: 0.5, axis: 72 }
const slash = { src: vSlash, w: 133, h: 60, frames: 12, seconds: 1.2, axis: 62 }
const twirl = { src: vTwirl, w: 122, h: 64, frames: 15, seconds: 1.8, axis: 80 }
const rest = { src: vRest, w: 62, h: 49, frames: 10, seconds: 3, axis: 43 }

export const copperNine: Scene = {
  layers: [
    { src: sky, width: 540, parts: [] },
    { src: city, width: 640, parts: [] },
    {
      src: spire,
      width: 800,
      parts: [
        { src: beacon, x: 203, y: 25, w: 7, h: 7, frames: 8, seconds: 2 },
      ],
    },
    {
      src: outpost,
      width: 960,
      parts: [
        { ...lamp, x: 137, y: 135, seconds: 4 },
        { ...lamp, x: 427, y: 137, seconds: 5.2 },
        { ...lamp, x: 843, y: 132, seconds: 4.6 },
        { src: telly, x: 479, y: 199, w: 20, h: 16, frames: 8, seconds: 1.1 },
      ],
    },
  ],
  secret: { x: 580, y: 135, w: 150, h: 95, hunt: 'knock' },
  walker: {
    x: 218,
    feet: 246,
    acts: [
      // 480px in 8s: the ground moves as far as her planted foot does
      { pose: walk, lasts: 8, move: 'out' },
      { pose: sit, lasts: 3.6 },
      { pose: rise, lasts: 0.5, flip: true, air: true },
      { pose: fly, lasts: 7, move: 'back', flip: true, air: true },
      { pose: land, lasts: 0.5, flip: true, air: true },
      { pose: idle, lasts: 1.8, flip: true },
      { pose: slash, lasts: 1.2, flip: true },
      { pose: idle, lasts: 1.2 },
    ],
    look: idle,
    clicked: [slash, twirl],
    rest,
  },
  snow: [
    { src: snowFar, seconds: 26 },
    { src: snowNear, seconds: 13 },
  ],
}
