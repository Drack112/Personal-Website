<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useStorage } from '@vueuse/core'

import { settings } from '@/composables/useSettings'
import { sfx } from '@/composables/useSound'

import { H, W, type Input } from './game'
import { runner } from './runner'

const KEYS: Record<string, keyof Input> = {
  ArrowUp: 'up',
  w: 'up',
  ' ': 'up',
  ArrowDown: 'down',
  s: 'down',
}

const canvas = ref<HTMLCanvasElement>()
const best = useStorage<Record<string, number>>('lk.hiscore', {})
const hud = reactive({ score: 0, state: 'ready' as 'ready' | 'play' | 'over' })
const top = computed(() => best.value.runner ?? 0)
const input: Input = { up: false, down: false }

let game = runner()
let raf = 0
let last = 0
let record = 0

function begin() {
  if (hud.state === 'play') return
  game = runner()
  Object.assign(input, { up: false, down: false })
  hud.state = 'play'
  record = top.value
  last = performance.now()
  sfx.select()
}

function frame(now: number) {
  raf = requestAnimationFrame(frame)
  const g = canvas.value?.getContext('2d')
  if (!g) return
  if (hud.state === 'play') {
    const event = game.update(Math.min(0.05, (now - last) / 1000), input)
    if (event === 'good') sfx.tap(game.score)
    else if (event === 'bad') sfx.error()
    else if (event === 'jump') sfx.move()
    hud.score = game.score
    if (game.over) {
      hud.state = 'over'
      if (game.score > top.value) best.value.runner = game.score
      sfx.close()
    }
  }
  last = now
  g.imageSmoothingEnabled = false
  game.draw(g, settings.motion.value)
}

function onKey(e: KeyboardEvent, down: boolean) {
  if (e.key === 'Enter' && down) {
    e.preventDefault()
    return begin()
  }
  const key = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]
  if (!key) return
  e.preventDefault()
  input[key] = down
}
const onDown = (e: KeyboardEvent) => onKey(e, true)
const onUp = (e: KeyboardEvent) => onKey(e, false)

function press(e: PointerEvent) {
  if (hud.state !== 'play') return begin()
  const r = canvas.value!.getBoundingClientRect()
  const low = e.clientY > r.top + r.height * 0.66
  input.up = !low
  input.down = low
}
const release = () => Object.assign(input, { up: false, down: false })

onMounted(() => {
  window.addEventListener('keydown', onDown)
  window.addEventListener('keyup', onUp)
  window.addEventListener('pointerup', release)
  window.addEventListener('pointercancel', release)
  raf = requestAnimationFrame(frame)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onDown)
  window.removeEventListener('keyup', onUp)
  window.removeEventListener('pointerup', release)
  window.removeEventListener('pointercancel', release)
  cancelAnimationFrame(raf)
})
</script>

<template>
  <div class="arcade">
    <p class="hud pixel">
      <span>{{ String(hud.score).padStart(4, '0') }}</span>
      <span>HI {{ String(top).padStart(4, '0') }}</span>
    </p>
    <div class="screen">
      <canvas ref="canvas" :width="W" :height="H" @pointerdown="press" />
      <p v-if="hud.state !== 'play'" class="msg pixel">
        {{ hud.state === 'over' ? (hud.score > record ? 'NEW RECORD' : 'GAME OVER') : 'READY?' }}<small>click or Enter</small>
      </p>
    </div>
    <p class="help">↑, Space or tap to jump · ↓ or hold the bottom of the screen to duck</p>
  </div>
</template>

<style scoped>
.hud {
  display: flex;
  justify-content: space-between;
  margin: 0 0 0.6rem;
  font-size: 0.7rem;
  color: var(--gold);
}

.screen {
  position: relative;
  box-shadow: 0 0 0 3px var(--ink);
}

canvas {
  display: block;
  width: 100%;
  image-rendering: pixelated;
  touch-action: none;
}

.msg {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  gap: 0.8rem;
  margin: 0;
  text-align: center;
  font-size: 1.2rem;
  color: var(--cream);
  background: rgb(var(--veil) / 0.6);
  pointer-events: none;
}

.msg small {
  font-size: 0.6rem;
  color: var(--gold);
}

.help {
  margin: 0.7rem 0 0;
  font-size: 0.8rem;
  color: var(--muted);
}
</style>
