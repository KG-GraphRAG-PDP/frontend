import type { Turn } from '../../hooks/useChat'
import { referenceSnippet, rowColumns } from '../../lib/evidence'
import { formatSeconds } from '../../lib/format'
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
  onOpenWorkbench: (sparql: string) => void
}

export function EvidencePanel({ turn, tab, activeRef, onTabChange, onSelectRef, onOpenWorkbench }: EvidencePanelProps) {
  const response = turn?.status === 'done' ? turn.response : undefined
  const rows = response?.sources.flatMap((s) => s.rows) ?? []
  const graphMs = response?.sources.reduce((n, s) => n + s.elapsed_ms, 0) ?? 0

  const tabs: { id: EvidenceTab; label: string }[] = [
    { id: 'references', label: `Referensi${response ? ` (${response.references.length})` : ''}` },
    { id: 'sparql', label: 'SPARQL' },
    { id: 'data', label: `Data${response ? ` (${rows.length})` : ''}` },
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
          {response
            ? `GraphDB · ${rows.length} baris · ${formatSeconds(graphMs)}`
            : 'Pilih jawaban untuk melihat buktinya'}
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
        {!response ? (
          <div className="evidence__empty">
            <CourthouseIllustration width={160} />
            <p className="t-body-m">
              {turn?.status === 'loading'
                ? 'Menunggu hasil dari GraphDB…'
                : 'Bukti (Pasal, SPARQL, dan baris data) akan muncul di sini setelah jawaban selesai.'}
            </p>
          </div>
        ) : tab === 'references' ? (
          <div className="evidence__stack">
            {response.references.length === 0 && (
              <p className="t-body-m">Jawaban ini tidak mengutip ketentuan mana pun.</p>
            )}
            {response.references.map((r) => (
              <ReferenceItem
                key={r.ref_id}
                reference={r}
                snippet={referenceSnippet(response, r)}
                active={activeRef === r.ref_id}
                onSelect={onSelectRef}
              />
            ))}
          </div>
        ) : tab === 'sparql' ? (
          <div className="evidence__stack">
            {response.sources.map((s) => (
              <section key={s.name} className="sparql">
                <div className="sparql__head t-body-s">
                  <span className="t-label">{s.name}</span>
                  <span>
                    {s.row_count} baris · {formatSeconds(s.elapsed_ms)}
                  </span>
                  {s.sparql && (
                    <Button variant="ghost" icon="code" onClick={() => onOpenWorkbench(s.sparql!)}>
                      Buka di Workbench
                    </Button>
                  )}
                </div>
                {s.error && (
                  <p className="inline-alert t-body-s">
                    <Icon name="alert" size={16} />
                    {s.error}
                  </p>
                )}
                {s.sparql ? (
                  <pre className="code-block t-code">{s.sparql}</pre>
                ) : (
                  <p className="t-body-m">Tidak ada query untuk sumber ini.</p>
                )}
              </section>
            ))}
          </div>
        ) : tab === 'data' ? (
          rows.length === 0 ? (
            <p className="t-body-m">Query berjalan tetapi tidak mengembalikan baris.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table t-body-s">
                <thead>
                  <tr>
                    {rowColumns(rows).map((c) => (
                      <th key={c} className="t-overline">
                        ?{c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i}>
                      {rowColumns(rows).map((c) => {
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
          )
        ) : (
          <GraphView rows={rows} />
        )}
      </div>
      <p className="evidence__foot t-body-s">
        <Icon name="book" size={16} />
        Semua isi panel ini berasal langsung dari GraphDB (references, sources.rows).
      </p>
    </aside>
  )
}
