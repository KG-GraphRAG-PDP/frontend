/** Utilitas untuk membaca IRI knowledge graph UU PDP menjadi sebutan pasal yang lazim. */

const LAW_SEGMENT = '/2022/27'

/**
 * ".../pasal/51/ayat/1/huruf/b" -> "Pasal 51 ayat (1) huruf b"
 * ".../pasal/1/angka/4" -> "Pasal 1 angka 4"
 * ".../penjelasan/pasal/10/ayat/1" -> "Penjelasan Pasal 10 ayat (1)"
 * ".../bab/VI/bagian/Ketiga" -> "Bab VI Bagian Ketiga"
 */
export function iriToProvision(uri: string): string | null {
  const idx = uri.indexOf(LAW_SEGMENT)
  if (idx === -1) return null
  const parts = uri
    .slice(idx + LAW_SEGMENT.length)
    .split('/')
    .filter(Boolean)
  if (parts.length === 0) return 'UU No. 27 Tahun 2022'

  const out: string[] = []
  for (let i = 0; i < parts.length; i += 1) {
    const key = parts[i]
    const value = parts[i + 1]
    switch (key) {
      case 'penjelasan':
        out.push('Penjelasan')
        if (value === 'umum') {
          out.push('Umum')
          i += 1
        }
        continue
      case 'pasal':
        out.push(`Pasal ${value}`)
        break
      case 'ayat':
        out.push(`ayat (${value})`)
        break
      case 'huruf':
        out.push(`huruf ${value}`)
        break
      case 'angka':
        out.push(`angka ${value}`)
        break
      case 'bab':
        out.push(`Bab ${value}`)
        break
      case 'bagian':
        out.push(`Bagian ${value}`)
        break
      case 'norma':
        out.push('Norma')
        continue
      default:
        out.push(decodeURIComponent(key))
        continue
    }
    i += 1
  }
  return out.join(' ')
}

/** "https://example.org/uu/data/2022/27/pasal/51" -> "…/pasal/51" */
export function shortIri(uri: string): string {
  const idx = uri.indexOf(LAW_SEGMENT)
  if (idx !== -1) {
    const rest = uri.slice(idx + LAW_SEGMENT.length)
    return rest ? `…${rest}` : uri
  }
  const hash = uri.lastIndexOf('#')
  if (hash !== -1) return uri.slice(hash + 1)
  const parts = uri.split('/').filter(Boolean)
  return parts.length > 2 ? `…/${parts.slice(-2).join('/')}` : uri
}

export function isIri(value: string): boolean {
  return /^https?:\/\//.test(value)
}

export function isPdpIri(value: string): boolean {
  return value.startsWith('https://example.org/uu/')
}

export function entityName(uri: string, label?: string | null): string {
  if (isPdpIri(uri) && uri.includes('/pasal/')) return iriToProvision(uri) ?? label ?? shortIri(uri)
  return label ?? iriToProvision(uri) ?? shortIri(uri)
}

/** Label pendek untuk node graf / sel tabel. */
export function displayValue(value: string): string {
  if (!isIri(value)) return value
  return iriToProvision(value) ?? shortIri(value)
}
