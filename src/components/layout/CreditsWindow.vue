<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import CrtScanlines from '@/components/crt/CrtScanlines.vue'
import RetroWindow from '@/components/ui/RetroWindow.vue'
import ShellPrompt from '@/components/ui/ShellPrompt.vue'
import { useKeys } from '@/composables/useKeys'
import { sfx } from '@/composables/useSound'
import { creditFiles } from '@/data/credits'
import { nf } from '@/data/icons'
import { profile } from '@/data/profile'

const emit = defineEmits<{ close: [] }>()

const index = ref(0)
const file = computed(() => creditFiles[index.value]!)
const page = ref<HTMLElement>()

function open(i: number) {
  const next = (i + creditFiles.length) % creditFiles.length
  if (next === index.value) return
  index.value = next
  sfx.move()
}

watch(index, () => page.value?.scrollTo({ top: 0 }))

useKeys((e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') open(index.value + 1)
  else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') open(index.value - 1)
  else return
  return true
})
</script>

<template>
  <RetroWindow
    class="credits"
    :title="`${profile.handle.toLowerCase()}@portfolio: ~/credits`"
    :icon="nf.shell"
    accent="var(--gold)"
    closable
    role="dialog"
    aria-label="Credits and rights"
    @close="emit('close')"
  >
    <div class="shell">
      <nav class="files" aria-label="Credit files">
        <p class="ls" aria-hidden="true"><b>$</b> ls</p>
        <button v-for="(f, i) in creditFiles" :key="f.name" type="button" :aria-current="i === index || undefined" @click="open(i)">
          <span class="nf" aria-hidden="true">{{ f.icon }}</span>{{ f.name }}
        </button>
      </nav>

      <div ref="page" class="page" aria-live="polite">
        <div class="prompt" aria-hidden="true">
          <ShellPrompt :user="profile.handle" path="~/credits" />
          <span>cat {{ file.name }}</span>
        </div>
        <dl :key="file.name">
          <div v-for="(r, i) in file.rows" :key="r.key" class="row" :style="{ animationDelay: `${i * 45}ms` }">
            <dt>{{ r.key }}</dt>
            <dd>
              <template v-for="(v, j) in r.value" :key="j">
                <template v-if="typeof v === 'string'">{{ v }}</template>
                <a v-else :href="v[1]" target="_blank" rel="noopener">{{ v[0] }}</a>
              </template>
            </dd>
          </div>
        </dl>
        <p class="cursor" aria-hidden="true"><b>$</b> <i class="blink">█</i></p>
      </div>

      <footer class="status">
        <span class="mode">READ ONLY</span>
        <span>{{ file.name }}</span>
        <span class="count">{{ index + 1 }}/{{ creditFiles.length }}</span>
        <span class="keys">↑↓ file · Esc close</span>
      </footer>
      <CrtScanlines :strength="0.14" />
    </div>
  </RetroWindow>
</template>

<style scoped>
.credits {
  width: min(860px, 100%);
  height: min(470px, 100%);
}

.credits :deep(.title) {
  text-transform: none;
}

.credits :deep(.body) {
  padding: 0;
  overflow: hidden;
}

.shell {
  position: relative;
  height: 100%;
  display: grid;
  grid-template: minmax(0, 1fr) auto / 13.5rem minmax(0, 1fr);
  background: var(--term);
  font-size: 0.85rem;
}

.files {
  overflow-y: auto;
  padding: 0.8rem 0.6rem;
  border-right: 2px solid var(--green-lo);
}

.ls,
.cursor {
  margin: 0 0 0.5rem;
  padding: 0 0.5rem;
  color: var(--cream);
}

.ls b,
.cursor b {
  color: var(--orange);
}

.files button {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  padding: 0.32rem 0.5rem;
  border: 0;
  background: none;
  color: var(--muted);
  font: inherit;
  text-align: left;
}

.files .nf {
  width: 1.2em;
  color: var(--orange);
}

.files button:hover {
  color: var(--cream);
}

.files button[aria-current] {
  background: var(--lime);
  color: var(--ink);
  font-weight: 700;
}

.files button[aria-current] .nf {
  color: inherit;
}

.files button:focus-visible {
  outline-offset: -2px;
}

.page {
  overflow-y: auto;
  padding: 0.8rem 1.2rem 1rem;
}

.prompt {
  display: flex;
  align-items: center;
  margin-bottom: 1.1rem;
  font-weight: 700;
  color: var(--cream);
  white-space: nowrap;
}

dl {
  margin: 0 0 1.1rem;
  display: grid;
  gap: 0.75rem;
}

.row {
  display: grid;
  grid-template-columns: 7rem minmax(0, 1fr);
  gap: 0.8rem;
  animation: print 0.01s both;
}

dt {
  color: var(--lime);
}

dt::after {
  content: ':';
  color: var(--muted);
}

dd {
  margin: 0;
  line-height: 1.55;
  color: var(--cream);
  overflow-wrap: anywhere;
}

.cursor {
  margin: 0;
  padding: 0;
}

.cursor i {
  font-style: normal;
  color: var(--lime);
}

.status {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding-right: 0.8rem;
  font-size: 0.75rem;
  line-height: 1.9;
  color: var(--cream);
  background: var(--green-lo);
}

.mode {
  padding: 0 0.8rem;
  font-weight: 700;
  color: var(--ink);
  background: var(--gold);
}

.count {
  margin-left: auto;
}

@keyframes print {
  from {
    visibility: hidden;
  }
}

@media (max-width: 720px) {
  .credits {
    height: min(560px, 100%);
  }

  .shell {
    grid-template: auto minmax(0, 1fr) auto / minmax(0, 1fr);
    font-size: 0.8rem;
  }

  .files {
    display: flex;
    flex-wrap: wrap;
    gap: 0.1rem 0.2rem;
    padding: 0.5rem;
    border-right: 0;
    border-bottom: 2px solid var(--green-lo);
  }

  .ls,
  .files .nf,
  .keys {
    display: none;
  }

  .files button {
    width: auto;
    padding: 0.4rem 0.5rem;
  }

  .page {
    padding: 0.8rem;
  }

  .prompt {
    flex-wrap: wrap;
    row-gap: 0.3rem;
  }

  .row {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.1rem;
  }
}
</style>
