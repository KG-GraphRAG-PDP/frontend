import { useEffect, useState } from 'react'
import { modeForPath } from '../lib/routes'

function readLocation() {
  const { pathname, search } = window.location
  return { pathname, search }
}

export function useAppRoute() {
  const [location, setLocation] = useState(readLocation)

  useEffect(() => {
    function syncLocation() {
      setLocation(readLocation())
    }

    window.addEventListener('popstate', syncLocation)
    return () => window.removeEventListener('popstate', syncLocation)
  }, [])

  function navigate(href: string) {
    const { pathname, search, hash } = window.location
    if (href === pathname + search + hash) return

    window.history.pushState(null, '', href)
    const next = readLocation()
    if (modeForPath(pathname) !== modeForPath(next.pathname)) window.scrollTo(0, 0)
    setLocation(next)
  }

  const mode = modeForPath(location.pathname)
  const entityUri = mode === 'explorer' ? new URLSearchParams(location.search).get('uri') : null
  return { mode, entityUri, navigate }
}
