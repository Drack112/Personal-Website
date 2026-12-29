import { computed, ref } from 'vue'

import { songKey, type Song } from '@/composables/usePreview'
import { addRequest } from '@/composables/useRequests'
import { theater } from '@/features/video/composables/useTheater'
import { requestsCategory } from '@/features/video/composables/useVideoCatalog'

// outlives the music screen, as the mini player does
const tape = ref<{ song: string; id: string } | null>(null)

/** the song the walkman put on the mini player, when there was no preview of it */
const song = computed(() => (tape.value && theater.item.value?.key === tape.value.id ? tape.value.song : null))

function open(s: Song, id: string) {
  addRequest({ id, name: s.name, artist: s.artist })
  const shelf = requestsCategory()
  tape.value = { song: songKey(s), id }
  theater.open(shelf, shelf.items[0]!.screen)
}

function close() {
  if (song.value) theater.close()
}

export const songVideo = {
  song,
  playing: theater.playing,
  time: theater.playTime,
  duration: theater.duration,
  toggle: theater.toggle,
  open,
  close,
}
