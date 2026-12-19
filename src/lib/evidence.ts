import type { QueryResponse, Reference } from '../api/types'
import { displayValue, isIri } from './legal'

/** Cari teks pendukung untuk satu referensi dari baris GraphDB yang memuat IRI-nya. */
export function referenceSnippet(response: QueryResponse, ref: Reference): string | null {
  const source = response.sources.find((s) => s.name === ref.source)
  const row = source?.rows.find((r) => Object.values(r).includes(ref.uri))
  if (!row) return null
  const literals = Object.values(row).filter((v) => !isIri(v) && v !== ref.label)
  if (literals.length === 0) return null
  return literals.reduce((a, b) => (b.length > a.length ? b : a))
}

export function rowColumns(rows: Record<string, string>[]): string[] {
  const cols: string[] = []
  for (const row of rows) for (const key of Object.keys(row)) if (!cols.includes(key)) cols.push(key)
  return cols
}

export type NodeKind = 'provision' | 'norm' | 'concept'

export interface GraphNode {
  id: string
  label: string
  kind: NodeKind
  x: number
  y: number
}

export interface GraphEdge {
  from: string
  to: string
  label: string
}

function kindOf(iri: string): NodeKind {
  if (iri.includes('/norma/')) return 'norm'
  if (/\/(pasal|bab|penjelasan)\//.test(iri)) return 'provision'
  return 'concept'
}

/** Graf sederhana dari baris hasil: IRI = node, IRI berurutan dalam satu baris = edge. */
export function buildGraph(
  rows: Record<string, string>[],
  width: number,
  height: number,
  maxNodes = 30,
): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const ids: string[] = []
  const edges: GraphEdge[] = []
  const seen = new Set<string>()
  for (const row of rows) {
    const entries = Object.entries(row).filter(([, v]) => isIri(v))
    for (const [, v] of entries) if (!ids.includes(v) && ids.length < maxNodes) ids.push(v)
    for (let i = 1; i < entries.length; i += 1) {
      const [, from] = entries[i - 1]
      const [key, to] = entries[i]
      const k = `${from}|${to}`
      if (from !== to && ids.includes(from) && ids.includes(to) && !seen.has(k)) {
        seen.add(k)
        edges.push({ from, to, label: key })
      }
    }
  }
  const cx = width / 2
  const cy = height / 2
  const r = Math.min(width, height) / 2 - 56
  const nodes = ids.map((id, i) => {
    const angle = (i / Math.max(ids.length, 1)) * Math.PI * 2 - Math.PI / 2
    return {
      id,
      label: displayValue(id),
      kind: kindOf(id),
      x: ids.length === 1 ? cx : cx + r * Math.cos(angle),
      y: ids.length === 1 ? cy : cy + r * Math.sin(angle),
    }
  })
  return { nodes, edges }
}
