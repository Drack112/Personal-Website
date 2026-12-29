// the part of Vercel's function helpers that api/ uses, without installing its whole builder for two types
export interface VercelRequest {
  query: Partial<Record<string, string | string[]>>
}

export interface VercelResponse {
  status(code: number): VercelResponse
  json(body: unknown): VercelResponse
  setHeader(name: string, value: string): VercelResponse
}
