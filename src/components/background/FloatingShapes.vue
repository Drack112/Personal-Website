<script setup lang="ts">
import { computed } from 'vue'

import { theme } from '@/composables/useTheme'
import { themes } from '@/data/themes'
import { loop, pick, rand } from '@/lib/random'

const props = withDefaults(defineProps<{ count?: number }>(), { count: 20 })

const spec = computed(() => themes[theme.value])
const shapes = computed(() =>
  Array.from({ length: props.count }, () => {
    const { svg, size } = pick(spec.value.shapes)
    return {
      svg,
      style: {
        left: `${rand(0, 100)}%`,
        '--y': rand(0, 100),
        '--size': `${rand(...size)}px`,
        '--drift': `${rand(-60, 60)}px`,
        '--turn': `${pick([-1, 1]) * rand(180, 720)}deg`,
        color: pick(spec.value.colors),
        opacity: rand(0.18, 0.4),
        ...loop(60, 200),
      },
    }
  }),
)
</script>

<template>
  <div :key="theme" class="shapes" :class="{ falling: spec.falling }" aria-hidden="true">
    <div v-for="(s, i) in shapes" :key="i" class="shape" :style="s.style" v-html="s.svg" />
  </div>
</template>

<style scoped lang="css">
.shape {
  position: absolute;
  top: calc(var(--y) * 1vh);
  width: var(--size);
  height: var(--size);
  margin: calc(var(--size) / -2);
  animation: rise linear infinite;
}

.falling .shape {
  animation-direction: reverse;
}

.shape :deep(svg),
.shape :deep(img) {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  object-fit: contain;
  image-rendering: pixelated;
}

@keyframes rise {
  from {
    transform: translateY(calc((100 - var(--y)) * 1vh + 60px)) rotate(0deg);
  }

  to {
    transform: translate(var(--drift), calc(var(--y) * -1vh - 60px)) rotate(var(--turn));
  }
}

@media (max-width: 720px) {
  .shape:nth-child(n + 13) {
    display: none;
  }
}
</style>
