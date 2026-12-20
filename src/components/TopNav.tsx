import { APP_PATHS, type AppMode } from '../lib/routes'
import { Button } from './Button'
import { RouteLink } from './RouteLink'
import './TopNav.css'

interface TopNavProps {
  mode: AppMode
  onNavigate: (href: string) => void
  onNewChat: () => void
}

const TABS: { mode: AppMode; label: string; short?: string }[] = [
  { mode: 'chat', label: 'Chat' },
  { mode: 'explorer', label: 'Jelajahi Entitas', short: 'Entitas' },
  { mode: 'workbench', label: 'Workbench SPARQL', short: 'SPARQL' },
]

export function TopNav({ mode, onNavigate, onNewChat }: TopNavProps) {
  return (
    <header className="topnav">
      <button type="button" className="topnav__brand" onClick={onNewChat}>
        <span className="t-h3">PDP GraphRAG</span>
        <span className="t-overline">UU No. 27 Tahun 2022</span>
      </button>
      <nav className="topnav__tabs" aria-label="Mode">
        {TABS.map((tab) => (
          <RouteLink
            key={tab.mode}
            href={APP_PATHS[tab.mode]}
            onNavigate={onNavigate}
            className="topnav__tab t-body-m"
            aria-current={tab.mode === mode ? 'page' : undefined}
          >
            <span className="topnav__tab-full">{tab.label}</span>
            <span className="topnav__tab-short">{tab.short ?? tab.label}</span>
          </RouteLink>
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
