import alucardCape from '@/assets/vampire/alucard-cape.png'
import alucardIdle from '@/assets/vampire/alucard-idle.png'
import alucardRest from '@/assets/vampire/alucard-rest.png'
import alucardWalk from '@/assets/vampire/alucard-walk.png'
import bat from '@/assets/vampire/bat.png'
import candelabra from '@/assets/vampire/candelabra.png'
import chandelier from '@/assets/vampire/chandelier.png'
import glass from '@/assets/vampire/glass.png'
import hall from '@/assets/vampire/hall.png'
import keys from '@/assets/vampire/keys.png'
import pendulum from '@/assets/vampire/pendulum.png'
import wall from '@/assets/vampire/wall.png'

export interface Strip {
  src: string
  w: number
  h: number
  frames: number
  seconds: number
}

/** `axis` is the body centre inside a frame, used to turn around; `lift` raises it off the ground */
export type Pose = Strip & { axis: number; lift?: number }

/** one step of the character's routine; the camera only travels during `move` */
export interface Act {
  pose: Pose
  lasts: number
  move?: 'out' | 'back'
  flip?: boolean
  /** off the ground: too busy to react */
  air?: boolean
}

/** measured in pixels of a 480x270 view; layers wider than that pan, so width sets the parallax */
export interface Scene {
  /** cross the room behind the front layer; `y` and `size` in view pixels and scale */
  flock?: { strip: Strip; y: number; size: number; crossing: number; delay: number; back?: boolean }[]
  /** tiles half the size of the view, falling in front of everything */
  snow?: { src: string; seconds: number }[]
  layers: { src: string; width: number; glow?: string; parts: (Strip & { x: number; y: number })[] }[]
  /** spot on the front layer that hides this theme's menu save, and how it answers a touch */
  secret: { x: number; y: number; w: number; h: number; hunt: 'echo' | 'knock' }
  /** `acts` play in order and loop, until something calls the character: a menu pick, a click or a long silence */
  walker: { x: number; feet: number; acts: Act[]; look: Pose; clicked: Pose[]; rest: Pose }
}

const walk = { src: alucardWalk, w: 61.4, h: 104, frames: 9, seconds: 1.35, axis: 36 }
const idle = { src: alucardIdle, w: 50.1, h: 104, frames: 17, seconds: 1.9, axis: 27 }
const cape = { src: alucardCape, w: 72.6, h: 104, frames: 17, seconds: 1.9, axis: 50.9 }
const rest = { src: alucardRest, w: 59.1, h: 68.1, frames: 2, seconds: 3, axis: 30.7 }
const wings = { src: bat, w: 40, h: 29, frames: 4, seconds: 0.36 }
const wheel = { src: chandelier, y: 0, w: 74, h: 87, frames: 24 }

export const vampireHall: Scene = {
  layers: [
    { src: wall, width: 816, glow: glass, parts: [] },
    {
      src: hall,
      width: 960,
      parts: [
        { ...wheel, x: 60, seconds: 3.4 },
        { ...wheel, x: 400, seconds: 3.1 },
        { ...wheel, x: 730, seconds: 3.6 },
        { src: candelabra, x: 68, y: 95, w: 21, h: 37, frames: 6, seconds: 0.7 },
        { src: pendulum, x: 178, y: 149, w: 19, h: 49, frames: 8, seconds: 2 },
        { src: keys, x: 271, y: 192, w: 87, h: 19, frames: 12, seconds: 3 },
      ],
    },
  ],
  flock: [
    { strip: wings, y: 92, size: 0.55, crossing: 17, delay: 0 },
    { strip: wings, y: 106, size: 0.4, crossing: 17, delay: 0.9 },
    { strip: wings, y: 70, size: 0.45, crossing: 23, delay: 9, back: true },
    { strip: wings, y: 118, size: 0.32, crossing: 29, delay: 16 },
  ],
  secret: { x: 252, y: 95, w: 124, h: 140, hunt: 'echo' },
  walker: {
    x: 218,
    feet: 251,
    acts: [
      { pose: walk, lasts: 12, move: 'out' },
      { pose: idle, lasts: 4 },
      { pose: walk, lasts: 12, move: 'back', flip: true },
      { pose: idle, lasts: 4, flip: true },
    ],
    look: idle,
    clicked: [cape],
    rest,
  },
}
