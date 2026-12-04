// Feature Flag
import { ellipse, line, poly, rect } from '../engine.ts'
import { IN, POP } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, toggle } from '../parts.ts'
import type { Ease, Icon, Key, Layer, Shape, Vec } from '../engine.ts'

// A flag card sits over a stream of users flowing from a source to the old version. The flag's switch flips on and a second
// lane draws out to the new version; from then on every other user takes the new lane. After a while the switch flips off,
// the new lane draws back and the stream runs to the old version alone again.
const CARD = { x: -160, y: -176, w: 320, h: 88 }
const SRC: Vec = [-148, 52]
const FORK: Vec = [-46, 52]
const ENDS: ReadonlyArray<Vec> = [[126, -14], [126, 118]] // the old version, the new
const ON = 20 // the switch starts on
const FLIP_LEN = 16
const OFF = 132 // the switch starts off
const LANE_B: ReadonlyArray<number> = [ON + FLIP_LEN, OFF]
const USERS = 10
const GAP = 12
const FIRST = 4
const TO_FORK = 16
const TO_END = 22
const LINEAR: Ease = [0, 0, 1, 1]
const start = (k: number) => FIRST + k * GAP
const lane = (k: number) => (k % 2 === 1 && start(k) + TO_FORK > LANE_B[0] + 6 && start(k) + TO_FORK < LANE_B[1] ? 1 : 0)

const user = (k: number): Layer => {
  const t = start(k)
  const end = ENDS[lane(k)]
  const path: ReadonlyArray<Key<Vec>> = [[t, SRC, LINEAR], [t + TO_FORK, FORK, LINEAR], [t + TO_FORK + TO_END, [end[0] - 44, end[1]]]]
  return {
    parent: 'face',
    p: path,
    s: [[t - 4, [0, 0], POP], [t + 4, [100, 100], 0], [t + TO_FORK + TO_END - 6, [100, 100], IN], [t + TO_FORK + TO_END, [0, 0]]],
    shapes: [{ d: ellipse(0, 0, 13), fill: lane(k) ? 'ok' : 'main', depth: 0.4 }, { d: ellipse(0, -3, 4.5), fill: 'white', line: false }],
  }
}

const version = ([x, y]: Vec, fill: Shape['fill']): ReadonlyArray<Shape> => [
  { d: rect(x - 40, y - 34, 80, 68, 18), fill, depth: 0.7 },
  { d: line([x - 18, y - 8], [x + 18, y - 8]), line: 6, round: true },
  { d: line([x - 18, y + 10], [x + 6, y + 10]), line: 6, round: true },
]

const featureFlag: Icon = {
  name: 'feature-flag',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [94, 94], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 24), fill: 'white', depth: 1 },
        { d: line([CARD.x + 30, CARD.y + 66], [CARD.x + 30, CARD.y + 20]), line: 6, round: true },
        { d: poly([[CARD.x + 30, CARD.y + 20], [CARD.x + 64, CARD.y + 30], [CARD.x + 30, CARD.y + 42]], 3), fill: 'hot', depth: 0.3 },
        { d: line([CARD.x + 86, CARD.y + 44], [CARD.x + 160, CARD.y + 44]), line: 7, round: true },
        { d: line(SRC, FORK, [ENDS[0][0] - 40, ENDS[0][1]]), line: 6, round: true },
        { d: ellipse(SRC[0], SRC[1], 30), fill: 'deep', depth: 0.7 },
        ...version(ENDS[0], 'main'),
        ...version(ENDS[1], 'grey'),
      ],
    },
    // the new lane: draws out on the flip, back on the flip off
    { parent: 'face', shapes: [{ d: line(FORK, [ENDS[1][0] - 40, ENDS[1][1]]), line: 6, round: true, trim: outAndBack(0, 1, ON + 4, 16, OFF, 16) }] },
    { parent: 'face', a: ENDS[1], p: ENDS[1], s: outAndBack<Vec>([0, 0], [100, 100], ON + 12, 12, OFF + 6, 12), shapes: version(ENDS[1], 'ok') },
    ...toggle('face', CARD.x + CARD.w - 106, CARD.y + CARD.h / 2, ON, FLIP_LEN, OFF),
    ...Array.from({ length: USERS }, (_, k) => user(k)),
    glow('root', [180, -190], 20, popIn(ON + 24, OFF - 16)),
    glow('root', [-190, 160], 14, popIn(ON + 30, OFF - 10)),
  ],
}

export default featureFlag
