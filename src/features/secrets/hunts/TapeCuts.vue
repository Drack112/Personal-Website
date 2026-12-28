<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

import { reveal } from '@/composables/useSecrets'
import { sfx } from '@/composables/useSound'

const CUTS = 3
const HEAL_MS = 4000

/** drag across the tape to cut it; plain clicks go through to what is inside */
const cuts = ref<string[]>([])
const box = ref<HTMLElement>()
let from: { x: number; y: number } | null = null
let timer = 0
let swiped = false

function at(e: PointerEvent) {
  const r = box.value!.getBoundingClientRect()
  return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }
}

function down(e: PointerEvent) {
  from = at(e)
  swiped = false
}

function up(e: PointerEvent) {
  if (!from) return
  const [a, b] = [from, at(e)]
  from = null
  if (Math.abs(b.x - a.x) < 45) return
  swiped = true
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
  cuts.value.push(`${a.x},${a.y} ${mid.x},${mid.y - 5} ${b.x},${b.y} ${mid.x},${mid.y + 5}`)
  sfx.tap(cuts.value.length)
  window.clearTimeout(timer)
  if (cuts.value.length < CUTS) timer = window.setTimeout(() => (cuts.value = []), HEAL_MS)
  else {
    timer = window.setTimeout(() => (cuts.value = []), 900)
    reveal('drones-music')
  }
}

function click(e: MouseEvent) {
  if (!swiped) return
  e.preventDefault()
  e.stopPropagation()
}

window.addEventListener('pointerup', up)
onBeforeUnmount(() => {
  window.removeEventListener('pointerup', up)
  window.clearTimeout(timer)
})
</script>

<template>
  <div ref="box" class="cuttable" @pointerdown="down" @click.capture="click" @dragstart.prevent>
    <slot />
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polygon v-for="(c, i) in cuts" :key="i" :points="c" />
    </svg>
  </div>
</template>

<style scoped>
.cuttable {
  position: absolute;
  touch-action: pan-y;
  user-select: none;
}

/* the label inside fills the box */
.cuttable > :deep(*) {
  inset: 0;
}

svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}

polygon {
  fill: #06060a;
  stroke: #b05afc;
  stroke-width: 2px;
  vector-effect: non-scaling-stroke;
}
</style>
