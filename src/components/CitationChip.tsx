import './CitationChip.css'

interface CitationChipProps {
  refId: string
  active?: boolean
  onClick?: (refId: string) => void
  title?: string
}

export function CitationChip({ refId, active = false, onClick, title }: CitationChipProps) {
  return (
    <button
      type="button"
      className={`chip ${active ? 'chip--active' : ''}`}
      aria-pressed={active}
      title={title ?? `Lihat rujukan ${refId}`}
      onClick={() => onClick?.(refId)}
    >
      {refId}
    </button>
  )
}
