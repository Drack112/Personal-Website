/// <reference types="node" />
import type { VercelRequest, VercelResponse } from '../shared/vercel.js'
import type { ApiError, VideoMatch } from '../shared/api.js'

const SEARCH = 'https://www.googleapis.com/youtube/v3/search'

interface SearchResponse {
  error?: { message?: string }
  items?: {
    id: { videoId: string }
    snippet: { title: string; channelTitle: string }
  }[]
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const key = process.env.YOUTUBE_API_KEY
  if (!key)
    return res.status(503).json({
      error: 503,
      message: 'YOUTUBE_API_KEY is not set',
    } satisfies ApiError)

  const raw = req.query.q
  const q = String((Array.isArray(raw) ? raw[0] : raw) ?? '')
    .trim()
    .slice(0, 200)
  if (!q)
    return res.status(400).json({
      error: 400,
      message: 'q is required',
    } satisfies ApiError)

  try {
    const params = new URLSearchParams({
      part: 'snippet',
      type: 'video',
      videoEmbeddable: 'true',
      maxResults: '1',
      q,
      key,
    })
    const answer = await fetch(`${SEARCH}?${params}`, {
      signal: AbortSignal.timeout(5000),
    })
    const data = (await answer.json().catch(() => ({}))) as SearchResponse
    if (!answer.ok)
      return res.status(answer.status).json({
        error: answer.status,
        message: data.error?.message || 'YouTube error',
      } satisfies ApiError)
    const hit = data.items?.[0]
    res.setHeader('Vercel-CDN-Cache-Control', 'max-age=604800')
    return res.status(200).json(
      (hit
        ? {
            id: hit.id.videoId,
            title: hit.snippet.title,
            channel: hit.snippet.channelTitle,
          }
        : { id: null }) satisfies VideoMatch,
    )
  } catch (e) {
    return res.status(502).json({
      error: 502,
      message: e instanceof Error ? e.message : 'YouTube error',
    } satisfies ApiError)
  }
}
