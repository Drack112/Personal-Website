import { ref, watch } from 'vue'
import { useStorage } from '@vueuse/core'

import { settings } from '@/composables/useSettings'
import { themes, type Theme } from '@/data/themes'

const NOISE_MS = 700

export const theme = useStorage<Theme>('lk.theme', 'original')
export const discs = useStorage<Theme[]>('lk.discs', ['original'])
export const shifting = ref<Theme | null>(null)

let noiseTimer = 0

// the saved name may belong to a theme that no longer exists or whose disc was never won
if (!Object.hasOwn(themes, theme.value) || !discs.value.includes(theme.value)) theme.value = 'original'

watch(theme, (next) => (document.documentElement.dataset.theme = next), { immediate: true, flush: 'sync' })

export function setTheme(next: Theme) {
  if (!discs.value.includes(next)) discs.value.push(next)
  if (next === theme.value) return
  theme.value = next
  window.clearTimeout(noiseTimer)

  if (!settings.motion.value) {
    shifting.value = null
    return
  }

  shifting.value = next
  noiseTimer = window.setTimeout(() => (shifting.value = null), NOISE_MS)
}
