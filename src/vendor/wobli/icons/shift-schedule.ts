// Shift Schedule
import { ellipse, line, pill, poly, rect } from '../engine.ts'
import { deal, twinkle } from '../motions.ts'
import { EXT, FACE, LINE, glow, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// An empty week: five day columns, three rows of shift slots. Shift blocks are dealt in from the right one after another,
// growing as they swoop in level and settling into their days, all speed up front; a sparkle lands with the last. After the
// hold the blocks pop away, first placed first gone, and the empty week loops.
const COLS = 5
const ROWS = 3
const CELL = { w: 50, h: 48, gx: 58, gy: 58 }
const COL_X = (c: number) => -142 + c * CELL.gx
const ROW_Y = (r: number) => -60 + r * CELL.gy

// each shift: its row, first day, how many days, colour
const SHIFTS: ReadonlyArray<readonly [number, number, number, Shape['fill']]> = [
  [0, 0, 2, 'main'],
  [1, 2, 3, 'gold'],
  [2, 1, 2, 'ok'],
  [0, 3, 2, 'main'],
]
const DEAL = 12 // the first block is dealt
const DEAL_GAP = 10
const FROM: Vec = [230, -50] // where the blocks swoop in from, past the board's right edge
const LAST = DEAL + DEAL_GAP * (SHIFTS.length - 1) + 26 // the last block has all but settled
const CLEAR = 130 // the blocks pop away in the order they came
const CLEAR_GAP = 4

const block = ([row, day, span, fill]: (typeof SHIFTS)[number], i: number): Layer => {
  const [x, y] = [COL_X(day) + 2, ROW_Y(row) + 2]
  const w = span * CELL.gx - (CELL.gx - CELL.w) - 4
  const h = CELL.h - 4
  const mid: Vec = [x + w / 2, y + h / 2]
  const start = DEAL + i * DEAL_GAP
  return {
    parent: 'board',
    a: mid,
    p: mid,
    m: [deal(FROM, 14, start), twinkle(start), twinkle(CLEAR + i * CLEAR_GAP, true)],
    shapes: [
      { d: rect(x, y, w, h, 12), fill, depth: 0.6 },
      { d: ellipse(x + 22, mid[1], 10), fill: 'white', depth: 0.2 },
      { d: line([x + 42, mid[1]], [x + w - 16, mid[1]]) },
    ],
  }
}

const shiftSchedule: Icon = {
  name: 'shift-schedule',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 256], s: [94, 94], shapes: [] },
    {
      id: 'board',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-164, -136, 328, 272, 26), fill: 'white', depth: 1 },
        { d: poly([[-164, -136], [164, -136], [164, -82], [-164, -82]], [26, 26, 0, 0]), fill: 'deep' },
        ...Array.from({ length: COLS }, (_, c): Shape => ({ d: pill(COL_X(c) + 11, -116, 28, 14), fill: 'white' })),
        ...Array.from({ length: COLS * ROWS }, (_, k): Shape => ({ d: rect(COL_X(k % COLS), ROW_Y(Math.floor(k / COLS)), CELL.w, CELL.h, 10), fill: 'paper', depth: 0.2 })),
      ],
    },
    ...SHIFTS.map(block),
    glow('root', [190, -150], 22, popIn(LAST, CLEAR - 6)),
    glow('root', [-200, -110], 15, popIn(LAST + 6, CLEAR)),
  ],
}

export default shiftSchedule
