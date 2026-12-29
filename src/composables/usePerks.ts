import { reactive } from 'vue'

import type { Area, Secret } from '@/data/secrets'
import type { Theme } from '@/data/themes'

/** menu = game, system = cheat, music = song */
export const running = reactive<Record<Area, Theme | null>>({ menu: null, system: null, music: null })

export const isOn = (s: Secret) => running[s.area] === s.theme

export const start = (s: Secret) => (running[s.area] = s.theme)

export const toggle = (s: Secret) => (running[s.area] = isOn(s) ? null : s.theme)
