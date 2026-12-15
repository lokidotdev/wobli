// Class Leaderboard
import { ellipse, poly, rect } from '../engine.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A class board stands three students on their score columns. Points come in and every column grows, the third student's
// most, until it is the tallest; then the columns trade places so the leader stands first, the others each stepping a slot
// along a few frames behind, and a medal pops onto the leader. After the hold they trade back and the columns settle.
const FOOT = 120 // where every column stands
const SLOT = [-104, 0, 104]
const W = 70
const BEFORE = [130, 100, 74] // column heights, left to right as they start
const AFTER = [150, 118, 196]
const ORDER = [1, 2, 0] // the slot each student ends in
const COLOURS: ReadonlyArray<Shape['fill']> = ['ok', 'gold', 'main']

const GROW = 10 // the points come in
const GROW_LEN = 30
const SWAP = GROW + GROW_LEN + 6 // the columns trade places
const SWAP_LEN = 22
const LAG = 5
const MEDAL = SWAP + SWAP_LEN + 2
const BACK = 126 // they trade back
const SHRINK = BACK + SWAP_LEN + 8 // and settle

const student = (i: number): ReadonlyArray<Layer> => {
  const x = SLOT[i]
  const lag = ORDER[i] === 0 ? 0 : LAG * ORDER[i]
  const rise = AFTER[i] - BEFORE[i]
  const top = FOOT - BEFORE[i]
  return [
    // the student's column slides to its new slot; the leader goes first, the others follow
    { id: `s${i}`, parent: 'board', p: outAndBack<Vec>([0, 0], [SLOT[ORDER[i]] - x, 0], SWAP + lag, SWAP_LEN, BACK + (2 - lag / LAG) * 3, SWAP_LEN), shapes: [] },
    {
      parent: `s${i}`,
      a: [x, FOOT],
      p: [x, FOOT],
      s: outAndBack<Vec>([100, 100], [100, (AFTER[i] / BEFORE[i]) * 100], GROW + i * 3, GROW_LEN, SHRINK, 18),
      shapes: [{ d: rect(x - W / 2, top, W, BEFORE[i], 12), fill: 'white', depth: 0.6 }],
    },
    // the student rides the top of the column
    {
      id: `head${i}`,
      parent: `s${i}`,
      p: outAndBack<Vec>([0, 0], [0, -rise], GROW + i * 3, GROW_LEN, SHRINK, 18),
      shapes: [
        { d: poly([[x - 30, top + 2], [x - 26, top - 30], [x + 26, top - 30], [x + 30, top + 2]], [4, 16, 16, 4]), fill: COLOURS[i], depth: 0.5 },
        { d: ellipse(x, top - 50, 22), fill: COLOURS[i], depth: 0.5 },
        ...[-8, 8].map((dx): Shape => ({ d: ellipse(x + dx, top - 52, 3.5), fill: 'ink', line: false })),
      ],
    },
  ]
}

const LEADER = 2
const MEDAL_AT: Vec = [SLOT[LEADER], FOOT - BEFORE[LEADER] - 12]

const classLeaderboard: Icon = {
  name: 'class-leaderboard',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 268], s: [92, 92], shapes: [] },
    {
      id: 'board',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-176, -140, 352, 300, 30), fill: 'deep', depth: 1 },
        { d: rect(-156, FOOT, 312, 20, 8), fill: 'grey', depth: 0.3 },
      ],
    },
    ...[0, 1, 2].flatMap(student),
    // the medal: a ribbon and a gold disc on the leader's chest
    {
      parent: `head${LEADER}`,
      a: MEDAL_AT,
      p: MEDAL_AT,
      s: popScale(MEDAL, BACK - 4),
      shapes: [
        { d: poly([[MEDAL_AT[0] - 14, MEDAL_AT[1] - 30], [MEDAL_AT[0] - 2, MEDAL_AT[1] - 4], [MEDAL_AT[0] + 2, MEDAL_AT[1] - 4], [MEDAL_AT[0] + 14, MEDAL_AT[1] - 30]], 2), fill: 'hot', line: 4 },
        { d: ellipse(MEDAL_AT[0], MEDAL_AT[1] + 8, 15), fill: 'gold', depth: 0.5 },
      ],
    },
    glow('root', [170, -180], 24, popIn(MEDAL + 4, BACK - 12)),
    glow('root', [-200, -80], 15, popIn(MEDAL + 10, BACK - 8)),
  ],
}

export default classLeaderboard
