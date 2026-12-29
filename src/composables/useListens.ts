import { computed, ref } from 'vue'

import { api } from '@/lib/api'

import type { RecentTracks, TopArtist, TopArtists, Track } from '../../shared/api'

export type { Track }

const tracks = ref<Track[]>([])
const topArtists = ref<TopArtist[]>([])
const total = ref<number | null>(null)
const user = ref('')
const position = ref({ elapsed: 0, length: 0, at: Date.now() })
const status = ref<'idle' | 'loading' | 'ready' | 'offline'>('idle')

let lastTop = 0
let timer: number | undefined
let users = 0

function estimatePosition(list: Track[]) {
  const [now, prev] = list
  if (!now) return { elapsed: 0, length: 0 }
  const length = now.seconds
  if (!now.nowPlaying) return { elapsed: length, length }

  // it most likely began when the one before it ended
  let elapsed = 0
  if (prev?.uts && prev.seconds) {
    const guess = Date.now() / 1000 - (prev.uts + prev.seconds)
    if (guess >= 0 && guess <= (length || 600) + 30) elapsed = guess
  }

  if (length) elapsed = Math.min(elapsed, length)
  return { elapsed: Math.floor(elapsed), length }
}

async function refresh() {
  if (status.value === 'idle') status.value = 'loading'

  try {
    const recent = await api<RecentTracks>('listens/recent')
    const list = recent.tracks

    const changed = list[0]?.name !== tracks.value[0]?.name || list[0]?.nowPlaying !== tracks.value[0]?.nowPlaying

    tracks.value = list
    total.value = recent.total
    user.value = recent.user

    if (changed) position.value = { ...estimatePosition(list), at: Date.now() }

    if (Date.now() - lastTop > 10 * 60 * 1000) {
      topArtists.value = (await api<TopArtists>('listens/top-artists')).artists
      lastTop = Date.now()
    }
    status.value = 'ready'
  } catch {
    status.value = 'offline'
  }
}

export function useListens() {
  return {
    tracks,
    topArtists,
    total,
    user,
    page: computed(() => (user.value ? `https://listenbrainz.org/user/${encodeURIComponent(user.value)}/` : 'https://listenbrainz.org')),
    position,
    status,
    current: computed(() => tracks.value[0] ?? null),
    refresh,
    start() {
      users++
      if (users === 1) {
        void refresh()
        timer = window.setInterval(refresh, 30_000)
      }
    },
    stop() {
      users = Math.max(0, users - 1)
      if (!users) window.clearInterval(timer)
    },
  }
}
