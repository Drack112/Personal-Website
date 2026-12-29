<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useEventListener, useStorage } from '@vueuse/core'

import { useKeys } from '@/composables/useKeys'
import { settings } from '@/composables/useSettings'
import { sfx } from '@/composables/useSound'
import { playNote } from '@/lib/instrument'

import { knockKnock, type Input, type Sound } from './rules'
import type { Line } from './script'
import { H, stage, W } from './stage'

const KEYS: Record<string, keyof Input> = {
  ArrowUp: 'up',
  w: 'up',
  ' ': 'up',
  ArrowDown: 'down',
  s: 'down',
  ArrowRight: 'claw',
  d: 'claw',
  x: 'claw',
  Enter: 'claw',
}
const PADS: { key: keyof Input; label: string }[] = [
  { key: 'up', label: 'JUMP' },
  { key: 'down', label: 'SLIDE' },
  { key: 'claw', label: 'CLAW' },
]
/** so the last claw of a run does not start the next one */
const REST_MS = 700

const canvas = ref<HTMLCanvasElement>()
const best = useStorage<Record<string, number>>('lk.hiscore', {})
const top = computed(() => best.value['knock-run'] ?? 0)
const hud = reactive({
  state: 'ready' as 'ready' | 'play' | 'over',
  score: 0,
  heat: 0,
  opened: 0,
  combo: 0,
  line: null as Line | null,
  knock: false,
  record: false,
})
const input: Input = { up: false, down: false, claw: false }

const draw = stage()
let game = knockKnock()
let raf = 0
let last = 0
let ended = 0

const NOISE: Record<Sound, () => void> = {
  jump: sfx.move,
  swing: sfx.blip,
  kill: () => sfx.tap(game.s.combo),
  hurt: sfx.error,
  knock: () => playNote('knock', 0, 0, 1),
  open: sfx.open,
  over: sfx.close,
}

function begin() {
  if (hud.state === 'play' || performance.now() - ended < REST_MS) return
  game = knockKnock()
  game.start()
  Object.assign(input, { up: false, down: false, claw: false })
  hud.state = 'play'
  hud.record = false
  sfx.select()
}

function frame(now: number) {
  raf = requestAnimationFrame(frame)
  const g = canvas.value?.getContext('2d')
  if (!g) return
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  const { s } = game
  if (hud.state === 'play') {
    for (const sound of new Set(game.update(dt, input))) NOISE[sound]()
    input.claw = false
    Object.assign(hud, { score: s.score, heat: s.heat, opened: s.opened, combo: s.combo, line: s.line })
    hud.knock = s.phase === 'door' && s.knocks < 3
    if (s.over) {
      hud.state = 'over'
      ended = now
      hud.record = s.score > top.value
      if (hud.record) best.value['knock-run'] = s.score
    }
  } else if (hud.state === 'ready') s.time += dt
  g.imageSmoothingEnabled = false
  draw(g, game, { motion: settings.motion.value, ready: hud.state === 'ready' })
}

const inputOf = (e: KeyboardEvent) => KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]

useKeys((e) => {
  const key = inputOf(e)
  if (!key) return
  if (hud.state !== 'play') {
    if (!e.repeat) begin()
  } else if (key !== 'claw' || !e.repeat) input[key] = true
  return true
})
useEventListener(window, 'keyup', (e) => {
  const key = inputOf(e)
  if (key && key !== 'claw') input[key] = false
})

function press(key: keyof Input) {
  if (hud.state !== 'play') begin()
  else input[key] = true
}

useEventListener(window, ['pointerup', 'pointercancel', 'blur'], () => (input.up = input.down = false))
onMounted(() => (raf = requestAnimationFrame(frame)))
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <div class="arcade">
    <div class="hud pixel">
      <span>{{ String(hud.score).padStart(5, '0') }}</span>
      <span class="heat" :class="{ hot: hud.heat > 70 }" role="meter" aria-label="Heat" :aria-valuenow="Math.round(hud.heat)">
        HEAT <i><b :style="{ width: `${hud.heat}%` }" /></i>
      </span>
      <span>DOORS {{ hud.opened }}</span>
      <span class="top">HI {{ String(top).padStart(5, '0') }}</span>
    </div>

    <div class="screen">
      <canvas ref="canvas" :width="W" :height="H" @pointerdown="press('claw')" />
      <p v-if="hud.state === 'play' && hud.line" class="line" :class="hud.line.who.toLowerCase()">
        <b v-if="hud.line.who">{{ hud.line.who }}:</b> {{ hud.line.text }}
      </p>
      <p v-if="hud.state === 'play' && hud.combo > 1" :key="hud.combo" class="combo pixel">x{{ hud.combo }}</p>
      <p v-if="hud.state === 'play' && hud.knock" class="ask pixel">CLAW TO KNOCK</p>
      <div v-if="hud.state !== 'play'" class="msg">
        <p class="pixel">{{ hud.state === 'ready' ? 'KNOCK KNOCK' : 'OVERHEATED' }}</p>
        <p v-if="hud.state === 'ready'" class="brief">V runs hot, and oil cools her down.<br />Claw the workers, dodge everything else.</p>
        <p v-else class="brief">
          {{ hud.score }} points · {{ hud.opened }} {{ hud.opened === 1 ? 'door' : 'doors'
          }}<template v-if="hud.record"> · <b>new record</b></template>
        </p>
        <small class="pixel blink">press any control</small>
      </div>
    </div>

    <div class="pads">
      <button v-for="p in PADS" :key="p.key" type="button" class="pixel" @pointerdown.prevent="press(p.key)">{{ p.label }}</button>
    </div>
    <p class="help">↑ or Space jump, hold to glide · ↓ slide · → or X claw</p>
  </div>
</template>

<style scoped>
.hud {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1.2rem;
  margin: 0 0 0.6rem;
  font-size: 0.7rem;
  color: var(--gold);
}

.hud i {
  display: inline-block;
  height: 10px;
  background: var(--ink);
  box-shadow: 0 0 0 2px var(--green-hi);
}

.hud b {
  display: block;
  height: 100%;
  background: var(--lime);
}

.heat {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 9rem;
}

.heat i {
  flex: 1;
}

.heat b {
  background: #ff5a3c linear-gradient(90deg, var(--gold), #ff5a3c) 0 0 / 14rem 100% no-repeat;
}

.heat.hot {
  color: #ff7a5c;
}

.screen {
  position: relative;
  container-type: inline-size;
  box-shadow: 0 0 0 3px var(--ink);
}

canvas {
  display: block;
  width: 100%;
  image-rendering: pixelated;
  touch-action: none;
}

.line,
.combo,
.ask {
  position: absolute;
  margin: 0;
  pointer-events: none;
}

.line {
  top: 5%;
  left: 50%;
  width: max-content;
  max-width: 92%;
  padding: 0.35em 0.7em;
  translate: -50% 0;
  font-size: clamp(0.7rem, 2.6cqw, 1rem);
  color: var(--cream);
  background: rgb(6 6 13 / 0.88);
  box-shadow: 0 0 0 2px var(--gold);
}

.line b {
  margin-right: 0.2em;
  color: var(--gold);
}

.line.door {
  box-shadow: 0 0 0 2px var(--teal);
}

.line.door b {
  color: var(--teal);
}

.combo {
  left: 5%;
  top: 30%;
  font-size: clamp(0.8rem, 4cqw, 1.5rem);
  color: var(--gold);
  text-shadow: 2px 2px 0 var(--ink);
  animation: thump 0.18s ease-out;
}

.ask {
  bottom: 4%;
  left: 50%;
  translate: -50% 0;
  font-size: clamp(0.5rem, 2.2cqw, 0.8rem);
  white-space: nowrap;
  color: var(--cream);
  text-shadow: 2px 2px 0 var(--ink);
}

.msg {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  gap: clamp(0.4rem, 2.6cqw, 1.1rem);
  padding: 0 6%;
  text-align: center;
  color: var(--cream);
  background: rgb(var(--veil) / 0.62);
  pointer-events: none;
}

.msg p {
  margin: 0;
}

.msg > .pixel:first-child {
  font-size: clamp(0.9rem, 4.6cqw, 1.7rem);
}

.brief {
  font-size: clamp(0.7rem, 2.4cqw, 0.95rem);
}

.brief b,
.msg small {
  color: var(--gold);
}

.msg small {
  font-size: 0.6rem;
}

.pads {
  display: none;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.6rem;
  margin-top: 0.8rem;
}

.pads button {
  padding: 1.1rem 0;
  border: 0;
  font-size: 0.65rem;
  color: var(--ink);
  background: var(--orange);
  box-shadow: 0 0 0 2px var(--ink);
  touch-action: none;
  user-select: none;
}

.pads button:active {
  background: var(--gold);
}

.help {
  margin: 0.7rem 0 0;
  font-size: 0.8rem;
  color: var(--muted);
}

@keyframes thump {
  from {
    scale: 1.8;
  }
}

@media (max-width: 480px) {
  .hud {
    gap: 0.5rem 0.7rem;
    font-size: 0.5rem;
  }

  .heat {
    min-width: 4rem;
  }
}

@media (pointer: coarse) {
  .pads {
    display: grid;
  }

  .help {
    display: none;
  }
}
</style>
