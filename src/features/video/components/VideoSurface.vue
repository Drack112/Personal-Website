<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

import { theater } from '../composables/useTheater'

const { item } = theater
const host = ref<HTMLElement>()
const fill = computed(() => item.value?.kind === 'youtube' && Boolean(item.value.fill))

onMounted(() => theater.attach(host.value!))
</script>

<template>
  <div class="surface">
    <div ref="host" class="host" :class="{ fill }" />
    <img v-if="item?.kind === 'image'" :key="item.key" :src="item.url" :alt="item.title" draggable="false" />
  </div>
</template>

<style scoped lang="css">
.surface,
.host,
.host :deep(iframe),
img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}

.host.fill {
  left: -16.667%;
  width: 133.333%;
}

img {
  object-fit: cover;
}
</style>
