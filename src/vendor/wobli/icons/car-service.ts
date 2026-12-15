// Car Service
import { line, poly, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, carSide, checkBadge, glow, hit, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Motion, Shape, Track, Vec } from '../engine.ts'

// A car waits beside its service checklist. A wrench pops in over the bonnet and taps it three times; the car takes each
// tap and a row of the checklist ticks on the same frame. With the list done a sparkle lands. After the hold the ticks pop
// away, last first, and the wrench goes.
const GRIP: Vec = [-46, -214] // the wrench swings about its grip, its head over the bonnet
const AIM = 132 // degrees the wrench points, down and left toward the bonnet
const RAISE = 26 // how far it lifts between taps
const TAPS = [26, 50, 74] as const
const DONE = TAPS[2] + 8
const CLEAR = 132 // the ticks pop away, last first
const WRENCH_IN = 8
const WRENCH_OUT = CLEAR + 14

// each tap: down on an ease in, the hit, and back up on the soft ease
const SWING: Track<number> = [
  [0, RAISE],
  ...TAPS.flatMap((t): ReadonlyArray<Key<number>> => [[t - 10, RAISE, IN], [t, 0, SOFT], [t + 12, RAISE]]),
]
const KNOCKS: ReadonlyArray<Motion> = TAPS.map((t) => hit(t, [-3, 6], 0.5))

// the checklist card above the car's tail
const CARD = { x: 64, y: -356, w: 140, h: 164 }
const ROWS = [-298, -258, -218]
const BOX_X = CARD.x + 28

// a wrench lying along +x from its grip at 0 0: the handle and an open jaw at the far end
const WRENCH: ReadonlyArray<Shape> = [
  { d: rect(0, -10, 112, 20, 10), fill: 'grey', depth: 0.6 },
  {
    d: poly([[104, -16], [124, -30], [152, -28], [164, -10], [146, -10], [146, 10], [164, 10], [152, 28], [124, 30], [104, 16]], [4, 10, 10, 3, 2, 2, 3, 10, 10, 4]),
    fill: 'grey',
    depth: 0.6,
  },
]

const tick = (r: number): Layer => {
  const at: Vec = [BOX_X, ROWS[r]]
  return { parent: 'face', a: at, p: at, s: popScale(TAPS[r] + 2, CLEAR + (2 - r) * 4), shapes: checkBadge(at, 15, 0.5) }
}

const carService: Icon = {
  name: 'car-service',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [266, 360], s: [86, 86], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    { parent: 'face', m: KNOCKS, shapes: carSide() },
    {
      parent: 'face',
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 18), fill: 'white', depth: 1 },
        { d: rect(CARD.x + 40, CARD.y - 12, 60, 22, 8), fill: 'main', depth: 0.5 },
        ...ROWS.flatMap((y): ReadonlyArray<Shape> => [
          { d: rect(BOX_X - 13, y - 13, 26, 26, 6), fill: 'paper', depth: 0.2 },
          { d: line([BOX_X + 28, y], [CARD.x + CARD.w - 20, y]), line: 5, round: true },
        ]),
      ],
    },
    ...[0, 1, 2].map(tick),
    // the wrench: aimed at the bonnet, taps about its grip
    { id: 'aim', parent: 'face', p: GRIP, r: AIM, s: popScale(WRENCH_IN, WRENCH_OUT), shapes: [] },
    { parent: 'aim', r: SWING, shapes: WRENCH },
    glow('root', [-230, -190], 20, popIn(DONE, CLEAR - 12)),
    glow('root', [200, -330], 15, popIn(DONE + 6, CLEAR - 6)),
  ],
}

export default carService
