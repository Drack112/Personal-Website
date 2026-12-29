<script setup lang="ts">
import type { Media } from '../../saves'

defineProps<{ kind: Media; uid: string }>()

const TEETH = [0, 60, 120, 180, 240, 300]
const LIGHTS = [16, 24, 32, 40, 48]
</script>

<template>
  <!-- battery -->
  <svg v-if="kind === 'cart'" viewBox="0 0 64 64" aria-hidden="true">
    <path class="steel" d="M24 2h16v7H24z" />
    <rect class="shell" x="11" y="8" width="42" height="54" rx="4" />
    <path class="yellow" d="M11 13h42v7H11z" />
    <path class="tar" d="M17 13h6l-5 7h-6zM30 13h6l-5 7h-6zM43 13h6l-5 7h-6z" />
    <rect class="screen" x="16" y="24" width="32" height="22" rx="2" />
    <path class="charge" d="M16 51h6v6h-6zM25 51h6v6h-6zM34 51h6v6h-6z" />
    <path class="empty" d="M43 51h5v6h-5z" />
  </svg>

  <!-- core -->
  <svg v-else-if="kind === 'disc'" viewBox="0 0 64 64" aria-hidden="true">
    <g class="spin">
      <path v-for="a in TEETH" :key="a" class="yellow" d="M26 9l2-7h8l2 7z" :transform="`rotate(${a} 32 32)`" />
      <circle class="shell" cx="32" cy="32" r="24" />
      <circle class="glow" cx="32" cy="32" r="19.500" />
    </g>
    <circle class="screen" cx="32" cy="32" r="14.500" />
  </svg>

  <!-- drone head -->
  <svg v-else-if="kind === 'tape'" viewBox="0 0 64 64" aria-hidden="true">
    <path class="steel" d="M3 30h8v16H3zM53 30h8v16h-8z" />
    <path class="face" d="M18 6h28c7 0 11 6 11 13v24c0 10-7 16-15 16H22C14 59 7 53 7 43V19C7 12 11 6 18 6z" />
    <path class="shell" d="M18 6h28c7 0 11 6 11 13v3H7v-3C7 12 11 6 18 6z" />
    <circle v-for="x in LIGHTS" :key="x" class="light" :cx="x" cy="14" r="2.600" />
    <rect class="screen" x="11" y="25" width="42" height="25" rx="7" />
    <path class="glare" d="M16 31l5-3" />
  </svg>

  <!-- crate under the snow -->
  <svg v-else viewBox="0 0 64 64" aria-hidden="true">
    <rect class="shell" x="5" y="12" width="54" height="48" rx="2" />
    <path class="yellow" d="M5 51h54v9H5z" />
    <path class="tar" d="M12 51h8l-6 9H6zM28 51h8l-6 9h-8zM44 51h8l-6 9h-8z" />
    <rect class="screen" x="14" y="25" width="36" height="22" rx="2" />
    <path
      class="snow"
      d="M3 10c4-6 10-3 14-5s9-3 14-1 9-2 14 0 13 0 16 6c1 5-3 7-6 5s-5 5-9 4-4-4-8-3-5 5-10 4-4-5-9-4-6 3-10 1-8-2-6-7z"
    />
  </svg>
</template>

<style scoped>
.shell {
  fill: #4b4778;
}

.steel {
  fill: #8f8db8;
}

.face {
  fill: #dcdcf0;
}

.yellow {
  fill: #fdde14;
}

.tar {
  fill: #14141f;
  stroke: none;
}

/* the colour of the save */
.screen {
  fill: #06060a;
  stroke: var(--c);
  stroke-width: 2;
}

.charge {
  fill: var(--c);
  stroke-width: 1.5;
}

.empty {
  fill: #14141f;
  stroke-width: 1.5;
}

.glow {
  fill: none;
  stroke: #b05afc;
  stroke-width: 3;
  stroke-dasharray: 12 8.4;
}

.light {
  fill: #fdde14;
  stroke-width: 1.5;
}

.glare {
  stroke: #ffffff90;
  stroke-width: 2;
}

.snow {
  fill: #f1f1ff;
}
</style>
