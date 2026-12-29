import { computed, onScopeDispose, provide, ref, shallowReactive, watch, type InjectionKey } from 'vue'

export type Layer = symbol
/** lets what is inside a window find the layer it belongs to */
export const LAYER: InjectionKey<Layer> = Symbol('layer')

/** open windows, the one on top last */
const layers = shallowReactive<Layer[]>([])

export const topLayer = () => layers[layers.length - 1]
export const overlayOpen = computed(() => layers.length > 0)
/** main menu option under the cursor; the character of the scene turns to it */
export const menuPick = ref(0)

function remove(layer: Layer) {
  const i = layers.indexOf(layer)
  if (i >= 0) layers.splice(i, 1)
}

/** While `isOpen`, this window owns the keyboard, unless another one opens over it. */
export function useOverlay(isOpen: () => boolean): Layer {
  const layer: Layer = Symbol('window')
  watch(
    isOpen,
    (open) => {
      if (open) layers.push(layer)
      else remove(layer)
      // Enter must not press again the button that opened it, nor a closing field swallow keys
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    },
    { flush: 'sync' },
  )
  onScopeDispose(() => remove(layer))
  provide(LAYER, layer)
  return layer
}
