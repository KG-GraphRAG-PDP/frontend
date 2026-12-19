import { Button } from './Button'
import './TopNav.css'

export type AppMode = 'chat' | 'workbench'

interface TopNavProps {
  mode: AppMode
  onModeChange: (mode: AppMode) => void
  onNewChat: () => void
}

const TABS: { mode: AppMode; label: string }[] = [
  { mode: 'chat', label: 'Chat' },
  { mode: 'workbench', label: 'Workbench SPARQL' },
]

export function TopNav({ mode, onModeChange, onNewChat }: TopNavProps) {
  return (
    <header className="topnav">
      <button type="button" className="topnav__brand" onClick={onNewChat}>
        <span className="t-h3">PDP GraphRAG</span>
        <span className="t-overline">UU No. 27 Tahun 2022</span>
      </button>
      <nav className="topnav__tabs" aria-label="Mode">
        {TABS.map((tab) => (
          <button
            key={tab.mode}
            type="button"
            className="topnav__tab t-body-m"
            aria-current={tab.mode === mode ? 'page' : undefined}
            onClick={() => onModeChange(tab.mode)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      <Button variant="secondary" icon="plus" className="topnav__action" onClick={onNewChat}>
        Percakapan baru
      </Button>
    </header>
  )
}
