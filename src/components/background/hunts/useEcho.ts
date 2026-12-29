import { onBeforeUnmount, ref } from 'vue'

import { reveal } from '@/composables/useSecrets'
import { sfx } from '@/composables/useSound'

import { playNote } from '@/lib/instrument'

export const PIPES = 4
const NOTES = [64, 67, 71, 76]
const PHRASE = 5
const BEAT_MS = 520
const PATIENCE_MS = 6000

/** The instrument plays a phrase when touched and waits to hear it back. */
export function useEcho(id: string) {
  const lit = ref(-1)
  const on = ref(false)
  let phrase: number[] = []
  let heard = 0
  let listening = false
  const timers = new Set<number>()

  const later = (ms: number, fn: () => void) => timers.add(window.setTimeout(fn, ms))
  function clear() {
    timers.forEach((t) => window.clearTimeout(t))
    timers.clear()
  }

  function sound(pipe: number) {
    lit.value = pipe
    playNote('organ', NOTES[pipe]!, 0.42, 0.5)
    later(360, () => (lit.value = -1))
  }

  function rest() {
    clear()
    lit.value = -1
    on.value = listening = false
  }

  function touch(pipe: number) {
    if (!on.value) {
      on.value = true
      heard = 0
      phrase = []
      while (phrase.length < PHRASE) {
        const next = Math.floor(Math.random() * PIPES)
        if (next !== phrase[phrase.length - 1]) phrase.push(next)
      }
      phrase.forEach((p, i) => later(300 + i * BEAT_MS, () => sound(p)))
      later(300 + PHRASE * BEAT_MS, () => {
        listening = true
        later(PATIENCE_MS, rest)
      })
      return
    }
    if (!listening) return
    clear()
    if (pipe !== phrase[heard]) {
      sfx.error()
      return rest()
    }
    sound(pipe)
    later(PATIENCE_MS, rest)
    if (++heard < PHRASE) return
    listening = false
    later(600, () => {
      rest()
      reveal(id)
    })
  }

  onBeforeUnmount(clear)
  return { lit, on, touch }
}
