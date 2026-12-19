import { useState } from 'react'
import { EvidencePanel, type EvidenceTab } from './components/evidence/EvidencePanel'
import { TopNav, type AppMode } from './components/TopNav'
import { useChat } from './hooks/useChat'
import { ChatPage } from './pages/ChatPage'
import { HomePage } from './pages/HomePage'

function App() {
  const [mode, setMode] = useState<AppMode>('chat')
  const [draft, setDraft] = useState('')
  const [selectedTurnId, setSelectedTurnId] = useState<string | null>(null)
  const [activeRef, setActiveRef] = useState<string | null>(null)
  const [evidenceTab, setEvidenceTab] = useState<EvidenceTab>('references')
  const chat = useChat()

  function ask(question: string) {
    const id = chat.ask(question)
    setDraft('')
    setSelectedTurnId(id)
    setActiveRef(null)
    setEvidenceTab('references')
    setMode('chat')
  }

  function newChat() {
    chat.reset()
    setDraft('')
    setSelectedTurnId(null)
    setActiveRef(null)
    setMode('chat')
  }

  function retry(turnId: string) {
    const id = chat.retry(turnId)
    if (id) setSelectedTurnId(id)
  }

  const selectedTurn = chat.turns.find((t) => t.id === selectedTurnId) ?? chat.turns.at(-1)

  return (
    <>
      <TopNav mode={mode} onModeChange={setMode} onNewChat={newChat} />
      {chat.turns.length === 0 ? (
        <HomePage draft={draft} onDraftChange={setDraft} onAsk={ask} busy={chat.busy} />
      ) : (
        <ChatPage
          turns={chat.turns}
          selectedTurnId={selectedTurnId}
          activeRef={activeRef}
          draft={draft}
          busy={chat.busy}
          onDraftChange={setDraft}
          onAsk={ask}
          aside={
            <EvidencePanel
              turn={selectedTurn}
              tab={evidenceTab}
              activeRef={activeRef}
              onTabChange={setEvidenceTab}
              onSelectRef={setActiveRef}
              onOpenWorkbench={() => setMode('workbench')}
            />
          }
          onCite={(turnId, refId) => {
            setSelectedTurnId(turnId)
            setActiveRef(refId)
            setEvidenceTab('references')
          }}
          onShowSparql={(turnId) => {
            setSelectedTurnId(turnId)
            setEvidenceTab('sparql')
          }}
          onCancel={chat.cancel}
          onRetry={retry}
        />
      )}
    </>
  )
}

export default App
