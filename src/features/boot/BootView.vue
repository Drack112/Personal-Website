<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useGithub } from '@/composables/useGithub'
import { settings } from '@/composables/useSettings'
import { markBooted } from '@/lib/boot'

import BootConsole from './components/BootConsole.vue'

const CLOSE_MS = 280
const FAILSAFE_MS = 16_000

const router = useRouter()
const closing = ref(false)
const timers: number[] = []

useGithub() // warms the repo list the log and the memory card show

function finish() {
  markBooted()
  void router.replace('/menu')
}

function close() {
  if (closing.value) return
  closing.value = true
  timers.push(window.setTimeout(finish, CLOSE_MS))
}

function onKey(e: KeyboardEvent) {
  if (!['Enter', 'Escape', ' '].includes(e.key)) return
  e.preventDefault()
  close()
}

onMounted(() => {
  if (!settings.motion.value) return finish()
  window.addEventListener('keydown', onKey)
  timers.push(window.setTimeout(close, FAILSAFE_MS))
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  timers.forEach((t) => window.clearTimeout(t))
})
</script>

<template>
  <div class="boot">
    <BootConsole v-if="settings.motion.value" :closing="closing" @done="close" />
    <button type="button" class="skip" @click="close">skip ▸</button>
  </div>
</template>

<style scoped>
.boot {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: rgb(var(--veil) / 0.55);
}

.skip {
  position: absolute;
  right: 1.2rem;
  bottom: 1.2rem;
  z-index: 4;
  border: 0;
  background: none;
  color: var(--muted);
  font-family: var(--font-ui);
}
</style>
