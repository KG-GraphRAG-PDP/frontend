import { Composer } from '../components/Composer'
import { Icon } from '../components/Icon'
import type { IconName } from '../components/icons'
import { CourthouseIllustration, SkylineIllustration } from '../components/Illustrations'
import { SuggestionCard } from '../components/SuggestionCard'
import { useImageAvailable } from '../hooks/useImageAvailable'
import { EXAMPLE_QUESTIONS } from './examples'
import './HomePage.css'

const HERO_IMAGE = '/hero-courthouse.jpg'

const STEPS: { icon: IconName; title: string; text: string }[] = [
  { icon: 'message', title: '1 · Anda bertanya', text: 'Dalam Bahasa Indonesia atau Inggris, 3–1000 karakter.' },
  {
    icon: 'database',
    title: '2 · SPARQL di GraphDB',
    text: 'Gemini menerjemahkan pertanyaan menjadi query, lalu dijalankan pada graf UU PDP.',
  },
  {
    icon: 'book',
    title: '3 · Jawaban bersitasi',
    text: 'Jawaban hanya dari baris hasil query; setiap fakta ditandai [G1], [G2], …',
  },
]

interface HomePageProps {
  draft: string
  onDraftChange: (value: string) => void
  onAsk: (question: string) => void
  busy: boolean
}

export function HomePage({ draft, onDraftChange, onAsk, busy }: HomePageProps) {
  const hasPhoto = useImageAvailable(HERO_IMAGE)

  return (
    <main className="home">
      <section className={`hero ${hasPhoto ? 'hero--photo' : ''}`} aria-labelledby="hero-title">
        {hasPhoto === false && (
          <>
            <div className="hero__glow" />
            <div className="hero__art">
              <CourthouseIllustration variant="dark" width={480} />
            </div>
            <SkylineIllustration variant="dark" className="hero__skyline" />
          </>
        )}
        <div className="hero__content">
          <p className="hero__overline t-overline">GraphRAG · Knowledge Graph UU PDP</p>
          <h1 id="hero-title" className="hero__title t-display">
            Tanya apa saja tentang Undang-Undang Pelindungan Data Pribadi
          </h1>
          <p className="hero__lead t-body-l">
            Setiap jawaban disusun hanya dari knowledge graph UU No. 27 Tahun 2022 dan disertai
            rujukan Pasal yang bisa Anda periksa sendiri.
          </p>
          <Composer value={draft} onChange={onDraftChange} onSubmit={onAsk} busy={busy} elevated autoFocus />
        </div>
      </section>

      <section className="how" aria-labelledby="how-title">
        <h2 id="how-title" className="how__label t-overline">
          Bagaimana jawaban dibuat
        </h2>
        <ol className="how__steps" role="list" style={{ listStyle: 'none', padding: 0 }}>
          {STEPS.map((step) => (
            <li key={step.title} className="how__step">
              <span className="how__badge">
                <Icon name={step.icon} size={24} />
              </span>
              <div>
                <h3 className="t-h3">{step.title}</h3>
                <p className="t-body-m">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="examples" aria-labelledby="examples-title">
        <div className="examples__head">
          <div>
            <h2 id="examples-title" className="t-h2">
              Mulai dari contoh pertanyaan
            </h2>
            <p className="t-body-m">Klik kartu untuk langsung bertanya.</p>
          </div>
          <dl className="stats">
            {[
              ['16', 'Bab'],
              ['76', 'Pasal'],
              ['6.196', 'triple RDF'],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="t-body-s">{label}</dt>
                <dd className="t-h2">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="examples__grid">
          {EXAMPLE_QUESTIONS.map((item) => (
            <SuggestionCard key={item.question} {...item} onAsk={onAsk} disabled={busy} />
          ))}
        </div>
      </section>

      <footer className="footer t-body-s">
        <span>
          Informasi hukum, bukan nasihat hukum. Jawaban hanya bersumber dari knowledge graph UU No.
          27 Tahun 2022.
        </span>
        <span>Tugas Knowledge Graph · 2026</span>
      </footer>
    </main>
  )
}
