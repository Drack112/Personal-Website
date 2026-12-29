import { nf } from './icons'
import type { Theme } from './themes'

/** what loading it does: open a game, change the site, or play a song */
export type Area = 'menu' | 'system' | 'music'

export interface Secret {
  id: string
  theme: Theme
  area: Area
  label: string
  glyph: string
  text: string
  /** what loading it does, in words */
  does: string
}

const save = (theme: Theme, area: Area, label: string, glyph: string, text: string, does: string): Secret => ({
  id: `${theme}-${area}`,
  theme,
  area,
  label,
  glyph,
  text,
  does,
})

export const secrets: Secret[] = [
  save(
    'mizer',
    'menu',
    'NOCTURNE IN RED',
    nf.music,
    'It played a phrase, you played it back. Nobody has answered that instrument in two centuries.',
    "Playable: a piano, and Alucard's theme.",
  ),
  save(
    'mizer',
    'system',
    'DANSE MACABRE',
    nf.refresh,
    'You wrote the name the way the old ones did. Something in the rafters recognised it.',
    'Cheat: every click wakes the bats.',
  ),
  save(
    'drones',
    'menu',
    'KNOCK KNOCK',
    nf.bell,
    'Outpost 3 door log: three knocks, two back, two more. Reply from inside: "nobody is home".',
    'Arcade: an endless run, and doors to knock on.',
  ),
  save(
    'drones',
    'system',
    'BAD SECTOR',
    nf.memory,
    'absoluteSolver string = MAYBE. The unit came back up. It did not come back alone.',
    'Cheat: every click claws the screen.',
  ),
  save(
    'drones',
    'music',
    'THE KNIFE DANCE',
    nf.cassette,
    'Three clean cuts across the tape, and it plays better than before.',
    'Tape: The Knife Dance, and a new track on the TV.',
  ),
]
