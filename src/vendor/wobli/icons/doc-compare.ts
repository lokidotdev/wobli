// Doc Compare
import { line, rect } from '../engine.ts'
import { EASY, IN } from '../motions.ts'
import { EXT, FACE, LINE, glow, page, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Track } from '../engine.ts'
import type { Page } from '../parts.ts'

// Two versions of a document stand side by side. The changed lines light up in pairs, top to bottom: what was taken out
// highlights on the old version and what replaced it on the new one a beat later. A sparkle answers the last pair. After the
// hold the highlights shrink back, last pair first.
const OLD: Page = { x: -178, y: -150, w: 168, h: 250, fold: 34 }
const NEW: Page = { x: 14, y: -128, w: 168, h: 250, fold: 34 }
const ROWS = [34, 70, 106, 142, 178, 214] // each line's y from the page's top
const LENGTH = [118, 96, 124, 80, 110, 70]
const CHANGED = [1, 3, 4] // the lines that differ
const FIRST = 14 // the first pair lights
const PAIR_GAP = 14
const LAG = 5 // the new version's highlight follows the old one's
const GROW = 12
const LAST = FIRST + PAIR_GAP * (CHANGED.length - 1) + LAG + GROW
const SHRINK = 132
const HL_H = 22

const lines = (p: Page): ReadonlyArray<Shape> => ROWS.map((y, i): Shape => ({ d: line([p.x + 22, p.y + y], [p.x + 22 + LENGTH[i], p.y + y]), line: 4 }))

// a highlight growing from the line's left end along it, and shrinking back
const highlight = (p: Page, row: number, t: number, back: number, fill: Shape['fill']): Layer => {
  const [x, y, w] = [p.x + 14, p.y + ROWS[row] - HL_H / 2, LENGTH[row] + 16]
  const at = (k: number) => rect(x, y, Math.max(w * k, 12), HL_H, 6)
  const d: Track<string> = [[t, at(0), EASY], [t + GROW, at(1), 0], [back, at(1), IN], [back + GROW, at(0)]]
  return { parent: 'face', ip: t, op: back + GROW, shapes: [{ d, fill, depth: 0.2 }, { d: line([p.x + 22, p.y + ROWS[row]], [p.x + 22 + LENGTH[row], p.y + ROWS[row]]), line: 4 }] }
}

const docCompare: Icon = {
  name: 'doc-compare',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 268], s: [100, 100], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [...page(OLD), ...lines(OLD), ...page(NEW), ...lines(NEW)] },
    ...CHANGED.flatMap((row, i) => {
      const t = FIRST + i * PAIR_GAP
      const back = SHRINK + (CHANGED.length - 1 - i) * 4
      return [highlight(OLD, row, t, back, 'hot'), highlight(NEW, row, t + LAG, back + 2, 'ok')]
    }),
    glow('root', [180, -190], 22, popIn(LAST + 2, SHRINK - 8)),
    glow('root', [-210, -60], 15, popIn(LAST + 8, SHRINK - 2)),
  ],
}

export default docCompare
