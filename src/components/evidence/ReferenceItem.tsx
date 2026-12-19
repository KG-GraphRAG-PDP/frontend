import { useEffect, useRef } from 'react'
import type { Reference } from '../../api/types'
import { sourceLabel } from '../../lib/format'
import { entityName, isIri, isPdpIri, shortIri } from '../../lib/legal'
import { entityPath } from '../../lib/routes'
import { CitationChip } from '../CitationChip'
import { Icon } from '../Icon'
import { RouteLink } from '../RouteLink'

interface ReferenceItemProps {
  reference: Reference
  snippet: string | null
  active: boolean
  onSelect: (refId: string) => void
  onNavigate: (href: string) => void
}

export function ReferenceItem({ reference, snippet, active, onSelect, onNavigate }: ReferenceItemProps) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [active])

  const title = entityName(reference.uri, reference.label)
  return (
    <article ref={ref} className={`ref ${active ? 'ref--active' : ''}`} id={`ref-${reference.ref_id}`}>
      <div className="ref__top">
        <CitationChip refId={reference.ref_id} active={active} onClick={onSelect} />
        <span className="ref__title t-label">{title}</span>
        <span className="ref__source t-body-s">{sourceLabel(reference.source)}</span>
      </div>
      {reference.label && reference.label !== title && <p className="t-body-s">{reference.label}</p>}
      {snippet && <p className="t-quote">{snippet}</p>}
      <div className="ref__iri t-code" title={reference.uri}>
        {isPdpIri(reference.uri) || !isIri(reference.uri) ? (
          <span>{shortIri(reference.uri)}</span>
        ) : (
          <a href={reference.uri} target="_blank" rel="noreferrer">{shortIri(reference.uri)}</a>
        )}
        <button
          type="button"
          className="icon-btn"
          aria-label="Salin IRI"
          onClick={() => void navigator.clipboard?.writeText(reference.uri)}
        >
          <Icon name="copy" size={14} />
        </button>
      </div>
      {isPdpIri(reference.uri) && (
        <div className="ref__actions">
          <RouteLink className="btn btn--secondary" href={entityPath(reference.uri)} onNavigate={onNavigate}>
            <Icon name="arrowRight" size={16} />
            <span className="t-button">Buka detail</span>
          </RouteLink>
        </div>
      )}
    </article>
  )
}
