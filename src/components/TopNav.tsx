import { Button } from './Button'
import './TopNav.css'

export type AppMode = 'chat' | 'explorer' | 'workbench'

interface TopNavProps {
  mode: AppMode
  onModeChange: (mode: AppMode) => void
  onNewChat: () => void
}

const TABS: { mode: AppMode; label: string; short?: string }[] = [
  { mode: 'chat', label: 'Chat' },
  { mode: 'explorer', label: 'Jelajahi Entitas', short: 'Entitas' },
  { mode: 'workbench', label: 'Workbench SPARQL', short: 'SPARQL' },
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
            <span className="topnav__tab-full">{tab.label}</span>
            <span className="topnav__tab-short">{tab.short ?? tab.label}</span>
          </button>
        ))}
      </nav>
      <Button
        variant="secondary"
        icon="plus"
        className="topnav__action"
        aria-label="Percakapan baru"
        onClick={onNewChat}
      >
        Percakapan baru
      </Button>
    </header>
  )
}
