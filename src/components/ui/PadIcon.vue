<script setup lang="ts">
import { computed } from 'vue'

import { theme } from '@/composables/useTheme'
import { themes, type PadButton } from '@/data/themes'

const props = defineProps<{ button: PadButton }>()

const image = computed(() => themes[theme.value].pad?.[props.button])
</script>

<template>
  <img v-if="image" class="pad" :src="image" alt="" />
  <template v-else>{{ button }}</template>
</template>

<style scoped>
.pad {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
