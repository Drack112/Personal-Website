import { computed, ref, watch } from 'vue'
import { useStorage } from '@vueuse/core'

import { settings } from '@/composables/useSettings'
import { themes, type Theme } from '@/data/themes'

const NOISE_MS = 700

export const theme = useStorage<Theme>('lk.theme', 'original')
const found = useStorage<Theme[]>('lk.discs', ['original'])
// TODO: drop once the drones easter egg exists; never saved, so everyone goes back to locked
const TESTING: Theme[] = ['drones']
export const discs = computed(() => [...found.value, ...TESTING])
export const shifting = ref<Theme | null>(null)

let noiseTimer = 0

// the saved name may belong to a theme that no longer exists
if (!Object.hasOwn(themes, theme.value)) theme.value = 'original'

watch(theme, (next) => (document.documentElement.dataset.theme = next), { immediate: true, flush: 'sync' })

export function setTheme(next: Theme) {
  if (!discs.value.includes(next)) found.value.push(next)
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
