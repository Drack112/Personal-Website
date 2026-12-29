export interface Note {
  midi: number
  /** seconds */
  at: number
  lasts: number
}

const SAME_NOTE_S = 0.03

/** Reads the notes of a standard MIDI file. Everything happens in the browser. */
export function readMidi(file: ArrayBuffer): Note[] {
  const d = new DataView(file)
  const tag = (p: number) => String.fromCharCode(...new Uint8Array(file, p, 4))
  if (file.byteLength < 14 || tag(0) !== 'MThd') throw new Error('not a midi file')
  const division = d.getUint16(12)
  if (division & 0x8000) throw new Error('unsupported timing')

  const tempos = [{ tick: 0, us: 500_000 }]
  const raw: { midi: number; from: number; to: number }[] = []

  for (let p = 8 + d.getUint32(4); p + 8 <= file.byteLength;) {
    const end = Math.min(file.byteLength, p + 8 + d.getUint32(p + 4))
    const isTrack = tag(p) === 'MTrk'
    let q = p + 8
    p = end
    if (!isTrack) continue

    const varint = () => {
      let v = 0
      let b: number
      do {
        b = d.getUint8(q++)
        v = (v << 7) | (b & 127)
      } while (b & 128)
      return v
    }
    const held = new Map<number, number>()
    let tick = 0
    let status = 0
    while (q < end) {
      tick += varint()
      if (d.getUint8(q) & 128) status = d.getUint8(q++)
      if (status === 0xff) {
        const type = d.getUint8(q++)
        const size = varint()
        if (type === 0x51) tempos.push({ tick, us: (d.getUint16(q) << 8) | d.getUint8(q + 2) })
        q += size
      } else if (status >= 0xf0) {
        q += varint()
      } else {
        const kind = status >> 4
        const a = d.getUint8(q++)
        const b = kind === 12 || kind === 13 ? 0 : d.getUint8(q++)
        // channel 10 is the drum kit
        if ((kind !== 8 && kind !== 9) || (status & 15) === 9) continue
        const from = held.get(a)
        if (from !== undefined) raw.push({ midi: a, from, to: tick })
        held.delete(a)
        if (kind === 9 && b) held.set(a, tick)
      }
    }
  }

  tempos.sort((a, b) => a.tick - b.tick)
  const seconds = (tick: number) =>
    tempos.reduce((sum, t, i) => {
      const until = Math.min(tick, tempos[i + 1]?.tick ?? Infinity)
      return until > t.tick ? sum + ((until - t.tick) / division) * (t.us / 1e6) : sum
    }, 0)

  // files often repeat one part on several instruments
  const notes: Note[] = []
  for (const n of raw
    .map((r) => ({ midi: r.midi, at: seconds(r.from), lasts: seconds(r.to) - seconds(r.from) }))
    .sort((a, b) => a.at - b.at)) {
    let copy = false
    for (let i = notes.length - 1; i >= 0 && n.at - notes[i]!.at < SAME_NOTE_S; i--) copy ||= notes[i]!.midi === n.midi
    if (!copy) notes.push(n)
  }
  return notes
}
