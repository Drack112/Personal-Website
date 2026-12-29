<script setup lang="ts">
import { computed, type Component } from 'vue'

import { theme } from '@/composables/useTheme'
import { themes, type Theme } from '@/data/themes'

import type { Media } from '../saves'
import ConsoleMedia from './media/ConsoleMedia.vue'
import DronesMedia from './media/DronesMedia.vue'
import GothicMedia from './media/GothicMedia.vue'

const MEDIA: Media[] = ['cart', 'disc', 'tape', 'floppy']

/** what a save looks like in each theme, with the height and size of the glyph on each piece */
const LOOKS: Record<Theme, Record<Media, [number, number]> & { art: Component }> = {
  original: { art: ConsoleMedia, cart: [58, 20], disc: [50, 22], tape: [40, 17], floppy: [67, 18] },
  mizer: { art: GothicMedia, cart: [38, 20], disc: [50, 20], tape: [45, 20], floppy: [64, 19] },
  drones: { art: DronesMedia, cart: [54, 20], disc: [50, 20], tape: [59, 20], floppy: [59, 19] },
}

const props = defineProps<{
  glyph: string
  color: string
  label: string
  selected?: boolean
  badge?: string
  media?: Media
  locked?: boolean
}>()

const hash = computed(() => {
  let h = 0
  for (const ch of props.label) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
})

const kind = computed<Media>(() => props.media ?? MEDIA[hash.value % MEDIA.length]!)

const look = computed(() => LOOKS[theme.value])
</script>

<template>
  <div class="save" :class="{ selected, locked }" :style="{ '--c': color }">
    <template v-if="selected && themes[theme].badge">
      <i class="aura" />
      <img class="ornament" :src="themes[theme].badge" alt="" />
    </template>
    <div class="stage">
      <div class="media" :class="kind" :style="{ '--gy': `${look[kind][0]}%`, '--gs': `${look[kind][1]}px` }">
        <component :is="look.art" :kind="kind" :uid="hash.toString(36)" />

        <span class="nf glyph">{{ glyph }}</span>
      </div>
      <div class="shadow" />
    </div>
    <div class="label">{{ label }}</div>
    <div v-if="badge" class="badge">{{ badge }}</div>
  </div>
</template>

<style scoped>
.save {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 0.4rem 0.6rem;
  border: 3px solid transparent;
  transition:
    background 0.15s,
    border-color 0.15s;
}

.save.selected {
  background: color-mix(in srgb, var(--pick) 12%, transparent);
  border-color: var(--pick);
  box-shadow:
    0 0 0 3px var(--ink),
    0 0 24px color-mix(in srgb, var(--pick) 35%, transparent);
}

.locked .media {
  filter: grayscale(1) brightness(0.55);
}

.locked .label {
  color: var(--muted);
}

.aura {
  position: absolute;
  inset: -3px;
  pointer-events: none;
  background: radial-gradient(closest-side, color-mix(in srgb, var(--pick) 45%, transparent), transparent);
  box-shadow: 0 0 34px 6px color-mix(in srgb, var(--pick) 70%, transparent);
  animation: beat 2.2s steps(8) infinite alternate;
}

.ornament {
  position: absolute;
  z-index: 1;
  left: -15px;
  top: -18px;
  width: 30px;
  height: 48px;
  rotate: -24deg;
  object-fit: contain;
  image-rendering: pixelated;
  pointer-events: none;
}

.stage {
  perspective: 300px;
  height: 84px;
  display: grid;
  place-items: center;
}

.media {
  position: relative;
  width: 70px;
  height: 70px;
  transform-style: preserve-3d;
  transform: rotateY(-16deg) rotateX(8deg);
  transition: transform 0.3s;
  filter: drop-shadow(3px 3px 0 rgba(0, 0, 0, 0.35));
}

.selected .media.cart,
.selected .media.floppy {
  animation: spin 2.4s linear infinite;
}

.selected .media.disc,
.selected .media.tape {
  transform: rotateX(8deg);
  animation: bob 1.6s ease-in-out infinite;
}

.media :deep(svg) {
  width: 100%;
  height: 100%;
  overflow: visible;
  stroke: var(--ink);
  stroke-width: 2.5;
  stroke-linejoin: round;
  stroke-linecap: round;
}

/* parts the art can ask to be turned */
.media :deep(.spin) {
  transform-origin: 32px 32px;
}

.media :deep(.reel) {
  transform-box: fill-box;
  transform-origin: center;
}

.selected .media :deep(.spin) {
  animation: roll 1.2s linear infinite;
}

.selected .media :deep(.reel) {
  animation: roll 1s linear infinite;
}

.glyph {
  position: absolute;
  left: 50%;
  top: var(--gy, 50%);
  transform: translate(-50%, -50%);
  font-size: var(--gs, 20px);
  color: var(--c);
  text-shadow: 1px 1px 0 #000;
}

.shadow {
  width: 50px;
  height: 8px;
  margin-top: 2px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.45);
}

.selected .cart + .shadow,
.selected .floppy + .shadow {
  animation: shrink 2.4s linear infinite;
}

.label {
  max-width: 100%;
  font-size: 0.72rem;
  font-weight: 700;
  text-align: center;
  color: var(--cream);
  line-height: 1.25;
  word-break: break-word;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.badge {
  position: absolute;
  top: 6px;
  right: 6px;
  font-size: 0.62rem;
  font-weight: 700;
  padding: 1px 5px;
  background: var(--orange);
  color: var(--ink);
  box-shadow: 0 0 0 2px var(--ink);
}

@keyframes beat {
  from {
    opacity: 0.35;
  }
}

@keyframes spin {
  from {
    transform: rotateY(0deg) rotateX(8deg);
  }

  to {
    transform: rotateY(360deg) rotateX(8deg);
  }
}

@keyframes roll {
  to {
    transform: rotate(360deg);
  }
}

@keyframes bob {
  50% {
    transform: rotateX(8deg) translateY(-4px);
  }
}

@keyframes shrink {
  0%,
  50%,
  100% {
    transform: scaleX(1);
  }

  25%,
  75% {
    transform: scaleX(0.3);
  }
}
</style>
