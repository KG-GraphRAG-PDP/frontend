import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ApiError, isAbortError, runSparql } from '../api/client'
import type { SparqlResult } from '../api/types'
import { Button } from '../components/Button'
import { GraphView } from '../components/evidence/GraphView'
import { Icon } from '../components/Icon'
import { CourthouseIllustration } from '../components/Illustrations'
import { formatSeconds } from '../lib/format'
import { displayValue, isIri } from '../lib/legal'
import { WORKBENCH_EXAMPLES } from './workbenchExamples'
import '../components/evidence/Evidence.css'
import './WorkbenchPage.css'

const UPDATE_RE = /^\s*(?:PREFIX[^\n]*\n\s*|BASE[^\n]*\n\s*)*(INSERT|DELETE|LOAD|CLEAR|DROP|CREATE|ADD|MOVE|COPY)\b/i

type Status =
  | { kind: 'idle' }
  | { kind: 'running' }
  | { kind: 'done'; result: SparqlResult; ms: number }
  | { kind: 'error'; message: string; missing?: boolean }

interface WorkbenchPageProps {
  query: string
  onQueryChange: (q: string) => void
  lastAnswerSparql: string | null
}

export function WorkbenchPage({ query, onQueryChange, lastAnswerSparql }: WorkbenchPageProps) {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [view, setView] = useState<'table' | 'json'>('table')
  const [menuOpen, setMenuOpen] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const controller = useRef<AbortController | null>(null)

  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [query])

  useEffect(() => () => controller.current?.abort(), [])

  async function run() {
    if (!query.trim()) return
    if (UPDATE_RE.test(query)) {
      setStatus({ kind: 'error', message: 'SPARQL Update tidak diizinkan: workbench ini read-only.' })
      return
    }
    controller.current?.abort()
    const c = new AbortController()
    controller.current = c
    setStatus({ kind: 'running' })
    const started = performance.now()
    try {
      const result = await runSparql(query, c.signal)
      if (!c.signal.aborted) setStatus({ kind: 'done', result, ms: performance.now() - started })
    } catch (err) {
      if (c.signal.aborted || isAbortError(err)) return
      if (err instanceof ApiError && (err.kind === 'not_found' || err.status === 405)) {
        setStatus({
          kind: 'error',
          missing: true,
          message: 'Endpoint SPARQL belum aktif pada backend ini. Periksa API__DIRECT_SPARQL_ENABLED.',
        })
      } else {
        setStatus({ kind: 'error', message: err instanceof Error ? err.message : 'Query gagal.' })
      }
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      void run()
    }
    if (e.key === 'Tab') {
      e.preventDefault()
      const el = e.currentTarget
      const { selectionStart: s, selectionEnd: end } = el
      onQueryChange(`${query.slice(0, s)}  ${query.slice(end)}`)
      requestAnimationFrame(() => el.setSelectionRange(s + 2, s + 2))
    }
  }

  const lines = query.split('\n').length
  const result = status.kind === 'done' ? status.result : undefined
  const isGraphResult = result?.form === 'CONSTRUCT' || result?.form === 'DESCRIBE'
  const rows = result?.form === 'SELECT' ? result.data.results.bindings.map((bindings) =>
    Object.fromEntries(Object.entries(bindings).map(([key, term]) => [key, term.value])),
  ) : []
  const cols = result?.form === 'SELECT' ? result.data.head.vars : []

  return (
    <main className="wb">
      <header className="wb__header">
        <div>
          <h1 className="t-h3">Workbench SPARQL</h1>
          <p className="t-body-s">Jalankan query read-only langsung ke GraphDB · tanpa LLM</p>
        </div>
        <span className="badge t-body-s">
          <Icon name="alert" size={14} />
          Read-only · Update ditolak
        </span>
      </header>
      <div className="wb__work">
        <div className="wb__left">
          <div className="wb__toolbar">
            <Button icon="send" onClick={() => void run()} disabled={status.kind === 'running'}>
              {status.kind === 'running' ? 'Menjalankan…' : 'Jalankan'}
            </Button>
            <div className="wb__examples">
              <Button variant="secondary" icon="book" aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}>
                Contoh query
              </Button>
              {menuOpen && (
                <div className="wb__menu t-body-m" role="menu">
                  {WORKBENCH_EXAMPLES.map((ex) => (
                    <button
                      key={ex.label}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onQueryChange(ex.query)
                        setMenuOpen(false)
                      }}
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Button
              variant="ghost"
              icon="code"
              disabled={!lastAnswerSparql}
              title={lastAnswerSparql ? undefined : 'Belum ada jawaban di percakapan'}
              onClick={() => lastAnswerSparql && onQueryChange(lastAnswerSparql)}
            >
              Dari jawaban terakhir
            </Button>
            <span className="wb__hint t-body-s">Ctrl + Enter untuk menjalankan</span>
          </div>

          <div className="editor t-code" onClick={() => inputRef.current?.focus()}>
            <div className="editor__gutter" aria-hidden="true">
              {Array.from({ length: lines }, (_, i) => i + 1).join('\n')}
            </div>
            <textarea
              ref={inputRef}
              className="editor__input t-code"
              value={query}
              spellCheck={false}
              aria-label="Query SPARQL"
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={onKeyDown}
            />
          </div>

          <section className="panel wb__results" aria-label="Hasil query">
            {isGraphResult ? (
              <div className="panel__head">
                <Icon name="code" />
                <span className="t-label">Hasil {result.form} · JSON-LD</span>
              </div>
            ) : (
              <div className="tabs" role="tablist">
                <button type="button" role="tab" className="tab t-body-m" aria-selected={view === 'table'} onClick={() => setView('table')}>
                  {result?.form === 'SELECT' ? `Tabel (${rows.length})` : 'Hasil'}
                </button>
                <button type="button" role="tab" className="tab t-body-m" aria-selected={view === 'json'} onClick={() => setView('json')}>
                  JSON
                </button>
              </div>
            )}
            <div className="panel__body">
              {status.kind === 'idle' && <p className="t-body-m">Jalankan query untuk melihat hasil.</p>}
              {status.kind === 'running' && <p className="t-body-m">Menjalankan query di GraphDB…</p>}
              {status.kind === 'error' && (
                <div className="evidence__empty">
                  {status.missing && <CourthouseIllustration width={150} />}
                  <p className="inline-alert t-body-m">
                    <Icon name="alert" size={16} />
                    {status.message}
                  </p>
                  {status.missing && (
                    <p className="t-body-s">
                      Sementara ini, SPARQL dari setiap jawaban tetap bisa dilihat di tab SPARQL pada Panel Bukti.
                    </p>
                  )}
                </div>
              )}
              {status.kind === 'done' && result &&
                (view === 'json' || isGraphResult ? (
                  <pre className="code-block t-code">{JSON.stringify(result.data, null, 2)}</pre>
                ) : result.form === 'ASK' ? (
                  <p className="t-body-m">Hasil ASK <code>{String(result.data.boolean)}</code> ({formatSeconds(status.ms)})</p>
                ) : rows.length === 0 ? (
                  <p className="t-body-m">Query berhasil tetapi tidak ada baris. ({formatSeconds(status.ms)})</p>
                ) : (
                  <div className="table-wrap">
                    <table className="data-table t-body-s">
                      <thead>
                        <tr>
                          {cols.map((c) => (
                            <th key={c} className="t-overline">?{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((row, i) => (
                          <tr key={i}>
                            {cols.map((c) => {
                              const v = row[c] ?? ''
                              return (
                                <td key={c} className={isIri(v) ? 'is-iri' : undefined} title={v}>
                                  {displayValue(v)}
                                </td>
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
            </div>
          </section>
        </div>

        <aside className="panel" aria-label="Graf hasil">
          <div className="panel__head">
            <Icon name="graph" />
            <span className="t-label">IRI dalam hasil SELECT</span>
            <span className="t-body-s">IRI → node</span>
          </div>
          <div className="panel__body">
            {result?.form === 'SELECT' ? (
              <>
                <p className="t-body-s">Garis menghubungkan IRI yang muncul dalam satu baris hasil.</p>
                <GraphView rows={rows} />
              </>
            ) : (
              <p className="t-body-m" style={{ color: 'var(--text-secondary)' }}>
                Jalankan SELECT yang mengembalikan IRI untuk melihat diagram.
              </p>
            )}
          </div>
        </aside>
      </div>
    </main>
  )
}
