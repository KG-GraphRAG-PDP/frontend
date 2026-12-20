export const APP_PATHS = {
  chat: '/',
  explorer: '/entitas',
  workbench: '/sparql',
} as const

export type AppMode = keyof typeof APP_PATHS

export function modeForPath(pathname: string): AppMode {
  const path = pathname.replace(/\/+$/, '')
  if (path === APP_PATHS.explorer) return 'explorer'
  if (path === APP_PATHS.workbench) return 'workbench'
  return 'chat'
}

export function entityPath(uri: string): string {
  const params = new URLSearchParams({ uri })
  return `${APP_PATHS.explorer}?${params}`
}
