<script setup lang="ts">
import { theme } from '@/composables/useTheme'
</script>

<template>
  <svg v-if="theme === 'mizer'" class="art" viewBox="0 0 34 34" aria-hidden="true">
    <path class="wood" d="M11 1h12l7 9-5 23H9L4 10z" />
    <path class="cross" d="M17 8v17M11.500 13.500h11" />
  </svg>
  <svg v-else-if="theme === 'drones'" class="art" viewBox="0 0 34 34" aria-hidden="true">
    <rect class="face" x="2" y="4" width="30" height="27" rx="8" />
    <rect class="visor" x="5" y="11" width="24" height="14" rx="4" />
    <path class="eyes" d="M12 15v6M22 15v6" />
  </svg>
  <span v-else class="chip" aria-hidden="true"><i v-for="n in 6" :key="n" /></span>
</template>

<style scoped>
.art {
  width: 34px;
  height: 34px;
  stroke: var(--ink);
  stroke-width: 2;
  stroke-linejoin: round;
}

.wood {
  fill: #6a1626;
}

.cross {
  stroke: var(--gold);
  stroke-width: 3;
}

.face {
  fill: #dcdcf0;
}

.visor {
  fill: #06060a;
}

.eyes {
  stroke: #fdde14;
  stroke-width: 4;
}

.chip {
  display: grid;
  grid-template-columns: repeat(3, 6px);
  gap: 3px;
  padding: 5px;
  background: var(--gold);
  box-shadow: 0 0 0 2px var(--ink);
}

.chip i {
  height: 6px;
  background: color-mix(in srgb, var(--gold) 78%, black);
}
</style>
