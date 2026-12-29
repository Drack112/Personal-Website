<script setup lang="ts">
import { useRouter } from 'vue-router'

import BevelButton from '@/components/ui/BevelButton.vue'
import { settings } from '@/composables/useSettings'
import { sfx } from '@/composables/useSound'
import { discs, setTheme, theme } from '@/composables/useTheme'
import { forgetBooted } from '@/lib/boot'
import { nf } from '@/data/icons'
import { themes, type Theme } from '@/data/themes'

const TOGGLES = [
  { key: 'sound', label: 'Sound effects', icon: nf.vol },
  { key: 'crt', label: 'CRT scanlines', icon: nf.crt },
  { key: 'motion', label: 'Animations', icon: nf.sparkle },
  { key: 'trail', label: 'Cursor trail', icon: nf.mouse },
] as const

const router = useRouter()

function flip(key: (typeof TOGGLES)[number]['key']) {
  settings[key].value = !settings[key].value
  sfx.select()
}

function insertDisc(id: Theme) {
  if (!discs.value.includes(id)) return sfx.error()
  sfx.tape()
  if (id !== theme.value) setTheme(id)
}

function replayBoot() {
  forgetBooted()
  router.push('/')
}
</script>

<template>
  <ul class="toggles">
    <li v-for="t in TOGGLES" :key="t.key">
      <span class="nf ticon">{{ t.icon }}</span>
      <span class="tlabel">{{ t.label }}</span>
      <button
        type="button"
        class="switch"
        :class="{ on: settings[t.key].value }"
        :aria-pressed="settings[t.key].value"
        @click="flip(t.key)"
      >
        <span>{{ settings[t.key].value ? 'ON' : 'OFF' }}</span>
      </button>
    </li>
    <li>
      <span class="nf ticon">{{ nf.vol }}</span>
      <label class="tlabel" for="vol">Volume</label>
      <input id="vol" v-model.number="settings.volume.value" type="range" min="0" max="1" step="0.1" @change="sfx.move()" />
    </li>
  </ul>
  <h3 class="pixel discs-title">THEMES</h3>
  <div class="discs">
    <button
      v-for="(t, id) in themes"
      :key="id"
      type="button"
      class="disc"
      :class="{ on: theme === id, locked: !discs.includes(id) }"
      :aria-pressed="theme === id"
      @click="insertDisc(id)"
    >
      <span class="cd" :style="{ '--a': t.disc[0], '--b': t.disc[1] }" aria-hidden="true" />
      <span class="dname">{{ discs.includes(id) ? t.name : '???' }}</span>
    </button>
  </div>
  <BevelButton :icon="nf.refresh" variant="orange" @click="replayBoot">REPLAY BOOT</BevelButton>
</template>

<style scoped>
.toggles {
  list-style: none;
  padding: 0;
  margin: 0 0 1.6rem;
  display: grid;
  gap: 0.8rem;
  max-width: 460px;
}

.toggles li {
  display: grid;
  grid-template-columns: 2ch 1fr auto;
  gap: 0.8rem;
  align-items: center;
}

.ticon {
  color: var(--lime);
}

.switch {
  width: 70px;
  border: 0;
  padding: 0.3rem 0;
  font-weight: 700;
  font-size: 0.75rem;
  color: var(--cream);
  background: var(--green-lo);
  box-shadow:
    0 0 0 3px var(--ink),
    inset 3px 3px 0 var(--ink);
}

.switch.on {
  color: var(--ink);
  background: var(--lime);
  box-shadow:
    0 0 0 3px var(--ink),
    inset 3px 3px 0 color-mix(in srgb, var(--lime) 60%, white),
    inset -3px -3px 0 var(--green-hi);
}

.discs-title {
  margin: 0 0 0.8rem;
  font-size: 0.7rem;
  color: var(--gold);
}

.discs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.9rem;
  margin-bottom: 1.6rem;
}

.disc {
  display: grid;
  justify-items: center;
  gap: 0.3rem;
  width: 160px;
  padding: 0.9rem 0.6rem;
  border: 0;
  background: var(--green-lo);
  box-shadow: 0 0 0 3px var(--ink);
}

.disc.on {
  box-shadow:
    0 0 0 3px var(--ink),
    inset 0 0 0 3px var(--gold);
}

.cd {
  width: 64px;
  height: 64px;
  margin-bottom: 0.3rem;
  border-radius: 50%;
  background:
    radial-gradient(circle, var(--green-lo) 14%, var(--cream) 15% 26%, transparent 27%),
    conic-gradient(var(--a), var(--b), var(--a), var(--b), var(--a));
  box-shadow: 0 0 0 2px var(--ink);
}

.on .cd {
  animation: spin 3s linear infinite;
}

.locked .cd {
  filter: grayscale(1) brightness(0.55);
}

.dname {
  font-size: 0.8rem;
  font-weight: 700;
}

@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}

input[type='range'] {
  accent-color: var(--orange);
  width: 140px;
}
</style>
