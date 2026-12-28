<script setup lang="ts">
import { computed, useId } from 'vue'

import type { Scene, Strip } from '@/data/vampireHall'

const W = 480
const H = 270

const props = defineProps<{ scene: Scene; lit?: boolean }>()

const css = (url: string) => ({ backgroundImage: `url("${url}")` })
const pct = (n: number, of: number) => `${(n / of) * 100}%`

const strip = (s: Strip, x: number, y: number, width: number) => ({
  ...css(s.src),
  left: pct(x, width),
  top: pct(y, H),
  width: pct(s.w, width),
  height: pct(s.h, H),
  backgroundSize: `${s.frames * 100}% 100%`,
  '--seconds': `${s.seconds}s`,
  '--frames': s.frames,
  '--end': pct(s.frames, s.frames - 1),
})

const id = `room-${useId()}`
const acts = computed(() => props.scene.walker.acts)
const lap = computed(() => acts.value.reduce((sum, a) => sum + a.lasts, 0))
const still = computed(() => acts.value.findIndex((a) => !a.move))

// acts and camera run on one clock, so their keyframes are written from the same list
const keyframes = computed(() => {
  const camera: string[] = []
  const rules: string[] = []
  let time = 0
  acts.value.forEach(({ pose: s, lasts, move }, i) => {
    const from = pct(time, lap.value)
    const to = pct((time += lasts), lap.value)
    const steps = Math.round((lasts / s.seconds) * s.frames)
    const end = pct(steps, s.frames - 1)
    if (move) camera.push(`${from}{transform:${move === 'out' ? 'none' : 'translateX(var(--pan))'}}${to}{transform:${move === 'out' ? 'translateX(var(--pan))' : 'none'}}`)
    rules.push(
      `@keyframes ${id}-${i}{${i ? '0%{visibility:hidden;animation-timing-function:steps(1)}' : ''}` +
        `${from}{visibility:visible;background-position-x:0;animation-timing-function:steps(${steps})}` +
        `${to}{visibility:hidden;background-position-x:${end}}${i < acts.value.length - 1 ? '100%{visibility:hidden}' : ''}}`,
    )
  })
  return `@keyframes ${id}-camera{${camera.join('')}}${rules.join('')}`
})

const act = (i: number) => {
  const { x, feet } = props.scene.walker
  const { pose: s, flip } = acts.value[i]!
  return {
    ...strip(s, x - s.axis, feet - s.h - (s.lift ?? 0), W),
    transform: flip ? 'scaleX(-1)' : undefined,
    transformOrigin: pct(s.axis, s.w),
    animationName: `${id}-${i}`,
  }
}
</script>

<template>
  <div class="room" :style="{ '--lap': `${lap}s`, '--camera': `${id}-camera` }">
    <div v-for="l in scene.layers" :key="l.src" class="layer" :style="{ width: pct(l.width, W), '--pan': pct(W - l.width, l.width) }">
      <i class="fill" :style="css(l.src)" />
      <i v-if="l.glow" class="fill glow" :style="css(l.glow)" />
      <i v-for="(p, i) in l.parts" :key="i" class="strip" :style="strip(p, p.x, p.y, l.width)" />
    </div>
    <i v-for="(a, i) in acts" :key="i" class="strip act" :class="{ still: i === still }" :style="act(i)" />
    <i v-for="s in scene.snow" :key="s.src" class="snow" :style="{ ...css(s.src), animationDuration: `${s.seconds}s` }" />
  </div>
  <component :is="'style'">{{ keyframes }}</component>
  <div class="shade" :class="{ lit }" />
</template>

<style scoped lang="css">
/* camera, turn and pose share one clock: walk, pause, walk back, pause */
.room {
  position: absolute;
  left: 45.5%;
  bottom: 0;
  width: max(100%, 177.78vh);
  aspect-ratio: 16 / 9;
  translate: -45.5%;
}

.layer {
  position: absolute;
  inset: 0 auto 0 0;
  animation: var(--camera) var(--lap) linear infinite;
  will-change: transform;
}

.fill,
.strip {
  position: absolute;
  image-rendering: pixelated;
}

.fill {
  inset: 0;
  background-size: 100% 100%;
}

.snow {
  position: absolute;
  inset: -50% -50% 0 0;
  background-size: calc(100% / 3) calc(100% / 3);
  image-rendering: pixelated;
  animation: snowfall linear infinite;
}

.glow {
  opacity: 0.15;
  animation: glow 5s steps(6, jump-none) infinite alternate;
}

.strip {
  animation: play var(--seconds) steps(var(--frames)) infinite;
}

.act {
  visibility: hidden;
  animation: none var(--lap) infinite;
}

.still {
  visibility: visible;
}

.shade {
  position: absolute;
  inset: 0;
  background: var(--ink);
  opacity: 0.48;
  transition: opacity 0.4s;
}

.shade.lit {
  opacity: 0;
}

@keyframes snowfall {
  to {
    transform: translate(calc(-100% / 3), calc(100% / 3));
  }
}

@keyframes play {
  to {
    background-position-x: var(--end);
  }
}

@keyframes glow {
  to {
    opacity: 0.85;
  }
}

@media (max-width: 860px) {
  .shade.lit {
    opacity: 0.5;
  }

  .room {
    left: 50%;
  }
}
</style>
