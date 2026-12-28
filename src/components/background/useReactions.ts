import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { useEventListener, useIdle } from '@vueuse/core'

import { settings } from '@/composables/useSettings'
import { menuPick, overlayOpen } from '@/composables/useUi'
import type { Pose, Scene } from '@/data/vampireHall'

interface Reaction {
  id: number
  kind: 'look' | 'click' | 'rest'
  pose: Pose
  flip?: boolean
}

const LOOK_MS = 1800
const SLEEP_AFTER_MS = 40_000
const HURRY = 2.2
const HURRY_MS = 1200
const BUSY = 'button, a, input, aside, header, footer, [role="dialog"], .mini'

/** Pauses the routine while the character answers the visitor. Only works while the scene is `awake`. */
export function useReactions(room: Ref<HTMLElement | undefined>, walker: () => Scene['walker'], awake: () => boolean) {
  const now = ref<Reaction | null>(null)
  const { idle } = useIdle(SLEEP_AFTER_MS)
  let count = 0
  let lookTimer = 0
  let hurryTimer = 0
  let sleepTimer = 0

  const clocks = () => (room.value?.getAnimations({ subtree: true }) ?? []).filter((a) => (a as CSSAnimation).animationName?.startsWith('room-'))

  function act() {
    const { acts } = walker()
    const lap = acts.reduce((sum, a) => sum + a.lasts, 0)
    let left = (Number(clocks()[0]?.currentTime ?? 0) / 1000) % lap
    return acts.find((a) => (left -= a.lasts) < 0) ?? acts[0]!
  }

  function react(kind: Reaction['kind'], pose: Pose, flip = act().flip) {
    if (!awake() || !settings.motion.value || act().air) return false
    now.value = { id: ++count, kind, pose, flip }
    return true
  }

  function done() {
    if (now.value?.kind === 'click') now.value = null
  }

  watch(menuPick, () => {
    if (now.value?.kind === 'click') return
    window.clearTimeout(lookTimer)
    // the menu is on the left; keep the same reaction while the visitor browses
    if (now.value?.kind !== 'look' && !react('look', walker().look, true)) return
    lookTimer = window.setTimeout(() => {
      if (now.value?.kind === 'look') now.value = null
    }, LOOK_MS)
  })

  function trySleep() {
    window.clearTimeout(sleepTimer)
    if (!idle.value) return
    if (now.value || !react('rest', walker().rest)) sleepTimer = window.setTimeout(trySleep, 600)
  }

  watch(idle, (still) => {
    if (still) trySleep()
    else if (now.value?.kind === 'rest') now.value = null
  })

  watch(awake, (on) => {
    if (!on) now.value = null
    else trySleep()
  })

  /** the background sits behind the page, so clicks are matched by position */
  function touches(e: MouseEvent) {
    if (!awake() || !settings.motion.value || overlayOpen.value || (e.target as Element).closest?.(BUSY)) return false
    const r = room.value?.getBoundingClientRect()
    if (!r) return false
    const px = r.width / 480
    const { x, feet, look } = walker()
    const [dx, dy] = [(e.clientX - r.left) / px - x, feet - (e.clientY - r.top) / px]
    return Math.abs(dx) < 28 && dy > 0 && dy < look.h + 10
  }

  function hurry() {
    clocks().forEach((a) => a.updatePlaybackRate(HURRY))
    window.clearTimeout(hurryTimer)
    hurryTimer = window.setTimeout(() => clocks().forEach((a) => a.updatePlaybackRate(1)), HURRY_MS)
  }

  useEventListener(window, 'click', (e: MouseEvent) => {
    if (now.value?.kind === 'click' || !touches(e)) return
    const { clicked } = walker()
    if (!react('click', clicked[count % clicked.length]!)) hurry()
  })

  let pointed = false
  function point(on: boolean) {
    if (on === pointed) return
    pointed = on
    document.documentElement.style.cursor = document.body.style.cursor = on ? 'var(--cursor-hand)' : ''
  }
  useEventListener(window, 'pointermove', (e: PointerEvent) => point(touches(e)), { passive: true })

  onBeforeUnmount(() => {
    point(false)
    ;[lookTimer, hurryTimer, sleepTimer].forEach((t) => window.clearTimeout(t))
  })

  return { now, done }
}
