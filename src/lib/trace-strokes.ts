export interface Point {
  x: number
  y: number
}

const INK_ALPHA = 60
/** How far a stroke may hop over ink it already crossed */
const HOP_PX = 7
/** Pixels of trail that set the direction the pen is heading */
const TRAIL = 8
/** Shorter strokes that touch another one are thinning leftovers, not writing */
const SPUR_PX = 8

const NEIGHBORS = [
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
] as const

/**
 * Whether a pixel sits on the edge of the ink and can go without breaking the
 * line. `ring` is its neighbors, clockwise from the top
 */
const isWorn = (ring: number[], pass: number) => {
  const [n, , e, , s, , w] = ring
  const filled = ring.filter(Boolean).length
  const edges = ring.filter((ink, at) => !ink && ring[(at + 1) % 8]).length
  const isOpen =
    pass === 0
      ? !((n && e && s) || (e && s && w))
      : !((n && e && w) || (n && s && w))
  return filled >= 2 && filled <= 6 && edges === 1 && isOpen
}

/** Two-pass thinning: wears the ink down to lines one pixel wide */
const thin = (ink: Uint8Array, width: number) => {
  const around = NEIGHBORS.map(([dx, dy]) => dy * width + dx)
  const isInside = (at: number) =>
    at % width > 0 &&
    at % width < width - 1 &&
    at >= width &&
    at < ink.length - width
  let pixels = [...ink.keys()].filter((at) => ink[at] && isInside(at))
  let before = Number.POSITIVE_INFINITY

  while (pixels.length < before) {
    before = pixels.length
    for (const pass of [0, 1]) {
      const worn = pixels.filter((at) =>
        isWorn(
          around.map((offset) => ink[at + offset] ?? 0),
          pass
        )
      )
      for (const at of worn) {
        ink[at] = 0
      }
      pixels = pixels.filter((at) => ink[at])
    }
  }
}

/**
 * Recovers the pen strokes from a picture of handwriting, left to right. Each
 * one starts at a loose end and keeps going as straight as it can at crossings
 */
export const traceStrokes = ({ data, height, width }: ImageData): Point[][] => {
  const line = new Uint8Array(width * height)
  for (let at = 0; at < line.length; at++) {
    line[at] = (data[at * 4 + 3] ?? 0) > INK_ALPHA ? 1 : 0
  }
  thin(line, width)

  const left = new Set<number>()
  // Column by column, so the first match is always the leftmost
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      if (line[y * width + x]) {
        left.add(y * width + x)
      }
    }
  }
  const toPoint = (at: number): Point => ({
    x: at % width,
    y: Math.floor(at / width),
  })
  const isLooseEnd = (at: number) =>
    NEIGHBORS.filter(([dx, dy]) => left.has(at + dy * width + dx)).length < 2

  const findNext = (stroke: Point[]): number | undefined => {
    const pen = stroke.at(-1)
    const before = stroke.at(-TRAIL) ?? stroke[0]
    if (!(pen && before)) {
      return
    }
    const heading = Math.atan2(pen.y - before.y, pen.x - before.x)
    let best: number | undefined
    let bestCost = Number.POSITIVE_INFINITY
    for (let dy = -HOP_PX; dy <= HOP_PX; dy++) {
      for (let dx = -HOP_PX; dx <= HOP_PX; dx++) {
        const at = (pen.y + dy) * width + pen.x + dx
        if (!left.has(at)) {
          continue
        }
        const distance = Math.hypot(dx, dy)
        const straightness = Math.cos(Math.atan2(dy, dx) - heading)
        const touches = distance < 2
        if (!touches && (straightness < 0.7 || stroke.length < TRAIL)) {
          continue
        }
        const cost = distance + (stroke.length > 2 ? 3 * (1 - straightness) : 0)
        if (cost < bestCost) {
          best = at
          bestCost = cost
        }
      }
    }
    return best
  }

  const strokes: Point[][] = []
  while (left.size > 0) {
    const all = [...left]
    let at = all.find(isLooseEnd) ?? all[0]
    const stroke: Point[] = []
    while (at !== undefined) {
      left.delete(at)
      stroke.push(toPoint(at))
      at = findNext(stroke)
    }
    const isSpur =
      stroke.length < SPUR_PX &&
      strokes.some((other) =>
        other.some((point) =>
          stroke.some((p) => Math.hypot(p.x - point.x, p.y - point.y) < 3)
        )
      )
    if (!isSpur) {
      strokes.push(stroke)
    }
  }
  return strokes
}
