import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { QUERY_MAX_CHARS, QUERY_MIN_CHARS } from '../api/client'
import { Button } from './Button'
import { Icon } from './Icon'
import './Composer.css'

interface ComposerProps {
  value: string
  onChange: (value: string) => void
  onSubmit: (question: string) => void
  busy?: boolean
  elevated?: boolean
  autoFocus?: boolean
  placeholder?: string
}

export function Composer({
  value,
  onChange,
  onSubmit,
  busy = false,
  elevated = false,
  autoFocus = false,
  placeholder = 'Tanyakan apa saja tentang UU No. 27 Tahun 2022…',
}: ComposerProps) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const errorId = useId()
  const [error, setError] = useState<string | null>(null)
  const length = value.trim().length

  // Tinggi textarea mengikuti isi.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [value])

  function submit(event?: FormEvent) {
    event?.preventDefault()
    if (busy) return
    if (length < QUERY_MIN_CHARS || length > QUERY_MAX_CHARS) {
      setError(`Pertanyaan minimal ${QUERY_MIN_CHARS} karakter (maks. ${QUERY_MAX_CHARS}).`)
      ref.current?.focus()
      return
    }
    setError(null)
    onSubmit(value.trim())
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  const nearLimit = length > QUERY_MAX_CHARS - 100

  return (
    <div>
      <form
        className={`composer ${error ? 'composer--invalid' : ''} ${elevated ? 'composer--elevated' : ''}`}
        onSubmit={submit}
      >
        <label className="sr-only" htmlFor={`${errorId}-input`}>
          Pertanyaan
        </label>
        <textarea
          id={`${errorId}-input`}
          ref={ref}
          className="composer__input t-body-l"
          rows={1}
          value={value}
          placeholder={placeholder}
          autoFocus={autoFocus}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(e) => {
            onChange(e.target.value)
            if (error) setError(null)
          }}
          onKeyDown={onKeyDown}
        />
        <div className="composer__bar t-body-s">
          <span className="composer__lang">
            <Icon name="globe" size={16} />
            ID / EN otomatis
          </span>
          <span className={`composer__hint ${nearLimit ? 'composer__hint--warn' : ''}`}>
            {nearLimit
              ? `${length}/${QUERY_MAX_CHARS} karakter`
              : `${QUERY_MIN_CHARS}–${QUERY_MAX_CHARS} karakter · Enter untuk kirim`}
          </span>
          <Button type="submit" icon="send" disabled={busy}>
            Tanyakan
          </Button>
        </div>
      </form>
      {error && (
        <p id={errorId} className="composer__error t-body-s" role="alert">
          <Icon name="alert" size={16} />
          {error}
        </p>
      )}
    </div>
  )
}
