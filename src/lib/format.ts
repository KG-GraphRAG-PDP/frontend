import type { QueryResponse } from '../api/types'

export function formatSeconds(ms: number): string {
  return `${(ms / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} dtk`
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

/** Ubah [G1] menjadi tautan markdown #cite-G1 agar bisa dirender sebagai chip. */
export function linkifyCitations(markdown: string): string {
  return markdown.replace(/\[\s*([A-Z]\d+(?:\s*[,;]\s*[A-Z]\d+)*)\s*\](?!\()/g, (_, group: string) =>
    group.split(/\s*[,;]\s*/).map((id) => `[${id}](#cite-${id})`).join(' '),
  )
}

export function sourceLabel(source: string): string {
  if (source === 'graphdb') return 'GraphDB'
  if (source === 'wikidata') return 'Wikidata'
  return source
}

export const INTENT_LABEL: Record<string, string> = {
  norm_lookup: 'norma',
  definition: 'definisi',
  sanction: 'sanksi',
  provision_text: 'teks pasal',
  data_category: 'kategori data',
  document_metadata: 'metadata',
  mixed: 'campuran',
  out_of_scope: 'di luar cakupan',
}

/** Jawaban baku tanpa referensi (tidak ditemukan / di luar cakupan). */
export function isNotice(response: QueryResponse): boolean {
  return response.references.length === 0
}
