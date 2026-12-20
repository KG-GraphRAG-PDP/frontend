import { useMemo } from 'react'
import { buildGraph, type NodeKind } from '../../lib/evidence'

const W = 412
const H = 420

const STYLE: Record<NodeKind, { fill: string; stroke: string; r: number }> = {
  concept: { fill: '#0e1f30', stroke: '#26364c', r: 16 },
  norm: { fill: '#f3ecdf', stroke: '#9a7a45', r: 14 },
  provision: { fill: '#dce4ee', stroke: '#234896', r: 12 },
}

export function GraphView({ rows }: { rows: Record<string, string>[] }) {
  const { nodes, edges } = useMemo(() => buildGraph(rows, W, H), [rows])
  const pos = new Map(nodes.map((n) => [n.id, n]))

  if (nodes.length === 0) {
    return <p className="t-body-m">Hasil query tidak berisi IRI, jadi tidak ada graf untuk ditampilkan.</p>
  }

  return (
    <>
      <svg className="graph" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Graf hasil query">
        {edges.map((e) => {
          const a = pos.get(e.from)!
          const b = pos.get(e.to)!
          return (
            <g key={`${e.from}-${e.to}`}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#26364c" strokeOpacity="0.35" />
              <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 4} fontSize="9" fill="#8c8888" textAnchor="middle">
                {e.label}
              </text>
            </g>
          )
        })}
        {nodes.map((n) => {
          const s = STYLE[n.kind]
          const label = n.label.length > 26 ? `${n.label.slice(0, 25)}…` : n.label
          return (
            <g key={n.id}>
              <title>{n.id}</title>
              <circle cx={n.x} cy={n.y} r={s.r} fill={s.fill} stroke={s.stroke} strokeWidth="1.5" />
              <text x={n.x} y={n.y + s.r + 14} fontSize="11" fontWeight="600" fill="#211f1f" textAnchor="middle">
                {label}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="legend t-body-s">
        <span>
          <i style={{ background: STYLE.concept.fill }} /> Aktor / konsep
        </span>
        <span>
          <i style={{ background: STYLE.norm.fill }} /> Norma
        </span>
        <span>
          <i style={{ background: STYLE.provision.fill }} /> Ketentuan
        </span>
      </div>
    </>
  )
}
