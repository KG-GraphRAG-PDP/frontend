import { useEffect, useRef } from 'react'
import type { Reference } from '../../api/types'
import { iriToProvision, shortIri } from '../../lib/legal'
import { CitationChip } from '../CitationChip'
import { Icon } from '../Icon'

interface ReferenceItemProps {
  reference: Reference
  snippet: string | null
  active: boolean
  onSelect: (refId: string) => void
}

export function ReferenceItem({ reference, snippet, active, onSelect }: ReferenceItemProps) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [active])

  const title = iriToProvision(reference.uri) ?? reference.label ?? shortIri(reference.uri)
  return (
    <article ref={ref} className={`ref ${active ? 'ref--active' : ''}`} id={`ref-${reference.ref_id}`}>
      <div className="ref__top">
        <CitationChip refId={reference.ref_id} active={active} onClick={onSelect} />
        <span className="ref__title t-label">{title}</span>
      </div>
      {reference.label && reference.label !== title && <p className="t-body-s">{reference.label}</p>}
      {snippet && <p className="t-quote">{snippet}</p>}
      <div className="ref__iri t-code" title={reference.uri}>
        <span>{shortIri(reference.uri)}</span>
        <button
          type="button"
          className="icon-btn"
          aria-label="Salin IRI"
          onClick={() => void navigator.clipboard?.writeText(reference.uri)}
        >
          <Icon name="copy" size={14} />
        </button>
      </div>
    </article>
  )
}
