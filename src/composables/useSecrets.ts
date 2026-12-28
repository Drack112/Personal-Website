import { ref } from 'vue'
import { useStorage } from '@vueuse/core'

import { sfx } from '@/composables/useSound'
import { start } from '@/features/secrets/perks'
import { secrets, type Secret } from '@/data/secrets'

const TOAST_MS = 5000

/** secret id -> when it was found */
export const found = useStorage<Record<string, string>>('lk.secrets', {})
export const fresh = ref<Secret | null>(null)

let toastTimer = 0

/** Solving a hunt again just runs its program again. */
export function reveal(id: string) {
  const secret = secrets.find((s) => s.id === id)
  if (!secret) return
  start(secret)
  sfx.boot()
  if (found.value[id]) return
  found.value[id] = new Date().toISOString()
  fresh.value = secret
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => (fresh.value = null), TOAST_MS)
}
