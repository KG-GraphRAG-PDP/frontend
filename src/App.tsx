import { useState } from 'react'
import { EvidencePanel, type EvidenceTab } from './components/evidence/EvidencePanel'
import { TopNav } from './components/TopNav'
import { useAppRoute } from './hooks/useAppRoute'
import { useChat } from './hooks/useChat'
import { APP_PATHS } from './lib/routes'
import { ChatPage } from './pages/ChatPage'
import { ExplorerPage } from './pages/ExplorerPage'
import { HomePage } from './pages/HomePage'
import { WorkbenchPage } from './pages/WorkbenchPage'
import { DEFAULT_WORKBENCH_QUERY } from './pages/workbenchExamples'

function App() {
  const { mode, entityUri, navigate } = useAppRoute()
  const [draft, setDraft] = useState('')
  const [selectedTurnId, setSelectedTurnId] = useState<string | null>(null)
  const [activeRef, setActiveRef] = useState<string | null>(null)
  const [evidenceTab, setEvidenceTab] = useState<EvidenceTab>('references')
  const [workbenchQuery, setWorkbenchQuery] = useState(DEFAULT_WORKBENCH_QUERY)
  const chat = useChat()

  function ask(question: string) {
    const id = chat.ask(question)
    setDraft('')
    setSelectedTurnId(id)
    setActiveRef(null)
    setEvidenceTab('references')
    navigate(APP_PATHS.chat)
  }

  function newChat() {
    chat.reset()
    setDraft('')
    setSelectedTurnId(null)
    setActiveRef(null)
    navigate(APP_PATHS.chat)
  }

  function retry(turnId: string) {
    const id = chat.retry(turnId)
    if (id) setSelectedTurnId(id)
  }

  const selectedTurn = chat.turns.find((t) => t.id === selectedTurnId) ?? chat.turns.at(-1)
  const lastSparql =
    [...chat.turns].reverse().find((t) => t.response?.sources.some((s) => s.sparql))?.response
      ?.sources.find((s) => s.sparql)?.sparql ?? null

  return (
    <>
      <TopNav mode={mode} onNavigate={navigate} onNewChat={newChat} />
      {mode === 'workbench' ? (
        <WorkbenchPage query={workbenchQuery} onQueryChange={setWorkbenchQuery} lastAnswerSparql={lastSparql} />
      ) : mode === 'explorer' ? (
        <ExplorerPage selectedUri={entityUri} onNavigate={navigate} />
      ) : chat.turns.length === 0 ? (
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
              onNavigate={navigate}
              onOpenWorkbench={(sparql) => {
                setWorkbenchQuery(sparql)
                navigate(APP_PATHS.workbench)
              }}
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
