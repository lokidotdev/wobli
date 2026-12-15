// Balance Reveal
import { ellipse, line, rect } from '../engine.ts'
import { EXT, FACE, LINE, glow, numeral, outAndBack, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A bank card shows its balance hidden behind dots, with a shut eye beside it. The eye button is pressed and opens; the dots
// flip away one after another and the figures flip in behind them, with a sparkle. After the hold the figures flip back to
// dots, and the eye shuts.
const PRESS = 10 // the eye button sinks
const RELEASE = 16
const PUSH: Vec = [-1.3, 5.9] // 6px of the extrusion: the button sinks along its own side
const FLIP = RELEASE + 4 // the first dot flips away
const FLIP_GAP = 5
const HALF = 6 // frames for half a flip
const DIGITS = [2, 4, 8, 0] // the balance, with a comma after the first
const SLOTS = 5 // four digits and a comma
const SLOT_X = (i: number) => -112 + i * 38
const ROW_Y = 26 // the balance's middle on the card
const LAST = FLIP + FLIP_GAP * (SLOTS - 1) + HALF * 2
const HIDE = 136 // the figures flip back to dots, last first
const EYE: Vec = [120, -66]

// what stands in a slot once revealed: a digit, or the comma
const figure = (i: number): ReadonlyArray<Shape> => {
  const x = SLOT_X(i)
  if (i === 1) return [{ d: line([x + 4, ROW_Y + 18], [x - 2, ROW_Y + 30]), line: 8, round: true }]
  const n = DIGITS[i === 0 ? 0 : i - 1]
  return [{ d: numeral(n, x - 13, ROW_Y - 22, 26, 44), line: 8 }]
}

// a slot flips: its dot folds shut, then the figure unfolds behind it; back again in reverse
const slot = (i: number): ReadonlyArray<Layer> => {
  const t = FLIP + i * FLIP_GAP
  const back = HIDE + (SLOTS - 1 - i) * FLIP_GAP
  const c: Vec = [SLOT_X(i), ROW_Y]
  return [
    { parent: 'card', a: c, p: c, s: outAndBack<Vec>([100, 100], [100, 0], t, HALF, back + HALF, HALF), shapes: [{ d: ellipse(c[0], c[1], 10), fill: 'ink', line: false }] },
    { parent: 'card', a: c, p: c, s: outAndBack<Vec>([100, 0], [100, 100], t + HALF, HALF, back, HALF), shapes: figure(i) },
  ]
}

const balanceReveal: Icon = {
  name: 'balance-reveal',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [100, 100], shapes: [] },
    {
      id: 'card',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-170, -116, 340, 232, 28), fill: 'deep', depth: 1 },
        { d: rect(-146, -90, 70, 16, 8), fill: 'white', depth: 0.2 },
        { d: rect(-146, -24, 250, 100, 18), fill: 'white', depth: 0.4 },
        { d: rect(-146, 88, 46, 14, 7), fill: 'gold', depth: 0.2 },
        { d: ellipse(EYE[0], EYE[1], 30), fill: 'grey', depth: 0.6 },
      ],
    },
    ...Array.from({ length: SLOTS }, (_, i) => slot(i)).flat(),
    // the eye button: sinks on the press; the shut lid gives way to an open eye
    {
      id: 'eye',
      parent: 'card',
      m: { p: outAndBack<Vec>([0, 0], PUSH, PRESS, 4, RELEASE, 6), x: outAndBack(0, -6, PRESS, 4, RELEASE, 6) },
      shapes: [{ d: ellipse(EYE[0], EYE[1], 26), fill: 'white', depth: 0.5 }],
    },
    { parent: 'eye', a: EYE, p: EYE, s: outAndBack<Vec>([100, 100], [100, 0], RELEASE, HALF, HIDE + 20, HALF), shapes: [{ d: `M${EYE[0] - 15} ${EYE[1] - 2}Q${EYE[0]} ${EYE[1] + 12} ${EYE[0] + 15} ${EYE[1] - 2}`, line: 5, round: true }] },
    {
      parent: 'eye',
      a: EYE,
      p: EYE,
      s: outAndBack<Vec>([100, 0], [100, 100], RELEASE + HALF, HALF, HIDE + 14, HALF),
      shapes: [
        { d: `M${EYE[0] - 17} ${EYE[1]}Q${EYE[0]} ${EYE[1] - 16} ${EYE[0] + 17} ${EYE[1]}Q${EYE[0]} ${EYE[1] + 16} ${EYE[0] - 17} ${EYE[1]}Z`, fill: 'white' },
        { d: ellipse(EYE[0], EYE[1], 6), fill: 'ink', line: false },
      ],
    },
    glow('root', [180, -170], 22, popIn(LAST, HIDE - 8)),
    glow('root', [-200, -70], 15, popIn(LAST + 6, HIDE - 2)),
  ],
}

export default balanceReveal
