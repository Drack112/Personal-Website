import { ref, toValue, type MaybeRefOrGetter } from 'vue'

import { useKeys } from '@/composables/useKeys'
import { sfx } from '@/composables/useSound'

interface Options {
  count: MaybeRefOrGetter<number>
  columns?: MaybeRefOrGetter<number>
  onSelect?: (index: number) => void
  onBack?: () => void
  enabled?: () => boolean
}

export function useMenuNav(opts: Options) {
  const index = ref(0)

  function move(delta: number) {
    const n = toValue(opts.count)
    if (!n) return
    const next = Math.min(n - 1, Math.max(0, index.value + delta))
    if (next !== index.value) {
      index.value = next
      sfx.move()
    }
  }

  /** the arrows take over from whatever had the focus, so Enter opens the selected item */
  function steer(delta: number) {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    move(delta)
  }

  useKeys((e) => {
    if (opts.enabled && !opts.enabled()) return
    const cols = toValue(opts.columns ?? 1)
    switch (e.key) {
      case 'ArrowDown':
      case 's':
        steer(cols)
        break
      case 'ArrowUp':
      case 'w':
        steer(-cols)
        break
      case 'ArrowRight':
      case 'd':
        if (cols > 1) steer(1)
        else return
        break
      case 'ArrowLeft':
      case 'a':
        if (cols > 1) steer(-1)
        else return
        break
      case 'Enter':
      case ' ':
        sfx.select()
        opts.onSelect?.(index.value)
        break
      case 'Escape':
      case 'Backspace':
        if (!opts.onBack) return
        sfx.back()
        opts.onBack()
        break
      default:
        return
    }
    return true
  })

  return {
    index,
    hover(i: number) {
      if (i !== index.value) {
        index.value = i
        sfx.move()
      }
    },
  }
}
