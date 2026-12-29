export interface ApiError {
  error: number
  message: string
}
export interface Track {
  name: string
  artist: string
  album: string
  image: string // cover URL, '' when there is none
  url: string
  seconds: number // 0 when the player did not tell
  nowPlaying: boolean
  uts: number | null
}

export interface TopArtist {
  name: string
  playcount: number
  url: string
}

export interface RecentTracks {
  user: string
  tracks: Track[]
  total: number
}

export interface TopArtists {
  artists: TopArtist[]
}
export interface VideoMatch {
  id: string | null
  title?: string
  channel?: string
}
