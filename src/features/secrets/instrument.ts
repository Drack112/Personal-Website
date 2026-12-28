import { Howler } from 'howler'

export type Voice = 'piano' | 'organ' | 'knock'

/** loudness of each harmonic */
const HARMONICS = { piano: [1, 0.5, 0.22, 0.14, 0.06, 0.03], organ: [1, 0.6, 0.35, 0.25, 0, 0.15] }

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

/** plays through the site's audio, so mute and volume keep working */
export function playNote(voice: Voice, midi: number, seconds = 0.7, gain = 0.45, delay = 0) {
  const { ctx, masterGain } = Howler
  void ctx.resume()
  const at = ctx.currentTime + delay
  const env = ctx.createGain()
  const osc = ctx.createOscillator()
  const end = at + (voice === 'piano' ? seconds + 1 : voice === 'knock' ? 0.14 : seconds)
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(gain, at + 0.006)
  if (voice === 'organ') {
    env.gain.setValueAtTime(gain, Math.max(at + 0.006, end - 0.05))
    env.gain.linearRampToValueAtTime(0, end)
  } else env.gain.exponentialRampToValueAtTime(0.0001, end)
  if (voice === 'knock') {
    osc.frequency.setValueAtTime(190, at)
    osc.frequency.exponentialRampToValueAtTime(60, end)
  } else {
    const h = HARMONICS[voice]
    osc.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(h.length + 1), new Float32Array([0, ...h])))
    osc.frequency.value = hz(midi)
  }
  osc.connect(env).connect(masterGain)
  osc.start(at)
  osc.stop(end + 0.02)
}
