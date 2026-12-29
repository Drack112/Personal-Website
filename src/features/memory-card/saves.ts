import type { Repo } from '@/composables/useGithub'
import type { Experience } from '@/data/profile'
import type { Secret } from '@/data/secrets'

export type Slot = 'github' | 'career' | 'secrets'

export const SLOTS: Slot[] = ['github', 'career', 'secrets']

export type Media = 'cart' | 'disc' | 'tape' | 'floppy'

export interface Save {
  id: string
  label: string
  glyph: string
  color: string
  badge?: string
  media?: Media
  date: string
  size: string
  repo?: Repo
  job?: Experience
  secret?: Secret
  /** a secret nobody found yet */
  locked?: boolean
}

// '2024-07' alone would be read as UTC and fall in the month before
const day = (value: string) => new Date(/^\d{4}-\d{2}$/.test(value) ? `${value}-01T00:00` : value)

export const ym = (value: string) => day(value).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

export function stamp(value: string) {
  const d = day(value)
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('/')
}

export function months(start: string, end: string | null) {
  const from = day(start)
  const to = end ? day(end) : new Date()
  const total = (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth() + 1
  const years = Math.floor(total / 12)
  const remaining = total % 12

  return [years && `${years} yr${years > 1 ? 's' : ''}`, remaining && `${remaining} mo${remaining > 1 ? 's' : ''}`]
    .filter(Boolean)
    .join(' ')
}

export const kb = (size: number) => (size >= 1024 ? `${(size / 1024).toFixed(1)} MB` : `${size} KB`)
