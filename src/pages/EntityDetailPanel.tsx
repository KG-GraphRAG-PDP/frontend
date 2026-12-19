import { useCallback, useState } from 'react'
import { ApiError, getEntityDetail } from '../api/client'
import { Button } from '../components/Button'
import { RouteLink } from '../components/RouteLink'
import { useExplorerQuery } from '../hooks/useExplorerQuery'
import { entityName, isIri, isPdpIri, shortIri } from '../lib/legal'
import { entityPath } from '../lib/routes'

interface EntityDetailProps {
  uri: string
  onNavigate: (href: string) => void
}

function ResourceLink({ uri, label, onNavigate }: EntityDetailProps & { label: string | null }) {
  const name = entityName(uri, label)
  if (isPdpIri(uri)) {
    return (
      <RouteLink className="explorer__link" href={entityPath(uri)} title={uri} onNavigate={onNavigate}>
        {name}
      </RouteLink>
    )
  }
  if (isIri(uri)) {
    return <a className="explorer__link" href={uri} title={uri} target="_blank" rel="noreferrer">{name}</a>
  }
  return <span title={uri}>{name}</span>
}

export function EntityDetailPanel({ uri, onNavigate }: EntityDetailProps) {
  const [inferred, setInferred] = useState(false)
  const load = useCallback((signal: AbortSignal) => getEntityDetail(uri, inferred, signal), [uri, inferred])
  const { result, retry } = useExplorerQuery(load)
  const entity = result?.status === 'done' ? result.data : undefined

  return (
    <>
      <header className="explorer__detail-head">
        <a className="explorer__back explorer__link t-body-s" href="#hasil-entitas">Kembali ke hasil</a>
        <h2 className="t-h3">{entityName(uri, entity?.label)}</h2>
        <p className="explorer__iri t-code">{uri}</p>
        <label className="explorer__inferred t-body-s">
          <input type="checkbox" checked={inferred} onChange={(event) => setInferred(event.target.checked)} />
          Sertakan hasil inferensi GraphDB
        </label>
      </header>
      {!result && <p className="explorer__status" role="status">Memuat detail…</p>}
      {result?.status === 'error' && (
        <div className="explorer__status" role="alert">
          {result.error instanceof ApiError && result.error.kind === 'not_found' ? (
            <p>Entitas ini tidak ditemukan di graf.</p>
          ) : (
            <>
              <p>{result.error instanceof Error ? result.error.message : 'Detail gagal dimuat.'}</p>
              <Button variant="secondary" onClick={retry}>Coba lagi</Button>
            </>
          )}
        </div>
      )}
      {entity && (
        <div className="explorer__detail-body">
          <section className="explorer__section">
            <h3 className="t-label">Tipe</h3>
            {entity.types.length ? (
              <ul className="explorer__types">
                {entity.types.map((type) => <li key={type.uri}><ResourceLink {...type} onNavigate={onNavigate} /></li>)}
              </ul>
            ) : <p>Tipe belum tersedia.</p>}
          </section>
          <section className="explorer__section">
            <h3 className="t-label">Properti</h3>
            {entity.properties.length ? (
              <dl className="explorer__relations">
                {entity.properties.map((group) => (
                  <div key={group.property}>
                    <dt className="t-label" title={group.property}>{group.property_label ?? shortIri(group.property)}</dt>
                    <dd>
                      <ul>
                        {group.values.map((value) => (
                          <li key={JSON.stringify([value.type, value.value, value.lang, value.datatype])}>
                            {value.type === 'uri' ? (
                              <ResourceLink uri={value.value} label={value.label} onNavigate={onNavigate} />
                            ) : (
                              <>
                                <span className="explorer__literal">{value.value}</span>
                                {value.lang ? (
                                  <span className="explorer__lang t-body-s">{value.lang}</span>
                                ) : value.datatype && value.datatype !== 'http://www.w3.org/2001/XMLSchema#string' && (
                                  <span className="explorer__lang t-body-s" title={value.datatype}>{shortIri(value.datatype)}</span>
                                )}
                              </>
                            )}
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                ))}
              </dl>
            ) : <p>Properti belum tersedia.</p>}
          </section>
          <section className="explorer__section">
            <h3 className="t-label">Rujukan masuk</h3>
            {entity.referenced_by.length ? (
              <dl className="explorer__relations">
                {entity.referenced_by.map((group) => (
                  <div key={group.property}>
                    <dt className="t-label" title={group.property}>{group.property_label ?? shortIri(group.property)}</dt>
                    <dd>
                      <ul>
                        {group.subjects.map((subject) => (
                          <li key={subject.uri}><ResourceLink {...subject} onNavigate={onNavigate} /></li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                ))}
              </dl>
            ) : <p>Belum ada entitas yang merujuk ke bagian ini.</p>}
            {entity.referenced_by_truncated && <p className="t-body-s">Backend menampilkan hingga 500 rujukan masuk.</p>}
          </section>
        </div>
      )}
    </>
  )
}
