// Mortgage Calculator
import { ellipse, line, pill, rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, glow, house, numeral, popIn } from '../parts.ts'
import type { Icon, Key, Track, Vec } from '../engine.ts'

// A calculator card: a house, the monthly payment in big figures, and two sliders, loan and term. The loan knob slides right and
// the payment rolls up; then the term knob slides right and the payment rolls down again, and a sparkle answers. After the hold
// both knobs slide home and the payment rolls back to where it began.
const TRACK = { x: -112, w: 224, h: 16 }
const SLIDERS = [36, 102] // each slider's track middle y
const KNOB_R = 17
// the beats: when each knob moves, and the figures it leaves on the display
const LOAN = 14
const TERM = 50
const MOVE = 20
const HOME = 140
const START = [0.3, 0.35]
const ENDS = [0.8, 0.85]
const FIGURES: ReadonlyArray<ReadonlyArray<number>> = [
  [4, 2, 0], // at rest
  [6, 8, 0], // a bigger loan
  [5, 1, 0], // over a longer term
]
const DIGIT = { w: 30, h: 48, gap: 44, x: -22, y: -96 }

const knobTrack = (i: number): Track<Vec> => {
  const t = i ? TERM : LOAN
  const dx = (ENDS[i] - START[i]) * TRACK.w
  return [[t, [0, 0], SNAP], [t + MOVE, [dx, 0], 0], [HOME, [dx, 0], SNAP], [HOME + MOVE + 6, [0, 0]]]
}
const fillTrack = (i: number): Track<string> => {
  const t = i ? TERM : LOAN
  const y = SLIDERS[i] - TRACK.h / 2
  const at = (k: number) => pill(TRACK.x, y, TRACK.w * k, TRACK.h)
  return [[t, at(START[i]), SNAP], [t + MOVE, at(ENDS[i]), 0], [HOME, at(ENDS[i]), SNAP], [HOME + MOVE + 6, at(START[i])]]
}
// each digit rolls as each knob lands, and rolls back as they go home
const digitTrack = (d: number): Track<string> => {
  const n = (k: number) => numeral(FIGURES[k][d], DIGIT.x + d * DIGIT.gap, DIGIT.y, DIGIT.w, DIGIT.h)
  const keys: ReadonlyArray<Key<string>> = [
    [LOAN + 6, n(0), SNAP],
    [LOAN + MOVE, n(1), 0],
    [TERM + 6, n(1), SNAP],
    [TERM + MOVE, n(2), 0],
    [HOME + 6, n(2), SNAP],
    [HOME + MOVE + 6, n(0)],
  ]
  return keys
}

const mortgageCalculator: Icon = {
  name: 'mortgage-calculator',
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
        { d: rect(-150, -160, 300, 310, 28), fill: 'white', depth: 1 },
        { d: rect(-128, -138, 92, 92, 18), fill: 'tint', depth: 0.3 },
        { d: line([-120, 4], [-60, 4]), line: 4 },
        { d: line([-120, 70], [-76, 70]), line: 4 },
        ...SLIDERS.map((y) => ({ d: pill(TRACK.x, y - TRACK.h / 2, TRACK.w, TRACK.h), fill: 'paper' as const, depth: 0.3 })),
        ...SLIDERS.map((_, i) => ({ d: fillTrack(i), fill: (i ? 'gold' : 'main') as 'gold' | 'main', depth: 0.3 })),
        ...[0, 1, 2].map((d) => ({ d: digitTrack(d), line: 9 })),
        { d: line([-52, -100], [-52, -42]), line: 5 },
      ],
    },
    { parent: 'card', p: [-82, -56], shapes: house(46, 0.5) },
    ...SLIDERS.map((y, i) => ({
      parent: 'card',
      p: knobTrack(i),
      shapes: [{ d: ellipse(TRACK.x + START[i] * TRACK.w, y, KNOB_R), fill: 'white' as const, depth: 0.6 }],
    })),
    glow('root', [170, -180], 22, popIn(TERM + MOVE + 2, HOME - 8)),
    glow('root', [-200, -70], 15, popIn(TERM + MOVE + 8, HOME - 2)),
  ],
}

export default mortgageCalculator
