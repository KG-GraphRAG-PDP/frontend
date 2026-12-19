import { useEffect, useState } from 'react'

/** true kalau gambar di `src` berhasil dimuat, false kalau gagal, null selama memuat. */
export function useImageAvailable(src: string): boolean | null {
  const [state, setState] = useState<{ src: string; ok: boolean | null }>({ src, ok: null })

  useEffect(() => {
    let alive = true
    const img = new Image()
    img.onload = () => alive && setState({ src, ok: true })
    img.onerror = () => alive && setState({ src, ok: false })
    img.src = src
    return () => {
      alive = false
    }
  }, [src])

  return state.src === src ? state.ok : null
}
