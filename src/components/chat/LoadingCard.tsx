import { useEffect, useState } from 'react'
import { Button } from '../Button'
import { Icon } from '../Icon'
import './Chat.css'

const STEPS = [
  { label: 'Membuat query SPARQL dengan Gemini', until: 6 },
  { label: 'Menjalankan query di GraphDB', until: 14 },
  { label: 'Menyusun jawaban bersitasi', until: Infinity },
]

/**
 * Backend tidak streaming, jadi tahap ditampilkan berdasarkan waktu tunggu
 * (perkiraan) agar pengguna tahu prosesnya masih berjalan.
 */
export function LoadingCard({ startedAt, onCancel }: { startedAt: Date; onCancel: () => void }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(t)
  }, [])
  const elapsed = Math.max(0, (now - startedAt.getTime()) / 1000)
  const active = STEPS.findIndex((s) => elapsed < s.until)
  const progress = Math.min(95, (elapsed / 45) * 100)

  return (
    <article className="card loading" aria-busy="true" aria-live="polite">
      <div className="loading__head">
        <span className="t-label">Mencari di knowledge graph…</span>
        <span className="t-body-s">{Math.floor(elapsed)} dtk</span>
      </div>
      <ol className="steps t-body-m">
        {STEPS.map((step, i) => {
          const state = i < active ? 'done' : i === active ? 'active' : 'pending'
          return (
            <li key={step.label} className={`step step--${state}`}>
              <span className="step__dot">{state === 'done' && <Icon name="check" size={14} />}</span>
              {step.label}
            </li>
          )
        })}
      </ol>
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
        <div className="progress__bar" style={{ width: `${progress}%` }} />
      </div>
      <div className="loading__actions t-body-s">
        <span>Biasanya 10–45 detik.</span>
        <Button variant="secondary" icon="stop" onClick={onCancel}>
          Batalkan
        </Button>
      </div>
    </article>
  )
}
