// Cohort Grid
import { line, rect } from '../engine.ts'
import { EXT, FACE, LINE, glow, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A cohort table: one row per signup week, each a cell shorter than the one above, so the cells make a staircase triangle.
// Column by column, week zero first, the cells pop up out of their wells, shaded darker where more users stayed. A sparkle
// lands as the last column fills. After a hold the cells sink back into their wells in the same order.
const N = 5
const CELL = 40
const GAP = 8
const SPAN = N * CELL + (N - 1) * GAP
const X0 = -SPAN / 2 + 26 // the grid's left edge, leaving room for the row labels
const Y0 = -SPAN / 2 + 10
const at = (k: number, x0: number) => x0 + k * (CELL + GAP)
const MID = (i: number, j: number): Vec => [at(i, X0) + CELL / 2, at(j, Y0) + CELL / 2]
// each column's shade: retention falling with age
const SHADE: ReadonlyArray<Shape['fill']> = ['deep', 'main', 'main', 'tint', 'tint']
const FILL = 8 // the first column starts
const STEP = 12 // frames between columns
const ROW_STEP = 3 // a column fills top to bottom
const DRAIN = 128
const DRAIN_STEP = 4
const LAST = FILL + (N - 1) * STEP + 10

const cell = (i: number, j: number): Layer => {
  const c = MID(i, j)
  return {
    parent: 'board',
    a: c,
    p: c,
    s: popScale(FILL + i * STEP + j * ROW_STEP, DRAIN + i * DRAIN_STEP + j),
    shapes: [{ d: rect(at(i, X0) + 3, at(j, Y0) + 3, CELL - 6, CELL - 6, 8), fill: SHADE[i], depth: 0.55 }],
  }
}
// the staircase: row j has N - j cells
const SLOTS = Array.from({ length: N }, (_, j) => Array.from({ length: N - j }, (_, i) => [i, j] as const)).flat()

const cohortGrid: Icon = {
  name: 'cohort-grid',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], shapes: [] },
    {
      id: 'board',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-SPAN / 2 - 34, Y0 - 52, SPAN + 80, SPAN + 76, 26), fill: 'white', depth: 1 },
        // the column header and the row labels
        ...Array.from({ length: N }, (_, i): Shape => ({ d: line([at(i, X0) + 10, Y0 - 24], [at(i, X0) + CELL - 10, Y0 - 24]), line: 4 })),
        ...Array.from({ length: N }, (_, j): Shape => ({ d: line([X0 - 42, at(j, Y0) + CELL / 2], [X0 - 16, at(j, Y0) + CELL / 2]), line: 4 })),
        ...SLOTS.map(([i, j]): Shape => ({ d: rect(at(i, X0), at(j, Y0), CELL, CELL, 10), fill: 'grey', line: 4 })),
      ],
    },
    ...SLOTS.map(([i, j]) => cell(i, j)),
    glow('root', [150, -120], 22, popIn(LAST, DRAIN - 10)),
    glow('root', [160, 60], 14, popIn(LAST + 8, DRAIN - 4)),
  ],
}

export default cohortGrid
