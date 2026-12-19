import { useEffect, useRef } from 'react'
import type { Turn } from '../../hooks/useChat'
import { Button } from '../Button'
import { Icon } from '../Icon'
import { AnswerCard } from './AnswerCard'
import { ErrorCard } from './ErrorCard'
import { LoadingCard } from './LoadingCard'
import { isNotice } from '../../lib/format'
import { NoticeCard } from './NoticeCard'
import { UserMessage } from './UserMessage'

interface ChatThreadProps {
  turns: Turn[]
  selectedTurnId: string | null
  activeRef: string | null
  onCite: (turnId: string, refId: string) => void
  onShowSparql: (turnId: string) => void
  onCancel: (turnId: string) => void
  onRetry: (turnId: string) => void
}

export function ChatThread({
  turns,
  selectedTurnId,
  activeRef,
  onCite,
  onShowSparql,
  onCancel,
  onRetry,
}: ChatThreadProps) {
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [turns.length])

  return (
    <div className="thread">
      {turns.map((turn) => (
        <section key={turn.id} className="turn" aria-label={turn.question}>
          <UserMessage text={turn.question} at={turn.askedAt} />
          {turn.status === 'loading' && (
            <LoadingCard startedAt={turn.askedAt} onCancel={() => onCancel(turn.id)} />
          )}
          {turn.status === 'done' && turn.response && (
            isNotice(turn.response) ? (
              <NoticeCard response={turn.response} />
            ) : (
              <AnswerCard
                response={turn.response}
                activeRef={turn.id === selectedTurnId ? activeRef : null}
                onCite={(refId) => onCite(turn.id, refId)}
                onShowSparql={() => onShowSparql(turn.id)}
              />
            )
          )}
          {turn.status === 'error' && turn.error && (
            <ErrorCard error={turn.error} onRetry={() => onRetry(turn.id)} />
          )}
          {turn.status === 'cancelled' && (
            <div className="cancelled t-body-s">
              <Icon name="stop" size={16} /> Dibatalkan.
              <Button variant="ghost" icon="refresh" onClick={() => onRetry(turn.id)}>
                Tanya lagi
              </Button>
            </div>
          )}
        </section>
      ))}
      <p className="thread__note t-body-s">
        <Icon name="message" size={14} />
        Setiap pertanyaan dijawab terpisah — sebutkan pasal atau topik lagi bila bertanya lanjutan.
      </p>
      <div ref={endRef} />
    </div>
  )
}
