import { useState } from 'react'
import { API_BASE_URL, type ApiError } from '../../api/client'
import { Button } from '../Button'
import { Icon } from '../Icon'
import './Chat.css'

function copyFor(error: ApiError) {
  switch (error.kind) {
    case 'unavailable':
      return {
        title: 'Layanan tanya-jawab belum aktif',
        text: unavailableMessage(error),
        warning: true,
      }
    case 'network':
      return {
        title: 'Backend tidak bisa dihubungi',
        text: `Pastikan backend berjalan di ${API_BASE_URL} dan CORS mengizinkan origin frontend ${window.location.origin}.`,
        warning: false,
      }
    case 'validation':
      return { title: 'Pertanyaan tidak valid', text: error.message, warning: true }
    default:
      return {
        title: 'Jawaban gagal disusun',
        text: 'Model atau GraphDB tidak merespons tepat waktu. Pertanyaan Anda tidak hilang.',
        warning: false,
      }
  }
}

function unavailableMessage(error: ApiError) {
  if (error.message.includes('GEMINI__API_KEY is not set')) {
    return 'Backend belum membaca API key Gemini. Periksa GEMINI__API_KEY di .env backend, lalu mulai ulang backend.'
  }
  if (error.message.includes('GEMINI__MODEL is not set')) {
    return 'Backend belum membaca model Gemini. Periksa GEMINI__MODEL di .env backend, lalu mulai ulang backend.'
  }
  return 'Server terhubung, tetapi pipeline GraphRAG belum siap. Lihat detail error untuk penyebabnya.'
}

export function ErrorCard({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  const [open, setOpen] = useState(false)
  const c = copyFor(error)
  return (
    <article className={`card error-card ${c.warning ? 'error-card--warning' : ''}`} role="alert">
      <div className="error-card__head">
        <Icon name="alert" />
        <h3 className="t-label">{c.title}</h3>
      </div>
      <p className="t-body-m">{c.text}</p>
      {open && (
        <pre className="error-card__detail t-code">
          {[
            error.status ? `HTTP ${error.status}` : null,
            error.errorName,
            error.message,
            error.requestId ? `request_id: ${error.requestId}` : null,
          ]
            .filter(Boolean)
            .join('\n')}
        </pre>
      )}
      <div className="error-card__actions">
        {error.kind !== 'validation' && (
          <Button icon="refresh" onClick={onRetry}>
            Coba lagi
          </Button>
        )}
        <Button variant="ghost" icon="code" onClick={() => setOpen((v) => !v)}>
          {open ? 'Sembunyikan detail' : 'Lihat detail error'}
        </Button>
      </div>
    </article>
  )
}
