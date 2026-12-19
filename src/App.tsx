import { useState } from 'react'
import { TopNav, type AppMode } from './components/TopNav'
import { HomePage } from './pages/HomePage'

function App() {
  const [mode, setMode] = useState<AppMode>('chat')
  const [draft, setDraft] = useState('')

  return (
    <>
      <TopNav mode={mode} onModeChange={setMode} onNewChat={() => setDraft('')} />
      <HomePage draft={draft} onDraftChange={setDraft} onAsk={setDraft} busy={false} />
    </>
  )
}

export default App
