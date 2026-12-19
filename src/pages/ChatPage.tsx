import type { ReactNode } from 'react'
import { ChatThread } from '../components/chat/ChatThread'
import { Composer } from '../components/Composer'
import { SkylineIllustration } from '../components/Illustrations'
import type { Turn } from '../hooks/useChat'
import { INTENT_LABEL } from '../lib/format'
import './ChatPage.css'

interface ChatPageProps {
  turns: Turn[]
  selectedTurnId: string | null
  activeRef: string | null
  draft: string
  busy: boolean
  aside?: ReactNode
  onDraftChange: (value: string) => void
  onAsk: (question: string) => void
  onCite: (turnId: string, refId: string) => void
  onShowSparql: (turnId: string) => void
  onCancel: (turnId: string) => void
  onRetry: (turnId: string) => void
}

export function ChatPage({ turns, selectedTurnId, draft, busy, aside, onDraftChange, onAsk, ...thread }: ChatPageProps) {
  const current = turns.find((t) => t.id === selectedTurnId) ?? turns[turns.length - 1]
  const meta = current?.response
    ? `intent: ${INTENT_LABEL[current.response.intent] ?? current.response.intent} · bahasa: ${current.response.language} · sumber: GraphDB`
    : current?.status === 'loading'
      ? 'Sedang memproses…'
      : 'Sumber: knowledge graph UU No. 27 Tahun 2022'

  return (
    <main className={`chat ${aside ? 'chat--with-aside' : ''}`}>
      <div className="chat__main">
        <SkylineIllustration variant="light" className="chat__watermark" />
        <header className="chat__header">
          <h1 className="t-h3">{current?.question ?? 'Percakapan baru'}</h1>
          <p className="t-body-s">{meta}</p>
        </header>
        <div className="chat__scroll">
          <ChatThread turns={turns} selectedTurnId={selectedTurnId} {...thread} />
        </div>
        <div className="chat__composer">
          <Composer value={draft} onChange={onDraftChange} onSubmit={onAsk} busy={busy} />
        </div>
      </div>
      {aside}
    </main>
  )
}
