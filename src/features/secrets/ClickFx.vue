<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

import bat from '@/assets/vampire/bat.png'
import { settings } from '@/composables/useSettings'
import { rand } from '@/lib/random'

const props = defineProps<{ kind: 'bats' | 'claws' }>()

const PX = 3
const [BW, BH] = [40, 29]

const canvas = ref<HTMLCanvasElement>()
const sheet = new Image()
sheet.src = bat

interface Bit {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  life: number
}
let bits: Bit[] = []
let raf = 0
let last = 0

function onDown(e: PointerEvent) {
  const [x, y] = [e.clientX / PX, e.clientY / PX]
  if (props.kind === 'bats') {
    for (let i = 0; i < 7; i++) bits.push({ x, y, vx: rand(-90, 90), vy: rand(-150, -50), age: rand(-0.12, 0), life: rand(1.2, 2) })
  } else {
    const lean = rand(-0.5, 0.5)
    for (let i = -1; i <= 1; i++) bits.push({ x: x + i * 13, y, vx: lean, vy: rand(26, 40), age: -0.05 * (i + 1), life: 0.75 })
  }
  if (!raf) {
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
}

function claw(g: CanvasRenderingContext2D, b: Bit) {
  const drawn = Math.min(1, b.age / 0.12)
  const fade = 1 - b.age / b.life
  for (let k = -1; k < -1 + drawn * 2; k += 1 / b.vy) {
    const w = Math.max(1, Math.round((1 - k * k) * 5 * fade))
    const [x, y] = [Math.round(b.x + k * b.vy * (0.35 + b.vx)), Math.round(b.y + k * b.vy)]
    g.fillStyle = '#b05afc'
    g.fillRect(x - w, y, w * 2 + 1, 1)
    g.fillStyle = '#06060a'
    g.fillRect(x - w + 1, y, w * 2 - 1, 1)
    if (w > 2) {
      g.fillStyle = '#fdde14'
      g.fillRect(x + w, y, 1, 1)
    }
  }
}

function frame(now: number) {
  const c = canvas.value
  if (!c) return
  const [w, h] = [Math.ceil(innerWidth / PX), Math.ceil(innerHeight / PX)]
  if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h })
  const g = c.getContext('2d')!
  g.clearRect(0, 0, w, h)
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  bits = bits.filter((b) => (b.age += dt) < b.life)
  for (const b of bits) {
    if (b.age < 0) continue
    if (props.kind === 'claws') claw(g, b)
    else {
      b.x += b.vx * dt
      b.y += (b.vy + Math.sin(b.age * 9 + b.vx) * 50) * dt
      const s = Math.min(1, b.age * 4 + 0.3) * 0.7
      g.save()
      g.imageSmoothingEnabled = false
      g.translate(Math.round(b.x), Math.round(b.y))
      if (b.vx < 0) g.scale(-1, 1)
      g.globalAlpha = Math.min(1, (b.life - b.age) * 3)
      g.drawImage(sheet, (Math.floor(b.age * 14 + 4) % 4) * BW, 0, BW, BH, (-BW * s) / 2, (-BH * s) / 2, BW * s, BH * s)
      g.restore()
    }
  }
  // glitch bars while a claw mark is young
  if (props.kind === 'claws' && settings.motion.value && bits.some((b) => b.age < 0.16)) {
    for (let i = 0; i < 5; i++) {
      g.fillStyle = ['rgba(176,90,252,.35)', 'rgba(253,222,20,.25)', 'rgba(6,6,10,.6)'][i % 3]!
      g.fillRect(rand(-40, w * 0.6), rand(0, h), rand(60, w), rand(1, 5))
    }
  }
  raf = bits.length ? requestAnimationFrame(frame) : 0
}

onMounted(() => window.addEventListener('pointerdown', onDown, { capture: true }))
onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', onDown, { capture: true })
  cancelAnimationFrame(raf)
})
</script>

<template>
  <canvas ref="canvas" class="click-fx" aria-hidden="true" />
</template>

<style scoped>
.click-fx {
  position: fixed;
  inset: 0;
  z-index: 72;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
  pointer-events: none;
}
</style>
