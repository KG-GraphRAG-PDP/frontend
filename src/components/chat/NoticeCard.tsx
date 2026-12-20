import type { QueryResponse } from '../../api/types'
import { CourthouseIllustration } from '../Illustrations'
import './Chat.css'

/** Jawaban baku backend: pertanyaan di luar cakupan atau data tidak ditemukan. */
export function NoticeCard({ response }: { response: QueryResponse }) {
  const outOfScope = response.intent === 'out_of_scope'
  return (
    <article className="card notice" aria-label="Jawaban">
      <CourthouseIllustration variant="light" width={150} />
      <div className="notice__text">
        <h3 className="t-label">
          {outOfScope ? 'Di luar cakupan' : 'Tidak ditemukan di knowledge graph'}
        </h3>
        <p className="t-body-m">{response.answer}</p>
        {!outOfScope && (
          <p className="t-body-s">Coba sebut Pasal, aktor, atau istilah yang lebih spesifik.</p>
        )}
      </div>
    </article>
  )
}
