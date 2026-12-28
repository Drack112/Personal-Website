<script setup lang="ts">
import type { Media } from '../../saves'

defineProps<{ kind: Media; uid: string }>()
</script>

<template>
  <svg v-if="kind === 'cart'" viewBox="0 0 64 64" aria-hidden="true">
    <path class="body" d="M9 4h46v48h-5v8H14v-8H9z" />
    <path class="hi" d="M12 7h40" />
    <path class="ridge" d="M15 11h34M15 14.5h34" />
    <rect class="sticker" x="14" y="19" width="36" height="29" rx="2" />
    <rect class="stripe" x="14" y="19" width="36" height="5" rx="1" />
    <path class="pins" d="M19 55v4M24 55v4M29 55v4M34 55v4M39 55v4M44 55v4" />
  </svg>

  <svg v-else-if="kind === 'disc'" viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <linearGradient :id="`shine-${uid}`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" style="stop-color: #cfe9f0" />
        <stop offset="0.3" style="stop-color: var(--lime)" />
        <stop offset="0.5" style="stop-color: var(--gold)" />
        <stop offset="0.7" style="stop-color: var(--orange)" />
        <stop offset="1" style="stop-color: var(--teal)" />
      </linearGradient>
    </defs>
    <g class="spin">
      <circle class="platter" cx="32" cy="32" r="29" :fill="`url(#shine-${uid})`" />
      <path class="glint" d="M32 6a26 26 0 0 1 22 12" />
      <path class="glint" d="M32 58a26 26 0 0 1-22-12" />
    </g>
    <circle class="sticker" cx="32" cy="32" r="16" />
    <circle class="ring" cx="32" cy="32" r="16" />
  </svg>

  <svg v-else-if="kind === 'tape'" viewBox="0 0 64 64" aria-hidden="true">
    <rect class="body" x="3" y="11" width="58" height="42" rx="4" />
    <rect class="sticker" x="8" y="15" width="48" height="20" rx="2" />
    <rect class="stripe" x="8" y="15" width="48" height="4" rx="1" />
    <rect class="window" x="17" y="38" width="30" height="9" rx="4.5" />
    <g class="reel">
      <circle cx="24" cy="42.5" r="3.4" />
      <path d="M24 39.6v5.8M21.1 42.5h5.8" />
    </g>
    <g class="reel">
      <circle cx="40" cy="42.5" r="3.4" />
      <path d="M40 39.6v5.8M37.1 42.5h5.8" />
    </g>
    <path class="foot" d="M15 53l3-4h28l3 4" />
    <circle class="screw" cx="7" cy="49" r="1.3" />
    <circle class="screw" cx="57" cy="49" r="1.3" />
  </svg>

  <svg v-else viewBox="0 0 64 64" aria-hidden="true">
    <path class="body" d="M6 6h46l6 6v46H6z" />
    <rect class="shutter" x="18" y="6" width="28" height="17" />
    <rect class="slot" x="35" y="9" width="6" height="11" />
    <rect class="sticker" x="11" y="28" width="42" height="27" rx="2" />
    <rect class="stripe" x="11" y="28" width="42" height="4" rx="1" />
    <rect class="notch" x="9" y="9" width="4" height="4" />
  </svg>
</template>

<style scoped>
.sticker {
  fill: var(--ink);
}

.stripe {
  fill: var(--c);
  stroke: none;
  opacity: 0.85;
}

.cart .body {
  fill: var(--green);
}

.cart .hi {
  stroke: var(--green-hi);
  stroke-width: 2;
}

.cart .ridge {
  stroke: var(--green-lo);
  stroke-width: 2;
}

.cart .pins {
  stroke: var(--gold);
  stroke-width: 2;
}

.glint {
  fill: none;
  stroke: rgba(255, 255, 255, 0.75);
  stroke-width: 2;
}

.ring {
  fill: none;
  stroke: var(--c);
  stroke-width: 2;
  opacity: 0.8;
}

.tape .body {
  fill: var(--orange-lo);
}

.window {
  fill: color-mix(in srgb, var(--orange-lo) 25%, var(--ink));
}

.reel circle {
  fill: var(--cream);
  stroke-width: 1.5;
}

.reel path {
  stroke: var(--orange-lo);
  stroke-width: 1.5;
}

.foot {
  fill: color-mix(in srgb, var(--orange-lo) 70%, var(--ink));
  stroke-width: 2;
}

.screw {
  fill: var(--gold);
  stroke-width: 1;
}

.floppy .body {
  fill: var(--teal);
}

.shutter {
  fill: #c9d3d0;
}

.slot {
  fill: #3a4744;
  stroke-width: 1.5;
}

.notch {
  fill: var(--ink);
  stroke-width: 1.5;
}
</style>
