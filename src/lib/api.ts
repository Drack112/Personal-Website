import type { ApiError } from '../../shared/api'
import { getJson, HttpError } from './http'

export async function api<T>(path: string, params?: Record<string, string>): Promise<T> {
  try {
    return await getJson<T>(`/api/${path}`, { params })
  } catch (e) {
    const message = e instanceof HttpError ? (e.body as ApiError | null)?.message : undefined
    throw new Error(message ?? (e instanceof Error ? e.message : 'API error'), { cause: e })
  }
}
