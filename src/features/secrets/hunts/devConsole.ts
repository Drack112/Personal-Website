import { watch } from 'vue'

import { reveal } from '@/composables/useSecrets'
import { theme } from '@/composables/useTheme'

const STYLE = 'color:#fdde14;background:#06060a;padding:4px 8px;font-weight:bold'

type Reboot = Window & { reboot?: () => string }

/** a dead unit waits in the browser's own console */
export function listenToConsole() {
  const w = window as Reboot
  watch(
    theme,
    (name) => {
      delete w.reboot
      if (name !== 'drones') return
      console.log('%cwdOS_606 // unit offline. awaiting reboot()', STYLE)
      w.reboot = () => {
        reveal('drones-system')
        return 'hello :]'
      }
    },
    { immediate: true },
  )
}
