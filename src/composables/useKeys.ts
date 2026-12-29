import { inject, onScopeDispose } from 'vue'

import { LAYER, topLayer, type Layer } from '@/composables/useUi'

/** answers true when the key was used */
type Handler = (e: KeyboardEvent) => boolean | void

interface Entry {
  handler: Handler
  layer?: Layer
}

const TEXT = 'textarea, select, [contenteditable], input:not([type="range"], [type="checkbox"], [type="radio"], [type="button"])'
const CONTROL = 'a[href], button, summary, [role="button"]'

const entries: Entry[] = []

/** keys the browser or the focused control already answers to */
function taken(e: KeyboardEvent) {
  if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return true
  if (!(e.target instanceof Element)) return false
  if (e.key === 'Enter' || e.key === ' ') return Boolean(e.target.closest(CONTROL))
  return e.key.startsWith('Arrow') && e.target.matches('input[type="range"]')
}

/** One listener for the whole site: only the window on top hears a key, newest handler first. */
function route(e: KeyboardEvent) {
  if (taken(e)) return
  const top = topLayer()
  // a window reads its own text field; the page never steals what is being typed
  if (!top && e.target instanceof Element && e.target.closest(`${TEXT}, [data-own-keys]`)) return
  const heard = entries.filter((entry) => entry.layer === top).reverse()
  if (heard.some((entry) => entry.handler(e))) e.preventDefault()
}

/** Without a layer, the keys belong to the window the component is in, or to the page. */
export function useKeys(handler: Handler, layer = inject(LAYER, undefined)) {
  const entry = { handler, layer }
  if (!entries.length) window.addEventListener('keydown', route, { capture: true })
  entries.push(entry)
  onScopeDispose(() => {
    entries.splice(entries.indexOf(entry), 1)
    if (!entries.length) window.removeEventListener('keydown', route, { capture: true })
  })
}
