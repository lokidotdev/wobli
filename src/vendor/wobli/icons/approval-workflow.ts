// Approval Workflow
import { ellipse, line, rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, outAndBack, page, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// Three reviewers stand in a row, linked by a dotted path, a document waiting over the first. Each reviewer checks it on
// the frame it arrives over them, a check popping onto their corner, before it hops on to the next. Over the last one the
// document gets its own check and sparkles land. After the hold the checks pop away, last first, and the document slides
// back to the start.
const XS = [-164, 0, 164] // each reviewer's centre
const Y = 52
const ABOVE = -96 // the document's centre, above a reviewer
const COLORS: ReadonlyArray<Shape['fill']> = ['main', 'deep', 'hot']

const ARRIVE = [16, 46, 76] as const // the document is over each reviewer: their check pops
const HOP = 18 // frames from one reviewer to the next
const DONE = ARRIVE[2] + 8 // the document's own check pops
const CLEAR = 124 // the document's check pops away, then the reviewers' last first
const RETURN = CLEAR + 12 // the document slides back to the start
const RETURN_LEN = 30

const over = (i: number): Vec => [XS[i], ABOVE]
const PATH: Track<Vec> = [
  ...ARRIVE.slice(1).flatMap((t, i): ReadonlyArray<Key<Vec>> => [[t - HOP, over(i), SNAP], [t, over(i + 1), 0]]),
  [RETURN, over(2), SNAP],
  [RETURN + RETURN_LEN, over(0)],
]

const DOC = { x: -40, y: -52, w: 80, h: 104, fold: 22 }

// a reviewer: a round tile with a head and shoulders
const reviewer = (i: number): ReadonlyArray<Shape> => {
  const x = XS[i]
  return [
    { d: ellipse(x, Y, 54), fill: 'white', depth: 0.8 },
    { d: rect(x - 30, Y + 4, 60, 34, 17), fill: COLORS[i], depth: 0.4 },
    { d: ellipse(x, Y - 16, 18), fill: 'tint', depth: 0.5 },
  ]
}

const tick = (i: number): Layer => {
  const c: Vec = [XS[i] + 40, Y + 36]
  return { parent: 'face', a: c, p: c, s: popScale(ARRIVE[i], CLEAR + 6 + (2 - i) * 4), shapes: checkBadge(c, 20) }
}

const approvalWorkflow: Icon = {
  name: 'approval-workflow',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 270], s: [86, 86], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        ...[-112, -94, -76, -58, 58, 76, 94, 112].map((x): Shape => ({ d: ellipse(x, Y, 5), fill: 'ink', line: false })),
        ...XS.flatMap((_, i) => reviewer(i)),
      ],
    },
    ...XS.map((_, i) => tick(i)),
    // the document hops from reviewer to reviewer, bobbing down onto each
    { id: 'doc', parent: 'face', p: PATH, shapes: [] },
    {
      id: 'sheet',
      parent: 'doc',
      p: ARRIVE.flatMap((t): Track<Vec> => outAndBack<Vec>([0, -10], [0, 0], t - 6, 6, t + 2, 8)),
      shapes: [
        ...page(DOC, 0.6),
        ...[-22, -4, 14].map((y, i): Shape => ({ d: line([DOC.x + 14, y], [DOC.x + (i === 2 ? 44 : 60), y]), line: 4, round: true })),
      ],
    },
    { parent: 'doc', a: [30, -42], p: [30, -42], s: popScale(DONE, CLEAR), shapes: checkBadge([30, -42], 24) },
    glow('root', [210, -210], 20, popIn(DONE + 4, CLEAR - 8)),
    glow('root', [-200, -110], 15, popIn(DONE + 10, CLEAR - 2)),
  ],
}

export default approvalWorkflow
