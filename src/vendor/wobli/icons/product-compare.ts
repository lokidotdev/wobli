// Product Compare
import { ellipse, line, poly, rect, star } from '../engine.ts'
import { EXT, FACE, LINE, check, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// Two product cards stand side by side, each with three feature rows. Row by row a mark pops onto each card: checks for what
// it has, a grey dash for what it lacks. When the rows are filled the card with every check lifts and a gold star lands on
// its corner. After a hold the star and the marks shrink away, last row first.
const W = 150
const H = 270
const CARDS = [-W - 10, 10] // each card's left edge
const TOP = -H / 2
const ROWS = [30, 70, 110]
const HAS: ReadonlyArray<ReadonlyArray<boolean>> = [
  [true, true, true],
  [true, false, true],
]
const WIN = 0
const MARK_R = 15
const FILL = 10 // the first row's marks
const ROW_STEP = 16
const SIDE_STEP = 6
const CROWN = FILL + ROW_STEP * 2 + SIDE_STEP + 14 // the winner lifts, the star lands
const CLEAR = 128
const markAt = (c: number, r: number): Vec => [CARDS[c] + W - 30, ROWS[r]]

const mark = (c: number, r: number): Layer => {
  const at = markAt(c, r)
  const has = HAS[c][r]
  return {
    parent: c === WIN ? 'winner' : 'face',
    a: at,
    p: at,
    s: popScale(FILL + r * ROW_STEP + c * SIDE_STEP, CLEAR + (2 - r) * 4 + c * 2),
    shapes: has
      ? [{ d: ellipse(at[0], at[1], MARK_R), fill: 'ok', depth: 0.4 }, { d: check(at, MARK_R), line: 5, round: true }]
      : [{ d: ellipse(at[0], at[1], MARK_R), fill: 'grey', depth: 0.4 }, { d: line([at[0] - 7, at[1]], [at[0] + 7, at[1]]), line: 5, round: true }],
  }
}

const card = (c: number, product: ReadonlyArray<Shape>): ReadonlyArray<Shape> => {
  const x = CARDS[c]
  return [
    { d: rect(x, TOP, W, H, 24), fill: 'white', depth: 1 },
    { d: rect(x + 14, TOP + 14, W - 28, 104, 16), fill: 'tint', depth: 0.25 },
    ...product,
    { d: line([x + 18, TOP + 140], [x + W - 50, TOP + 140]), line: 7, round: true },
    ...ROWS.map((y): Shape => ({ d: line([x + 18, y], [x + W - 60, y]), line: 4, round: true })),
  ]
}
const [L, R] = [CARDS[0] + W / 2, CARDS[1] + W / 2]
const PRODUCT_Y = TOP + 66
const STAR: Vec = [CARDS[WIN] + W - 12, TOP + 10]

const productCompare: Icon = {
  name: 'product-compare',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [98, 98], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the winner lifts on the crown, settles after the hold
    { id: 'winner', parent: 'face', a: [L, H / 2], p: [L, H / 2], m: { s: outAndBack<Vec>([100, 100], [106, 106], CROWN - 4, 12, CLEAR + 8, 14) }, shapes: card(0, [{ d: ellipse(L, PRODUCT_Y, 34), fill: 'gold', depth: 0.6 }, { d: ellipse(L, PRODUCT_Y, 14), fill: 'white', line: 4 }]) },
    { parent: 'face', shapes: card(1, [{ d: poly([[R, PRODUCT_Y - 36], [R + 36, PRODUCT_Y + 28], [R - 36, PRODUCT_Y + 28]], 8), fill: 'main', depth: 0.6 }]) },
    ...[0, 1].flatMap((c) => [0, 1, 2].map((r) => mark(c, r))),
    { parent: 'winner', a: STAR, p: STAR, s: popScale(CROWN, CLEAR - 6), shapes: [{ d: star(STAR[0], STAR[1], 30, 0.5, 5, 3), fill: 'gold', depth: 0.5 }] },
    glow('root', [-200, -150], 20, popIn(CROWN + 6, CLEAR - 16)),
    glow('root', [190, -120], 14, popIn(CROWN + 12, CLEAR - 10)),
  ],
}

export default productCompare
