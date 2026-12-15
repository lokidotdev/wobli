// Budget Donut
import { ellipse, line, rect } from '../engine.ts'
import { EXT, FACE, LINE, arcBand, glow, popIn } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A budget card with an empty donut chart and a legend. The donut fills round by category, one segment sweeping on after
// another, and each category's legend row pops on as its segment lands, with a sparkle at the end. After the hold the segments
// unwind in reverse and the legend goes.
const C: Vec = [-62, 0] // the donut's middle on the card
const R = { in: 54, out: 104 }
const START = -90 // twelve o'clock
const SEGMENTS: ReadonlyArray<readonly [number, Shape['fill']]> = [
  [130, 'main'],
  [100, 'gold'],
  [80, 'hot'],
  [50, 'ok'],
] // each category's share in degrees, and its colour
const FILL = 10 // the first segment starts
const LEN = 14 // frames per segment
const FILLED = FILL + LEN * SEGMENTS.length
const UNWIND = 130 // the segments unwind, last first
const BACK_LEN = 7

const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u))
const fromOf = (i: number) => START + SEGMENTS.slice(0, i).reduce((s, [d]) => s + d, 0)

// a segment's band, keyed every other frame so its end stays on the circle as it sweeps out and back
const sweep = (i: number): Track<string> => {
  const [from, deg] = [fromOf(i), SEGMENTS[i][0]]
  const band = (u: number) => arcBand(C, R.in, R.out, from, from + Math.max(0.5, deg * u))
  const t0 = FILL + i * LEN
  const t1 = UNWIND + (SEGMENTS.length - 1 - i) * BACK_LEN
  const out = Array.from({ length: LEN / 2 + 1 }, (_, k): Key<string> => [t0 + k * 2, band(ease((k * 2) / LEN)), 0])
  const back = Array.from({ length: BACK_LEN + 1 }, (_, k): Key<string> => [t1 + k, band(ease(1 - k / BACK_LEN)), 0])
  return [...out, ...back]
}

const segment = (i: number): Layer => ({ parent: 'card', ip: FILL + i * LEN, op: UNWIND + (SEGMENTS.length - i) * BACK_LEN, shapes: [{ d: sweep(i), fill: SEGMENTS[i][1], depth: 0.4 }] })

const legend = (i: number): Layer => {
  const y = -66 + i * 44
  const c: Vec = [96, y]
  return {
    parent: 'card',
    a: c,
    p: c,
    m: popIn(FILL + (i + 1) * LEN - 2, UNWIND + (SEGMENTS.length - 1 - i) * BACK_LEN - 4),
    shapes: [
      { d: ellipse(c[0], y, 12), fill: SEGMENTS[i][1], depth: 0.3 },
      { d: line([c[0] + 24, y], [c[0] + (i % 2 ? 66 : 84), y]), line: 5, round: true },
    ],
  }
}

const budgetDonut: Icon = {
  name: 'budget-donut',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [96, 96], shapes: [] },
    {
      id: 'card',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-190, -140, 380, 280, 28), fill: 'white', depth: 1 },
        { d: arcBand(C, R.in, R.out, START, START + 359.5), fill: 'paper', depth: 0.2 },
        { d: line([C[0] - 24, C[1] - 6], [C[0] + 24, C[1] - 6]), line: 6, round: true },
        { d: line([C[0] - 14, C[1] + 14], [C[0] + 14, C[1] + 14]), line: 4, round: true },
      ],
    },
    ...SEGMENTS.map((_, i) => segment(i)),
    ...SEGMENTS.map((_, i) => legend(i)),
    glow('root', [190, -180], 22, popIn(FILLED, UNWIND - 10)),
    glow('root', [-220, -110], 15, popIn(FILLED + 6, UNWIND - 4)),
  ],
}

export default budgetDonut
