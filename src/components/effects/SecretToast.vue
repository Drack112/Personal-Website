<script setup lang="ts">
import { fresh } from '@/composables/useSecrets'
import { themes } from '@/data/themes'
</script>

<template>
  <div class="spot" role="status">
    <Transition name="toast">
      <RouterLink
        v-if="fresh"
        :key="fresh.id"
        class="toast"
        to="/memory-card/secrets"
        :style="{ '--c': themes[fresh.theme].disc[1] }"
        @click="fresh = null"
      >
        <span class="nf">{{ fresh.glyph }}</span>
        <span class="text">
          <span class="sub">new save on memory card 3 · running</span>
          <span class="pixel">{{ fresh.label }}</span>
        </span>
      </RouterLink>
    </Transition>
  </div>
</template>

<style scoped>
.spot {
  position: fixed;
  z-index: 60;
  top: calc(var(--bar-h) + 1rem);
  left: 0;
  right: 0;
  display: grid;
  justify-items: center;
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: center;
  gap: 1rem;
  max-width: calc(100vw - 2rem);
  padding: 0.8rem 1.4rem 0.8rem 1rem;
  color: var(--cream);
  text-decoration: none;
  background: var(--ink);
  box-shadow:
    0 0 0 3px var(--ink),
    inset 0 0 0 2px var(--c),
    0 0 26px color-mix(in srgb, var(--c) 45%, transparent);
  pointer-events: auto;
}

.nf {
  font-size: 1.8rem;
  color: var(--c);
}

.text {
  display: grid;
  gap: 0.3rem;
  font-size: 0.75rem;
}

.sub {
  color: var(--muted);
}

.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.25s,
    transform 0.25s;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-1rem);
}
</style>
