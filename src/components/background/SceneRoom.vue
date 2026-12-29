<script setup lang="ts">
import { computed, ref, useId } from 'vue'

import type { Pose, Scene, Strip } from '@/data/vampireHall'

import { PIPES, useEcho } from './hunts/useEcho'
import { useKnock } from './hunts/useKnock'
import { useHotspot } from './useHotspot'
import { useReactions } from './useReactions'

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
    if (move)
      camera.push(
        `${from}{transform:${move === 'out' ? 'none' : 'translateX(var(--pan))'}}${to}{transform:${move === 'out' ? 'translateX(var(--pan))' : 'none'}}`,
      )
    rules.push(
      `@keyframes ${id}-${i}{${i ? '0%{visibility:hidden;animation-timing-function:steps(1)}' : ''}` +
        `${from}{visibility:visible;background-position-x:0;animation-timing-function:steps(${steps})}` +
        `${to}{visibility:hidden;background-position-x:${end}}${i < acts.value.length - 1 ? '100%{visibility:hidden}' : ''}}`,
    )
  })
  return `@keyframes ${id}-camera{${camera.join('')}}${rules.join('')}`
})

const stand = (s: Pose, flip?: boolean) => {
  const { x, feet } = props.scene.walker
  return {
    ...strip(s, x - s.axis, feet - s.h - (s.lift ?? 0), W),
    transform: flip ? 'scaleX(-1)' : undefined,
    transformOrigin: pct(s.axis, s.w),
  }
}

const front = props.scene.layers[props.scene.layers.length - 1]!
const room = ref<HTMLElement>()
const { now, done, touches } = useReactions(
  room,
  () => props.scene.walker,
  () => props.lit,
)

const { x, y, w, h, hunt } = props.scene.secret
const { lit: answer, on: waiting, touch } = hunt === 'echo' ? useEcho('mizer-menu') : useKnock('drones-menu')
const parts = hunt === 'echo' ? PIPES : 1
const flash = computed(() => ({
  left: pct(x + (answer.value * w) / parts, front.width),
  top: pct(y, H),
  width: pct(w / parts, front.width),
  height: pct(h, H),
}))

useHotspot((e) => {
  const el = room.value?.querySelector('.layer:last-of-type')
  if (!props.lit || !el || (!waiting.value && touches(e))) return
  const r = el.getBoundingClientRect()
  const px = r.height / H
  const [dx, dy] = [(e.clientX - r.left) / px - x, (e.clientY - r.top) / px - y]
  if (dx > 0 && dx < w && dy > 0 && dy < h) touch(Math.floor((dx / w) * parts))
})
</script>

<template>
  <div ref="room" class="room" :class="{ held: now || waiting }" :style="{ '--lap': `${lap}s`, '--camera': `${id}-camera` }">
    <i
      v-for="(f, i) in scene.flock"
      :key="`f${i}`"
      class="flyer"
      :class="{ back: f.back }"
      :style="{ animationDuration: `${f.crossing}s`, animationDelay: `${-f.delay}s` }"
    >
      <i class="flap" :style="{ ...strip(f.strip, 0, f.y, W), width: pct(f.strip.w * f.size, W), height: pct(f.strip.h * f.size, H) }" />
    </i>
    <div v-for="l in scene.layers" :key="l.src" class="layer" :style="{ width: pct(l.width, W), '--pan': pct(W - l.width, l.width) }">
      <i class="fill" :style="css(l.src)" />
      <i v-if="l.glow" class="fill glow" :style="css(l.glow)" />
      <i v-for="(p, i) in l.parts" :key="i" class="strip" :style="strip(p, p.x, p.y, l.width)" />
      <i v-if="l === front && answer >= 0" class="answer" :class="hunt" :style="flash" />
    </div>
    <i
      v-for="(a, i) in acts"
      :key="i"
      class="strip act"
      :class="{ still: i === still }"
      :style="{ ...stand(a.pose, a.flip), animationName: `${id}-${i}` }"
    />
    <i
      v-if="now"
      :key="now.id"
      class="strip"
      :class="{ once: now.kind === 'click' }"
      :style="stand(now.pose, now.flip)"
      @animationend="done"
    />
    <i v-else-if="waiting" class="strip" :style="stand(scene.walker.look)" />
    <span
      v-if="now?.kind === 'rest'"
      class="snore pixel"
      :style="{ left: pct(scene.walker.x, W), top: pct(scene.walker.feet - now.pose.h, H) }"
      ><b>z</b><b>z</b><b>z</b></span
    >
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

.answer {
  position: absolute;
  background: linear-gradient(transparent, var(--gold) 30%, transparent);
  mix-blend-mode: screen;
  opacity: 0.75;
}

.answer.knock {
  background: var(--gold);
  opacity: 0.35;
}

.flyer {
  position: absolute;
  inset: 0;
  z-index: 1;
  transform: translateX(-12%);
  animation: cross linear infinite;
}

.flyer.back {
  animation-direction: reverse;
}

.flap {
  position: absolute;
  image-rendering: pixelated;
  animation:
    play var(--seconds) steps(var(--frames)) infinite,
    flutter 1.7s ease-in-out infinite alternate;
  /* black wings would vanish against the night */
  filter: brightness(2.4);
}

.back .flap {
  scale: -1 1;
}

/* everything but the wall stays in front of the flock */
.flyer ~ .layer ~ .layer,
.flyer ~ .strip,
.flyer ~ .snore {
  z-index: 2;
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

.held .layer,
.held .act {
  animation-play-state: paused;
}

.held .act {
  opacity: 0;
}

.once {
  animation-iteration-count: 1;
}

.snore {
  position: absolute;
  color: var(--cream);
  font-size: clamp(0.5rem, 1.1vw, 0.9rem);
  text-shadow: 2px 2px 0 var(--ink);
}

.snore b {
  display: inline-block;
  animation: snore 3s steps(8) infinite backwards;
}

.snore b:nth-child(2) {
  animation-delay: 0.5s;
}

.snore b:nth-child(3) {
  animation-delay: 1s;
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

@keyframes cross {
  to {
    transform: translateX(112%);
  }
}

@keyframes flutter {
  to {
    translate: 0 -90%;
  }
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

@keyframes snore {
  0% {
    opacity: 0;
  }

  30% {
    opacity: 1;
  }

  80%,
  100% {
    opacity: 0;
    transform: translate(1em, -2.4em);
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
