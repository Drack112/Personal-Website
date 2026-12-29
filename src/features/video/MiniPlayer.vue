<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useStorage } from '@vueuse/core'

import PixelCanvas from '@/components/pixel/PixelCanvas.vue'
import { sfx } from '@/composables/useSound'
import { theme } from '@/composables/useTheme'
import { place, type Pixels } from '@/lib/pixel'

import { miniSkins, type MiniKey } from './art/miniArt'
import CrtScreen from './components/CrtScreen.vue'
import VideoSurface from './components/VideoSurface.vue'
import { theater } from './composables/useTheater'

const { on, item, category, playing, playTime, duration, atTv } = theater

const router = useRouter()
const corner = useStorage<'tl' | 'tr' | 'bl' | 'br'>('lk.mini', 'br')
const root = ref<HTMLElement>()
const drag = ref<{ x: number; y: number } | null>(null)
const pressed = ref<MiniKey | null>(null)
const tuning = ref(false)
let grab = { x: 0, y: 0 }
let pressTimer = 0
let tuneTimer = 0

const shown = computed(() => on.value && !atTv.value)
const skin = computed(() => miniSkins[category.value?.skin ?? 'tv'])
const box = (r: { x: number; y: number; w: number; h: number }) => place(r, skin.value.w, skin.value.h)
const tube = computed(() => {
  const { x, y, w, h } = skin.value.screen
  return box({ x: x - 1, y: y - 1, w: w + 2, h: h + 2 })
})
const many = computed(() => (category.value?.items.length ?? 0) > 1)
const video = computed(() => item.value?.kind === 'youtube')

const keys = computed<{ key: MiniKey; label: string; off?: boolean }[]>(() => [
  { key: 'prev', label: 'Previous', off: !many.value },
  { key: 'play', label: playing.value ? 'Pause' : 'Play', off: !video.value },
  { key: 'next', label: 'Next', off: !many.value },
  { key: 'tv', label: 'Back to the TV' },
  { key: 'close', label: 'Close mini player' },
])

watch(item, (next, prev) => {
  if (!shown.value || !next || !prev) return
  tuning.value = true
  window.clearTimeout(tuneTimer)
  tuneTimer = window.setTimeout(() => (tuning.value = false), 500)
})

function draw(p: Pixels, t: number) {
  skin.value.draw(p, t, {
    theme: theme.value,
    playing: playing.value,
    label: item.value?.label ?? '',
    time: playTime.value,
    progress: duration.value ? Math.min(1, (playTime.value ?? 0) / duration.value) : 0,
    pressed: pressed.value,
  })
}

function press(key: MiniKey) {
  pressed.value = key
  window.clearTimeout(pressTimer)
  pressTimer = window.setTimeout(() => (pressed.value = null), 160)
  if (key === 'close') {
    sfx.close()
    theater.close()
  } else if (key === 'tv') {
    sfx.select()
    void router.push(`/video/${category.value!.id}`)
  } else if (key === 'play') {
    sfx.select()
    theater.toggle()
  } else {
    sfx.channel()
    theater.step(key === 'next' ? 1 : -1)
  }
}

function onDown(e: PointerEvent) {
  if (e.button || (e.target as HTMLElement).closest('button')) return
  const r = root.value!.getBoundingClientRect()
  grab = { x: e.clientX - r.left, y: e.clientY - r.top }
  drag.value = { x: r.left, y: r.top }
  root.value!.setPointerCapture(e.pointerId)
}

function onMove(e: PointerEvent) {
  if (drag.value) drag.value = { x: e.clientX - grab.x, y: e.clientY - grab.y }
}

function onUp() {
  if (!drag.value) return
  const r = root.value!.getBoundingClientRect()
  const v = r.top + r.height / 2 < innerHeight / 2 ? 't' : 'b'
  corner.value = `${v}${r.left + r.width / 2 < innerWidth / 2 ? 'l' : 'r'}`
  drag.value = null
}

onBeforeUnmount(() => {
  window.clearTimeout(pressTimer)
  window.clearTimeout(tuneTimer)
  // only the boot screen takes this component away
  theater.close()
})
</script>

<template>
  <Transition name="mini">
    <section
      v-if="shown"
      ref="root"
      class="mini"
      :class="[corner, { dragging: drag }]"
      aria-label="Mini player"
      :style="{ '--w': skin.w, '--h': skin.h, ...(drag && { inset: `${drag.y}px auto auto ${drag.x}px` }) }"
      data-own-keys
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onUp"
    >
      <CrtScreen class="tube" :style="tube" :noise="tuning" :tuning="tuning">
        <VideoSurface />
      </CrtScreen>
      <PixelCanvas :key="category?.skin ?? 'tv'" class="art" :width="skin.w" :height="skin.h" :draw="draw" :fps="15" />
      <span v-if="skin.title" class="title" :style="box(skin.title)" :title="item?.title">{{ item?.title }}</span>
      <button
        v-for="k in keys"
        :key="k.key"
        type="button"
        class="key"
        :class="k.key"
        :style="box(skin.keys[k.key])"
        :aria-label="k.label"
        :title="k.label"
        :disabled="k.off"
        @click="press(k.key)"
      />
    </section>
  </Transition>
</template>

<style scoped lang="css">
.mini {
  --edge: 1rem;
  position: fixed;
  z-index: 44;
  width: min(calc(var(--w) * 2px), 86vw);
  aspect-ratio: var(--w) / var(--h);
  container-type: inline-size;
  cursor: grab;
  touch-action: none;
  user-select: none;
  filter: drop-shadow(5px 5px 0 rgba(0, 0, 0, 0.4));
}

.mini.dragging {
  cursor: grabbing;
}

.tl,
.tr {
  top: calc(var(--bar-h) + var(--edge));
}

.bl,
.br {
  bottom: calc(var(--hint-h) + var(--edge));
}

.tl,
.bl {
  left: var(--edge);
}

.tr,
.br {
  right: var(--edge);
}

.mini .tube {
  position: absolute;
  aspect-ratio: auto;
  border-radius: 0;
  box-shadow: none;
}

.art {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.title {
  position: absolute;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 4.2cqw;
  line-height: 5.6cqw;
  white-space: nowrap;
  color: var(--cream);
}

.key {
  position: absolute;
  padding: 0;
  border: 0;
  background: transparent;
  touch-action: manipulation;
}

.key.play {
  border-radius: 20%;
}

.key:hover:not(:disabled) {
  background: color-mix(in srgb, var(--cream) 18%, transparent);
}

.key:disabled {
  background: rgba(0, 0, 0, 0.45);
}

@media (max-width: 720px) {
  .mini {
    --edge: 0.6rem;
    width: 68vw;
  }
}

.mini-enter-active,
.mini-leave-active {
  transition:
    opacity 0.2s,
    transform 0.2s;
}

.mini-enter-from,
.mini-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.94);
}
</style>
