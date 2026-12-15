// Queue Position
import { ellipse, line, rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, numeral, outIn, popIn } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A support queue card: your place in line, a big 3, over a row of the people ahead and you at the end. The person at the front
// is served and pops away, everyone behind steps up a place and the number rolls down to 2, then again to 1; at 1 the number
// gives way to a green check, with a sparkle. After the hold the people come back and the count returns to 3.
const STEPS = [18, 40] // someone ahead is served
const SERVE = 10 // frames to pop away and close up
const DONE = STEPS[1] + SERVE + 10 // your turn: the check
const RESET = 132 // the people come back, the count rolls up
const SPOT = 92 // the gap between people in line
const ROW_Y = 96 // the line's feet on the card
const LINE_X = (i: number) => -96 + i * SPOT // the place in line, front first
const DIGIT = { x: -22, y: -138, w: 44, h: 70 }
const count = (n: number) => numeral(n, DIGIT.x, DIGIT.y, DIGIT.w, DIGIT.h)
const COUNT: Track<string> = [
  ...STEPS.flatMap((t, i): ReadonlyArray<Key<string>> => [[t + 2, count(3 - i), SNAP], [t + SERVE, count(2 - i), 0]]),
  [RESET, count(1), SNAP],
  [RESET + 16, count(3)],
]

const person = (fill: Shape['fill']): ReadonlyArray<Shape> => [
  { d: 'M-34 0L-34 -24A34 30 0 0 1 34 -24L34 0Z', fill, depth: 0.7 },
  { d: ellipse(0, -76, 22), fill, depth: 0.6 },
]

// the people ahead: each is served in turn; the ones behind step up a place
const ahead = (i: number): Layer => {
  const steps = STEPS.filter((_, k) => k < i) // how many in front of this one are served before it
  const p: Track<Vec> = [
    [0, [LINE_X(i), ROW_Y]],
    ...steps.flatMap((t, k): ReadonlyArray<Key<Vec>> => [[t + 2, [LINE_X(i - k), ROW_Y], SNAP], [t + SERVE, [LINE_X(i - k - 1), ROW_Y], 0]]),
    [RESET, [LINE_X(i - steps.length), ROW_Y], SNAP],
    [RESET + 16, [LINE_X(i), ROW_Y]],
  ]
  return { parent: 'card', p, m: outIn(STEPS[i], RESET + 4), shapes: person('grey') }
}
const YOU_STEPS = STEPS.flatMap((t, k): ReadonlyArray<Key<Vec>> => [[t + 2, [LINE_X(2 - k), ROW_Y], SNAP], [t + SERVE, [LINE_X(1 - k), ROW_Y], 0]])
const you: Layer = { parent: 'card', p: [...YOU_STEPS, [RESET, [LINE_X(0), ROW_Y], SNAP], [RESET + 16, [LINE_X(2), ROW_Y]]], shapes: person('main') }

const queuePosition: Icon = {
  name: 'queue-position',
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
        { d: rect(-160, -170, 320, 300, 28), fill: 'white', depth: 1 },
        { d: line([-60, -46], [60, -46]), line: 5 },
        { d: rect(-140, ROW_Y + 2, 280, 14, 7), fill: 'paper', depth: 0.3 },
      ],
    },
    { parent: 'card', a: [0, -103], p: [0, -103], m: outIn(DONE, RESET), shapes: [{ d: COUNT, line: 11 }] },
    { parent: 'card', a: [0, -103], p: [0, -103], m: popIn(DONE, RESET), shapes: checkBadge([0, -103], 40, 0.7) },
    ahead(0),
    ahead(1),
    you,
    glow('root', [170, -190], 22, popIn(DONE + 2, RESET - 8)),
    glow('root', [-200, -90], 15, popIn(DONE + 8, RESET - 2)),
  ],
}

export default queuePosition
