// Property Compare
import { line, rect } from '../engine.ts'
import { EXT, FACE, LINE, checkBadge, glow, house, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// Two listing cards stand side by side, a house on each and three stat rows below it. Row by row the stat bars grow out
// from their left ends, the second card a beat behind the first. When the last bar lands the card that comes out ahead
// lifts and a check pops onto its corner. After the hold the check goes, the card settles and the bars shrink back, last first.
const W = 150
const H = 290
const CARDS = [-W - 12, 12] // each card's left edge
const TOP = -H / 2
const ROWS = [34, 72, 110]
const SHARE: ReadonlyArray<ReadonlyArray<number>> = [
  [0.5, 0.78, 0.42],
  [0.9, 0.62, 0.96],
]
const WIN = 1
const BAR = { x: 44, h: 16, r: 8 } // bars start this far in from the card's left edge
const BAR_W = W - BAR.x - 18

const GROW = 12 // the first row's bars start growing
const ROW_STEP = 14
const SIDE_STEP = 6 // the second card's bar follows its neighbour
const GROW_LEN = 18
const PICK = GROW + ROW_STEP * 2 + SIDE_STEP + GROW_LEN + 2 // the last bar lands: the winner lifts, the check pops
const CLEAR = 130 // the check pops away and the winner settles
const SHRINK = CLEAR + 10 // bars shrink, last row first

const bar = (c: number, r: number, share: number) => rect(CARDS[c] + BAR.x, ROWS[r] - BAR.h / 2, Math.max(BAR.h, BAR_W * share), BAR.h, BAR.r)

const bars = (c: number): Layer => ({
  parent: c === WIN ? 'winner' : 'face',
  shapes: ROWS.flatMap((y, r): ReadonlyArray<Shape> => {
    const at = GROW + r * ROW_STEP + c * SIDE_STEP
    const back = SHRINK + (2 - r) * 5 + c * 2
    return [
      { d: bar(c, r, 1), fill: 'grey', depth: 0.2 },
      { d: outAndBack(bar(c, r, 0), bar(c, r, SHARE[c][r]), at, GROW_LEN, back, 14), fill: c === WIN ? 'ok' : 'main', depth: 0.3, line: 4 },
    ]
  }),
})

const card = (c: number): ReadonlyArray<Shape> => {
  const x = CARDS[c]
  return [
    { d: rect(x, TOP, W, H, 24), fill: 'white', depth: 1 },
    { d: rect(x + 14, TOP + 14, W - 28, 118, 16), fill: 'tint', depth: 0.25 },
    { d: line([x + 18, TOP + 154], [x + W - 50, TOP + 154]), line: 7, round: true },
    // a small ink mark at the head of each row: beds, baths, floor area
    ...ROWS.map((y): Shape => ({ d: rect(x + 18, y - 8, 16, 16, 4), fill: 'ink', line: false })),
  ]
}

// the house on the card's photo, standing on its own layer so the shared part keeps its numbers
const home = (c: number): Layer => ({ parent: c === WIN ? 'winner' : 'face', p: [CARDS[c] + W / 2, TOP + 118], shapes: house(62, 0.5) })

const STAR_AT: Vec = [CARDS[WIN] + W - 10, TOP + 8]

const propertyCompare: Icon = {
  name: 'property-compare',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [262, 262], s: [96, 96], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    { parent: 'face', shapes: card(0) },
    home(0),
    bars(0),
    // the winner lifts on the pick and settles after the hold
    {
      id: 'winner',
      parent: 'face',
      a: [CARDS[WIN] + W / 2, H / 2],
      p: [CARDS[WIN] + W / 2, H / 2],
      s: outAndBack<Vec>([100, 100], [106, 106], PICK - 4, 12, CLEAR + 4, 14),
      shapes: card(WIN),
    },
    home(WIN),
    bars(WIN),
    { parent: 'winner', a: STAR_AT, p: STAR_AT, s: popScale(PICK, CLEAR), shapes: checkBadge(STAR_AT, 30) },
    glow('root', [-220, -170], 20, popIn(PICK + 6, CLEAR - 14)),
    glow('root', [210, -150], 14, popIn(PICK + 12, CLEAR - 8)),
  ],
}

export default propertyCompare
