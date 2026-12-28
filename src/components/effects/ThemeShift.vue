<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'

import { SHIFT_MS, shifting } from '@/composables/useTheme'
import { themes, type Theme } from '@/data/themes'
import { pick, rand } from '@/lib/random'

import { shiftArt, type ShiftPainter } from './shiftArt'

const BURST = 26

const canvas = ref<HTMLCanvasElement>()
let tint = themes.original.noise
let raf = 0
let painter: ShiftPainter | null = null
let began = 0

const burst = (name: Theme) =>
  Array.from({ length: BURST }, () => ({
    svg: pick(themes[name].shapes).svg,
    style: {
      left: `${rand(0, 100)}%`,
      '--size': `${rand(24, 64)}px`,
      '--turn': `${rand(-360, 360)}deg`,
      color: pick(themes[name].colors),
      animationDelay: `${rand(0, 0.25)}s`,
    },
  }))
const pieces = ref<ReturnType<typeof burst>>([])

watch(shifting, (next) => {
  if (!next) return
  tint = themes[next].noise
  const art = themes[next].shift
  painter = art ? shiftArt[art]() : null
  pieces.value = art ? [] : burst(next)
  began = performance.now()
})

watch(canvas, (c) => {
  cancelAnimationFrame(raf)
  if (c) raf = requestAnimationFrame(painter ? sweep : paint)
})

function sweep() {
  const c = canvas.value
  if (!c || !painter) return
  // big pixels on any screen shape
  const px = Math.max(1, Math.min(innerWidth, innerHeight) / 180)
  const [w, h] = [Math.ceil(innerWidth / px), Math.ceil(innerHeight / px)]
  if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h })
  const g = c.getContext('2d')!
  g.clearRect(0, 0, w, h)
  painter(g, w, h, Math.min(1, (performance.now() - began) / SHIFT_MS))
  raf = requestAnimationFrame(sweep)
}

function paint() {
  const c = canvas.value
  if (!c) return
  const g = c.getContext('2d')!
  const img = g.createImageData(c.width, c.height)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 210
    img.data[i] = v * tint[0]
    img.data[i + 1] = v * tint[1]
    img.data[i + 2] = v * tint[2]
    img.data[i + 3] = 255
  }
  g.putImageData(img, 0, 0)
  raf = requestAnimationFrame(paint)
}

onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <Transition name="shift">
    <div v-if="shifting && themes[shifting].shift" :key="shifting" class="shift painted" aria-hidden="true">
      <canvas ref="canvas" />
    </div>
    <div v-else-if="shifting" key="static" class="shift" aria-hidden="true">
      <canvas ref="canvas" width="192" height="108" class="noise" />
      <i class="band" />
      <span v-for="(p, i) in pieces" :key="i" class="piece" :style="p.style" v-html="p.svg" />
    </div>
  </Transition>
</template>

<style scoped>
.shift {
  position: fixed;
  inset: 0;
  z-index: 75;
  overflow: hidden;
  pointer-events: none;
}

.painted canvas {
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
}

.noise {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
  opacity: 0.2;
  mix-blend-mode: screen;
  animation: tear 0.12s steps(2) infinite;
}

.band {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 16vh;
  background: linear-gradient(transparent, rgba(255, 255, 255, 0.16), transparent);
  animation: sweep 0.7s ease-in both;
}

.piece {
  position: absolute;
  top: calc(var(--size) * -1);
  width: var(--size);
  height: var(--size);
  animation: fall 0.6s linear both;
}

.piece :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: contain;
  image-rendering: pixelated;
}

.shift-enter-active,
.shift-leave-active {
  transition: opacity 0.15s ease;
}

.shift-enter-from,
.shift-leave-to {
  opacity: 0;
}

@keyframes fall {
  to {
    transform: translateY(calc(100vh + var(--size) * 2)) rotate(var(--turn));
  }
}

@keyframes tear {
  50% {
    transform: translateX(-1%);
  }
}

@keyframes sweep {
  from {
    transform: translateY(-16vh);
  }

  to {
    transform: translateY(100vh);
  }
}
</style>
