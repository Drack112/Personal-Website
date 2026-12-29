<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

import CrtScanlines from '@/components/crt/CrtScanlines.vue'
import { useGithub } from '@/composables/useGithub'
import { profile, stack } from '@/data/profile'

interface LogLine {
  kind: 'kern' | 'ok' | 'job' | 'text' | 'prompt' | 'progress' | 'error' | 'banner'
  text: string
  ts?: string
  frame?: number
  pct?: number
}

const JOB_FRAMES = [
  '[*     ]',
  '[**    ]',
  '[***   ]',
  '[ ***  ]',
  '[  *** ]',
  '[   ***]',
  '[    **]',
  '[     *]',
  '[    **]',
  '[   ***]',
  '[  *** ]',
  '[ ***  ]',
  '[***   ]',
  '[**    ]',
]
const JOB_TICK_MS = 85

defineProps<{ closing?: boolean }>()

const emit = defineEmits<{ done: [] }>()

const { repos } = useGithub()

const out = ref<LogLine[]>([])
const logEl = ref<HTMLElement>()

/** what the visor in the title bar shows */
const visor = ref<'dead' | 'load' | 'awake'>('dead')

const timers: number[] = []
let started = 0

const sleep = (ms: number) => new Promise<void>((r) => timers.push(window.setTimeout(r, ms)))

const stamp = () => `[${(((performance.now() - started) / 1000) * 0.42 + 0.000001).toFixed(6).padStart(12, ' ')}]`

async function push(line: LogLine) {
  out.value.push(line)
  await nextTick()
  logEl.value?.scrollTo({ top: logEl.value.scrollHeight })
}

const last = () => out.value[out.value.length - 1]!

const kern = async (text: string, ms = 28) => {
  await push({ kind: 'kern', ts: stamp(), text })
  await sleep(ms + Math.random() * ms * 1.5)
}

const ok = async (text: string, ms = 55) => {
  await push({ kind: 'ok', text })
  await sleep(ms + Math.random() * ms)
}

async function job(running: string, ticks: number, finished: () => string) {
  await push({ kind: 'job', text: `A start job is running for ${running} (0s / 1min 30s)`, frame: 0 })
  const live = last()
  for (let i = 1; i <= ticks; i++) {
    await sleep(JOB_TICK_MS)
    live.frame = i % JOB_FRAMES.length
    live.text = `A start job is running for ${running} (${Math.floor((i * JOB_TICK_MS) / 1000)}s / 1min 30s)`
  }
  live.kind = 'ok'
  live.text = finished()
  await sleep(60)
}

async function type(line: LogLine, text: string, ms = 55) {
  await push(line)
  const live = last()
  for (const ch of text) {
    live.text += ch
    await sleep(ms + Math.random() * 40)
  }
}

const say = async (kind: LogLine['kind'], text: string, ms = 0) => {
  await push({ kind, text })
  await sleep(ms)
}

async function run() {
  started = performance.now()
  const h = profile.handle
  await sleep(250)
  await say('error', 'FATAL ERROR    ERROR 606    HIGH TEMP', 380)
  await say('banner', '[SYSTEM STANDBY]', 480)
  visor.value = 'load'
  await say('banner', '[ATTEMPTING REBOOT]', 520)
  await say('text', '')
  await kern(`wdOS_606 (${h}@portfolio) worker drone firmware, build COPPER-9`)
  await kern('core: thermal shutdown cleared, 41C and falling')
  await kern('core: oil pressure nominal')
  await kern('mem: 32768K/32768K available, 0 bad memories found')
  await kern('visor0: crt-scanline frame buffer device, 640x480, 60Hz')
  await kern('input: DualShock 2 Analog Controller on usb1/1-1')
  await kern('memcard0: 16384 512-byte logical blocks: (8.39 MB/8.00 MiB)')
  await kern('env: outside temperature -90C, snow, no humans detected')
  await kern('random: crng init done (seeded by one cookie)')
  await kern('sourceaicore: tampering check ...', 160)
  await kern('absoluteSolver string = FALSE', 260)
  await ok('Mounted memory card.')
  await ok(`Loaded skills: ${stack[0]!.items.slice(0, 4).join(', ').toLowerCase()} ...`)
  await job('GitHub sync', 9, () => `Started GitHub sync (${repos.value.length || 'all'} saves found).`)
  await job('ListenBrainz scrobbler', 6, () => 'Started ListenBrainz scrobbler.')
  await ok('Started cookie jar (open-the-cookie.service).')
  await ok('Sealed outpost doors.')
  await ok('Reached target Personality Matrix.', 140)
  visor.value = 'awake'
  await say('text', '')
  await say('text', `Unit ${h} online. Hello :]`, 240)
  await type({ kind: 'prompt', text: '' }, 'BITE ME', 70)
  await sleep(160)
  await push({ kind: 'progress', text: 'Starting DRACK·PORTFOLIO', pct: 0 })
  const bar = last()
  while ((bar.pct ?? 0) < 100) {
    await sleep(45 + Math.random() * 60)
    bar.pct = Math.min(100, (bar.pct ?? 0) + 6 + Math.floor(Math.random() * 14))
  }
  await sleep(350)
  emit('done')
}

const barOf = (pct = 0) => {
  const n = Math.round(pct / 5)
  return `[${'█'.repeat(n)}${'░'.repeat(20 - n)}] ${String(pct).padStart(3, ' ')}%`
}

onMounted(() => void run())

onBeforeUnmount(() => timers.forEach((t) => window.clearTimeout(t)))
</script>

<template>
  <section class="console" :class="{ closing }" aria-label="Boot log">
    <header class="bar">
      <span class="pixel">wdOS</span>
      <span class="title">{{ profile.handle }}@portfolio</span>
      <span class="visor" :class="visor" aria-hidden="true"><i /><i /></span>
    </header>
    <div ref="logEl" class="log" aria-live="polite">
      <div v-for="(l, i) in out" :key="i" class="line" :class="l.kind">
        <template v-if="l.kind === 'kern'"
          ><span class="ts">{{ l.ts }}</span> {{ l.text }}</template
        >
        <template v-else-if="l.kind === 'ok'"><span class="st ok">[ OK ]</span> {{ l.text }}</template>
        <template v-else-if="l.kind === 'job'"
          ><span class="st job">{{ JOB_FRAMES[l.frame ?? 0] }}</span> {{ l.text }}</template
        >
        <template v-else-if="l.kind === 'prompt'"
          ><span class="ps1">{{ profile.handle }}@portfolio</span>:<span class="ps2">~</span>$ {{ l.text }}</template
        >
        <template v-else-if="l.kind === 'progress'"
          >{{ l.text }} <span class="pbar">{{ barOf(l.pct) }}</span></template
        >
        <template v-else>{{ l.text }}</template>
      </div>
      <span v-if="!closing" class="cursor" />
    </div>
    <div class="sweep" aria-hidden="true" />
    <CrtScanlines :strength="0.22" flicker vignette />
  </section>
</template>

<style scoped>
.console {
  position: relative;
  z-index: 2;
  width: min(900px, 92vw);
  height: min(64vh, 580px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: rgb(var(--veil) / 0.93);
  box-shadow:
    0 0 0 3px var(--ink),
    inset 0 0 0 3px var(--green-hi),
    12px 12px 0 3px rgba(0, 0, 0, 0.5);
  animation: fade 0.25s ease-out both;
}

.console.closing {
  animation: fade 0.25s ease-in reverse both;
}

.bar {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.45rem 0.8rem;
  font-size: 0.6rem;
  color: var(--cream);
  background: linear-gradient(90deg, var(--green-lo), var(--green));
  border-bottom: 3px solid var(--ink);
}

.title {
  font-size: 0.75rem;
  color: var(--muted);
}

.visor {
  margin-left: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 44px;
  height: 22px;
  border-radius: 7px;
  background: var(--ink);
  box-shadow: 0 0 0 2px var(--beige);
}

.visor i {
  position: relative;
  width: 5px;
  height: 12px;
  border-radius: 3px;
  background: var(--orange);
  box-shadow: 0 0 6px var(--orange);
}

.visor.awake i {
  animation: wink 2.4s steps(1) infinite;
}

.visor.load {
  gap: 0;
}

.visor.load i {
  width: 12px;
  height: 12px;
  border: 2px solid var(--orange);
  border-top-color: transparent;
  border-radius: 50%;
  background: none;
  box-shadow: none;
  animation: spin 0.9s steps(8) infinite;
}

.visor.load i + i {
  display: none;
}

/* crossed-out eyes */
.visor.dead i {
  width: 12px;
  height: 3px;
  border-radius: 0;
  background: var(--gold);
  box-shadow: none;
  rotate: 45deg;
}

.visor.dead i::after {
  content: '';
  position: absolute;
  inset: 0;
  background: inherit;
  rotate: 90deg;
}

.log {
  flex: 1;
  overflow-y: auto;
  padding: 0.8rem 1rem;
  font-size: 0.78rem;
  line-height: 1.45;
  color: var(--log);
  text-shadow: 0 0 6px color-mix(in srgb, var(--lime) 35%, transparent);
  scrollbar-width: none;
}

.line {
  white-space: pre-wrap;
  animation: line-in 0.12s ease-out;
}

.ts {
  color: var(--log-dim);
}

.st {
  font-weight: 700;
}

.st.ok {
  color: var(--lime);
}

.st.job {
  color: #ff6b4a;
}

.ps1 {
  color: var(--orange);
  font-weight: 700;
}

.ps2 {
  color: var(--teal);
  font-weight: 700;
}

.line.error {
  color: #ff6b4a;
  font-weight: 700;
}

.line.banner {
  width: fit-content;
  margin: 0.25rem 0;
  padding: 0 0.6rem;
  color: var(--ink);
  background: var(--gold);
  font-weight: 700;
  text-shadow: none;
}

.line.progress {
  color: var(--gold);
}

.pbar {
  color: var(--lime);
}

.cursor {
  display: inline-block;
  width: 0.6em;
  height: 1.05em;
  vertical-align: text-bottom;
  background: var(--lime);
  box-shadow: 0 0 8px var(--lime);
  animation: blink 0.8s steps(1) infinite;
}

.sweep {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 18%;
  pointer-events: none;
  background: linear-gradient(to bottom, transparent, color-mix(in srgb, var(--lime) 6%, transparent), transparent);
  animation: sweep 3.2s linear infinite;
}

@keyframes fade {
  from {
    opacity: 0;
  }
}

@keyframes wink {
  92% {
    scale: 1 0.15;
  }
}

@keyframes spin {
  to {
    rotate: 360deg;
  }
}

@keyframes line-in {
  from {
    opacity: 0;
    filter: brightness(2.5);
  }
}

@keyframes sweep {
  from {
    transform: translateY(-111%);
  }

  to {
    transform: translateY(611%);
  }
}

@keyframes blink {
  50% {
    opacity: 0.25;
  }
}

@media (max-width: 720px) {
  .log {
    font-size: 0.62rem;
    padding: 0.6rem;
  }

  .ts,
  .title {
    display: none;
  }
}
</style>
