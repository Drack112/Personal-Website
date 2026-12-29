<script setup lang="ts">
import type { Media } from '../../saves'

defineProps<{ kind: Media; uid: string }>()

const PETALS = [0, 45, 90, 135, 180, 225, 270, 315]
</script>

<template>
  <!-- coffin -->
  <svg v-if="kind === 'cart'" viewBox="0 0 64 64" aria-hidden="true">
    <path class="wood" d="M21 2h22l13 17-9 43H17L8 19z" />
    <path class="velvet" d="M24 7.5h16l9.5 12.5-7 36.5h-21L14.5 20z" />
    <path class="trim" d="M24 7.5h16l9.5 12.5-7 36.5h-21L14.5 20z" />
    <path class="gold line" d="M32 40v13M27 44.5h10" />
  </svg>

  <!-- rose window -->
  <svg v-else-if="kind === 'disc'" viewBox="0 0 64 64" aria-hidden="true">
    <circle class="stone" cx="32" cy="32" r="30" />
    <g class="spin">
      <path
        v-for="(a, i) in PETALS"
        :key="a"
        :class="i % 2 ? 'plum' : 'glass'"
        d="M32 18c-7-5-6-12 0-13.500c6 1.500 7 8.500 0 13.500z"
        :transform="`rotate(${a} 32 32)`"
      />
    </g>
    <circle class="velvet" cx="32" cy="32" r="15" />
    <circle class="trim" cx="32" cy="32" r="15" />
  </svg>

  <!-- grimoire -->
  <svg v-else-if="kind === 'tape'" viewBox="0 0 64 64" aria-hidden="true">
    <path class="ribbon" d="M38 52h7v11l-3.500-3-3.500 3z" />
    <path class="paper" d="M12 50h43v7H12z" />
    <path class="leather" d="M12 4h43v47H13c-3 0-4 2-4 4V7c0-2 1-3 3-3z" />
    <path class="spine" d="M9 55V7c0-2 1-3 3-3h4v47h-3c-3 0-4 2-4 4z" />
    <path class="gold" d="M46 4h9v9zM55 42v9h-9z" />
    <path class="gold line thin" d="M9 16h7M9 28h7M9 40h7" />
    <rect class="velvet" x="21" y="14" width="28" height="29" rx="3" />
    <rect class="trim" x="21" y="14" width="28" height="29" rx="3" />
    <rect class="gold" x="51" y="24" width="8" height="8" rx="1" />
  </svg>

  <!-- potion -->
  <svg v-else viewBox="0 0 64 64" aria-hidden="true">
    <path class="bottle" d="M25 12h14v11c9 3 16 10 16 20 0 11-9 18-23 18S9 54 9 43c0-10 7-17 16-20z" />
    <path class="liquid" d="M13 37c6-4 12 3 19 0s13-3 19 0c1 2 1 4 1 6 0 10-8 15-20 15s-20-5-20-15c0-2 0-4 1-6z" />
    <circle class="velvet" cx="32" cy="41" r="13" />
    <path class="shine" d="M15 36c2-5 5-8 9-10" />
    <rect class="gold" x="22" y="10" width="20" height="5" rx="1" />
    <path class="cork" d="M26 2h12v8H26z" />
  </svg>
</template>

<style scoped>
.wood {
  fill: #6a1626;
}

.velvet {
  fill: #140509;
}

/* the colour of the save */
.trim {
  fill: none;
  stroke: var(--c);
  stroke-width: 2;
}

.gold {
  fill: #d8a950;
}

.gold.line {
  fill: none;
  stroke: #d8a950;
  stroke-width: 3;
}

.gold.thin {
  stroke-width: 2;
}

.stone {
  fill: #75677c;
}

.glass {
  fill: #d3123a;
}

.plum {
  fill: #7a4fc0;
}

.leather {
  fill: #7c1a2e;
}

.spine {
  fill: #4c0d1b;
}

.paper {
  fill: #eadfc8;
}

.ribbon,
.liquid {
  fill: var(--c);
}

.ribbon {
  stroke-width: 2;
}

.bottle {
  fill: #4a3b52;
}

.liquid {
  stroke: none;
  opacity: 0.85;
}

.shine {
  fill: none;
  stroke: #ffffffb0;
}

.cork {
  fill: #a87844;
}
</style>
