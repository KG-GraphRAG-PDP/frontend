/** Bentuk data dari backend (lihat backend/app/api/schemas.py). */

export type Intent =
  | 'norm_lookup'
  | 'definition'
  | 'sanction'
  | 'provision_text'
  | 'data_category'
  | 'document_metadata'
  | 'mixed'
  | 'out_of_scope'

export type Language = 'id' | 'en'

export interface QueryRequest {
  query: string
  include_rows?: boolean
}

export interface Reference {
  /** Id sitasi di teks jawaban, mis. "G1". */
  ref_id: string
  source: string
  /** IRI ketentuan, mis. https://example.org/uu/data/2022/27/pasal/51/ayat/1 */
  uri: string
  label: string | null
}

export interface SourceResult {
  name: string
  sparql: string | null
  row_count: number
  rows: Record<string, string>[]
  error: string | null
  elapsed_ms: number
}

export interface QueryResponse {
  answer: string
  intent: Intent
  language: Language
  references: Reference[]
  sources: SourceResult[]
  model: string
  elapsed_ms: number
}

/** Body error dari error handler backend (502/503/504). */
export interface ApiErrorBody {
  error: string
  detail: string
  request_id: string
}

/** Hasil SPARQL 1.1 JSON (untuk POST /api/v1/sparql yang masih direncanakan). */
export interface SparqlJsonResult {
  head: { vars: string[] }
  results: { bindings: Record<string, { type: string; value: string }>[] }
}
