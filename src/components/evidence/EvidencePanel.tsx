import type { SourceResult } from '../../api/types'
import type { Turn } from '../../hooks/useChat'
import { referenceSnippet, rowColumns } from '../../lib/evidence'
import { formatSeconds, sourceLabel } from '../../lib/format'
import { displayValue, isIri } from '../../lib/legal'
import { Button } from '../Button'
import { Icon } from '../Icon'
import { CourthouseIllustration } from '../Illustrations'
import { GraphView } from './GraphView'
import { ReferenceItem } from './ReferenceItem'
import './Evidence.css'

export type EvidenceTab = 'references' | 'sparql' | 'data' | 'graph'

interface EvidencePanelProps {
  turn: Turn | undefined
  tab: EvidenceTab
  activeRef: string | null
  onTabChange: (tab: EvidenceTab) => void
  onSelectRef: (refId: string) => void
  onNavigate: (href: string) => void
  onOpenWorkbench: (sparql: string) => void
}

export function EvidencePanel({
  turn, tab, activeRef, onTabChange, onSelectRef, onNavigate, onOpenWorkbench,
}: EvidencePanelProps) {
  const response = turn?.status === 'done' ? turn.response : undefined
  const sources = response?.sources ?? []
  const rowCount = sources.reduce((total, source) => total + source.rows.length, 0)
  const graphRows = sources.find((source) => source.name === 'graphdb')?.rows ?? []
  const sourceIssues = sources.flatMap((source) =>
    [source.error, source.warning].filter(Boolean).map((issue) => `${sourceLabel(source.name)} · ${issue}`),
  )

  const tabs: { id: EvidenceTab; label: string }[] = [
    { id: 'references', label: `Referensi${response ? ` (${response.references.length})` : ''}` },
    { id: 'sparql', label: 'SPARQL' },
    { id: 'data', label: `Data${response ? ` (${rowCount})` : ''}` },
    { id: 'graph', label: 'Graf' },
  ]

  return (
    <aside className="evidence" aria-label="Bukti jawaban">
      <div className="evidence__head">
        <div className="evidence__title">
          <Icon name="database" />
          <h2 className="t-h3">Bukti jawaban</h2>
        </div>
        <p className="evidence__meta t-body-s">
          {sources.length
            ? sources.map((source) => `${sourceLabel(source.name)} ${source.row_count} baris`).join(' · ')
            : response ? 'Tidak ada sumber yang dikueri' : 'Pilih jawaban untuk melihat buktinya'}
        </p>
      </div>
      <div className="tabs" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            className="tab t-body-m"
            aria-selected={tab === t.id}
            onClick={() => onTabChange(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="evidence__body" role="tabpanel">
        {sourceIssues.length > 0 && (
          <div className="evidence__stack evidence__issues">
            {sourceIssues.map((issue) => (
              <p key={issue} className="inline-alert t-body-s">
                <Icon name="alert" size={16} />
                {issue}
              </p>
            ))}
          </div>
        )}
        {!response ? (
          <div className="evidence__empty">
            <CourthouseIllustration width={160} />
            <p className="t-body-m">
              {turn?.status === 'loading'
                ? 'Menunggu sumber jawaban…'
                : 'Bukti (Pasal, SPARQL, dan baris data) akan muncul di sini setelah jawaban selesai.'}
            </p>
          </div>
        ) : tab === 'references' ? (
          <div className="evidence__stack">
            {response.references.length === 0 && (
              <p className="t-body-m">Jawaban ini tidak menyertakan referensi.</p>
            )}
            {response.references.map((r) => (
              <ReferenceItem
                key={r.ref_id}
                reference={r}
                snippet={referenceSnippet(response, r)}
                active={activeRef === r.ref_id}
                onSelect={onSelectRef}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ) : tab === 'sparql' ? (
          <div className="evidence__stack">
            {!sources.length && <p className="t-body-m">Tidak ada kueri untuk jawaban ini.</p>}
            {sources.map((s) => (
              <section key={s.name} className="sparql">
                <div className="sparql__head t-body-s">
                  <span className="t-label">{sourceLabel(s.name)}</span>
                  <span>
                    {s.row_count} baris · {formatSeconds(s.elapsed_ms)}
                  </span>
                  {s.sparql && (
                    <Button variant="ghost" icon="code" onClick={() => onOpenWorkbench(s.sparql!)}>
                      Buka di Workbench
                    </Button>
                  )}
                </div>
                {s.sparql ? (
                  <pre className="code-block t-code">{s.sparql}</pre>
                ) : (
                  <p className="t-body-m">Tidak ada query untuk sumber ini.</p>
                )}
                {s.supporting_sparql && (
                  <div>
                    <div className="sparql__head t-body-s">
                      <span className="t-label">Kueri rincian huruf dan angka</span>
                      <Button variant="ghost" icon="code" onClick={() => onOpenWorkbench(s.supporting_sparql!)}>
                        Buka di Workbench
                      </Button>
                    </div>
                    <pre className="code-block t-code">{s.supporting_sparql}</pre>
                  </div>
                )}
              </section>
            ))}
          </div>
        ) : tab === 'data' ? (
          sources.length === 0 ? (
            <p className="t-body-m">Tidak ada data untuk jawaban ini.</p>
          ) : (
            <div className="evidence__stack">
              {sources.map((source) => <SourceData key={source.name} source={source} />)}
            </div>
          )
        ) : (
          <div className="evidence__stack">
            <p className="t-body-s">Garis menghubungkan IRI yang muncul dalam satu baris hasil GraphDB.</p>
            <GraphView rows={graphRows} />
          </div>
        )}
      </div>
      <p className="evidence__foot t-body-s">
        <Icon name="book" size={16} />
        Referensi dan baris hasil ditampilkan sesuai sumbernya.
      </p>
    </aside>
  )
}

function SourceData({ source }: { source: SourceResult }) {
  const columns = rowColumns(source.rows)
  return (
    <section className="sparql">
      <h3 className="t-label">{sourceLabel(source.name)}</h3>
      {source.rows.length ? (
        <div className="table-wrap">
          <table className="data-table t-body-s">
            <thead><tr>{columns.map((column) => <th key={column} className="t-overline">?{column}</th>)}</tr></thead>
            <tbody>
              {source.rows.map((row, index) => (
                <tr key={index}>
                  {columns.map((column) => {
                    const value = row[column] ?? ''
                    return (
                      <td key={column} className={isIri(value) ? 'is-iri' : undefined} title={value}>
                        {displayValue(value)}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="t-body-m">Tidak ada baris dari sumber ini.</p>}
    </section>
  )
}
