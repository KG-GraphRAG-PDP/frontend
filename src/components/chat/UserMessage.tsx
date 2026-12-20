import { formatTime } from '../../lib/format'
import './Chat.css'

export function UserMessage({ text, at }: { text: string; at: Date }) {
  return (
    <div className="user-msg">
      <div className="user-msg__bubble t-body-l">{text}</div>
      <span className="user-msg__meta t-body-s">Anda · {formatTime(at)}</span>
    </div>
  )
}
