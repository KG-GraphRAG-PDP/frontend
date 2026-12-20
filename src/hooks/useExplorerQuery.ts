import { useEffect, useState } from 'react'

type Result<T> = { status: 'done'; data: T } | { status: 'error'; error: unknown }
type Loader<T> = (signal: AbortSignal) => Promise<T>

export function useExplorerQuery<T>(load: Loader<T>) {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<{ load: Loader<T>; attempt: number; result: Result<T> }>()

  useEffect(() => {
    const controller = new AbortController()
    function finish(result: Result<T>) {
      if (!controller.signal.aborted) setSettled({ load, attempt, result })
    }
    void load(controller.signal).then(
      (data) => finish({ status: 'done', data }),
      (error: unknown) => finish({ status: 'error', error }),
    )
    return () => controller.abort()
  }, [load, attempt])

  const result = settled?.load === load && settled.attempt === attempt ? settled.result : undefined
  return { result, retry: () => setAttempt((previous) => previous + 1) }
}
