/// <reference types="node" />
import type { ApiError, RecentTracks, TopArtists, Track } from '../../shared/api.js'
import type { VercelRequest, VercelResponse } from '../../shared/vercel.js'

const API = 'https://api.listenbrainz.org/1'
const WEEK_S = 7 * 24 * 60 * 60
const TOP = 6

interface Listen {
  listened_at?: number
  track_metadata: {
    track_name: string
    artist_name: string
    release_name?: string | null
    additional_info?: { duration_ms?: number | string; duration?: number | string; origin_url?: string; recording_mbid?: string }
    mbid_mapping?: {
      recording_mbid?: string
      caa_id?: number | null
      caa_release_mbid?: string | null
      artists?: { artist_credit_name: string; artist_mbid: string }[]
    } | null
  }
}

interface Listens {
  payload: { count: number; listens: Listen[] }
}

class ListenBrainzError extends Error {
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function get<T>(path: string): Promise<T> {
  const answer = await fetch(API + path, { signal: AbortSignal.timeout(5000) })
  const data = (await answer.json().catch(() => null)) as (T & { error?: string }) | null
  if (!answer.ok || !data) throw new ListenBrainzError(data?.error || 'ListenBrainz error', answer.status === 404 ? 404 : 502)
  return data
}

const webUrl = (url?: string) => (url && /^https?:\/\//i.test(url) ? url : undefined)

function toTrack({ listened_at, track_metadata: t }: Listen, user: string, nowPlaying = false): Track {
  const { additional_info: info, mbid_mapping: known } = t
  const recording = known?.recording_mbid || info?.recording_mbid
  return {
    name: t.track_name,
    artist: t.artist_name,
    album: t.release_name || '',
    image:
      known?.caa_id && known.caa_release_mbid
        ? `https://coverartarchive.org/release/${known.caa_release_mbid}/${known.caa_id}-250.jpg`
        : '',
    url:
      webUrl(info?.origin_url) ||
      (recording ? `https://musicbrainz.org/recording/${recording}` : `https://listenbrainz.org/user/${encodeURIComponent(user)}/`),
    seconds: Math.round(Number(info?.duration_ms) / 1000 || Number(info?.duration) || 0),
    nowPlaying,
    uts: nowPlaying ? null : (listened_at ?? null),
  }
}

// counted here because their weekly statistics take days to include a new account
function topArtists(listens: Listen[]): TopArtists {
  const plays = new Map<string, TopArtists['artists'][number]>()
  for (const { track_metadata: t } of listens) {
    const main = t.mbid_mapping?.artists?.[0]
    const name = main?.artist_credit_name || t.artist_name
    const artist = plays.get(name.toLowerCase()) ?? {
      name,
      playcount: 0,
      url: main
        ? `https://listenbrainz.org/artist/${main.artist_mbid}/`
        : `https://musicbrainz.org/search?type=artist&query=${encodeURIComponent(name)}`,
    }
    artist.playcount++
    plays.set(name.toLowerCase(), artist)
  }
  return { artists: [...plays.values()].sort((a, b) => b.playcount - a.playcount).slice(0, TOP) }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const user = process.env.LISTENBRAINZ_USER?.trim()
  if (!user) return res.status(503).json({ error: 503, message: 'LISTENBRAINZ_USER is not set' } satisfies ApiError)
  const home = `/user/${encodeURIComponent(user)}`

  const { view } = req.query
  try {
    if (view === 'recent') {
      const [now, past, total] = await Promise.all([
        get<Listens>(`${home}/playing-now`),
        get<Listens>(`${home}/listens?count=10`),
        get<{ payload: { count: number } }>(`${home}/listen-count`),
      ])
      res.setHeader('Vercel-CDN-Cache-Control', 'max-age=10')
      return res.status(200).json({
        user,
        tracks: [...now.payload.listens.map((l) => toTrack(l, user, true)), ...past.payload.listens.map((l) => toTrack(l, user))],
        total: total.payload.count,
      } satisfies RecentTracks)
    }

    if (view === 'top-artists') {
      const since = Math.floor(Date.now() / 1000) - WEEK_S
      const week = await get<Listens>(`${home}/listens?count=1000&min_ts=${since}`)
      res.setHeader('Vercel-CDN-Cache-Control', 'max-age=600')
      return res.status(200).json(topArtists(week.payload.listens))
    }

    return res.status(404).json({ error: 404, message: `unknown view "${view}"` } satisfies ApiError)
  } catch (e) {
    const status = e instanceof ListenBrainzError ? e.status : 502
    return res.status(status).json({ error: status, message: e instanceof Error ? e.message : 'ListenBrainz error' } satisfies ApiError)
  }
}
