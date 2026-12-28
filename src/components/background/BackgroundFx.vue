<script setup lang="ts">
import FloatingShapes from '@/components/background/FloatingShapes.vue'
import FloorGrid from '@/components/background/FloorGrid.vue'
import HorizonSprite from '@/components/background/HorizonSprite.vue'
import SceneRoom from '@/components/background/SceneRoom.vue'
import Starfield from '@/components/background/Starfield.vue'
import { theme } from '@/composables/useTheme'
import { themes } from '@/data/themes'

const props = withDefaults(defineProps<{ accent?: string; spotlight?: boolean }>(), { accent: 'var(--orange)' })
</script>

<template>
  <div class="bg-fx" :style="{ '--accent': props.accent }" aria-hidden="true">
    <!-- keyed: a reused room would keep the old walk clock under a new camera -->
    <SceneRoom v-if="themes[theme].scene" :key="theme" :scene="themes[theme].scene!" :lit="spotlight" />
    <template v-else>
      <div class="fog" />
      <HorizonSprite />
      <FloorGrid />
      <Starfield />
    </template>
    <FloatingShapes />
  </div>
</template>

<style scoped lang="css">
.bg-fx {
  --horizon: 72%;
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  contain: strict;
  background: linear-gradient(var(--night), var(--dusk) 55%, var(--deep));
}

.fog {
  position: absolute;
  inset: -10%;
  background:
    radial-gradient(circle 55vmax at 20% 30%, color-mix(in srgb, var(--green) 55%, transparent), transparent),
    radial-gradient(circle 60vmax at 80% 70%, color-mix(in srgb, var(--teal) 35%, transparent), transparent),
    radial-gradient(circle 50vmax at 50% 100%, color-mix(in srgb, var(--accent) 12%, transparent), transparent);
  animation: drift 80s ease-in-out infinite alternate;
}

@keyframes drift {
  to {
    transform: translate(6vw, -3vh);
  }
}
</style>
