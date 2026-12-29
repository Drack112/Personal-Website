import { ref } from 'vue'

import { GITHUB_USER } from '@/data/profile'
import { getJson, HttpError } from '@/lib/http'

export interface GithubUser {
  login: string
  name: string | null
  avatar_url: string
  html_url: string
  bio: string | null
  location: string | null
  blog: string | null
  public_repos: number
  followers: number
  following: number
  created_at: string
}

export interface Repo {
  name: string
  description: string | null
  html_url: string
  homepage: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  size: number
  pushed_at: string
  created_at: string
  topics: string[]
  fork: boolean
  archived: boolean
}

const CACHE_KEY = 'lk.github.v1'
const TTL = 60 * 60 * 1000

const user = ref<GithubUser | null>(null)
const repos = ref<Repo[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
let pending: Promise<void> | null = null

async function github<T>(path: string, params?: Record<string, string>): Promise<T> {
  try {
    return await getJson<T>(`https://api.github.com${path}`, { params, headers: { Accept: 'application/vnd.github+json' } })
  } catch (e) {
    const status = e instanceof HttpError ? e.status : undefined
    throw new Error(status === 403 ? 'GitHub rate limit reached, try again later' : `GitHub ${status ?? 'unreachable'}`, { cause: e })
  }
}

interface Cache {
  at: number
  user: GithubUser
  repos: Repo[]
}

function readCache(): Cache | null {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null')
  } catch {
    return null
  }
}

async function load() {
  const cached = readCache()
  if (cached) {
    // an old copy still beats an empty memory card while GitHub answers, or if it does not
    user.value = cached.user
    repos.value = cached.repos
    if (Date.now() - cached.at < TTL) return
  }
  loading.value = !cached
  error.value = null
  try {
    const [u, r] = await Promise.all([
      github<GithubUser>(`/users/${GITHUB_USER}`),
      github<Repo[]>(`/users/${GITHUB_USER}/repos`, { per_page: '100', sort: 'pushed' }),
    ])
    user.value = u
    repos.value = r.filter((x) => !x.fork)
  } catch (e) {
    if (!cached) error.value = (e as Error).message
    return
  } finally {
    loading.value = false
  }
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), user: user.value, repos: repos.value }))
  } catch {
    // private mode or a full disk: just no cache
  }
}

export function useGithub() {
  if (!pending) pending = load()
  return { user, repos, loading, error, reload: () => (pending = load()) }
}
