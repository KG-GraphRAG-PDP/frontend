import { useMemo } from 'react'
import { COURTHOUSE_COLUMNS, skylineRects } from '../lib/illustrations'

const PALETTE = {
  light: { stroke: '#26364c', fillA: '#eef1f4', fillB: '#ffffff', accent: '#9a7a45' },
  dark: { stroke: '#c9b48a', fillA: '#162448', fillB: '#1b2f55', accent: '#e2cfa3' },
}

export function CourthouseIllustration({
  variant = 'light',
  width = 180,
}: {
  variant?: 'light' | 'dark'
  width?: number
}) {
  const c = PALETTE[variant]
  return (
    <svg width={width} viewBox="0 0 560 340" fill="none" aria-hidden="true">
      <path d="M280 14V52" stroke={c.stroke} strokeWidth="2" />
      <path d="M281 16L306 24L281 32Z" fill={c.accent} />
      <path d="M70 130L280 52L490 130Z" fill={c.fillA} stroke={c.stroke} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M114 122L280 64L446 122Z" stroke={c.stroke} strokeWidth="1.2" opacity="0.5" strokeLinejoin="round" />
      <circle cx="280" cy="100" r="15" stroke={c.accent} strokeWidth="1.6" />
      <path d="M280 89V111M271 96H289M273 96L270 103H276ZM287 96L284 103H290Z" stroke={c.accent} strokeWidth="1.3" strokeLinejoin="round" />
      <rect x="62" y="130" width="436" height="26" fill={c.fillB} stroke={c.stroke} strokeWidth="2" />
      {Array.from({ length: 35 }, (_, i) => (
        <rect key={i} x={72 + i * 12} y="148" width="6" height="5" fill={c.stroke} opacity="0.45" />
      ))}
      <rect x="76" y="156" width="408" height="10" fill={c.fillA} stroke={c.stroke} strokeWidth="1.5" />
      <rect x="88" y="166" width="384" height="124" fill={c.fillA} opacity="0.55" />
      <path d="M264 290V236a16 16 0 0 1 32 0V290" fill={c.fillB} stroke={c.accent} strokeWidth="1.5" />
      {COURTHOUSE_COLUMNS.map((x) => (
        <g key={x}>
          <rect x={x - 5} y="166" width="36" height="8" fill={c.fillB} stroke={c.stroke} strokeWidth="1.5" />
          <rect x={x} y="174" width="26" height="108" fill={c.fillB} stroke={c.stroke} strokeWidth="1.5" />
          {[7, 13, 19].map((d) => (
            <path key={d} d={`M${x + d} 180V276`} stroke={c.stroke} strokeWidth="1" opacity="0.45" />
          ))}
          <rect x={x - 4} y="282" width="34" height="8" fill={c.fillB} stroke={c.stroke} strokeWidth="1.5" />
        </g>
      ))}
      <rect x="54" y="290" width="452" height="12" fill={c.fillA} stroke={c.stroke} strokeWidth="1.5" />
      <rect x="38" y="302" width="484" height="12" fill={c.fillA} stroke={c.stroke} strokeWidth="1.5" />
      <rect x="22" y="314" width="516" height="14" fill={c.fillA} stroke={c.stroke} strokeWidth="1.5" />
      <path d="M0 328H560" stroke={c.stroke} strokeWidth="1.5" opacity="0.6" />
    </svg>
  )
}

const SKY = {
  light: { back: '#e4e9ef', front: '#dce4ee', window: '#ffffff' },
  dark: { back: '#1b2f55', front: '#0b1826', window: '#f3ecdf' },
}

export function SkylineIllustration({
  variant = 'light',
  className,
}: {
  variant?: 'light' | 'dark'
  className?: string
}) {
  const rects = useMemo(() => skylineRects(variant === 'light' ? 11 : 7), [variant])
  const c = SKY[variant]
  const H = 260
  return (
    <svg
      className={className}
      viewBox="0 0 1440 260"
      preserveAspectRatio="xMidYMax slice"
      fill="none"
      aria-hidden="true"
    >
      {rects.map((r, i) => (
        <rect
          key={i}
          x={r.x.toFixed(0)}
          y={r.y.toFixed(0)}
          width={r.w.toFixed(0)}
          height={r.h.toFixed(0)}
          fill={c[r.fill]}
          opacity={r.opacity}
        />
      ))}
      <path d={`M630 ${H - 120}L720 ${H - 160}L810 ${H - 120}Z`} fill={c.front} />
      <rect x="630" y={H - 120} width="180" height="120" fill={c.front} />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={644 + i * 28} y={H - 108} width="8" height="96" fill={c.window} opacity="0.18" />
      ))}
    </svg>
  )
}
