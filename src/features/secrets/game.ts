export const W = 320
export const H = 180

export interface Input {
  up: boolean
  down: boolean
}

export interface Game {
  score: number
  over: boolean
  /** returns what happened, for the sounds */
  update: (dt: number, input: Input) => 'good' | 'bad' | 'jump' | null
  /** `motion` is off when the visitor asked for a still page */
  draw: (g: CanvasRenderingContext2D, motion: boolean) => void
}

export function image(src: string) {
  const i = new Image()
  i.src = src
  return i
}

/** paints rows of letters, one pixel each; unknown letters stay clear */
export function sprite(rows: string[], colors: Record<string, string>) {
  const c = document.createElement('canvas')
  c.width = Math.max(...rows.map((r) => r.length))
  c.height = rows.length
  const g = c.getContext('2d')!
  rows.forEach((row, y) =>
    [...row].forEach((k, x) => {
      if (!colors[k]) return
      g.fillStyle = colors[k]!
      g.fillRect(x, y, 1, 1)
    }),
  )
  return c
}
