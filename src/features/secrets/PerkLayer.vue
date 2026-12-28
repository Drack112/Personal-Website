<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, watch } from 'vue'

import RetroWindow from '@/components/ui/RetroWindow.vue'
import { usePreview } from '@/composables/usePreview'
import { sfx } from '@/composables/useSound'
import { overlayOpen } from '@/composables/useUi'
import { dronesSoundtrack } from '@/data/mix'
import { secrets } from '@/data/secrets'
import { theater } from '@/features/video/composables/useTheater'
import { knifeShelf } from '@/features/video/composables/useVideoCatalog'

import ClickFx from './ClickFx.vue'
import { running } from './perks'

const RunnerGame = defineAsyncComponent(() => import('./RunnerGame.vue'))
const PianoGame = defineAsyncComponent(() => import('./PianoGame.vue'))

const active = computed(() => secrets.filter((s) => running[s.area] === s.theme))
const game = computed(() => active.value.find((s) => s.area === 'menu'))

function onKey(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  e.preventDefault()
  e.stopImmediatePropagation()
  sfx.close()
  running.menu = null
}

watch(game, (now, before) => {
  if (Boolean(now) === Boolean(before)) return
  overlayOpen.value = Boolean(now)
  // the save that opened it would answer to Enter again
  ;(document.activeElement as HTMLElement | null)?.blur()
  if (now) window.addEventListener('keydown', onKey, { capture: true })
  else window.removeEventListener('keydown', onKey, { capture: true })
})

const preview = usePreview()
const KNIFE = dronesSoundtrack.hidden.id
const knife = knifeShelf.items.find((i) => i.screen.key === KNIFE)!.screen
const onAir = () => theater.item.value?.key === KNIFE

// a song that starts takes the floor from the others
watch(
  () => running.music,
  (on) => {
    if (on) {
      preview.pause()
      theater.open(knifeShelf, knife)
    } else if (onAir()) theater.close()
  },
)
watch(theater.item, () => {
  if (!onAir()) running.music = null
})

onBeforeUnmount(() => {
  Object.assign(running, { menu: null, system: null, music: null })
  window.removeEventListener('keydown', onKey, { capture: true })
  if (game.value) overlayOpen.value = false
})
</script>

<template>
  <Transition name="pop">
    <div v-if="game" class="overlay" role="dialog" :aria-label="game.label" @click.self="running.menu = null">
      <RetroWindow class="win" :title="game.label" :icon="game.glyph" closable @close="running.menu = null">
        <PianoGame v-if="game.theme === 'mizer'" />
        <RunnerGame v-else />
      </RetroWindow>
    </div>
  </Transition>

  <ClickFx v-if="running.system" :key="running.system" :kind="running.system === 'mizer' ? 'bats' : 'claws'" />

  <div class="chips">
    <button v-for="s in active.filter((a) => a !== game)" :key="s.id" type="button" :title="`Stop ${s.label}`" :aria-label="`Stop ${s.label}`"
      @click="sfx.close(), (running[s.area] = null)">
      <span class="nf">{{ s.glyph }}</span>
      <span class="name">{{ s.label }}</span> ✕
    </button>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 66;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgb(var(--veil) / 0.72);
}

.win {
  width: min(720px, 100%, calc((100vh - 12rem) * 1.78));
}

.chips {
  position: fixed;
  left: 1rem;
  bottom: calc(var(--hint-h) + 0.6rem);
  z-index: 74;
  display: flex;
  gap: 0.6rem;
}

.chips button {
  padding: 0.3rem 0.6rem;
  border: 0;
  font: 700 0.72rem var(--font-ui);
  color: var(--cream);
  background: var(--ink);
  box-shadow: 0 0 0 2px var(--gold);
}

.chips .nf {
  color: var(--gold);
}

.pop-enter-active,
.pop-leave-active {
  transition: opacity 0.2s;
}

.pop-enter-from,
.pop-leave-to {
  opacity: 0;
}

@media (max-width: 720px) {
  .chips {
    bottom: 3.6rem;
  }

  .name {
    display: none;
  }
}
</style>
