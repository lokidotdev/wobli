// Contract Review
import { line, poly, rect } from '../engine.ts'
import { SNAP, SOFT, springTurn } from '../motions.ts'
import { EXT, FACE, LINE, PAGE, glow, outAndBack, page, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A contract stands with its clauses in rows. A marker pops in and runs along three of them in turn, the highlight growing
// under its tip; as each highlight lands a flag pops up on the margin beside that clause and waves. After the last one a
// sparkle lands and the marker goes. After the hold the flags pop away and the highlights shrink back, last first.
const DOC = PAGE
const LEFT = DOC.x + 26
const ROWS = [-96, -60, -24, 12, 48, 84]
const LENGTHS = [176, 150, 184, 120, 170, 96] // each clause line's length
const MARKED = [1, 3, 4] // the clauses that get highlighted and flagged

const START = 14 // the marker reaches the first clause
const RUN = 20 // frames a sweep takes
const GAP = 30 // from one clause's sweep to the next: the sweep, then 8 frames to hop and a beat
const sweepAt = (i: number) => START + i * GAP
const LAST = sweepAt(MARKED.length - 1) + RUN
const MARKER_IN = START - 10
const MARKER_OUT = LAST + 2
const CLEAR = 128 // flags pop away, last first
const SHRINK = CLEAR + 8 // then highlights shrink back

const HL_H = 26
const highlight = (r: number, w: number) => rect(LEFT - 8, ROWS[r] - HL_H / 2, Math.max(w, 10), HL_H, 7)

// the marker's tip rides the right end of each highlight as it grows, hopping to the next clause between sweeps
const tipAt = (r: number, share: number): Vec => [LEFT - 8 + Math.max(LENGTHS[r] + 16, 10) * share, ROWS[r]]
const REST: Vec = [DOC.x + DOC.w + 30, ROWS[0] - 40]
const TIP: Track<Vec> = [
  [MARKER_IN, REST, SNAP],
  ...MARKED.flatMap((r, i): ReadonlyArray<Key<Vec>> => [[sweepAt(i) - 8, i ? tipAt(MARKED[i - 1], 1) : REST, SNAP], [sweepAt(i), tipAt(r, 0), SOFT], [sweepAt(i) + RUN, tipAt(r, 1)]]),
]

const flag = (r: number, i: number): Layer => {
  const foot: Vec = [DOC.x + DOC.w + 14, ROWS[r] + 16]
  const at = sweepAt(i) + RUN
  return {
    parent: 'face',
    a: foot,
    p: foot,
    s: popScale(at, CLEAR + (MARKED.length - 1 - i) * 4),
    r: springTurn(0, at, 0.7, 14),
    shapes: [
      { d: line(foot, [foot[0], foot[1] - 46]), line: 5, round: true },
      { d: poly([[foot[0], foot[1] - 46], [foot[0] + 38, foot[1] - 36], [foot[0], foot[1] - 24]], [3, 4, 3]), fill: 'main', depth: 0.5 },
    ],
  }
}

const contractReview: Icon = {
  name: 'contract-review',
  frames: 180,
  still: 126,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 256], s: [98, 98], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: page(),
    },
    // the highlights grow behind the ink
    {
      parent: 'face',
      shapes: MARKED.map((r, i): Shape => ({
        d: outAndBack(highlight(r, 0), highlight(r, LENGTHS[r] + 16), sweepAt(i), RUN, SHRINK + (MARKED.length - 1 - i) * 5, 12),
        fill: 'gold',
      })),
    },
    {
      parent: 'face',
      shapes: [
        { d: line([LEFT, DOC.y + 34], [LEFT + 100, DOC.y + 34]), line: 10, round: true },
        ...ROWS.map((y, r): Shape => ({ d: line([LEFT, y], [LEFT + LENGTHS[r], y]), line: 5, round: true })),
        { d: line([LEFT + 96, DOC.y + DOC.h - 30], [LEFT + 186, DOC.y + DOC.h - 30]), line: 5, round: true },
      ],
    },
    ...MARKED.map(flag),
    // the marker, its tip on the highlight's growing end
    {
      parent: 'face',
      p: TIP,
      s: popScale(MARKER_IN, MARKER_OUT),
      shapes: [
        { d: poly([[-2, 0], [12, -14], [22, -4], [8, 10]], 2), fill: 'gold', depth: 0.5 },
        { d: poly([[12, -14], [72, -74], [82, -64], [22, -4]], 3), fill: 'deep', depth: 0.8 },
        { d: poly([[72, -74], [88, -90], [98, -80], [82, -64]], 4), fill: 'grey', depth: 0.8 },
      ],
    },
    glow('root', [-200, -210], 20, popIn(LAST + 4, CLEAR - 10)),
    glow('root', [210, 60], 15, popIn(LAST + 10, CLEAR - 4)),
  ],
}

export default contractReview
