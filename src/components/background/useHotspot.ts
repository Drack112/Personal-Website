import { useEventListener } from '@vueuse/core'

import { overlayOpen } from '@/composables/useUi'

export const BUSY = 'button, a, input, aside, header, footer, [role="dialog"], .mini'

/** The background sits behind the page, so clicks on it are matched by position. */
export function useHotspot(onClick: (e: MouseEvent) => void) {
  useEventListener(window, 'click', (e: MouseEvent) => {
    if (!overlayOpen.value && !(e.target as Element).closest?.(BUSY)) onClick(e)
  })
}
