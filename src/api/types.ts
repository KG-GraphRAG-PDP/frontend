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
  supporting_sparql?: string | null
  row_count: number
  rows: Record<string, string>[]
  error: string | null
  warning: string | null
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

export interface SparqlSelectResult {
  head: { vars: string[] }
  results: { bindings: Record<string, { type: string; value: string }>[] }
}

export type SparqlResult =
  | { form: 'SELECT'; data: SparqlSelectResult }
  | { form: 'ASK'; data: { boolean: boolean } }
  | { form: 'CONSTRUCT' | 'DESCRIBE'; data: unknown }

export interface EntitySummary {
  uri: string
  label: string | null
  types: string[]
}

export interface EntityPage {
  total: number
  limit: number
  offset: number
  items: EntitySummary[]
}

interface EntityLink {
  uri: string
  label: string | null
}

export interface EntityValue {
  type: 'uri' | 'literal' | 'bnode'
  value: string
  lang: string | null
  datatype: string | null
  label: string | null
}

export interface EntityDetail extends EntityLink {
  types: EntityLink[]
  inferred: boolean
  properties: { property: string; property_label: string | null; values: EntityValue[] }[]
  referenced_by: { property: string; property_label: string | null; subjects: EntityLink[] }[]
  referenced_by_truncated: boolean
}
