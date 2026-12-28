<script setup lang="ts">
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

const pose = (name: 'walk' | 'idle') => {
  const { x, feet, [name]: s } = props.scene.walker
  return { ...strip(s, x - s.axis, feet - s.h, W), transformOrigin: `${pct(s.axis, s.w)} 100%` }
}
</script>

<template>
  <div class="room">
    <div v-for="l in scene.layers" :key="l.src" class="layer" :style="{ width: pct(l.width, W), '--pan': pct(W - l.width, l.width) }">
      <i class="fill" :style="css(l.src)" />
      <i v-if="l.glow" class="fill glow" :style="css(l.glow)" />
      <i v-for="(p, i) in l.parts" :key="i" class="strip" :style="strip(p, p.x, p.y, l.width)" />
    </div>
    <i class="strip walk" :style="pose('walk')" />
    <i class="strip idle" :style="pose('idle')" />
  </div>
  <div class="shade" :class="{ lit }" />
</template>

<style scoped lang="css">
/* camera, turn and pose share one clock: walk, pause, walk back, pause */
.room {
  --lap: 32s;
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
  animation: camera var(--lap) linear infinite;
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

.glow {
  opacity: 0.15;
  animation: glow 5s steps(6, jump-none) infinite alternate;
}

.strip {
  animation: play var(--seconds) steps(var(--frames)) infinite;
}

.walk {
  opacity: 0;
  animation:
    play var(--seconds) steps(var(--frames)) infinite,
    turn var(--lap) steps(1) infinite,
    walking var(--lap) steps(1) infinite;
}

.idle {
  animation:
    play var(--seconds) steps(var(--frames)) infinite,
    turn var(--lap) steps(1) infinite,
    resting var(--lap) steps(1) infinite;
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

@keyframes camera {
  37.5%,
  50% {
    transform: translateX(var(--pan));
  }

  87.5%,
  100% {
    transform: none;
  }
}

@keyframes turn {
  50%,
  100% {
    transform: scaleX(-1);
  }
}

@keyframes walking {
  0%,
  50% {
    opacity: 1;
  }

  37.5%,
  87.5%,
  100% {
    opacity: 0;
  }
}

@keyframes resting {
  0%,
  50% {
    opacity: 0;
  }

  37.5%,
  87.5%,
  100% {
    opacity: 1;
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
