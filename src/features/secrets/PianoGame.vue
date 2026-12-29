<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue'

import themeFile from '@/assets/vampire/alucard-theme.mid?url'
import BevelButton from '@/components/ui/BevelButton.vue'
import { useKeys } from '@/composables/useKeys'
import { usePreview } from '@/composables/usePreview'
import { nf } from '@/data/icons'
import { theater } from '@/features/video/composables/useTheater'
import { playNote } from '@/lib/instrument'

import { readMidi, type Note } from './midi'

// C2 to E4, the reach of the theme; two rows of the computer keyboard
const LOW = 36
const LETTERS = [...'zsxdcvgbhnjmq2w3er5t6y7ui9o0p']
const KEYS = LETTERS.map((letter, i) => ({ midi: LOW + i, letter, black: [1, 3, 6, 8, 10].includes(i % 12) }))
const WHITES = KEYS.filter((k) => !k.black).length
/** the only keys the theme needs */
const THEME = new Set([37, 40, 42, 47, 52, 54, 55, 57, 59, 60, 62, 63, 64])

/** seconds of music visible above the keys */
const AHEAD = 3
const CHORD_S = 0.04

const lit = ref<number[]>([])
const voice = ref<'piano' | 'organ'>('piano')
const mode = ref<'free' | 'listen' | 'learn'>('free')
const song = shallowRef<Note[]>([])
const now = ref(0)
const wanted = ref<number[]>([])
const timers = new Set<number>()
let raf = 0
let next = 0

const places = KEYS.map(({ midi, black }) => {
  const before = KEYS.filter((k) => k.midi < midi && !k.black).length
  return { left: `${((before - (black ? 0.32 : 0)) / WHITES) * 100}%`, width: `${(black ? 64 : 100) / WHITES}%` }
})
const falling = computed(() => song.value.filter((n) => n.at + n.lasts > now.value && n.at < now.value + AHEAD))

function play(midi: number, seconds = 0.8, gain = 0.4) {
  playNote(voice.value, midi, seconds, gain)
  lit.value.push(midi)
  const id = window.setTimeout(
    () => {
      timers.delete(id)
      lit.value.splice(lit.value.indexOf(midi), 1)
    },
    Math.min(500, seconds * 1000),
  )
  timers.add(id)
}

function press(midi: number) {
  play(midi)
  if (mode.value !== 'learn' || !wanted.value.includes(midi)) return
  wanted.value = wanted.value.filter((n) => n !== midi)
  if (!wanted.value.length) ask()
}

/** learning: the song waits for the next note or chord */
function ask() {
  const first = song.value[next]
  if (!first) return rest()
  const chord = song.value.slice(next).filter((n) => n.at - first.at < CHORD_S)
  next += chord.length
  now.value = first.at
  wanted.value = chord.map((n) => n.midi)
}

function rest() {
  cancelAnimationFrame(raf)
  mode.value = 'free'
  wanted.value = []
  now.value = next = 0
}

function hush() {
  usePreview().pause()
  if (theater.playing.value) theater.toggle()
}

async function change(to: typeof mode.value) {
  const same = mode.value === to
  rest()
  if (same) return
  if (!song.value.length) song.value = readMidi(await (await fetch(themeFile)).arrayBuffer())
  hush()
  mode.value = to
  if (to === 'learn') ask()
  if (to !== 'listen') return
  const begun = performance.now() + 1000
  const step = (t: number) => {
    now.value = (t - begun) / 1000
    for (let n = song.value[next]; n && n.at <= now.value; n = song.value[++next]) play(n.midi, n.lasts, 0.3)
    const last = song.value[song.value.length - 1]
    if (last && now.value > last.at + last.lasts + 1) return rest()
    raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}

useKeys((e) => {
  if (e.repeat) return
  const key = KEYS.find((k) => k.letter === e.key.toLowerCase())
  if (!key) return
  press(key.midi)
  return true
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  timers.forEach((t) => window.clearTimeout(t))
})
</script>

<template>
  <div class="organ">
    <div v-if="mode !== 'free'" class="roll" aria-hidden="true">
      <i
        v-for="n in falling"
        :key="`${n.at}-${n.midi}`"
        :class="{ black: KEYS[n.midi - LOW]!.black }"
        :style="{
          ...places[n.midi - LOW],
          bottom: `${((n.at - now) / AHEAD) * 100}%`,
          height: `${(Math.max(0.12, n.lasts - 0.04) / AHEAD) * 100}%`,
        }"
      />
    </div>
    <div v-else class="pipes" aria-hidden="true">
      <i
        v-for="(k, i) in KEYS"
        :key="k.midi"
        :class="{ on: lit.includes(k.midi) }"
        :style="{ height: `${58 + 42 * Math.sin((i / (KEYS.length - 1)) * Math.PI)}%` }"
      />
    </div>
    <div class="keys">
      <button
        v-for="(k, i) in KEYS"
        :key="k.midi"
        type="button"
        :style="places[i]"
        :aria-label="`Key ${k.letter}`"
        :class="{ black: k.black, on: lit.includes(k.midi), want: wanted.includes(k.midi), fits: THEME.has(k.midi) }"
        @pointerdown="press(k.midi)"
        @keydown.enter.prevent="press(k.midi)"
      >
        <span>{{ k.letter }}</span>
      </button>
    </div>
    <div class="foot">
      <BevelButton small silent variant="orange" :icon="nf.music" :pressed="mode === 'listen'" @click="change('listen')">{{
        mode === 'listen' ? 'STOP' : "ALUCARD'S THEME"
      }}</BevelButton>
      <BevelButton small silent :pressed="mode === 'learn'" @click="change('learn')">LEARN</BevelButton>
      <BevelButton small @click="voice = voice === 'piano' ? 'organ' : 'piano'">{{ voice.toUpperCase() }}</BevelButton>
      <p>
        play with the mouse or the letters; the red dots are the keys of <i>A Left Foot Trapped in a Sensual Seduction</i>, by Yasushi Ishii
        (Hellsing)
      </p>
    </div>
  </div>
</template>

<style scoped>
.pipes {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 130px;
  padding: 0 3%;
}

.roll {
  display: block;
  width: 100%;
  height: clamp(200px, 34vh, 300px);
  position: relative;
  overflow: hidden;
  background: #0a0508;
}

.roll i {
  position: absolute;
  background: #d3123a;
  box-shadow: inset 0 0 0 2px #ff7a93;
}

.roll .black {
  background: #7a4fc0;
  box-shadow: inset 0 0 0 2px #c5a4ff;
}

.keys .fits::before {
  content: '';
  width: 6px;
  height: 6px;
  margin-bottom: 0.3rem;
  background: #d3123a;
}

.pipes i {
  flex: 1;
  border-radius: 6px 6px 0 0;
  background: linear-gradient(90deg, #4a3a4e, #b7a5b4 35%, #6b5868 70%, #2f2233);
  box-shadow: 0 0 0 2px var(--ink);
}

.pipes .on {
  background: linear-gradient(90deg, var(--orange-lo), var(--gold) 40%, var(--orange) 80%);
  box-shadow:
    0 0 0 2px var(--ink),
    0 0 18px var(--gold);
}

.keys {
  position: relative;
  height: 130px;
  box-shadow: 0 0 0 3px var(--ink);
}

.keys button {
  position: absolute;
  top: 0;
  bottom: 0;
  display: grid;
  align-content: end;
  justify-items: center;
  padding: 0 0 0.5rem;
  border: 0;
  color: #2a1a20;
  font: 700 0.8rem var(--font-ui);
  background: linear-gradient(#cfc3b4, #f4ecdf 20%);
  box-shadow: inset 0 0 0 2px #1a0a10;
  touch-action: none;
}

.keys .black {
  z-index: 1;
  bottom: 40%;
  color: #b7a5b4;
  background: linear-gradient(#3a2a34, #120a0e);
}

.keys .want {
  color: #fff;
  background: #d3123a;
}

.keys .want::before {
  background: #fff;
}

.keys .on {
  color: #1a0a10;
  background: var(--gold);
}

.foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.8rem;
  margin-top: 1rem;
}

.foot p {
  flex: 1 1 100%;
  margin: 0;
  font-size: 0.8rem;
  color: var(--muted);
}
</style>
