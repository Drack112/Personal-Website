import { onBeforeUnmount, ref } from 'vue'

import { reveal } from '@/composables/useSecrets'

import { playNote } from '@/lib/instrument'

const SILENCE_MS = 1000
const PATIENCE_MS = 6000

/** Three knocks and a pause; the door knocks back twice and expects the same. */
export function useKnock(id: string) {
  const lit = ref(-1)
  const on = ref(false)
  let knocks = 0
  let timer = 0

  const wait = (ms: number, fn: () => void) => {
    window.clearTimeout(timer)
    timer = window.setTimeout(fn, ms)
  }

  function rest() {
    on.value = false
    lit.value = -1
    knocks = 0
  }

  function heard() {
    const count = knocks
    knocks = 0
    if (on.value && count === 2) {
      rest()
      return reveal(id)
    }
    if (on.value || count !== 3) return rest()
    on.value = true
    playNote('knock', 0, 0, 1)
    playNote('knock', 0, 0, 1, 0.28)
    lit.value = 0
    wait(PATIENCE_MS, rest)
    window.setTimeout(() => (lit.value = -1), 700)
  }

  function touch() {
    knocks++
    playNote('knock', 0, 0, 1)
    wait(SILENCE_MS, heard)
  }

  onBeforeUnmount(() => window.clearTimeout(timer))
  return { lit, on, touch }
}
