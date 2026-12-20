import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { listEntities } from '../api/client'
import { Button } from '../components/Button'
import { RouteLink } from '../components/RouteLink'
import { useExplorerQuery } from '../hooks/useExplorerQuery'
import { entityName, shortIri } from '../lib/legal'
import { entityPath } from '../lib/routes'
import { EntityDetailPanel } from './EntityDetailPanel'
import './ExplorerPage.css'

const PAGE_SIZE = 25
const ENTITY_TYPES = [
  ['uu:Pasal', 'Pasal'],
  ['uu:Ayat', 'Ayat'],
  ['uu:Huruf', 'Huruf'],
  ['uu:Kewajiban', 'Kewajiban'],
  ['uu:Hak', 'Hak'],
  ['uu:Larangan', 'Larangan'],
  ['uu:SanksiAdministratif', 'Sanksi administratif'],
  ['uu:SanksiPidana', 'Sanksi pidana'],
  ['skos:Concept', 'Konsep'],
]

interface ExplorerPageProps {
  selectedUri: string | null
  onNavigate: (href: string) => void
}

export function ExplorerPage({ selectedUri, onNavigate }: ExplorerPageProps) {
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({ q: '', type: '', offset: 0 })
  const detailRef = useRef<HTMLElement>(null)
  const load = useCallback(
    (signal: AbortSignal) => listEntities({ ...filters, limit: PAGE_SIZE }, signal),
    [filters],
  )
  const { result, retry } = useExplorerQuery(load)
  const page = result?.status === 'done' ? result.data : undefined

  useEffect(() => {
    if (!selectedUri) return
    detailRef.current?.focus({ preventScroll: true })
    if (window.matchMedia('(max-width: 760px)').matches) detailRef.current?.scrollIntoView()
  }, [selectedUri])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFilters((previous) => ({ ...previous, q: search.trim(), offset: 0 }))
  }

  function goToPage(offset: number) {
    setFilters((previous) => ({ ...previous, offset }))
  }

  return (
    <main className="explorer">
      <header className="explorer__head">
        <h1 className="t-h2">Jelajahi Entitas</h1>
        <p className="t-body-m">Cari pasal, norma, atau konsep dalam graf UU Pelindungan Data Pribadi.</p>
      </header>
      <div className="explorer__layout">
        <section className="explorer__panel" id="hasil-entitas" aria-label="Pencarian entitas">
          <form className="explorer__form" onSubmit={submit}>
            <div className="explorer__field">
              <label className="t-label" htmlFor="entity-search">Cari berdasarkan label</label>
              <div className="explorer__search">
                <input
                  id="entity-search"
                  type="search"
                  maxLength={100}
                  placeholder="Pasal 46"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                <Button type="submit">Cari</Button>
              </div>
            </div>
            <div className="explorer__field">
              <label className="t-label" htmlFor="entity-type">Kelas entitas</label>
              <select
                id="entity-type"
                value={filters.type}
                onChange={(event) => {
                  const type = event.target.value
                  setFilters((previous) => ({ ...previous, type, offset: 0 }))
                }}
              >
                <option value="">Semua kelas</option>
                {ENTITY_TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
          </form>
          <div aria-busy={!result}>
            {!result && <p className="explorer__status" role="status">Memuat entitas…</p>}
            {result?.status === 'error' && (
              <div className="explorer__status" role="alert">
                <p>{result.error instanceof Error ? result.error.message : 'Entitas gagal dimuat.'}</p>
                <Button variant="secondary" onClick={retry}>Coba lagi</Button>
              </div>
            )}
            {page && (
              <>
                <p className="explorer__count t-body-s" role="status">
                  {page.total.toLocaleString('id-ID')} entitas ditemukan
                </p>
                {page.items.length ? (
                  <ul className="explorer__list">
                    {page.items.map((entity) => (
                      <li key={entity.uri}>
                        <RouteLink
                          href={entityPath(entity.uri)}
                          onNavigate={onNavigate}
                          aria-current={entity.uri === selectedUri ? 'page' : undefined}
                        >
                          <span className="t-label">{entityName(entity.uri, entity.label)}</span>
                          <span className="t-body-s">{entity.types.map(shortIri).join(' · ')}</span>
                        </RouteLink>
                      </li>
                    ))}
                  </ul>
                ) : <p className="explorer__status">Tidak ada entitas pada halaman ini.</p>}
                {page.total > page.limit && (
                  <nav className="explorer__pagination" aria-label="Halaman hasil entitas">
                    <Button variant="secondary" disabled={page.offset === 0} onClick={() => goToPage(page.offset - page.limit)}>
                      Sebelumnya
                    </Button>
                    <span className="t-body-s">
                      {Math.floor(page.offset / page.limit) + 1} / {Math.ceil(page.total / page.limit)}
                    </span>
                    <Button
                      variant="secondary"
                      disabled={page.offset + page.limit >= page.total}
                      onClick={() => goToPage(page.offset + page.limit)}
                    >
                      Berikutnya
                    </Button>
                  </nav>
                )}
              </>
            )}
          </div>
        </section>
        <section className="explorer__panel explorer__detail" ref={detailRef} tabIndex={-1} aria-label="Detail entitas">
          {selectedUri ? (
            <EntityDetailPanel key={selectedUri} uri={selectedUri} onNavigate={onNavigate} />
          ) : (
            <header className="explorer__detail-head">
              <h2 className="t-h3">Detail entitas</h2>
              <p>Pilih entitas untuk melihat properti dan rujukannya.</p>
            </header>
          )}
        </section>
      </div>
    </main>
  )
}
