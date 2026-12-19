import type { ApiErrorBody, QueryRequest, QueryResponse, SparqlJsonResult } from './types'

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000').replace(
  /\/+$/,
  '',
)

export const QUERY_MIN_CHARS = 3
export const QUERY_MAX_CHARS = 1000

export type ApiErrorKind =
  | 'validation' // 422
  | 'unavailable' // 503: pipeline belum siap (biasanya GEMINI__API_KEY kosong)
  | 'upstream' // 502/504: Gemini atau GraphDB gagal
  | 'not_found' // 404: endpoint belum ada
  | 'network' // backend tidak bisa dihubungi
  | 'unknown'

export class ApiError extends Error {
  readonly status: number
  readonly kind: ApiErrorKind
  readonly requestId?: string
  readonly errorName?: string

  constructor(
    message: string,
    opts: { status: number; kind: ApiErrorKind; requestId?: string; errorName?: string },
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = opts.status
    this.kind = opts.kind
    this.requestId = opts.requestId
    this.errorName = opts.errorName
  }
}

function kindForStatus(status: number): ApiErrorKind {
  if (status === 422) return 'validation'
  if (status === 503) return 'unavailable'
  if (status === 404) return 'not_found'
  if (status === 502 || status === 504) return 'upstream'
  return 'unknown'
}

async function toApiError(response: Response): Promise<ApiError> {
  const status = response.status
  let message = `Permintaan gagal (HTTP ${status}).`
  let requestId = response.headers.get('x-request-id') ?? undefined
  let errorName: string | undefined
  try {
    const body: unknown = await response.json()
    if (body && typeof body === 'object') {
      const b = body as Partial<Omit<ApiErrorBody, 'detail'>> & { detail?: unknown }
      if (typeof b.detail === 'string') message = b.detail
      else if (Array.isArray(b.detail)) {
        const first = b.detail[0] as { msg?: unknown } | undefined
        if (first?.msg) message = String(first.msg)
      }
      if (typeof b.request_id === 'string') requestId = b.request_id
      if (typeof b.error === 'string') errorName = b.error
    }
  } catch {
    // body bukan JSON: pakai pesan default
  }
  return new ApiError(message, { status, kind: kindForStatus(status), requestId, errorName })
}

async function postJson<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal,
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err
    throw new ApiError(`Tidak bisa menghubungi backend di ${API_BASE_URL}.`, {
      status: 0,
      kind: 'network',
    })
  }
  if (!response.ok) throw await toApiError(response)
  return (await response.json()) as T
}

/** POST /api/v1/query — jawab pertanyaan dengan pipeline GraphRAG. */
export function askQuestion(query: string, signal?: AbortSignal): Promise<QueryResponse> {
  const body: QueryRequest = { query: query.trim(), include_rows: true }
  return postJson<QueryResponse>('/api/v1/query', body, signal)
}

/** POST /api/v1/sparql — query SPARQL mentah (read-only). Endpoint ini masih direncanakan. */
export function runSparql(query: string, signal?: AbortSignal): Promise<SparqlJsonResult> {
  return postJson<SparqlJsonResult>('/api/v1/sparql', { query }, signal)
}

export function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError'
}
