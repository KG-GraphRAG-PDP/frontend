import { useState } from 'react'
import Markdown from 'react-markdown'
import type { QueryResponse } from '../../api/types'
import { entityName } from '../../lib/legal'
import { formatSeconds, linkifyCitations, sourceLabel } from '../../lib/format'
import { Button } from '../Button'
import { CitationChip } from '../CitationChip'
import './Chat.css'

interface AnswerCardProps {
  response: QueryResponse
  activeRef: string | null
  onCite: (refId: string) => void
  onShowSparql: () => void
}

export function AnswerCard({ response, activeRef, onCite, onShowSparql }: AnswerCardProps) {
  const [copied, setCopied] = useState(false)
  const sourceSummary = response.sources.map((source) => `${sourceLabel(source.name)} ${source.row_count} baris`)
  const titles = new Map(
    response.references.map((r) => [r.ref_id, entityName(r.uri, r.label)]),
  )

  async function copy() {
    try {
      await navigator.clipboard.writeText(response.answer)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard tidak tersedia (mis. bukan https): abaikan
    }
  }

  return (
    <article className="card answer" aria-label="Jawaban">
      <p className="answer__label t-overline">PDP GraphRAG · Jawaban UU PDP</p>
      <div className="answer__body t-body-l">
        <Markdown
          components={{
            a: ({ href, children }) => {
              if (href?.startsWith('#cite-')) {
                const refId = href.slice(6)
                return (
                  <CitationChip
                    refId={refId}
                    active={activeRef === refId}
                    title={titles.get(refId)}
                    onClick={onCite}
                  />
                )
              }
              return (
                <a href={href} target="_blank" rel="noreferrer">
                  {children}
                </a>
              )
            },
          }}
        >
          {linkifyCitations(response.answer)}
        </Markdown>
      </div>
      <div className="answer__footer">
        {response.references.length > 0 && (
          <>
            <span className="answer__footer-label t-label">Referensi</span>
            {response.references.map((r) => (
              <CitationChip
                key={r.ref_id}
                refId={r.ref_id}
                active={activeRef === r.ref_id}
                title={titles.get(r.ref_id)}
                onClick={onCite}
              />
            ))}
          </>
        )}
        <div className="answer__actions">
          {response.sources.some((source) => source.sparql) && (
            <Button variant="ghost" icon="code" onClick={onShowSparql}>
              Lihat SPARQL
            </Button>
          )}
          <Button variant="ghost" icon={copied ? 'check' : 'copy'} onClick={copy}>
            {copied ? 'Tersalin' : 'Salin'}
          </Button>
        </div>
      </div>
      <p className="answer__meta t-body-s">
        {[response.model, ...sourceSummary, formatSeconds(response.elapsed_ms)].join(' · ')}
      </p>
    </article>
  )
}
