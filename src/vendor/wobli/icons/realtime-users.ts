// Realtime Users
import { ellipse, line, rect } from '../engine.ts'
import { EASY, SNAP } from '../motions.ts'
import { EXT, FACE, LINE, glow, numeral, popIn, popScale, wave } from '../parts.ts'
import type { Icon, Key, Layer, Vec } from '../engine.ts'

// A globe hangs over a live counter. Visitor dots pop on all over it one after another, each with a ring, and later pop off
// again; the counter's last digit rolls with every arrival and departure while its red dot pulses. By the end of the loop
// every visitor has left and the count is back where it started.
const GLOBE: Vec = [0, -64]
const R = 112
const AXIS = -20
// each visitor: where on the globe (from its centre), when they arrive and when they leave
const VISITORS: ReadonlyArray<{ at: Vec; on: number; off: number }> = [
  { at: [-52, -54], on: 6, off: 96 },
  { at: [46, -70], on: 22, off: 64 },
  { at: [70, 12], on: 38, off: 124 },
  { at: [-24, 34], on: 52, off: 144 },
  { at: [16, -18], on: 74, off: 108 },
  { at: [-78, 6], on: 86, off: 150 },
  { at: [36, 66], on: 116, off: 136 },
]
const BASE = 2 // the counter's last digit with nobody on
const CARD = { x: -104, y: 104, w: 208, h: 68 }
const DIGIT = { w: 18, h: 30 }
const digitAt = (n: number, k: number) => numeral(n, CARD.x + CARD.w - 70 + k * 30, CARD.y + (CARD.h - DIGIT.h) / 2, DIGIT.w, DIGIT.h)

// the count over the loop: one step at each arrival and departure
const EVENTS = VISITORS.flatMap((v) => [
  { t: v.on, d: 1 },
  { t: v.off + 4, d: -1 },
]).sort((a, b) => a.t - b.t)
const COUNT: Array<Key<string>> = []
EVENTS.reduce((n, { t, d }) => {
  COUNT.push([t, digitAt(BASE + n, 1), SNAP], [t + 8, digitAt(BASE + n + d, 1), 0])
  return n + d
}, 0)

const dot = ({ at, on, off }: (typeof VISITORS)[number]): ReadonlyArray<Layer> => {
  const c: Vec = [GLOBE[0] + at[0], GLOBE[1] + at[1]]
  return [
    { parent: 'root', a: c, p: c, s: popScale(on, off), shapes: [{ d: ellipse(c[0], c[1], 13), fill: 'gold', depth: 0.5 }] },
    wave('root', c, 24, on - 2),
  ]
}

const realtimeUsers: Icon = {
  name: 'realtime-users',
  frames: 180,
  still: 92,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 246], s: [100, 100], shapes: [] },
    // the counter card: a pulsing live dot, a label and the count
    {
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 20), fill: 'white', depth: 0.8 },
        { d: line([CARD.x + 52, CARD.y + CARD.h / 2], [CARD.x + 100, CARD.y + CARD.h / 2]), line: 6, round: true },
        { d: digitAt(1, 0), line: 6, round: true },
      ],
    },
    { parent: 'root', tilt: FACE, shapes: [{ d: COUNT, line: 6, round: true }] },
    {
      parent: 'root',
      tilt: FACE,
      a: [CARD.x + 28, CARD.y + CARD.h / 2],
      p: [CARD.x + 28, CARD.y + CARD.h / 2],
      m: { s: [[0, [100, 100], EASY], [30, [128, 128], EASY], [60, [100, 100]]], loop: 60 },
      shapes: [{ d: ellipse(CARD.x + 28, CARD.y + CARD.h / 2, 10), fill: 'hot', depth: 0.3 }],
    },
    // the globe: a slab disc leaning on its axis, its lines clipped to it
    { id: 'globeRide', parent: 'root', p: GLOBE, r: AXIS, shapes: [] },
    { id: 'globe', parent: 'globeRide', shapes: [{ d: ellipse(0, 0, R), fill: 'main', depth: 1 }] },
    {
      parent: 'globeRide',
      clip: 'globe',
      shapes: [
        { d: line([-R, 0], [R, 0]) },
        { d: line([-R, -56], [R, -56]) },
        { d: line([-R, 56], [R, 56]) },
        { d: ellipse(0, 0, R * 0.5, R) },
        { d: line([0, -R], [0, R]) },
      ],
    },
    ...VISITORS.flatMap(dot),
    glow('root', [150, -160], 20, popIn(40, 120)),
    glow('root', [-160, -100], 14, popIn(60, 134)),
  ],
}

export default realtimeUsers
