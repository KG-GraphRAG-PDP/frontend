import { Icon } from './Icon'
import './SuggestionCard.css'

interface SuggestionCardProps {
  category: string
  question: string
  onAsk: (question: string) => void
  disabled?: boolean
}

export function SuggestionCard({ category, question, onAsk, disabled }: SuggestionCardProps) {
  return (
    <button
      type="button"
      className="suggestion"
      disabled={disabled}
      onClick={() => onAsk(question)}
    >
      <span className="suggestion__category t-overline">{category}</span>
      <span className="t-body-m">{question}</span>
      <span className="suggestion__cta t-button">
        Tanyakan <Icon name="arrowRight" size={16} />
      </span>
    </button>
  )
}
