<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

import { settings } from '@/composables/useSettings'
import { theme } from '@/composables/useTheme'
import { themes } from '@/data/themes'

interface Spark {
  id: number
  x: number
  y: number
  glyph: string
  art?: string
  color: string
  drift: number
}

const GLYPHS = ['△', '○', '✕', '□', '✦']
const COLORS = ['var(--lime)', 'var(--orange)', 'var(--gold)', 'var(--teal)', 'var(--cream)']
const finePointer = window.matchMedia('(pointer: fine)').matches

const sparks = ref<Spark[]>([])
let id = 0
let last = 0

function onMove(e: PointerEvent) {
  if (!finePointer || !settings.trail.value || !settings.motion.value) return
  const now = performance.now()
  if (now - last < 45) return
  last = now
  const { pad, shapes } = themes[theme.value]
  const spark: Spark = {
    id: id++,
    x: e.clientX,
    y: e.clientY,
    glyph: GLYPHS[id % GLYPHS.length]!,
    art: pad && shapes[id % shapes.length]!.svg,
    color: COLORS[id % COLORS.length]!,
    drift: Math.round((Math.random() - 0.5) * 30),
  }
  sparks.value = [...sparks.value.slice(-18), spark]
  window.setTimeout(() => {
    sparks.value = sparks.value.filter((s) => s.id !== spark.id)
  }, 700)
}

onMounted(() => window.addEventListener('pointermove', onMove, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('pointermove', onMove))
</script>

<template>
  <div class="trail" aria-hidden="true">
    <span
      v-for="s in sparks"
      :key="s.id"
      class="spark"
      :style="{ left: `${s.x + 14}px`, top: `${s.y + 16}px`, color: s.color, '--drift': `${s.drift}px` }"
      ><span v-if="s.art" class="art" v-html="s.art" /><template v-else>{{ s.glyph }}</template></span
    >
  </div>
</template>

<style scoped>
.trail {
  position: fixed;
  inset: 0;
  z-index: 60;
  pointer-events: none;
  overflow: hidden;
}

.spark {
  position: absolute;
  font-family: var(--font-ui);
  font-size: 12px;
  font-weight: 700;
  text-shadow: 1px 1px 0 var(--ink);
  animation: fall 0.7s linear forwards;
}

.art :deep(img),
.art :deep(svg) {
  display: block;
  width: 18px;
  height: 22px;
  object-fit: contain;
  image-rendering: pixelated;
}

@keyframes fall {
  to {
    transform: translate(var(--drift), 26px) scale(0.4);
    opacity: 0;
  }
}
</style>
