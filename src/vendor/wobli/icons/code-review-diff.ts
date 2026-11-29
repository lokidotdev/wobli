// Code Review Diff
import { ellipse, line, pill, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, hit, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A diff in review: a red line marked for removal sits above its green replacement. The red line folds away to its left edge,
// the green line rises into its place and the rest of the file follows it up. Then an approve badge lands on the card's corner
// with a reviewer's avatar, and the card takes it. After a hold the badge goes and the diff unfolds back the way it came.
const CARD = { x: -176, y: -146, w: 352, h: 292 }
const GUTTER = CARD.x + 52
const ROW_H = 44
const ROW0 = CARD.y + 76
const row = (i: number) => ROW0 + i * ROW_H
const ROW_W = CARD.w - 92
const FOLD = 14 // the red line folds away
const FOLD_LEN = 12
const RISE = FOLD + 8 // the green line and the rest move up
const RISE_LEN = 16
const APPROVE = RISE + RISE_LEN + 8
const CLEAR = 128 // the badge goes
const BACK = CLEAR + 8 // the diff unfolds
const BADGE: Vec = [CARD.x + CARD.w - 18, CARD.y + 16]

const code = (y: number, w: number): Shape => ({ d: line([GUTTER + 22, y], [GUTTER + 22 + w, y]), line: 6, round: true })
const gutter = (y: number): Shape => ({ d: line([CARD.x + 22, y], [CARD.x + 36, y]), line: 4, round: true })

// a diff row: tinted bar, its sign in the gutter, its code
const diffRow = (y: number, fill: Shape['fill'], plus: boolean, w: number): ReadonlyArray<Shape> => [
  { d: rect(CARD.x + 12, y - 17, CARD.w - 24, 34, 10), fill, depth: 0.2 },
  { d: line([CARD.x + 22, y], [CARD.x + 40, y]), line: 5, round: true },
  ...(plus ? [{ d: line([CARD.x + 31, y - 9], [CARD.x + 31, y + 9]), line: 5, round: true } as Shape] : []),
  code(y, w),
]

const up = (t: number): Layer['m'] => ({ p: [[t, [0, 0], SOFT], [t + RISE_LEN, [0, -ROW_H], 0], [BACK + 6, [0, -ROW_H], IN], [BACK + 6 + RISE_LEN, [0, 0]]] })

const codeReviewDiff: Icon = {
  name: 'code-review-diff',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [96, 96], m: hit(APPROVE, [0, 6], 0.6), shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 26), fill: 'white', depth: 1 },
        { d: line([CARD.x + 22, CARD.y + 32], [CARD.x + 120, CARD.y + 32]), line: 7, round: true },
        { d: line([GUTTER + 6, CARD.y + 52], [GUTTER + 6, CARD.y + CARD.h - 16]), line: 3 },
        gutter(row(0)),
        code(row(0), 150),
      ],
    },
    // the red line: folds away to its left edge
    { parent: 'face', a: [CARD.x + 12, row(1)], p: [CARD.x + 12, row(1)], s: outAndBack<Vec>([100, 100], [0, 100], FOLD, FOLD_LEN, BACK, FOLD_LEN), shapes: diffRow(row(1), 'hot', false, 190) },
    // the green line and the rest of the file: rise into the gap
    { parent: 'face', m: up(RISE), shapes: diffRow(row(2), 'ok', true, 170) },
    { parent: 'face', m: up(RISE + 3), shapes: [gutter(row(3)), code(row(3), 120)] },
    { parent: 'face', m: up(RISE + 6), shapes: [gutter(row(4)), code(row(4), 200)] },
    // the approve badge with the reviewer beside it
    {
      parent: 'face',
      a: BADGE,
      p: BADGE,
      s: popScale(APPROVE, CLEAR),
      shapes: [
        { d: pill(BADGE[0] - 104, BADGE[1] - 22, 96, 44), fill: 'white', depth: 0.4 },
        { d: ellipse(BADGE[0] - 80, BADGE[1], 13), fill: 'main', depth: 0.2 },
        { d: line([BADGE[0] - 60, BADGE[1]], [BADGE[0] - 30, BADGE[1]]), line: 5, round: true },
        ...checkBadge(BADGE, 30, 0.6),
      ],
    },
    glow('root', [-190, -170], 20, popIn(APPROVE + 6, CLEAR - 16)),
    glow('root', [-200, 130], 14, popIn(APPROVE + 12, CLEAR - 10)),
  ],
}

export default codeReviewDiff
