// Carpool Seats
import { ellipse, rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, glow, numeral, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A car seen from above, the driver in the front seat and three seats empty. One by one riders pop into the empty seats,
// and the counter beside the car rolls up a number with each, 1 to 4. When the car is full a sparkle lands. After the hold
// the riders pop away last in first out, the counter rolling back down with them.
const SEATS: ReadonlyArray<Vec> = [
  [-46, -48], // the driver
  [46, -48],
  [-46, 52],
  [46, 52],
]
const RIDERS: ReadonlyArray<readonly [number, Shape['fill']]> = [
  [0, 'deep'],
  [18, 'gold'],
  [34, 'ok'],
  [50, 'hot'],
] // when each sits down, and their colour; the driver is there from the start
const LEAVE = 126 // the last rider in leaves first
const LEAVE_STEP = 10 // longer than the counter takes to roll, so its keys stay in order
const FULL = RIDERS[3][0] + 8
const leaveAt = (i: number) => LEAVE + (RIDERS.length - 1 - i) * LEAVE_STEP

const COUNTER: Vec = [176, -112]
const DIGIT = { w: 22, h: 36 }
const digit = (n: number) => numeral(n, COUNTER[0] - DIGIT.w / 2, COUNTER[1] - DIGIT.h / 2, DIGIT.w, DIGIT.h)
// rolls to the new count on each arrival, and back on each departure
const COUNT: Track<string> = [
  [0, digit(1), 0],
  ...RIDERS.slice(1).flatMap(([t], i): ReadonlyArray<Key<string>> => [[t, digit(i + 1), SNAP], [t + 8, digit(i + 2), 0]]),
  ...[3, 2, 1].flatMap((i): ReadonlyArray<Key<string>> => [[leaveAt(i), digit(i + 1), SNAP], [leaveAt(i) + 8, digit(i), 0]]),
]

// a rider seen from above: shoulders and a head
const rider = (i: number): Layer => {
  const [x, y] = SEATS[i]
  const [t, fill] = RIDERS[i]
  return {
    parent: 'face',
    a: [x, y],
    p: [x, y],
    s: i ? popScale(t, leaveAt(i)) : [100, 100],
    shapes: [
      { d: rect(x - 26, y - 8, 52, 30, 14), fill, depth: 0.6 },
      { d: ellipse(x, y - 10, 17), fill: 'white', depth: 0.7 },
    ],
  }
}

const carpoolSeats: Icon = {
  name: 'carpool-seats',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [232, 258], s: [92, 92], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        // wheels and mirrors peek out from under the body
        ...[-1, 1].flatMap((sx) => [-112, 82].map((y): Shape => ({ d: rect(sx * 106 - 11, y, 22, 54, 8), fill: 'deep', depth: 0.6 }))),
        ...[-1, 1].map((sx): Shape => ({ d: rect(sx * 112 - 13, -86, 26, 16, 6), fill: 'main', depth: 0.6 })),
        { d: rect(-104, -176, 208, 344, 64), fill: 'main', depth: 1 },
        { d: rect(-80, -142, 160, 44, 16), fill: 'tint', depth: 0.2 },
        { d: rect(-72, 120, 144, 26, 10), fill: 'tint', depth: 0.2 },
        ...SEATS.map(([x, y]): Shape => ({ d: rect(x - 34, y - 30, 68, 70, 16), fill: 'grey', depth: 0.3 })),
        ...[-58, 58].map((x): Shape => ({ d: ellipse(x, -170, 10), fill: 'gold', line: 4 })),
      ],
    },
    ...SEATS.map((_, i) => rider(i)),
    // the count beside the car
    {
      parent: 'face',
      shapes: [
        { d: ellipse(COUNTER[0], COUNTER[1], 38), fill: 'white', depth: 0.6 },
        { d: COUNT, line: 6 },
      ],
    },
    glow('root', [-190, -160], 22, popIn(FULL, LEAVE - 8)),
    glow('root', [190, 40], 15, popIn(FULL + 6, LEAVE - 2)),
  ],
}

export default carpoolSeats
