// Exam Timer
import { line, poly, rect } from '../engine.ts'
import { SOFT } from '../motions.ts'
import { EXT, FACE, LINE, check, facePoint, glow, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A test paper lies on the table with an hourglass standing beside it. The sand runs down while the answers fill in one
// after another, a check landing in each box. When the top is empty a sparkle lands, the hourglass flips over for the next
// paper and the checks clear, so the sand is back on top when the loop comes round.
const PAPER = { x: -200, y: -150, w: 220, h: 290 }
const ROWS = [-70, -14, 42, 98]
const BOX = 30
const GLASS: Vec = [112, -20] // where the hourglass stands, on the face

const RUN = 4 // the sand starts to fall
const DRAIN = 108 // and the top is empty
const ANSWERS = [22, 44, 66, 88] // a check lands in each box
const FLIP = DRAIN + 8 // the hourglass turns over
const FLIP_LEN = 26
const CLEAR = FLIP + 6 // the checks clear, last first
const CLEAR_GAP = 4

// the sand: every shape the same four points, so they morph into each other. The bottom when full is the top when full
// turned over, and the first grains in the bottom are the last ones in the top turned over, so after the flip the glass
// looks exactly as it did at the start.
const sand = (pts: ReadonlyArray<Vec>) => poly(pts, 4)
const turned = (pts: ReadonlyArray<Vec>): ReadonlyArray<Vec> => pts.map(([x, y]): Vec => [-x, -y])
const FULL: ReadonlyArray<Vec> = [[-42, -84], [42, -84], [7, -8], [-7, -8]]
const LAST: ReadonlyArray<Vec> = [[-7, -16], [7, -16], [3, -8], [-3, -8]]
const BASE: ReadonlyArray<Vec> = [[44, 86], [-44, 86], [-40, 80], [40, 80]]
const TOP: Track<string> = [[RUN, sand(FULL)], [DRAIN, sand(LAST)]]
const LOW: Track<string> = [[RUN, sand(turned(LAST))], [RUN + 8, sand(BASE)], [DRAIN, sand(turned(FULL))]]

const answer = (y: number, i: number): Layer => {
  const c: Vec = [PAPER.x + 24 + BOX / 2, y + BOX / 2]
  return { parent: 'paper', a: c, p: c, s: popScale(ANSWERS[i], CLEAR + (3 - i) * CLEAR_GAP), shapes: [{ d: check(c, 26), line: 7 }] }
}

const examTimer: Icon = {
  name: 'exam-timer',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [262, 262], s: [96, 96], shapes: [] },
    {
      id: 'paper',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(PAPER.x, PAPER.y, PAPER.w, PAPER.h, 14), fill: 'white', depth: 0.5 },
        { d: rect(PAPER.x + 24, PAPER.y + 22, 120, 26, 8), fill: 'main', depth: 0.2 },
        ...ROWS.flatMap((y, i): ReadonlyArray<Shape> => [
          { d: rect(PAPER.x + 24, y, BOX, BOX, 6), fill: 'tint', line: 4 },
          { d: line([PAPER.x + 70, y + 10], [PAPER.x + PAPER.w - 30 - (i % 2) * 40, y + 10]), round: true },
          { d: line([PAPER.x + 70, y + 26], [PAPER.x + PAPER.w - 70, y + 26]), line: 4, round: true },
        ]),
      ],
    },
    ...ROWS.map(answer),
    // the hourglass: an upright silhouette, turned over on its centre once the top is empty
    {
      id: 'glass',
      parent: 'root',
      tilt: FACE,
      a: [0, 0],
      p: facePoint(...GLASS),
      r: [[FLIP, 0, SOFT], [FLIP + FLIP_LEN, 180]],
      shapes: [{ d: poly([[-52, -100], [52, -100], [9, 0], [52, 100], [-52, 100], [-9, 0]], [8, 8, 6, 8, 8, 6]), fill: 'tint', depth: 0.4 }],
    },
    {
      parent: 'glass',
      shapes: [
        { d: TOP, fill: 'gold' },
        { d: LOW, fill: 'gold' },
        { d: line([0, -6], [0, 90]), line: 4, trim: [[RUN, 0, SOFT], [RUN + 6, 1, 0], [DRAIN - 4, 1, SOFT], [DRAIN + 2, 0]] },
      ],
    },
    {
      parent: 'glass',
      shapes: [
        ...[-66, 54].map((x): Shape => ({ d: rect(x, -100, 12, 200, 4), fill: 'deep', depth: 0.6 })),
        { d: rect(-76, -122, 152, 24, 8), fill: 'deep', depth: 0.8 },
        { d: rect(-76, 98, 152, 24, 8), fill: 'deep', depth: 0.8 },
      ],
    },
    glow('root', [196, -190], 22, popIn(DRAIN - 4, FLIP + FLIP_LEN + 10)),
    glow('root', [-216, 120], 14, popIn(ANSWERS[3] + 4, CLEAR - 4)),
  ],
}

export default examTimer
