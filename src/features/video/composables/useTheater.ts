import { computed, ref, shallowRef, watch } from 'vue'

import { usePreview } from '@/composables/usePreview'
import { embedUrl } from '@/data/tokusato'

import type { Category, ScreenItem } from '../types'

const YT_ENDED = 0
const YT_PLAYING = 1
const YT_CUED = 5
const HELLO_MS = 500
const MAX_HELLOS = 20

interface PlayerMessage {
  event?: string
  info?: { currentTime?: number; duration?: number; playerState?: number; videoData?: { video_id?: string } } | number
}

type MovableHost = HTMLElement & { moveBefore?: (node: Node, child: Node | null) => void }

// one player for the whole site: the TV and the mini player only lend it a place
const category = shallowRef<Category>()
const key = ref('')
const playing = ref(false)
const playTime = ref<number | null>(null)
const duration = ref(0)
const atTv = ref(false)

const index = computed(() => category.value?.items.findIndex((i) => i.screen.key === key.value) ?? -1)
const item = computed(() => category.value?.items[index.value]?.screen)
const on = computed(() => Boolean(item.value))

let host: MovableHost | undefined
let frame: HTMLIFrameElement | undefined
let helloTimer = 0

const srcOf = (it: Extract<ScreenItem, { kind: 'youtube' }>, autoplay = true, start = 0) =>
  `${embedUrl({ id: it.id, ep: it.ep, title: it.title }, it.playlistId, autoplay)}` +
  `&enablejsapi=1&origin=${encodeURIComponent(location.origin)}${start ? `&start=${start}` : ''}`

const send = (msg: object) => frame?.contentWindow?.postMessage(JSON.stringify(msg), '*')
const command = (func: string) => send({ event: 'command', func, args: [] })

function greet() {
  window.clearInterval(helloTimer)
  let tries = 0
  const hello = () => {
    send({ event: 'listening', id: key.value, channel: 'widget' })
    if (++tries > MAX_HELLOS) window.clearInterval(helloTimer)
  }
  hello()
  helloTimer = window.setInterval(hello, HELLO_MS)
}

function drop() {
  window.clearInterval(helloTimer)
  frame?.remove()
  frame = undefined
  playing.value = false
  playTime.value = null
  duration.value = 0
}

function load() {
  drop()
  const it = item.value
  if (it?.kind !== 'youtube' || !host) return
  frame = document.createElement('iframe')
  frame.title = it.title
  frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
  frame.allowFullscreen = true
  frame.referrerPolicy = 'strict-origin-when-cross-origin'
  frame.src = srcOf(it)
  frame.addEventListener('load', greet)
  host.append(frame)
}

function attach(el: HTMLElement) {
  host = el
  if (!frame) return load()
  if (frame.parentElement === el) return
  if (host.moveBefore && frame.isConnected) {
    host.moveBefore(frame, null)
    return
  }
  // a plain move reloads the iframe, so pick up from the same second
  if (item.value?.kind === 'youtube') frame.src = srcOf(item.value, playing.value, Math.floor(playTime.value ?? 0))
  host.append(frame)
}

function open(cat: Category, next: ScreenItem) {
  const same = key.value === next.key
  category.value = cat
  key.value = next.key
  if (!same) load()
}

function close() {
  key.value = ''
  drop()
}

function step(delta: number) {
  const items = category.value?.items
  if (items) open(category.value!, items[(index.value + delta + items.length) % items.length]!.screen)
}

const toggle = () => command(playing.value ? 'pauseVideo' : 'playVideo')

window.addEventListener('message', (e: MessageEvent) => {
  if (!frame || e.source !== frame.contentWindow || typeof e.data !== 'string') return
  let msg: PlayerMessage
  try {
    msg = JSON.parse(e.data)
  } catch {
    return
  }
  window.clearInterval(helloTimer)
  const info = msg.info
  if (msg.event !== 'infoDelivery' && msg.event !== 'initialDelivery') return
  if (typeof info !== 'object' || !info) return
  if (info.playerState !== undefined) playing.value = info.playerState === YT_PLAYING
  if (info.duration) duration.value = info.duration
  if (info.currentTime !== undefined && (info.currentTime > 0 || playing.value)) playTime.value = info.currentTime
  if (info.playerState === YT_ENDED || info.playerState === YT_CUED) playTime.value = null
  // the playlist moved on by itself
  const id = info.videoData?.video_id
  if (id && id !== key.value && category.value?.items.some((i) => i.screen.key === id)) key.value = id
})

const preview = usePreview()
watch(playing, (v) => v && preview.pause())
watch(preview.status, (v) => v === 'playing' && playing.value && command('pauseVideo'))

export const theater = { category, item, index, on, playing, playTime, duration, atTv, attach, open, close, step, toggle }
