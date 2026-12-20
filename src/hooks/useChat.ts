import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, askQuestion, isAbortError } from '../api/client'
import type { QueryResponse } from '../api/types'

export type TurnStatus = 'loading' | 'done' | 'error' | 'cancelled'

export interface Turn {
  id: string
  question: string
  askedAt: Date
  status: TurnStatus
  response?: QueryResponse
  error?: ApiError
}

function newId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

/**
 * Percakapan hanya disimpan di memori tab: backend tidak menyimpan riwayat dan
 * setiap pertanyaan dijawab terpisah.
 */
export function useChat() {
  const [turns, setTurns] = useState<Turn[]>([])
  const controllers = useRef(new Map<string, AbortController>())

  const update = useCallback((id: string, patch: Partial<Turn>) => {
    setTurns((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  }, [])

  const ask = useCallback(
    (question: string) => {
      const id = newId()
      const controller = new AbortController()
      controllers.current.set(id, controller)
      setTurns((prev) => [...prev, { id, question, askedAt: new Date(), status: 'loading' }])

      askQuestion(question, controller.signal)
        .then((response) => update(id, { status: 'done', response }))
        .catch((err: unknown) => {
          if (isAbortError(err)) {
            update(id, { status: 'cancelled' })
            return
          }
          const error =
            err instanceof ApiError
              ? err
              : new ApiError(err instanceof Error ? err.message : 'Terjadi kesalahan.', {
                  status: 0,
                  kind: 'unknown',
                })
          update(id, { status: 'error', error })
        })
        .finally(() => controllers.current.delete(id))
      return id
    },
    [update],
  )

  const cancel = useCallback((id: string) => {
    controllers.current.get(id)?.abort()
  }, [])

  const retry = useCallback(
    (id: string) => {
      const turn = turns.find((t) => t.id === id)
      if (!turn) return undefined
      setTurns((prev) => prev.filter((t) => t.id !== id))
      return ask(turn.question)
    },
    [turns, ask],
  )

  const reset = useCallback(() => {
    for (const c of controllers.current.values()) c.abort()
    controllers.current.clear()
    setTurns([])
  }, [])

  // Batalkan request yang masih berjalan saat komponen dilepas.
  useEffect(() => {
    const map = controllers.current
    return () => {
      for (const c of map.values()) c.abort()
    }
  }, [])

  const busy = turns.some((t) => t.status === 'loading')
  return { turns, ask, cancel, retry, reset, busy }
}
