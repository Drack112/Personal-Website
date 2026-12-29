# drack · portfolio

Retro console portfolio (Vue 3 + Vite): memory-card projects, a pixel-art CRT
TV for YouTube and a walkman for ListenBrainz, watched over by Luckyuro.

```sh
pnpm install
pnpm dev               # the app, using the deployed /api
pnpm dlx vercel dev    # the app and the api/ functions together, to work on the API
pnpm build             # type-check and build
pnpm lint              # ESLint (lint:fix to repair)
pnpm format            # Prettier
```

## API

ListenBrainz and the YouTube search go through this project's own serverless
functions in `api/` (TypeScript), so the API keys stay on the server and the
answers are cached on Vercel's CDN. The response types live in
`shared/api.ts` and are used by both the functions and the composables
(`useListens`, `useRequests`, through `src/lib/api.ts`).

| Endpoint | File | Returns | CDN cache |
| --- | --- | --- | --- |
| `GET /api/listens/recent` | `api/listens/[view].ts` | `RecentTracks` | 10 s |
| `GET /api/listens/top-artists` | `api/listens/[view].ts` | `TopArtists` | 10 min |
| `GET /api/youtube?q=` | `api/youtube.ts` | `VideoMatch` | 1 week |

Errors come back as `ApiError` (`{ error, message }`) with the same HTTP
status.

In development, `pnpm dev` forwards `/api` to the deployed site (set
`API_PROXY` to point it elsewhere), so no keys are needed. To change the
functions themselves, use `pnpm dlx vercel dev`: it runs Vite and `api/` together
with the same routing as production, reading the keys from `.env`.

## Environment variables

Set them in Vercel → Project → Settings → Environment Variables. Locally,
only `pnpm dlx vercel dev` needs them (in `.env`).

| Variable | Use |
| --- | --- |
| `LISTENBRAINZ_USER` | whose listens to show, for `/api/listens/*`; reading needs no key |
| `YOUTUBE_API_KEY` | YouTube Data API v3 key, for `/api/youtube` |
| `VITE_SITE_URL` | public address for the link-preview tags (default: the Vercel production domain) |
| `API_PROXY` | `pnpm dev` only: where `/api` goes (default: the production site) |

Only `VITE_*` values end up in the browser bundle, so the keys never use that
prefix. Without `LISTENBRAINZ_USER` the walkman shows "tape deck offline"; without
`YOUTUBE_API_KEY` FULL SONG ON THE TV falls back to a YouTube search tab. The
30-second previews (iTunes) need nothing.

## Code layout

- `src/features/<area>`: one folder per screen or window. Shared code
  (`components`, `composables`, `data`, `lib`) never imports from a feature.
- Keys: `useKeys()` is the only `keydown` listener. A window calls
  `useOverlay()`, and only the one on top hears the keyboard.
- `tools/art`: Python (Pillow) scripts that draw the theme sprites. They read
  the third-party packs from `assets-src/`, which is not in the repository.

## Deploy on Vercel

`vercel.json` sets the Vite build and
sends every route (`/music`, `/video/...`) to `index.html`, except `/api/*`,
which the functions answer.

1. **New Project** on Vercel → import the repository (the preset is
   detected as Vite).
2. Add the environment variables above.
3. Deploy (every push to `master` deploys production).

The share image (`public/og-image.png`) and the home-screen icon
(`public/apple-touch-icon.png`) are static files.
