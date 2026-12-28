import { ref, watch } from 'vue'
import { useStorage } from '@vueuse/core'

import { settings } from '@/composables/useSettings'
import { themes, type Theme } from '@/data/themes'

const NOISE_MS = 700
export const SHIFT_MS = 1100

export const theme = useStorage<Theme>('lk.theme', 'original')
export const discs = useStorage<Theme[]>('lk.discs', ['original'])
export const shifting = ref<Theme | null>(null)

let swapTimer = 0
let endTimer = 0

// the saved name may belong to a theme that no longer exists or whose disc was never won
if (!Object.hasOwn(themes, theme.value) || !discs.value.includes(theme.value)) theme.value = 'original'

watch(theme, (next) => (document.documentElement.dataset.theme = next), { immediate: true, flush: 'sync' })

export function setTheme(next: Theme) {
  if (!discs.value.includes(next)) discs.value.push(next)
  if (next === (shifting.value ?? theme.value)) return
  window.clearTimeout(swapTimer)
  window.clearTimeout(endTimer)

  if (!settings.motion.value) {
    shifting.value = null
    theme.value = next
    return
  }

  const covers = themes[next].shift
  shifting.value = next
  // painted transitions hide the whole screen halfway, so the swap happens behind them
  if (covers) swapTimer = window.setTimeout(() => (theme.value = next), SHIFT_MS / 2)
  else theme.value = next
  endTimer = window.setTimeout(() => (shifting.value = null), covers ? SHIFT_MS : NOISE_MS)
}
