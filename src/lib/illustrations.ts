/** Geometri ilustrasi vektor (sama dengan komponen illustration/* di Figma). */

export interface Rect {
  x: number
  y: number
  w: number
  h: number
  fill: 'back' | 'front' | 'window'
  opacity?: number
}

function seeded(seed: number) {
  let r = seed
  return () => (r = (r * 16807) % 2147483647) / 2147483647
}

/** Siluet kota 1440×260 dengan gedung pengadilan di tengah. */
export function skylineRects(seed = 11): Rect[] {
  const W = 1440
  const H = 260
  const rnd = seeded(seed)
  const rects: Rect[] = []
  let x = 0
  while (x < W) {
    const w = 40 + rnd() * 70
    const h = 70 + rnd() * 150
    rects.push({ x, y: H - h, w, h, fill: 'back' })
    if (rnd() > 0.6) rects.push({ x: x + w / 2 - 2, y: H - h - 24, w: 4, h: 24, fill: 'back' })
    x += w + 2
  }
  x = -10
  while (x < W) {
    const w = 50 + rnd() * 90
    const h = 40 + rnd() * 110
    const y = H - h
    if (Math.abs(x + w / 2 - 720) < 90) {
      x = 812
      continue
    }
    rects.push({ x, y, w, h, fill: 'front' })
    for (let wy = y + 12; wy < H - 14; wy += 16)
      for (let wx = x + 8; wx < x + w - 10; wx += 14)
        if (rnd() > 0.55)
          rects.push({ x: wx, y: wy, w: 5, h: 7, fill: 'window', opacity: 0.15 + rnd() * 0.35 })
    x += w + 3
  }
  return rects
}

/** X kolom gedung pengadilan (6 pilar). */
export const COURTHOUSE_COLUMNS = Array.from({ length: 6 }, (_, i) =>
  Math.round(96 + (i * (438 - 96)) / 5),
)
